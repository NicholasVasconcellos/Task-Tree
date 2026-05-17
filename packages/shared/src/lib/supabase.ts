import { createClient, SupabaseClient, PostgrestError } from "@supabase/supabase-js";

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
  status?: number;

  constructor(context: string, source: PostgrestError | { message?: string; code?: string; details?: string; hint?: string; status?: number }) {
    const parts = [
      source.message,
      source.code ? `code=${source.code}` : null,
      "status" in source && source.status != null ? `status=${source.status}` : null,
      source.details ? `details=${source.details}` : null,
      source.hint ? `hint=${source.hint}` : null,
    ].filter(Boolean);
    super(`[${context}] ${parts.join(" | ") || "unknown supabase error"}`);
    this.name = "SupabaseQueryError";
    this.code = source.code;
    this.details = source.details;
    this.hint = source.hint;
    if ("status" in source) this.status = source.status;
  }
}

export function throwOnError(error: PostgrestError | null, context: string): void {
  if (error) throw new SupabaseQueryError(context, error);
}
