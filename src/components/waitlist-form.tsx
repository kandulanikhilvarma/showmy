"use client";

import { useActionState } from "react";
import { joinWaitlist } from "@/app/actions";
import { paths } from "@/lib/site";
import type { WaitlistState } from "@/lib/waitlist";

const initial: WaitlistState = { status: "idle" };

export function WaitlistForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(joinWaitlist, initial);

  if (state.status === "ok") {
    return (
      <p role="status" className="rounded-2xl border border-line bg-moss-soft px-5 py-4 text-moss">
        You&rsquo;re on the list. We&rsquo;ll write once, when early access opens.
      </p>
    );
  }

  return (
    <form action={action} className="@container w-full max-w-xl">
      <div className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-[1.25rem] border border-line bg-paper p-2 shadow-[0_1px_0_rgba(0,0,0,0.03),0_12px_32px_-18px_rgba(21,19,15,0.35)] @lg:grid-cols-[1fr_auto_auto]">
        <label htmlFor={`${id}-email`} className="sr-only">
          Email address
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="col-span-2 min-w-0 rounded-xl bg-transparent px-4 py-3 text-base text-ink placeholder:text-muted focus:outline-none @lg:col-span-1"
        />
        <label htmlFor={`${id}-path`} className="sr-only">
          Your path (optional)
        </label>
        <select
          id={`${id}-path`}
          name="path"
          defaultValue=""
          className="rounded-xl border border-line bg-oat px-3 py-3 text-sm text-ink-2 focus:outline-none"
        >
          <option value="">Any path</option>
          {paths.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.title}
            </option>
          ))}
        </select>
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-signal px-5 py-3 text-sm font-semibold text-signal-ink transition-[transform,opacity] hover:-translate-y-px active:translate-y-0 disabled:opacity-60"
        >
          {pending ? "Joining…" : "Join the waitlist"}
        </button>
      </div>
      <p aria-live="polite" className="mt-3 min-h-5 px-2 text-sm text-signal">
        {state.status === "error" ? state.message : ""}
      </p>
    </form>
  );
}
