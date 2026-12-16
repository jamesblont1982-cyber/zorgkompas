import { and, asc, desc, eq, gt, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  InsertPortalAccess,
  InsertPortalAnnouncement,
  InsertPortalContact,
  PortalAnnouncement,
  PortalContact,
  PortalDocument,
  PortalTraining,
  InsertPortalDocument,
  InsertPortalTraining,
  PortalTrainingRecord,
  InsertPortalTrainingRecord,
  InsertUser,
  PortalAccess,
  InsertPortalStaff,
  PortalStaff,
  PortalAuditLog,
  InsertPortalAuditLog,
  portalAnnouncements,
  portalAccess,
  portalContacts,
  portalDocuments,
  portalStaff,
  portalTraining,
  portalTrainingRecords,
  portalAuditLog,
  users,
  employeeAccounts,
  employeeInvitations,
  employeeSessions,
  portalOnboardingItems,
  portalOnboardingProgress,
  InsertPortalOnboardingItem,
  portalNotifications,
  InsertPortalNotification,
  portalReminderState,
  m365Connections,
  m365TokenCaches,
  m365OAuthStates,
  type M365Connection,
  type M365TokenCache,
  type M365OAuthState,
} from "../drizzle/schema";
import { ENV } from './_core/env';

export class PortalStaffUserNotFoundError extends Error {
  constructor() {
    super("Portal staff user not found");
    this.name = "PortalStaffUserNotFoundError";
  }
}

// The managed database closes a connection after about 340 seconds without
// traffic, and TCP keep-alive does not prevent it. Keep this pool when changing
// the file: it closes idle connections first, so a request after a quiet period
// does not pick up a connection the server already dropped.
const IDLE_TIMEOUT_MS = 240_000;
const CONNECTION_LOST_CODES = new Set(["PROTOCOL_CONNECTION_LOST", "ECONNRESET", "EPIPE"]);

function isConnectionLost(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && CONNECTION_LOST_CODES.has(code);
}

function isReadStatement(query: unknown): boolean {
  const sql = typeof query === "string" ? query : (query as { sql?: unknown } | null)?.sql;
  return typeof sql === "string" && /^\s*(select|show)\b/i.test(sql);
}

function createDb(uri: string) {
  const pool = mysql.createPool({
    uri,
    connectionLimit: 10,
    // mysql2 closes idle connections only when maxIdle is below connectionLimit.
    maxIdle: 5,
    idleTimeout: IDLE_TIMEOUT_MS,
  });

  // Retry a read once on another connection when its connection was lost.
  // Writes are not retried: a lost connection cannot tell whether they applied.
  for (const method of ["query", "execute"] as const) {
    const run = pool[method].bind(pool) as (...args: unknown[]) => Promise<unknown>;
    const runWithRetry = async (...args: unknown[]) => {
      try {
        return await run(...args);
      } catch (error) {
        if (!isReadStatement(args[0]) || !isConnectionLost(error)) throw error;
        return run(...args);
      }
    };
    Object.assign(pool, { [method]: runWithRetry });
  }

  return drizzle(pool);
}

let _db: ReturnType<typeof createDb> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = createDb(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

/** Writes only security metadata; never store passwords, tokens or document contents here. */
export async function createPortalAuditLog(record: InsertPortalAuditLog): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(portalAuditLog).values(record);
}

export async function getPortalAuditLogs(limit = 100): Promise<Array<PortalAuditLog & { actorName: string | null; actorEmail: string | null }>> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      id: portalAuditLog.id,
      actorUserId: portalAuditLog.actorUserId,
      action: portalAuditLog.action,
      targetType: portalAuditLog.targetType,
      targetId: portalAuditLog.targetId,
      detail: portalAuditLog.detail,
      createdAt: portalAuditLog.createdAt,
      actorName: users.name,
      actorEmail: users.email,
    })
    .from(portalAuditLog)
    .leftJoin(users, eq(portalAuditLog.actorUserId, users.id))
    .orderBy(desc(portalAuditLog.createdAt), desc(portalAuditLog.id))
    .limit(Math.min(Math.max(limit, 1), 200));
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Returns the explicit portal admission record for a user.
 * Missing database access or a missing record is intentionally represented as
 * undefined so authorization can fail closed.
 */
