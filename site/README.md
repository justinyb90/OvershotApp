# Overshot web: playable test round

A static, mobile-first page with one day's round in the Dec 23 format: a yes/no question, five timed guesses
on the same topic (two parties, three hard numbers), an archery target, and a shareable scorecard.
No build step, no accounts, no backend. The yes/no answer stays in memory; only the guesses are kept, in the
player's own browser.

It's hosted as the Cloudflare Worker `overshot` (static files only, see `wrangler.jsonc`) at overshotapp.com.
Deploy: `npx wrangler deploy`.

Run it: `npx serve site` (or any static server), then open the address it prints. Tests: `npm test`.

- `round.js`: the questions, answers and sources. Swap this file to try another topic.
- `logic.js`: scoring (same formula as `src/lib/scoring.ts`, with a 10-second clock), rings, scorecard wording.
- `scene.js`: the pixel-art range, camera and arrow flight, drawn on one canvas with no libraries. `card.js`: the scorecard image. `app.js`: the screens.

Before a real daily launch: answers must come from the server after each guess (here they ship with the page),
and the percentile against other players needs stored results.
