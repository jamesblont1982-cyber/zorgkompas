import { ConfidentialClientApplication, CryptoProvider, type AccountInfo, type ICachePlugin, type AuthenticationResult } from "@azure/msal-node";
import { ENV } from "./_core/env";
import { createM365OAuthState, disconnectM365ForUser, getM365ConnectionForUser, getM365TokenCache, markM365ConnectionError, markM365ConnectionSuccess, upsertM365Connection, upsertM365TokenCache } from "./db";
import { decryptM365Value, encryptM365Value, randomOpaqueValue, sha256 } from "./m365Crypto";

export const M365_SCOPES = ["openid", "profile", "email", "offline_access", "User.Read", "Mail.ReadWrite", "Mail.Send", "Calendars.ReadWrite"] as const;
const GRAPH_SCOPES = M365_SCOPES.filter(scope => !["openid", "profile", "email", "offline_access"].includes(scope));
const GRAPH_BASE = "https://graph.microsoft.com/v1.0";
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

export class M365ServiceError extends Error {
  constructor(public readonly code: "not_configured" | "not_connected" | "consent_required" | "unauthorized" | "forbidden" | "timeout" | "graph_error" | "invalid_state", message: string, public readonly status = 400) {
    super(message);
    this.name = "M365ServiceError";
  }
}

function requireConfig() {
  if (!ENV.m365TenantId || !ENV.m365ClientId || !ENV.m365ClientSecret || !ENV.m365RedirectUri || !ENV.m365TokenEncryptionKey) {
    throw new M365ServiceError("not_configured", "Microsoft 365 is nog niet volledig geconfigureerd.", 503);
  }
  let redirect: URL;
  try { redirect = new URL(ENV.m365RedirectUri); } catch { throw new M365ServiceError("not_configured", "De Microsoft redirect URI is ongeldig.", 503); }
  if (!["https:", "http:"].includes(redirect.protocol) || redirect.pathname !== "/api/m365/callback" || redirect.search || redirect.hash) {
    throw new M365ServiceError("not_configured", "De Microsoft redirect URI is ongeldig.", 503);
  }
}

function createMsalClient(connectionId?: number): ConfidentialClientApplication {
  requireConfig();
  let cachePlugin: ICachePlugin | undefined;
  if (connectionId) {
    cachePlugin = {
      beforeCacheAccess: async context => {
        const persisted = await getM365TokenCache(connectionId);
        if (!persisted) return;
        context.tokenCache.deserialize(decryptM365Value(persisted));
      },
      afterCacheAccess: async context => {
        if (!context.cacheHasChanged) return;
        const encrypted = encryptM365Value(context.tokenCache.serialize());
        await upsertM365TokenCache(connectionId, { ...encrypted, keyVersion: 1 });
      },
    };
  }
  return new ConfidentialClientApplication({
    auth: {
      clientId: ENV.m365ClientId,
      clientSecret: ENV.m365ClientSecret,
      authority: `https://login.microsoftonline.com/${ENV.m365TenantId}`,
    },
    ...(cachePlugin ? { cache: { cachePlugin } } : {}),
  });
}

export async function beginM365Connection(userId: number) {
  const client = createMsalClient();
  const cryptoProvider = new CryptoProvider();
  const { verifier, challenge } = await cryptoProvider.generatePkceCodes();
  const state = randomOpaqueValue(32);
  const nonce = randomOpaqueValue(32);
  const encryptedVerifier = encryptM365Value(verifier);
  await createM365OAuthState({
    userId,
    stateHash: sha256(state),
    nonceHash: sha256(nonce),
    pkceCiphertext: encryptedVerifier.ciphertext,
    pkceIv: encryptedVerifier.iv,
    pkceAuthTag: encryptedVerifier.authTag,
    expiresAt: new Date(Date.now() + OAUTH_STATE_TTL_MS),
  });
  const authorizationUrl = await client.getAuthCodeUrl({
    scopes: [...M365_SCOPES],
    redirectUri: ENV.m365RedirectUri,
    state,
    nonce,
    responseMode: "query",
    codeChallenge: challenge,
    codeChallengeMethod: "S256",
  });
  return { authorizationUrl, stateHash: sha256(state), nonce };
}

