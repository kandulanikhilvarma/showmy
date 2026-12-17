"use client";

import { useEffect } from "react";

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("app page failed", error);
  }, [error]);

  return (
    <div className="max-w-xl">
      <p className="font-mono text-[0.75rem] text-muted">Something broke</p>
      <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-ink">
        This page didn&apos;t load.
        <br />
        <span className="text-muted">Your picks and progress are safe.</span>
      </h1>
      <p className="mt-4 text-ink-2">Try again in a moment. If it keeps failing, sign out and back in from settings.</p>
      <button
        type="button"
        onClick={retry}
        className="btn-raised mt-8 inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-medium text-card"
      >
        Try again
      </button>
    </div>
  );
}
