-- Overshot: question bank batches 1 and 2 (question-bank.md), one question per day (New York time).
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.
-- Run it after all files in migrations/ (batch 1 needs the hook column from 20261218000000_question_hooks.sql). Running it again does nothing for questions that are already
-- loaded (matched by number), so on a database that has batch 1 it only adds batch 2.
--
-- approved = true here is for testing only. Before launch every question needs reviewers from across the
-- spectrum (CLAUDE.md section 9). The order avoids two questions on the same topic in a row.

insert into public.questions
  (number, publish_date, text, answer, unit, min, max, source_name, source_url, data_year, topic, hook, approved, published)
select v.number, public.game_today() + (v.number - 1), v.text, v.answer, '%', 0, 100,
       v.source_name, v.source_url, v.data_year, v.topic, v.hook, true, true
from (values
  (1, 'What share of U.S. households own their home?', 65.3,
      'U.S. Census Bureau (Housing Vacancies and Homeownership)',
      'https://www.census.gov/housing/hvs/files/qtr325/Q325press.pdf', 'Q3 2025', 'housing',
      'The peak was 69.2% in 2004.'),
  (2, 'What share of U.S. adults say they use YouTube?', 84,
      'Pew Research Center',
      'https://www.pewresearch.org/internet/2025/11/20/americans-social-media-use-2025/', '2025', 'apps',
      'More than Facebook (71%), Instagram (50%) or TikTok (37%).'),
  (3, 'What share of U.S. adults smoke cigarettes?', 9.9,
      'CDC National Center for Health Statistics',
      'https://www.cdc.gov/nchs/data/hestat/hestat115.htm', '2024', 'smoking',
      'The first time on record it has fallen below 10%.'),
  (4, 'What share of U.S. electricity comes from renewables (wind, solar, hydro and others)?', 23,
      'U.S. Energy Information Administration',
      'https://www.eia.gov/tools/faqs/faq.php?id=427&t=3', '2024', 'energy',
      null),
  (5, 'What share of U.S. households have a dog?', 45.5,
      'American Veterinary Medical Association',
      'https://www.avma.org/news/pet-population-continues-increase-while-pet-spending-declines', '2024', 'pets',
      'Cats live in 32.1% of households.'),
  (6, 'What share of U.S. births are twins?', 3.0,
      'CDC National Center for Health Statistics',
      'https://www.cdc.gov/nchs/data/hestat/hestat117.htm', '2024', 'births',
      'Down from a high of 3.4% in 2014.'),
  (7, 'What share of their after-tax income do Americans spend on food?', 9.7,
      'USDA Economic Research Service',
      'https://www.ers.usda.gov/data-products/chart-gallery/chart-detail?chartId=76967', '2025', 'spending',
      'Eating out (4.9%) now edges out groceries (4.8%).'),
  (8, 'What share of U.S. workers telework or work from home in a given week?', 22.6,
      'U.S. Bureau of Labor Statistics',
      'https://www.bls.gov/opub/ted/2026/22-6-percent-of-workers-teleworked-in-march-2026.htm', 'March 2026', 'work',
      'Workers ages 16 to 24 are the least likely, at 6.7%.'),
  (9, 'What share of U.S. public high school students graduate within four years?', 87,
      'National Center for Education Statistics',
      'https://nces.ed.gov/programs/coe/indicator/coi/high-school-graduation-rates', '2021-22', 'schools',
      'Up from 80% in 2011-12.'),
  (10, 'What share of hourly workers earn the federal minimum wage ($7.25) or less?', 1.0,
      'U.S. Bureau of Labor Statistics',
      'https://www.bls.gov/opub/reports/minimum-wage/2024/home.htm', '2024', 'wages',
      null),
  (11, 'What share of Americans live in California?', 11.5,
      'U.S. Census Bureau (population estimates)',
      'https://www.census.gov/quickfacts/fact/table/CA,US/PST045225', '2025', 'states',
      'About 1 in 9 Americans, more than any other state.'),
  (12, 'What share of U.S. households are one person living alone?', 29,
      'U.S. Census Bureau',
      'https://www.census.gov/newsroom/press-releases/2025/families-and-living-arrangements.html', '2025', 'households',
      'Up from 20% in 1975.'),
  (13, 'What share of U.S. adults live in homes with no landline, only cell phones?', 78.7,
      'CDC National Center for Health Statistics',
      'https://stacks.cdc.gov/view/cdc/174608', 'July-Dec 2024', 'phones',
      'Up from 72.6% just two years earlier.')
) as v(number, text, answer, source_name, source_url, data_year, topic, hook)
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
  (19, 'What share of U.S. adults meet the federal guidelines for both cardio and strength exercise?', 22.5,
      'CDC National Center for Health Statistics',
      'https://www.cdc.gov/nchs/blog/posts/2024/06/7.html', '2022', 'fitness',
      'The guidelines: 150 minutes of moderate activity a week, plus strength training twice a week.'),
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
  (25, 'What share of U.S. adults have a tattoo?', 32,
      'Pew Research Center',
      'https://www.pewresearch.org/short-reads/2023/08/15/32-of-americans-have-a-tattoo-including-22-who-have-more-than-one/', '2023', 'tattoos',
      '22% have more than one.'),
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
