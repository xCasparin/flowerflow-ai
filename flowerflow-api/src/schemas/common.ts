/**
 * Shared Zod schemas referenced across multiple routes.
 * These also become OpenAPI components via fastify-swagger's $ref output.
 */
import { z } from "zod";

export const CuidParam = z.object({
  id: z.string().min(1),
});

export const ShopIdParam = z.object({
  shopId: z.string().min(1),
});

export const Pagination = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  cursor: z.string().optional(),
});

export const ErrorResponse = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});

export type ErrorResponseT = z.infer<typeof ErrorResponse>;

/** Wrap any list response in a consistent envelope. */
export const listEnvelope = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    data: z.array(item),
    nextCursor: z.string().nullable(),
  });
