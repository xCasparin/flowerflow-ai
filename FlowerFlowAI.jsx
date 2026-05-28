import { useState, useEffect, useRef, useCallback } from "react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const tokens = {
  rose: "#e07a99",
  rosePale: "#fdf0f4",
  roseMid: "#f4a7b9",
  roseDark: "#c85080",
  sage: "#8aad8c",
  sagePale: "#eef4ee",
  sageDark: "#5b8560",
  cream: "#faf7f2",
  beige: "#f2ebe0",
  beigeMid: "#e8ddd0",
  dark: "#1a1410",
  darkMid: "#2d261e",
  darkSoft: "#4a3f35",
  muted: "#8a7d72",
  light: "#b5aa9e",
  white: "#ffffff",
  green: "#4caf50",
  amber: "#f59e0b",
  red: "#ef4444",
};

// ─── DEMO DATA ─────────────────────────────────────────────────────────────────
const revenueData = [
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

const weeklyData = [
  { day: "Mon", ai: 34, human: 4 },
  { day: "Tue", ai: 42, human: 3 },
  { day: "Wed", ai: 28, human: 5 },
  { day: "Thu", ai: 51, human: 2 },
  { day: "Fri", ai: 63, human: 6 },
  { day: "Sat", ai: 78, human: 8 },
  { day: "Sun", ai: 45, human: 3 },
];

const productData = [
  { name: "Red Roses", value: 34 },
  { name: "Mixed Bouquets", value: 22 },
  { name: "Sunflowers", value: 18 },
  { name: "Orchids", value: 14 },
  { name: "Other", value: 12 },
];
const PIE_COLORS = [tokens.rose, tokens.sage, tokens.roseMid, tokens.sageDark, tokens.beigeMid];

const orders = [
  { id: "#ORD-4821", customer: "Sarah Mitchell", product: "Romantic Rose Bouquet", amount: 90, status: "delivered", time: "2:14 PM", channel: "AI", address: "123 Oak St" },
  { id: "#ORD-4820", customer: "James Kowalski", product: "Premium Rose Dozen", amount: 75, status: "pending", time: "2:08 PM", channel: "AI", address: "456 Maple Ave" },
  { id: "#ORD-4819", customer: "Maria Garcia", product: "Sunflower Delight", amount: 55, status: "processing", time: "1:52 PM", channel: "AI", address: "789 Pine Rd" },
  { id: "#ORD-4818", customer: "Tom Anderson", product: "Wedding Arrangement", amount: 340, status: "delivered", time: "1:30 PM", channel: "Staff", address: "321 Elm Blvd" },
  { id: "#ORD-4817", customer: "Lisa Robertson", product: "Birthday Mix Bouquet", amount: 65, status: "delivered", time: "12:55 PM", channel: "AI", address: "654 Cedar Ln" },
  { id: "#ORD-4816", customer: "Emma Thompson", product: "Pastel Dream Mix", amount: 80, status: "pending", time: "12:30 PM", channel: "AI", address: "987 Birch St" },
  { id: "#ORD-4815", customer: "Carlos Rivera", product: "Classic White Lily", amount: 60, status: "processing", time: "11:45 AM", channel: "AI", address: "246 Willow Way" },
  { id: "#ORD-4814", customer: "Rachel Kim", product: "Anniversary Special", amount: 120, status: "delivered", time: "11:20 AM", channel: "Staff", address: "135 Aspen Dr" },
];

const conversations = [
  { id: 1, name: "Sarah M.", avatar: "SM", msg: "Hi, do you have roses for today?", time: "2:14 PM", status: "resolved", ai: true, unread: 0 },
  { id: 2, name: "James K.", avatar: "JK", msg: "I need something romantic under $50", time: "2:08 PM", status: "active", ai: true, unread: 2 },
  { id: 3, name: "Maria G.", avatar: "MG", msg: "Can you deliver today?", time: "1:52 PM", status: "active", ai: true, unread: 1 },
  { id: 4, name: "Tom A.", avatar: "TA", msg: "I'd like to discuss wedding flowers", time: "1:30 PM", status: "escalated", ai: false, unread: 0 },
  { id: 5, name: "Lisa R.", avatar: "LR", msg: "What's the price of peonies?", time: "12:55 PM", status: "resolved", ai: true, unread: 0 },
  { id: 6, name: "Emma T.", avatar: "ET", msg: "Birthday surprise bouquet please!", time: "12:30 PM", status: "active", ai: true, unread: 3 },
  { id: 7, name: "Carlos R.", avatar: "CR", msg: "Do you have white lilies in stock?", time: "11:45 AM", status: "resolved", ai: true, unread: 0 },
];

const chatHistory = {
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

const deliveries = [
  { id: "#DEL-821", order: "#ORD-4821", customer: "Sarah Mitchell", address: "123 Oak St, Miami", product: "Romantic Rose Bouquet", driver: "Carlos V.", eta: "4:45 PM", status: "out_for_delivery", amount: 90 },
  { id: "#DEL-820", order: "#ORD-4820", customer: "James Kowalski", address: "456 Maple Ave, Miami", product: "Premium Rose Dozen", driver: "Ana P.", eta: "5:30 PM", status: "scheduled", amount: 75 },
  { id: "#DEL-819", order: "#ORD-4819", customer: "Maria Garcia", address: "789 Pine Rd, Miami", product: "Sunflower Delight", driver: "Carlos V.", eta: "6:00 PM", status: "scheduled", amount: 55 },
  { id: "#DEL-818", order: "#ORD-4818", customer: "Tom Anderson", address: "321 Elm Blvd, Miami", product: "Wedding Arrangement", driver: "Marco L.", eta: "1:30 PM", status: "delivered", amount: 340 },
  { id: "#DEL-817", order: "#ORD-4817", customer: "Lisa Robertson", address: "654 Cedar Ln, Miami", product: "Birthday Mix Bouquet", driver: "Ana P.", eta: "12:55 PM", status: "delivered", amount: 65 },
];

const catalog = [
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

// ─── SHARED COMPONENTS ─────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    delivered: { bg: "rgba(76,175,80,0.12)", color: "#4caf50", label: "Delivered" },
    pending: { bg: "rgba(244,167,185,0.15)", color: tokens.rose, label: "Pending" },
    processing: { bg: "rgba(245,158,11,0.12)", color: tokens.amber, label: "Processing" },
    out_of_stock: { bg: "rgba(239,68,68,0.12)", color: tokens.red, label: "Out of Stock" },
    active: { bg: "rgba(76,175,80,0.12)", color: "#4caf50", label: "Active" },
    resolved: { bg: "rgba(76,175,80,0.12)", color: "#4caf50", label: "Resolved" },
    escalated: { bg: "rgba(245,158,11,0.12)", color: tokens.amber, label: "Escalated" },
    out_for_delivery: { bg: "rgba(96,165,250,0.15)", color: "#60a5fa", label: "Out for Delivery" },
    scheduled: { bg: "rgba(244,167,185,0.15)", color: tokens.rose, label: "Scheduled" },
  };
  const s = styles[status] || styles.active;
  return (
    <span style={{ background: s.bg, color: s.color, fontSize: 11, fontWeight: 500, padding: "3px 10px", borderRadius: 20, whiteSpace: "nowrap" }}>
      {s.label}
    </span>
  );
};

const KpiCard = ({ label, value, change, changeType, icon, dark }) => (
  <div style={{
    background: dark ? "rgba(255,255,255,0.05)" : tokens.white,
    border: `1px solid ${dark ? "rgba(255,255,255,0.07)" : tokens.beigeMid}`,
    borderRadius: 16, padding: "20px 22px",
    transition: "transform 0.2s, box-shadow 0.2s",
  }}
    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = dark ? "0 8px 24px rgba(0,0,0,0.3)" : "0 8px 24px rgba(26,20,16,0.1)"; }}
    onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1px", color: dark ? "rgba(250,247,242,0.45)" : tokens.muted, marginBottom: 8 }}>{label}</div>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 600, color: dark ? "#f5f0ea" : tokens.dark, lineHeight: 1 }}>{value}</div>
      </div>
      <div style={{ fontSize: 22, opacity: 0.8 }}>{icon}</div>
    </div>
    {change && (
      <div style={{ fontSize: 12, marginTop: 10, color: changeType === "up" ? tokens.green : tokens.red }}>
        {changeType === "up" ? "↑" : "↓"} {change}
      </div>
    )}
  </div>
);

