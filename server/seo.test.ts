import express from "express";
import { createServer, request, type Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createIndexingMiddleware, createSsrHandler, injectSsrHtml } from "./_core/vite";
import { isCanonicalProduction, robotsDirectives, type IndexingContext } from "../shared/indexing";
import { site } from "../client/src/content/site";

// Unlike fetch/undici, node:http actually sends the explicit Host under test.
function getWithHost(url: string, headers: Record<string, string>): Promise<Response> {
  return new Promise((resolve, reject) => {
    const req = request(url, { headers }, response => {
      const chunks: string[] = [];
      response.setEncoding("utf8");
      response.on("data", chunk => chunks.push(chunk));
      response.on("error", reject);
      response.on("end", () => {
        const resultHeaders = new Headers();
        for (let index = 0; index < response.rawHeaders.length; index += 2) {
          resultHeaders.append(response.rawHeaders[index], response.rawHeaders[index + 1]);
        }
        resolve(new Response(chunks.join(""), { status: response.statusCode, headers: resultHeaders }));
      });
    });
    req.on("error", reject);
    req.end();
  });
}

const canonical = site.origin;
const template = `<!doctype html><html lang="nl"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width">
<title>Old title</title><meta name="description" content="Old description">
<meta name="keywords" content="Old keyword"><meta name="robots" content="index">
<meta property="og:title" content="Old OG"><meta name="twitter:title" content="Old Twitter">
<link rel="canonical" href="https://old.example/"><link rel="stylesheet" href="/assets/site.css">
<script type="application/ld+json">{"old":true}</script><script src="/__manus__/debug-collector.js"></script>
</head><body><div id="root"></div><script src="/api/platform/config.js"></script><script type="module" src="/assets/main.js"></script></body></html>`;
const page = {
  body: '<main><h1>Rendered content $&</h1><a href="/contact">Contact</a></main>',
  head: `<title>Contact | Zorgkompas Groep</title><meta name="description" content="New description"><meta name="robots" content="index, follow"><link rel="canonical" href="${canonical}/contact">`,
  path: "/contact",
  status: 200 as 200 | 404,
};

const legacyRoutes = [
  ["/onze-begeleiding", "/zorg-en-begeleiding"],
  ["/voor-ouders-en-verwijzers", "/voor-verwijzers"],
  ["/vacatures", "/werken-bij"],
  ["/klachtenregeling", "/klachten"],
];

describe("SSR template integration", () => {
  it("replaces stale SEO tags and renders meaningful HTML without removing platform scripts or assets", () => {
    const html = injectSsrHtml(template, page);
    expect(html).toContain(page.body);
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/name="description"/g)).toHaveLength(1);
    expect(html.match(/name="robots"/g)).toHaveLength(1);
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(html).not.toMatch(/Old title|Old description|Old keyword|Old OG|Old Twitter|old\.example|"old":true/);
    for (const asset of ["/api/platform/config.js", "/assets/main.js", "/assets/site.css", "/__manus__/debug-collector.js"]) expect(html).toContain(asset);
    expect(html).toContain('charset="UTF-8"');
    expect(html).toContain('name="viewport"');
  });

  it("fails explicitly if a required template insertion point is missing", () => {
    expect(() => injectSsrHtml('<div id="root"></div>', page)).toThrow("head");
    expect(() => injectSsrHtml("<head></head><body></body>", page)).toThrow("root");
  });
});

