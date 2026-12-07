# وضعیت انتشار وب‌سایت دبیرستان فرزانگان شهرقدس

## تغییرات این نسخه
- نشان رسمی سمپاد که کاربر ارسال کرده است در `public/sampad-logo.webp` قرار گرفت.
- هدر و فوتر ابتدا لوگوی قابل‌تنظیم بارگذاری‌شده از Supabase را نشان می‌دهند و در حالت پیش‌فرض از لوگوی رسمی محلی استفاده می‌کنند.
- favicon نیز به فایل لوگوی رسمی تغییر داده شد.
- هر سه پادکست و فایل‌های صوتی MP3 آن‌ها در `public/audio/` حفظ شدند.

## وضعیت GitHub و Deploy
در اتصال GitHub فعلی، حساب دارای دسترسی به مخزن عمومی `tavallaeib-creator/HydroLab` است و ابزار موجود عملیات ساخت مخزن جدید را ارائه نمی‌کند. از آنجا که `HydroLab` مقصد نامرتبطی است، هیچ تغییری در آن ثبت نشده است.

در این نشست نیز پروژه Supabase، متغیرهای محیطی واقعی، و دسترسی انتشار از یک مخزن اختصاصی موجود نیست. بنابراین آدرس عمومی سایت و QR نهایی انتشار هنوز قابل تولید/تأیید نیستند. تولید QR با یک آدرس حدسی انجام نشده است.

## مراحل موردنیاز برای انتشار
۱. در GitHub یک مخزن اختصاصی با نام `farzanegan-podcast` بسازید.
۲. محتویات این پوشه را در شاخه `main` مخزن push کنید.
۳. مخزن را در Vercel import کنید؛ Framework را روی Vite، دستور Build را روی `npm run build` و Output Directory را روی `dist` قرار دهید.
۴. متغیرهای `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY` را فقط از تنظیمات پروژه Supabase به Vercel اضافه کنید.
۵. اسکریپت `supabase/schema.sql` را در SQL Editor اجرا و مدیر مجاز را طبق راهنمای README ایجاد کنید.
۶. بعد از Build موفق، دامنه `*.vercel.app` را بازبینی کنید؛ سپس QR باید به همان URL واقعی و تأییدشده اشاره کند.

نمونه push پس از ساخت مخزن خالی:

```bash
git init
git add .
git commit -m "Prepare Farzanegan podcast website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/farzanegan-podcast.git
git push -u origin main
```
