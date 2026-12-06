import type { RegisterInput, User } from "./types";

// Empty in development (the Vite proxy handles /api).
// When you deploy, set VITE_API_URL to your backend address.
const BASE = "https://auth-api-wy62.onrender.com";

export class ApiError extends Error {
  status: number;
  fields: Record<string, string>;

  constructor(message: string, status: number, fields: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

interface ServerError {
  message?: string;
  errors?: { field: string; message: string }[];
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${BASE}${path}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check that the backend is running.", 0);
  }

  const data = (await res.json().catch(() => null)) as (T & ServerError) | null;

  if (!res.ok) {
    const fields: Record<string, string> = {};
    for (const item of data?.errors ?? []) {
      if (!fields[item.field]) fields[item.field] = item.message;
    }
    throw new ApiError(data?.message ?? "Something went wrong.", res.status, fields);
  }

  return data as T;
}

export const api = {
  // POST /api/auth/register
  register: (input: RegisterInput) =>
    request<{ message: string; user: Pick<User, "id" | "fullName" | "email" | "createdAt"> }>(
      "/api/auth/register",
      { method: "POST", body: JSON.stringify(input) },
    ),

  // POST /api/auth/login
  login: (email: string, password: string) =>
    request<{ message: string; user: Pick<User, "id" | "fullName" | "email"> }>(
      "/api/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) },
    ),

  // GET /api/auth/me
  me: () => request<{ message: string; user: User }>("/api/auth/me"),

  // POST /api/auth/logout
  logout: () => request<{ message: string }>("/api/auth/logout", { method: "POST" }),

  // GET /api/auth/google and /api/auth/github
  // These are normal page visits, not fetch calls, because the browser
  // has to leave our site and go to Google or GitHub.
  oauthUrl: (provider: "google" | "github") => `${BASE}/api/auth/${provider}`,
};
