import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { TrpcContext } from "./_core/context";
import { appRouter } from "./routers";
import { render, renderSitemap } from "../client/src/entry-server";
import { isPortalAdmin, isPortalOwnerAdmin, resolvePortalAccess } from "./portalAccess";
import { getPortalDocumentSection } from "../shared/portal";
import { getPortalCertificateReminderType, shouldSendPortalReminder } from "./db";

type TestUser = NonNullable<TrpcContext["user"]>;

function createContext(user: TestUser | null): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => undefined,
    } as unknown as TrpcContext["res"],
  };
}

function user(role: "user" | "admin", id = 999999): TestUser {
  const now = new Date();
  return {
    id,
    openId: `employee-portal-test-${role}-${id}`,
    email: `${role}-${id}@example.com`,
    name: "Portal testgebruiker",
    loginMethod: "test",
    role,
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  };
}

describe("employee portal route and authorization", () => {
  const portalSource = [readFileSync("client/src/pages/EmployeePortal.tsx", "utf8"), readFileSync("client/src/pages/DocumentsLibrary.tsx", "utf8"), readFileSync("client/src/pages/DocumentPreview.tsx", "utf8")].join("\n");
  const portalCss = readFileSync("client/src/pages/EmployeePortal.css", "utf8");

  it("renders /medewerkers as a noindex access gate and never as a public content page", () => {
    const result = render("/medewerkers", {
      isProduction: true,
      requestOrigin: "https://www.zorgkompasgroep.nl",
    });

    expect(result.status).toBe(200);
    expect(result.path).toBe("/medewerkers");
    expect(result.head).toContain("Medewerkersportaal | Zorgkompas Groep");
    expect(result.head).toContain('name="robots" content="noindex, nofollow"');
    expect(result.head).not.toContain('data-seo="page"');
    expect(result.body).toContain("Toegang controleren");
    expect(result.body).not.toContain("protocollen");
    expect(result.body).not.toContain("cliënt");
  });

  it("serves the password-reset request route through the noindex portal shell", () => {
    const result = render("/medewerkers/wachtwoord-vergeten", {
      isProduction: true,
      requestOrigin: "https://www.zorgkompasgroep.nl",
    });

    expect(result.status).toBe(200);
    expect(result.path).toBe("/medewerkers/wachtwoord-vergeten");
    expect(result.head).toContain('name="robots" content="noindex, nofollow"');
    expect(result.body).toContain("Toegang controleren");
    expect(portalSource).toContain('window.location.pathname === "/medewerkers/wachtwoord-vergeten"');
  });

  it("does not add the internal route to the public sitemap", () => {
    expect(renderSitemap()).not.toContain("/medewerkers");
  });

  it("fails closed for a normal signed-in user without an explicit assignment", () => {
    const decision = resolvePortalAccess(user("user"));
    expect(decision).toEqual({
      authorized: false,
      status: "not-approved",
      role: null,
      source: "none",
    });
  });

  it("allows only an active explicit employee assignment", () => {
    const pending = resolvePortalAccess(user("user"), {
      status: "pending",
      role: "employee",
    });
    const active = resolvePortalAccess(user("user"), {
      status: "active",
      role: "employee",
    });
    const suspended = resolvePortalAccess(user("user"), {
      status: "suspended",
      role: "employee",
    });

    expect(pending.authorized).toBe(false);
    expect(active.authorized).toBe(true);
    expect(suspended.authorized).toBe(false);
  });

  it("keeps existing application admins as the explicit bootstrap portal admin", () => {
    const decision = resolvePortalAccess(user("admin"));
    expect(decision.authorized).toBe(true);
    expect(decision.role).toBe("portal_admin");
    expect(isPortalAdmin(decision)).toBe(true);
  });

  it("protects the real portal session procedure from unauthenticated callers", async () => {
    const caller = appRouter.createCaller(createContext(null));
    await expect(caller.portal.session()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("protects the Fase 4 content procedure from unauthenticated callers", async () => {
    const caller = appRouter.createCaller(createContext(null));
    await expect(caller.portal.content()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("protects the Fase 5 document procedures from unauthenticated callers", async () => {
    const caller = appRouter.createCaller(createContext(null));
    await expect(caller.portal.documents()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(caller.portal.documentDownload({ documentId: 1 })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("allows the real portal session procedure for an existing admin", async () => {
    const caller = appRouter.createCaller(createContext(user("admin", 999998)));
    await expect(caller.portal.session()).resolves.toEqual({
      userId: 999998,
      role: "portal_admin",
    });
  });

  it("keeps the Fase 3 shell behind active portal access with verified external destinations", () => {
    expect(portalSource).toContain('https://app.shiftbase.com/');
    expect(portalSource).toContain('https://zilliz.app/zilliz/');
    expect(portalSource).toContain('target="_blank"');
    expect(portalSource).toContain('rel="noopener noreferrer"');
    expect(portalSource).toContain("return accessQuery.data.authorized ? (");
    expect(portalSource).toContain('<PortalShell logout={logout} isAdmin=');
    expect(portalSource).toContain("Protocollen, formulieren en werkinstructies.");
    expect(portalSource).toContain("Medicatieprotocollen en afspraken.");
    expect(portalSource).toContain("Scholing, certificaten en BHV.");
    expect(portalSource).toContain("Nieuws en interne communicatie.");
    expect(portalSource).toContain("Belangrijke interne telefoonnummers.");
    expect(portalSource).toContain("/medewerkers/onderdelen/contacten");
  });

  it("uses a two-column desktop shell and one-column mobile app tiles", () => {
    expect(portalCss).toContain("grid-template-columns: repeat(2, minmax(0, 1fr));");
    expect(portalCss).toContain("grid-template-columns: 1fr;");
    expect(portalCss).toContain("@media (max-width: 600px)");
  });

  it("places the three work apps in one desktop row", () => {
    expect(portalCss).toContain(".employee-portal-tile-grid");
    expect(portalCss).toContain("grid-template-columns: repeat(3, minmax(0, 1fr));");
    expect(portalCss).toContain(".employee-portal-tile-grid::-webkit-scrollbar");
    expect(portalCss).toContain(".employee-portal-tile-grid");
  });

  it("keeps the agenda inside the centered portal header", () => {
    expect(portalCss).toContain("grid-template-columns: minmax(0, 1fr) minmax(0, 500px);");
    expect(portalCss).toContain(".employee-portal-shell-heading > div:first-child");
    expect(portalCss).toContain("grid-template-columns: minmax(0, 1fr);\n    align-items: start;");
  });

  it("shows one swipeable agenda day at a time", () => {
    expect(portalSource).toContain("onScroll={handleDateScroll}");
    expect(portalSource).toContain("track.scrollTo({ left: index * track.clientWidth");
    expect(portalCss).toContain("scroll-snap-type: x mandatory;");
    expect(portalCss).toContain("flex: 0 0 100%;");
    expect(portalCss).toContain("scroll-snap-align: start;");
  });

  it("offers clear previous and next day navigation", () => {
    expect(portalSource).toContain('aria-label="Vorige dag"');
    expect(portalSource).toContain('aria-label="Volgende dag"');
    expect(portalSource).toContain('Dag {selectedIndex + 1} van {dates.length}');
    expect(portalCss).toContain(".employee-portal-agenda-navigation");
  });

  it("shows five portal tiles on desktop and enables swipe scrolling below desktop", () => {
    expect(portalCss).toContain("grid-template-columns: repeat(5, minmax(0, 1fr));");
    expect(portalCss).toContain("@media (max-width: 900px)");
    expect(portalCss).toContain("scroll-snap-type: x mandatory;");
    expect(portalCss).toContain("-webkit-overflow-scrolling: touch;");
  });

  it("links the Microsoft Word tile to the official Word Online environment", () => {
    expect(portalSource).toContain("https://www.microsoft365.com/launch/word");
    expect(portalSource).toContain("<strong>Microsoft Word</strong>");
    expect(portalSource).toContain("target=\"_blank\"");
    expect(portalSource).toContain("rel=\"noopener noreferrer\"");
  });

  it("reuses the public transparent logo and compass navigation in the portal header", () => {
    expect(portalSource).toContain('import { Logo } from "../components/site/Shell";');
    expect(portalSource).toContain('<div className="employee-portal-brand"><Logo /></div>');
    expect(portalSource).toContain('<Link className="employee-portal-label" href="/medewerkers">Medewerkersportaal</Link>');
    expect(portalCss).toContain(".employee-portal-brand .brand");
    expect(portalCss).toContain("background: transparent;");
  });

  it("renders neutral empty states for Fase 4 until an administrator publishes records", () => {
    expect(portalSource).toContain("Er zijn nog geen mededelingen geplaatst.");
    expect(portalSource).toContain("Er zijn nog geen interne contactgegevens geplaatst.");
    expect(portalSource).toContain("Er zijn nog geen registraties voor deze categorie.");
    expect(portalSource).toContain("trpc.portal.content.useQuery");
    expect(portalSource).not.toContain("06-00000000");
  });

  it("keeps document storage private and never exposes the storage key in the list", () => {
    expect(portalSource).toContain("Er zijn nog geen documenten geplaatst.");
    expect(portalSource).toContain("trpc.portal.documents.useQuery");
    expect(portalSource).toContain("Downloadlink");
    expect(portalSource).not.toContain("/manus-storage/private/");

    const routerSource = readFileSync("server/routers.ts", "utf8");
    expect(routerSource).toContain('document.storageKey.startsWith("private/")');
    expect(routerSource).toContain("storageGetSignedUrl(document.storageKey, 300)");
    expect(routerSource).toContain('ctx.res.setHeader("Cache-Control", "no-store")');
  });

  it("supports the controlled document categories and admin-only lifecycle actions", async () => {
    const routerSource = readFileSync("server/routers.ts", "utf8");
    const sharedSource = readFileSync("shared/portal.ts", "utf8");
    for (const category of ["Protocollen", "Werkinstructies", "Medicatie", "Veiligheid en BHV", "Formulieren", "Personeelsinformatie", "Kwaliteit en HKZ"]) {
      expect(sharedSource).toContain(`"${category}"`);
    }
    expect(portalSource).toContain("PORTAL_DOCUMENT_CATEGORIES.map");
    expect(portalSource).not.toContain("submitReplacement");
    expect(routerSource).toContain('status: z.enum(["draft", "published", "archived"])');
    expect(routerSource).toContain("replaceDocument: portalAdminProcedure");
    expect(routerSource).toContain("archiveDocument: portalAdminProcedure");
    expect(routerSource).toContain('dataBase64: z.string().min(1).max(14_000_000)');

    const caller = appRouter.createCaller(createContext(null));
    await expect(caller.portal.admin.replaceDocument({
      id: 1,
      originalFileName: "replacement.pdf",
      mimeType: "application/pdf",
      dataBase64: "ZmFrZQ==",
    })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.portal.admin.updateDocument({ id: 1, status: "archived" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("provides employee-safe document search and category filtering", () => {
    expect(portalSource).toContain('type="search"');
    expect(portalSource).toContain("documentSearch");
    expect(portalSource).toContain("documentCategory");
    expect(portalSource).toContain("keywords.some");
    expect(portalSource).toContain("titleKeywords");
    expect(portalSource).toContain("excludedTitleKeywords");
    expect(portalSource).toContain("Geen documenten gevonden met deze zoekopdracht of categorie.");
    expect(portalCss).toContain(".employee-portal-document-filters");
    expect(portalCss).toContain("grid-template-columns: 1fr;");

    const routerSource = readFileSync("server/routers.ts", "utf8");
    expect(routerSource).toContain('document.status !== "published"');
    expect(routerSource).toContain("storageGetSignedUrl(document.storageKey, 300)");
  });

  it("keeps the employee document tiles aligned with the requested portal categories", () => {
    expect(portalSource).not.toContain("<strong>Alle documenten</strong>");
    expect(portalSource).toContain('>(categoryOptions[0] ?? "Protocollen")');
    for (const category of ["Protocollen", "Werkinstructies", "Veiligheid en BHV", "Formulieren"]) {
      expect(portalSource).toContain(category);
    }
    expect(portalSource).toContain("categoryLabels[category] ?? category");
    expect(portalSource).toContain("document.category === category");
    expect(portalSource).toContain("document.category === documentCategory");
  });

  it("requires confirmation before a document is archived", () => {
    expect(portalSource).toContain("changeDocumentStatus");
    expect(portalSource).toContain("window.confirm");
    expect(portalSource).toContain("Het blijft als gearchiveerd record bewaard");
    expect(portalSource).toContain("documentStatusMutation.isPending");
  });

  it("provides admin lifecycle controls for announcements, contacts and training", () => {
    expect(portalSource).toContain("Interne inhoud beheren");
    expect(portalSource).toContain("contactStatusMutation");
    expect(portalSource).toContain("trainingStatusMutation");
    expect(portalSource).toContain('confirmArchive("mededeling"');
    expect(portalSource).toContain('confirmArchive("contact"');
    expect(portalSource).toContain('confirmArchive("opleiding"');
    const routerSource = readFileSync("server/routers.ts", "utf8");
    expect(routerSource).toContain("archiveAnnouncement: portalAdminProcedure");
    expect(routerSource).toContain("archiveContact: portalAdminProcedure");
    expect(routerSource).toContain("archiveTraining: portalAdminProcedure");
  });

  it("keeps employee training records owner-scoped and admin-managed", () => {
    const routerSource = readFileSync("server/routers.ts", "utf8");
    const schemaSource = readFileSync("drizzle/schema.ts", "utf8");
    const sharedSource = readFileSync("shared/portal.ts", "utf8");
    for (const category of ["BHV", "EHBO", "Medicatie", "Agressiehantering", "Meldcode", "Opleiding", "Training", "Overige certificaten"]) {
      expect(sharedSource).toContain(category);
    }
    expect(schemaSource).toContain("portalTrainingRecords");
    expect(routerSource).toContain("trainingRecords: portalProcedure");
    expect(routerSource).toContain("trainingRecordDownload: portalProcedure");
    expect(routerSource).toContain("saveTrainingRecord: portalAdminProcedure");
    expect(routerSource).toContain("deleteTrainingRecord: portalAdminProcedure");
    expect(routerSource).toContain("storageKey: undefined");
    expect(routerSource).toContain("storageGetSignedUrl(record.storageKey, 300)");
  });

  it("keeps admin controls usable on smaller screens and removes non-applicable document forms", () => {
    expect(portalCss).toContain(".employee-portal-admin-grid");
    expect(portalCss).toContain(".employee-portal-admin-lists");
    expect(portalCss).toContain("grid-template-columns: 1fr;");
    expect(portalSource).not.toContain("<h3>Privé document</h3>");
    expect(portalSource).not.toContain("<h3>Bestaand document vervangen</h3>");
  });

  it("protects employee management behind the portal admin procedure", async () => {
    const caller = appRouter.createCaller(createContext(null));
    await expect(caller.portal.admin.staff()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.portal.admin.upsertStaff({
      userId: 1,
      firstName: "Test",
      lastName: "Medewerker",
      businessEmail: "test@example.com",
      jobTitle: "Begeleider",
      workLocation: "Babberich",
      status: "active",
    })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("protects phase 1 employee lifecycle actions and the own admin account", async () => {
    const anonymous = appRouter.createCaller(createContext(null));
    await expect(anonymous.portal.admin.resendEmployeeInvitation({ userId: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.portal.admin.offboardEmployee({ userId: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.portal.admin.deleteEmployee({ userId: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    const employee = appRouter.createCaller(createContext(user("user")));
    await expect(employee.portal.admin.offboardEmployee({ userId: 1 })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(employee.portal.admin.deleteEmployee({ userId: 1 })).rejects.toMatchObject({ code: "FORBIDDEN" });

    const owner = appRouter.createCaller(createContext(user("admin", 999998)));
    await expect(owner.portal.admin.offboardEmployee({ userId: 999998 })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(owner.portal.admin.deleteEmployee({ userId: 999998 })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("protects phase 2 onboarding actions and keeps onboarding employee-scoped", async () => {
    const anonymous = appRouter.createCaller(createContext(null));
    await expect(anonymous.portal.onboarding()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.portal.completeOnboardingItem({ itemId: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.portal.admin.onboarding()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.portal.admin.createOnboardingItem({ title: "Testonderdeel" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    const employee = appRouter.createCaller(createContext(user("user")));
    await expect(employee.portal.admin.onboarding()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(portalSource).toContain("trpc.portal.onboarding.useQuery");
    expect(portalSource).toContain("Uw voortgang wordt automatisch opgeslagen.");
    expect(readFileSync("drizzle/schema.ts", "utf8")).toContain("portalOnboardingProgress");
  });

  it("protects phase 3 personal notifications and admin notification management", async () => {
    const anonymous = appRouter.createCaller(createContext(null));
    await expect(anonymous.portal.notifications()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.portal.markNotificationRead({ notificationId: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.portal.admin.notifications()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.portal.admin.createNotification({ userId: 1, title: "Test", body: "Testmelding" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    const employee = appRouter.createCaller(createContext(user("user")));
    await expect(employee.portal.admin.createNotification({ userId: 1, title: "Test", body: "Testmelding" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(portalSource).toContain("trpc.portal.notifications.useQuery");
    expect(portalSource).toContain("Markeer als gelezen");
    expect(readFileSync("drizzle/schema.ts", "utf8")).toContain("portalNotifications");
  });

  it("protects reminder evaluation and keeps it scoped to the active employee", async () => {
    const anonymous = appRouter.createCaller(createContext(null));
    await expect(anonymous.portal.notifications()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.portal.admin.recalculateReminders()).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    const employee = appRouter.createCaller(createContext(user("user")));
    await expect(employee.portal.admin.recalculateReminders()).rejects.toMatchObject({ code: "FORBIDDEN" });

    const source = readFileSync("server/db.ts", "utf8");
    const schema = readFileSync("drizzle/schema.ts", "utf8");
    expect(source).toContain('staff.status !== "active"');
    expect(source).toContain("portalStaff.userId, userId");
    expect(source).toContain("portalNotifications");
    expect(schema).toContain("portalReminderState");
    expect(schema).toContain("portal_reminder_state_unique");
    expect(schema).toContain('"snoozed"');
    expect(readFileSync("server/routers.ts", "utf8")).toContain("reminderSummary");
    expect(schema).toContain("dueAt");
    expect(source).toContain("onboarding_overdue");
  });

  it("applies reminder cooldown and resolves onboarding/certificate states without sending email", () => {
    const now = new Date("2026-12-16T00:00:00.000Z");
    expect(shouldSendPortalReminder(null, now)).toBe(true);
    expect(shouldSendPortalReminder(new Date("2026-12-15T23:59:00.000Z"), now)).toBe(false);
    expect(shouldSendPortalReminder(new Date("2026-12-08T00:00:00.000Z"), now)).toBe(true);
    expect(getPortalCertificateReminderType(new Date("2026-12-15T00:00:00.000Z"), now)).toBe("certificate_expired");
    expect(getPortalCertificateReminderType(new Date("2027-02-01T00:00:00.000Z"), now)).toBe("certificate_expiring");
    expect(getPortalCertificateReminderType(new Date("2027-06-01T00:00:00.000Z"), now)).toBeNull();
    const source = readFileSync("server/db.ts", "utf8");
    expect(source).toContain("overdueOnboarding");
    expect(source).toContain('resolvedAt: new Date()');
    expect(source).toContain('"certificate_expired"');
    expect(source).toContain('"certificate_expiring"');
    expect(source).not.toContain("sendEmail");
    expect(readFileSync("server/routers.ts", "utf8")).toContain("recalculateReminders");
    expect(readFileSync("drizzle/0011_flat_enchantress.sql", "utf8")).toContain("portal_reminder_state");
  });

  it("does not allow a regular employee to change training records", async () => {
    const caller = appRouter.createCaller(createContext(user("user")));
    await expect(caller.portal.admin.saveTrainingRecord({
      staffId: 1,
      category: "BHV",
      title: "Testregistratie",
      achievedAt: "2026-01-01",
    })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.portal.admin.deleteTrainingRecord({ id: 1 })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("uses a separate local employee account with server-side password hashing", () => {
    const schemaSource = readFileSync("drizzle/schema.ts", "utf8");
    const routerSource = readFileSync("server/routers.ts", "utf8");
    expect(schemaSource).toContain("portalStaff");
    expect(schemaSource).toContain("userId: int(\"userId\")");
    expect(routerSource).toContain("upsertPortalStaffAdmin");
    expect(portalSource).toContain("Nieuwe medewerkers ontvangen een eenmalige uitnodiging en stellen zelf hun wachtwoord in.");
    expect(schemaSource).toContain("employeeAccounts");
    expect(schemaSource).toContain("passwordHash");
    expect(routerSource).toContain("employeeLogin");
    expect(routerSource).toContain("createEmployeeInvitation");
  });

  it("allows only the existing application admin to grant portal admin rights", () => {
    expect(isPortalOwnerAdmin(user("admin"))).toBe(true);
    expect(isPortalOwnerAdmin(user("user"))).toBe(false);

    const routerSource = readFileSync("server/routers.ts", "utf8");
    expect(routerSource).toContain("isPortalOwnerAdmin(ctx.user)");
    expect(routerSource).toContain("Alleen de hoofdbeheerder kan beheerdersrechten toekennen");
  });

  it("routes uploaded documents to the same portal section shown to employees", () => {
    expect(getPortalDocumentSection("Medicatie", "Medicatieprotocol")).toBe("medicatie");
    expect(getPortalDocumentSection("Personeelsinformatie", "Scholing en opleiding")).toBe("opleidingen");
    expect(getPortalDocumentSection("Personeelsinformatie", "Personeelshandboek")).toBe("documenten");
    expect(getPortalDocumentSection("Formulieren", "Aanvraagformulier")).toBe("documenten");
    expect(portalSource).toContain("Na publicatie verschijnt dit document automatisch in de tegel");
  });

  it("provides a one-time server-side password reset flow without account enumeration", () => {
    const schemaSource = readFileSync("drizzle/schema.ts", "utf8");
    const routerSource = readFileSync("server/routers.ts", "utf8");
    const authSource = readFileSync("server/employeeAuth.ts", "utf8");
    expect(schemaSource).toContain("employeePasswordResets");
    expect(schemaSource).toContain("employee_password_resets");
    expect(authSource).toContain("resetEmployeePassword");
    expect(authSource).toContain("employeePasswordResets");
    expect(authSource).toContain("revokedAt: new Date()");
    expect(routerSource).toContain("requestEmployeePasswordReset");
    expect(routerSource).toContain("resetEmployeePassword");
    expect(portalSource).toContain("Wachtwoord vergeten?");
    expect(portalSource).toContain("Als het account bestaat, is een resetlink verzonden.");
    expect(portalSource).toContain("De resetlink is eenmalig en één uur geldig.");
  });
});
