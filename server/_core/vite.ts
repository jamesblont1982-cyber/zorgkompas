import express, { type Express, type RequestHandler } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { pathToFileURL } from "node:url";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";
import type * as SsrEntry from "../../client/src/entry-server";
import { site } from "../../client/src/content/site";
import { isCanonicalProduction, type IndexingContext } from "../../shared/indexing";
import { applyRouteStyles } from "./route-styles";

type SsrModule = Pick<typeof SsrEntry, "render" | "renderSitemap" | "renderRobots">;
type RenderResult = ReturnType<SsrModule["render"]>;

interface SsrOptions {
  loadModule: () => Promise<SsrModule>;
  loadTemplate: (url: string) => Promise<string>;
  onError?: (error: Error) => void;
  isProduction?: boolean;
}

/**
 * The public gateway can proxy the request with an internal Host authority.
 * On published sites, X-Original-Host is overwritten by the gateway with the
 * requested public host. It is therefore the only forwarded host accepted
 * here; X-Forwarded-Host remains reserved for Cloud Preview. Canonical URLs
 * are never built from request data.
 */
function normalizeRequestHost(value: string | undefined): string | undefined {
  const normalized = value?.trim().toLowerCase();
  if (!normalized || normalized.includes(",")) return undefined;
  return normalized.endsWith(":443") ? normalized.slice(0, -4) : normalized;
}

