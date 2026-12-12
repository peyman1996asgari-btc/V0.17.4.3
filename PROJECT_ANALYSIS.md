# PROJECT_ANALYSIS — FOXPIPO 0.17.3.3

## فناوری
HTML + CSS + JavaScript خالص (بدون فریم‌ورک و بدون build)، ۶۰ اسکریپت و ۲۰ فایل CSS با ترتیب ثابت در `index.html`؛ PWA (`sw.js` شبکه‌اول، کش `foxpipo-v0.17.3.3`)؛ اندروید با Capacitor؛ ابزارهای پایتون (`check.py`، `e2e.py`، `bundle.py`، `build-content.py`). تنها وابستگی خارجی: فونت‌های Google (Vazirmatn، Exo 2). داده فقط در localStorage.

## معماری محتوا
`content/articles|banners/*.txt + عکس` → `js/ui/content-loader.js` (خواندن زنده، بدون build؛ `content.js` پشتیبان آفلاین) → `FP.content` → `hero-banner.js` / `articles.js`. فوتر: `content/footer.txt` → `footer.js` (پیش‌فرض: `config/footer.config.js`).

## علت‌های ریشه‌ای (مسئلهٔ «ذخیره/نمایش عکس و متن»)
1. (0.17.3) محتوا به فایل ساخته‌شده‌ای وابسته بود که workflow باید می‌ساخت و با ZIP-import نصب نمی‌شد → رفع در 0.17.3.2 (خواندن زنده).
2. (0.17.3.3) عکس هم‌نام از کش HTTP نمایش داده می‌شد → رفع با `?v=` از اثرانگشت تازهٔ فایل.
3. سایت رابط ویرایش/آپلود داخلی ندارد (جست‌وجوی `FileReader` / `input[type=file]` نتیجه‌ای نداد)؛ بنابراین موارد «پیش‌نمایش/لغو/دکمهٔ ذخیره» در سند درخواست برای رابط درون‌برنامه‌ای **پیاده‌سازی نشده‌اند**؛ ذخیره‌سازی همان جایگزینی فایل در مخزن است و GitHub خودش عملیات اتمی/بازگشت‌پذیر ارائه می‌دهد. ساخت پنل ویرایش داخل برنامه نیازمند سرور یا توکن GitHub است و طبق قید «بدون سرور/دیتابیس جدید» اضافه نشد.

## ریسک‌ها / وابستگی‌ها
| بخش | فایل‌ها | ریسک |
|---|---|---|
| محاسبات/ژورنال/قیمت (Trading Lab) | `calc-core`، `run`، `form`، `open-trades`، `auto-close`، `price-feed`، `journal*` | زیاد — دست نخورد |
| مقالات | `articles.js`، `articles.css`، `content-loader.js` | کم–متوسط (تست‌شده) |
| فوتر | `footer.js`، `footer.css` | کم (مستقل) |
| سشن‌ها | `session-clock/`، `session-box.js`، `session-alerts.js` | متوسط |
| ذرات/اسپلش/ویدیو | `particles.js`، `splash.js`، `fox-player.js` | متوسط — فقط با دستگاه واقعی سنجیده می‌شود |

## نتیجهٔ تست‌ها
در `TEST_REPORT.md`. موارد نیازمند دستگاه/شبکهٔ واقعی صریحاً «آزمایش‌نشده» نوشته شده‌اند.
