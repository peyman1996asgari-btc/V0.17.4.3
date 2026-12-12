/* FOXPIPO v0.17.4.3 — content store (device) used by the admin panel, the articles list and the comments
   file: js/ui/cms-store.js   admin UI: js/ui/admin.js   public pages: js/ui/articles.js, js/ui/hero-banner.js
   WHAT THIS IS (honest scope — there is NO server/database in this version, Supabase is deliberately not added yet):
   - A LOCAL layer saved in this browser: records (articles / banners) in localStorage, pictures in IndexedDB (no 5 MB localStorage limit).
   - A record has a UNIQUE numeric ID (= article/banner number). New ID = highest known ID + 1 (files + local), never reused, duplicates are refused.
     Editing a record ALWAYS updates the same ID (a local record with the number of a file-based article overrides it; no copy is created).
   - Status: draft | published | unpublished(draft) | deleted(soft, restorable). Only "published" records are shown to visitors of THIS device.
   - Everything is validated before saving (title, text, picture, date, picture format + size); failures return clear messages and never clear the form.
   - Before every destructive operation (edit, delete, import, restore) a BACKUP snapshot is saved (last 8 kept) and can be restored.
   - "Export package" downloads a ZIP (content/articles/NN.txt + picture, banners, footer.txt). Uploading that ZIP's files to the site's content/ folder is
     what publishes the content for EVERYONE (no server = no other way). The shipped files are never modified or deleted by this layer. */
