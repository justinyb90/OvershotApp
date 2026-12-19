-- Overshot, Dec 19: question bank v3. Justin wants controversial, meaningful U.S. numbers that correct people
-- wherever they sit (left, right, young, old, money), not trivia. Brings back the 11 hot-button questions removed
-- on Dec 18 (reworded neutrally) and swaps the trivia for civic and economic numbers. See question-bank.md.
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run. Run it once.
-- Only questions scheduled after today that nobody has played change, together with their two follow-ups,
-- so today's question and past days stay as played. On a fresh database this matches nothing; seed.sql has v3.

-- Main questions.
update public.questions q
   set text = v.text, answer = v.answer, source_name = v.source_name, source_url = v.source_url,
       data_year = v.data_year, topic = v.topic, hook = v.hook
from (values
  (1, 'What share of people living in the U.S. were born in another country?', 15.4, 'Pew Research Center (Census Bureau data)', 'https://www.pewresearch.org/short-reads/2025/08/21/key-findings-about-us-immigrants/', 'June 2025', 'immigration', 'Down from a recent high of 15.8% in January 2025.'),
  (2, 'What share of U.S. gun deaths are suicides?', 62, 'Pew Research Center (CDC data)', 'https://www.pewresearch.org/short-reads/2026/04/28/what-the-data-says-about-gun-deaths-in-the-us/', '2024', 'guns', 'Gun homicides fell 27% from 2021 to 2024.'),
  (3, 'What share of all federal income taxes are paid by the top 1% of earners?', 38.4, 'Tax Foundation (IRS data)', 'https://taxfoundation.org/data/all/federal/who-pays-federal-income-taxes-tax-year-2023/', 'Tax year 2023', 'taxes', 'The top 10% paid 70.5%.'),
  (5, 'What share of U.S. immigrants don''t have legal status?', 27, 'Pew Research Center', 'https://www.pewresearch.org/race-and-ethnicity/2025/08/21/u-s-unauthorized-immigrant-population-reached-a-record-14-million-in-2023/', '2023', 'immigration', 'That was a record 14 million people.'),
  (6, 'What share of U.S. abortions happen at 21 weeks of pregnancy or later?', 0.9, 'CDC Abortion Surveillance', 'https://www.cdc.gov/mmwr/volumes/72/ss/ss7209a1.htm', '2021', 'abortion', null),
  (7, 'What share of the federal budget goes to foreign aid?', 1.2, 'Pew Research Center (ForeignAssistance.gov and OMB data)', 'https://www.pewresearch.org/short-reads/2025/02/06/what-the-data-says-about-us-foreign-aid/', 'FY2023', 'budget', 'It has stayed between 0.7% and 1.4% every year since 2001.'),
  (8, 'What share of U.S. gun murders involve rifles of any kind (including AR-15s)?', 3, 'Pew Research Center (FBI data)', 'https://www.pewresearch.org/short-reads/2026/04/28/what-the-data-says-about-gun-deaths-in-the-us/', '2024', 'guns', null),
  (9, 'What share of U.S. adults identify as LGBTQ+?', 9.3, 'Gallup', 'https://news.gallup.com/poll/656708/lgbtq-identification-rises.aspx', '2024', 'identity', null),
  (11, 'What share of the world''s CO2 emissions come from the U.S.?', 12.9, 'Our World in Data (Global Carbon Project)', 'https://ourworldindata.org/co2/country/united-states', '2025', 'climate', null),
  (12, 'What share of U.S. adults are Muslim?', 1, 'Pew Research Center, Religious Landscape Study', 'https://www.pewresearch.org/religious-landscape-study/religious-tradition/muslim/', '2023-24', 'religion', null),
  (13, 'Compared with U.S.-born men, how much less likely are immigrant men to be in prison or jail?', 60, 'Abramitzky et al., American Economic Review: Insights', 'https://www.aeaweb.org/doi/10.1257/aeri.20230459', '2020', 'immigration', 'Immigrants have had lower incarceration rates than the U.S.-born for 150 years.'),
  (17, 'What share of Americans ages 25 to 34 live with their parents?', 16, 'U.S. Census Bureau', 'https://www.census.gov/newsroom/press-releases/2025/families-and-living-arrangements.html', '2025', 'young adults', null),
  (19, 'What share of U.S. households headed by someone under 35 own their home?', 37.5, 'U.S. Census Bureau (Housing Vacancies and Homeownership)', 'https://www.census.gov/housing/hvs/files/qtr325/Q325press.pdf', 'Q3 2025', 'housing', null),
  (23, 'What share of U.S. goods imports come from China?', 9, 'Peterson Institute for International Economics (Census data)', 'https://www.piie.com/blogs/realtime-economics/2026/trump-china-trade-wars-five-takeaways-us-imports-2025', 'End of 2025', 'trade', 'Imports from China fell 28% in 2025 alone.'),
  (25, 'By what share have U.S. energy-related CO2 emissions fallen since 2005?', 20, 'U.S. Energy Information Administration', 'https://www.eia.gov/todayinenergy/detail.php?id=66104', '2005-2023', 'climate', null),
  (26, 'What share of federal spending goes to defense?', 12.7, 'Congressional Budget Office', 'https://www.cbo.gov/system/files/2026-02/61882-Outlook-2026.pdf', 'FY2025', 'defense', 'Interest on the debt now costs more.'),
  (29, 'What share of U.S. adults could cover a $400 emergency expense with cash or its equivalent?', 63, 'Federal Reserve', 'https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-executive-summary.htm', '2025', 'finances', null)
) as v(number, text, answer, source_name, source_url, data_year, topic, hook)
where q.number = v.number and not q.is_backup and q.position = 0
  and q.publish_date > public.game_today()
  and not exists (select 1 from public.attempts a where a.question_id = q.id);

