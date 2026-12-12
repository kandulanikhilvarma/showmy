<p align="center">
  <img src="src/app/icon.svg" width="72" height="72" alt="ShowMy logo: a dot joined by a curved path to a ring" />
</p>

<h1 align="center">ShowMy</h1>

<p align="center"><strong>Pick a direction. Your feed follows.</strong></p>

<p align="center">
  <a href="https://github.com/kandulanikhilvarma/showmy/actions/workflows/ci.yml"><img src="https://github.com/kandulanikhilvarma/showmy/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-15130f" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-2f5d4a" alt="Supabase" />
  <img src="https://img.shields.io/badge/license-proprietary-c9431d" alt="Proprietary license" />
</p>

<p align="center">
  <a href="https://showmy.vercel.app">Live site</a> ·
  <a href="docs/superpowers/specs/2026-12-12-showmy-design.md">Design spec</a> ·
  <a href="#founder">Founder</a>
</p>

---

ShowMy turns YouTube, podcasts and books into a short daily path toward who
you want to become. You choose a direction, such as becoming a founder,
studying medicine, building habits, reading better books, understanding
psychology or learning wildlife photography, and get **five picks a day**,
ordered from foundations to depth.

An endless feed is ranked by what keeps you watching. A path is ranked by what
moves you forward, and it ends.

