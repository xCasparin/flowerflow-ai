/**
 * /shops/:shopId/conversations — chat threads + messages.
 *
 * Posting a message bumps `lastMessageAt` and `lastMessagePreview` on
 * the parent conversation in a single transaction. The unread counter
 * is bumped only when the role is CUSTOMER.
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { NotFoundError } from "../../lib/errors.js";
import {
  ChannelEnum,
  Conversation,
  ConversationStatusEnum,
  Message,
  MessageCreate,
} from "../../schemas/entities.js";
import { ErrorResponse } from "../../schemas/common.js";

const ShopParam = z.object({ shopId: z.string() });
const ConvParam = z.object({
  shopId: z.string(),
  conversationId: z.string(),
});

export const conversationRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops/:shopId/conversations",
    {
      schema: {
        tags: ["conversations"],
        summary: "List conversations for a shop",
        params: ShopParam,
        querystring: z.object({
          status: ConversationStatusEnum.optional(),
          limit: z.coerce.number().int().min(1).max(200).default(50),
          skip: z.coerce.number().int().min(0).default(0),
        }),
        response: { 200: z.array(Conversation) },
      },
    },
    async (req) => {
      const rows = await prisma.conversation.findMany({
        where: { shopId: req.params.shopId, status: req.query.status },
        include: { customer: true },
        orderBy: { lastMessageAt: "desc" },
        take: req.query.limit,
        skip: req.query.skip,
      });
      return rows.map(toConversationDto);
    },
  );

  app.get(
    "/shops/:shopId/conversations/:conversationId",
    {
      schema: {
        tags: ["conversations"],
        params: ConvParam,
        response: { 200: Conversation, 404: ErrorResponse },
      },
    },
    async (req) => {
      const c = await prisma.conversation.findFirst({
        where: {
          id: req.params.conversationId,
          shopId: req.params.shopId,
        },
        include: { customer: true },
      });
      if (!c) throw new NotFoundError("Conversation", req.params.conversationId);
      return toConversationDto(c);
    },
  );

  app.get(
    "/shops/:shopId/conversations/:conversationId/messages",
    {
      schema: {
        tags: ["conversations"],
        summary: "List messages in a conversation",
        params: ConvParam,
        querystring: z.object({
          limit: z.coerce.number().int().min(1).max(500).default(100),
        }),
        response: { 200: z.array(Message), 404: ErrorResponse },
      },
    },
    async (req) => {
      // Verify conversation exists and belongs to the shop.
      const conv = await prisma.conversation.findFirst({
        where: {
          id: req.params.conversationId,
          shopId: req.params.shopId,
        },
        select: { id: true },
      });
      if (!conv) throw new NotFoundError("Conversation", req.params.conversationId);

      const rows = await prisma.message.findMany({
        where: { conversationId: conv.id },
        orderBy: { sentAt: "asc" },
        take: req.query.limit,
      });
      return rows.map(toMessageDto);
    },
  );

  app.post(
    "/shops/:shopId/conversations/:conversationId/messages",
    {
      schema: {
        tags: ["conversations"],
        summary: "Append a message to a conversation",
        params: ConvParam,
        body: MessageCreate,
        response: { 201: Message, 404: ErrorResponse },
      },
    },
    async (req, reply) => {
      const conv = await prisma.conversation.findFirst({
        where: {
          id: req.params.conversationId,
          shopId: req.params.shopId,
        },
        select: { id: true },
      });
      if (!conv) throw new NotFoundError("Conversation", req.params.conversationId);

      const preview = req.body.body.slice(0, 160);
      const isCustomer = req.body.role === "CUSTOMER";

      const [msg] = await prisma.$transaction([
        prisma.message.create({
          data: {
            conversationId: conv.id,
            role: req.body.role,
            body: req.body.body,
          },
        }),
        prisma.conversation.update({
          where: { id: conv.id },
          data: {
            lastMessageAt: new Date(),
            lastMessagePreview: preview,
            ...(isCustomer ? { unreadCount: { increment: 1 } } : {}),
          },
        }),
      ]);

      reply.code(201);
      return toMessageDto(msg);
    },
  );

  app.post(
    "/shops/:shopId/conversations/:conversationId/read",
    {
      schema: {
        tags: ["conversations"],
        summary: "Mark a conversation as read (resets unreadCount to 0)",
        params: ConvParam,
        response: { 200: Conversation, 404: ErrorResponse },
      },
    },
    async (req) => {
      const existing = await prisma.conversation.findFirst({
        where: {
          id: req.params.conversationId,
          shopId: req.params.shopId,
        },
      });
      if (!existing) throw new NotFoundError("Conversation", req.params.conversationId);

      const updated = await prisma.conversation.update({
        where: { id: existing.id },
        data: { unreadCount: 0 },
        include: { customer: true },
      });
      return toConversationDto(updated);
    },
  );
};

function toConversationDto(c: {
  id: string;
  shopId: string;
  customerId: string;
  customer: { name: string };
  channel: string;
  status: string;
  unreadCount: number;
  lastMessageAt: Date;
  lastMessagePreview: string | null;
}) {
  return {
    id: c.id,
    shopId: c.shopId,
    customerId: c.customerId,
    customerName: c.customer.name,
    channel: c.channel as z.infer<typeof ChannelEnum>,
    status: c.status as z.infer<typeof ConversationStatusEnum>,
    unreadCount: c.unreadCount,
    lastMessageAt: c.lastMessageAt.toISOString(),
    lastMessagePreview: c.lastMessagePreview,
  };
}

function toMessageDto(m: {
  id: string;
  conversationId: string;
  role: string;
  body: string;
  sentAt: Date;
}) {
  return {
    id: m.id,
    conversationId: m.conversationId,
    role: m.role as "CUSTOMER" | "AI" | "STAFF" | "SYSTEM",
    body: m.body,
    sentAt: m.sentAt.toISOString(),
  };
}