-- #15's hook no longer gives away the defense share (#26).
update public.questions
   set hook = 'Interest now costs more than the entire defense budget.'
 where number = 15 and not is_backup and position = 0 and publish_date > public.game_today();

-- Follow-ups of the questions changed above (same conditions on the parent), with the parent's new topic.
update public.questions f
   set text = v.text, answer = v.answer, source_name = v.source_name, source_url = v.source_url,
       data_year = v.data_year, topic = p.topic
from (values
  (1, 1, 'What share of U.S. immigrants are naturalized citizens?', 46, 'Pew Research Center', 'https://www.pewresearch.org/short-reads/2025/08/21/key-findings-about-us-immigrants/', '2023'),
  (1, 2, 'What share of the U.S. labor force are immigrants?', 19, 'Pew Research Center', 'https://www.pewresearch.org/short-reads/2025/08/21/key-findings-about-us-immigrants/', 'June 2025'),
  (2, 1, 'What share of all U.S. homicides involve a gun?', 76, 'Pew Research Center (CDC data)', 'https://www.pewresearch.org/short-reads/2026/04/28/what-the-data-says-about-gun-deaths-in-the-us/', '2024'),
  (2, 2, 'What share of all U.S. suicides involve a gun?', 57, 'Pew Research Center (CDC data)', 'https://www.pewresearch.org/short-reads/2026/04/28/what-the-data-says-about-gun-deaths-in-the-us/', '2024'),
  (3, 1, 'What share of all federal income taxes are paid by the bottom half of earners?', 3.3, 'Tax Foundation (IRS data)', 'https://taxfoundation.org/data/all/federal/who-pays-federal-income-taxes-tax-year-2023/', 'Tax year 2023'),
  (3, 2, 'What share of all income reported to the IRS goes to the top 1% of earners?', 20.6, 'Tax Foundation (IRS data)', 'https://taxfoundation.org/data/all/federal/who-pays-federal-income-taxes-tax-year-2023/', 'Tax year 2023'),
  (5, 1, 'What share of immigrants without legal status in the U.S. are from Mexico?', 30, 'Pew Research Center', 'https://www.pewresearch.org/race-and-ethnicity/2025/08/21/u-s-unauthorized-immigrant-population-reached-a-record-14-million-in-2023/', '2023'),
  (5, 2, 'What share of the U.S. workforce are immigrants without legal status?', 5.6, 'Pew Research Center', 'https://www.pewresearch.org/race-and-ethnicity/2025/08/21/u-s-unauthorized-immigrant-population-reached-a-record-14-million-in-2023/', '2023'),
  (6, 1, 'What share of U.S. abortions happen at 13 weeks of pregnancy or earlier?', 93.5, 'CDC Abortion Surveillance', 'https://www.cdc.gov/mmwr/volumes/72/ss/ss7209a1.htm', '2021'),
  (6, 2, 'What share of U.S. abortions are early medication abortions (pills, at 9 weeks or earlier)?', 53, 'CDC Abortion Surveillance', 'https://www.cdc.gov/mmwr/volumes/72/ss/ss7209a1.htm', '2021'),
  (7, 1, 'What share of U.S. foreign aid is military aid?', 11.4, 'Pew Research Center (ForeignAssistance.gov data)', 'https://www.pewresearch.org/short-reads/2025/02/06/what-the-data-says-about-us-foreign-aid/', 'FY2023'),
  (7, 2, 'In 1963, what share of the federal budget went to foreign aid?', 4.7, 'Pew Research Center (OMB data)', 'https://www.pewresearch.org/short-reads/2025/02/06/what-the-data-says-about-us-foreign-aid/', 'FY1963'),
  (8, 1, 'What share of U.S. gun murders involve handguns?', 53, 'Pew Research Center (FBI data)', 'https://www.pewresearch.org/short-reads/2026/04/28/what-the-data-says-about-gun-deaths-in-the-us/', '2024'),
  (8, 2, 'What share of U.S. gun deaths are homicides?', 35, 'Pew Research Center (CDC data)', 'https://www.pewresearch.org/short-reads/2026/04/28/what-the-data-says-about-gun-deaths-in-the-us/', '2024'),
  (9, 1, 'What share of Gen Z adults (born 1997 to 2006) identify as LGBTQ+?', 23.1, 'Gallup', 'https://news.gallup.com/poll/656708/lgbtq-identification-rises.aspx', '2024'),
  (9, 2, 'What share of U.S. adults identify as transgender?', 1.3, 'Gallup', 'https://news.gallup.com/poll/656708/lgbtq-identification-rises.aspx', '2024'),
  (11, 1, 'Since 1751, what share of all the CO2 the world has emitted came from the U.S.?', 23.3, 'Our World in Data (Global Carbon Project)', 'https://ourworldindata.org/co2/country/united-states', '1751-2025'),
  (11, 2, 'What share of U.S. electricity comes from coal?', 17, 'U.S. Energy Information Administration', 'https://www.eia.gov/energyexplained/electricity/electricity-in-the-us.php', '2025'),
  (12, 1, 'What share of U.S. Muslim adults are ages 18 to 29?', 35, 'Pew Research Center, Religious Landscape Study', 'https://www.pewresearch.org/religious-landscape-study/religious-tradition/muslim/', '2023-24'),
  (12, 2, 'What share of U.S. adults belong to a religion other than Christianity?', 7, 'Pew Research Center, Religious Landscape Study', 'https://www.pewresearch.org/religion/2025/02/26/religious-landscape-study-executive-summary/', '2023-24'),
  (13, 1, 'Compared with U.S.-born white men, how much less likely are immigrant men to be in prison or jail?', 30, 'Abramitzky et al., American Economic Review: Insights', 'https://www.aeaweb.org/doi/10.1257/aeri.20230459', '2020'),
  (13, 2, 'What share of the total U.S. population are immigrants without legal status?', 4.1, 'Pew Research Center', 'https://www.pewresearch.org/race-and-ethnicity/2025/08/21/u-s-unauthorized-immigrant-population-reached-a-record-14-million-in-2023/', '2023'),
  (17, 1, 'What share of Americans ages 18 to 24 live with their parents?', 58, 'U.S. Census Bureau', 'https://www.census.gov/newsroom/press-releases/2025/families-and-living-arrangements.html', '2025'),
  (17, 2, 'What share of U.S. households are married couples?', 47, 'U.S. Census Bureau', 'https://www.census.gov/newsroom/press-releases/2025/families-and-living-arrangements.html', '2025'),
  (19, 1, 'What share of U.S. households headed by someone 65 or older own their home?', 77.9, 'U.S. Census Bureau (HVS)', 'https://www.census.gov/housing/hvs/files/qtr325/Q325press.pdf', 'Q3 2025'),
  (19, 2, 'What share of all U.S. households own their home?', 65.3, 'U.S. Census Bureau (HVS)', 'https://www.census.gov/housing/hvs/files/qtr325/Q325press.pdf', 'Q3 2025'),
  (23, 1, 'Before the 2018 trade war, what share of U.S. goods imports came from China?', 22, 'Peterson Institute for International Economics', 'https://www.piie.com/blogs/realtime-economics/2026/trump-china-trade-wars-five-takeaways-us-imports-2025', '2017'),
  (23, 2, 'At the end of 2025, what was the average U.S. tariff on goods from China?', 50, 'Peterson Institute for International Economics', 'https://www.piie.com/blogs/realtime-economics/2026/trump-china-trade-wars-five-takeaways-us-imports-2025', 'End of 2025'),
  (25, 1, 'By what share have U.S. CO2 emissions per person fallen since 2005?', 30, 'U.S. Energy Information Administration', 'https://www.eia.gov/todayinenergy/detail.php?id=66104', '2005-2023'),
  (25, 2, 'By what share did the U.S. population grow from 2005 to 2023?', 14, 'U.S. Energy Information Administration', 'https://www.eia.gov/todayinenergy/detail.php?id=66104', '2005-2023'),
  (26, 1, 'What share of federal spending goes to Medicare?', 14.2, 'Congressional Budget Office', 'https://www.cbo.gov/system/files/2025-11/61307-MBR-FY25-final.pdf', 'FY2025'),
  (26, 2, 'What share of federal spending goes to Medicaid?', 9.5, 'Congressional Budget Office', 'https://www.cbo.gov/system/files/2025-11/61307-MBR-FY25-final.pdf', 'FY2025'),
  (29, 1, 'What share of U.S. adults say they are at least doing okay financially?', 73, 'Federal Reserve', 'https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-executive-summary.htm', '2025'),
  (29, 2, 'What share of U.S. adults not yet retired think their retirement savings are on track?', 35, 'Federal Reserve', 'https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-executive-summary.htm', '2025')
) as v(parent_number, position, text, answer, source_name, source_url, data_year),
     public.questions p
where p.number = v.parent_number and not p.is_backup and p.position = 0
  and p.publish_date > public.game_today()
  and not exists (select 1 from public.attempts a where a.question_id = p.id)
  and f.parent_id = p.id and f.position = v.position
  and not exists (select 1 from public.attempts a where a.question_id = f.id);
