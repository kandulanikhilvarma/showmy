import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ItemCard } from "@/components/app/item-card";
import { PageHead, Skeleton } from "@/components/app/page-head";
import { kindLabels, parseExplore } from "@/lib/app-input";
import { getExplore } from "@/lib/data";

export const metadata: Metadata = { title: "Explore" };

type Params = Record<string, string | string[] | undefined>;
type Filter = ReturnType<typeof parseExplore>;

const stageLabels = { 1: "Basics", 2: "Build", 3: "Depth" } as const;

function href(f: Filter, patch: Partial<Filter>) {
  const next = { ...f, page: 1, ...patch };
  const q = new URLSearchParams();
  if (next.kind) q.set("kind", next.kind);
  if (next.stage) q.set("stage", String(next.stage));
  if (next.page > 1) q.set("page", String(next.page));
  const s = q.toString();
  return s ? `/explore?${s}` : "/explore";
}

const chip =
  "inline-flex h-9 items-center whitespace-nowrap rounded-full border border-line/70 bg-card/80 px-3.5 text-sm text-ink-2 transition-colors hover:bg-card hover:text-ink aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:text-card";

function Chips({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {children}
    </div>
  );
}

async function Catalogue({ searchParams }: { searchParams: Promise<Params> }) {
  const f = parseExplore(await searchParams);
  const { setup, items, total, pages } = await getExplore(f);

  return (
    <>
      <p className="mt-6 text-ink-2">
        Everything on the <span className="font-medium text-ink">{setup.path.title}</span> path, basics first.{" "}
        <Link href="/settings" className="underline underline-offset-4">
          Change path
        </Link>
      </p>

      <div className="mt-8 grid gap-3">
        <Chips label="Kind">
          <Link href={href(f, { kind: null })} aria-current={f.kind === null} className={chip}>
            All kinds
          </Link>
          {Object.entries(kindLabels).map(([k, label]) => (
            <Link key={k} href={href(f, { kind: k as Filter["kind"] })} aria-current={f.kind === k} className={chip}>
              {label}
            </Link>
          ))}
        </Chips>
        <Chips label="Stage">
          <Link href={href(f, { stage: null })} aria-current={f.stage === null} className={chip}>
            All stages
          </Link>
          {([1, 2, 3] as const).map((s) => (
            <Link key={s} href={href(f, { stage: s })} aria-current={f.stage === s} className={chip}>
              {stageLabels[s]}
            </Link>
          ))}
        </Chips>
      </div>

      <p className="mt-6 font-mono text-[0.75rem] text-muted" aria-live="polite">
        {total === 1 ? "1 item" : `${total.toLocaleString("en")} items`}
        {pages > 1 ? ` · page ${f.page} of ${pages}` : ""}
      </p>

      {items.length === 0 ? (
        <p className="mt-6 max-w-xl text-ink-2">
          Nothing here for this filter yet. The catalogue refreshes every night; try{" "}
          <Link href="/explore" className="underline underline-offset-4">
            all kinds
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {items.map((item) => (
            <li key={item.id}>
              <ItemCard item={item} pathSlug={setup.path.slug} />
            </li>
          ))}
        </ul>
      )}

      {pages > 1 ? (
        <nav aria-label="Pages" className="mt-8 flex items-center gap-3">
          {f.page > 1 ? (
            <Link href={href(f, { page: f.page - 1 })} className={chip}>
              ← Previous
            </Link>
          ) : null}
          {f.page < pages ? (
            <Link href={href(f, { page: f.page + 1 })} className={chip}>
              Next →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}

export default function ExplorePage({ searchParams }: PageProps<"/explore">) {
  return (
    <>
      <PageHead label="Explore" title="Pick your own." quiet="The whole catalogue for your path.">
        Videos, podcasts, books, free audiobooks and open research papers. Save what you want to come back to; mark done
        what you finish.
      </PageHead>
      <Suspense fallback={<Skeleton rows={4} />}>
        <Catalogue searchParams={searchParams} />
      </Suspense>
    </>
  );
}
