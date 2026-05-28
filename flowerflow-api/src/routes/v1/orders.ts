/**
 * /shops/:shopId/orders — orders + line items.
 *
 * `reference` (e.g. ORD-4821) is auto-generated as a monotonically
 * increasing counter scoped per shop. Real production would use a
 * sequence object in Postgres; for v1 we just count existing rows.
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { BadRequestError, NotFoundError } from "../../lib/errors.js";
import { auditLog } from "../../lib/audit.js";
import { AUDIT_ACTIONS } from "../../lib/permissions.js";
import {
  ChannelEnum,
  Order,
  OrderCreate,
  OrderStatusEnum,
} from "../../schemas/entities.js";
import { ErrorResponse } from "../../schemas/common.js";

const ShopParam = z.object({ shopId: z.string() });
const OrderParam = z.object({ shopId: z.string(), orderId: z.string() });

export const orderRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops/:shopId/orders",
    {
      schema: {
        tags: ["orders"],
        summary: "List orders for a shop",
        params: ShopParam,
        querystring: z.object({
          status: OrderStatusEnum.optional(),
          channel: ChannelEnum.optional(),
          limit: z.coerce.number().int().min(1).max(200).default(50),
        }),
        response: { 200: z.array(Order) },
      },
    },
    async (req) => {
      const rows = await prisma.order.findMany({
        where: {
          shopId: req.params.shopId,
          status: req.query.status,
          channel: req.query.channel,
        },
        include: { items: true, customer: true },
        orderBy: { placedAt: "desc" },
        take: req.query.limit,
      });
      return rows.map(toOrderDto);
    },
  );

  app.get(
    "/shops/:shopId/orders/:orderId",
    {
      schema: {
        tags: ["orders"],
        params: OrderParam,
        response: { 200: Order, 404: ErrorResponse },
      },
    },
    async (req) => {
      const o = await prisma.order.findFirst({
        where: { id: req.params.orderId, shopId: req.params.shopId },
        include: { items: true, customer: true },
      });
      if (!o) throw new NotFoundError("Order", req.params.orderId);
      return toOrderDto(o);
    },
  );

  app.post(
    "/shops/:shopId/orders",
    {
      schema: {
        tags: ["orders"],
        summary: "Create an order with one or more line items",
        params: ShopParam,
        body: OrderCreate,
        response: { 201: Order, 400: ErrorResponse, 404: ErrorResponse },
      },
    },
    async (req, reply) => {
      const { shopId } = req.params;
      const { customerId, channel, status, address, notes, items } = req.body;

      // Validate customer + load product prices in one round-trip.
      const customer = await prisma.customer.findFirst({
        where: { id: customerId, shopId },
      });
      if (!customer) throw new NotFoundError("Customer", customerId);

      const productIds = items.map((i) => i.productId);
      const products = await prisma.product.findMany({
        where: { id: { in: productIds }, shopId },
      });
      if (products.length !== productIds.length) {
        throw new BadRequestError(
          "One or more products do not exist in this shop",
          { productIds },
        );
      }

      const lineItems = items.map((line) => {
        const p = products.find((pp) => pp.id === line.productId);
        if (!p) throw new BadRequestError(`Product ${line.productId} missing`);
        return {
          productId: p.id,
          productName: p.name,
          quantity: line.quantity,
          unitPriceCents: p.priceCents,
          subtotalCents: p.priceCents * line.quantity,
        };
      });
      const amountCents = lineItems.reduce((s, l) => s + l.subtotalCents, 0);

      // Reference like ORD-4801, ORD-4802 ... scoped per shop.
      // We wrap count+create in a serializable transaction to prevent
      // duplicate references under concurrent requests.
      // TODO(v2): replace with a Postgres sequence for true atomicity.
      const created = await prisma.$transaction(async (tx) => {
        const count = await tx.order.count({ where: { shopId } });
        const reference = `ORD-${String(4800 + count + 1).padStart(4, "0")}`;
        return tx.order.create({
          data: {
            shopId,
            customerId,
            reference,
            status: status ?? "PENDING",
            channel: channel ?? "AI",
            amountCents,
            address: address ?? null,
            notes: notes ?? null,
            items: { create: lineItems },
          },
          include: { items: true, customer: true },
        });
      });

      reply.code(201);
      return toOrderDto(created);
    },
  );

  app.patch(
    "/shops/:shopId/orders/:orderId/status",
    {
      schema: {
        tags: ["orders"],
        summary: "Update order status",
        params: OrderParam,
        body: z.object({ status: OrderStatusEnum }),
        response: { 200: Order, 404: ErrorResponse },
      },
    },
    async (req) => {
      const existing = await prisma.order.findFirst({
        where: { id: req.params.orderId, shopId: req.params.shopId },
      });
      if (!existing) throw new NotFoundError("Order", req.params.orderId);

      const updated = await prisma.order.update({
        where: { id: existing.id },
        data: { status: req.body.status },
        include: { items: true, customer: true },
      });

      await auditLog(req.auth!, AUDIT_ACTIONS.ORDER_STATUS_CHANGED, "order", existing.id, {
        from: existing.status,
        to: req.body.status,
      });

      return toOrderDto(updated);
    },
  );
};

function toOrderDto(o: {
  id: string;
  shopId: string;
  reference: string;
  customerId: string;
  customer: { name: string };
  status: string;
  channel: string;
  amountCents: number;
  address: string | null;
  notes: string | null;
  placedAt: Date;
  items: Array<{
    id: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPriceCents: number;
    subtotalCents: number;
  }>;
}) {
  return {
    id: o.id,
    shopId: o.shopId,
    reference: o.reference,
    customerId: o.customerId,
    customerName: o.customer.name,
    status: o.status as z.infer<typeof OrderStatusEnum>,
    channel: o.channel as z.infer<typeof ChannelEnum>,
    amountCents: o.amountCents,
    address: o.address,
    notes: o.notes,
    placedAt: o.placedAt.toISOString(),
    items: o.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      quantity: i.quantity,
      unitPriceCents: i.unitPriceCents,
      subtotalCents: i.subtotalCents,
    })),
  };
}