const customTooltipStyle = {
  background: tokens.darkMid, border: "none", borderRadius: 10,
  color: "#f5f0ea", fontSize: 12, padding: "8px 14px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
};

// ─── PAGES ─────────────────────────────────────────────────────────────────────

// OVERVIEW
const OverviewPage = () => (
  <div>
    <div style={{ marginBottom: 28 }}>
      <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500, color: tokens.dark, marginBottom: 4 }}>Good afternoon, Bloom & Petal 🌸</h1>
      <p style={{ fontSize: 14, color: tokens.muted }}>Here's what's happening with your shop today — AI handled 94% of all conversations.</p>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
      <KpiCard label="Orders Today" value="47" change="18% vs yesterday" changeType="up" icon="📦" />
      <KpiCard label="Revenue Today" value="$2,840" change="24% vs last week" changeType="up" icon="💰" />
      <KpiCard label="AI Handled" value="94%" change="3% this week" changeType="up" icon="🤖" />
      <KpiCard label="Avg Response" value="1.4s" change="92% faster" changeType="up" icon="⚡" />
      <KpiCard label="Pending Orders" value="8" change="2 new" changeType="up" icon="⏳" />
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
      <div style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, padding: 22 }}>
        <div style={{ fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted, marginBottom: 18 }}>Revenue This Year</div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={revenueData}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={tokens.rose} stopOpacity={0.3} />
                <stop offset="95%" stopColor={tokens.rose} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={tokens.beigeMid} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
            <Tooltip contentStyle={customTooltipStyle} formatter={v => [`$${v.toLocaleString()}`, "Revenue"]} />
            <Area type="monotone" dataKey="revenue" stroke={tokens.rose} strokeWidth={2} fill="url(#revGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, padding: 22 }}>
        <div style={{ fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted, marginBottom: 18 }}>AI vs Human Conversations (This Week)</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weeklyData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke={tokens.beigeMid} />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={customTooltipStyle} />
            <Bar dataKey="ai" fill={tokens.rose} radius={[4, 4, 0, 0]} name="AI Handled" />
            <Bar dataKey="human" fill={tokens.sage} radius={[4, 4, 0, 0]} name="Staff Handled" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 20 }}>
      <div style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted }}>Recent Orders</div>
          <span style={{ fontSize: 12, color: tokens.rose, cursor: "pointer" }}>View all →</span>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Order", "Customer", "Product", "Amount", "Status"].map(h => (
                <th key={h} style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted, padding: "0 0 10px", textAlign: "left", fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.slice(0, 5).map(o => (
              <tr key={o.id} style={{ borderTop: `1px solid ${tokens.beige}` }}>
                <td style={{ fontSize: 12, color: tokens.light, padding: "10px 0" }}>{o.id}</td>
                <td style={{ fontSize: 13, color: tokens.dark, padding: "10px 8px 10px 0" }}>{o.customer.split(" ")[0]} {o.customer.split(" ")[1][0]}.</td>
                <td style={{ fontSize: 13, color: tokens.darkSoft, padding: "10px 8px 10px 0", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.product}</td>
                <td style={{ fontSize: 13, fontWeight: 500, color: tokens.dark, padding: "10px 8px 10px 0" }}>${o.amount}</td>
                <td style={{ padding: "10px 0" }}><StatusBadge status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, padding: 22 }}>
        <div style={{ fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted, marginBottom: 18 }}>Top Products</div>
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie data={productData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
              {productData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
            </Pie>
            <Tooltip contentStyle={customTooltipStyle} formatter={v => [`${v}%`, ""]} />
          </PieChart>
        </ResponsiveContainer>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
          {productData.map((p, i) => (
            <div key={p.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: PIE_COLORS[i], flexShrink: 0 }} />
                <span style={{ color: tokens.darkSoft }}>{p.name}</span>
              </div>
              <span style={{ color: tokens.muted, fontWeight: 500 }}>{p.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// CONVERSATIONS
const ConversationsPage = () => {
  const [active, setActive] = useState(1);
  const conv = conversations.find(c => c.id === active);
  const history = chatHistory[active] || [];
  const [newMsg, setNewMsg] = useState("");

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500, color: tokens.dark }}>Conversations</h1>
        <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>AI is handling {conversations.filter(c => c.ai).length} of {conversations.length} active conversations</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 0, background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, overflow: "hidden", minHeight: 520 }}>
        {/* List */}
        <div style={{ borderRight: `1px solid ${tokens.beige}` }}>
          <div style={{ padding: "14px 16px", borderBottom: `1px solid ${tokens.beige}` }}>
            <input placeholder="Search conversations..." style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${tokens.beigeMid}`, fontSize: 13, fontFamily: "inherit", color: tokens.dark, background: tokens.beige, outline: "none" }} />
          </div>
          {conversations.map(c => (
            <div key={c.id} onClick={() => setActive(c.id)}
              style={{ padding: "14px 16px", cursor: "pointer", borderBottom: `1px solid ${tokens.beige}`, background: active === c.id ? tokens.rosePale : "transparent", transition: "background 0.15s" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: active === c.id ? `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})` : `linear-gradient(135deg, ${tokens.beigeMid}, ${tokens.light})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600, color: active === c.id ? "#fff" : tokens.dark, flexShrink: 0 }}>
                  {c.avatar}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ fontSize: 13, fontWeight: 500, color: tokens.dark }}>{c.name}</span>
                    <span style={{ fontSize: 11, color: tokens.light }}>{c.time}</span>
                  </div>
                  <div style={{ fontSize: 12, color: tokens.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.msg}</div>
                  <div style={{ display: "flex", gap: 6, marginTop: 5, alignItems: "center" }}>
                    <StatusBadge status={c.status} />
                    {c.ai && <span style={{ fontSize: 10, background: "rgba(138,173,140,0.15)", color: tokens.sageDark, padding: "2px 7px", borderRadius: 10 }}>🤖 AI</span>}
                    {c.unread > 0 && <span style={{ marginLeft: "auto", background: tokens.rose, color: "#fff", fontSize: 10, width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>{c.unread}</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* Chat */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${tokens.beige}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600, color: "#fff" }}>{conv?.avatar}</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: tokens.dark }}>{conv?.name}</div>
                <div style={{ fontSize: 12, color: tokens.green }}>● Online</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {conv?.ai && <span style={{ fontSize: 11, background: "rgba(138,173,140,0.15)", color: tokens.sageDark, padding: "4px 10px", borderRadius: 20 }}>🤖 AI Active</span>}
              <button style={{ fontSize: 12, background: tokens.rosePale, color: tokens.rose, border: `1px solid ${tokens.roseMid}`, borderRadius: 20, padding: "4px 12px", cursor: "pointer", fontFamily: "inherit" }}>Take Over</button>
            </div>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 20px", display: "flex", flexDirection: "column", gap: 12, background: "#f5f0ea" }}>
            {history.map((m, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: m.role === "customer" ? "flex-end" : "flex-start", maxWidth: "75%", alignSelf: m.role === "customer" ? "flex-end" : "flex-start" }}>
                {m.role === "ai" && <div style={{ fontSize: 10, color: tokens.sage, marginBottom: 3, fontWeight: 500 }}>🤖 FlowerFlow AI</div>}
                <div style={{ background: m.role === "customer" ? "#dcf8c6" : tokens.white, padding: "9px 14px", borderRadius: 12, borderBottomRightRadius: m.role === "customer" ? 3 : 12, borderBottomLeftRadius: m.role === "ai" ? 3 : 12, fontSize: 13, lineHeight: 1.55, color: "#333", whiteSpace: "pre-line", boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }}>
                  {m.msg}
                </div>
                <div style={{ fontSize: 10, color: tokens.light, marginTop: 3 }}>{m.time}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: "12px 16px", borderTop: `1px solid ${tokens.beige}`, display: "flex", gap: 10 }}>
            <input value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="Type a reply..." style={{ flex: 1, padding: "9px 14px", borderRadius: 24, border: `1px solid ${tokens.beigeMid}`, fontSize: 13, fontFamily: "inherit", color: tokens.dark, outline: "none", background: tokens.beige }} />
            <button onClick={() => setNewMsg("")} style={{ background: tokens.rose, border: "none", borderRadius: "50%", width: 38, height: 38, cursor: "pointer", fontSize: 16 }}>↑</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ORDERS
