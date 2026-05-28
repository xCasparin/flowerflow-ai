/**
 * FlowerFlow AI Conversation Engine — powered by Groq + Llama 3.3 70B.
 *
 * Groq provides a completely FREE tier (14,400 requests/day) and is the
 * fastest inference provider available — typical response time is 300–800ms,
 * well within WhatsApp's 20s webhook window.
 *
 * Get a free API key at: https://console.groq.com → API Keys (no credit card)
 *
 * This module is the brain of the product. Given a shop ID, a conversation
 * ID, and the latest customer message, it:
 *
 *   1. Loads the shop's live product catalog from the DB
 *   2. Loads recent conversation history (last 20 messages)
 *   3. Builds a context-rich system prompt
 *   4. Calls Groq's OpenAI-compatible API
 *   5. Parses the response for structured actions (order creation, escalation)
 *   6. Returns clean customer-facing text + optional action payloads
 *
 * ORDERING PROTOCOL
 * ─────────────────
 * When the model has collected product, quantity, and delivery address, it
 * appends a hidden JSON tag to its response:
 *
 *   <order>{"productId":"…","productName":"…","quantity":1,"address":"…"}</order>
 *
 * The webhook handler strips this tag, creates the DB order, and sends only
 * the clean text to the customer.
 *
 * ESCALATION PROTOCOL
 * ───────────────────
 * For complex cases (weddings, complaints, bulk) the model appends <escalate/>
 * and the webhook handler sets conversation.status = ESCALATED so a human
 * can pick it up from the dashboard.
 */
import OpenAI from "openai";
import { prisma } from "./prisma.js";
import { env } from "./env.js";

// Groq exposes an OpenAI-compatible API — we just point the SDK at their base URL.
const client = new OpenAI({
  apiKey: env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

/** How many past messages to include in the model's context window. */
const MAX_HISTORY_MESSAGES = 20;

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** The structured result from a single AI turn. */
export interface AiReply {
  /** Clean text to send to the customer (all protocol tags stripped). */
  text: string;
  /**
   * Populated when the model has confirmed an order. The webhook handler
   * should create an Order + OrderItem in the DB before replying.
   */
  order?: {
    productId: string;
    productName: string;
    quantity: number;
    address: string;
  };
  /** True when the model signals human takeover is needed. */
  escalate: boolean;
}

/**
 * Generate the AI reply for one customer message turn.
 *
 * @param shopId          ID of the shop handling this conversation
 * @param conversationId  ID of the Conversation (for history lookup)
 * @param customerMessage The raw text the customer just sent
 */
export async function generateAiReply(
  shopId: string,
  conversationId: string,
  customerMessage: string,
): Promise<AiReply> {
  // 1. Load shop info + active catalog concurrently
  const [shop, products] = await Promise.all([
    prisma.shop.findUnique({
      where: { id: shopId },
      select: { name: true, currency: true },
    }),
    prisma.product.findMany({
      where: { shopId, status: { in: ["ACTIVE", "OUT_OF_STOCK"] } },
      select: {
        id: true,
        name: true,
        priceCents: true,
        category: true,
        description: true,
        stock: true,
        emoji: true,
        status: true,
      },
      orderBy: [{ category: "asc" }, { priceCents: "asc" }],
    }),
  ]);

  if (!shop) throw new Error(`Shop ${shopId} not found`);

  // 2. Format catalog for the system prompt
  const catalogText = formatCatalog(products, shop.currency);

  // 3. Load recent conversation history (excluding the current message — not saved yet)
  const history = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { sentAt: "asc" },
    take: MAX_HISTORY_MESSAGES,
    select: { role: true, body: true },
  });

  // 4. Convert history to OpenAI chat format
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = history
    .filter((m) => m.role === "CUSTOMER" || m.role === "AI")
    .map((m) => ({
      role: (m.role === "CUSTOMER" ? "user" : "assistant") as "user" | "assistant",
      content: m.body,
    }));

  // Append the current customer message
  messages.push({ role: "user", content: customerMessage });

  // 5. Call Groq
  const response = await client.chat.completions.create({
    model: env.GROQ_MODEL,
    max_tokens: 1024,
    temperature: 0.7,
    messages: [
      { role: "system", content: buildSystemPrompt(shop.name, catalogText) },
      ...messages,
    ],
  });

  const rawText = response.choices[0]?.message?.content ?? "";

  // 6. Parse and return
  return parseAiResponse(rawText);
}

// ---------------------------------------------------------------------------
// System prompt
// ---------------------------------------------------------------------------

