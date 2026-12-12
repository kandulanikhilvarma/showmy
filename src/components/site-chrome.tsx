import Link from "next/link";
import { founder, site } from "@/lib/site";
import { Logo } from "./logo";

const nav = [
  { href: "/#how", label: "How it works" },
  { href: "/#paths", label: "Paths" },
  { href: "/#founder", label: "Founder" },
  { href: "/#faq", label: "FAQ" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-oat/80 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label={`${site.name} home`}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 text-sm text-ink-2 md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/#join"
          className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-oat transition-transform hover:-translate-y-px"
        >
          Join the waitlist
        </Link>
      </div>
    </header>
  );
}

const ext = { target: "_blank", rel: "noopener" } as const;

export function Footer() {
  const cols = [
    {
      title: "Product",
      links: [
        { href: "/#how", label: "How it works" },
        { href: "/#paths", label: "Paths" },
        { href: "/#faq", label: "FAQ" },
      ],
    },
    {
      title: "Founder",
      links: [
        { href: founder.links.studio, label: "kandula.studio", external: true },
        { href: founder.links.ruruma, label: "Ruruma", external: true },
        { href: founder.links.github, label: "GitHub", external: true },
        { href: founder.links.linkedin, label: "LinkedIn", external: true },
      ],
    },
    {
      title: "Project",
      links: [
        { href: "/privacy", label: "Privacy" },
        { href: site.repo, label: "Source on GitHub", external: true },
      ],
    },
  ];

  return (
    <footer className="border-t border-line bg-paper">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted">{site.tagline}</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted">{c.title}</h2>
            <ul className="space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  {"external" in l ? (
                    <a href={l.href} {...ext} className="text-ink-2 hover:text-ink">
                      {l.label} <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <Link href={l.href} className="text-ink-2 hover:text-ink">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-x flex flex-col justify-between gap-2 border-t border-line py-6 text-xs text-muted sm:flex-row">
        <span>© 2026 {site.name}</span>
        <span>
          Built by{" "}
          <a href={founder.links.studio} {...ext} className="text-ink-2 underline-offset-4 hover:underline">
            {founder.name}
          </a>{" "}
          · {founder.location}
        </span>
      </div>
    </footer>
  );
}
