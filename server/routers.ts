import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { PORTAL_DOCUMENT_CATEGORIES, PORTAL_TRAINING_CATEGORIES } from "@shared/portal";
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
  getPortalAdminStaff,
  getPortalContent,
  getPortalDocumentById,
  getPortalDocuments,
  updatePortalAnnouncement,
  updatePortalContact,
  updatePortalDocument,
  updatePortalTraining,
  createPortalTrainingRecord,
  deletePortalTrainingRecord,
  getPortalTrainingRecordById,
  getPortalTrainingRecordOwner,
  getPortalTrainingRecordsAdmin,
  getPortalTrainingRecordsForUser,
  PortalStaffUserNotFoundError,
  updatePortalTrainingRecord,
  deletePortalDocument,
  upsertPortalStaffAdmin,
  upsertPortalAccessAdmin,
  offboardPortalEmployee,
  deletePortalEmployeeAdmin,
  isProtectedPortalAdminUser,
  getPortalOnboardingForUser,
  completePortalOnboardingItem,
  getPortalOnboardingAdmin,
  createPortalOnboardingItem,
  updatePortalOnboardingItem,
  getPortalNotificationsForUser,
  markPortalNotificationRead,
  createPortalNotification,
  getPortalNotificationsAdmin,
  evaluatePortalRemindersForUser,
  evaluatePortalRemindersForActiveStaff,
  getPortalReminderSummary,
  createPortalAuditLog,
  getPortalAuditLogs,
  getM365AdminStatuses,
} from "./db";
import { isPortalOwnerAdmin, resolvePortalAccess } from "./portalAccess";
import { ENV } from "./_core/env";
import { storageGetSignedUrl, storagePutPrivate } from "./storage";
import { createPortalDocumentPreview } from "./documentPreview";
import { acceptInvitation, createEmployeeInvitation, DuplicateEmployeeEmailError, logoutEmployee, loginEmployee, requestPasswordReset, resetEmployeePassword, resendEmployeeInvitation, revokeEmployeeInvitation } from "./employeeAuth";
import { getPortalWeather, PORTAL_WEATHER_LOCATION_KEYS } from "./portalWeather";
import { getPortalCalendarStatus } from "./portalCalendar";
import { M365ServiceError, createM365CalendarEvent, deleteM365CalendarEvent, deleteM365Message, disconnectM365Connection, forwardM365Mail, getM365ConnectionStatus, getM365Message, listM365Attachments, listM365Calendar, listM365MailFolders, listM365Messages, markM365MessageRead, moveM365Message, replyM365Mail, sendM365Mail, updateM365CalendarEvent } from "./m365Service";
import {
  portalAdminProcedure,
  portalProcedure,
  protectedProcedure,
  publicProcedure,
  router,
} from "./_core/trpc";

function isLocalHostname(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "0.0.0.0" || hostname === "::1";
}

function isPublicOrigin(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && !isLocalHostname(url.hostname);
  } catch {
    return false;
  }
}

function getInvitationOrigin(req: { protocol: string; get(name: string): string | undefined }) {
  const forwardedHost = req.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = req.get("x-forwarded-proto")?.split(",")[0]?.trim() || req.protocol;
  const forwardedOrigin = forwardedHost && /^[a-z0-9.\-]+(?::\d+)?$/i.test(forwardedHost) && /^(https?|wss?)$/.test(forwardedProto)
    ? `${forwardedProto === "ws" ? "http" : forwardedProto === "wss" ? "https" : forwardedProto}://${forwardedHost}`
    : "";
  const requestOrigin = req.get("origin");

  // In the local mock flow the browser-facing Preview origin must win over a
  // stale/local APP_PUBLIC_URL value, otherwise invitation links point at the
  // sandbox loopback address. Production keeps the configured canonical URL.
  if (ENV.resendMock) {
    if (forwardedOrigin && isPublicOrigin(forwardedOrigin)) return forwardedOrigin;
    if (requestOrigin && isPublicOrigin(requestOrigin)) return requestOrigin;
  }
  if (ENV.publicUrl && (!ENV.resendMock || isPublicOrigin(ENV.publicUrl))) return ENV.publicUrl;
  if (forwardedOrigin) return forwardedOrigin;
  if (requestOrigin && /^https?:\/\/[^\s/]+$/i.test(requestOrigin)) return requestOrigin;
  if (forwardedHost && /^[a-z0-9.\-]+(?::\d+)?$/i.test(forwardedHost) && /^(https?|wss?)$/.test(forwardedProto)) {
    return `${forwardedProto === "ws" ? "http" : forwardedProto === "wss" ? "https" : forwardedProto}://${forwardedHost}`;
  }
  return `${req.protocol}://${req.get("host")}`;
}

