# Tenant Onboarding Flow

A new florist signs up for FlowerFlow AI and goes through five sequential steps
before their shop is fully operational. Steps 1–2 are handled entirely by Clerk
and are pre-marked complete by the time the user first lands on the dashboard.
Steps 3–5 require explicit action from the shop owner and are driven by the API's
onboarding state machine.

---

## Overview

```
[sign-up] → verify_email → create_org → connect_whatsapp → import_catalog → invite_team → [done]
              (Clerk)        (Clerk)         (step 3)            (step 4)        (step 5)
```

State is stored as a JSON blob in `Settings.data.onboarding` and is scoped to
the shop. No separate migration is needed to add new steps — just extend the JSON
shape and update the `STEPS_IN_ORDER` constant in `src/routes/v1/onboarding.ts`.

---

## Steps

### Step 1 — Verify Email (`verify_email`)
**Owner**: Clerk  
**Trigger**: Clerk sends a one-time passcode to the user's email during sign-up.  
**API action**: None. The `organization.created` webhook creates the Shop row with
`verify_email` already marked `completed: true`.

---

### Step 2 — Create Organisation (`create_org`)
**Owner**: Clerk  
**Trigger**: Clerk prompts the user to create an Organisation during or after sign-up.  
**API action**: The `organization.created` webhook fires and calls `handleOrgCreated`,
which:
1. Creates a `Shop` row with `clerkOrgId` set to the Clerk Org ID.
2. Creates a `Settings` row with the onboarding blob, marking both `verify_email`
   and `create_org` as `completed: true` and setting `currentStep` to
   `connect_whatsapp`.

> **Note**: If the user skips org creation during sign-up, the dashboard renders
> a prompt. The user can create the org later; the webhook still fires and
> provisions the shop at that point.

---

### Step 3 — Connect WhatsApp (`connect_whatsapp`)
**Owner**: Shop owner  
**Current status**: Placeholder (Phase 4.4 — WhatsApp Business API integration).  
**Manual completion**: `PATCH /api/v1/shops/:shopId/onboarding/complete/connect_whatsapp`

This step gates the AI response features. In Phase 4.4 the endpoint will redirect
the user through the Meta Business OAuth flow and store the WhatsApp phone number
ID and access token in Settings.

**Frontend**: Render a "Connect WhatsApp" button that either:
- Launches the Meta OAuth flow (Phase 4.4), or
- Calls the complete endpoint directly after an admin confirms the token is stored
  out-of-band.

---

### Step 4 — Import Catalog (`import_catalog`)
**Owner**: Shop owner or staff  
**Minimum role**: `STAFF`  

**Via bulk import endpoint**:
```
POST /api/v1/shops/:shopId/onboarding/import-catalog
Content-Type: application/json

{
  "products": [
    { "name": "Red Roses Bouquet", "category": "Bouquets", "priceCents": 4999, "stock": 20, "emoji": "🌹" },
    { "name": "White Lily Arrangement", "category": "Arrangements", "priceCents": 5999, "stock": 12 }
  ]
}
```

- Accepts 1–500 products per call.
- Skips products whose `name` already exists in the shop (idempotent).
- Returns `{ imported: N, skipped: M }`.
- Writes an audit log entry with `CATALOG_IMPORTED`.

**CSV workflow** (frontend responsibility):
1. User uploads a `.csv` file.
2. Frontend parses it into a JSON array.
3. Frontend POSTs the array to `import-catalog`.
4. On success, frontend calls `PATCH .../complete/import_catalog` to advance the step.

**Manual completion** (skip import):
```
PATCH /api/v1/shops/:shopId/onboarding/complete/import_catalog
```

---

### Step 5 — Invite Team (`invite_team`)
**Owner**: Shop owner  
**Minimum role**: `OWNER`  

Team invitations are sent through **Clerk's `<OrganizationProfile />` component**
or the Clerk dashboard. When an invitation is accepted, Clerk fires the
`organizationMembership.created` webhook, which upserts a `User` row in our DB
with the correct `shopId` and `role`.

