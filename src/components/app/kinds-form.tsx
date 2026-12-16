"use client";

import { useActionState } from "react";
import { chooseKinds, type FormState } from "@/app/(app)/actions";
import { kindLabels } from "@/lib/app-input";
import type { Item } from "@/lib/data";

const option =
  "btn-soft flex cursor-pointer items-center gap-2.5 rounded-xl border border-line/70 bg-card/80 p-4 transition-colors hover:bg-card has-[:checked]:border-ink has-[:checked]:bg-card has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2";

export function KindsForm({ selected }: { selected: readonly Item["kind"][] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(chooseKinds, { status: "idle" });
  return (
    <form action={action} className="mt-4 grid gap-6">
      <fieldset>
        <legend className="text-ink-2">Which kinds can show up in your daily five?</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(kindLabels).map(([k, label]) => (
            <label key={k} className={option}>
              <input
                type="checkbox"
                name="kinds"
                value={k}
                defaultChecked={selected.includes(k as Item["kind"])}
                className="size-4 accent-[var(--color-ink)]"
              />
              <span className="font-medium text-ink">{label}</span>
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
          {pending ? "Saving…" : "Save kinds"}
        </button>
        <p aria-live="polite" className={`text-sm ${state.status === "error" ? "text-clay" : "text-moss"}`}>
          {state.status === "error"
            ? state.message
            : state.status === "saved"
              ? "Saved. Tomorrow's five follows it."
              : ""}
        </p>
      </div>
    </form>
  );
}
