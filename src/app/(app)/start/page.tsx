import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead, Skeleton } from "@/components/app/page-head";
import { PathForm } from "@/components/app/path-form";
import { getSetup } from "@/lib/data";

export const metadata: Metadata = { title: "Start" };

async function StartForm() {
  const setup = await getSetup();
  return (
    <PathForm
      submitLabel={setup ? "Save and go to today" : "Show me today's five"}
      defaults={setup ? { path: setup.path.slug, level: setup.level, minutes: setup.minutes } : undefined}
    />
  );
}

export default function StartPage() {
  return (
    <>
      <PageHead label="Set up" title="Choose one path." quiet="Change it any time.">
        Each day you get five picks for it: videos, podcast episodes and books, ordered from basics to depth. Pick
        where you are and how long you have.
      </PageHead>
      <Suspense fallback={<Skeleton rows={4} />}>
        <StartForm />
      </Suspense>
    </>
  );
}
