"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { tokens } from "@/lib/tokens";
import { scrollToSection } from "@/lib/scroll";
import { Nav } from "@/components/Nav";
import { BookingModal } from "@/components/BookingModal";
import { FaqItem } from "@/components/shared/FaqItem";
import type { ChatMessage } from "@/lib/types";

// ─── Heuristic AI reply (used by the embedded chat demo) ────────────────────
// This is intentionally simple — see the dashboard mock data file for the
// note about swapping in a real Claude API call in production.
function aiReply(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("rose"))
    return "🌹 Fresh roses available today!\n• Classic Red Dozen — $45\n• Long Stem Premium — $75\n• Romantic Bouquet — $90\n\nWould you like to order?";
  if (
    m.includes("romantic") ||
    m.includes("love") ||
    m.includes("50") ||
    m.includes("budget")
  )
    return "💕 Under $50, here are our picks:\n🌹 Classic Rose Dozen — $45\n🌸 Pastel Love Mix — $48\n💐 Sweet Surprise — $49\n\nShall I add a free card?";
  if (m.includes("deliver") || m.includes("today") || m.includes("same"))
    return "🚚 Yes! Same-day delivery until 6PM.\n\n• Delivery fee: $8\n• Free on orders over $80\n• ETA: 2–4 hours\n\nWhat would you like to order?";
  if (m.includes("birthday"))
    return "🎂 Birthday picks:\n🌻 Sunshine Bouquet — $55\n🌸 Pastel Dreams — $65\n🌺 Grand Statement — $95\n\nShall I add a birthday balloon? (+$8)";
  if (m.includes("price") || m.includes("cost") || m.includes("how much"))
    return "💐 Price ranges:\n• Starter Bouquets — from $35\n• Classic Collections — from $50\n• Premium Arrangements — from $80\n\nWhat's your budget?";
  return "🌸 Thanks for reaching out! I'm here 24/7 to help with orders, pricing, and delivery. What can I find for you today?";
}

const FEATURES: Array<[string, string, string]> = [
  ["💬", "Instant WhatsApp Replies", "AI responds to every message in under 2 seconds, 24/7, in your brand's voice."],
  ["🛒", "Automatic Order Taking", "Customers browse, select, and order — all within WhatsApp."],
  ["🚚", "Delivery Confirmations", "Automatic updates from order to doorstep keep customers informed."],
  ["💐", "Smart Recommendations", "AI understands occasion, budget, and preferences to upsell perfectly."],
  ["🤝", "Human Handoff", "Complex situations escalate seamlessly with full conversation context."],
  ["📊", "Sales Analytics", "Real-time insights on orders, revenue, peak hours, and top products."],
  ["⭐", "24/7 Support", "No holidays, no sick days. Always available, always on-brand."],
  ["💌", "Customer Follow-Ups", "Automated post-delivery feedback and loyalty offers drive repeat business."],
];

interface PricingPlan {
  plan: string;
  price: string;
  desc: string;
  features: string[];
  featured: boolean;
}

const PRICING: PricingPlan[] = [
  {
    plan: "Starter",
    price: "$49",
    desc: "For small shops starting with AI automation.",
    features: [
      "500 AI conversations/mo",
      "WhatsApp integration",
      "Basic product catalog",
      "Order management",
      "Email support",
    ],
    featured: false,
  },
  {
    plan: "Professional",
    price: "$129",
    desc: "Everything a growing florist needs to scale.",
    features: [
      "Unlimited conversations",
      "WhatsApp + Instagram DMs",
      "Smart upsell recommendations",
      "Delivery zone management",
      "Analytics dashboard",
      "Human handoff workflows",
      "Priority support",
    ],
    featured: true,
  },
  {
    plan: "Enterprise",
    price: "Custom",
    desc: "For multi-location chains and high-volume ops.",
    features: [
      "Everything in Professional",
      "Multiple shop locations",
      "Custom AI voice & personality",
      "CRM & POS integration",
      "Dedicated account manager",
      "SLA guarantee",
    ],
    featured: false,
  },
];

