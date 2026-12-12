import { z } from "zod";

export const AI_CONSENT_VERSION = "2026-12-11-v1";
export const AI_MODEL = "gpt-6-luna";
export const AI_LIMITS = Object.freeze({
  perConversation: 10,
  perNetworkHour: 20,
  perProjectDay: 100,
  maxMessages: 8,
  maxQuestionChars: 400,
  maxTranscriptChars: 9000,
  maxSourceChars: 10000,
  maxRequestBytes: 24000,
  maxOutputTokens: 900,
  timeoutMs: 20000,
  maxConcurrent: 2,
});

export const aiChatInputSchema = z.object({
  consent: z.literal(true),
  consentVersion: z.literal(AI_CONSENT_VERSION),
  sessionToken: z.string().min(30).max(300),
  language: z.enum(["nl", "en", "ar", "tr"]),
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(1800),
  }).strict()).min(1).max(AI_LIMITS.maxMessages),
  currentPath: z.string().max(100).optional(),
}).strict().superRefine((value, context) => {
  const last = value.messages[value.messages.length - 1];
  if (last.role !== "user" || last.content.length > AI_LIMITS.maxQuestionChars) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "Invalid latest question" });
  }
  if (value.messages.reduce((size, message) => size + message.content.length, 0) > AI_LIMITS.maxTranscriptChars) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "Conversation too long" });
  }
});

export type AiChatInput = z.infer<typeof aiChatInputSchema>;
export type AiChatReply = {
  kind: "ai" | "local" | "limited" | "unavailable" | "guardrail";
  language: "nl" | "en" | "ar" | "tr";
  text: string;
  links: Array<{ href: string; label: string }>;
  suggestions?: string[];
  remaining?: number;
  redactUserMessage?: boolean;
};
