import type { Metadata } from "next";
import { Suspense } from "react";
import { DeleteAccount } from "@/components/app/delete-account";
import { KindsForm } from "@/components/app/kinds-form";
import { PageHead, Skeleton } from "@/components/app/page-head";
import { PathForm } from "@/components/app/path-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { getAccount } from "@/lib/data";
import { signOut } from "../actions";

export const metadata: Metadata = { title: "Settings" };

async function Settings() {
  const { email, setup } = await getAccount();
  return (
    <>
      <section aria-labelledby="path-h" className="mt-10">
        <h2 id="path-h" className="font-mono text-[0.75rem] text-muted">
          Path and pace
        </h2>
        <PathForm
          submitLabel="Save changes"
          defaults={setup ? { path: setup.path.slug, level: setup.level, minutes: setup.minutes } : undefined}
        />
        {setup ? <p className="mt-4 text-sm text-muted">Days start at midnight in {setup.timeZone}.</p> : null}
      </section>

      {setup ? (
        <section aria-labelledby="kinds-h" className="mt-14 border-t border-line/70 pt-8">
          <h2 id="kinds-h" className="font-mono text-[0.75rem] text-muted">
            Kinds of content
          </h2>
          <KindsForm selected={setup.kinds} />
        </section>
      ) : null}

      <section aria-labelledby="look-h" className="mt-14 border-t border-line/70 pt-8">
        <h2 id="look-h" className="font-mono text-[0.75rem] text-muted">
          Appearance
        </h2>
        <div className="mt-4">
          <ThemeToggle />
        </div>
      </section>

      <section aria-labelledby="account-h" className="mt-14 border-t border-line/70 pt-8">
        <h2 id="account-h" className="font-mono text-[0.75rem] text-muted">
          Account
        </h2>
        <p className="mt-4 text-ink-2">
          Signed in as <span className="font-medium text-ink">{email}</span>
        </p>
        <form action={signOut} className="mt-4">
          <button
            type="submit"
            className="btn-soft inline-flex h-10 items-center rounded-md border border-line/70 bg-card px-4 text-sm text-ink hover:bg-card/70"
          >
            Sign out
          </button>
        </form>
        <DeleteAccount />
      </section>
    </>
  );
}

export default function SettingsPage() {
  return (
    <>
      <PageHead label="Settings" title="Settings." />
      <Suspense fallback={<Skeleton rows={4} />}>
        <Settings />
      </Suspense>
    </>
  );
}
