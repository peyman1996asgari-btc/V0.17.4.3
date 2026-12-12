# گزارش تست — 0.17.4.3

| مجموعه | نتیجه |
|---|---|
| `tools/e2e.py` (مرورگر؛ تست‌های قبلی 0.17.3.3 + بنر/مقاله/فوتر) | **103 از 103** |
| `tools/e2e_stability.py` (دستورالعمل‌های جدید) | **121 از 121** |
| `session-clock/tests/engine.test.js` | **27 از 27** |
| ۲۹ تست فرمول (داخل e2e) | **29 از 29** |
| `tools/check.py` | OK (۶۹ اسکریپت، ۲۲ CSS، بسته‌بندی APK، ۴ فایل سشن، نام سراسری تکراری، content) |
| `tools/lint-globals.js` | OK — نام سراسری تکراری ندارد |

**روش:** Chromium headless (موبایل 390×844 با لمس، دسکتاپ 1280×800)، شبیه‌سازی Capacitor برای حالت اپ، ساخت www مثل APK، سرور HTTP محلی برای PWA/service worker، پاسخ ساختگی برای منابع قیمت (به‌جز تست «قطع اتصال»)، زمان شبیه‌سازی‌شده موتور سشن.

## هیچ تستی موفق اعلام نشده که اجرا نشده باشد. آنچه اجرا نشد:
دستگاه واقعی اندروید/APK، Safari/Firefox، اینترنت واقعی، workflowهای GitHub — جزئیات در `docs/KNOWN_ISSUES.md`.

## تست‌های دستورالعمل سوم (Validation)
| ✅ | prepare-www.js copies everything index.html uses (incl. session-clock) and verifies it |
| ✅ | APK-style www build: no red missing-file banner, all session modules registered, no JS errors |
| ✅ | APK-style www build: Session Clock card works |
| ✅ | ROOT CAUSE reproduced: a build without session-clock/ shows exactly the 4 files in the red message |
| ✅ | check.py (completeness of the 4 session files, packaging, duplicate globals, content) |
| ✅ | lint-globals: no global name defined in two scripts |
| ✅ | session engine unit tests (27) |
| ✅ | native splash.png: logo = ~33% of screen width on a 9:19.5 phone (= PWA splash proportion; was ~44%) |
| ✅ | splash picture fits inside the screen without crop/stretch at 360x640 |
| ✅ | splash picture fits inside the screen without crop/stretch at 390x844 |
| ✅ | splash picture fits inside the screen without crop/stretch at 1024x768 |
| ✅ | splash picture fits inside the screen without crop/stretch at 1280x800 |
| ✅ | header logo has the SAME final size in the browser/PWA and in the app (31.6 x 58) |
| ✅ | no enlargement at first paint (logo <= final width x 1.3 even during the intro animation) |
| ✅ | footer: compact (<200px), no card/frame/background, no logo, no tagline, risk notice kept |

