/* FOXPIPO v0.17.3.3 — articles on the home page (featured card + moving archive) and the article reader
   file: js/ui/articles.js   styles: css/articles.css   views: views/articles.view.js   content: content/articles/ (+ live loader js/ui/content-loader.js)
   Add an article with NO code change: put  NN-name.<image>  and  NN-name.txt  in content/articles/ (docs/CONTENT.md).
   v0.17.3.3:
   - the FEATURED article is chosen automatically = newest real publish date (date= in the .txt); equal dates -> higher number wins (stable). Never fixed by hand.
   - status=draft (or hidden / deleted) in the .txt keeps an article off the site completely.
   - the featured article is never repeated in the archive; the archive is newest -> oldest, two cards visible at a time, drifting left -> right (CSS animation only).
     The loop is used only when there are enough cards (ART_LOOP_MIN); with fewer, the archive is a plain still row. Cards are never duplicated to "fake" content:
     the second copy needed for a seamless loop is aria-hidden / not focusable and exists only while the animation runs. */
const ART_LOOP_MIN=3;
/* v0.17.4.3 — ORDER = the article number (ID): a bigger number is a newer article. Home page:
   featured card = the highest published ID; "past articles" = EXACTLY up to 12 cards: the 6 newest by ID, then the 6 most liked of the rest (no repeats, never the
   featured one, no placeholders when there are fewer). Items come from the shipped files overlaid by this device's CMS records with the same number (an edit).
   Invalid items (no title / text / loadable picture, bad date) are excluded and listed in FP.cmsProblems (admin panel -> Diagnostics). */
