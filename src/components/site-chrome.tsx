import Link from "next/link";
import { founder, site } from "@/lib/site";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { WaitlistForm } from "./waitlist-form";

const nav = [
  { href: "/#how", label: "How it works" },
  { href: "/#paths", label: "Paths" },
  { href: "/#faq", label: "Questions" },
  { href: "/#founder", label: "Founder" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 pt-2">
      <div className="container-x">
        <div className="flex h-14 items-center justify-between gap-4 rounded-xl border border-line/60 bg-card/70 pl-4 pr-2 backdrop-blur-md btn-soft">
          <div className="flex items-center gap-6">
            <Link href="/" aria-label={`${site.name} home`} className="rounded-sm">
              <Logo />
            </Link>
            <nav aria-label="Main" className="hidden items-center md:flex">
              {nav.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="whitespace-nowrap rounded-lg px-2.5 py-2 text-sm text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/today"
              className="whitespace-nowrap rounded-lg px-2.5 py-2 text-sm text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              Sign in
            </Link>
            <Link
              href="/#join"
              aria-label="Join the waitlist"
              className="btn-soft inline-flex h-[34px] items-center whitespace-nowrap rounded-md border border-line/70 bg-card/55 px-3 text-sm font-medium text-ink transition-colors hover:bg-card"
            >
              Join<span className="hidden min-[400px]:inline">&nbsp;the waitlist</span>
            </Link>
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

const ext = { target: "_blank", rel: "noopener" } as const;

const links: { href: string; label: string; external?: boolean }[] = [
  { href: "/#how", label: "How it works" },
  { href: "/#paths", label: "Paths" },
  { href: "/#faq", label: "Questions" },
  { href: "/privacy", label: "Privacy" },
  { href: site.repo, label: "Source", external: true },
  { href: founder.links.studio, label: "kandula.studio", external: true },
  { href: founder.links.ruruma, label: "Ruruma", external: true },
  { href: founder.links.linkedin, label: "LinkedIn", external: true },
];

export function Footer() {
  return (
    <footer id="join" className="curtain-footer bg-dusk text-dusk-ink [--moss:var(--dusk-moss)]">
      <div className="container-x flex min-h-[min(100svh,52rem)] flex-col">
        <div className="flex flex-1 flex-col items-center justify-center py-24 text-center">
          <h2 className="max-w-4xl font-display text-[clamp(2.6rem,6.4vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-balance">
            Where do you want to be a year from now?
          </h2>
          <p className="mt-5 max-w-md text-[1.0625rem] text-dusk-muted">
            Pick your path and join the waitlist. We&rsquo;ll write once, when early access opens.
          </p>
          <div className="mt-9 flex w-full justify-center">
            <WaitlistForm id="closing" tone="dusk" />
          </div>
        </div>

        <div className="border-t border-dusk-line py-8 text-sm">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-baseline gap-2">
              <Logo className="text-dusk-ink" />
              <span className="whitespace-nowrap text-xs text-dusk-muted">by {founder.name}</span>
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {links.map((l) => (
                <li key={l.href}>
                  {l.external ? (
                    <a href={l.href} {...ext} className="text-dusk-ink/85 hover:text-dusk-ink">
                      {l.label} <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <Link href={l.href} className="text-dusk-ink/85 hover:text-dusk-ink">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 flex flex-col gap-1 font-mono text-[0.75rem] text-dusk-muted sm:flex-row sm:justify-between">
            <span className="flex items-center justify-between gap-4">
              © 2026 {site.name} · {founder.location}
              <span className="sm:hidden">
                <ThemeToggle />
              </span>
            </span>
            <span>
              Paintings: public domain, from{" "}
              <a href="/art/CREDITS.md" className="underline underline-offset-4 hover:text-dusk-ink">
                The Met Open Access
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
