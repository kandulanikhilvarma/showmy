import Image from "next/image";
import { faq, founder, paths } from "@/lib/site";
import { PathDemo } from "./path-demo";
import { WaitlistForm } from "./waitlist-form";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-signal">{children}</p>;
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.02] tracking-[-0.025em] text-ink text-balance">
      {children}
    </h2>
  );
}

export function Hero() {
  return (
    <section className="container-x grid items-center gap-14 pb-20 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
      <div>
        <Eyebrow>Early access · Web first</Eyebrow>
        <h1 className="font-display text-[clamp(3rem,8vw,6.4rem)] leading-[0.95] tracking-[-0.035em] text-ink">
          Pick a direction.
          <br />
          <em className="text-signal">Your feed follows.</em>
        </h1>
        <p className="mt-7 max-w-lg text-lg leading-relaxed text-ink-2 text-pretty">
          ShowMy turns YouTube, podcasts and books into a short daily path toward who you want to become. Five
          picks a day, in an order that builds.
        </p>
        <div className="mt-9">
          <WaitlistForm id="hero" />
        </div>
      </div>
      <PathDemo />
    </section>
  );
}

export function PathsStrip() {
  const row = [...paths, ...paths];
  return (
    <div className="marquee border-y border-line bg-paper py-5" aria-hidden="true">
      <div className="marquee-track gap-10 font-display text-2xl italic text-ink-2">
        {row.map((p, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap">
            {p.title}
            <span className="size-1.5 rounded-full bg-signal" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function Problem() {
  const compare = [
    ["Ranked by what keeps you watching", "Ranked by what moves you forward"],
    ["No end. The next video is always ready", "Five a day, then you're done"],
    ["Starts over on every visit", "Picks up where you left off"],
    ["You adapt to the feed", "The feed adapts to your goal"],
  ];
  return (
    <section className="container-x py-28">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <Eyebrow>The problem</Eyebrow>
          <H2>An endless feed has no finish line.</H2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-2 text-pretty">
            Recommendation engines are built to keep you watching. That suits them. It suits you less when you
            opened the app to learn something. ShowMy asks a different question first: where are you trying to go?
          </p>
        </div>
        <div className="overflow-hidden rounded-[1.75rem] border border-line">
          <div className="grid grid-cols-2 border-b border-line bg-paper text-xs font-semibold uppercase tracking-[0.12em]">
            <span className="px-5 py-4 text-muted">Endless feed</span>
            <span className="border-l border-line px-5 py-4 text-moss">A path</span>
          </div>
          {compare.map(([a, b]) => (
            <div key={a} className="grid grid-cols-2 border-b border-line last:border-b-0">
              <span className="px-5 py-5 text-[0.95rem] text-muted line-through decoration-line">{a}</span>
              <span className="border-l border-line bg-paper/60 px-5 py-5 text-[0.95rem] text-ink">{b}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    {
      title: "Choose a path",
      body: "Pick one direction and say where you're starting from. Three questions, under a minute.",
    },
    {
      title: "Get today's five",
      body: "Five videos, episodes or chapters each day, ordered from foundations to depth, each chosen because it fits your path.",
    },
    {
      title: "Keep what matters",
      body: "Save to your shelf, mark things done, and watch progress add up over weeks rather than minutes.",
    },
  ];
  return (
    <section id="how" className="scroll-mt-20 bg-paper py-28">
      <div className="container-x">
        <Eyebrow>How it works</Eyebrow>
        <H2>
          Three steps. <em className="text-signal">Then get on with your day.</em>
        </H2>
        <ol className="mt-14 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-[1.5rem] border border-line bg-oat p-7">
              <span className="font-display text-5xl italic text-signal">0{i + 1}</span>
              <h3 className="mt-8 text-xl font-semibold text-ink">{s.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-2">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Paths() {
  return (
    <section id="paths" className="container-x scroll-mt-20 py-28">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <Eyebrow>Paths</Eyebrow>
          <H2>Ten paths to start.</H2>
        </div>
        <p className="max-w-sm text-ink-2">More arrive as people ask for them. Tell us yours when you join.</p>
      </div>
      <ul className="mt-12 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-5">
        {paths.map((p) => (
          <li key={p.slug} className="group border-b border-r border-line p-6 transition-colors hover:bg-paper">
            <h3 className="font-display text-2xl text-ink group-hover:italic">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{p.line}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Sources() {
  const sources = [
    { name: "YouTube", body: "Talks, lectures and walkthroughs, played through YouTube's own player." },
    { name: "Podcasts", body: "Long conversations from open podcast directories, linked to your usual app." },
    { name: "Books", body: "Titles and chapters from open catalogues, with where to read or borrow them." },
  ];
  return (
    <section className="border-y border-line bg-paper py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Eyebrow>Sources</Eyebrow>
          <H2>Made from the best of what&rsquo;s already out there.</H2>
        </div>
        <div>
          <ul className="grid gap-4 sm:grid-cols-3">
            {sources.map((s) => (
              <li key={s.name} className="rounded-[1.25rem] border border-line bg-oat p-6">
                <h3 className="font-display text-2xl text-ink">{s.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{s.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted">
            Creators keep the views, the listens and the credit. ShowMy never re-uploads anything.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Principles() {
  const items = [
    ["Five, then done.", "No infinite scroll. When today's five are finished, so is ShowMy."],
    ["Your data stays yours.", "No selling, no sharing, no ad profiles. Delete everything whenever you like."],
    ["Your path, your call.", "Switch direction any time. Your shelf and progress come with you."],
    ["Progress without pressure.", "Streaks are there to encourage, never to guilt you back into the app."],
  ];
  return (
    <section className="bg-night py-28 text-night-ink">
      <div className="container-x">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-ember">Principles</p>
        <h2 className="max-w-3xl font-display text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.02] tracking-[-0.025em]">
          Built to be <em className="text-ember">put down.</em>
        </h2>
        <dl className="mt-14 grid gap-px overflow-hidden rounded-[1.5rem] bg-white/10 md:grid-cols-2">
          {items.map(([t, d]) => (
            <div key={t} className="bg-night p-8">
              <dt className="font-display text-2xl">{t}</dt>
              <dd className="mt-3 leading-relaxed text-night-ink/70">{d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Founder() {
  const links = [
    { href: founder.links.studio, label: "kandula.studio" },
    { href: founder.links.ruruma, label: "Ruruma" },
    { href: founder.links.github, label: "GitHub" },
    { href: founder.links.linkedin, label: "LinkedIn" },
  ];
  return (
    <section id="founder" className="container-x scroll-mt-20 py-28">
      <div className="grid items-center gap-12 rounded-[2rem] border border-line bg-paper p-6 sm:p-10 lg:grid-cols-[320px_1fr] lg:gap-16 lg:p-14">
        <Image
          src={founder.portrait}
          alt={`Portrait of ${founder.name}`}
          width={640}
          height={640}
          sizes="(min-width: 1024px) 320px, 100vw"
          className="aspect-square w-full rounded-[1.5rem] object-cover grayscale-[15%]"
        />
        <div>
          <Eyebrow>Founder</Eyebrow>
          <H2>
            Built by <em className="text-signal">{founder.name}.</em>
          </H2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2 text-pretty">
            Founder and AI engineer, working between Germany and India. Builds AI products end to end, from the first
            sketch to the shipped product, and runs Ruruma, an AI engineering studio.
          </p>
          <blockquote className="mt-7 border-l-2 border-signal pl-5 font-display text-2xl italic text-ink">
            &ldquo;{founder.motto}&rdquo;
          </blockquote>
          <ul className="mt-9 flex flex-wrap gap-3">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-oat px-4 py-2 text-sm text-ink transition-colors hover:border-ink"
                >
                  {l.label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="container-x scroll-mt-20 pb-28">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <H2>Straight answers.</H2>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {faq.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium text-ink">
                {f.q}
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-muted transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section id="join" className="scroll-mt-20 border-t border-line bg-paper py-28">
      <div className="container-x flex flex-col items-center text-center">
        <H2>
          Where do you want to be <em className="text-signal">a year from now?</em>
        </H2>
        <p className="mt-6 max-w-md text-lg text-ink-2">
          Join the waitlist and pick your path. We&rsquo;ll write once, when early access opens.
        </p>
        <div className="mt-10 flex w-full justify-center">
          <WaitlistForm id="closing" />
        </div>
      </div>
    </section>
  );
}
