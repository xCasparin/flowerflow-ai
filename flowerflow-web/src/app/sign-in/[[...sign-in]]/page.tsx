/**
 * Sign-in page — /sign-in
 *
 * Renders Clerk's hosted <SignIn /> component. Clerk handles all the
 * UX: email/password, magic link, social OAuth, MFA prompts, rate
 * limiting, and CAPTCHA.
 *
 * After successful sign-in, Clerk redirects to `redirect_url` from the
 * query string (set by proxy.ts) or falls back to /dashboard.
 *
 * Styling: we wrap the Clerk component in our brand shell (cream
 * background, centred card) so it looks native to the site.
 */
import { SignIn } from "@clerk/nextjs";
import { tokens } from "@/lib/tokens";

export const metadata = {
  title: "Sign in · FlowerFlow AI",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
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
      {/* Brand header above the Clerk card */}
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
          FlowerFlow AI
        </h1>
        <p style={{ fontSize: 14, color: tokens.muted, marginTop: 6 }}>
          Sign in to your shop dashboard
        </p>
      </div>

      {/*
        Clerk's <SignIn /> renders the full auth UI.
        afterSignInUrl → where to go after a successful sign-in.
        signUpUrl     → link inside the Clerk form for "Don't have an account?".
      */}
      <SignIn
        fallbackRedirectUrl="/dashboard"
        signUpUrl="/sign-up"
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
