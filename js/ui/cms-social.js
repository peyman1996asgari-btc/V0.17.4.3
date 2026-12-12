/* FOXPIPO v0.17.4.3 — likes, comments and the comment filter (saved on THIS device)
   file: js/ui/cms-social.js   settings + default word list: config/moderation.config.js   UI: js/ui/articles.js (reader), js/ui/admin.js (moderation)
   HONEST SCOPE: there is no server in this version, so likes and comments are stored in this browser only (one like per article per device; other visitors
   do not see them). The code is isolated behind FP.social so a back-end can replace the storage later without touching the pages.
   Filter: Persian + English, tolerant of letter variants, diacritics, spaced / symbol-separated spelling, look-alike symbols and repeated letters, but matches WHOLE
   words only, so normal polite sentences are not blocked. A suspicious comment is NOT published: it waits (status "pending") for an admin to approve or delete. */
FP.social=(function(){
  const K={likes:'fp_likes',com:'fp_comments',words:'fp_banwords',user:'fp_username',last:'fp_comment_last'};
  const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
  const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
  /* ---------- text normalisation ---------- */
  const LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s','!':'i','€':'e','+':'t'};
  function norm(s){
    s=String(s==null?'':s).normalize('NFKC').toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'')
      .replace(/[يىئ]/g,'ی').replace(/ك/g,'ک').replace(/ة/g,'ه').replace(/[أإآٱ]/g,'ا').replace(/ؤ/g,'و')
      .replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776)).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632));
    return s.replace(/[0-9@$!€+]/g,c=>LEET[c]||c).replace(/(.)\1{1,}/g,'$1');                       // look-alike symbols, repeated letters -> one
  }
  const tokens=s=>norm(s).split(/[^\p{L}]+/u).filter(Boolean);
  const SUF=['ها','های','ی','ام','ات','ش','تو','رو'];
  /* ---------- banned list = default file + admin changes ---------- */
  function wordSet(){
    const M=FP.config.moderation||{words:{fa:[],en:[]}},c=rd(K.words,{add:[],remove:[]}),rm=new Set((c.remove||[]).map(norm)),set=new Set();
    [].concat(M.words.fa||[],M.words.en||[],c.add||[]).forEach(w=>{const n=norm(w).replace(/[^\p{L}]/gu,'');if(n&&!rm.has(n))set.add(n)});
    return set;
  }
  function check(text){                                       // -> {ok:boolean, hits:[...]}
    const set=wordSet(),T=tokens(text),hits=new Set();
    const test=w=>{if(set.has(w)){hits.add(w);return true}for(const s of SUF){if(w.length>s.length+2&&w.endsWith(s)&&set.has(w.slice(0,-s.length))){hits.add(w);return true}}return false};
    T.forEach(test);
    for(let i=0;i<T.length;i++){if(T[i].length!==1)continue;let j=i,w='';while(j<T.length&&T[j].length===1){w+=T[j];j++}    // "f u c k", "ک_ص"
      if(w.length>=3&&test(w))i=j-1;else if(j>i)i=j-1}
    return{ok:hits.size===0,hits:[...hits]};
  }
  /* ---------- likes ---------- */
  const liked=n=>!!rd(K.likes,{})[n];
  function like(n,base){const L=rd(K.likes,{});if(L[n])delete L[n];else L[n]=1;wr(K.likes,L);return info(n,base)}      // one like per article per device; toggle removes it
  function info(n,base){const on=liked(n);return{liked:on,count:Math.max(0,(+base||0)+(on?1:0))}}
  /* ---------- comments ---------- */
  const all=()=>rd(K.com,{});
  const save=o=>wr(K.com,o);
  const uid=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  function list(n,admin){const c=(all()[n]||[]);return admin?c:c.filter(x=>x.status==='ok'||x.mine)}
  function add(n,name,text,honey){
    const M=FP.config.moderation;name=String(name||'').trim().slice(0,40);text=String(text||'').trim();
    if(honey)return{ok:false,error:'spam'};                                                      // hidden field filled = bot
    if(!name)return{ok:false,error:t('cm_e_name')};
    if(text.length<M.minLen||text.length>M.maxLen)return{ok:false,error:t('cm_e_len').replace('{a}',M.minLen).replace('{b}',M.maxLen)};
    const now=Date.now(),last=+localStorage.getItem(K.last)||0;
    if(now-last<M.cooldownMs)return{ok:false,error:t('cm_e_fast')};
    const A=all(),arr=A[n]=A[n]||[];
    if(arr.filter(c=>c.text===text).length>=M.maxSameText)return{ok:false,error:t('cm_e_dup')};
    const links=(text.match(/https?:\/\/|www\./gi)||[]).length,chk=check(name+' '+text);
    const status=(chk.ok&&links<=M.maxLinks)?'ok':'pending';
    arr.push({id:uid(),name,text,at:now,status,reports:0,mine:true});
    if(!save(A))return{ok:false,error:t('cms_e_storage')};
    try{localStorage.setItem(K.last,String(now));localStorage.setItem(K.user,name)}catch(e){}
    return{ok:true,status};
  }
  function report(n,id){const A=all(),c=(A[n]||[]).find(x=>x.id===id);if(!c)return false;c.reports=(c.reports||0)+1;if(c.reports>=2&&c.status==='ok')c.status='pending';return save(A)}
  function setStatus(n,id,st){const A=all(),c=(A[n]||[]).find(x=>x.id===id);if(!c)return false;c.status=st;if(st==='ok')c.reports=0;return save(A)}
  function remove(n,id){const A=all();if(!A[n])return false;A[n]=A[n].filter(x=>x.id!==id);return save(A)}
  function queue(){const A=all(),out=[];Object.keys(A).forEach(n=>A[n].forEach(c=>{if(c.status==='pending'||c.reports>0)out.push(Object.assign({n:+n},c))}));return out.sort((a,b)=>b.at-a.at)}
  /* ---------- word list management (admin) ---------- */
  const words={list:()=>[...wordSet()].sort(),add(w){w=String(w||'').trim();if(!w)return false;const c=rd(K.words,{add:[],remove:[]});const n=norm(w).replace(/[^\p{L}]/gu,'');c.remove=(c.remove||[]).filter(x=>norm(x)!==n);if(!(c.add||[]).some(x=>norm(x)===n))c.add.push(w);return wr(K.words,c)},
    remove(w){const c=rd(K.words,{add:[],remove:[]}),n=norm(w).replace(/[^\p{L}]/gu,'');c.add=(c.add||[]).filter(x=>norm(x).replace(/[^\p{L}]/gu,'')!==n);if(!c.remove.some(x=>norm(x)===n))c.remove.push(w);return wr(K.words,c)}};
  return{norm,check,like,info,liked,list,add,report,setStatus,remove,queue,words,username:()=>{try{return localStorage.getItem(K.user)||''}catch(e){return''}}};
})();

FP.mod('js/ui/cms-social.js');
