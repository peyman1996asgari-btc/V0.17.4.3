/* FOXPIPO v0.17.4.3 — educational bank for the trading sessions (cards on the Sessions page + sentences in the home ticker)
   file: config/sessions.education.js   Edit / add items here, nothing else needs to change. Languages: fa / en / ar (missing language -> fa).
   cat: 'volume' | 'behavior' | 'tips'.   est:true  = the number is an ESTIMATE (shown with "≈ / estimated").
   HONESTY NOTE: the percentages below come from the project brief and are commonly quoted estimates. Before presenting them as statistics, check the
   source and the period (e.g. BIS Triennial Survey) and put it in `source`. Session hours follow daylight saving (the engine computes them from the
   local exchange hours), so UTC hours in the texts are given for winter and summer. */
FP.config.sessionsEdu={
  disclaimer:{
    fa:'اعداد و درصدها تخمینی و رایج‌اند، نه آمار قطعی؛ پیش از استناد منبع و دورهٔ آماری را بررسی کنید. این متن‌ها آموزشی‌اند و توصیهٔ معاملاتی نیستند.',
    en:'Numbers and percentages are commonly quoted estimates, not exact statistics; check the source and period before relying on them. These texts are educational, not trading advice.',
    ar:'الأرقام والنسب تقديرية شائعة وليست إحصاءات قطعية؛ راجع المصدر والفترة قبل الاعتماد عليها. هذه النصوص تعليمية وليست نصيحة تداول.'
  },
  groups:{
    volume:{fa:'حجم و نقدشوندگی',en:'Volume and liquidity',ar:'الحجم والسيولة'},
    behavior:{fa:'رفتار هر سشن',en:'How each session behaves',ar:'سلوك كل جلسة'},
    tips:{fa:'نکات کاربردی',en:'Practical notes',ar:'ملاحظات عملية'}
  },
  items:[
    {id:'v1',cat:'volume',est:true,source:'',fa:'لندن بزرگ‌ترین مرکز معاملات فارکس جهان است و حدود ۳۸ تا ۴۳ درصد از حجم معاملات جهانی را شامل می‌شود (برآورد).',en:'London is the world\'s largest forex trading centre, with roughly 38–43% of global volume (estimate).',ar:'لندن أكبر مركز لتداول الفوركس في العالم، بنحو 38–43% من الحجم العالمي (تقدير).'},
    {id:'v2',cat:'volume',est:true,source:'',fa:'نیویورک دومین مرکز بزرگ است و حدود ۱۷ تا ۱۹ درصد از حجم جهانی را در اختیار دارد (برآورد).',en:'New York is the second largest centre, with roughly 17–19% of global volume (estimate).',ar:'نيويورك ثاني أكبر مركز، بنحو 17–19% من الحجم العالمي (تقدير).'},
    {id:'v3',cat:'volume',est:true,source:'',fa:'همپوشانی لندن و نیویورک (حدود ۱۳:۰۰–۱۷:۰۰ UTC در زمستان و ۱۲:۰۰–۱۶:۰۰ UTC در تابستان) با وجود سهم زمانی محدود، حدود ۳۷ درصد از حجم روزانهٔ جفت‌ارزهای اصلی را شامل می‌شود (برآورد).',en:'The London–New York overlap (about 13:00–17:00 UTC in winter, 12:00–16:00 UTC in summer) carries roughly 37% of daily major-pair volume despite its short length (estimate).',ar:'يحمل تداخل لندن ونيويورك (نحو 13:00–17:00 UTC شتاءً و12:00–16:00 UTC صيفاً) قرابة 37% من حجم الأزواج الرئيسية اليومي رغم قصر مدته (تقدير).'},
    {id:'v4',cat:'volume',est:false,fa:'در همپوشانی لندن و نیویورک معمولاً اسپردها کاهش یافته و عمق بازار افزایش می‌یابد.',en:'During the London–New York overlap spreads usually tighten and market depth increases.',ar:'خلال تداخل لندن ونيويورك تضيق الفروقات السعرية عادةً ويزداد عمق السوق.'},
    {id:'b1',cat:'behavior',est:false,fa:'سشن آسیایی (توکیو): معمولاً برای جفت‌ارزهای اصلی اروپایی و دلاری کم‌نوسان‌تر است و حرکت‌ها اغلب به شکل رنج‌اند.',en:'Asian session (Tokyo): usually quieter for the main European and dollar pairs; moves often form ranges.',ar:'الجلسة الآسيوية (طوكيو): أهدأ عادةً للأزواج الأوروبية والدولارية الرئيسية، وتتشكل الحركة غالباً كنطاق.'},
    {id:'b2',cat:'behavior',est:false,fa:'سشن لندن: اغلب در تعیین جهت اصلی حرکت روز نقش مهمی دارد و بسیاری از روندهای قدرتمند روزانه از باز شدن لندن آغاز می‌شوند.',en:'London session: often decides the main direction of the day; many strong daily trends start at the London open.',ar:'جلسة لندن: غالباً تحدد الاتجاه الرئيسي لليوم، وكثير من الاتجاهات القوية تبدأ مع افتتاحها.'},
    {id:'b3',cat:'behavior',est:false,fa:'سشن نیویورک: ساعات ابتدایی، به‌ویژه هنگام همپوشانی با لندن، مهم است؛ اخبار آمریکا مانند NFP، CPI و تصمیمات فدرال رزرو می‌توانند تأثیر قابل‌توجهی داشته باشند.',en:'New York session: the first hours, especially during the London overlap, matter most; US news such as NFP, CPI and Federal Reserve decisions can have a large effect.',ar:'جلسة نيويورك: الساعات الأولى، خاصة أثناء التداخل مع لندن، هي الأهم؛ وقد تؤثر الأخبار الأمريكية مثل NFP وCPI وقرارات الفيدرالي بقوة.'},
    {id:'b4',cat:'behavior',est:false,fa:'پس از بسته شدن لندن حجم معاملات به‌تدریج کاهش می‌یابد؛ در ساعات پایانی نیویورک بازار معمولاً آرام‌تر می‌شود و اسپردها ممکن است افزایش یابند.',en:'After London closes volume gradually falls; in the last hours of New York the market usually calms and spreads may widen.',ar:'بعد إغلاق لندن ينخفض الحجم تدريجياً؛ وفي ساعات نيويورك الأخيرة يهدأ السوق عادةً وقد تتسع الفروقات.'},
    {id:'t1',cat:'tips',est:false,fa:'بیشترین دامنهٔ حرکتی روزانهٔ EURUSD و GBPUSD معمولاً در همپوشانی لندن و نیویورک شکل می‌گیرد.',en:'The largest daily range of EURUSD and GBPUSD usually forms during the London–New York overlap.',ar:'يتشكل أكبر مدى يومي لـ EURUSD وGBPUSD عادةً أثناء تداخل لندن ونيويورك.'},
    {id:'t2',cat:'tips',est:false,fa:'جفت‌ارزهای ین مانند USDJPY و EURJPY در سشن آسیایی و اوایل لندن فعال‌ترند.',en:'Yen pairs such as USDJPY and EURJPY are more active in the Asian session and early London.',ar:'أزواج الين مثل USDJPY وEURJPY أنشط في الجلسة الآسيوية وبداية لندن.'},
    {id:'t3',cat:'tips',est:false,fa:'جفت‌ارزهای AUD و NZD در سشن سیدنی و توکیو نقدشوندگی مناسب‌تری دارند.',en:'AUD and NZD pairs have better liquidity in the Sydney and Tokyo sessions.',ar:'أزواج AUD وNZD لديها سيولة أفضل في جلستي سيدني وطوكيو.'},
    {id:'t4',cat:'tips',est:false,fa:'باز شدن لندن (حدود ۰۷:۰۰ تا ۰۹:۰۰ UTC) می‌تواند رنج آسیایی را بشکند و برای استراتژی‌های Breakout مهم است.',en:'The London open (about 07:00–09:00 UTC) can break the Asian range and matters for breakout strategies.',ar:'قد يكسر افتتاح لندن (نحو 07:00–09:00 UTC) نطاق آسيا وهو مهم لاستراتيجيات الاختراق.'}
  ]
};

FP.mod('config/sessions.education.js');
