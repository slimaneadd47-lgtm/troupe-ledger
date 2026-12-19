-- سجل العمليات: من فعل ماذا ومتى
create table if not exists public.audit (
  id bigint generated always as identity primary key,
  ts timestamptz not null default now(),
  uid text not null,
  name text not null default '',
  act text not null,
  col text not null default '',
  did text not null default '',
  label text not null default ''
);
create index if not exists audit_ts_idx on public.audit (ts desc);
alter table public.audit enable row level security;
