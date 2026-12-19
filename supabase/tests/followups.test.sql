-- Stage 6 follow-up checks. Runs at the end of stage2.test.sql (players A, B and C have finished the main question:
-- A guessed 75 vs 65.3, B guessed 65, C timed out).
\set ON_ERROR_STOP on
reset role;

-- Multiplier and points match the app (src/lib/followup-cases.json, passed in by scripts/test-sql.sh).
do $$
declare c json; cases json := current_setting('overshot.followup_cases')::json;
begin
  for c in select * from json_array_elements(cases->'multipliers') loop
    assert public.followup_multiplier((c->>'main_accuracy')::numeric) = (c->>'multiplier')::numeric,
      format('multiplier mismatch for %s: got %s', c, public.followup_multiplier((c->>'main_accuracy')::numeric));
  end loop;
  for c in select * from json_array_elements(cases->'points') loop
    assert public.followup_points((c->>'score_exact')::numeric, (c->>'multiplier')::numeric) = (c->>'points')::int,
      format('points mismatch for %s', c);
  end loop;
end $$;

-- Seed: two follow-ups for each of the 29 questions, sharing the parent's topic, no date of their own.
do $$ begin
  assert (select count(*) from public.questions where parent_id is not null) = 58;
  assert not exists (select 1 from public.questions p join public.questions f on f.parent_id = p.id
                      where f.topic is distinct from p.topic or f.publish_date is not null);
  assert (select count(*) from public.questions p where p.position = 0
           and (select count(*) from public.questions f where f.parent_id = p.id) <> 2) = 0;
end $$;

-- Player D hasn't played the main question: follow-ups stay closed.
insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000d', 'd@test');
set role authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select public.save_profile('Player D', true);
select pg_temp.expect_error('select public.start_followup(1)', 'main_not_finished');
do $$ declare d json := public.get_today()->'day'; begin
  assert (d->>'followup_count')::int = 2 and (d->>'main_finished')::boolean = false, d::text;
  assert d::text not like '%under 35%' and d::text not like '%37.5%', 'no follow-up text or answer: ' || d::text;
end $$;

-- Player A (main: 75 vs 65.3, off by 9.7 -> accuracy 45.8 -> 1.5x).
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ declare d json := public.get_today()->'day'; begin
  assert (d->>'main_finished')::boolean and (d->>'multiplier')::numeric = 1.5, d::text;
  assert (d->>'day_total')::int = 55 and (d->>'followup_points')::int = 0, d::text;
end $$;
-- In order only, and the text arrives only on start, never the answer.
select pg_temp.expect_error('select public.start_followup(2)', 'previous_not_finished');
select pg_temp.expect_error('select public.start_followup(3)', 'no_followup');
create temp table f1 as select public.start_followup(1) as j;
do $$ declare j json := (select j from f1); begin
  assert j->'question'->>'text' like '%under 35%', j::text;
  assert (j->>'multiplier')::numeric = 1.5 and (j->>'position')::int = 1 and (j->>'followup_count')::int = 2, j::text;
  assert j::text not like '%37.5%' and j::text not like '%answer"%' and j::text not like '%source%', 'answer leaked: ' || j::text;
end $$;
select pg_temp.expect_error('select public.start_followup(1)', 'already_played');
select pg_temp.expect_error('select public.get_reveal(1)', 'not_finished');
-- Starting a follow-up doesn't count as starting the main question again, and vice versa.
select pg_temp.expect_error('select public.start_attempt()', 'already_played');

-- Exact answer, instantly: score 120 (unrounded just under) x 1.5 -> 180 points. No ranking for follow-ups.
do $$ declare r json := public.lock_attempt(((select j from f1)->>'attempt_id')::uuid, 37.5); begin
  assert r->>'status' = 'answered' and (r->>'position')::int = 1, r::text;
  assert (r->>'points')::int between 179 and 180 and (r->>'multiplier')::numeric = 1.5, r::text;
  assert r->>'percentile' is null and r->>'rank' is null, r::text;
  assert (r->'question'->>'answer')::numeric = 37.5 and (r->'question'->>'number')::int = 1, r::text;
  assert (r->'day'->>'day_total')::int = 55 + (r->>'points')::int, r::text;
end $$;
-- Second lock doesn't change it.
do $$ declare r json := public.lock_attempt(((select j from f1)->>'attempt_id')::uuid, 0); begin
  assert (r->>'guess')::numeric = 37.5, r::text;
end $$;

-- Follow-up 2 runs out of time: 0 points, main result untouched.
create temp table f2 as select public.start_followup(2) as j;
do $$ declare r json := public.lock_attempt(((select j from f2)->>'attempt_id')::uuid, null); begin
  assert r->>'status' = 'timed_out' and (r->>'points')::int = 0, r::text;
end $$;
do $$ declare m json := public.get_reveal(); begin
  assert (m->>'score')::int = 55 and (m->>'position')::int = 0 and (m->>'players')::int = 2, m::text;
  assert json_array_length(m->'day'->'followups') = 2, m::text;
  assert (select count(*) from json_array_elements(m->'day'->'followups') e where e->>'status' is not null) = 2, m::text;
end $$;
do $$ begin assert public.get_reveal(2)->>'status' = 'timed_out'; end $$;

-- Player C missed the main question: follow-ups still open, at 1.0x.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
create temp table fc as select public.start_followup(1) as j;
do $$ begin assert ((select j from fc)->>'multiplier')::numeric = 1.0; end $$;

-- Main-question ranking still counts main answers only (A and B).
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ declare m json := public.get_reveal(); begin
  assert (m->>'players')::int = 2 and (m->>'rank')::int = 1, m::text;
end $$;

-- Anonymous callers can't start follow-ups; internal helpers aren't callable.
select pg_temp.expect_error('select public.day_json(auth.uid(), current_date)', 'permission denied');
reset role;
set role anon;
select pg_temp.expect_error('select public.start_followup(1)', 'permission denied');
reset role;

\echo 'follow-up SQL tests passed'
\i supabase/tests/share.test.sql
