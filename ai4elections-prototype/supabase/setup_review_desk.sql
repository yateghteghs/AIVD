-- AI Voter Desk: Review Desk setup (dashboards, team roles, languages). Paste all of this into
-- Supabase -> SQL Editor -> New query, then click Run. Safe to run more than once.

-- AI Voter Desk: reviewer dashboard, anonymous question log, answer feedback.
-- Run AFTER schema.sql: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to run more than once.
--
-- Security model
--   * The public app (anon key) can only INSERT into questions, feedback and flags.
--     It can never read, change or delete anything.
--   * Reviewers sign in on /admin with an emailed link. A signed-in user can read
--     and triage data only if their account is listed in public.reviewers.
--   * Nothing here stores names, accounts, phone numbers or IP addresses of voters.

-- ---------------------------------------------------------------------------
-- Reviewers (who may use the dashboard)
-- ---------------------------------------------------------------------------
create table if not exists public.reviewers (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  email     text not null,
  added_at  timestamptz not null default now()
);
alter table public.reviewers enable row level security;
revoke all on public.reviewers from anon, authenticated;
grant select on public.reviewers to authenticated;

-- security definer so policies can check membership without exposing the table
create or replace function public.is_reviewer()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.reviewers r where r.user_id = auth.uid());
$$;
revoke all on function public.is_reviewer() from public;
grant execute on function public.is_reviewer() to anon, authenticated;

drop policy if exists "reviewers see themselves" on public.reviewers;
create policy "reviewers see themselves"
  on public.reviewers for select
  to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Anonymous question log
-- ---------------------------------------------------------------------------
create table if not exists public.questions (
  id          uuid primary key,
  created_at  timestamptz not null default now(),
  question    text not null,
  lang        text,
  type        text,
  basis       text,
  reason      text,
  citations   jsonb,
  corpus      text
);
alter table public.questions enable row level security;

drop policy if exists "public can log questions" on public.questions;
create policy "public can log questions"
  on public.questions for insert
  to anon
  with check (
    char_length(question) between 1 and 600
    and lang in ('en', 'pcm')
    and type in ('answer', 'not_covered', 'refused')
    and (basis is null or basis in ('act', 'guidance'))
    and (citations is null or jsonb_array_length(citations) <= 10)
  );

drop policy if exists "reviewers read questions" on public.questions;
create policy "reviewers read questions"
  on public.questions for select
  to authenticated
  using (public.is_reviewer());

revoke all on public.questions from anon, authenticated;
grant insert on public.questions to anon;
grant select on public.questions to authenticated;
create index if not exists questions_created_at_idx on public.questions (created_at desc);

-- ---------------------------------------------------------------------------
-- Thumbs up / down on answers
-- ---------------------------------------------------------------------------
create table if not exists public.feedback (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  question_id  uuid,               -- matches questions.id when the question was logged
  rating       smallint not null,
  question     text,
  lang         text,
  type         text
);
alter table public.feedback enable row level security;

drop policy if exists "public can rate answers" on public.feedback;
create policy "public can rate answers"
  on public.feedback for insert
  to anon
  with check (
    rating in (-1, 1)
    and char_length(coalesce(question, '')) <= 600
    and (lang is null or lang in ('en', 'pcm'))
    and (type is null or type in ('answer', 'not_covered', 'refused'))
  );

drop policy if exists "reviewers read feedback" on public.feedback;
create policy "reviewers read feedback"
  on public.feedback for select
  to authenticated
  using (public.is_reviewer());

revoke all on public.feedback from anon, authenticated;
grant insert on public.feedback to anon;
grant select on public.feedback to authenticated;
create index if not exists feedback_created_at_idx on public.feedback (created_at desc);

-- ---------------------------------------------------------------------------
-- Flags: reviewers can read and triage
-- ---------------------------------------------------------------------------
alter table public.flags add column if not exists reviewed_at timestamptz;

