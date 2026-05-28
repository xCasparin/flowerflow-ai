/**
 * Mock data for the FlowerFlow dashboard demo.
 * In production, all of this comes from the API — these constants exist
 * so the marketing-site dashboard preview can render without a backend.
 *
 * TODO(api): Replace each export with a server-side data fetch
 * (e.g. `await fetch(env.API_URL + '/orders')`) once the backend ships.
 */

import type {
  CatalogItem,
  ChatMessage,
  Conversation,
  Delivery,
  Order,
  ProductSlice,
  RevenuePoint,
  WeeklyPoint,
} from "./types";

export const revenueData: RevenuePoint[] = [
  { month: "Jan", revenue: 4200, orders: 68 },
  { month: "Feb", revenue: 8900, orders: 142 },
  { month: "Mar", revenue: 5600, orders: 88 },
  { month: "Apr", revenue: 6800, orders: 104 },
  { month: "May", revenue: 7200, orders: 116 },
  { month: "Jun", revenue: 6100, orders: 95 },
  { month: "Jul", revenue: 7800, orders: 122 },
  { month: "Aug", revenue: 8400, orders: 138 },
  { month: "Sep", revenue: 6900, orders: 108 },
  { month: "Oct", revenue: 9200, orders: 148 },
  { month: "Nov", revenue: 11400, orders: 184 },
  { month: "Dec", revenue: 14600, orders: 236 },
];

export const weeklyData: WeeklyPoint[] = [
  { day: "Mon", ai: 34, human: 4 },
  { day: "Tue", ai: 42, human: 3 },
  { day: "Wed", ai: 28, human: 5 },
  { day: "Thu", ai: 51, human: 2 },
  { day: "Fri", ai: 63, human: 6 },
  { day: "Sat", ai: 78, human: 8 },
  { day: "Sun", ai: 45, human: 3 },
];

export const productData: ProductSlice[] = [
  { name: "Red Roses", value: 34 },
  { name: "Mixed Bouquets", value: 22 },
  { name: "Sunflowers", value: 18 },
  { name: "Orchids", value: 14 },
  { name: "Other", value: 12 },
];

export const orders: Order[] = [
  { id: "#ORD-4821", customer: "Sarah Mitchell", product: "Romantic Rose Bouquet", amount: 90, status: "delivered", time: "2:14 PM", channel: "AI", address: "123 Oak St" },
  { id: "#ORD-4820", customer: "James Kowalski", product: "Premium Rose Dozen", amount: 75, status: "pending", time: "2:08 PM", channel: "AI", address: "456 Maple Ave" },
  { id: "#ORD-4819", customer: "Maria Garcia", product: "Sunflower Delight", amount: 55, status: "processing", time: "1:52 PM", channel: "AI", address: "789 Pine Rd" },
  { id: "#ORD-4818", customer: "Tom Anderson", product: "Wedding Arrangement", amount: 340, status: "delivered", time: "1:30 PM", channel: "Staff", address: "321 Elm Blvd" },
  { id: "#ORD-4817", customer: "Lisa Robertson", product: "Birthday Mix Bouquet", amount: 65, status: "delivered", time: "12:55 PM", channel: "AI", address: "654 Cedar Ln" },
  { id: "#ORD-4816", customer: "Emma Thompson", product: "Pastel Dream Mix", amount: 80, status: "pending", time: "12:30 PM", channel: "AI", address: "987 Birch St" },
  { id: "#ORD-4815", customer: "Carlos Rivera", product: "Classic White Lily", amount: 60, status: "processing", time: "11:45 AM", channel: "AI", address: "246 Willow Way" },
  { id: "#ORD-4814", customer: "Rachel Kim", product: "Anniversary Special", amount: 120, status: "delivered", time: "11:20 AM", channel: "Staff", address: "135 Aspen Dr" },
];

export const conversations: Conversation[] = [
  { id: 1, name: "Sarah M.", avatar: "SM", msg: "Hi, do you have roses for today?", time: "2:14 PM", status: "resolved", ai: true, unread: 0 },
  { id: 2, name: "James K.", avatar: "JK", msg: "I need something romantic under $50", time: "2:08 PM", status: "active", ai: true, unread: 2 },
  { id: 3, name: "Maria G.", avatar: "MG", msg: "Can you deliver today?", time: "1:52 PM", status: "active", ai: true, unread: 1 },
  { id: 4, name: "Tom A.", avatar: "TA", msg: "I'd like to discuss wedding flowers", time: "1:30 PM", status: "escalated", ai: false, unread: 0 },
  { id: 5, name: "Lisa R.", avatar: "LR", msg: "What's the price of peonies?", time: "12:55 PM", status: "resolved", ai: true, unread: 0 },
  { id: 6, name: "Emma T.", avatar: "ET", msg: "Birthday surprise bouquet please!", time: "12:30 PM", status: "active", ai: true, unread: 3 },
  { id: 7, name: "Carlos R.", avatar: "CR", msg: "Do you have white lilies in stock?", time: "11:45 AM", status: "resolved", ai: true, unread: 0 },
];