export async function getPortalAccessByUserId(
  userId: number,
): Promise<PortalAccess | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get portal access: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(portalAccess)
    .where(eq(portalAccess.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Kept explicit for the future admin admission workflow. It never silently
 * activates a user; callers must provide an intentional status and role.
 */
export async function createPortalAccess(
  record: InsertPortalAccess,
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(portalAccess).values(record);
}

export async function getPortalAnnouncements(): Promise<PortalAnnouncement[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(portalAnnouncements)
    .where(eq(portalAnnouncements.status, "published"))
    .orderBy(asc(portalAnnouncements.publishedAt), asc(portalAnnouncements.id));
}

export async function getPortalContacts(): Promise<PortalContact[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(portalContacts)
    .where(eq(portalContacts.visibility, "visible"))
    .orderBy(asc(portalContacts.sortOrder), asc(portalContacts.id));
}

export async function getPortalTraining(): Promise<PortalTraining[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(portalTraining)
    .where(eq(portalTraining.status, "published"))
    .orderBy(asc(portalTraining.sortOrder), asc(portalTraining.id));
}

export async function getPortalContent() {
  const [announcements, contacts, training] = await Promise.all([
    getPortalAnnouncements(),
    getPortalContacts(),
    getPortalTraining(),
  ]);

  return { announcements, contacts, training };
}

export async function getPortalDocuments() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      id: portalDocuments.id,
      title: portalDocuments.title,
      category: portalDocuments.category,
      description: portalDocuments.description,
      version: portalDocuments.version,
      originalFileName: portalDocuments.originalFileName,
      mimeType: portalDocuments.mimeType,
      fileSizeBytes: portalDocuments.fileSizeBytes,
      updatedAt: portalDocuments.updatedAt,
    })
    .from(portalDocuments)
    .where(eq(portalDocuments.status, "published"))
    .orderBy(asc(portalDocuments.category), asc(portalDocuments.title));
}

export async function getPortalDocumentById(
  documentId: number,
): Promise<PortalDocument | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(portalDocuments)
    .where(eq(portalDocuments.id, documentId))
    .limit(1);

  return result[0];
}

/** Admin-only reads intentionally include drafts and archived records. */
export async function getPortalAdminContent() {
  const db = await getDb();
  if (!db) return { announcements: [], contacts: [], training: [], documents: [] };

  const [announcements, contacts, training, documents] = await Promise.all([
    db.select().from(portalAnnouncements).orderBy(desc(portalAnnouncements.updatedAt)),
    db.select().from(portalContacts).orderBy(asc(portalContacts.sortOrder), asc(portalContacts.id)),
    db.select().from(portalTraining).orderBy(asc(portalTraining.sortOrder), asc(portalTraining.id)),
    db
      .select({
        id: portalDocuments.id,
        title: portalDocuments.title,
        category: portalDocuments.category,
        description: portalDocuments.description,
        version: portalDocuments.version,
        originalFileName: portalDocuments.originalFileName,
        mimeType: portalDocuments.mimeType,
        fileSizeBytes: portalDocuments.fileSizeBytes,
        status: portalDocuments.status,
        createdAt: portalDocuments.createdAt,
        updatedAt: portalDocuments.updatedAt,
      })
      .from(portalDocuments)
      .orderBy(desc(portalDocuments.updatedAt)),
  ]);
  return { announcements, contacts, training, documents };
}

export async function createPortalAnnouncement(record: InsertPortalAnnouncement) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(portalAnnouncements).values(record);
}

export async function updatePortalAnnouncement(id: number, changes: Partial<InsertPortalAnnouncement>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(portalAnnouncements).set(changes).where(eq(portalAnnouncements.id, id));
}

export async function archivePortalAnnouncement(id: number) {
  return updatePortalAnnouncement(id, { status: "archived" });
}

export async function createPortalContact(record: InsertPortalContact) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(portalContacts).values(record);
}