function requestIndexingContext(
  host: string | undefined,
  originalHost: string | undefined,
  isProduction = false,
): IndexingContext {
  const canonical = new URL(site.origin);
  const configuredPublicUrl = process.env.APP_PUBLIC_URL?.trim().replace(/^['"]|['"]$/g, "");
  let configuredCanonical = false;
  if (configuredPublicUrl) {
    try {
      const configured = new URL(
        /^https?:\/\//i.test(configuredPublicUrl)
          ? configuredPublicUrl
          : `https://${configuredPublicUrl}`,
      );
      configuredCanonical = configured.origin === canonical.origin
        && configured.pathname === "/"
        && !configured.search
        && !configured.hash
        && !configured.username
        && !configured.password;
    } catch {
      configuredCanonical = false;
    }
  }
  const canonicalHost = normalizeRequestHost(canonical.host);
  const hasOriginalHost = originalHost !== undefined;
  const publicHost = hasOriginalHost ? normalizeRequestHost(originalHost) : normalizeRequestHost(host);
  const publicHostMatches = publicHost === canonicalHost;
  return {
    isProduction,
    requestOrigin: publicHostMatches || (isProduction && !hasOriginalHost && configuredCanonical)
      ? canonical.origin
      : undefined,
  };
}

/** Apply before APIs, Vite and static middleware so Preview assets cannot bypass it. */
export function createIndexingMiddleware(isProduction = false): RequestHandler {
  return (req, res, next) => {
    if (!isCanonicalProduction(site.origin, requestIndexingContext(req.get("host"), req.get("x-original-host"), isProduction))) {
      res.set("X-Robots-Tag", "noindex, nofollow");
    }
    next();
  };
}

/** Replace only application SEO tags, preserving scripts, styles and platform injection. */
export function injectSsrHtml(template: string, rendered: RenderResult): string {
  const headMatch = template.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i);
  if (!headMatch) throw new Error("SSR template has no head element");
  const head = headMatch[1]
    .replace(/<title\b[^>]*>[\s\S]*?<\/title\s*>/gi, "")
    .replace(/<meta\b[^>]*>/gi, tag => {
      const key = tag.match(/\b(?:name|property)\s*=\s*["']([^"']+)["']/i)?.[1].toLowerCase();
      return key && (key === "description" || key === "robots" || key === "keywords" || key.startsWith("og:") || key.startsWith("twitter:")) ? "" : tag;
    })
    .replace(/<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/gi, "")
    .replace(/<script\b(?=[^>]*\btype\s*=\s*["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script\s*>/gi, "");
  let html = template.replace(headMatch[0], () => `<head>${head}\n    ${rendered.head}\n  </head>`);
  const root = /<div\b(?=[^>]*\bid\s*=\s*["']root["'])[^>]*>\s*<\/div\s*>/i;
  if (!root.test(html)) throw new Error("SSR template must contain an empty #root mount");
  html = html.replace(root, () => `<div id="root">${rendered.body}</div>`);
  return html;
}

/** Missing assets/API paths must never receive an HTML app-shell fallback. */
function isNonPagePath(pathname: string): boolean {
  return /\.[^/]+$/.test(pathname) || /^\/(?:api|assets|official|manus-storage|__manus__?|__system__|src|node_modules|@vite|@fs|@id)(?:\/|$)/.test(pathname);
}

// Existing public URLs verified against the official website by the parent.
const legacyRedirects: Record<string, string> = {
  "/onze-begeleiding": "/zorg-en-begeleiding",
  "/voor-ouders-en-verwijzers": "/voor-verwijzers",
  "/vacatures": "/werken-bij",
  "/klachtenregeling": "/klachten",
  "/kwaliteit": "/ons-team",
};

export function createSsrHandler(options: SsrOptions): RequestHandler {
  return async (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const context = requestIndexingContext(req.get("host"), req.get("x-original-host"), options.isProduction);
    const indexable = isCanonicalProduction(site.origin, context);
    if (!indexable) res.set("X-Robots-Tag", "noindex, nofollow");
    const pathname = req.path;
    const normalizedPath = pathname.replace(/\/+$/, "") || "/";
    const queryIndex = req.originalUrl.indexOf("?");
    const query = queryIndex < 0 ? "" : req.originalUrl.slice(queryIndex);
    const legacyTarget = legacyRedirects[normalizedPath];
    if (legacyTarget) return void res.redirect(301, `${legacyTarget}${query}`);
    // Preserve a canonical entry URL; serving index.html directly would expose the shell.
    if (pathname === "/index.html") return void res.redirect(308, `/${query}`);
    const isSitemap = pathname === "/sitemap.xml";
    const isRobots = pathname === "/robots.txt";
    if (!isSitemap && !isRobots && isNonPagePath(pathname)) {
      res.status(404).set("X-Robots-Tag", indexable ? "noindex" : "noindex, nofollow").type("text/plain").send("Not Found");
      return;
    }
    try {
      const entry = await options.loadModule();
      if (isSitemap || isRobots) {
        const content = isSitemap ? entry.renderSitemap() : entry.renderRobots(context);
        res.status(200).set("Cache-Control", "no-cache").type(isSitemap ? "application/xml" : "text/plain").send(content);
        return;
      }
      if (pathname !== normalizedPath) {
        const normalized = entry.render(normalizedPath, context);
        // Only real routes (including /404) have a canonical slash-free alias.
        // Unknown URLs must remain 404 instead of being redirected to another miss.
        if (normalized.path === normalizedPath) {
          res.redirect(308, `${normalizedPath}${query}`);
          return;
        }
      }
      const rendered = entry.render(pathname, context);
      const template = await options.loadTemplate(req.originalUrl);
      const html = injectSsrHtml(template, rendered);
      res.status(rendered.status).set("Cache-Control", "no-cache");
      if (rendered.status === 404 && indexable) res.set("X-Robots-Tag", "noindex");
      res.type("text/html").send(html);
    } catch (error) {
      const renderError = error instanceof Error ? error : new Error(String(error));
      options.onError?.(renderError);
      console.error(`[SSR] Failed to render ${pathname}:`, renderError);
      // Never hide a rendering failure behind a successful client-only HTML shell.
      res.status(500).set({ "Cache-Control": "no-store", "X-Robots-Tag": indexable ? "noindex" : "noindex, nofollow" }).type("text/plain").send("De pagina kan tijdelijk niet worden geladen. Probeer het later opnieuw.");
    }
  };
}

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    // Keep the file-serving limits of vite.config.ts; only the options above differ here.
    server: { ...viteConfig.server, ...serverOptions },
    appType: "custom",
  });

  const handler = createSsrHandler({
    loadModule: async () => await vite.ssrLoadModule("/src/entry-server.tsx") as SsrModule,
    loadTemplate: async url => {
      const clientTemplate = path.resolve(import.meta.dirname, "../..", "client", "index.html");
      // Reload the template and server module in development; retain HMR and debug injection.
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(`src="/src/main.tsx"`, `src="/src/main.tsx?v=${nanoid()}"`);
      return vite.transformIndexHtml(url, template);
    },
    onError: error => vite.ssrFixStacktrace(error),
  });
  // The application documents take precedence over stale copies in public/.
  app.get(["/sitemap.xml", "/robots.txt"], handler);
  app.use(vite.middlewares);
  app.use(handler);
}

export function serveStatic(app: Express) {
  const distPath = process.env.NODE_ENV === "development"
    ? path.resolve(import.meta.dirname, "../..", "dist", "public")
    : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(`Could not find the build directory: ${distPath}, make sure to build the client first`);
  }
  const ssrPath = path.resolve(distPath, "..", "ssr.js");
  let entryPromise: Promise<SsrModule> | undefined;
  let templatePromise: Promise<string> | undefined;
  const assetsPath = path.resolve(distPath, "assets");
  const styleAssets = fs.existsSync(assetsPath) ? fs.readdirSync(assetsPath) : [];
  const handler = createSsrHandler({
    isProduction: process.env.NODE_ENV === "production",
    // A URL import is deliberately resolved at runtime, outside the server bundle.
    loadModule: () => entryPromise ??= import(pathToFileURL(ssrPath).href),
    loadTemplate: async url => applyRouteStyles(
      await (templatePromise ??= fs.promises.readFile(path.resolve(distPath, "index.html"), "utf-8")),
      url,
      styleAssets
    ),
  });

  app.get(["/sitemap.xml", "/robots.txt", "/index.html"], handler);
  // Assets remain static. Hashed build assets are immutable; public images use
  // a shorter cache because their URLs are intentionally stable and may be
  // replaced without a new Vite hash.
  app.use(express.static(distPath, {
    index: false,
    redirect: false,
    setHeaders: (res, filePath) => {
      const normalizedPath = filePath.replaceAll(path.sep, "/");
      if (normalizedPath.includes("/assets/")) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else if (normalizedPath.includes("/fonts/")) {
        res.setHeader("Cache-Control", "public, max-age=86400");
      } else if (normalizedPath.includes("/images/") || normalizedPath.includes("/official/")) {
        res.setHeader("Cache-Control", "public, max-age=86400");
      }
    },
  }));
  app.use(handler);
}
