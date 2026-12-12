/* FOXPIPO Session Clock — defaults (config, presets, behaviour texts)
   file: src/session-defaults.js   No DOM, no dependencies. Edit sessions / texts here or pass a partial config to mount()/updateConfig(). */
(function (root) {
  'use strict';
  var FS = root.FoxSession = root.FoxSession || {};
  FS.VERSION = '0.17.3.1';

  function B(all, gold, crypto) { return { all: all, gold: gold, crypto: crypto }; }

  FS.defaults = {
    timezone: 'Asia/Tehran',          // display timezone (IANA). Tehran = GMT+3:30
    marketFocus: 'all',               // 'all' | 'gold' | 'crypto'
    warnMinutes: [15, 5],             // "approach" events before an open / close
    persist: true,                    // keep timezone / focus / rules in localStorage
    storageKey: 'foxsession_prefs',
    rules: { enabled: false, allowedSessions: [], avoidFirstMinutes: 0, avoidLastMinutes: 0 },
    zones: [
      { tz: 'Asia/Tehran', label: 'تهران' }, { tz: 'UTC', label: 'UTC' }, { tz: 'Asia/Dubai', label: 'دبی' },
      { tz: 'Europe/Istanbul', label: 'استانبول' }, { tz: 'Europe/London', label: 'لندن' },
      { tz: 'Europe/Berlin', label: 'فرانکفورت' }, { tz: 'America/New_York', label: 'نیویورک' },
      { tz: 'Asia/Tokyo', label: 'توکیو' }, { tz: 'Australia/Sydney', label: 'سیدنی' }
    ],
    liquidityLabels: ['بازار بسته', 'خیلی کم', 'کم', 'متوسط', 'بالا', 'بسیار بالا'],
    /* Hours are LOCAL exchange hours in the session's own timezone, so daylight saving is handled automatically.
       weekdays = local weekdays (0=Sun..6=Sat) on which the session STARTS. */
    sessions: [
      { id: 'sydney', code: 'SYD', badge: 'S', name: { fa: 'سیدنی', en: 'Sydney' }, tz: 'Australia/Sydney', start: '08:00', end: '17:00',
        weekdays: [1, 2, 3, 4, 5], color: '#22D3EE', liquidity: 1,
        behavior: B('شروع روز بازار؛ نقدشوندگی کم و حرکت‌ها معمولاً آرام است.',
                    'طلا معمولاً در محدوده‌ای باریک می‌ماند؛ فرصت‌های سریع محدود است.',
                    'کریپتو ۲۴/۷ است؛ حجم کم و حرکت‌ها اغلب به گپ آخر هفته یا اخبار آسیا وابسته است.') },
      { id: 'tokyo', code: 'TYO', badge: 'T', name: { fa: 'توکیو', en: 'Tokyo' }, tz: 'Asia/Tokyo', start: '09:00', end: '18:00',
        weekdays: [1, 2, 3, 4, 5], color: '#8B6CFF', liquidity: 2,
        behavior: B('سشن آسیا؛ بیشتر حالت رنج و تثبیت قیمت.',
                    'رنج آسیا شکل می‌گیرد؛ بالا و پایین رنج برای لندن مرجع می‌شود.',
                    'حجم آسیایی بالا می‌رود؛ حرکت‌ها اغلب روان‌تر از ساعات بسیار خلوت است.') },
      { id: 'frankfurt', code: 'FRA', badge: 'F', name: { fa: 'فرانکفورت', en: 'Frankfurt' }, tz: 'Europe/Berlin', start: '08:00', end: '17:00',
        weekdays: [1, 2, 3, 4, 5], color: '#4B8DFF', liquidity: 3,
        behavior: B('آغاز فعالیت اروپا؛ حجم و نوسان بالا می‌رود.',
                    'احتمال شکست رنج آسیا و جمع‌آوری نقدینگی بالای/پایین رنج.',
                    'با باز شدن اروپا حجم کریپتو هم معمولاً بیشتر می‌شود.') },
      { id: 'london', code: 'LON', badge: 'L', name: { fa: 'لندن', en: 'London' }, tz: 'Europe/London', start: '08:00', end: '17:00',
        weekdays: [1, 2, 3, 4, 5], color: '#20C997', liquidity: 4,
        behavior: B('بزرگ‌ترین مرکز بازار فارکس؛ نقدشوندگی بالا.',
                    'بیشترین حرکت‌های روزانه طلا اغلب در همین سشن شکل می‌گیرد؛ شکست یا فیک‌اوت از رنج آسیا.',
                    'حجم کریپتو در ساعات اروپا معمولاً بالاتر از شب آسیاست.') },
      { id: 'newyork', code: 'NYC', badge: 'N', name: { fa: 'نیویورک', en: 'New York' }, tz: 'America/New_York', start: '08:00', end: '17:00',
        weekdays: [1, 2, 3, 4, 5], color: '#FF5A7A', liquidity: 4,
        behavior: B('بازار آمریکا؛ اخبار مهم آمریکایی نوسان ایجاد می‌کند.',
                    'ادامهٔ روند یا برگشت پس از لندن؛ داده‌های اقتصادی آمریکا نوسان شدید می‌دهد.',
                    'دقایق باز شدن بورس آمریکا و اخبار آن می‌تواند حجم و نوسان کریپتو را بالا ببرد.') }
    ],
    overlapNotes: {
      'london+newyork': B('پرنوسان‌ترین و پرنقدشوندگی‌ترین بازه روز.', 'معمولاً قوی‌ترین حرکت‌های طلا؛ مراقب دقایق اخبار آمریکا باشید.', 'حجم و نوسان معمولاً بالاست.'),
      'default': B('هم‌پوشانی چند سشن؛ نقدشوندگی بالاتر از حالت تکی.', 'نقدشوندگی و نوسان طلا معمولاً بالاتر می‌رود.', 'حجم معمولاً بیشتر می‌شود.')
    }
  };

  /* Preset that reproduces fixed-UTC session hours (same hours as the reference app screenshot, no daylight saving):
     engine.updateConfig(FoxSession.presets.utcFixed) */
  FS.presets = {
    utcFixed: { sessions: [
      { id: 'sydney',    tz: 'UTC', start: '22:00', end: '07:00', weekdays: [0, 1, 2, 3, 4] },
      { id: 'tokyo',     tz: 'UTC', start: '00:00', end: '09:00', weekdays: [1, 2, 3, 4, 5] },
      { id: 'frankfurt', tz: 'UTC', start: '07:00', end: '16:00', weekdays: [1, 2, 3, 4, 5] },
      { id: 'london',    tz: 'UTC', start: '08:00', end: '17:00', weekdays: [1, 2, 3, 4, 5] },
      { id: 'newyork',   tz: 'UTC', start: '13:00', end: '22:00', weekdays: [1, 2, 3, 4, 5] }
    ] }
  };

  /* ============ v0.17.4.3 — language layer (fa / en / ar) ============
     The module has NO language of its own any more: the host app calls FoxSession.setLang(lang) (FOXPIPO does it from its global language switch)
     and every text below follows it. Standalone (demo.html) it stays Persian unless you call setLang. A language that lacks a key falls back to fa. */
  FS.lang = 'fa';
  FS.setLang = function (l) { FS.lang = (l === 'en' || l === 'ar') ? l : 'fa'; };
  FS.dict = {
    fa: {
      tab_clock: 'ساعت', tab_tl: 'خط زمانی', aria_clock: 'ساعت ۲۴ ساعتهٔ سشن‌های معاملاتی', aria_tz: 'منطقهٔ زمانی', aria_focus: 'نمای بازار', aria_tl: 'خط زمانی ۲۴ ساعته',
      f_all: 'همهٔ بازارها', f_gold: 'طلا XAU/USD', f_crypto: 'کریپتو',
      note: 'ساعت‌ها بر اساس ساعات جلسهٔ فارکس‌اند (نه ساعات بورس) و توضیحات رفتاری کلی‌اند؛ توصیهٔ معاملاتی نیستند.',
      rule_title: 'قانون سشن من', rule_first: 'پرهیز از دقایق اول سشن', rule_last: 'پرهیز از دقایق آخر سشن', min_n: '{n} دقیقه', off: 'خاموش',
      rule_hint: 'اگر هیچ سشنی انتخاب نشود، همهٔ سشن‌ها مجازند.', rule_off: 'قانون سشن خاموش است', rule_off2: 'قانون سشن فعال نیست',
      open_n: 'جلسه‌های باز: {n} · {names}', closed: 'بازار بسته است', sep: '، ',
      next_close: 'بعدی: {name} {t} دیگر بسته می‌شود', next_open: 'بعدی: {name} {t} دیگر باز می‌شود',
      ov_label: 'همپوشانی لندن + نیویورک', ev_open: '{name} باز می‌شود', ev_close: '{name} بسته می‌شود', liq: 'نقدشوندگی', liq_n: 'نقدشوندگی: {label}', ov_h: 'همپوشانی {names}',
      st_open: 'باز', st_closed: 'بسته', closes_in: 'بسته می‌شود در {t}', opens_in: 'باز می‌شود در {t}', left: 'دیگر',
      r_closed: 'هیچ سشنی باز نیست', r_notallowed: 'سشن فعال جزو سشن‌های مجاز شما نیست', r_early: 'دقایق ابتدایی سشن {name} (طبق قانون شما)', r_late: 'دقایق پایانی سشن {name} (طبق قانون شما)', r_ok: 'طبق قانون شما مجاز است',
      t_open: 'باز', t_market: 'بازار', t_closed: 'بسته', t_overlap: 'همپوشانی',
      u_s: 'ث', u_h: 'س', u_m: 'د', imp_high: 'اهمیت: بسیار مهم (قرمز)', imp_medhigh: 'اهمیت: مهم (نارنجی)', imp_med: 'اهمیت: متوسط (زرد)'
    },
    en: {
      tab_clock: 'Clock', tab_tl: 'Timeline', aria_clock: '24-hour trading sessions clock', aria_tz: 'Time zone', aria_focus: 'Market view', aria_tl: '24-hour timeline',
      f_all: 'All markets', f_gold: 'Gold XAU/USD', f_crypto: 'Crypto',
      note: 'Hours follow forex session hours (not stock exchange hours); behaviour notes are general and are not trading advice.',
      rule_title: 'My session rule', rule_first: 'Avoid the first minutes of a session', rule_last: 'Avoid the last minutes of a session', min_n: '{n} min', off: 'Off',
      rule_hint: 'If no session is selected, all sessions are allowed.', rule_off: 'Session rule is off', rule_off2: 'Session rule is not active',
      open_n: 'Open sessions: {n} · {names}', closed: 'Market closed', sep: ', ',
      next_close: 'Next: {name} closes in {t}', next_open: 'Next: {name} opens in {t}',
      ov_label: 'London + New York overlap', ev_open: '{name} opens', ev_close: '{name} closes', liq: 'Liquidity', liq_n: 'Liquidity: {label}', ov_h: 'Overlap {names}',
      st_open: 'Open', st_closed: 'Closed', closes_in: 'Closes in {t}', opens_in: 'Opens in {t}', left: 'left',
      r_closed: 'No session is open', r_notallowed: 'The active session is not one of your allowed sessions', r_early: 'First minutes of the {name} session (your rule)', r_late: 'Last minutes of the {name} session (your rule)', r_ok: 'Allowed by your rule',
      t_open: 'Open', t_market: 'Market', t_closed: 'Closed', t_overlap: 'Overlap',
      u_s: 's', u_h: 'h', u_m: 'm', imp_high: 'Impact: high (red)', imp_medhigh: 'Impact: important (orange)', imp_med: 'Impact: medium (yellow)'
    },
    ar: {
      tab_clock: 'الساعة', tab_tl: 'الجدول الزمني', aria_clock: 'ساعة جلسات التداول على مدار 24 ساعة', aria_tz: 'المنطقة الزمنية', aria_focus: 'عرض السوق', aria_tl: 'جدول زمني لمدة 24 ساعة',
      f_all: 'كل الأسواق', f_gold: 'الذهب XAU/USD', f_crypto: 'العملات الرقمية',
      note: 'الساعات حسب جلسات الفوركس (وليس ساعات البورصة)، وملاحظات السلوك عامة وليست نصيحة تداول.',
      rule_title: 'قاعدة جلساتي', rule_first: 'تجنّب الدقائق الأولى من الجلسة', rule_last: 'تجنّب الدقائق الأخيرة من الجلسة', min_n: '{n} دقيقة', off: 'متوقف',
      rule_hint: 'إذا لم تُختر أي جلسة فكل الجلسات مسموحة.', rule_off: 'قاعدة الجلسات متوقفة', rule_off2: 'قاعدة الجلسات غير مفعّلة',
      open_n: 'الجلسات المفتوحة: {n} · {names}', closed: 'السوق مغلق', sep: '، ',
      next_close: 'التالي: تُغلق {name} بعد {t}', next_open: 'التالي: تُفتح {name} بعد {t}',
      ov_label: 'تداخل لندن + نيويورك', ev_open: 'تُفتح {name}', ev_close: 'تُغلق {name}', liq: 'السيولة', liq_n: 'السيولة: {label}', ov_h: 'تداخل {names}',
      st_open: 'مفتوحة', st_closed: 'مغلقة', closes_in: 'تُغلق بعد {t}', opens_in: 'تُفتح بعد {t}', left: 'متبقية',
      r_closed: 'لا توجد جلسة مفتوحة', r_notallowed: 'الجلسة النشطة ليست من جلساتك المسموحة', r_early: 'الدقائق الأولى من جلسة {name} (حسب قاعدتك)', r_late: 'الدقائق الأخيرة من جلسة {name} (حسب قاعدتك)', r_ok: 'مسموح حسب قاعدتك',
      t_open: 'مفتوح', t_market: 'السوق', t_closed: 'مغلق', t_overlap: 'تداخل',
      u_s: 'ث', u_h: 'س', u_m: 'د', imp_high: 'الأهمية: عالية (أحمر)', imp_medhigh: 'الأهمية: مهمة (برتقالي)', imp_med: 'الأهمية: متوسطة (أصفر)'
    }
  };
  FS.t = function (k, v) {
    var d = FS.dict[FS.lang] || FS.dict.fa, s = d[k] != null ? d[k] : (FS.dict.fa[k] != null ? FS.dict.fa[k] : k);
    return v ? s.replace(/\{(\w+)\}/g, function (m, x) { return v[x] != null ? v[x] : m; }) : s;
  };
  /* content texts (session names, behaviour notes, overlap notes, liquidity words, zone names) for en / ar; fa stays in FS.defaults */
  FS.texts = {
    en: {
      names: { sydney: 'SYDNEY', tokyo: 'TOKYO', frankfurt: 'FRANKFURT', london: 'LONDON', newyork: 'NEW YORK' },
      liq: ['Market closed', 'Very low', 'Low', 'Medium', 'High', 'Very high'],
      zones: { 'Asia/Tehran': 'Tehran', 'UTC': 'UTC', 'Asia/Dubai': 'Dubai', 'Europe/Istanbul': 'Istanbul', 'Europe/London': 'London', 'Europe/Berlin': 'Frankfurt', 'America/New_York': 'New York', 'Asia/Tokyo': 'Tokyo', 'Australia/Sydney': 'Sydney' },
      behavior: {
        sydney: ['The market day begins; liquidity is low and moves are usually calm.', 'Gold usually stays in a narrow range; quick opportunities are limited.', 'Crypto trades 24/7; volume is low and moves often depend on weekend gaps or Asian news.'],
        tokyo: ['Asian session; mostly range and consolidation.', 'The Asian range forms; its high and low become references for London.', 'Asian volume rises; moves are often smoother than in the very quiet hours.'],
        frankfurt: ['European activity starts; volume and volatility rise.', 'Possible break of the Asian range and liquidity sweeps above/below it.', 'Crypto volume usually rises as Europe opens.'],
        london: ['The largest forex centre; high liquidity.', 'Gold\'s biggest daily moves often form in this session; breaks or fakeouts of the Asian range.', 'Crypto volume in European hours is usually higher than during the Asian night.'],
        newyork: ['US market; major US news creates volatility.', 'Trend continuation or reversal after London; US economic data can cause sharp moves.', 'The US stock open and its news can lift crypto volume and volatility.']
      },
      overlap: {
        'london+newyork': ['The most volatile and most liquid part of the day.', 'Usually the strongest gold moves; watch the minutes around US news.', 'Volume and volatility are usually high.'],
        'default': ['Several sessions overlap; liquidity is higher than with a single session.', 'Gold liquidity and volatility usually rise.', 'Volume usually increases.']
      }
    },
    ar: {
      names: { sydney: 'سيدني', tokyo: 'طوكيو', frankfurt: 'فرانكفورت', london: 'لندن', newyork: 'نيويورك' },
      liq: ['السوق مغلق', 'منخفضة جداً', 'منخفضة', 'متوسطة', 'عالية', 'عالية جداً'],
      zones: { 'Asia/Tehran': 'طهران', 'UTC': 'UTC', 'Asia/Dubai': 'دبي', 'Europe/Istanbul': 'إسطنبول', 'Europe/London': 'لندن', 'Europe/Berlin': 'فرانكفورت', 'America/New_York': 'نيويورك', 'Asia/Tokyo': 'طوكيو', 'Australia/Sydney': 'سيدني' },
      behavior: {
        sydney: ['بداية يوم السوق؛ السيولة منخفضة والحركة هادئة عادةً.', 'يبقى الذهب عادةً في نطاق ضيق؛ فرص التداول السريع محدودة.', 'العملات الرقمية تتداول 24/7؛ الحجم منخفض وتعتمد الحركة غالباً على فجوات نهاية الأسبوع أو أخبار آسيا.'],
        tokyo: ['جلسة آسيا؛ غالباً نطاق وتماسك للسعر.', 'يتشكل نطاق آسيا؛ وتصبح قمته وقاعه مرجعاً للندن.', 'يرتفع حجم آسيا؛ والحركة غالباً أكثر سلاسة من الساعات الهادئة جداً.'],
        frankfurt: ['بداية نشاط أوروبا؛ يرتفع الحجم والتذبذب.', 'احتمال كسر نطاق آسيا وجمع السيولة فوقه/تحته.', 'يرتفع حجم العملات الرقمية عادةً مع افتتاح أوروبا.'],
        london: ['أكبر مركز لسوق الفوركس؛ سيولة عالية.', 'أكبر تحركات الذهب اليومية تتشكل غالباً في هذه الجلسة؛ كسر أو كسر كاذب لنطاق آسيا.', 'حجم العملات الرقمية في ساعات أوروبا أعلى عادةً من ليل آسيا.'],
        newyork: ['السوق الأمريكي؛ الأخبار الأمريكية المهمة تخلق التذبذب.', 'استمرار الاتجاه أو انعكاسه بعد لندن؛ البيانات الاقتصادية الأمريكية قد تسبب تحركات حادة.', 'افتتاح الأسهم الأمريكية وأخباره قد يرفع حجم وتذبذب العملات الرقمية.']
      },
      overlap: {
        'london+newyork': ['أكثر فترات اليوم تذبذباً وسيولة.', 'عادةً أقوى تحركات الذهب؛ انتبه لدقائق الأخبار الأمريكية.', 'الحجم والتذبذب مرتفعان عادةً.'],
        'default': ['تداخل عدة جلسات؛ السيولة أعلى من الجلسة المنفردة.', 'ترتفع سيولة الذهب وتذبذبه عادةً.', 'يزداد الحجم عادةً.']
      }
    }
  };

  /* ============ v0.17.4.3 — economic-calendar INFRASTRUCTURE (no data, no markers until a real calendar is connected) ============
     FoxSession.calendar.setEvents([{id,title,at:<UTC ms>,currency:'USD',impact:'high'|'medhigh'|'med'}])  +  FoxSession.calendar.setEnabled(true)
     Markers are drawn on the outermost ring (where the hour numbers are) at the event hour in the chosen time zone; tap = title, time, currency, impact.
     Impact colours: high = red, medhigh = orange, med = yellow. Each level can be switched on/off by the user (saved). Invalid events are dropped. */
  FS.calendar = {
    enabled: false, version: 0, events: [], levels: { high: true, medhigh: true, med: true }, _key: 'foxsession_cal_levels',
    _bump: function () { this.version++; },
    setEnabled: function (v) { this.enabled = !!v; this._bump(); },
    setEvents: function (list) {
      var ok = []; (Array.isArray(list) ? list : []).forEach(function (e) { if (e && typeof e.title === 'string' && e.title && isFinite(e.at) && ['high', 'medhigh', 'med'].indexOf(e.impact) >= 0) ok.push({ id: e.id != null ? String(e.id) : e.title + e.at, title: e.title, at: +e.at, currency: String(e.currency || ''), impact: e.impact }); });
      this.events = ok; this._bump(); return ok.length;
    },
    setLevel: function (lv, on) { if (lv in this.levels) { this.levels[lv] = !!on; try { localStorage.setItem(this._key, JSON.stringify(this.levels)); } catch (e) {} this._bump(); } },
    load: function () { try { var l = JSON.parse(localStorage.getItem(this._key) || 'null'); if (l) { for (var k in this.levels) if (k in l) this.levels[k] = !!l[k]; } } catch (e) {} }
  };
  FS.calendar.load();
  var FOCUS = { all: 0, gold: 1, crypto: 2 };
  FS.nm = function (name, id) { if (FS.lang === 'en' && FS.texts.en.names[id]) return FS.texts.en.names[id]; if (FS.lang === 'ar' && FS.texts.ar.names[id]) return FS.texts.ar.names[id]; return (name && (name.fa || name.en)) || id; };
  FS.beh = function (id, focus, orig) { var T = FS.texts[FS.lang]; return (T && T.behavior[id]) ? T.behavior[id][FOCUS[focus] || 0] : orig; };
  FS.ovn = function (key, focus, orig) { var T = FS.texts[FS.lang]; if (!T) return orig; var o = T.overlap[key] || T.overlap['default']; return o[FOCUS[focus] || 0]; };
  FS.liqLabel = function (n, orig) { var T = FS.texts[FS.lang]; return T ? T.liq[n] : orig; };
  FS.zoneLabel = function (tz, orig) { var T = FS.texts[FS.lang]; return (T && T.zones[tz]) || orig; };
})(typeof globalThis !== 'undefined' ? globalThis : this);
/* FOXPIPO integration: register with the module loader (no-op when the module runs standalone, e.g. demo.html) */
if (typeof FP !== 'undefined' && FP.mod) FP.mod('session-clock/src/session-defaults.js');
