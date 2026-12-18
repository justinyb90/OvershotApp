-- Overshot stage 6: two follow-up questions a day on the main question's topic (CLAUDE.md sections 4a, 5, 8).
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run. Run it once,
-- after 20261219000000_steeper_scoring_neutral_questions.sql. Then run supabase/seed.sql again to load the
-- follow-ups (it skips anything already loaded).
--
-- Rules:
--   * Follow-ups open once the main question is finished (answered, timed out or forfeited). Closeness on the main
--     question doesn't unlock them; it sets a multiplier: 1 + round(main accuracy / 100, 1), so 1.0x to 2.0x.
--   * Each follow-up is scored like the main question, then points = round(unrounded score * multiplier).
--   * Same timing rules as the main question (server clock, 15 s + 2 s grace, one locked answer).
--   * Only the main question counts for the percentile and rank. The text of a follow-up is only handed out when
--     it starts, and its answer only after it's locked.

-- ---------------------------------------------------------------------------
-- Columns
-- ---------------------------------------------------------------------------

-- A follow-up points at the day's main question. position 0 = main or backup, 1 and 2 = follow-ups.
alter table public.questions
  add column parent_id uuid references public.questions on delete cascade,
  add column position smallint not null default 0 check (position between 0 and 2),
  add constraint questions_followup_shape check ((parent_id is null) = (position = 0));
create unique index questions_one_followup_per_slot on public.questions (parent_id, position) where parent_id is not null;

-- The attempt's slot in the day (copied from the question), the multiplier fixed when a follow-up starts,
-- and the follow-up's points.
alter table public.attempts
  add column position smallint not null default 0,
  add column multiplier numeric,
  add column points int;

-- One live main attempt and one attempt per follow-up per player per day.
drop index public.attempts_one_per_day;
create unique index attempts_one_per_day on public.attempts (user_id, game_date, position) where status <> 'passed';

-- ---------------------------------------------------------------------------
-- Scoring
-- ---------------------------------------------------------------------------

-- Mirrors followupMultiplier() in src/lib/scoring.ts; both are checked against src/lib/followup-cases.json.
create function public.followup_multiplier(p_main_accuracy numeric) returns numeric
language sql immutable set search_path = '' as $$
  select 1 + round(least(100, greatest(0, coalesce(p_main_accuracy, 0))) / 100, 1)
$$;

-- Mirrors followupPoints() in src/lib/scoring.ts.
create function public.followup_points(p_score_exact numeric, p_multiplier numeric) returns int
language sql immutable set search_path = '' as $$
  select round(coalesce(p_score_exact, 0) * p_multiplier)::int
$$;

-- An attempt left in progress past the window counts as a miss (same as before, plus 0 points for follow-ups).
create or replace function public.expire_stale_attempts(p_user uuid) returns void
language sql volatile security definer set search_path = '' as $$
  update public.attempts
     set status = 'timed_out', score = 0, points = case when position > 0 then 0 end
   where user_id = p_user
     and status = 'in_progress'
     and now() > started_at + make_interval(secs => public.answer_window_seconds() + public.answer_grace_seconds());
$$;

-- The player's main attempt for a day (the redo after a pass, if there was one).
create function public.main_attempt(p_user uuid, p_date date) returns public.attempts
language sql stable security definer set search_path = '' as $$
  select a.* from public.attempts a
   where a.user_id = p_user and a.game_date = p_date and a.position = 0 and a.status <> 'passed'
   limit 1
$$;

-- Multiplier earned on the main question: accuracy only (no speed), 1.0x after a miss.
create function public.multiplier_for(p_main public.attempts) returns numeric
language plpgsql stable security definer set search_path = '' as $$
declare
  q public.questions;
begin
  if p_main.id is null or p_main.status <> 'answered' then return 1.0; end if;
  select * into q from public.questions where id = p_main.question_id;
  return public.followup_multiplier((public.score_guess(p_main.guess, q.answer, 0, q.min, q.max)).accuracy);
end;
$$;

-- The day so far: follow-up progress and the day total. Never includes question text or answers.
create function public.day_json(p_user uuid, p_date date) returns json
language plpgsql stable security definer set search_path = '' as $$
declare
  m public.attempts := public.main_attempt(p_user, p_date);
  q public.questions;
  fu json;
  n int;
  pts int;
