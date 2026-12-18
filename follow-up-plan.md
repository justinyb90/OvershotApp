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

## Angle ideas for the rest of the bank (to be sourced)

| # | Main question | Follow-up angles to try |
|---|---|---|
| 1 | Homeownership | Rate for householders under 35; rate in 1965 |
| 2 | YouTube use | Ages 18-29 using YouTube; share who use it daily (hook already gives Facebook/Instagram/TikTok, so not those) |
| 3 | Adult smoking | Adult smoking rate in 1965; adults who use e-cigarettes |
| 4 | Renewable electricity | Wind's share; solar's share |
| 6 | Twin births | Triplet-or-more births per 100,000 (needs a non-% unit, or skip); twin rate in 1980 |
| 7 | Food spending | Food share of income in 1960; share of food dollars spent eating out (hook gives 4.9 vs 4.8, so check) |
| 8 | Remote work | Teleworkers with a bachelor's degree; telework rate in a specific industry |
| 9 | High school graduation | Graduation rate in 2011-12 is in the hook, so use a state slice or students with disabilities |
| 10 | Minimum wage | Share of minimum-wage workers under 25; share in restaurants and food service |
| 11 | California population | Texas's share; share living in the 10 largest states |
| 12 | Living alone | People 65+ who live alone; households that are married couples with kids |
| 13 | Cell-phone-only homes | Adults 25-34 cell-only; children living in cell-only homes |
| 14 | Unemployment | Teen (16-19) unemployment; long-term unemployed share of the unemployed |
| 15 | Interest on debt | Social Security's share of spending; Medicare's share |
| 16 | Teen births | Teen birth rate in 1991 (the peak); share of all births to teens |
| 17 | Alcohol | Worked example above |
| 18 | Urban land | Share of land used for cropland; share that is federally owned |
| 19 | Exercise guidelines | Adults meeting the cardio guideline alone; teens meeting daily activity guidelines |
| 20 | Unions | Worked example above |
| 21 | Age 65+ | Share under 18; share 85 and older |
| 22 | Nuclear electricity | Natural gas share; coal share in 2005 |
| 23 | Vegetarian | Share who eat less meat than a year ago (if a clean source exists); vegan share is in the hook, so not that |
| 24 | Poverty | Poverty rate for people 65+; poverty rate in 1959 |
| 25 | Tattoos | Adults under 30 with a tattoo; tattooed adults who regret one |
| 26 | Obesity | Obesity rate in the early 1960s; children and teens with obesity |
| 27 | Bachelor's degree | Share in 1970; share with any degree beyond high school |
| 28 | Uninsured | Uninsured rate in 2010; share covered by employer insurance |
| 29 | Teen vaping | High school vaping in the peak year (2019); share of teen vapers who use flavored products |

Angles above are ideas only. Each still needs a current source, a check against rules 3 and 4, and reviewer approval.
Several existing hooks would give away a natural follow-up (#2, #5, #7, #9, #23); when that happens, change the angle or move
the fact from the hook to a follow-up.