const OrdersPage = () => {
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? orders : orders.filter(o => o.status === filter);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500, color: tokens.dark }}>Orders</h1>
          <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>{orders.length} orders today · $2,840 revenue</p>
        </div>
        <button style={{ background: tokens.rose, color: "#fff", border: "none", borderRadius: 24, padding: "10px 20px", fontSize: 13, cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>+ New Order</button>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["all", "pending", "processing", "delivered"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding: "6px 16px", borderRadius: 20, border: `1px solid ${filter === f ? tokens.rose : tokens.beigeMid}`, background: filter === f ? tokens.rosePale : "transparent", color: filter === f ? tokens.rose : tokens.muted, fontSize: 12, cursor: "pointer", fontFamily: "inherit", textTransform: "capitalize", transition: "all 0.15s" }}>
            {f === "all" ? "All Orders" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      <div style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: tokens.beige }}>
              {["Order ID", "Customer", "Product", "Amount", "Channel", "Time", "Status", "Actions"].map(h => (
                <th key={h} style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted, padding: "12px 16px", textAlign: "left", fontWeight: 500, whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((o, i) => (
              <tr key={o.id} style={{ borderTop: `1px solid ${tokens.beige}`, background: i % 2 === 0 ? "transparent" : "rgba(242,235,224,0.3)", transition: "background 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = tokens.rosePale}
                onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? "transparent" : "rgba(242,235,224,0.3)"}>
                <td style={{ fontSize: 12, color: tokens.light, padding: "13px 16px", fontFamily: "monospace" }}>{o.id}</td>
                <td style={{ fontSize: 13, color: tokens.dark, padding: "13px 16px", fontWeight: 500 }}>{o.customer}</td>
                <td style={{ fontSize: 13, color: tokens.darkSoft, padding: "13px 16px" }}>{o.product}</td>
                <td style={{ fontSize: 13, fontWeight: 600, color: tokens.dark, padding: "13px 16px" }}>${o.amount}</td>
                <td style={{ padding: "13px 16px" }}>
                  <span style={{ fontSize: 11, background: o.channel === "AI" ? "rgba(138,173,140,0.15)" : "rgba(244,167,185,0.15)", color: o.channel === "AI" ? tokens.sageDark : tokens.rose, padding: "3px 9px", borderRadius: 20 }}>
                    {o.channel === "AI" ? "🤖 AI" : "👤 Staff"}
                  </span>
                </td>
                <td style={{ fontSize: 12, color: tokens.muted, padding: "13px 16px" }}>{o.time}</td>
                <td style={{ padding: "13px 16px" }}><StatusBadge status={o.status} /></td>
                <td style={{ padding: "13px 16px" }}>
                  <button style={{ fontSize: 11, background: "transparent", border: `1px solid ${tokens.beigeMid}`, borderRadius: 8, padding: "4px 10px", cursor: "pointer", color: tokens.muted, fontFamily: "inherit" }}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// DELIVERIES
const DeliveriesPage = () => (
  <div>
    <div style={{ marginBottom: 24 }}>
      <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500, color: tokens.dark }}>Deliveries</h1>
      <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>5 deliveries today · 2 completed · 3 in progress</p>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
      <KpiCard label="Total Today" value="5" icon="🚚" />
      <KpiCard label="Completed" value="2" change="on schedule" changeType="up" icon="✅" />
      <KpiCard label="Out for Delivery" value="1" icon="🛵" />
      <KpiCard label="Scheduled" value="2" icon="📅" />
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {deliveries.map(d => (
        <div key={d.id} style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 14, padding: "18px 22px", display: "flex", alignItems: "center", gap: 20, transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = tokens.roseMid; e.currentTarget.style.boxShadow = "0 4px 16px rgba(244,167,185,0.15)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = tokens.beigeMid; e.currentTarget.style.boxShadow = ""; }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: d.status === "delivered" ? "rgba(76,175,80,0.1)" : d.status === "out_for_delivery" ? "rgba(96,165,250,0.1)" : tokens.rosePale, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
            {d.status === "delivered" ? "✅" : d.status === "out_for_delivery" ? "🛵" : "📅"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
              <div>
                <span style={{ fontSize: 14, fontWeight: 500, color: tokens.dark }}>{d.customer}</span>
                <span style={{ fontSize: 12, color: tokens.muted, marginLeft: 10 }}>{d.id}</span>
              </div>
              <StatusBadge status={d.status} />
            </div>
            <div style={{ fontSize: 13, color: tokens.darkSoft, marginBottom: 4 }}>{d.product}</div>
            <div style={{ display: "flex", gap: 20, fontSize: 12, color: tokens.muted }}>
              <span>📍 {d.address}</span>
              <span>👤 {d.driver}</span>
              <span>⏱️ ETA: {d.eta}</span>
              <span style={{ fontWeight: 600, color: tokens.dark }}>${d.amount}</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ fontSize: 11, border: `1px solid ${tokens.beigeMid}`, background: "transparent", borderRadius: 8, padding: "6px 12px", cursor: "pointer", color: tokens.muted, fontFamily: "inherit" }}>Track</button>
            {d.status !== "delivered" && <button style={{ fontSize: 11, border: "none", background: tokens.rosePale, borderRadius: 8, padding: "6px 12px", cursor: "pointer", color: tokens.rose, fontFamily: "inherit" }}>Contact</button>}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// CATALOG
const CatalogPage = () => {
  const [view, setView] = useState("grid");
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500, color: tokens.dark }}>Flower Catalog</h1>
          <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>{catalog.length} products · {catalog.filter(p => p.status === "active").length} active · {catalog.filter(p => p.stock === 0).length} out of stock</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button onClick={() => setView("grid")} style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${view === "grid" ? tokens.rose : tokens.beigeMid}`, background: view === "grid" ? tokens.rosePale : "transparent", color: view === "grid" ? tokens.rose : tokens.muted, cursor: "pointer", fontSize: 13 }}>⊞</button>
          <button onClick={() => setView("list")} style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${view === "list" ? tokens.rose : tokens.beigeMid}`, background: view === "list" ? tokens.rosePale : "transparent", color: view === "list" ? tokens.rose : tokens.muted, cursor: "pointer", fontSize: 13 }}>☰</button>
          <button style={{ background: tokens.rose, color: "#fff", border: "none", borderRadius: 24, padding: "9px 18px", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>+ Add Product</button>
        </div>
      </div>
      {view === "grid" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {catalog.map(p => (
            <div key={p.id} style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 14, overflow: "hidden", transition: "all 0.2s", cursor: "pointer" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(26,20,16,0.1)"; e.currentTarget.style.borderColor = tokens.roseMid; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; e.currentTarget.style.borderColor = tokens.beigeMid; }}>
              <div style={{ background: p.stock === 0 ? "rgba(232,221,208,0.5)" : tokens.beige, height: 100, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 42, opacity: p.stock === 0 ? 0.4 : 1 }}>{p.emoji}</div>
              <div style={{ padding: "14px 16px" }}>
                <div style={{ fontSize: 12, color: tokens.muted, marginBottom: 4 }}>{p.category}</div>
                <div style={{ fontSize: 14, fontWeight: 500, color: tokens.dark, marginBottom: 8, lineHeight: 1.3 }}>{p.name}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 600, color: tokens.dark }}>${p.price}</span>
                  <StatusBadge status={p.status} />
                </div>
                <div style={{ fontSize: 11, color: tokens.light }}>Stock: {p.stock} · Sold: {p.sold}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: tokens.beige }}>
                {["", "Name", "Category", "Price", "Stock", "Sold", "Status", ""].map((h, i) => (
                  <th key={i} style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted, padding: "12px 16px", textAlign: "left", fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {catalog.map((p, i) => (
                <tr key={p.id} style={{ borderTop: `1px solid ${tokens.beige}` }}
                  onMouseEnter={e => e.currentTarget.style.background = tokens.rosePale}
                  onMouseLeave={e => e.currentTarget.style.background = ""}>
                  <td style={{ padding: "12px 16px", fontSize: 24 }}>{p.emoji}</td>
                  <td style={{ fontSize: 13, fontWeight: 500, color: tokens.dark, padding: "12px 16px" }}>{p.name}</td>
                  <td style={{ fontSize: 12, color: tokens.muted, padding: "12px 16px" }}>{p.category}</td>
                  <td style={{ fontSize: 14, fontWeight: 600, color: tokens.dark, padding: "12px 16px" }}>${p.price}</td>
                  <td style={{ fontSize: 13, color: p.stock === 0 ? tokens.red : p.stock < 6 ? tokens.amber : tokens.dark, padding: "12px 16px", fontWeight: p.stock < 6 ? 600 : 400 }}>{p.stock}</td>
                  <td style={{ fontSize: 13, color: tokens.muted, padding: "12px 16px" }}>{p.sold}</td>
                  <td style={{ padding: "12px 16px" }}><StatusBadge status={p.status} /></td>
                  <td style={{ padding: "12px 16px" }}>
                    <button style={{ fontSize: 11, border: `1px solid ${tokens.beigeMid}`, background: "transparent", borderRadius: 8, padding: "4px 10px", cursor: "pointer", color: tokens.muted, fontFamily: "inherit" }}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ANALYTICS
const AnalyticsPage = () => (
  <div>
    <div style={{ marginBottom: 24 }}>
      <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500, color: tokens.dark }}>Analytics</h1>
      <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>Performance insights for Bloom & Petal Florals — last 12 months</p>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
      <KpiCard label="Annual Revenue" value="$87.2k" change="34% YoY" changeType="up" icon="📈" />
      <KpiCard label="Total Orders" value="1,649" change="28% YoY" changeType="up" icon="📦" />
      <KpiCard label="Avg Order Value" value="$52.9" change="$6.2 increase" changeType="up" icon="💵" />
      <KpiCard label="AI Efficiency" value="94%" change="from 71% last year" changeType="up" icon="🤖" />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20, marginBottom: 20 }}>
      <div style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted, marginBottom: 20 }}>Monthly Revenue & Orders</div>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={revenueData}>
            <defs>
              <linearGradient id="revGrad2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={tokens.rose} stopOpacity={0.25} />
                <stop offset="95%" stopColor={tokens.rose} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={tokens.sage} stopOpacity={0.2} />
                <stop offset="95%" stopColor={tokens.sage} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={tokens.beigeMid} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={customTooltipStyle} />
            <Area yAxisId="left" type="monotone" dataKey="revenue" stroke={tokens.rose} strokeWidth={2.5} fill="url(#revGrad2)" name="Revenue ($)" />
            <Area yAxisId="right" type="monotone" dataKey="orders" stroke={tokens.sage} strokeWidth={2} fill="url(#ordGrad)" name="Orders" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      <div style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted, marginBottom: 20 }}>Best Sales Days</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={[
            { day: "Mon", orders: 18 }, { day: "Tue", orders: 22 }, { day: "Wed", orders: 15 },
            { day: "Thu", orders: 26 }, { day: "Fri", orders: 34 }, { day: "Sat", orders: 42 }, { day: "Sun", orders: 28 }
          ]}>
            <CartesianGrid strokeDasharray="3 3" stroke={tokens.beigeMid} />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={customTooltipStyle} />
            <Bar dataKey="orders" fill={tokens.rose} radius={[5, 5, 0, 0]} name="Avg Orders" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted, marginBottom: 18 }}>Top Occasions</div>
        {[
          { label: "Valentine's Day", pct: 28, color: tokens.rose },
          { label: "Birthdays", pct: 22, color: tokens.roseMid },
          { label: "Anniversaries", pct: 18, color: tokens.sage },
          { label: "Mother's Day", pct: 16, color: tokens.sageDark },
          { label: "Weddings", pct: 10, color: tokens.beigeMid },
          { label: "Other", pct: 6, color: tokens.light },
        ].map(o => (
          <div key={o.label} style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: tokens.darkSoft, marginBottom: 5 }}>
              <span>{o.label}</span><span style={{ fontWeight: 600 }}>{o.pct}%</span>
            </div>
            <div style={{ height: 6, background: tokens.beige, borderRadius: 3, overflow: "hidden" }}>
              <div style={{ width: `${o.pct * 3.57}%`, height: "100%", background: o.color, borderRadius: 3, transition: "width 1s ease" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// SETTINGS
const SettingsPage = () => {
  const [aiEnabled, setAiEnabled] = useState(true);
  const [notifs, setNotifs] = useState(true);
  const [autoOrder, setAutoOrder] = useState(true);
  const [lang, setLang] = useState("English");

  const Toggle = ({ val, onChange }) => (
    <div onClick={() => onChange(!val)} style={{ width: 44, height: 24, borderRadius: 12, background: val ? tokens.rose : tokens.beigeMid, cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
      <div style={{ position: "absolute", top: 3, left: val ? 22 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.2)", transition: "left 0.2s" }} />
    </div>
  );

  const Section = ({ title, children }) => (
    <div style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 16, padding: 24, marginBottom: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 500, color: tokens.dark, marginBottom: 20, paddingBottom: 16, borderBottom: `1px solid ${tokens.beige}` }}>{title}</div>
      {children}
    </div>
  );

  const Row = ({ label, sub, control }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${tokens.beige}` }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: tokens.dark }}>{label}</div>
        {sub && <div style={{ fontSize: 12, color: tokens.muted, marginTop: 2 }}>{sub}</div>}
      </div>
      {control}
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500, color: tokens.dark }}>Settings</h1>
        <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>Manage your FlowerFlow AI configuration</p>
      </div>
      <Section title="🤖 AI Assistant">
        <Row label="AI Responses" sub="Automatically reply to customer messages" control={<Toggle val={aiEnabled} onChange={setAiEnabled} />} />
        <Row label="Auto Order Taking" sub="AI collects order details without staff intervention" control={<Toggle val={autoOrder} onChange={setAutoOrder} />} />
        <Row label="Response Language" sub="Primary language for AI responses" control={
          <select value={lang} onChange={e => setLang(e.target.value)} style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${tokens.beigeMid}`, fontSize: 13, fontFamily: "inherit", color: tokens.dark, background: tokens.beige, cursor: "pointer" }}>
            <option>English</option><option>Spanish</option><option>Portuguese</option><option>French</option>
          </select>
        } />
        <Row label="Confidence Threshold" sub="Escalate to human when AI confidence is below this" control={
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input type="range" min="50" max="95" defaultValue="75" style={{ width: 100 }} />
            <span style={{ fontSize: 13, color: tokens.dark, width: 35 }}>75%</span>
          </div>
        } />
      </Section>
      <Section title="🔔 Notifications">
        <Row label="New Order Alerts" sub="Get notified when a new order is placed" control={<Toggle val={notifs} onChange={setNotifs} />} />
        <Row label="Escalation Alerts" sub="Notify when AI escalates to human team" control={<Toggle val={true} onChange={() => {}} />} />
        <Row label="Daily Summary" sub="Receive a daily performance digest at 8 AM" control={<Toggle val={true} onChange={() => {}} />} />
      </Section>
      <Section title="🏪 Shop Details">
        <Row label="Business Name" control={<input defaultValue="Bloom & Petal Florals" style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${tokens.beigeMid}`, fontSize: 13, fontFamily: "inherit", color: tokens.dark, background: tokens.beige, width: 220 }} />} />
        <Row label="WhatsApp Number" control={<input defaultValue="+1 (305) 555-0192" style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${tokens.beigeMid}`, fontSize: 13, fontFamily: "inherit", color: tokens.dark, background: tokens.beige, width: 180 }} />} />
        <Row label="Delivery Zone" control={<input defaultValue="15 miles" style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${tokens.beigeMid}`, fontSize: 13, fontFamily: "inherit", color: tokens.dark, background: tokens.beige, width: 100 }} />} />
      </Section>
      <div style={{ display: "flex", gap: 12 }}>
        <button style={{ background: tokens.rose, color: "#fff", border: "none", borderRadius: 24, padding: "11px 28px", fontSize: 14, cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>Save Changes</button>
        <button style={{ background: "transparent", color: tokens.muted, border: `1px solid ${tokens.beigeMid}`, borderRadius: 24, padding: "10px 24px", fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>Cancel</button>
      </div>
    </div>
  );
};

// ─── DASHBOARD SHELL ───────────────────────────────────────────────────────────
const navItems = [
  { id: "overview", label: "Overview", icon: "📊" },
  { id: "conversations", label: "Conversations", icon: "💬" },
  { id: "orders", label: "Orders", icon: "📦" },
  { id: "deliveries", label: "Deliveries", icon: "🚚" },
  { id: "catalog", label: "Catalog", icon: "🌸" },
  { id: "analytics", label: "Analytics", icon: "📈" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

const DashboardApp = ({ onClose }) => {
  const [activePage, setActivePage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const pageMap = {
    overview: <OverviewPage />,
    conversations: <ConversationsPage />,
    orders: <OrdersPage />,
    deliveries: <DeliveriesPage />,
    catalog: <CatalogPage />,
    analytics: <AnalyticsPage />,
    settings: <SettingsPage />,
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9000, background: tokens.cream, display: "flex", flexDirection: "column", fontFamily: "'DM Sans', sans-serif" }}>
      {/* Top bar */}
      <div style={{ height: 56, background: tokens.white, borderBottom: `1px solid ${tokens.beigeMid}`, display: "flex", alignItems: "center", padding: "0 20px", gap: 16, flexShrink: 0 }}>
        <button onClick={() => setSidebarOpen(s => !s)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: tokens.muted, padding: 4 }}>☰</button>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🌸</div>
          <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 600, color: tokens.dark }}>FlowerFlow <span style={{ color: tokens.rose }}>AI</span></span>
        </div>
        <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
          <div style={{ background: tokens.beige, borderRadius: 20, padding: "6px 16px", fontSize: 12, color: tokens.muted, display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: tokens.green, animation: "pulse 2s infinite" }} />
            AI Active · 94% handled today
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 12, color: tokens.muted, textAlign: "right" }}>
            <div style={{ color: tokens.dark, fontWeight: 500 }}>Bloom & Petal</div>
            <div>Miami, FL</div>
          </div>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "#fff", fontWeight: 600 }}>BP</div>
        </div>
        <button onClick={onClose} style={{ background: tokens.beige, border: `1px solid ${tokens.beigeMid}`, borderRadius: 8, cursor: "pointer", padding: "6px 14px", fontSize: 12, color: tokens.muted, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
          ← Back to Site
        </button>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar */}
        <div style={{ width: sidebarOpen ? 220 : 0, minWidth: sidebarOpen ? 220 : 0, background: tokens.white, borderRight: `1px solid ${tokens.beigeMid}`, display: "flex", flexDirection: "column", transition: "width 0.25s, min-width 0.25s", overflow: "hidden", flexShrink: 0 }}>
          <div style={{ padding: "20px 12px 12px", flex: 1 }}>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 2, color: tokens.light, padding: "0 10px", marginBottom: 10 }}>Navigation</div>
            {navItems.map(item => (
              <button key={item.id} onClick={() => setActivePage(item.id)}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, border: "none", background: activePage === item.id ? tokens.rosePale : "transparent", color: activePage === item.id ? tokens.rose : tokens.muted, fontSize: 13, cursor: "pointer", fontFamily: "inherit", fontWeight: activePage === item.id ? 500 : 400, transition: "all 0.15s", textAlign: "left", marginBottom: 2, borderLeft: activePage === item.id ? `3px solid ${tokens.rose}` : "3px solid transparent" }}
                onMouseEnter={e => { if (activePage !== item.id) { e.currentTarget.style.background = tokens.beige; e.currentTarget.style.color = tokens.dark; } }}
                onMouseLeave={e => { if (activePage !== item.id) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = tokens.muted; } }}>
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>
                {item.id === "conversations" && <span style={{ marginLeft: "auto", background: tokens.rose, color: "#fff", fontSize: 10, width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>6</span>}
                {item.id === "orders" && <span style={{ marginLeft: "auto", background: "rgba(245,158,11,0.15)", color: tokens.amber, fontSize: 10, padding: "1px 7px", borderRadius: 10, flexShrink: 0 }}>8</span>}
              </button>
            ))}
          </div>
          <div style={{ padding: "12px 20px 20px", borderTop: `1px solid ${tokens.beige}` }}>
            <div style={{ fontSize: 11, color: tokens.muted, marginBottom: 6 }}>Plan</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: tokens.dark }}>Professional</span>
              <span style={{ fontSize: 10, background: tokens.rosePale, color: tokens.rose, padding: "2px 8px", borderRadius: 10 }}>Active</span>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div style={{ flex: 1, overflow: "auto", padding: "28px 32px", background: tokens.cream }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {pageMap[activePage]}
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=DM+Sans:wght@300;400;500&display=swap');
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(.8)} }
      `}</style>
    </div>
  );
};

// ─── LANDING PAGE ──────────────────────────────────────────────────────────────
export default function App() {
  const [showDashboard, setShowDashboard] = useState(false);
  const [heroTyping, setHeroTyping] = useState(false);
  const [heroMsgs, setHeroMsgs] = useState([
    { role: "customer", msg: "Hi! Do you have roses for today?" }
  ]);
  const chatRef = useRef(null);
  const [demoInput, setDemoInput] = useState("");
  const [demoMsgs, setDemoMsgs] = useState([
    { role: "ai", msg: "Hi! 👋 Welcome to Bloom & Petal. I'm your AI assistant. Ask me anything about flowers, pricing, or delivery!" }
  ]);

  // Hero chat auto-play
  useEffect(() => {
    const seq = [
      { delay: 1200, fn: () => setHeroTyping(true) },
      { delay: 3000, fn: () => { setHeroTyping(false); setHeroMsgs(m => [...m, { role: "ai", msg: "Hi! Yes, we have beautiful fresh roses 🌹\n• Classic Red Dozen — $45\n• Long Stem Premium — $75\n• Romantic Bouquet — $90\n\nWhich would you like?" }]); } },
      { delay: 5200, fn: () => setHeroMsgs(m => [...m, { role: "customer", msg: "I'll take the Romantic Bouquet! Can you deliver today?" }]) },
      { delay: 5400, fn: () => setHeroTyping(true) },
      { delay: 7000, fn: () => { setHeroTyping(false); setHeroMsgs(m => [...m, { role: "ai", msg: "Perfect! 💐 Delivering by 5PM today.\n✅ Romantic Bouquet — $90\n🚚 Same-day delivery confirmed!" }]); } },
    ];
    const timers = seq.map(s => setTimeout(s.fn, s.delay));
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [heroMsgs, heroTyping]);

  const aiReply = (msg) => {
    const m = msg.toLowerCase();
    if (m.includes("rose")) return "🌹 Fresh roses available today!\n• Classic Red Dozen — $45\n• Long Stem Premium — $75\n• Romantic Bouquet — $90\n\nWould you like to order?";
    if (m.includes("romantic") || m.includes("love") || m.includes("50") || m.includes("budget")) return "💕 Under $50, here are our picks:\n🌹 Classic Rose Dozen — $45\n🌸 Pastel Love Mix — $48\n💐 Sweet Surprise — $49\n\nShall I add a free card?";
    if (m.includes("deliver") || m.includes("today") || m.includes("same")) return "🚚 Yes! Same-day delivery until 6PM.\n\n• Delivery fee: $8\n• Free on orders over $80\n• ETA: 2–4 hours\n\nWhat would you like to order?";
    if (m.includes("birthday")) return "🎂 Birthday picks:\n🌻 Sunshine Bouquet — $55\n🌸 Pastel Dreams — $65\n🌺 Grand Statement — $95\n\nShall I add a birthday balloon? (+$8)";
    if (m.includes("price") || m.includes("cost") || m.includes("how much")) return "💐 Price ranges:\n• Starter Bouquets — from $35\n• Classic Collections — from $50\n• Premium Arrangements — from $80\n\nWhat's your budget?";
    return "🌸 Thanks for reaching out! I'm here 24/7 to help with orders, pricing, and delivery. What can I find for you today?";
  };

  const sendDemo = () => {
    const msg = demoInput.trim();
    if (!msg) return;
    setDemoInput("");
    setDemoMsgs(m => [...m, { role: "customer", msg }]);
    setTimeout(() => setDemoMsgs(m => [...m, { role: "ai", msg: aiReply(msg) }]), 900);
  };

  if (showDashboard) return <DashboardApp onClose={() => setShowDashboard(false)} />;

  // ── LANDING PAGE RENDER ──
  const S = {
    body: { fontFamily: "'DM Sans', sans-serif", background: tokens.cream, color: tokens.dark, minHeight: "100vh" },
    nav: { position: "sticky", top: 0, zIndex: 100, background: "rgba(250,247,242,0.9)", backdropFilter: "blur(20px)", borderBottom: `1px solid rgba(244,167,185,0.2)`, padding: "0 6%", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between" },
    navLogo: { fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 600, color: tokens.dark },
    navLinks: { display: "flex", gap: 32, listStyle: "none" },
    section: { padding: "100px 6%", maxWidth: 1280, margin: "0 auto" },
  };

  return (
    <div style={S.body}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-thumb { background: ${tokens.beigeMid}; border-radius: 3px; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes floatSlow { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* NAV */}
      <nav style={S.nav}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🌸</div>
          <span style={S.navLogo}>FlowerFlow<span style={{ color: tokens.rose }}> AI</span></span>
        </div>
        <div style={{ display: "flex", gap: 28 }}>
          {["Features", "Demo", "Pricing"].map(l => (
            <a key={l} href={`#${l.toLowerCase()}`} style={{ fontSize: 14, color: tokens.muted, textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={e => e.target.style.color = tokens.rose} onMouseLeave={e => e.target.style.color = tokens.muted}>{l}</a>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button onClick={() => setShowDashboard(true)} style={{ fontSize: 13, background: tokens.beige, border: `1px solid ${tokens.beigeMid}`, borderRadius: 24, padding: "8px 18px", cursor: "pointer", color: tokens.darkSoft, fontFamily: "inherit", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = tokens.rose; e.currentTarget.style.color = tokens.rose; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = tokens.beigeMid; e.currentTarget.style.color = tokens.darkSoft; }}>
            📊 Dashboard
          </button>
          <button onClick={() => setShowDashboard(true)} style={{ fontSize: 13, background: tokens.dark, color: tokens.cream, border: "none", borderRadius: 24, padding: "9px 22px", cursor: "pointer", fontFamily: "inherit", fontWeight: 500, transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(26,20,16,0.2)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
            Book a Demo →
          </button>
        </div>
      </nav>

      {/* HERO */}
      <div style={{ ...S.section, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center", minHeight: "90vh" }}>
        <div style={{ animation: "fadeUp 0.8s ease both" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: tokens.rosePale, border: `1px solid rgba(244,167,185,0.4)`, borderRadius: 50, padding: "5px 16px 5px 10px", fontSize: 12, color: tokens.rose, fontWeight: 500, marginBottom: 24 }}>
            <span style={{ width: 6, height: 6, background: tokens.rose, borderRadius: "50%", animation: "pulse 2s infinite", display: "inline-block" }} />
            AI-Powered · WhatsApp Automation · 24/7 Active
          </div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(42px,4.5vw,66px)", fontWeight: 500, lineHeight: 1.1, letterSpacing: -1, marginBottom: 24 }}>
            Turn WhatsApp Messages Into <em style={{ fontStyle: "italic", color: tokens.rose }}>Flower Sales</em> Automatically
          </h1>
          <p style={{ fontSize: 17, color: tokens.muted, lineHeight: 1.75, maxWidth: 480, marginBottom: 40, fontWeight: 300 }}>
            AI-powered customer service and sales automation for modern florists. Never miss an order again.
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 52 }}>
            <button onClick={() => setShowDashboard(true)} style={{ background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`, color: "#fff", border: "none", borderRadius: 50, padding: "14px 32px", fontSize: 15, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 8, transition: "all 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = `0 10px 30px rgba(224,122,153,0.4)`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
              🌸 Book a Demo
            </button>
            <button onClick={() => setShowDashboard(true)} style={{ background: "transparent", color: tokens.dark, border: `1.5px solid ${tokens.beigeMid}`, borderRadius: 50, padding: "13px 30px", fontSize: 15, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 8, transition: "all 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = tokens.dark; e.currentTarget.style.background = tokens.dark; e.currentTarget.style.color = tokens.cream; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = tokens.beigeMid; e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = tokens.dark; }}>
              📊 Dashboard Preview
            </button>
          </div>
          <div style={{ display: "flex", gap: 40 }}>
            {[["94%", "Messages auto-replied"], ["3x", "More orders converted"], ["24/7", "Customer support"]].map(([n, l]) => (
              <div key={l}>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 600, color: tokens.dark }}>{n}</div>
                <div style={{ fontSize: 12, color: tokens.muted, marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero phone + dashboard */}
        <div style={{ position: "relative", height: 580, animation: "fadeUp 0.8s 0.2s ease both" }}>
          {/* Phone */}
          <div style={{ position: "absolute", right: 0, top: 0, width: 255, background: "#1a1a1a", borderRadius: 34, padding: "10px 9px", boxShadow: "0 30px 80px rgba(26,20,16,0.25)", animation: "float 6s ease-in-out infinite" }}>
            <div style={{ background: "#0a0a0a", borderRadius: 26, overflow: "hidden", height: 500, display: "flex", flexDirection: "column" }}>
              <div style={{ background: "#075e54", padding: "12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: "50%", background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.sage})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🌺</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#fff" }}>Bloom & Petal AI</div>
                  <div style={{ fontSize: 11, color: "#4caf50" }}>● Online</div>
                </div>
              </div>
              <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: "12px 10px", background: "#0f0f0f", display: "flex", flexDirection: "column", gap: 8 }}>
                {heroMsgs.map((m, i) => (
                  <div key={i} style={{ alignSelf: m.role === "customer" ? "flex-end" : "flex-start", maxWidth: "85%" }}>
                    <div style={{ background: m.role === "customer" ? "#25d366" : "#2a2a2a", color: m.role === "customer" ? "#fff" : "#e8e8e8", borderRadius: 14, borderBottomRightRadius: m.role === "customer" ? 3 : 14, borderBottomLeftRadius: m.role === "ai" ? 3 : 14, padding: "8px 11px", fontSize: 11.5, lineHeight: 1.55, whiteSpace: "pre-line" }}>{m.msg}</div>
                  </div>
                ))}
                {heroTyping && (
                  <div style={{ alignSelf: "flex-start" }}>
                    <div style={{ background: "#2a2a2a", borderRadius: 14, borderBottomLeftRadius: 3, padding: "10px 14px", display: "flex", gap: 4 }}>
                      {[0, 0.2, 0.4].map((d, i) => <div key={i} style={{ width: 6, height: 6, background: "#888", borderRadius: "50%", animation: `pulse 1.4s ${d}s ease-in-out infinite` }} />)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* Floating dashboard card */}
          <div style={{ position: "absolute", left: 0, bottom: 30, width: 270, background: tokens.white, borderRadius: 18, padding: 20, boxShadow: "0 20px 60px rgba(26,20,16,0.14)", border: `1px solid ${tokens.beigeMid}`, animation: "floatSlow 8s ease-in-out infinite", cursor: "pointer" }} onClick={() => setShowDashboard(true)}>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 1, color: tokens.muted, marginBottom: 14 }}>Today's Overview — Click to Explore</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
              {[["47", "Orders"], ["$2,840", "Revenue"]].map(([v, l]) => (
                <div key={l} style={{ background: tokens.beige, borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 600, color: tokens.dark }}>{v}</div>
                  <div style={{ fontSize: 10, color: tokens.muted }}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 11, color: tokens.muted, display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span>AI Handled</span><span>94%</span>
            </div>
            <div style={{ height: 5, background: tokens.beige, borderRadius: 3, overflow: "hidden" }}>
              <div style={{ width: "94%", height: "100%", background: `linear-gradient(90deg, ${tokens.rose}, ${tokens.roseDark})`, borderRadius: 3 }} />
            </div>
          </div>
          {/* AI badge */}
          <div style={{ position: "absolute", right: 55, bottom: 190, background: tokens.sage, color: "#fff", fontSize: 11, fontWeight: 500, padding: "5px 12px", borderRadius: 50, boxShadow: "0 4px 16px rgba(138,173,140,0.4)", animation: "float 5s 1s ease-in-out infinite", whiteSpace: "nowrap" }}>
            ✨ Replied in 1.2s
          </div>
        </div>
      </div>

      {/* DASHBOARD CTA BANNER */}
      <div style={{ background: tokens.dark, padding: "60px 6%", textAlign: "center" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 2, color: tokens.rose, marginBottom: 16 }}>— Live Dashboard —</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(32px,4vw,52px)", fontWeight: 500, color: tokens.cream, marginBottom: 20, lineHeight: 1.15 }}>
            See the Full Admin Dashboard <em style={{ fontStyle: "italic", color: tokens.rose }}>in Action</em>
          </h2>
          <p style={{ fontSize: 15, color: "rgba(250,247,242,0.55)", lineHeight: 1.7, marginBottom: 36 }}>
            Explore a fully interactive florist dashboard with real navigation, charts, conversation management, order tracking, and analytics — not a screenshot.
          </p>
          <button onClick={() => setShowDashboard(true)} style={{ background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`, color: "#fff", border: "none", borderRadius: 50, padding: "16px 40px", fontSize: 16, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.25s", display: "inline-flex", alignItems: "center", gap: 10 }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 12px 36px rgba(224,122,153,0.45)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
            🗂️ Open Interactive Dashboard →
          </button>
          <div style={{ display: "flex", justifyContent: "center", gap: 40, marginTop: 44 }}>
            {[["7", "Dashboard Pages"], ["Live", "Demo Data"], ["Real", "Navigation"]].map(([v, l]) => (
              <div key={l} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30, fontWeight: 600, color: tokens.cream }}>{v}</div>
                <div style={{ fontSize: 11, color: "rgba(250,247,242,0.4)", marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div id="features" style={{ ...S.section }}>
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: tokens.rose, marginBottom: 14 }}>— Features —</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(36px,4vw,54px)", fontWeight: 500, lineHeight: 1.15, marginBottom: 16 }}>Everything Your <em style={{ fontStyle: "italic", color: tokens.rose }}>Florist Business</em> Needs</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
          {[
            ["💬", "Instant WhatsApp Replies", "AI responds to every message in under 2 seconds, 24/7, in your brand's voice."],
            ["🛒", "Automatic Order Taking", "Customers browse, select, and order — all within WhatsApp."],
            ["🚚", "Delivery Confirmations", "Automatic updates from order to doorstep keep customers informed."],
            ["💐", "Smart Recommendations", "AI understands occasion, budget, and preferences to upsell perfectly."],
            ["🤝", "Human Handoff", "Complex situations escalate seamlessly with full conversation context."],
            ["📊", "Sales Analytics", "Real-time insights on orders, revenue, peak hours, and top products."],
            ["⭐", "24/7 Support", "No holidays, no sick days. Always available, always on-brand."],
            ["💌", "Customer Follow-Ups", "Automated post-delivery feedback and loyalty offers drive repeat business."],
          ].map(([icon, title, desc]) => (
            <div key={title} style={{ background: tokens.white, border: `1px solid ${tokens.beigeMid}`, borderRadius: 18, padding: "26px 26px", transition: "all 0.3s", cursor: "default" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(26,20,16,0.09)"; e.currentTarget.style.borderColor = tokens.roseMid; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; e.currentTarget.style.borderColor = tokens.beigeMid; }}>
              <div style={{ width: 46, height: 46, background: tokens.sagePale, borderRadius: 13, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 16 }}>{icon}</div>
              <div style={{ fontSize: 15, fontWeight: 500, color: tokens.dark, marginBottom: 8 }}>{title}</div>
              <div style={{ fontSize: 13.5, color: tokens.muted, lineHeight: 1.65 }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* DEMO */}
      <div id="demo" style={{ background: tokens.beige, padding: "100px 6%" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 60, alignItems: "start" }}>
          <div>
            <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: tokens.rose, marginBottom: 14 }}>— Live Chat Demo —</div>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(32px,3.5vw,48px)", fontWeight: 500, lineHeight: 1.15, marginBottom: 20 }}>Try the AI <em style={{ fontStyle: "italic", color: tokens.rose }}>Right Now</em></h2>
            <p style={{ fontSize: 15, color: tokens.muted, lineHeight: 1.75, marginBottom: 28 }}>Send a message and watch how FlowerFlow AI responds — exactly as your customers would experience it.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {["🌹 Roses for today?", "💕 Romantic under $50", "🚚 Deliver today?", "🎂 Birthday flowers?"].map(q => (
                <button key={q} onClick={() => { setDemoInput(q.replace(/^[^\s]+\s/, "")); }} style={{ fontSize: 12, background: tokens.rosePale, border: `1px solid ${tokens.roseMid}`, color: tokens.rose, borderRadius: 20, padding: "6px 14px", cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = tokens.roseMid}
                  onMouseLeave={e => e.currentTarget.style.background = tokens.rosePale}>
                  {q}
                </button>
              ))}
            </div>
          </div>
          {/* Chat simulator */}
          <div style={{ background: tokens.white, borderRadius: 20, overflow: "hidden", boxShadow: "0 20px 60px rgba(26,20,16,0.12)", border: `1px solid ${tokens.beigeMid}` }}>
            <div style={{ background: "#075e54", padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: "50%", background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.sage})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🌸</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: "#fff" }}>Bloom & Petal Florals</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>● FlowerFlow AI · Always Online</div>
              </div>
            </div>
            <div style={{ height: 380, overflowY: "auto", padding: "18px 16px", background: "#e5ddd5", display: "flex", flexDirection: "column", gap: 10 }}>
              {demoMsgs.map((m, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: m.role === "customer" ? "flex-end" : "flex-start", maxWidth: "82%", alignSelf: m.role === "customer" ? "flex-end" : "flex-start" }}>
                  <div style={{ background: m.role === "customer" ? "#dcf8c6" : "#fff", borderRadius: 12, borderBottomRightRadius: m.role === "customer" ? 3 : 12, borderBottomLeftRadius: m.role === "ai" ? 3 : 12, padding: "9px 13px", fontSize: 13, lineHeight: 1.55, color: "#333", whiteSpace: "pre-line", boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }}>{m.msg}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: "10px 12px", background: "#f0f0f0", borderTop: "1px solid #ddd", display: "flex", gap: 8 }}>
              <input value={demoInput} onChange={e => setDemoInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendDemo()} placeholder="Type a message..." style={{ flex: 1, background: "#fff", border: "none", borderRadius: 22, padding: "10px 14px", fontSize: 13, fontFamily: "inherit", color: "#333", outline: "none" }} />
              <button onClick={sendDemo} style={{ width: 38, height: 38, background: "#25d366", border: "none", borderRadius: "50%", cursor: "pointer", fontSize: 16 }}>↑</button>
            </div>
          </div>
        </div>
      </div>

      {/* PRICING */}
      <div id="pricing" style={{ ...S.section, textAlign: "center" }}>
        <div style={{ marginBottom: 60 }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: tokens.rose, marginBottom: 14 }}>— Pricing —</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(36px,4vw,54px)", fontWeight: 500, lineHeight: 1.15 }}>Simple, <em style={{ fontStyle: "italic", color: tokens.rose }}>Honest</em> Pricing</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 22, maxWidth: 980, margin: "0 auto", alignItems: "start" }}>
          {[
            { plan: "Starter", price: "$49", desc: "For small shops starting with AI automation.", features: ["500 AI conversations/mo", "WhatsApp integration", "Basic product catalog", "Order management", "Email support"], featured: false },
            { plan: "Professional", price: "$129", desc: "Everything a growing florist needs to scale.", features: ["Unlimited conversations", "WhatsApp + Instagram DMs", "Smart upsell recommendations", "Delivery zone management", "Analytics dashboard", "Human handoff workflows", "Priority support"], featured: true },
            { plan: "Enterprise", price: "Custom", desc: "For multi-location chains and high-volume ops.", features: ["Everything in Professional", "Multiple shop locations", "Custom AI voice & personality", "CRM & POS integration", "Dedicated account manager", "SLA guarantee"], featured: false },
          ].map(p => (
            <div key={p.plan} style={{ background: p.featured ? tokens.dark : tokens.white, border: `1px solid ${p.featured ? tokens.dark : tokens.beigeMid}`, borderRadius: 22, padding: "36px 30px", position: "relative", transform: p.featured ? "translateY(-10px)" : "none", boxShadow: p.featured ? "0 20px 60px rgba(26,20,16,0.2)" : "none", transition: "all 0.3s" }}
              onMouseEnter={e => { if (!p.featured) { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(26,20,16,0.1)"; } }}
              onMouseLeave={e => { if (!p.featured) { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; } }}>
              {p.featured && <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`, color: "#fff", fontSize: 11, fontWeight: 600, padding: "4px 16px", borderRadius: 20, whiteSpace: "nowrap" }}>⭐ Most Popular</div>}
              <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 2, color: p.featured ? "rgba(250,247,242,0.5)" : tokens.muted, marginBottom: 10 }}>{p.plan}</div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: p.price === "Custom" ? 36 : 52, fontWeight: 500, color: p.featured ? tokens.cream : tokens.dark, lineHeight: 1, marginBottom: 6 }}>{p.price}</div>
              <div style={{ fontSize: 13, color: p.featured ? "rgba(250,247,242,0.5)" : tokens.muted, marginBottom: 22 }}>per month</div>
              <p style={{ fontSize: 13.5, color: p.featured ? "rgba(250,247,242,0.6)" : tokens.muted, lineHeight: 1.65, marginBottom: 26 }}>{p.desc}</p>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 11, marginBottom: 30, textAlign: "left" }}>
                {p.features.map(f => (
                  <li key={f} style={{ display: "flex", gap: 9, fontSize: 13.5, color: p.featured ? "rgba(250,247,242,0.8)" : tokens.darkSoft, alignItems: "flex-start" }}>
                    <div style={{ width: 18, height: 18, borderRadius: "50%", background: p.featured ? "rgba(138,173,140,0.2)" : tokens.sagePale, color: p.featured ? tokens.sage : tokens.sageDark, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, flexShrink: 0, marginTop: 1 }}>✓</div>
                    {f}
                  </li>
                ))}
              </ul>
              <button onClick={() => setShowDashboard(true)} style={{ width: "100%", padding: 13, borderRadius: 50, fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", border: "none", background: p.featured ? `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})` : tokens.beige, color: p.featured ? "#fff" : tokens.dark, transition: "all 0.2s" }}
                onMouseEnter={e => { if (!p.featured) { e.currentTarget.style.background = tokens.dark; e.currentTarget.style.color = tokens.cream; } else { e.currentTarget.style.boxShadow = `0 8px 24px rgba(224,122,153,0.4)`; e.currentTarget.style.transform = "translateY(-1px)"; } }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = ""; e.currentTarget.style.transform = ""; if (!p.featured) { e.currentTarget.style.background = tokens.beige; e.currentTarget.style.color = tokens.dark; } }}>
                {p.plan === "Enterprise" ? "Contact Sales →" : "Start Free Trial →"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* FINAL CTA */}
      <div style={{ background: tokens.darkMid, padding: "100px 6%", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-50%", left: "-10%", width: "50%", height: "200%", background: `radial-gradient(ellipse, rgba(244,167,185,0.07) 0%, transparent 60%)`, pointerEvents: "none" }} />
        <div style={{ maxWidth: 640, margin: "0 auto", position: "relative" }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: tokens.rose, marginBottom: 16 }}>— Get Started —</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(38px,5vw,62px)", fontWeight: 500, color: tokens.cream, lineHeight: 1.12, marginBottom: 20 }}>
            Let AI Handle Your <em style={{ fontStyle: "italic", color: tokens.rose }}>Flower Orders</em>
          </h2>
          <p style={{ fontSize: 15, color: "rgba(250,247,242,0.5)", lineHeight: 1.7, marginBottom: 44 }}>Join 200+ florist businesses already using FlowerFlow AI to grow their sales and delight their customers.</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
            <button onClick={() => setShowDashboard(true)} style={{ background: tokens.cream, color: tokens.dark, border: "none", borderRadius: 50, padding: "15px 36px", fontSize: 15, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 10px 30px rgba(0,0,0,0.3)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
              🗓️ Schedule a Demo
            </button>
            <button style={{ background: "transparent", color: "rgba(250,247,242,0.7)", border: "1.5px solid rgba(250,247,242,0.2)", borderRadius: 50, padding: "14px 30px", fontSize: 15, cursor: "pointer", fontFamily: "inherit", transition: "all 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(250,247,242,0.5)"; e.currentTarget.style.color = tokens.cream; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(250,247,242,0.2)"; e.currentTarget.style.color = "rgba(250,247,242,0.7)"; }}>
              ✉️ Contact Us
            </button>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{ background: tokens.dark, padding: "50px 6% 32px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 40, paddingBottom: 40, borderBottom: `1px solid rgba(255,255,255,0.07)` }}>
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 600, color: tokens.cream, marginBottom: 10 }}>FlowerFlow<span style={{ color: tokens.rose }}> AI</span></div>
            <div style={{ fontSize: 13, color: "rgba(250,247,242,0.45)", lineHeight: 1.7, maxWidth: 250 }}>AI-powered WhatsApp automation and sales assistant for modern florist businesses.</div>
          </div>
          {[["Product", ["Features", "Pricing", "Dashboard", "Integrations"]], ["Company", ["About Us", "Blog", "Careers", "Contact"]], ["Legal", ["Privacy", "Terms", "GDPR", "Security"]]].map(([title, links]) => (
            <div key={title}>
              <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 2, color: "rgba(250,247,242,0.7)", fontWeight: 600, marginBottom: 14 }}>{title}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {links.map(l => <span key={l} style={{ fontSize: 13, color: "rgba(250,247,242,0.45)", cursor: "pointer", transition: "color 0.2s" }} onMouseEnter={e => e.target.style.color = tokens.rose} onMouseLeave={e => e.target.style.color = "rgba(250,247,242,0.45)"}>{l}</span>)}
              </div>
            </div>
          ))}
        </div>
        <div style={{ maxWidth: 1200, margin: "28px auto 0", display: "flex", justifyContent: "space-between", fontSize: 12, color: "rgba(250,247,242,0.35)", flexWrap: "wrap", gap: 12 }}>
          <div>© 2025 FlowerFlow AI. All rights reserved.</div>
          <div>Made with 🌸 for florists everywhere</div>
        </div>
      </div>

      {/* Floating WA button */}
      <button onClick={() => document.getElementById("demo").scrollIntoView({ behavior: "smooth" })} style={{ position: "fixed", bottom: 28, right: 28, width: 54, height: 54, background: "#25d366", border: "none", borderRadius: "50%", cursor: "pointer", boxShadow: "0 4px 20px rgba(37,211,102,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, zIndex: 1000, transition: "all 0.3s" }}
        onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.1)"; e.currentTarget.style.boxShadow = "0 6px 28px rgba(37,211,102,0.5)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 4px 20px rgba(37,211,102,0.4)"; }}>
        💬
      </button>
    </div>
  );
}
