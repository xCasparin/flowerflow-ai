"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { tokens } from "@/lib/tokens";
import { scrollToSection } from "@/lib/scroll";

interface NavProps {
  /** Open the booking modal (controlled by the parent landing page). */
  onBookDemo: () => void;
}

const SECTIONS = [
  ["Features", "features"],
  ["Demo", "demo"],
  ["Pricing", "pricing"],
] as const;

/**
 * Sticky site nav. "Dashboard" links into the standalone /dashboard route.
 * Section buttons smooth-scroll within the landing page when present.
 */
export function Nav({ onBookDemo }: NavProps) {
  const router = useRouter();

  const handleHoverEnter = (e: MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.color = tokens.rose;
  };
  const handleHoverLeave = (e: MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.color = tokens.muted;
  };

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "rgba(250,247,242,0.9)",
        backdropFilter: "blur(20px)",
        borderBottom: `1px solid rgba(244,167,185,0.2)`,
        padding: "0 6%",
        height: 68,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}
        onClick={() => scrollToSection("home")}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
          }}
        >
          🌸
        </div>
        <span
          style={{
            fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
            fontSize: 22,
            fontWeight: 600,
            color: tokens.dark,
          }}
        >
          FlowerFlow<span style={{ color: tokens.rose }}> AI</span>
        </span>
      </div>
      <div style={{ display: "flex", gap: 28 }}>
        {SECTIONS.map(([label, id]) => (
          <button
            key={id}
            onClick={() => scrollToSection(id)}
            onMouseEnter={handleHoverEnter}
            onMouseLeave={handleHoverLeave}
            style={{
              fontSize: 14,
              color: tokens.muted,
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              fontWeight: 400,
              borderBottom: "2px solid transparent",
              paddingBottom: 2,
              transition: "all 0.2s",
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <button
          onClick={() => router.push("/dashboard")}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = tokens.rose;
            e.currentTarget.style.color = tokens.rose;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = tokens.beigeMid;
            e.currentTarget.style.color = tokens.darkSoft;
          }}
          style={{
            fontSize: 13,
            background: tokens.beige,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 24,
            padding: "8px 18px",
            cursor: "pointer",
            color: tokens.darkSoft,
            fontFamily: "inherit",
            transition: "all 0.2s",
          }}
        >
          📊 Dashboard
        </button>
        <button
          onClick={onBookDemo}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "0 6px 20px rgba(26,20,16,0.2)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "";
            e.currentTarget.style.boxShadow = "";
          }}
          style={{
            fontSize: 13,
            background: tokens.dark,
            color: tokens.cream,
            border: "none",
            borderRadius: 24,
            padding: "9px 22px",
            cursor: "pointer",
            fontFamily: "inherit",
            fontWeight: 500,
            transition: "all 0.2s",
          }}
        >
          Book a Demo →
        </button>
      </div>
    </nav>
  );
}
