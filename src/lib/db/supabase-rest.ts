type RestMethod = "GET" | "POST" | "PATCH";

type RestOptions = {
  method: RestMethod;
  query?: Record<string, string>;
  body?: unknown;
  prefer?: string;
};

export async function supabaseRequest<T>(
  table: string,
  options: RestOptions,
): Promise<T> {
  const projectUrl = process.env.SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!projectUrl || !serviceKey) {
    throw new Error(
      "SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) must be configured.",
    );
  }

  const base = new URL(projectUrl);
  if (
    base.protocol !== "https:" &&
    base.hostname !== "localhost" &&
    base.hostname !== "127.0.0.1"
  ) {
    throw new Error("Supabase URL must use HTTPS outside local development.");
  }

  const endpoint = new URL(`/rest/v1/${table}`, base);
  if (options.query) {
    for (const [key, value] of Object.entries(options.query)) {
      endpoint.searchParams.set(key, value);
    }
  }

  const headers = new Headers({
    apikey: serviceKey,
    accept: "application/json",
  });
  if (!serviceKey.startsWith("sb_secret_")) {
    headers.set("authorization", `Bearer ${serviceKey}`);
  }
  if (options.body !== undefined) headers.set("content-type", "application/json");
  if (options.prefer) headers.set("prefer", options.prefer);

  const response = await fetch(endpoint, {
    method: options.method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `Supabase request to ${table} failed (${response.status}): ${responseText.slice(0, 240)}`,
    );
  }
  if (!responseText) return [] as T;

  const payload: unknown = JSON.parse(responseText);
  return payload as T;
}

export async function supabaseRpc<T>(
  procedure: "publish_editorial_story",
  parameters: Record<string, unknown>,
): Promise<T> {
  return supabaseRequest<T>(`rpc/${procedure}`, {
    method: "POST",
    body: parameters,
  });
}
