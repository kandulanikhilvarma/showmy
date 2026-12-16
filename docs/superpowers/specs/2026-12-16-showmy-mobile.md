# ShowMy mobile app (phase 3)

Date: 2026-12-16 · Status: building · Folder: `apps/mobile/`

## Goal

The same signed-in loop as the web app, on a phone: pick a path, get today's
five, open them, mark them done, keep a shelf, see progress. Same account,
same rows, same daily set.

## Stack

- Expo SDK 58, Expo Router (file routes), TypeScript, React Native.
- `@supabase/supabase-js` talking to the `showmy` project with the
  **publishable key only**. Row-level security is the boundary, exactly as on
  the web. No secret key, no server of our own.
- Own `package.json` and lockfile in `apps/mobile/`. No npm workspaces: the web
  app's install and build stay untouched.

## Screens

| Route | Web twin | What it does |
|-------|----------|--------------|
| `/signin` | `/signin` | Email field, sends a sign-in link, shows "check your email". |
| `/auth/callback` | `/auth/callback` | Deep-link target. Swaps `?code=` for a session, then goes on. |
| `/start` | `/start` | Pick a path, level and minutes. Shown until a path is active. |
| `/(tabs)/today` | `/today` | Today's five with Open, Mark done, Skip, Save to shelf. |
| `/(tabs)/shelf` | `/shelf` | Saved picks, newest first, finished ones marked. |
| `/(tabs)/progress` | `/progress` | Finished count, time spent, days in a row, last 28 days, by path. |
| `/(tabs)/settings` | `/settings` | Change path and pace, sign out, delete account. |

The root layout routes by state: no session → `/signin`; session but no active
path → `/start`; otherwise the tabs. Copy is the web app's copy, word for word
where the screen is the same.

## Auth flow

1. `/signin` validates the email with the shared `signInEmail` schema, then
   calls `signInWithOtp` with `emailRedirectTo = showmy://auth/callback`
   (built with `expo-linking`, so Expo Go and web get their own scheme).
2. The Supabase client runs `flowType: "pkce"`. The code verifier and the
   session live in `expo-secure-store` on iOS and Android, split into chunks
   under the platform's per-value size limit. On web (used only for local
   checks) they live in `localStorage`.
3. The emailed link opens the app at `/auth/callback?code=…`; the screen calls
   `exchangeCodeForSession(code)`. A link opened on a different device has no
   verifier, so the screen says to open it on the phone that asked for it.
4. `autoRefreshToken` runs while the app is in the foreground and stops in the
   background (`AppState`), as Supabase recommends for React Native.

## Data access and shared logic

The rules that decide what a person sees must not fork. Pure logic moves to
`src/shared/`, imported by both apps:

- `src/shared/paths.ts` — the ten paths (`src/lib/site.ts` re-exports them).
- `src/shared/ranking.ts` — `pickDaily`, `localDay`, `addDays`, `streak`,
  `BOOK_SITTING_S` (moved from `src/lib/ranking.ts` and `ingest.ts`).
- `src/shared/input.ts` — Zod schemas for path choice, level, minutes, item id,
  progress event and sign-in email (web-only helpers stay in
  `src/lib/app-input.ts`).
- `src/shared/daily.ts` — every query and fold behind Today, Shelf and
  Progress, written once against a `SupabaseClient`: `loadSetup`,
  `buildDailySet`, `loadToday`, `loadShelf`, `loadProgress`, `choosePath`,
  `recordEvent`, `setSaved`.

`src/lib/data.ts` (web) and `apps/mobile/src/lib/data.ts` are thin wrappers
that pass in their own client. The daily set therefore matches across apps for
the same person and day: the same function, seed (`userId:day`), inputs and
day boundary build it, and the first app to build it saves it to `daily_sets`;
the other reads that row back. `localDay` uses `formatToParts` so Hermes and
Node give the same `YYYY-MM-DD`.

Metro resolves `src/shared/` through `watchFolders`, and both Metro and the
mobile `tsconfig` resolve `zod` and `@supabase/supabase-js` from
`apps/mobile/node_modules`, so the phone bundle never reaches into the web
app's `node_modules`.

## Look

Tokens from `src/app/globals.css` and `DESIGN.md`, light and dark, in
`apps/mobile/src/theme.ts`; components never use hex. Ground is the screen,
cards are `card` on `ground`, `moss` is action and confirmation, `clay` is
errors only. Type: Source Serif 4 for headings, Inter for body and UI, IBM
Plex Mono for labels and numbers (`@expo-google-fonts/*`). (The brief named
Newsreader and Hanken Grotesk; `DESIGN.md` is the source of truth and says
otherwise.) No paintings or grain on the phone: they are landing-page texture.
No invented users, numbers or testimonials; empty states say what to do next.

## Verification

- `npx expo-doctor` clean.
- `npm run typecheck` and `npm test` in `apps/mobile/` (pure modules run under
  `node --test`, as on the web).
- Root `npm run lint && npm run typecheck && npm test && npm run build` still
  green, with shared-logic tests in the root suite.
- `npx expo export` for web and Android in CI, which proves Metro can bundle
  the shared modules.
- Manual: Expo web through sign in → pick path → mark one done → progress.

## Out of scope

- Store builds and submission (owner: Expo account, EAS project, App Store
  Connect and Play Console listings, icons).
- Push notifications, offline mode, in-app players, theme toggle (the phone
  follows the system theme).
- OTP code entry as a fallback to the link.
- Any change to tables, policies or the nightly catalogue job.

## Owner to-do

- Add `showmy://auth/callback` (and `exp://**` for Expo Go) to Supabase
  Auth → URL Configuration → Redirect URLs.
- Create an Expo account and EAS project; run `eas init` in `apps/mobile/` to
  write the project id.
- Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as
  EAS environment variables.
- Apple Developer and Google Play accounts, bundle id `app.showmy.mobile`.
