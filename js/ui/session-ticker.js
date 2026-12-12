/* FOXPIPO v0.17.4.3 — information strip under the session card (home page)
   file: js/ui/session-ticker.js   styles: css/session-box.css (.sb-tk)   texts: below (alerts) + config/sessions.education.js (sentences) + config/sessions.config.js (New York warning)
   Three modes, chosen every second by priority (only ONE shows at a time):
     1) ALERTS  — real session events: a session is about to open/close (<= 15 min), opened/closed in the last 10 min, London+New York overlap, the New York
                  high-volume warning. Important ones (New York, London, the overlap, the warning) are RED, others amber. Nothing is invented; an alert disappears when it is no longer true.
     2) NEWS    — economic-calendar events (high = red) in the next 60 min. Stays EMPTY until a real calendar is connected (FoxSession.calendar); no sample news.
     3) TIPS    — short educational sentences from config/sessions.education.js, scrolling, when there is no alert / news.
   The line is re-rendered only when its content changes, so the scrolling never restarts every second. */
FP.sessionTicker=(function(){
  const D={
    fa:{alert:'هشدار',news:'خبر',tip:'نکته',opens:'{s} تا {t} دیگر باز می‌شود',closes:'{s} تا {t} دیگر بسته می‌شود',opened:'{s} باز شد',closed:'{s} بسته شد',overlap:'همپوشانی {s} — {t} تا پایان',news_in:'{title}{cur} — {t} دیگر'},
    en:{alert:'ALERT',news:'NEWS',tip:'TIP',opens:'{s} opens in {t}',closes:'{s} closes in {t}',opened:'{s} has opened',closed:'{s} has closed',overlap:'{s} overlap — {t} left',news_in:'{title}{cur} — in {t}'},
    ar:{alert:'تنبيه',news:'خبر',tip:'معلومة',opens:'تُفتح {s} بعد {t}',closes:'تُغلق {s} بعد {t}',opened:'فُتحت {s}',closed:'أُغلقت {s}',overlap:'تداخل {s} — متبقي {t}',news_in:'{title}{cur} — بعد {t}'}
  };
  const tx=(k,v)=>{let s=(D[lang]||D.fa)[k]||D.fa[k]||k;return v?s.replace(/\{(\w+)\}/g,(m,x)=>v[x]!=null?v[x]:m):s};
  const IMPORTANT={newyork:1,london:1};
  const recent=[];let lastKey='',tipIdx=0,tipAt=0;
  function mm(ms){ms=Math.max(0,Math.floor(ms/1000));const h=Math.floor(ms/3600),m=Math.floor(ms%3600/60),s=ms%60,p=n=>String(n).padStart(2,'0');return h?p(h)+':'+p(m)+':'+p(s):p(m)+':'+p(s)}
  function onEvent(e){                                    // engine 'open' / 'close' events -> kept for 10 minutes, one per (type,session,minute)
    const E=FP.session&&FP.session.engine;if(!E)return;const now=E.getSnapshot().now;        // the engine's clock (real time, or simulated time in tests)
    const k=e.type+'|'+e.id+'|'+Math.floor(now/60000);if(recent.some(r=>r.k===k))return;
    recent.push({k,type:e.type,id:e.id,name:e.name,at:now});while(recent.length>8)recent.shift();
  }
  function alerts(snap){
    const out=[],now=snap.now;
    const w=FP.sessionAlerts&&FP.sessionAlerts.current(snap);if(w)out.push({k:'nyw'+w.kind,red:true,text:w.text});
    snap.sessions.forEach(s=>{
      if(!s.open&&s.msToOpen!=null&&s.msToOpen<=15*60000)out.push({k:'o'+s.id,red:!!IMPORTANT[s.id],text:tx('opens',{s:s.name,t:mm(s.msToOpen)}),live:1});
      if(s.open&&s.msToClose!=null&&s.msToClose<=15*60000)out.push({k:'c'+s.id,red:!!IMPORTANT[s.id],text:tx('closes',{s:s.name,t:mm(s.msToClose)}),live:1});
    });
    recent.filter(r=>now-r.at>=0&&now-r.at<=10*60000).forEach(r=>out.push({k:'r'+r.k,red:!!IMPORTANT[r.id],text:tx(r.type==='open'?'opened':'closed',{s:r.name})}));
    if(snap.overlap.active&&snap.overlap.msToEnd!=null)out.push({k:'ov',red:!!snap.overlap.highlight,text:tx('overlap',{s:snap.overlap.names,t:mm(snap.overlap.msToEnd)}),live:1});
    return out;
  }
  function news(snap){
    const FS=window.FoxSession;if(!FS||!FS.calendar||!FS.calendar.enabled)return[];
    return FS.calendar.events.filter(e=>FS.calendar.levels[e.impact]&&e.at>=snap.now&&e.at-snap.now<=60*60000).sort((a,b)=>a.at-b.at).slice(0,4)
      .map(e=>({k:'n'+e.id,red:e.impact==='high',text:tx('news_in',{title:e.title,cur:e.currency?' ('+e.currency+')':'',t:mm(e.at-snap.now)}),live:1}));
  }
  function tips(){
    const E=FP.config.sessionsEdu;if(!E)return[];const L=E.items.filter(i=>i.fa);if(!L.length)return[];
    if(Date.now()-tipAt>45000){tipAt=Date.now();tipIdx=(tipIdx+1)%L.length}     // one sentence at a time, changes every 45 s
    const i=L[tipIdx];return[{k:'tip'+i.id+lang,red:false,text:i[lang]||i.fa}];
  }
  function update(snap){
    const el=document.getElementById('sbTk');if(!el)return;
    let mode='tip',items=alerts(snap);
    if(items.length)mode='alert';else{items=news(snap);if(items.length)mode='news';else items=tips()}
    const live=items.some(i=>i.live);
    const key=mode+'|'+lang+'|'+items.map(i=>i.k+(i.live?'':'#'+i.text)).join(',');      // live (countdown) texts update in place, no restart
    if(key!==lastKey){
      lastKey=key;
      el.dataset.mode=mode;
      const body=items.map((i,n)=>'<span class="sb-tk-i'+(i.red?' red':'')+'" data-k="'+esc(i.k)+'">'+esc(i.text)+'</span>').join('');
      const long=items.reduce((a,i)=>a+i.text.length,0)>46||items.length>1;
      el.innerHTML='<b class="sb-tk-tag '+mode+'">'+esc(tx(mode==='alert'?'alert':mode==='news'?'news':'tip'))+'</b><div class="sb-tk-view"><div class="sb-tk-run'+(long?' run':'')+'" style="--n:'+Math.max(1,Math.ceil(items.reduce((a,i)=>a+i.text.length,0)/12))+'">'+body+(long?body:'')+'</div></div>';
    }else if(live){
      items.forEach(i=>{if(!i.live)return;el.querySelectorAll('[data-k="'+i.k+'"]').forEach(n=>{if(n.textContent!==i.text)n.textContent=i.text})});
    }
  }
  return{update,onEvent,reset(){lastKey=''}};
})();

FP.mod('js/ui/session-ticker.js');
