"use client";

import Image from "next/image";
import { useOptimistic, useTransition } from "react";
import { record, setSaved } from "@/app/(app)/actions";
import type { Item, Status } from "@/lib/data";

export type CardItem = {
  id: string;
  kind: Item["kind"];
  title: string;
  creator: string | null;
  url: string;
  image_url: string | null;
  duration_s: number | null;
  stage: 1 | 2 | 3 | null;
  status: Status;
  saved: boolean;
};

const kindLabel = {
  video: "video",
  episode: "podcast",
  book: "book",
  audiobook: "audiobook",
  paper: "paper",
} as const;
const stageLabel = { 1: "basics", 2: "build", 3: "depth" } as const;
const verb = {
  video: "Watch",
  episode: "Listen",
  book: "Read",
  audiobook: "Listen free",
  paper: "Read free",
} as const;

function hours(seconds: number) {
  const m = Math.round(seconds / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

function length(item: CardItem) {
  if (item.kind === "book" || item.kind === "paper") return "20 min sitting";
  if (!item.duration_s) return null;
  // A whole audiobook is many sittings; say so rather than imply one go.
  if (item.kind === "audiobook") return `${hours(item.duration_s)} in all`;
  return hours(item.duration_s);
}

export function ItemCard({ item, pathSlug, index }: { item: CardItem; pathSlug: string | null; index?: number }) {
  const [pending, start] = useTransition();
  const [view, update] = useOptimistic(
    { status: item.status, saved: item.saved },
    (s, patch: Partial<{ status: Status; saved: boolean }>) => ({ ...s, ...patch }),
  );
  const done = view.status === "finished";
  const skipped = view.status === "skipped";
  const meta = [item.stage ? stageLabel[item.stage] : null, kindLabel[item.kind], length(item)].filter(Boolean);
  const markStarted = () => {
    if (view.status === "new") void record(item.id, "started", pathSlug);
  };

  const act = (event: "finished" | "skipped") =>
    start(async () => {
      update({ status: event });
      await record(item.id, event, pathSlug);
    });
  const toggleSave = () =>
    start(async () => {
      update({ saved: !view.saved });
      await setSaved(item.id, !view.saved);
    });

  return (
    <article
      aria-busy={pending}
      className={`btn-soft grid grid-cols-[3.5rem_1fr] gap-4 rounded-xl border border-line/70 bg-card/85 p-4 transition-opacity sm:grid-cols-[4.5rem_1fr] sm:p-5 ${done || skipped ? "opacity-70" : ""}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-paper">
        {item.image_url ? (
          <Image src={item.image_url} alt="" fill unoptimized sizes="72px" className="object-cover" />
        ) : null}
      </div>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 font-mono text-[0.7rem] text-muted">
          {index !== undefined ? <span className="text-ink-2">{String(index + 1).padStart(2, "0")}</span> : null}
          {meta.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </p>
        <h3 className="mt-1.5 font-display text-[1.1875rem] font-semibold tracking-[-0.02em] leading-snug text-ink">
          <a
            href={item.url}
            target="_blank"
            rel="noopener"
            onClick={markStarted}
            className={`underline-offset-4 hover:underline ${done ? "line-through decoration-ink/30" : ""}`}
          >
            {item.title}
          </a>
        </h3>
        {item.creator ? <p className="mt-1 truncate text-sm text-muted">{item.creator}</p> : null}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a
            href={item.url}
            target="_blank"
            rel="noopener"
            onClick={markStarted}
            className="btn-raised inline-flex h-9 items-center gap-1.5 rounded-md bg-ink px-3 text-sm font-medium text-card"
          >
            {verb[item.kind]} <span aria-hidden="true">↗</span>
          </a>
          {done ? (
            <span className="inline-flex h-9 items-center gap-1.5 rounded-md bg-moss-soft px-3 text-sm font-medium text-moss">
              <span aria-hidden="true">✓</span> Done
            </span>
          ) : (
            <button
              type="button"
              onClick={() => act("finished")}
              className="btn-soft inline-flex h-9 items-center rounded-md border border-line/70 bg-card px-3 text-sm text-ink transition-colors hover:bg-moss-soft"
            >
              Mark done
            </button>
          )}
          {!done && !skipped ? (
            <button
              type="button"
              onClick={() => act("skipped")}
              className="inline-flex h-9 items-center rounded-md px-3 text-sm text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              Skip
            </button>
          ) : null}
          {skipped ? <span className="px-1 text-sm text-muted">Skipped</span> : null}
          <button
            type="button"
            onClick={toggleSave}
            aria-pressed={view.saved}
            className="ml-auto inline-flex h-9 items-center rounded-md px-3 text-sm text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink aria-pressed:text-moss"
          >
            {view.saved ? "On your shelf" : "Save to shelf"}
          </button>
        </div>
      </div>
    </article>
  );
}
