/**
 * Webhook handlers for Clerk identity events and Meta WhatsApp messages.
 *
 * ── Clerk (/api/v1/webhooks/clerk) ──────────────────────────────────────────
 * Syncs Clerk organizations/memberships into our Shop + User tables.
 * Verified with svix signatures.
 *
 *   Setup: Clerk Dashboard → Webhooks → Add endpoint
 *   URL: https://your-api.com/api/v1/webhooks/clerk
 *   Events: organization.{created,updated}, organizationMembership.{created,updated,deleted}
 *   Env: CLERK_WEBHOOK_SECRET
 *
 * ── WhatsApp (/api/v1/webhooks/whatsapp) ────────────────────────────────────
 * Receives Meta WhatsApp Cloud API messages and drives the AI conversation loop.
 *
 * GET  → Meta webhook verification challenge (called once during setup)
 * POST → Incoming messages from customers
 *
 *   Full flow per message:
 *     1. Verify X-Hub-Signature-256
 *     2. Extract sender phone + message text
 *     3. Find the shop that owns this WhatsApp phone number
 *     4. Upsert Customer record
 *     5. Upsert Conversation
 *     6. Save inbound message
 *     7. Call Claude AI engine
 *     8. If AI signals an order → create Order + OrderItem in DB
 *     9. If AI signals escalation → update Conversation status
 *    10. Save AI reply message
 *    11. Send reply via Meta Cloud API
 *
 *   Setup: Meta for Developers → App → WhatsApp → Configuration
 *   Callback URL: https://your-api.com/api/v1/webhooks/whatsapp
 *   Verify Token: value of WHATSAPP_VERIFY_TOKEN env var
 *   Subscribe to: messages
 *   Env: WHATSAPP_API_TOKEN, WHATSAPP_APP_SECRET, WHATSAPP_VERIFY_TOKEN
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { Webhook } from "svix";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { clerkRoleToInternal } from "../../lib/clerk.js";
import { env } from "../../lib/env.js";
import {
  verifyMetaSignature,
  extractInboundMessage,
  sendWhatsAppMessage,
  markAsRead,
} from "../../lib/whatsapp.js";
import { generateAiReply } from "../../lib/ai.js";

type ClerkWebhookEvent = {
  type: string;
  data: Record<string, unknown>;
};

export const webhookRoutes: FastifyPluginAsyncZod = async (app) => {
  // ── WhatsApp: GET (verification challenge) ──────────────────────────────────
  /**
   * Meta calls this once when you save the webhook URL in the Meta Developer
   * Console. We check the verify token and echo back the challenge string.
   *
   * Query params sent by Meta:
   *   hub.mode         → "subscribe"
   *   hub.verify_token → must match WHATSAPP_VERIFY_TOKEN
   *   hub.challenge    → random string we must return as plain text
   */
  app.get(
    "/webhooks/whatsapp",
    {
      schema: {
        tags: ["webhooks"],
        summary: "Meta WhatsApp webhook verification",
        querystring: z.object({
          "hub.mode": z.string().optional(),
          "hub.verify_token": z.string().optional(),
          "hub.challenge": z.string().optional(),
        }),
        response: {
          200: z.string(),
          403: z.object({ error: z.string() }),
        },
      },
    },
    async (req, reply) => {
      const mode = req.query["hub.mode"];
      const token = req.query["hub.verify_token"];
      const challenge = req.query["hub.challenge"];

      if (mode === "subscribe" && token === env.WHATSAPP_VERIFY_TOKEN) {
        req.log.info("WhatsApp webhook verified by Meta");
        return reply.code(200).send(challenge ?? "");
      }

      req.log.warn({ mode, token }, "WhatsApp webhook verification failed — token mismatch");
      return reply.code(403).send({ error: "Verification failed" });
    },
  );

  // ── WhatsApp: POST (incoming messages) ─────────────────────────────────────
  /**
   * Meta delivers all incoming messages here. Each POST may contain multiple
   * entries; in practice it's almost always one.
   *
   * We respond 200 immediately so Meta doesn't retry, then process the
   * message. For v1 this is synchronous (Claude replies in ~2–4s which is
   * well within Meta's 20s window). A production hardening step would be to
   * enqueue and process asynchronously via a job queue.
   */
  app.post(
    "/webhooks/whatsapp",
    {
      config: { rawBody: true },
      schema: {
        tags: ["webhooks"],
        summary: "Meta WhatsApp incoming message receiver",
        response: { 200: z.object({ ok: z.boolean() }) },
      },
    },
    async (req, reply) => {
      // 1. Verify Meta signature
      const rawBody =
        (req as unknown as { rawBody?: Buffer }).rawBody?.toString("utf-8") ??
        JSON.stringify(req.body);
      const sig = req.headers["x-hub-signature-256"] as string | undefined;

      if (!verifyMetaSignature(rawBody, sig)) {
        req.log.warn("WhatsApp webhook signature verification failed");
        // Fastify's type provider only allows declared response codes, so
        // we use code 200 with ok:false — Meta doesn't retry on 200 either.
        return { ok: false };
      }

      // 2. Parse payload — return 200 immediately for non-message events
      //    (status updates, read receipts, etc.) to stop Meta from retrying.
      const inbound = extractInboundMessage(req.body);
      if (!inbound) {
        return { ok: true }; // status update or unsupported type — ack and ignore
      }

      // 3. Only process text messages for now
      if (inbound.type !== "text" || !inbound.text.trim()) {
        await sendWhatsAppMessage(
          inbound.phoneNumberId,
          inbound.from,
          "Hi! I can only process text messages right now. Please type your message and I'll help you right away 🌸",
        );
        return { ok: true };
      }

      req.log.info({ from: inbound.from, type: inbound.type }, "WhatsApp message received");

      // Mark as read immediately (best effort — shows blue ticks)
      await markAsRead(inbound.phoneNumberId, inbound.messageId);

      // 4. Resolve which shop owns this WhatsApp phone number
      const shop = await resolveShop(inbound.phoneNumberId);
      if (!shop) {
        req.log.error({ phoneNumberId: inbound.phoneNumberId }, "No shop found for WhatsApp phone number ID");
        return { ok: true }; // ack Meta so it doesn't retry
      }

      try {
        // 5. Upsert the customer record (identified by their phone number)
        const customer = await prisma.customer.upsert({
          where: { shopId_phone: { shopId: shop.id, phone: inbound.from } },
          update: { name: inbound.senderName },
          create: {
            shopId: shop.id,
            phone: inbound.from,
            name: inbound.senderName,
          },
        });

        // 6. Upsert conversation (one active conversation per customer)
        const conversation = await prisma.conversation.upsert({
          where: {
            // Use a composite unique field — if it doesn't exist, create below.
            // We look for an ACTIVE or ESCALATED conversation first.
            id: await findOrCreateConversationId(shop.id, customer.id),
          },
          update: {
            // Touch lastMessageAt so it sorts to top of the inbox
            lastMessageAt: new Date(),
            lastMessagePreview: inbound.text.slice(0, 160),
            unreadCount: { increment: 1 },
          },
          create: {
            // Fallback create — should rarely hit because findOrCreateConversationId
            // returns an existing or newly created ID.
            shopId: shop.id,
            customerId: customer.id,
            channel: "AI",
            status: "ACTIVE",
            lastMessageAt: new Date(),
            lastMessagePreview: inbound.text.slice(0, 160),
            unreadCount: 1,
          },
        });

        // 7. Save the inbound customer message
        await prisma.message.create({
          data: {
            conversationId: conversation.id,
            role: "CUSTOMER",
            body: inbound.text,
          },
        });

        // 8. Generate AI reply
        const aiReply = await generateAiReply(shop.id, conversation.id, inbound.text);

        // 9. Handle order creation if AI confirmed an order
        if (aiReply.order) {
          await createOrderFromAi(shop.id, customer.id, aiReply.order, req.log);
        }

        // 10. Handle escalation — move conversation to human queue
        if (aiReply.escalate) {
          await prisma.conversation.update({
            where: { id: conversation.id },
            data: { status: "ESCALATED" },
          });
          req.log.info({ conversationId: conversation.id }, "Conversation escalated to human");
        }

        // 11. Save AI reply to message history
        await prisma.message.create({
          data: {
            conversationId: conversation.id,
            role: "AI",
            body: aiReply.text,
          },
        });

        // Update conversation preview with AI's response
        await prisma.conversation.update({
          where: { id: conversation.id },
          data: {
            lastMessageAt: new Date(),
            lastMessagePreview: aiReply.text.slice(0, 160),
          },
        });

        // 12. Send reply via WhatsApp
        await sendWhatsAppMessage(inbound.phoneNumberId, inbound.from, aiReply.text);

      } catch (err) {
        req.log.error({ err, from: inbound.from }, "Error processing WhatsApp message");
        // Try to send a graceful fallback so the customer isn't left hanging
        await sendWhatsAppMessage(
          inbound.phoneNumberId,
          inbound.from,
          "Sorry, I'm having a moment! 😅 Our team has been notified and will reach out to you shortly.",
        ).catch(() => {}); // swallow — we're already in an error path
      }

      return { ok: true };
    },
  );

  // ── Clerk: POST (identity events) ──────────────────────────────────────────
  /**
   * Clerk sends events as POST with svix signature headers.
   * We verify the signature, then dispatch to the right handler.
   *
   * We intentionally return 200 even for unhandled event types so Clerk
   * doesn't retry them.
   */
  app.post(
    "/webhooks/clerk",
    {
      config: { rawBody: true }, // needed for signature verification
      schema: {
        tags: ["webhooks"],
        summary: "Clerk webhook receiver",
        description:
          "Receives and processes Clerk identity events. Verifies the svix signature.",
        // The body can be anything — Clerk sends various shapes.
        response: {
          200: z.object({ ok: z.boolean() }),
          400: z.object({ ok: z.boolean() }),
          503: z.object({ ok: z.boolean() }),
        },
      },
    },
    async (req, reply) => {
      // --- Svix signature verification ---
      const signingSecret = env.CLERK_WEBHOOK_SECRET;
      if (!signingSecret) {
        if (!env.isDev) {
          return reply.code(503).send({ ok: false });
        }
        req.log.warn("CLERK_WEBHOOK_SECRET not set — skipping signature check (dev only)");
      } else {
        const svixId = req.headers["svix-id"] as string | undefined;
        const svixTs = req.headers["svix-timestamp"] as string | undefined;
        const svixSig = req.headers["svix-signature"] as string | undefined;

        if (!svixId || !svixTs || !svixSig) {
          return reply.code(400).send({ ok: false });
        }

        try {
          const wh = new Webhook(signingSecret);
          // Fastify buffers the raw body in req.rawBody when rawBody option is set.
          // Fall back to JSON.stringify if unavailable.
          const rawBody =
            (req as unknown as { rawBody?: Buffer }).rawBody?.toString("utf-8") ??
            JSON.stringify(req.body);

          wh.verify(rawBody, {
            "svix-id": svixId,
            "svix-timestamp": svixTs,
            "svix-signature": svixSig,
          });
        } catch (err) {
          req.log.warn({ err }, "Clerk webhook signature verification failed");
          return reply.code(400).send({ ok: false });
        }
      }

      const event = req.body as ClerkWebhookEvent;
      req.log.info({ type: event.type }, "Clerk webhook received");

      switch (event.type) {
        case "organization.created":
          await handleOrgCreated(event.data);
          break;
        case "organization.updated":
          await handleOrgUpdated(event.data);
          break;
        case "organizationMembership.created":
          await handleMembershipCreated(event.data);
          break;
        case "organizationMembership.updated":
          await handleMembershipUpdated(event.data);
          break;
        case "organizationMembership.deleted":
          await handleMembershipDeleted(event.data);
          break;
        default:
          req.log.debug({ type: event.type }, "Unhandled Clerk event type");
      }

      return { ok: true };
    },
  );
};

