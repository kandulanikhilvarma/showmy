"use client";

import { useState } from "react";

type Row = { items: readonly string[]; seconds: number; reverse?: boolean };

export function Marquee({ rows, label }: { rows: readonly Row[]; label: string }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? `Play ${label}` : `Pause ${label}`}
        className="btn-soft absolute -top-12 right-0 grid size-8 place-items-center rounded-full border border-line/70 bg-card/60 text-ink-2 hover:text-ink sm:right-2"
      >
        <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M3 1.5v9l7.5-4.5z" /> : <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />}
        </svg>
      </button>
      <div className="marquee space-y-3" data-paused={paused} aria-hidden="true">
        {rows.map((row, r) => (
          <div
            key={r}
            className="marquee-track"
            data-reverse={row.reverse || undefined}
            style={{ "--marquee-duration": `${row.seconds}s` } as React.CSSProperties}
          >
            {[...row.items, ...row.items].map((item, i) => (
              <span
                key={i}
                className="flex items-center gap-2.5 whitespace-nowrap px-6 font-display text-[1.35rem] font-semibold tracking-[-0.02em] text-ink-2/80"
              >
                <span className="size-1.5 rounded-full bg-moss/70" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
