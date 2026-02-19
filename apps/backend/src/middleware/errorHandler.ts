import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { ZodError } from "zod";
import { AppError } from "../shared/errors";
import { EmailSendError } from "../lib/email";
import { errorResponse } from "../shared/responses";

export function errorHandler(err: Error, c: Context) {
  if (err instanceof HTTPException) {
    return c.json(
      { success: false, error: { message: err.message } },
      err.status
    );
  }

  if (err instanceof ZodError) {
    return c.json(
      {
        success: false,
        error: {
          message: "Validation failed",
          code: "VALIDATION_ERROR",
          details: err.errors,
        },
      },
      400
    );
  }

  if (err instanceof AppError) {
    return errorResponse(c, err.message, err.statusCode, err.code);
  }

  if (err instanceof EmailSendError) {
    if (err.code === "EMAIL_NOT_CONFIGURED") {
      return errorResponse(c, err.message, 503, err.code);
    }
    const env = "env" in c ? (c as { env?: { ENVIRONMENT?: string } }).env : undefined;
    const isDev = env?.ENVIRONMENT !== "production";
    console.error("Email send failed:", err.originalError ?? err.message);
    return c.json(
      {
        success: false,
        error: {
          message: err.message,
          code: err.code ?? "EMAIL_SEND_FAILED",
          ...(isDev && err.originalError && { details: { resendError: err.originalError } }),
        },
      },
      503
    );
  }

  console.error("Unhandled error:", err);
  const env = "env" in c ? (c as { env?: { ENVIRONMENT?: string } }).env : undefined;
  return errorResponse(
    c,
    env?.ENVIRONMENT === "production" ? "Internal server error" : err.message,
    500
  );
}