export const chatHistory: Record<number, ChatMessage[]> = {
  1: [
    { role: "customer", msg: "Hi, do you have roses for today?", time: "2:10 PM" },
    { role: "ai", msg: "Hi Sarah! 🌹 Yes, we have beautiful fresh roses today:\n• Classic Red Dozen — $45\n• Long Stem Premium — $75\n• Romantic Bouquet — $90\n\nWhich one catches your eye?", time: "2:10 PM" },
    { role: "customer", msg: "I'll take the Romantic Bouquet! Can you deliver?", time: "2:12 PM" },
    { role: "ai", msg: "Wonderful choice! 💐 We can deliver by 5PM today.\n\n✅ Order confirmed: Romantic Bouquet — $90\n🚚 Same-day delivery\n\nWhat's the delivery address?", time: "2:12 PM" },
    { role: "customer", msg: "123 Oak Street please", time: "2:14 PM" },
    { role: "ai", msg: "Perfect! Your order is confirmed 🎉\n\nOrder #ORD-4821\n📍 123 Oak Street\n⏱️ Delivery by 5:00 PM\n💳 Payment link sent to your WhatsApp\n\nThank you, Sarah! We'll keep you updated.", time: "2:14 PM" },
  ],
  2: [
    { role: "customer", msg: "I need something romantic under $50", time: "2:05 PM" },
    { role: "ai", msg: "How romantic! 💕 Here are our best picks under $50:\n\n🌹 Classic Rose Dozen — $45\n🌸 Pastel Love Mix — $48\n💐 Sweet Surprise Bouquet — $49\n\nShall I add a free handwritten card? 🎁", time: "2:05 PM" },
    { role: "customer", msg: "Yes please! The pastel mix sounds perfect", time: "2:08 PM" },
    { role: "ai", msg: "Lovely! 🌸 Adding the Pastel Love Mix with a handwritten card.\n\nTo complete your order I'll need:\n1. Your delivery address\n2. Message for the card\n\nWhat would you like it to say?", time: "2:08 PM" },
  ],
  3: [
    { role: "customer", msg: "Can you deliver today?", time: "1:50 PM" },
    { role: "ai", msg: "Yes! We offer same-day delivery until 6 PM 🚚\n\nDelivery fee: $8 (free on orders over $80)\n📍 Within 15 miles of our shop\n⏱️ 2–4 hour delivery window\n\nWhat would you like to order?", time: "1:50 PM" },
    { role: "customer", msg: "A sunflower bouquet please", time: "1:52 PM" },
    { role: "ai", msg: "Great choice! ☀️ Our Sunflower Delight is $55 and absolutely stunning.\n\nI'll need your delivery address to confirm availability in your area — what's the address?", time: "1:52 PM" },
  ],
};

export const deliveries: Delivery[] = [
  { id: "#DEL-821", order: "#ORD-4821", customer: "Sarah Mitchell", address: "123 Oak St, Miami", product: "Romantic Rose Bouquet", driver: "Carlos V.", eta: "4:45 PM", status: "out_for_delivery", amount: 90 },
  { id: "#DEL-820", order: "#ORD-4820", customer: "James Kowalski", address: "456 Maple Ave, Miami", product: "Premium Rose Dozen", driver: "Ana P.", eta: "5:30 PM", status: "scheduled", amount: 75 },
  { id: "#DEL-819", order: "#ORD-4819", customer: "Maria Garcia", address: "789 Pine Rd, Miami", product: "Sunflower Delight", driver: "Carlos V.", eta: "6:00 PM", status: "scheduled", amount: 55 },
  { id: "#DEL-818", order: "#ORD-4818", customer: "Tom Anderson", address: "321 Elm Blvd, Miami", product: "Wedding Arrangement", driver: "Marco L.", eta: "1:30 PM", status: "delivered", amount: 340 },
  { id: "#DEL-817", order: "#ORD-4817", customer: "Lisa Robertson", address: "654 Cedar Ln, Miami", product: "Birthday Mix Bouquet", driver: "Ana P.", eta: "12:55 PM", status: "delivered", amount: 65 },
];

export const catalog: CatalogItem[] = [
  { id: 1, name: "Romantic Rose Bouquet", category: "Roses", price: 90, stock: 12, sold: 234, status: "active", emoji: "🌹" },
  { id: 2, name: "Classic Red Dozen", category: "Roses", price: 45, stock: 28, sold: 412, status: "active", emoji: "🌹" },
  { id: 3, name: "Long Stem Premium", category: "Roses", price: 75, stock: 8, sold: 178, status: "active", emoji: "🥀" },
  { id: 4, name: "Sunflower Delight", category: "Sunflowers", price: 55, stock: 15, sold: 289, status: "active", emoji: "🌻" },
  { id: 5, name: "Pastel Love Mix", category: "Mixed", price: 48, stock: 22, sold: 356, status: "active", emoji: "🌸" },
  { id: 6, name: "Birthday Mix Bouquet", category: "Mixed", price: 65, stock: 18, sold: 445, status: "active", emoji: "💐" },
  { id: 7, name: "Sweet Surprise", category: "Mixed", price: 49, stock: 0, sold: 167, status: "out_of_stock", emoji: "🌷" },
  { id: 8, name: "White Orchid Elegance", category: "Orchids", price: 110, stock: 5, sold: 89, status: "active", emoji: "🌺" },
  { id: 9, name: "Lavender Dreams", category: "Lavender", price: 60, stock: 20, sold: 198, status: "active", emoji: "💜" },
  { id: 10, name: "Wedding Grand Arch", category: "Wedding", price: 480, stock: 3, sold: 22, status: "active", emoji: "👰" },
];

export const dashboardNavItems = [
  { id: "overview", label: "Overview", icon: "📊" },
  { id: "conversations", label: "Conversations", icon: "💬" },
  { id: "orders", label: "Orders", icon: "📦" },
  { id: "deliveries", label: "Deliveries", icon: "🚚" },
  { id: "catalog", label: "Catalog", icon: "🌸" },
  { id: "analytics", label: "Analytics", icon: "📈" },
  { id: "settings", label: "Settings", icon: "⚙️" },
] as const;

export type DashboardPageId = (typeof dashboardNavItems)[number]["id"];
