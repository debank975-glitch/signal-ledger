import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const editorAccessCookie = "signal-ledger-editor-access";
const editorRefreshCookie = "signal-ledger-editor-refresh";

type AuthUser = {
  id: string;
  email: string;
};

type AuthConfig = {
  url: URL;
  anonKey: string;
  allowedEmails: string[];
};

export type EditorSession = AuthUser;

export type EditorSignInResult =
  | {
      ok: true;
      accessToken: string;
      refreshToken: string;
      expiresIn: number;
      user: AuthUser;
    }
  | { ok: false; reason: "not-configured" | "invalid-credentials" };

function getAuthConfig(): AuthConfig | null {
  const projectUrl = process.env.SUPABASE_URL;
  const anonKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY;
  const allowedEmails = (process.env.EDITORIAL_ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  if (!projectUrl || !anonKey || allowedEmails.length === 0) return null;

  const url = new URL(projectUrl);
  if (
    url.protocol !== "https:" &&
    url.hostname !== "localhost" &&
    url.hostname !== "127.0.0.1"
  ) {
    throw new Error("SUPABASE_URL must use HTTPS outside local development.");
  }

  return { url, anonKey, allowedEmails };
}

function parseUser(value: unknown): AuthUser | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as { id?: unknown; email?: unknown };
  if (
    typeof candidate.id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(candidate.id) ||
    typeof candidate.email !== "string"
  ) {
    return null;
  }
  return { id: candidate.id, email: candidate.email.toLowerCase() };
}

export async function signInEditor(
  email: string,
  password: string,
): Promise<EditorSignInResult> {
  const config = getAuthConfig();
  if (!config) return { ok: false, reason: "not-configured" };
  const normalizedEmail = email.trim().toLowerCase();
  if (!config.allowedEmails.includes(normalizedEmail) || !password) {
    return { ok: false, reason: "invalid-credentials" };
  }

  const endpoint = new URL("/auth/v1/token", config.url);
  endpoint.searchParams.set("grant_type", "password");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({ email: normalizedEmail, password }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) return { ok: false, reason: "invalid-credentials" };

  const result = (await response.json()) as {
    access_token?: unknown;
    refresh_token?: unknown;
    expires_in?: unknown;
    user?: unknown;
  };
  const user = parseUser(result.user);
  if (
    typeof result.access_token !== "string" ||
    typeof result.refresh_token !== "string" ||
    typeof result.expires_in !== "number" ||
    !Number.isFinite(result.expires_in) ||
    !user ||
    !config.allowedEmails.includes(user.email)
  ) {
    return { ok: false, reason: "invalid-credentials" };
  }

  return {
    ok: true,
    accessToken: result.access_token,
    refreshToken: result.refresh_token,
    expiresIn: result.expires_in,
    user,
  };
}

export async function setEditorSession(
  accessToken: string,
  refreshToken: string,
  expiresIn: number,
): Promise<void> {
  const cookieStore = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
  cookieStore.set(editorAccessCookie, accessToken, {
    ...options,
    maxAge: Math.min(Math.max(Math.floor(expiresIn), 60), 86_400),
  });
  cookieStore.set(editorRefreshCookie, refreshToken, {
    ...options,
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getEditorSession(): Promise<EditorSession | null> {
  const config = getAuthConfig();
  if (!config) return null;

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(editorAccessCookie)?.value;
  if (!accessToken) return null;

  const response = await fetch(new URL("/auth/v1/user", config.url), {
    headers: {
      apikey: config.anonKey,
      authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 401 && cookieStore.get(editorRefreshCookie)?.value) {
    redirect("/api/editor/refresh");
  }
  if (!response.ok) return null;

  const user = parseUser(await response.json());
  if (!user || !config.allowedEmails.includes(user.email)) return null;
  return user;
}

export async function clearEditorSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(editorAccessCookie);
  cookieStore.delete(editorRefreshCookie);
}

export async function refreshEditorSession(
  refreshToken: string,
): Promise<EditorSignInResult> {
  const config = getAuthConfig();
  if (!config) return { ok: false, reason: "not-configured" };

  const endpoint = new URL("/auth/v1/token", config.url);
  endpoint.searchParams.set("grant_type", "refresh_token");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return { ok: false, reason: "invalid-credentials" };

  const result = (await response.json()) as {
    access_token?: unknown;
    refresh_token?: unknown;
    expires_in?: unknown;
    user?: unknown;
  };
  const user = parseUser(result.user);
  if (
    typeof result.access_token !== "string" ||
    typeof result.refresh_token !== "string" ||
    typeof result.expires_in !== "number" ||
    !Number.isFinite(result.expires_in) ||
    !user ||
    !config.allowedEmails.includes(user.email)
  ) {
    return { ok: false, reason: "invalid-credentials" };
  }

  return {
    ok: true,
    accessToken: result.access_token,
    refreshToken: result.refresh_token,
    expiresIn: result.expires_in,
    user,
  };
}

export async function refreshEditorSessionFromCookie(): Promise<boolean> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(editorRefreshCookie)?.value;
  if (!refreshToken) return false;

  const result = await refreshEditorSession(refreshToken);
  if (!result.ok) {
    await clearEditorSession();
    return false;
  }

  await setEditorSession(result.accessToken, result.refreshToken, result.expiresIn);
  return true;
}
