# Identity refresh: logo B and Geist

Date: 2026-12-16. Supersedes the type and logo parts of
`2026-12-13-jog-style-redesign.md`. Palette, texture, paintings and layout stay.

## Why

The serif wordmark, the bookish Source Serif headings and the wobbly
dot-curve-ring mark read as naive next to the product the app has become. The
owner asked for a modern product feel.

## Options looked at

Compared on a private board (logo directions A–D, type sets 1–3 plus today's):

- Marks: A Path (today's idea on a grid), **B S monogram**, C Five, D Forward tile.
- Type: 1 Bricolage Grotesque / Geist / Geist Mono, 2 Instrument Sans / Inter /
  Geist Mono, **3 Geist / Geist / Geist Mono**.
- Paid faces surfaced by the Monotype and Adobe font connectors were ruled out:
  the site self-hosts free fonts.

## Decision

- **Mark B**: one-stroke lowercase "s" ending on the moss dot.
- **Type set 3**: Geist for headings and body, Geist Mono for labels. Headings
  weight 600, tracking -0.04em at display sizes, -0.02em on small headings.
- `font-serif` is gone; headings use the `font-display` token, which points at
  Geist today so a display face can be swapped in alone later.

## Trade-off accepted

Geist is common on product and developer sites. The owner chose it knowingly;
the sand palette, paintings and the mark carry the distinctiveness.
