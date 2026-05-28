/**
 * Clerk backend client — singleton.
 *
 * Used to:
 *  1. Verify Clerk JWTs in the auth plugin.
 *  2. Fetch user / org data from Clerk's API when not in the JWT.
 *
 * @clerk/backend v3 exports `createClerkClient` and `verifyToken`.
 * `verifyToken` is a standalone helper; `createClerkClient` exposes
 * the full CRUD API (users, organizations, etc.).
 */
import { createClerkClient, verifyToken } from "@clerk/backend";
import { env } from "./env.js";

export const clerk = createClerkClient({ secretKey: env.CLERK_SECRET_KEY });

/**
 * Verify a Clerk JWT and return the decoded payload.
 * Throws if the token is missing, expired, or tampered with.
 *
 * The payload includes Clerk's standard claims:
 *   sub        — Clerk user ID (e.g. "user_2abc…")
 *   org_id     — Clerk org ID if the session has an active org
 *   org_role   — "org:admin" | "org:member" | custom (e.g. "org:viewer")
 *   org_slug   — org slug
 */
export async function verifyClerkToken(token: string) {
  return verifyToken(token, { secretKey: env.CLERK_SECRET_KEY });
}

/** Map Clerk org role strings to our internal role enum. */
export function clerkRoleToInternal(
  orgRole: string | undefined,
): "OWNER" | "STAFF" | "VIEWER" {
  if (!orgRole) return "STAFF"; // fallback for personal sessions (no org)
  if (orgRole === "org:admin") return "OWNER";
  if (orgRole === "org:viewer") return "VIEWER";
  return "STAFF"; // "org:member" and any other roles → STAFF
}
