"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

type Kind = "Video" | "Podcast" | "Book";
type Item = { title: string; kind: Kind; mins: number; stage?: 1 | 2 | 3 };

// Illustrative titles only; they do not refer to real videos or books.
const feed: Item[] = [
  { title: "Ten minutes of the funniest fails", kind: "Video", mins: 10 },
  { title: "What customers mean when they say “maybe”", kind: "Podcast", mins: 42, stage: 2 },
  { title: "Reacting to celebrity breakfasts", kind: "Video", mins: 18 },
  { title: "How to find a problem worth solving", kind: "Video", mins: 14, stage: 1 },
  { title: "A short book on talking to customers", kind: "Book", mins: 25, stage: 1 },
  { title: "Top 20 phone games this week", kind: "Video", mins: 22 },
  { title: "Writing your first landing page", kind: "Video", mins: 16, stage: 2 },
  { title: "Pricing your first product", kind: "Podcast", mins: 51, stage: 3 },
];

const today = feed.filter((i) => i.stage).sort((a, b) => a.stage! - b.stage!);
const steps = ["path: founder", "off-path: hidden", "order: basics → depth"] as const;
const stageName = { 1: "basics", 2: "build", 3: "depth" } as const;
const HOLD = [1600, 1800, 1800, 3600];
const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function PathDemo() {
  const [tick, setTick] = useState(0);
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(REDUCED).matches, () => false);

  useEffect(() => {
    if (reduced) return;
    const t = setTimeout(() => setTick((s) => (s + 1) % 4), HOLD[tick]);
    return () => clearTimeout(t);
  }, [tick, reduced]);

  const step = reduced ? 3 : tick;
  const done = step === 3;
  const rows = done ? today : feed;

  return (
    <figure className="float-shadow w-full overflow-hidden rounded-xl border border-line/70 bg-card/92 backdrop-blur-md">
      <div>
        <div className="flex items-center justify-between gap-3 border-b border-line/70 px-4 py-2.5 font-mono text-[0.75rem] text-muted">
          <span className="flex items-center gap-2">
            <svg viewBox="0 0 12 14" className="h-3.5 w-3" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M1.5.5h6l3 3v10h-9z M7.5.5v3h3" />
            </svg>
            {done ? "today.five" : "feed.endless"}
          </span>
          <span className="tabular-nums">{done ? "5 picks · 148 min" : "8 items · no end"}</span>
        </div>

        <ul className="flex flex-wrap gap-1.5 px-4 pt-3" aria-label="Sorting steps">
          {steps.map((s, i) => (
            <li
              key={s}
              className={`rounded-[4px] border px-2 py-0.5 font-mono text-[0.6875rem] transition-colors duration-500 ${
                step > i ? "border-moss/40 bg-moss-soft text-moss" : "border-line/70 text-muted"
              }`}
            >
              {s}
            </li>
          ))}
        </ul>

        <ol key={done ? "today" : "feed"} className="demo-fade py-3 font-mono text-[0.8125rem]">
          {rows.map((item) => {
            const off = !item.stage && step >= 2;
            const added = done && item.stage;
            return (
              <li
                key={item.title}
                className={`grid grid-cols-[1.75rem_4.5rem_1fr_auto] items-center gap-2 py-1.5 pr-4 transition-colors duration-500 ${
                  off ? "bg-clay-soft/70 text-muted" : added ? "bg-moss-soft/70" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`text-center ${off ? "text-clay" : added ? "text-moss" : "text-muted/50"}`}
                >
                  {off ? "−" : added ? "+" : " "}
                </span>
                <span className="text-[0.6875rem] uppercase tracking-[0.06em] text-muted">{item.kind}</span>
                <span className={`truncate font-sans text-[0.8125rem] ${off ? "line-through" : "text-ink"}`}>
                  {item.title}
                </span>
                {added ? (
                  <span className="text-[0.6875rem] text-moss">{stageName[item.stage!]}</span>
                ) : (
                  <span className="text-[0.6875rem] tabular-nums text-muted">{item.mins}m</span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <figcaption className="border-t border-line/70 px-4 py-2 font-mono text-[0.6875rem] text-muted">
        Illustration. Titles are examples.
      </figcaption>
    </figure>
  );
}
