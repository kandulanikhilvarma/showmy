"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/today", label: "Today" },
  { href: "/explore", label: "Explore" },
  { href: "/shelf", label: "Shelf" },
  { href: "/progress", label: "Progress" },
  { href: "/settings", label: "Settings" },
] as const;

export function AppNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="App" className="flex items-center gap-0.5 overflow-x-auto">
      {links.map((l) => {
        const current = pathname === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={current ? "page" : undefined}
            className="whitespace-nowrap rounded-lg px-2.5 py-2 text-sm text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink aria-[current=page]:bg-ink/[0.07] aria-[current=page]:font-medium aria-[current=page]:text-ink"
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
