create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

create table public.docs (
  collection text not null,
  id         text not null,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);
create unique index docs_users_un_uq on public.docs ((data->>'un')) where collection = 'users' and coalesce(data->>'un','') <> '';
create index docs_chat_ch_at on public.docs ((data->>'ch'), ((data->>'at')::bigint)) where collection = 'chat';
create index docs_members_tok on public.docs ((data->>'tok')) where collection = 'members';
create index docs_hosts_tok on public.docs ((data->>'tok')) where collection = 'hosts';

create table public.meta (key text primary key, val text not null);

create table public.sessions (
  token_hash text primary key,
  data       jsonb not null,
  expires_at timestamptz not null
);
create index sessions_exp on public.sessions (expires_at);

create table public.rate_limits (
  key text primary key,
  n int not null default 0,
  expires_at timestamptz not null
);

create table public.app_secrets (key text primary key, val text not null);

alter table public.docs enable row level security;
alter table public.meta enable row level security;
alter table public.sessions enable row level security;
alter table public.rate_limits enable row level security;
alter table public.app_secrets enable row level security;

revoke all on public.docs, public.meta, public.sessions, public.rate_limits, public.app_secrets from anon, authenticated;

insert into public.meta(key,val) values ('VER','1'),('CV','1'),('REM_ON','0'),('REM_HOUR','17');
insert into public.app_secrets(key,val) values
 ('OWNER_KEY', encode(gen_random_bytes(12),'hex')),
 ('CRON_KEY',  encode(gen_random_bytes(24),'hex'));
