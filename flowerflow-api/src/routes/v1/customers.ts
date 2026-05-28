/**
 * /shops/:shopId/customers — customer directory.
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { NotFoundError } from "../../lib/errors.js";
import { Customer } from "../../schemas/entities.js";
import { ErrorResponse } from "../../schemas/common.js";

const ShopParam = z.object({ shopId: z.string() });
const CustomerParam = z.object({ shopId: z.string(), customerId: z.string() });

const CustomerCreate = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().optional(),
  phone: z.string().min(3).max(40).optional(),
  notes: z.string().max(2000).optional(),
});

export const customerRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops/:shopId/customers",
    {
      schema: {
        tags: ["customers"],
        summary: "List customers",
        params: ShopParam,
        querystring: z.object({
          search: z.string().optional(),
          limit: z.coerce.number().int().min(1).max(200).default(50),
          skip: z.coerce.number().int().min(0).default(0),
        }),
        response: { 200: z.array(Customer) },
      },
    },
    async (req) => {
      const rows = await prisma.customer.findMany({
        where: {
          shopId: req.params.shopId,
          ...(req.query.search
            ? {
                OR: [
                  { name: { contains: req.query.search, mode: "insensitive" } },
                  { email: { contains: req.query.search, mode: "insensitive" } },
                  { phone: { contains: req.query.search, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        orderBy: { createdAt: "desc" },
        take: req.query.limit,
        skip: req.query.skip,
      });
      return rows.map(toCustomerDto);
    },
  );

  app.get(
    "/shops/:shopId/customers/:customerId",
    {
      schema: {
        tags: ["customers"],
        params: CustomerParam,
        response: { 200: Customer, 404: ErrorResponse },
      },
    },
    async (req) => {
      const c = await prisma.customer.findFirst({
        where: { id: req.params.customerId, shopId: req.params.shopId },
      });
      if (!c) throw new NotFoundError("Customer", req.params.customerId);
      return toCustomerDto(c);
    },
  );

  app.post(
    "/shops/:shopId/customers",
    {
      schema: {
        tags: ["customers"],
        params: ShopParam,
        body: CustomerCreate,
        response: { 201: Customer, 400: ErrorResponse },
      },
    },
    async (req, reply) => {
      const created = await prisma.customer.create({
        data: {
          shopId: req.params.shopId,
          name: req.body.name,
          email: req.body.email ?? null,
          phone: req.body.phone ?? null,
          notes: req.body.notes ?? null,
        },
      });
      reply.code(201);
      return toCustomerDto(created);
    },
  );
};

function toCustomerDto(c: {
  id: string;
  shopId: string;
  name: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  createdAt: Date;
}) {
  return {
    id: c.id,
    shopId: c.shopId,
    name: c.name,
    email: c.email,
    phone: c.phone,
    notes: c.notes,
    createdAt: c.createdAt.toISOString(),
  };
}
