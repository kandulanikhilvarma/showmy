"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { sendSignInLink, type SignInState } from "../actions";

export function SignInForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState<SignInState, FormData>(sendSignInLink, { status: "idle" });
  const linkFailed = params.get("error") === "link";

  if (state.status === "sent") {
    return (
      <div role="status">
        <p className="font-display font-semibold tracking-[-0.02em] text-[1.375rem] text-ink">Check your inbox.</p>
        <p className="mt-2 text-ink-2">
          We sent a sign-in link to <span className="font-medium text-ink">{state.email}</span>. It works once and
          expires in an hour. Nothing there? Look in spam, or try again in a minute.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="next" value={params.get("next") ?? "/today"} />
      <label htmlFor="signin-email" className="text-sm font-medium text-ink">
        Email
      </label>
      <input
        id="signin-email"
        name="email"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        placeholder="you@example.com"
        className="h-11 rounded-md border border-line bg-paper px-3 text-ink placeholder:text-muted/80 focus-visible:outline-2"
      />
      <button
        type="submit"
        disabled={pending}
        className="btn-raised mt-1 inline-flex h-11 items-center justify-center rounded-md bg-ink px-4 font-medium text-card transition-opacity disabled:opacity-60"
      >
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
      <p aria-live="polite" className="min-h-5 text-sm text-clay">
        {state.status === "error"
          ? state.message
          : linkFailed
            ? "That link didn't work. It may have expired or been used. Ask for a new one."
            : ""}
      </p>
    </form>
  );
}
