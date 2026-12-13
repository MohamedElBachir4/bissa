# BISSA — متجر حقائب نسائية (Next.js + Supabase)

```bash
npm install
cp .env.example .env.local
npm run dev      # http://localhost:3000  (/ar العربية ، /fr الفرنسية)
npm run build && npm start
```

يتطلب Node.js 20.9 أو أحدث.

## ما تحتاجين توفيره

أنشئي مشروعًا مجانيًا على [Supabase](https://supabase.com) ثم:

1. انسخي `Project URL` و `anon public` key إلى `.env.local`.
2. في SQL Editor نفّذي بالترتيب:
   - `supabase/migrations/0001_init.sql`
   - `supabase/seed.sql`
   - `supabase/migrations/0002_grants_and_order_fix.sql`
3. Authentication → أضيفي مستخدم إدارة (البريد + كلمة المرور).
4. انسخي `User UID` ونفّذي:

```sql
insert into public.admin_users (user_id) values ('PASTE-USER-UUID');
```

5. في Database → Replication فعّلي الجدول `orders` إن لم يُضَف تلقائيًا.

لوحة الإدارة: `/admin/login`

لا تضعِ `service_role` في المتصفح أو في Git.

## التعديل

- التواصل والصور الثابتة للصفحة الرئيسية: `lib/data.ts`
- النصوص: `lib/i18n.ts`
- المنتجات الحية بعد الربط: لوحة الإدارة أو جداول Supabase
- صور التجربة الافتراضية: PNG شفاف في bucket `try-on-images`

بدون مفاتيح Supabase يعرض الموقع الكتالوج التجريبي (نفس التصميم الحالي) والطلب يظهر رسالة إعداد القاعدة.

## النشر على Netlify (الخطة المجانية)

1. ارفعي المشروع إلى GitHub.
2. في Netlify: Import from Git → اختاري المستودع.
3. Build command: `npm run build` — Publish: يتكفّل به `@netlify/plugin-nextjs`.
4. Site settings → Environment variables أضيفي:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy. نطاق Netlify المجاني يكفي.

## المسارات

- المتجر: `/ar` `/fr` `/[lang]/collection` `/[lang]/product/[slug]` `/[lang]/checkout`
- التجربة: `/[lang]/try-on/[slug]`
- الإدارة: `/admin`
