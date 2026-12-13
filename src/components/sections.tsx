import Image from "next/image";
import { faq, founder, paths } from "@/lib/site";
import { Marquee } from "./marquee";
import { PathDemo } from "./path-demo";
import { WaitlistForm } from "./waitlist-form";

/* Shared pieces ---------------------------------------------------------- */

function TwoTone({
  lead,
  rest,
  as: Tag = "h2",
  className = "text-[clamp(2.2rem,4.2vw,3.25rem)] leading-[1.06] tracking-[-0.018em]",
}: {
  lead: string;
  rest?: string;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <Tag className={`font-serif font-medium text-ink text-balance ${className}`}>
      {lead}
      {rest ? (
        <>
          <br />
          <span className="text-muted">{rest}</span>
        </>
      ) : null}
    </Tag>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <p className="btn-soft inline-flex items-center gap-2 rounded-full border border-line/70 bg-card/75 py-1 pl-1.5 pr-3 text-[0.8125rem] text-ink-2 backdrop-blur-sm">
      <span className="grid size-5 place-items-center rounded-full bg-moss text-card">
        <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M2.5 6.2 5 8.5l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {children}
    </p>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <li className="btn-soft inline-flex items-center gap-2 rounded-full border border-line/70 bg-card/75 px-3 py-1.5 text-[0.8125rem] text-ink-2 backdrop-blur-sm">
      <span className="size-1.5 rounded-full bg-moss" />
      {children}
    </li>
  );
}

function Painting({ src, priority = false, sizes = "100vw" }: { src: string; priority?: boolean; sizes?: string }) {
  return (
    <Image src={src} alt="" fill priority={priority} sizes={sizes} className="-z-10 object-cover" />
  );
}

