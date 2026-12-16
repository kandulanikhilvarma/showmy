import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead, Skeleton } from "@/components/app/page-head";
import { getProgress } from "@/lib/data";

export const metadata: Metadata = { title: "Progress" };

function hours(minutes: number) {
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
}

async function Progress() {
  const p = await getProgress();

  if (p.totalFinished === 0) {
    return (
      <p className="mt-10 max-w-xl text-ink-2">
        Nothing finished yet. When you mark a pick done, it shows up here with the time it took.
      </p>
    );
  }

  const stats = [
    { label: "Finished", value: String(p.totalFinished) },
    { label: "Time spent", value: hours(p.totalMinutes) },
    { label: "Days in a row", value: String(p.streak) },
  ];

  return (
    <>
      <dl className="mt-10 grid gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="btn-soft rounded-xl border border-line/70 bg-card/85 p-5">
            <dt className="font-mono text-[0.75rem] text-muted">{s.label}</dt>
            <dd className="mt-2 font-display font-semibold tracking-[-0.02em] text-[2rem] leading-none text-ink">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="days" className="mt-10">
        <h2 id="days" className="font-display font-semibold tracking-[-0.02em] text-[1.375rem] text-ink">
          Last four weeks
        </h2>
        <ol className="mt-4 grid w-fit grid-cols-7 gap-1.5">
          {p.last28.map((d) => (
            <li
              key={d.day}
              title={d.day}
              className={`size-6 rounded-[5px] border ${d.done ? "border-moss bg-moss" : "border-line/70 bg-card/70"}`}
            >
              <span className="sr-only">
                {d.day}: {d.done ? "finished something" : "nothing finished"}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="paths" className="mt-10 max-w-xl">
        <h2 id="paths" className="font-display font-semibold tracking-[-0.02em] text-[1.375rem] text-ink">
          By path
        </h2>
        <ul className="mt-4 divide-y divide-line/70 border-y border-line/70">
          {p.byPath.map((row) => (
            <li key={row.slug} className="flex items-baseline justify-between gap-4 py-3">
              <span className="text-ink">
                {row.title}
                {row.slug === p.activeSlug ? <span className="ml-2 font-mono text-[0.7rem] text-moss">current</span> : null}
              </span>
              <span className="font-mono text-sm text-muted">
                {row.finished} done · {hours(Math.round(row.seconds / 60))}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default function ProgressPage() {
  return (
    <>
      <PageHead label="Progress" title="What you've finished." quiet="Counted, not judged." />
      <Suspense fallback={<Skeleton rows={2} />}>
        <Progress />
      </Suspense>
    </>
  );
}
