import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExploreFeed } from "@/components/app/explore-feed";
import { ItemCard } from "@/components/app/item-card";
import { PageHead, Skeleton } from "@/components/app/page-head";
import { getExplore, getToday } from "@/lib/data";

export const metadata: Metadata = { title: "Today" };

function longDate(day: string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

async function Today() {
  const [{ setup, day, items }, more] = await Promise.all([
    getToday(),
    getExplore({ kind: null, stage: null, page: 1 }),
  ]);
  const done = items.filter((i) => i.status === "finished").length;
  const todayIds = items.map((i) => i.id);
  const hasMore =
    more.pages > 1 || more.items.some((i) => !todayIds.includes(i.id) && i.status !== "finished");

  return (
    <>
      <PageHead label={longDate(day)} title="Today's five." quiet={`${setup.path.title}, about ${setup.minutes} minutes.`}>
        Start at the top. Mark each one done when you finish, or skip what doesn&apos;t fit; tomorrow&apos;s picks learn
        from both.
      </PageHead>

      {items.length === 0 ? (
        <div className="mt-10 max-w-xl rounded-xl border border-line/70 bg-card/80 p-6">
          <p className="font-display font-semibold tracking-[-0.02em] text-[1.25rem] text-ink">Nothing new for this path today.</p>
          <p className="mt-2 text-ink-2">
            The catalogue refreshes every night. Your shelf still has what you saved, or try a different path in{" "}
            <Link href="/settings" className="underline underline-offset-4">
              settings
            </Link>
            .
          </p>
        </div>
      ) : (
        <>
          <p className="mt-8 font-mono text-[0.75rem] text-muted" aria-live="polite">
            {done} of {items.length} done
          </p>
          <ol className="mt-3 grid gap-3">
            {items.map((item, i) => (
              <li key={item.id}>
                <ItemCard item={item} pathSlug={setup.path.slug} index={i} />
              </li>
            ))}
          </ol>
        </>
      )}

      {hasMore ? (
        <section aria-labelledby="more-heading" className="mt-14">
          <h2 id="more-heading" className="font-mono text-[0.75rem] uppercase tracking-[0.08em] text-muted">
            More from {setup.path.title}
          </h2>
          <p className="mt-2 max-w-xl text-ink-2">
            Done early, or want something else? The rest of the path, in order, minus what you&apos;ve finished.
          </p>
          <ExploreFeed
            first={more.items}
            pages={more.pages}
            kind={null}
            stage={null}
            pathSlug={setup.path.slug}
            skip={todayIds}
            hideFinished
            endNote="That's the whole path."
          />
        </section>
      ) : null}
    </>
  );
}

export default function TodayPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHead label="Today" title="Today's five." />
          <Skeleton rows={5} />
        </>
      }
    >
      <Today />
    </Suspense>
  );
}
