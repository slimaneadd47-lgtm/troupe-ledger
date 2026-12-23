# دفتر الفرقة — Troupe Ledger (Supabase + Cloudflare Pages)

```
web/        الواجهة (ملف واحد) + owner.html لأدوات المالك  → GitHub Pages
supabase/   الجداول (migrations) + دالة api (Edge Function)
archive/    apps-script-export.gs (مؤرشف) لتصدير البيانات من Google Sheets
docs/       دليل الانتقال
```

## الإعداد
1. أنشئ مستودعًا على GitHub وادفع هذا المجلد.
2. في المستودع: Settings → Pages → Source = Deploy from a branch → `gh-pages` → `/ (root)`. (المستودع الخاص يحتاج خطة مدفوعة؛ المجاني يتطلب مستودعًا عامًا. لا أسرار في الكود: المفتاح في config.js عام بطبيعته.) اختياري: السر `SUPABASE_ACCESS_TOKEN` لنشر الدالة تلقائيًا.
3. مشروع Supabase `grmygcnksqcuwwqnwkre` منشور مسبقًا (الجداول + الدالة + المهام المجدولة). لمشروع جديد: غيّر المعرّف في `config.toml` و`deploy.yml` و`web/config.js` ومهمة cron، ثم `supabase db push`.
4. بعد أول دفع إلى `main` يظهر الرابط في تبويب Actions: `https://<user>.github.io/<repo>/` (وافتح `/owner.html` للاستيراد).
5. `OWNER_KEY` موجود في Supabase → Table Editor → `app_secrets`. غيّره بعد الانتقال.

التفاصيل: `archive/CUTOVER.md`.
