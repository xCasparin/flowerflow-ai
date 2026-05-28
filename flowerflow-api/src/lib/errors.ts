/**
 * Typed application errors that the Fastify error handler maps to
 * HTTP status codes. Throw these from routes/services instead of
 * raw Error so the response shape stays consistent.
 *
 * Wire format (matches OpenAPI ErrorResponse):
 * {
 *   "error": { "code": "NOT_FOUND", "message": "...", "details"?: ... }
 * }
 */

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(
      404,
      "NOT_FOUND",
      id ? `${resource} ${id} not found` : `${resource} not found`,
    );
  }
}

export class BadRequestError extends AppError {
  constructor(message: string, details?: unknown) {
    super(400, "BAD_REQUEST", message, details);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: unknown) {
    super(409, "CONFLICT", message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super(401, "UNAUTHORIZED", message);
  }
}