> **Status:** early access. The marketing site and waitlist are live. The web
> app (sign-in, Today's five, shelf, progress) is designed and is the next build.

## Contents

- [What it does](#what-it-does)
- [Stack](#stack)
- [Getting started](#getting-started)
- [Architecture](#architecture)
  - [System context](#system-context)
  - [Waitlist, the only write path today](#waitlist-the-only-write-path-today)
  - [Today's five, how a feed becomes a path](#todays-five-how-a-feed-becomes-a-path)
- [Data model](#data-model)
- [Project layout](#project-layout)
- [Design system](#design-system)
- [SEO and GEO](#seo-and-geo)
- [Environment](#environment)
- [Testing and CI](#testing-and-ci)
- [Roadmap](#roadmap)
- [Founder](#founder)
- [License](#license)

## What it does

| Word | Meaning |
|------|---------|
| **Path** | The direction you choose. Ten to start: Founder, Doctor, Daily habits, Better reading, Psychology, Wildlife photography, Design, Fitness, Investing, Writing. |
| **Today's five** | Five videos, episodes or chapters a day, ordered basics → build → depth. |
| **Shelf** | Things you saved for later. |
| **Progress** | What you finished, and how it adds up over weeks. |
| **Off-path** | Content that doesn't serve your path. ShowMy hides it. |

Content is linked or played through official players, so creators keep the
views and the credit. Netflix and Prime Video are out of scope: they publish
no catalogue other apps can build on.

## Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 16 (App Router, Cache Components) | Static landing page, server actions, one deploy |
| UI | React 19, Tailwind CSS 4 | Tokens in CSS, no component library to ship |
| Type | Newsreader + Hanken Grotesk via `next/font` | Self-hosted, subset, no layout shift |
| Data | Supabase Postgres with row-level security | Auth and storage for the app phase, RLS as the boundary |
| Validation | Zod 4 | One schema per input, shared by server and tests |
| Hosting | Vercel | Preview per pull request, cron for ingestion later |
| Mobile (later) | Expo | Same Supabase backend |

## Getting started

```bash
git clone https://github.com/kandulanikhilvarma/showmy.git
cd showmy
npm install
cp .env.example .env.local   # Supabase values optional for local work
npm run dev                  # http://localhost:3000
```

Without Supabase values the site runs normally and the waitlist answers
"The waitlist isn't open yet." To enable it, create a Supabase project, run
[`supabase/migrations/0001_waitlist.sql`](supabase/migrations/0001_waitlist.sql),
and fill in the two `NEXT_PUBLIC_SUPABASE_*` values.

## Architecture

### System context

```mermaid
flowchart LR
    V["Visitor<br/>browser or phone"] -->|HTTPS| E["Vercel edge<br/>static HTML, OG image, sitemap"]
    V -->|"form post"| A["Server action<br/>joinWaitlist"]
    A -->|"insert, publishable key"| DB[("Supabase Postgres<br/>waitlist, RLS on")]
    AI["Search and answer engines"] -->|"robots.txt allows"| E
    AI --> L["/llms.txt<br/>JSON-LD graph"]

    subgraph Next["Web app, next build"]
      C["Cron route<br/>ingest per path"] --> YT["YouTube Data API"]
      C --> PI["Podcast Index"]
      C --> OL["Open Library"]
      C --> DB
    end
```

### Waitlist, the only write path today

```mermaid
sequenceDiagram
    participant U as Visitor
    participant F as WaitlistForm (client)
    participant S as joinWaitlist (server action)
    participant Z as waitlistSchema (Zod)
    participant D as Supabase

    U->>F: email + optional path
    F->>S: FormData
    S->>S: hidden "company" field filled? treat as bot, return ok
    S->>Z: parse and normalise email
    alt invalid
        Z-->>S: error
        S-->>F: "That email doesn't look right"
    else valid
        S->>D: insert into waitlist
        D-->>S: ok, or 23505 duplicate
        S-->>F: same success for both
    end
    F-->>U: "You're on the list"
```

A repeat signup gets the same answer as a new one, so the form can't be used
to test whether an address is on the list. The anonymous role can insert and
cannot read.

### Today's five, how a feed becomes a path

This is the next build, from the [spec](docs/superpowers/specs/2026-12-12-showmy-design.md#2-web-app-mvp-next).

```mermaid
flowchart TD
    P["User picks a path<br/>level, minutes per day"] --> Q{"Daily set exists<br/>for today?"}
    Q -->|yes| SHOW["Show Today's five"]
    Q -->|no| CAND["Candidates from path_items"]
    CAND --> F1["Drop finished items<br/>and anything skipped twice"]
    F1 --> F2["Order by stage<br/>basics, build, depth"]
    F2 --> F3["Fit total length to<br/>minutes per day"]
    F3 --> SAVE["Save daily_sets row"]
    SAVE --> SHOW
    SHOW --> EV["Events: started, finished, skipped"]
    EV --> PR["Progress and shelf"]
    EV -.->|"tomorrow's ranking"| CAND
    SRC["Source API down"] -.->|fallback| FB["Yesterday's set plus shelf"]
    FB -.-> SHOW
```

## Data model

Today only `waitlist` exists. The rest is the app phase, all keyed on
`auth.uid()` with row-level security.

```mermaid
erDiagram
    WAITLIST {
        uuid id PK
        citext email UK
        text path
        timestamptz created_at
    }
    PROFILES ||--o{ USER_PATHS : follows
    PATHS ||--o{ USER_PATHS : "chosen in"
    PATHS ||--o{ PATH_ITEMS : contains
    ITEMS ||--o{ PATH_ITEMS : "scored into"
    PROFILES ||--o{ DAILY_SETS : receives
    PROFILES ||--o{ SHELF_ITEMS : saves
    ITEMS ||--o{ SHELF_ITEMS : "saved as"
    PROFILES ||--o{ PROGRESS_EVENTS : logs
    ITEMS ||--o{ PROGRESS_EVENTS : "acted on"
    PATHS {
        uuid id PK
        text slug UK
        text title
    }
    ITEMS {
        uuid id PK
        text source
        text external_id
        text kind
        int duration_s
    }
    PATH_ITEMS {
        uuid path_id FK
        uuid item_id FK
        int stage
        real score
    }
```

## Project layout

```text
src/
  app/
    layout.tsx            fonts, metadata, header and footer
    page.tsx              landing page and JSON-LD graph
    actions.ts            joinWaitlist server action
    privacy/page.tsx      plain-language privacy page
    opengraph-image.tsx   generated 1200x630 social card
    sitemap.ts robots.ts manifest.ts icon.svg
    globals.css           design tokens and the few custom animations
  components/
    sections.tsx          every landing section, server-rendered
    path-demo.tsx         the hero demo, the only timed client component
    waitlist-form.tsx     form with pending and error states
    site-chrome.tsx       header and footer
    logo.tsx              mark and wordmark
  lib/
    site.ts               copy, paths, FAQ, founder links: one source
    jsonld.ts             Organization, Person, WebSite, FAQPage graph
    waitlist.ts           Zod schema, with waitlist.test.ts
    supabase.ts           public client, null when not configured
supabase/migrations/      numbered SQL, RLS in the same file
public/llms.txt           product summary for AI crawlers
docs/superpowers/specs/   design decisions
```

## Design system

Full detail in [DESIGN.md](DESIGN.md).

| | |
|---|---|
| **Display** | Newsreader with optical sizing; big headings end in an italic line in signal |
| **Text** | Hanken Grotesk |
| **Colour** | Oat `#f5f1ea` · Ink `#15130f` · Signal `#c9431d` for action · Moss `#2f5d4a` for progress · Night `#121614` for inverted bands |
| **Logo** | A dot (you) joined by a curve to a ring (where you're going) |
| **Motion** | CSS only, stops under `prefers-reduced-motion` |
| **Themes** | Light and dark follow the system |

## SEO and GEO

| Piece | Where |
|-------|-------|
| Titles, descriptions, canonical, Open Graph, Twitter | `layout.tsx` metadata |
| Social card | `opengraph-image.tsx` |
| Structured data: `Organization` with `founder`, `Person` with `sameAs` to kandula.studio, Ruruma, GitHub and LinkedIn, `WebSite`, `FAQPage` | `lib/jsonld.ts` |
| Answer-ready FAQ, written as direct answers | `lib/site.ts` |
| Sitemap and robots, AI crawlers explicitly allowed | `sitemap.ts`, `robots.ts` |
| Product summary for language models | `public/llms.txt` |

## Environment

| Variable | Required | Purpose |
|----------|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical origin for metadata, sitemap and OG |
| `NEXT_PUBLIC_SUPABASE_URL` | For the waitlist | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | For the waitlist | Browser-safe key; RLS does the protecting |

No secret key is used or stored. See [SECURITY.md](SECURITY.md).

## Testing and CI

```bash
npm run lint        # ESLint, Next config
npm run typecheck   # route types, then tsc
npm test            # node --test on src/lib/*.test.ts
npm run build       # every route must prerender as static
```

CI runs the same four steps on every push and pull request, then fails if a
non-template `.env` file or a secret-looking key is tracked.

## Roadmap

- [x] Brand, landing page, waitlist, SEO and GEO
- [ ] Supabase Auth (magic link, Google), path onboarding
- [ ] Ingestion cron for YouTube, Podcast Index and Open Library
- [ ] Today's five, shelf, progress
- [ ] Sentry once there is server work worth watching
- [ ] Expo app on the same backend
- [ ] Ranking v2 from finish and skip signals

## Founder

**Kandula Nikhil Varma**, founder and AI engineer, Germany and India. Builds AI
products end to end and runs [Ruruma](https://ruruma.me), an AI engineering
studio. More at [kandula.studio](https://kandula.studio).

## License

Proprietary, source-visible. See [LICENSE](LICENSE). Issues and path
suggestions are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md).

---

<p align="center">
  <a href="https://www.linkedin.com/in/nikhilvarmakandula">LinkedIn</a> ·
  <a href="mailto:kandulanikhilvarma@gmail.com">Email</a> ·
  <a href="https://kandula.studio">Portfolio</a>
</p>