Role mapping from Clerk to FlowerFlow:

| Clerk org role   | FlowerFlow role |
|------------------|-----------------|
| `org:admin`      | `OWNER`         |
| `org:member`     | `STAFF`         |
| `org:viewer`     | `VIEWER`        |

**Manual completion** (mark done without inviting anyone):
```
PATCH /api/v1/shops/:shopId/onboarding/complete/invite_team
```

---

## API Reference

### GET `/api/v1/shops/:shopId/onboarding`
Returns the current onboarding state. No minimum role required (any authenticated
member of the shop can read it).

**Response 200**
```json
{
  "currentStep": "connect_whatsapp",
  "completed": false,
  "steps": {
    "verify_email":     { "completed": true,  "completedAt": "2025-05-01T10:00:00Z" },
    "create_org":       { "completed": true,  "completedAt": "2025-05-01T10:00:00Z" },
    "connect_whatsapp": { "completed": false },
    "import_catalog":   { "completed": false },
    "invite_team":      { "completed": false }
  }
}
```

When all steps are complete, `completed: true` and `currentStep: "done"`.

---

### PATCH `/api/v1/shops/:shopId/onboarding/complete/:step`
Marks a step as complete and advances `currentStep` to the next incomplete step.

**Allowed steps**: `connect_whatsapp`, `import_catalog`, `invite_team`  
(Steps 1–2 are auto-completed by the webhook and cannot be patched.)

**Minimum role**: `OWNER`

**Response 200**: Updated onboarding state (same shape as GET).

---

### POST `/api/v1/shops/:shopId/onboarding/import-catalog`
Bulk-creates products. See Step 4 above for full details.

**Minimum role**: `STAFF`

---

## State Storage

The onboarding blob is stored in `Settings.data.onboarding`. The full `Settings.data`
object can hold other shop configuration alongside it:

```json
{
  "onboarding": { "currentStep": "...", "completed": false, "steps": { ... } },
  "whatsapp":   { "phoneNumberId": "...", "accessToken": "..." },
  "notifications": { "orderAlerts": true }
}
```

Because the DB column is `Json`, adding new keys never requires a migration.
Zod validation at the API layer enforces shape when keys are written.

---

## Sequence Diagram

```
User          Clerk         FlowerFlow API          DB
 |              |                  |                  |
 |--sign-up---->|                  |                  |
 |<--OTP email--|                  |                  |
 |--verify OTP->|                  |                  |
 |--create org->|                  |                  |
 |              |--org.created---->|                  |
 |              |                  |--create Shop---->|
 |              |                  |--create Settings>|
 |              |                  |  (steps 1+2 done)|
 |              |--membership.created->               |
 |              |                  |--upsert User---->|
 |                                 |                  |
 |<--redirect to /dashboard--------|                  |
 |                                 |                  |
 |--GET /onboarding--------------->|                  |
 |<--{ currentStep: "connect_whatsapp" }              |
 |                                 |                  |
 | ... (steps 3-5) ...             |                  |
 |                                 |                  |
 |--PATCH complete/invite_team---->|                  |
 |<--{ completed: true }-----------|                  |
```

---

## Extending the Flow

To add a new step (e.g. `configure_notifications`):

1. Add it to `STEPS_IN_ORDER` in `src/routes/v1/onboarding.ts` at the desired position.
2. Add it to the `step` enum in the `PATCH .../complete/:step` route params.
3. Update `handleOrgCreated` in `webhooks.ts` to include it in the initial state
   with `completed: false`.
4. Update the frontend checklist UI to render the new step.
5. No migration needed — the JSON column absorbs the new key automatically.

---

## Security Notes

- All onboarding routes are protected by `verifyAuth` (JWT required).
- `PATCH` and `POST import-catalog` require `OWNER` or `STAFF` role respectively.
- The `shopId` in the URL is validated against `req.auth.shop.id` in the auth
  middleware — a token for shop A cannot touch shop B's onboarding state.
- Every state-changing action writes an audit log entry for compliance tracing.
