# Overshot follow-up questions: content plan (Dec 18, 2026)

Before the TestFlight beta (Justin, Dec 18), every daily question gets **2 follow-up questions on the same topic**.
The game rules are in `CLAUDE.md` section 4a. This file covers what to write and how.

## How much to write
- The bank has 29 main questions now, so it needs **58 follow-ups** to cover them.
- The launch target of 90 days means 90 main + **180 follow-ups**.
- Follow-ups ship before the beta, so the scheduled days need theirs by then. Write them while stages 3-5 are built.
  Suggested pace: follow-ups for the first 14 scheduled days first, then 2 weeks ahead of the schedule, like main questions.

## What makes a good follow-up
1. **Same topic, new angle.** Good angles, roughly in order of how well they work:
   - **A slice:** the same measure for one group (an age group, a sector, a kind of household).
   - **Then vs. now:** the same measure in an earlier year, when it changed a lot.
   - **A related number:** a different measure from the same source that people also tend to misjudge.
2. **Same rules as main questions:** U.S. only, neutral topic and wording, a percentage on a 0-100 slider,
   one recent authoritative source with a link, a data year, and an optional hook. No hot-button topics (see `question-bank.md`).
3. **Not given away by anything the player has already seen.** This is the new rule follow-ups add:
   - The answer must not appear in the main question's **hook** or in follow-up 1's reveal.
     Example: #5's hook says cats live in 32.1% of households, so "What share of households have a cat?" can't be a follow-up
     unless the hook changes.
   - The answer must not be simple math from an earlier answer (no "what share don't...", no complements that add to 100).
   - When a slice and the overall number are close, pick another slice: a follow-up that's the main answer give or take 1 point
     isn't a fresh guess.
4. **Groups are fine; no group labels that read as political.** Slices by age, sector, household type or year work well.
   Avoid slices by party, religion, race or income, which turn a number into a comparison between groups of people.
5. **Prefer the main question's source.** One citation per day is easier to check and review.
   A second source is fine when the first has nothing good.
6. **Order:** follow-up 1 is the easier, closer-to-home angle; follow-up 2 is the surprising one, so the day ends on a high.

## Workflow
1. Write follow-ups together with the main question, as a set of three, in `question-bank.md`
   (a "Follow-ups" table per batch: parent #, position, question, answer, year, source, hook).
2. Reviewers approve the **set**: the day isn't scheduled until all three are approved.
3. Load with the existing seed process; follow-up rows carry `parent_id` (looked up by the parent's number) and `position` 1 or 2.
4. When a main question is replaced (as on Dec 18), its follow-ups go with it.

## Worked examples (numbers checked Dec 18, 2026; re-check at approval)

**#20 Union membership** (main: 10%, BLS 2025)

| Pos | Question | Answer | Year | Source |
|---|---|---|---|---|
| 1 | What share of government workers belong to a union? | 32.9% | 2025 | [BLS](https://www.bls.gov/opub/ted/2026/union-membership-rate-10-0-percent-in-2025.htm) |
| 2 | What share of private-sector workers belong to a union? | 5.9% | 2025 | same |

Why it works: same source, two slices people rarely know, and the gap between them is the surprise.

**#17 Drinking alcohol** (main: 54%, Gallup 2025)

| Pos | Question | Answer | Year | Source |
|---|---|---|---|---|
| 1 | What share of U.S. adults ages 18 to 34 say they drink alcohol? | 50% | 2025 | [Gallup](https://news.gallup.com/poll/467507/record-low-say-drink-alcohol.aspx) |
| 2 | Among U.S. adults who drink, what share say they drink beer most often? | 38% | 2025 | same |

Why it works: most people expect young adults to drink the most (35 to 54 is highest, at 63%). Check the exact year range
for the age figure at approval; Gallup reports some breakdowns as 2024-25 combined.

**#5 Dog households** (main: 45.5%, AVMA 2024)

| Pos | Question | Answer | Year | Source |
|---|---|---|---|---|
| 1 | What share of U.S. households had a dog in 1996? | 31.6% | 1996 | [AVMA](https://www.avma.org/news/pet-population-continues-increase-while-pet-spending-declines) |
| 2 | What share of U.S. dog owners took their dog to the vet in the past year? | 74.2% | 2024 | same |

Why it works: a then-vs-now angle plus a related number. The obvious follow-up (cats) is ruled out by the main hook, as above.

## Drafts for the current bank
Follow-ups for all 29 questions are in `question-bank.md` ("Follow-ups for questions 1 to 29"), with sources, ready for review.
The worked examples above are included there.
