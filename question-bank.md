# Overshot question bank: batch 1 (checked Dec 14, 2026)

Each answer comes from a primary or well-known nonpartisan source. Use the most recent figure available and update it when a source publishes new data.

| # | Question | Answer | Year | Source |
|---|---|---|---|---|
| 1 | What share of the federal budget goes to foreign aid? | ~1% (1.2% in FY2023) | FY2023 | Pew Research (ForeignAssistance.gov + OMB); KFF |
| 2 | What share of people living in the U.S. are immigrants? | 15.4% | June 2025 | Pew Research (Census CPS) |
| 3 | What share of U.S. immigrants are unauthorized? | 27% | 2023 | Pew Research |
| 4 | What share of U.S. gun deaths are suicides? | 62% | 2024 | Pew Research (CDC WONDER) |
| 5 | What share of U.S. gun murders involve rifles of any kind (incl. AR-15s)? | 4% (where gun type known) | 2023 | Pew Research (FBI data) |
| 6 | What share of all federal income taxes do the top 1% of earners pay? | 38.4% | Tax year 2023 | IRS data via Tax Foundation / NTUF |
| 7 | What share of hourly workers earn the federal minimum wage ($7.25) or less? | 1.0% | 2024 | Bureau of Labor Statistics |
| 8 | What share of U.S. adults are Muslim? | ~1% | 2023-24 | Pew Research (Religious Landscape Study) |
| 9 | What share of U.S. abortions happen at 21 weeks of pregnancy or later? | 0.9% | 2021 | CDC Abortion Surveillance |
| 10 | What share of the world's CO₂ emissions come from the U.S.? | 12.7% | 2024 | Our World in Data (Global Carbon Project) |
| 11 | What share of U.S. electricity comes from renewables (wind, solar, hydro, etc.)? | ~23% | 2024 | EIA |
| 12 | What share of U.S. adults identify as LGBTQ+? | 9% | 2025 | Gallup |
| 13 | What share of Americans said crime was rising nationally in 2025? | 46% | 2025 | Gallup |

## Notes
- **Balance:** the set spans topics where people across the spectrum tend to overestimate (budget, immigration, guns, taxes, wages, religion, abortion, climate, energy, identity, crime). Before launch, have reviewers from both left and right check the full bank.
- **#8** updated Dec 14 to Pew's 2023-24 Religious Landscape Study (about 1% of adults; the old 1.1% was a 2017 estimate).
- Source links and the order questions run in are in `supabase/seed.sql`.
- **#13** is a "guess what the public thinks" question, a different type that could become its own category.
- **Mockup question** (foreign-born share): the canvas shows 14% (Census ACS 2023). Pew's newer figure is 15.4% (June 2025). Use one source consistently.
- Wording should stay neutral: no loaded terms, and the same verb style for every topic.
