# FOXPIPO v0.17.4.3

**فاکس‌پیپو — دستیار ترید شما.** قیمت زندهٔ طلا (XAU/USD) و بیت‌کوین، ساعت و وضعیت سشن‌های معاملاتی با هشدار حجم نیویورک، آزمایشگاه معاملات (Trading Lab)، ژورنال معاملاتی و مقالات آموزشی؛ فارسی (پیش‌فرض)، English، العربية. · توسعه‌دهنده: bitpey

همهٔ اطلاعات کاربر فقط روی دستگاه خودش (localStorage) ذخیره می‌شود؛ چیزی به سرور فرستاده نمی‌شود.

## اجرا (سه راه)
1. **فایل تکی:** `dist/FOXPIPO.single.html` را مستقیم باز کنید (ویدیوهای روباه و خواندن زندهٔ `content/` و `footer.txt` در این حالت کار نمی‌کنند؛ نسخهٔ داخلی محتوا نمایش داده می‌شود).
2. **روی کامپیوتر با سرور:** در همین پوشه `python3 -m http.server 8000` و باز کردن `http://localhost:8000`.
3. **انتشار:** همهٔ فایل‌ها (به‌جز `dist/` و `tools/` اگر نمی‌خواهید) در ریشهٔ GitHub Pages؛ برای اندروید: `docs/APK.md`.

## نقشهٔ پوشه‌ها
| مسیر | موضوع |
|---|---|
| `index.html` | پوسته و **ترتیب** اسکریپت/CSS (ترتیب مهم است) |
| `config/app.config.js` | نسخه، حالت‌ها (`FP.mode`)، کلیدهای روشن/خاموش، قابلیت‌های بنر |
| `config/fox.config.js` · `config/sessions.config.js` · `config/footer.config.js` | تنظیم اسپلش/ویدیوها · متن و بازهٔ هشدار سشن‌ها · **پیش‌فرض لینک‌های فوتر** |
| `content/banners/` · `content/articles/` | بنرها و مقالات (فایل بگذارید، کد لازم نیست) — `docs/CONTENT.md` |
| `content/footer.txt` | **لینک‌های شبکه‌های اجتماعی فوتر** (افزودن/حذف با یک خط) — `docs/FOOTER.md` |
| `css/` · `views/` | استایل (رنگ فقط از `theme.css`) · HTML هر صفحه |
| `js/core` · `js/logic` · `js/pages` · `js/ui` · `js/effects` · `js/i18n` | هسته · محاسبات · صفحه‌ها · اجزای رابط · جلوه‌ها · زبان‌ها |
| `session-clock/` | ماژول مستقل ساعت و داشبورد سشن‌ها (+ ۲۷ تست) |
| `tools/` | `check.py`، `e2e.py`، `bundle.py`، `build-content.py`، `prepare-www.js` |
| `docs/` | مستندات کامل (فهرست پایین) |

## قانون‌های مهم
- هر اسکریپت در پایان `FP.mod('مسیر')` دارد؛ فایل ناقص = نوار قرمز با نام فایل.
- شناسه‌های HTML را بدون ضرورت عوض نکنید؛ متن فقط از فایل‌های زبان (هر کلید در **هر سه** زبان)؛ رنگ فقط از `css/theme.css`.
- منطق محاسبات (`js/logic/calc-core.js`) و کلیدهای ذخیره‌سازی (`bitpey_*`) فقط همراه تست/مهاجرت.
- قبل از انتشار: `python3 tools/build-content.py` · `python3 tools/bundle.py` · `python3 tools/check.py --write` · `python3 tools/check.py` · `python3 tools/e2e.py`.

## جدید در 0.17.3.3
- **کارت شاخص مقاله** همیشه جدیدترین مقالهٔ منتشرشده بر اساس تاریخ واقعی (`date=`) است؛ پیش‌نویس (`status=draft`) هرگز نمایش داده نمی‌شود.
- **آرشیو مقالات** با کارت‌های کوچک (دو کارت در هر ردیف) که از چپ به راست پیوسته حرکت می‌کنند؛ Hover/Focus = توقف، لمس = سوایپ، `prefers-reduced-motion` رعایت می‌شود.
- **رفع نمایش نشدن عکس جایگزین‌شده** (کش HTTP برای فایل هم‌نام).
- **فوتر حرفه‌ای** با لینک‌های Telegram / Instagram / X / Discord (قابل افزودن و حذف از `content/footer.txt`).
- مستندات کامل بازنویسی شد؛ سایت و مستندات «دستیار ترید» معرفی می‌شوند.

## فهرست مستندات
`docs/CHANGELOG.md` تاریخچهٔ کامل · `docs/CONTENT.md` بنر/مقاله · `docs/FOOTER.md` فوتر · `docs/ARCHITECTURE.md` · `docs/SESSIONS.md` · `docs/LANGUAGES.md` · `docs/APK.md` · `docs/ADDING-VIDEOS.md` · `docs/DEPLOYMENT_GUIDE.md` · `docs/DESIGN_SPEC.md` · `docs/PROJECT_ANALYSIS.md` · `docs/FILE_CHANGES.md` · `docs/TEST_REPORT.md` · `docs/FOXPIPO_v0_17_3_3_Documentation.pdf` (مستند فنی یکپارچه).


## 0.17.4.3 — راهنمای سریع
- ریشهٔ خطای «فایل‌های session-clock گم‌شده» در APK رفع شد؛ `docs/CHANGELOG.md`.
- پنل مدیریت: `?admin` (روی همان دستگاه)؛ محتوا: `docs/CONTENT.md`؛ سشن‌ها: `docs/SESSIONS.md`؛ قیمت: `docs/PRICES.md`؛ ماژول‌ها: `docs/MODULES.md`؛ **محدودیت‌ها: `docs/KNOWN_ISSUES.md`**؛ پیگیری: `docs/PROGRESS.md`.
- تست: `python3 tools/check.py`، `python3 tools/e2e.py`، `python3 tools/e2e_stability.py`، `node tools/lint-globals.js`.
