import { AI_LIMITS, aiChatInputSchema } from "../../shared/assistant-ai";
import { publicProcedure, router } from "../_core/trpc";
import { AssistantService, type AssistantDependencies } from "./service";

export function createAssistantRouter(dependencies: AssistantDependencies = {}) {
  const service = new AssistantService(dependencies);
  return router({
    createSession: publicProcedure.mutation(({ ctx }) => service.createSession(ctx.req)),
    chat: publicProcedure.input(aiChatInputSchema).mutation(({ input, ctx }) => service.chat(input, ctx.req, ctx.res)),
    status: publicProcedure.query(() => ({ limits: AI_LIMITS })),
  });
}

export const assistantRouter = createAssistantRouter();
