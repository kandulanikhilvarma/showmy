"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { moreExplore } from "@/app/(app)/actions";
import { ItemCard, type CardItem } from "./item-card";

type Props = {
  first: CardItem[];
  pages: number;
  kind: string | null;
  stage: 1 | 2 | 3 | null;
  pathSlug: string;
};

// Explore loads the next page when the reader nears the end of the list, so
// there is no pager to click. A failed fetch stops the loop and offers a retry
// instead of asking again on every scroll.
export function ExploreFeed({ first, pages, kind, stage, pathSlug }: Props) {
  const [items, setItems] = useState(first);
  const [page, setPage] = useState(1);
  const [failed, setFailed] = useState(false);
  const [loading, start] = useTransition();
  const sentinel = useRef<HTMLDivElement>(null);
  const done = page >= pages;

  const loadNext = () =>
    start(async () => {
      try {
        const next = await moreExplore({ kind, stage, page: page + 1 });
        setItems((prev) => {
          const seen = new Set(prev.map((i) => i.id));
          return [...prev, ...next.items.filter((i) => !seen.has(i.id))];
        });
        setPage(page + 1);
      } catch (error) {
        console.error("explore page failed", error);
        setFailed(true);
      }
    });

  useEffect(() => {
    const el = sentinel.current;
    if (!el || done || failed || loading) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        watch.disconnect();
        loadNext();
      },
      { rootMargin: "900px 0px" },
    );
    watch.observe(el);
    return () => watch.disconnect();
    // loadNext only closes over page, which is already a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, done, failed, loading]);

  return (
    <>
      <ul className="mt-4 grid gap-3">
        {items.map((item) => (
          <li key={item.id}>
            <ItemCard item={item} pathSlug={pathSlug} />
          </li>
        ))}
      </ul>

      <div ref={sentinel} className="mt-8 min-h-10" aria-live="polite">
        {failed ? (
          <p className="text-ink-2">
            Couldn&apos;t load more.{" "}
            <button
              type="button"
              onClick={() => {
                setFailed(false);
                loadNext();
              }}
              className="underline underline-offset-4 hover:text-ink"
            >
              Try again
            </button>
          </p>
        ) : loading ? (
          <p className="font-mono text-[0.75rem] text-muted">Loading more…</p>
        ) : done && pages > 1 ? (
          <p className="font-mono text-[0.75rem] text-muted">That&apos;s everything for this filter.</p>
        ) : null}
      </div>
    </>
  );
}