function artPublished(a){return!/^(draft|hidden|deleted|off|no|false|0)$/i.test(String(a&&a.status||'').trim())}
function artLikes(a){return(Number(a.likes)||0)+(FP.social&&FP.social.liked(a.n)?1:0)}
function artList(){return(FP.cms?FP.cms.merged('article'):((FP.content&&FP.content.articles)||[])).filter(artPublished).sort((a,b)=>b.n-a.n)}
function artHome(){
  const L=artList(),feat=L[0]||null,rest=L.slice(1),newest=rest.slice(0,6),pool=rest.slice(6).sort((a,b)=>artLikes(b)-artLikes(a)||b.n-a.n);
  return{feat,archive:newest.concat(pool.slice(0,6))};
}
function artText(a){const x=a[lang]||{},fa=(a.fa&&a.fa.title?a.fa:a.en)||a.fa||{};return{title:x.title||fa.title||a.name,summary:x.summary||fa.summary||'',body:x.body||fa.body||''}}
function artDate(s){if(!s)return'';try{const d=new Date(s+'T12:00:00');if(isNaN(d))return s;return d.toLocaleDateString(lang==='fa'?'fa-IR':lang==='ar'?'ar':'en-US',{year:'numeric',month:'long',day:'numeric'})}catch(e){return s}}
function artImgSrc(a,k){if(!a)return'';if(a.local&&a.gallery&&a.gallery[k-1])return FP.cms.urlOf(a.gallery[k-1]);return a.local?'':'content/articles/'+String(a.n).padStart(2,'0')+'-img'+k+'.webp'}
function artHtml(src,a){
  const out=[];let ul=false;
  String(src||'').split('\n').forEach(raw=>{
    const s=raw.trim();
    if(!s){if(ul){out.push('</ul>');ul=false}return}
    const im=s.match(/^!\[(.*?)\]\(img(\d+)\)$/);if(im){if(ul){out.push('</ul>');ul=false}const u=artImgSrc(a,+im[2]);if(u)out.push('<figure class="art-fig"><img src="'+esc(u)+'" alt="'+esc(im[1])+'" loading="lazy" onerror="this.parentNode.remove()" /></figure>');return}
    if(s.startsWith('## ')){if(ul){out.push('</ul>');ul=false}out.push('<h3>'+esc(s.slice(3))+'</h3>');return}
    if(s.startsWith('- ')){if(!ul){out.push('<ul>');ul=true}out.push('<li>'+esc(s.slice(2))+'</li>');return}
    if(ul){out.push('</ul>');ul=false}
    out.push('<p>'+esc(s)+'</p>');
  });
  if(ul)out.push('</ul>');
  return out.join('');
}
function artCard(a,clone){
  const x=artText(a);
  return`<button class="art-card" type="button" data-art="${a.n}"${clone?' tabindex="-1" aria-hidden="true"':''}>${a.image?`<img src="${esc(a.image)}" alt="${clone?'':esc(x.title)}" loading="lazy" decoding="async" width="1200" height="675" />`:'<span class="art-noimg"></span>'}<span class="art-ct"><b>${esc(x.title)}</b><small>${esc(artDate(a.date))}${artLikes(a)?' · ♥ '+artLikes(a):''}</small></span></button>`;
}
function renderArticles(){
  const box=$('homeArticles');if(!box)return;
  const H=artHome();
  if(!H.feat||!FP.config.app.articlesOnHome){box.innerHTML='';return}
  const f=H.feat,ft=artText(f),rest=H.archive,loop=rest.length>=ART_LOOP_MIN;
  box.innerHTML=`<h2 class="art-h" id="artHomeTitle">${esc(t('art_title'))}</h2>
    <article class="art-feat" data-art="${f.n}">
      ${f.image?`<img class="art-img" src="${esc(f.image)}" alt="${esc(ft.title)}" loading="lazy" decoding="async" width="1200" height="675" />`:''}
      <div class="art-body"><span class="art-tag"><i class="art-new">NEW</i>${esc(t('art_latest'))}</span><h3 class="art-title">${esc(ft.title)}</h3>
        <p class="art-sum">${esc(ft.summary)}</p><span class="art-date">${esc(artDate(f.date))}</span>
        <button class="btn hero-cta" type="button" data-art="${f.n}">${esc(t('art_read'))}</button></div>
    </article>
    <div class="art-arch"><h2 class="art-h">${esc(t('art_archive'))}</h2>
      ${rest.length?`<div class="art-marq${loop?' is-loop':''}" id="artMarq" dir="ltr" style="--dur:${Math.max(24,rest.length*7)}s"><div class="art-track">${rest.map(a=>artCard(a,false)).join('')}${loop?rest.map(a=>artCard(a,true)).join(''):''}</div></div>`:`<p class="art-empty">${esc(t('art_empty'))}</p>`}
    </div>`;
}
/* likes + comments under the article (saved on this device; see js/ui/cms-social.js) */
function socialHtml(a){
  if(!FP.social)return'';
  const li=FP.social.info(a.n,a.likes),cm=FP.social.list(a.n),isAdm=FP.admin&&FP.admin.unlocked();
  return`<section class="art-soc" data-n="${a.n}"><button class="art-like${li.liked?' on':''}" type="button" data-like="${a.n}" aria-pressed="${li.liked}">♥ <span>${li.count}</span></button>
    <h3>${esc(t('cm_title'))} (${cm.filter(c=>c.status==='ok').length})</h3>
    <div class="art-cl">${cm.map(c=>`<div class="art-cm${c.status!=='ok'?' pend':''}"><b>${esc(c.name)}</b> <small>${esc(new Date(c.at).toLocaleDateString(lang==='fa'?'fa-IR':lang==='ar'?'ar':'en-GB'))}</small>${c.status!=='ok'?'<em>'+esc(t('cm_pending'))+'</em>':''}<p>${esc(c.text)}</p>
      <span class="art-ca"><button type="button" data-creport="${a.n}|${c.id}">${esc(t('cm_report'))}</button>${isAdm?`<button type="button" data-cdel="${a.n}|${c.id}">${esc(t('cm_delete'))}</button>`:''}</span></div>`).join('')||`<p class="art-empty">${esc(t('cm_none'))}</p>`}</div>
    <div class="art-cf"><input type="text" id="cmName" maxlength="40" placeholder="${esc(t('cm_name'))}" value="${esc(FP.social.username())}" autocomplete="nickname" />
      <input type="text" id="cmHp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0;height:0" />
      <textarea id="cmText" rows="3" maxlength="500" placeholder="${esc(t('cm_text'))}"></textarea>
      <button class="btn" type="button" data-csend="${a.n}">${esc(t('cm_send'))}</button><p class="art-cmsg" id="cmMsg" role="status"></p>
      <small class="art-note">${esc(t('cm_note'))}</small></div></section>`;
}
function openArticle(n){
  const a=artList().find(x=>x.n===Number(n));if(!a)return;
  const x=artText(a);
  $('artReader').innerHTML=`${a.image?`<img class="art-img" src="${esc(a.image)}" alt="${esc(x.title)}" width="1200" height="675" />`:''}<div class="art-in"><h1>${esc(x.title)}</h1><span class="art-date" style="margin:0 0 12px">${esc(artDate(a.date))}</span>${artHtml(x.body,a)}</div>${socialHtml(a)}`;
  $('artReader').dataset.n=a.n;
  show('article');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-art]');if(b&&b.closest('#homeArticles'))openArticle(b.dataset.art);
  const r=e.target.closest('#artReader');if(!r)return;
  const lk=e.target.closest('[data-like]');if(lk){const a=artList().find(x=>x.n===+lk.dataset.like);if(a){const i=FP.social.like(a.n,a.likes);lk.classList.toggle('on',i.liked);lk.setAttribute('aria-pressed',i.liked);lk.querySelector('span').textContent=i.count}return}
  const rp=e.target.closest('[data-creport]');if(rp){const[n,id]=rp.dataset.creport.split('|');FP.social.report(+n,id);toast(t('cm_reported'),'ok');refreshArticleView();return}
  const dl=e.target.closest('[data-cdel]');if(dl&&FP.admin&&FP.admin.unlocked()){const[n,id]=dl.dataset.cdel.split('|');FP.social.remove(+n,id);refreshArticleView();return}
  const sn=e.target.closest('[data-csend]');if(sn&&!sn.disabled){
    sn.disabled=true;                                                                    // no double submit
    const res=FP.social.add(+sn.dataset.csend,$('cmName').value,$('cmText').value,$('cmHp').value),m=$('cmMsg');
    if(!res.ok){if(res.error!=='spam'){m.textContent=res.error;m.className='art-cmsg bad'}setTimeout(()=>{sn.disabled=false},800);return}
    const keep=$('cmName').value;refreshArticleView();const m2=$('cmMsg');if(m2){m2.textContent=t(res.status==='ok'?'cm_ok':'cm_held');m2.className='art-cmsg ok'}
  }
});
function refreshArticleView(){const r=$('artReader');if(r&&r.dataset.n&&!$('view-article').hidden)openArticle(r.dataset.n)}