export async function finishM365Connection(stateRecord: { userId: number; nonceHash: string; pkceCiphertext: string; pkceIv: string; pkceAuthTag: string }, code: string, nonce?: string) {
  requireConfig();
  if (!code || code.length > 10000) throw new M365ServiceError("invalid_state", "De Microsoft-aanmelding kon niet worden voltooid.", 400);
  if (!nonce || sha256(nonce) !== stateRecord.nonceHash) throw new M365ServiceError("invalid_state", "De Microsoft-aanmelding is ongeldig of verlopen.", 403);
  const verifier = decryptM365Value({ ciphertext: stateRecord.pkceCiphertext, iv: stateRecord.pkceIv, authTag: stateRecord.pkceAuthTag });
  const client = createMsalClient();
  let result: AuthenticationResult;
  try {
    result = await client.acquireTokenByCode({ code, scopes: [...M365_SCOPES], redirectUri: ENV.m365RedirectUri, codeVerifier: verifier, nonce });
  } catch (error) {
    console.error("[M365] OAuth code exchange failed", error instanceof Error ? error.name : "unknown");
    throw new M365ServiceError("consent_required", "Microsoft 365 kon niet worden gekoppeld. Controleer toestemming en probeer opnieuw.", 400);
  }
  if (!result.account) throw new M365ServiceError("unauthorized", "Microsoft-accountgegevens ontbreken.", 400);
  const claims = result.idTokenClaims as Record<string, unknown> | undefined;
  const microsoftObjectId = typeof claims?.oid === "string" ? claims.oid : result.account.localAccountId;
  const email = result.account.username?.trim().toLowerCase();
  if (!email || !microsoftObjectId || result.account.tenantId !== ENV.m365TenantId) throw new M365ServiceError("unauthorized", "Het Microsoft-account hoort niet bij de geconfigureerde organisatie.", 403);
  const connection = await upsertM365Connection({
    userId: stateRecord.userId,
    tenantId: ENV.m365TenantId,
    homeAccountId: result.account.homeAccountId,
    microsoftObjectId,
    email,
    displayName: typeof claims?.name === "string" ? claims.name.slice(0, 320) : null,
    status: "active",
    lastSuccessfulAt: new Date(),
    lastTokenRefreshAt: new Date(),
    lastErrorCode: null,
    lastErrorAt: null,
    disconnectedAt: null,
  });
  if (!connection) throw new Error("M365 connection could not be persisted");
  const encryptedCache = encryptM365Value(client.getTokenCache().serialize());
  await upsertM365TokenCache(connection.id, { ...encryptedCache, keyVersion: 1 });
  return { email: connection.email, displayName: connection.displayName };
}

export async function getM365ConnectionStatus(userId: number) {
  const connection = await getM365ConnectionForUser(userId);
  if (!connection) return { connected: false as const, status: "not_connected" as const };
  return { connected: connection.status === "active" as const, status: connection.status, email: connection.email, displayName: connection.displayName, lastSuccessfulAt: connection.lastSuccessfulAt, lastTokenRefreshAt: connection.lastTokenRefreshAt, lastErrorCode: connection.lastErrorCode, lastErrorAt: connection.lastErrorAt };
}

export async function disconnectM365Connection(userId: number) {
  await disconnectM365ForUser(userId);
}

async function getAccessToken(userId: number) {
  const connection = await getM365ConnectionForUser(userId);
  if (!connection || connection.status === "disconnected") throw new M365ServiceError("not_connected", "Koppel eerst uw Microsoft 365-account.", 409);
  try {
    const client = createMsalClient(connection.id);
    const accounts = await client.getTokenCache().getAllAccounts();
    const account: AccountInfo | undefined = accounts.find(item => item.homeAccountId === connection.homeAccountId);
    if (!account) throw new M365ServiceError("consent_required", "De Microsoft 365-sessie moet opnieuw worden gekoppeld.", 409);
    const result = await client.acquireTokenSilent({ account, scopes: [...GRAPH_SCOPES] });
    if (!result?.accessToken) throw new Error("No access token");
    await markM365ConnectionSuccess(userId, !result.fromCache);
    return result.accessToken;
  } catch (error) {
    const code = error instanceof M365ServiceError ? error.code : "token_refresh_failed";
    await markM365ConnectionError(userId, code);
    if (error instanceof M365ServiceError) throw error;
    throw new M365ServiceError("consent_required", "De Microsoft 365-koppeling moet opnieuw worden bevestigd.", 409);
  }
}

