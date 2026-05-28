/**
 * Fastify entrypoint.
 *
 * Boots the HTTP server, registers plugins (CORS, helmet, swagger/openapi),
 * mounts the /api/v1 router, and wires the global error handler.
 *
 * Run with `npm run dev` (tsx watch) for hot-reload.
 */
import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import {
  serializerCompiler,
  validatorCompiler,
  jsonSchemaTransform,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";

import { env } from "./lib/env.js";
import { prisma } from "./lib/prisma.js";
import { AppError } from "./lib/errors.js";
import { registerV1Routes } from "./routes/v1/index.js";

export async function buildServer() {
  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL,
      transport: env.isDev
        ? {
            target: "pino-pretty",
            options: { colorize: true, translateTime: "HH:MM:ss.l" },
          }
        : undefined,
    },
    ajv: { customOptions: { removeAdditional: "all" } },
  }).withTypeProvider<ZodTypeProvider>();

  // Zod ↔ Fastify schema bridge.
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // --- Security / hardening ----------------------------------------
  await app.register(helmet, {
    // Swagger UI needs inline-style/script to render.
    contentSecurityPolicy: env.isProd ? undefined : false,
  });

  await app.register(cors, {
    origin: env.isProd ? env.corsOriginsList : true,
    credentials: true,
  });

  // --- OpenAPI / Swagger UI ---------------------------------------
  await app.register(swagger, {
    openapi: {
      info: {
        title: "FlowerFlow API",
        description:
          "REST v1 contract between flowerflow-web and flowerflow-api. " +
          "All endpoints are versioned under /api/v1. Breaking changes " +
          "must increment the version prefix.",
        version: "1.0.0",
      },
      servers: [
        {
          url: `http://localhost:${env.PORT}`,
          description: "Local dev",
        },
      ],
      tags: [
        { name: "health", description: "Liveness / readiness probes" },
        { name: "shops", description: "Tenant root resource" },
        { name: "products", description: "Catalog" },
        { name: "orders", description: "Orders and order items" },
        { name: "customers", description: "End customers" },
        { name: "conversations", description: "Chat threads and messages" },
        { name: "deliveries", description: "Delivery scheduling" },
        { name: "bookings", description: "Public demo bookings" },
        { name: "settings", description: "Per-shop settings" },
        { name: "overview", description: "Dashboard KPIs" },
      ],
    },
    transform: jsonSchemaTransform,
  });

  await app.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: { docExpansion: "list", deepLinking: true },
  });

  // --- Health probes ----------------------------------------------
  app.get("/health", { schema: { tags: ["health"] } }, async () => ({
    ok: true,
  }));
  app.get(
    "/health/ready",
    { schema: { tags: ["health"] } },
    async () => {
      // Verify the DB is actually reachable.
      await prisma.$queryRaw`SELECT 1`;
      return { ok: true };
    },
  );

  // --- App routes -------------------------------------------------
  await app.register(registerV1Routes, { prefix: "/api/v1" });

  // --- Error handler ----------------------------------------------
  app.setErrorHandler((error: unknown, _request, reply) => {
    // Zod validation errors come through with a .validation array on the error object.
    if (
      typeof error === "object" &&
      error !== null &&
      "validation" in error &&
      (error as { validation?: unknown }).validation
    ) {
      return reply.status(400).send({
        error: {
          code: "VALIDATION_ERROR",
          message: "Request failed validation",
          details: (error as { validation?: unknown }).validation,
        },
      });
    }

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      });
    }

    // Unknown: log full stack, return generic message.
    const message =
      error instanceof Error ? error.message : "Unknown error";
    app.log.error({ err: error }, "Unhandled error");
    return reply.status(500).send({
      error: {
        code: "INTERNAL_ERROR",
        message: env.isProd ? "An unexpected error occurred." : message,
      },
    });
  });

  // Graceful shutdown — flush the DB pool so we don't orphan connections.
  app.addHook("onClose", async () => {
    await prisma.$disconnect();
  });

  return app;
}

// Boot when run directly (not when imported by tests).
// We compare normalised file URLs so this works on Windows (where
// process.argv[1] uses backslashes and import.meta.url uses forward
// slashes).
import { pathToFileURL } from "node:url";
const isMain =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const app = await buildServer();
  try {
    await app.listen({ port: env.PORT, host: env.HOST });
    app.log.info(
      `📜 OpenAPI docs:  http://localhost:${env.PORT}/docs\n` +
        `🌸 Health check:  http://localhost:${env.PORT}/health\n` +
        `🚏 API base URL:  http://localhost:${env.PORT}/api/v1`,
    );
  } catch (err) {
    app.log.error(err, "Failed to start server");
    process.exit(1);
  }

  for (const sig of ["SIGINT", "SIGTERM"] as const) {
    process.on(sig, async () => {
      app.log.info(`Received ${sig}, shutting down...`);
      await app.close();
      process.exit(0);
    });
  }
}
