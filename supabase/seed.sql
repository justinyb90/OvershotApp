-- Overshot: question bank batches 1 and 2 (question-bank.md), one question per day (New York time).
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.
-- Run it after all files in migrations/. Running it again does nothing for questions that are already
-- loaded (matched by number), so on a database that has batch 1 it only adds batch 2.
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

-- Batch 2 (question-bank.md): U.S. numbers people tend to get wrong, each with a hook for the reveal.
-- Needs migrations/20261218000000_question_hooks.sql. Scheduled one per day right after the last question
-- already scheduled (or from today, if that date has passed), so it works on a database that already has batch 1.
insert into public.questions
  (number, publish_date, text, answer, unit, min, max, source_name, source_url, data_year, topic, hook, approved, published)
select v.number,
       greatest(
         (select max(publish_date) from public.questions where not is_backup),
         public.game_today() - 1
       ) + (v.number - 13),
       v.text, v.answer, '%', 0, 100,
       v.source_name, v.source_url, v.data_year, v.topic, v.hook, true, true
from (values
  (14, 'What share of U.S. workers are unemployed?', 4.3,
      'U.S. Bureau of Labor Statistics',
      'https://www.bls.gov/cps/cpsaat25.htm', '2025', 'jobs',
      'In an Ipsos study, Americans guessed 22%.'),
  (15, 'What share of federal spending goes to interest on the national debt?', 13.8,
      'Congressional Budget Office',
      'https://www.cbo.gov/system/files/2026-02/61882-Outlook-2026.pdf', 'FY2025', 'budget',
      'Interest now costs more than the entire defense budget (12.7%).'),
  (16, 'What share of U.S. teen girls (ages 15 to 19) give birth in a given year?', 1.2,
      'CDC National Center for Health Statistics',
      'https://www.cdc.gov/nchs/products/databriefs/db571.htm', '2025', 'family',
      'Teen births were one of Americans'' biggest misses in Ipsos''s Perils of Perception study. The rate is now the lowest on record.'),
  (17, 'What share of U.S. adults say they drink alcohol?', 54,
      'Gallup',
      'https://news.gallup.com/poll/467507/record-low-say-drink-alcohol.aspx', '2025', 'lifestyle',
      'The lowest Gallup has recorded since it started asking in 1939.'),
  (18, 'What share of U.S. land is urban (cities and towns)?', 3,
      'USDA Economic Research Service',
      'https://www.ers.usda.gov/amber-waves/2024/december/ers-data-series-tracks-major-uses-of-u-s-land-with-a-focus-on-agriculture', '2017', 'land',
      '80% of Americans live on that 3% of the land.'),
  (19, 'What share of U.S. kindergartners are vaccinated against measles (MMR)?', 92.4,
      'CDC SchoolVaxView',
      'https://www.cdc.gov/schoolvaxview/data/index.html', '2025-26 school year', 'health',
      'In an Ipsos study, Americans guessed only 73% of U.S. babies get vaccinated.'),
  (20, 'What share of U.S. workers belong to a union?', 10.0,
      'U.S. Bureau of Labor Statistics',
      'https://www.bls.gov/opub/ted/2026/union-membership-rate-10-0-percent-in-2025.htm', '2025', 'labor',
      'Half the rate of 1983 (20.1%), the first year with comparable data.'),
  (21, 'What share of Americans are 65 or older?', 18.9,
      'U.S. Census Bureau (population estimates)',
      'https://www.census.gov/newsroom/press-releases/2026/vintage-2025-pop-estimates.html', '2025', 'aging',
      'In an Ipsos study, Americans guessed 49% would be 65+ by 2050. The projection is 22%.'),
  (22, 'What share of U.S. electricity comes from nuclear power?', 18,
      'U.S. Energy Information Administration',
      'https://www.eia.gov/energyexplained/electricity/electricity-in-the-us.php', '2025', 'energy',
      'More than coal (17%), from fewer than 100 reactors.'),
  (23, 'What share of U.S. adults are vegetarian?', 4,
      'Gallup',
      'https://news.gallup.com/poll/510038/identify-vegetarian-vegan.aspx', '2023', 'food',
      'Only 1% say they''re vegan.'),
  (24, 'What share of Americans live below the official poverty line?', 10.2,
      'U.S. Census Bureau',
      'https://www.census.gov/newsroom/press-releases/2026/income-poverty-health-insurance-coverage.html', '2025', 'poverty',
      'About 1 in 10, down half a point from the year before.'),
  (25, 'What share of U.S. adults have no religious affiliation?', 29,
      'Pew Research Center, Religious Landscape Study',
      'https://www.pewresearch.org/religion/2025/02/26/religious-landscape-study-executive-summary/', '2023-24', 'religion',
      'Nearly 3 in 10. Christians are 62%.'),
  (26, 'What share of U.S. adults have obesity?', 40.3,
      'CDC National Center for Health Statistics',
      'https://www.cdc.gov/nchs/products/databriefs/db508.htm', '2021-23', 'health',
      'About 2 in 5, and severe obesity has reached 9.4%.'),
  (27, 'What share of U.S. adults 25 and older have a bachelor''s degree or higher?', 35.7,
      'U.S. Census Bureau, American Community Survey',
      'https://www.census.gov/quickfacts/fact/table/US/EDU685223', '2020-2024', 'education',
      'So nearly 2 in 3 adults don''t have a four-year degree.'),
  (28, 'What share of Americans had no health insurance for the whole year?', 7.9,
      'U.S. Census Bureau',
      'https://www.census.gov/newsroom/press-releases/2026/income-poverty-health-insurance-coverage.html', '2025', 'insurance',
      'That''s 26.7 million people, but more than 9 in 10 are covered.'),
  (29, 'What share of U.S. middle and high school students currently vape?', 5.2,
      'FDA and CDC, National Youth Tobacco Survey',
      'https://www.fda.gov/tobacco-products/ctp-newsroom/national-youth-tobacco-survey-fda-publishes-peer-reviewed-journal-article-releases-2025-findings', '2025', 'youth',
      'About 1 in 20, far below the peak of the late 2010s.')
) as v(number, text, answer, source_name, source_url, data_year, topic, hook)
on conflict (number) do nothing;
