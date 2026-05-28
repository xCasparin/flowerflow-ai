/**
 * GET /shops/:shopId/audit — OWNER only.
 *
 * Returns a paginated list of audit log entries for the shop.
 * Supports filtering by resource type and cursor-based pagination.
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { requireRole } from "../../plugins/auth.js";
import { ErrorResponse } from "../../schemas/common.js";

const AuditEntry = z.object({
  id: z.string(),
  shopId: z.string(),
  userId: z.string(),
  userEmail: z.string(),
  action: z.string(),
  resource: z.string(),
  resourceId: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()),
  createdAt: z.string().datetime(),
});

export const auditLogRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops/:shopId/audit",
    {
      schema: {
        tags: ["audit"],
        summary: "List audit log entries — OWNER only",
        params: z.object({ shopId: z.string() }),
        querystring: z.object({
          resource: z.string().optional(),
          limit: z.coerce.number().int().min(1).max(200).default(50),
          before: z.string().datetime().optional(), // cursor: entries before this ISO timestamp
        }),
        response: {
          200: z.object({
            data: z.array(AuditEntry),
            nextCursor: z.string().nullable(),
          }),
          403: ErrorResponse,
        },
      },
      preHandler: [requireRole("OWNER")],
    },
    async (req) => {
      const { shopId } = req.params;
      const { resource, limit, before } = req.query;

      const rows = await prisma.auditLog.findMany({
        where: {
          shopId,
          resource,
          ...(before ? { createdAt: { lt: new Date(before) } } : {}),
        },
        orderBy: { createdAt: "desc" },
        take: limit + 1, // +1 to detect if there's a next page
      });

      const hasMore = rows.length > limit;
      const data = (hasMore ? rows.slice(0, limit) : rows).map((r) => ({
        id: r.id,
        shopId: r.shopId,
        userId: r.userId,
        userEmail: r.userEmail,
        action: r.action,
        resource: r.resource,
        resourceId: r.resourceId,
        metadata: (r.metadata ?? {}) as Record<string, unknown>,
        createdAt: r.createdAt.toISOString(),
      }));

      const nextCursor = hasMore
        ? data.at(-1)?.createdAt ?? null
        : null;

      return { data, nextCursor };
    },
  );
};