export async function updatePortalContact(id: number, changes: Partial<InsertPortalContact>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(portalContacts).set(changes).where(eq(portalContacts.id, id));
}

export async function archivePortalContact(id: number) {
  return updatePortalContact(id, { visibility: "hidden" });
}

export async function createPortalTraining(record: InsertPortalTraining) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(portalTraining).values(record);
}

export async function updatePortalTraining(id: number, changes: Partial<InsertPortalTraining>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(portalTraining).set(changes).where(eq(portalTraining.id, id));
}

export async function archivePortalTraining(id: number) {
  return updatePortalTraining(id, { status: "archived" });
}

export async function getPortalTrainingRecordsForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ record: portalTrainingRecords, firstName: portalStaff.firstName, lastName: portalStaff.lastName })
    .from(portalTrainingRecords)
    .innerJoin(portalStaff, eq(portalTrainingRecords.staffId, portalStaff.id))
    .where(eq(portalStaff.userId, userId))
    .orderBy(asc(portalTrainingRecords.category), desc(portalTrainingRecords.validUntil), desc(portalTrainingRecords.id));
}

export async function getPortalTrainingRecordsAdmin() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ record: portalTrainingRecords, firstName: portalStaff.firstName, lastName: portalStaff.lastName, userId: portalStaff.userId })
    .from(portalTrainingRecords)
    .innerJoin(portalStaff, eq(portalTrainingRecords.staffId, portalStaff.id))
    .orderBy(asc(portalStaff.lastName), asc(portalStaff.firstName), asc(portalTrainingRecords.category), desc(portalTrainingRecords.id));
}

export async function createPortalTrainingRecord(record: InsertPortalTrainingRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(portalTrainingRecords).values(record);
}

export async function updatePortalTrainingRecord(id: number, changes: Partial<InsertPortalTrainingRecord>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(portalTrainingRecords).set(changes).where(eq(portalTrainingRecords.id, id));
}

export async function deletePortalTrainingRecord(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(portalTrainingRecords).where(eq(portalTrainingRecords.id, id));
}

export async function getPortalTrainingRecordById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(portalTrainingRecords).where(eq(portalTrainingRecords.id, id)).limit(1);
  return result[0];
}

/** Reads only the owner identity needed for a training-record access check. */
export async function getPortalTrainingRecordOwner(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select({ userId: portalStaff.userId })
    .from(portalTrainingRecords)
    .innerJoin(portalStaff, eq(portalTrainingRecords.staffId, portalStaff.id))
    .where(eq(portalTrainingRecords.id, id))
    .limit(1);
  return result[0];
}

export async function createPortalDocument(record: InsertPortalDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(portalDocuments).values(record);
}

export async function updatePortalDocument(id: number, changes: Partial<InsertPortalDocument>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(portalDocuments).set(changes).where(eq(portalDocuments.id, id));
}

export async function archivePortalDocument(id: number) {
  return updatePortalDocument(id, { status: "archived" });
}

export async function deletePortalDocument(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(portalDocuments).where(eq(portalDocuments.id, id));
}

export async function getPortalAdminAccess() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      userId: users.id,
      name: users.name,
      email: users.email,
      status: portalAccess.status,
      role: portalAccess.role,
      approvedAt: portalAccess.approvedAt,
      updatedAt: portalAccess.updatedAt,
    })
    .from(users)
    .leftJoin(portalAccess, eq(portalAccess.userId, users.id))
    .orderBy(asc(users.name), asc(users.email));
}

export async function isProtectedPortalAdminUser(userId: number) {
  const db = await getDb();
  if (!db) return false;
  const [user] = await db.select({ role: users.role }).from(users).where(eq(users.id, userId)).limit(1);
  return user?.role === "admin";
}

