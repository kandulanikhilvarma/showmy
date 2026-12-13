# Landing page redesign in the style of usejog.com

Date: 2026-12-13 · Owner: Kandula Nikhil Varma · Status: approved

Supersedes the visual parts of `2026-12-12-showmy-design.md` (type, colour,
layout). Product decisions in that spec still stand.

## Why

The owner asked for the landing page to take on usejog.com's look and
structure: its type, palette, texture, painting panels, floating cards, top
bar, proof strip, questions layout and closing footer. ShowMy keeps its own
name, logo, copy and content. We borrow the pattern, not the material.

## What we took from Jog

Captured 2026-12-13 from the live site (computed styles and screenshots).

- Source Serif 4 at weight 500 for headings, Inter for body, IBM Plex Mono
  for labels and numbers.
- Two-tone headings: first line ink, second line a muted brown. No italics.
- Sand ground with paper grain, cream cards, dark brown closing section.
- 6px buttons with an inset highlight; 12–16px cards; big rounded panels with
  an impressionist painting behind them.
- Section order: sticky pill top bar → painting hero with badge and floating
  code card → centred proof line with marquee rows and a pause button →
  story → painting panel with chips and an overlapping card → two-tone
  heading with painted cards → mono comparison card → three-column questions
  → dark footer revealed as the page scrolls away.

## What we did not take

- Jog's copy, logo, images and the two paintings it uses (Monet's *Cliff Walk
  at Pourville* and *Grainstacks*). ShowMy uses five other public-domain
  paintings from The Met Open Access, credited in `public/art/CREDITS.md`.
- Anything that would be a false claim for ShowMy. The repo rule is that copy
  never invents users, numbers, testimonials, logos or press, so:

| Jog has | ShowMy has instead |
|---|---|
| "Backed by Y Combinator" badge | "Early access · Web first" |
| Customer logo wall | Marquee of path names and source kinds (text only) |
| Pricing cards and price chart | Sources: YouTube, podcasts, books on painted cards |
| Speed comparison bars | Principles as mono spec rows |
| Sign-in button | "Join the waitlist" |
| Cookie banner | None; ShowMy runs no analytics |

## Rule changes

- DESIGN.md said "two families, no mono". It now allows three: Source Serif 4,
  Inter, IBM Plex Mono.
- Accent moved from signal orange to moss green; clay is kept for errors.
- New tokens and the dark theme are listed in `DESIGN.md`.

## Added

- Light / system / dark toggle (`src/components/theme-toggle.tsx`), stored in
  `localStorage`, applied before paint.
- Marquee with a pause control (`src/components/marquee.tsx`).
- The closing call to action now lives in the footer; `ClosingCta` is gone.

## Unchanged

Waitlist server action, Zod schema, Supabase access, `src/lib/site.ts`
content, JSON-LD, privacy text.
