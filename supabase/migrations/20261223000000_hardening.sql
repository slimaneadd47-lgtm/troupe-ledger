-- نسخ احتياطي يومي مع الاحتفاظ بآخر 14 نسخة (بدل أسبوعي × 4)
create or replace function public.take_backup() returns void language plpgsql security definer set search_path = public as $$
begin
  insert into backups(docs) select coalesce(jsonb_agg(jsonb_build_object('c', collection, 'id', id, 'd', data) order by collection, seq), '[]'::jsonb) from docs;
  delete from backups where id not in (select id from backups order by id desc limit 14);
end $$;
revoke all on function public.take_backup() from public, anon, authenticated;
select cron.unschedule('backup-weekly');
select cron.schedule('backup-daily', '0 2 * * *', $job$ select public.take_backup(); $job$);
-- إغلاق وظائف لا يجب أن تُستدعى من الواجهة العامة
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
alter function public.sessions_min_lifetime() set search_path = public, pg_temp;