export async function getPortalAdminStaff() {
  const db = await getDb();
  if (!db) return [];

  const staffRows = await db
    .select({
      id: portalStaff.id,
      userId: portalStaff.userId,
      firstName: portalStaff.firstName,
      lastName: portalStaff.lastName,
      businessEmail: portalStaff.businessEmail,
      phone: portalStaff.phone,
      jobTitle: portalStaff.jobTitle,
      workLocation: portalStaff.workLocation,
      accountIdentifier: portalStaff.accountIdentifier,
      status: portalStaff.status,
      userName: users.name,
      userEmail: users.email,
      portalStatus: portalAccess.status,
      portalRole: portalAccess.role,
      accountStatus: employeeAccounts.status,
      accountCreatedAt: employeeAccounts.createdAt,
      lastLoginAt: employeeAccounts.lastLoginAt,
      accountId: employeeAccounts.id,
      createdAt: portalStaff.createdAt,
      updatedAt: portalStaff.updatedAt,
    })
    .from(portalStaff)
    .innerJoin(users, eq(portalStaff.userId, users.id))
    .leftJoin(portalAccess, eq(portalAccess.userId, users.id))
    .leftJoin(employeeAccounts, eq(employeeAccounts.userId, users.id))
    .orderBy(asc(portalStaff.lastName), asc(portalStaff.firstName));

  const accountIds = staffRows.map(row => row.accountId).filter((id): id is number => id !== null);
  const [invitationRows, onboardingItems, onboardingProgress] = await Promise.all([
    accountIds.length ? db.select().from(employeeInvitations).orderBy(desc(employeeInvitations.createdAt), desc(employeeInvitations.id)) : Promise.resolve([]),
    db.select({ id: portalOnboardingItems.id }).from(portalOnboardingItems).where(eq(portalOnboardingItems.status, "active")),
    db.select({ userId: portalOnboardingProgress.userId, itemId: portalOnboardingProgress.itemId, completedAt: portalOnboardingProgress.completedAt }).from(portalOnboardingProgress),
  ]);
  const latestInvitation = new Map<number, typeof invitationRows[number]>();
  for (const invitation of invitationRows) if (!latestInvitation.has(invitation.accountId)) latestInvitation.set(invitation.accountId, invitation);
  const onboardingTotal = onboardingItems.length;
  const completedByUser = new Map<number, number>();
  for (const progress of onboardingProgress) if (progress.completedAt) completedByUser.set(progress.userId, (completedByUser.get(progress.userId) ?? 0) + 1);

  return staffRows.map(row => {
    const invitation = row.accountId ? latestInvitation.get(row.accountId) : undefined;
    const invitationStatus = invitation
      ? invitation.revokedAt ? "revoked" as const
        : invitation.usedAt ? "accepted" as const
          : invitation.expiresAt <= new Date() ? "expired" as const
            : "open" as const
      : null;
    return {
      ...row,
      invitationStatus,
      invitationExpiresAt: invitation?.expiresAt ?? null,
      invitationCreatedAt: invitation?.createdAt ?? null,
      onboardingCompleted: completedByUser.get(row.userId) ?? 0,
      onboardingTotal,
    };
  });
}

export async function getPortalCalendarMailbox(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const [staff] = await db
    .select({
      businessEmail: portalStaff.businessEmail,
      accountIdentifier: portalStaff.accountIdentifier,
      status: portalStaff.status,
    })
    .from(portalStaff)
    .where(eq(portalStaff.userId, userId))
    .limit(1);
  return staff ?? null;
}

