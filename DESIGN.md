---
name: ShowMy
description: Warm, painterly landing page for a goal-first content feed.
colors:
  ground: "#e9d7b8"
  paper: "#f5f0e7"
  card: "#fbf8f4"
  ink: "#2a2119"
  ink-2: "#4b4036"
  muted: "#6a5a49"
  line: "#c9b896"
  moss: "#46622a"
  moss-soft: "#e3e6c9"
  clay: "#9e4320"
  clay-soft: "#f3dcc8"
  dusk: "#1f1814"
  dusk-2: "#2a211b"
  dusk-ink: "#f1e9dc"
  dusk-muted: "#b8a891"
  dusk-line: "#3b2f26"
  dusk-moss: "#9dba6c"
  dark-ground: "#16110d"
  dark-paper: "#1f1814"
  dark-card: "#271f19"
  dark-ink: "#f1e9dc"
  dark-ink-2: "#d6c8b4"
  dark-muted: "#a8977f"
  dark-line: "#3d3128"
  dark-moss: "#9dba6c"
  dark-moss-soft: "#263019"
  dark-clay: "#e5915f"
  dark-clay-soft: "#36221a"
fonts:
  serif: Source Serif 4 (variable, optical sizes)
  sans: Inter (variable)
  mono: IBM Plex Mono (400, 500)
---

# Design system

Sand-coloured paper with a fine grain, old landscape paintings behind the big
panels, and small cream cards that float over them like notes pinned to a
canvas. The decision record is
`docs/superpowers/specs/2026-12-13-jog-style-redesign.md`.

## Type

| Role | Face | Notes |
|------|------|-------|
| Headings, wordmark | Source Serif 4 | Weight 500, optical sizing on, tracking -0.02em on big sizes. |
| Body, UI | Inter | 15–17px body, `cv11` and `ss01` on. |
| Labels, numbers, card headers | IBM Plex Mono | 11–13px. Code-like detail only: file names, step numbers, the spec rows. |

All three load through `next/font/google`, self-hosted and latin-subset. Three
families is the limit.

**Two-tone headings.** A big heading is two lines: the first in `ink`, the
second in `muted`. No italics anywhere. Helper: `TwoTone` in
`src/components/sections.tsx`.

## Colour

- **Ground** is the page. `paper` and `card` are surfaces on top of it.
- **Moss** is the action and confirmation colour: logo ring, focus outline,
  selection, success text, list dots.
- **Clay** marks errors and the "removed" side of the diff card. Nothing else.
- **Dusk** is the closing footer. Inside it, moss switches to `dusk-moss`.
- Dark theme swaps every token; the footer goes a step darker than the page.
- Theme: light, system or dark from the toggle, saved in `localStorage`
  (`showmy-theme`) and applied before paint, so there is no flash.
- Every colour is a CSS variable in `src/app/globals.css` and a Tailwind token.
  Components never use hex values. Exceptions, because they run outside the
  page: the OG image, `icon.svg` and the `themeColor` meta in `layout.tsx`.
- Text pairs meet WCAG AA in both themes. Lowest light pairs: clay on sand
  4.5:1, muted on sand 4.7:1, moss on sand 4.9:1.

## Texture and imagery

- `.grain` lays an inline SVG noise over the ground (`--grain-opacity`). No
  image request.
- Feature panels use public-domain paintings from The Met Open Access (CC0),
  stored in `public/art/` as WebP and credited in `public/art/CREDITS.md` and
  the footer. New art must be public domain, credited the same way, and must
  not be a painting another product is known for using.
- Paintings sit behind a paper-coloured gradient so text on them keeps
  contrast. Images are decorative (`alt=""`); the words carry the meaning.

## Shape and depth

- Radii: 4–6px buttons, 12px cards and the top bar, 16px painting panels,
  full pills for chips and the badge.
- Buttons get `btn-raised` (dark) or `btn-soft` (light): an inset top
  highlight and a short drop shadow.
- Floating cards (`float-shadow`) overlap the edge of the panel they belong
  to. Two per page at most: the hero diff card and the steps card.
- Width: `container-x`, 80rem max.

## Layout

Top to bottom: sticky pill top bar · painting hero with badge, form and diff
card · centred proof line with three marquee rows · problem compare card ·
painting panel with chips and an overlapping steps card · sources with three
painted cards · paths grid · principles as mono spec rows · founder ·
three-column questions · dark closing footer that the page lifts off as you
reach the end.

## Motion

- CSS only, except the hero demo's step timer and the marquee pause toggle.
- Ease `cubic-bezier(0.2, 0.7, 0.2, 1)`, 300–500ms.
- Marquee rows run 70–95s and have a visible pause button (WCAG 2.2.2).
- Everything stops under `prefers-reduced-motion`; the demo shows its final state.

## Logo

A small dot (you) joined by a curve to a ring (where you're going). The
wordmark is lowercase serif "show" in ink and "my" in moss. Source:
`src/components/logo.tsx`; favicon: `src/app/icon.svg`.
