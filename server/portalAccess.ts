import type { PortalAccess, User } from "../drizzle/schema";
import { ENV } from "./_core/env";

export type PortalAccessStatus =
  | "active"
  | "pending"
  | "suspended"
  | "not-approved";

export type PortalAccessRole = "employee" | "portal_admin";

export type PortalDecision = {
  authorized: boolean;
  status: PortalAccessStatus;
  role: PortalAccessRole | null;
  source: "admin" | "assignment" | "none";
};

/**
 * Resolve portal access without ever treating a normal login as admission.
 * Existing application admins are the bootstrap exception so the owner can
 * operate the portal before the future admission UI exists.
 */
export function resolvePortalAccess(
  user: Pick<User, "role">,
  access?: Pick<PortalAccess, "status" | "role">,
): PortalDecision {
  if (user.role === "admin") {
    return {
      authorized: true,
      status: "active",
      role: "portal_admin",
      source: "admin",
    };
  }

  if (!access) {
    return {
      authorized: false,
      status: "not-approved",
      role: null,
      source: "none",
    };
  }

  return {
    authorized: access.status === "active",
    status: access.status,
    role: access.role,
    source: "assignment",
  };
}

export function isPortalAdmin(decision: PortalDecision): boolean {
  return decision.authorized && decision.role === "portal_admin";
}

/** Only the existing application owner/admin may grant or change admin roles. */
export function isPortalOwnerAdmin(user: Pick<User, "role" | "openId">): boolean {
  return user.role === "admin" || user.openId === ENV.ownerOpenId;
}