begin
  select * into q from public.questions where publish_date = p_date and not is_backup and position = 0 limit 1;
  select count(*)::int into n from public.questions where parent_id = q.id;
  select coalesce(json_agg(json_build_object('position', f.position, 'status', a.status, 'points', a.points,
                                             'multiplier', a.multiplier) order by f.position), '[]'::json),
         coalesce(sum(a.points), 0)::int
    into fu, pts
    from public.questions f
    left join public.attempts a on a.question_id = f.id and a.user_id = p_user
   where f.parent_id = q.id;
  return json_build_object(
    'main_finished', m.id is not null and m.status <> 'in_progress',
    'main_score', case when m.status = 'answered' then m.score else 0 end,
    'multiplier', public.multiplier_for(m),
    'followup_count', n,
    'followups', fu,
    'followup_points', pts,
    'day_total', case when m.status = 'answered' then m.score else 0 end + pts
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Game functions
-- ---------------------------------------------------------------------------

-- Home screen state, plus the day's follow-up progress.
create or replace function public.get_today() returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  profile public.users;
  q public.questions;
  a public.attempts;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  select * into profile from public.users where id = uid;
  perform public.expire_stale_attempts(uid);
  q := public.todays_question();
  a := public.main_attempt(uid, public.game_today());
  return json_build_object(
    'game_date', public.game_today(),
    'next_game_at', public.next_game_at(),
    'server_now', now(),
    'answer_window_seconds', public.answer_window_seconds(),
    'profile', case when profile.id is null then null
                    else json_build_object('display_name', profile.display_name,
                                           'current_streak', profile.current_streak,
                                           'longest_streak', profile.longest_streak) end,
    'question_number', q.number,
    'attempt_status', a.status,
    'score', a.score,
    'day', public.day_json(uid, public.game_today())
  );
end;
$$;

-- "I'm ready" for the main question: only checks the main slot now, so follow-ups don't count as "already played".
create or replace function public.start_attempt() returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  q public.questions;
  a public.attempts;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if not exists (select 1 from public.users where id = uid) then raise exception 'no_profile'; end if;
  perform public.expire_stale_attempts(uid);
  q := public.todays_question();
  if q.id is null then raise exception 'no_question_today'; end if;
  if (public.main_attempt(uid, public.game_today())).id is not null then
    raise exception 'already_played';
  end if;

  insert into public.attempts (user_id, question_id, game_date, position)
  values (uid, q.id, public.game_today(), 0)
  returning * into a;

  return json_build_object(
    'attempt_id', a.id,
    'started_at', a.started_at,
    'server_now', now(),
    'answer_window_seconds', public.answer_window_seconds(),
    'position', 0,
    'question', json_build_object('number', q.number, 'text', q.text, 'unit', q.unit, 'min', q.min, 'max', q.max)
  );
exception
  when unique_violation then raise exception 'already_played';
end;
$$;

-- Starts follow-up 1 or 2 (in order) once the main question is finished. Fixes the multiplier now.
-- Returns the follow-up's text, never its answer.
create function public.start_followup(p_position int) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  today date := public.game_today();
  main_q public.questions;
  m public.attempts;
  f public.questions;
  a public.attempts;
  n int;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  perform public.expire_stale_attempts(uid);
  main_q := public.todays_question();
  if main_q.id is null then raise exception 'no_question_today'; end if;
  m := public.main_attempt(uid, today);
  if m.id is null or m.status = 'in_progress' then raise exception 'main_not_finished'; end if;

  select * into f from public.questions where parent_id = main_q.id and position = p_position and approved;
  if f.id is null then raise exception 'no_followup'; end if;
  if p_position > 1 and not exists (
       select 1 from public.attempts x join public.questions xq on xq.id = x.question_id
        where x.user_id = uid and xq.parent_id = main_q.id and xq.position = p_position - 1
          and x.status <> 'in_progress') then
    raise exception 'previous_not_finished';
  end if;
  if exists (select 1 from public.attempts where user_id = uid and question_id = f.id) then
    raise exception 'already_played';
  end if;

  insert into public.attempts (user_id, question_id, game_date, position, multiplier)
  values (uid, f.id, today, p_position, public.multiplier_for(m))
  returning * into a;
  select count(*)::int into n from public.questions where parent_id = main_q.id and approved;

  return json_build_object(
    'attempt_id', a.id,
    'started_at', a.started_at,
    'server_now', now(),
    'answer_window_seconds', public.answer_window_seconds(),
    'position', p_position,
    'followup_count', n,
    'multiplier', a.multiplier,
    'question', json_build_object('number', main_q.number, 'text', f.text, 'unit', f.unit, 'min', f.min, 'max', f.max)
  );
exception
  when unique_violation then raise exception 'already_played';
end;
$$;

-- The reveal for one finished attempt, main or follow-up, plus the day so far.
create or replace function public.reveal_json(p_attempt uuid) returns json
language plpgsql stable security definer set search_path = '' as $$
declare
  a public.attempts;
  q public.questions;
  r record;
  secs numeric;
  acc numeric;
  bon int;
  main boolean;
begin
  select * into a from public.attempts where id = p_attempt;
  select * into q from public.questions where id = a.question_id;
  main := a.position = 0;
  if main then
    select * into r from public.rank_of(a.id);
  else
    select null::int as players, null::int as player_rank, null::numeric as percentile into r;
  end if;
  if a.status = 'answered' then
    secs := extract(epoch from a.locked_at - a.started_at);
    select g.accuracy, g.bonus into acc, bon
      from public.score_guess(a.guess, q.answer, least(secs, public.answer_window_seconds()), q.min, q.max) g;
  end if;
  return json_build_object(
    'attempt_id', a.id,
    'status', a.status,
    'position', a.position,
    'guess', a.guess,
    'seconds', secs,
    'score', coalesce(a.score, 0),
    'accuracy', acc,
    'bonus', bon,
    'multiplier', a.multiplier,
    'points', a.points,
    'percentile', case when main and a.status = 'answered' then r.percentile end,
    'percentile_at_lock', a.percentile,
    'rank', case when main and a.status = 'answered' then r.player_rank end,
    'players', coalesce(r.players, 0),
    'final', public.game_today() > a.game_date,
    'question', json_build_object(
      'number', coalesce(q.number, (select p.number from public.questions p where p.id = q.parent_id)),
      'text', q.text, 'unit', q.unit, 'min', q.min, 'max', q.max,
      'answer', q.answer, 'source_name', q.source_name, 'source_url', q.source_url, 'data_year', q.data_year,
      'hook', q.hook),
    'day', public.day_json(a.user_id, a.game_date)
  );
end;
$$;

-- "Lock it in" for the main question or a follow-up. Follow-ups get points instead of a ranking.
create or replace function public.lock_attempt(p_attempt_id uuid, p_guess numeric default null) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  a public.attempts;
  q public.questions;
  secs numeric;
  s record;
  r record;
  exact numeric;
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
    update public.attempts
       set status = 'timed_out', locked_at = now(), score = 0, points = case when a.position > 0 then 0 end
     where id = a.id;
  else
    p_guess := least(q.max, greatest(q.min, p_guess));
    select * into s from public.score_guess(p_guess, q.answer, least(secs, public.answer_window_seconds()), q.min, q.max);
    exact := public.score_exact(p_guess, q.answer, least(secs, public.answer_window_seconds()), q.min, q.max);
    update public.attempts
       set status = 'answered', locked_at = now(), guess = p_guess, score = s.score, score_exact = exact,
           points = case when a.position > 0 then public.followup_points(exact, a.multiplier) end
     where id = a.id;
    if a.position = 0 then
      select * into r from public.rank_of(a.id);
      update public.attempts set percentile = r.percentile where id = a.id;
    end if;
  end if;

  return public.reveal_json(a.id);
end;
$$;

-- Today's reveal for the main question (p_position = 0) or a finished follow-up.
drop function public.get_reveal();
create function public.get_reveal(p_position int default 0) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  a public.attempts;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  perform public.expire_stale_attempts(uid);
  select * into a from public.attempts
   where user_id = uid and game_date = public.game_today() and position = p_position and status <> 'passed';
  if a.id is null or a.status = 'in_progress' then raise exception 'not_finished'; end if;
  return public.reveal_json(a.id);
end;
$$;

-- Ranking counts main attempts only (follow-ups have their own question ids, so this is a guard).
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
   where x.question_id = a.question_id and x.status = 'answered' and x.position = 0;
end;
$$;

-- ---------------------------------------------------------------------------
-- Permissions: only the entry points are callable, and only when signed in.
-- ---------------------------------------------------------------------------

revoke execute on function
  public.followup_multiplier(numeric), public.followup_points(numeric, numeric),
  public.main_attempt(uuid, date), public.multiplier_for(public.attempts), public.day_json(uuid, date),
  public.start_followup(int), public.get_reveal(int)
from public, anon, authenticated;
grant execute on function
  public.start_followup(int),
  public.get_reveal(int),
  public.followup_multiplier(numeric),
  public.followup_points(numeric, numeric)
to authenticated;
