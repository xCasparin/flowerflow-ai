/**
 * Fastify auth plugin.
 *
 * Provides two things:
 *
 * 1. `req.auth` — decorated on every request. Null until `verifyAuth`
 *    sets it. Contains the resolved shop, user's DB row, and role.
 *
 * 2. `verifyAuth` — a preHandler hook:
 *    a) Extracts the Bearer token from Authorization header.
 *    b) Verifies it with Clerk.
 *    c) Resolves the Shop from the JWT's org_id.
 *    d) Validates URL :shopId matches the resolved shop (tenant isolation).
 *    e) Upserts the User row so the DB stays in sync with Clerk.
 *    f) Attaches `req.auth`.
 *
 * 3. `requireRole(minRole)` — factory returning a preHandler that
 *    rejects if the authenticated role is below `minRole`.
 *
 * Public routes (bookings form, webhooks, health) skip auth entirely —
 * they are registered on a separate Fastify scope without this plugin.
 */
import type { FastifyPluginAsync, FastifyRequest, FastifyReply } from "fastify";
import fp from "fastify-plugin";
import { prisma } from "../lib/prisma.js";
import { verifyClerkToken, clerkRoleToInternal } from "../lib/clerk.js";
import { hasRole, type Role } from "../lib/permissions.js";
import { UnauthorizedError, NotFoundError } from "../lib/errors.js";
import type { Shop, User } from "@prisma/client";

export interface AuthContext {
  clerkUserId: string;
  orgId: string;
  role: Role;
  shop: Shop;
  user: User;
}

// Augment the Fastify request type so TypeScript knows about req.auth.
declare module "fastify" {
  interface FastifyRequest {
    auth: AuthContext | null;
  }
}

const authPlugin: FastifyPluginAsync = async (app) => {
  // Register the decorator once on the root instance so all child scopes
  // see it without re-decorating.
  app.decorateRequest("auth", null);
};

// Export as a fastify-plugin so it doesn't create a new scope and the
// decoration flows to all registered routes.
export default fp(authPlugin, { name: "auth" });

// ---------------------------------------------------------------------------
// verifyAuth — call this as a preHandler on routes that require auth.
// ---------------------------------------------------------------------------
export async function verifyAuth(
  req: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    throw new UnauthorizedError("Missing Bearer token");
  }
  const token = authHeader.slice(7);

  let claims: Awaited<ReturnType<typeof verifyClerkToken>>;
  try {
    claims = await verifyClerkToken(token);
  } catch {
    throw new UnauthorizedError("Invalid or expired token");
  }

  const clerkUserId = claims.sub;
  const orgId = (claims as Record<string, unknown>).org_id as string | undefined;
  const orgRole = (claims as Record<string, unknown>).org_role as string | undefined;

  if (!orgId) {
    throw new UnauthorizedError(
      "No active organization on this session. Please select an organization in your Clerk dashboard.",
    );
  }

  // Resolve the Shop by Clerk org ID.
  const shop = await prisma.shop.findUnique({ where: { clerkOrgId: orgId } });
  if (!shop) {
    throw new NotFoundError(
      "Shop for this organization is not provisioned yet. Complete onboarding first.",
    );
  }

  // Enforce tenant isolation: URL param must match the resolved shop.
  const params = req.params as Record<string, string | undefined>;
  if (params.shopId && params.shopId !== shop.id) {
    await reply.code(403).send({
      error: { code: "FORBIDDEN", message: "Access to this shop is denied." },
    });
    return;
  }

  // Upsert the User row so our DB stays in sync with Clerk membership events.
  const role = clerkRoleToInternal(orgRole);
  let user = await prisma.user.findFirst({
    where: { clerkUserId, shopId: shop.id },
  });
  if (!user) {
    // First request from this Clerk user for this shop.
    // Fetch the email from Clerk API (not always in the JWT).
    let email = "unknown@unknown.example";
    let name = "Unknown";
    try {
      const clerkUser = await import("../lib/clerk.js").then((m) =>
        m.clerk.users.getUser(clerkUserId),
      );
      email =
        clerkUser.emailAddresses[0]?.emailAddress ?? email;
      name =
        `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim() ||
        email;
    } catch {
      req.log.warn({ clerkUserId }, "Could not fetch Clerk user profile");
    }
    user = await prisma.user.upsert({
      where: { clerkUserId },
      update: { role },
      create: {
        shopId: shop.id,
        clerkUserId,
        email,
        name,
        role,
      },
    });
  } else if (user.role !== role) {
    // Role changed in Clerk — sync it.
    user = await prisma.user.update({
      where: { id: user.id },
      data: { role },
    });
  }

  req.auth = { clerkUserId, orgId, role, shop, user };
}

// ---------------------------------------------------------------------------
// requireRole — factory for role-gated preHandlers.
// ---------------------------------------------------------------------------
export function requireRole(minRole: Role) {
  return async function roleGate(
    req: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    if (!req.auth) {
      await reply.code(401).send({
        error: { code: "UNAUTHORIZED", message: "Authentication required." },
      });
      return;
    }
    if (!hasRole(req.auth.role, minRole)) {
      await reply.code(403).send({
        error: {
          code: "FORBIDDEN",
          message: `This action requires ${minRole} role or higher.`,
        },
      });
    }
  };
}
