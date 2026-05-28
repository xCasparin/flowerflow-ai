/**
 * /shops/:shopId/products — catalog CRUD.
 *
 * Money is always sent in **cents** (priceCents) over the wire. The frontend
 * formats with the shop's currency. Never send floats over JSON.
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { NotFoundError } from "../../lib/errors.js";
import { auditLog } from "../../lib/audit.js";
import { AUDIT_ACTIONS } from "../../lib/permissions.js";
import {
  Product,
  ProductCreate,
  ProductStatusEnum,
  ProductUpdate,
} from "../../schemas/entities.js";
import { ErrorResponse } from "../../schemas/common.js";

const ShopParam = z.object({ shopId: z.string() });
const ProductParam = z.object({ shopId: z.string(), productId: z.string() });

export const productRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops/:shopId/products",
    {
      schema: {
        tags: ["products"],
        summary: "List products for a shop",
        params: ShopParam,
        querystring: z.object({
          status: ProductStatusEnum.optional(),
          category: z.string().optional(),
          limit: z.coerce.number().int().min(1).max(200).default(50),
          skip: z.coerce.number().int().min(0).default(0),
        }),
        response: { 200: z.array(Product) },
      },
    },
    async (req) => {
      const rows = await prisma.product.findMany({
        where: {
          shopId: req.params.shopId,
          status: req.query.status,
          category: req.query.category,
        },
        orderBy: { createdAt: "asc" },
        take: req.query.limit,
        skip: req.query.skip,
      });
      return rows.map(toProductDto);
    },
  );

  app.get(
    "/shops/:shopId/products/:productId",
    {
      schema: {
        tags: ["products"],
        summary: "Fetch a single product",
        params: ProductParam,
        response: { 200: Product, 404: ErrorResponse },
      },
    },
    async (req) => {
      const p = await prisma.product.findFirst({
        where: { id: req.params.productId, shopId: req.params.shopId },
      });
      if (!p) throw new NotFoundError("Product", req.params.productId);
      return toProductDto(p);
    },
  );

  app.post(
    "/shops/:shopId/products",
    {
      schema: {
        tags: ["products"],
        summary: "Create a product",
        params: ShopParam,
        body: ProductCreate,
        response: { 201: Product, 400: ErrorResponse },
      },
    },
    async (req, reply) => {
      const created = await prisma.product.create({
        data: {
          shopId: req.params.shopId,
          name: req.body.name,
          category: req.body.category,
          priceCents: req.body.priceCents,
          stock: req.body.stock ?? 0,
          status: req.body.status ?? "ACTIVE",
          emoji: req.body.emoji ?? null,
          description: req.body.description ?? null,
          imageUrl: req.body.imageUrl ?? null,
        },
      });

      await auditLog(req.auth!, AUDIT_ACTIONS.PRODUCT_CREATED, "product", created.id, {
        name: created.name,
      });

      reply.code(201);
      return toProductDto(created);
    },
  );

  app.patch(
    "/shops/:shopId/products/:productId",
    {
      schema: {
        tags: ["products"],
        summary: "Update a product",
        params: ProductParam,
        body: ProductUpdate,
        response: { 200: Product, 404: ErrorResponse },
      },
    },
    async (req) => {
      const existing = await prisma.product.findFirst({
        where: { id: req.params.productId, shopId: req.params.shopId },
      });
      if (!existing) throw new NotFoundError("Product", req.params.productId);

      const updated = await prisma.product.update({
        where: { id: existing.id },
        data: req.body,
      });

      await auditLog(req.auth!, AUDIT_ACTIONS.PRODUCT_UPDATED, "product", existing.id, {
        changes: req.body,
      });

      return toProductDto(updated);
    },
  );

  app.delete(
    "/shops/:shopId/products/:productId",
    {
      schema: {
        tags: ["products"],
        summary: "Soft-archive a product (sets status=ARCHIVED)",
        params: ProductParam,
        response: { 204: z.null(), 404: ErrorResponse },
      },
    },
    async (req, reply) => {
      const existing = await prisma.product.findFirst({
        where: { id: req.params.productId, shopId: req.params.shopId },
      });
      if (!existing) throw new NotFoundError("Product", req.params.productId);

      await prisma.product.update({
        where: { id: existing.id },
        data: { status: "ARCHIVED" },
      });

      await auditLog(req.auth!, AUDIT_ACTIONS.PRODUCT_ARCHIVED, "product", existing.id, {
        name: existing.name,
      });

      reply.code(204).send(null);
    },
  );
};

function toProductDto(p: {
  id: string;
  shopId: string;
  name: string;
  category: string;
  priceCents: number;
  stock: number;
  soldCount: number;
  status: string;
  emoji: string | null;
  description: string | null;
  imageUrl: string | null;
  createdAt: Date;
}) {
  return {
    id: p.id,
    shopId: p.shopId,
    name: p.name,
    category: p.category,
    priceCents: p.priceCents,
    stock: p.stock,
    soldCount: p.soldCount,
    status: p.status as z.infer<typeof ProductStatusEnum>,
    emoji: p.emoji,
    description: p.description,
    imageUrl: p.imageUrl,
    createdAt: p.createdAt.toISOString(),
  };
}
