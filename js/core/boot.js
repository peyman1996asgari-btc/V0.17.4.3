/* FOXPIPO — start-up: integrity check, initial state, optional effects
   file: js/core/boot.js (must be the LAST script in index.html) */
function fpCheckModules(){
  const expected=[...document.scripts].map(s=>s.getAttribute('src')||s.getAttribute('data-src')).filter(x=>x&&!/^https?:/.test(x)&&x!=='js/core/boot.js');
  const missing=expected.filter(x=>!FP.modules.includes(x));
  window.FPcheck={expected,loaded:FP.modules.slice(),missing};
  if(missing.length){
    const d=document.createElement('div');
    d.setAttribute('role','alert');
    d.style.cssText='position:fixed;z-index:2000;left:8px;right:8px;top:8px;padding:10px 12px;border-radius:10px;background:#7a1020;color:#fff;font:13px/1.7 Tahoma,sans-serif;direction:ltr;text-align:left;white-space:pre-wrap';
    d.textContent='Incomplete or missing files (re-upload them completely):\n'+missing.join('\n');
    document.body.appendChild(d);
  }
  return missing;
}
$('brand').addEventListener('click',()=>{const b=$('brand');b.classList.remove('play');void b.offsetWidth;b.classList.add('play')});   // tap the logo = replay
(function boot(){
  const bad=fpCheckModules();
  try{
    /* v0.17.4.3: every step runs through FP.safe — a failing optional module is logged (FP.errors) and the rest of the app keeps working */
    const S=FP.safe;
    S('langChips',()=>renderLangChips());S('defaults',()=>applyDefaults());S('settings',()=>loadSettings());
    S('form',()=>{prevAcc=$('acc').value;e2m=$('e2').value.trim()!=='';if(!$('j_date').value)$('j_date').value=localDateString();if(!$('j_time').value)$('j_time').value=localTimeString()});
    S('dailyRisk',()=>loadDailyRiskSettings());S('applyLang',()=>applyLang());S('journal',()=>renderJournal());
    show('calc',{init:true});
    $('tr').textContent='';
    S('goldFeed',()=>updateGoldFeed());S('icons+run',()=>{paintIcons();run()});
    S('footer',()=>{if(typeof renderFooter==='function')renderFooter()});
    const F=FP.config.app.flags;
    /* the opening clip goes first; heavy work (particles, menu cubes, price hub, ticker network, 3D scene) starts when it is over */
    S('splash',()=>{if(F.splash&&typeof initSplash==='function')initSplash();else{const sp=$('splash');if(sp)sp.remove()}});
    FP.afterSplash(()=>{
      S('hero3d',()=>{if((F.hero3d||(FP.mode&&FP.mode.old))&&typeof initHero3D==='function')initHero3D()});
      S('menuCubes',()=>{if(typeof buildMenuCubes==='function')buildMenuCubes()});
      S('content',()=>{if(FP.cms)FP.cms.load().then(()=>{if(typeof renderArticles==='function')renderArticles();if(typeof renderBanner==='function')renderBanner()});if(FP.contentLoader)FP.contentLoader.refresh()});
      S('footerLoad',()=>{if(FP.footer)FP.footer.load()});
      S('prices',()=>{if(FP.prices)FP.prices.start()});
      S('ticker',()=>{if(typeof initTicker==='function')initTicker()});
      S('priceBoard',()=>{if(typeof initPriceBoard==='function')initPriceBoard()});
      S('sessionBox',()=>{if(typeof initSessionBox==='function')initSessionBox()});
      S('particles',()=>{if(typeof initParticles==='function')initParticles()});
      S('menuEffects',()=>{if(typeof initMenuEffects==='function')initMenuEffects()});
    });
    const fb=$('fps30btn');if(fb){const lab=()=>{$('fps30lbl').textContent='30 FPS (experimental): '+(FP.mode.fps30?'ON':'OFF')};lab();
      fb.addEventListener('click',()=>{try{localStorage.setItem('fp_fps30',FP.mode.fps30?'0':'1')}catch(e){}location.href=location.pathname+'?dev&fps30='+(FP.mode.fps30?'0':'1')})}
  }catch(err){
    console.error('FOXPIPO boot error',err);
    if(!bad.length){const d=document.createElement('div');d.style.cssText='position:fixed;z-index:2000;left:8px;right:8px;top:8px;padding:10px;border-radius:10px;background:#7a1020;color:#fff;font:12px monospace;direction:ltr';d.textContent='Startup error: '+(err&&err.message);document.body.appendChild(d)}
  }
})();

FP.mod('js/core/boot.js');
