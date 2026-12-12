# DEPLOYMENT_GUIDE — FOXPIPO 0.17.3.3

## انتشار روی GitHub Pages
1. ZIP را استخراج و **محتوای پوشهٔ `FoxPipo_v0.17.3.3`** را روی شاخهٔ main بریزید (فایل‌های `.github` و `android` حفظ شده‌اند).
2. در ریشه: `python3 tools/check.py` باید OK بدهد؛ در صورت امکان `python3 tools/e2e.py`.
3. Commit و Push (فقط با تأیید خودتان).
4. بعد از استقرار یک بار Hard Refresh (نام کش سرویس‌ورکر `foxpipo-v0.17.3.3`).
5. **لینک‌های فوتر:** `content/footer.txt` را با آدرس‌های واقعی پر کنید (`docs/FOOTER.md`).

## بارگذاری ZIP با workflow (`zip-import.yml`)
1. یک‌بار: Settings → Actions → General → Workflow permissions → «Read and write permissions».
2. فایل‌های workflow را یک‌بار دستی در `.github/workflows/` بگذارید (از ZIP نصب نمی‌شوند).
3. ZIP را در `incoming/` آپلود کنید؛ workflow با `check.py` کنترل می‌کند، تگ پشتیبان می‌سازد، جایگزین و کامیت می‌کند. با خطای check هیچ چیز عوض نمی‌شود. **این workflowها روی GitHub واقعی آزمایش نشده‌اند.**
4. بازگشت: تگ `backup/...` در Tags.

## محتوا بدون انتشار کد
مقاله، بنر و `footer.txt` را مستقیم در `content/` آپلود کنید؛ بدون build دیده می‌شوند (`docs/CONTENT.md`).

## اندروید (APK)
`docs/APK.md` و `.github/workflows/android-apk.yml` بدون تغییر ساختاری. APK و آیکن لانچر روی دستگاه واقعی **آزمایش نشده‌اند**.

## حالت توسعه
`?dev` (خاموش: `?dev=0`)، `?dev&fps30=1`، `?dev&q=0..3`، `?fx=old`.