function buildSystemPrompt(shopName: string, catalogText: string): string {
  return `You are FlowerFlow AI, the 24/7 WhatsApp sales assistant for ${shopName}.

Your job: help customers browse flowers, answer questions, and take orders for delivery. You're warm, professional, and enthusiastic about flowers. You never make up products or prices.

==== CURRENT CATALOG ====
${catalogText}

==== SHOP DETAILS ====
Shop: ${shopName}
Delivery: Same-day until 6 PM · Fee $8 (free on orders over $80) · Within 15 miles
Payments: Secure link sent after order is confirmed

==== RESPONSE STYLE ====
- This is WhatsApp — keep replies SHORT (2–5 sentences max, no walls of text)
- Use 1–2 relevant emojis per message
- Always show the price before asking for delivery details
- Never offer products not listed in the catalog above

==== ORDERING PROTOCOL ====
When a customer confirms they want to buy AND you have collected:
  ✓ Which product (must be from the catalog, use the exact ID shown)
  ✓ Quantity (default 1 if not specified)
  ✓ Full delivery address

Write your warm confirmation message to the customer, then on a new line append EXACTLY:
<order>{"productId":"PRODUCT_ID","productName":"EXACT_NAME","quantity":1,"address":"FULL ADDRESS"}</order>

For OUT_OF_STOCK items: apologise and suggest the closest in-stock alternative.

==== ESCALATION PROTOCOL ====
For weddings, events, bulk orders (5+ items), complaints, or anything requiring specialist attention:
Tell the customer a specialist will contact them shortly, then on a new line append EXACTLY:
<escalate/>

These tags are stripped before the customer sees the message — never mention them.`;
}

// ---------------------------------------------------------------------------
// Catalog formatter
// ---------------------------------------------------------------------------

type ProductRow = {
  id: string;
  name: string;
  priceCents: number;
  category: string;
  description: string | null;
  stock: number;
  emoji: string | null;
  status: string;
};

function formatCatalog(products: ProductRow[], currency: string): string {
  if (products.length === 0) return "No products currently available.";

  // Group by category for readability in the prompt
  const byCategory = new Map<string, ProductRow[]>();
  for (const p of products) {
    const list = byCategory.get(p.category) ?? [];
    list.push(p);
    byCategory.set(p.category, list);
  }

  const symbol = currency === "USD" ? "$" : currency + " ";
  const lines: string[] = [];

  for (const [category, items] of byCategory) {
    lines.push(`\n[${category}]`);
    for (const p of items) {
      const price = `${symbol}${(p.priceCents / 100).toFixed(2)}`;
      const stockNote =
        p.status === "OUT_OF_STOCK"
          ? " ⚠️ OUT OF STOCK"
          : p.stock < 5
            ? ` (only ${p.stock} left)`
            : "";
      const desc = p.description ? ` — ${p.description}` : "";
      lines.push(
        `  ${p.emoji ?? "🌸"} ${p.name} · ${price}${stockNote}${desc} [id:${p.id}]`,
      );
    }
  }

  return lines.join("\n").trim();
}

// ---------------------------------------------------------------------------
// Response parser
// ---------------------------------------------------------------------------

/**
 * Strip protocol tags from the model's response and extract structured actions.
 * The customer-facing text is clean; tags are returned as structured data.
 */
function parseAiResponse(raw: string): AiReply {
  let text = raw;
  let order: AiReply["order"] | undefined;
  let escalate = false;

  // Extract <order>…</order>
  const orderMatch = text.match(/<order>([\s\S]*?)<\/order>/);
  if (orderMatch) {
    try {
      const rawJson = orderMatch[1] ?? "";
      const parsed = JSON.parse(rawJson.trim()) as {
        productId?: string;
        productName?: string;
        quantity?: number;
        address?: string;
      };
      if (parsed.productId && parsed.productName && parsed.address) {
        order = {
          productId: parsed.productId as string,
          productName: parsed.productName as string,
          quantity: parsed.quantity ?? 1,
          address: parsed.address as string,
        };
      }
    } catch {
      // Malformed JSON — ignore the order, still deliver the message
      console.warn("[AI] Failed to parse <order> tag:", orderMatch[1]);
    }
    text = text.replace(/<order>[\s\S]*?<\/order>/, "").trim();
  }

  // Extract <escalate/>
  if (text.includes("<escalate/>")) {
    escalate = true;
    text = text.replace(/<escalate\/>/g, "").trim();
  }

  return { text, order, escalate };
}
