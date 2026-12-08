import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  getPortalAccessByUserId,
  archivePortalAnnouncement,
  archivePortalContact,
  archivePortalDocument,
  archivePortalTraining,
  createPortalAnnouncement,
  createPortalContact,
  createPortalDocument,
  createPortalTraining,
  getPortalAdminAccess,
  getPortalAdminContent,
  getPortalContent,
  getPortalDocumentById,
  getPortalDocuments,
  updatePortalAnnouncement,
  updatePortalContact,
  updatePortalDocument,
  updatePortalTraining,
  upsertPortalAccessAdmin,
} from "./db";
import { resolvePortalAccess } from "./portalAccess";
import { storageGetSignedUrl, storagePutPrivate } from "./storage";
import {
  portalAdminProcedure,
  portalProcedure,
  protectedProcedure,
  publicProcedure,
  router,
} from "./_core/trpc";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  portal: router({
    /**
     * Returns only the signed-in user's own admission status. It deliberately
     * contains no internal portal content and never lists other users.
     */
    access: protectedProcedure.query(async ({ ctx }) => {
      const access =
        ctx.user.role === "admin"
          ? undefined
          : await getPortalAccessByUserId(ctx.user.id);
      return resolvePortalAccess(ctx.user, access);
    }),

    /**
     * Protected placeholder for the future portal modules. Keeping one real
     * portal procedure in the router makes the server-side guard executable
     * and testable before documents or announcements are introduced.
     */
    session: portalProcedure.query(({ ctx }) => ({
      role: ctx.portalAccess.role,
    })),

    /**
     * Reads only published internal content. The portal middleware runs before
     * this query, so an authenticated user without active portal access cannot
     * discover whether internal records exist.
     */
    content: portalProcedure.query(() => getPortalContent()),

    /** Returns metadata only; the private storage key is never sent to the browser. */
    documents: portalProcedure.query(() => getPortalDocuments()),

    /** Issues a short-lived URL only after the portal guard and published-status check. */
    documentDownload: portalProcedure
      .input(z.object({ documentId: z.number().int().positive() }))
      .query(async ({ input, ctx }) => {
        const document = await getPortalDocumentById(input.documentId);
        if (!document || document.status !== "published") {
          throw new TRPCError({ code: "NOT_FOUND", message: "Document niet gevonden" });
        }
        if (!document.storageKey.startsWith("private/")) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Ongeldige private documentopslag" });
        }

        const url = await storageGetSignedUrl(document.storageKey, 300);
        ctx.res.setHeader("Cache-Control", "no-store");
        return {
          url,
          fileName: document.originalFileName,
          mimeType: document.mimeType,
        };
      }),

    admin: router({
      /** All admin reads include drafts but never expose private storage keys. */
      overview: portalAdminProcedure.query(() => getPortalAdminContent()),
      access: portalAdminProcedure.query(() => getPortalAdminAccess()),

      setAccess: portalAdminProcedure
        .input(z.object({
          userId: z.number().int().positive(),
          status: z.enum(["pending", "active", "suspended"]),
          role: z.enum(["employee", "portal_admin"]),
        }))
        .mutation(async ({ input, ctx }) => {
          await upsertPortalAccessAdmin(input.userId, input.status, input.role, ctx.user.id);
          return { success: true } as const;
        }),

      createAnnouncement: portalAdminProcedure
        .input(z.object({ title: z.string().trim().min(1).max(200), body: z.string().trim().min(1).max(20000), status: z.enum(["draft", "published"]).default("draft") }))
        .mutation(async ({ input, ctx }) => {
          await createPortalAnnouncement({ ...input, publishedAt: input.status === "published" ? new Date() : null, createdByUserId: ctx.user.id });
          return { success: true } as const;
        }),
      updateAnnouncement: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive(), status: z.enum(["draft", "published", "archived"]) }))
        .mutation(async ({ input }) => { await updatePortalAnnouncement(input.id, { status: input.status, publishedAt: input.status === "published" ? new Date() : undefined }); return { success: true } as const; }),
      archiveAnnouncement: portalAdminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => { await archivePortalAnnouncement(input.id); return { success: true } as const; }),

      createContact: portalAdminProcedure
        .input(z.object({ name: z.string().trim().min(1).max(160), role: z.string().trim().min(1).max(160), department: z.string().trim().max(160).optional(), phone: z.string().trim().max(40).optional(), email: z.string().trim().email().max(320).optional(), visibility: z.enum(["visible", "hidden"]).default("hidden") }))
        .mutation(async ({ input }) => { await createPortalContact(input); return { success: true } as const; }),
      updateContact: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive(), visibility: z.enum(["visible", "hidden"]) }))
        .mutation(async ({ input }) => { await updatePortalContact(input.id, { visibility: input.visibility }); return { success: true } as const; }),
      archiveContact: portalAdminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => { await archivePortalContact(input.id); return { success: true } as const; }),

      createTraining: portalAdminProcedure
        .input(z.object({ title: z.string().trim().min(1).max(200), category: z.string().trim().min(1).max(100), description: z.string().trim().max(20000).optional(), renewalNote: z.string().trim().max(240).optional(), validUntil: z.coerce.date().optional(), linkUrl: z.string().url().max(1000).optional(), status: z.enum(["draft", "published"]).default("draft") }))
        .mutation(async ({ input }) => { await createPortalTraining(input); return { success: true } as const; }),
      updateTraining: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive(), status: z.enum(["draft", "published", "archived"]) }))
        .mutation(async ({ input }) => { await updatePortalTraining(input.id, { status: input.status }); return { success: true } as const; }),
      archiveTraining: portalAdminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => { await archivePortalTraining(input.id); return { success: true } as const; }),

      uploadDocument: portalAdminProcedure
        .input(z.object({ title: z.string().trim().min(1).max(200), category: z.string().trim().min(1).max(100), description: z.string().trim().max(20000).optional(), version: z.string().trim().max(40).optional(), originalFileName: z.string().trim().min(1).max(255), mimeType: z.enum(["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation"]), dataBase64: z.string().min(1).max(14_000_000), status: z.enum(["draft", "published"]).default("draft") }))
        .mutation(async ({ input, ctx }) => {
          const bytes = Buffer.from(input.dataBase64, "base64");
          if (bytes.length === 0 || bytes.length > 10 * 1024 * 1024) throw new TRPCError({ code: "BAD_REQUEST", message: "Document is leeg of groter dan 10 MB" });
          const safeName = input.originalFileName.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 160) || "document";
          const { key } = await storagePutPrivate(`portal-documents/${crypto.randomUUID()}-${safeName}`, bytes, input.mimeType);
          await createPortalDocument({ title: input.title, category: input.category, description: input.description, version: input.version, originalFileName: input.originalFileName, storageKey: key, mimeType: input.mimeType, fileSizeBytes: bytes.length, status: input.status, createdByUserId: ctx.user.id });
          return { success: true } as const;
        }),
      updateDocument: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive(), status: z.enum(["draft", "published", "archived"]) }))
        .mutation(async ({ input }) => { await updatePortalDocument(input.id, { status: input.status }); return { success: true } as const; }),
      archiveDocument: portalAdminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => { await archivePortalDocument(input.id); return { success: true } as const; }),
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
