# خریطهٔ ماژول‌ها و وابستگی‌ها (تولید خودکار — `node tools/lint-globals.js --md docs/MODULES.md`)

ترتیب = ترتیب واقعی اسکریپت‌ها در `index.html`. «نام‌های سراسری» = توابع/متغیرهای سطح بالایی که فایل تعریف می‌کند. «وابسته به» = فایل‌های دیگری که نام‌هایشان استفاده می‌شود. «استفادهٔ پیش‌رو» = نامی از اسکریپتِ **بعدی**؛ فقط داخل تابعی که بعد از بوت اجرا می‌شود بی‌خطر است (در بوت و با try/catch و ثبت خطا اجرا می‌شود).

| # | فایل | نام‌های سراسری | وابسته به | استفادهٔ پیش‌رو |
|---|---|---|---|---|
| 1 | `js/core/fp.js` | `FP` `mountView` | `utils.js` `i18n.js` | f ← js/core/utils.js<br>t ← js/i18n/i18n.js |
| 2 | `config/app.config.js` | — | `fp.js` `utils.js` `form.js` | $ ← js/core/utils.js<br>lab ← js/logic/form.js |
| 3 | `config/fox.config.js` | — | `fp.js` | — |
| 4 | `js/core/utils.js` | `$` `esc` `tf` `FA` `normNum` `num` `f` | `fp.js` `i18n.js` | t ← js/i18n/i18n.js |
| 5 | `js/core/icons.js` | `ICONS` `ic` `icn` `paintIcons` | `fp.js` `utils.js` | — |
| 6 | `js/i18n/i18n.js` | `LANGS` `registerLang` `lang` `t` `isRtl` `pick3` `setLang` `toggleLang` `renderLangChips` | `fp.js` `utils.js` `storage.js` `look.js` | sv ← js/core/storage.js<br>saveSettings ← js/core/storage.js<br>applyLang ← js/ui/look.js |
| 7 | `config/sessions.config.js` | — | `fp.js` | — |
| 8 | `config/sessions.education.js` | — | `fp.js` | — |
| 9 | `config/footer.config.js` | — | `fp.js` | — |
| 10 | `js/i18n/lang.fa.js` | — | `fp.js` `i18n.js` | — |
| 11 | `js/i18n/lang.en.js` | — | `fp.js` `i18n.js` | — |
| 12 | `js/i18n/lang.ar.js` | `AR_BANNERS` `AR_HERO` | `fp.js` `i18n.js` | — |
| 13 | `views/calc.view.js` | — | `fp.js` | — |
| 14 | `views/lab.view.js` | — | `fp.js` `icons.js` | — |
| 15 | `views/dev.view.js` | — | `fp.js` | — |
| 16 | `views/settings.view.js` | — | `fp.js` `icons.js` | — |
| 17 | `views/broker.view.js` | — | `fp.js` `icons.js` | — |
| 18 | `views/journal.view.js` | — | `fp.js` `icons.js` | — |
| 19 | `views/about.view.js` | — | `fp.js` `icons.js` | — |
| 20 | `views/articles.view.js` | — | `fp.js` | — |
| 21 | `views/admin.view.js` | — | `fp.js` | — |
| 22 | `js/logic/calc-core.js` | `calcTrade` | `fp.js` | — |
| 23 | `js/logic/form.js` | `DEF_CS` `S` `lab` `CARD_IC` `card` `byKey` `LIVEPX_HTML` `syncSegs` `initSegs` `chips` | `fp.js` `utils.js` `icons.js` `storage.js` `auto-close.js` | saveSettings ← js/core/storage.js<br>run ← js/logic/auto-close.js |
| 24 | `js/core/storage.js` | `sv` `ld` `FIELDS` `DEF` `applyDefaults` `collect` `saveSettings` `loadSettings` `flash` | `fp.js` `utils.js` `i18n.js` `settings.js` | e2m ← js/pages/settings.js |
| 25 | `js/data/hero-art.js` | `HERO_ART` | `fp.js` | — |
| 26 | `content/content.js` | — | `fp.js` | — |
| 27 | `js/ui/hero-banner.js` | `BANNERS` `bannerList` `BN` `bannerSrc` `bannerIndex` `reducedMotion` `bannerSmooth` `bannerIsPaused` `updateBannerHint` `syncDots` `renderBanner` `goBanner` …(+4) | `fp.js` `utils.js` `i18n.js` `lang.ar.js` `hero-art.js` `router.js` | VIEWS ← js/core/router.js<br>show ← js/core/router.js |
| 28 | `config/moderation.config.js` | — | `fp.js` | — |
| 29 | `js/ui/cms-store.js` | — | `fp.js` `utils.js` `i18n.js` | — |
| 30 | `js/ui/cms-social.js` | — | `fp.js` `utils.js` `i18n.js` `run.js` | last ← js/logic/run.js |
| 31 | `js/ui/articles.js` | `ART_LOOP_MIN` `artPublished` `artLikes` `artList` `artHome` `artText` `artDate` `artImgSrc` `artHtml` `artCard` `renderArticles` `socialHtml` …(+2) | `fp.js` `utils.js` `i18n.js` `router.js` `auto-close.js` | show ← js/core/router.js<br>toast ← js/logic/auto-close.js |
| 32 | `js/ui/content-loader.js` | — | `fp.js` `utils.js` `hero-banner.js` `articles.js` | — |
| 33 | `js/ui/admin.js` | `renderAdminEntry` | `fp.js` `utils.js` `i18n.js` `storage.js` `hero-banner.js` `articles.js` `router.js` `footer.js` | show ← js/core/router.js<br>renderFooter ← js/ui/footer.js |
| 34 | `js/ui/look.js` | `applyLang` | `fp.js` `utils.js` `icons.js` `i18n.js` `hero-banner.js` `articles.js` `admin.js` `look-controls.js` `price-feed.js` `price-board.js` `session-box.js` `footer.js` `auto-close.js` `journal.js` `coming-soon.js` | syncLook ← js/ui/look-controls.js<br>refreshGoldStatus ← js/logic/price-feed.js<br>renderPriceBoard ← js/ui/price-board.js<br>renderSessionBox ← js/ui/session-box.js<br>renderFooter ← js/ui/footer.js<br>run ← js/logic/auto-close.js |
| 35 | `js/pages/dev-pages.js` | `DEVV` `renderDev` `playReaction` | `fp.js` `utils.js` `icons.js` `i18n.js` `fox-player.js` | FoxPlayer ← js/effects/fox-player.js |
| 36 | `js/pages/sessions-page.js` | — | `fp.js` `utils.js` `i18n.js` `session-box.js` | SBX ← js/ui/session-box.js |
| 37 | `js/core/router.js` | `VIEWS` `CURV` `showView` `show` `ensureBackBar` `openMenu` `closeMenu` | `fp.js` `utils.js` `i18n.js` `dev-pages.js` `journal.js` `page-fox.js` `tests.js` | renderJournal ← js/pages/journal.js<br>pageFox ← js/effects/page-fox.js<br>tests ← js/tests/tests.js |
| 38 | `js/effects/fox-player.js` | `FoxPlayer` | `fp.js` `utils.js` | — |
| 39 | `js/effects/menu-cubes.js` | `MQ` `buildMenuCubes` `initMenuEffects` | `fp.js` `utils.js` `icons.js` `i18n.js` `hero-banner.js` `dev-pages.js` `router.js` `fox-player.js` `auto-close.js` `run.js` | toast ← js/logic/auto-close.js<br>last ← js/logic/run.js |
| 40 | `js/ui/look-controls.js` | `syncLook` | `fp.js` `utils.js` `i18n.js` `router.js` | — |
| 41 | `js/pages/settings.js` | `prevAcc` `e2m` | `fp.js` `utils.js` `i18n.js` `form.js` `storage.js` `look.js` `auto-close.js` `journal.js` | run ← js/logic/auto-close.js<br>syncInitialBalance ← js/pages/journal.js |
| 42 | `js/logic/price-feed.js` | `GOLD_API` `GOLD_MAX_AGE` `goldFeedTimer` `goldStatusKey` `setGoldStatus` `refreshGoldStatus` `pxUsableNow` `liveTicks` `pushTick` `goldSpotQuote` `fetchGoldPrice` `updateGoldFeed` | `fp.js` `utils.js` `i18n.js` `storage.js` `auto-close.js` `journal-chart.js` | autoCloseCheck ← js/logic/auto-close.js<br>run ← js/logic/auto-close.js<br>jcRange ← js/pages/journal-chart.js<br>renderJChart ← js/pages/journal-chart.js |
| 43 | `js/ui/price-card.js` | `lpPrev` `pxState` `updateLivePx` | `fp.js` `utils.js` `i18n.js` `form.js` `price-feed.js` `auto-close.js` | run ← js/logic/auto-close.js |
| 44 | `js/logic/price-hub.js` | — | `fp.js` `utils.js` `price-feed.js` | — |
| 45 | `js/ui/price-board.js` | `PBD` `initPriceBoard` `renderPriceBoard` | `fp.js` `utils.js` `i18n.js` `form.js` | — |
| 46 | `js/ui/ticker.js` | `TKR` `initTicker` | `fp.js` `utils.js` | — |
| 47 | `session-clock/src/session-defaults.js` | — | `fp.js` | — |
| 48 | `session-clock/src/session-engine.js` | — | `fp.js` `utils.js` `i18n.js` `run.js` | last ← js/logic/run.js |
| 49 | `session-clock/src/session-render.js` | — | `fp.js` `utils.js` `i18n.js` `form.js` `router.js` | — |
| 50 | `session-clock/src/session-adapters.js` | — | `fp.js` `utils.js` | — |
| 51 | `js/ui/session-alerts.js` | — | `fp.js` `i18n.js` | — |
| 52 | `js/ui/session-ticker.js` | — | `fp.js` `utils.js` `i18n.js` | — |
| 53 | `js/ui/session-box.js` | `SBX` `initSessionBox` `renderSessionBox` | `fp.js` `utils.js` `i18n.js` `router.js` | — |
| 54 | `js/ui/footer.js` | `renderFooter` | `fp.js` `utils.js` `i18n.js` `router.js` | — |
| 55 | `js/logic/open-trades.js` | `openTrades` `saveOpen` `openPL` `moneyU` `renderOpenTrade` `updateOpenUi` `closeOpenTrade` `startTrade` | `fp.js` `utils.js` `icons.js` `i18n.js` `form.js` `storage.js` `hero-banner.js` `settings.js` `price-feed.js` `auto-close.js` `run.js` | run ← js/logic/auto-close.js<br>runCore ← js/logic/run.js |
| 56 | `js/logic/auto-close.js` | `levelHit` `toast` `autoRecord` `logAuto` `autoCloseCheck` `run` | `fp.js` `utils.js` `i18n.js` `price-feed.js` `price-card.js` `open-trades.js` `run.js` `journal.js` `journal-chart.js` | runCore ← js/logic/run.js<br>journalStorageError ← js/pages/journal.js<br>localDateString ← js/pages/journal.js<br>localTimeString ← js/pages/journal.js<br>jLoad ← js/pages/journal.js<br>jStore ← js/pages/journal.js |
| 57 | `js/logic/run.js` | `last` `runCore` | `fp.js` `utils.js` `i18n.js` `calc-core.js` `form.js` `settings.js` `journal.js` `journal-chart.js` | dailyRiskSettings ← js/pages/journal.js<br>journalNumber ← js/pages/journal.js<br>jLoad ← js/pages/journal.js<br>dailyRiskSnapshot ← js/pages/journal-chart.js |
| 58 | `js/pages/journal.js` | `journalStorageError` `localDateString` `localTimeString` `DAILY_RISK_KEY` `DAILY_RISK_DEFAULTS` `dailyRiskSettings` `journalNumber` `normalizeJournalRecord` `acctBalanceUSD` `syncInitialBalance` `jLoad` `jStore` …(+5) | `fp.js` `utils.js` `i18n.js` `journal-list.js` `journal-chart.js` | jGroupsHtml ← js/pages/journal-list.js<br>renderJChart ← js/pages/journal-chart.js<br>plHint ← js/pages/journal-chart.js<br>renderDailyRiskSummary ← js/pages/journal-chart.js |
| 59 | `js/pages/journal-list.js` | `jOpenState` `dayShift` `jItemHtml` `jGroupsHtml` | `fp.js` `utils.js` `icons.js` `i18n.js` `journal.js` | — |
| 60 | `js/pages/journal-chart.js` | `jcRange` `JC_DAYS` `jcBuild` `renderLiveTicks` `renderJChart` `beginJournalEdit` `resetJournalForm` `updateJournalResult` `journalId` `localTradeTimestamp` `plAuto` `csNow` …(+15) | `fp.js` `utils.js` `i18n.js` `form.js` `storage.js` `router.js` `price-feed.js` `open-trades.js` `auto-close.js` `run.js` `journal.js` | — |
| 61 | `js/pages/coming-soon.js` | `renderComingSoon` | `fp.js` `utils.js` `i18n.js` | — |
| 62 | `js/effects/hero3d.js` | `initHero3D` | `fp.js` `utils.js` `hero-banner.js` `run.js` | — |
| 63 | `js/effects/particles-legacy.js` | `initParticlesLegacy` | `fp.js` `utils.js` `i18n.js` `auto-close.js` | — |
| 64 | `js/effects/particles.js` | `initParticles` | `fp.js` `utils.js` `i18n.js` `auto-close.js` `particles-legacy.js` | — |
| 65 | `js/effects/page-fox.js` | `pageFox` | `fp.js` `utils.js` `fox-player.js` | — |
| 66 | `js/effects/splash.js` | `fpSplashOver` `initSplash` | `fp.js` `utils.js` `form.js` `hero-banner.js` | — |
| 67 | `js/tests/tests.js` | `tests` | `fp.js` `utils.js` `calc-core.js` `open-trades.js` `auto-close.js` `journal-chart.js` | — |
| 68 | `js/core/pwa.js` | — | `fp.js` `utils.js` | — |
| 69 | `js/core/boot.js` | `fpCheckModules` | `fp.js` `utils.js` `icons.js` `i18n.js` `form.js` `storage.js` `hero-banner.js` `articles.js` `look.js` `router.js` `menu-cubes.js` `settings.js` `price-feed.js` `price-board.js` `ticker.js` `session-box.js` `footer.js` `auto-close.js` `journal.js` `journal-chart.js` `hero3d.js` `particles.js` `splash.js` | — |
