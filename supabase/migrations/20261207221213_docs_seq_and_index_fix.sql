alter table public.docs add column seq bigserial;
drop index if exists public.docs_chat_ch_at;
create index docs_chat_ch on public.docs ((data->>'ch')) where collection = 'chat';
create index docs_coll_seq on public.docs (collection, seq);
