# Overshot web: playable test round

A static, mobile-first page with one day's round in the Dec 23 format: a yes/no question, five timed guesses
on the same topic (two parties, three hard numbers), an archery target, and a shareable scorecard.
No build step and no accounts. Progress is kept in the player's own browser.

Answers are saved anonymously (Justin, Dec 24): the yes/no and each guess go to `worker/index.js`, which writes them to
the Cloudflare D1 database `overshot-answers` (`worker/schema.sql`). Each play-through gets a random id. No names, emails, IP
addresses, locations or party are saved, only the day. Replays are marked, so leave them out (`replay = 0`) when counting.
Call the results "Overshot players", never "Americans": they aren't a representative sample.
`privacy.html` tells players what is saved. Keep it in step with what the Worker stores.

It's hosted as the Cloudflare Worker `overshot` (static files plus `worker/index.js`, see `wrangler.jsonc`) at overshotapp.com.
Deploy: `npx wrangler deploy`.

Run it: `npx wrangler dev`, or any static server on `site/` if you don't need answers saved. For a local database, first run
`npx wrangler d1 execute overshot-answers --local --file worker/schema.sql`. Tests: `npm test`.

- `round.js`: the questions, answers and sources. Swap this file to try another topic.
- `logic.js`: scoring (same formula as `src/lib/scoring.ts`, with a 10-second clock), rings, scorecard wording.
- `scene.js`: the pixel-art range, camera and arrow flight, drawn on one canvas with no libraries. `card.js`: the scorecard image. `app.js`: the screens.

Before a real daily launch: answers must come from the server after each guess (here they ship with the page),
and the percentile against other players needs to be worked out from the saved answers.