// ---------------------------------------------------------------------------
// WhatsApp helpers
// ---------------------------------------------------------------------------

/**
 * Find the shop that owns a given WhatsApp phone number ID.
 *
 * Multi-tenant lookup: each shop stores its phone number ID in
 * Settings.data.whatsapp.phoneNumberId when the florist connects WhatsApp
 * during onboarding.
 *
 * Falls back to the first shop in the database for development convenience
 * (when only one shop exists and settings haven't been configured).
 */
async function resolveShop(phoneNumberId: string): Promise<{ id: string } | null> {
  // Primary lookup: find shop whose settings contain this phone number ID
  const settingsRow = await prisma.settings.findFirst({
    where: {
      data: {
        path: ["whatsapp", "phoneNumberId"],
        equals: phoneNumberId,
      },
    },
    select: { shopId: true },
  });

  if (settingsRow) return { id: settingsRow.shopId };

  // Dev fallback: use the first shop if only one exists
  if (env.isDev) {
    const firstShop = await prisma.shop.findFirst({ select: { id: true } });
    if (firstShop) {
      console.warn(
        `[WhatsApp DEV] No shop configured for phoneNumberId "${phoneNumberId}". ` +
        `Using first shop (${firstShop.id}). In production, florists must connect WhatsApp in onboarding.`,
      );
      return firstShop;
    }
  }

  return null;
}

