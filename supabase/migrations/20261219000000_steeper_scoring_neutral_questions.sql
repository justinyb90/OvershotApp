-- Overshot, Dec 18: steeper scoring, and neutral questions in place of the hot-button ones.
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run. Run it once.
--
-- 1) Scoring (CLAUDE.md section 5). Accuracy now drops fast: 100 * (1 - error/30)^2, so a miss of 30+ points
--    scores 0 (was 100 - 2 * error, zero only at 50+). Mirrors src/lib/scoring.ts; both are checked against
--    src/lib/scoring-cases.json. Scores already stored on past attempts are left as they were.
create or replace function public.score_guess(
  p_guess numeric, p_actual numeric, p_seconds numeric, p_min numeric default 0, p_max numeric default 100,
  out accuracy numeric, out bonus int, out score int
)
language plpgsql immutable set search_path = '' as $$
declare
  error_pct numeric;
  speed numeric;
begin
  if p_max <= p_min then
    raise exception 'max must be greater than min';
  end if;
  error_pct := abs(p_guess - p_actual) * 100 / (p_max - p_min);
  accuracy := 100 * power(1 - least(error_pct, 30) / 30, 2);
  speed := least(1, greatest(0, 1 - p_seconds / 15));
  bonus := round(20 * speed * accuracy / 100);
  score := round(accuracy + bonus);
end;
$$;

-- 2) Questions. Swaps out the politically loaded ones (immigration, guns, abortion, taxes on top earners,
--    foreign aid, LGBTQ+ identity, religion, world CO2, crime opinion, childhood vaccines) for neutral ones.
--    Only questions scheduled after today change: today's question and past days stay as played.
--    On a fresh database this matches nothing; seed.sql already has the new questions.
update public.questions q
   set text = v.text, answer = v.answer, source_name = v.source_name, source_url = v.source_url,
       data_year = v.data_year, topic = v.topic, hook = v.hook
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
      'Up from 72.6% just two years earlier.'),
  (19, 'What share of U.S. adults meet the federal guidelines for both cardio and strength exercise?', 22.5,
      'CDC National Center for Health Statistics',
      'https://www.cdc.gov/nchs/blog/posts/2024/06/7.html', '2022', 'fitness',
      'The guidelines: 150 minutes of moderate activity a week, plus strength training twice a week.'),
  (25, 'What share of U.S. adults have a tattoo?', 32,
      'Pew Research Center',
      'https://www.pewresearch.org/short-reads/2023/08/15/32-of-americans-have-a-tattoo-including-22-who-have-more-than-one/', '2023', 'tattoos',
      '22% have more than one.')
) as v(number, text, answer, source_name, source_url, data_year, topic, hook)
where q.number = v.number
  and q.publish_date > public.game_today()
  and not exists (select 1 from public.attempts a where a.question_id = q.id);
