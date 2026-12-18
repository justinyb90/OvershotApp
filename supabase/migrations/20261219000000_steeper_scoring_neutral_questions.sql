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

-- 3) Fewer ties in "better than X%" (Justin, Dec 18). Players see the whole-number score, but ranking uses the
--    unrounded score with the answer time measured to the microsecond, so two players rarely tie.
--    Off by 30+ still scores exactly 0 for everyone (no speed bonus for a wrong guess).
alter table public.attempts add column if not exists score_exact numeric;

-- accuracy + speed bonus, without rounding. Mirrors scoreAttempt().exact in src/lib/scoring.ts.
create or replace function public.score_exact(
  p_guess numeric, p_actual numeric, p_seconds numeric, p_min numeric default 0, p_max numeric default 100
) returns numeric
language sql immutable set search_path = '' as $$
  select g.accuracy * (1 + 0.2 * least(1, greatest(0, 1 - p_seconds / 15)))
    from public.score_guess(p_guess, p_actual, p_seconds, p_min, p_max) g
$$;

-- Same as in the stage 2 migration, but compares unrounded scores (older attempts fall back to the whole score).
create or replace function public.rank_of(p_attempt uuid, out players int, out player_rank int, out percentile numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  a public.attempts;
  mine numeric;
begin
  select * into a from public.attempts where id = p_attempt;
  mine := coalesce(a.score_exact, a.score);
  select count(*)::int,
         1 + count(*) filter (where coalesce(x.score_exact, x.score) > mine)::int,
         round(100.0 * count(*) filter (where coalesce(x.score_exact, x.score) < mine) / greatest(count(*), 1), 1)
    into players, player_rank, percentile
    from public.attempts x
   where x.question_id = a.question_id and x.status = 'answered';
end;
$$;

-- Same as in the stage 2 migration, plus saving score_exact.
create or replace function public.lock_attempt(p_attempt_id uuid, p_guess numeric default null) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  a public.attempts;
  q public.questions;
  secs numeric;
  s record;
  r record;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  select * into a from public.attempts where id = p_attempt_id and user_id = uid for update;
  if a.id is null then raise exception 'attempt_not_found'; end if;
  if a.status <> 'in_progress' then
    -- Only the first locked answer counts: return the existing result instead of changing it.
    return public.reveal_json(a.id);
  end if;

  select * into q from public.questions where id = a.question_id;
  secs := extract(epoch from now() - a.started_at);

  if p_guess is null or secs > public.answer_window_seconds() + public.answer_grace_seconds() then
    update public.attempts set status = 'timed_out', locked_at = now(), score = 0 where id = a.id;
  else
    p_guess := least(q.max, greatest(q.min, p_guess));
    select * into s from public.score_guess(p_guess, q.answer, least(secs, public.answer_window_seconds()), q.min, q.max);
    update public.attempts
       set status = 'answered', locked_at = now(), guess = p_guess, score = s.score,
           score_exact = public.score_exact(p_guess, q.answer, least(secs, public.answer_window_seconds()), q.min, q.max)
     where id = a.id;
    select * into r from public.rank_of(a.id);
    update public.attempts set percentile = r.percentile where id = a.id;
  end if;

  return public.reveal_json(a.id);
end;
$$;

grant execute on function public.score_exact(numeric, numeric, numeric, numeric, numeric) to authenticated;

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
