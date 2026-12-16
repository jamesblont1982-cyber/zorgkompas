import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { parse as parseCookie } from "cookie";
import { and, eq, gt, isNull } from "drizzle-orm";
import type { Request, Response } from "express";
import {
  employeeAccounts,
  employeeInvitations,
  employeePasswordResets,
  employeeSessions,
  portalAccess,
  portalStaff,
  users,
  type User,
} from "../drizzle/schema";
import { getDb } from "./db";
import { ENV } from "./_core/env";
import { getSessionCookieOptions } from "./_core/cookies";

export const EMPLOYEE_SESSION_COOKIE = "zorgkompas_employee_session";
export class DuplicateEmployeeEmailError extends Error {
  constructor() {
    super("Dit zakelijke e-mailadres is al aan een medewerker of account gekoppeld.");
    this.name = "DuplicateEmployeeEmailError";
  }
}

const deriveKey = (password: string, salt: string, options: { N: number; r: number; p: number }) =>
  new Promise<Buffer>((resolve, reject) => scryptCallback(password, salt, 64, options, (error, derived) => error ? reject(error) : resolve(derived as Buffer)));
const INVITATION_TTL_MS = 48 * 60 * 60 * 1000;
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const LOCKOUT_MS = 15 * 60 * 1000;
const MAX_FAILED_LOGINS = 5;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function hashPassword(password: string) {
  if (password.length < 12 || password.length > 200) throw new Error("Wachtwoord moet 12 tot 200 tekens bevatten.");
  const salt = randomBytes(16).toString("hex");
  const derived = await deriveKey(password, salt, { N: 16_384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt}$${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, encoded: string | null) {
  if (!encoded?.startsWith("scrypt$")) return false;
  const [, n, r, p, salt, expectedHex] = encoded.split("$");
  if (!n || !r || !p || !salt || !expectedHex) return false;
  const actual = await deriveKey(password, salt, { N: Number(n), r: Number(r), p: Number(p) });
  const expected = Buffer.from(expectedHex, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function setEmployeeCookie(res: Response, token: string) {
  res.cookie(EMPLOYEE_SESSION_COOKIE, token, { ...getSessionCookieOptions({} as Request), maxAge: SESSION_TTL_MS });
}

export function clearEmployeeCookie(res: Response) {
  res.clearCookie(EMPLOYEE_SESSION_COOKIE, { ...getSessionCookieOptions({} as Request), maxAge: -1 });
}

export async function getEmployeeUserFromRequest(req: Request): Promise<User | null> {
  const token = parseCookie(req.headers.cookie ?? "")[EMPLOYEE_SESSION_COOKIE];
  if (!token) return null;
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select({ user: users, account: employeeAccounts })
    .from(employeeSessions)
    .innerJoin(users, eq(employeeSessions.userId, users.id))
    .innerJoin(employeeAccounts, eq(employeeAccounts.userId, users.id))
    .where(and(eq(employeeSessions.tokenHash, digest(token)), isNull(employeeSessions.revokedAt), gt(employeeSessions.expiresAt, new Date()), eq(employeeAccounts.status, "active")))
    .limit(1);
  return rows[0]?.user ?? null;
}

export async function createEmployeeSession(userId: number, res: Response) {
  const db = await getDb();
  if (!db) throw new Error("Database is not beschikbaar.");
  const token = randomBytes(32).toString("base64url");
  await db.insert(employeeSessions).values({ userId, tokenHash: digest(token), expiresAt: new Date(Date.now() + SESSION_TTL_MS) });
  setEmployeeCookie(res, token);
}

export async function logoutEmployee(req: Request, res: Response) {
  const token = parseCookie(req.headers.cookie ?? "")[EMPLOYEE_SESSION_COOKIE];
  try {
    if (token) {
      const db = await getDb();
      if (db) await db.update(employeeSessions).set({ revokedAt: new Date() }).where(eq(employeeSessions.tokenHash, digest(token)));
    }
  } finally {
    clearEmployeeCookie(res);
  }
}

export async function acceptInvitation(token: string, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is niet beschikbaar.");
  const rows = await db.select({ invitation: employeeInvitations, account: employeeAccounts, user: users })
    .from(employeeInvitations)
    .innerJoin(employeeAccounts, eq(employeeInvitations.accountId, employeeAccounts.id))
    .innerJoin(users, eq(employeeAccounts.userId, users.id))
    .where(and(eq(employeeInvitations.tokenHash, digest(token)), isNull(employeeInvitations.usedAt), isNull(employeeInvitations.revokedAt), gt(employeeInvitations.expiresAt, new Date()), eq(employeeAccounts.status, "invited")))
    .limit(1);
  const row = rows[0];
  if (!row) throw new Error("Deze uitnodiging is ongeldig, verlopen of al gebruikt.");
  const passwordHash = await hashPassword(password);
  await db.transaction(async tx => {
    await tx.update(employeeAccounts).set({ passwordHash, status: "active", failedLoginCount: 0, lockedUntil: null }).where(eq(employeeAccounts.id, row.account.id));
    await tx.update(employeeInvitations).set({ usedAt: new Date() }).where(eq(employeeInvitations.id, row.invitation.id));
    await tx.update(portalAccess).set({ status: "active" }).where(eq(portalAccess.userId, row.user.id));
  });
  return row.user;
}

export async function loginEmployee(email: string, password: string, req: Request, res: Response) {
  const db = await getDb();
  if (!db) throw new Error("Database is niet beschikbaar.");
  const rows = await db.select({ account: employeeAccounts, user: users })
    .from(employeeAccounts).innerJoin(users, eq(employeeAccounts.userId, users.id))
    .where(eq(employeeAccounts.email, normalizeEmail(email))).limit(1);
  const row = rows[0];
  if (!row || row.account.status !== "active" || (row.account.lockedUntil && row.account.lockedUntil > new Date()) || !(await verifyPassword(password, row.account.passwordHash))) {
    if (row && row.account.status === "active") {
      const failed = row.account.failedLoginCount + 1;
      await db.update(employeeAccounts).set({ failedLoginCount: failed, lockedUntil: failed >= MAX_FAILED_LOGINS ? new Date(Date.now() + LOCKOUT_MS) : null }).where(eq(employeeAccounts.id, row.account.id));
    }
    throw new Error("E-mailadres of wachtwoord is niet juist.");
  }
  await db.update(employeeAccounts).set({ failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() }).where(eq(employeeAccounts.id, row.account.id));
  await createEmployeeSession(row.user.id, res);
  return row.user;
}

/** Creates a short-lived reset link without revealing whether an address exists. */
export async function requestPasswordReset(email: string, origin: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is niet beschikbaar.");
  const normalized = normalizeEmail(email);
  const rows = await db.select({ account: employeeAccounts, user: users })
    .from(employeeAccounts)
    .innerJoin(users, eq(employeeAccounts.userId, users.id))
    .where(eq(employeeAccounts.email, normalized))
    .limit(1);
  const row = rows[0];
  if (row?.account.status === "active") {
    const rawToken = randomBytes(32).toString("base64url");
    await db.update(employeePasswordResets).set({ usedAt: new Date() })
      .where(and(eq(employeePasswordResets.accountId, row.account.id), isNull(employeePasswordResets.usedAt)));
    await db.insert(employeePasswordResets).values({
      accountId: row.account.id,
      tokenHash: digest(rawToken),
      expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
    });
    const link = `${origin}/medewerkers/wachtwoord-reset/${rawToken}`;
    await sendEmail(normalized, "Wachtwoord opnieuw instellen voor het Zorgkompas-medewerkersportaal", `<p>U heeft gevraagd uw wachtwoord opnieuw in te stellen.</p><p><a href="${link}">Wachtwoord opnieuw instellen</a></p><p>Deze link is één uur geldig en kan één keer worden gebruikt. Heeft u dit niet aangevraagd, dan kunt u deze e-mail negeren.</p>`);
  }
}

export async function resetEmployeePassword(token: string, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is niet beschikbaar.");
  const rows = await db.select({ reset: employeePasswordResets, account: employeeAccounts, user: users })
    .from(employeePasswordResets)
    .innerJoin(employeeAccounts, eq(employeePasswordResets.accountId, employeeAccounts.id))
    .innerJoin(users, eq(employeeAccounts.userId, users.id))
    .where(and(eq(employeePasswordResets.tokenHash, digest(token)), isNull(employeePasswordResets.usedAt), gt(employeePasswordResets.expiresAt, new Date()), eq(employeeAccounts.status, "active")))
    .limit(1);
  const row = rows[0];
  if (!row) throw new Error("Deze resetlink is ongeldig, verlopen of al gebruikt.");
  const passwordHash = await hashPassword(password);
  await db.transaction(async tx => {
    await tx.update(employeeAccounts).set({ passwordHash, failedLoginCount: 0, lockedUntil: null }).where(eq(employeeAccounts.id, row.account.id));
    await tx.update(employeePasswordResets).set({ usedAt: new Date() }).where(eq(employeePasswordResets.id, row.reset.id));
    await tx.update(employeeSessions).set({ revokedAt: new Date() }).where(and(eq(employeeSessions.userId, row.user.id), isNull(employeeSessions.revokedAt)));
  });
  return row.user;
}

export async function createEmployeeInvitation(input: { email: string; firstName: string; lastName: string; jobTitle: string; workLocation: string; phone?: string | null; role?: "employee" | "portal_admin"; createdByUserId: number; origin: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is niet beschikbaar.");
  const email = normalizeEmail(input.email);
  const openId = `employee:${randomBytes(24).toString("hex")}`;
  const [existingAccount] = await db.select({ id: employeeAccounts.id }).from(employeeAccounts).where(eq(employeeAccounts.email, email)).limit(1);
  const [existingStaff] = await db.select({ id: portalStaff.id }).from(portalStaff).where(eq(portalStaff.businessEmail, email)).limit(1);
  if (existingAccount || existingStaff) throw new DuplicateEmployeeEmailError();
  const rawToken = randomBytes(32).toString("base64url");
  const user = await db.transaction(async tx => {
    await tx.insert(users).values({ openId, name: `${input.firstName} ${input.lastName}`, email, loginMethod: "employee-password", role: "user" });
    const [createdUser] = await tx.select().from(users).where(eq(users.openId, openId)).limit(1);
    if (!createdUser) throw new Error("Medewerkersaccount kon niet worden aangemaakt.");
    await tx.insert(employeeAccounts).values({ userId: createdUser.id, email, createdByUserId: input.createdByUserId });
    const [account] = await tx.select().from(employeeAccounts).where(eq(employeeAccounts.userId, createdUser.id)).limit(1);
    if (!account) throw new Error("Medewerkersaccount kon niet worden aangemaakt.");
    await tx.insert(portalAccess).values({ userId: createdUser.id, status: "pending", role: input.role ?? "employee", approvedByUserId: input.createdByUserId, approvedAt: new Date() });
    await tx.insert(portalStaff).values({ userId: createdUser.id, firstName: input.firstName, lastName: input.lastName, businessEmail: email, phone: input.phone ?? null, jobTitle: input.jobTitle, workLocation: input.workLocation, status: "active", createdByUserId: input.createdByUserId });
    await tx.insert(employeeInvitations).values({ accountId: account.id, tokenHash: digest(rawToken), expiresAt: new Date(Date.now() + INVITATION_TTL_MS), createdByUserId: input.createdByUserId });
    return createdUser;
  });
  const link = `${input.origin}/medewerkers/uitnodiging/${rawToken}`;
  await sendEmail(email, "Uitnodiging voor het Zorgkompas-medewerkersportaal", `<p>Beste ${input.firstName},</p><p>Stel via onderstaande eenmalige link uw wachtwoord in:</p><p><a href="${link}">${link}</a></p><p>De link is 48 uur geldig.</p>`);
  return { userId: user.id };
}

export async function resendEmployeeInvitation(input: { userId: number; createdByUserId: number; origin: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is niet beschikbaar.");
  const rows = await db.select({ account: employeeAccounts, user: users, staff: portalStaff })
    .from(employeeAccounts)
    .innerJoin(users, eq(employeeAccounts.userId, users.id))
    .innerJoin(portalStaff, eq(portalStaff.userId, users.id))
    .where(eq(employeeAccounts.userId, input.userId))
    .limit(1);
  const row = rows[0];
  if (!row || row.account.status !== "invited") throw new Error("Alleen een nog niet geactiveerde uitnodiging kan opnieuw worden verstuurd.");
  const rawToken = randomBytes(32).toString("base64url");
  await db.transaction(async tx => {
    await tx.update(employeeInvitations).set({ revokedAt: new Date() }).where(and(eq(employeeInvitations.accountId, row.account.id), isNull(employeeInvitations.usedAt), isNull(employeeInvitations.revokedAt)));
    await tx.insert(employeeInvitations).values({ accountId: row.account.id, tokenHash: digest(rawToken), expiresAt: new Date(Date.now() + INVITATION_TTL_MS), createdByUserId: input.createdByUserId });
  });
  const link = `${input.origin}/medewerkers/uitnodiging/${rawToken}`;
  await sendEmail(row.account.email, "Nieuwe uitnodiging voor het Zorgkompas-medewerkersportaal", `<p>Beste ${row.staff.firstName},</p><p>Hieronder staat uw nieuwe eenmalige activatielink:</p><p><a href="${link}">Wachtwoord instellen</a></p><p>De link is 48 uur geldig.</p>`);
}

export async function revokeEmployeeInvitation(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is niet beschikbaar.");
  const [account] = await db.select({ id: employeeAccounts.id }).from(employeeAccounts).where(eq(employeeAccounts.userId, userId)).limit(1);
  if (!account) throw new Error("Medewerkersaccount niet gevonden.");
  await db.update(employeeInvitations).set({ revokedAt: new Date() }).where(and(eq(employeeInvitations.accountId, account.id), isNull(employeeInvitations.usedAt), isNull(employeeInvitations.revokedAt)));
}

async function sendEmail(to: string, subject: string, html: string) {
  const graphSender = process.env.M365_GRAPH_SENDER?.trim();
  const graphToken = process.env.M365_GRAPH_ACCESS_TOKEN;
  const tenantId = process.env.M365_TENANT_ID?.trim();
  const clientId = process.env.M365_CLIENT_ID?.trim();
  const clientSecret = process.env.M365_CLIENT_SECRET;
  let bearerToken = graphToken;
  if (!bearerToken && tenantId && clientId && clientSecret) {
    const tokenResponse = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" }),
    });
    if (!tokenResponse.ok) throw new Error("Microsoft 365-authenticatie kon niet worden uitgevoerd.");
    const tokenPayload = await tokenResponse.json() as { access_token?: string };
    bearerToken = tokenPayload.access_token;
  }
  if (bearerToken && graphSender) {
    const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(graphSender)}/sendMail`, {
      method: "POST",
      headers: { Authorization: `Bearer ${bearerToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ message: { subject, body: { contentType: "HTML", content: html }, toRecipients: [{ emailAddress: { address: to } }] }, saveToSentItems: false }),
    });
    if (!response.ok) throw new Error("De Microsoft 365-mail kon niet worden verzonden.");
    return;
  }
  if (!ENV.resendMock && process.env.PORTAL_EMAIL_PROVIDER !== "resend") throw new Error("Microsoft 365-mail is nog niet gekoppeld.");
  if (!ENV.resendMock && !process.env.RESEND_API_KEY) throw new Error("Resend is nog niet geconfigureerd.");
  const response = await fetch(`${ENV.resendApiBaseUrl}/emails`, { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY ?? "local-mock-key"}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: ENV.resendFromEmail, to: [to], subject, html }) });
  if (!response.ok) throw new Error("De uitnodigingsmail kon niet worden verzonden.");
}
