# Overshot: build spec (CLAUDE.md)

Read this file at the start of every session. It is the source of truth for what Overshot v1 is.
If code and this file disagree, ask before changing either.

Items marked **[GUESS]** are defaults Claude filled in where Justin's decisions didn't cover something.
Keep them unless Justin says otherwise, and list any you change in the commit message.
Everything not marked is Justin's decision.

### Files next to this one
- `question-bank.md`: batch 1, 13 questions with sources.
- `follow-up-plan.md`: content plan for the two follow-up questions per day (section 4a), with worked examples.
- `mockups/`: `HomeProve.dc.html` (home), `Question.dc.html` (timed question),
  `Reveal.dc.html` (reveal + friends), `Share.dc.html` (share card).
  These were built for a design canvas tool and **won't run on their own** (they rely on a `support.js` runtime and `{{ }}` template holes).
  Read them as a visual reference for layout, copy and colors (the font changed, see section 10), not as code to reuse.

---

## 1. What Overshot is

A daily mobile game. Each day every player gets the same question with a numeric answer, usually a percentage, from real
polling or official data. You guess using a slider, then see the real number and how far off you were.
The goal is to correct common misperceptions held by people on all sides of politics and social issues.
Dec 19: Justin wants it niche and pointed: controversial, meaningful numbers that correct people wherever they sit (see section 9).
It should feel like Wordle or BeReal, not a civics lesson.

- **Name:** Overshot
- **Tagline:** "Think you know? Prove it." (Justin, Dec 14; replaces the earlier tagline everywhere: home, share card, store listing).
  Follow `HomeProve.dc.html` and the share card in `Share.dc.html`.

### Hard product rules (never break these)
1. **Never use "facts", "truth" or "fact-check"** in branding or UI copy; they read as politically loaded.
   Use "the number", "the data", "the real number", "off by", "overshot / undershot".
   **[GUESS]** also avoid "misinformation" and "wrong" in UI copy, for the same reason.
   **Never use "gut"** anywhere in branding, UI copy or docs (Justin, Dec 14). Say "your guess" / "your answer".
2. **Never label users by political bias.** Score and compare on accuracy only. No political-lean labels anywhere.
3. **Never ask for political affiliation** (sensitive data under California privacy law).
4. **Red, white and navy is a flag look, never a party code** (Justin, Dec 19). Red marks your own guess and actions;
   never use red vs. blue to stand for sides or groups. See section 10.
5. **One honest attempt per day.** Only the first locked answer counts. No retries.
6. **Every question shows its source** (name, year, link) on the reveal.
7. 13+ age rating. Minimal data collection.

---

## 2. v1 scope

**In v1:** play without an account (optional sign-in to keep your streak), daily question, timer + slider, reveal with score/percentile/speed, streaks, background-forfeit,
weekly pass, friends (link + contacts) with answer-to-unlock, share card image, two follow-up questions a day (section 4a),
daily push, TestFlight beta. Justin, Dec 18: build follow-ups **before** the beta so testers try them.

**Out of scope for v1:** comments/chat, public leaderboards, asking for political affiliation, ads,
improbable-streak detection (later: quietly leave statistically improbable perfect streaks out of leaderboards;
log the data now so it can be added).

---

## 3. Tech stack

- **App:** React Native + Expo (latest stable SDK at creation: `npx create-expo-app@latest`), TypeScript strict, Expo Router.
  iOS first, Android from the same code. Test on device with Expo Go; build with EAS.
- **Backend:** Supabase: auth, Postgres, Row Level Security, RPC functions, a scheduled job to publish the daily question,
  push notifications via Expo push.
- **Server-side timing:** store `started_at` and `locked_at` on the server so the timer can't be faked on the client.
- **Libraries (expected):** `@supabase/supabase-js`, `react-native-gesture-handler` + `react-native-reanimated` (slider),
  `react-native-svg` (timer ring), `expo-screen-capture` (screenshot listener), `expo-notifications`, `expo-contacts`,
  `react-native-view-shot` + `expo-sharing` (share card), `expo-haptics`, `expo-font` (Plus Jakarta Sans).
  Check each library's current docs before installing.
- **Tests:** Jest for pure logic (scoring, streaks, dates). SQL tests for RPCs where practical.
- **Secrets:** only the Supabase anon key goes in the app (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in a git-ignored `.env`; Supabase now calls the anon key the "publishable" key).
  The service_role key never goes in the app or the repo.

---

