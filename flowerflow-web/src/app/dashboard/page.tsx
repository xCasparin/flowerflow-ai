import type { Metadata } from "next";
import { DashboardApp } from "@/components/dashboard/DashboardApp";

export const metadata: Metadata = {
  title: "Dashboard · FlowerFlow AI",
  description:
    "Live FlowerFlow AI admin dashboard preview — orders, conversations, deliveries, catalog, and analytics for florist businesses.",
  // Don't index the dashboard route — it's a product preview, not content.
  robots: { index: false, follow: false },
};

/**
 * Dashboard product preview route.
 * Standalone shell — does not render the marketing nav/footer.
 */
export default function DashboardRoute() {
  return <DashboardApp />;
}
