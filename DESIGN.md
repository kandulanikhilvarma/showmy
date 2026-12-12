---
name: ShowMy
description: Calm editorial interface for a goal-first content feed.
colors:
  oat: "#f5f1ea"
  paper: "#fbf9f5"
  ink: "#15130f"
  ink-2: "#3a352e"
  muted: "#6b645a"
  line: "#e2dbcf"
  signal: "#c9431d"
  signal-ink: "#fff6f1"
  signal-soft: "#f8e4da"
  moss: "#2f5d4a"
  moss-soft: "#e1ebe5"
  night: "#121614"
  night-ink: "#f1ece3"
  ember: "#ff8a62"
  dark-oat: "#0f1211"
  dark-paper: "#161a18"
  dark-ink: "#f1ece3"
  dark-muted: "#a39b8f"
  dark-line: "#2a2f2c"
  dark-signal: "#ff7a4d"
  dark-moss: "#7cc0a0"
fonts:
  display: Newsreader (variable, optical sizes, italic)
  sans: Hanken Grotesk (variable)
---

# Design system

The page should feel like a well-made magazine about your own ambitions:
quiet paper, confident type, one warm colour that means "go".

## Type

| Role | Face | Notes |
|------|------|-------|
| Display, headings | Newsreader | Optical sizing on. The second line of a big heading goes italic in `signal`. |
| Body, UI | Hanken Grotesk | 16–18px body, `ss01` and `cv11` on. |
| Labels | Hanken Grotesk | 12px, semibold, uppercase, 0.12–0.14em tracking. |

Both load through `next/font/google`, self-hosted and latin-subset. Two
families is the limit; no mono, no third face.

## Colour

- **Signal** is the only action colour: primary buttons, the italic line,
  focus rings, selection. Use it sparingly or it stops meaning anything.
- **Moss** means progress and confirmation.
- **Night** sections invert the page for emphasis; inside them the accent is
  `ember`.
- Every colour is a CSS variable in `src/app/globals.css` and a Tailwind token.
  Components never use hex values (the OG image is the one exception: it runs
  outside the page).
- Body text pairs meet WCAG AA in both themes. Signal on its ink is 4.6:1.

## Shape and depth

- Radii: 12px controls, 20–28px cards, 32px feature panels, full pills for chips.
- Borders do the structural work (`line`). Shadows are soft and rare: the
  hero demo and the form.

## Motion

- CSS only, except the hero demo's step timer.
- Ease `cubic-bezier(0.2, 0.7, 0.2, 1)`, 300–500ms. Buttons lift 1px on hover.
- Everything stops under `prefers-reduced-motion`; the demo shows its final state.

## Logo

A small dot (you) joined by a curve to a ring (where you're going). The
wordmark is "Show" in roman and "my" in italic signal. Source:
`src/components/logo.tsx`; favicon: `src/app/icon.svg`.