## 4. Core loop and screens

1. **Home** (`HomeProve.dc.html`): streak, tagline, "N friends played today — answer to unlock their results",
   and an **I'm ready** button. Short rule line near the button: "15 seconds. Stay in the app."
   After playing: today's result summary, friends, countdown to the next question. After a forfeit: ❌ and the pass offer.
2. **Question** (`Question.dc.html`): tapping I'm ready reveals the question and starts a **15-second timer** (countdown ring).
   The user drags a slider (0–100 for percentage questions) and taps **Lock it in**.
   - The question text is not on the device before I'm ready is tapped.
   - **[GUESS]** The slider starts with no value (thumb ghosted at center) to avoid anchoring; Lock it in is disabled until it's touched.
3. **Reveal** (`Reveal.dc.html`): the real number vs. the guess on one bar, "You overshot/undershot by X points",
   percentile among all players today, answer speed, streak, source citation. Friends' answers for the day are unlocked here.
4. **Friends:** list with today's status (🔒 until you answer, then score / off by / ❌ / not played yet), rank among friends,
   add friends by invite link or from contacts (with clear permission prompts), pending requests.
5. **Share card** (`Share.dc.html`): question number, "Off by X", percentile, speed, a 7-day strip, streak, tagline.
   Rendered as an image for Messages, Instagram and so on. Forfeited day shows ❌. **[GUESS]** Never show the real number (spoiler).
6. **[GUESS] Onboarding:** 3 short cards (how it works, scoring, stay-in-the-app rule), skippable.
7. **No account needed to play** (Justin, Dec 18). First launch shows a welcome screen: tagline, "I'm 13 or older"
   checkbox and **Play now**, which signs the player in as a Supabase **anonymous user** (a real user id, so every RPC and
   RLS rule works unchanged; `auth.users.is_anonymous = true`). Guests play, score, rank and keep a streak like anyone else.
   - **Keep your streak (optional account):** a guest can add an email from the home screen ("Save progress", and a
     "Keep your streak" button after playing). This links the email to the **same user id**, so all their history stays
     (`updateUser({ email })`, then a password while testing or a 6-digit `email_change` code at launch). Never `signUp()`
     for this: it would create a second user.
   - "Have an account? Sign in" is on the welcome screen. A guest who signs in to an existing account switches to it;
     the guest's results stay with the guest (no merging in v1) **[GUESS]**.
   - Guests have no sign-out button (it would lose everything). Uninstalling the app loses a guest's history.
   - **[GUESS]** Guest display name is "Guest" until they add an account; friends (Stage 4) need an account.
   - **[GUESS]** Later: Sign in with Apple as a second way to link, a CAPTCHA if anonymous sign-ups get abused
     (Supabase limits them to 30 an hour per IP), and a job that deletes guests inactive for 90+ days.
   - Accounts: email 6-digit code (Supabase OTP), then display name. Confirm 13+. No social login in v1.
     While testing (until custom SMTP is set up) the app uses email + password with "Confirm email" off; `EXPO_PUBLIC_SIGN_IN_METHOD=code` switches to codes.
8. **[GUESS] Settings:** reminder time, sign out, delete account (Apple requires in-app account deletion), privacy policy and terms links.

---

## 4a. Follow-up questions (before the beta)

Justin, Dec 18: after the main question, players get **2 follow-up questions on the same topic**, so the day has more to play
and more points to earn, and Overshot feels less like a one-number game. Decided with Justin:
- **Open to everyone** who has finished the main question. Closeness on the main question doesn't unlock them;
  it sets a **bonus multiplier** for the follow-up points (section 5).
- **Only the main question** counts for the streak, the percentile, the share card and the friends rank.
  The follow-ups add points to the day's total and nothing else.

Flow and screens:
1. **Reveal (main):** below the usual reveal, a card: "2 more on this topic" with the multiplier earned ("Your closeness earned 1.7x")
   and a **Keep going** button. The player can stop here; unplayed follow-ups stay open until the day ends and just score 0.
