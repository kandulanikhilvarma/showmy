# ShowMy for iPhone and Android

The phone app: the same account, path, daily five, shelf and progress as the
web app. Expo SDK 58, Expo Router, TypeScript. The decision record is
[`docs/superpowers/specs/2026-12-16-showmy-mobile.md`](../../docs/superpowers/specs/2026-12-16-showmy-mobile.md).

## Run it

```sh
cd apps/mobile
npm ci
cp .env.example .env.local   # fill in the Supabase URL and publishable key
npx expo start               # i / a for a simulator, w for the browser
```

Sign-in links land on `showmy://auth/callback`. In Expo Go and the browser the
link uses Expo's own address instead (`exp://…/--/auth/callback`,
`http://localhost:8081/auth/callback`); add those to the Supabase redirect list
while developing.

## Check it

```sh
npm run typecheck
npm test
npx expo-doctor
```

## How it shares code with the web app

Ranking, input schemas, the ten paths and every query behind Today, Shelf and
Progress live in [`src/shared/`](../../src/shared) at the repo root. This app
imports them as `@shared/…`; `metro.config.js` watches that folder and makes
its packages (`zod`, `@supabase/supabase-js`) resolve from this app's
`node_modules`. Change a rule there and both apps change together.

## Data and keys

Only the Supabase **publishable** key ships in the app; row-level security is
the boundary. The session and the PKCE verifier are stored in the Keychain /
Keystore through `expo-secure-store`, split into small chunks.
