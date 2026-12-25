-- Quiz scores, one row per finished game. Run once, after 001_cloud_schema.sql.
-- played_at is the app's own millisecond stamp; with the game it identifies a
-- game, so sending the same one twice cannot make a duplicate.
create table if not exists public.quiz_scores (
  user_id     uuid        not null references auth.users (id) on delete cascade,
  game        text        not null check (char_length(game) between 1 and 40),
  played_at   bigint      not null,
  score       integer     not null,
  correct     integer     not null,
  total       integer     not null,
  name        text        not null default 'Player' check (char_length(name) <= 40),
  created_at  timestamptz not null default now(),
  primary key (user_id, game, played_at)
);

alter table public.quiz_scores enable row level security;

drop policy if exists own_rows on public.quiz_scores;
create policy own_rows on public.quiz_scores for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.quiz_scores from anon;
grant select, insert, update, delete on public.quiz_scores to authenticated;