const PRICING_FAQS: Array<[string, string]> = [
  ["Do I need a WhatsApp Business account?", "Yes, you'll need a WhatsApp Business API account. We help you set it up during onboarding — it takes about 30 minutes."],
  ["Can I try it before paying?", "Absolutely. Every plan includes a 14-day free trial with full access. No credit card required to start."],
  ["What happens if the AI can't answer?", "The conversation is instantly escalated to your team with full context. You can also set custom escalation rules in the dashboard."],
  ["Can I customize the AI's tone and name?", "Yes, on Professional and Enterprise plans you can set a custom AI name, personality tone, and even upload your full product catalog."],
  ["Is my customer data secure?", "All data is encrypted in transit and at rest. We're GDPR-compliant and never share your data with third parties."],
];

const FOOTER_COLS: Array<[string, string[]]> = [
  ["Product", ["Features", "Pricing", "Dashboard", "Integrations"]],
  ["Company", ["About Us", "Blog", "Careers", "Contact"]],
  ["Legal", ["Privacy", "Terms", "GDPR", "Security"]],
];

/**
 * FlowerFlow AI marketing landing page.
 *
 * Single-component landing because the Hero typing animation, chat demo,
 * and pricing CTA all share state (e.g. `showBooking`, `demoMsgs`). When
 * we move to a CMS / start splitting tests, each section can be lifted
 * into its own file — for now this matches the original source 1:1.
 */
