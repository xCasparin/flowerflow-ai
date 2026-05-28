"use client";

import type { MouseEvent, ReactNode } from "react";
import { tokens } from "@/lib/tokens";

interface KpiCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: "up" | "down";
  icon?: ReactNode;
  /** Renders with a dark background variant (used inside dark dashboard panels). */
  dark?: boolean;
}

/**
 * Single KPI tile (orders today, revenue, etc.). Uses hover effects, so it
 * needs to be a client component — but the styling is otherwise stateless.
 */
export function KpiCard({ label, value, change, changeType, icon, dark }: KpiCardProps) {
  const handleEnter = (e: MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = "translateY(-2px)";
    e.currentTarget.style.boxShadow = dark
      ? "0 8px 24px rgba(0,0,0,0.3)"
      : "0 8px 24px rgba(26,20,16,0.1)";
  };

  const handleLeave = (e: MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = "";
    e.currentTarget.style.boxShadow = "";
  };

  return (
    <div
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={{
        background: dark ? "rgba(255,255,255,0.05)" : tokens.white,
        border: `1px solid ${dark ? "rgba(255,255,255,0.07)" : tokens.beigeMid}`,
        borderRadius: 16,
        padding: "20px 22px",
        transition: "transform 0.2s, box-shadow 0.2s",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: "1px",
              color: dark ? "rgba(250,247,242,0.45)" : tokens.muted,
              marginBottom: 8,
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: 32,
              fontWeight: 600,
              color: dark ? "#f5f0ea" : tokens.dark,
              lineHeight: 1,
            }}
          >
            {value}
          </div>
        </div>
        <div style={{ fontSize: 22, opacity: 0.8 }}>{icon}</div>
      </div>
      {change && (
        <div
          style={{
            fontSize: 12,
            marginTop: 10,
            color: changeType === "up" ? tokens.green : tokens.red,
          }}
        >
          {changeType === "up" ? "↑" : "↓"} {change}
        </div>
      )}
    </div>
  );
}
