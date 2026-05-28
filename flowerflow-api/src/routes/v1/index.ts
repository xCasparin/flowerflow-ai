/**
 * v1 router.
 *
 * Auth strategy:
 *   – All routes are protected by `verifyAuth` EXCEPT the explicitly
 *     public ones listed in PUBLIC_ROUTES.
 *   – Role checks are applied per-route via `requireRole(...)`.
 *   – Shop ownership (URL :shopId === JWT shop) is enforced inside
 *     `verifyAuth` automatically.
 *
 * Adding a new resource:
 *   1. Create routes/v1/<resource>.ts exporting a `FastifyPluginAsyncZod`.
 *   2. Register it here.
 *   3. Add schemas to schemas/entities.ts.
 *   4. If sensitive, add `requireRole('OWNER')` preHandler + call `auditLog`.
 */
import type { FastifyInstance, FastifyRequest } from "fastify";
import { verifyAuth } from "../../plugins/auth.js";

import { shopRoutes } from "./shops.js";
import { productRoutes } from "./products.js";
import { orderRoutes } from "./orders.js";
import { customerRoutes } from "./customers.js";
import { conversationRoutes } from "./conversations.js";
import { deliveryRoutes } from "./deliveries.js";
import { bookingRoutes } from "./bookings.js";
import { settingsRoutes } from "./settings.js";
import { overviewRoutes } from "./overview.js";
import { webhookRoutes } from "./webhooks.js";
import { auditLogRoutes } from "./audit-log.js";
import { onboardingRoutes } from "./onboarding.js";
import { teamRoutes } from "./team.js";

/** Routes that must NOT require a Clerk JWT. */
const PUBLIC_PREFIXES = [
  "/api/v1/bookings",
  "/api/v1/webhooks",
];

function isPublic(url: string): boolean {
  return PUBLIC_PREFIXES.some((p) => url.startsWith(p));
}

export async function registerV1Routes(app: FastifyInstance) {
  // Register the auth plugin (adds req.auth decorator) on the v1 scope.
  await app.register(
    (await import("../../plugins/auth.js")).default,
  );

  // Global auth hook: runs before every handler in this scope.
  // Public routes are explicitly exempted.
  app.addHook("preHandler", async (req: FastifyRequest, reply) => {
    if (!isPublic(req.url)) {
      await verifyAuth(req, reply);
    }
  });

  // --- Public routes (no JWT) ---
  await app.register(bookingRoutes);   // POST /bookings is public
  await app.register(webhookRoutes);   // Clerk webhook, verified by svix

  // --- Protected routes (all require JWT + shop membership) ---
  await app.register(shopRoutes);
  await app.register(overviewRoutes);
  await app.register(productRoutes);
  await app.register(orderRoutes);
  await app.register(customerRoutes);
  await app.register(conversationRoutes);
  await app.register(deliveryRoutes);
  await app.register(settingsRoutes);
  await app.register(auditLogRoutes);
  await app.register(onboardingRoutes);
  await app.register(teamRoutes);
}
