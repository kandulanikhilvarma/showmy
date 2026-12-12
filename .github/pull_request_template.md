## What

<!-- One or two lines. -->

## Why

<!-- The reason, not a restatement of the diff. -->

## Evidence

<!-- Screenshots for UI (light and dark, desktop and 375px). Command output for logic. -->

## Checklist

- [ ] `npm run lint && npm run typecheck && npm test && npm run build` pass locally
- [ ] Colours come from tokens in `globals.css`, not hex values in components
- [ ] Copy follows PRODUCT.md: no invented users, numbers, quotes or press
- [ ] No secrets, keys or real people's data in the diff
- [ ] Schema changes ship as a new file in `supabase/migrations/` with RLS
