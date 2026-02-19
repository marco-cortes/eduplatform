import type { Context } from "hono";

export function jsonResponse<T>(c: Context, data: T, status: number = 200) {
  return c.json(data, status as 200);
}

export function successResponse<T>(c: Context, data: T, status: number = 200) {
  return c.json({ success: true, data }, status as 201);
}

export function errorResponse(
  c: Context,
  message: string,
  status = 500,
  code?: string
) {
  return c.json(
    {
      success: false,
      error: {
        message,
        code,
      },
    },
    status as 500
  );
}

export function paginatedResponse<T>(
  c: Context,
  data: T[],
  meta: { page: number; limit: number; total: number }
) {
  return c.json({
    success: true,
    data,
    meta: {
      page: meta.page,
      limit: meta.limit,
      total: meta.total,
      totalPages: Math.ceil(meta.total / meta.limit),
    },
  });
}
