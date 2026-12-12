import { createClient } from "@supabase/supabase-js";

// Public client for anonymous writes that RLS allows (waitlist inserts).
// Returns null when the project is not configured, so callers can say so.
export function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}
