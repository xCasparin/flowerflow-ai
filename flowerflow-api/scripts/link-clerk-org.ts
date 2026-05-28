/**
 * Local dev helper — links your real Clerk org+user to the seeded demo shop.
 *
 * Run AFTER:
 *   1. npm run db:seed           (creates the bloom-and-petal shop)
 *   2. Signing up in the web app + creating a Clerk organisation
 *
 * Usage:
 *   npx tsx scripts/link-clerk-org.ts \
 *     --org-id  org_XXXXXXXXXX   \
 *     --user-id user_XXXXXXXXXX  \
 *     --email   you@example.com
 *
 * Where to find the IDs:
 *   Org ID  → Clerk dashboard → Organizations → your org → copy the "ID" field
 *   User ID → Clerk dashboard → Users → your account → copy the "User ID" field
 *
 * What this does:
 *   • Updates Shop.clerkOrgId   so the API can resolve your org's shop
 *   • Upserts a User row (OWNER role) so auth middleware finds you on first request
 *
 * This replaces the Clerk webhook flow that would normally provision these rows.
 * You only need to run it once per local database.
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const args = process.argv.slice(2);
  const get = (flag: string): string | undefined => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };

  const orgId   = get("--org-id");
  const userId  = get("--user-id");
  const email   = get("--email");

  if (!orgId || !userId || !email) {
    console.error(`
Usage:
  npx tsx scripts/link-clerk-org.ts \\
    --org-id  org_XXXXXXXXXX  \\
    --user-id user_XXXXXXXXXX \\
    --email   you@example.com

All three flags are required.
`);
    process.exit(1);
  }

  // ── 1. Find the demo shop ────────────────────────────────────────────────
  const shop = await prisma.shop.findUnique({ where: { slug: "bloom-and-petal" } });
  if (!shop) {
    console.error(
      "\n❌ Demo shop not found. Run `npm run db:seed` first.\n",
    );
    process.exit(1);
  }

  // ── 2. Link the Clerk org ────────────────────────────────────────────────
  await prisma.shop.update({
    where: { id: shop.id },
    data:  { clerkOrgId: orgId },
  });
  console.log(`✅ Shop "${shop.name}" → clerkOrgId: ${orgId}`);

  // ── 3. Upsert the owner user ─────────────────────────────────────────────
  const user = await prisma.user.upsert({
    where:  { clerkUserId: userId },
    update: { role: "OWNER", shopId: shop.id, email },
    create: {
      shopId:      shop.id,
      clerkUserId: userId,
      email,
      name:        email.split("@")[0] ?? email,
      role:        "OWNER",
    },
  });
  console.log(`✅ User ${user.email} (${user.id}) linked as OWNER`);

  console.log(`
Done! You can now sign in at http://localhost:3000/sign-in

Shop ID (paste into .env.local as NEXT_PUBLIC_DEMO_SHOP_ID):
  ${shop.id}
`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
