-- AI Voter Desk: activity log and data deletion for super admins.
-- Run AFTER setup_review_desk.sql (or 002-004): Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to run more than once.
--
--  * activity_log: who did what on the Review Desk. Written only by the database itself (triggers and
--    functions below) and by the server-side Team function; nobody can write or edit it from a browser.
--    Only super admins can read it.
--  * purge_old_data(): super admins delete question logs and ratings (and optionally resolved flags)
--    older than a date. Each deletion is logged.

create table if not exists public.activity_log (
  id           bigint generated always as identity primary key,
  at           timestamptz not null default now(),
  actor_id     uuid,
  actor_email  text,
  action       text not null,
  target       text,
  details      jsonb
);
alter table public.activity_log enable row level security;
revoke all on public.activity_log from anon, authenticated;
grant select on public.activity_log to authenticated;
create index if not exists activity_log_at_idx on public.activity_log (at desc);

drop policy if exists "super admins read activity" on public.activity_log;
create policy "super admins read activity"
  on public.activity_log for select
  to authenticated
  using (public.is_super_admin());

-- Every change to a flag's status or resolution is logged automatically.
create or replace function public.log_flag_triage()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (new.status is distinct from old.status) or (new.resolution is distinct from old.resolution) then
    insert into public.activity_log (actor_id, actor_email, action, target, details)
    values (auth.uid(),
            (select r.email from public.reviewers r where r.user_id = auth.uid()),
            'flag_triaged', new.id,
            jsonb_build_object('from', old.status, 'to', new.status, 'resolution', new.resolution,
                               'question', left(new.question, 120)));
  end if;
  return new;
end;
$$;
revoke all on function public.log_flag_triage() from public, anon, authenticated;

drop trigger if exists flags_triage_log on public.flags;
create trigger flags_triage_log
  after update on public.flags
  for each row execute function public.log_flag_triage();

-- Delete old data (super admins only). Keeps at least the last day so nothing in progress is lost.
create or replace function public.purge_old_data(p_before timestamptz, p_include_resolved_flags boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  q  integer := 0;
  f  integer := 0;
  fl integer := 0;
begin
  if not public.is_super_admin() then
    raise exception 'Only super admins can delete data' using errcode = '42501';
  end if;
  if p_before is null or p_before > now() - interval '1 day' then
    raise exception 'Choose a date at least one day in the past' using errcode = '22023';
  end if;
  delete from public.questions where created_at < p_before;
  get diagnostics q = row_count;
  delete from public.feedback where created_at < p_before;
  get diagnostics f = row_count;
  if p_include_resolved_flags then
    delete from public.flags where created_at < p_before and status in ('resolved', 'wont_fix');
    get diagnostics fl = row_count;
  end if;
  insert into public.activity_log (actor_id, actor_email, action, target, details)
  values (auth.uid(),
          (select r.email from public.reviewers r where r.user_id = auth.uid()),
          'data_purged', 'older than ' || to_char(p_before, 'YYYY-MM-DD'),
          jsonb_build_object('questions', q, 'feedback', f, 'flags', fl));
  return jsonb_build_object('questions', q, 'feedback', f, 'flags', fl);
end;
$$;
revoke all on function public.purge_old_data(timestamptz, boolean) from public, anon;
grant execute on function public.purge_old_data(timestamptz, boolean) to authenticated;
