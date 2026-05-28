/**
 * Sign-up page — /sign-up
 *
 * Clerk's <SignUp /> component handles:
 *   – Email/password collection
 *   – Email verification code (one-time passcode)
 *   – Social OAuth (Google, etc. — enabled in Clerk dashboard)
 *   – Password strength requirements
 *
 * After sign-up, Clerk fires the `user.created` + `organization.created`
 * webhooks if the user creates an org during sign-up. If they skip org
 * creation in Clerk, they can create one from the dashboard later — the
 * `organization.created` webhook triggers the Shop provisioning.
 *
 * The onboarding flow starts AFTER the org is created.
 */
import { SignUp } from "@clerk/nextjs";
import { tokens } from "@/lib/tokens";

export const metadata = {
  title: "Create account · FlowerFlow AI",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: tokens.cream,
        fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif",
        padding: "40px 20px",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>🌸</div>
        <h1
          style={{
            fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
            fontSize: 28,
            fontWeight: 500,
            color: tokens.dark,
            margin: 0,
          }}
        >
          Start your free trial
        </h1>
        <p style={{ fontSize: 14, color: tokens.muted, marginTop: 6 }}>
          Set up FlowerFlow AI for your shop in minutes
        </p>
      </div>

      <SignUp
        fallbackRedirectUrl="/dashboard"
        signInUrl="/sign-in"
        appearance={{
          variables: {
            colorPrimary: tokens.rose,
            colorBackground: tokens.white,
            colorText: tokens.dark,
            colorTextSecondary: tokens.muted,
            borderRadius: "12px",
            fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif",
          },
          elements: {
            card: {
              boxShadow: "0 4px 24px rgba(26,20,16,0.08)",
              border: `1px solid ${tokens.beigeMid}`,
            },
            formButtonPrimary: {
              background: `linear-gradient(135deg, ${tokens.rose}, ${tokens.roseDark})`,
              borderRadius: "50px",
            },
          },
        }}
      />
    </div>
  );
}
