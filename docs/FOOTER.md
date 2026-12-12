# فوتر سایت — راهنمای افزودن و حذف لینک‌ها (FOXPIPO 0.17.3.3)

فوتر در انتهای **همهٔ صفحه‌ها** نمایش داده می‌شود: برند و معرفی «دستیار ترید»، دسترسی سریع (خانه، آزمایشگاه معاملات، سشن‌ها، ژورنال، درباره)، آیکن‌های شبکه‌های اجتماعی، هشدار ریسک، حق نشر، توسعه‌دهنده و نسخه. سه زبان (`ft_*`)، تیره، هماهنگ با برند (آبی/مرجانی)، موبایل تک‌ستونه و دسکتاپ سه‌ستونه.

## افزودن و حذف لینک — بدون کد
فایل `content/footer.txt` را ویرایش و آپلود کنید (بدون build؛ هنگام باز شدن سایت خوانده می‌شود):
```
telegram  = https://t.me/آیدی_شما
instagram = https://instagram.com/آیدی_شما
x         = https://x.com/آیدی_شما
discord   = https://discord.gg/کد_دعوت
website   = https://example.com
```
- **افزودن:** یک خط جدید `نام = آدرس`. ترتیب آیکن‌ها = ترتیب خطوط.
- **حذف:** خط را پاک کنید یا آدرسش را خالی بگذارید.
- نام‌های دارای آیکن: `telegram instagram x discord youtube tiktok whatsapp github linkedin email website`. نام دیگر هم کار می‌کند (آیکن لینک عمومی، نام = برچسب).
- فقط `https://`، `http://` و `mailto:` پذیرفته می‌شود؛ بقیه (مثل `javascript:`) نادیده گرفته می‌شود.
- لینک‌ها در تب جدید و با `rel="noopener noreferrer"` باز می‌شوند.
- اگر `footer.txt` خوانده شود، لیست پیش‌فرض را **کامل جایگزین** می‌کند.

**وضعیت فعلی:** آدرس‌های واقعی هنوز داده نشده‌اند؛ فایل ارسالی آدرس خالی دارد و تا پر نشود هیچ آیکنی دیده نمی‌شود (بقیهٔ فوتر نمایش داده می‌شود).

## لیست پیش‌فرض داخل کد
`config/footer.config.js → FP.config.footer.links` (فرمول `{id:'telegram', url:'...'}`) وقتی استفاده می‌شود که `content/footer.txt` نباشد یا خوانده نشود (مثلاً `file://` و فایل تکی `dist/FOXPIPO.single.html`). `enabled:false` فوتر را کامل خاموش می‌کند.

## نکات فنی
- فایل‌ها: `js/ui/footer.js`، `css/footer.css`، `config/footer.config.js`، `content/footer.txt`؛ ترتیب بارگذاری: `footer.config.js` بعد از `sessions.config.js`، `footer.js` بعد از `session-box.js` و قبل از `boot.js`.
- عنصر `<footer id="footer">` از قبل در `index.html` بود؛ شناسه عوض نشده است.
- فایل با `fetch(... {cache:'no-store'})` یک بار هنگام شروع (بعد از اسپلش) خوانده می‌شود.
- متن‌ها: کلیدهای `ft_tag ft_pages ft_follow ft_risk ft_rights` در هر سه فایل زبان.
- آیکن جدید: یک مسیر SVG ۲۴×۲۴ به شیء `P` در `footer.js` اضافه کنید (و نام نمایشی در `NAME`).
