-- إشعارات الدفع: الاشتراكات وسجلّ الإرسال (لمنع التكرار) + جدولة التذكير الذكي كل 30 دقيقة
create table if not exists public.push_subs (
  endpoint text primary key,
  uid text not null,
  sub jsonb not null,
  prefs jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists push_subs_uid on public.push_subs(uid);
create table if not exists public.push_sent (
  key text primary key,
  at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
alter table public.push_sent enable row level security;
revoke all on public.push_subs, public.push_sent from anon, authenticated;

-- مفاتيح VAPID تُضاف يدويًا في app_secrets (VAPID_PUBLIC / VAPID_PRIVATE) ولا تُحفظ في المستودع.
-- ملاحظة: غيّر معرّف المشروع في الرابط إن نشرت على مشروع آخر.
select cron.schedule('push-smart', '*/30 * * * *', $job$
  select net.http_post(
    url := 'https://bpydstkjjycospnxndoh.supabase.co/functions/v1/api',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := jsonb_build_object('fn','cronPush','args', jsonb_build_array((select val from public.app_secrets where key='CRON_KEY'))),
    timeout_milliseconds := 60000);
$job$);