FP.cms=(function(){
  const K={recs:'fp_cms_records',bak:'fp_cms_backups',draft:'fp_cms_editor_draft',seq:'fp_cms_seq'};
  const IMG_TYPES=['image/jpeg','image/png','image/webp'],MAX_RAW=6*1024*1024,MAX_OUT=420*1024;
  let recs=[],urls={},ready=null,busy=false;
  const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
  const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
  /* ---------- IndexedDB (pictures) ---------- */
  let db=null;
  function idb(){return db?Promise.resolve(db):new Promise((res,rej)=>{const r=indexedDB.open('fp_cms',1);r.onupgradeneeded=()=>r.result.createObjectStore('img');r.onsuccess=()=>{db=r.result;res(db)};r.onerror=()=>rej(r.error)})}
  const tx=(mode,fn)=>idb().then(d=>new Promise((res,rej)=>{const t=d.transaction('img',mode),s=t.objectStore('img'),r=fn(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)}));
  const imgPut=(id,blob)=>tx('readwrite',s=>s.put(blob,id)),imgGet=id=>tx('readonly',s=>s.get(id)),imgDel=id=>tx('readwrite',s=>s.delete(id));
  async function imgUrl(id){if(!id)return'';if(urls[id])return urls[id];const b=await imgGet(id);if(!b)return'';return urls[id]=URL.createObjectURL(b)}
  /* ---------- picture validation + shrinking ---------- */
  async function prepareImage(file,maxW){
    if(!file)throw new Error(t('cms_e_noimg'));
    if(IMG_TYPES.indexOf(file.type)<0)throw new Error(t('cms_e_imgtype'));
    if(file.size>MAX_RAW)throw new Error(t('cms_e_imgbig'));
    const bmp=await createImageBitmap(file).catch(()=>{throw new Error(t('cms_e_imgbad'))});
    const w=Math.min(maxW||1600,bmp.width),h=Math.round(bmp.height*w/bmp.width),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(bmp,0,0,w,h);
    for(const q of [.88,.78,.68,.55]){const b=await new Promise(r=>c.toBlob(r,'image/webp',q));if(b&&b.size<=MAX_OUT)return b}
    throw new Error(t('cms_e_imgbig'));
  }
  /* ---------- records ---------- */
  const persist=()=>wr(K.recs,recs);
  function backup(why){const b=rd(K.bak,[]);b.push({at:Date.now(),why,recs:JSON.parse(JSON.stringify(recs))});while(b.length>8)b.shift();wr(K.bak,b)}
  function knownIds(kind){const set=new Set(recs.filter(r=>r.kind===kind).map(r=>r.n)),F=(FP.content&&FP.content[kind+'s'])||[];F.forEach(x=>set.add(x.n));return set}
  function nextId(kind){const ids=[...knownIds(kind)],seq=rd(K.seq,{})[kind]||0,n=Math.max(0,seq,...ids)+1;const s=rd(K.seq,{});s[kind]=n;wr(K.seq,s);return n}   // never reused
  const lines=s=>String(s||'').replace(/\r\n/g,'\n');
  function validate(r){
    const e=[];
    if(!r||!['article','banner'].includes(r.kind))e.push(t('cms_e_kind'));
    const fa=(r.fa||{}),en=(r.en||{}),main=fa.title&&fa.title.trim()?fa:en;
    if(!main.title||main.title.trim().length<3)e.push(t('cms_e_title'));
    if(r.kind==='article'){
      if(!(main.body||'').trim()||(main.body||'').trim().length<50)e.push(t('cms_e_body'));
      if(!r.date||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||isNaN(Date.parse(r.date)))e.push(t('cms_e_date'));
      if(!main.summary||!main.summary.trim())e.push(t('cms_e_summary'));
    }else{
      if(!(main.text||'').trim())e.push(t('cms_e_text'));
    }
    if(!r.imageId&&!r.imageFile)e.push(t('cms_e_noimg'));
    return e;
  }
  async function save(rec,opts){
    opts=opts||{};if(busy)return{ok:false,errors:[t('cms_busy')]};busy=true;       // double-click / double-submit guard
    try{
      const r=JSON.parse(JSON.stringify(rec));r.kind=r.kind||'article';
      const errs=opts.draft?[]:validate(r);
      if(opts.draft&&!((r.fa&&r.fa.title)||(r.en&&r.en.title)))errs.push(t('cms_e_title'));
      if(errs.length)return{ok:false,errors:errs};
      if(r.n){const clash=recs.find(x=>x.kind===r.kind&&x.n===r.n&&x.id!==r.id);if(clash)return{ok:false,errors:[t('cms_e_dup')]}}   // same number used by another record
      backup('save '+r.kind+' '+(r.n||'new'));
      const now=Date.now();
      let cur=r.id?recs.find(x=>x.id===r.id):null;
      if(!cur&&r.n){cur=recs.find(x=>x.kind===r.kind&&x.n===r.n)}                       // editing = same record, never a second one
      if(!cur){const sig=x=>[x.kind,(x.fa&&x.fa.title)||'',(x.fa&&(x.fa.body||x.fa.text))||'',x.date||''].join('|');const sg=sig(r);if(recs.some(x=>x.status!=='deleted'&&sig(x)===sg))return{ok:false,errors:[t('cms_e_dup')]}}   // same content again (double click / repeated submit) is refused
      /* identical new record (same title, text, date) already saved = a repeated submit, not a new article */
      if(cur){Object.assign(cur,r,{id:cur.id,n:cur.n,updated:now})}
      else{r.n=r.n||nextId(r.kind);r.id=r.kind+'-'+r.n;r.created=now;r.updated=now;recs.push(r);cur=r}
      cur.status=opts.draft?'draft':(r.status||'draft');
      if(!persist()){recs=rd(K.recs,[]);return{ok:false,errors:[t('cms_e_storage')]}}
      return{ok:true,rec:cur};
    }finally{busy=false}
  }
  const get=id=>recs.find(r=>r.id===id),all=kind=>recs.filter(r=>(!kind||r.kind===kind));
  async function setStatus(id,status){const r=get(id);if(!r)return{ok:false,errors:[t('cms_e_nf')]};
    if(status==='published'){const errs=validate(r);if(errs.length)return{ok:false,errors:errs}}
    backup('status '+id+' '+status);r.status=status;r.updated=Date.now();return persist()?{ok:true}:{ok:false,errors:[t('cms_e_storage')]}}
  async function remove(id,hard){const r=get(id);if(!r)return{ok:false,errors:[t('cms_e_nf')]};backup('delete '+id);
    if(hard){recs=recs.filter(x=>x.id!==id);for(const k of [r.imageId].concat(r.gallery||[]))if(k)await imgDel(k).catch(()=>{});persist()}else{r.status='deleted';r.updated=Date.now();persist()}return{ok:true}}
  function backups(){return rd(K.bak,[])}
  function restore(i){const b=rd(K.bak,[])[i];if(!b)return false;backup('before restore');recs=JSON.parse(JSON.stringify(b.recs));return persist()}
  async function addImage(file,maxW){const blob=await prepareImage(file,maxW);const id='img'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await imgPut(id,blob);await imgUrl(id);return{id,size:blob.size}}
  /* ---------- merge with the shipped files for the public pages ---------- */
  async function load(){
    if(ready)return ready;
    ready=(async()=>{
      recs=rd(K.recs,[]);if(!Array.isArray(recs))recs=[];
      const ids=new Set();recs.forEach(r=>{r.id=r.id||(r.kind+'-'+r.n)});
      for(const r of recs){for(const k of [r.imageId].concat(r.gallery||[]))if(k)try{await imgUrl(k)}catch(e){}}
    })();
    return ready;
  }
  /* local records as content items (same shape as file items) so articles.js / hero-banner.js treat them alike. Only 'published' + 'deleted' (hides) matter. */
  function asItems(kind){
    return recs.filter(r=>r.kind===kind).map(r=>({n:r.n,name:'local-'+r.n,local:true,id:r.id,status:r.status==='published'?'':(r.status==='deleted'?'deleted':'draft'),date:r.date||'',likes:r.likes||0,
      image:r.imageId&&urls[r.imageId]?urls[r.imageId]:(r.imageFile||''),gallery:r.gallery||[],feature:r.feature||'',position:r.position||'50% 20%',link:'',
      fa:r.fa||{},en:r.en||{},ar:r.ar||{}}));
  }
  /* items shown to visitors: shipped files overlaid by local records with the SAME number (= an edit); invalid items are excluded and reported */
  function itemErrors(it,kind){
    const e=[],x=it.fa&&it.fa.title?it.fa:(it.en&&it.en.title?it.en:null);
    if(!x||String(x.title).trim().length<3)e.push('title');
    if(kind==='article'){if(!x||String(x.body||'').trim().length<50)e.push('body');if(it.date&&!/^\d{4}-\d{1,2}-\d{1,2}/.test(it.date))e.push('date');if(!it.image||it.bad)e.push('image')}
    else{if(!x||!String(x.text||'').trim())e.push('text');if(!it.image||it.bad)e.push('image')}
    if(!(it.n>0))e.push('id');return e;
  }
  function merged(kind){
    const F=(FP.content&&FP.content[kind+'s'])||[],loc=asItems(kind),by={};
    F.forEach(x=>{by[x.n]=x});loc.forEach(x=>{by[x.n]=Object.assign({},by[x.n]||{},x,{fa:Object.assign({},(by[x.n]&&by[x.n].fa)||{},x.fa),en:Object.assign({},(by[x.n]&&by[x.n].en)||{},x.en),ar:Object.assign({},(by[x.n]&&by[x.n].ar)||{},x.ar)})});
    const probs=[];FP.content&&(FP.content.problems=FP.content.problems||[]);
    const out=Object.values(by).filter(it=>{const er=itemErrors(it,kind);if(er.length){probs.push({kind,n:it.n,errors:er});return false}return true});
    FP.cmsProblems=(FP.cmsProblems||[]).filter(p=>p.kind!==kind).concat(probs);
    return out;
  }
  /* ---------- ZIP (store only) for the export package ---------- */
  const T32=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
  const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=T32[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
  function zip(files){
    const enc=new TextEncoder(),parts=[],cen=[];let off=0;
    files.forEach(f=>{const nm=enc.encode(f.name),d=f.data instanceof Uint8Array?f.data:enc.encode(f.data),c=crc(d);
      const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint32(14,c,true);lh.setUint32(18,d.length,true);lh.setUint32(22,d.length,true);lh.setUint16(26,nm.length,true);
      parts.push(lh.buffer,nm,d);
      const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint32(16,c,true);ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);
      cen.push(ch.buffer,nm);off+=30+nm.length+d.length});
    const csz=cen.reduce((a,b)=>a+(b.byteLength||b.length),0),end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,csz,true);end.setUint32(16,off,true);
    return new Blob(parts.concat(cen,[end.buffer]),{type:'application/zip'});
  }
  const txtOf=r=>{
    const L=['name='+(r.kind==='banner'?(r.feature||'lab'):'article-'+r.n),r.kind==='article'?'date='+(r.date||''):'feature='+(r.feature||'lab'),r.kind==='banner'?'position='+(r.position||'50% 20%'):'','status=published',r.kind==='article'?'likes='+(r.likes||0):''].filter(Boolean);
    ['fa','en','ar'].forEach(g=>{const x=r[g];if(!x||!(x.title))return;L.push('','['+g+']');
      if(r.kind==='article'){L.push('title='+lines(x.title).replace(/\n/g,' '),'summary='+lines(x.summary).replace(/\n/g,' '),'body=',lines(x.body))}
      else{L.push('kicker='+(x.kicker||''),'title='+lines(x.title).replace(/\n/g,' '),'text='+lines(x.text).replace(/\n/g,' '));if(x.button)L.push('button='+x.button)}});
    return L.join('\n')+'\n';
  };
  async function exportPackage(){
    const files=[],list=recs.filter(r=>r.status==='published');
    for(const r of list){const nn=String(r.n).padStart(2,'0'),dir=r.kind==='article'?'content/articles/':'content/banners/';
      files.push({name:dir+nn+'.txt',data:txtOf(r)});
      if(r.imageId){const b=await imgGet(r.imageId);if(b)files.push({name:dir+nn+'.webp',data:new Uint8Array(await b.arrayBuffer())})}
      for(let i=0;i<(r.gallery||[]).length;i++){const b=await imgGet(r.gallery[i]);if(b)files.push({name:dir+nn+'-img'+(i+1)+'.webp',data:new Uint8Array(await b.arrayBuffer())})}}
    const fl=FP.footer&&FP.footer.localLinks&&FP.footer.localLinks();if(fl)files.push({name:'content/footer.txt',data:fl.map(l=>l.id+' = '+l.url).join('\n')+'\n'});
    files.push({name:'README-upload.txt',data:'Upload the files of this package into the site\'s content/ folder (same paths). Numbers (NN) are the article/banner IDs: a file with an existing number REPLACES that item.\n'});
    if(files.length<2)return null;return zip(files);
  }
  return{load,merged,itemErrors,urlOf:id=>urls[id]||'',save,get,all,setStatus,remove,backups,restore,addImage,imgUrl,imgDel:imgDel,asItems,validate,nextId,exportPackage,draft:{get:()=>rd(K.draft,null),set:v=>wr(K.draft,v),clear:()=>{try{localStorage.removeItem(K.draft)}catch(e){}}},get recs(){return recs}};
})();

FP.mod('js/ui/cms-store.js');
