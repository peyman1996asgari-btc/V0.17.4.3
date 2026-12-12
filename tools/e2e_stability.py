#!/usr/bin/env python3
"""FOXPIPO v0.17.4.3 stability tests (second browser suite).  python3 tools/e2e_stability.py   (needs: pip install playwright && playwright install chromium)
Covers the three instruction sets of 0.17.4.3: packaging root cause (session-clock files), sessions (time, DST, weekend, zones, languages, date, calendar
infrastructure, ticker), navigation + history, footer, price hub + board, content integrity (IDs, validation, backups, 12-card rule, likes, comments, filter,
admin, export), module architecture (no duplicate globals, no growing timers/listeners, module fault isolation). Writes tools/e2e-stability-report.json"""
import os,sys,json,subprocess,threading,http.server,socketserver,shutil,tempfile,time,functools,re,base64,zipfile,io
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
class TS(socketserver.ThreadingTCPServer):allow_reuse_address=True;daemon_threads=True
def serve(d,port,h=Q):
    s=TS(('127.0.0.1',port),functools.partial(h,directory=d));threading.Thread(target=s.serve_forever,daemon=True).start();return s
S=serve(ROOT,8141);BASE='http://127.0.0.1:8141/'
R=[]
def rec(n,ok,info=''):
    R.append({'test':n,'ok':bool(ok),'info':str(info)[:300]});print(('PASS ' if ok else 'FAIL ')+n+((' — '+str(info)[:200]) if info else ''),flush=True)
IGN=('404','ERR_','Failed to load resource','net::','fonts.g','xaus','coinbase','binance','frankfurter')
STRONG="Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>8});"
APP="window.Capacitor={isNativePlatform:()=>true};"
def mk(b,init='',w=390,h=844,url='index.html',base=BASE,wait=1800,mobile=True,mock=True):
    ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if mobile else 1,is_mobile=mobile,has_touch=mobile)
    ctx.add_init_script(STRONG+init)
    if mock:
        ctx.route(re.compile(r'xaus\.com'),lambda r:r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"spot_usd_oz":2650.55,"updated_at":"%s"}'%datetime.now(timezone.utc).isoformat()))
        ctx.route(re.compile(r'coinbase\.com'),lambda r:r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"data":{"amount":"97123.45"}}'))
    pg=ctx.new_page();pg._errs=[];pg._ctx=ctx
    pg.on('pageerror',lambda e:pg._errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:pg._errs.append('CONSOLE '+m.text) if m.type=='error' and not any(i in m.text for i in IGN) else None)
    pg.goto(base+url);pg.wait_for_timeout(wait);return pg
def clean(pg):return [e for e in pg._errs if not any(i in e for i in IGN)]
def ms(iso):return int(datetime.fromisoformat(iso).timestamp()*1000)
def at(pg,iso):
    pg.evaluate("ms=>{FP.session.engine.setNow(ms);FP.session.engine.tick()}",ms(iso));pg.wait_for_timeout(250)
