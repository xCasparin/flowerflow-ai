"use client";

import { useEffect, useState } from "react";
import { tokens } from "@/lib/tokens";

const STORAGE_KEY = "ff_cookie_consent";

/**
 * Cookie consent banner — minimal GDPR-style accept/decline UX. The choice
 * is persisted to localStorage so the banner only appears once per browser.
 *
 * NOTE: This is intentionally a placeholder for a real consent management
 * platform (CookieYes, OneTrust, etc.) once analytics is wired up.
 */
export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Reading localStorage is a browser-only operation, so we have to do it
    // post-mount. This is exactly the "sync external system → React state"
    // pattern Effects exist for; the lint rule is a false positive here.
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      // localStorage blocked (private mode, etc.) — silently skip the banner.
      return;
    }
    if (!stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(true);
    }
  }, []);

  const persist = (value: "accepted" | "declined") => {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* noop */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      style={{
        position: "fixed",
        bottom: 20,
        left: 20,
        right: 20,
        maxWidth: 440,
        zIndex: 9800,
        background: tokens.dark,
        color: tokens.cream,
        padding: "18px 22px",
        borderRadius: 16,
        boxShadow: "0 12px 40px rgba(26,20,16,0.35)",
        fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        animation: "fadeUp 0.4s ease",
      }}
    >
      <div>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 6 }}>
          🍪 We value your privacy
        </div>
        <div
          style={{
            fontSize: 12.5,
            color: "rgba(250,247,242,0.7)",
            lineHeight: 1.6,
          }}
        >
          FlowerFlow uses cookies to improve your experience and analyze site
          usage. Read our{" "}
          <span
            style={{
              color: tokens.rose,
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Privacy Policy
          </span>
          .
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={() => persist("accepted")}
          style={{
            flex: 1,
            background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
            color: "#fff",
            border: "none",
            borderRadius: 50,
            padding: "9px 18px",
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Accept all
        </button>
        <button
          onClick={() => persist("declined")}
          style={{
            background: "transparent",
            color: "rgba(250,247,242,0.7)",
            border: "1px solid rgba(250,247,242,0.2)",
            borderRadius: 50,
            padding: "9px 16px",
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Decline
        </button>
      </div>
    </div>
  );
}
