"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "@/components/shared/KpiCard";
import { revenueData } from "@/lib/mock-data";
import { customTooltipStyle, tokens } from "@/lib/tokens";

const SALES_DAYS = [
  { day: "Mon", orders: 18 },
  { day: "Tue", orders: 22 },
  { day: "Wed", orders: 15 },
  { day: "Thu", orders: 26 },
  { day: "Fri", orders: 34 },
  { day: "Sat", orders: 42 },
  { day: "Sun", orders: 28 },
];

const OCCASIONS = [
  { label: "Valentine's Day", pct: 28, color: tokens.rose },
  { label: "Birthdays", pct: 22, color: tokens.roseMid },
  { label: "Anniversaries", pct: 18, color: tokens.sage },
  { label: "Mother's Day", pct: 16, color: tokens.sageDark },
  { label: "Weddings", pct: 10, color: tokens.beigeMid },
  { label: "Other", pct: 6, color: tokens.light },
];

export function AnalyticsPage() {
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1
          style={{
            fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
            fontSize: 32,
            fontWeight: 500,
            color: tokens.dark,
          }}
        >
          Analytics
        </h1>
        <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>
          Performance insights for Bloom & Petal Florals — last 12 months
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
        <KpiCard label="Annual Revenue" value="$87.2k" change="34% YoY" changeType="up" icon="📈" />
        <KpiCard label="Total Orders" value="1,649" change="28% YoY" changeType="up" icon="📦" />
        <KpiCard label="Avg Order Value" value="$52.9" change="$6.2 increase" changeType="up" icon="💵" />
        <KpiCard label="AI Efficiency" value="94%" change="from 71% last year" changeType="up" icon="🤖" />
      </div>
      <div style={{ marginBottom: 20 }}>
        <div
          style={{
            background: tokens.white,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 16,
            padding: 24,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: 1,
              color: tokens.muted,
              marginBottom: 20,
            }}
          >
            Monthly Revenue & Orders
          </div>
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
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 11, fill: tokens.muted }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11, fill: tokens.muted }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={customTooltipStyle} />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="revenue"
                stroke={tokens.rose}
                strokeWidth={2.5}
                fill="url(#revGrad2)"
                name="Revenue ($)"
              />
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="orders"
                stroke={tokens.sage}
                strokeWidth={2}
                fill="url(#ordGrad)"
                name="Orders"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div
          style={{
            background: tokens.white,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 16,
            padding: 24,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: 1,
              color: tokens.muted,
              marginBottom: 20,
            }}
          >
            Best Sales Days
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={SALES_DAYS}>
              <CartesianGrid strokeDasharray="3 3" stroke={tokens.beigeMid} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: tokens.muted }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={customTooltipStyle} />
              <Bar dataKey="orders" fill={tokens.rose} radius={[5, 5, 0, 0]} name="Avg Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div
          style={{
            background: tokens.white,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 16,
            padding: 24,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: 1,
              color: tokens.muted,
              marginBottom: 18,
            }}
          >
            Top Occasions
          </div>
          {OCCASIONS.map((o) => (
            <div key={o.label} style={{ marginBottom: 14 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12,
                  color: tokens.darkSoft,
                  marginBottom: 5,
                }}
              >
                <span>{o.label}</span>
                <span style={{ fontWeight: 600 }}>{o.pct}%</span>
              </div>
              <div
                style={{
                  height: 6,
                  background: tokens.beige,
                  borderRadius: 3,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${o.pct * 3.57}%`,
                    height: "100%",
                    background: o.color,
                    borderRadius: 3,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
