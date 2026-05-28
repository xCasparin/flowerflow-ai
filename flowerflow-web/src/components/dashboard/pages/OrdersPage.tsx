"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { orders } from "@/lib/mock-data";
import { tokens } from "@/lib/tokens";
import type { OrderStatus } from "@/lib/types";

type Filter = "all" | OrderStatus;

const FILTERS: Filter[] = ["all", "pending", "processing", "delivered"];

export function OrdersPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 24,
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: 32,
              fontWeight: 500,
              color: tokens.dark,
            }}
          >
            Orders
          </h1>
          <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>
            {orders.length} orders today · $2,840 revenue
          </p>
        </div>
        <button
          style={{
            background: tokens.rose,
            color: "#fff",
            border: "none",
            borderRadius: 24,
            padding: "10px 20px",
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "inherit",
            fontWeight: 500,
          }}
        >
          + New Order
        </button>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "6px 16px",
              borderRadius: 20,
              border: `1px solid ${filter === f ? tokens.rose : tokens.beigeMid}`,
              background: filter === f ? tokens.rosePale : "transparent",
              color: filter === f ? tokens.rose : tokens.muted,
              fontSize: 12,
              cursor: "pointer",
              fontFamily: "inherit",
              textTransform: "capitalize",
              transition: "all 0.15s",
            }}
          >
            {f === "all" ? "All Orders" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      <div
        style={{
          background: tokens.white,
          border: `1px solid ${tokens.beigeMid}`,
          borderRadius: 16,
          overflow: "hidden",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: tokens.beige }}>
              {[
                "Order ID",
                "Customer",
                "Product",
                "Amount",
                "Channel",
                "Time",
                "Status",
                "Actions",
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                    color: tokens.muted,
                    padding: "12px 16px",
                    textAlign: "left",
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr
                key={o.id}
                onMouseEnter={(e) => (e.currentTarget.style.background = tokens.rosePale)}
                onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                style={{
                  borderTop: `1px solid ${tokens.beige}`,
                  transition: "background 0.15s",
                }}
              >
                <td
                  style={{
                    fontSize: 12,
                    color: tokens.light,
                    padding: "13px 16px",
                    fontFamily: "monospace",
                  }}
                >
                  {o.id}
                </td>
                <td
                  style={{
                    fontSize: 13,
                    color: tokens.dark,
                    padding: "13px 16px",
                    fontWeight: 500,
                  }}
                >
                  {o.customer}
                </td>
                <td style={{ fontSize: 13, color: tokens.darkSoft, padding: "13px 16px" }}>
                  {o.product}
                </td>
                <td
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: tokens.dark,
                    padding: "13px 16px",
                  }}
                >
                  ${o.amount}
                </td>
                <td style={{ padding: "13px 16px" }}>
                  <span
                    style={{
                      fontSize: 11,
                      background:
                        o.channel === "AI"
                          ? "rgba(138,173,140,0.15)"
                          : "rgba(244,167,185,0.15)",
                      color: o.channel === "AI" ? tokens.sageDark : tokens.rose,
                      padding: "3px 9px",
                      borderRadius: 20,
                    }}
                  >
                    {o.channel === "AI" ? "🤖 AI" : "👤 Staff"}
                  </span>
                </td>
                <td style={{ fontSize: 12, color: tokens.muted, padding: "13px 16px" }}>
                  {o.time}
                </td>
                <td style={{ padding: "13px 16px" }}>
                  <StatusBadge status={o.status} />
                </td>
                <td style={{ padding: "13px 16px" }}>
                  <button
                    style={{
                      fontSize: 11,
                      background: "transparent",
                      border: `1px solid ${tokens.beigeMid}`,
                      borderRadius: 8,
                      padding: "4px 10px",
                      cursor: "pointer",
                      color: tokens.muted,
                      fontFamily: "inherit",
                    }}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