export function LandingPage() {
  const router = useRouter();
  const [showBooking, setShowBooking] = useState(false);
  const [heroTyping, setHeroTyping] = useState(false);
  const [heroMsgs, setHeroMsgs] = useState<ChatMessage[]>([
    { role: "customer", msg: "Hi! Do you have roses for today?" },
  ]);
  const chatRef = useRef<HTMLDivElement | null>(null);
  const [demoInput, setDemoInput] = useState("");
  const [demoTyping, setDemoTyping] = useState(false);
  const [demoMsgs, setDemoMsgs] = useState<ChatMessage[]>([
    {
      role: "ai",
      msg: "Hi! 👋 Welcome to Bloom & Petal. I'm your AI assistant. Ask me anything about flowers, pricing, or delivery!",
    },
  ]);

  // Hero chat scripted demo
  useEffect(() => {
    const seq: { delay: number; fn: () => void }[] = [
      { delay: 1200, fn: () => setHeroTyping(true) },
      {
        delay: 3000,
        fn: () => {
          setHeroTyping(false);
          setHeroMsgs((m) => [
            ...m,
            {
              role: "ai",
              msg: "Hi! Yes, we have beautiful fresh roses 🌹\n• Classic Red Dozen — $45\n• Long Stem Premium — $75\n• Romantic Bouquet — $90\n\nWhich would you like?",
            },
          ]);
        },
      },
      {
        delay: 5200,
        fn: () =>
          setHeroMsgs((m) => [
            ...m,
            { role: "customer", msg: "I'll take the Romantic Bouquet! Can you deliver today?" },
          ]),
      },
      { delay: 5400, fn: () => setHeroTyping(true) },
      {
        delay: 7000,
        fn: () => {
          setHeroTyping(false);
          setHeroMsgs((m) => [
            ...m,
            {
              role: "ai",
              msg: "Perfect! 💐 Delivering by 5PM today.\n✅ Romantic Bouquet — $90\n🚚 Same-day delivery confirmed!",
            },
          ]);
        },
      },
    ];
    const timers = seq.map((s) => setTimeout(s.fn, s.delay));
    return () => timers.forEach(clearTimeout);
  }, []);

  // Auto-scroll the hero chat to the bottom as messages arrive
  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [heroMsgs, heroTyping]);

  const sendDemo = () => {
    const msg = demoInput.trim();
    if (!msg || demoTyping) return;
    setDemoInput("");
    setDemoMsgs((m) => [...m, { role: "customer", msg }]);
    setDemoTyping(true);
    setTimeout(() => {
      setDemoMsgs((m) => [...m, { role: "ai", msg: aiReply(msg) }]);
      setDemoTyping(false);
    }, 900);
  };

  const openDashboard = () => router.push("/dashboard");

  return (
    <div
      style={{
        fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif",
        background: tokens.cream,
        color: tokens.dark,
        minHeight: "100vh",
      }}
    >
      <Nav onBookDemo={() => setShowBooking(true)} />

      {/* HERO */}
      <div
        style={{
          padding: "80px 6%",
          maxWidth: 1280,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 60,
          alignItems: "center",
          minHeight: "85vh",
        }}
      >
        <div style={{ animation: "fadeUp 0.8s ease both" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: tokens.rosePale,
              border: `1px solid rgba(244,167,185,0.4)`,
              borderRadius: 50,
              padding: "5px 16px 5px 10px",
              fontSize: 12,
              color: tokens.rose,
              fontWeight: 500,
              marginBottom: 24,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                background: tokens.rose,
                borderRadius: "50%",
                animation: "pulse 2s infinite",
                display: "inline-block",
              }}
            />
            AI-Powered · WhatsApp Automation · 24/7 Active
          </div>
          <h1
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: "clamp(42px,4.5vw,66px)",
              fontWeight: 500,
              lineHeight: 1.1,
              letterSpacing: -1,
              marginBottom: 24,
            }}
          >
            Turn WhatsApp Messages Into{" "}
            <em style={{ fontStyle: "italic", color: tokens.rose }}>Flower Sales</em>{" "}
            Automatically
          </h1>
          <p
            style={{
              fontSize: 17,
              color: tokens.muted,
              lineHeight: 1.75,
              maxWidth: 480,
              marginBottom: 40,
              fontWeight: 300,
            }}
          >
            AI-powered customer service and sales automation for modern
            florists. Never miss an order again.
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 52 }}>
            <button
              onClick={() => setShowBooking(true)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = `0 10px 30px rgba(224,122,153,0.4)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "";
                e.currentTarget.style.boxShadow = "";
              }}
              style={{
                background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
                color: "#fff",
                border: "none",
                borderRadius: 50,
                padding: "14px 32px",
                fontSize: 15,
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "inherit",
                display: "flex",
                alignItems: "center",
                gap: 8,
                transition: "all 0.25s",
              }}
            >
              🌸 Book a Demo
            </button>
            <button
              onClick={openDashboard}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = tokens.dark;
                e.currentTarget.style.background = tokens.dark;
                e.currentTarget.style.color = tokens.cream;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = tokens.beigeMid;
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = tokens.dark;
              }}
              style={{
                background: "transparent",
                color: tokens.dark,
                border: `1.5px solid ${tokens.beigeMid}`,
                borderRadius: 50,
                padding: "13px 30px",
                fontSize: 15,
                cursor: "pointer",
                fontFamily: "inherit",
                display: "flex",
                alignItems: "center",
                gap: 8,
                transition: "all 0.25s",
              }}
            >
              📊 Dashboard Preview
            </button>
          </div>
          <div style={{ display: "flex", gap: 40 }}>
            {[
              ["94%", "Messages auto-replied"],
              ["3x", "More orders converted"],
              ["24/7", "Customer support"],
            ].map(([n, l]) => (
              <div key={l}>
                <div
                  style={{
                    fontFamily:
                      "var(--font-cormorant), 'Cormorant Garamond', serif",
                    fontSize: 32,
                    fontWeight: 600,
                    color: tokens.dark,
                  }}
                >
                  {n}
                </div>
                <div style={{ fontSize: 12, color: tokens.muted, marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero phone */}
        <div
          style={{
            position: "relative",
            height: 540,
            animation: "fadeUp 0.8s 0.2s ease both",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              width: 255,
              background: "#1a1a1a",
              borderRadius: 34,
              padding: "10px 9px",
              boxShadow: "0 30px 80px rgba(26,20,16,0.25)",
              animation: "float 6s ease-in-out infinite",
            }}
          >
            <div
              style={{
                background: "#0a0a0a",
                borderRadius: 26,
                overflow: "hidden",
                height: 490,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  background: "#075e54",
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.sage})`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 14,
                  }}
                >
                  🌺
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#fff" }}>
                    Bloom & Petal AI
                  </div>
                  <div style={{ fontSize: 11, color: "#4caf50" }}>● Online</div>
                </div>
              </div>
              <div
                ref={chatRef}
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "12px 10px",
                  background: "#0f0f0f",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                {heroMsgs.map((m, i) => (
                  <div
                    key={i}
                    style={{
                      alignSelf: m.role === "customer" ? "flex-end" : "flex-start",
                      maxWidth: "85%",
                    }}
                  >
                    <div
                      style={{
                        background: m.role === "customer" ? "#25d366" : "#2a2a2a",
                        color: m.role === "customer" ? "#fff" : "#e8e8e8",
                        borderRadius: 14,
                        borderBottomRightRadius: m.role === "customer" ? 3 : 14,
                        borderBottomLeftRadius: m.role === "ai" ? 3 : 14,
                        padding: "8px 11px",
                        fontSize: 11.5,
                        lineHeight: 1.55,
                        whiteSpace: "pre-line",
                      }}
                    >
                      {m.msg}
                    </div>
                  </div>
                ))}
                {heroTyping && (
                  <div style={{ alignSelf: "flex-start" }}>
                    <div
                      style={{
                        background: "#2a2a2a",
                        borderRadius: 14,
                        borderBottomLeftRadius: 3,
                        padding: "10px 14px",
                        display: "flex",
                        gap: 4,
                      }}
                    >
                      {[0, 0.2, 0.4].map((d, i) => (
                        <div
                          key={i}
                          style={{
                            width: 6,
                            height: 6,
                            background: "#888",
                            borderRadius: "50%",
                            animation: `pulse 1.4s ${d}s ease-in-out infinite`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div
            onClick={openDashboard}
            style={{
              position: "absolute",
              left: 0,
              bottom: 30,
              width: 260,
              background: tokens.white,
              borderRadius: 18,
              padding: 20,
              boxShadow: "0 20px 60px rgba(26,20,16,0.14)",
              border: `1px solid ${tokens.beigeMid}`,
              animation: "floatSlow 8s ease-in-out infinite",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 1,
                color: tokens.muted,
                marginBottom: 14,
              }}
            >
              Today&apos;s Overview — Click to Explore
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
                marginBottom: 14,
              }}
            >
              {[
                ["47", "Orders"],
                ["$2,840", "Revenue"],
              ].map(([v, l]) => (
                <div
                  key={l}
                  style={{
                    background: tokens.beige,
                    borderRadius: 10,
                    padding: "10px 12px",
                  }}
                >
                  <div
                    style={{
                      fontFamily:
                        "var(--font-cormorant), 'Cormorant Garamond', serif",
                      fontSize: 22,
                      fontWeight: 600,
                      color: tokens.dark,
                    }}
                  >
                    {v}
                  </div>
                  <div style={{ fontSize: 10, color: tokens.muted }}>{l}</div>
                </div>
              ))}
            </div>
            <div
              style={{
                fontSize: 11,
                color: tokens.muted,
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 6,
              }}
            >
              <span>AI Handled</span>
              <span>94%</span>
            </div>
            <div
              style={{
                height: 5,
                background: tokens.beige,
                borderRadius: 3,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: "94%",
                  height: "100%",
                  background: `linear-gradient(90deg, ${tokens.rose}, ${tokens.roseDark})`,
                  borderRadius: 3,
                }}
              />
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              right: 55,
              bottom: 180,
              background: tokens.sage,
              color: "#fff",
              fontSize: 11,
              fontWeight: 500,
              padding: "5px 12px",
              borderRadius: 50,
              boxShadow: "0 4px 16px rgba(138,173,140,0.4)",
              animation: "float 5s 1s ease-in-out infinite",
              whiteSpace: "nowrap",
            }}
          >
            ✨ Replied in 1.2s
          </div>
        </div>
      </div>

      {/* DASHBOARD CTA */}
      <div style={{ background: tokens.dark, padding: "60px 6%", textAlign: "center" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div
            style={{
              fontSize: 12,
              textTransform: "uppercase",
              letterSpacing: 2,
              color: tokens.rose,
              marginBottom: 16,
            }}
          >
            — Live Dashboard —
          </div>
          <h2
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: "clamp(32px,4vw,52px)",
              fontWeight: 500,
              color: tokens.cream,
              marginBottom: 20,
              lineHeight: 1.15,
            }}
          >
            See the Full Admin Dashboard{" "}
            <em style={{ fontStyle: "italic", color: tokens.rose }}>in Action</em>
          </h2>
          <button
            onClick={openDashboard}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 12px 36px rgba(224,122,153,0.45)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "";
              e.currentTarget.style.boxShadow = "";
            }}
            style={{
              background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
              color: "#fff",
              border: "none",
              borderRadius: 50,
              padding: "16px 40px",
              fontSize: 16,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "inherit",
              transition: "all 0.25s",
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            🗂️ Open Interactive Dashboard →
          </button>
        </div>
      </div>

      {/* FEATURES */}
      <div
        id="features"
        style={{ padding: "80px 6%", maxWidth: 1280, margin: "0 auto" }}
      >
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          <div
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: 2,
              color: tokens.rose,
              marginBottom: 14,
            }}
          >
            — Features —
          </div>
          <h2
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: "clamp(36px,4vw,54px)",
              fontWeight: 500,
              lineHeight: 1.15,
            }}
          >
            Everything Your{" "}
            <em style={{ fontStyle: "italic", color: tokens.rose }}>Florist Business</em>{" "}
            Needs
          </h2>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 20,
          }}
        >
          {FEATURES.map(([icon, title, desc]) => (
            <div
              key={title}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = "0 8px 28px rgba(26,20,16,0.09)";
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
                borderRadius: 18,
                padding: "26px 26px",
                transition: "all 0.3s",
                cursor: "default",
              }}
            >
              <div
                style={{
                  width: 46,
                  height: 46,
                  background: tokens.sagePale,
                  borderRadius: 13,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  marginBottom: 16,
                }}
              >
                {icon}
              </div>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 500,
                  color: tokens.dark,
                  marginBottom: 8,
                }}
              >
                {title}
              </div>
              <div style={{ fontSize: 13.5, color: tokens.muted, lineHeight: 1.65 }}>
                {desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DEMO */}
      <div id="demo" style={{ background: tokens.beige, padding: "80px 6%" }}>
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "1fr 1.2fr",
            gap: 60,
            alignItems: "start",
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: 2,
                color: tokens.rose,
                marginBottom: 14,
              }}
            >
              — Live Chat Demo —
            </div>
            <h2
              style={{
                fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
                fontSize: "clamp(32px,3.5vw,48px)",
                fontWeight: 500,
                lineHeight: 1.15,
                marginBottom: 20,
              }}
            >
              Try the AI{" "}
              <em style={{ fontStyle: "italic", color: tokens.rose }}>Right Now</em>
            </h2>
            <p
              style={{
                fontSize: 15,
                color: tokens.muted,
                lineHeight: 1.75,
                marginBottom: 28,
              }}
            >
              Send a message and watch how FlowerFlow AI responds — exactly as
              your customers would experience it.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {[
                "🌹 Roses for today?",
                "💕 Romantic under $50",
                "🚚 Deliver today?",
                "🎂 Birthday flowers?",
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => setDemoInput(q.replace(/^[^\s]+\s/, ""))}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = tokens.roseMid;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = tokens.rosePale;
                  }}
                  style={{
                    fontSize: 12,
                    background: tokens.rosePale,
                    border: `1px solid ${tokens.roseMid}`,
                    color: tokens.rose,
                    borderRadius: 20,
                    padding: "6px 14px",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "all 0.15s",
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
          <div
            style={{
              background: tokens.white,
              borderRadius: 20,
              overflow: "hidden",
              boxShadow: "0 20px 60px rgba(26,20,16,0.12)",
              border: `1px solid ${tokens.beigeMid}`,
            }}
          >
            <div
              style={{
                background: "#075e54",
                padding: "14px 18px",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.sage})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                }}
              >
                🌸
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: "#fff" }}>
                  Bloom & Petal Florals
                </div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>
                  ● FlowerFlow AI · Always Online
                </div>
              </div>
            </div>
            <div
              style={{
                height: 360,
                overflowY: "auto",
                padding: "18px 16px",
                background: "#e5ddd5",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {demoMsgs.map((m, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: m.role === "customer" ? "flex-end" : "flex-start",
                    maxWidth: "82%",
                    alignSelf: m.role === "customer" ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      background: m.role === "customer" ? "#dcf8c6" : "#fff",
                      borderRadius: 12,
                      borderBottomRightRadius: m.role === "customer" ? 3 : 12,
                      borderBottomLeftRadius: m.role === "ai" ? 3 : 12,
                      padding: "9px 13px",
                      fontSize: 13,
                      lineHeight: 1.55,
                      color: "#333",
                      whiteSpace: "pre-line",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
                    }}
                  >
                    {m.msg}
                  </div>
                </div>
              ))}
            </div>
            <div
              style={{
                padding: "10px 12px",
                background: "#f0f0f0",
                borderTop: "1px solid #ddd",
                display: "flex",
                gap: 8,
              }}
            >
              <input
                value={demoInput}
                onChange={(e) => setDemoInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !demoTyping && sendDemo()}
                placeholder="Type a message..."
                disabled={demoTyping}
                style={{
                  flex: 1,
                  background: "#fff",
                  border: "none",
                  borderRadius: 22,
                  padding: "10px 14px",
                  fontSize: 13,
                  fontFamily: "inherit",
                  color: "#333",
                  outline: "none",
                  opacity: demoTyping ? 0.6 : 1,
                }}
              />
              <button
                onClick={sendDemo}
                aria-label="Send message"
                disabled={demoTyping}
                style={{
                  width: 38,
                  height: 38,
                  background: "#25d366",
                  border: "none",
                  borderRadius: "50%",
                  cursor: demoTyping ? "not-allowed" : "pointer",
                  fontSize: 16,
                  color: "#fff",
                  opacity: demoTyping ? 0.6 : 1,
                }}
              >
                ↑
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* PRICING */}
      <div
        id="pricing"
        style={{
          padding: "80px 6%",
          maxWidth: 1280,
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        <div style={{ marginBottom: 60 }}>
          <div
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: 2,
              color: tokens.rose,
              marginBottom: 14,
            }}
          >
            — Pricing —
          </div>
          <h2
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: "clamp(36px,4vw,54px)",
              fontWeight: 500,
              lineHeight: 1.15,
            }}
          >
            Simple,{" "}
            <em style={{ fontStyle: "italic", color: tokens.rose }}>Honest</em> Pricing
          </h2>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 22,
            maxWidth: 980,
            margin: "0 auto",
            alignItems: "start",
          }}
        >
          {PRICING.map((p) => (
            <div
              key={p.plan}
              onMouseEnter={(e) => {
                if (!p.featured) {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "0 8px 28px rgba(26,20,16,0.1)";
                }
              }}
              onMouseLeave={(e) => {
                if (!p.featured) {
                  e.currentTarget.style.transform = "";
                  e.currentTarget.style.boxShadow = "";
                }
              }}
              style={{
                background: p.featured ? tokens.dark : tokens.white,
                border: `1px solid ${p.featured ? tokens.dark : tokens.beigeMid}`,
                borderRadius: 22,
                padding: "36px 30px",
                position: "relative",
                transform: p.featured ? "translateY(-10px)" : "none",
                boxShadow: p.featured ? "0 20px 60px rgba(26,20,16,0.2)" : "none",
                transition: "all 0.3s",
              }}
            >
              {p.featured && (
                <div
                  style={{
                    position: "absolute",
                    top: -12,
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
                    color: "#fff",
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "4px 16px",
                    borderRadius: 20,
                    whiteSpace: "nowrap",
                  }}
                >
                  ⭐ Most Popular
                </div>
              )}
              <div
                style={{
                  fontSize: 12,
                  textTransform: "uppercase",
                  letterSpacing: 2,
                  color: p.featured ? "rgba(250,247,242,0.5)" : tokens.muted,
                  marginBottom: 10,
                }}
              >
                {p.plan}
              </div>
              <div
                style={{
                  fontFamily:
                    "var(--font-cormorant), 'Cormorant Garamond', serif",
                  fontSize: p.price === "Custom" ? 36 : 52,
                  fontWeight: 500,
                  color: p.featured ? tokens.cream : tokens.dark,
                  lineHeight: 1,
                  marginBottom: 6,
                }}
              >
                {p.price}
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: p.featured ? "rgba(250,247,242,0.5)" : tokens.muted,
                  marginBottom: 22,
                }}
              >
                per month
              </div>
              <p
                style={{
                  fontSize: 13.5,
                  color: p.featured ? "rgba(250,247,242,0.6)" : tokens.muted,
                  lineHeight: 1.65,
                  marginBottom: 26,
                }}
              >
                {p.desc}
              </p>
              <ul
                style={{
                  listStyle: "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: 11,
                  marginBottom: 30,
                  textAlign: "left",
                  padding: 0,
                }}
              >
                {p.features.map((f) => (
                  <li
                    key={f}
                    style={{
                      display: "flex",
                      gap: 9,
                      fontSize: 13.5,
                      color: p.featured ? "rgba(250,247,242,0.8)" : tokens.darkSoft,
                      alignItems: "flex-start",
                    }}
                  >
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: p.featured
                          ? "rgba(138,173,140,0.2)"
                          : tokens.sagePale,
                        color: p.featured ? tokens.sage : tokens.sageDark,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 9,
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      ✓
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={openDashboard}
                style={{
                  width: "100%",
                  padding: 13,
                  borderRadius: 50,
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  border: "none",
                  background: p.featured
                    ? `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`
                    : tokens.beige,
                  color: p.featured ? "#fff" : tokens.dark,
                  transition: "all 0.2s",
                }}
              >
                {p.plan === "Enterprise" ? "Contact Sales →" : "Start Free Trial →"}
              </button>
            </div>
          ))}
        </div>
        {/* FAQ — under pricing on the landing page */}
        <div style={{ maxWidth: 720, margin: "60px auto 0", textAlign: "left" }}>
          <h2
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: 32,
              fontWeight: 500,
              textAlign: "center",
              marginBottom: 28,
            }}
          >
            Frequently Asked Questions
          </h2>
          {PRICING_FAQS.map(([q, a], i) => (
            <FaqItem key={i} q={q} a={a} />
          ))}
        </div>
      </div>

      {/* FINAL CTA */}
      <div
        style={{
          background: tokens.darkMid,
          padding: "80px 6%",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <div
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: 2,
              color: tokens.rose,
              marginBottom: 16,
            }}
          >
            — Get Started —
          </div>
          <h2
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: "clamp(38px,5vw,62px)",
              fontWeight: 500,
              color: tokens.cream,
              lineHeight: 1.12,
              marginBottom: 20,
            }}
          >
            Let AI Handle Your{" "}
            <em style={{ fontStyle: "italic", color: tokens.rose }}>Flower Orders</em>
          </h2>
          <p
            style={{
              fontSize: 15,
              color: "rgba(250,247,242,0.5)",
              lineHeight: 1.7,
              marginBottom: 44,
            }}
          >
            Join 200+ florist businesses already using FlowerFlow AI to grow
            their sales and delight their customers.
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 14,
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={() => setShowBooking(true)}
              style={{
                background: tokens.cream,
                color: tokens.dark,
                border: "none",
                borderRadius: 50,
                padding: "15px 36px",
                fontSize: 15,
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all 0.25s",
              }}
            >
              🗓️ Schedule a Demo
            </button>
            <button
              style={{
                background: "transparent",
                color: "rgba(250,247,242,0.7)",
                border: "1.5px solid rgba(250,247,242,0.2)",
                borderRadius: 50,
                padding: "14px 30px",
                fontSize: 15,
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all 0.25s",
              }}
            >
              ✉️ Contact Us
            </button>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{ background: tokens.dark, padding: "50px 6% 32px" }}>
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1fr 1fr",
            gap: 40,
            paddingBottom: 40,
            borderBottom: `1px solid rgba(255,255,255,0.07)`,
          }}
        >
          <div>
            <div
              style={{
                fontFamily:
                  "var(--font-cormorant), 'Cormorant Garamond', serif",
                fontSize: 22,
                fontWeight: 600,
                color: tokens.cream,
                marginBottom: 10,
              }}
            >
              FlowerFlow<span style={{ color: tokens.rose }}> AI</span>
            </div>
            <div
              style={{
                fontSize: 13,
                color: "rgba(250,247,242,0.45)",
                lineHeight: 1.7,
                maxWidth: 250,
              }}
            >
              AI-powered WhatsApp automation and sales assistant for modern
              florist businesses.
            </div>
          </div>
          {FOOTER_COLS.map(([title, links]) => (
            <div key={title}>
              <div
                style={{
                  fontSize: 10,
                  textTransform: "uppercase",
                  letterSpacing: 2,
                  color: "rgba(250,247,242,0.7)",
                  fontWeight: 600,
                  marginBottom: 14,
                }}
              >
                {title}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {links.map((l) => {
                  const actions: Partial<Record<string, () => void>> = {
                    Features: () => scrollToSection("features"),
                    Pricing: () => scrollToSection("pricing"),
                    Integrations: () => scrollToSection("features"),
                    Dashboard: openDashboard,
                  };
                  const action = actions[l];
                  return (
                    <span
                      key={l}
                      onClick={action}
                      onMouseEnter={(e) => {
                        (e.target as HTMLSpanElement).style.color = tokens.rose;
                      }}
                      onMouseLeave={(e) => {
                        (e.target as HTMLSpanElement).style.color = "rgba(250,247,242,0.45)";
                      }}
                      style={{
                        fontSize: 13,
                        color: "rgba(250,247,242,0.45)",
                        cursor: action ? "pointer" : "default",
                        transition: "color 0.2s",
                      }}
                    >
                      {l}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            maxWidth: 1200,
            margin: "28px auto 0",
            display: "flex",
            justifyContent: "space-between",
            fontSize: 12,
            color: "rgba(250,247,242,0.35)",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>© {new Date().getFullYear()} FlowerFlow AI. All rights reserved.</div>
          <div>Made with 🌸 for florists everywhere</div>
        </div>
      </div>

      {/* Booking modal */}
      {showBooking && <BookingModal onClose={() => setShowBooking(false)} />}

      {/* Floating WA button */}
      <button
        onClick={() => scrollToSection("demo")}
        aria-label="Jump to live chat demo"
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.1)";
          e.currentTarget.style.boxShadow = "0 6px 28px rgba(37,211,102,0.5)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "";
          e.currentTarget.style.boxShadow = "0 4px 20px rgba(37,211,102,0.4)";
        }}
        style={{
          position: "fixed",
          bottom: 28,
          right: 28,
          width: 54,
          height: 54,
          background: "#25d366",
          border: "none",
          borderRadius: "50%",
          cursor: "pointer",
          boxShadow: "0 4px 20px rgba(37,211,102,0.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
          zIndex: 1000,
          transition: "all 0.3s",
        }}
      >
        💬
      </button>
    </div>
  );
}
