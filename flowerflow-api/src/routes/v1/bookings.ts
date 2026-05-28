/**
 * /bookings — PUBLIC endpoint. Receives demo-request submissions from
 * the landing page form. Enforces the honeypot, no auth required.
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { BadRequestError, NotFoundError } from "../../lib/errors.js";
import {
  Booking,
  BookingCreate,
  BookingStatusEnum,
} from "../../schemas/entities.js";
import { ErrorResponse } from "../../schemas/common.js";

export const bookingRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/bookings",
    {
      schema: {
        tags: ["bookings"],
        summary: "Submit a demo booking (public, no auth)",
        body: BookingCreate,
        response: { 201: Booking, 400: ErrorResponse },
      },
    },
    async (req, reply) => {
      // Honeypot: if `website` is present and non-empty, it's a bot.
      // We reject with a generic validation error so scrapers can't
      // tell the trap from a real validation rule.
      if (req.body.website && req.body.website.length > 0) {
        throw new BadRequestError("Validation failed");
      }

      const created = await prisma.booking.create({
        data: {
          name: req.body.name,
          email: req.body.email,
          company: req.body.company ?? null,
          topic: req.body.topic ?? null,
          message: req.body.message ?? null,
          status: "REQUESTED",
        },
      });

      reply.code(201);
      return toBookingDto(created);
    },
  );

  // Internal: list bookings (admin-only once auth lands).
  // SECURITY NOTE: These two routes (GET /bookings, PATCH /bookings/:bookingId)
  // are currently unprotected because the entire /api/v1/bookings prefix is
  // exempted from auth in v1/index.ts to allow the public POST endpoint.
  // TODO(security): Split bookings into /public/bookings (POST) and
  //   /bookings (GET, PATCH) with auth required, then update PUBLIC_PREFIXES.
  app.get(
    "/bookings",
    {
      schema: {
        tags: ["bookings"],
        summary: "List bookings (admin)",
        querystring: z.object({
          status: BookingStatusEnum.optional(),
          limit: z.coerce.number().int().min(1).max(200).default(50),
        }),
        response: { 200: z.array(Booking) },
      },
    },
    async (req) => {
      const rows = await prisma.booking.findMany({
        where: { status: req.query.status },
        orderBy: { createdAt: "desc" },
        take: req.query.limit,
      });
      return rows.map(toBookingDto);
    },
  );

  app.patch(
    "/bookings/:bookingId",
    {
      schema: {
        tags: ["bookings"],
        summary: "Update a booking (admin)",
        params: z.object({ bookingId: z.string() }),
        body: z.object({
          status: BookingStatusEnum.optional(),
          scheduledFor: z.string().datetime().nullable().optional(),
          shopId: z.string().nullable().optional(),
        }),
        response: { 200: Booking, 404: ErrorResponse },
      },
    },
    async (req) => {
      const existing = await prisma.booking.findUnique({
        where: { id: req.params.bookingId },
      });
      if (!existing) throw new NotFoundError("Booking", req.params.bookingId);

      const updated = await prisma.booking.update({
        where: { id: existing.id },
        data: {
          status: req.body.status,
          scheduledFor:
            req.body.scheduledFor === undefined
              ? undefined
              : req.body.scheduledFor === null
                ? null
                : new Date(req.body.scheduledFor),
          shopId: req.body.shopId,
        },
      });
      return toBookingDto(updated);
    },
  );
};

function toBookingDto(b: {
  id: string;
  shopId: string | null;
  name: string;
  email: string;
  company: string | null;
  topic: string | null;
  message: string | null;
  status: string;
  scheduledFor: Date | null;
  createdAt: Date;
}) {
  return {
    id: b.id,
    shopId: b.shopId,
    name: b.name,
    email: b.email,
    company: b.company,
    topic: b.topic,
    message: b.message,
    status: b.status as z.infer<typeof BookingStatusEnum>,
    scheduledFor: b.scheduledFor ? b.scheduledFor.toISOString() : null,
    createdAt: b.createdAt.toISOString(),
  };
}
