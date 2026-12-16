# ShowMy: design spec

Date: 2026-12-12 · Owner: Kandula Nikhil Varma · Status: approved (auto mode)

## The idea

People open YouTube, podcast apps and streaming services with a goal in mind
(become a founder, study medicine, read more, understand psychology, learn
wildlife photography) and close them an hour later having watched whatever the
algorithm wanted. ShowMy starts from the goal. You pick a direction, and your
feed follows it.

Tagline: **Pick a direction. Your feed follows.**

## Vocabulary

These words are product surface. Use them consistently in UI, docs and code.

| Term | Meaning | Code name |
|------|---------|-----------|
| Path | The direction a person chooses, e.g. "Founder" | `path` |
| Today's five | Five picks a day, ordered from foundations to depth | `daily_set` |
| Shelf | Items saved for later | `shelf_item` |
| Progress | Finished items, minutes, streak, per path | `progress_event` |
| Off-path | Content that does not serve the chosen path | `drift` |

## Decisions

1. **Content sources, v1: public only.** YouTube Data API, Podcast Index, Open
   Library. ShowMy links out or embeds through official players and never
   rehosts. Netflix and Prime Video have no public catalogue API and are out of
   scope. Reading a person's own YouTube history needs a restricted Google
   scope and a verification review, so it waits until after launch.
2. **Web first, app second.** Next.js 16 on Vercel now. Expo app later against
   the same Supabase backend.
3. **Stack.** Next.js 16 App Router, React 19, TypeScript strict, Tailwind 4,
   Supabase (Postgres, Auth, RLS), Zod at every boundary. Sentry once there is
   server code worth watching. Neon is not needed while Supabase hosts Postgres.
4. **Performance budget.** No animation or UI library. Motion is CSS, with one
   small client component for the hero demo. Two font families via `next/font`,
   self-hosted and subset. Landing page ships as static HTML. Target Lighthouse
   95+ on all four scores.
5. **Honesty rules for copy.** No invented users, stats, testimonials or press.
   Demo feed titles are illustrations and labelled as such.

## Sub-projects

| # | Piece | This spec |
|---|-------|-----------|
| 1 | Marketing site with waitlist, founder section, SEO and GEO | Build now |
| 2 | Web app MVP: auth, path onboarding, Today's five, shelf, progress | Designed below, built next |
| 3 | Expo app | Own spec later |
| 4 | Smarter ranking (embeddings, skip and finish signals) | Own spec later |

## 1. Marketing site

Section order follows the Wispr Flow rhythm: one claim, a demo that proves it,
then detail.

1. Header: logo, How it works, Paths, Founder, FAQ, "Join the waitlist".
2. Hero: headline with an italic second line, one-sentence subhead, waitlist
   CTA, and the **path demo**: a noisy feed that re-sorts itself in stages
   (path chosen → off-path hidden → ordered basics to depth) into Today's five.
3. Paths marquee: Founder, Doctor, Daily habits, Better reading, Psychology,
   Wildlife photography, Design, Fitness, Investing, Writing.
4. Problem: an endless feed versus a path, in plain words, without numbers.
5. How it works: choose a path · get Today's five · keep a shelf and see progress.
6. Sources: YouTube, podcasts, books, with credit staying with creators.
7. Principles: no selling data, no infinite scroll, you can change your path.
8. Founder: short bio (no photo without the owner's say-so), links to kandula.studio and ruruma.me.
9. FAQ: written as direct answers so search and answer engines can quote them.
10. Closing waitlist CTA, then footer.

Waitlist: server action → Zod → Supabase `waitlist` table. Anonymous role may
insert only; nobody can read through the API. Duplicate emails return the same
success message so the form does not reveal who signed up.

SEO and GEO: Metadata API, canonical URLs, generated Open Graph image,
`sitemap.ts`, `robots.ts`, `manifest.ts`, JSON-LD (`Organization` with
`founder` `Person` and `sameAs`, `WebSite`, `FAQPage`), and `/llms.txt`
summarising the product for AI crawlers.

## 2. Web app MVP

Routes: `/start` (pick a path, 3 questions), `/today`, `/shelf`, `/progress`,
`/settings`. Supabase Auth with email magic link and Google.

Tables, all with RLS keyed on `auth.uid()`:

- `profiles(id, display_name, created_at)`
- `paths(id, slug, title, description)`: seeded catalogue
- `user_paths(user_id, path_id, level, minutes_per_day, active)`
- `items(id, source, external_id, title, creator, url, duration_s, kind, topics)`
- `path_items(path_id, item_id, stage, score)`: stage 1–3, foundations to depth
- `daily_sets(user_id, date, item_ids[])`
- `shelf_items(user_id, item_id, saved_at)`
- `progress_events(user_id, item_id, event, at)`: `started|finished|skipped`

Ingestion: a Vercel Cron route pulls candidates per path from the three
sources, normalises them into `items`, and scores them into `path_items`.
Ranking v1 is rules: stage, then freshness and duration fit, minus anything
skipped twice. Today's five is built on first visit each day and cached.

Errors: source API failure falls back to yesterday's set plus shelf items. A
quota hit is logged, never shown as an empty page.

### Built (December 2026)

What shipped differs from the plan above in these places:

- Auth is email link only (PKCE: the link lands on `/auth/callback`). Google
  sign-in waits until the owner creates OAuth credentials.
- `paths` is keyed by `slug`; `user_paths`, `path_items` and `daily_sets` use
  `path_slug`. One active path per person (partial unique index).
- Sources: iTunes Search for podcast episodes and Open Library for books need
  no key. YouTube joins only when `YOUTUBE_API_KEY` is set.
- Books come from Open Library *subjects* (`bookSubjects` in
  `src/lib/catalogue.ts`), fiction and children's books excluded, sorted by
  reading-log count. Free-text search pulled in unrelated novels.
- Ranking v1 (`src/lib/ranking.ts`): stage mix by level, then score, freshness
  and duration fit, a small seeded jitter so the same day gives the same five,
  at most two of one kind, minus items skipped once; finished items and items
  skipped twice never return. Items shown in the last 7 days are avoided.
- `progress_events.path_slug` records which path an event belonged to, so
  progress survives a path change.
- Account deletion runs `delete_my_account()`, a security-definer function
  that deletes only the caller.
- Cron: `GET /api/cron/ingest` at 03:00 UTC, bearer `CRON_SECRET`, writes with
  `SUPABASE_SECRET_KEY`; answers 503 until that key is set.
- Owner setup for production: Supabase Auth Site URL and redirect URLs on the
  Vercel domain; `SUPABASE_SECRET_KEY` and `CRON_SECRET` in Vercel.

## Brand

- Name: ShowMy. Wordmark: "Show" in roman, "my" in italic signal colour.
- Mark: a small dot (you) joined by a curved path to a ring (where you're going).
- Type: **Newsreader** for display (optical sizes, real italics) and
  **Hanken Grotesk** for interface and body.
- Colour: oat background, near-black ink, one signal orange-red for action,
  moss green for progress. Automatic dark theme. All text meets WCAG AA.

## Testing

- Unit: Zod schemas and ranking rules (`node --test`).
- CI: lint, typecheck, test, build, secret guard (same shape as The Envelope).
- Manual: Lighthouse on the deployed URL; keyboard-only pass of the waitlist.

## Open items

- Impressum and privacy contact need a postal address supplied by the owner
  before the site is promoted in Germany.
- Custom domain choice.
