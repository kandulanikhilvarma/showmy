"use server";

import { publicClient } from "@/lib/supabase";
import { parseWaitlist, type WaitlistState } from "@/lib/waitlist";

const UNIQUE_VIOLATION = "23505";

export async function joinWaitlist(_prev: WaitlistState, form: FormData): Promise<WaitlistState> {
  // Spam trap: the field is hidden from people, so only bots fill it.
  if (form.get("company")) return { status: "ok" };

  const parsed = parseWaitlist(form);
  if (!parsed.success) {
    return { status: "error", message: "That email doesn't look right. Check it and try again." };
  }

  const db = publicClient();
  if (!db) {
    return { status: "error", message: "The waitlist isn't open yet. Please try again soon." };
  }

  const { error } = await db
    .from("waitlist")
    .insert({ email: parsed.data.email, path: parsed.data.path ?? null });

  // A repeat signup gets the same answer as a new one, so the form never
  // reveals whether an address is already on the list.
  if (error && error.code !== UNIQUE_VIOLATION) {
    console.error("waitlist insert failed", error.code);
    return { status: "error", message: "Something went wrong on our side. Try again in a minute." };
  }

  return { status: "ok" };
}
