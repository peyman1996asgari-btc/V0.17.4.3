/* FOXPIPO — application namespace + module registry
   file: js/core/fp.js
   Every file ends with FP.mod('<its own path>'). At startup boot.js compares the <script> tags in
   index.html with FP.modules and shows a red banner naming any file that is missing or incomplete. */
const FP={version:'0.0.0',build:'',config:{},modules:[],hooks:{},perf:{},mod(n){this.modules.push(n)}};
function mountView(html){document.getElementById('views').insertAdjacentHTML('beforeend',html)}



/* v0.17.4.3 — fault isolation + unsaved-data guard (no framework, ~25 lines)
   FP.safe(name,fn): runs fn; an error is logged in FP.errors and does NOT stop the rest of the app (one broken module never kills the others).
   FP.guard: pages with unsaved work register a checker; leaving the page then asks first.  FP.guard.add(()=>'message'|'')  */
FP.errors=[];
FP.safe=function(name,fn){try{return fn()}catch(e){FP.errors.push({m:name,e:String(e&&e.stack||e).slice(0,300),t:Date.now()});if(FP.errors.length>50)FP.errors.shift();console.error('[FOXPIPO] module "'+name+'" failed:',e)}};
window.addEventListener('error',e=>{FP.errors.push({m:'runtime',e:String(e.message)+' @'+String(e.filename||'').split('/').pop()+':'+e.lineno,t:Date.now()});if(FP.errors.length>50)FP.errors.shift()});
window.addEventListener('unhandledrejection',e=>{FP.errors.push({m:'promise',e:String(e.reason&&e.reason.message||e.reason).slice(0,200),t:Date.now()});if(FP.errors.length>50)FP.errors.shift()});
FP.guard={fns:[],add(fn){this.fns.push(fn)},check(){for(const f of this.fns){let m='';try{m=f()}catch(e){}if(m)return m}return ''},
  ok(){const m=this.check();return !m||window.confirm(m)}};
FP.mod('js/core/fp.js');
