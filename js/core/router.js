/* FOXPIPO — page switching (show), side drawer, drawer menu actions
   file: js/core/router.js */
const VIEWS=['calc','lab','settings','broker','journal','about','edu','lchart','sess','collab','strat','article','admin'];
document.addEventListener('click',e=>{const b=e.target.closest('[data-nav]');if(b)show(b.dataset.nav==='home'?'calc':b.dataset.nav)});
/* v0.17.4.3 — navigation: every page switch goes through show(); it is recorded in the browser history, so the browser Back button and the
   Android hardware Back button (Capacitor goes back in the WebView history) return to the previous page instead of leaving the app.
   Leaving a page with unsaved work asks first (FP.guard). Every page has ONE "back to home" button (same place: end of the page). */
let CURV='calc';
function showView(v){VIEWS.forEach(x=>$('view-'+x).hidden=(x!==v));if(v==='journal')renderJournal();if(DEVV[v])renderDev(v);if(typeof pageFox==='function')pageFox(v);if(FP.hooks.show)FP.hooks.show(v);if(FP.hooks.afterShow)FP.hooks.afterShow(v);closeMenu();window.scrollTo(0,0);CURV=v;ensureBackBar(v)}
function show(v,o){
  o=o||{};if(!VIEWS.includes(v))v='calc';
  if(!o.pop&&v!==CURV&&FP.guard&&!FP.guard.ok())return;
  showView(v);
  if(!o.pop&&!o.init){try{history.pushState({v:v},'','#'+v)}catch(e){}}
  else if(o.init){try{history.replaceState({v:v},'','#'+v)}catch(e){}}
}
function ensureBackBar(v){
  const sec=$('view-'+v);if(!sec||v==='calc'||sec.querySelector('[data-nav=home]'))return;
  const d=document.createElement('div');d.className='btnrow fp-back';d.innerHTML='<button class="btn ghost" type="button" data-nav="home"><span>'+esc(t('back_home'))+'</span></button>';sec.appendChild(d);
}
window.addEventListener('popstate',e=>{
  if($('drawer')&&!$('drawer').hidden&&$('drawer').classList.contains('open')){closeMenu();try{history.pushState({v:CURV},'','#'+CURV)}catch(x){};return}   // Back closes the menu first
  const v=(e.state&&e.state.v)||'calc';
  if(v!==CURV&&FP.guard&&!FP.guard.ok()){try{history.pushState({v:CURV},'','#'+CURV)}catch(x){};return}                                             // user chose to stay
  showView(VIEWS.includes(v)?v:'calc');
});
function openMenu(){$('drawer').hidden=false;$('overlay').hidden=false;requestAnimationFrame(()=>{$('drawer').classList.add('open');$('overlay').classList.add('show')})}
function closeMenu(){$('drawer').classList.remove('open');$('overlay').classList.remove('show');setTimeout(()=>{$('drawer').hidden=true;$('overlay').hidden=true},250)}
$('menuBtn').onclick=openMenu;$('overlay').onclick=closeMenu;$('drawerClose').onclick=closeMenu;
$('menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.act;
  if(a==='home')show('calc');
  else if(a==='calc'||a==='lab')show('lab');
  else if(a==='sess')show('sess');
  else if(a==='admin'){show('admin');if(FP.admin)FP.admin.render()}
  else if(a==='journal')show('journal');
  else if(a==='settings')show('settings');
  else if(a==='broker')show('broker');
  else if(a==='live'){show('lab');const c=$('c_s_live');if(c)c.scrollIntoView({behavior:'smooth',block:'start'})}
  else if(a==='about')show('about');
  else if(a==='test'){$('tr').textContent=tests();$('tr').hidden=false}
});

FP.mod('js/core/router.js');
