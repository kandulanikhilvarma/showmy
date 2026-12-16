"use client";

import { useActionState } from "react";
import { choosePath, type FormState } from "@/app/(app)/actions";
import { levelLabels, levels, minuteOptions } from "@/lib/app-input";
import { paths } from "@/lib/site";

type Defaults = { path?: string; level?: string; minutes?: number };

const option =
  "btn-soft flex cursor-pointer flex-col gap-1 rounded-xl border border-line/70 bg-card/80 p-4 transition-colors hover:bg-card has-[:checked]:border-ink has-[:checked]:bg-card has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2";

export function PathForm({ defaults = {}, submitLabel }: { defaults?: Defaults; submitLabel: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    (prev, form) => {
      // The person's own time zone decides when "today" starts.
      form.set("timeZone", Intl.DateTimeFormat().resolvedOptions().timeZone);
      return choosePath(prev, form);
    },
    { status: "idle" },
  );

  return (
    <form action={action} className="mt-10 grid gap-10">
      <fieldset>
        <legend className="font-display font-semibold tracking-[-0.02em] text-[1.375rem] text-ink">Pick a path</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {paths.map((p) => (
            <label key={p.slug} className={option}>
              <span className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="path"
                  value={p.slug}
                  required
                  defaultChecked={defaults.path === p.slug}
                  className="size-4 accent-[var(--color-ink)]"
                />
                <span className="font-medium text-ink">{p.title}</span>
              </span>
              <span className="pl-6.5 text-sm text-muted">{p.line}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-display font-semibold tracking-[-0.02em] text-[1.375rem] text-ink">Where are you with it?</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {levels.map((l) => (
            <label key={l} className={option}>
              <span className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="level"
                  value={l}
                  required
                  defaultChecked={(defaults.level ?? "new") === l}
                  className="size-4 accent-[var(--color-ink)]"
                />
                <span className="font-medium text-ink">{levelLabels[l]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-display font-semibold tracking-[-0.02em] text-[1.375rem] text-ink">Time most days</legend>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:max-w-md">
          {minuteOptions.map((m) => (
            <label key={m} className={option}>
              <span className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="minutes"
                  value={m}
                  required
                  defaultChecked={(defaults.minutes ?? 30) === m}
                  className="size-4 accent-[var(--color-ink)]"
                />
                <span className="font-medium text-ink">{m} min</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="btn-raised inline-flex h-11 items-center rounded-md bg-ink px-5 font-medium text-card transition-opacity disabled:opacity-60"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
        <p aria-live="polite" className="text-sm text-clay">
          {state.status === "error" ? state.message : ""}
        </p>
      </div>
    </form>
  );
}