drop policy if exists "reviewers read flags" on public.flags;
create policy "reviewers read flags"
  on public.flags for select
  to authenticated
  using (public.is_reviewer());

drop policy if exists "reviewers triage flags" on public.flags;
create policy "reviewers triage flags"
  on public.flags for update
  to authenticated
  using (public.is_reviewer())
  with check (public.is_reviewer() and status in ('open', 'resolved', 'wont_fix', 'needs_test'));

revoke all on public.flags from authenticated;
grant select on public.flags to authenticated;
-- reviewers may change only the triage columns, never what the voter submitted
grant update (status, reviewer, resolution, reviewed_at) on public.flags to authenticated;

-- ---------------------------------------------------------------------------
-- Adding a reviewer (run after inviting them in Authentication -> Users):
--   insert into public.reviewers (user_id, email)
--   select id, email from auth.users where email = 'reviewer@example.org'
--   on conflict do nothing;
-- ---------------------------------------------------------------------------

-- AI Voter Desk: roles for the Review Desk team (reviewer / super admin).
-- Run AFTER 002_dashboard.sql: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to run more than once.
--
-- Super admins manage the team from the Review Desk's Team panel. That panel talks
-- to a Vercel server function (/api/team), which holds the Supabase secret key on
-- the server; browsers never see it.

alter table public.reviewers add column if not exists role text not null default 'reviewer';
alter table public.reviewers drop constraint if exists reviewers_role_check;
alter table public.reviewers add constraint reviewers_role_check check (role in ('reviewer', 'super_admin'));
alter table public.reviewers add column if not exists invited_by text;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.reviewers r where r.user_id = auth.uid() and r.role = 'super_admin');
$$;
revoke all on function public.is_super_admin() from public;
grant execute on function public.is_super_admin() to authenticated;

-- Used only by the server function (secret key) to find an existing account by email.
create or replace function public.user_id_by_email(p_email text)
returns uuid
language sql
stable
security definer
set search_path = public, auth
as $$
  select id from auth.users where lower(email) = lower(p_email) limit 1;
$$;
revoke all on function public.user_id_by_email(text) from public;
revoke all on function public.user_id_by_email(text) from anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.user_id_by_email(text) to service_role';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Make yourself the first super admin (once), with your own email:
--   update public.reviewers set role = 'super_admin' where email = 'you@example.com';
-- ---------------------------------------------------------------------------

-- AI Voter Desk: accept questions, ratings and flags in Yoruba, Igbo, Hausa and Tiv.
-- Run AFTER 003_team.sql: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to run more than once. Without it, logging in those languages is rejected.

drop policy if exists "public can log questions" on public.questions;
create policy "public can log questions"
  on public.questions for insert
  to anon
  with check (
    char_length(question) between 1 and 600
    and lang in ('en', 'pcm', 'yo', 'ig', 'ha', 'tiv')
    and type in ('answer', 'not_covered', 'refused')
    and (basis is null or basis in ('act', 'guidance'))
    and (citations is null or jsonb_array_length(citations) <= 10)
  );

drop policy if exists "public can rate answers" on public.feedback;
create policy "public can rate answers"
  on public.feedback for insert
  to anon
  with check (
    rating in (-1, 1)
    and char_length(coalesce(question, '')) <= 600
    and (lang is null or lang in ('en', 'pcm', 'yo', 'ig', 'ha', 'tiv'))
    and (type is null or type in ('answer', 'not_covered', 'refused'))
  );

drop policy if exists "public can submit flags" on public.flags;
create policy "public can submit flags"
  on public.flags for insert
  to anon
  with check (
    status = 'open'
    and reviewer is null
    and resolution is null
    and char_length(question) between 1 and 600
    and char_length(coalesce(note, '')) <= 1000
    and char_length(coalesce(answer, '')) <= 4000
    and lang in ('en', 'pcm', 'yo', 'ig', 'ha', 'tiv')
    and type in ('answer', 'not_covered', 'refused')
  );
