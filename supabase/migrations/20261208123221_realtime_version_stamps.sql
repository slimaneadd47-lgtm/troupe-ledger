grant select on public.meta to anon;
create policy "anon_read_change_stamps" on public.meta for select to anon using (key in ('VER','CV'));
alter publication supabase_realtime add table public.meta;
