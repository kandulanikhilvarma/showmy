# Contributing

ShowMy is a commercial product with a public repository (see [LICENSE](LICENSE)).
Issues and path suggestions are welcome. Pull requests are reviewed, but code
is only merged by the owner.

## Working on it

```bash
npm install
cp .env.example .env.local   # fill in Supabase values, or leave blank
npm run dev
```

Before you push, run the same checks CI runs:

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## Conventions

- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`),
  subject under 60 characters, saying why rather than what.
- **Branches:** `feat/<short-name>`, `fix/<short-name>`, `docs/<short-name>`.
- **No AI attribution** in commits or pull requests.
- **Design:** read [DESIGN.md](DESIGN.md). Colours come from tokens; type is
  Newsreader for display and Hanken Grotesk for everything else.
- **Copy:** read [PRODUCT.md](PRODUCT.md). Plain English, no invented numbers,
  users, quotes or press.
- **Data:** every schema change is a new numbered file in `supabase/migrations/`
  with row-level security enabled in the same file.