export async function upsertPortalStaffAdmin(
  record: Omit<InsertPortalStaff, "createdByUserId">,
  createdByUserId: number,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  await db.transaction(async tx => {
    const [targetUser] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, record.userId))
      .limit(1);

    if (!targetUser) {
      throw new PortalStaffUserNotFoundError();
    }

    const normalizedEmail = record.businessEmail.trim().toLowerCase();
    const [emailOwner] = await tx.select({ userId: employeeAccounts.userId }).from(employeeAccounts).where(eq(employeeAccounts.email, normalizedEmail)).limit(1);
    if (emailOwner && emailOwner.userId !== record.userId) throw new Error("Dit zakelijke e-mailadres is al aan een ander account gekoppeld.");
    const [existingAccount] = await tx.select({ id: employeeAccounts.id }).from(employeeAccounts).where(eq(employeeAccounts.userId, record.userId)).limit(1);
    await tx.update(users).set({ name: `${record.firstName} ${record.lastName}`, email: normalizedEmail }).where(eq(users.id, record.userId));
    if (existingAccount) await tx.update(employeeAccounts).set({ email: normalizedEmail }).where(eq(employeeAccounts.id, existingAccount.id));

    await tx.insert(portalStaff).values({ ...record, businessEmail: normalizedEmail, phone: record.phone ?? null, createdByUserId }).onDuplicateKeyUpdate({
      set: {
        firstName: record.firstName,
        lastName: record.lastName,
        businessEmail: normalizedEmail,
        phone: record.phone ?? null,
        jobTitle: record.jobTitle,
        workLocation: record.workLocation,
        accountIdentifier: record.accountIdentifier ?? null,
        status: record.status,
      },
    });

    const accessStatus = record.status === "active" ? "active" : "suspended";
    await tx.insert(portalAccess).values({
      userId: record.userId,
      status: accessStatus,
      role: "employee",
      approvedByUserId: accessStatus === "active" ? createdByUserId : null,
      approvedAt: accessStatus === "active" ? new Date() : null,
    }).onDuplicateKeyUpdate({
      set: {
        status: accessStatus,
        approvedByUserId: accessStatus === "active" ? createdByUserId : null,
        approvedAt: accessStatus === "active" ? new Date() : null,
      },
    });
  });
}

export async function upsertPortalAccessAdmin(
  userId: number,
  status: "pending" | "active" | "suspended",
  role: "employee" | "portal_admin",
  approvedByUserId: number,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const approvedAt = status === "active" ? new Date() : null;
  await db.insert(portalAccess).values({
    userId,
    status,
    role,
    approvedByUserId: status === "active" ? approvedByUserId : null,
    approvedAt,
  }).onDuplicateKeyUpdate({
    set: { status, role, approvedByUserId: status === "active" ? approvedByUserId : null, approvedAt },
  });
}

/** Blocks a staff member immediately while retaining the account and audit history. */
export async function offboardPortalEmployee(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.transaction(async tx => {
    await tx.update(employeeAccounts).set({ status: "revoked" }).where(eq(employeeAccounts.userId, userId));
    await tx.update(employeeSessions).set({ revokedAt: new Date() }).where(eq(employeeSessions.userId, userId));
    await tx.update(portalAccess).set({ status: "suspended" }).where(eq(portalAccess.userId, userId));
    await tx.update(portalStaff).set({ status: "inactive" }).where(eq(portalStaff.userId, userId));
    const account = (await tx.select({ id: employeeAccounts.id }).from(employeeAccounts).where(eq(employeeAccounts.userId, userId)).limit(1))[0];
    if (account) await tx.update(employeeInvitations).set({ revokedAt: new Date() }).where(and(eq(employeeInvitations.accountId, account.id), isNull(employeeInvitations.usedAt), isNull(employeeInvitations.revokedAt)));
  });
}

/** Deletes only the employee-owned account tree; audit rows remain because their actor FK is nullable. */
export async function deletePortalEmployeeAdmin(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(users).where(eq(users.id, userId));
}

export async function getPortalOnboardingForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const [items, progress] = await Promise.all([
    db.select().from(portalOnboardingItems).where(eq(portalOnboardingItems.status, "active")).orderBy(asc(portalOnboardingItems.sortOrder), asc(portalOnboardingItems.id)),
    db.select().from(portalOnboardingProgress).where(eq(portalOnboardingProgress.userId, userId)),
  ]);
  const progressByItem = new Map(progress.map(item => [item.itemId, item]));
  return items.map(item => ({ ...item, completedAt: progressByItem.get(item.id)?.completedAt ?? null, completed: Boolean(progressByItem.get(item.id)?.completedAt) }));
}

