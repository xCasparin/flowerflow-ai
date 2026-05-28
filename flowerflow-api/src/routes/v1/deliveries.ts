/**
 * /shops/:shopId/deliveries — delivery scheduling.
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { NotFoundError } from "../../lib/errors.js";
import { auditLog } from "../../lib/audit.js";
import { AUDIT_ACTIONS } from "../../lib/permissions.js";
import {
  Delivery,
  DeliveryStatusEnum,
  DeliveryUpdate,
} from "../../schemas/entities.js";
import { ErrorResponse } from "../../schemas/common.js";

const ShopParam = z.object({ shopId: z.string() });
const DeliveryParam = z.object({
  shopId: z.string(),
  deliveryId: z.string(),
});

export const deliveryRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops/:shopId/deliveries",
    {
      schema: {
        tags: ["deliveries"],
        summary: "List deliveries",
        params: ShopParam,
        querystring: z.object({
          status: DeliveryStatusEnum.optional(),
          limit: z.coerce.number().int().min(1).max(200).default(50),
        }),
        response: { 200: z.array(Delivery) },
      },
    },
    async (req) => {
      const rows = await prisma.delivery.findMany({
        where: { shopId: req.params.shopId, status: req.query.status },
        include: {
          order: { include: { customer: true, items: true } },
        },
        orderBy: { scheduledFor: "asc" },
        take: req.query.limit,
      });
      return rows.map(toDeliveryDto);
    },
  );

  app.patch(
    "/shops/:shopId/deliveries/:deliveryId",
    {
      schema: {
        tags: ["deliveries"],
        summary: "Update a delivery (status, driver, schedule)",
        params: DeliveryParam,
        body: DeliveryUpdate,
        response: { 200: Delivery, 404: ErrorResponse },
      },
    },
    async (req) => {
      const existing = await prisma.delivery.findFirst({
        where: { id: req.params.deliveryId, shopId: req.params.shopId },
      });
      if (!existing) throw new NotFoundError("Delivery", req.params.deliveryId);

      const updated = await prisma.delivery.update({
        where: { id: existing.id },
        data: {
          status: req.body.status,
          driverName: req.body.driverName,
          scheduledFor: req.body.scheduledFor
            ? new Date(req.body.scheduledFor)
            : req.body.scheduledFor,
          notes: req.body.notes,
          // Stamp deliveredAt when status flips to DELIVERED for the first time.
          // Don't overwrite if it was already stamped (idempotent update).
          deliveredAt:
            req.body.status === "DELIVERED" && !existing.deliveredAt
              ? new Date()
              : undefined,
        },
        include: {
          order: { include: { customer: true, items: true } },
        },
      });
      if (req.body.status && req.body.status !== existing.status) {
        await auditLog(req.auth!, AUDIT_ACTIONS.DELIVERY_STATUS_CHANGED, "delivery", existing.id, {
          from: existing.status,
          to: req.body.status,
        });
      }

      return toDeliveryDto(updated);
    },
  );
};

function toDeliveryDto(d: {
  id: string;
  shopId: string;
  orderId: string;
  reference: string;
  driverName: string | null;
  address: string;
  status: string;
  scheduledFor: Date | null;
  deliveredAt: Date | null;
  notes: string | null;
  order: {
    amountCents: number;
    customer: { name: string };
    items: Array<{ productName: string; quantity: number }>;
  };
}) {
  const productSummary =
    d.order.items.length === 1
      ? d.order.items[0]!.productName
      : `${d.order.items.length} items`;

  return {
    id: d.id,
    shopId: d.shopId,
    orderId: d.orderId,
    reference: d.reference,
    driverName: d.driverName,
    address: d.address,
    status: d.status as z.infer<typeof DeliveryStatusEnum>,
    scheduledFor: d.scheduledFor ? d.scheduledFor.toISOString() : null,
    deliveredAt: d.deliveredAt ? d.deliveredAt.toISOString() : null,
    notes: d.notes,
    customerName: d.order.customer.name,
    productSummary,
    amountCents: d.order.amountCents,
  };
}