/**
 * Find or create a single active conversation for this customer.
 * We reuse an existing ACTIVE or ESCALATED thread rather than
 * opening a new one for every message.
 */
async function findOrCreateConversationId(
  shopId: string,
  customerId: string,
): Promise<string> {
  const existing = await prisma.conversation.findFirst({
    where: {
      shopId,
      customerId,
      status: { in: ["ACTIVE", "ESCALATED"] },
    },
    select: { id: true },
    orderBy: { lastMessageAt: "desc" },
  });

  if (existing) return existing.id;

  // No active conversation — open a fresh one
  const created = await prisma.conversation.create({
    data: {
      shopId,
      customerId,
      channel: "AI",
      status: "ACTIVE",
    },
    select: { id: true },
  });
  return created.id;
}

/** Type for the order payload extracted by the AI engine. */
type AiOrderPayload = {
  productId: string;
  productName: string;
  quantity: number;
  address: string;
};

/**
 * Create an Order + OrderItem when the AI confirms a customer purchase.
 *
 * Validates the product still exists and has stock before writing.
 * Updates soldCount and stock atomically in a transaction.
 */
async function createOrderFromAi(
  shopId: string,
  customerId: string,
  payload: AiOrderPayload,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  log: any,
): Promise<void> {
  const product = await prisma.product.findFirst({
    where: { id: payload.productId, shopId },
    select: { id: true, name: true, priceCents: true, stock: true, status: true },
  });

  if (!product) {
    log.warn({ productId: payload.productId }, "AI referenced unknown product — order not created");
    return;
  }

  if (product.status === "OUT_OF_STOCK" || product.stock < payload.quantity) {
    log.warn({ productId: payload.productId, stock: product.stock }, "Product out of stock — order not created");
    return;
  }

  const subtotalCents = product.priceCents * payload.quantity;

  // Count existing orders for this shop to generate a human-readable reference
  const orderCount = await prisma.order.count({ where: { shopId } });
  const reference = `ORD-${String(orderCount + 1).padStart(4, "0")}`;

  await prisma.$transaction([
    prisma.order.create({
      data: {
        shopId,
        customerId,
        reference,
        status: "PENDING",
        channel: "AI",
        amountCents: subtotalCents,
        address: payload.address,
        items: {
          create: {
            productId: product.id,
            productName: product.name,
            quantity: payload.quantity,
            unitPriceCents: product.priceCents,
            subtotalCents,
          },
        },
      },
    }),
    prisma.product.update({
      where: { id: product.id },
      data: {
        soldCount: { increment: payload.quantity },
        stock: { decrement: payload.quantity },
        status: product.stock - payload.quantity <= 0 ? "OUT_OF_STOCK" : undefined,
      },
    }),
  ]);

  log.info({ reference, productId: product.id, amountCents: subtotalCents }, "Order created from AI conversation");
}

