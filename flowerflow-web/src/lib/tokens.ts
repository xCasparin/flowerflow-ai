/**
 * FlowerFlow AI — Design tokens
 * Single source of truth for colors used across the marketing site
 * and dashboard. Keep this in sync with `src/app/globals.css`.
 */
export const tokens = {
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
} as const;

export type TokenKey = keyof typeof tokens;

/** Recharts tooltip style shared across all dashboard charts. */
export const customTooltipStyle = {
  background: tokens.darkMid,
  border: "none",
  borderRadius: 10,
  color: "#f5f0ea",
  fontSize: 12,
  padding: "8px 14px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
} as const;

export const PIE_COLORS = [
  tokens.rose,
  tokens.sage,
  tokens.roseMid,
  tokens.sageDark,
  tokens.beigeMid,
];