2. **Follow-up question:** same screen as the main question (I'm ready, 15-second ring, slider, Lock it in),
   with a "Follow-up 1 of 2" pill and the multiplier chip. The question text is not on the device before I'm ready is tapped.
3. **Follow-up reveal:** a compact reveal: real number vs. guess on one bar, "off by X points", points (score × multiplier),
   source and hook. Button: **Next** (to follow-up 2) or **Done**.
4. **Day summary** (Home after playing, and the end of follow-up 2): main score, follow-up points, **day total**.
   Home shows "1 follow-up left" while any are unplayed.
5. **Friends:** the list keeps ranking by main score; each friend's row adds their day total as a second number.
   A friend's follow-up guesses are shown only after you've finished that follow-up yourself.
6. **Onboarding:** one line on the scoring card: "Get close and your follow-ups count for more."
7. **[GUESS] Name in the UI:** "follow-ups" / "Keep going". Avoid "dive" and "deep dive", which Krillion uses.
8. Played in order: follow-up 2 can't start before follow-up 1 is finished.

---

## 5. Scoring (Justin's proposal; tightened Dec 18)

Justin, Dec 18: a big miss should get very minimal points (guessing 1% when the answer was ~25% used to score ~50).
Accuracy now drops fast near the answer and flattens toward 0: off by 1 → 93, 5 → 69, 10 → 44, 15 → 25, 20 → 11, 30+ → 0.

```
accuracy = 100 * (1 - min(abs(guess - actual), 30) / 30)^2   -- off by 30+ points scores 0
speed    = max(0, 1 - seconds / 15)                 -- 1.0 instant, 0 at the buzzer
bonus    = round(20 * speed * accuracy / 100)        -- speed bonus, scaled by accuracy
score    = accuracy + bonus                          -- max 120
```

- Display **"off by X points"** prominently. Closeness matters more than right/wrong.
- Rank: today's **percentile among all players**, plus **rank among friends**.
- `seconds` = `locked_at - started_at`, measured on the server.
- Scoring runs on the server (Postgres function), mirrored in `src/lib/scoring.ts` with unit tests that check both give the same numbers.
- **[GUESS] Non-percentage questions:** measure error in percent of the slider range, `abs(guess - actual) * 100 / (max - min)`,
  so the same formula works. For 0–100 questions this is identical to the formula above.
- **[GUESS] Percentile:** share of today's answered attempts with a lower score; show as "Top X%".
  Ranking uses the unrounded score (`attempts.score_exact`, answer time to the microsecond) so few players tie (Justin, Dec 18).
  Forfeits/timeouts are left out. Compute live and label "so far" until the day ends; store the value at lock time in `attempts.percentile`.
  With fewer than 20 players today, show "Rank 3 of 12" instead.
- **A wrong guess gets no speed bonus** (Justin, Dec 14). **[GUESS]** "Wrong" = accuracy 0 (off by 30+ points), and the bonus
  shrinks in proportion to accuracy in between, so there's no cliff: off by 5 at 3 s → accuracy 69, bonus round(20 × 0.8 × 0.69) = 11, score 80;
  off by 10 at 3 s → accuracy 44, bonus 7, score 51; off by 30+ → 0 + 0. Fast random guesses earn almost nothing.

### Follow-up scoring **[GUESS]**
Each follow-up is scored with the same formula as the main question (accuracy + speed bonus, max 120), then multiplied:

```
multiplier = 1 + round(main_accuracy / 100, 1)       -- 1.0x to 2.0x, from the main question's accuracy (no speed)
points     = round(followup_score_exact * multiplier) -- max 240 per follow-up
day_total  = main score + follow-up points           -- max 120 + 2 * 240 = 600
```

- Main off by 0 → 2.0x; 1 → 1.9x; 3 → 1.8x; 5 → 1.7x; 10 → 1.4x; 15 → 1.3x; 20 → 1.1x; 30+ → 1.0x. No cliffs, like the speed bonus.
- Main `forfeited` or `timed_out` → follow-ups still open at **1.0x**. If the player then uses the pass and answers the backup question,
  follow-ups played afterwards use the new multiplier; ones already played keep theirs (stored on the attempt when it starts).
- Example: main off by 5 → 1.7x; follow-up off by 3 in 4 s → score 92.9 → 158 points.
- The multiplier uses accuracy only, so the main question rewards being close, not fast.
- Mirrored in `src/lib/scoring.ts` (`followupMultiplier`, `followupPoints`) with the same shared test cases as the main score.

---

## 6. Anti-cheat rules (decided)

- The question text is hidden until **I'm ready** is tapped, and is **never shown in a push notification**.
- **15-second answer window.** If the timer runs out with no locked answer, the day is a **miss** (`timed_out`).
- **Leaving the app after starting forfeits the day:** no points, the day shows ❌, the streak breaks.
  Detect with the `AppState` change to `background`. Do **not** penalize `inactive` (notification banner, Control Center pull-down).
- **One "life happens" pass per week:** lets the user redo a forfeited day (e.g. after an incoming call).
- **Only the first locked answer counts;** no retries.
- **Screenshots** during a question can't be blocked. Log them for review (`expo-screen-capture` listener).
- **Follow-ups** use the same rules: text hidden until I'm ready, 15 s window, server timing, one locked answer.
  **[GUESS]** Leaving the app mid-follow-up forfeits that follow-up only (0 points); it doesn't touch the main result or the streak.
  The weekly pass doesn't apply to follow-ups.

### How to implement them
1. I'm ready → RPC `start_attempt()`: refuses if the user already has an attempt today; inserts `started_at = now()`;
   returns question text, unit, min/max. **Never returns the answer.**
2. Lock it in → RPC `lock_attempt(attempt_id, guess)`: server sets `locked_at = now()`.
   Accept if within 15 s **+ 2 s grace for network latency [GUESS]**; otherwise `timed_out`.
   Returns answer, score, percentile, source.
3. App goes to `background` mid-question → RPC `forfeit_attempt(attempt_id)`, then show the forfeit state.
4. App killed, crashed or offline → any attempt with no `locked_at` after 17 s is treated as `timed_out` (or `forfeited`
   if a forfeit was logged) whenever it is next read. No cron job needed for this.
5. Android has no `inactive` state; only `background` forfeits.
6. Answers, other players' guesses and friends' results are returned only after the caller has finished today's attempt.
   Enforce in SQL (RLS + `security definer` RPCs), not just the UI.

### Weekly pass details **[GUESS]**
- Week = Monday–Sunday in the game-day timezone. Tracked by `users.weekly_pass_used_at`.
- Usable on a `forfeited` or `timed_out` day, before that day ends.
- The original attempt becomes `passed` and a new attempt starts on that day's **backup question**,
  because the player has already seen the main one.

---

## 7. Streaks

- A day counts if the user has an `answered` attempt for it (including a redo after a pass).
- A `forfeited` or `timed_out` day with no pass, or a day not played, breaks the streak.
- Streaks are derived from `attempts`, with `current_streak` / `longest_streak` cached on `users` after each finished attempt.
- Follow-ups never affect the streak.
- **[GUESS] Game day** = calendar date in `America/New_York`, so everyone gets the same question at the same time.
  The web game (`site/`) is different: rounds change at midnight on each player's own clock (Justin, Dec 25).

---

## 8. Data model (Supabase / Postgres)

Justin's starting point, with the extra columns needed to build it marked **[GUESS]**.

```sql
users (                              -- app profile; id = auth.users.id
  id uuid primary key references auth.users on delete cascade,
  display_name text not null,
  created_at timestamptz default now(),
  timezone text,                     -- for reminder timing
  weekly_pass_used_at timestamptz,
  handle citext unique,              -- [GUESS] for invite links and search
  email_hash text,                   -- [GUESS] for contacts matching
  current_streak int default 0,      -- cached
  longest_streak int default 0,      -- cached
  notify_time time default '09:00'   -- [GUESS]
)

friendships (
  user_id uuid references users on delete cascade,
  friend_id uuid references users on delete cascade,
  status text not null,              -- pending | accepted
  created_at timestamptz default now(),
  primary key (user_id, friend_id)
)

questions (
  id uuid primary key default gen_random_uuid(),
  number int unique,                 -- "Question #87"
  publish_date date unique,
  text text not null,
  answer numeric not null,
  unit text not null,
  min numeric not null default 0,
  max numeric not null default 100,
  source_name text not null,
  source_url text not null,
  data_year text not null,           -- text, e.g. 'FY2023', '2024'
  approved boolean not null default false,
  reviewer_approvals jsonb default '[]',   -- [GUESS] who approved and when
  topic text,                        -- [GUESS]
  is_backup boolean default false,   -- [GUESS] backup question for that publish_date (pass redo)
  published boolean default false,   -- [GUESS] set by the scheduled job
  parent_id uuid references questions,   -- set on follow-ups, points at the day's main question
  position smallint not null default 0   -- 0 = main or backup, 1 and 2 = follow-ups
)

attempts (
  id uuid primary key default gen_random_uuid(),   -- [GUESS]
  user_id uuid references users on delete cascade,
  question_id uuid references questions,
  started_at timestamptz not null default now(),
  locked_at timestamptz,
  guess numeric,
  status text not null,              -- answered | forfeited | timed_out | passed  (+ in_progress [GUESS])
  score int,
  percentile numeric,
  game_date date not null,           -- [GUESS]
  screenshot_count int default 0,    -- [GUESS]
  multiplier numeric,                -- follow-ups only, fixed when the follow-up starts
  points int,                        -- follow-ups only, round(score_exact * multiplier)
  unique (user_id, question_id)
)

push_tokens (                        -- [GUESS]
  user_id uuid references users on delete cascade,
  expo_push_token text primary key
)
```

Backup questions use the same `publish_date` with `is_backup = true`, so `publish_date` is unique only among non-backup rows
(use a partial unique index).
Follow-ups have `parent_id` set, `publish_date` null and the parent's `topic`; they publish with their parent.
Unique `(parent_id, position)`. Follow-up attempts use the same `game_date` as the main attempt and status values
`in_progress | answered | forfeited | timed_out` (never `passed`). Percentile and `rank_of` count main attempts only.

### Access rules (RLS)
- `questions`: no direct client reads. Clients get question data only through RPCs.
- `attempts`: clients read only their own rows; all writes through RPCs.
- `users`: anyone can read `display_name`/`handle`; users edit only their own non-cached fields.
- `friendships`: rows where you are `user_id` or `friend_id`, writes through RPCs.

### RPCs (`security definer`, all check `auth.uid()`)
`get_today()`, `start_attempt()`, `lock_attempt(attempt_id, guess)`, `forfeit_attempt(attempt_id)`, `log_screenshot(attempt_id)`,
`use_pass()`, `get_reveal()`, `get_friends_today()`, `send_friend_request(handle)`, `respond_friend_request(user_id, accept)`,
`match_contacts(email_hashes[])`, `remove_friend(user_id)`, `delete_my_account()`.

Follow-ups: `start_followup(position)` refuses unless the caller's main attempt today is finished (any final status),
the previous follow-up is finished, and this one hasn't been started; it fixes the multiplier and returns text, unit, min/max,
never the answer. `lock_attempt` and `forfeit_attempt` work on follow-up attempts too (lock returns points and multiplier).
`get_today()` adds follow-up progress (count, which are done, current multiplier, day total) but no follow-up text.
`get_reveal()` adds the follow-ups the caller has finished. `get_friends_today()` adds each friend's day total.

### Scheduled job
A daily Supabase cron job at the drop time publishes the day's question (`published = true`) and sends the Expo push
("Today's Overshot is live." — never the question text).

---

## 9. Content

- One question a day from a curated bank (`question-bank.md` has batch 1).
- Each question stores text, numeric answer, unit, slider min/max, source name, source URL, data year, reviewer approvals.
- Every question is approved by reviewers from across the political spectrum before it runs (`approved = true`).
- Target about **90 questions (3 months)** before launch.
- **[GUESS]** Load the bank from `content/questions.csv` with a local script using the service key; schedule at least 14 days ahead;
  show a friendly "No question today" state if a date is missing; never run two questions on the same topic in a row.
- **Controversial, balanced topics** (Justin, Dec 19; replaces the Dec 18 "neutral only" rule): meaningful U.S. numbers people
  argue about and get wrong (immigration, guns, taxes, budget, abortion, identity, climate, money, generations). No trivia.
  Word every question neutrally (e.g. "don't have legal status", not "unauthorized"). Tag each question internally with who
  tends to miss it (R, L, Gen, $, All) and keep the tally balanced; tags are never shown in the app. No crime-by-race questions.
  See `question-bank.md`.
- **Follow-ups:** every main question needs 2 approved follow-ups on its topic before its date is scheduled.
  Rules and workflow in `follow-up-plan.md`. 90 days of play = 90 main + 180 follow-ups.
- Keep wording neutral, with the same verb style for every topic. #13 is a "guess what the public thinks" question and could become its own category.

---

## 10. Visual design

Justin, Dec 14: after trying a light playful look (too childish) and a light off-white one with a purple accent, he preferred the
original dark amber/mint look. Justin, Dec 18-19: tried navy and amber, then chose **navy and red** (American-flag look) on purpose,
to make the app feel niche rather than generic. No purple.

- Dark navy: background `#0B1730`, cards `#14223F` with a `#24365E` border, text `#F4F2EC`, muted text `#A9B4CC`.
- Accent **red**: bright `#FF5C6C` for text and strokes on navy (your guess, timer, "Prove it.", links, the logo line);
  deep flag red `#C8102E` for filled buttons, slider fill and checkboxes, with white text.
  **White `#FFFFFF`** for the real number. Tints for chips and pills: red `#3A1826` (text `#FF8A95`), navy `#1F3566`.
- Font: **Plus Jakarta Sans** throughout (ExtraBold headings and big numbers, Medium/SemiBold body): friendlier than Space Grotesk.
- Shapes: rounded corners (14–20), flat buttons, small pill labels, generous spacing. No emoji decorations.
- Reveal shows a short, encouraging reaction pill ("Bullseye", "So close", "Not bad", "Surprised?"), never shaming copy.
- Logo: white target rings with a red line shooting past it, on navy.
- Touch targets ≥ 44 px; text contrast ≥ 4.5:1 (checked for every text/background pair in `src/theme.ts`).
- Put these in one `src/theme.ts`; don't hard-code colors in screens.

---

## 11. Build plan

Finish and test each stage on a real phone before starting the next. Commit at the end of each stage.

**Stage 0: Setup [GUESS]**
Create the Expo app (TypeScript, Expo Router), theme, fonts, lint, Jest. Justin creates the Supabase project.
Done when: app runs in Expo Go on Justin's phone and `npm test` passes.

**Stage 1: Single playable question offline**
Home → I'm ready → timer + slider → reveal with scoring. Hard-coded sample question.
Done when: a full round plays end to end; scoring unit tests pass.

**Stage 2: Supabase auth + daily question from the database + server-side timing**
Schema, RLS, sign-in, `start_attempt` / `lock_attempt`, server scoring, percentile, seed questions.
Done when: two test accounts play the same question; a second play is refused; the answer never appears in a network response before locking.

**Stage 3: Streaks, background-forfeit, weekly pass**
Done when: backgrounding mid-question forfeits; Control Center and notification banners don't; killing the app counts as a miss;
the pass works once a week.

**Stage 4: Friends + answer-to-unlock feed**
Invite link, contacts (with permission prompt), requests, friends list, rank among friends.
Done when: a friend's results show 🔒 until you answer, and the locked data isn't in the response at all.

**Stage 5: Share card image generation**
Done when: the card shares correctly to Messages and Instagram and shows ❌ on a forfeited day.

**Stage 6: Follow-up questions** (section 4a; Justin, Dec 18: before the beta)
Schema + `start_followup`, follow-up scoring in SQL and `src/lib/scoring.ts`, follow-up screens, day total on Home and Friends,
2 approved follow-ups for every scheduled question (content can be written while stages 3-5 are built).
Done when: a player can finish the main question, play both follow-ups with the right multiplier, the day total shows on Home
and Friends, and the streak, percentile and share card are unchanged.

**Stage 7: Push notification for the daily drop, then a TestFlight beta**
30–50 people across the political spectrum. Track day-1/day-7 retention, shares, forfeit rate and perceived fairness.
Also track how many players play the follow-ups.

### Steps only Justin can do
Create Supabase, Expo and Apple Developer accounts; enter payment details; approve permissions; write/approve the privacy policy
and terms; approve questions; submit to the App Store.

---

## 12. Legal reminders
- Privacy policy and terms required for the App Store; 13+ rating; minimal data collection.
- Contacts access: ask permission with a clear explanation, match on hashed emails, don't store the contact list. **[GUESS]**
- Trademark search for "Overshot" is in progress (an old Uvex eyewear registration is cancelled; still check live marks in classes 9, 41 and 42).

---

## 13. Working rules for Claude Code
- One stage at a time; wait for Justin to confirm a stage works on his phone before starting the next.
- Explain any new account, key or paid service before it is needed.
- Never send the answer, or other players' data, to a client that hasn't finished today's attempt.
- Keep pure logic (scoring, streaks, dates) in `src/lib/` with tests.
- When something here is ambiguous, pick the **[GUESS]** default or the simplest option, and note it in the commit message.
- Check user-facing copy against the word rules in section 1 before shipping it.

## 14. Open questions for Justin
1. Game day: midnight Eastern for everyone (current guess) or each player's local midnight?
2. Pass redo: use a backup question (current guess), since the player already saw the main one?
3. Contacts matching: email only, or also collect phone numbers?
4. Follow-ups: 2 a day (current plan), or 3? Each extra one adds 90 questions to write per 3 months.
5. Follow-up weight: day max is 600, with 480 from follow-ups. Fine, or cap follow-ups lower so the main question carries more?
