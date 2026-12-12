/* FOXPIPO v0.17.4.3 — live price hub (ONE system for every live price in the app)
   file: js/logic/price-hub.js   used by: js/ui/price-board.js (home board), js/ui/ticker.js (thin price bar)   XAU/USD quote itself: goldSpotQuote() in js/logic/price-feed.js
   - A symbol is a PROVIDER:  FP.prices.register({id:'XAUUSD', label:'XAU/USD', decimals:2, interval:60000, fetch:async()=>({price, at:<ms>})})
     Everything registered here appears automatically in the board's symbol picker — the list is NOT hard-coded in the board.
   - One scheduler (one timer) polls only the symbols somebody needs (board selection + price-bar symbols), pauses in hidden tabs, refreshes on return.
   - Honesty: a quote older than its stale limit is shown as STALE with its real time, never as live; a failed download keeps the old value but marks it
     stale / error. `delayed:true` providers (daily reference rates) are never labelled live.
   - Change / %: against the first valid price this device saw today (UTC day), saved per symbol — no invented data. */
FP.prices=(function(){
  const REG={},ST={},subs=[],need={};let timer=0,started=false,order=[];
  const BASE_KEY='fp_pxbase',SEL_KEY='fp_board';
  const todayUTC=()=>new Date().toISOString().slice(0,10);
  function loadBase(){try{return JSON.parse(localStorage.getItem(BASE_KEY)||'{}')||{}}catch(e){return{}}}
  function saveBase(b){try{localStorage.setItem(BASE_KEY,JSON.stringify(b))}catch(e){}}
  async function getJSON(url,ms){const c=new AbortController(),to=setTimeout(()=>c.abort(),ms||10000);try{const r=await fetch(url,{cache:'no-store',signal:c.signal,headers:{'Accept':'application/json'}});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(to)}}
  function register(def){
    if(!def||!def.id||typeof def.fetch!=='function')return false;
    REG[def.id]=Object.assign({decimals:2,interval:60000,staleMs:180000,delayed:false,label:def.id},def);
    if(!ST[def.id])ST[def.id]={price:null,at:0,status:'wait',change:null,pct:null,tried:0,busy:false};
    if(order.indexOf(def.id)<0)order.push(def.id);
    emit();return true;
  }
  const emit=()=>subs.slice().forEach(fn=>{try{fn()}catch(e){FP.errors.push({m:'prices.sub',e:String(e)})}});
  function statusOf(id){const d=REG[id],s=ST[id];if(!(s.price>0))return s.status==='err'?'err':'wait';return Date.now()-s.at<=d.staleMs?(d.delayed?'delayed':'live'):'stale'}
  function apply(id,price,at){
    const d=REG[id],s=ST[id];if(!d||!Number.isFinite(price)||price<=0)return false;
    s.price=price;s.at=Number.isFinite(at)&&at>0?at:Date.now();s.status='ok';
    const b=loadBase(),day=todayUTC();if(!b[id]||b[id].day!==day){b[id]={day,open:price};saveBase(b)}
    const o=b[id].open;s.change=price-o;s.pct=o>0?(price-o)/o*100:null;emit();return true;
  }
  async function refresh(id){
    const d=REG[id],s=ST[id];if(!d||s.busy)return;s.busy=true;s.tried=Date.now();
    try{
      if(id==='XAUUSD'&&typeof pxSource!=='undefined'&&pxSource==='feed'&&Date.now()-goldLastAt<55000&&num('px')>0){apply(id,num('px'),goldLastAt)}   // the Lab price card just downloaded it
      else{const q=await d.fetch();if(!q||q.stale){s.status=s.price>0?'stale':'err'}else apply(id,q.price,q.at)}
    }catch(e){s.status=s.price>0?s.status:'err'}
    finally{s.busy=false;emit()}
  }
  function tick(){
    if(document.hidden)return;const n=Date.now();
    Object.keys(need).forEach(id=>{const d=REG[id],s=ST[id];if(d&&need[id]>0&&n-s.tried>=d.interval)refresh(id)});
  }
  function start(){
    if(started)return;started=true;timer=setInterval(tick,5000);tick();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){Object.keys(need).forEach(id=>{if(need[id]>0)ST[id].tried=0});tick()}});
  }
  /* who needs which symbol: need('XAUUSD', +1) while something displays it */
  function want(ids,on){ids.forEach(id=>{need[id]=Math.max(0,(need[id]||0)+(on?1:-1))});if(started)tick()}
  /* ---- the board's saved choice: ordered list of enabled ids ---- */
  function selection(){
    let sel=null;try{sel=JSON.parse(localStorage.getItem(SEL_KEY)||'null')}catch(e){}
    const def=FP.config.board&&FP.config.board.defaults||['XAUUSD','BTCUSD'];
    sel=Array.isArray(sel)?sel:def;return sel.filter(id=>REG[id]);
  }
  function setSelection(ids){try{localStorage.setItem(SEL_KEY,JSON.stringify(ids.filter(id=>REG[id])))}catch(e){}emit()}
  /* ---- built-in providers (real sources only) ---- */
  register({id:'XAUUSD',label:'XAU/USD',name:{fa:'طلا',en:'Gold',ar:'الذهب'},decimals:2,interval:60000,
    fetch:async()=>{const q=await goldSpotQuote();return{price:q.price,at:q.stamp,stale:q.stale}}});
  const cb=async(pair)=>{try{const j=await getJSON('https://api.coinbase.com/v2/prices/'+pair+'/spot');const p=Number(j&&j.data&&j.data.amount);if(p>0)return{price:p,at:Date.now()}}catch(e){}
    const sym=pair.replace('-USD','USDT');const j2=await getJSON('https://api.binance.com/api/v3/ticker/price?symbol='+sym);const p2=Number(j2&&j2.price);if(!(p2>0))throw new Error('bad');return{price:p2,at:Date.now()}};
  register({id:'BTCUSD',label:'BTC/USD',name:{fa:'بیت‌کوین',en:'Bitcoin',ar:'بيتكوين'},decimals:2,interval:30000,fetch:()=>cb('BTC-USD')});
  register({id:'ETHUSD',label:'ETH/USD',name:{fa:'اتریوم',en:'Ethereum',ar:'إيثيريوم'},decimals:2,interval:30000,fetch:()=>cb('ETH-USD')});
  register({id:'EURUSD',label:'EUR/USD',name:{fa:'یورو/دلار (مرجع روزانه ECB)',en:'EUR/USD (ECB daily reference)',ar:'يورو/دولار (مرجع ECB اليومي)'},decimals:4,interval:900000,staleMs:36*3600000,delayed:true,
    fetch:async()=>{const j=await getJSON('https://api.frankfurter.app/latest?from=EUR&to=USD');const p=Number(j&&j.rates&&j.rates.USD);if(!(p>0))throw new Error('bad');return{price:p,at:Date.parse(j.date+'T16:00:00Z')||Date.now()}}});
  return{register,list:()=>order.map(id=>REG[id]),def:id=>REG[id],state:id=>Object.assign({},ST[id],{status:statusOf(id)}),status:statusOf,
    subscribe:fn=>{subs.push(fn);return()=>{const i=subs.indexOf(fn);if(i>=0)subs.splice(i,1)}},start,want,refresh,ingest:(id,p,at)=>{if(REG[id])apply(id,p,at)},selection,setSelection};
})();

FP.mod('js/logic/price-hub.js');
