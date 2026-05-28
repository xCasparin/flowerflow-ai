/**
 * /shops/:shopId/team — team member management.
 *
 * Listing members: read from our DB (synced from Clerk membership webhooks).
 * Inviting members: done in Clerk dashboard / Clerk's <OrganizationProfile />
 *   component — we don't replicate Clerk's invitation API here.
 * Removing a member: OWNER removes from our DB; the caller must also remove
 *   them from the Clerk org (UI does this automatically with the component).
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { requireRole } from "../../plugins/auth.js";
import { auditLog } from "../../lib/audit.js";
import { AUDIT_ACTIONS } from "../../lib/permissions.js";
import { NotFoundError } from "../../lib/errors.js";
import { ErrorResponse } from "../../schemas/common.js";
import { UserRoleEnum } from "../../schemas/entities.js";

const TeamMember = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  role: UserRoleEnum,
  clerkUserId: z.string().nullable(),
  createdAt: z.string().datetime(),
});

export const teamRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops/:shopId/team",
    {
      schema: {
        tags: ["team"],
        summary: "List team members",
        params: z.object({ shopId: z.string() }),
        response: { 200: z.array(TeamMember) },
      },
    },
    async (req) => {
      const rows = await prisma.user.findMany({
        where: { shopId: req.params.shopId },
        orderBy: { createdAt: "asc" },
      });
      return rows.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role as z.infer<typeof UserRoleEnum>,
        clerkUserId: u.clerkUserId,
        createdAt: u.createdAt.toISOString(),
      }));
    },
  );

  app.delete(
    "/shops/:shopId/team/:userId",
    {
      schema: {
        tags: ["team"],
        summary: "Remove a team member — OWNER only",
        description:
          "Removes from our DB. The caller must also remove them from the Clerk org " +
          "(the <OrganizationProfile /> component handles this in the UI).",
        params: z.object({ shopId: z.string(), userId: z.string() }),
        response: { 204: z.null(), 400: ErrorResponse, 403: ErrorResponse, 404: ErrorResponse },
      },
      preHandler: [requireRole("OWNER")],
    },
    async (req, reply) => {
      const { shopId, userId } = req.params;

      // Prevent an owner from removing themselves.
      if (req.auth!.user.id === userId) {
        return reply.code(400).send({
          error: {
            code: "BAD_REQUEST",
            message: "You cannot remove yourself from the team.",
          },
        });
      }

      const member = await prisma.user.findFirst({
        where: { id: userId, shopId },
      });
      if (!member) throw new NotFoundError("Team member", userId);

      await prisma.user.delete({ where: { id: userId } });

      await auditLog(req.auth!, AUDIT_ACTIONS.TEAM_MEMBER_REMOVED, "user", userId, {
        removedEmail: member.email,
        removedRole: member.role,
      });

      reply.code(204).send(null);
    },
  );
};
