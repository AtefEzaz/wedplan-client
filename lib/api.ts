import { authClient } from "./auth-client";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// ---- JWT handling: fetch from Better Auth, cache until shortly before it expires ----
let cached: { token: string; exp: number } | null = null;
export const clearToken = () => {
  cached = null;
};

async function getToken(force = false): Promise<string | null> {
  if (!force && cached && cached.exp > Date.now() + 30_000) return cached.token;
  const { data } = await authClient.token();
  const token = data?.token;
  if (!token) {
    cached = null;
    return null;
  }
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    cached = { token, exp: payload.exp * 1000 };
  } catch {
    cached = { token, exp: Date.now() + 5 * 60_000 };
  }
  return token;
}

interface Options {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Attach the JWT (default true). Public endpoints pass false. */
  auth?: boolean;
}

export async function api<T = unknown>(
  path: string,
  { method = "GET", body, auth = true }: Options = {},
): Promise<T> {
  const send = async (token: string | null) => {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    try {
      return await fetch(`${API_URL}/api${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new ApiError(
        "Cannot reach the server. Check your connection and try again.",
        0,
      );
    }
  };

  let res = await send(auth ? await getToken() : null);
  if (res.status === 401 && auth) res = await send(await getToken(true)); // token may have just expired

  const data = await res.json().catch(() => null);
  if (!res.ok)
    throw new ApiError(
      data?.message || `Request failed (${res.status})`,
      res.status,
      data?.code,
    );
  return data as T;
}
