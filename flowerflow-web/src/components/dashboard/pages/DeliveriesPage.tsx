"use client";

import { KpiCard } from "@/components/shared/KpiCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { deliveries } from "@/lib/mock-data";
import { tokens } from "@/lib/tokens";

export function DeliveriesPage() {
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
          Deliveries
        </h1>
        <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>
          5 deliveries today · 2 completed · 3 in progress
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
        <KpiCard label="Total Today" value="5" icon="🚚" />
        <KpiCard label="Completed" value="2" change="on schedule" changeType="up" icon="✅" />
        <KpiCard label="Out for Delivery" value="1" icon="🛵" />
        <KpiCard label="Scheduled" value="2" icon="📅" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {deliveries.map((d) => (
          <div
            key={d.id}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = tokens.roseMid;
              e.currentTarget.style.boxShadow = "0 4px 16px rgba(244,167,185,0.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = tokens.beigeMid;
              e.currentTarget.style.boxShadow = "";
            }}
            style={{
              background: tokens.white,
              border: `1px solid ${tokens.beigeMid}`,
              borderRadius: 14,
              padding: "18px 22px",
              display: "flex",
              alignItems: "center",
              gap: 20,
              transition: "all 0.2s",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background:
                  d.status === "delivered"
                    ? "rgba(76,175,80,0.1)"
                    : d.status === "out_for_delivery"
                      ? "rgba(96,165,250,0.1)"
                      : tokens.rosePale,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                flexShrink: 0,
              }}
            >
              {d.status === "delivered"
                ? "✅"
                : d.status === "out_for_delivery"
                  ? "🛵"
                  : "📅"}
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 6,
                }}
              >
                <div>
                  <span style={{ fontSize: 14, fontWeight: 500, color: tokens.dark }}>
                    {d.customer}
                  </span>
                  <span style={{ fontSize: 12, color: tokens.muted, marginLeft: 10 }}>
                    {d.id}
                  </span>
                </div>
                <StatusBadge status={d.status} />
              </div>
              <div style={{ fontSize: 13, color: tokens.darkSoft, marginBottom: 4 }}>
                {d.product}
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 20,
                  fontSize: 12,
                  color: tokens.muted,
                  flexWrap: "wrap",
                }}
              >
                <span>📍 {d.address}</span>
                <span>👤 {d.driver}</span>
                <span>⏱️ ETA: {d.eta}</span>
                <span style={{ fontWeight: 600, color: tokens.dark }}>${d.amount}</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                style={{
                  fontSize: 11,
                  border: `1px solid ${tokens.beigeMid}`,
                  background: "transparent",
                  borderRadius: 8,
                  padding: "6px 12px",
                  cursor: "pointer",
                  color: tokens.muted,
                  fontFamily: "inherit",
                }}
              >
                Track
              </button>
              {d.status !== "delivered" && (
                <button
                  style={{
                    fontSize: 11,
                    border: "none",
                    background: tokens.rosePale,
                    borderRadius: 8,
                    padding: "6px 12px",
                    cursor: "pointer",
                    color: tokens.rose,
                    fontFamily: "inherit",
                  }}
                >
                  Contact
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
