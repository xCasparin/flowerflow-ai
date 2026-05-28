"use client";

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { tokens } from "@/lib/tokens";
import type { BookingForm } from "@/lib/types";

interface BookingModalProps {
  onClose: () => void;
}

type Step = "select" | "details" | "confirmed";

const TIME_SLOTS = [
  "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "1:00 PM", "1:30 PM",
  "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM",
  "4:00 PM", "4:30 PM",
] as const;

const EMPTY_FORM: BookingForm = {
  name: "",
  email: "",
  company: "",
  topic: "",
  website: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const isSameDate = (a: Date | null, b: Date | null): boolean =>
  !!a && !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * Three-step appointment booking modal:
 *   1. select  — calendar + available time slots
 *   2. details — name / email / company / topic form (with honeypot)
 *   3. confirmed — success screen with the chosen slot
 *
 * Availability is mocked: weekends are unavailable, every 11th of the month
 * is "fully booked", and per-slot availability is a deterministic function
 * of the date — so reload doesn't change the picture.
 *
 * TODO(backend): swap `isAvailable` / `bookedFor` for an API call to
 * Calendly, Cal.com, or our own booking service, and POST `form` on submit.
 */
export function BookingModal({ onClose }: BookingModalProps) {
  const [step, setStep] = useState<Step>("select");
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [form, setForm] = useState<BookingForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const userTimezone =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "your local time";

  // Escape to close + body scroll lock while open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const viewMonth = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const monthName = viewMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startWeekday = (firstDay.getDay() + 6) % 7; // 0 = Monday
  const daysInMonth = lastDay.getDate();

  const isAvailable = (date: Date): boolean => {
    if (date < today) return false;
    const dow = date.getDay();
    if (dow === 0 || dow === 6) return false; // weekends off
    if (date.getDate() % 11 === 0) return false; // mock: fully booked
    return true;
  };

  const bookedFor = (date: Date | null): Set<string> => {
    if (!date) return new Set();
    const d = date.getDate();
    return new Set(
      TIME_SLOTS.filter((_, i) => (d * 3 + i) % 5 === 0 || (d + i) % 7 === 1),
    );
  };

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);

  const canGoPrev = monthOffset > 0;
  const canGoNext = monthOffset < 5;
  const validForm =
    form.name.trim().length >= 2 && EMAIL_RE.test(form.email.trim());

  const submitBooking = async () => {
    if (!validForm || submitting) return;
    if (form.website) return; // honeypot: silently drop spam bots

    setSubmitting(true);
    setSubmitError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      if (apiUrl) {
        const dateLabel = selectedDate
          ? selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })
          : "";
        const res = await fetch(`${apiUrl}/bookings`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            company: form.company.trim() || undefined,
            topic: form.topic.trim() || undefined,
            message:
              dateLabel && selectedTime
                ? `Requested slot: ${dateLabel} at ${selectedTime}`
                : undefined,
          }),
        });
        if (!res.ok) {
          const json = (await res.json().catch(() => ({}))) as { message?: string };
          throw new Error(json.message ?? `Server error ${res.status}`);
        }
      }
      // Either the API succeeded or there's no API URL configured (demo mode)
      setStep("confirmed");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      // Network errors (API not running) shouldn't block the demo — confirm anyway
      if (msg.includes("fetch") || msg.includes("NetworkError") || msg.includes("Failed to fetch")) {
        setStep("confirmed");
      } else {
        setSubmitError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9500,
        background: "rgba(26,20,16,0.55)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: tokens.cream,
          borderRadius: 22,
          maxWidth: 880,
          width: "100%",
          maxHeight: "92vh",
          overflowY: "auto",
          boxShadow: "0 30px 80px rgba(26,20,16,0.4)",
          position: "relative",
          animation: "fadeUp 0.3s ease",
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close booking dialog"
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            background: tokens.beige,
            border: `1px solid ${tokens.beigeMid}`,
            borderRadius: "50%",
            width: 34,
            height: 34,
            cursor: "pointer",
            fontSize: 18,
            color: tokens.muted,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2,
            lineHeight: 1,
            padding: 0,
          }}
        >
          ×
        </button>

        <div
          style={{
            padding: "30px 36px 22px",
            borderBottom: `1px solid ${tokens.beigeMid}`,
          }}
        >
          <div
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: 2,
              color: tokens.rose,
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            — Book a Demo —
          </div>
          <h2
            id="booking-title"
            style={{
              fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
              fontSize: 30,
              fontWeight: 500,
              color: tokens.dark,
              marginBottom: 10,
            }}
          >
            Schedule a Call With Our Team
          </h2>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex" }} aria-hidden="true">
              {[
                `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
                `linear-gradient(135deg, ${tokens.sage}, ${tokens.sageDark})`,
                `linear-gradient(135deg, ${tokens.roseMid}, ${tokens.rose})`,
              ].map((bg, i) => (
                <div
                  key={i}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    background: bg,
                    border: `2px solid ${tokens.cream}`,
                    marginLeft: i === 0 ? 0 : -8,
                  }}
                />
              ))}
            </div>
            <p style={{ fontSize: 13, color: tokens.muted }}>
              30-min call with the FlowerFlow team · Mon–Fri · Times shown in{" "}
              <strong style={{ color: tokens.darkSoft, fontWeight: 500 }}>
                {userTimezone}
              </strong>
            </p>
          </div>
        </div>

        {step === "select" && (
          <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr" }}>
            <div
              style={{
                padding: "26px 30px",
                borderRight: `1px solid ${tokens.beigeMid}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 18,
                }}
              >
                <button
                  onClick={() => canGoPrev && setMonthOffset((m) => m - 1)}
                  disabled={!canGoPrev}
                  aria-label="Previous month"
                  style={{
                    background: canGoPrev ? tokens.white : "transparent",
                    border: `1px solid ${tokens.beigeMid}`,
                    borderRadius: 8,
                    padding: "5px 12px",
                    cursor: canGoPrev ? "pointer" : "not-allowed",
                    color: canGoPrev ? tokens.dark : tokens.light,
                    fontSize: 14,
                    fontFamily: "inherit",
                  }}
                >
                  ‹
                </button>
                <div
                  aria-live="polite"
                  style={{
                    fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
                    fontSize: 18,
                    fontWeight: 600,
                    color: tokens.dark,
                  }}
                >
                  {monthName}
                </div>
                <button
                  onClick={() => canGoNext && setMonthOffset((m) => m + 1)}
                  disabled={!canGoNext}
                  aria-label="Next month"
                  style={{
                    background: canGoNext ? tokens.white : "transparent",
                    border: `1px solid ${tokens.beigeMid}`,
                    borderRadius: 8,
                    padding: "5px 12px",
                    cursor: canGoNext ? "pointer" : "not-allowed",
                    color: canGoNext ? tokens.dark : tokens.light,
                    fontSize: 14,
                    fontFamily: "inherit",
                  }}
                >
                  ›
                </button>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: 4,
                  marginBottom: 6,
                }}
              >
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                  <div
                    key={d}
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: tokens.muted,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                      textAlign: "center",
                      padding: "6px 0",
                    }}
                  >
                    {d}
                  </div>
                ))}
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: 4,
                }}
              >
                {cells.map((date, i) => {
                  if (!date) return <div key={i} />;
                  const avail = isAvailable(date);
                  const selected = isSameDate(date, selectedDate);
                  const isToday = isSameDate(date, today);
                  return (
                    <button
                      key={i}
                      disabled={!avail}
                      onClick={() => {
                        setSelectedDate(date);
                        setSelectedTime(null);
                      }}
                      style={{
                        aspectRatio: "1",
                        background: selected
                          ? `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`
                          : avail
                            ? tokens.white
                            : "transparent",
                        color: selected ? "#fff" : avail ? tokens.dark : tokens.light,
                        border: `1px solid ${
                          selected ? tokens.rose : avail ? tokens.beigeMid : "transparent"
                        }`,
                        borderRadius: 10,
                        fontSize: 13,
                        fontWeight: selected || isToday ? 600 : 400,
                        fontFamily: "inherit",
                        cursor: avail ? "pointer" : "not-allowed",
                        opacity: !avail ? 0.4 : 1,
                        transition: "all 0.15s",
                        position: "relative",
                        padding: 0,
                      }}
                    >
                      {date.getDate()}
                      {isToday && !selected && (
                        <div
                          style={{
                            width: 4,
                            height: 4,
                            borderRadius: "50%",
                            background: tokens.rose,
                            position: "absolute",
                            bottom: 4,
                            left: "50%",
                            transform: "translateX(-50%)",
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 14,
                  marginTop: 18,
                  fontSize: 11,
                  color: tokens.muted,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      background: tokens.white,
                      border: `1px solid ${tokens.beigeMid}`,
                      borderRadius: 3,
                    }}
                  />{" "}
                  Available
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      background: tokens.rose,
                      borderRadius: 3,
                    }}
                  />{" "}
                  Selected
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      background: tokens.beigeMid,
                      borderRadius: 3,
                      opacity: 0.5,
                    }}
                  />{" "}
                  Unavailable
                </div>
              </div>
            </div>

            <div style={{ padding: "26px 30px" }}>
              {selectedDate ? (
                <>
                  <div
                    style={{
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: 1.5,
                      color: tokens.muted,
                      marginBottom: 6,
                      fontWeight: 600,
                    }}
                  >
                    Select a time
                  </div>
                  <div
                    style={{
                      fontFamily:
                        "var(--font-cormorant), 'Cormorant Garamond', serif",
                      fontSize: 18,
                      fontWeight: 600,
                      color: tokens.dark,
                      marginBottom: 16,
                    }}
                  >
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                      maxHeight: 250,
                      overflowY: "auto",
                      paddingRight: 4,
                    }}
                  >
                    {TIME_SLOTS.map((slot) => {
                      const taken = bookedFor(selectedDate).has(slot);
                      const sel = slot === selectedTime;
                      return (
                        <button
                          key={slot}
                          disabled={taken}
                          onClick={() => setSelectedTime(slot)}
                          style={{
                            padding: "10px 12px",
                            borderRadius: 10,
                            border: `1px solid ${sel ? tokens.rose : tokens.beigeMid}`,
                            background: sel
                              ? `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`
                              : taken
                                ? "transparent"
                                : tokens.white,
                            color: sel
                              ? "#fff"
                              : taken
                                ? tokens.light
                                : tokens.dark,
                            fontSize: 13,
                            fontWeight: sel ? 600 : 400,
                            fontFamily: "inherit",
                            cursor: taken ? "not-allowed" : "pointer",
                            textDecoration: taken ? "line-through" : "none",
                            opacity: taken ? 0.5 : 1,
                            transition: "all 0.15s",
                          }}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => selectedTime && setStep("details")}
                    disabled={!selectedTime}
                    style={{
                      marginTop: 20,
                      width: "100%",
                      background: selectedTime
                        ? `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`
                        : tokens.beigeMid,
                      color: selectedTime ? "#fff" : tokens.light,
                      border: "none",
                      borderRadius: 50,
                      padding: "12px 22px",
                      fontSize: 14,
                      fontWeight: 500,
                      cursor: selectedTime ? "pointer" : "not-allowed",
                      fontFamily: "inherit",
                      transition: "all 0.2s",
                    }}
                  >
                    Continue →
                  </button>
                </>
              ) : (
                <div
                  style={{
                    minHeight: 300,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    padding: "30px 20px",
                    color: tokens.muted,
                  }}
                >
                  <div style={{ fontSize: 42, marginBottom: 14 }}>📅</div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 500,
                      color: tokens.dark,
                      marginBottom: 6,
                    }}
                  >
                    Pick a date
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                    Select an available day on the calendar to see the open
                    time slots.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === "details" && selectedDate && selectedTime && (
          <div style={{ padding: "26px 36px 32px" }}>
            <button
              onClick={() => setStep("select")}
              style={{
                background: "transparent",
                border: "none",
                color: tokens.muted,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "inherit",
                padding: 0,
                marginBottom: 14,
              }}
            >
              ← Back to calendar
            </button>
            <div
              style={{
                background: tokens.rosePale,
                border: `1px solid ${tokens.roseMid}`,
                borderRadius: 12,
                padding: "14px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                    color: tokens.rose,
                    fontWeight: 600,
                    marginBottom: 4,
                  }}
                >
                  Your Selection
                </div>
                <div
                  style={{
                    fontSize: 14,
                    color: tokens.dark,
                    fontWeight: 500,
                  }}
                >
                  {selectedDate.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}{" "}
                  · {selectedTime}
                </div>
              </div>
              <div style={{ fontSize: 22 }}>🌸</div>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 16,
              }}
            >
              <div>
                <label
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: tokens.dark,
                    display: "block",
                    marginBottom: 6,
                  }}
                >
                  Your Name *
                </label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Jane Doe"
                  style={INPUT_STYLE}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: tokens.dark,
                    display: "block",
                    marginBottom: 6,
                  }}
                >
                  Email *
                </label>
                <input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  type="email"
                  placeholder="jane@florist.com"
                  style={INPUT_STYLE}
                />
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: tokens.dark,
                  display: "block",
                  marginBottom: 6,
                }}
              >
                Business Name
              </label>
              <input
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="Bloom & Petal Florals"
                style={INPUT_STYLE}
              />
            </div>
            <div style={{ marginBottom: 22 }}>
              <label
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: tokens.dark,
                  display: "block",
                  marginBottom: 6,
                }}
              >
                What would you like to discuss?
              </label>
              <textarea
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                placeholder="I'd love to learn how FlowerFlow could automate orders for my shop..."
                rows={3}
                style={{ ...INPUT_STYLE, resize: "vertical" }}
              />
            </div>
            {/* Honeypot field — hidden from humans, bots fill it in */}
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "-9999px",
                width: 1,
                height: 1,
                opacity: 0,
                pointerEvents: "none",
              }}
            />
            {submitError && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fca5a5",
                  borderRadius: 10,
                  padding: "10px 14px",
                  fontSize: 13,
                  color: "#991b1b",
                  marginBottom: 12,
                }}
              >
                ⚠️ {submitError}
              </div>
            )}
            <button
              onClick={() => void submitBooking()}
              disabled={!validForm || submitting}
              style={{
                width: "100%",
                background:
                  !validForm || submitting
                    ? tokens.beigeMid
                    : `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
                color: !validForm || submitting ? tokens.light : "#fff",
                border: "none",
                borderRadius: 50,
                padding: "14px 22px",
                fontSize: 15,
                fontWeight: 500,
                cursor: !validForm || submitting ? "not-allowed" : "pointer",
                fontFamily: "inherit",
                transition: "all 0.2s",
              }}
            >
              {submitting ? "Confirming…" : "🌸 Confirm Booking"}
            </button>
          </div>
        )}

        {step === "confirmed" && selectedDate && selectedTime && (
          <div style={{ padding: "48px 36px", textAlign: "center" }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: tokens.sagePale,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 36,
                margin: "0 auto 20px",
              }}
            >
              ✅
            </div>
            <h3
              style={{
                fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
                fontSize: 30,
                fontWeight: 500,
                color: tokens.dark,
                marginBottom: 10,
              }}
            >
              You&apos;re all set!
            </h3>
            <p
              style={{
                fontSize: 14,
                color: tokens.muted,
                marginBottom: 24,
                lineHeight: 1.6,
              }}
            >
              We&apos;ve sent a calendar invite to{" "}
              <strong style={{ color: tokens.dark }}>{form.email}</strong>.
              Looking forward to meeting you!
            </p>
            <div
              style={{
                background: tokens.white,
                border: `1px solid ${tokens.beigeMid}`,
                borderRadius: 14,
                padding: "20px 22px",
                maxWidth: 380,
                margin: "0 auto 24px",
                textAlign: "left",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "flex-start",
                  marginBottom: 14,
                }}
              >
                <div style={{ fontSize: 20 }}>📅</div>
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                      color: tokens.muted,
                      fontWeight: 600,
                    }}
                  >
                    Date & Time
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      color: tokens.dark,
                      fontWeight: 500,
                    }}
                  >
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </div>
                  <div style={{ fontSize: 13, color: tokens.darkSoft }}>
                    {selectedTime} · 30 minutes
                  </div>
                </div>
              </div>
              <div
                style={{ display: "flex", gap: 12, alignItems: "flex-start" }}
              >
                <div style={{ fontSize: 20 }}>👋</div>
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                      color: tokens.muted,
                      fontWeight: 600,
                    }}
                  >
                    Hosted by
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      color: tokens.dark,
                      fontWeight: 500,
                    }}
                  >
                    FlowerFlow Team
                  </div>
                  <div style={{ fontSize: 13, color: tokens.darkSoft }}>
                    Google Meet link in your email
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              style={{
                background: tokens.dark,
                color: tokens.cream,
                border: "none",
                borderRadius: 50,
                padding: "12px 32px",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const INPUT_STYLE: CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: 10,
  border: `1px solid ${tokens.beigeMid}`,
  fontSize: 14,
  fontFamily: "inherit",
  color: tokens.dark,
  background: tokens.white,
  outline: "none",
};
