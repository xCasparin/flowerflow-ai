/**
 * Audit log service.
 *
 * Every sensitive write operation calls `auditLog(...)` before returning.
 * The log is append-only — rows are never updated or deleted.
 *
 * Example call from a route handler:
 *   await auditLog(req.auth!, "order.status_changed", "order", order.id, {
 *     from: "PENDING", to: "DELIVERED"
 *   });
 */
import { prisma } from "./prisma.js";
import type { Prisma } from "@prisma/client";
import type { AuthContext } from "../plugins/auth.js";
import type { AuditAction } from "./permissions.js";

export async function auditLog(
  auth: AuthContext,
  action: AuditAction | string,
  resource: string,
  resourceId?: string,
  metadata?: Record<string, unknown>,
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        shopId: auth.shop.id,
        userId: auth.user.id,
        userEmail: auth.user.email,
        action,
        resource,
        resourceId: resourceId ?? null,
        metadata: (metadata ?? {}) as Prisma.InputJsonValue,
      },
    });
  } catch (err) {
    // Never let an audit log failure crash a real request.
    // Log it loudly so it's noticed, but don't rethrow.
    // NOTE: We use process.stderr directly here because we don't have access to
    // the Fastify logger in this shared helper. A future refactor can thread
    // the logger through via a parameter.
    process.stderr.write(`[audit] Failed to write audit log: ${String(err)}\n`);
  }
}
