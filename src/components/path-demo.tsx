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
const steps = ["Path: Founder", "Off-path hidden", "Basics to depth"] as const;
const stageName = { 1: "Basics", 2: "Build", 3: "Depth" } as const;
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
    <figure className="relative w-full">
      <div className="overflow-hidden rounded-[1.75rem] border border-line bg-paper shadow-[0_40px_80px_-40px_rgba(21,19,15,0.45)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <span className="font-display text-lg italic text-ink">{done ? "Today’s five" : "Your feed"}</span>
          <span className="text-xs tabular-nums text-muted">{done ? "5 picks · 148 min" : "8 items · endless"}</span>
        </div>

        <ul className="flex flex-wrap gap-2 px-5 pt-4" aria-label="Sorting steps">
          {steps.map((s, i) => (
            <li
              key={s}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-500 ${
                step > i ? "border-signal bg-signal-soft text-signal" : "border-line text-muted"
              }`}
            >
              {s}
            </li>
          ))}
        </ul>

        <ol key={done ? "today" : "feed"} className="demo-fade space-y-1 p-3">
          {rows.map((item) => {
            const off = !item.stage && step >= 2;
            return (
              <li
                key={item.title}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-opacity duration-500 ${
                  off ? "opacity-25" : ""
                } ${done ? "bg-oat/60" : ""}`}
              >
                <span className="w-16 shrink-0 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-muted">
                  {item.kind}
                </span>
                <span className={`flex-1 text-sm text-ink ${off ? "line-through" : ""}`}>{item.title}</span>
                {done && item.stage ? (
                  <span className="rounded-full bg-moss-soft px-2 py-0.5 text-[0.7rem] font-medium text-moss">
                    {stageName[item.stage]}
                  </span>
                ) : (
                  <span className="text-xs tabular-nums text-muted">{item.mins} min</span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted">Illustration. Titles are examples.</figcaption>
    </figure>
  );
}
