<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project rules

- Read `PRODUCT.md` (voice, boundaries) and `DESIGN.md` (tokens, type) before
  touching UI or copy. Decisions live in `docs/superpowers/specs/`.
- Keep the landing page static. No animation or UI libraries; motion is CSS.
- Colours are tokens from `src/app/globals.css`. No hex in components.
- Validate every input with Zod in `src/lib/`. Supabase access stays server-side
  except the publishable key; RLS is the boundary.
- Copy never invents users, numbers, testimonials or press.
- Verify with `npm run lint && npm run typecheck && npm test && npm run build`.

## GitHub workflow

Follow the owner's `github-hygiene` skill: author identity
`Nikhilvarma Kandula <267753970+kandulanikhilvarma@users.noreply.github.com>`,
Conventional Commits with subjects under 60 characters, messages via
`git commit -F`, and no AI attribution in commits or pull requests.
