"use client";

import { useActionState } from "react";
import { deleteAccount, type FormState } from "@/app/(app)/actions";

export function DeleteAccount() {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteAccount, { status: "idle" });
  return (
    <details className="mt-8 max-w-md rounded-xl border border-line/70 bg-card/60 p-4">
      <summary className="cursor-pointer text-sm text-ink-2">Delete account</summary>
      <form action={action} className="mt-4 grid gap-3">
        <p className="text-sm text-ink-2">
          This removes your account, path, shelf and progress for good. It can&apos;t be undone.
        </p>
        <label htmlFor="confirm-delete" className="text-sm text-ink">
          Type <span className="font-mono">delete</span> to confirm
        </label>
        <input
          id="confirm-delete"
          name="confirm"
          autoComplete="off"
          className="h-10 rounded-md border border-line bg-paper px-3 text-ink"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 w-fit items-center rounded-md bg-clay px-4 text-sm font-medium text-card disabled:opacity-60"
        >
          {pending ? "Deleting…" : "Delete my account"}
        </button>
        <p aria-live="polite" className="text-sm text-clay">
          {state.status === "error" ? state.message : ""}
        </p>
      </form>
    </details>
  );
}
