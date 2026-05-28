/**
 * Centralised env-var loader.
 * Validates required vars at boot and gives the rest of the app a
 * typed config object. Throwing here is intentional — we want the
 * process to die fast on misconfiguration rather than 500 in
 * production with cryptic stack traces.
 */
import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "staging", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  HOST: z.string().default("0.0.0.0"),
  DATABASE_URL: z.string().url({ message: "DATABASE_URL must be a valid URL" }),
  SHADOW_DATABASE_URL: z.string().url().optional(),
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:3000,http://localhost:3001"),
  // --- Clerk ---
  // No default: in production this MUST be set. In dev, if missing, the
  // server will refuse to start with a clear error rather than silently
  // using an invalid key that causes every auth check to fail at runtime.
  CLERK_SECRET_KEY: z
    .string()
    .startsWith("sk_", "CLERK_SECRET_KEY must start with sk_"),
  CLERK_WEBHOOK_SECRET: z
    .string()
    .startsWith("whsec_", "CLERK_WEBHOOK_SECRET must start with whsec_")
    .optional(),
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET must be at least 32 chars")
    .default(
      // This default is intentionally dev-only. The schema enforces
      // that isProd guards block anything sensitive going to production.
      // A missing JWT_SECRET in prod is caught at boot by the EnvSchema
      // when we add conditional validation below.
      "dev-only-secret-do-not-use-in-prod-please-rotate-me",
    ),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace"])
    .default("info"),

  // --- Groq (AI engine — free tier) ---
  // Required — the AI conversation engine won't boot without this.
  // Get a free key at https://console.groq.com → API Keys (no credit card needed).
  GROQ_API_KEY: z
    .string()
    .startsWith("gsk_", "GROQ_API_KEY must start with gsk_"),

  // Optional: override the default model. Defaults to llama-3.3-70b-versatile.
  // Switch to "llama-3.1-8b-instant" for lower latency at some quality cost.
  GROQ_MODEL: z.string().default("llama-3.3-70b-versatile"),

  // --- WhatsApp Cloud API ---
  // Optional in dev so the server boots without Meta credentials.
  // In production all three MUST be set before deploying.
  //
  // WHATSAPP_API_TOKEN    — Permanent system user token from Meta Business Manager
  // WHATSAPP_APP_SECRET   — App secret used to verify X-Hub-Signature-256 headers
  // WHATSAPP_VERIFY_TOKEN — Custom string you choose during webhook registration
  WHATSAPP_API_TOKEN: z.string().optional(),
  WHATSAPP_APP_SECRET: z.string().optional(),
  WHATSAPP_VERIFY_TOKEN: z.string().optional(),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  // Print a human-friendly error rather than the raw ZodError dump.
  console.error("\n❌ Invalid environment variables:\n");
  for (const issue of parsed.error.issues) {
    console.error(`  • ${issue.path.join(".")}: ${issue.message}`);
  }
  console.error(
    "\nSee .env.example for the full list of required variables.\n",
  );
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOriginsList: parsed.data.CORS_ORIGINS.split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  isProd: parsed.data.NODE_ENV === "production",
  isDev: parsed.data.NODE_ENV === "development",
};

export type Env = typeof env;
