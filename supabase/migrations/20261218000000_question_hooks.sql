-- Overshot: optional "hook" line on each question, shown on the reveal under the answer
-- (for example "In an Ipsos study, Americans guessed 22%."). Questions without a good hook leave it null.
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.
-- Run it once, after 20261214000000_stage2_schema.sql and before running seed.sql again.

alter table public.questions add column hook text;

-- Same as in the stage 2 migration, plus 'hook' in the question object.
create or replace function public.reveal_json(p_attempt uuid) returns json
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
      'answer', q.answer, 'source_name', q.source_name, 'source_url', q.source_url, 'data_year', q.data_year,
      'hook', q.hook)
  );
end;
$$;
