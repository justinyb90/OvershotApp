-- Overshot stage 2: schema, access rules (RLS) and game functions (CLAUDE.md sections 5, 6, 8).
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.
-- Then run supabase/seed.sql the same way. Safe to run on a fresh project; running it twice fails on
-- "already exists" (nothing is changed when that happens).
--
-- Security model:
--   * Clients never read `questions` or write `attempts` directly. Everything goes through the
--     `security definer` functions below, which check auth.uid().
--   * The answer is only returned by lock_attempt() / get_reveal(), after the caller's attempt for the day is finished.
--   * Timing uses the database clock (now()), so the 15-second window can't be faked on the phone.

create extension if not exists citext with schema extensions;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.users (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 30),
  created_at timestamptz not null default now(),
  timezone text,
  weekly_pass_used_at timestamptz,
  handle extensions.citext unique,
  email_hash text,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  notify_time time not null default '09:00',
  confirmed_13_plus_at timestamptz not null default now()
);

create table public.friendships (
  user_id uuid references public.users on delete cascade,
  friend_id uuid references public.users on delete cascade,
  status text not null check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  number int unique,
  publish_date date,
  text text not null,
  answer numeric not null,
  unit text not null default '%',
  min numeric not null default 0,
  max numeric not null default 100,
  source_name text not null,
  source_url text not null,
  data_year text not null,
  approved boolean not null default false,
  reviewer_approvals jsonb not null default '[]',
  topic text,
  is_backup boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  check (max > min),
  check (answer between min and max)
);
-- One main question per day; backup questions share the date (CLAUDE.md section 8).
create unique index questions_one_main_per_day on public.questions (publish_date) where not is_backup;

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users on delete cascade,
  question_id uuid not null references public.questions,
  game_date date not null,
  started_at timestamptz not null default now(),
  locked_at timestamptz,
  guess numeric,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'answered', 'forfeited', 'timed_out', 'passed')),
  score int,
  percentile numeric,
  screenshot_count int not null default 0,
  unique (user_id, question_id)
);
-- One live attempt per player per game day ('passed' rows are kept for the weekly-pass redo in stage 3).
create unique index attempts_one_per_day on public.attempts (user_id, game_date) where status <> 'passed';
create index attempts_question_status on public.attempts (question_id, status);

create table public.push_tokens (
  user_id uuid not null references public.users on delete cascade,
  expo_push_token text primary key
);

-- ---------------------------------------------------------------------------
-- Access rules
-- ---------------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.friendships enable row level security;
alter table public.questions enable row level security;
alter table public.attempts enable row level security;
alter table public.push_tokens enable row level security;

-- Start from nothing, then grant only what clients need.
revoke all on public.users, public.friendships, public.questions, public.attempts, public.push_tokens
  from anon, authenticated;

-- users: signed-in players can see each other's display name and handle (for friends later).
-- Everything else about a player (streaks, timezone...) comes back through functions.
grant select (id, display_name, handle) on public.users to authenticated;
create policy "players can see names" on public.users for select to authenticated using (true);

-- attempts: your own rows only, read-only. Writes go through the functions below.
grant select on public.attempts to authenticated;
create policy "own attempts" on public.attempts for select to authenticated using (user_id = (select auth.uid()));

-- friendships: rows you're part of (writes via functions in stage 4).
grant select on public.friendships to authenticated;
create policy "own friendships" on public.friendships for select to authenticated
  using ((select auth.uid()) in (user_id, friend_id));

-- questions and push_tokens: no client access at all (RLS on, no policies, no grants).

-- ---------------------------------------------------------------------------
-- Pure helpers
-- ---------------------------------------------------------------------------

-- Game day = calendar date in New York, so everyone gets the same question at the same time. [GUESS, section 7]
create function public.game_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'America/New_York')::date
$$;

-- When the next question unlocks (midnight New York time).
create function public.next_game_at() returns timestamptz
language sql stable set search_path = '' as $$
  select ((public.game_today() + 1)::timestamp at time zone 'America/New_York')
$$;

