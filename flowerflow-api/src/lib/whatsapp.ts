/**
 * Meta WhatsApp Cloud API client.
 *
 * Handles outbound messaging (send text, mark as read) and inbound
 * webhook signature verification. Uses the v21.0 Graph API.
 *
 * Required env vars (production):
 *   WHATSAPP_API_TOKEN  — Permanent system user token from Meta Business Manager
 *   WHATSAPP_APP_SECRET — App secret for X-Hub-Signature-256 verification
 *
 * Meta docs:
 *   https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-messages
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env.js";

const WA_BASE = "https://graph.facebook.com/v21.0";

// ---------------------------------------------------------------------------
// Outbound
// ---------------------------------------------------------------------------

/**
 * Send a plain-text message to a customer's WhatsApp number.
 *
 * @param phoneNumberId  Our WhatsApp phone number ID (from Meta Business Manager)
 * @param to             Recipient phone in E.164 format, e.g. "15305551234"
 * @param text           Message body (max 4096 chars per Meta spec)
 */
export async function sendWhatsAppMessage(
  phoneNumberId: string,
  to: string,
  text: string,
): Promise<void> {
  if (!env.WHATSAPP_API_TOKEN) {
    // Dev: log the message instead of calling the API so the server works
    // without Meta credentials during local development.
    console.log(`[WhatsApp DEV] → ${to}: ${text}`);
    return;
  }

  const res = await fetch(`${WA_BASE}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.WHATSAPP_API_TOKEN}`,
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: { preview_url: false, body: text },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "(no body)");
    throw new Error(`WhatsApp send failed [${res.status}]: ${body}`);
  }
}

/**
 * Mark an incoming message as "read" (shows double blue ticks to the customer).
 * Non-fatal — failure is logged but never bubbles up.
 */
export async function markAsRead(
  phoneNumberId: string,
  messageId: string,
): Promise<void> {
  if (!env.WHATSAPP_API_TOKEN) return; // dev: no-op

  await fetch(`${WA_BASE}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.WHATSAPP_API_TOKEN}`,
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      status: "read",
      message_id: messageId,
    }),
  }).catch((err: unknown) => {
    console.warn("[WhatsApp] markAsRead failed (non-fatal):", err);
  });
}

// ---------------------------------------------------------------------------
// Inbound verification
// ---------------------------------------------------------------------------

/**
 * Verify the X-Hub-Signature-256 header on incoming webhook POSTs.
 *
 * Meta signs the raw request body with HMAC-SHA256 using the App Secret.
 * We use a timing-safe comparison to prevent side-channel attacks.
 *
 * Returns true if the signature is valid (or if WHATSAPP_APP_SECRET is
 * not configured in dev).
 */
export function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | undefined,
): boolean {
  if (!env.WHATSAPP_APP_SECRET) {
    // Skip verification in dev if the secret isn't configured.
    return true;
  }
  if (!signatureHeader?.startsWith("sha256=")) return false;

  const incoming = Buffer.from(signatureHeader.slice(7), "hex");
  const expected = Buffer.from(
    createHmac("sha256", env.WHATSAPP_APP_SECRET).update(rawBody).digest("hex"),
    "hex",
  );

  // Lengths must match before timingSafeEqual (it throws if they differ).
  if (incoming.length !== expected.length) return false;
  return timingSafeEqual(incoming, expected);
}

// ---------------------------------------------------------------------------
// Payload types
// ---------------------------------------------------------------------------

/** Parsed representation of a single inbound WhatsApp text message. */
export interface InboundMessage {
  /** Our WhatsApp phone number ID that received the message. */
  phoneNumberId: string;
  /** Sender's phone number (E.164 without "+", e.g. "15305551234"). */
  from: string;
  /** Sender's display name from their WhatsApp profile. */
  senderName: string;
  /** WhatsApp message ID (wamid.xxx) — used for markAsRead. */
  messageId: string;
  /** Message text. Only populated for type === "text". */
  text: string;
  /** Message type. We only process "text"; others are acknowledged but skipped. */
  type: string;
}

/**
 * Extract the first inbound text message from a Meta webhook payload.
 * Returns null if the payload contains no processable message (e.g. status
 * updates, unsupported message types).
 */
export function extractInboundMessage(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: any,
): InboundMessage | null {
  try {
    const entry = payload?.entry?.[0];
    const change = entry?.changes?.[0];
    if (change?.field !== "messages") return null;

    const value = change.value;
    const message = value?.messages?.[0];
    if (!message) return null; // status update or other non-message event

    return {
      phoneNumberId: value.metadata?.phone_number_id ?? "",
      from: message.from ?? "",
      senderName: value.contacts?.[0]?.profile?.name ?? "Customer",
      messageId: message.id ?? "",
      text: message.text?.body ?? "",
      type: message.type ?? "unknown",
    };
  } catch {
    return null;
  }
}
