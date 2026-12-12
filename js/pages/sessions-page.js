/* FOXPIPO v0.17.4.3 — Sessions page (real page)
   file: js/pages/sessions-page.js   module: session-clock/ (see session-clock/README.md)   settings + texts: config/sessions.config.js, config/sessions.education.js
   - The module is mounted into #sessMount when the page opens and removed when you leave (no timers run while it is hidden).
   - It shares ONE engine with the home card (FP.session.engine): the time zone / market view chosen here is used there too, and the app language
     (FoxSession.setLang) and the Settings page time-zone selector drive both. On a language change the page is re-mounted so every text follows.
   - Below the clock: the educational cards (volume, behaviour, tips) from config/sessions.education.js, with the London–New York overlap hours of TODAY (daylight saving included).
   - The New York high-volume warning shows at the top while it is active. */
(function(){
  let inst=null;
  const KEY='foxsession_prefs';
  function prefs(){try{return JSON.parse(localStorage.getItem(KEY)||'null')||{}}catch(e){return{}}}
  function savePrefs(p){try{localStorage.setItem(KEY,JSON.stringify(Object.assign(prefs(),p)))}catch(e){}}
  function alertBox(){
    const box=$('sessAlert');if(!box)return;const a=FP.session.lastAlert||(FP.session.engine&&FP.sessionAlerts.current(FP.session.engine.getSnapshot()));
    box.hidden=!a;if(a){box.textContent=a.text;box.dataset.kind=a.kind}
  }
  function pad(n){return String(n).padStart(2,'0')}
  function overlapToday(tz){                                  // London 08:00(London) .. New York 17:00(New York) of today, in the chosen zone
    const E=FP.session.engine,U=FoxSession.util;if(!E)return'';
    const now=E.getSnapshot().now,p=U.parts(now,tz),sess=id=>E.cfg.sessions.find(s=>s.id===id);
    const lo=sess('london'),ny=sess('newyork');if(!lo||!ny)return'';
    const hm=x=>x.split(':').map(Number),ps=(s,at)=>{const q=U.parts(now,s.tz),h=hm(at);return U.zonedToUtc(q.y,q.mo,q.d,h[0],h[1],s.tz)};
    const a=ps(ny,ny.start),b=ps(lo,lo.end);if(b<=a)return'';
    return t('sess_edu_now').replace('{a}',U.clockLabel(a,tz)).replace('{b}',U.clockLabel(b,tz)).replace('{z}',U.gmtLabel(tz,a));
  }
  function edu(){
    const box=$('sessEdu'),E=FP.config.sessionsEdu;if(!box||!E)return;
    const L=k=>(k&&(k[lang]||k.fa))||'';
    let h='<h2>'+esc(t('sess_edu_t'))+'</h2>';
    const ov=FP.session.engine?overlapToday(FP.session.engine.cfg.timezone):'';if(ov)h+='<p class="sess-edu-now">'+esc(ov)+'</p>';
    ['volume','behavior','tips'].forEach(g=>{
      const items=E.items.filter(i=>i.cat===g);if(!items.length)return;
      h+='<h3>'+esc(L(E.groups[g]))+'</h3>'+items.map(i=>'<div class="sess-edu-c">'+esc(L(i))+(i.est?'<span class="est">'+esc(lang==='en'?'estimate':lang==='ar'?'تقدير':'تخمینی')+'</span>':'')+'</div>').join('');
    });
    box.innerHTML=h+'<p class="sess-edu-note">'+esc(L(E.disclaimer))+'</p>';
  }
  function enter(){
    if(typeof FoxSession==='undefined'||!FP.session.engine||inst)return;
    FoxSession.setLang(lang);
    inst=FoxSession.mount('#sessMount',{engine:FP.session.engine,glass:false});
    inst.on('tick',alertBox);alertBox();edu();
  }
  function leave(){
    if(!inst)return;try{inst.unmount()}catch(e){}inst=null;
    if(FP.session.engine)FP.session.engine.start(1000);           // unmount stops the shared engine: restart it for the home card
    SBX.rebuild();
  }
  /* Settings page: one global time-zone selector for the clock, the card and the page */
  function tzSelect(){
    const sel=$('set_sess_tz');if(!sel||!FP.session.engine)return;const E=FP.session.engine;
    sel.innerHTML=E.cfg.zones.map(z=>'<option value="'+esc(z.tz)+'">'+esc(FoxSession.zoneLabel(z.tz,z.label))+'</option>').join('');sel.value=E.cfg.timezone;
  }
  const sel=$('set_sess_tz');
  if(sel)sel.addEventListener('change',()=>{const E=FP.session.engine;if(!E)return;E.setTimezone(sel.value);savePrefs({timezone:sel.value});E.tick();if(inst){leave();enter()}});
  FP.hooks.afterShow=v=>{SBX.setVisible(v==='calc');if(v==='sess')enter();else leave();if(v==='settings')tzSelect()};   // router.js calls this after every page switch
  FP.hooks.lang=()=>{FoxSession.setLang(lang);tzSelect();if(inst){leave();enter()}};
})();

FP.mod('js/pages/sessions-page.js');
