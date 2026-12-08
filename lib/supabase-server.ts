import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./supabase-types";

export class SupabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupabaseConfigurationError";
  }
}

let client: SupabaseClient<Database> | undefined;

export function getSupabaseServerClient() {
  if (client) return client;

  const configuredUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();

  if (!configuredUrl || !secretKey) {
    throw new SupabaseConfigurationError(
      "SUPABASE_URL and SUPABASE_SECRET_KEY must be configured on the server."
    );
  }

  const supabaseUrl = configuredUrl
    .replace(/\/rest\/v1\/?$/i, "")
    .replace(/\/+$/, "");

  try {
    const parsedUrl = new URL(supabaseUrl);
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      throw new Error("Unsupported URL protocol.");
    }
  } catch {
    throw new SupabaseConfigurationError("SUPABASE_URL must be a valid project URL.");
  }

  client = createClient<Database>(supabaseUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  return client;
}
