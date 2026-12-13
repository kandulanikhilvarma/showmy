import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ItemCard } from "@/components/app/item-card";
import { PageHead, Skeleton } from "@/components/app/page-head";
import { getShelf } from "@/lib/data";

export const metadata: Metadata = { title: "Shelf" };

async function Shelf() {
  const items = await getShelf();
  if (items.length === 0) {
    return (
      <p className="mt-10 max-w-xl text-ink-2">
        Nothing saved yet. Use <span className="font-medium text-ink">Save to shelf</span> on any pick in{" "}
        <Link href="/today" className="underline underline-offset-4">
          today&apos;s five
        </Link>{" "}
        to keep it here.
      </p>
    );
  }
  return (
    <ul className="mt-10 grid gap-3">
      {items.map((item) => (
        <li key={item.id}>
          <ItemCard
            item={{ ...item, stage: null, status: item.finished ? "finished" : "new", saved: true }}
            pathSlug={null}
          />
        </li>
      ))}
    </ul>
  );
}

export default function ShelfPage() {
  return (
    <>
      <PageHead label="Shelf" title="Saved for later." quiet="No deadline on any of it." />
      <Suspense fallback={<Skeleton rows={3} />}>
        <Shelf />
      </Suspense>
    </>
  );
}
