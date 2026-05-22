import {
  createClient,
  SupabaseClient,
  PostgrestError,
} from "@supabase/supabase-js";

let _supabase: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!_supabase) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
    _supabase = createClient(supabaseUrl, supabaseAnonKey);
  }
  return _supabase;
}

export class SupabaseQueryError extends Error {
  code?: string;
  details?: string;
  hint?: string;

  constructor(context: string, source: PostgrestError) {
    const parts = [
      source.message,
      source.code ? `code=${source.code}` : null,
      source.details ? `details=${source.details}` : null,
      source.hint ? `hint=${source.hint}` : null,
    ].filter(Boolean);
    super(`[${context}] ${parts.join(" | ") || "unknown supabase error"}`);
    this.name = "SupabaseQueryError";
    this.code = source.code;
    this.details = source.details;
    this.hint = source.hint;
  }
}

// Extract "METHOD table" from the builder's underlying request — single source of truth.
function deriveContext(builder: unknown): string {
  const b = builder as { url?: URL; method?: string };
  if (b?.url && b?.method) {
    const table = b.url.pathname.split("/").filter(Boolean).pop() ?? "?";
    return `${b.method} ${table}`;
  }
  return "supabase";
}

// Standard select/insert/update/delete: throws on error, returns data.
export async function query<T>(
  builder: PromiseLike<{ data: T | null; error: PostgrestError | null }>,
): Promise<T> {
  const { data, error } = await builder;
  if (error) throw new SupabaseQueryError(deriveContext(builder), error);
  return data as T;
}

// Head-only count queries: throws on error, returns count (0 if null).
export async function queryCount(
  builder: PromiseLike<{
    count: number | null;
    error: PostgrestError | null;
  }>,
): Promise<number> {
  const { count, error } = await builder;
  if (error) throw new SupabaseQueryError(deriveContext(builder), error);
  return count ?? 0;
}

// Paged select with exact count: throws on error, returns both.
export async function queryPaged<T>(
  builder: PromiseLike<{
    data: T | null;
    count: number | null;
    error: PostgrestError | null;
  }>,
): Promise<{ data: T; count: number }> {
  const { data, count, error } = await builder;
  if (error) throw new SupabaseQueryError(deriveContext(builder), error);
  return { data: data as T, count: count ?? 0 };
}
