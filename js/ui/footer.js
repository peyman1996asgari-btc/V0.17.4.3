/* FOXPIPO v0.17.3.3 — professional site footer (bottom of every page) with editable social links
   file: js/ui/footer.js   styles: css/footer.css   settings: config/footer.config.js (defaults)  +  content/footer.txt (live, no build; replaces the defaults when readable)
   Content: brand + one-line identity, quick page links, social icons (add / remove by editing the list), risk notice, developer + version.
   Safety: only http(s) / mailto addresses are used; links open in a new tab with rel="noopener noreferrer". All texts come from the language files (ft_* keys). */
FP.footer=(function(){
  const P={   // 24x24 icons. stroke icons use fill:none; the others are filled
    telegram:'<path d="M21.6 3.3 2.9 10.5c-1 .4-.9 1.2-.2 1.4l4.7 1.5 1.8 5.6c.2.6.4.8.9.8s.7-.2 1-.5l2.3-2.2 4.6 3.4c.9.5 1.5.2 1.8-.8l3-14.4c.3-1.3-.5-1.9-1.5-1.5zM8.6 13.2l9.1-5.7c.4-.3.8-.1.5.2l-7.4 6.8-.3 3.1z"/>',
    instagram:'<g fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/></g><circle cx="17.3" cy="6.7" r="1.2"/>',
    x:'<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>',
    discord:'<path fill-rule="evenodd" d="M7.2 5.6c1.5-.7 3-1.1 4.8-1.1s3.3.4 4.8 1.1c1.9 2.9 2.8 5.9 3.1 9.3-1.4 1.2-3 2-4.7 2.5l-1.1-1.7c.6-.2 1.1-.5 1.6-.8-2.5 1.1-5.3 1.1-7.8 0 .5.3 1 .6 1.6.8l-1.1 1.7c-1.7-.5-3.3-1.3-4.7-2.5.3-3.4 1.2-6.4 3.1-9.3zM8.1 12.1a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0zm4.8 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z"/>',
    youtube:'<path fill-rule="evenodd" d="M21.6 7.2c-.2-.9-.9-1.5-1.8-1.7C18.2 5.1 12 5.1 12 5.1s-6.2 0-7.8.4c-.9.2-1.6.8-1.8 1.7C2 8.8 2 12 2 12s0 3.2.4 4.8c.2.9.9 1.5 1.8 1.7 1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4c.9-.2 1.6-.8 1.8-1.7.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/>',
    tiktok:'<path d="M16.6 2h-3.2v12.4a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .8.1V8.5a6 6 0 1 0 5.1 5.9V8.1a7 7 0 0 0 4 1.3V6.2a4 4 0 0 1-4-4.2z"/>',
    whatsapp:'<path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2zm5.2 13.9c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.2-.7-2.7-1.1-4.4-3.8-4.5-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.5 1.9 1 .9 1.9 1.2 2.2 1.3.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z"/>',
    github:'<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>',
    linkedin:'<path d="M4.5 8.8h3.2V20H4.5zM6.1 3.6a1.9 1.9 0 1 1 0 3.800 1.900 1.900 0 0 1 0-3.800zM9.800 8.800h3v1.500c.5-.9 1.700-1.800 3.400-1.800 3.400 0 4 2.200 4 5.100V20h-3.200v-5.600c0-1.300 0-3-1.800-3s-2.100 1.400-2.100 2.900V20H9.800z"/>',
    email:'<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m3.500 7.500 8.500 6 8.500-6"/></g>',
    website:'<g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.600 2.700 3.800 5.700 3.800 9s-1.200 6.300-3.800 9c-2.600-2.700-3.800-5.700-3.800-9S9.400 5.700 12 3z"/></g>',
    link:'<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/></g>'
  };
  const NAME={telegram:'Telegram',instagram:'Instagram',x:'X',discord:'Discord',youtube:'YouTube',tiktok:'TikTok',whatsapp:'WhatsApp',github:'GitHub',linkedin:'LinkedIn',email:'Email',website:'Website'};
  const NAV=[['calc','m_home'],['lab','nav_lab'],['sess','nav_sess'],['journal','m_journal'],['about','m_about']];
  let links=null;                                            // null = use config defaults; array = loaded from content/footer.txt
  const safe=u=>{u=String(u||'').trim();return/^(https?:\/\/|mailto:)[^\s<>"']+$/i.test(u)?u:''};
  const norm=id=>String(id||'').trim().toLowerCase();
  function parseTxt(text){                                   // "name = address" per line, # = comment
    const out=[];String(text).replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').split('\n').forEach(raw=>{
      const s=raw.trim();if(!s||s[0]==='#')return;const m=s.match(/^([A-Za-z0-9_\-]+)\s*[=:]\s*(.*)$/);if(!m)return;
      const u=m[2].trim(),id=norm(m[1]);
      if(u&&!(/^(https?:|mailto:)/i.test(u)))return;           // ignore unsafe / invalid addresses
      out.push({id,url:u})});
    return out;
  }
  function localLinks(){try{const a=JSON.parse(localStorage.getItem('fp_footer_links')||'null');return Array.isArray(a)?a:null}catch(e){return null}}   // set by the admin panel on this device
  function current(){
    const src=localLinks()||links||((FP.config.footer&&FP.config.footer.links)||[]),seen={};
    return src.map(l=>({id:norm(l.id),url:safe(l.url)})).filter(l=>l.id&&l.url&&!seen[l.id+l.url]&&(seen[l.id+l.url]=1));
  }
  function render(){
    const f=$('footer');if(!f)return;
    const C=FP.config.footer||{};
    if(C.enabled===false){f.innerHTML='';f.className='';return}
    const L=current();
    f.className='ft';
    /* v0.17.4.3: simple centred footer — no card / frame / logo / tagline: quick access (rotating menu, about), social icons, disclaimer, one small line */
    f.innerHTML=`<div class="ft-in">
      <nav class="ft-q" aria-label="${esc(t('ft_pages'))}"><button type="button" data-ftact="menu">${esc(t('ft_menu'))}</button><span aria-hidden="true">·</span><button type="button" data-ftnav="about">${esc(t('ft_about'))}</button></nav>
      ${L.length?`<div class="ft-ic">${L.map(l=>{const nm=NAME[l.id]||l.id;return`<a data-soc="${l.id}" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(nm)}" title="${esc(nm)}"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">${P[l.id]||P.link}</svg></a>`}).join('')}</div>`:''}
      <p class="ft-risk">${esc(t('ft_risk'))}</p>
      <p class="ft-bot">© ${new Date().getFullYear()} FOXPIPO · v${esc(FP.version)}</p>
    </div>`;
  }
  async function load(){                                     // content/footer.txt (live). Missing / unreadable -> built-in defaults stay
    if(location.protocol==='file:')return;
    try{const r=await fetch('content/footer.txt',{cache:'no-store'});if(!r.ok)throw 0;if(/html/i.test(r.headers.get('content-type')||''))throw 0;
      links=parseTxt(await r.text());render()}catch(e){}
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-ftnav]');if(b)show(b.dataset.ftnav);
    const m=e.target.closest('[data-ftact=menu]');if(m){if(FP.menuSpin)FP.menuSpin();else{show('calc');setTimeout(()=>{const q=$('mqStage');if(q)q.scrollIntoView({block:'center'})},150)}}});
  return{render,load,parseTxt,safe,localLinks,get links(){return current()}};
})();
function renderFooter(){FP.footer.render()}

FP.mod('js/ui/footer.js');
