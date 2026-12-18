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

# Batch 2: U.S. numbers people tend to get wrong (checked Dec 18, 2026)

U.S. only for now. Each question has a hook, shown on the reveal under the answer. The hooks that quote a guess come from published surveys of what people believe (Ipsos Perils of Perception). Seeded as numbers 14 to 29, in this order, so no two questions on the same topic run back to back.

| # | Question | Answer | Year | Source | Hook |
|---|---|---|---|---|---|
| 14 | What share of U.S. workers are unemployed? | 4.3% | 2025 | [U.S. Bureau of Labor Statistics](https://www.bls.gov/cps/cpsaat25.htm) | In an Ipsos study, Americans guessed 22%. |
| 15 | What share of federal spending goes to interest on the national debt? | 13.8% | FY2025 | [Congressional Budget Office](https://www.cbo.gov/system/files/2026-02/61882-Outlook-2026.pdf) | Interest now costs more than the entire defense budget (12.7%). |
| 16 | What share of U.S. teen girls (ages 15 to 19) give birth in a given year? | 1.2% | 2025 | [CDC National Center for Health Statistics](https://www.cdc.gov/nchs/products/databriefs/db571.htm) | Teen births were one of Americans' biggest misses in Ipsos's Perils of Perception study. The rate is now the lowest on record. |
| 17 | What share of U.S. adults say they drink alcohol? | 54% | 2025 | [Gallup](https://news.gallup.com/poll/467507/record-low-say-drink-alcohol.aspx) | The lowest Gallup has recorded since it started asking in 1939. |
| 18 | What share of U.S. land is urban (cities and towns)? | 3% | 2017 | [USDA Economic Research Service](https://www.ers.usda.gov/amber-waves/2024/december/ers-data-series-tracks-major-uses-of-u-s-land-with-a-focus-on-agriculture) | 80% of Americans live on that 3% of the land. |
| 19 | What share of U.S. kindergartners are vaccinated against measles (MMR)? | 92.4% | 2025-26 school year | [CDC SchoolVaxView](https://www.cdc.gov/schoolvaxview/data/index.html) | In an Ipsos study, Americans guessed only 73% of U.S. babies get vaccinated. |
| 20 | What share of U.S. workers belong to a union? | 10% | 2025 | [U.S. Bureau of Labor Statistics](https://www.bls.gov/opub/ted/2026/union-membership-rate-10-0-percent-in-2025.htm) | Half the rate of 1983 (20.1%), the first year with comparable data. |
| 21 | What share of Americans are 65 or older? | 18.9% | 2025 | [U.S. Census Bureau (population estimates)](https://www.census.gov/newsroom/press-releases/2026/vintage-2025-pop-estimates.html) | In an Ipsos study, Americans guessed 49% would be 65+ by 2050. The projection is 22%. |
| 22 | What share of U.S. electricity comes from nuclear power? | 18% | 2025 | [U.S. Energy Information Administration](https://www.eia.gov/energyexplained/electricity/electricity-in-the-us.php) | More than coal (17%), from fewer than 100 reactors. |
| 23 | What share of U.S. adults are vegetarian? | 4% | 2023 | [Gallup](https://news.gallup.com/poll/510038/identify-vegetarian-vegan.aspx) | Only 1% say they're vegan. |
| 24 | What share of Americans live below the official poverty line? | 10.2% | 2025 | [U.S. Census Bureau](https://www.census.gov/newsroom/press-releases/2026/income-poverty-health-insurance-coverage.html) | About 1 in 10, down half a point from the year before. |
| 25 | What share of U.S. adults have no religious affiliation? | 29% | 2023-24 | [Pew Research Center, Religious Landscape Study](https://www.pewresearch.org/religion/2025/02/26/religious-landscape-study-executive-summary/) | Nearly 3 in 10. Christians are 62%. |
| 26 | What share of U.S. adults have obesity? | 40.3% | 2021-23 | [CDC National Center for Health Statistics](https://www.cdc.gov/nchs/products/databriefs/db508.htm) | About 2 in 5, and severe obesity has reached 9.4%. |
| 27 | What share of U.S. adults 25 and older have a bachelor's degree or higher? | 35.7% | 2020-2024 | [U.S. Census Bureau, American Community Survey](https://www.census.gov/quickfacts/fact/table/US/EDU685223) | So nearly 2 in 3 adults don't have a four-year degree. |
| 28 | What share of Americans had no health insurance for the whole year? | 7.9% | 2025 | [U.S. Census Bureau](https://www.census.gov/newsroom/press-releases/2026/income-poverty-health-insurance-coverage.html) | That's 26.7 million people, but more than 9 in 10 are covered. |
| 29 | What share of U.S. middle and high school students currently vape? | 5.2% | 2025 | [FDA and CDC, National Youth Tobacco Survey](https://www.fda.gov/tobacco-products/ctp-newsroom/national-youth-tobacco-survey-fda-publishes-peer-reviewed-journal-article-releases-2025-findings) | About 1 in 20, far below the peak of the late 2010s. |

## Batch 2 notes
- **#18** (urban land, 2017) is the newest USDA figure. Urban land changes slowly, and the reveal shows the data year.
- **#21**: share calculated from the Census counts (64.6M of 341.8M).
- **#27** uses Census's single overall figure (ACS 2020-2024). The Current Population Survey gives a higher number for 2024 (37.1% for men and 40.1% for women), but publishes no overall figure on its summary page.
- **#14** is an 11-month average: October 2025 wasn't collected because of the shutdown.
- Batch 1 questions have no hook yet. Questions without one just skip the line.
