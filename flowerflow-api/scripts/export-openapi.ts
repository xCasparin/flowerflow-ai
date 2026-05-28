/**
 * Build-time OpenAPI exporter.
 * Boots the Fastify app in-memory, dumps the generated OpenAPI 3
 * document to `openapi.json` at the repo root.
 *
 * Use this to regenerate the typed client in flowerflow-web (or any
 * other consumer) without needing the server running.
 *
 * Run: `npm run openapi:export`
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildServer } from "../src/server.js";

const out = resolve(process.cwd(), "openapi.json");

const app = await buildServer();
await app.ready();
const doc = app.swagger();
writeFileSync(out, JSON.stringify(doc, null, 2));
await app.close();

console.log(`✓ OpenAPI spec written to ${out}`);