// ---------------------------------------------------------------------------
// Clerk event handlers
// ---------------------------------------------------------------------------

async function handleOrgCreated(data: Record<string, unknown>) {
  const orgId = data.id as string | undefined;
  if (!orgId) return; // malformed payload — skip silently
  const name = (data.name as string | undefined) ?? "My Shop";
  const slug = ((data.slug as string | undefined) ?? orgId)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .slice(0, 60);

  await prisma.shop.upsert({
    where: { clerkOrgId: orgId },
    update: { name },
    create: {
      clerkOrgId: orgId,
      slug: await uniqueSlug(slug),
      name,
      email: `admin@${slug}.example`, // placeholder; owner updates in settings
      settings: {
        create: {
          data: {
            onboarding: {
              currentStep: "connect_whatsapp",
              steps: {
                verify_email: { completed: true },
                create_org: { completed: true },
                connect_whatsapp: { completed: false },
                import_catalog: { completed: false },
                invite_team: { completed: false },
              },
            },
          },
        },
      },
    },
  });
}

async function handleOrgUpdated(data: Record<string, unknown>) {
  const orgId = data.id as string | undefined;
  if (!orgId) return; // malformed payload
  const name = data.name as string | undefined;
  if (!name) return;

  await prisma.shop.updateMany({
    where: { clerkOrgId: orgId },
    data: { name },
  });
}

