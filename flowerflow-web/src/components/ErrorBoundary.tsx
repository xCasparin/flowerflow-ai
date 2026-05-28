"use client";

import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { tokens } from "@/lib/tokens";

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Top-level error boundary. Catches any uncaught render-time error in the
 * tree and shows a friendly fallback with a Reload button + collapsed
 * technical details.
 *
 * Mounted in `app/layout.tsx` so it wraps every route.
 */
export class ErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // In production this should be forwarded to Sentry / Datadog / etc.
    console.error("App crash:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 40,
            fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif",
            background: tokens.cream,
            color: tokens.dark,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 56, marginBottom: 16 }}>🌸</div>
          <h1
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: 32,
              fontWeight: 500,
              marginBottom: 10,
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              fontSize: 14,
              color: tokens.muted,
              maxWidth: 420,
              lineHeight: 1.6,
              marginBottom: 24,
            }}
          >
            An unexpected error occurred while loading FlowerFlow. Please
            refresh the page — if the problem persists, contact our team.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
              color: "#fff",
              border: "none",
              borderRadius: 50,
              padding: "12px 28px",
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Reload page
          </button>
          {process.env.NODE_ENV !== "production" && (
            <details
              style={{
                marginTop: 28,
                fontSize: 12,
                color: tokens.muted,
                maxWidth: 520,
              }}
            >
              <summary style={{ cursor: "pointer" }}>Technical details</summary>
              <pre
                style={{
                  marginTop: 12,
                  padding: 14,
                  background: tokens.beige,
                  borderRadius: 8,
                  overflow: "auto",
                  textAlign: "left",
                  fontSize: 11,
                }}
              >
                {String(this.state.error?.stack ?? this.state.error)}
              </pre>
            </details>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}