/* archive: hover pauses (CSS). Touch: the finger freezes the drift and the strip becomes a normal swipeable row; ~2 s after the finger leaves, the drift resumes from where it stopped.
   These handlers run only on touch / scroll events — nothing runs per frame. */
(function(){
  let tm=0,down=false;
  const mq=e=>{const m=e.target&&e.target.closest?e.target.closest('.art-marq.is-loop'):null;return m};
  function freeze(m){if(m.classList.contains('man'))return;const tr=m.firstElementChild,tx=new DOMMatrix(getComputedStyle(tr).transform).m41;m.classList.add('man');m.scrollLeft=-tx}
  function resume(m){const tr=m.firstElementChild,W=tr.scrollWidth/2,dur=parseFloat(m.style.getPropertyValue('--dur'))||30;if(!W)return;const sl=((m.scrollLeft%W)+W)%W;m.classList.remove('man');tr.style.animationDelay=(-(1-sl/W)*dur)+'s';m.scrollLeft=0}
  function arm(m){clearTimeout(tm);tm=setTimeout(()=>{if(!down&&m.classList.contains('man'))resume(m)},2200)}
  document.addEventListener('touchstart',e=>{const m=mq(e);if(!m)return;down=true;clearTimeout(tm);freeze(m)},{passive:true});
  const up=e=>{const m=mq(e)||document.querySelector('.art-marq.man');down=false;if(m)arm(m)};
  document.addEventListener('touchend',up,{passive:true});document.addEventListener('touchcancel',up,{passive:true});
  document.addEventListener('scroll',e=>{const m=e.target&&e.target.classList&&e.target.classList.contains('art-marq')?e.target:null;if(m&&m.classList.contains('man')&&!down)arm(m)},{capture:true,passive:true});
})();

FP.mod('js/ui/articles.js');