async function handleMembershipCreated(data: Record<string, unknown>) {
  await upsertMember(data, "created");
}

async function handleMembershipUpdated(data: Record<string, unknown>) {
  await upsertMember(data, "updated");
}

async function upsertMember(
  data: Record<string, unknown>,
  _event: "created" | "updated",
) {
  const org = data.organization as Record<string, unknown> | undefined;
  const publicUserData = data.public_user_data as Record<string, unknown> | undefined;
  if (!org || !publicUserData) return;

  const orgId = org.id as string | undefined;
  const clerkUserId = publicUserData.user_id as string | undefined;
  if (!orgId || !clerkUserId) return; // malformed payload — skip
  const role = data.role as string | undefined;
  const email = (publicUserData.identifier as string | undefined) ?? "";
  const firstName = (publicUserData.first_name as string | undefined) ?? "";
  const lastName = (publicUserData.last_name as string | undefined) ?? "";
  const name = `${firstName} ${lastName}`.trim() || email;

  const shop = await prisma.shop.findUnique({ where: { clerkOrgId: orgId } });
  if (!shop) return; // org not yet provisioned

  await prisma.user.upsert({
    where: { clerkUserId },
    update: { role: clerkRoleToInternal(role) },
    create: {
      shopId: shop.id,
      clerkUserId,
      email,
      name,
      role: clerkRoleToInternal(role),
    },
  });
}

async function handleMembershipDeleted(data: Record<string, unknown>) {
  const publicUserData = data.public_user_data as Record<string, unknown> | undefined;
  if (!publicUserData) return;
  const clerkUserId = publicUserData.user_id as string | undefined;
  if (!clerkUserId) return; // malformed payload
  // Soft-delete: just remove from our DB. The user can still sign in to Clerk
  // but won't be able to access any shop (no Shop resolves for their JWT).
  await prisma.user.deleteMany({ where: { clerkUserId } });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function uniqueSlug(base: string): Promise<string> {
  let candidate = base;
  let counter = 0;
  while (await prisma.shop.findUnique({ where: { slug: candidate } })) {
    counter += 1;
    candidate = `${base}-${counter}`;
  }
  return candidate;
}
