/* FOXPIPO v0.17.4.3 — thin live price bar under the menu/logo header (XAU/USD + BTC)
   file: js/ui/ticker.js   styles: css/ticker.css   markup: <div id="ticker"> in index.html
   v0.17.4.3: the bar no longer downloads anything itself. It subscribes to the price hub (js/logic/price-hub.js) — the same single live-price system as the
   home price board and the Lab price card — so there is no parallel feed. Dot: green = live, amber = stale, red = no price yet / error.
   The bar has a free area (#tkMsgs) for scrolling notes:  FP.ticker.add('id','text')  /  FP.ticker.remove('id')  (used by the New York warning). */
const TKR=(function(){
  const msgs=[];let started=false,unsub=null;
  const ROWS=[['XAUUSD','tkXau','tkXauDot'],['BTCUSD','tkBtc','tkBtcDot']];
  function paint(){
    ROWS.forEach(([id,idv,idd])=>{
      const el=$(idv),dot=$(idd);if(!el)return;const s=FP.prices.state(id),d=FP.prices.def(id);
      const prev=el.dataset.p?+el.dataset.p:null;
      el.textContent=s.price>0?f(s.price,d.decimals):'—';
      if(s.price>0&&prev!==null&&s.price!==prev){el.classList.remove('up','down');void el.offsetWidth;el.classList.add(s.price>prev?'up':'down')}
      if(s.price>0)el.dataset.p=s.price;
      if(dot){const st=s.status==='live'?'live':(s.price>0?'stale':'err');dot.className='tk-dot '+st;dot.title=st}
    });
  }
  function renderMsgs(){
    const box=$('tkMsgs');if(!box)return;
    box.hidden=!msgs.length;
    if(!msgs.length){box.innerHTML='';return}
    const line=msgs.map(m=>'<span>'+esc(m.text)+'</span>').join('');
    box.innerHTML='<div class="tk-run" style="--n:'+msgs.length+'">'+line+line+'</div>';
  }
  function start(){
    if(started||!$('ticker')||!FP.prices)return;started=true;
    FP.prices.want(ROWS.map(r=>r[0]),true);unsub=FP.prices.subscribe(paint);paint();renderMsgs();
  }
  return{
    start,refresh(){ROWS.forEach(r=>FP.prices.refresh(r[0]))},
    add(id,text){const i=msgs.findIndex(m=>m.id===id);if(i>=0){if(msgs[i].text===text)return;msgs[i].text=text}else msgs.push({id,text});renderMsgs()},
    remove(id){const i=msgs.findIndex(m=>m.id===id);if(i>=0){msgs.splice(i,1);renderMsgs()}}
  };
})();
function initTicker(){TKR.start()}
FP.ticker=TKR;

FP.mod('js/ui/ticker.js');
