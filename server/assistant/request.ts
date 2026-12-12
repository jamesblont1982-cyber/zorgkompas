import type { Request } from "express";
import { isIP } from "node:net";
import { site } from "../../client/src/content/site";

function header(req: Request, name: string): string | undefined {
  const value = req.headers[name];
  return typeof value === "string" ? value : undefined;
}
function host(value?: string): string | null {
  if (!value || /[\s,@/\\]/.test(value)) return null;
  try { return new URL(`http://${value}`).host.toLowerCase(); } catch { return null; }
}
function origin(value?: string): URL | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return /^(http:|https:)$/.test(url.protocol) && url.origin === value && !url.username && !url.password ? url : null;
  } catch { return null; }
}
function trustedProxy(req: Request): boolean {
  const remote = req.socket?.remoteAddress;
  if (!remote) return false;
  if (/^(127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/.test(remote)) return true;
  try {
    const trust = req.app?.get("trust proxy fn");
    return typeof trust === "function" && trust(remote, 0) === true;
  } catch { return false; }
}

export function isAssistantOriginAllowed(req: Request): boolean {
  const fetchSite = header(req, "sec-fetch-site");
  if (fetchSite === "cross-site") return false;
  const rawOrigin = header(req, "origin");
  // Native same-server integration clients have no Origin. This is NOT authentication;
  // signed sessions, network/global quotas and concurrency still apply to every caller.
  if (!rawOrigin) return !fetchSite || fetchSite === "same-origin" || fetchSite === "none";
  const incoming = origin(rawOrigin);
  if (!incoming) return false;
  const directHost = host(header(req, "host"));
  if (directHost === incoming.host.toLowerCase()) return true;
  const configured = origin(process.env.APP_PUBLIC_URL?.replace(/\/$/, ""));
  if (incoming.origin === configured?.origin || incoming.origin === site.origin) return true;
  const forwarded = host(header(req, "x-forwarded-host"));
  if (forwarded !== incoming.host.toLowerCase()) return false;
  if (trustedProxy(req)) return true;
  // Manus Preview may retain the internal Host. Browsers set Sec-Fetch-Site themselves;
  // cross-site embeds cannot forge same-origin metadata or a matching Origin.
  // A bare arbitrary forwarded-host value alone can NEVER open this exception.
  return fetchSite === "same-origin" && incoming.protocol === "https:"
    && /^[a-z0-9-]+\.(?:[a-z0-9-]+\.)*manus\.computer$/i.test(incoming.hostname);
}

/** Deliberately ignore X-Forwarded-For: the existing app has no vetted proxy chain.
 * All visitors behind one ingress/NAT may therefore share the conservative 20/hour limit.
 */
export function assistantNetworkAddress(req: Request): string {
  const remote = req.socket?.remoteAddress;
  if (!remote || !isIP(remote)) return "unknown-network";
  return remote.replace(/^::ffff:/, "");
}
