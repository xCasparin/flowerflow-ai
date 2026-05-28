/**
 * Demo seed — populates the database with the same demo content the
 * frontend's mock-data.ts has been serving. This keeps screenshots
 * and the dashboard preview credible after we swap the API in.
 *
 * Idempotent: re-running wipes the demo shop's data and re-inserts it
 * (real customer data on other shops is untouched).
 *
 * Run: `npm run db:seed` (or `npm run db:reset` to also drop + migrate).
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SHOP_SLUG = "bloom-and-petal";

// All prices are in CENTS to match the API contract.
const products = [
  { name: "Romantic Rose Bouquet", category: "Roses", priceCents: 9000, stock: 12, soldCount: 234, status: "ACTIVE" as const, emoji: "🌹" },
  { name: "Classic Red Dozen", category: "Roses", priceCents: 4500, stock: 28, soldCount: 412, status: "ACTIVE" as const, emoji: "🌹" },
  { name: "Long Stem Premium", category: "Roses", priceCents: 7500, stock: 8, soldCount: 178, status: "ACTIVE" as const, emoji: "🥀" },
  { name: "Sunflower Delight", category: "Sunflowers", priceCents: 5500, stock: 15, soldCount: 289, status: "ACTIVE" as const, emoji: "🌻" },
  { name: "Pastel Love Mix", category: "Mixed", priceCents: 4800, stock: 22, soldCount: 356, status: "ACTIVE" as const, emoji: "🌸" },
  { name: "Birthday Mix Bouquet", category: "Mixed", priceCents: 6500, stock: 18, soldCount: 445, status: "ACTIVE" as const, emoji: "💐" },
  { name: "Sweet Surprise", category: "Mixed", priceCents: 4900, stock: 0, soldCount: 167, status: "OUT_OF_STOCK" as const, emoji: "🌷" },
  { name: "White Orchid Elegance", category: "Orchids", priceCents: 11000, stock: 5, soldCount: 89, status: "ACTIVE" as const, emoji: "🌺" },
  { name: "Lavender Dreams", category: "Lavender", priceCents: 6000, stock: 20, soldCount: 198, status: "ACTIVE" as const, emoji: "💜" },
  { name: "Wedding Grand Arch", category: "Wedding", priceCents: 48000, stock: 3, soldCount: 22, status: "ACTIVE" as const, emoji: "👰" },
  { name: "Premium Rose Dozen", category: "Roses", priceCents: 7500, stock: 14, soldCount: 156, status: "ACTIVE" as const, emoji: "🌹" },
  { name: "Wedding Arrangement", category: "Wedding", priceCents: 34000, stock: 4, soldCount: 18, status: "ACTIVE" as const, emoji: "💒" },
  { name: "Classic White Lily", category: "Lilies", priceCents: 6000, stock: 11, soldCount: 92, status: "ACTIVE" as const, emoji: "🤍" },
  { name: "Anniversary Special", category: "Mixed", priceCents: 12000, stock: 7, soldCount: 64, status: "ACTIVE" as const, emoji: "💖" },
];

const customers = [
  { name: "Sarah Mitchell", phone: "+1-555-0101", email: "sarah.m@example.com" },
  { name: "James Kowalski", phone: "+1-555-0102", email: "james.k@example.com" },
  { name: "Maria Garcia", phone: "+1-555-0103", email: "maria.g@example.com" },
  { name: "Tom Anderson", phone: "+1-555-0104", email: "tom.a@example.com" },
  { name: "Lisa Robertson", phone: "+1-555-0105", email: "lisa.r@example.com" },
  { name: "Emma Thompson", phone: "+1-555-0106", email: "emma.t@example.com" },
  { name: "Carlos Rivera", phone: "+1-555-0107", email: "carlos.r@example.com" },
  { name: "Rachel Kim", phone: "+1-555-0108", email: "rachel.k@example.com" },
];

// Matches the orders array from the web app's mock-data.ts, but normalised
// to reference real Customer + Product rows by name.
const orderTemplates = [
  { ref: "ORD-4821", customer: "Sarah Mitchell",  product: "Romantic Rose Bouquet", status: "DELIVERED",  channel: "AI",    address: "123 Oak St, Miami",   minutesAgo: 90 },
  { ref: "ORD-4820", customer: "James Kowalski",  product: "Premium Rose Dozen",    status: "PENDING",    channel: "AI",    address: "456 Maple Ave, Miami", minutesAgo: 96 },
  { ref: "ORD-4819", customer: "Maria Garcia",    product: "Sunflower Delight",     status: "PROCESSING", channel: "AI",    address: "789 Pine Rd, Miami",   minutesAgo: 112 },
  { ref: "ORD-4818", customer: "Tom Anderson",    product: "Wedding Arrangement",   status: "DELIVERED",  channel: "STAFF", address: "321 Elm Blvd, Miami",  minutesAgo: 134 },
  { ref: "ORD-4817", customer: "Lisa Robertson",  product: "Birthday Mix Bouquet",  status: "DELIVERED",  channel: "AI",    address: "654 Cedar Ln, Miami",  minutesAgo: 169 },
  { ref: "ORD-4816", customer: "Emma Thompson",   product: "Pastel Love Mix",       status: "PENDING",    channel: "AI",    address: "987 Birch St, Miami",  minutesAgo: 194 },
  { ref: "ORD-4815", customer: "Carlos Rivera",   product: "Classic White Lily",    status: "PROCESSING", channel: "AI",    address: "246 Willow Way, Miami", minutesAgo: 239 },
  { ref: "ORD-4814", customer: "Rachel Kim",      product: "Anniversary Special",   status: "DELIVERED",  channel: "STAFF", address: "135 Aspen Dr, Miami",  minutesAgo: 264 },
] as const;

const deliveryTemplates = [
  { orderRef: "ORD-4821", ref: "DEL-821", driver: "Carlos V.", status: "OUT_FOR_DELIVERY", offsetMinutes: 60 },
  { orderRef: "ORD-4820", ref: "DEL-820", driver: "Ana P.",    status: "SCHEDULED",        offsetMinutes: 120 },
  { orderRef: "ORD-4819", ref: "DEL-819", driver: "Carlos V.", status: "SCHEDULED",        offsetMinutes: 180 },
  { orderRef: "ORD-4818", ref: "DEL-818", driver: "Marco L.",  status: "DELIVERED",        offsetMinutes: -60 },
  { orderRef: "ORD-4817", ref: "DEL-817", driver: "Ana P.",    status: "DELIVERED",        offsetMinutes: -90 },
] as const;

const conversationTemplates: Array<{
  customer: string;
  status: "ACTIVE" | "RESOLVED" | "ESCALATED";
  channel: "AI" | "STAFF";
  unread: number;
  messages: Array<{ role: "CUSTOMER" | "AI" | "STAFF"; body: string }>;
}> = [
  {
    customer: "Sarah Mitchell",
    status: "RESOLVED",
    channel: "AI",
    unread: 0,
    messages: [
      { role: "CUSTOMER", body: "Hi, do you have roses for today?" },
      { role: "AI", body: "Hi Sarah! 🌹 Yes, we have beautiful fresh roses today:\n• Classic Red Dozen — $45\n• Long Stem Premium — $75\n• Romantic Bouquet — $90\n\nWhich one catches your eye?" },
      { role: "CUSTOMER", body: "I'll take the Romantic Bouquet! Can you deliver?" },
      { role: "AI", body: "Wonderful choice! 💐 We can deliver by 5PM today.\n\n✅ Order confirmed: Romantic Bouquet — $90\n🚚 Same-day delivery\n\nWhat's the delivery address?" },
      { role: "CUSTOMER", body: "123 Oak Street please" },
      { role: "AI", body: "Perfect! Your order is confirmed 🎉\n\nOrder #ORD-4821\n📍 123 Oak Street\n⏱️ Delivery by 5:00 PM\n💳 Payment link sent to your WhatsApp\n\nThank you, Sarah! We'll keep you updated." },
    ],
  },
  {
    customer: "James Kowalski",
    status: "ACTIVE",
    channel: "AI",
    unread: 2,
    messages: [
      { role: "CUSTOMER", body: "I need something romantic under $50" },
      { role: "AI", body: "How romantic! 💕 Here are our best picks under $50:\n\n🌹 Classic Rose Dozen — $45\n🌸 Pastel Love Mix — $48\n💐 Sweet Surprise Bouquet — $49\n\nShall I add a free handwritten card? 🎁" },
      { role: "CUSTOMER", body: "Yes please! The pastel mix sounds perfect" },
      { role: "AI", body: "Lovely! 🌸 Adding the Pastel Love Mix with a handwritten card.\n\nTo complete your order I'll need:\n1. Your delivery address\n2. Message for the card\n\nWhat would you like it to say?" },
    ],
  },
  {
    customer: "Maria Garcia",
    status: "ACTIVE",
    channel: "AI",
    unread: 1,
    messages: [
      { role: "CUSTOMER", body: "Can you deliver today?" },
      { role: "AI", body: "Yes! We offer same-day delivery until 6 PM 🚚\n\nDelivery fee: $8 (free on orders over $80)\n📍 Within 15 miles of our shop\n⏱️ 2–4 hour delivery window\n\nWhat would you like to order?" },
      { role: "CUSTOMER", body: "A sunflower bouquet please" },
      { role: "AI", body: "Great choice! ☀️ Our Sunflower Delight is $55 and absolutely stunning.\n\nI'll need your delivery address to confirm availability in your area — what's the address?" },
    ],
  },
  {
    customer: "Tom Anderson",
    status: "ESCALATED",
    channel: "STAFF",
    unread: 0,
    messages: [
      { role: "CUSTOMER", body: "I'd like to discuss wedding flowers" },
      { role: "AI", body: "Congratulations! 💒 Wedding consultations are handled personally by our floral designer. Let me connect you with our wedding specialist — they'll reach out shortly." },
      { role: "STAFF", body: "Hi Tom! This is Elena, our wedding designer. So happy to help — when's the big day?" },
    ],
  },
];

const settingsBlob = {
  businessHours: {
    monday: { open: "09:00", close: "19:00" },
    tuesday: { open: "09:00", close: "19:00" },
    wednesday: { open: "09:00", close: "19:00" },
    thursday: { open: "09:00", close: "19:00" },
    friday: { open: "09:00", close: "20:00" },
    saturday: { open: "10:00", close: "18:00" },
    sunday: { open: null, close: null },
  },
  ai: {
    enabled: true,
    handoffKeywords: ["wedding", "funeral", "complaint", "refund"],
    autoReplyDelaySeconds: 0,
  },
  delivery: {
    radiusMiles: 15,
    freeDeliveryThresholdCents: 8000,
    standardFeeCents: 800,
  },
  notifications: { email: true, whatsapp: true, sms: false },
};

async function main() {
  console.log("🌱 Seeding FlowerFlow demo data...");

  // --- Shop --------------------------------------------------------
  const shop = await prisma.shop.upsert({
    where: { slug: SHOP_SLUG },
    update: { name: "Bloom & Petal" },
    create: {
      slug: SHOP_SLUG,
      name: "Bloom & Petal",
      email: "hello@bloomandpetal.demo",
      phone: "+1-555-0100",
      timezone: "America/New_York",
      currency: "USD",
    },
  });
  console.log(`  ✓ Shop:        ${shop.name} (${shop.id})`);

  // --- Wipe child data so the seed is idempotent ------------------
  // Order matters: deepest leaves first.
  await prisma.message.deleteMany({ where: { conversation: { shopId: shop.id } } });
  await prisma.conversation.deleteMany({ where: { shopId: shop.id } });
  await prisma.delivery.deleteMany({ where: { shopId: shop.id } });
  await prisma.orderItem.deleteMany({ where: { order: { shopId: shop.id } } });
  await prisma.order.deleteMany({ where: { shopId: shop.id } });
  await prisma.product.deleteMany({ where: { shopId: shop.id } });
  await prisma.customer.deleteMany({ where: { shopId: shop.id } });
  await prisma.user.deleteMany({ where: { shopId: shop.id } });

  // --- Users -------------------------------------------------------
  await prisma.user.createMany({
    data: [
      { shopId: shop.id, email: "owner@bloomandpetal.demo", name: "Elena Ross", role: "OWNER" },
      { shopId: shop.id, email: "staff@bloomandpetal.demo", name: "Marco L.", role: "STAFF" },
    ],
  });
  console.log("  ✓ Users:       2");

  // --- Products ----------------------------------------------------
  await prisma.product.createMany({
    data: products.map((p) => ({ ...p, shopId: shop.id })),
  });
  const productRows = await prisma.product.findMany({ where: { shopId: shop.id } });
  const productByName = new Map(productRows.map((p) => [p.name, p]));
  console.log(`  ✓ Products:    ${productRows.length}`);

  // --- Customers ---------------------------------------------------
  await prisma.customer.createMany({
    data: customers.map((c) => ({ ...c, shopId: shop.id })),
  });
  const customerRows = await prisma.customer.findMany({ where: { shopId: shop.id } });
  const customerByName = new Map(customerRows.map((c) => [c.name, c]));
  console.log(`  ✓ Customers:   ${customerRows.length}`);

  // --- Orders + items ---------------------------------------------
  const now = Date.now();
  for (const tpl of orderTemplates) {
    const customer = customerByName.get(tpl.customer);
    const product = productByName.get(tpl.product);
    if (!customer || !product) {
      throw new Error(`Missing fixture: ${tpl.customer} / ${tpl.product}`);
    }
    await prisma.order.create({
      data: {
        shopId: shop.id,
        customerId: customer.id,
        reference: tpl.ref,
        status: tpl.status,
        channel: tpl.channel,
        amountCents: product.priceCents,
        address: tpl.address,
        placedAt: new Date(now - tpl.minutesAgo * 60_000),
        items: {
          create: [
            {
              productId: product.id,
              productName: product.name,
              quantity: 1,
              unitPriceCents: product.priceCents,
              subtotalCents: product.priceCents,
            },
          ],
        },
      },
    });
  }
  console.log(`  ✓ Orders:      ${orderTemplates.length}`);

  // --- Deliveries --------------------------------------------------
  for (const tpl of deliveryTemplates) {
    const order = await prisma.order.findFirst({
      where: { shopId: shop.id, reference: tpl.orderRef },
    });
    if (!order) throw new Error(`Order ${tpl.orderRef} missing for delivery seed`);
    await prisma.delivery.create({
      data: {
        shopId: shop.id,
        orderId: order.id,
        reference: tpl.ref,
        driverName: tpl.driver,
        address: order.address ?? "",
        status: tpl.status,
        scheduledFor: new Date(now + tpl.offsetMinutes * 60_000),
        deliveredAt:
          tpl.status === "DELIVERED"
            ? new Date(now + tpl.offsetMinutes * 60_000)
            : null,
      },
    });
  }
  console.log(`  ✓ Deliveries:  ${deliveryTemplates.length}`);

  // --- Conversations + messages -----------------------------------
  for (const tpl of conversationTemplates) {
    const customer = customerByName.get(tpl.customer);
    if (!customer) throw new Error(`Customer ${tpl.customer} missing`);

    const conv = await prisma.conversation.create({
      data: {
        shopId: shop.id,
        customerId: customer.id,
        channel: tpl.channel,
        status: tpl.status,
        unreadCount: tpl.unread,
        lastMessageAt: new Date(),
        lastMessagePreview: tpl.messages.at(-1)?.body.slice(0, 160) ?? null,
      },
    });

    // Space messages ~2 min apart so they sort cleanly.
    const start = now - tpl.messages.length * 2 * 60_000;
    await prisma.message.createMany({
      data: tpl.messages.map((m, i) => ({
        conversationId: conv.id,
        role: m.role,
        body: m.body,
        sentAt: new Date(start + i * 2 * 60_000),
      })),
    });
  }
  console.log(`  ✓ Conversations: ${conversationTemplates.length}`);

  // --- Settings ----------------------------------------------------
  await prisma.settings.upsert({
    where: { shopId: shop.id },
    update: { data: settingsBlob },
    create: { shopId: shop.id, data: settingsBlob },
  });
  console.log("  ✓ Settings:    1");

  // --- Sample bookings (separate from the shop) -------------------
  await prisma.booking.deleteMany({});
  await prisma.booking.createMany({
    data: [
      {
        name: "Olivia Park",
        email: "olivia@petalboutique.com",
        company: "Petal Boutique",
        topic: "Add AI to my existing WhatsApp",
        status: "REQUESTED",
      },
      {
        name: "Daniel Suarez",
        email: "daniel@floralsuarez.mx",
        company: "Floral Suarez",
        topic: "Demo for 3 store franchise",
        status: "CONFIRMED",
        scheduledFor: new Date(now + 2 * 24 * 60 * 60_000),
      },
    ],
  });
  console.log("  ✓ Bookings:    2");

  console.log("\n✨ Done!\n");
  console.log(`Demo shop ID: ${shop.id}`);
  console.log(`Demo shop slug: ${shop.slug}`);
  console.log(`Set NEXT_PUBLIC_DEMO_SHOP_ID=${shop.id} in flowerflow-web/.env.local\n`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
