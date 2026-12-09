import { asc, desc, eq } from "drizzle-orm";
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

export async function getPortalAdminStaff() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      id: portalStaff.id,
      userId: portalStaff.userId,
      firstName: portalStaff.firstName,
      lastName: portalStaff.lastName,
      businessEmail: portalStaff.businessEmail,
      jobTitle: portalStaff.jobTitle,
      workLocation: portalStaff.workLocation,
      accountIdentifier: portalStaff.accountIdentifier,
      status: portalStaff.status,
      userName: users.name,
      userEmail: users.email,
      portalStatus: portalAccess.status,
      portalRole: portalAccess.role,
      updatedAt: portalStaff.updatedAt,
    })
    .from(portalStaff)
    .innerJoin(users, eq(portalStaff.userId, users.id))
    .leftJoin(portalAccess, eq(portalAccess.userId, users.id))
    .orderBy(asc(portalStaff.lastName), asc(portalStaff.firstName));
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

    await tx.insert(portalStaff).values({ ...record, createdByUserId }).onDuplicateKeyUpdate({
      set: {
        firstName: record.firstName,
        lastName: record.lastName,
        businessEmail: record.businessEmail,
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