## همهٔ تست‌های e2e_stability
| ✅ | prepare-www.js copies everything index.html uses (incl. session-clock) and verifies it |
| ✅ | APK-style www build: no red missing-file banner, all session modules registered, no JS errors |
| ✅ | APK-style www build: Session Clock card works |
| ✅ | ROOT CAUSE reproduced: a build without session-clock/ shows exactly the 4 files in the red message |
| ✅ | check.py (completeness of the 4 session files, packaging, duplicate globals, content) |
| ✅ | lint-globals: no global name defined in two scripts |
| ✅ | session engine unit tests (27) |
| ✅ | native splash.png: logo = ~33% of screen width on a 9:19.5 phone (= PWA splash proportion; was ~44%) |
| ✅ | splash picture fits inside the screen without crop/stretch at 360x640 |
| ✅ | splash picture fits inside the screen without crop/stretch at 390x844 |
| ✅ | splash picture fits inside the screen without crop/stretch at 1024x768 |
| ✅ | splash picture fits inside the screen without crop/stretch at 1280x800 |
| ✅ | header logo has the SAME final size in the browser/PWA and in the app (31.6 x 58) |
| ✅ | no enlargement at first paint (logo <= final width x 1.3 even during the intro animation) |
| ✅ | New York opens 13:00 UTC in winter and 12:00 UTC in summer (DST follows the city) |
| ✅ | London opens 08:00 UTC in winter and 07:00 UTC in summer |
| ✅ | New York closes at 22:00 UTC (winter) |
| ✅ | countdown to New York is 00:10:00 ten minutes before the open |
| ✅ | status indicators: New York chip lit, countdown switches to the close |
| ✅ | weekend (Saturday noon UTC): no session is open and a countdown to Monday is shown |
| ✅ | Monday early (Sydney/Tokyo side) the week has started: some Asian session is open |
| ✅ | time zone: the card clock follows the chosen zone (NY 07:00 vs Tehran 15:30 at 12:00 UTC) |
| ✅ | Settings page time-zone selector drives the clock/card (one global setting) |
| ✅ | Sessions page follows the app language: fa / en / ar tab labels |
| ✅ | English layout shows NEW YORK (single N: no duplicated letter badge) |
| ✅ | no Persian text left on the Sessions page in English |
| ✅ | Arabic layout is RTL and shows Arabic session names |
| ✅ | Gregorian date in the clock centre follows the time zone (Tehran 8 Dec, New York 7 Dec) and the language |
| ✅ | the date changes when the day changes and shows Gregorian (not Persian calendar) in Persian UI |
| ✅ | no yellow around the centre circle (overlap ring removed, neutral hub stroke) |
| ✅ | economic calendar: infrastructure present but OFF, no markers and no sample news by default |
| ✅ | calendar ON with test events: invalid dropped, 2 markers on the outer ring, colours by importance |
| ✅ | tapping a marker shows title, time, currency and importance |
| ✅ | each importance level can be switched off by the user (saved) |
| ✅ | calendar OFF again: markers disappear |
| ✅ | education cards on the Sessions page with today's London-New York overlap hours |
| ✅ | estimates are labelled as estimates + disclaimer shown |
| ✅ | strip mode 1 ALERTS: New York opens soon + the volume warning, shown in red |
| ✅ | strip mode 3 TIPS: no alert -> educational sentence scrolling |
| ✅ | strip mode 2 NEWS: a real (test) calendar event within the hour is shown, high impact in red |
| ✅ | no flicker/restart: the line is not re-rendered every second (live countdown updates in place) |
| ✅ | no JS errors in the session flows |
| ✅ | every page has exactly ONE "back to home" button |
| ✅ | the text is "بازگشت به صفحهٔ اصلی" everywhere (cube pages no longer say calculator) |
| ✅ | the back button sits at the end of every page (same place) |
| ✅ | browser Back / Android hardware Back walk back through the pages (journal -> lab -> home) |
| ✅ | Forward works too |
| ✅ | Back closes the open menu first and stays on the page |
| ✅ | the back-to-home button always goes to the home page |
| ✅ | page switching does not break history (no JS errors) |
| ✅ | footer: compact (<200px), no card/frame/background, no logo, no tagline, risk notice kept |
| ✅ | footer quick access: rotating menu + about us |
| ✅ | footer "rotating menu": smooth scroll up to the cube menu |
| ✅ | ...and the menu starts spinning by itself (fox clip or turbo spin) |
| ✅ | footer "about us" opens the About page |
| ✅ | social links: managed list shown, unsafe address dropped, new tab + noopener, no fake/empty icons |
| ✅ | no links configured -> no icons at all (nothing fake) |
| ✅ | ONE live-price system: the price bar, the board and the Lab card share one download (<=2 XAU and <=2 BTC requests in 13 s) |
| ✅ | price board sits directly UNDER the rotating menu, above the articles, no overflow |
| ✅ | board shows real (mocked-source) prices, live, with time of last update |
| ✅ | a symbol registered later in the price system appears in the board picker automatically (list is not hard-coded) |
| ✅ | enabled symbol is fetched through the hub and shown |
| ✅ | order can be changed (up/down) and is saved |
| ✅ | a symbol can be switched off |
| ✅ | the selection survives a reload |
| ✅ | change and % are real: 100 -> 101 = +1.00 (+1.00%) |
| ✅ | an OLD price is shown as stale (with its real time), never as live |
| ✅ | no connection: no price is invented, state shows "no data", dots are not green |
| ✅ | picture upload: PNG accepted, shrunk, stored |
| ✅ | picture validation: corrupt file, SVG and >6 MB are refused with a clear message |
| ✅ | every new record gets a UNIQUE, increasing ID (file max is 1 -> 2, 3) |
| ✅ | a duplicate ID is refused (no second record with number 2) |
| ✅ | editing updates the SAME record (same ID, same creation time, no new record) |
| ✅ | editing a file-based article overrides it by number: one article #1 with the new title (no duplicate) |
| ✅ | validation before saving: empty title / short text / bad date / no picture / no summary are all refused, nothing is stored |
| ✅ | double click on save: exactly ONE record is created |
| ✅ | storage failure: clear error message, nothing half-saved |
| ✅ | a backup snapshot is taken before every change |
| ✅ | a backup can be restored (state returns to the snapshot) |
| ✅ | publish / unpublish / delete (soft) / restore all work |
| ✅ | after a reload the published record, its ID (3 = featured) and the order are unchanged (draft #2 stays hidden, #1 in the archive) |
| ✅ | admin entry appears in the menu only after ?admin |
| ✅ | admin PIN: too short refused, a PIN is created, panel opens |
| ✅ | wrong PIN refused, right PIN unlocks again |
| ✅ | saving without a picture is refused with a clear error and the typed text stays |
| ✅ | picture upload shows a preview |
| ✅ | publish from the panel (clicked twice quickly): ONE record, success message |
| ✅ | the new article is the featured card on the home page |
| ✅ | leaving the editor with unsaved text asks first; "stay" keeps the page and the text |
| ✅ | export package is a valid ZIP with content/articles/NN.txt + picture for the published items |
| ✅ | banner management (same store): create + publish adds a slide with the feature's default button; unpublish removes it |
| ✅ | 20 articles: featured = highest ID (20); archive = EXACTLY 12: newest six by ID (19..14) then the six most liked (3,7,5,1,9,10) |
| ✅ | no repeats between the two groups and the featured article is not in the archive |
| ✅ | like: one per article per device (count 0 -> 1 -> back to 0 when removed), saved |
| ✅ | a like changes the "most liked" group (article 8 had 0 likes: now ties with 4 and 2 only by ID, 3 stays first) |
| ✅ | 8 articles: featured 8, archive has just 7 cards (no placeholders, no fake content) |
| ✅ | a polite comment is published at once |
| ✅ | an insulting comment is NOT published: held for admin approval, the user is told |
| ✅ | hidden spam field (bot) -> rejected silently |
| ✅ | too fast (cooldown 15 s) -> refused with a message |
| ✅ | exact duplicate comment refused |
| ✅ | XSS: HTML in a comment is shown as plain text, never executed |
| ✅ | length limits enforced (too short refused) |
| ✅ | moderation queue contains the held comment |
| ✅ | admin approval publishes the held comment |
| ✅ | a comment reported twice goes back to the moderation queue |
| ✅ | word filter: variants/spacing/symbols/repeated letters are caught; normal and polite sentences are NOT blocked |
| ✅ | the banned-word list can be extended by the admin and the new word is enforced |
| ✅ | ...and shortened again |
| ✅ | build: two files with the same number are detected as a DUPLICATE ID error (nothing is silently overwritten) |
| ✅ | build: an incomplete article (short text) is refused, not published |
| ✅ | build: the previous content.js is backed up before it is replaced |
| ✅ | a picture that cannot be displayed makes its item invalid: it is not shown and appears in the diagnostics list |
| ✅ | 12 language changes + 36 page switches + return home: NO new timer and NO new document/window listener |
| ✅ | ...and no JS errors |
| ✅ | a failing module (price bar + session card broken on purpose) is logged and does NOT stop the rest |
| ✅ | ...and navigating to the page of the broken module does not crash the app |
| ✅ | existing user data (journal, settings) is untouched by the new code |
| ✅ | PWA: service worker registered, cache foxpipo-v0.17.4.3 present, manifest valid |
| ✅ | desktop 1280x800: home loads without errors or sideways scroll |
| ✅ | desktop: every page opens without console/runtime errors |

## همهٔ تست‌های e2e
| ✅ | tools/check.py |
| ✅ | boot: no JS errors, version 0.17.4.3 |
| ✅ | all modules registered (no red banner) |
| ✅ | formula tests (previous 29) |
| ✅ | all 12 pages open without JS error |
| ✅ | trade forms only in Lab, none on home |
| ✅ | Lab calculation produces output |
| ✅ | menu cubes built (Lab + Journal + 5 dev pages, doubled) |
| ✅ | dev menu items visible with ?dev |
| ✅ | dev menu items hidden without ?dev |
| ✅ | web: no splash |
| ✅ | light theme removed (no switch, no data-theme, no css rule) |
| ✅ | old saved theme=light is ignored (stays dark) |
| ✅ | ticker shows XAU/USD + BTC (mocked live sources) with green dots |
| ✅ | price bar sits UNDER the menu/logo header (not at the top) |
| ✅ | ticker free message area works |
| ✅ | ticker with failing sources: shows dash + red dot, no crash |
| ✅ | 3D scene removed by default (no stage3d, flag hero3d kept = false) |
| ✅ | ?fx=old: legacy particles + 3D scene + hero blur back |
| ✅ | new mode: no backdrop-filter on hero |
| ✅ | particles ramp up gradually at start (not all at once) |
| ✅ | strong device stays on quality level 0, no changes |
| ✅ | lines per frame stay under the level-0 cap while touching |
| ✅ | particle canvas ignores clicks, no JS errors |
| ✅ | forced quality level 1: fewer particles, lines under cap |
| ✅ | forced quality level 2: fewer particles, lines under cap |
| ✅ | forced quality level 3: fewer particles, lines under cap |
| ✅ | auto quality steps down when frames are slow (20x CPU slowdown) |
| ✅ | hysteresis: no step-up right after recovery (needs a long calm period) |
| ✅ | ?dev&fps30=1: particles draw ~30 fps (screen runs 60) |
| ✅ | fps30 is ignored without ?dev (not default) |
| ✅ | banners: 3 slides from content/, no prev/next buttons, scroll-snap |
| ✅ | banner button: gradient + blue and red halo |
| ✅ | mouse wheel moves to next banner, dots follow |
| ✅ | wheel back goes to previous banner |
| ✅ | scroll / swipe position is followed by dots |
| ✅ | banner 3 button opens the journal |
| ✅ | banner 1 button opens Trading Lab |
| ✅ | banner: picture fully clear on top; title, text and button below it (16:9, no overlay) |
| ✅ | session card is under the price bar: clock, status, 5 session dots, countdown to New York |
| ✅ | Monday 30 min before NY open: no warning yet, countdown ~00:30:00 |
| ✅ | 10 min before NY open: high-volume warning (before) + countdown ~00:10:00 |
| ✅ | NY open (first hour): warning (open) in card + price-bar line, NY chip lit, countdown to close |
| ✅ | after the first hour: warning disappears (card + price bar) |
| ✅ | warning text follows the language (English) |
| ✅ | tap on the card opens the Sessions page (clock module mounted, warning on top) |
| ✅ | session card is hidden on the Sessions page (no duplicate), shown on home |
| ✅ | card is back on the home page after leaving |
| ✅ | leaving the Sessions page unmounts it and the home card keeps ticking |
| ✅ | build-content.py adds new banner + article |
| ✅ | new banner appears with default button «ورود به سشن» |
| ✅ | session banner button opens the sessions page |
| ✅ | new article becomes the latest; the Bitcoin article moves to the archive |
| ✅ | article reader renders heading + bullets |
| ✅ | NO BUILD: new article 05.txt + 05.svg appears (latest) and opens |
| ✅ | NO BUILD: edited text of the existing article shows (archive), picture replaced |
| ✅ | NO BUILD: new banner 06.txt + 06.svg appears with default button «ورود به سشن» |
| ✅ | featured card = HIGHEST ID (A06), not the newest date (A02 has the newest date) |
| ✅ | archive = newest by ID first (A05, A03, A02, 01), draft A04 excluded, featured excluded |
| ✅ | draft article (status=draft) is not shown anywhere and cannot be opened |
| ✅ | featured article is not repeated in the archive; no artificial duplicates (clones aria-hidden only) |
| ✅ | archive: continuous CSS drift (artDrift, linear, infinite) because there are enough cards |
| ✅ | archive moves LEFT -> RIGHT (translateX increases) |
| ✅ | archive: exactly two cards visible per row (each ~half the width) |
| ✅ | loop is seamless: track = two identical halves (animation spans exactly one half) |
| ✅ | click on a moving card opens ITS article |
| ✅ | click on the looped copy also opens the right article (A03) |
| ✅ | touch freezes the drift and the strip becomes a swipeable row |
| ✅ | drift resumes ~2 s after the finger leaves (from where it stopped) |
| ✅ | archive/featured do not overflow the page sideways (390px) |
| ✅ | mobile featured card: image 16:9 and text below it (not over the picture) |
| ✅ | page loads footer.txt once (no repeated requests) |
| ✅ | replacing a picture (same name) gives a NEW address (?v=) so the new picture is shown, not the cached one |
| ✅ | footer: links come from content/footer.txt; empty + unsafe (javascript:) ones are dropped; opens in new tab with noopener |
| ✅ | footer: at the very end of the page; NO logo/brand block; risk notice + small version line present |
| ✅ | footer is visible on other pages too (Lab) |
| ✅ | footer quick link About navigates |
| ✅ | footer: removing a line removes the icon, adding lines adds Discord + X (order = file order) |
| ✅ | footer re-renders in Arabic (RTL) and keeps the links |
| ✅ | footer in English |
| ✅ | no JS errors in the whole 0.17.3.3 articles + footer run |
| ✅ | desktop: hover pauses the archive drift |
| ✅ | desktop: drift continues after the mouse leaves |
| ✅ | keyboard: focusing a card pauses the drift; focus ring is visible |
| ✅ | desktop footer: compact, centred, no sideways overflow |
| ✅ | prefers-reduced-motion: no drift, archive is a normal swipeable row, no looped copies shown |
| ✅ | shipped default footer (empty addresses): footer shows, no social icons, no overflow at 360px |
| ✅ | home: shipped featured article = «ریزش بیت‌کوین و دلایل آن», archive section present |
| ✅ | article opens: image, headings, bullets, back button |
| ✅ | article back button returns home |
| ✅ | language en: banners + articles re-render |
| ✅ | language ar: banners + articles re-render |
| ✅ | logo + PIPO centred and close at 360px |
| ✅ | logo + PIPO centred and close at 390px |
| ✅ | logo + PIPO centred and close at 430px |
| ✅ | logo + PIPO centred and close at 768px |
| ✅ | app: splash shows poster on black first, heavy work waits |
| ✅ | app: clip starts only after it is fully loaded |
| ✅ | app: after the splash, particles + cubes + ticker start |
| ✅ | app: unreachable video -> app is not stuck, enters directly |
| ✅ | app: very slow video -> falls back after ~8 s and enters the app |
| ✅ | single file under file://: boots, banners + article image inlined, no JS error |
| ✅ | install icons + manifest + capacitor background = site background #0A0E1A |
