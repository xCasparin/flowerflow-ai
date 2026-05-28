/**
 * /shops — tenant root. Read-only in v1; shop creation will land in
 * an onboarding flow (Phase 4.3) once auth is wired up.
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { NotFoundError } from "../../lib/errors.js";
import { Shop } from "../../schemas/entities.js";
import { ErrorResponse } from "../../schemas/common.js";

export const shopRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops",
    {
      schema: {
        tags: ["shops"],
        summary: "List all shops (admin only in Phase 4.3+)",
        response: { 200: z.array(Shop) },
      },
    },
    async () => {
      const rows = await prisma.shop.findMany({ orderBy: { createdAt: "asc" } });
      return rows.map(toShopDto);
    },
  );

  app.get(
    "/shops/:shopId",
    {
      schema: {
        tags: ["shops"],
        summary: "Fetch a single shop",
        params: z.object({ shopId: z.string() }),
        response: { 200: Shop, 404: ErrorResponse },
      },
    },
    async (req) => {
      const shop = await prisma.shop.findUnique({
        where: { id: req.params.shopId },
      });
      if (!shop) throw new NotFoundError("Shop", req.params.shopId);
      return toShopDto(shop);
    },
  );
};

function toShopDto(s: {
  id: string;
  slug: string;
  name: string;
  email: string;
  phone: string | null;
  timezone: string;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: s.id,
    slug: s.slug,
    name: s.name,
    email: s.email,
    phone: s.phone,
    timezone: s.timezone,
    currency: s.currency,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}