export async function completePortalOnboardingItem(userId: number, itemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const item = (await db.select({ id: portalOnboardingItems.id }).from(portalOnboardingItems).where(and(eq(portalOnboardingItems.id, itemId), eq(portalOnboardingItems.status, "active"))).limit(1))[0];
  if (!item) throw new Error("Onboardingonderdeel niet gevonden");
  const existing = (await db.select({ id: portalOnboardingProgress.id }).from(portalOnboardingProgress).where(and(eq(portalOnboardingProgress.userId, userId), eq(portalOnboardingProgress.itemId, itemId))).limit(1))[0];
  if (existing) await db.update(portalOnboardingProgress).set({ completedAt: new Date() }).where(eq(portalOnboardingProgress.id, existing.id));
  else await db.insert(portalOnboardingProgress).values({ userId, itemId, completedAt: new Date() });
}

export async function getPortalOnboardingAdmin() {
  const db = await getDb();
  if (!db) return { items: [], progress: [] };
  const [items, progress] = await Promise.all([
    db.select().from(portalOnboardingItems).orderBy(asc(portalOnboardingItems.sortOrder), asc(portalOnboardingItems.id)),
    db.select({ progress: portalOnboardingProgress, firstName: portalStaff.firstName, lastName: portalStaff.lastName, businessEmail: portalStaff.businessEmail }).from(portalOnboardingProgress).innerJoin(portalStaff, eq(portalOnboardingProgress.userId, portalStaff.userId)).orderBy(desc(portalOnboardingProgress.updatedAt)),
  ]);
  return { items, progress };
}

export async function createPortalOnboardingItem(record: InsertPortalOnboardingItem) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(portalOnboardingItems).values(record);
}

export async function updatePortalOnboardingItem(id: number, status: "active" | "archived") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(portalOnboardingItems).set({ status }).where(eq(portalOnboardingItems.id, id));
}

export async function getPortalNotificationsForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(portalNotifications).where(eq(portalNotifications.userId, userId)).orderBy(desc(portalNotifications.createdAt), desc(portalNotifications.id)).limit(100);
}

export async function markPortalNotificationRead(userId: number, notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(portalNotifications).set({ readAt: new Date() }).where(and(eq(portalNotifications.id, notificationId), eq(portalNotifications.userId, userId)));
}

export async function createPortalNotification(record: InsertPortalNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(portalNotifications).values(record);
}

export async function getPortalNotificationsAdmin() {
  const db = await getDb();
  if (!db) return [];
  return db.select({ notification: portalNotifications, firstName: portalStaff.firstName, lastName: portalStaff.lastName, businessEmail: portalStaff.businessEmail }).from(portalNotifications).innerJoin(portalStaff, eq(portalNotifications.userId, portalStaff.userId)).orderBy(desc(portalNotifications.createdAt), desc(portalNotifications.id)).limit(200);
}

const REMINDER_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const CERTIFICATE_WARNING_MS = 90 * 24 * 60 * 60 * 1000;

export function shouldSendPortalReminder(lastNotifiedAt: Date | null | undefined, now = new Date()) {
  return !lastNotifiedAt || now.getTime() - lastNotifiedAt.getTime() >= REMINDER_COOLDOWN_MS;
}

export function getPortalCertificateReminderType(validUntil: Date | null | undefined, now = new Date()) {
  if (!validUntil) return null;
  const remaining = validUntil.getTime() - now.getTime();
  return remaining <= 0 ? "certificate_expired" as const : remaining <= CERTIFICATE_WARNING_MS ? "certificate_expiring" as const : null;
}

async function upsertGeneratedReminder(userId: number, sourceType: string, sourceId: number, reminderType: string, title: string, body: string, kind: "action" | "warning") {
  const db = await getDb();
  if (!db) return;
  const now = new Date();
  await db.transaction(async tx => {
    const existing = (await tx.select().from(portalReminderState).where(and(eq(portalReminderState.userId, userId), eq(portalReminderState.sourceType, sourceType), eq(portalReminderState.sourceId, sourceId), eq(portalReminderState.reminderType, reminderType))).limit(1))[0];
    if (!shouldSendPortalReminder(existing?.lastNotifiedAt, now)) return;
    const inserted = await tx.insert(portalNotifications).values({ userId, title, body, kind });
    const notificationId = Number((inserted as unknown as [{ insertId: number }])[0]?.insertId || 0) || null;
    if (existing) await tx.update(portalReminderState).set({ status: "sent", notificationId, lastNotifiedAt: now, resolvedAt: null }).where(eq(portalReminderState.id, existing.id));
    else await tx.insert(portalReminderState).values({ userId, sourceType, sourceId, reminderType, status: "sent", notificationId, lastNotifiedAt: now });
  });
}

