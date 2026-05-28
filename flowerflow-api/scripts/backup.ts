/**
 * Local DB backup script.
 *
 * Shells out to `pg_dump` against $DATABASE_URL and writes a
 * timestamped `.sql.gz` into `./backups/`. Intended for dev safety net
 * before destructive migrations.
 *
 * For staging / production, DO NOT rely on this. Use:
 *   • Neon's automated point-in-time recovery
 *   • Supabase Pro daily snapshots
 *   • AWS RDS automated backups
 *   • A scheduled `pg_dump` to S3 from a Cloud Run job
 * See README.md → "Backups and disaster recovery".
 */
import { spawn } from "node:child_process";
import { mkdirSync, createWriteStream } from "node:fs";
import { createGzip } from "node:zlib";
import { resolve } from "node:path";
import { env } from "../src/lib/env.js";

const BACKUP_DIR = resolve(process.cwd(), "backups");
mkdirSync(BACKUP_DIR, { recursive: true });

const ts = new Date()
  .toISOString()
  .replace(/[:T]/g, "-")
  .replace(/\..+$/, "");
const outFile = resolve(BACKUP_DIR, `flowerflow-${ts}.sql.gz`);

console.log(`📦 Dumping ${redactUrl(env.DATABASE_URL)} → ${outFile}`);

const dump = spawn("pg_dump", ["--no-owner", "--no-privileges", env.DATABASE_URL], {
  stdio: ["ignore", "pipe", "inherit"],
});

const gz = createGzip({ level: 9 });
const out = createWriteStream(outFile);

dump.stdout.pipe(gz).pipe(out);

dump.on("error", (err) => {
  console.error("Failed to spawn pg_dump — is it installed and on PATH?");
  console.error(err);
  process.exit(1);
});

dump.on("close", (code) => {
  if (code === 0) {
    console.log(`✓ Backup written.`);
  } else {
    console.error(`pg_dump exited with code ${code}`);
    process.exit(code ?? 1);
  }
});

function redactUrl(u: string): string {
  return u.replace(/(:\/\/[^:]+:)[^@]+(@)/, "$1***$2");
}
