import { TRPCError } from "@trpc/server";
import type { Request, Response } from "express";
import { AI_LIMITS, type AiChatInput, type AiChatReply } from "../../shared/assistant-ai";
import { ENV } from "../_core/env";
import { AssistantUpstreamError, buildModelRequest, callAssistantModel, validateModelReply, type ModelTransport } from "./model";
import { getQuotaStore, type QuotaStore } from "./quota";
import { fallbackReply, usageExhaustedReply } from "./replies";
import { retrievePublicSources } from "./retrieval";
import { assistantNetworkAddress, isAssistantOriginAllowed } from "./request";
import { checkConversationSafety, safetyReply } from "./safety";
import { createSessionToken, pseudonym, SessionAdmission, verifySessionToken } from "./session";

export type AssistantDependencies = {
  getConfig?: () => { secret: string; apiUrl: string };
  quotaStore?: QuotaStore;
  transport?: ModelTransport;
  now?: () => number;
};

/** No chat, token, raw IP, request or response content is logged or persisted. */
export class AssistantService {
  private active = 0;
  private admission = new SessionAdmission();
  constructor(private readonly dependencies: AssistantDependencies = {}) {}
  private config() {
    return this.dependencies.getConfig?.() ?? {
      secret: process.env.MANUS_API_KEY || ENV.forgeApiKey,
      apiUrl: process.env.MANUS_API_URL || ENV.forgeApiUrl,
    };
  }
  private now() { return this.dependencies.now?.() ?? Date.now(); }
  createSession(req: Request): { sessionToken: string } {
    if (!isAssistantOriginAllowed(req)) throw new TRPCError({ code: "FORBIDDEN", message: "Assistant origin not allowed" });
    const { secret } = this.config();
    if (!secret) throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Assistant unavailable; continue locally" });
    const networkHash = pseudonym(secret, "network", assistantNetworkAddress(req));
    if (!this.admission.allow(networkHash, this.now())) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Assistant session limit; continue locally" });
    return { sessionToken: createSessionToken(secret, this.now()) };
  }
  async chat(input: AiChatInput, req: Request, res?: Response): Promise<AiChatReply> {
    if (!isAssistantOriginAllowed(req)) throw new TRPCError({ code: "FORBIDDEN", message: "Assistant origin not allowed" });
    const finding = checkConversationSafety(input.messages);
    if (finding) return safetyReply(finding, input.language);
    // The shared schema bounds the last question; every previous user turn is bounded here too.
    if (input.messages.some((message, index) => (message.role === "user" && message.content.length > AI_LIMITS.maxQuestionChars)
      || (index > 0 && input.messages[index - 1].role === message.role))) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid bounded conversation" });
    }
    const { secret, apiUrl } = this.config();
    const sessionId = verifySessionToken(input.sessionToken, secret, this.now());
    if (!sessionId || !apiUrl) return fallbackReply("unavailable", input.language);
    const sources = retrievePublicSources(input);
    if (!sources.length) return fallbackReply("local", input.language);
    const request = buildModelRequest(input, sources);
    if (!request) return fallbackReply("local", input.language);
    if (this.active >= AI_LIMITS.maxConcurrent) return fallbackReply("limited", input.language);
    this.active++;
    let remaining: number | undefined;
    try {
      // Admission is atomic across instances. Failures consume the reservation, never refunded.
      const quota = await (this.dependencies.quotaStore ?? getQuotaStore()).consume({ secret, sessionId,
        networkHash: pseudonym(secret, "network", assistantNetworkAddress(req)) });
      if (!quota.allowed) return { ...fallbackReply("limited", input.language), remaining: 0 };
      remaining = quota.remaining;
      if (res?.destroyed || res?.writableEnded) return { ...fallbackReply("unavailable", input.language), remaining };
      const controller = new AbortController();
      let finished = false;
      const onClose = () => { if (!finished) controller.abort(); };
      res?.once?.("close", onClose);
      const timeout = setTimeout(() => controller.abort(), AI_LIMITS.timeoutMs);
      try {
        const payload = await callAssistantModel(request.body, apiUrl, secret, this.dependencies.transport ?? fetch, controller.signal);
        if (controller.signal.aborted) return { ...fallbackReply("unavailable", input.language), remaining };
        const reply = validateModelReply(payload, input.language, request.sources);
        if (!reply) return { ...fallbackReply("unavailable", input.language), remaining };
        if (reply.kind === "local") return { ...fallbackReply("local", input.language), remaining };
        return { ...reply, remaining };
      } finally {
        finished = true; clearTimeout(timeout); res?.removeListener?.("close", onClose);
      }
    } catch (error) {
      // No errors logged: upstream/driver messages can include credentials or user content.
      if (error instanceof AssistantUpstreamError && error.code === "usage-exhausted") {
        return { ...usageExhaustedReply(input.language), ...(remaining === undefined ? {} : { remaining }) };
      }
      return { ...fallbackReply("unavailable", input.language), ...(remaining === undefined ? {} : { remaining }) };
    } finally { this.active--; }
  }
}