async function resolveReminder(userId: number, sourceType: string, sourceId: number, reminderType: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(portalReminderState).set({ status: "resolved", resolvedAt: new Date() }).where(and(eq(portalReminderState.userId, userId), eq(portalReminderState.sourceType, sourceType), eq(portalReminderState.sourceId, sourceId), eq(portalReminderState.reminderType, reminderType)));
}

export async function evaluatePortalRemindersForUser(userId: number) {
  const db = await getDb();
  if (!db) return;
  const staff = (await db.select({ status: portalStaff.status }).from(portalStaff).where(eq(portalStaff.userId, userId)).limit(1))[0];
  if (!staff || staff.status !== "active") return;
  const [onboardingItems, onboardingProgress, trainingRecords] = await Promise.all([
    db.select().from(portalOnboardingItems),
    db.select().from(portalOnboardingProgress).where(eq(portalOnboardingProgress.userId, userId)),
    db.select().from(portalTrainingRecords).innerJoin(portalStaff, eq(portalTrainingRecords.staffId, portalStaff.id)).where(eq(portalStaff.userId, userId)),
  ]);
  const completedItems = new Set(onboardingProgress.filter(item => item.completedAt).map(item => item.itemId));
  for (const item of onboardingItems) {
    const onboardingReminderType = item.dueAt && item.dueAt.getTime() < Date.now() ? "onboarding_overdue" as const : "onboarding_open" as const;
    if (item.status !== "active" || completedItems.has(item.id)) {
      await resolveReminder(userId, "onboarding", item.id, "onboarding_open");
      await resolveReminder(userId, "onboarding", item.id, "onboarding_overdue");
    } else {
      await resolveReminder(userId, "onboarding", item.id, onboardingReminderType === "onboarding_open" ? "onboarding_overdue" : "onboarding_open");
      const deadline = item.dueAt ? ` Uiterste datum: ${item.dueAt.toLocaleDateString("nl-NL")}.` : "";
      await upsertGeneratedReminder(userId, "onboarding", item.id, onboardingReminderType, `Onboarding: ${item.title}`, onboardingReminderType === "onboarding_overdue" ? `Dit onboardingonderdeel is achterstallig.${deadline}` : `Dit onboardingonderdeel staat nog open.${deadline}`, "action");
    }
  }
  const now = Date.now();
  for (const row of trainingRecords) {
    const record = row.portal_training_records;
    const reminderType = getPortalCertificateReminderType(record.validUntil, new Date(now));
    if (reminderType === "certificate_expired") {
      await resolveReminder(userId, "training_record", record.id, "certificate_expiring");
      await upsertGeneratedReminder(userId, "training_record", record.id, reminderType, `Certificaat verlopen: ${record.title}`, "Dit certificaat is verlopen. Neem contact op met de interne beheerder over de vervolgstap.", "warning");
    } else if (reminderType === "certificate_expiring") {
      await resolveReminder(userId, "training_record", record.id, "certificate_expired");
      await upsertGeneratedReminder(userId, "training_record", record.id, reminderType, `Certificaat verloopt binnenkort: ${record.title}`, `Dit certificaat verloopt op ${record.validUntil!.toLocaleDateString("nl-NL")}.`, "warning");
    } else {
      await resolveReminder(userId, "training_record", record.id, "certificate_expiring");
      await resolveReminder(userId, "training_record", record.id, "certificate_expired");
    }
  }
}

export async function evaluatePortalRemindersForActiveStaff() {
  const db = await getDb();
  if (!db) return;
  const staff = await db.select({ userId: portalStaff.userId }).from(portalStaff).where(eq(portalStaff.status, "active"));
  for (const row of staff) await evaluatePortalRemindersForUser(row.userId);
}