describe("SSR HTTP routing", () => {
  const servers: Server[] = [];
  let origin: string;
  let productionOrigin: string;
  const loadModule = vi.fn(async () => ({
    render(pathname: string, context: IndexingContext = {}) {
      if (pathname === "/render-error") throw new Error("Deliberate regression-test failure");
      const result = pathname === "/contact" ? page : {
        ...page, body: "<main><h1>Pagina niet gevonden</h1></main>", path: "/404", status: 404 as const,
      };
      return { ...result, head: result.head.replace("index, follow", robotsDirectives(canonical, context, result.status)) };
    },
    renderSitemap: () => `<?xml version="1.0"?><urlset><url><loc>${canonical}/contact</loc></url></urlset>`,
    renderRobots: (context: IndexingContext = {}) => isCanonicalProduction(canonical, context)
      ? `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${canonical}/sitemap.xml\n`
      : "User-agent: *\nDisallow: /\n",
  }));

  async function start(isProduction: boolean) {
    const app = express();
    app.use(createIndexingMiddleware(isProduction));
    app.get("/assets/test.css", (_req, res) => res.type("text/css").send("body{}"));
    app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
    // A representative existing authentication redirect must stay temporary.
    app.get("/api/auth-test", (_req, res) => res.redirect(302, "/"));
    app.use(createSsrHandler({ loadModule, loadTemplate: async () => template, isProduction }));
    const server = createServer(app);
    servers.push(server);
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Missing test server address");
    return `http://127.0.0.1:${address.port}`;
  }

  beforeAll(async () => {
    origin = await start(false);
    productionOrigin = await start(true);
  });
  afterAll(async () => {
    await Promise.all(servers.map(server => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))));
  });

  it.each(["Mozilla/5.0", "Googlebot", "Twitterbot", "facebookexternalhit/1.1"])("serves noindex content-bearing raw Preview HTML to %s", async userAgent => {
    const response = await fetch(`${origin}/contact?source=test`, { headers: { "User-Agent": userAgent } });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    const html = await response.text();
    expect(html).toContain(page.body);
    expect(html).toContain(`href="${canonical}/contact"`);
    expect(html).toContain('name="robots" content="noindex, nofollow"');
  });

  it("keeps Preview non-indexable even when X-Original-Host is canonical", async () => {
    const response = await getWithHost(`${origin}/contact`, {
      Host: "internal-preview:3000",
      "X-Original-Host": new URL(canonical).host,
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await response.text()).toContain('name="robots" content="noindex, nofollow"');
  });

  it.each(["/404", "/foo", "/another/missing-route"])("keeps real status 404 for %s", async pathname => {
    const response = await fetch(`${origin}${pathname}`);
    expect(response.status).toBe(404);
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await response.text()).toContain("Pagina niet gevonden");
  });

  it.each(["/assets/missing.js", "/official/missing.jpg", "/missing.css", "/api/missing", "/manus-storage/public/missing", "/src/missing.tsx", "/__manus__/missing"])("does not turn missing resource %s into HTML", async pathname => {
    const calls = loadModule.mock.calls.length;
    const response = await fetch(`${origin}${pathname}`);
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await response.text()).toBe("Not Found");
    expect(loadModule.mock.calls.length).toBe(calls);
  });

  it("keeps the canonical sitemap but disallows all robots in Preview", async () => {
    const sitemap = await fetch(`${origin}/sitemap.xml`);
    expect(sitemap.status).toBe(200);
    expect(sitemap.headers.get("content-type")).toContain("application/xml");
    expect(sitemap.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await sitemap.text()).toContain(`${canonical}/contact`);
    const robots = await fetch(`${origin}/robots.txt`);
    expect(robots.status).toBe(200);
    expect(robots.headers.get("content-type")).toContain("text/plain");
    expect(await robots.text()).toBe("User-agent: *\nDisallow: /\n");
  });

  it("never converts an SSR failure into a successful shell", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const response = await fetch(`${origin}/render-error`);
      expect(response.status).toBe(500);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
      const body = await response.text();
      expect(body).not.toContain('id="root"');
      expect(body).not.toContain("Deliberate regression-test failure");
      expect(log).toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });

  it("redirects direct shell requests to the canonical root entry", async () => {
    const response = await fetch(`${origin}/index.html`, { redirect: "manual" });
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("/");
  });

  it.each(legacyRoutes)("301 redirects only the verified legacy URL %s with its full query preserved", async (legacyPath, target) => {
    const calls = loadModule.mock.calls.length;
    for (const suffix of ["", "/", "/?utm_source=legacy", "?locatie=de-eik&x=a%2Fb&x=c+z&next=https%3A%2F%2Fevil.example%2F"]) {
      for (const method of ["GET", "HEAD"]) {
        const response = await fetch(`${origin}${legacyPath}${suffix}`, { method, redirect: "manual" });
        expect(response.status).toBe(301);
        expect(response.headers.get("location")).toBe(`${target}${suffix.includes("?") ? suffix.slice(suffix.indexOf("?")) : ""}`);
        expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
      }
    }
    expect(loadModule.mock.calls.length).toBe(calls);
  });

  it.each(["/contact/", "/contact///", "/404/"])("redirects existing route %s to its slash-free canonical", async pathname => {
    const response = await fetch(`${origin}${pathname}?utm_source=slash`, { redirect: "manual" });
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(`${pathname.replace(/\/+$/, "")}?utm_source=slash`);
  });

  it("keeps an unknown trailing-slash URL as 404 instead of redirecting to another miss", async () => {
    const response = await fetch(`${origin}/foo/`, { redirect: "manual" });
    expect(response.status).toBe(404);
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });

  it("preserves query parameters when redirecting a direct shell request", async () => {
    const response = await fetch(`${origin}/index.html?utm_source=old`, { redirect: "manual" });
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("/?utm_source=old");
  });

  it("supports HEAD with the page's correct status, noindex and no response body", async () => {
    const response = await fetch(`${origin}/contact`, { method: "HEAD" });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await response.text()).toBe("");
  });

  it.each(["/assets/test.css", "/api/health"])("also blocks Preview responses before SSR for %s", async pathname => {
    const response = await fetch(`${origin}${pathname}`);
    expect(response.status).toBe(200);
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });

  it("does not change existing 302 authentication redirects", async () => {
    const response = await fetch(`${origin}/api/auth-test`, { redirect: "manual" });
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/");
  });

  it("does not let even the canonical Host make a development server indexable", async () => {
    const headers = { Host: "www.zorgkompasgroep.nl", "X-Forwarded-Proto": "https" };
    const response = await getWithHost(`${origin}/contact`, headers);
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await response.text()).toContain('content="noindex, nofollow"');
    expect(await (await getWithHost(`${origin}/robots.txt`, headers)).text()).toBe("User-agent: *\nDisallow: /\n");
  });

  it.each([
    "127.0.0.1", "preview.manus.computer", "zorgkompasgroep.nl", "www.zorgkompasgroep.nl.evil.example",
    "www.zorgkompasgroep.nl:8443", "www.zorgkompasgroep.nl:443", "www.zorgkompasgroep.nl.",
  ])("blocks alternate production host %s even with forged forwarding headers", async host => {
    const headers = { Host: host, "X-Forwarded-Host": "www.zorgkompasgroep.nl", "X-Forwarded-Proto": "https", Forwarded: "host=www.zorgkompasgroep.nl;proto=https" };
    const response = await getWithHost(`${productionOrigin}/contact`, headers);
    expect(response.status).toBe(200);
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await response.text()).toContain('content="noindex, nofollow"');
    expect(await (await getWithHost(`${productionOrigin}/robots.txt`, headers)).text()).toBe("User-agent: *\nDisallow: /\n");
  });

  it("keeps only actual canonical-host production indexable behind TLS termination", async () => {
    const headers = { Host: new URL(canonical).host };
    const response = await getWithHost(`${productionOrigin}/contact`, headers);
    expect(response.status).toBe(200);
    expect(response.headers.get("x-robots-tag")).toBeNull();
    expect(await response.text()).toContain('name="robots" content="index, follow"');
    const robots = await getWithHost(`${productionOrigin}/robots.txt`, headers);
    expect(await robots.text()).toContain(`Allow: /\nDisallow: /api/\nSitemap: ${canonical}/sitemap.xml`);
    const missing = await getWithHost(`${productionOrigin}/unknown`, headers);
    expect(missing.status).toBe(404);
    expect(missing.headers.get("x-robots-tag")).toBe("noindex");
    expect(await missing.text()).toContain('name="robots" content="noindex, follow"');
  });

  it("uses the gateway-trusted X-Original-Host when Host is internal", async () => {
    const headers = { Host: "internal-web:3000", "X-Original-Host": new URL(canonical).host };
    const response = await getWithHost(`${productionOrigin}/contact`, headers);
    expect(response.status).toBe(200);
    expect(response.headers.get("x-robots-tag")).toBeNull();
    expect(await response.text()).toContain('name="robots" content="index, follow"');
    const robots = await getWithHost(`${productionOrigin}/robots.txt`, headers);
    expect(await robots.text()).toContain("Allow: /\nDisallow: /api/");
  });

  it.each([
    "",
    `${new URL(canonical).host}, evil.example`,
    `user@${new URL(canonical).host}`,
    `https://${new URL(canonical).host}`,
    `${new URL(canonical).host}/path`,
    `${new URL(canonical).host}?query=1`,
    `${new URL(canonical).host}#fragment`,
    `${new URL(canonical).host}:8443`,
    `${new URL(canonical).host}.`,
    "not-the-canonical-host.example",
  ])("fails closed for malformed or non-canonical X-Original-Host %s", async originalHost => {
    const response = await getWithHost(`${productionOrigin}/contact`, {
      Host: "internal-web:3000",
      "X-Original-Host": originalHost,
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await response.text()).toContain('name="robots" content="noindex, nofollow"');
    const robots = await getWithHost(`${productionOrigin}/robots.txt`, {
      Host: "internal-web:3000",
      "X-Original-Host": originalHost,
    });
    expect(await robots.text()).toBe("User-agent: *\nDisallow: /\n");
  });

  it("keeps the configured public production URL indexable behind an internal gateway host", async () => {
    const previous = process.env.APP_PUBLIC_URL;
    process.env.APP_PUBLIC_URL = canonical;
    try {
      const headers = { Host: "internal-web:3000" };
      const response = await getWithHost(`${productionOrigin}/contact`, headers);
      expect(response.status).toBe(200);
      expect(response.headers.get("x-robots-tag")).toBeNull();
      expect(await response.text()).toContain('name="robots" content="index, follow"');
      const robots = await getWithHost(`${productionOrigin}/robots.txt`, headers);
      expect(await robots.text()).toContain(`Allow: /\nDisallow: /api/\nSitemap: ${canonical}/sitemap.xml`);
    } finally {
      if (previous === undefined) delete process.env.APP_PUBLIC_URL;
      else process.env.APP_PUBLIC_URL = previous;
    }
  });

  it.each(["/vacature", "/begeleiding", "/onze-begeleiding-extra"])("does not invent redirects for %s", async path => {
    const response = await fetch(`${origin}${path}`, { redirect: "manual" });
    expect(response.status).toBe(404);
    expect(response.headers.get("location")).toBeNull();
  });

  it("does not redirect methods other than GET and HEAD", async () => {
    const response = await fetch(`${origin}/vacatures`, { method: "POST", redirect: "manual" });
    expect(response.status).toBe(404);
    expect(response.headers.get("location")).toBeNull();
  });
});
