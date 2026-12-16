import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, uniqueIndex } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

/**
 * Explicit admission and role boundary for the internal employee portal.
 * A signed-in Manus user is not automatically an employee-portal user.
 */
export const portalAccess = mysqlTable("portal_access", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  status: mysqlEnum("status", ["pending", "active", "suspended"])
    .default("pending")
    .notNull(),
  role: mysqlEnum("role", ["employee", "portal_admin"])
    .default("employee")
    .notNull(),
  approvedByUserId: int("approvedByUserId").references(() => users.id, {
    onDelete: "set null",
  }),
  approvedAt: timestamp("approvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type PortalAccess = typeof portalAccess.$inferSelect;
export type InsertPortalAccess = typeof portalAccess.$inferInsert;

/** Personnel profile linked to an existing Manus user; authentication remains OAuth-owned. */
export const portalStaff = mysqlTable("portal_staff", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  firstName: varchar("firstName", { length: 160 }).notNull(),
  lastName: varchar("lastName", { length: 160 }).notNull(),
  businessEmail: varchar("businessEmail", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 40 }),
  jobTitle: varchar("jobTitle", { length: 160 }).notNull(),
  workLocation: varchar("workLocation", { length: 160 }).notNull(),
  accountIdentifier: varchar("accountIdentifier", { length: 160 }),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdByUserId: int("createdByUserId").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PortalStaff = typeof portalStaff.$inferSelect;
export type InsertPortalStaff = typeof portalStaff.$inferInsert;

/** Published internal messages shown only to authorized portal users. */
export const portalAnnouncements = mysqlTable("portal_announcements", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  body: text("body").notNull(),
  status: mysqlEnum("status", ["draft", "published", "archived"])
    .default("draft")
    .notNull(),
  publishedAt: timestamp("publishedAt"),
  createdByUserId: int("createdByUserId").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** Explicitly internal contact cards; no client or medical data belongs here. */
export const portalContacts = mysqlTable("portal_contacts", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  role: varchar("role", { length: 160 }).notNull(),
  department: varchar("department", { length: 160 }),
  phone: varchar("phone", { length: 40 }),
  email: varchar("email", { length: 320 }),
  visibility: mysqlEnum("visibility", ["visible", "hidden"])
    .default("hidden")
    .notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** Internal training, BHV and certificate overview items without client data. */
export const portalTraining = mysqlTable("portal_training", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  description: text("description"),
  renewalNote: varchar("renewalNote", { length: 240 }),
  validUntil: timestamp("validUntil"),
  linkUrl: varchar("linkUrl", { length: 1000 }),
  status: mysqlEnum("status", ["draft", "published", "archived"])
    .default("draft")
    .notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PortalAnnouncement = typeof portalAnnouncements.$inferSelect;
export type InsertPortalAnnouncement = typeof portalAnnouncements.$inferInsert;
export type PortalContact = typeof portalContacts.$inferSelect;
export type InsertPortalContact = typeof portalContacts.$inferInsert;
export type PortalTraining = typeof portalTraining.$inferSelect;
export type InsertPortalTraining = typeof portalTraining.$inferInsert;

/** Employee-owned training records; certificate bytes remain in private storage. */
export const portalTrainingRecords = mysqlTable("portal_training_records", {
  id: int("id").autoincrement().primaryKey(),
  staffId: int("staffId")
    .notNull()
    .references(() => portalStaff.id, { onDelete: "cascade" }),
  category: varchar("category", { length: 100 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  provider: varchar("provider", { length: 200 }),
  achievedAt: timestamp("achievedAt").notNull(),
  validUntil: timestamp("validUntil"),
  originalFileName: varchar("originalFileName", { length: 255 }),
  storageKey: varchar("storageKey", { length: 1000 }),
  mimeType: varchar("mimeType", { length: 160 }),
  fileSizeBytes: int("fileSizeBytes"),
  createdByUserId: int("createdByUserId").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PortalTrainingRecord = typeof portalTrainingRecords.$inferSelect;
export type InsertPortalTrainingRecord = typeof portalTrainingRecords.$inferInsert;

/** Metadata index for private internal files; the object bytes never belong in the database. */
export const portalDocuments = mysqlTable("portal_documents", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  description: text("description"),
  version: varchar("version", { length: 40 }),
  originalFileName: varchar("originalFileName", { length: 255 }).notNull(),
  storageKey: varchar("storageKey", { length: 1000 }).notNull().unique(),
  mimeType: varchar("mimeType", { length: 160 }).notNull(),
  fileSizeBytes: int("fileSizeBytes").notNull(),
  status: mysqlEnum("status", ["draft", "published", "archived"])
    .default("draft")
    .notNull(),
  createdByUserId: int("createdByUserId").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PortalDocument = typeof portalDocuments.$inferSelect;
export type InsertPortalDocument = typeof portalDocuments.$inferInsert;

/** Security-relevant administrator actions without passwords or document contents. */
export const portalAuditLog = mysqlTable("portal_audit_log", {
  id: int("id").autoincrement().primaryKey(),
  actorUserId: int("actorUserId").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 80 }).notNull(),
  targetType: varchar("targetType", { length: 80 }).notNull(),
  targetId: int("targetId"),
  detail: varchar("detail", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PortalAuditLog = typeof portalAuditLog.$inferSelect;
export type InsertPortalAuditLog = typeof portalAuditLog.$inferInsert;

/** Local employee credentials; passwords are stored only as scrypt hashes. */
export const employeeAccounts = mysqlTable("employee_accounts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }),
  status: mysqlEnum("status", ["invited", "active", "suspended", "revoked"]).default("invited").notNull(),
  failedLoginCount: int("failedLoginCount").default(0).notNull(),
  lockedUntil: timestamp("lockedUntil"),
  lastLoginAt: timestamp("lastLoginAt"),
  createdByUserId: int("createdByUserId").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const employeeInvitations = mysqlTable("employee_invitations", {
  id: int("id").autoincrement().primaryKey(),
  accountId: int("accountId").notNull().references(() => employeeAccounts.id, { onDelete: "cascade" }),
  tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  usedAt: timestamp("usedAt"),
  revokedAt: timestamp("revokedAt"),
  createdByUserId: int("createdByUserId").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/** One-time password-reset tokens; only their SHA-256 digest is persisted. */
export const employeePasswordResets = mysqlTable("employee_password_resets", {
  id: int("id").autoincrement().primaryKey(),
  accountId: int("accountId").notNull().references(() => employeeAccounts.id, { onDelete: "cascade" }),
  tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const employeeSessions = mysqlTable("employee_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  revokedAt: timestamp("revokedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EmployeeAccount = typeof employeeAccounts.$inferSelect;
export type EmployeeInvitation = typeof employeeInvitations.$inferSelect;
export type EmployeePasswordReset = typeof employeePasswordResets.$inferSelect;
export type EmployeeSession = typeof employeeSessions.$inferSelect;

/** Reusable onboarding checklist items managed by portal administrators. */
export const portalOnboardingItems = mysqlTable("portal_onboarding_items", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  dueAt: timestamp("dueAt"),
  status: mysqlEnum("status", ["active", "archived"]).default("active").notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdByUserId: int("createdByUserId").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** Per-user completion state; no onboarding content is copied into this table. */
export const portalOnboardingProgress = mysqlTable("portal_onboarding_progress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  itemId: int("itemId").notNull().references(() => portalOnboardingItems.id, { onDelete: "cascade" }),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({ userItemUnique: uniqueIndex("portal_onboarding_progress_user_item_unique").on(table.userId, table.itemId) }));

export type PortalOnboardingItem = typeof portalOnboardingItems.$inferSelect;
export type InsertPortalOnboardingItem = typeof portalOnboardingItems.$inferInsert;
export type PortalOnboardingProgress = typeof portalOnboardingProgress.$inferSelect;
export type InsertPortalOnboardingProgress = typeof portalOnboardingProgress.$inferInsert;

/** Internal personal notifications; read state is private to the recipient. */
export const portalNotifications = mysqlTable("portal_notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  body: text("body").notNull(),
  kind: mysqlEnum("kind", ["info", "action", "warning"]).default("info").notNull(),
  readAt: timestamp("readAt"),
  createdByUserId: int("createdByUserId").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PortalNotification = typeof portalNotifications.$inferSelect;
export type InsertPortalNotification = typeof portalNotifications.$inferInsert;

/** Idempotency and cooldown state for system-generated reminders. */
export const portalReminderState = mysqlTable("portal_reminder_state", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  sourceType: varchar("sourceType", { length: 80 }).notNull(),
  sourceId: int("sourceId").notNull(),
  reminderType: varchar("reminderType", { length: 80 }).notNull(),
  status: mysqlEnum("status", ["open", "sent", "read", "snoozed", "resolved", "dismissed"]).default("open").notNull(),
  notificationId: int("notificationId").references(() => portalNotifications.id, { onDelete: "set null" }),
  lastNotifiedAt: timestamp("lastNotifiedAt"),
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({ reminderUnique: uniqueIndex("portal_reminder_state_unique").on(table.userId, table.sourceType, table.sourceId, table.reminderType) }));

export type PortalReminderState = typeof portalReminderState.$inferSelect;
export type InsertPortalReminderState = typeof portalReminderState.$inferInsert;

/** One delegated Microsoft account per local employee; never stores mailbox content. */
export const m365Connections = mysqlTable("m365_connections", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  tenantId: varchar("tenantId", { length: 128 }).notNull(),
  homeAccountId: varchar("homeAccountId", { length: 255 }).notNull(),
  microsoftObjectId: varchar("microsoftObjectId", { length: 128 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  displayName: varchar("displayName", { length: 320 }),
  status: mysqlEnum("status", ["active", "error", "disconnected"]).default("active").notNull(),
  lastSuccessfulAt: timestamp("lastSuccessfulAt"),
  lastTokenRefreshAt: timestamp("lastTokenRefreshAt"),
  lastErrorCode: varchar("lastErrorCode", { length: 80 }),
  lastErrorAt: timestamp("lastErrorAt"),
  disconnectedAt: timestamp("disconnectedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const m365TokenCaches = mysqlTable("m365_token_caches", {
  id: int("id").autoincrement().primaryKey(),
  connectionId: int("connectionId").notNull().unique().references(() => m365Connections.id, { onDelete: "cascade" }),
  ciphertext: text("ciphertext").notNull(),
  iv: varchar("iv", { length: 128 }).notNull(),
  authTag: varchar("authTag", { length: 128 }).notNull(),
  keyVersion: int("keyVersion").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const m365OAuthStates = mysqlTable("m365_oauth_states", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  stateHash: varchar("stateHash", { length: 128 }).notNull().unique(),
  nonceHash: varchar("nonceHash", { length: 128 }).notNull(),
  pkceCiphertext: text("pkceCiphertext").notNull(),
  pkceIv: varchar("pkceIv", { length: 128 }).notNull(),
  pkceAuthTag: varchar("pkceAuthTag", { length: 128 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type M365Connection = typeof m365Connections.$inferSelect;
export type M365TokenCache = typeof m365TokenCaches.$inferSelect;
export type M365OAuthState = typeof m365OAuthStates.$inferSelect;
