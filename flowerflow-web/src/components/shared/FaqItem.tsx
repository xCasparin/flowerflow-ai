"use client";

import { useState } from "react";
import { tokens } from "@/lib/tokens";

/**
 * Expanding FAQ row. Extracted as its own component so we can use `useState`
 * per item without violating the rules of hooks inside a `.map()`.
 */
export function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ borderBottom: `1px solid ${tokens.beigeMid}`, padding: "20px 0" }}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontFamily: "inherit",
          fontSize: 15,
          fontWeight: 500,
          color: tokens.dark,
          textAlign: "left",
          gap: 16,
        }}
      >
        {q}
        <span
          aria-hidden="true"
          style={{
            fontSize: 20,
            color: tokens.rose,
            flexShrink: 0,
            transition: "transform 0.2s",
            transform: open ? "rotate(45deg)" : "none",
          }}
        >
          +
        </span>
      </button>
      {open && (
        <div
          style={{
            fontSize: 14,
            color: tokens.muted,
            lineHeight: 1.75,
            marginTop: 12,
            paddingRight: 32,
          }}
        >
          {a}
        </div>
      )}
    </div>
  );
}
