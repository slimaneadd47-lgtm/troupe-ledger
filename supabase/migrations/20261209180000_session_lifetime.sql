-- Keep users signed in for 30 days (until they press logout). Mirrors TOKEN_TTL in the edge function.
create or replace function public.sessions_min_lifetime() returns trigger language plpgsql as $$
begin
  new.expires_at := greatest(new.expires_at, now() + interval '30 days');
  return new;
end $$;
create trigger sessions_min_lifetime before insert on public.sessions
  for each row execute function public.sessions_min_lifetime();
