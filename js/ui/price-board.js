/* FOXPIPO v0.17.4.3 — live price board on the home page, directly UNDER the rotating menu
   file: js/ui/price-board.js   styles: css/price-board.css   markup: <section id="priceBoard"> in views/calc.view.js   data: js/logic/price-hub.js (the one live-price system)
   - The list of symbols is NOT fixed: it is whatever is registered in FP.prices (XAU/USD, BTC/USD, ETH/USD, EUR/USD ... and any provider added later).
   - The user switches symbols on/off and changes their order (up/down) in the board's own settings; the choice is saved on the device.
   - Shows last price, change and % (against the first valid price of today on this device), connection state and the real time of the last update.
     A price older than its stale limit is shown dimmed with the word "stale" and its real time — an old price is never presented as live. */
const PBD=(function(){
  let editing=false,unsub=null;
  const nm=d=>(d.name&&(d.name[lang]||d.name.fa))||d.label;
  const tm=ms=>new Date(ms).toLocaleTimeString(lang==='fa'?'fa-IR-u-nu-latn':lang==='ar'?'ar-u-nu-latn':'en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const sign=n=>(n>0?'+':n<0?'−':'');
  function card(id){
    const d=FP.prices.def(id),s=FP.prices.state(id),st=s.status,have=s.price>0;
    const cls=st==='live'?'live':st==='delayed'?'delayed':st==='stale'?'stale':'err';
    const ch=have&&s.change!=null&&Math.abs(s.change)>=Math.pow(10,-d.decimals)?s.change:0;
    const lab={live:t('pb_live'),delayed:t('pb_delayed'),stale:t('pb_stale'),err:t('pb_err'),wait:t('pb_wait')}[st]||t('pb_wait');
    return `<div class="pb-c ${cls} ${ch>0?'up':ch<0?'down':''}" data-id="${esc(id)}" title="${esc(nm(d))}">
      <div class="pb-h"><b>${esc(d.label)}</b><i class="tk-dot ${st==='live'?'live':have?'stale':'err'}" title="${esc(lab)}"></i></div>
      <div class="pb-p pb-num">${have?esc(f(s.price,d.decimals)):'—'}</div>
      <div class="pb-ch pb-num">${have&&s.pct!=null?esc(sign(ch)+f(Math.abs(ch),d.decimals)+'  ('+sign(ch)+Math.abs(s.pct).toFixed(2)+'%)'):'&nbsp;'}</div>
      <div class="pb-s"><span>${esc(lab)}</span>${have?'<span class="pb-num">'+esc(tm(s.at))+'</span>':''}</div></div>`;
  }
  function editor(){
    const sel=FP.prices.selection(),all=FP.prices.list();
    const rows=sel.map(id=>FP.prices.def(id)).concat(all.filter(d=>sel.indexOf(d.id)<0));
    return `<div class="pb-ed" role="group" aria-label="${esc(t('pb_settings'))}">${rows.map((d,i)=>{const on=sel.indexOf(d.id)>=0,pos=sel.indexOf(d.id);
      return `<div class="pb-er"><label><input type="checkbox" data-pbon="${esc(d.id)}" ${on?'checked':''}> <b>${esc(d.label)}</b> <small>${esc(nm(d))}${d.delayed?' · '+esc(t('pb_delayed')):''}</small></label>
        <span class="pb-mv">${on?`<button type="button" data-pbup="${esc(d.id)}" ${pos===0?'disabled':''} aria-label="${esc(t('pb_up'))}">▲</button><button type="button" data-pbdn="${esc(d.id)}" ${pos===sel.length-1?'disabled':''} aria-label="${esc(t('pb_down'))}">▼</button>`:''}</span></div>`}).join('')}</div>`;
  }
  function render(){
    const box=$('priceBoard');if(!box||!FP.prices)return;
    const sel=FP.prices.selection();
    FP.prices.want(boardWanted,false);boardWanted=sel.slice();FP.prices.want(boardWanted,true);
    box.innerHTML=`<div class="pb-top"><h2>${esc(t('pb_title'))}</h2><button type="button" class="pb-gear" data-pbedit aria-expanded="${editing}" aria-label="${esc(t('pb_settings'))}">⚙</button></div>
      ${editing?editor():''}
      ${sel.length?`<div class="pb-grid">${sel.map(card).join('')}</div>`:`<p class="pb-empty">${esc(t('pb_none'))}</p>`}
      <p class="pb-note">${esc(t('pb_note'))}</p>`;
  }
  let boardWanted=[];
  function start(){
    if(unsub||!$('priceBoard')||!FP.prices)return;unsub=FP.prices.subscribe(()=>{if(!editing)render()});render();
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('#priceBoard [data-pbedit],#priceBoard [data-pbup],#priceBoard [data-pbdn]');
    if(b){const sel=FP.prices.selection();
      if(b.hasAttribute('data-pbedit')){editing=!editing;render();return}
      const id=b.dataset.pbup||b.dataset.pbdn,i=sel.indexOf(id),j=b.dataset.pbup?i-1:i+1;
      if(i>=0&&j>=0&&j<sel.length){const x=sel[i];sel[i]=sel[j];sel[j]=x;FP.prices.setSelection(sel);render()}return}
  });
  document.addEventListener('change',e=>{
    const c=e.target.closest('#priceBoard [data-pbon]');if(!c)return;
    const sel=FP.prices.selection(),id=c.dataset.pbon,i=sel.indexOf(id);
    if(c.checked&&i<0)sel.push(id);else if(!c.checked&&i>=0)sel.splice(i,1);
    FP.prices.setSelection(sel);render();
  });
  return{start,render};
})();
function initPriceBoard(){PBD.start()}
function renderPriceBoard(){PBD.render()}

FP.mod('js/ui/price-board.js');
