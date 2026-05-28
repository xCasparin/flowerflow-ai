/**
 * Entity DTOs — the wire-format shape of every resource.
 * These are deliberately NOT auto-generated from Prisma because the
 * DB model and the API contract should evolve independently.
 */
import { z } from "zod";

// --- Enums (mirror schema.prisma) ----------------------------------
export const OrderStatusEnum = z.enum([
  "PENDING",
  "PROCESSING",
  "DELIVERED",
  "CANCELLED",
]);
export const ChannelEnum = z.enum(["AI", "STAFF"]);
export const ConversationStatusEnum = z.enum([
  "ACTIVE",
  "RESOLVED",
  "ESCALATED",
]);
export const MessageRoleEnum = z.enum(["CUSTOMER", "AI", "STAFF", "SYSTEM"]);
export const DeliveryStatusEnum = z.enum([
  "SCHEDULED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
]);
export const ProductStatusEnum = z.enum([
  "ACTIVE",
  "OUT_OF_STOCK",
  "ARCHIVED",
]);
export const BookingStatusEnum = z.enum([
  "REQUESTED",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
]);
export const UserRoleEnum = z.enum(["OWNER", "STAFF", "VIEWER", "ADMIN"]);

// --- Shop ----------------------------------------------------------
export const Shop = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  email: z.string().email(),
  phone: z.string().nullable(),
  timezone: z.string(),
  currency: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// --- User ----------------------------------------------------------
export const User = z.object({
  id: z.string(),
  shopId: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: UserRoleEnum,
  createdAt: z.string().datetime(),
});

// --- Customer ------------------------------------------------------
export const Customer = z.object({
  id: z.string(),
  shopId: z.string(),
  name: z.string(),
  email: z.string().email().nullable(),
  phone: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: z.string().datetime(),
});

// --- Product -------------------------------------------------------
export const Product = z.object({
  id: z.string(),
  shopId: z.string(),
  name: z.string(),
  category: z.string(),
  priceCents: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative(),
  soldCount: z.number().int().nonnegative(),
  status: ProductStatusEnum,
  emoji: z.string().nullable(),
  description: z.string().nullable(),
  imageUrl: z.string().url().nullable(),
  createdAt: z.string().datetime(),
});

export const ProductCreate = Product.pick({
  name: true,
  category: true,
  priceCents: true,
  stock: true,
  status: true,
  emoji: true,
  description: true,
  imageUrl: true,
}).partial({
  stock: true,
  status: true,
  emoji: true,
  description: true,
  imageUrl: true,
});

export const ProductUpdate = ProductCreate.partial();

// --- Order ---------------------------------------------------------
export const OrderItem = z.object({
  id: z.string(),
  productId: z.string(),
  productName: z.string(),
  quantity: z.number().int().positive(),
  unitPriceCents: z.number().int().nonnegative(),
  subtotalCents: z.number().int().nonnegative(),
});

export const Order = z.object({
  id: z.string(),
  shopId: z.string(),
  reference: z.string(),
  customerId: z.string(),
  customerName: z.string(),
  status: OrderStatusEnum,
  channel: ChannelEnum,
  amountCents: z.number().int().nonnegative(),
  address: z.string().nullable(),
  notes: z.string().nullable(),
  placedAt: z.string().datetime(),
  items: z.array(OrderItem),
});

export const OrderCreate = z.object({
  customerId: z.string(),
  status: OrderStatusEnum.optional(),
  channel: ChannelEnum.optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().positive().default(1),
      }),
    )
    .min(1),
});

// --- Conversation / Message ---------------------------------------
export const Message = z.object({
  id: z.string(),
  conversationId: z.string(),
  role: MessageRoleEnum,
  body: z.string(),
  sentAt: z.string().datetime(),
});

export const Conversation = z.object({
  id: z.string(),
  shopId: z.string(),
  customerId: z.string(),
  customerName: z.string(),
  channel: ChannelEnum,
  status: ConversationStatusEnum,
  unreadCount: z.number().int().nonnegative(),
  lastMessageAt: z.string().datetime(),
  lastMessagePreview: z.string().nullable(),
});

export const MessageCreate = z.object({
  role: MessageRoleEnum,
  body: z.string().min(1).max(10_000),
});

// --- Delivery ------------------------------------------------------
export const Delivery = z.object({
  id: z.string(),
  shopId: z.string(),
  orderId: z.string(),
  reference: z.string(),
  driverName: z.string().nullable(),
  address: z.string(),
  status: DeliveryStatusEnum,
  scheduledFor: z.string().datetime().nullable(),
  deliveredAt: z.string().datetime().nullable(),
  notes: z.string().nullable(),
  // Convenience joined fields
  customerName: z.string(),
  productSummary: z.string(),
  amountCents: z.number().int().nonnegative(),
});

export const DeliveryUpdate = z.object({
  status: DeliveryStatusEnum.optional(),
  driverName: z.string().nullable().optional(),
  scheduledFor: z.string().datetime().nullable().optional(),
  notes: z.string().nullable().optional(),
});

// --- Booking -------------------------------------------------------
export const Booking = z.object({
  id: z.string(),
  shopId: z.string().nullable(),
  name: z.string(),
  email: z.string().email(),
  company: z.string().nullable(),
  topic: z.string().nullable(),
  message: z.string().nullable(),
  status: BookingStatusEnum,
  scheduledFor: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

export const BookingCreate = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  company: z.string().max(200).optional(),
  topic: z.string().max(500).optional(),
  message: z.string().max(2000).optional(),
  /**
   * Honeypot — bots fill this. Must be empty/undefined to pass.
   * The API rejects with 400 if non-empty, deliberately mimicking
   * a generic validation error so bots can't tune around it.
   */
  website: z.string().max(0).optional().or(z.literal("")),
});

// --- Settings ------------------------------------------------------
export const Settings = z.object({
  shopId: z.string(),
  data: z.record(z.string(), z.unknown()),
  updatedAt: z.string().datetime(),
});

export const SettingsUpdate = z.object({
  data: z.record(z.string(), z.unknown()),
});

// --- Overview / KPIs (dashboard home page) -------------------------
export const OverviewKpis = z.object({
  ordersToday: z.number().int().nonnegative(),
  revenueTodayCents: z.number().int().nonnegative(),
  aiHandledPct: z.number().min(0).max(100),
  avgResponseSeconds: z.number().nonnegative(),
  pendingOrders: z.number().int().nonnegative(),
  revenueByMonth: z.array(
    z.object({
      month: z.string(),
      revenueCents: z.number().int().nonnegative(),
      orders: z.number().int().nonnegative(),
    }),
  ),
  weeklyConversations: z.array(
    z.object({
      day: z.string(),
      ai: z.number().int().nonnegative(),
      human: z.number().int().nonnegative(),
    }),
  ),
  topProducts: z.array(
    z.object({
      name: z.string(),
      pct: z.number().min(0).max(100),
    }),
  ),
});
