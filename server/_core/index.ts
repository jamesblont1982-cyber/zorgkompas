import "dotenv/config";
import { readFile } from "node:fs/promises";
import express from "express";
import compression from "compression";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerM365Routes } from "../m365Routes";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { createIndexingMiddleware, serveStatic, setupVite } from "./vite";
import { registerStorageProxy } from "./storageProxy";
import { rejectContactPost } from "../contactFallback";
import { ENV } from "./env";

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] ?? character);
}

function isLocalHostname(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "0.0.0.0" || hostname === "::1";
}

function getPreviewOrigin(req: express.Request) {
  const forwardedHost = req.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = req.get("x-forwarded-proto")?.split(",")[0]?.trim() || req.protocol;
  if (forwardedHost && /^[a-z0-9.\-]+(?::\d+)?$/i.test(forwardedHost) && /^(https?|wss?)$/.test(forwardedProto) && !isLocalHostname(forwardedHost.split(":")[0])) {
    const protocol = forwardedProto === "ws" ? "http" : forwardedProto === "wss" ? "https" : forwardedProto;
    return `${protocol}://${forwardedHost}`;
  }
  const requestOrigin = req.get("origin");
  if (requestOrigin && /^https?:\/\/[^\s/]+$/i.test(requestOrigin)) {
    try {
      if (!isLocalHostname(new URL(requestOrigin).hostname)) return requestOrigin;
    } catch {
      // Fall through to the configured origin or request host.
    }
  }
  if (ENV.publicUrl) {
    try {
      if (!isLocalHostname(new URL(ENV.publicUrl).hostname)) return ENV.publicUrl;
    } catch {
      // Fall through to the request host.
    }
  }
  return `${req.protocol}://${req.get("host")}`;
}

function rewriteLocalInvitationLink(req: express.Request, link: string) {
  try {
    const url = new URL(link);
    if (!isLocalHostname(url.hostname)) return link;
    const origin = new URL(getPreviewOrigin(req));
    return `${origin.origin}${url.pathname}${url.search}${url.hash}`;
  } catch {
    return link;
  }
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Prefer Brotli, fall back to gzip, and leave already-compressed media alone.
  // Hashed static assets still keep their immutable cache headers in serveStatic.
  app.use(compression({
    threshold: 1024,
    brotli: {},
  }));
  app.use(createIndexingMiddleware(process.env.NODE_ENV === "production"));
  // Reject native contact submissions before their bodies can be parsed.
  app.post("/contact", rejectContactPost);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  if (ENV.resendMock) {
    app.get("/__mock-mail", async (req, res) => {
      try {
        const raw = await readFile(".local/mock-emails.jsonl", "utf8");
        const messages = raw.trim().split("\n").filter(Boolean).reverse().map(line => JSON.parse(line));
        const items = messages.map(message => {
          const storedLink = String(message.html ?? "").match(/href=["'](https?:\/\/[^"']+)["']/i)?.[1] ?? "";
          const link = storedLink ? rewriteLocalInvitationLink(req, storedLink) : "";
          return `<article><p><strong>Aan:</strong> ${escapeHtml((message.to ?? []).join(", "))}</p><p><strong>Onderwerp:</strong> ${escapeHtml(message.subject ?? "")}</p>${link ? `<p><a href="${escapeHtml(link)}">Uitnodigingslink openen</a></p>` : "<p>Geen link gevonden.</p>"}</article>`;
        }).join("\n");
        res.set("Cache-Control", "no-store").type("html").send(`<!doctype html><meta charset="utf-8"><title>Lokale mockmail</title><style>body{font:16px system-ui;max-width:720px;margin:40px auto;padding:0 20px}article{border:1px solid #ddd;border-radius:12px;padding:16px;margin:16px 0}a{display:inline-block;background:#14532d;color:#fff;padding:10px 14px;border-radius:8px;text-decoration:none}</style><h1>Lokale mockmail</h1>${items || "<p>Er zijn nog geen mockmails.</p>"}`);
      } catch {
        res.status(404).type("html").send("<h1>Lokale mockmail</h1><p>Er zijn nog geen mockmails.</p>");
      }
    });
  }
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerOAuthRoutes(app);
  registerM365Routes(app);
  registerStorageProxy(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
