"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { catalog } from "@/lib/mock-data";
import { tokens } from "@/lib/tokens";

type View = "grid" | "list";

export function CatalogPage() {
  const [view, setView] = useState<View>("grid");

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 24,
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: 32,
              fontWeight: 500,
              color: tokens.dark,
            }}
          >
            Flower Catalog
          </h1>
          <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>
            {catalog.length} products ·{" "}
            {catalog.filter((p) => p.status === "active").length} active ·{" "}
            {catalog.filter((p) => p.stock === 0).length} out of stock
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            onClick={() => setView("grid")}
            style={{
              padding: "7px 12px",
              borderRadius: 8,
              border: `1px solid ${view === "grid" ? tokens.rose : tokens.beigeMid}`,
              background: view === "grid" ? tokens.rosePale : "transparent",
              color: view === "grid" ? tokens.rose : tokens.muted,
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            ⊞
          </button>
          <button
            onClick={() => setView("list")}
            style={{
              padding: "7px 12px",
              borderRadius: 8,
              border: `1px solid ${view === "list" ? tokens.rose : tokens.beigeMid}`,
              background: view === "list" ? tokens.rosePale : "transparent",
              color: view === "list" ? tokens.rose : tokens.muted,
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            ☰
          </button>
          <button
            style={{
              background: tokens.rose,
              color: "#fff",
              border: "none",
              borderRadius: 24,
              padding: "9px 18px",
              fontSize: 13,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            + Add Product
          </button>
        </div>
      </div>
      {view === "grid" ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: 16,
          }}
        >
          {catalog.map((p) => (
            <div
              key={p.id}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = "0 8px 24px rgba(26,20,16,0.1)";
                e.currentTarget.style.borderColor = tokens.roseMid;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "";
                e.currentTarget.style.boxShadow = "";
                e.currentTarget.style.borderColor = tokens.beigeMid;
              }}
              style={{
                background: tokens.white,
                border: `1px solid ${tokens.beigeMid}`,
                borderRadius: 14,
                overflow: "hidden",
                transition: "all 0.2s",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  background: p.stock === 0 ? "rgba(232,221,208,0.5)" : tokens.beige,
                  height: 100,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 42,
                  opacity: p.stock === 0 ? 0.4 : 1,
                }}
              >
                {p.emoji}
              </div>
              <div style={{ padding: "14px 16px" }}>
                <div style={{ fontSize: 12, color: tokens.muted, marginBottom: 4 }}>
                  {p.category}
                </div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: tokens.dark,
                    marginBottom: 8,
                    lineHeight: 1.3,
                  }}
                >
                  {p.name}
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{
                      fontFamily:
                        "var(--font-cormorant), 'Cormorant Garamond', serif",
                      fontSize: 22,
                      fontWeight: 600,
                      color: tokens.dark,
                    }}
                  >
                    ${p.price}
                  </span>
                  <StatusBadge status={p.status} />
                </div>
                <div style={{ fontSize: 11, color: tokens.light }}>
                  Stock: {p.stock} · Sold: {p.sold}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            background: tokens.white,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 16,
            overflow: "hidden",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: tokens.beige }}>
                {["", "Name", "Category", "Price", "Stock", "Sold", "Status", ""].map(
                  (h, i) => (
                    <th
                      key={i}
                      style={{
                        fontSize: 11,
                        textTransform: "uppercase",
                        letterSpacing: 1,
                        color: tokens.muted,
                        padding: "12px 16px",
                        textAlign: "left",
                        fontWeight: 500,
                      }}
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {catalog.map((p) => (
                <tr
                  key={p.id}
                  onMouseEnter={(e) => (e.currentTarget.style.background = tokens.rosePale)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                  style={{ borderTop: `1px solid ${tokens.beige}` }}
                >
                  <td style={{ padding: "12px 16px", fontSize: 24 }}>{p.emoji}</td>
                  <td
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: tokens.dark,
                      padding: "12px 16px",
                    }}
                  >
                    {p.name}
                  </td>
                  <td style={{ fontSize: 12, color: tokens.muted, padding: "12px 16px" }}>
                    {p.category}
                  </td>
                  <td
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: tokens.dark,
                      padding: "12px 16px",
                    }}
                  >
                    ${p.price}
                  </td>
                  <td
                    style={{
                      fontSize: 13,
                      color:
                        p.stock === 0
                          ? tokens.red
                          : p.stock < 6
                            ? tokens.amber
                            : tokens.dark,
                      padding: "12px 16px",
                      fontWeight: p.stock < 6 ? 600 : 400,
                    }}
                  >
                    {p.stock}
                  </td>
                  <td style={{ fontSize: 13, color: tokens.muted, padding: "12px 16px" }}>
                    {p.sold}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <StatusBadge status={p.status} />
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <button
                      style={{
                        fontSize: 11,
                        border: `1px solid ${tokens.beigeMid}`,
                        background: "transparent",
                        borderRadius: 8,
                        padding: "4px 10px",
                        cursor: "pointer",
                        color: tokens.muted,
                        fontFamily: "inherit",
                      }}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
