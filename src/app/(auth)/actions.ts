"use server";

import { headers } from "next/headers";
import { safeNext, signInEmail } from "@/lib/app-input";
import { site } from "@/lib/site";
import { userClient } from "@/lib/supabase-server";

export type SignInState =
  | { status: "idle" }
  | { status: "sent"; email: string }
  | { status: "error"; message: string };

export async function sendSignInLink(_prev: SignInState, form: FormData): Promise<SignInState> {
  const email = signInEmail.safeParse(form.get("email"));
  if (!email.success) return { status: "error", message: "That email doesn't look right. Check it and try again." };

  const origin = (await headers()).get("origin") ?? site.url;
  const next = safeNext(form.get("next"));
  const db = await userClient();
  const { error } = await db.auth.signInWithOtp({
    email: email.data,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`, shouldCreateUser: true },
  });

  if (error) {
    console.error("sign-in link failed", error.status, error.code);
    const message =
      error.status === 429
        ? "Too many sign-in emails just now. Wait a few minutes, then try again."
        : "Couldn't send the link. Try again in a moment.";
    return { status: "error", message };
  }
  return { status: "sent", email: email.data };
}
