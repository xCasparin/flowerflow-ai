import { tokens } from "@/lib/tokens";
import type { OrderStatus } from "@/lib/types";

interface BadgeStyle {
  bg: string;
  color: string;
  label: string;
}

const STYLES: Record<OrderStatus, BadgeStyle> = {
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

/** Pill-shaped status indicator used in tables and cards across the dashboard. */
export function StatusBadge({ status }: { status: OrderStatus }) {
  const s = STYLES[status] ?? STYLES.active;
  return (
    <span
      style={{
        background: s.bg,
        color: s.color,
        fontSize: 11,
        fontWeight: 500,
        padding: "3px 10px",
        borderRadius: 20,
        whiteSpace: "nowrap",
      }}
    >
      {s.label}
    </span>
  );
}
