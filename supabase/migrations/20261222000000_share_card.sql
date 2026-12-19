-- Overshot: the end-of-day score card players can share (CLAUDE.md section 4 item 5, stage 5).
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run. Run it once,
-- after 20261221000000_question_bank_v3.sql. It only adds functions; no table changes.
--
-- get_share_card() returns what the card shows: how the main question went (off by, speed, rank among
-- today's players), the day total with follow-ups (one dot on the card's target), the streak and the last 7 days.
-- It never returns question text, the real number or the guess, so the card can't spoil the day for anyone,
-- and it refuses until the caller has finished today's main question.

-- Consecutive game days, ending on p_date, with an answered main question. A missed or unplayed day ends it.
-- [GUESS] Derived live from attempts until stage 3 keeps users.current_streak up to date.
create function public.streak_through(p_user uuid, p_date date) returns int
language plpgsql stable security definer set search_path = '' as $$
declare
  n int := 0;
  d date := p_date;
begin
  while exists (select 1 from public.attempts a
                 where a.user_id = p_user and a.game_date = d and a.position = 0 and a.status = 'answered') loop
    n := n + 1;
    d := d - 1;
  end loop;
  return n;
end;
$$;

create function public.get_share_card() returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  today date := public.game_today();
  a public.attempts;
  q public.questions;
  r record;
  week json;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  perform public.expire_stale_attempts(uid);
  a := public.main_attempt(uid, today);
  if a.id is null or a.status = 'in_progress' then raise exception 'not_finished'; end if;
  select * into q from public.questions where id = a.question_id;
  select * into r from public.rank_of(a.id);

  -- Last 7 game days, oldest first, with each day's total and the most it could have been
  -- (120 for the main question + 240 per follow-up). No answers or guesses.
  select json_agg(json_build_object(
           'date', d.day,
           'status', m.status,
           'day_total', case when m.id is not null then (dj->>'day_total')::int end,
           'day_max', 120 + 240 * (dj->>'followup_count')::int)
         order by d.day)
    into week
    from (select (today - i) as day from generate_series(0, 6) as i) d
    left join lateral (select x.* from public.attempts x
                        where x.user_id = uid and x.game_date = d.day and x.position = 0 and x.status <> 'passed'
                        limit 1) m on true
    cross join lateral (select public.day_json(uid, d.day) as dj) j;

  return json_build_object(
    'question_number', q.number,
    'game_date', today,
    'status', a.status,
    'off_by', case when a.status = 'answered' then abs(a.guess - q.answer) end,
    'unit', q.unit,
    'off_pct', case when a.status = 'answered' then round(abs(a.guess - q.answer) * 100 / nullif(q.max - q.min, 0), 1) end,
    'seconds', case when a.status = 'answered' then extract(epoch from a.locked_at - a.started_at) end,
    'score', case when a.status = 'answered' then a.score else 0 end,
    'percentile', case when a.status = 'answered' then r.percentile end,
    'rank', case when a.status = 'answered' then r.player_rank end,
    'players', coalesce(r.players, 0),
    'final', false,
    'streak', public.streak_through(uid, today),
    'week', week,
    'day_max', 120 + 240 * (public.day_json(uid, today)->>'followup_count')::int,
    'day', public.day_json(uid, today)
  );
end;
$$;

revoke execute on function public.streak_through(uuid, date), public.get_share_card() from public, anon, authenticated;
grant execute on function public.get_share_card() to authenticated;
