"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { chatHistory, conversations } from "@/lib/mock-data";
import { tokens } from "@/lib/tokens";

export function ConversationsPage() {
  const [active, setActive] = useState(conversations[0]?.id ?? 1);
  const [search, setSearch] = useState("");
  const [takenOverIds, setTakenOverIds] = useState<Set<number>>(new Set());
  const conv = conversations.find((c) => c.id === active);
  const history = chatHistory[active] ?? [];
  const [newMsg, setNewMsg] = useState("");

  /** True when staff has manually taken over this conversation */
  const isHumanActive = conv ? takenOverIds.has(conv.id) || !conv.ai : false;

  const handleTakeOver = () => {
    if (!conv) return;
    setTakenOverIds((prev) => {
      const next = new Set(prev);
      if (next.has(conv.id)) {
        next.delete(conv.id); // hand back to AI
      } else {
        next.add(conv.id);
      }
      return next;
    });
  };

  const filteredConversations = search.trim()
    ? conversations.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.msg.toLowerCase().includes(search.toLowerCase()),
      )
    : conversations;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1
          style={{
            fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
            fontSize: 32,
            fontWeight: 500,
            color: tokens.dark,
          }}
        >
          Conversations
        </h1>
        <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>
          AI is handling {conversations.filter((c) => c.ai).length} of{" "}
          {conversations.length} active conversations
        </p>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "300px 1fr",
          gap: 0,
          background: tokens.white,
          border: `1px solid ${tokens.beigeMid}`,
          borderRadius: 16,
          overflow: "hidden",
          minHeight: 520,
        }}
      >
        <div style={{ borderRight: `1px solid ${tokens.beige}` }}>
          <div style={{ padding: "14px 16px", borderBottom: `1px solid ${tokens.beige}` }}>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              aria-label="Search conversations"
              style={{
                width: "100%",
                padding: "8px 12px",
                borderRadius: 8,
                border: `1px solid ${tokens.beigeMid}`,
                fontSize: 13,
                fontFamily: "inherit",
                color: tokens.dark,
                background: tokens.beige,
                outline: "none",
              }}
            />
          </div>
          {filteredConversations.map((c) => (
            <div
              key={c.id}
              onClick={() => setActive(c.id)}
              style={{
                padding: "14px 16px",
                cursor: "pointer",
                borderBottom: `1px solid ${tokens.beige}`,
                background: active === c.id ? tokens.rosePale : "transparent",
                transition: "background 0.15s",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: "50%",
                    background:
                      active === c.id
                        ? `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`
                        : `linear-gradient(135deg, ${tokens.beigeMid}, ${tokens.light})`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 600,
                    color: active === c.id ? "#fff" : tokens.dark,
                    flexShrink: 0,
                  }}
                >
                  {c.avatar}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ fontSize: 13, fontWeight: 500, color: tokens.dark }}>
                      {c.name}
                    </span>
                    <span style={{ fontSize: 11, color: tokens.light }}>{c.time}</span>
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: tokens.muted,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {c.msg}
                  </div>
                  <div style={{ display: "flex", gap: 6, marginTop: 5, alignItems: "center" }}>
                    <StatusBadge status={c.status} />
                    {c.ai && (
                      <span
                        style={{
                          fontSize: 10,
                          background: "rgba(138,173,140,0.15)",
                          color: tokens.sageDark,
                          padding: "2px 7px",
                          borderRadius: 10,
                        }}
                      >
                        🤖 AI
                      </span>
                    )}
                    {c.unread > 0 && (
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
                        }}
                      >
                        {c.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {!conv ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: tokens.muted,
                fontSize: 14,
                padding: 40,
              }}
            >
              Select a conversation to view messages.
            </div>
          ) : null}
          <div
            style={{
              padding: "14px 20px",
              borderBottom: `1px solid ${tokens.beige}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#fff",
                }}
              >
                {conv?.avatar ?? "—"}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: tokens.dark }}>
                  {conv?.name}
                </div>
                <div style={{ fontSize: 12, color: tokens.green }}>● Online</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {conv?.ai && !isHumanActive && (
                <span
                  style={{
                    fontSize: 11,
                    background: "rgba(138,173,140,0.15)",
                    color: tokens.sageDark,
                    padding: "4px 10px",
                    borderRadius: 20,
                  }}
                >
                  🤖 AI Active
                </span>
              )}
              {isHumanActive && (
                <span
                  style={{
                    fontSize: 11,
                    background: "rgba(184,100,60,0.12)",
                    color: tokens.rose,
                    padding: "4px 10px",
                    borderRadius: 20,
                  }}
                >
                  👤 Staff Active
                </span>
              )}
              <button
                onClick={handleTakeOver}
                style={{
                  fontSize: 12,
                  background: isHumanActive ? tokens.beige : tokens.rosePale,
                  color: isHumanActive ? tokens.muted : tokens.rose,
                  border: `1px solid ${isHumanActive ? tokens.beigeMid : tokens.roseMid}`,
                  borderRadius: 20,
                  padding: "4px 12px",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  transition: "all 0.15s",
                }}
              >
                {isHumanActive ? "Hand Back to AI" : "Take Over"}
              </button>
            </div>
          </div>
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "20px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              background: "#f5f0ea",
              maxHeight: 380,
            }}
          >
            {history.map((m, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: m.role === "customer" ? "flex-end" : "flex-start",
                  maxWidth: "75%",
                  alignSelf: m.role === "customer" ? "flex-end" : "flex-start",
                }}
              >
                {m.role === "ai" && (
                  <div
                    style={{
                      fontSize: 10,
                      color: tokens.sage,
                      marginBottom: 3,
                      fontWeight: 500,
                    }}
                  >
                    🤖 FlowerFlow AI
                  </div>
                )}
                <div
                  style={{
                    background: m.role === "customer" ? "#dcf8c6" : tokens.white,
                    padding: "9px 14px",
                    borderRadius: 12,
                    borderBottomRightRadius: m.role === "customer" ? 3 : 12,
                    borderBottomLeftRadius: m.role === "ai" ? 3 : 12,
                    fontSize: 13,
                    lineHeight: 1.55,
                    color: "#333",
                    whiteSpace: "pre-line",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
                  }}
                >
                  {m.msg}
                </div>
                <div style={{ fontSize: 10, color: tokens.light, marginTop: 3 }}>
                  {m.time}
                </div>
              </div>
            ))}
          </div>
          <div
            style={{
              padding: "12px 16px",
              borderTop: `1px solid ${tokens.beige}`,
              display: "flex",
              gap: 10,
            }}
          >
            <input
              value={newMsg}
              onChange={(e) => setNewMsg(e.target.value)}
              placeholder="Type a reply..."
              style={{
                flex: 1,
                padding: "9px 14px",
                borderRadius: 24,
                border: `1px solid ${tokens.beigeMid}`,
                fontSize: 13,
                fontFamily: "inherit",
                color: tokens.dark,
                outline: "none",
                background: tokens.beige,
              }}
            />
            <button
              onClick={() => setNewMsg("")}
              style={{
                background: tokens.rose,
                border: "none",
                borderRadius: "50%",
                width: 38,
                height: 38,
                cursor: "pointer",
                fontSize: 16,
                color: "#fff",
              }}
            >
              ↑
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
