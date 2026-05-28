"use client";

import type { CSSProperties } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "@/components/shared/KpiCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  orders,
  productData,
  revenueData,
  weeklyData,
} from "@/lib/mock-data";
import { customTooltipStyle, PIE_COLORS, tokens } from "@/lib/tokens";

const HEADING_STYLE: CSSProperties = {
  fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
  fontSize: 32,
  fontWeight: 500,
  color: tokens.dark,
  marginBottom: 4,
};

const SECTION_LABEL: CSSProperties = {
  fontSize: 12,
  fontWeight: 500,
  textTransform: "uppercase",
  letterSpacing: 1,
  color: tokens.muted,
  marginBottom: 18,
};

export function OverviewPage() {
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={HEADING_STYLE}>Good afternoon, Bloom & Petal 🌸</h1>
        <p style={{ fontSize: 14, color: tokens.muted }}>
          Here&apos;s what&apos;s happening with your shop today — AI handled
          94% of all conversations.
        </p>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <KpiCard label="Orders Today" value="47" change="18% vs yesterday" changeType="up" icon="📦" />
        <KpiCard label="Revenue Today" value="$2,840" change="24% vs last week" changeType="up" icon="💰" />
        <KpiCard label="AI Handled" value="94%" change="3% this week" changeType="up" icon="🤖" />
        <KpiCard label="Avg Response" value="1.4s" change="92% faster" changeType="up" icon="⚡" />
        <KpiCard label="Pending Orders" value="8" change="2 new" changeType="up" icon="⏳" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        <div
          style={{
            background: tokens.white,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 16,
            padding: 22,
          }}
        >
          <div style={SECTION_LABEL}>Revenue This Year</div>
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
              <YAxis
                tick={{ fontSize: 11, fill: tokens.muted }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={customTooltipStyle}
                formatter={(v) => [`$${Number(v).toLocaleString()}`, "Revenue"]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke={tokens.rose}
                strokeWidth={2}
                fill="url(#revGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div
          style={{
            background: tokens.white,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 16,
            padding: 22,
          }}
        >
          <div style={SECTION_LABEL}>AI vs Human Conversations (This Week)</div>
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
        <div
          style={{
            background: tokens.white,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 16,
            padding: 22,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <div
              style={{
                fontSize: 12,
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: 1,
                color: tokens.muted,
              }}
            >
              Recent Orders
            </div>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Order", "Customer", "Product", "Amount", "Status"].map((h) => (
                  <th
                    key={h}
                    style={{
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                      color: tokens.muted,
                      padding: "0 0 10px",
                      textAlign: "left",
                      fontWeight: 500,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((o) => (
                <tr key={o.id} style={{ borderTop: `1px solid ${tokens.beige}` }}>
                  <td style={{ fontSize: 12, color: tokens.light, padding: "10px 0" }}>
                    {o.id}
                  </td>
                  <td style={{ fontSize: 13, color: tokens.dark, padding: "10px 8px 10px 0" }}>
                    {o.customer.split(" ")[0]}{" "}
                    {o.customer.split(" ")[1]?.[0]}.
                  </td>
                  <td
                    style={{
                      fontSize: 13,
                      color: tokens.darkSoft,
                      padding: "10px 8px 10px 0",
                      maxWidth: 160,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {o.product}
                  </td>
                  <td
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: tokens.dark,
                      padding: "10px 8px 10px 0",
                    }}
                  >
                    ${o.amount}
                  </td>
                  <td style={{ padding: "10px 0" }}>
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div
          style={{
            background: tokens.white,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 16,
            padding: 22,
          }}
        >
          <div style={SECTION_LABEL}>Top Products</div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={productData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >
                {productData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={customTooltipStyle}
                formatter={(v) => [`${v}%`, ""]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
            {productData.map((p, i) => (
              <div
                key={p.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: PIE_COLORS[i],
                      flexShrink: 0,
                    }}
                  />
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
}