function MonoLabel({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[0.75rem] uppercase tracking-[0.08em] text-muted">{children}</p>;
}

/* Hero ------------------------------------------------------------------- */

export function Hero() {
  return (
    <section className="container-x pt-3">
      <div className="relative isolate grid min-h-[min(calc(100svh-6.5rem),46rem)] items-center gap-10 overflow-hidden rounded-2xl px-5 py-12 sm:px-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:px-14">
        <Painting src="/art/road.webp" priority />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-paper/90 via-paper/55 to-transparent lg:from-paper/80 lg:via-paper/30"
        />
        <div>
          <Badge>Early access · Web first</Badge>
          <TwoTone
            as="h1"
            lead="Pick a direction."
            rest="Your feed follows."
            className="mt-6 text-[clamp(2.5rem,5.2vw,3.6rem)] leading-[1.04] tracking-[-0.022em]"
          />
          <p className="mt-5 max-w-md text-[1.125rem] leading-relaxed text-ink-2 text-pretty">
            Five picks a day from YouTube, podcasts and books, in an order that builds toward who you want to become.
          </p>
          <div className="mt-8">
            <WaitlistForm id="hero" />
          </div>
        </div>
        <div className="w-full max-w-md justify-self-center lg:justify-self-end">
          <PathDemo />
        </div>
      </div>
    </section>
  );
}

/* Proof strip ------------------------------------------------------------ */

export function PathsStrip() {
  const titles = paths.map((p) => p.title);
  const rows = [
    { items: titles, seconds: 70 },
    {
      items: [
        "Talks and lectures",
        "Long conversations",
        "Chapters worth reading",
        "Basics first",
        "Depth later",
        "Five a day",
        "Then you're done",
        "A shelf for keeps",
      ],
      seconds: 85,
      reverse: true,
    },
    { items: [...titles].reverse(), seconds: 95 },
  ];
  return (
    <section className="container-x pt-14 pb-4">
      <h2 className="mx-auto max-w-2xl text-center font-serif text-[1.375rem] font-medium leading-snug tracking-[-0.008em] text-ink text-balance">
        Ten paths to start, <span className="text-muted">from founders to wildlife photographers.</span>
      </h2>
      <div className="mt-16">
        <Marquee rows={rows} label="the moving list of paths" />
      </div>
    </section>
  );
}

/* Problem ---------------------------------------------------------------- */

export function Problem() {
  const compare = [
    ["Ranked by what keeps you watching", "Ranked by what moves you forward"],
    ["No end. The next video is always ready", "Five a day, then you're done"],
    ["Starts over on every visit", "Picks up where you left off"],
    ["You adapt to the feed", "The feed adapts to your goal"],
  ];
  return (
    <section className="container-x pt-24 sm:pt-32 lg:pt-40">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
        <div>
          <h2 className="font-serif text-[2.25rem] font-medium leading-[1.12] tracking-[-0.012em] text-ink text-balance">
            An endless feed has no finish line.
          </h2>
          <p className="mt-5 max-w-md text-[1.0625rem] leading-relaxed text-ink-2 text-pretty">
            Recommendation engines are built to keep you watching. That suits them. It suits you less when you opened
            the app to learn something. ShowMy asks a different question first: where are you trying to go?
          </p>
        </div>
        <div className="btn-soft overflow-hidden rounded-xl border border-line/70 bg-card/70">
          <div className="grid grid-cols-2 border-b border-line/70 font-mono text-[0.75rem] uppercase tracking-[0.08em]">
            <span className="px-5 py-3 text-muted">endless feed</span>
            <span className="border-l border-line/70 px-5 py-3 text-moss">a path</span>
          </div>
          {compare.map(([a, b]) => (
            <div key={a} className="grid grid-cols-2 border-b border-line/50 last:border-b-0">
              <span className="px-5 py-4 text-[0.9375rem] text-muted line-through decoration-line">{a}</span>
              <span className="flex gap-2 border-l border-line/70 bg-moss-soft/40 px-5 py-4 text-[0.9375rem] text-ink">
                <span aria-hidden="true" className="font-mono text-moss">
                  +
                </span>
                {b}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* How it works ----------------------------------------------------------- */

export function HowItWorks() {
  const steps = [
    {
      title: "Choose a path",
      body: "Pick one direction and say where you're starting from. Three questions, under a minute.",
    },
    {
      title: "Get today's five",
      body: "Five videos, episodes or chapters each day, ordered from foundations to depth.",
    },
    {
      title: "Keep what matters",
      body: "Save to your shelf, mark things done, and watch progress add up over weeks.",
    },
  ];
  const chips = ["YouTube", "Podcasts", "Books", "Five a day", "Basics to depth"];
  return (
    <section id="how" className="container-x pt-24 sm:pt-36 lg:pt-44">
      <div className="relative">
        <div className="relative isolate flex min-h-[30rem] flex-col justify-between overflow-hidden rounded-2xl p-6 pb-20 sm:p-10 sm:pb-20 lg:min-h-[38rem] lg:p-12">
          <Painting src="/art/wheat.webp" sizes="(min-width: 1280px) 1216px, 100vw" />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-br from-paper/85 via-paper/30 to-transparent"
          />
          <TwoTone lead="Three steps." rest="Then get on with your day." />
          <ul className="mt-10 flex max-w-xl flex-wrap gap-2 lg:mb-2 lg:max-w-[calc(100%-30rem)]">
            {chips.map((c) => (
              <Chip key={c}>{c}</Chip>
            ))}
          </ul>
        </div>

        <div className="float-shadow relative mx-3 -mt-14 overflow-hidden rounded-xl border border-line/70 bg-card/95 backdrop-blur-md sm:mx-8 lg:absolute lg:-bottom-16 lg:right-10 lg:mx-0 lg:mt-0 lg:w-[27rem]">
          <p className="flex items-center gap-2 border-b border-line/70 bg-moss-soft/60 px-4 py-2.5 text-[0.8125rem] text-ink">
            <span aria-hidden="true" className="text-moss">
              ✓
            </span>
            <span>
              <strong className="font-semibold">Three questions.</strong> Under a minute to start.
            </span>
          </p>
          <ol className="divide-y divide-line/60">
            {steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2.25rem_1fr] gap-2 px-4 py-4">
                <span className="font-mono text-[0.75rem] text-moss">0{i + 1}</span>
                <div>
                  <h3 className="font-serif text-[1.125rem] font-medium text-ink">{s.title}</h3>
                  <p className="mt-1 text-[0.875rem] leading-relaxed text-ink-2">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* Sources ---------------------------------------------------------------- */

export function Sources() {
  const sources = [
    {
      name: "YouTube",
      src: "/art/garden.webp",
      body: "Talks, lectures and walkthroughs, played through YouTube's own player.",
      via: "official player",
    },
    {
      name: "Podcasts",
      src: "/art/forest.webp",
      body: "Long conversations from open podcast directories, linked to your usual app.",
      via: "open directories",
    },
    {
      name: "Books",
      src: "/art/reader.webp",
      body: "Titles and chapters from open catalogues, with where to read or borrow them.",
      via: "open catalogues",
    },
  ];
  const chips = ["Nothing re-uploaded", "Official players", "Creators keep the views", "Linked, not copied"];
  return (
    <section className="container-x pt-28 sm:pt-40 lg:pt-52">
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end">
        <TwoTone lead="Made from what's already out there." rest="Creators keep the credit." />
        <p className="max-w-sm text-[0.9375rem] leading-relaxed text-ink-2 lg:justify-self-end">
          ShowMy links to the original or plays it through the official player, so the views, listens and credit stay
          with the people who made it.
        </p>
      </div>
      <ul className="mt-8 flex flex-wrap gap-2">
        {chips.map((c) => (
          <Chip key={c}>{c}</Chip>
        ))}
      </ul>
      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {sources.map((s) => (
          <li key={s.name} className="btn-soft overflow-hidden rounded-xl border border-line/70 bg-card/80">
            <div className="relative isolate aspect-[16/10]">
              <Painting src={s.src} sizes="(min-width: 768px) 33vw, 100vw" />
            </div>
            <div className="p-5">
              <h3 className="font-serif text-[1.625rem] font-medium tracking-[-0.01em] text-ink">{s.name}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">{s.body}</p>
              <p className="mt-5 border-t border-line/60 pt-3 font-mono text-[0.75rem] text-muted">
                source: <span className="text-moss">{s.via}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Paths ------------------------------------------------------------------ */

export function Paths() {
  return (
    <section id="paths" className="container-x pt-24 sm:pt-32">
      <div className="btn-soft rounded-xl border border-line/70 bg-card/70 p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <TwoTone
            lead="Ten paths to start."
            rest="More arrive as people ask."
            className="text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.1] tracking-[-0.012em]"
          />
          <MonoLabel>Tell us yours when you join</MonoLabel>
        </div>
        <ul className="mt-6 grid overflow-hidden rounded-lg border border-line/70 sm:grid-cols-2 lg:grid-cols-5">
          {paths.map((p, i) => (
            <li
              key={p.slug}
              className="-mb-px -mr-px border-b border-r border-line/60 bg-paper/50 p-5 transition-colors hover:bg-card"
            >
              <span className="font-mono text-[0.75rem] text-moss">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-serif text-[1.375rem] font-medium leading-tight text-ink">{p.title}</h3>
              <p className="mt-2 text-[0.875rem] leading-relaxed text-muted">{p.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* Principles ------------------------------------------------------------- */

export function Principles() {
  const items = [
    ["scroll", "Five, then done.", "No infinite scroll. When today's five are finished, so is ShowMy."],
    ["data", "Your data stays yours.", "No selling, no sharing, no ad profiles. Delete everything whenever you like."],
    ["path", "Your path, your call.", "Switch direction any time. Your shelf and progress come with you."],
    ["streaks", "Progress without pressure.", "Streaks are there to encourage, never to guilt you back into the app."],
  ];
  return (
    <section className="container-x pt-28 sm:pt-40 lg:pt-48">
      <TwoTone lead="Built to be put down." rest="Four rules we keep." />
      <dl className="btn-soft mt-10 overflow-hidden rounded-xl border border-line/70 bg-card/70">
        {items.map(([key, title, body]) => (
          <div
            key={key}
            className="grid gap-2 border-b border-line/50 px-5 py-5 last:border-b-0 sm:grid-cols-[9rem_16rem_1fr] sm:items-baseline sm:gap-6"
          >
            <span className="font-mono text-[0.75rem] uppercase tracking-[0.08em] text-moss">{key}</span>
            <dt className="font-serif text-[1.25rem] font-medium text-ink">{title}</dt>
            <dd className="text-[0.9375rem] leading-relaxed text-ink-2">{body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* Founder ---------------------------------------------------------------- */

export function Founder() {
  const links = [
    { href: founder.links.studio, label: "kandula.studio" },
    { href: founder.links.ruruma, label: "Ruruma" },
    { href: founder.links.github, label: "GitHub" },
    { href: founder.links.linkedin, label: "LinkedIn" },
  ];
  return (
    <section id="founder" className="container-x pt-28 sm:pt-40 lg:pt-48">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-16">
        <div className="btn-soft rounded-xl border border-line/70 bg-card/80 p-2">
          <Image
            src={founder.portrait}
            alt={`Portrait of ${founder.name}`}
            width={640}
            height={640}
            sizes="(min-width: 1024px) 352px, 100vw"
            className="aspect-square w-full rounded-lg object-cover"
          />
        </div>
        <div>
          <MonoLabel>Founder</MonoLabel>
          <TwoTone
            lead={`Built by ${founder.name}.`}
            rest="Founder and AI engineer."
            className="mt-4 text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.08] tracking-[-0.015em]"
          />
          <p className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-ink-2 text-pretty">
            Working between Germany and India. Builds AI products end to end, from the first sketch to the shipped
            product, and runs Ruruma, an AI engineering studio.
          </p>
          <blockquote className="mt-6 border-l-2 border-moss pl-4 font-serif text-[1.375rem] text-ink">
            &ldquo;{founder.motto}&rdquo;
          </blockquote>
          <p className="mt-8 font-mono text-[0.75rem] text-muted">Where he builds</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener"
                  className="btn-soft inline-flex h-9 items-center gap-1.5 rounded-md border border-line/70 bg-card/70 px-3 text-sm text-ink transition-colors hover:bg-card"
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

/* Questions -------------------------------------------------------------- */

export function Faq() {
  return (
    <section id="faq" className="container-x pt-28 pb-32 sm:pt-40 sm:pb-40 lg:pt-48">
      <div className="grid gap-10 lg:grid-cols-[1fr_2.2fr] lg:gap-16">
        <div>
          <h2 className="font-serif text-[clamp(2.2rem,4.2vw,3.25rem)] font-medium leading-none tracking-[-0.018em] text-ink lg:sticky lg:top-28">
            Questions
          </h2>
        </div>
        <dl>
          {faq.map((f) => (
            <div
              key={f.q}
              className="grid gap-3 border-b border-line/60 py-8 first:pt-0 last:border-b-0 md:grid-cols-[1fr_1.35fr] md:gap-10"
            >
              <dt className="font-serif text-[1.375rem] font-medium leading-snug tracking-[-0.008em] text-ink">{f.q}</dt>
              <dd className="text-[0.9375rem] leading-relaxed text-ink-2">{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
