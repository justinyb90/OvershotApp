-- One row per answer. No names, emails, IP addresses, locations or exact times.
-- `play` is a random id for one play-through on one device, so a player's arrows can be read together.
create table if not exists answers (
  play text not null,
  round text not null,
  arrow integer not null,             -- 0 = the yes/no question, 1 and up = the arrows in order
  status text not null,               -- hit | late | left ('hit' for the yes/no)
  guess real,                         -- yes/no: 1 = yes, 0 = no. null when no arrow was shot
  seconds real,                       -- time taken, arrows only
  replay integer not null default 0,  -- 1 = "Play again" on the same device, so the player had seen the numbers
  day text not null default (date('now')),
  primary key (play, arrow)
) without rowid;
create index if not exists answers_by_round on answers (round, arrow, replay);