async function graphRequest<T = unknown>(userId: number, path: string, init?: RequestInit): Promise<T> {
  if (!isPersonalM365GraphPath(path)) throw new M365ServiceError("graph_error", "Ongeldige persoonlijke Graph-route.", 500);
  const token = await getAccessToken(userId);
  let response: Response;
  try {
    response = await fetch(`${GRAPH_BASE}${path}`, { ...init, headers: { Accept: "application/json", ...(init?.body ? { "Content-Type": "application/json" } : {}), ...(init?.headers ?? {}), Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15_000) });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") throw new M365ServiceError("timeout", "Microsoft 365 reageert niet op tijd.", 504);
    throw new M365ServiceError("graph_error", "Microsoft 365 is tijdelijk niet bereikbaar.", 502);
  }
  if (!response.ok) {
    const graphCode = "graph_error" as const;
    if (response.status === 401) throw new M365ServiceError("unauthorized", "De Microsoft 365-sessie is verlopen.", 401);
    if (response.status === 403) throw new M365ServiceError("forbidden", "Microsoft 365 heeft deze handeling niet toegestaan.", 403);
    throw new M365ServiceError(graphCode, "Microsoft 365 kon de gegevens niet verwerken.", 502);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function isPersonalM365GraphPath(path: string) {
  return /^\/me(?:\/|$)/.test(path) && !/\/users(?:\/|$)/.test(path);
}

export type M365MailMessage = { id: string; subject: string; receivedDateTime?: string; sentDateTime?: string; isRead?: boolean; bodyPreview?: string; from?: { emailAddress?: { name?: string; address?: string } }; toRecipients?: Array<{ emailAddress?: { name?: string; address?: string } }>; hasAttachments?: boolean; body?: { contentType?: string; content?: string } };
export type M365CalendarEvent = { id: string; subject: string; start?: { dateTime?: string; timeZone?: string }; end?: { dateTime?: string; timeZone?: string }; location?: { displayName?: string }; bodyPreview?: string; isAllDay?: boolean; reminderMinutesBeforeStart?: number };

export async function listM365MailFolders(userId: number) { return graphRequest<{ value: Array<{ id: string; displayName: string; unreadItemCount: number; totalItemCount: number }> }>(userId, "/me/mailFolders?$select=id,displayName,unreadItemCount,totalItemCount&$top=100"); }
export async function listM365Messages(userId: number, folderId = "inbox", top = 25) { return graphRequest<{ value: M365MailMessage[] }>(userId, `/me/mailFolders/${encodeURIComponent(folderId)}/messages?$select=id,subject,receivedDateTime,sentDateTime,isRead,bodyPreview,from,toRecipients,hasAttachments&$orderby=receivedDateTime%20desc&$top=${Math.min(Math.max(top, 1), 50)}`); }
export async function getM365Message(userId: number, messageId: string) { return graphRequest<M365MailMessage>(userId, `/me/messages/${encodeURIComponent(messageId)}?$select=id,subject,receivedDateTime,sentDateTime,isRead,bodyPreview,from,toRecipients,ccRecipients,hasAttachments,body`); }
export async function markM365MessageRead(userId: number, messageId: string, isRead: boolean) { return graphRequest<void>(userId, `/me/messages/${encodeURIComponent(messageId)}`, { method: "PATCH", body: JSON.stringify({ isRead }) }); }
export async function deleteM365Message(userId: number, messageId: string) { return graphRequest<void>(userId, `/me/messages/${encodeURIComponent(messageId)}`, { method: "DELETE" }); }
export async function moveM365Message(userId: number, messageId: string, destinationId: string) { return graphRequest<M365MailMessage>(userId, `/me/messages/${encodeURIComponent(messageId)}/move`, { method: "POST", body: JSON.stringify({ destinationId }) }); }
export async function sendM365Mail(userId: number, message: { subject: string; body: { contentType: "Text" | "HTML"; content: string }; toRecipients: Array<{ emailAddress: { address: string; name?: string } }>; ccRecipients?: Array<{ emailAddress: { address: string; name?: string } }> }) { return graphRequest<void>(userId, "/me/sendMail", { method: "POST", body: JSON.stringify({ message, saveToSentItems: true }) }); }
export async function replyM365Mail(userId: number, messageId: string, comment: string) { return graphRequest<void>(userId, `/me/messages/${encodeURIComponent(messageId)}/reply`, { method: "POST", body: JSON.stringify({ comment }) }); }
export async function forwardM365Mail(userId: number, messageId: string, comment: string, toRecipients: Array<{ emailAddress: { address: string } }>) { return graphRequest<void>(userId, `/me/messages/${encodeURIComponent(messageId)}/forward`, { method: "POST", body: JSON.stringify({ comment, toRecipients }) }); }
export async function listM365Attachments(userId: number, messageId: string) { return graphRequest<{ value: Array<{ id: string; name: string; contentType: string; size: number; isInline?: boolean }> }>(userId, `/me/messages/${encodeURIComponent(messageId)}/attachments?$select=id,name,contentType,size,isInline`); }
export async function getM365Attachment(userId: number, messageId: string, attachmentId: string) { return graphRequest<{ id: string; name: string; contentType: string; size: number; contentBytes?: string }>(userId, `/me/messages/${encodeURIComponent(messageId)}/attachments/${encodeURIComponent(attachmentId)}?$select=id,name,contentType,size,contentBytes`); }
export async function listM365Calendar(userId: number, startDateTime: string, endDateTime: string) { return graphRequest<{ value: M365CalendarEvent[] }>(userId, `/me/calendarView?startDateTime=${encodeURIComponent(startDateTime)}&endDateTime=${encodeURIComponent(endDateTime)}&$select=id,subject,start,end,location,bodyPreview,isAllDay,reminderMinutesBeforeStart&$orderby=start/dateTime&$top=100`); }
export async function createM365CalendarEvent(userId: number, event: Record<string, unknown>) { return graphRequest<M365CalendarEvent>(userId, "/me/events", { method: "POST", body: JSON.stringify(event) }); }
export async function updateM365CalendarEvent(userId: number, eventId: string, event: Record<string, unknown>) { return graphRequest<M365CalendarEvent>(userId, `/me/events/${encodeURIComponent(eventId)}`, { method: "PATCH", body: JSON.stringify(event) }); }
export async function deleteM365CalendarEvent(userId: number, eventId: string) { return graphRequest<void>(userId, `/me/events/${encodeURIComponent(eventId)}`, { method: "DELETE" }); }
