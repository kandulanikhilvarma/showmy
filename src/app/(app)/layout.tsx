import type { Metadata } from "next";
import Link from "next/link";
import { AppNav } from "@/components/app/app-nav";
import { Logo, LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grain flex min-h-dvh flex-1 flex-col">
      <header className="sticky top-0 z-40 pt-2">
        <div className="container-x">
          <div className="btn-soft flex h-14 items-center justify-between gap-3 rounded-xl border border-line/60 bg-card/75 pl-4 pr-2 backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-4">
              <Link href="/today" aria-label={`${site.name}, today`} className="shrink-0 rounded-sm">
                <LogoMark className="size-6 text-ink sm:hidden" />
                <span className="hidden sm:inline-flex">
                  <Logo />
                </span>
              </Link>
              <AppNav />
            </div>
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>
      <main id="main" className="container-x flex-1 pb-24 pt-10 sm:pt-14">
        {children}
      </main>
    </div>
  );
}
