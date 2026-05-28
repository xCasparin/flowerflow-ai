/**
 * Role-based access control.
 *
 * Roles are ordered VIEWER < STAFF < OWNER.
 * `hasRole(actual, required)` returns true when `actual` meets or exceeds
 * `required`. This lets an OWNER call any STAFF-only endpoint.
 *
 * Usage in a route:
 *   preHandler: [verifyAuth, requireRole("OWNER")]
 */
export type Role = "VIEWER" | "STAFF" | "OWNER";

const LEVEL: Record<Role, number> = {
  VIEWER: 0,
  STAFF: 1,
  OWNER: 2,
};

export function hasRole(actual: Role, required: Role): boolean {
  return (LEVEL[actual] ?? 0) >= (LEVEL[required] ?? 0);
}

/**
 * Human-readable description of what each role can do.
 * Kept here as the canonical reference so docs and UI stay in sync.
 */
export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  OWNER: "Full access — settings, billing, audit log, team management, all data.",
  STAFF: "Can manage orders, conversations, deliveries, and catalog. Cannot view audit log or change settings.",
  VIEWER: "Read-only access to all dashboard data. Cannot take any action.",
};

/**
 * Audit-sensitive actions: these are the action strings written to
 * AuditLog. Centralise them so the seed script and tests can import them.
 */
export const AUDIT_ACTIONS = {
  ORDER_STATUS_CHANGED: "order.status_changed",
  PRODUCT_CREATED: "product.created",
  PRODUCT_ARCHIVED: "product.archived",
  PRODUCT_UPDATED: "product.updated",
  SETTINGS_UPDATED: "settings.updated",
  TEAM_MEMBER_REMOVED: "team.member_removed",
  CONVERSATION_ESCALATED: "conversation.escalated",
  DELIVERY_STATUS_CHANGED: "delivery.status_changed",
  CATALOG_IMPORTED: "catalog.imported",
  ONBOARDING_STEP_COMPLETED: "onboarding.step_completed",
} as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];
