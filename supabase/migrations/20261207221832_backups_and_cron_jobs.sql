create table if not exists public.backups (
  id bigserial primary key,
  taken_at timestamptz not null default now(),
  docs jsonb not null
);
alter table public.backups enable row level security;
revoke all on public.backups from anon, authenticated;

create or replace function public.take_backup() returns void language plpgsql security definer set search_path = public as $$
begin
  insert into backups(docs) select coalesce(jsonb_agg(jsonb_build_object('c', collection, 'id', id, 'd', data) order by collection, seq), '[]'::jsonb) from docs;
  delete from backups where id not in (select id from backups order by id desc limit 4);
end $$;
revoke all on function public.take_backup() from public, anon, authenticated;

-- NOTE: replace the project ref in the URL below if you deploy to another project.
select cron.schedule('remind-hourly', '0 * * * *', $job$
  select net.http_post(
    url := 'https://bpydstkjjycospnxndoh.supabase.co/functions/v1/api',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := jsonb_build_object('fn','cronRemind','args', jsonb_build_array((select val from public.app_secrets where key='CRON_KEY'))),
    timeout_milliseconds := 120000);
$job$);
select cron.schedule('cleanup-daily', '30 3 * * *', $job$
  delete from public.sessions where expires_at < now();
  delete from public.rate_limits where expires_at < now();
$job$);
select cron.schedule('backup-weekly', '0 2 * * 5', $job$ select public.take_backup(); $job$);
