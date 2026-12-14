# Overshot

**Think you know? Prove it.** A daily guessing game: one question, 15 seconds, a slider, and the real number.

Built with React Native + Expo (SDK 58, Expo Router, TypeScript strict). The product and build spec is [`CLAUDE.md`](CLAUDE.md);
visual references are in [`mockups/`](mockups/) and the first questions in [`question-bank.md`](question-bank.md).

## Status

- **Stage 0 (setup):** Expo app, theme (`src/theme.ts`), Space Grotesk + Inter fonts, ESLint, Jest.
- **Stage 1 (offline round):** Home → I'm ready → 15 s timer + slider → Lock it in → reveal with score. One hard-coded question.

## Try it on your phone (Expo Go)

You need [Node.js](https://nodejs.org) 20+ on your computer and the **Expo Go** app on your phone
([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)).
Expo Go may ask you to sign in with a free Expo account.

```bash
git clone https://github.com/justinyb90/OvershotApp.git
cd OvershotApp
npm install
npx expo start
```

Scan the QR code in the terminal: on iPhone with the Camera app, on Android from inside Expo Go.
Your phone and computer must be on the same Wi-Fi. If it can't connect, run `npx expo start --tunnel` instead.

To see it in a browser instead: `npx expo start --web`.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Start the Expo dev server |
| `npm test` | Unit tests (scoring) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

## Layout

```
src/app/          screens (Expo Router): index (home), question, reveal
src/components/   button, slider, timer ring, logo, screen wrapper
src/lib/          pure logic + tests (scoring), stage 1 sample question
src/state/        in-memory round state (replaced by Supabase in stage 2)
src/theme.ts      colors, fonts, spacing
```
