"use client";

import { useActionState } from "react";
import { joinWaitlist } from "@/app/actions";
import { paths } from "@/lib/site";
import type { WaitlistState } from "@/lib/waitlist";

const initial: WaitlistState = { status: "idle" };

const tones = {
  ink: {
    bar: "bg-ink text-card btn-raised",
    field: "text-card placeholder:text-card/55",
    select: "border-card/15 text-card/80",
    button: "bg-card text-ink btn-soft hover:bg-paper",
    ok: "border-line bg-moss-soft text-moss",
    error: "text-clay",
  },
  dusk: {
    bar: "bg-dusk-2 text-dusk-ink border border-dusk-line",
    field: "text-dusk-ink placeholder:text-dusk-muted",
    select: "border-dusk-line text-dusk-ink/80",
    button: "bg-dusk-ink text-dusk btn-soft hover:bg-card",
    ok: "border-dusk-line bg-dusk-2 text-dusk-ink",
    error: "text-clay",
  },
} as const;

export function WaitlistForm({ id, tone = "ink" }: { id: string; tone?: keyof typeof tones }) {
  const [state, action, pending] = useActionState(joinWaitlist, initial);
  const t = tones[tone];

  if (state.status === "ok") {
    return (
      <p role="status" className={`rounded-md border px-5 py-4 text-[0.95rem] ${t.ok}`}>
        You&rsquo;re on the list. We&rsquo;ll write once, when early access opens.
      </p>
    );
  }

  return (
    <form action={action} className="@container w-full max-w-xl text-left">
      <div
        className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1 rounded-md p-1 @lg:grid-cols-[minmax(0,1fr)_auto_auto] ${t.bar}`}
      >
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
          className={`col-span-2 h-11 min-w-0 rounded-[4px] bg-transparent px-3.5 text-[0.95rem] focus:outline-none @lg:col-span-1 ${t.field}`}
        />
        <label htmlFor={`${id}-path`} className="sr-only">
          Your path (optional)
        </label>
        <select
          id={`${id}-path`}
          name="path"
          defaultValue=""
          className={`h-11 w-full min-w-0 truncate rounded-[4px] border-l bg-transparent px-3 text-sm focus:outline-none ${t.select}`}
        >
          <option value="" className="bg-card text-ink">
            Any path
          </option>
          {paths.map((p) => (
            <option key={p.slug} value={p.slug} className="bg-card text-ink">
              {p.title}
            </option>
          ))}
        </select>
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button
          type="submit"
          disabled={pending}
          className={`h-11 whitespace-nowrap rounded-[4px] px-4 text-[0.9375rem] font-medium transition-colors disabled:opacity-60 ${t.button}`}
        >
          {pending ? "Joining…" : "Join the waitlist"}
        </button>
      </div>
      <p aria-live="polite" className={`mt-2 min-h-5 px-1 text-sm ${t.error}`}>
        {state.status === "error" ? state.message : ""}
      </p>
    </form>
  );
}
