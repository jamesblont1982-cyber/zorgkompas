import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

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
