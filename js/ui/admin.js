/* FOXPIPO v0.17.4.3 — admin panel: articles, banners, comments moderation, footer links, backups/export, diagnostics
   file: js/ui/admin.js   styles: css/admin.css   data layer: js/ui/cms-store.js (records, pictures, backups, ZIP) + js/ui/cms-social.js (comments, word list)
   ENTRY: open the site with  ?admin  once (the menu then shows "Admin"); first use asks you to create a PIN, afterwards it asks for it.
   HONEST SCOPE: no server exists in this version, so this panel works on THIS device: your articles/banners/links are saved here and shown here at once;
   "Export package" (ZIP) gives the files to upload into content/ to publish for everybody. The PIN protects the panel on this device only
   (it is not server-side authentication). Supabase / an online database is intentionally not part of this version. */
FP.admin=(function(){
  const AD={
    fa:{title:'پنل مدیریت',articles:'مقالات',banners:'بنرها',comments:'دیدگاه‌ها',footer:'لینک‌های فوتر',backup:'پشتیبان و خروجی',diag:'عیب‌یابی',
      pinNew:'یک رمز مدیریت (حداقل ۴ نویسه) بسازید',pinAsk:'رمز مدیریت را وارد کنید',pinBad:'رمز اشتباه است',pinShort:'رمز باید حداقل ۴ نویسه باشد',unlock:'ورود',lock:'خروج',
      newArt:'مقالهٔ جدید',newBan:'بنر جدید',edit:'ویرایش',publish:'انتشار',unpublish:'لغو انتشار',del:'حذف',restore:'بازگردانی',saveDraft:'ذخیره پیش‌نویس',preview:'پیش‌نمایش',cancel:'انصراف',
      st_published:'منتشرشده',st_draft:'پیش‌نویس',st_deleted:'حذف‌شده',src_file:'فایل سایت',src_local:'این دستگاه',id:'شناسه',date:'تاریخ',likes:'لایک اولیه',mainImg:'تصویر اصلی',gallery:'تصاویر داخل مقاله',addImg:'افزودن تصویر',insert:'درج در متن',up:'بالا',down:'پایین',remove:'حذف',
      t_title:'عنوان',t_summary:'خلاصه',t_body:'متن مقاله',t_kicker:'سرتیتر',t_text:'متن',t_button:'متن دکمه (اختیاری)',feature:'قابلیت (دکمهٔ پیش‌فرض)',position:'نقطهٔ تمرکز تصویر',
      saved:'ذخیره شد.',published:'منتشر شد.',unpub:'از انتشار خارج شد.',deleted:'حذف شد (قابل بازگردانی).',uploading:'در حال آماده‌سازی تصویر…',saving:'در حال ذخیره…',errs:'خطاها:',
      noItems:'موردی نیست.',pending:'در انتظار تأیید',reported:'گزارش‌شده',approve:'تأیید',words:'فهرست کلمات ممنوعه',addWord:'افزودن',wordPh:'کلمه…',
      fPlat:'شبکه',fUrl:'آدرس (https://…)',fAdd:'افزودن لینک',fSave:'ذخیره لینک‌ها',fReset:'بازگشت به فایل',fBad:'آدرس باید با https:// یا http:// یا mailto: شروع شود.',fSaved:'لینک‌ها ذخیره شد.',
      exp:'دریافت بستهٔ انتشار (ZIP)',expNone:'موردی برای خروجی نیست (فقط موارد «منتشرشده» ذخیره‌شده روی این دستگاه).',expHelp:'فایل‌های ZIP را در پوشهٔ content سایت بارگذاری کنید تا برای همه منتشر شود.',bak:'نسخه‌های پشتیبان (۸ مورد آخر)',restoreB:'بازیابی',noBak:'پشتیبانی وجود ندارد.',
      dirty:'تغییرات ذخیره‌نشده دارید. خروج؟',problems:'محتوای نامعتبر (نمایش داده نمی‌شود)',errlog:'خطاهای ماژول‌ها',none:'هیچ',confirmDel:'حذف شود؟ (قابل بازگردانی)'},
    en:{title:'Admin panel',articles:'Articles',banners:'Banners',comments:'Comments',footer:'Footer links',backup:'Backup & export',diag:'Diagnostics',
      pinNew:'Create an admin PIN (at least 4 characters)',pinAsk:'Enter the admin PIN',pinBad:'Wrong PIN',pinShort:'The PIN needs at least 4 characters',unlock:'Unlock',lock:'Lock',
      newArt:'New article',newBan:'New banner',edit:'Edit',publish:'Publish',unpublish:'Unpublish',del:'Delete',restore:'Restore',saveDraft:'Save draft',preview:'Preview',cancel:'Cancel',
      st_published:'published',st_draft:'draft',st_deleted:'deleted',src_file:'site file',src_local:'this device',id:'ID',date:'Date',likes:'Starting likes',mainImg:'Main picture',gallery:'Pictures inside the article',addImg:'Add picture',insert:'Insert in text',up:'Up',down:'Down',remove:'Remove',
      t_title:'Title',t_summary:'Summary',t_body:'Article text',t_kicker:'Kicker',t_text:'Text',t_button:'Button text (optional)',feature:'Feature (default button)',position:'Picture focus point',
      saved:'Saved.',published:'Published.',unpub:'Unpublished.',deleted:'Deleted (restorable).',uploading:'Preparing the picture…',saving:'Saving…',errs:'Errors:',
      noItems:'Nothing here.',pending:'awaiting approval',reported:'reported',approve:'Approve',words:'Banned-word list',addWord:'Add',wordPh:'word…',
      fPlat:'Network',fUrl:'Address (https://…)',fAdd:'Add link',fSave:'Save links',fReset:'Back to file',fBad:'The address must start with https://, http:// or mailto:',fSaved:'Links saved.',
      exp:'Download publish package (ZIP)',expNone:'Nothing to export (only saved items with status "published" on this device).',expHelp:'Upload the ZIP\'s files into the site\'s content folder to publish for everyone.',bak:'Backups (last 8)',restoreB:'Restore',noBak:'No backups yet.',
      dirty:'You have unsaved changes. Leave?',problems:'Invalid content (not shown)',errlog:'Module errors',none:'none',confirmDel:'Delete? (restorable)'}
  };
  AD.ar=AD.en;
  const A=k=>(AD[lang]||AD.en)[k]||AD.en[k]||k;
  const SKEY='fp_admin_ok',PKEY='fp_admin_pin',VKEY='fp_admin_vis';
  let tab='articles',ed=null,dirty=false,msg='',busy=false,unsaved=0;
  const sha=async s=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('foxpipo|'+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
  const unlocked=()=>{try{return sessionStorage.getItem(SKEY)==='1'}catch(e){return false}};
  const visible=()=>{try{return localStorage.getItem(VKEY)==='1'||unlocked()}catch(e){return false}};
  (function(){const m=location.search.match(/[?&]admin(=([^&]*))?/);if(m){try{if(m[2]==='0')localStorage.removeItem(VKEY);else localStorage.setItem(VKEY,'1')}catch(e){}}})();
  FP.guard.add(()=>dirty?A('dirty'):'');
  const root=()=>$('adminRoot');
  const today=()=>new Date().toISOString().slice(0,10);
  const row=(l,h)=>'<label class="adm-l"><span>'+esc(l)+'</span>'+h+'</label>';
  function flash(m,bad){msg=m;const e=$('admMsg');if(e){e.textContent=m;e.className='adm-msg '+(bad?'bad':'ok')}}
  /* ---------- lock screen ---------- */
  function lockView(){
    const has=!!localStorage.getItem(PKEY);
    root().innerHTML='<div class="adm-lock"><h2>'+esc(A('title'))+'</h2><p>'+esc(A(has?'pinAsk':'pinNew'))+'</p><input type="password" id="admPin" autocomplete="off" /><button class="btn" id="admGo" type="button">'+esc(A('unlock'))+'</button><p class="adm-msg bad" id="admMsg" role="status"></p></div>';
    $('admGo').onclick=async()=>{const v=$('admPin').value;if(v.length<4){flash(A('pinShort'),1);return}
      const h=await sha(v);if(!has){localStorage.setItem(PKEY,h)}else if(localStorage.getItem(PKEY)!==h){flash(A('pinBad'),1);return}
      try{sessionStorage.setItem(SKEY,'1')}catch(e){}render()};
  }
  /* ---------- helpers: items list ---------- */
  function items(kind){
    const files=(FP.content&&FP.content[kind+'s'])||[],loc=FP.cms.all(kind),by={};
    files.forEach(f=>by[f.n]={n:f.n,src:'file',st:/^(draft|hidden|deleted)$/i.test(f.status||'')?'draft':'published',item:f,title:((f.fa&&f.fa.title)||(f.en&&f.en.title)||f.name)});
    loc.forEach(r=>{const o=by[r.n]||{};by[r.n]={n:r.n,src:'local',st:r.status==='published'?'published':(r.status==='deleted'?'deleted':'draft'),rec:r,file:!!o.item,title:(r.fa&&r.fa.title)||(r.en&&r.en.title)||o.title||('#'+r.n)}});
    return Object.values(by).sort((a,b)=>b.n-a.n);
  }
  function listView(kind){
    const L=items(kind);
    return '<div class="adm-bar"><button class="btn" data-new="'+kind+'" type="button">'+esc(A(kind==='article'?'newArt':'newBan'))+'</button></div>'+
      (L.length?'<div class="adm-list">'+L.map(x=>'<div class="adm-it"><div><b>#'+x.n+'</b> '+esc(x.title)+'<br><small>'+esc(A('st_'+x.st))+' · '+esc(A(x.src==='file'?'src_file':'src_local'))+(x.file?' (+'+esc(A('src_local'))+')':'')+'</small></div><div class="adm-ac">'+
        '<button type="button" data-edit="'+kind+'|'+x.n+'">'+esc(A('edit'))+'</button>'+
        (x.src==='local'?(x.st==='published'?'<button type="button" data-st="'+x.rec.id+'|draft">'+esc(A('unpublish'))+'</button>':(x.st==='deleted'?'<button type="button" data-st="'+x.rec.id+'|draft">'+esc(A('restore'))+'</button>':'<button type="button" data-st="'+x.rec.id+'|published">'+esc(A('publish'))+'</button>'))+(x.st!=='deleted'?'<button type="button" data-del="'+x.rec.id+'">'+esc(A('del'))+'</button>':''):'')+
        '</div></div>').join('')+'</div>':'<p class="adm-empty">'+esc(A('noItems'))+'</p>');
  }
  /* ---------- editor ---------- */
  function blank(kind){return{kind,fa:{},en:{},ar:{},date:today(),likes:0,gallery:[],feature:'lab',position:'50% 20%'}}
  function openEditor(kind,n){
    let r=blank(kind);
    if(n){const loc=FP.cms.all(kind).find(x=>x.n===+n);
      if(loc)r=JSON.parse(JSON.stringify(loc));
      else{const f=((FP.content&&FP.content[kind+'s'])||[]).find(x=>x.n===+n);if(f)r=Object.assign(blank(kind),{n:f.n,fa:Object.assign({},f.fa),en:Object.assign({},f.en),ar:Object.assign({},f.ar),date:f.date||today(),likes:f.likes||0,imageFile:f.image||'',feature:f.feature||'lab',position:f.position||'50% 20%',status:'draft'})}}
    else{const d=FP.cms.draft.get();if(d&&d.kind===kind&&confirm(lang==='fa'?'یک پیش‌نویس ذخیره‌نشده پیدا شد. بازیابی شود؟':'An unsaved draft was found. Restore it?'))r=d}
    ed=r;dirty=false;renderEditor();
  }
  function collect(){
    if(!ed)return;const L={};
    ['fa','en','ar'].forEach(g=>{const o={};root().querySelectorAll('[data-f="'+g+'"]').forEach(i=>{o[i.dataset.k]=i.value});L[g]=o});
    ed.fa=L.fa;ed.en=L.en;ed.ar=L.ar;
    const d=root().querySelector('[data-g=date]');if(d)ed.date=d.value;const lk=root().querySelector('[data-g=likes]');if(lk)ed.likes=Math.max(0,parseInt(lk.value,10)||0);
    const ft=root().querySelector('[data-g=feature]');if(ft)ed.feature=ft.value;const ps=root().querySelector('[data-g=position]');if(ps)ed.position=ps.value||'50% 20%';
  }
  function renderEditor(){
    const k=ed.kind,isA=k==='article';
    const fields=g=>isA?row(A('t_title')+' ('+g+')','<input type="text" data-f="'+g+'" data-k="title" value="'+esc((ed[g]||{}).title||'')+'">')+row(A('t_summary')+' ('+g+')','<textarea rows="2" data-f="'+g+'" data-k="summary">'+esc((ed[g]||{}).summary||'')+'</textarea>')+row(A('t_body')+' ('+g+')','<textarea rows="9" data-f="'+g+'" data-k="body" id="admBody_'+g+'">'+esc((ed[g]||{}).body||'')+'</textarea>')
      :row(A('t_kicker')+' ('+g+')','<input type="text" data-f="'+g+'" data-k="kicker" value="'+esc((ed[g]||{}).kicker||'')+'">')+row(A('t_title')+' ('+g+')','<input type="text" data-f="'+g+'" data-k="title" value="'+esc((ed[g]||{}).title||'')+'">')+row(A('t_text')+' ('+g+')','<textarea rows="3" data-f="'+g+'" data-k="text">'+esc((ed[g]||{}).text||'')+'</textarea>')+row(A('t_button')+' ('+g+')','<input type="text" data-f="'+g+'" data-k="button" value="'+esc((ed[g]||{}).button||'')+'">');
    const mainUrl=ed.imageId?FP.cms.urlOf(ed.imageId):(ed.imageFile||'');
    root().innerHTML='<div class="adm-ed"><div class="adm-bar"><b>'+esc(A(isA?'newArt':'newBan'))+(ed.n?' #'+ed.n:'')+'</b></div>'+
      '<div class="adm-ls">'+['fa','en','ar'].map(g=>'<details'+(g==='fa'?' open':'')+'><summary>'+g.toUpperCase()+'</summary>'+fields(g)+'</details>').join('')+'</div>'+
      (isA?row(A('date'),'<input type="date" data-g="date" value="'+esc(ed.date||today())+'">')+row(A('likes'),'<input type="number" min="0" data-g="likes" value="'+(ed.likes||0)+'">')
        :row(A('feature'),'<select data-g="feature">'+Object.keys(FP.config.app.features).map(x=>'<option'+(ed.feature===x?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>')+row(A('position'),'<input type="text" data-g="position" value="'+esc(ed.position||'50% 20%')+'">'))+
      row(A('mainImg'),'<input type="file" id="admImg" accept="image/jpeg,image/png,image/webp">')+(mainUrl?'<img class="adm-pv" id="admPv" src="'+esc(mainUrl)+'" alt="">':'<img class="adm-pv" id="admPv" alt="" hidden>')+
      (isA?'<div class="adm-gal"><b>'+esc(A('gallery'))+'</b><input type="file" id="admGal" accept="image/jpeg,image/png,image/webp" multiple>'+(ed.gallery||[]).map((id,i)=>'<div class="adm-gi"><img src="'+esc(FP.cms.urlOf(id))+'" alt=""><span>img'+(i+1)+'</span><button type="button" data-ins="'+(i+1)+'">'+esc(A('insert'))+'</button><button type="button" data-gup="'+i+'" '+(i?'':'disabled')+'>▲</button><button type="button" data-gdn="'+i+'" '+(i<ed.gallery.length-1?'':'disabled')+'>▼</button><button type="button" data-grm="'+i+'">'+esc(A('remove'))+'</button></div>').join('')+'</div>':'')+
      '<div class="adm-msg" id="admMsg" role="status"></div><div id="admPrev"></div>'+
      '<div class="adm-bar"><button class="btn" type="button" data-save="draft">'+esc(A('saveDraft'))+'</button><button class="btn" type="button" data-prev>'+esc(A('preview'))+'</button><button class="btn" type="button" data-save="publish">'+esc(A('publish'))+'</button><button class="btn ghost" type="button" data-cancel>'+esc(A('cancel'))+'</button></div></div>';
    flash(msg||'');
  }
  async function doSave(publish){
    if(busy)return;busy=true;document.querySelectorAll('[data-save]').forEach(b=>b.disabled=true);flash(A('saving'));
    try{
      collect();
      const res=await FP.cms.save(ed,{draft:!publish});
      if(!res.ok){flash(A('errs')+' '+res.errors.join(' · '),true);return}                 // the form keeps everything the user typed
      ed=JSON.parse(JSON.stringify(res.rec));
      if(publish){const st=await FP.cms.setStatus(ed.id,'published');if(!st.ok){flash(A('errs')+' '+st.errors.join(' · '),true);return}ed.status='published'}
      dirty=false;FP.cms.draft.clear();refreshPublic();flash(A(publish?'published':'saved'));
    }finally{busy=false;document.querySelectorAll('[data-save]').forEach(b=>b.disabled=false)}
  }
  async function addImage(file,main){
    flash(A('uploading'));
    try{const r=await FP.cms.addImage(file,main?1600:1200);await FP.cms.imgUrl(r.id);
      if(main){if(ed.imageId)FP.cms.imgDel(ed.imageId).catch(()=>{});ed.imageId=r.id;ed.imageFile=''}else{ed.gallery=(ed.gallery||[]).concat(r.id)}
      collect();dirty=true;renderEditor();flash(A('saved').replace('.','')+' ('+Math.round(r.size/1024)+' KB)');
    }catch(e){flash(e.message,true)}
  }
  function preview(){
    collect();const g=ed.fa.title?'fa':'en',x=ed[g]||{},url=ed.imageId?FP.cms.urlOf(ed.imageId):(ed.imageFile||'');
    const fake=Object.assign({},ed,{local:true,n:ed.n||0});
    $('admPrev').innerHTML='<div class="adm-pvbox art-read">'+(url?'<img class="art-img" src="'+esc(url)+'" alt="">':'')+'<div class="art-in"><h1>'+esc(x.title||'')+'</h1>'+(ed.kind==='article'?artHtml(x.body||'',fake):'<p>'+esc(x.text||'')+'</p>')+'</div></div>';
  }
  function refreshPublic(){try{renderArticles();renderBanner();scheduleBanner()}catch(e){}}
  /* ---------- tabs ---------- */
  function commentsView(){
    const q=FP.social.queue(),W=FP.social.words.list();
    return '<h3>'+esc(A('pending'))+' / '+esc(A('reported'))+'</h3>'+(q.length?'<div class="adm-list">'+q.map(c=>'<div class="adm-it"><div><b>'+esc(c.name)+'</b> · #'+c.n+' · <small>'+esc(c.status==='pending'?A('pending'):A('reported'))+(c.reports?' ×'+c.reports:'')+'</small><p>'+esc(c.text)+'</p></div><div class="adm-ac"><button type="button" data-cok="'+c.n+'|'+c.id+'">'+esc(A('approve'))+'</button><button type="button" data-cdel="'+c.n+'|'+c.id+'">'+esc(A('del'))+'</button></div></div>').join('')+'</div>':'<p class="adm-empty">'+esc(A('noItems'))+'</p>')+
      '<h3>'+esc(A('words'))+'</h3><div class="adm-bar"><input type="text" id="admWord" placeholder="'+esc(A('wordPh'))+'"><button class="btn" type="button" data-wadd>'+esc(A('addWord'))+'</button></div><div class="adm-words">'+W.map(w=>'<span>'+esc(w)+' <button type="button" data-wrm="'+esc(w)+'" aria-label="'+esc(A('remove'))+'">×</button></span>').join('')+'</div>';
  }
  const PLAT=['telegram','instagram','x','discord','youtube','tiktok','whatsapp','github','linkedin','website','email'];
  function footerView(){
    const cur=FP.footer.localLinks()||FP.footer.links;
    return '<div id="admFl">'+cur.map((l,i)=>fRow(l.id,l.url)).join('')+'</div><div class="adm-bar"><button class="btn" type="button" data-fadd>'+esc(A('fAdd'))+'</button><button class="btn" type="button" data-fsave>'+esc(A('fSave'))+'</button><button class="btn ghost" type="button" data-freset>'+esc(A('fReset'))+'</button></div>';
  }
  const fRow=(id,u)=>'<div class="adm-fr"><select data-fid>'+PLAT.map(p=>'<option'+(p===id?' selected':'')+'>'+p+'</option>').join('')+'</select><input type="url" data-fu value="'+esc(u||'')+'" placeholder="'+esc(A('fUrl'))+'" dir="ltr"><button type="button" data-frm aria-label="'+esc(A('remove'))+'">×</button></div>';
  function backupView(){
    const B=FP.cms.backups();
    return '<div class="adm-bar"><button class="btn" type="button" data-export>'+esc(A('exp'))+'</button></div><p class="adm-empty">'+esc(A('expHelp'))+'</p><h3>'+esc(A('bak'))+'</h3>'+(B.length?'<div class="adm-list">'+B.map((b,i)=>'<div class="adm-it"><div>'+esc(new Date(b.at).toLocaleString())+'<br><small>'+esc(b.why)+' · '+b.recs.length+'</small></div><div class="adm-ac"><button type="button" data-rb="'+i+'">'+esc(A('restoreB'))+'</button></div></div>').reverse().join('')+'</div>':'<p class="adm-empty">'+esc(A('noBak'))+'</p>');
  }
  function diagView(){
    const P=(FP.cmsProblems||[]),E=FP.errors;
    return '<h3>'+esc(A('problems'))+'</h3>'+(P.length?'<ul>'+P.map(p=>'<li>'+esc(p.kind)+' #'+p.n+': '+esc(p.errors.join(', '))+'</li>').join('')+'</ul>':'<p class="adm-empty">'+esc(A('none'))+'</p>')+
      '<h3>'+esc(A('errlog'))+'</h3>'+(E.length?'<ul>'+E.map(e=>'<li><b>'+esc(e.m)+'</b> '+esc(e.e)+'</li>').join('')+'</ul>':'<p class="adm-empty">'+esc(A('none'))+'</p>')+'<p class="adm-empty">v'+esc(FP.version)+' · '+esc(FP.build)+'</p>';
  }
  function render(){
    if(!root())return;
    if(!unlocked()){lockView();return}
    if(ed){renderEditor();return}
    const T=['articles','banners','comments','footer','backup','diag'];
    const body={articles:()=>listView('article'),banners:()=>listView('banner'),comments:commentsView,footer:footerView,backup:backupView,diag:diagView}[tab]();
    root().innerHTML='<div class="adm-top"><h2>'+esc(A('title'))+'</h2><button type="button" class="adm-lockb" data-lock>'+esc(A('lock'))+'</button></div><div class="adm-tabs">'+T.map(x=>'<button type="button" data-tab="'+x+'"'+(x===tab?' class="on"':'')+'>'+esc(A(x))+'</button>').join('')+'</div><div class="adm-msg" id="admMsg" role="status"></div><div class="adm-body">'+body+'</div>';
    flash(msg||'');msg='';
  }
  /* ---------- events (one delegated listener for the whole panel) ---------- */
  document.addEventListener('click',async e=>{
    const r=e.target.closest('#adminRoot');if(!r)return;const b=e.target.closest('button');if(!b)return;
    if(b.dataset.tab){tab=b.dataset.tab;render();return}
    if(b.hasAttribute('data-lock')){try{sessionStorage.removeItem(SKEY)}catch(x){}render();return}
    if(b.dataset.new){ed=null;openEditor(b.dataset.new);return}
    if(b.dataset.edit){const[k,n]=b.dataset.edit.split('|');openEditor(k,n);return}
    if(b.dataset.st){const[id,st]=b.dataset.st.split('|');const res=await FP.cms.setStatus(id,st);if(!res.ok)msg=A('errs')+' '+res.errors.join(' · ');else refreshPublic();render();return}
    if(b.dataset.del){if(confirm(A('confirmDel'))){await FP.cms.remove(b.dataset.del);msg=A('deleted');refreshPublic();render()}return}
    if(b.hasAttribute('data-cancel')){if(dirty&&!confirm(A('dirty')))return;ed=null;dirty=false;render();return}
    if(b.dataset.save){await doSave(b.dataset.save==='publish');return}
    if(b.hasAttribute('data-prev')){preview();return}
    if(b.dataset.ins){const ta=root().querySelector('textarea[data-k=body]');if(ta){const tok='\n\n![](img'+b.dataset.ins+')\n\n',p=ta.selectionStart||ta.value.length;ta.value=ta.value.slice(0,p)+tok+ta.value.slice(p);dirty=true}return}
    if(b.dataset.gup||b.dataset.gdn){collect();const i=+(b.dataset.gup||b.dataset.gdn),j=b.dataset.gup?i-1:i+1,g=ed.gallery;if(g[j]){const x=g[i];g[i]=g[j];g[j]=x;dirty=true;renderEditor()}return}
    if(b.dataset.grm!==undefined){collect();const i=+b.dataset.grm,id=ed.gallery[i];ed.gallery.splice(i,1);if(id)FP.cms.imgDel(id).catch(()=>{});dirty=true;renderEditor();return}
    if(b.dataset.cok){const[n,id]=b.dataset.cok.split('|');FP.social.setStatus(+n,id,'ok');render();return}
    if(b.dataset.cdel){const[n,id]=b.dataset.cdel.split('|');FP.social.remove(+n,id);render();return}
    if(b.hasAttribute('data-wadd')){FP.social.words.add($('admWord').value);render();return}
    if(b.dataset.wrm){FP.social.words.remove(b.dataset.wrm);render();return}
    if(b.hasAttribute('data-fadd')){$('admFl').insertAdjacentHTML('beforeend',fRow('telegram',''));return}
    if(b.hasAttribute('data-frm')){b.closest('.adm-fr').remove();return}
    if(b.hasAttribute('data-fsave')){const out=[...root().querySelectorAll('.adm-fr')].map(d=>({id:d.querySelector('[data-fid]').value,url:d.querySelector('[data-fu]').value.trim()})).filter(x=>x.url);
      if(out.some(x=>!/^(https?:\/\/|mailto:)/i.test(x.url))){flash(A('fBad'),true);return}
      try{localStorage.setItem('fp_footer_links',JSON.stringify(out))}catch(x){flash(t('cms_e_storage'),true);return}renderFooter();flash(A('fSaved'));return}
    if(b.hasAttribute('data-freset')){try{localStorage.removeItem('fp_footer_links')}catch(x){}renderFooter();render();return}
    if(b.hasAttribute('data-export')){const z=await FP.cms.exportPackage();if(!z){flash(A('expNone'),true);return}const a=document.createElement('a');a.href=URL.createObjectURL(z);a.download='foxpipo-content-'+today()+'.zip';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return}
    if(b.dataset.rb){if(confirm(A('restoreB')+'?')){FP.cms.restore(+b.dataset.rb);refreshPublic();msg=A('saved');render()}return}
  });
  document.addEventListener('input',e=>{if(e.target.closest('#adminRoot .adm-ed')){dirty=true;clearTimeout(unsaved);unsaved=setTimeout(()=>{if(ed){collect();FP.cms.draft.set(ed)}},2500)}});    // editor autosave (draft recovery)
  document.addEventListener('change',e=>{
    const f=e.target;if(!f.closest||!f.closest('#adminRoot'))return;
    if(f.id==='admImg'&&f.files[0])addImage(f.files[0],true);
    if(f.id==='admGal'&&f.files.length)(async()=>{for(const x of f.files)await addImage(x,false)})();
  });
  function btn(){const b=$('adminBtn');if(b)b.hidden=!visible()}
  return{unlocked,visible,render,btn,openFromMenu(){ed=null;dirty=false;show('admin');render()}};
})();
function renderAdminEntry(){FP.admin.btn()}

FP.mod('js/ui/admin.js');
