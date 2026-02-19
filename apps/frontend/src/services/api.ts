const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiErrorPayload = {
  success: false;
  error: { message: string; code?: string; details?: unknown };
};

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = data as ApiErrorPayload;
    const message = err.error?.message ?? response.statusText;
    throw new ApiError(message, err.error?.code, response.status);
  }

  return data as T;
}

let refreshingPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  if (refreshingPromise) return refreshingPromise;
  const refreshToken = localStorage.getItem("refresh_token");
  if (!refreshToken) return false;

  refreshingPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        data?: { accessToken?: string; refreshToken?: string };
      };
      if (!res.ok || !data?.data?.accessToken) return false;
      localStorage.setItem("access_token", data.data.accessToken);
      if (data.data.refreshToken) {
        localStorage.setItem("refresh_token", data.data.refreshToken);
      }
      return true;
    } catch {
      return false;
    } finally {
      refreshingPromise = null;
    }
  })();

  return refreshingPromise;
}

function onAuthLost() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/auth/")) {
    window.location.href = `/auth/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
  }
}

async function fetchWithAuth(path: string, init: RequestInit): Promise<Response> {
  const token = localStorage.getItem("access_token");
  const isFormData = init.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(!isFormData && { "Content-Type": "application/json" }),
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(init.headers as Record<string, string>),
  };
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  if (res.status === 401 && path !== "/auth/refresh") {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const newToken = localStorage.getItem("access_token");
      return fetch(`${API_BASE}${path}`, {
        ...init,
        headers: {
          ...(!isFormData && { "Content-Type": "application/json" }),
          ...(newToken && { Authorization: `Bearer ${newToken}` }),
          ...(init.headers as Record<string, string>),
        },
      });
    }
    onAuthLost();
  }

  return res;
}

export const api = {
  async get<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetchWithAuth(path, { ...options, method: "GET" });
    return handleResponse<T>(res);
  },

  async post<T>(path: string, body?: unknown, options?: RequestInit): Promise<T> {
    const isFormData = body instanceof FormData;
    const res = await fetchWithAuth(path, {
      method: "POST",
      ...options,
      headers: { ...(!isFormData && { "Content-Type": "application/json" }), ...(options?.headers as object) },
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async put<T>(path: string, body?: unknown, options?: RequestInit): Promise<T> {
    const res = await fetchWithAuth(path, {
      method: "PUT",
      ...options,
      headers: { "Content-Type": "application/json", ...(options?.headers as object) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async patch<T>(path: string, body?: unknown, options?: RequestInit): Promise<T> {
    const res = await fetchWithAuth(path, {
      method: "PATCH",
      ...options,
      headers: { "Content-Type": "application/json", ...(options?.headers as object) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async delete<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetchWithAuth(path, { method: "DELETE", ...options });
    return handleResponse<T>(res);
  },
};