async function safelyM365<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof M365ServiceError) {
      const code = error.status === 401 ? "UNAUTHORIZED" : error.status === 403 ? "FORBIDDEN" : error.status === 409 ? "CONFLICT" : error.status === 503 ? "PRECONDITION_FAILED" : error.status >= 500 ? "BAD_GATEWAY" : "BAD_REQUEST";
      throw new TRPCError({ code, message: error.message });
    }
    console.error("[M365] operation failed", error instanceof Error ? error.name : "unknown");
    throw new TRPCError({ code: "BAD_GATEWAY", message: "Microsoft 365 is tijdelijk niet beschikbaar." });
  }
}

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    employeeLogin: publicProcedure.input(z.object({ email: z.string().email(), password: z.string().min(1).max(200) })).mutation(async ({ input, ctx }) => {
      await loginEmployee(input.email, input.password, ctx.req, ctx.res);
      return { success: true } as const;
    }),
    requestEmployeePasswordReset: publicProcedure.input(z.object({ email: z.string().email() })).mutation(async ({ input, ctx }) => {
      await requestPasswordReset(input.email, getInvitationOrigin(ctx.req));
      return { success: true } as const;
    }),
    resetEmployeePassword: publicProcedure.input(z.object({ token: z.string().min(32).max(200), password: z.string().min(12).max(200) })).mutation(async ({ input, ctx }) => {
      const user = await resetEmployeePassword(input.token, input.password);
      await loginEmployee(user.email ?? "", input.password, ctx.req, ctx.res);
      return { success: true } as const;
    }),
    acceptEmployeeInvitation: publicProcedure.input(z.object({ token: z.string().min(32).max(200), password: z.string().min(12).max(200) })).mutation(async ({ input, ctx }) => {
      const user = await acceptInvitation(input.token, input.password);
      await loginEmployee(user.email ?? "", input.password, ctx.req, ctx.res);
      return { success: true } as const;
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      await logoutEmployee(ctx.req, ctx.res);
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
      userId: ctx.user.id,
      role: ctx.portalAccess.role,
    })),

    /**
     * Reads only published internal content. The portal middleware runs before
     * this query, so an authenticated user without active portal access cannot
     * discover whether internal records exist.
     */
    content: portalProcedure.query(() => getPortalContent()),

    /** Returns current server-fetched weather for one of the supported work locations. */
    weather: portalProcedure
      .input(z.object({ location: z.enum(PORTAL_WEATHER_LOCATION_KEYS) }))
      .query(async ({ input }) => getPortalWeather(input.location)),

    /** Legacy status contract; personal Outlook Calendar runs through portal.m365. */
    calendarStatus: portalProcedure.query(() => getPortalCalendarStatus()),
    /**
     * Backwards-compatible calendar contract. It deliberately delegates to the
     * personal /me Graph service; the old app-only /users/{mailbox} adapter is
     * no longer reachable through a portal route.
     */
    calendarView: portalProcedure
      .input(z.object({ startDateTime: z.string().datetime({ offset: true }), endDateTime: z.string().datetime({ offset: true }) }).refine(({ startDateTime, endDateTime }) => {
        const start = Date.parse(startDateTime);
        const end = Date.parse(endDateTime);
        return Number.isFinite(start) && Number.isFinite(end) && end > start && end - start <= 31 * 86_400_000;
      }, { message: "De agendaweergave mag maximaal 31 dagen beslaan." }))
      .query(async ({ input, ctx }) => {
        const calendar = await safelyM365(() => listM365Calendar(ctx.user.id, input.startDateTime, input.endDateTime));
        return {
          status: "ready" as const,
          mode: "live" as const,
          graphConfigurationPresent: true,
          missingConfiguration: [],
          message: "Outlook Calendar-afspraken geladen.",
          events: calendar.value.map((event, index) => ({
            id: event.id?.trim() || `graph-event-${index}`,
            dateKey: event.start?.dateTime?.slice(0, 10) || "",
            title: event.subject?.trim() || "Afspraak",
            start: event.start?.dateTime || "",
            end: event.end?.dateTime || "",
            isAllDay: Boolean(event.isAllDay),
            location: event.location?.displayName?.trim() || null,
          })).filter(event => event.start && event.end && event.dateKey),
        };
      }),

    m365: router({
      status: portalProcedure.query(({ ctx }) => safelyM365(() => getM365ConnectionStatus(ctx.user.id))),
      disconnect: portalProcedure.mutation(async ({ ctx }) => { await safelyM365(() => disconnectM365Connection(ctx.user.id)); return { success: true } as const; }),
      mailFolders: portalProcedure.query(({ ctx }) => safelyM365(() => listM365MailFolders(ctx.user.id))),
      messages: portalProcedure.input(z.object({ folderId: z.string().trim().min(1).max(512).default("inbox"), top: z.number().int().min(1).max(50).default(25) })).query(({ input, ctx }) => safelyM365(() => listM365Messages(ctx.user.id, input.folderId, input.top))),
      message: portalProcedure.input(z.object({ messageId: z.string().trim().min(1).max(512) })).query(({ input, ctx }) => safelyM365(() => getM365Message(ctx.user.id, input.messageId))),
      attachments: portalProcedure.input(z.object({ messageId: z.string().trim().min(1).max(512) })).query(({ input, ctx }) => safelyM365(() => listM365Attachments(ctx.user.id, input.messageId))),
      markRead: portalProcedure.input(z.object({ messageId: z.string().trim().min(1).max(512), isRead: z.boolean() })).mutation(async ({ input, ctx }) => { await safelyM365(() => markM365MessageRead(ctx.user.id, input.messageId, input.isRead)); return { success: true } as const; }),
      deleteMessage: portalProcedure.input(z.object({ messageId: z.string().trim().min(1).max(512) })).mutation(async ({ input, ctx }) => { await safelyM365(() => deleteM365Message(ctx.user.id, input.messageId)); return { success: true } as const; }),
      moveMessage: portalProcedure.input(z.object({ messageId: z.string().trim().min(1).max(512), destinationId: z.string().trim().min(1).max(512) })).mutation(({ input, ctx }) => safelyM365(() => moveM365Message(ctx.user.id, input.messageId, input.destinationId))),
      reply: portalProcedure.input(z.object({ messageId: z.string().trim().min(1).max(512), comment: z.string().max(100000) })).mutation(async ({ input, ctx }) => { await safelyM365(() => replyM365Mail(ctx.user.id, input.messageId, input.comment)); return { success: true } as const; }),
      forward: portalProcedure.input(z.object({ messageId: z.string().trim().min(1).max(512), comment: z.string().max(100000), to: z.array(z.string().email()).min(1).max(50) })).mutation(async ({ input, ctx }) => { await safelyM365(() => forwardM365Mail(ctx.user.id, input.messageId, input.comment, input.to.map(address => ({ emailAddress: { address } })))); return { success: true } as const; }),
      send: portalProcedure.input(z.object({ subject: z.string().trim().min(1).max(500), body: z.string().max(100000), bodyType: z.enum(["Text", "HTML"]).default("Text"), to: z.array(z.string().email()).min(1).max(50), cc: z.array(z.string().email()).max(50).default([]) })).mutation(async ({ input, ctx }) => { await safelyM365(() => sendM365Mail(ctx.user.id, { subject: input.subject, body: { contentType: input.bodyType, content: input.body }, toRecipients: input.to.map(address => ({ emailAddress: { address } })), ccRecipients: input.cc.map(address => ({ emailAddress: { address } })) })); return { success: true } as const; }),
      calendar: portalProcedure.input(z.object({ startDateTime: z.string().datetime({ offset: true }), endDateTime: z.string().datetime({ offset: true }) }).refine(({ startDateTime, endDateTime }) => Date.parse(endDateTime) > Date.parse(startDateTime) && Date.parse(endDateTime) - Date.parse(startDateTime) <= 31 * 86_400_000, "De agendaweergave mag maximaal 31 dagen beslaan.")).query(({ input, ctx }) => safelyM365(() => listM365Calendar(ctx.user.id, input.startDateTime, input.endDateTime))),
      createEvent: portalProcedure.input(z.object({ subject: z.string().trim().min(1).max(500), body: z.object({ contentType: z.enum(["Text", "HTML"]), content: z.string().max(100000) }).optional(), start: z.object({ dateTime: z.string().min(1), timeZone: z.string().min(1).max(100) }), end: z.object({ dateTime: z.string().min(1), timeZone: z.string().min(1).max(100) }), location: z.object({ displayName: z.string().max(500) }).optional(), isAllDay: z.boolean().optional(), reminderMinutesBeforeStart: z.number().int().min(0).max(10080).optional() })).mutation(({ input, ctx }) => safelyM365(() => createM365CalendarEvent(ctx.user.id, input))),
      updateEvent: portalProcedure.input(z.object({ eventId: z.string().trim().min(1).max(512), changes: z.record(z.string(), z.unknown()) })).mutation(({ input, ctx }) => safelyM365(() => updateM365CalendarEvent(ctx.user.id, input.eventId, input.changes))),
      deleteEvent: portalProcedure.input(z.object({ eventId: z.string().trim().min(1).max(512) })).mutation(async ({ input, ctx }) => { await safelyM365(() => deleteM365CalendarEvent(ctx.user.id, input.eventId)); return { success: true } as const; }),
    }),

    trainingRecords: portalProcedure.query(async ({ ctx }) => (await getPortalTrainingRecordsForUser(ctx.user.id)).map(({ record, ...item }) => ({ ...item, record: { ...record, storageKey: undefined, hasCertificate: Boolean(record.storageKey) } }))),

    onboarding: portalProcedure.query(({ ctx }) => getPortalOnboardingForUser(ctx.user.id)),
    completeOnboardingItem: portalProcedure.input(z.object({ itemId: z.number().int().positive() })).mutation(async ({ input, ctx }) => {
      await completePortalOnboardingItem(ctx.user.id, input.itemId);
      return { success: true } as const;
    }),
    notifications: portalProcedure.query(async ({ ctx }) => { await evaluatePortalRemindersForUser(ctx.user.id); return getPortalNotificationsForUser(ctx.user.id); }),
    markNotificationRead: portalProcedure.input(z.object({ notificationId: z.number().int().positive() })).mutation(async ({ input, ctx }) => {
      await markPortalNotificationRead(ctx.user.id, input.notificationId);
      return { success: true } as const;
    }),

    trainingRecordDownload: portalProcedure
      .input(z.object({ recordId: z.number().int().positive() }))
      .query(async ({ input, ctx }) => {
        const record = await getPortalTrainingRecordById(input.recordId);
        if (!record?.storageKey || !record.storageKey.startsWith("private/")) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Bewijsstuk niet gevonden" });
        }
        const owner = await getPortalTrainingRecordOwner(record.id);
        if (!owner || (ctx.portalAccess.role !== "portal_admin" && owner.userId !== ctx.user.id)) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Geen toegang tot dit bewijsstuk" });
        }
        const url = await storageGetSignedUrl(record.storageKey, 300);
        ctx.res.setHeader("Cache-Control", "no-store");
        return { url, fileName: record.originalFileName, mimeType: record.mimeType };
      }),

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
      documentPreview: portalProcedure
        .input(z.object({ documentId: z.number().int().positive() }))
        .query(async ({ input, ctx }) => {
          const document = await getPortalDocumentById(input.documentId);
          if (!document || document.status !== "published") {
            throw new TRPCError({ code: "NOT_FOUND", message: "Document niet gevonden" });
          }
          try {
            const preview = await createPortalDocumentPreview(document);
            ctx.res.setHeader("Cache-Control", "no-store");
            return preview;
          } catch (error) {
            console.error("[Portal] Failed to create document preview:", error);
            throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Voorvertoning kon niet worden gemaakt" });
          }
        }),

    admin: router({
      /** All admin reads include drafts but never expose private storage keys. */
      overview: portalAdminProcedure.query(() => getPortalAdminContent()),
      access: portalAdminProcedure.query(() => getPortalAdminAccess()),
      createEmployeeInvitation: portalAdminProcedure.input(z.object({
        email: z.string().trim().email().max(320), firstName: z.string().trim().min(1).max(160), lastName: z.string().trim().min(1).max(160), jobTitle: z.string().trim().min(1).max(160), workLocation: z.string().trim().min(1).max(160), phone: z.string().trim().max(40).optional(), role: z.enum(["employee", "portal_admin"]).default("employee"),
      })).mutation(async ({ input, ctx }) => {
        if (input.role === "portal_admin" && !isPortalOwnerAdmin(ctx.user)) throw new TRPCError({ code: "FORBIDDEN", message: "Alleen de hoofdbeheerder kan beheerdersrechten toekennen" });
        const origin = getInvitationOrigin(ctx.req);
        try { return await createEmployeeInvitation({ ...input, createdByUserId: ctx.user.id, origin }); }
        catch (error) { if (error instanceof DuplicateEmployeeEmailError) throw new TRPCError({ code: "CONFLICT", message: error.message }); throw error; }
      }),
      staff: portalAdminProcedure.query(() => getPortalAdminStaff()),
      startEmployeePasswordReset: portalAdminProcedure
        .input(z.object({ userId: z.number().int().positive() }))
        .mutation(async ({ input, ctx }) => {
          const staff = (await getPortalAdminStaff()).find(item => item.userId === input.userId);
          if (!staff?.businessEmail || staff.accountStatus !== "active") throw new TRPCError({ code: "BAD_REQUEST", message: "Alleen actieve accounts kunnen een resetlink ontvangen." });
          await requestPasswordReset(staff.businessEmail, getInvitationOrigin(ctx.req));
          await createPortalAuditLog({ actorUserId: ctx.user.id, action: "staff.password_reset_requested", targetType: "staff", targetId: input.userId, detail: "Wachtwoordreset gestart via beheerportaal" });
          return { success: true } as const;
        }),
      securityStatus: portalAdminProcedure.query(() => ({
        checkedAt: new Date().toISOString(),
        checks: [
          { key: "authorization", label: "Server-side beheerautorisatie", status: "active", detail: "portalAdminProcedure beschermt alle beheerfuncties." },
          { key: "privateStorage", label: "Private documentopslag", status: "active", detail: "Documenten worden via tijdelijke beveiligde links aangeboden." },
          { key: "explicitAccess", label: "Expliciete portaaltoegang", status: "active", detail: "Alleen actieve toegang en de portal_admin-rol geven toegang." },
          { key: "auditLog", label: "Beheerlogboek", status: "active", detail: "Beveiligingsrelevante beheeracties worden vastgelegd." },
        ],
      })),
      m365Statuses: portalAdminProcedure.query(() => getM365AdminStatuses()),
      auditLog: portalAdminProcedure
        .input(z.object({ limit: z.number().int().min(1).max(200).optional() }).optional())
        .query(({ input }) => getPortalAuditLogs(input?.limit ?? 100)),
      trainingRecords: portalAdminProcedure.query(async () => (await getPortalTrainingRecordsAdmin()).map(({ record, ...item }) => ({ ...item, record: { ...record, storageKey: undefined, hasCertificate: Boolean(record.storageKey) } }))),
      onboarding: portalAdminProcedure.query(() => getPortalOnboardingAdmin()),
      createOnboardingItem: portalAdminProcedure.input(z.object({ title: z.string().trim().min(1).max(200), description: z.string().trim().max(20000).optional(), dueAt: z.coerce.date().optional(), sortOrder: z.number().int().min(0).max(10000).default(0) })).mutation(async ({ input, ctx }) => {
        await createPortalOnboardingItem({ ...input, status: "active", createdByUserId: ctx.user.id });
        await createPortalAuditLog({ actorUserId: ctx.user.id, action: "onboarding_item.created", targetType: "onboarding_item", detail: "Onboardingonderdeel aangemaakt" });
        return { success: true } as const;
      }),
      updateOnboardingItem: portalAdminProcedure.input(z.object({ id: z.number().int().positive(), status: z.enum(["active", "archived"]) })).mutation(async ({ input, ctx }) => {
        await updatePortalOnboardingItem(input.id, input.status);
        await createPortalAuditLog({ actorUserId: ctx.user.id, action: "onboarding_item.status_changed", targetType: "onboarding_item", targetId: input.id, detail: `Status: ${input.status}` });
        return { success: true } as const;
      }),
      notifications: portalAdminProcedure.query(async () => { await evaluatePortalRemindersForActiveStaff(); return getPortalNotificationsAdmin(); }),
      reminderSummary: portalAdminProcedure.query(async () => { await evaluatePortalRemindersForActiveStaff(); return getPortalReminderSummary(); }),
      recalculateReminders: portalAdminProcedure.mutation(async () => { await evaluatePortalRemindersForActiveStaff(); return { success: true } as const; }),
      createNotification: portalAdminProcedure.input(z.object({ userId: z.number().int().positive(), title: z.string().trim().min(1).max(200), body: z.string().trim().min(1).max(20000), kind: z.enum(["info", "action", "warning"]).default("info") })).mutation(async ({ input, ctx }) => {
        await createPortalNotification({ ...input, createdByUserId: ctx.user.id });
        await createPortalAuditLog({ actorUserId: ctx.user.id, action: "notification.created", targetType: "notification", targetId: input.userId, detail: `Interne melding aangemaakt (${input.kind})` });
        return { success: true } as const;
      }),
      documentPreview: portalAdminProcedure
        .input(z.object({ documentId: z.number().int().positive() }))
        .query(async ({ input, ctx }) => {
          const document = await getPortalDocumentById(input.documentId);
          if (!document || document.status === "archived") {
            throw new TRPCError({ code: "NOT_FOUND", message: "Document niet gevonden" });
          }
          try {
            const preview = await createPortalDocumentPreview(document);
            ctx.res.setHeader("Cache-Control", "no-store");
            return preview;
          } catch (error) {
            console.error("[Portal] Failed to create admin document preview:", error);
            throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Voorvertoning kon niet worden gemaakt" });
          }
        }),
      deleteDocument: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive() }))
        .mutation(async ({ input, ctx }) => {
          await deletePortalDocument(input.id);
          await createPortalAuditLog({ actorUserId: ctx.user.id, action: "document.deleted", targetType: "document", targetId: input.id, detail: "Document definitief verwijderd" });
          return { success: true } as const;
        }),

      upsertStaff: portalAdminProcedure
        .input(z.object({
          userId: z.number().int().positive(),
          firstName: z.string().trim().min(1).max(160),
          lastName: z.string().trim().min(1).max(160),
          businessEmail: z.string().trim().email().max(320),
          phone: z.string().trim().max(40).optional(),
          jobTitle: z.string().trim().min(1).max(160),
          workLocation: z.string().trim().min(1).max(160),
          accountIdentifier: z.string().trim().max(160).optional(),
          status: z.enum(["active", "inactive"]),
        }))
        .mutation(async ({ input, ctx }) => {
          try {
            await upsertPortalStaffAdmin(input, ctx.user.id);
            await createPortalAuditLog({ actorUserId: ctx.user.id, action: "staff.saved", targetType: "staff", targetId: input.userId, detail: "Medewerkersprofiel bijgewerkt" });
          } catch (error) {
            if (error instanceof PortalStaffUserNotFoundError) {
              throw new TRPCError({ code: "BAD_REQUEST", message: "Kies een bestaand account. De medewerker moet eerst één keer inloggen." });
            }
            const databaseCode = (error as { code?: unknown } | null)?.code;
            if (databaseCode === "ER_NO_SUCH_TABLE" || databaseCode === "ER_BAD_FIELD_ERROR") {
              throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "De medewerkersdatabase is nog niet volledig beschikbaar." });
            }
            if (error instanceof Error && error.message.includes("al aan een ander account")) {
              throw new TRPCError({ code: "CONFLICT", message: error.message });
            }
            console.error("[Portal] Failed to save staff member:", error);
            throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Medewerker kon niet worden opgeslagen. Probeer het opnieuw." });
          }
          return { success: true } as const;
        }),

      setAccess: portalAdminProcedure
        .input(z.object({
          userId: z.number().int().positive(),
          status: z.enum(["pending", "active", "suspended"]),
          role: z.enum(["employee", "portal_admin"]),
        }))
        .mutation(async ({ input, ctx }) => {
          if (input.userId === ctx.user.id && input.status !== "active") {
            throw new TRPCError({ code: "BAD_REQUEST", message: "Je kunt de eigen actieve hoofdbeheertoegang niet intrekken." });
          }
          if (input.role === "portal_admin" && !isPortalOwnerAdmin(ctx.user)) {
            throw new TRPCError({ code: "FORBIDDEN", message: "Alleen de hoofdbeheerder kan beheerdersrechten toekennen" });
          }
          const targetAccess = await getPortalAccessByUserId(input.userId);
          if (
            targetAccess?.role === "portal_admin" &&
            (input.role !== "portal_admin" || input.status !== "active") &&
            !isPortalOwnerAdmin(ctx.user)
          ) {
            throw new TRPCError({ code: "FORBIDDEN", message: "Alleen de hoofdbeheerder kan een portalbeheerder degraderen of blokkeren" });
          }
          if (await isProtectedPortalAdminUser(input.userId)) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "De hoofdbeheerder kan niet worden geblokkeerd of gedegradeerd." });
          }
          await upsertPortalAccessAdmin(input.userId, input.status, input.role, ctx.user.id);
          await createPortalAuditLog({ actorUserId: ctx.user.id, action: input.status === "suspended" ? "access.revoked" : input.role === "portal_admin" ? "role.changed" : "access.changed", targetType: "user", targetId: input.userId, detail: `Status: ${input.status}; rol: ${input.role}` });
          return { success: true } as const;
        }),

      resendEmployeeInvitation: portalAdminProcedure
        .input(z.object({ userId: z.number().int().positive() }))
        .mutation(async ({ input, ctx }) => {
          try {
            await resendEmployeeInvitation({ userId: input.userId, createdByUserId: ctx.user.id, origin: getInvitationOrigin(ctx.req) });
          } catch (error) {
            throw new TRPCError({ code: "BAD_REQUEST", message: error instanceof Error ? error.message : "De uitnodiging kon niet opnieuw worden verstuurd." });
          }
          await createPortalAuditLog({ actorUserId: ctx.user.id, action: "staff.invitation_resent", targetType: "staff", targetId: input.userId, detail: "Activatielink opnieuw verstuurd" });
          return { success: true } as const;
        }),

      revokeEmployeeInvitation: portalAdminProcedure
        .input(z.object({ userId: z.number().int().positive() }))
        .mutation(async ({ input, ctx }) => {
          try { await revokeEmployeeInvitation(input.userId); }
          catch (error) { throw new TRPCError({ code: "BAD_REQUEST", message: error instanceof Error ? error.message : "De uitnodiging kon niet worden ingetrokken." }); }
          await createPortalAuditLog({ actorUserId: ctx.user.id, action: "staff.invitation_revoked", targetType: "staff", targetId: input.userId, detail: "Openstaande uitnodiging ingetrokken" });
          return { success: true } as const;
        }),

      offboardEmployee: portalAdminProcedure
        .input(z.object({ userId: z.number().int().positive() }))
        .mutation(async ({ input, ctx }) => {
          if (input.userId === ctx.user.id || await isProtectedPortalAdminUser(input.userId)) throw new TRPCError({ code: "BAD_REQUEST", message: "De hoofdbeheerder kan niet worden geblokkeerd of uit dienst gezet." });
          await offboardPortalEmployee(input.userId);
          await createPortalAuditLog({ actorUserId: ctx.user.id, action: "staff.offboarded", targetType: "staff", targetId: input.userId, detail: "Medewerker uit dienst: toegang geblokkeerd" });
          return { success: true } as const;
        }),

      deleteEmployee: portalAdminProcedure
        .input(z.object({ userId: z.number().int().positive() }))
        .mutation(async ({ input, ctx }) => {
          if (input.userId === ctx.user.id || await isProtectedPortalAdminUser(input.userId)) throw new TRPCError({ code: "BAD_REQUEST", message: "De hoofdbeheerder kan niet worden verwijderd." });
          await deletePortalEmployeeAdmin(input.userId);
          await createPortalAuditLog({ actorUserId: ctx.user.id, action: "staff.deleted", targetType: "staff", targetId: input.userId, detail: "Medewerkersaccount definitief verwijderd" });
          return { success: true } as const;
        }),

      createAnnouncement: portalAdminProcedure
        .input(z.object({ title: z.string().trim().min(1).max(200), body: z.string().trim().min(1).max(20000), status: z.enum(["draft", "published"]).default("draft") }))
        .mutation(async ({ input, ctx }) => {
          await createPortalAnnouncement({ ...input, publishedAt: input.status === "published" ? new Date() : null, createdByUserId: ctx.user.id });
          await createPortalAuditLog({ actorUserId: ctx.user.id, action: "announcement.created", targetType: "announcement", detail: `Mededeling aangemaakt (${input.status})` });
          return { success: true } as const;
        }),
      updateAnnouncement: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive(), status: z.enum(["draft", "published", "archived"]) }))
        .mutation(async ({ input, ctx }) => { await updatePortalAnnouncement(input.id, { status: input.status, publishedAt: input.status === "published" ? new Date() : undefined }); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "announcement.changed", targetType: "announcement", targetId: input.id, detail: `Status: ${input.status}` }); return { success: true } as const; }),
      archiveAnnouncement: portalAdminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input, ctx }) => { await archivePortalAnnouncement(input.id); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "announcement.archived", targetType: "announcement", targetId: input.id, detail: "Mededeling verborgen" }); return { success: true } as const; }),

      createContact: portalAdminProcedure
        .input(z.object({ name: z.string().trim().min(1).max(160), role: z.string().trim().min(1).max(160), department: z.string().trim().max(160).optional(), phone: z.string().trim().max(40).optional(), email: z.string().trim().email().max(320).optional(), visibility: z.enum(["visible", "hidden"]).default("hidden") }))
        .mutation(async ({ input, ctx }) => { await createPortalContact(input); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "contact.created", targetType: "contact", detail: "Intern contact aangemaakt" }); return { success: true } as const; }),
      updateContact: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive(), visibility: z.enum(["visible", "hidden"]) }))
        .mutation(async ({ input, ctx }) => { await updatePortalContact(input.id, { visibility: input.visibility }); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "contact.changed", targetType: "contact", targetId: input.id, detail: `Zichtbaarheid: ${input.visibility}` }); return { success: true } as const; }),
      archiveContact: portalAdminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input, ctx }) => { await archivePortalContact(input.id); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "contact.archived", targetType: "contact", targetId: input.id, detail: "Intern contact verborgen" }); return { success: true } as const; }),

      createTraining: portalAdminProcedure
        .input(z.object({ title: z.string().trim().min(1).max(200), category: z.string().trim().min(1).max(100), description: z.string().trim().max(20000).optional(), renewalNote: z.string().trim().max(240).optional(), validUntil: z.coerce.date().optional(), linkUrl: z.string().url().max(1000).optional(), status: z.enum(["draft", "published"]).default("draft") }))
        .mutation(async ({ input, ctx }) => { await createPortalTraining(input); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "training.created", targetType: "training", detail: `Opleiding aangemaakt (${input.status})` }); return { success: true } as const; }),
      updateTraining: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive(), status: z.enum(["draft", "published", "archived"]) }))
        .mutation(async ({ input, ctx }) => { await updatePortalTraining(input.id, { status: input.status }); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "training.changed", targetType: "training", targetId: input.id, detail: `Status: ${input.status}` }); return { success: true } as const; }),
      archiveTraining: portalAdminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input, ctx }) => { await archivePortalTraining(input.id); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "training.archived", targetType: "training", targetId: input.id, detail: "Opleiding verborgen" }); return { success: true } as const; }),

      saveTrainingRecord: portalAdminProcedure
        .input(z.object({
          id: z.number().int().positive().optional(),
          staffId: z.number().int().positive(),
          category: z.enum(PORTAL_TRAINING_CATEGORIES),
          title: z.string().trim().min(1).max(200),
          provider: z.string().trim().max(200).optional(),
          achievedAt: z.coerce.date(),
          validUntil: z.coerce.date().optional(),
          originalFileName: z.string().trim().min(1).max(255).optional(),
          mimeType: z.enum(["application/pdf", "image/jpeg", "image/png", "image/webp"]).optional(),
          dataBase64: z.string().min(1).max(14_000_000).optional(),
        }))
        .mutation(async ({ input, ctx }) => {
          if (input.dataBase64 && (!input.originalFileName || !input.mimeType)) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "Bestandsnaam en bestandstype zijn vereist" });
          }
          const common = {
            staffId: input.staffId,
            category: input.category,
            title: input.title,
            provider: input.provider || null,
            achievedAt: input.achievedAt,
            validUntil: input.validUntil || null,
          };
          let fileFields: Record<string, unknown> = {};
          if (input.dataBase64 && input.originalFileName && input.mimeType) {
            const bytes = Buffer.from(input.dataBase64, "base64");
            if (bytes.length === 0 || bytes.length > 10 * 1024 * 1024) throw new TRPCError({ code: "BAD_REQUEST", message: "Bewijsstuk is leeg of groter dan 10 MB" });
            const safeName = input.originalFileName.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 160) || "bewijsstuk";
            const { key } = await storagePutPrivate(`portal-training/${crypto.randomUUID()}-${safeName}`, bytes, input.mimeType);
            fileFields = { originalFileName: input.originalFileName, storageKey: key, mimeType: input.mimeType, fileSizeBytes: bytes.length };
          }
          if (input.id) { await updatePortalTrainingRecord(input.id, { ...common, ...fileFields }); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "training_record.changed", targetType: "training_record", targetId: input.id, detail: "Opleidingsregistratie bijgewerkt" }); }
          else { await createPortalTrainingRecord({ ...common, ...fileFields, createdByUserId: ctx.user.id }); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "training_record.created", targetType: "training_record", detail: "Opleidingsregistratie aangemaakt" }); }
          return { success: true } as const;
        }),
      deleteTrainingRecord: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive() }))
        .mutation(async ({ input, ctx }) => { await deletePortalTrainingRecord(input.id); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "training_record.deleted", targetType: "training_record", targetId: input.id, detail: "Opleidingsregistratie verwijderd" }); return { success: true } as const; }),

      uploadDocument: portalAdminProcedure
        .input(z.object({ title: z.string().trim().min(1).max(200), category: z.enum(PORTAL_DOCUMENT_CATEGORIES), description: z.string().trim().max(20000).optional(), version: z.string().trim().max(40).optional(), originalFileName: z.string().trim().min(1).max(255), mimeType: z.enum(["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation"]), dataBase64: z.string().min(1).max(14_000_000), status: z.enum(["draft", "published"]).default("draft") }))
        .mutation(async ({ input, ctx }) => {
          const bytes = Buffer.from(input.dataBase64, "base64");
          if (bytes.length === 0 || bytes.length > 10 * 1024 * 1024) throw new TRPCError({ code: "BAD_REQUEST", message: "Document is leeg of groter dan 10 MB" });
          const safeName = input.originalFileName.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 160) || "document";
          const { key } = await storagePutPrivate(`portal-documents/${crypto.randomUUID()}-${safeName}`, bytes, input.mimeType);
          await createPortalDocument({ title: input.title, category: input.category, description: input.description, version: input.version, originalFileName: input.originalFileName, storageKey: key, mimeType: input.mimeType, fileSizeBytes: bytes.length, status: input.status, createdByUserId: ctx.user.id });
          await createPortalAuditLog({ actorUserId: ctx.user.id, action: "document.uploaded", targetType: "document", detail: `Document geüpload (${input.status})` });
          return { success: true } as const;
        }),
      replaceDocument: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive(), originalFileName: z.string().trim().min(1).max(255), mimeType: z.enum(["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation"]), dataBase64: z.string().min(1).max(14_000_000), version: z.string().trim().max(40).optional() }))
        .mutation(async ({ input, ctx }) => {
          const document = await getPortalDocumentById(input.id);
          if (!document || document.status === "archived" || !document.storageKey.startsWith("private/")) throw new TRPCError({ code: "NOT_FOUND", message: "Document niet gevonden" });
          const bytes = Buffer.from(input.dataBase64, "base64");
          if (bytes.length === 0 || bytes.length > 10 * 1024 * 1024) throw new TRPCError({ code: "BAD_REQUEST", message: "Document is leeg of groter dan 10 MB" });
          const safeName = input.originalFileName.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 160) || "document";
          const { key } = await storagePutPrivate(`portal-documents/${crypto.randomUUID()}-${safeName}`, bytes, input.mimeType);
          await updatePortalDocument(input.id, { originalFileName: input.originalFileName, storageKey: key, mimeType: input.mimeType, fileSizeBytes: bytes.length, version: input.version });
          await createPortalAuditLog({ actorUserId: ctx.user.id, action: "document.replaced", targetType: "document", targetId: input.id, detail: "Documentbestand vervangen" });
          return { success: true } as const;
        }),
      updateDocument: portalAdminProcedure
        .input(z.object({ id: z.number().int().positive(), status: z.enum(["draft", "published", "archived"]) }))
        .mutation(async ({ input, ctx }) => { await updatePortalDocument(input.id, { status: input.status }); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "document.status_changed", targetType: "document", targetId: input.id, detail: `Status: ${input.status}` }); return { success: true } as const; }),
  archiveDocument: portalAdminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input, ctx }) => { await archivePortalDocument(input.id); await createPortalAuditLog({ actorUserId: ctx.user.id, action: "document.archived", targetType: "document", targetId: input.id, detail: "Document verborgen" }); return { success: true } as const; }),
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
