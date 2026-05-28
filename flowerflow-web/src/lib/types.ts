/**
 * Shared types for FlowerFlow AI dashboard mock data.
 * These mirror the eventual API contracts; replace with generated types
 * (e.g. from OpenAPI / Prisma) once a real backend is wired up.
 */

export type OrderStatus =
  | "delivered"
  | "pending"
  | "processing"
  | "out_of_stock"
  | "active"
  | "resolved"
  | "escalated"
  | "out_for_delivery"
  | "scheduled";

export type ChannelType = "AI" | "Staff";

export interface RevenuePoint {
  month: string;
  revenue: number;
  orders: number;
}

export interface WeeklyPoint {
  day: string;
  ai: number;
  human: number;
}

export interface ProductSlice {
  name: string;
  value: number;
}

export interface Order {
  id: string;
  customer: string;
  product: string;
  amount: number;
  status: OrderStatus;
  time: string;
  channel: ChannelType;
  address: string;
}

export interface Conversation {
  id: number;
  name: string;
  avatar: string;
  msg: string;
  time: string;
  status: OrderStatus;
  ai: boolean;
  unread: number;
}

export type ChatRole = "customer" | "ai";

export interface ChatMessage {
  role: ChatRole;
  msg: string;
  time?: string;
}

export interface Delivery {
  id: string;
  order: string;
  customer: string;
  address: string;
  product: string;
  driver: string;
  eta: string;
  status: OrderStatus;
  amount: number;
}

export interface CatalogItem {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  sold: number;
  status: OrderStatus;
  emoji: string;
}

export interface BookingForm {
  name: string;
  email: string;
  company: string;
  topic: string;
  /** Honeypot — must remain empty on submission. */
  website: string;
}
