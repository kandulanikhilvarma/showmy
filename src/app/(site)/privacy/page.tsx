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
    <article className="container-x max-w-4xl pt-20 pb-32">
      <p className="mb-4 font-mono text-[0.75rem] uppercase tracking-[0.08em] text-muted">Privacy</p>
      <h1 className="font-display text-[clamp(2.4rem,5vw,3.6rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-ink text-balance">
        Short, <span className="text-muted">because there&rsquo;s little to say.</span>
      </h1>
      <dl className="btn-soft mt-12 overflow-hidden rounded-xl border border-line/70 bg-card/70">
        {rows.map(([t, d]) => (
          <div key={t} className="grid gap-2 border-b border-line/50 px-5 py-5 last:border-b-0 sm:grid-cols-[200px_1fr]">
            <dt className="font-display text-[1.125rem] font-semibold tracking-[-0.02em] text-ink">{t}</dt>
            <dd className="leading-relaxed text-ink-2">{d}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-10 leading-relaxed text-ink-2">
        To see or delete what we hold about you, contact the founder through{" "}
        <a href={founder.links.studio} target="_blank" rel="noopener" className="text-moss underline underline-offset-4">
          kandula.studio
        </a>
        . This page will change before ShowMy accounts open, and the change will be dated here.
      </p>
      <p className="mt-4 font-mono text-[0.75rem] text-muted">Last updated 12 December 2026.</p>
    </article>
  );
}
