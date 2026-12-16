import { parse as parseCookie } from "cookie";
import type { Express, Request, Response } from "express";
import { getEmployeeUserFromRequest } from "./employeeAuth";
import { consumeM365OAuthState } from "./db";
import { equalSecret, sha256 } from "./m365Crypto";
import { beginM365Connection, finishM365Connection, getM365Attachment, M365ServiceError } from "./m365Service";

const STATE_COOKIE = "zorgkompas_m365_oauth_state";
const NONCE_COOKIE = "zorgkompas_m365_oauth_nonce";
const cookieOptions = { httpOnly: true, path: "/", sameSite: "none" as const, secure: true, maxAge: 600 };

function getQuery(req: Request, key: string) {
  const value = req.query[key];
  return typeof value === "string" ? value : "";
}

function redirectError(res: Response, code: string) {
  res.redirect(302, `/medewerkers?m365=error&code=${encodeURIComponent(code)}`);
}

export function registerM365Routes(app: Express) {
  app.get("/api/m365/start", async (req, res) => {
    const user = await getEmployeeUserFromRequest(req);
    if (!user) { res.status(401).json({ error: "Aanmelden bij het medewerkersportaal is vereist." }); return; }
    try {
      const started = await beginM365Connection(user.id);
      res.cookie(STATE_COOKIE, started.stateHash, cookieOptions);
      res.cookie(NONCE_COOKIE, started.nonce, cookieOptions);
      res.redirect(302, started.authorizationUrl);
    } catch (error) {
      const code = error instanceof M365ServiceError ? error.code : "not_configured";
      if (error instanceof M365ServiceError && error.status >= 500) { res.status(error.status).json({ error: error.message }); return; }
      redirectError(res, code);
    }
  });

  app.get("/api/m365/callback", async (req, res) => {
    const user = await getEmployeeUserFromRequest(req);
    const state = getQuery(req, "state");
    const code = getQuery(req, "code");
    const cookies = parseCookie(req.headers.cookie ?? "");
    res.clearCookie(STATE_COOKIE, { ...cookieOptions, maxAge: 0 });
    res.clearCookie(NONCE_COOKIE, { ...cookieOptions, maxAge: 0 });
    if (!user || !state || !code || !equalSecret(cookies[STATE_COOKIE] ?? "", sha256(state))) { redirectError(res, "invalid_state"); return; }
    const record = await consumeM365OAuthState(sha256(state));
    if (!record || record.userId !== user.id) { redirectError(res, "invalid_state"); return; }
    try {
      await finishM365Connection(record, code, cookies[NONCE_COOKIE]);
      res.redirect(302, "/medewerkers?m365=connected");
    } catch (error) {
      const safeCode = error instanceof M365ServiceError ? error.code : "oauth_failed";
      redirectError(res, safeCode);
    }
  });

  app.get("/api/m365/attachments/:messageId/:attachmentId", async (req, res) => {
    const user = await getEmployeeUserFromRequest(req);
    if (!user) { res.status(401).json({ error: "Aanmelden is vereist." }); return; }
    try {
      const attachment = await getM365Attachment(user.id, req.params.messageId, req.params.attachmentId);
      if (!attachment.contentBytes) { res.status(404).json({ error: "Bijlage niet beschikbaar." }); return; }
      res.setHeader("Cache-Control", "no-store");
      res.type(attachment.contentType || "application/octet-stream");
      res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(attachment.name)}`);
      res.send(Buffer.from(attachment.contentBytes, "base64"));
    } catch (error) {
      const status = error instanceof M365ServiceError ? error.status : 502;
      res.status(status).json({ error: error instanceof M365ServiceError ? error.message : "Bijlage kon niet worden opgehaald." });
    }
  });
}
