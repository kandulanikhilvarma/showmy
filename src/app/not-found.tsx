import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="grain flex min-h-dvh flex-1 flex-col">
      <header className="container-x pt-6">
        <Link href="/" aria-label={`${site.name} home`} className="inline-block rounded-sm">
          <Logo />
        </Link>
      </header>
      <main id="main" className="container-x flex flex-1 items-start pb-24 pt-16 sm:pt-24">
        <div className="max-w-xl">
          <p className="font-mono text-[0.75rem] text-muted">404</p>
          <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-ink">
            This page isn&apos;t on any path.
            <br />
            <span className="text-muted">The link may be old or mistyped.</span>
          </h1>
          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              href="/"
              className="btn-raised inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-medium text-card"
            >
              Go to the home page
            </Link>
            <Link
              href="/today"
              className="btn-soft inline-flex h-10 items-center rounded-md border border-line/70 bg-card px-4 text-sm text-ink transition-colors hover:bg-paper"
            >
              Open today&apos;s five
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