-- Scoring (CLAUDE.md section 5). Mirrors src/lib/scoring.ts; both are checked against src/lib/scoring-cases.json.
create function public.score_guess(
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
  accuracy := greatest(0, 100 - error_pct * 2);
  speed := least(1, greatest(0, 1 - p_seconds / 15));
  bonus := round(20 * speed * accuracy / 100);
  score := round(accuracy + bonus);
end;
$$;

-- ---------------------------------------------------------------------------
-- Game functions (called from the app with supabase.rpc)
-- ---------------------------------------------------------------------------

-- Answer window plus grace for network latency. [GUESS: 15 s + 2 s, section 6]
create function public.answer_window_seconds() returns int language sql immutable as $$ select 15 $$;
create function public.answer_grace_seconds() returns int language sql immutable as $$ select 2 $$;

-- An attempt left in progress past the window (app killed, offline) counts as a miss. Called before reads.
create function public.expire_stale_attempts(p_user uuid) returns void
language sql volatile security definer set search_path = '' as $$
  update public.attempts
     set status = 'timed_out', score = 0
   where user_id = p_user
     and status = 'in_progress'
     and now() > started_at + make_interval(secs => public.answer_window_seconds() + public.answer_grace_seconds());
$$;

-- Today's question (main, approved), or null if none is scheduled.
create function public.todays_question() returns public.questions
language sql stable security definer set search_path = '' as $$
  select q.* from public.questions q
   where q.publish_date = public.game_today() and not q.is_backup and q.approved
   limit 1
$$;

-- Ranking for one finished attempt among everyone who answered the same question.
-- percentile = share of answered attempts that scored lower (0-100). [GUESS, section 5]
create function public.rank_of(p_attempt uuid, out players int, out player_rank int, out percentile numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  a public.attempts;
begin
  select * into a from public.attempts where id = p_attempt;
  select count(*)::int,
         1 + count(*) filter (where x.score > a.score)::int,
         round(100.0 * count(*) filter (where x.score < a.score) / greatest(count(*), 1), 1)
    into players, player_rank, percentile
    from public.attempts x
   where x.question_id = a.question_id and x.status = 'answered';
end;
$$;

-- Creates or updates the signed-in player's profile. Confirms they're 13+ (section 1, rule 7).
create function public.save_profile(p_display_name text, p_confirm_13_plus boolean)
returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  name text := btrim(p_display_name);
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if not coalesce(p_confirm_13_plus, false) then raise exception 'must_be_13_plus'; end if;
  if char_length(name) not between 1 and 30 then raise exception 'bad_display_name'; end if;
  insert into public.users (id, display_name) values (uid, name)
  on conflict (id) do update set display_name = excluded.display_name;
  return json_build_object('display_name', name);
end;
$$;

-- Home screen state. Never includes the question text or the answer.
create function public.get_today() returns json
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
  select * into a from public.attempts
   where user_id = uid and game_date = public.game_today() and status <> 'passed';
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
    'score', a.score
  );
end;
$$;

-- "I'm ready": starts the clock on the server and only now hands out the question. Never the answer.
create function public.start_attempt() returns json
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
  if exists (select 1 from public.attempts
              where user_id = uid and game_date = public.game_today() and status <> 'passed') then
    raise exception 'already_played';
  end if;

  insert into public.attempts (user_id, question_id, game_date)
  values (uid, q.id, public.game_today())
  returning * into a;

  return json_build_object(
    'attempt_id', a.id,
    'started_at', a.started_at,
    'server_now', now(),
    'answer_window_seconds', public.answer_window_seconds(),
    'question', json_build_object('number', q.number, 'text', q.text, 'unit', q.unit, 'min', q.min, 'max', q.max)
  );
exception
  when unique_violation then raise exception 'already_played';
end;
$$;

-- The reveal for a finished attempt: the answer, the score and the ranking.
create function public.reveal_json(p_attempt uuid) returns json
language plpgsql stable security definer set search_path = '' as $$
declare
  a public.attempts;
  q public.questions;
  r record;
  secs numeric;
  acc numeric;
  bon int;
begin
  select * into a from public.attempts where id = p_attempt;
  select * into q from public.questions where id = a.question_id;
  select * into r from public.rank_of(a.id);
  if a.status = 'answered' then
    secs := extract(epoch from a.locked_at - a.started_at);
    select g.accuracy, g.bonus into acc, bon
      from public.score_guess(a.guess, q.answer, least(secs, public.answer_window_seconds()), q.min, q.max) g;
  end if;
  return json_build_object(
    'attempt_id', a.id,
    'status', a.status,
    'guess', a.guess,
    'seconds', secs,
    'score', coalesce(a.score, 0),
    'accuracy', acc,
    'bonus', bon,
    'percentile', case when a.status = 'answered' then r.percentile end,
    'percentile_at_lock', a.percentile,
    'rank', case when a.status = 'answered' then r.player_rank end,
    'players', r.players,
    'final', public.game_today() > a.game_date,
    'question', json_build_object(
      'number', q.number, 'text', q.text, 'unit', q.unit, 'min', q.min, 'max', q.max,
      'answer', q.answer, 'source_name', q.source_name, 'source_url', q.source_url, 'data_year', q.data_year)
  );
end;
$$;

-- "Lock it in". Pass p_guess = null when the clock runs out on the phone.
-- The server decides whether it was in time: locked_at - started_at must be within 15 s + 2 s grace.
create function public.lock_attempt(p_attempt_id uuid, p_guess numeric default null) returns json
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
       set status = 'answered', locked_at = now(), guess = p_guess, score = s.score
     where id = a.id;
    select * into r from public.rank_of(a.id);
    update public.attempts set percentile = r.percentile where id = a.id;
  end if;

  return public.reveal_json(a.id);
end;
$$;

-- Today's reveal, for coming back to the app after playing. Refuses until today's attempt is finished.
create function public.get_reveal() returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  a public.attempts;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  perform public.expire_stale_attempts(uid);
  select * into a from public.attempts
   where user_id = uid and game_date = public.game_today() and status <> 'passed';
  if a.id is null or a.status = 'in_progress' then raise exception 'not_finished'; end if;
  return public.reveal_json(a.id);
end;
$$;

-- ---------------------------------------------------------------------------
-- Function permissions: only the entry points are callable, and only when signed in.
-- ---------------------------------------------------------------------------

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.save_profile(text, boolean),
  public.get_today(),
  public.start_attempt(),
  public.lock_attempt(uuid, numeric),
  public.get_reveal(),
  public.game_today(),
  public.score_guess(numeric, numeric, numeric, numeric, numeric)
to authenticated;
-- New functions shouldn't be callable by clients unless granted on purpose.
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
