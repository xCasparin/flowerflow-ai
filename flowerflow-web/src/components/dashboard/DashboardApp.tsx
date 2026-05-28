"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { conversations, dashboardNavItems, orders, type DashboardPageId } from "@/lib/mock-data";
import { tokens } from "@/lib/tokens";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { CatalogPage } from "./pages/CatalogPage";
import { ConversationsPage } from "./pages/ConversationsPage";
import { DeliveriesPage } from "./pages/DeliveriesPage";
import { OrdersPage } from "./pages/OrdersPage";
import { OverviewPage } from "./pages/OverviewPage";
import { SettingsPage } from "./pages/SettingsPage";

const PAGE_MAP: Record<DashboardPageId, React.ReactNode> = {
  overview: <OverviewPage />,
  conversations: <ConversationsPage />,
  orders: <OrdersPage />,
  deliveries: <DeliveriesPage />,
  catalog: <CatalogPage />,
  analytics: <AnalyticsPage />,
  settings: <SettingsPage />,
};

/**
 * Dashboard shell — fixed top bar + collapsible sidebar + scrollable content.
 *
 * The sidebar state is kept locally; in the real app this would persist to
 * `localStorage` and a per-user preference. The "← Landing" button navigates
 * back to "/" via the Next.js router.
 */
export function DashboardApp() {
  const router = useRouter();
  const [activePage, setActivePage] = useState<DashboardPageId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9000,
        background: tokens.cream,
        display: "flex",
        flexDirection: "column",
        fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif",
      }}
    >
      <div
        style={{
          height: 56,
          background: tokens.white,
          borderBottom: `1px solid ${tokens.beigeMid}`,
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          gap: 16,
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => setSidebarOpen((s) => !s)}
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={sidebarOpen}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: 18,
            color: tokens.muted,
            padding: 4,
          }}
        >
          ☰
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
            }}
          >
            🌸
          </div>
          <span
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: 18,
              fontWeight: 600,
              color: tokens.dark,
            }}
          >
            FlowerFlow <span style={{ color: tokens.rose }}>AI</span>
          </span>
        </div>
        <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              background: tokens.beige,
              borderRadius: 20,
              padding: "6px 16px",
              fontSize: 12,
              color: tokens.muted,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: tokens.green,
                animation: "pulseScale 2s infinite",
              }}
            />
            AI Active · 94% handled today
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 12, color: tokens.muted, textAlign: "right" }}>
            <div style={{ color: tokens.dark, fontWeight: 500 }}>Bloom & Petal</div>
            <div>Miami, FL</div>
          </div>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              color: "#fff",
              fontWeight: 600,
            }}
          >
            BP
          </div>
        </div>
        <button
          onClick={() => router.push("/")}
          style={{
            background: tokens.beige,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 8,
            cursor: "pointer",
            padding: "6px 14px",
            fontSize: 12,
            color: tokens.muted,
            fontFamily: "inherit",
          }}
        >
          ← Landing
        </button>
      </div>
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <div
          style={{
            width: sidebarOpen ? 220 : 0,
            minWidth: sidebarOpen ? 220 : 0,
            background: tokens.white,
            borderRight: `1px solid ${tokens.beigeMid}`,
            display: "flex",
            flexDirection: "column",
            transition: "width 0.25s, min-width 0.25s",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          <div style={{ padding: "20px 12px 12px", flex: 1 }}>
            <div
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 2,
                color: tokens.light,
                padding: "0 10px",
                marginBottom: 10,
              }}
            >
              Navigation
            </div>
            {dashboardNavItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                onMouseEnter={(e) => {
                  if (activePage !== item.id) {
                    e.currentTarget.style.background = tokens.beige;
                    e.currentTarget.style.color = tokens.dark;
                  }
                }}
                onMouseLeave={(e) => {
                  if (activePage !== item.id) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = tokens.muted;
                  }
                }}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "none",
                  background: activePage === item.id ? tokens.rosePale : "transparent",
                  color: activePage === item.id ? tokens.rose : tokens.muted,
                  fontSize: 13,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontWeight: activePage === item.id ? 500 : 400,
                  transition: "all 0.15s",
                  textAlign: "left",
                  marginBottom: 2,
                  borderLeft:
                    activePage === item.id
                      ? `3px solid ${tokens.rose}`
                      : "3px solid transparent",
                }}
              >
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>
                {item.id === "conversations" && (() => {
                  const unreadCount = conversations.reduce((sum, c) => sum + c.unread, 0);
                  return unreadCount > 0 ? (
                    <span
                      style={{
                        marginLeft: "auto",
                        background: tokens.rose,
                        color: "#fff",
                        fontSize: 10,
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {unreadCount}
                    </span>
                  ) : null;
                })()}
                {item.id === "orders" && (() => {
                  const pendingCount = orders.filter(
                    (o) => o.status === "pending" || o.status === "processing",
                  ).length;
                  return pendingCount > 0 ? (
                    <span
                      style={{
                        marginLeft: "auto",
                        background: "rgba(245,158,11,0.15)",
                        color: tokens.amber,
                        fontSize: 10,
                        padding: "1px 7px",
                        borderRadius: 10,
                        flexShrink: 0,
                      }}
                    >
                      {pendingCount}
                    </span>
                  ) : null;
                })()}
              </button>
            ))}
          </div>
          <div
            style={{
              padding: "12px 20px 20px",
              borderTop: `1px solid ${tokens.beige}`,
            }}
          >
            <div style={{ fontSize: 11, color: tokens.muted, marginBottom: 6 }}>Plan</div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 500, color: tokens.dark }}>
                Professional
              </span>
              <span
                style={{
                  fontSize: 10,
                  background: tokens.rosePale,
                  color: tokens.rose,
                  padding: "2px 8px",
                  borderRadius: 10,
                }}
              >
                Active
              </span>
            </div>
          </div>
        </div>
        <div
          style={{
            flex: 1,
            overflow: "auto",
            padding: "28px 32px",
            background: tokens.cream,
          }}
        >
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>{PAGE_MAP[activePage]}</div>
        </div>
      </div>
    </div>
  );
}
