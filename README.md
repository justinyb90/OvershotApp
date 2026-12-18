# Overshot

**Think you know? Prove it.** A daily guessing game: one question, 15 seconds, a slider, and the real number.

Built with React Native + Expo (SDK 58, Expo Router, TypeScript strict). The product and build spec is [`CLAUDE.md`](CLAUDE.md);
visual references are in [`mockups/`](mockups/) and the first questions in [`question-bank.md`](question-bank.md).

## Status

- **Stage 0 (setup):** Expo app, theme (`src/theme.ts`), Plus Jakarta Sans font, ESLint, Jest.
- **Stage 1 (offline round):** Home → I'm ready → 15 s timer + slider → Lock it in → reveal with score. One hard-coded question.
- **Stage 2 (accounts + daily question):** email + password sign-in for testing (6-digit email codes ready for later), display name + 13+ check, today's question from
  Supabase, server-side timing and scoring, rank among today's players. One play per day, enforced by the database.

## Supabase setup (once)

The database code lives in [`supabase/`](supabase/): `migrations/` (tables, access rules, game functions) and `seed.sql`
(29 questions, one per day starting the day you run it, each with two follow-ups).

1. Open your project at [supabase.com/dashboard](https://supabase.com/dashboard), then **SQL Editor** → **New query**.
2. Paste each file in `supabase/migrations/` in name order, clicking **Run** after each one. Expect "Success. No rows returned".
   On an existing project, run only the files you haven't run yet.
3. **New query** again, paste `supabase/seed.sql`, **Run**. It's safe to run again: it only adds what's missing.
4. **Authentication** → **Sign In / Providers** → **Email**. Turn **off** "Confirm email" and click **Save**.
   While testing, players sign in with an email and password, so Supabase never needs to send an email.
5. Same page (**Authentication** → **Sign In / Providers**), in the settings above the provider list: turn **on**
   "Allow anonymous sign-ins" and click **Save changes**. This is what lets people tap **Play now** without an account.

**Later, before the beta:** switch to 6-digit email codes (the plan in CLAUDE.md). That needs a custom email sender
(SMTP, for example a free Resend account), because Supabase only lets you edit its email templates once custom SMTP is on.
Then put `{{ .Token }}` in the **Magic link** and **Confirm sign up** templates, turn "Confirm email" back on, and set
`EXPO_PUBLIC_SIGN_IN_METHOD=code` in `.env`.

## App settings (.env)

The app reads the Supabase URL and publishable key from a `.env` file, which git ignores.
Create it by copying the example: `copy .env.example .env` (Windows) or `cp .env.example .env` (Mac/Linux).
Never put the service_role/secret key or the database password in the app.

## Try it on your phone (Expo Go)

You need [Node.js](https://nodejs.org) 20+ on your computer and the **Expo Go** app on your phone
([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)).
Expo Go may ask you to sign in with a free Expo account.

```bash
git clone https://github.com/justinyb90/OvershotApp.git
cd OvershotApp
npm install
copy .env.example .env
npx expo start
```

Scan the QR code in the terminal: on iPhone with the Camera app, on Android from inside Expo Go.
Your phone and computer must be on the same Wi-Fi. If it can't connect, run `npx expo start --tunnel` instead.

To see it in a browser instead: `npx expo start --web`.

## TestFlight build (EAS)

Bundle ID `com.justinyb90.overshot` (permanent). `eas.json` already holds the public Supabase settings, so nothing from `.env`
needs uploading. Build numbers are tracked by EAS and go up by one on each production build.

```powershell
npm i -g eas-cli
eas login            # Expo account justinyb90
eas init             # first time only: links this folder to an Expo project
npx testflight       # builds in the cloud and uploads to TestFlight
```

`npx testflight` asks for your Apple ID and creates the signing certificates the first time. After the build finishes
(15 to 30 minutes plus Apple's processing), add yourself as an internal tester in App Store Connect > TestFlight.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Start the Expo dev server |
| `npm test` | Unit tests (scoring, ranking) |
| `scripts/test-sql.sh` | Database tests on a local Postgres (developers only) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

## Layout

```
src/app/          screens (Expo Router): welcome (Play now), sign-in, profile, account (guest adds email), index (home), question, reveal
src/components/   button, text field, slider, timer ring, logo, screen wrapper
src/lib/          Supabase client + API wrappers, pure logic + tests (scoring, ranking)
src/state/        sign-in state, today's round
supabase/         database schema + game functions, seed questions, SQL tests
src/theme.ts      colors, fonts, spacing
```

## Testing tips

- **Play as a guest again:** guests have no sign-out button, so delete and reinstall Expo Go's copy of the app, or
  sign in to an account and then sign out (that lands on the sign-in screen; tap "Play without an account").
- **Two accounts:** sign out (top right on the home screen), tap "New here? Create an account" and use another email.
  It doesn't need to be a real inbox while "Confirm email" is off (for example `player2@example.com`).
- **Play again today (testing only):** in the SQL Editor run `delete from public.attempts where game_date = public.game_today();`
  This clears today's plays for everyone.
