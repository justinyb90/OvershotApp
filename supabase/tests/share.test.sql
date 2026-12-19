-- Share card checks. Runs at the end of followups.test.sql (today: A answered off by 9.7 and played both
-- follow-ups, B answered 65, C timed out, D hasn't played).
\set ON_ERROR_STOP on
reset role;

-- Give A an answered day yesterday and the day before, and a miss three days ago.
insert into public.attempts (user_id, question_id, game_date, started_at, locked_at, guess, status, score)
select '00000000-0000-0000-0000-00000000000a', q.id, public.game_today() - q.number + 1,
       now() - interval '3 days', now() - interval '3 days' + interval '4 seconds',
       case when q.number = 4 then null else q.answer + 2 end,
       case when q.number = 4 then 'timed_out' else 'answered' end,
       case when q.number = 4 then 0 else 90 end
  from public.questions q where q.position = 0 and not q.is_backup and q.number in (2, 3, 4);

set role authenticated;

-- Not finished today: no card.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select pg_temp.expect_error('select public.get_share_card()', 'not_finished');

-- A: off by 9.7, rank among today's players, day total with follow-ups, 3-day streak, 7-day strip.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ declare c json := public.get_share_card(); w json := c->'week'; begin
  assert c->>'status' = 'answered' and (c->>'off_by')::numeric = 9.7 and (c->>'off_pct')::numeric = 9.7, c::text;
  assert (c->>'question_number')::int = 1 and (c->>'score')::int = 55, c::text;
  assert (c->>'players')::int = 2 and (c->>'rank')::int = 2 and (c->>'percentile')::numeric = 0, c::text;
  assert (c->'day'->>'day_total')::int = 55 + (c->'day'->>'followup_points')::int, c::text;
  assert (c->>'streak')::int = 3, c::text;
  assert json_array_length(w) = 7 and (w->6->>'date')::date = public.game_today(), w::text;
  assert w->6->>'status' = 'answered' and (w->6->>'day_total')::int = (c->'day'->>'day_total')::int, w::text;
  assert (c->>'day_max')::int = 600 and (w->6->>'day_max')::int = 600, c::text;
  assert w->5->>'status' = 'answered' and (w->5->>'day_total')::int = 90, w::text;
  assert w->3->>'status' = 'timed_out' and (w->3->>'day_total')::int = 0, w::text;
  assert w->0->>'status' is null and w->0->>'day_total' is null, w::text;
  -- No spoilers: no question text, real number or guess.
  assert c::text not like '%born in another country%' and c::text not like '%15.4%' and c::text not like '%"guess"%'
     and c::text not like '%"answer"%', 'share card leaked: ' || c::text;
end $$;

-- C missed today: streak 0, no rank, follow-up points still count.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
do $$ declare c json := public.get_share_card(); begin
  assert c->>'status' = 'timed_out' and c->>'off_by' is null and c->>'percentile' is null and c->>'rank' is null, c::text;
  assert (c->>'streak')::int = 0 and (c->>'score')::int = 0, c::text;
end $$;

select pg_temp.expect_error('select public.streak_through(auth.uid(), current_date)', 'permission denied');
reset role;
set role anon;
select pg_temp.expect_error('select public.get_share_card()', 'permission denied');
reset role;

\echo 'share card SQL tests passed'
