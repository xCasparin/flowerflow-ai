/**
 * /shops/:shopId/settings — flat JSON settings blob, one per shop.
 * Auto-creates an empty row on first GET so the frontend never 404s.
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { NotFoundError } from "../../lib/errors.js";
import { requireRole } from "../../plugins/auth.js";
import { auditLog } from "../../lib/audit.js";
import { AUDIT_ACTIONS } from "../../lib/permissions.js";
import { Settings, SettingsUpdate } from "../../schemas/entities.js";
import { ErrorResponse } from "../../schemas/common.js";

const ShopParam = z.object({ shopId: z.string() });

export const settingsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops/:shopId/settings",
    {
      schema: {
        tags: ["settings"],
        params: ShopParam,
        response: { 200: Settings, 404: ErrorResponse },
      },
    },
    async (req) => {
      const shop = await prisma.shop.findUnique({
        where: { id: req.params.shopId },
        select: { id: true },
      });
      if (!shop) throw new NotFoundError("Shop", req.params.shopId);

      const s = await prisma.settings.upsert({
        where: { shopId: shop.id },
        update: {},
        create: { shopId: shop.id, data: {} },
      });
      return {
        shopId: s.shopId,
        data: (s.data ?? {}) as Record<string, unknown>,
        updatedAt: s.updatedAt.toISOString(),
      };
    },
  );

  app.put(
    "/shops/:shopId/settings",
    {
      schema: {
        tags: ["settings"],
        summary: "Replace the entire settings blob — OWNER only",
        params: ShopParam,
        body: SettingsUpdate,
        response: { 200: Settings, 403: ErrorResponse, 404: ErrorResponse },
      },
      preHandler: [requireRole("OWNER")],
    },
    async (req) => {
      const shop = await prisma.shop.findUnique({
        where: { id: req.params.shopId },
        select: { id: true },
      });
      if (!shop) throw new NotFoundError("Shop", req.params.shopId);

      // Cast to Prisma's InputJsonValue — Zod validated it as JSON-shaped already.
      const payload = req.body.data as Prisma.InputJsonValue;
      const s = await prisma.settings.upsert({
        where: { shopId: shop.id },
        update: { data: payload },
        create: { shopId: shop.id, data: payload },
      });

      await auditLog(req.auth!, AUDIT_ACTIONS.SETTINGS_UPDATED, "settings", shop.id);

      return {
        shopId: s.shopId,
        data: (s.data ?? {}) as Record<string, unknown>,
        updatedAt: s.updatedAt.toISOString(),
      };
    },
  );
};
