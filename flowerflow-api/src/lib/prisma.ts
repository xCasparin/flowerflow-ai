/**
 * Singleton Prisma client.
 *
 * Why a singleton? Each `new PrismaClient()` opens its own connection
 * pool — in dev with hot-reload that exhausts Postgres connections fast.
 * In production the process is long-lived so it's a non-issue, but the
 * pattern is universal.
 */
import { PrismaClient } from "@prisma/client";
import { env } from "./env.js";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.isDev ? ["query", "warn", "error"] : ["warn", "error"],
  });

if (env.isDev) globalForPrisma.prisma = prisma;
