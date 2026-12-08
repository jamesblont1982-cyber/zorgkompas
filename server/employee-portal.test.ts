import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { TrpcContext } from "./_core/context";
import { appRouter } from "./routers";
import { render, renderSitemap } from "../client/src/entry-server";
import { isPortalAdmin, resolvePortalAccess } from "./portalAccess";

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
  const portalSource = readFileSync("client/src/pages/EmployeePortal.tsx", "utf8");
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
    expect(portalSource).not.toContain("protocollen");
  });

  it("uses a two-column desktop shell and one-column mobile app tiles", () => {
    expect(portalCss).toContain("grid-template-columns: repeat(2, minmax(0, 1fr));");
    expect(portalCss).toContain("grid-template-columns: 1fr;");
    expect(portalCss).toContain("@media (max-width: 600px)");
  });

  it("renders neutral empty states for Fase 4 until an administrator publishes records", () => {
    expect(portalSource).toContain("Er zijn nog geen mededelingen geplaatst.");
    expect(portalSource).toContain("Er zijn nog geen interne contactgegevens geplaatst.");
    expect(portalSource).toContain("Er zijn nog geen opleidingen of certificaatgegevens geplaatst.");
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
});