export async function getPortalReminderSummary() {
  const db = await getDb();
  if (!db) return { openTotal: 0, openOnboarding: 0, overdueOnboarding: 0, expiringCertificates: 0, expiredCertificates: 0 };
  const rows = await db.select({ sourceType: portalReminderState.sourceType, reminderType: portalReminderState.reminderType }).from(portalReminderState).innerJoin(portalStaff, eq(portalReminderState.userId, portalStaff.userId)).where(and(eq(portalStaff.status, "active"), eq(portalReminderState.status, "sent")));
  return {
    openTotal: rows.length,
    openOnboarding: rows.filter(row => row.reminderType === "onboarding_open").length,
    overdueOnboarding: rows.filter(row => row.reminderType === "onboarding_overdue").length,
    expiringCertificates: rows.filter(row => row.reminderType === "certificate_expiring").length,
    expiredCertificates: rows.filter(row => row.reminderType === "certificate_expired").length,
  };
}

export async function getM365ConnectionForUser(userId: number): Promise<M365Connection | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(m365Connections).where(eq(m365Connections.userId, userId)).limit(1);
  return rows[0];
}

export async function createM365OAuthState(record: typeof m365OAuthStates.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(m365OAuthStates).values(record);
}

export async function consumeM365OAuthState(stateHash: string, now = new Date()): Promise<M365OAuthState | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  return db.transaction(async tx => {
    const result = await tx.update(m365OAuthStates).set({ usedAt: now }).where(and(eq(m365OAuthStates.stateHash, stateHash), isNull(m365OAuthStates.usedAt), gt(m365OAuthStates.expiresAt, now)));
    const [header] = result as unknown as [{ affectedRows?: number }, unknown];
    const affectedRows = Number(header?.affectedRows ?? 0);
    if (affectedRows !== 1) return undefined;
    const rows = await tx.select().from(m365OAuthStates).where(eq(m365OAuthStates.stateHash, stateHash)).limit(1);
    return rows[0];
  });
}

export async function upsertM365Connection(record: Omit<typeof m365Connections.$inferInsert, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(m365Connections).values(record).onDuplicateKeyUpdate({ set: { ...record } });
  return getM365ConnectionForUser(record.userId);
}

export async function getM365TokenCache(connectionId: number): Promise<M365TokenCache | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(m365TokenCaches).where(eq(m365TokenCaches.connectionId, connectionId)).limit(1);
  return rows[0];
}

export async function upsertM365TokenCache(connectionId: number, cache: Pick<M365TokenCache, "ciphertext" | "iv" | "authTag" | "keyVersion">) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(m365TokenCaches).values({ connectionId, ...cache }).onDuplicateKeyUpdate({ set: cache });
}

export async function markM365ConnectionSuccess(userId: number, refreshed = false) {
  const db = await getDb();
  if (!db) return;
  await db.update(m365Connections).set({ status: "active", lastSuccessfulAt: new Date(), lastErrorCode: null, lastErrorAt: null, ...(refreshed ? { lastTokenRefreshAt: new Date() } : {}) }).where(eq(m365Connections.userId, userId));
}

export async function markM365ConnectionError(userId: number, code: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(m365Connections).set({ status: "error", lastErrorCode: code.slice(0, 80), lastErrorAt: new Date() }).where(eq(m365Connections.userId, userId));
}

export async function disconnectM365ForUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(m365Connections).where(eq(m365Connections.userId, userId));
}

export async function getM365AdminStatuses() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({
      userId: portalStaff.userId,
      connectionStatus: m365Connections.status,
      lastSuccessfulAt: m365Connections.lastSuccessfulAt,
      lastErrorCode: m365Connections.lastErrorCode,
      lastErrorAt: m365Connections.lastErrorAt,
    })
    .from(portalStaff)
    .leftJoin(m365Connections, eq(m365Connections.userId, portalStaff.userId))
    .orderBy(asc(portalStaff.userId));
  return rows.map(({ userId, connectionStatus, ...metadata }) => ({
    userId,
    status: connectionStatus ?? "not_connected" as const,
    ...metadata,
  }));
}
