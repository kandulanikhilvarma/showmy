import type { Metadata } from "next";
import { founder, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${site.name} collects, why, and how to have it deleted.`,
  alternates: { canonical: "/privacy" },
};

const rows = [
  ["What we collect", "Your email address, the path you picked (if any), and the time you joined."],
  ["Why", "To tell you when early access opens. Nothing else."],
  ["Where it lives", "In a Supabase Postgres database. Only the founder can read it."],
  ["Who else sees it", "Nobody. It is never sold, shared, or used for advertising."],
  ["How long", "Until early access opens and you decide whether to stay, or until you ask us to delete it."],
  ["Cookies and tracking", "None on this page. No analytics, no ad pixels."],
];

export default function PrivacyPage() {
  return (
    <article className="container-x max-w-3xl py-24">
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-signal">Privacy</p>
      <h1 className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] tracking-[-0.025em] text-ink">
        Short, because there&rsquo;s little to say.
      </h1>
      <dl className="mt-12 divide-y divide-line border-y border-line">
        {rows.map(([t, d]) => (
          <div key={t} className="grid gap-2 py-6 sm:grid-cols-[200px_1fr]">
            <dt className="font-semibold text-ink">{t}</dt>
            <dd className="leading-relaxed text-ink-2">{d}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-10 leading-relaxed text-ink-2">
        To see or delete what we hold about you, contact the founder through{" "}
        <a href={founder.links.studio} target="_blank" rel="noopener" className="text-signal underline underline-offset-4">
          kandula.studio
        </a>
        . This page will change before ShowMy accounts open, and the change will be dated here.
      </p>
      <p className="mt-4 text-sm text-muted">Last updated 12 December 2026.</p>
    </article>
  );
}