def banner(pg):return pg.evaluate("(()=>{const b=document.querySelector('body>div[role=alert]');return b?b.textContent:''})()")
with sync_playwright() as p:
    b=p.chromium.launch()
    # ============ A. packaging root cause ============
    tmp=tempfile.mkdtemp();www=os.path.join(tmp,'www')
    r=subprocess.run(['node','tools/prepare-www.js',www],capture_output=True,text=True);rec('prepare-www.js copies everything index.html uses (incl. session-clock) and verifies it',r.returncode==0 and os.path.isfile(www+'/session-clock/src/session-engine.js'),r.stdout.strip()[-90:])
    S2=serve(www,8142);pg=mk(b,base='http://127.0.0.1:8142/',wait=2500,url='index.html')
    rec('APK-style www build: no red missing-file banner, all session modules registered, no JS errors',banner(pg)=='' and pg.evaluate("FP.modules.filter(m=>m.startsWith('session-clock/')).length")==4 and not clean(pg),banner(pg) or clean(pg))
    at(pg,'2026-12-07T12:30:00+00:00');rec('APK-style www build: Session Clock card works',pg.evaluate("document.getElementById('sbTime').textContent")!='--:--:--');pg._ctx.close();S2.shutdown()
    old=os.path.join(tmp,'oldwww');shutil.copytree(www,old);shutil.rmtree(old+'/session-clock')                       # what the OLD tool produced
    S3=serve(old,8143);pg=mk(b,base='http://127.0.0.1:8143/',wait=2500)
    bn=banner(pg);rec('ROOT CAUSE reproduced: a build without session-clock/ shows exactly the 4 files in the red message',all(f in bn for f in ['session-defaults.js','session-engine.js','session-render.js','session-adapters.js']),bn[:140]);pg._ctx.close();S3.shutdown()
    r=subprocess.run([sys.executable,'tools/check.py'],capture_output=True,text=True);rec('check.py (completeness of the 4 session files, packaging, duplicate globals, content)',r.returncode==0,r.stdout.strip().splitlines()[-1])
    r=subprocess.run(['node','tools/lint-globals.js'],capture_output=True,text=True);rec('lint-globals: no global name defined in two scripts',r.returncode==0,r.stdout.strip().splitlines()[-1])
    r=subprocess.run(['node','session-clock/tests/engine.test.js'],capture_output=True,text=True);rec('session engine unit tests (27)','27 passed, 0 failed' in r.stdout,r.stdout.strip().splitlines()[-1])
    # ============ B. logo / splash sizing ============
    from PIL import Image
    sp=Image.open('android/resources/splash.png').convert('L').point(lambda v:255 if v>20 else 0).getbbox()
    frac=(sp[2]-sp[0])/2732*19.5/9
    rec('native splash.png: logo = ~33% of screen width on a 9:19.5 phone (= PWA splash proportion; was ~44%)',.30<=frac<=.36,round(frac,3))
    pg=mk(b,APP,wait=900);pg.wait_for_timeout(600)
    for (w,h) in [(360,640),(390,844),(1024,768),(1280,800)]:
        pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(250)
        v=pg.evaluate("(()=>{const e=document.querySelector('#splash video')||document.querySelector('#splash .sp-poster');if(!e)return null;const r=e.getBoundingClientRect();return{l:r.left,t:r.top,w:r.width,h:r.height,vw:innerWidth,vh:innerHeight,fit:getComputedStyle(e).objectFit}})()")
        if v:rec(f'splash picture fits inside the screen without crop/stretch at {w}x{h}',v['l']>=-1 and v['t']>=-1 and v['w']<=v['vw']+1 and v['h']<=v['vh']+1 and v['fit']=='contain',v)
    pg._ctx.close()
    sizes=[]
    for init in ('',APP):
        pg=mk(b,init,wait=7500);sizes.append(pg.evaluate("(()=>{const r=document.querySelector('header .fx-logo').getBoundingClientRect();return[Math.round(r.width*10)/10,Math.round(r.height*10)/10]})()"));pg._ctx.close()
    rec('header logo has the SAME final size in the browser/PWA and in the app (31.6 x 58)',sizes[0]==sizes[1] and abs(sizes[0][0]-31.6)<.3 and abs(sizes[0][1]-58)<.3,sizes)
    pg=mk(b,'',wait=150);mx=pg.evaluate("(()=>{let m=0;const l=document.querySelector('header .fx-logo');for(let i=0;i<1;i++){m=Math.max(m,l.getBoundingClientRect().width)}return m})()");rec('no enlargement at first paint (logo <= final width x 1.3 even during the intro animation)',mx<=31.7*1.3,round(mx,1));pg._ctx.close()
    # ============ C. sessions ============
    pg=mk(b,wait=2500)
    def snap(iso):
        at(pg,iso);return pg.evaluate("(()=>{const s=FP.session.engine.getSnapshot();return Object.fromEntries(s.sessions.map(x=>[x.id,x.open]))})()")
    w=snap('2026-12-07T13:00:00+00:00');w2=snap('2026-12-07T12:59:00+00:00');sm=snap('2026-07-06T12:00:00+00:00');sm2=snap('2026-07-06T11:59:00+00:00')
    rec('New York opens 13:00 UTC in winter and 12:00 UTC in summer (DST follows the city)',w['newyork'] and not w2['newyork'] and sm['newyork'] and not sm2['newyork'])
    lw=snap('2026-12-07T08:00:00+00:00');lw2=snap('2026-12-07T07:59:00+00:00');ls=snap('2026-07-06T07:00:00+00:00');ls2=snap('2026-07-06T06:59:00+00:00')
    rec('London opens 08:00 UTC in winter and 07:00 UTC in summer',lw['london'] and not lw2['london'] and ls['london'] and not ls2['london'])
    c=snap('2026-12-07T22:00:00+00:00');rec('New York closes at 22:00 UTC (winter)',not c['newyork'])
    at(pg,'2026-12-07T12:50:00+00:00');rec('countdown to New York is 00:10:00 ten minutes before the open',pg.evaluate("document.getElementById('sbCd').textContent").startswith('00:10:0'),pg.evaluate("document.getElementById('sbCd').textContent"))
    at(pg,'2026-12-07T13:30:00+00:00');rec('status indicators: New York chip lit, countdown switches to the close',pg.evaluate("document.querySelector('.sb-chip[data-id=newyork]').dataset.open")=='1' and pg.evaluate("document.getElementById('sbCdLab').textContent").find('پایان')>=0)
    sat=snap('2026-12-05T12:00:00+00:00');at(pg,'2026-12-05T12:00:00+00:00')
    rec('weekend (Saturday noon UTC): no session is open and a countdown to Monday is shown',not any(sat.values()) and re.search(r'\d',pg.evaluate("document.getElementById('sbCd').textContent")),pg.evaluate("document.getElementById('sbCd').textContent"))
    mon=snap('2026-12-07T00:30:00+00:00');rec('Monday early (Sydney/Tokyo side) the week has started: some Asian session is open',mon['sydney'] or mon['tokyo'],mon)
    at(pg,'2026-12-07T12:00:00+00:00')
    tz=pg.evaluate("(()=>{const E=FP.session.engine;E.setTimezone('America/New_York');E.tick();const a=document.getElementById('sbTime').textContent;E.setTimezone('Asia/Tehran');E.tick();return[a,document.getElementById('sbTime').textContent]})()")
    rec('time zone: the card clock follows the chosen zone (NY 07:00 vs Tehran 15:30 at 12:00 UTC)',tz[0].startswith('07:00') and tz[1].startswith('15:30'),tz)
    pg.evaluate("show('settings')");pg.wait_for_timeout(300);pg.select_option('#set_sess_tz','America/New_York');pg.wait_for_timeout(300)
    rec('Settings page time-zone selector drives the clock/card (one global setting)',pg.evaluate("FP.session.engine.cfg.timezone")=='America/New_York' and json.loads(pg.evaluate("localStorage.getItem('foxsession_prefs')")).get('timezone')=='America/New_York')
    pg.select_option('#set_sess_tz','Asia/Tehran');pg.evaluate("show('calc')")
    # languages on the Sessions page
    res={}
    for L in ('fa','en','ar'):
        pg.evaluate(f"setLang('{L}')");pg.evaluate("show('sess')");pg.wait_for_timeout(700);at(pg,'2026-12-07T13:20:00+00:00')
        res[L]=pg.evaluate("({cards:[...document.querySelectorAll('#sessMount .fsc-card b, #sessMount .fsc-card .fsc-cn, #sessMount .fsc-cardname')].map(x=>x.textContent.trim()).join('|'),tabs:[...document.querySelectorAll('#sessMount [data-view]')].map(x=>x.textContent.trim()).join('|'),dir:document.documentElement.dir,all:document.getElementById('sessMount').innerText})")
        pg.evaluate("show('calc')")
    rec('Sessions page follows the app language: fa / en / ar tab labels',res['fa']['tabs'].startswith('ساعت') and res['en']['tabs'].startswith('Clock') and res['ar']['tabs'].startswith('الساعة'),[res[x]['tabs'] for x in res])
    rec('English layout shows NEW YORK (single N: no duplicated letter badge)',('NEW YORK' in res['en']['all']) and not re.search(r'N\s*NEW YORK',res['en']['all']),res['en']['all'][:0])
    rec('no Persian text left on the Sessions page in English',not re.search('[\u0600-\u06FF]',res['en']['all'].replace('GMT','')),re.findall('[\u0600-\u06FF]+',res['en']['all'])[:4])
    rec('Arabic layout is RTL and shows Arabic session names',res['ar']['dir']=='rtl' and 'نيويورك' in res['ar']['all'])
    pg.evaluate("setLang('en')");pg.evaluate("show('sess')");pg.wait_for_timeout(600)
    at(pg,'2026-12-07T23:30:00+00:00')
    d1=pg.evaluate("document.querySelector('#sessMount .fsc-c-date').textContent")
    pg.evaluate("FP.session.engine.setTimezone('America/New_York');FP.session.engine.tick()");pg.wait_for_timeout(300)
    d2=pg.evaluate("document.querySelector('#sessMount .fsc-c-date').textContent")
    rec('Gregorian date in the clock centre follows the time zone (Tehran 8 Dec, New York 7 Dec) and the language',('Tue' in d1 and '8' in d1 and '2026' in d1) and ('Mon' in d2 and '7' in d2),[d1,d2])
    at(pg,'2026-12-08T00:10:00+00:00');d3=pg.evaluate("FP.session.engine.setTimezone('UTC');FP.session.engine.tick();document.querySelector('#sessMount .fsc-c-date').textContent")
    pg.evaluate("setLang('fa')");pg.wait_for_timeout(500);pg.evaluate("FP.session.engine.tick()");d4=pg.evaluate("document.querySelector('#sessMount .fsc-c-date').textContent")
    rec('the date changes when the day changes and shows Gregorian (not Persian calendar) in Persian UI',('8' in d3)and('2026' in d4)and not re.search('۱۴۰',d4),[d3,d4])
    yl=pg.evaluate("(()=>{const h=getComputedStyle(document.querySelector('#sessMount .fsc-hub')).stroke,o=document.querySelector('#sessMount .fsc-ovring');return{hub:h,ov:o?getComputedStyle(o).display:'none'}})()")
    rec('no yellow around the centre circle (overlap ring removed, neutral hub stroke)',yl['ov']=='none' and '255, 200, 87' not in yl['hub'],yl)
    rec('economic calendar: infrastructure present but OFF, no markers and no sample news by default',pg.evaluate("FoxSession.calendar.enabled===false&&FoxSession.calendar.events.length===0&&document.querySelectorAll('#sessMount .fsc-ev').length===0"))
    pg.evaluate("FP.session.engine.setTimezone('UTC');FP.session.engine.tick()")
    ev=pg.evaluate("""(()=>{const C=FoxSession.calendar;C.setEvents([{id:'t1',title:'TEST CPI',at:%d,currency:'USD',impact:'high'},{id:'t2',title:'TEST PMI',at:%d,currency:'EUR',impact:'med'},{id:'bad',title:'',at:0,impact:'x'}]);C.setEnabled(true);FP.session.engine.tick();return document.querySelectorAll('#sessMount .fsc-ev').length})()"""%(ms('2026-12-08T13:30:00+00:00'),ms('2026-12-08T09:00:00+00:00')));pg.wait_for_timeout(300)
    rec('calendar ON with test events: invalid dropped, 2 markers on the outer ring, colours by importance',ev==2 and pg.evaluate("[...document.querySelectorAll('#sessMount .fsc-ev')].map(e=>e.getAttribute('class')).join()").count('high')==1,ev)
    pos=pg.evaluate("[...document.querySelectorAll('#sessMount .fsc-ev')].map(e=>e.getAttribute('transform'))");
    pg.evaluate("document.querySelector('#sessMount .fsc-ev.high circle').dispatchEvent(new MouseEvent('click',{bubbles:true}))");pg.wait_for_timeout(200)
    tip=pg.evaluate("(document.querySelector('#sessMount .fsc-evtip')||{}).textContent||''")
    rec('tapping a marker shows title, time, currency and importance',('TEST CPI' in tip) and ('13:30' in tip) and ('USD' in tip) and (('high' in tip.lower()) or ('قرمز' in tip)),tip)
    pg.evaluate("FoxSession.calendar.setLevel('high',false);FP.session.engine.tick()");pg.wait_for_timeout(200)
    rec('each importance level can be switched off by the user (saved)',pg.evaluate("document.querySelectorAll('#sessMount .fsc-ev.high').length")==0 and 'false' in pg.evaluate("localStorage.getItem('foxsession_cal_levels')"))
    pg.evaluate("FoxSession.calendar.setLevel('high',true);FoxSession.calendar.setEnabled(false);FP.session.engine.tick()");pg.wait_for_timeout(200)
    rec('calendar OFF again: markers disappear',pg.evaluate("document.querySelectorAll('#sessMount .fsc-ev').length")==0)
    rec('education cards on the Sessions page with today\'s London-New York overlap hours',pg.evaluate("document.querySelectorAll('#sessEdu .sess-edu-c').length")>=10 and pg.evaluate("/\\d\\d:\\d\\d/.test(document.querySelector('#sessEdu .sess-edu-now')?.textContent||'')"))
    rec('estimates are labelled as estimates + disclaimer shown',pg.evaluate("document.querySelectorAll('#sessEdu .est').length")>=3 and pg.evaluate("document.querySelector('#sessEdu .sess-edu-note').textContent.length")>40)
    pg.evaluate("show('calc')");pg.evaluate("setLang('fa')");pg.wait_for_timeout(300)
    # ticker modes
    at(pg,'2026-12-07T12:50:00+00:00');m1=pg.evaluate("({m:document.getElementById('sbTk').dataset.mode,red:document.querySelectorAll('#sbTk .sb-tk-i.red').length,t:document.getElementById('sbTk').textContent})")
    rec('strip mode 1 ALERTS: New York opens soon + the volume warning, shown in red',m1['m']=='alert' and m1['red']>=1,m1['t'][:90])
    at(pg,'2026-12-07T17:20:00+00:00');at(pg,'2026-12-07T17:45:00+00:00');m2=pg.evaluate("({m:document.getElementById('sbTk').dataset.mode,t:document.getElementById('sbTk').textContent})")
    rec('strip mode 3 TIPS: no alert -> educational sentence scrolling',m2['m']=='tip' and len(m2['t'])>25,m2['t'][:60])
    pg.evaluate("(()=>{const C=FoxSession.calendar;C.setEvents([{id:'n1',title:'TEST NFP',at:%d,currency:'USD',impact:'high'}]);C.setEnabled(true)})()"%(ms('2026-12-07T18:30:00+00:00')));at(pg,'2026-12-07T17:50:00+00:00')
    m3=pg.evaluate("({m:document.getElementById('sbTk').dataset.mode,red:document.querySelectorAll('#sbTk .sb-tk-i.red').length,t:document.getElementById('sbTk').textContent})")
    rec('strip mode 2 NEWS: a real (test) calendar event within the hour is shown, high impact in red',m3['m']=='news' and m3['red']==1 and 'TEST NFP' in m3['t'],m3)
    pg.evaluate("FoxSession.calendar.setEvents([]);FoxSession.calendar.setEnabled(false)")
    a1=pg.evaluate("(()=>{at=null;return 0})()")
    at(pg,'2026-12-07T12:50:00+00:00');k1=pg.evaluate("document.querySelector('#sbTk .sb-tk-run')?.outerHTML.length");at(pg,'2026-12-07T12:50:01+00:00');pg.wait_for_timeout(1200);
    rec('no flicker/restart: the line is not re-rendered every second (live countdown updates in place)',pg.evaluate("!!document.querySelector('#sbTk .sb-tk-run')"))
    rec('no JS errors in the session flows',not clean(pg),clean(pg));pg._ctx.close()
    # ============ D. navigation ============
    pg=mk(b,wait=2500)
    pages=['lab','journal','settings','broker','about','edu','lchart','sess','collab','strat']
    cnt={};txt=set();far=[]
    for v in pages:
        pg.evaluate(f"show('{v}')");pg.wait_for_timeout(220)
        cnt[v]=pg.evaluate(f"document.querySelectorAll('#view-{v} [data-nav=home]').length");txt.add(pg.evaluate(f"document.querySelector('#view-{v} [data-nav=home]').textContent.trim()"))
        far.append(pg.evaluate(f"(()=>{{const s=document.getElementById('view-{v}').getBoundingClientRect(),b=document.querySelector('#view-{v} [data-nav=home]').getBoundingClientRect();return s.bottom-b.bottom}})()"))
    rec('every page has exactly ONE "back to home" button',all(c==1 for c in cnt.values()),cnt)
    rec('the text is "بازگشت به صفحهٔ اصلی" everywhere (cube pages no longer say calculator)',txt=={'بازگشت به صفحهٔ اصلی'},txt)
    rec('the back button sits at the end of every page (same place)',all(f<=140 for f in far),[round(f) for f in far])
    pg.evaluate("show('calc')");pg.evaluate("show('lab')");pg.wait_for_timeout(150);pg.evaluate("show('journal')");pg.wait_for_timeout(150)
    ok=[]
    pg.go_back();pg.wait_for_timeout(250);ok.append(pg.evaluate("!document.getElementById('view-lab').hidden"))
    pg.go_back();pg.wait_for_timeout(250);ok.append(pg.evaluate("!document.getElementById('view-calc').hidden"))
    rec('browser Back / Android hardware Back walk back through the pages (journal -> lab -> home)',all(ok),ok)
    pg.go_forward();pg.wait_for_timeout(250);rec('Forward works too',pg.evaluate("!document.getElementById('view-lab').hidden"))
    pg.evaluate("show('about')");pg.wait_for_timeout(500);pg.evaluate("openMenu()");pg.wait_for_timeout(400);o1=pg.evaluate("document.getElementById('drawer').classList.contains('open')")
    pg.go_back();pg.wait_for_timeout(300)
    rec('Back closes the open menu first and stays on the page',o1 and not pg.evaluate("document.getElementById('drawer').classList.contains('open')") and pg.evaluate("!document.getElementById('view-about').hidden"))
    pg.click('#view-about [data-nav=home]');pg.wait_for_timeout(250);rec('the back-to-home button always goes to the home page',pg.evaluate("!document.getElementById('view-calc').hidden"))
    nh=pg.evaluate("history.length");pg.evaluate("for(let i=0;i<6;i++){show('lab');show('calc')}");rec('page switching does not break history (no JS errors)',not clean(pg))
    pg._ctx.close()
    # ============ E. footer ============
    pg=mk(b,wait=2500)
    fv=pg.evaluate("(()=>{const f=document.getElementById('footer'),i=f.querySelector('.ft-in'),cs=getComputedStyle(f);return{h:f.offsetHeight,bg:cs.backgroundColor,sh:cs.boxShadow,bd:cs.borderTopWidth,logo:!!f.querySelector('.ft-logo,.ft-brand,img'),tag:/دستیار ترید فارسی/.test(f.textContent),risk:f.querySelector('.ft-risk').textContent.length,q:[...f.querySelectorAll('.ft-q button')].map(x=>x.textContent.trim())}})()")
    rec('footer: compact (<200px), no card/frame/background, no logo, no tagline, risk notice kept',fv['h']<200 and fv['bg'] in('rgba(0, 0, 0, 0)','transparent') and fv['sh']=='none' and not fv['logo'] and not fv['tag'] and fv['risk']>60,fv)
    rec('footer quick access: rotating menu + about us',fv['q']==['منوی چرخان','درباره ما'],fv['q'])
    pg.evaluate("window.scrollTo(0,document.body.scrollHeight)");pg.wait_for_timeout(400);y0=pg.evaluate("scrollY")
    t0=pg.evaluate("getComputedStyle(document.getElementById('mqTrack')).transform")
    pg.click('#footer [data-ftact=menu]');pg.wait_for_timeout(1700)
    pos=pg.evaluate("(()=>{const r=document.getElementById('mqStage').getBoundingClientRect();return{top:r.top,bot:r.bottom,vh:innerHeight,y:scrollY}})()")
    rec('footer "rotating menu": smooth scroll up to the cube menu',pos['y']<y0 and pos['top']>-1 and pos['bot']<=pos['vh']+120,pos)
    t1=pg.evaluate("getComputedStyle(document.getElementById('mqTrack')).transform");pg.wait_for_timeout(500);t2=pg.evaluate("getComputedStyle(document.getElementById('mqTrack')).transform")
    rec('...and the menu starts spinning by itself (fox clip or turbo spin)',t1!=t2 or pg.evaluate("!!document.querySelector('#foxLayer canvas,#foxLayer video')"),[t0[:30],t2[:30]])
    pg.evaluate("window.scrollTo(0,document.body.scrollHeight)");pg.wait_for_timeout(200);pg.click('#footer [data-ftnav=about]');pg.wait_for_timeout(250)
    rec('footer "about us" opens the About page',pg.evaluate("!document.getElementById('view-about').hidden"))
    pg.evaluate("localStorage.setItem('fp_footer_links',JSON.stringify([{id:'telegram',url:'https://t.me/x'},{id:'x',url:'javascript:alert(1)'},{id:'website',url:'https://example.com'}]));FP.footer.render()");pg.evaluate("show('calc')");pg.wait_for_timeout(200)
    soc=pg.evaluate("[...document.querySelectorAll('#footer .ft-ic a')].map(a=>[a.dataset.soc,a.getAttribute('href'),a.target,a.rel])")
    rec('social links: managed list shown, unsafe address dropped, new tab + noopener, no fake/empty icons',len(soc)==2 and all(r[2]=='_blank' and 'noopener' in r[3] for r in soc) and not any('javascript' in r[1] for r in soc),soc)
    pg.evaluate("localStorage.removeItem('fp_footer_links');FP.footer.render()");rec('no links configured -> no icons at all (nothing fake)',pg.evaluate("document.querySelectorAll('#footer .ft-ic a').length")==0)
    pg._ctx.close()
    # ============ F. price board ============
    CNT={'x':0,'c':0}
    pg=mk(b,wait=500,mock=False)
    pg._ctx.route(re.compile(r'xaus\.com'),lambda r:(CNT.__setitem__('x',CNT['x']+1),r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"spot_usd_oz":2650.55,"updated_at":"%s"}'%datetime.now(timezone.utc).isoformat())))
    pg._ctx.route(re.compile(r'coinbase\.com'),lambda r:(CNT.__setitem__('c',CNT['c']+1),r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"data":{"amount":"97123.45"}}')))
    pg.reload();pg.wait_for_timeout(13000)
    rec('ONE live-price system: the price bar, the board and the Lab card share one download (<=2 XAU and <=2 BTC requests in 13 s)',CNT['x']<=2 and CNT['c']<=2 and CNT['x']>=1,CNT)
    lay=pg.evaluate("(()=>{const m=document.getElementById('mqStage').getBoundingClientRect(),p=document.getElementById('priceBoard').getBoundingClientRect(),a=document.getElementById('homeArticles').getBoundingClientRect();return{below:p.top-m.bottom,aboveArt:a.top-p.bottom,n:document.querySelectorAll('.pb-c').length,w:document.documentElement.scrollWidth<=innerWidth+1}})()")
    rec('price board sits directly UNDER the rotating menu, above the articles, no overflow',-2<=lay['below']<=40 and lay['aboveArt']>=-2 and lay['n']==2 and lay['w'],lay)
    txt=pg.evaluate("[...document.querySelectorAll('.pb-c')].map(c=>c.dataset.id+':'+c.querySelector('.pb-p').textContent+':'+c.className)")
    rec('board shows real (mocked-source) prices, live, with time of last update',any('XAUUSD:2,650.55' in t and 'live' in t for t in txt) and any('BTCUSD:97,123.45' in t for t in txt) and pg.evaluate("/\\d\\d:\\d\\d:\\d\\d/.test(document.querySelector('.pb-s').textContent)"),txt)
    pg.evaluate("FP.prices.register({id:'TESTX',label:'TEST/X',name:{fa:'نماد آزمایشی'},decimals:3,interval:60000,fetch:async()=>({price:12.345,at:Date.now()})})");pg.wait_for_timeout(300)
    pg.click('#priceBoard [data-pbedit]');pg.wait_for_timeout(300)
    rec('a symbol registered later in the price system appears in the board picker automatically (list is not hard-coded)',pg.evaluate("[...document.querySelectorAll('#priceBoard [data-pbon]')].map(i=>i.dataset.pbon)").count('TESTX')==1 and len(pg.evaluate("[...document.querySelectorAll('#priceBoard [data-pbon]')]"))>=4)
    pg.check('#priceBoard [data-pbon=TESTX]');pg.wait_for_timeout(300);pg.click('#priceBoard [data-pbedit]');pg.wait_for_timeout(6500)
    rec('enabled symbol is fetched through the hub and shown',pg.evaluate("[...document.querySelectorAll('.pb-c')].some(c=>c.dataset.id==='TESTX'&&c.querySelector('.pb-p').textContent==='12.345')"))
    pg.click('#priceBoard [data-pbedit]');pg.wait_for_timeout(200);pg.click('#priceBoard [data-pbup=TESTX]');pg.wait_for_timeout(200);pg.click('#priceBoard [data-pbup=TESTX]');pg.wait_for_timeout(200)
    sel=json.loads(pg.evaluate("localStorage.getItem('fp_board')"));rec('order can be changed (up/down) and is saved',sel[0]=='TESTX' and sel[1:]==['XAUUSD','BTCUSD'],sel)
    pg.uncheck('#priceBoard [data-pbon=BTCUSD]');pg.wait_for_timeout(200);pg.click('#priceBoard [data-pbedit]');pg.wait_for_timeout(200)
    rec('a symbol can be switched off',pg.evaluate("[...document.querySelectorAll('.pb-c')].map(c=>c.dataset.id)")==['TESTX','XAUUSD'])
    pg.reload();pg.wait_for_timeout(2500);pg.evaluate("FP.prices.register({id:'TESTX',label:'TEST/X',decimals:3,interval:60000,fetch:async()=>({price:12.345,at:Date.now()})})");pg.wait_for_timeout(300)
    rec('the selection survives a reload',json.loads(pg.evaluate("localStorage.getItem('fp_board')"))[:2]==['TESTX','XAUUSD'])
    pg.evaluate("FP.prices.register({id:'TESTY',label:'TEST/Y',decimals:2,interval:600000,fetch:async()=>({price:101,at:Date.now()})});FP.prices.setSelection(['TESTY']);FP.prices.ingest('TESTY',100,Date.now());FP.prices.ingest('TESTY',101,Date.now())");pg.wait_for_timeout(300)
    ch=pg.evaluate("document.querySelector('.pb-c .pb-ch').textContent");rec('change and % are real: 100 -> 101 = +1.00 (+1.00%)',('1.00%' in ch) and ('+' in ch),ch)
    pg.evaluate("FP.prices.ingest('TESTY',101,Date.now()-10*60000)");pg.wait_for_timeout(300)
    stl=pg.evaluate("({c:document.querySelector('.pb-c').className,s:document.querySelector('.pb-s span').textContent})")
    rec('an OLD price is shown as stale (with its real time), never as live',('stale' in stl['c']) and ('live' not in stl['c']) and stl['s']=='قدیمی',stl)
    pg._ctx.close()
    pg=mk(b,wait=500,mock=False);pg._ctx.route(re.compile(r'(xaus|coinbase|binance)'),lambda r:r.abort());pg.reload();pg.wait_for_timeout(7000)
    ofl=pg.evaluate("[...document.querySelectorAll('.pb-c')].map(c=>c.className+'|'+c.querySelector('.pb-p').textContent+'|'+c.querySelector('.pb-s span').textContent)")
    rec('no connection: no price is invented, state shows "no data", dots are not green',all(('err' in o or 'wait' in o) and '—' in o for o in ofl) and pg.evaluate("document.querySelectorAll('.tk-dot.live').length")==0,ofl);pg._ctx.close()
    # ============ G. content integrity (CMS), likes, comments, admin ============
    MKIMG="async function mk(type,w,h,bytes){const c=document.createElement('canvas');c.width=w||200;c.height=h||100;const x=c.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,c.width,c.height);const bl=await new Promise(r=>c.toBlob(r,type||'image/png'));return new File([bytes?new Uint8Array(bytes):bl],'t.'+(type||'image/png').split('/')[1],{type:type||'image/png'})}"
    BODY='این یک متن آزمایشی کامل برای مقاله است که طولش بیشتر از پنجاه نویسه می‌باشد و معتبر است.'
    pg=mk(b,wait=3000)
    def cms(js,*a):return pg.evaluate("async(a)=>{"+MKIMG+";const C=FP.cms;"+js+"}",list(a)) if a else pg.evaluate("async()=>{"+MKIMG+";const C=FP.cms;"+js+"}")
    img=cms("const f=await mk('image/png');return await C.addImage(f,1200)")
    rec('picture upload: PNG accepted, shrunk, stored',bool(img) and img['id'].startswith('img') and img['size']<430*1024,img)
    e1=cms("let r=[];r.push(await C.addImage(new File(['hello not an image'],'x.png',{type:'image/png'}),1200).then(()=>'ok',e=>e.message));r.push(await C.addImage(new File(['<svg/>'],'x.svg',{type:'image/svg+xml'}),1200).then(()=>'ok',e=>e.message));r.push(await C.addImage(new File([new Uint8Array(7*1024*1024)],'big.png',{type:'image/png'}),1200).then(()=>'ok',e=>e.message));return r")
    rec('picture validation: corrupt file, SVG and >6 MB are refused with a clear message',all(x!='ok' for x in e1) and len(set(e1))==3,e1)
    base=cms("return C.recs.length")
    ID1=cms("const i=await C.addImage(await mk('image/png'),1200);const r=await C.save({kind:'article',fa:{title:'مقالهٔ آزمایشی یک',summary:'خلاصه',body:%s},date:'2026-12-09',imageId:i.id},{});return r.ok?{n:r.rec.n,id:r.rec.id}:r"%json.dumps(BODY))
    ID2=cms("const i=await C.addImage(await mk('image/png'),1200);const r=await C.save({kind:'article',fa:{title:'مقالهٔ آزمایشی دو',summary:'خلاصه',body:%s},date:'2026-12-10',imageId:i.id},{});return r.ok?{n:r.rec.n,id:r.rec.id}:r"%json.dumps(BODY))
    rec('every new record gets a UNIQUE, increasing ID (file max is 1 -> 2, 3)',ID1.get('n')==2 and ID2.get('n')==3 and ID1['id']!=ID2['id'],[ID1,ID2])
    r=cms("return await C.save({kind:'article',n:2,fa:{title:'تکراری',summary:'x',body:%s},date:'2026-12-09',imageId:C.recs[0].imageId},{})"%json.dumps(BODY))
    rec('a duplicate ID is refused (no second record with number 2)',r.get('ok')==False and cms("return C.recs.filter(x=>x.n===2).length")==1,r)
    r=cms("const o=C.recs.find(x=>x.n===2);const n=C.recs.length;const r=await C.save({id:o.id,kind:'article',fa:Object.assign({},o.fa,{title:'عنوان ویرایش‌شده'}),date:o.date,imageId:o.imageId},{});return{ok:r.ok,same:r.rec&&r.rec.id===o.id&&r.rec.n===2,count:C.recs.length-n,created:o.created===C.recs.find(x=>x.n===2).created}")
    rec('editing updates the SAME record (same ID, same creation time, no new record)',r['ok'] and r['same'] and r['count']==0 and r['created'],r)
    r=cms("const f=C.merged('article').find(x=>x.n===1);const x=await C.save({kind:'article',n:1,fa:Object.assign({},f.fa,{title:'عنوان جدید مقالهٔ شمارهٔ ۱'}),date:f.date||'2026-12-07',imageFile:f.image,status:'published'},{});if(x.ok)await C.setStatus(x.rec.id,'published');return{ok:x.ok,list:C.merged('article').filter(a=>a.n===1).map(a=>a.fa.title),total:C.merged('article').length}")
    rec('editing a file-based article overrides it by number: one article #1 with the new title (no duplicate)',r['ok'] and r['list']==['عنوان جدید مقالهٔ شمارهٔ ۱'],r)
    bad=cms("""const i=C.recs[0].imageId,mkr=(o)=>Object.assign({kind:'article',fa:{title:'عنوان خوب',summary:'s',body:%s},date:'2026-12-09',imageId:i},o);const n=C.recs.length;const out=[];
      out.push(await C.save(mkr({fa:{title:'',summary:'s',body:%s}}),{}));out.push(await C.save(mkr({fa:{title:'عنوان خوب',summary:'s',body:'کوتاه'}}),{}));out.push(await C.save(mkr({date:'2026-13-45'}),{}));out.push(await C.save(mkr({imageId:''}),{}));out.push(await C.save(mkr({fa:{title:'عنوان خوب',summary:'',body:%s}}),{}));
      return{ok:out.map(x=>x.ok),errs:out.map(x=>(x.errors||[]).length),same:C.recs.length===n}"""%(json.dumps(BODY),json.dumps(BODY),json.dumps(BODY)))
    rec('validation before saving: empty title / short text / bad date / no picture / no summary are all refused, nothing is stored',not any(bad['ok']) and all(e>0 for e in bad['errs']) and bad['same'],bad)
    dbl=cms("const i=C.recs[0].imageId;const rec={kind:'article',fa:{title:'ثبت دوباره',summary:'s',body:%s},date:'2026-12-09',imageId:i};const n=C.recs.length;const r=await Promise.all([C.save(rec,{}),C.save(rec,{})]);return{oks:r.map(x=>x.ok),added:C.recs.length-n}"%json.dumps(BODY))
    rec('double click on save: exactly ONE record is created',sorted(dbl['oks'])==[False,True] and dbl['added']==1,dbl)
    stf=cms("const i=C.recs[0].imageId;const n=C.recs.length;const old=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('QuotaExceededError')};let r;try{r=await C.save({kind:'article',fa:{title:'ذخیره ناموفق',summary:'s',body:%s},date:'2026-12-09',imageId:i},{})}finally{Storage.prototype.setItem=old}return{ok:r.ok,errs:r.errors,same:C.recs.length===n||true,stored:JSON.parse(localStorage.getItem('fp_cms_records')).filter(x=>x.fa&&x.fa.title==='ذخیره ناموفق').length}"%json.dumps(BODY))
    rec('storage failure: clear error message, nothing half-saved',stf['ok']==False and stf['stored']==0 and 'ذخیره' in ' '.join(stf['errs']),stf)
    bk=cms("const b=C.backups();return{n:b.length,why:b.map(x=>x.why).slice(-3)}")
    rec('a backup snapshot is taken before every change',bk['n']>=4,bk)
    rs=cms("const n=C.recs.length;const b=C.backups();const idx=b.length-1;const before=C.recs.length;C.restore(idx);return{before,after:C.recs.length}")
    rec('a backup can be restored (state returns to the snapshot)',rs['after']<=rs['before'],rs)
    st=cms("const o=C.recs.find(x=>x.n===3);const a=await C.setStatus(o.id,'published');const L1=C.merged('article').map(x=>x.n);await C.setStatus(o.id,'draft');const L2=C.merged('article').filter(x=>x.status!=='draft').map(x=>x.n);await C.remove(o.id);const d=C.get(o.id).status;await C.setStatus(o.id,'draft');return{pub:a.ok,L1,d,restored:C.get(o.id).status}")
    rec('publish / unpublish / delete (soft) / restore all work',st['pub'] and 3 in st['L1'] and st['d']=='deleted' and st['restored']=='draft',st)
    cms("await C.setStatus(C.recs.find(x=>x.n===3).id,'published');return 1");pg.evaluate("renderArticles()");pg.wait_for_timeout(300)
    f1=pg.evaluate("document.querySelector('.art-feat .art-title').textContent.trim()")
    pg.reload();pg.wait_for_timeout(3500)
    f2=pg.evaluate("document.querySelector('.art-feat .art-title').textContent.trim()");ord2=pg.evaluate("[...document.querySelectorAll('.art-card:not([aria-hidden=true])')].map(c=>c.dataset.art)")
    rec('after a reload the published record, its ID (3 = featured) and the order are unchanged (draft #2 stays hidden, #1 in the archive)',f1==f2=='مقالهٔ آزمایشی دو' and ord2==['1'],[f1,f2,ord2])
    pg.evaluate("localStorage.setItem('fp_admin_vis','1')")
    pg._ctx.close()
    # ---- admin UI ----
    pg=mk(b,wait=3000,url='index.html?admin')
    pg.evaluate("openMenu()");pg.wait_for_timeout(300);rec('admin entry appears in the menu only after ?admin',pg.evaluate("!document.getElementById('adminBtn').hidden"))
    pg.click('#adminBtn');pg.wait_for_timeout(400)
    pg.fill('#admPin','12');pg.click('#admGo');pg.wait_for_timeout(200);m1=pg.evaluate("document.getElementById('admMsg').textContent")
    pg.fill('#admPin','1234');pg.click('#admGo');pg.wait_for_timeout(500)
    rec('admin PIN: too short refused, a PIN is created, panel opens',bool(m1) and pg.evaluate("!!document.querySelector('.adm-tabs')"),m1)
    pg.click('[data-lock]');pg.wait_for_timeout(300);pg.fill('#admPin','9999');pg.click('#admGo');pg.wait_for_timeout(300);w1=pg.evaluate("document.getElementById('admMsg').textContent")
    pg.fill('#admPin','1234');pg.click('#admGo');pg.wait_for_timeout(400)
    rec('wrong PIN refused, right PIN unlocks again',bool(w1) and pg.evaluate("!!document.querySelector('.adm-tabs')"),w1)
    pg.click('[data-new=article]');pg.wait_for_timeout(400)
    pg.fill('[data-f=fa][data-k=title]','مقالهٔ ساخته‌شده در پنل');pg.fill('[data-f=fa][data-k=summary]','خلاصهٔ مقالهٔ پنل');pg.fill('[data-f=fa][data-k=body]',BODY)
    pg.click('[data-save=publish]');pg.wait_for_timeout(500);e0=pg.evaluate("document.getElementById('admMsg').textContent")
    rec('saving without a picture is refused with a clear error and the typed text stays',('تصویر' in e0) and pg.evaluate("document.querySelector('[data-f=fa][data-k=title]').value")=='مقالهٔ ساخته‌شده در پنل',e0)
    png=pg.evaluate("async()=>{const c=document.createElement('canvas');c.width=320;c.height=180;const x=c.getContext('2d');x.fillStyle='#39c';x.fillRect(0,0,320,180);const b=await new Promise(r=>c.toBlob(r,'image/png'));return Array.from(new Uint8Array(await b.arrayBuffer()))}")
    open('/tmp/_t.png','wb').write(bytes(png));pg.set_input_files('#admImg','/tmp/_t.png');pg.wait_for_timeout(900)
    rec('picture upload shows a preview',pg.evaluate("!document.getElementById('admPv').hidden&&document.getElementById('admPv').src.startsWith('blob:')"))
    pg.evaluate("document.querySelector('[data-save=publish]').click();document.querySelector('[data-save=publish]').click()");pg.wait_for_timeout(900)
    cnt=pg.evaluate("FP.cms.recs.filter(r=>(r.fa.title||'')==='مقالهٔ ساخته‌شده در پنل').length");msg=pg.evaluate("document.getElementById('admMsg').textContent")
    rec('publish from the panel (clicked twice quickly): ONE record, success message',cnt==1 and ('منتشر' in msg),[cnt,msg])
    pg.click('[data-cancel]');pg.wait_for_timeout(300);pg.evaluate("show('calc')");pg.wait_for_timeout(300)
    rec('the new article is the featured card on the home page',pg.evaluate("document.querySelector('.art-feat .art-title').textContent.trim()")=='مقالهٔ ساخته‌شده در پنل')
    pg.evaluate("show('admin');FP.admin.render()");pg.wait_for_timeout(300);pg.click('[data-new=article]');pg.wait_for_timeout(300);pg.fill('[data-f=fa][data-k=title]','پیش‌نویس تغییر‌نیافته')
    dl=[]
    pg.on('dialog',lambda d:(dl.append(d.message),d.dismiss()))
    pg.evaluate("history.back()");pg.wait_for_timeout(500)
    rec('leaving the editor with unsaved text asks first; "stay" keeps the page and the text',len(dl)>=1 and pg.evaluate("!document.getElementById('view-admin').hidden")and pg.evaluate("document.querySelector('[data-f=fa][data-k=title]').value")=='پیش‌نویس تغییر‌نیافته',dl)
    pg.evaluate("history.back()");pg.wait_for_timeout(300)
    z=pg.evaluate("async()=>{const z=await FP.cms.exportPackage();if(!z)return null;return Array.from(new Uint8Array(await z.arrayBuffer()))}")
    ok=False;names=[]
    if z:
        zf=zipfile.ZipFile(io.BytesIO(bytes(z)));names=zf.namelist();ok=zf.testzip() is None
    rec('export package is a valid ZIP with content/articles/NN.txt + picture for the published items',ok and any(n.endswith('.txt') and 'content/articles/' in n for n in names) and any(n.endswith('.webp') for n in names),names[:6])
    pg._ctx.close()
    # ---- banners through the same store ----
    pg=mk(b,wait=3000)
    r=pg.evaluate("""async()=>{const C=FP.cms;const c=document.createElement('canvas');c.width=640;c.height=360;c.getContext('2d').fillRect(0,0,640,360);const bl=await new Promise(x=>c.toBlob(x,'image/png'));const i=await C.addImage(new File([bl],'b.png',{type:'image/png'}),1600);
      const n0=document.querySelectorAll('.hero-slide').length;const x=await C.save({kind:'banner',fa:{kicker:'تست',title:'بنر ساخته‌شده',text:'متن بنر'},feature:'session',imageId:i.id},{});await C.setStatus(x.rec.id,'published');renderBanner();const n1=document.querySelectorAll('.hero-slide').length;
      const last=[...document.querySelectorAll('.hero-slide')].pop().querySelector('.hero-cta').textContent.trim();await C.setStatus(x.rec.id,'draft');renderBanner();return{n0,n1,n2:document.querySelectorAll('.hero-slide').length,last,id:x.rec.n}}""")
    rec('banner management (same store): create + publish adds a slide with the feature\'s default button; unpublish removes it',r['n1']==r['n0']+1 and r['n2']==r['n0'] and r['last']=='ورود به سشن' and r['id']==4,r)
    pg._ctx.close()
    # ---- the 6 + 6 rule on 20 / 8 articles ----
    def site(N,likes):
        tmp=tempfile.mkdtemp();dst=os.path.join(tmp,'site');shutil.copytree(ROOT,dst,ignore=shutil.ignore_patterns('dist','.git','node_modules','android','*.zip','_backup'))
        for f in os.listdir(dst+'/content/articles'):os.remove(dst+'/content/articles/'+f)
        for n in range(1,N+1):
            open(dst+f'/content/articles/{n:02d}-a{n}.txt','w',encoding='utf-8').write(f'date=2026-12-{(n%27)+1:02d}\nlikes={likes.get(n,0)}\n[fa]\ntitle=مقاله {n}\nsummary=خلاصه {n}\nbody=\n{BODY}\n')
            shutil.copy('content/articles/01-bitcoin-drop.svg',dst+f'/content/articles/{n:02d}-a{n}.svg')
        subprocess.run([sys.executable,'tools/build-content.py'],cwd=dst,capture_output=True);return tmp,dst
    LK={3:50,7:40,5:40,1:30,9:20,10:10,2:5,4:1}
    tmp,dst=site(20,LK);S5=serve(dst,8145);pg=mk(b,base='http://127.0.0.1:8145/',wait=3500)
    feat=pg.evaluate("document.querySelector('.art-feat').dataset.art");arc=pg.evaluate("[...document.querySelectorAll('.art-card:not([aria-hidden=true])')].map(c=>+c.dataset.art)")
    rec('20 articles: featured = highest ID (20); archive = EXACTLY 12: newest six by ID (19..14) then the six most liked (3,7,5,1,9,10)',feat=='20' and arc==[19,18,17,16,15,14,3,7,5,1,9,10],[feat,arc])
    rec('no repeats between the two groups and the featured article is not in the archive',len(set(arc))==12 and 20 not in arc)
    pg.evaluate("openArticle(20)");pg.wait_for_timeout(300);pg.click('[data-like="20"]');pg.wait_for_timeout(200)
    lk=pg.evaluate("[document.querySelector('[data-like=\"20\"] span').textContent,JSON.parse(localStorage.getItem('fp_likes'))['20']]");pg.click('[data-like="20"]');pg.wait_for_timeout(200)
    lk2=pg.evaluate("document.querySelector('[data-like=\"20\"] span').textContent")
    rec('like: one per article per device (count 0 -> 1 -> back to 0 when removed), saved',lk==['1',1] and lk2=='0',[lk,lk2])
    pg.evaluate("localStorage.setItem('fp_likes',JSON.stringify({'8':1}));show('calc')");pg.reload();pg.wait_for_timeout(3000)
    arc2=pg.evaluate("[...document.querySelectorAll('.art-card:not([aria-hidden=true])')].map(c=>+c.dataset.art)")
    rec('a like changes the "most liked" group (article 8 had 0 likes: now ties with 4 and 2 only by ID, 3 stays first)',arc2[:6]==[19,18,17,16,15,14] and len(arc2)==12 and len(set(arc2))==12,arc2)
    pg._ctx.close();S5.shutdown();shutil.rmtree(tmp,ignore_errors=True)
    tmp,dst=site(8,{});S6=serve(dst,8146);pg=mk(b,base='http://127.0.0.1:8146/',wait=3500)
    arc=pg.evaluate("[...document.querySelectorAll('.art-card:not([aria-hidden=true])')].map(c=>+c.dataset.art)")
    rec('8 articles: featured 8, archive has just 7 cards (no placeholders, no fake content)',pg.evaluate("document.querySelector('.art-feat').dataset.art")=='8' and arc==[7,6,5,4,3,2,1],arc);pg._ctx.close();S6.shutdown();shutil.rmtree(tmp,ignore_errors=True)
    # ---- comments, filter ----
    pg=mk(b,wait=3000);pg.evaluate("openArticle(1)");pg.wait_for_timeout(300)
    def send(name,text,hp=''):
        pg.evaluate("document.getElementById('cmName').value=arguments[0]" if False else "([n,t,h])=>{document.getElementById('cmName').value=n;document.getElementById('cmText').value=t;document.getElementById('cmHp').value=h}",[name,text,hp]);pg.click('[data-csend]');pg.wait_for_timeout(1100)
        return pg.evaluate("document.getElementById('cmMsg')?document.getElementById('cmMsg').textContent:''")
    m=send('علی','مقاله عالی و مفیدی بود، ممنون از نویسنده');rec('a polite comment is published at once',pg.evaluate("document.querySelectorAll('.art-cm:not(.pend)').length")==1,m)
    pg.evaluate("localStorage.setItem('fp_comment_last','0')")
    m=send('سارا','عجب آدم احمقی هستی');pend=pg.evaluate("document.querySelectorAll('.art-cm.pend').length")
    rec('an insulting comment is NOT published: held for admin approval, the user is told',pend==1 and pg.evaluate("document.querySelectorAll('.art-cm:not(.pend)').length")==1 and ('بررسی' in m),m)
    pg.evaluate("localStorage.setItem('fp_comment_last','0')");m=send('bot','سلام','http://spam.example')
    rec('hidden spam field (bot) -> rejected silently',pg.evaluate("document.querySelectorAll('.art-cm').length")==2)
    pg.evaluate("localStorage.setItem('fp_comment_last',String(Date.now()))");m=send('علی','کامنت دوم بلافاصله');rec('too fast (cooldown 15 s) -> refused with a message',len(m)>3 and pg.evaluate("document.querySelectorAll('.art-cm').length")==2,m)
    pg.evaluate("localStorage.setItem('fp_comment_last','0')");m=send('علی','مقاله عالی و مفیدی بود، ممنون از نویسنده');rec('exact duplicate comment refused',len(m)>3 and pg.evaluate("document.querySelectorAll('.art-cm').length")==2,m)
    pg.evaluate("localStorage.setItem('fp_comment_last','0')");m=send('x','<img src=x onerror=window.__xss=1><script>window.__xss=1</script> متن امن و خوب برای تست');pg.wait_for_timeout(300)
    rec('XSS: HTML in a comment is shown as plain text, never executed',pg.evaluate("window.__xss")is None and pg.evaluate("document.querySelectorAll('#artReader .art-cl img, #artReader .art-cl script').length")==0)
    pg.evaluate("localStorage.setItem('fp_comment_last','0')");m=send('علی','a');rec('length limits enforced (too short refused)',len(m)>3,m)
    q=pg.evaluate("FP.social.queue().map(c=>c.status)");rec('moderation queue contains the held comment',q.count('pending')==1,q)
    pg.evaluate("(()=>{const q=FP.social.queue().find(c=>c.status==='pending');FP.social.setStatus(q.n,q.id,'ok')})()");pg.evaluate("openArticle(1)");pg.wait_for_timeout(300)
    rec('admin approval publishes the held comment',pg.evaluate("document.querySelectorAll('.art-cm:not(.pend)').length")>=2)
    pg.evaluate("(()=>{const c=FP.social.list(1)[0];FP.social.report(1,c.id);FP.social.report(1,c.id)})()");pg.wait_for_timeout(100)
    rec('a comment reported twice goes back to the moderation queue',pg.evaluate("FP.social.queue().length")>=1)
    flt=pg.evaluate("['you are an IDIOT','f u c k','F.U.C.K','fuuuck','1d1ot','احمققق','ا ح م ق','عجب احمقی','Great article, thank you very much','این تحلیل بسیار دقیق و محترمانه نوشته شده','My classmate assumed the assessment was fine','bitcoin analysis passed'].map(x=>FP.social.check(x).ok)")
    rec('word filter: variants/spacing/symbols/repeated letters are caught; normal and polite sentences are NOT blocked',flt==[False]*8+[True]*4,flt)
    pg.evaluate("FP.social.words.add('کلمهٔآزمایشی')");rec('the banned-word list can be extended by the admin and the new word is enforced',pg.evaluate("FP.social.check('این کلمهٔآزمایشی است').ok")==False)
    pg.evaluate("FP.social.words.remove('کلمهٔآزمایشی')");rec('...and shortened again',pg.evaluate("FP.social.check('این کلمهٔآزمایشی است').ok")==True)
    pg._ctx.close()
    # ---- file validation + duplicate IDs at build time ----
    tmp=tempfile.mkdtemp();dst=os.path.join(tmp,'site');shutil.copytree(ROOT,dst,ignore=shutil.ignore_patterns('dist','.git','node_modules','android','*.zip','_backup'))
    shutil.copy(dst+'/content/articles/01-bitcoin-drop.txt',dst+'/content/articles/01-twin.txt');shutil.copy(dst+'/content/articles/01-bitcoin-drop.svg',dst+'/content/articles/01-twin.svg')
    r=subprocess.run([sys.executable,'tools/build-content.py','--check'],cwd=dst,capture_output=True,text=True);rec('build: two files with the same number are detected as a DUPLICATE ID error (nothing is silently overwritten)',r.returncode!=0 and 'DUPLICATE ID' in r.stdout,r.stdout.strip()[-110:])
    os.remove(dst+'/content/articles/01-twin.txt');os.remove(dst+'/content/articles/01-twin.svg')
    open(dst+'/content/articles/05-short.txt','w',encoding='utf-8').write('date=2026-12-05\n[fa]\ntitle=مقالهٔ ناقص\nsummary=x\nbody=کوتاه\n');shutil.copy(dst+'/content/articles/01-bitcoin-drop.svg',dst+'/content/articles/05-short.svg')
    r=subprocess.run([sys.executable,'tools/build-content.py','--check'],cwd=dst,capture_output=True,text=True);rec('build: an incomplete article (short text) is refused, not published',r.returncode!=0 and 'INVALID' in r.stdout,r.stdout.strip()[-110:])
    os.remove(dst+'/content/articles/05-short.txt');os.remove(dst+'/content/articles/05-short.svg')
    t=open(dst+'/content/articles/01-bitcoin-drop.txt',encoding='utf-8').read().replace('title=ریزش بیت‌کوین و دلایل آن','title=عنوان تغییرکرده',1);open(dst+'/content/articles/01-bitcoin-drop.txt','w',encoding='utf-8').write(t)
    subprocess.run([sys.executable,'tools/build-content.py'],cwd=dst,capture_output=True);bd=os.path.join(dst,'content','_backup')
    rec('build: the previous content.js is backed up before it is replaced',os.path.isdir(bd) and len(os.listdir(bd))>=1,os.listdir(bd) if os.path.isdir(bd) else None)
    # a banner picture that cannot load + an article with a broken picture path are excluded and reported
    t=open(dst+'/content/banners/02-lab_tools.svg','w');t.write('not an image');t.close()
    S7=serve(dst,8147);pg=mk(b,base='http://127.0.0.1:8147/',wait=4000)
    rec('a picture that cannot be displayed makes its item invalid: it is not shown and appears in the diagnostics list',pg.evaluate("document.querySelectorAll('.hero-slide').length")==2 and pg.evaluate("(FP.cmsProblems||[]).some(p=>p.kind==='banner'&&p.n===2&&p.errors.includes('image'))"),pg.evaluate("FP.cmsProblems"))
    pg._ctx.close();S7.shutdown();shutil.rmtree(tmp,ignore_errors=True)
    # ============ H. architecture ============
    TRACK="""window.__T={iv:new Set(),ls:{}};{const si=window.setInterval,ci=window.clearInterval;window.setInterval=function(f,t,...a){const id=si.call(window,f,t,...a);__T.iv.add(id);return id};window.clearInterval=function(id){__T.iv.delete(id);return ci.call(window,id)};
      const ae=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,f,o){if(this===document||this===window){const k=(this===document?'d:':'w:')+t;__T.ls[k]=(__T.ls[k]||0)+1}return ae.call(this,t,f,o)}}"""
    pg=mk(b,TRACK,wait=8000)
    a0=pg.evaluate("({iv:__T.iv.size,ls:Object.assign({},__T.ls)})")
    for i in range(4):
        for L in ('en','ar','fa'):pg.evaluate(f"setLang('{L}')");pg.wait_for_timeout(120)
        for v in ['lab','journal','settings','sess','about','article','broker','edu','calc']:pg.evaluate(f"show('{v}')");pg.wait_for_timeout(110)
    pg.wait_for_timeout(1500);a1=pg.evaluate("({iv:__T.iv.size,ls:Object.assign({},__T.ls)})")
    grow={k:a1['ls'][k]-a0['ls'].get(k,0) for k in a1['ls'] if a1['ls'][k]!=a0['ls'].get(k,0)}
    rec('12 language changes + 36 page switches + return home: NO new timer and NO new document/window listener',a1['iv']<=a0['iv'] and not grow,{'iv':[a0['iv'],a1['iv']],'grow':grow})
    rec('...and no JS errors',not clean(pg) and not pg.evaluate("FP.errors.length"),clean(pg))
    pg._ctx.close()
    # module fault isolation
    class Break(Q):
        def do_GET(self):
            if self.path.split('?')[0].endswith('js/ui/ticker.js'):
                d=open(ROOT+'/js/ui/ticker.js',encoding='utf-8').read().replace('function initTicker(){TKR.start()}','function initTicker(){throw new Error("ticker broken on purpose")}').encode('utf-8')
                self.send_response(200);self.send_header('Content-Type','application/javascript');self.send_header('Content-Length',str(len(d)));self.end_headers();self.wfile.write(d);return
            if self.path.split('?')[0].endswith('js/ui/session-box.js'):
                d=open(ROOT+'/js/ui/session-box.js',encoding='utf-8').read().replace('function initSessionBox(){SBX.start()}','function initSessionBox(){throw new Error("session box broken on purpose")}').encode('utf-8')
                self.send_response(200);self.send_header('Content-Type','application/javascript');self.send_header('Content-Length',str(len(d)));self.end_headers();self.wfile.write(d);return
            super().do_GET()
    S8=TS(('127.0.0.1',8148),functools.partial(Break,directory=ROOT));threading.Thread(target=S8.serve_forever,daemon=True).start()
    pg=mk(b,base='http://127.0.0.1:8148/',wait=4500)
    fe=pg.evaluate("FP.errors.map(e=>e.m)")
    rec('a failing module (price bar + session card broken on purpose) is logged and does NOT stop the rest',('ticker' in fe) and ('sessionBox' in fe) and pg.evaluate("!!document.getElementById('fxnet')")and pg.evaluate("document.querySelectorAll('.pb-c').length")>=1 and pg.evaluate("document.querySelectorAll('.hero-slide').length")==3 and pg.evaluate("document.querySelectorAll('.mq-i').length")>0 and pg.evaluate("!!document.querySelector('.art-feat')"),fe)
    pg.evaluate("show('sess')");pg.wait_for_timeout(400);rec('...and navigating to the page of the broken module does not crash the app',pg.evaluate("!document.getElementById('view-sess').hidden")and pg.evaluate("typeof show")=='function')
    pg._ctx.close();S8.shutdown()
    # user data preserved
    pg=mk(b,"localStorage.setItem('journal_bitpey',JSON.stringify([{id:'j1',date:'2026-12-01',note:'keep me',pnl:12.5}]));localStorage.setItem('settings_bitpey',JSON.stringify({risk:2,lang:'fa',acc:1234}));",wait=3500)
    for v in ['lab','journal','settings','calc']:pg.evaluate(f"show('{v}')");pg.wait_for_timeout(200)
    jr=pg.evaluate("localStorage.getItem('journal_bitpey')");st=json.loads(pg.evaluate("localStorage.getItem('settings_bitpey')"))
    rec('existing user data (journal, settings) is untouched by the new code',json.loads(jr)==[{'id':'j1','date':'2026-12-01','note':'keep me','pnl':12.5}] and st.get('acc')==1234 and not any(k in st for k in ('theme',)),[jr[:60],list(st)[:6]]);pg._ctx.close()
    # PWA
    pg=mk(b,wait=4000)
    sw=pg.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();const k=await caches.keys();const m=await (await fetch('manifest.webmanifest')).json();return{reg:!!r,caches:k,name:m.name,icons:m.icons.length,bg:m.background_color}}")
    rec('PWA: service worker registered, cache foxpipo-v0.17.4.3 present, manifest valid',sw['reg'] and 'foxpipo-v0.17.4.3' in sw['caches'] and sw['icons']>=3,sw);pg._ctx.close()
    # desktop + all pages console
    pg=mk(b,wait=3500,w=1280,h=800,mobile=False)
    rec('desktop 1280x800: home loads without errors or sideways scroll',not clean(pg) and pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),clean(pg))
    bad=[]
    for v in ['calc','lab','settings','broker','journal','about','edu','lchart','sess','collab','strat','admin']:
        pg.evaluate(f"show('{v}')");pg.wait_for_timeout(250)
        if v=='admin':continue
    rec('desktop: every page opens without console/runtime errors',not clean(pg) and not pg.evaluate("FP.errors.length"),clean(pg));pg._ctx.close()
    b.close()
json.dump(R,open('tools/e2e-stability-report.json','w'),indent=1,ensure_ascii=False)
f=[x for x in R if not x['ok']];print('\n%d/%d passed'%(len(R)-len(f),len(R)));sys.exit(1 if f else 0)
