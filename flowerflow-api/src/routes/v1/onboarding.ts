/**
 * Onboarding state machine — /shops/:shopId/onboarding
 *
 * The 5-step tenant onboarding flow:
 *   1. verify_email         — Clerk handles; pre-completed by webhook
 *   2. create_org           — Clerk handles; pre-completed by webhook
 *   3. connect_whatsapp     — placeholder (Phase 4.4)
 *   4. import_catalog       — bulk product CSV import (handled here)
 *   5. invite_team          — Clerk org invites + our User rows
 *
 * State lives in the Settings.data JSON blob under the "onboarding" key.
 * GET returns current state. PATCH advances/completes a step.
 *
 * Bulk catalog import: POST /shops/:shopId/onboarding/import-catalog
 * Accepts a JSON array of products (CSV parsing is a frontend concern).
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { requireRole } from "../../plugins/auth.js";
import { auditLog } from "../../lib/audit.js";
import { AUDIT_ACTIONS } from "../../lib/permissions.js";
import { ErrorResponse } from "../../schemas/common.js";

export type OnboardingStep =
  | "verify_email"
  | "create_org"
  | "connect_whatsapp"
  | "import_catalog"
  | "invite_team";

const STEPS_IN_ORDER: OnboardingStep[] = [
  "verify_email",
  "create_org",
  "connect_whatsapp",
  "import_catalog",
  "invite_team",
];

const OnboardingState = z.object({
  currentStep: z.string(),
  completed: z.boolean(),
  steps: z.record(
    z.string(),
    z.object({
      completed: z.boolean(),
      completedAt: z.string().datetime().optional(),
    }),
  ),
});

const BulkImportProduct = z.object({
  name: z.string().min(1).max(200),
  category: z.string().min(1).max(100),
  priceCents: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative().default(0),
  emoji: z.string().max(10).optional(),
  description: z.string().max(2000).optional(),
});

export const onboardingRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops/:shopId/onboarding",
    {
      schema: {
        tags: ["onboarding"],
        summary: "Get current onboarding state",
        params: z.object({ shopId: z.string() }),
        response: { 200: OnboardingState },
      },
    },
    async (req) => {
      return getOnboardingState(req.params.shopId);
    },
  );

  app.patch(
    "/shops/:shopId/onboarding/complete/:step",
    {
      schema: {
        tags: ["onboarding"],
        summary: "Mark a step as complete and advance to the next",
        params: z.object({
          shopId: z.string(),
          step: z.enum([
            "connect_whatsapp",
            "import_catalog",
            "invite_team",
          ]),
        }),
        response: { 200: OnboardingState, 400: ErrorResponse, 403: ErrorResponse },
      },
      preHandler: [requireRole("OWNER")],
    },
    async (req) => {
      const { shopId, step } = req.params;
      // Fetch raw settings once to avoid two DB round-trips.
      const rawSettings = await getRawSettings(shopId);
      const state = extractOnboardingState(rawSettings);
      const now = new Date().toISOString();

      const updatedSteps = {
        ...state.steps,
        [step]: { completed: true, completedAt: now },
      };

      const nextStep = getNextIncompleteStep(updatedSteps);

      const newData: Record<string, unknown> = {
        onboarding: {
          currentStep: nextStep ?? "done",
          completed: !nextStep,
          steps: updatedSteps,
        },
      };

      const settings = await prisma.settings.upsert({
        where: { shopId },
        update: { data: mergeSettingsData(rawSettings, newData) as Prisma.InputJsonValue },
        create: { shopId, data: newData as Prisma.InputJsonValue },
      });

      await auditLog(req.auth!, AUDIT_ACTIONS.ONBOARDING_STEP_COMPLETED, "onboarding", shopId, { step });

      return extractOnboardingState(settings.data);
    },
  );

  /**
   * POST /shops/:shopId/onboarding/import-catalog
   *
   * Bulk-create products from a JSON array. Typically called after the user
   * has uploaded and parsed a CSV on the frontend.
   *
   * Accepts up to 500 products per call. Skips duplicates (by name) gracefully.
   */
  app.post(
    "/shops/:shopId/onboarding/import-catalog",
    {
      schema: {
        tags: ["onboarding"],
        summary: "Bulk-import catalog products from JSON",
        params: z.object({ shopId: z.string() }),
        body: z.object({
          products: z.array(BulkImportProduct).min(1).max(500),
        }),
        response: {
          200: z.object({
            imported: z.number().int(),
            skipped: z.number().int(),
          }),
          400: ErrorResponse,
          403: ErrorResponse,
        },
      },
      preHandler: [requireRole("STAFF")],
    },
    async (req) => {
      const { shopId } = req.params;
      const { products } = req.body;

      const existing = await prisma.product.findMany({
        where: { shopId },
        select: { name: true },
      });
      const existingNames = new Set(existing.map((p) => p.name));

      const toCreate = products.filter((p) => !existingNames.has(p.name));

      if (toCreate.length > 0) {
        await prisma.product.createMany({
          data: toCreate.map((p) => ({
            shopId,
            name: p.name,
            category: p.category,
            priceCents: p.priceCents,
            stock: p.stock,
            emoji: p.emoji ?? null,
            description: p.description ?? null,
            status: "ACTIVE" as const,
          })),
        });
      }

      await auditLog(req.auth!, AUDIT_ACTIONS.CATALOG_IMPORTED, "product", shopId, {
        imported: toCreate.length,
        skipped: products.length - toCreate.length,
      });

      return { imported: toCreate.length, skipped: products.length - toCreate.length };
    },
  );
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function getRawSettings(shopId: string) {
  const s = await prisma.settings.findUnique({ where: { shopId } });
  return (s?.data ?? {}) as Record<string, unknown>;
}

async function getOnboardingState(shopId: string) {
  const raw = await getRawSettings(shopId);
  return extractOnboardingState(raw);
}

function extractOnboardingState(data: unknown): z.infer<typeof OnboardingState> {
  const d = (data as Record<string, unknown>) ?? {};
  const ob = (d.onboarding as Record<string, unknown>) ?? {};

  const defaultSteps = Object.fromEntries(
    STEPS_IN_ORDER.map((s) => [s, { completed: ["verify_email", "create_org"].includes(s) }]),
  );

  const steps = (ob.steps as Record<string, { completed: boolean; completedAt?: string }>) ?? defaultSteps;
  const completed = STEPS_IN_ORDER.every((s) => steps[s]?.completed);
  const currentStep = (ob.currentStep as string) ?? getNextIncompleteStep(steps) ?? "done";

  return { currentStep, completed, steps };
}

function getNextIncompleteStep(
  steps: Record<string, { completed: boolean }>,
): OnboardingStep | null {
  return STEPS_IN_ORDER.find((s) => !steps[s]?.completed) ?? null;
}

function mergeSettingsData(
  existing: Record<string, unknown>,
  patch: Record<string, unknown>,
): Record<string, unknown> {
  return { ...existing, ...patch };
}
