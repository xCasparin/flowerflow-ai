"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { tokens } from "@/lib/tokens";

function Toggle({
  val,
  onChange,
}: {
  val: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div
      onClick={() => onChange(!val)}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onChange(!val);
        }
      }}
      role="switch"
      aria-checked={val}
      tabIndex={0}
      style={{
        width: 44,
        height: 24,
        borderRadius: 12,
        background: val ? tokens.rose : tokens.beigeMid,
        cursor: "pointer",
        position: "relative",
        transition: "background 0.2s",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 3,
          left: val ? 22 : 3,
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: "#fff",
          boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
          transition: "left 0.2s",
        }}
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      style={{
        background: tokens.white,
        border: `1px solid ${tokens.beigeMid}`,
        borderRadius: 16,
        padding: 24,
        marginBottom: 20,
      }}
    >
      <div
        style={{
          fontSize: 14,
          fontWeight: 500,
          color: tokens.dark,
          marginBottom: 20,
          paddingBottom: 16,
          borderBottom: `1px solid ${tokens.beige}`,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

function Row({
  label,
  sub,
  control,
}: {
  label: string;
  sub?: string;
  control: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 0",
        borderBottom: `1px solid ${tokens.beige}`,
      }}
    >
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: tokens.dark }}>
          {label}
        </div>
        {sub && (
          <div style={{ fontSize: 12, color: tokens.muted, marginTop: 2 }}>{sub}</div>
        )}
      </div>
      {control}
    </div>
  );
}

const TEXT_INPUT_STYLE: CSSProperties = {
  padding: "7px 12px",
  borderRadius: 8,
  border: `1px solid ${tokens.beigeMid}`,
  fontSize: 13,
  fontFamily: "inherit",
  color: tokens.dark,
  background: tokens.beige,
};

export function SettingsPage() {
  const [aiEnabled, setAiEnabled] = useState(true);
  const [notifs, setNotifs] = useState(true);
  const [autoOrder, setAutoOrder] = useState(true);
  const [escalation, setEscalation] = useState(true);
  const [summary, setSummary] = useState(true);
  const [lang, setLang] = useState("English");

  // Shop detail fields — controlled so Save Changes can collect the values
  const [businessName, setBusinessName] = useState("Bloom & Petal Florals");
  const [whatsapp, setWhatsapp] = useState("+1 (305) 555-0192");
  const [deliveryZone, setDeliveryZone] = useState("15 miles");

  // Save-feedback state: null | "saving" | "saved" | "error"
  const [saveStatus, setSaveStatus] = useState<null | "saving" | "saved" | "error">(null);

  const handleSave = () => {
    setSaveStatus("saving");
    // TODO(api): PATCH /api/v1/shops/current/settings with the collected values
    // For now simulate a brief async save so the UI feedback is visible.
    setTimeout(() => {
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus(null), 3000);
    }, 600);
  };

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
          Settings
        </h1>
        <p style={{ fontSize: 14, color: tokens.muted, marginTop: 4 }}>
          Manage your FlowerFlow AI configuration
        </p>
      </div>
      <Section title="🤖 AI Assistant">
        <Row
          label="AI Responses"
          sub="Automatically reply to customer messages"
          control={<Toggle val={aiEnabled} onChange={setAiEnabled} />}
        />
        <Row
          label="Auto Order Taking"
          sub="AI collects order details without staff intervention"
          control={<Toggle val={autoOrder} onChange={setAutoOrder} />}
        />
        <Row
          label="Response Language"
          sub="Primary language for AI responses"
          control={
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              style={{ ...TEXT_INPUT_STYLE, padding: "6px 12px", cursor: "pointer" }}
            >
              <option>English</option>
              <option>Spanish</option>
              <option>Portuguese</option>
              <option>French</option>
            </select>
          }
        />
      </Section>
      <Section title="🔔 Notifications">
        <Row
          label="New Order Alerts"
          sub="Get notified when a new order is placed"
          control={<Toggle val={notifs} onChange={setNotifs} />}
        />
        <Row
          label="Escalation Alerts"
          sub="Notify when AI escalates to human team"
          control={<Toggle val={escalation} onChange={setEscalation} />}
        />
        <Row
          label="Daily Summary"
          sub="Receive a daily performance digest at 8 AM"
          control={<Toggle val={summary} onChange={setSummary} />}
        />
      </Section>
      <Section title="🏪 Shop Details">
        <Row
          label="Business Name"
          control={
            <input
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              style={{ ...TEXT_INPUT_STYLE, width: 220 }}
            />
          }
        />
        <Row
          label="WhatsApp Number"
          control={
            <input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              style={{ ...TEXT_INPUT_STYLE, width: 180 }}
            />
          }
        />
        <Row
          label="Delivery Zone"
          control={
            <input
              value={deliveryZone}
              onChange={(e) => setDeliveryZone(e.target.value)}
              style={{ ...TEXT_INPUT_STYLE, width: 100 }}
            />
          }
        />
      </Section>
      {saveStatus === "saved" && (
        <div
          style={{
            background: "#f0fdf4",
            border: "1px solid #86efac",
            borderRadius: 10,
            padding: "10px 16px",
            fontSize: 13,
            color: "#166534",
            marginBottom: 16,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          ✅ Settings saved successfully
        </div>
      )}
      {saveStatus === "error" && (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fca5a5",
            borderRadius: 10,
            padding: "10px 16px",
            fontSize: 13,
            color: "#991b1b",
            marginBottom: 16,
          }}
        >
          ⚠️ Failed to save — please try again
        </div>
      )}
      <div style={{ display: "flex", gap: 12 }}>
        <button
          onClick={handleSave}
          disabled={saveStatus === "saving"}
          style={{
            background: saveStatus === "saving" ? tokens.beigeMid : tokens.rose,
            color: saveStatus === "saving" ? tokens.light : "#fff",
            border: "none",
            borderRadius: 24,
            padding: "11px 28px",
            fontSize: 14,
            cursor: saveStatus === "saving" ? "not-allowed" : "pointer",
            fontFamily: "inherit",
            fontWeight: 500,
            transition: "background 0.2s",
          }}
        >
          {saveStatus === "saving" ? "Saving…" : "Save Changes"}
        </button>
        <button
          onClick={() => {
            setBusinessName("Bloom & Petal Florals");
            setWhatsapp("+1 (305) 555-0192");
            setDeliveryZone("15 miles");
            setSaveStatus(null);
          }}
          style={{
            background: "transparent",
            color: tokens.muted,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: 24,
            padding: "10px 24px",
            fontSize: 14,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
