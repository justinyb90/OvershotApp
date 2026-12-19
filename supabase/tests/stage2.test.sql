-- Stage 2 checks, run by scripts/test-sql.sh against a throwaway local Postgres.
\set ON_ERROR_STOP on
\set QUIET on
set client_min_messages = warning;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@test'),
  ('00000000-0000-0000-0000-00000000000c', 'c@test');

create function pg_temp.as_user(u text) returns void language sql as $$
  select set_config('request.jwt.claim.sub', u, false); select null::void
$$;
create function pg_temp.expect_error(sql text, msg text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'expected error % from: %', msg, sql;
exception when others then
  if sqlerrm not like '%' || msg || '%' then raise exception 'expected %, got %', msg, sqlerrm; end if;
end $$;

-- Scoring matches the app (src/lib/scoring-cases.json, passed in by scripts/test-sql.sh).
do $$
declare c json; g record;
begin
  for c in select * from json_array_elements(current_setting('overshot.cases')::json) loop
    select * into g from public.score_guess((c->>'guess')::numeric, (c->>'actual')::numeric,
      (c->>'seconds')::numeric, (c->>'min')::numeric, (c->>'max')::numeric);
    assert abs(g.accuracy - (c->>'accuracy')::numeric) < 0.0001 and g.bonus = (c->>'bonus')::int and g.score = (c->>'score')::int,
      format('score_guess mismatch for %s: got %s/%s/%s', c, g.accuracy, g.bonus, g.score);
    assert abs(public.score_exact((c->>'guess')::numeric, (c->>'actual')::numeric, (c->>'seconds')::numeric,
      (c->>'min')::numeric, (c->>'max')::numeric) - (c->>'exact')::numeric) < 0.0001, format('score_exact mismatch for %s', c);
  end loop;
end $$;

-- Player A
set role authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');

-- Can't read questions or write attempts directly.
select pg_temp.expect_error('select * from public.questions', 'permission denied');
select pg_temp.expect_error($$insert into public.attempts (user_id, question_id, game_date) values (auth.uid(), gen_random_uuid(), current_date)$$, 'permission denied');
select pg_temp.expect_error('select public.expire_stale_attempts(auth.uid())', 'permission denied');

-- Needs a profile and 13+ before playing.
select pg_temp.expect_error('select public.start_attempt()', 'no_profile');
select pg_temp.expect_error($$select public.save_profile('A', false)$$, 'must_be_13_plus');
select public.save_profile('Player A', true);

-- Home state has no question text or answer.
do $$ declare t json := public.get_today(); begin
  assert t->>'question_number' = '1', 'question 1 today';
  assert t->>'attempt_status' is null;
  assert t::text not like '%born in another country%' and t::text not like '%15.4%', 'no text/answer in get_today';
end $$;

-- Start: question text, but never the answer.
create temp table s_a as select public.start_attempt() as j;
grant all on s_a to authenticated;
do $$ declare j json := (select j from s_a); begin
  assert j->'question'->>'text' like '%born in another country%';
  assert j::text not like '%15.4%' and j::text not like '%15.8%' and j::text not like '%answer"%' and j::text not like '%source%', 'answer leaked: ' || j::text;
end $$;
select pg_temp.expect_error('select public.get_reveal()', 'not_finished');
select pg_temp.expect_error('select public.start_attempt()', 'already_played');

-- Lock: server-timed. Guess 25.1 vs 15.4, ~0 s -> accuracy 100*(1-9.7/30)^2 = 45.8, bonus round(20*1*0.458)=9, score 55.
do $$ declare r json := public.lock_attempt(((select j from s_a)->>'attempt_id')::uuid, 25.1); begin
  assert r->>'status' = 'answered', r::text;
  assert (r->>'score')::int = 55, 'score ' || (r->>'score');
  assert (r->'question'->>'answer')::numeric = 15.4;
  assert (r->>'players')::int = 1 and (r->>'rank')::int = 1;
end $$;
-- Second lock doesn't change the result; second start is refused.
do $$ declare r json := public.lock_attempt(((select j from s_a)->>'attempt_id')::uuid, 15); begin
  assert (r->>'guess')::numeric = 25.1 and (r->>'score')::int = 55;
end $$;
select pg_temp.expect_error('select public.start_attempt()', 'already_played');
do $$ begin assert (public.get_reveal()->>'score')::int = 55; end $$;
-- The reveal carries the hook line.
do $$ declare q json := public.get_reveal()->'question'; begin
  assert q->>'hook' = 'Down from a recent high of 15.8% in January 2025.', q::text;
end $$;
-- The unrounded score used for ranking is saved (accuracy 45.8 + bonus just under 9.2).
do $$ begin assert (select score_exact from public.attempts) between 54.8 and 55.0; end $$;
-- Can see own attempt rows only.
do $$ begin assert (select count(*) from public.attempts) = 1; end $$;

-- Player B plays the same question, closer -> ranks above A.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select public.save_profile('Player B', true);
do $$ begin assert (select count(*) from public.attempts) = 0, 'B must not see A''s attempt'; end $$;
create temp table s_b as select public.start_attempt() as j;
do $$ declare r json := public.lock_attempt(((select j from s_b)->>'attempt_id')::uuid, 15); begin
  assert (r->>'rank')::int = 1 and (r->>'players')::int = 2 and (r->>'percentile')::numeric = 50, r::text;
end $$;
-- B can't lock A's attempt.
select pg_temp.expect_error(format('select public.lock_attempt(%L, 10)', (select j->>'attempt_id' from s_a)), 'attempt_not_found');

-- Player C runs out of time (phone sends null guess).
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select public.save_profile('Player C', true);
create temp table s_c as select public.start_attempt() as j;
do $$ declare r json := public.lock_attempt(((select j from s_c)->>'attempt_id')::uuid, null); begin
  assert r->>'status' = 'timed_out' and (r->>'score')::int = 0 and (r->>'players')::int = 2, r::text;
end $$;

-- Late lock (past 15 + 2 s) is a miss, even with a guess; stale in-progress attempts expire on read.
reset role;
update public.attempts set status = 'in_progress', locked_at = null, score = null, started_at = now() - interval '18 seconds'
 where user_id = '00000000-0000-0000-0000-00000000000c';
set role authenticated;
do $$ declare r json := public.lock_attempt(((select j from s_c)->>'attempt_id')::uuid, 15); begin
  assert r->>'status' = 'timed_out', 'late lock should time out: ' || r::text;
end $$;
reset role;
update public.attempts set status = 'in_progress', locked_at = null, score = null, started_at = now() - interval '30 seconds'
 where user_id = '00000000-0000-0000-0000-00000000000c';
set role authenticated;
do $$ begin assert public.get_today()->>'attempt_status' = 'timed_out'; end $$;

-- Seed: batch 2 follows batch 1 one day at a time, hooks are loaded (v3: 12 of 16 in batch 2 have one),
-- and running the seed again adds nothing.
reset role;
do $$ declare n int; d int; h int; begin
  select count(*), count(distinct publish_date), max(publish_date) - min(publish_date) + 1
    into n, d, h from public.questions where not is_backup and position = 0;
  assert n = 29 and d = 29 and h = 29, format('%s questions, %s dates, %s-day span', n, d, h);
  assert (select count(*) from public.questions where number > 13 and hook is not null) = 12;
end $$;
\i supabase/seed.sql
do $$ begin assert (select count(*) from public.questions) = 29 + 58; end $$;

-- Anonymous callers can't call anything.
reset role;
set role anon;
select pg_temp.expect_error('select public.get_today()', 'permission denied');
reset role;

\echo 'stage2 SQL tests passed'
\i supabase/tests/followups.test.sql
