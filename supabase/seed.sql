-- Overshot: question bank batch 1 (question-bank.md), scheduled one per day starting today (New York time).
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.
-- Run it after migrations/20261214000000_stage2_schema.sql. Running it again does nothing for questions
-- that are already loaded (matched by number).
--
-- approved = true here is for testing only. Before launch every question needs reviewers from across the
-- spectrum (CLAUDE.md section 9). The order avoids two questions on the same topic in a row.

insert into public.questions
  (number, publish_date, text, answer, unit, min, max, source_name, source_url, data_year, topic, approved, published)
select v.number, public.game_today() + (v.number - 1), v.text, v.answer, '%', 0, 100,
       v.source_name, v.source_url, v.data_year, v.topic, true, true
from (values
  (1, 'What share of people living in the U.S. are immigrants?', 15.4,
      'Pew Research Center (Census Bureau data)',
      'https://www.pewresearch.org/short-reads/2025/08/21/key-findings-about-us-immigrants/', 'June 2025', 'immigration'),
  (2, 'What share of U.S. gun deaths are suicides?', 62,
      'Pew Research Center (CDC data)',
      'https://www.pewresearch.org/short-reads/2026/04/28/what-the-data-says-about-gun-deaths-in-the-us/', '2024', 'guns'),
  (3, 'What share of all federal income taxes are paid by the top 1% of earners?', 38.4,
      'Tax Foundation (IRS data)',
      'https://taxfoundation.org/data/all/federal/who-pays-federal-income-taxes-tax-year-2023/', 'Tax year 2023', 'taxes'),
  (4, 'What share of U.S. electricity comes from renewables (wind, solar, hydro and others)?', 23,
      'U.S. Energy Information Administration',
      'https://www.eia.gov/tools/faqs/faq.php?id=427&t=3', '2024', 'energy'),
  (5, 'What share of U.S. immigrants are unauthorized?', 27,
      'Pew Research Center',
      'https://www.pewresearch.org/race-and-ethnicity/2025/08/21/u-s-unauthorized-immigrant-population-reached-a-record-14-million-in-2023/', '2023', 'immigration'),
  (6, 'What share of U.S. abortions happen at 21 weeks of pregnancy or later?', 0.9,
      'CDC Abortion Surveillance',
      'https://www.cdc.gov/mmwr/volumes/72/ss/ss7209a1.htm', '2021', 'abortion'),
  (7, 'What share of the federal budget goes to foreign aid?', 1.2,
      'Pew Research Center (ForeignAssistance.gov and OMB data)',
      'https://www.pewresearch.org/short-reads/2025/02/06/what-the-data-says-about-us-foreign-aid/', 'FY2023', 'budget'),
  (8, 'What share of U.S. gun murders involve rifles of any kind (including AR-15s)?', 4,
      'Pew Research Center (FBI data, where the gun type is known)',
      'https://www.pewresearch.org/short-reads/2026/04/28/what-the-data-says-about-gun-deaths-in-the-us/', '2023', 'guns'),
  (9, 'What share of U.S. adults identify as LGBTQ+?', 9.3,
      'Gallup',
      'https://news.gallup.com/poll/656708/lgbtq-identification-rises.aspx', '2024', 'identity'),
  (10, 'What share of hourly workers earn the federal minimum wage ($7.25) or less?', 1.0,
      'U.S. Bureau of Labor Statistics',
      'https://www.bls.gov/opub/reports/minimum-wage/2024/home.htm', '2024', 'wages'),
  (11, 'What share of the world''s CO2 emissions come from the U.S.?', 12.7,
      'Our World in Data (Global Carbon Project)',
      'https://ourworldindata.org/co2-emissions', '2024', 'climate'),
  (12, 'What share of U.S. adults are Muslim?', 1,
      'Pew Research Center, Religious Landscape Study',
      'https://www.pewresearch.org/religious-landscape-study/religious-tradition/muslim/', '2023-24', 'religion'),
  (13, 'What share of Americans said crime was rising nationally in 2025?', 46,
      'Gallup',
      'https://news.gallup.com/poll/697124/crime-seen-less-serious-second-straight-year.aspx', '2025', 'public opinion')
) as v(number, text, answer, source_name, source_url, data_year, topic)
on conflict (number) do nothing;
