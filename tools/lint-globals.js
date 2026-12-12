// FOXPIPO module/dependency linter (v0.17.4.3).  node tools/lint-globals.js [--md docs/MODULES.md]
// Scripts share ONE global scope (classic <script> files, no ES modules). This tool, using the real load order of index.html:
//  1) lists the top-level names (function / const / let / var / class) each file defines;
//  2) FAILS on a name defined in two files (a duplicate `function` silently overrides, a duplicate `const` is a SyntaxError that kills a file);
//  3) lists, per file, which names from OTHER files it uses (its dependencies) and flags uses of names defined in a LATER script
//     (fine inside a function that runs after boot, a bug if executed while the file loads) so they can be reviewed;
//  4) with --md writes docs/MODULES.md (dependency map).
const fs=require('fs');
const html=fs.readFileSync('index.html','utf8');
const files=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>fs.existsSync(f));
const DECL=/^(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/;
const defs={},order={},src={};
files.forEach((f,i)=>{order[f]=i;const t=fs.readFileSync(f,'utf8');src[f]=t;defs[f]=new Set();
  t.split('\n').forEach(l=>{const m=l.match(DECL);if(m)defs[f].add(m[1])});});
const owner={},dups=[];
for(const f of files)for(const n of defs[f]){if(owner[n]&&owner[n]!==f)dups.push(n+'  ('+owner[n]+'  &  '+f+')');else owner[n]=f}
function strip(t){return t.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/(^|[^:'"\\])\/\/[^\n]*/g,'$1').replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g,"''")}
const deps={},later={};
for(const f of files){const t=strip(src[f]);deps[f]=new Set();later[f]=new Set();
  for(const n of Object.keys(owner)){const o=owner[n];if(o===f)continue;
    if(new RegExp('(?<![\\w$.])'+n.replace(/\$/g,'\\$')+'(?![\\w$])').test(t)){deps[f].add(o);if(order[o]>order[f])later[f].add(n+' ← '+o)}}}
if(process.argv.includes('--md')){
  const out=process.argv[process.argv.indexOf('--md')+1]||'docs/MODULES.md';
  let md='# خریطهٔ ماژول‌ها و وابستگی‌ها (تولید خودکار — `node tools/lint-globals.js --md docs/MODULES.md`)\n\nترتیب = ترتیب واقعی اسکریپت‌ها در `index.html`. «نام‌های سراسری» = توابع/متغیرهای سطح بالایی که فایل تعریف می‌کند. «وابسته به» = فایل‌های دیگری که نام‌هایشان استفاده می‌شود. «استفادهٔ پیش‌رو» = نامی از اسکریپتِ **بعدی**؛ فقط داخل تابعی که بعد از بوت اجرا می‌شود بی‌خطر است (در بوت و با try/catch و ثبت خطا اجرا می‌شود).\n\n| # | فایل | نام‌های سراسری | وابسته به | استفادهٔ پیش‌رو |\n|---|---|---|---|---|\n';
  files.forEach((f,i)=>{md+='| '+(i+1)+' | `'+f+'` | '+([...defs[f]].slice(0,12).map(x=>'`'+x+'`').join(' ')||'—')+([...defs[f]].length>12?' …(+'+([...defs[f]].length-12)+')':'')+' | '+([...deps[f]].map(x=>'`'+x.split('/').pop()+'`').join(' ')||'—')+' | '+(later[f].size?[...later[f]].slice(0,6).join('<br>'):'—')+' |\n'});
  fs.writeFileSync(out,md);}
const nl=files.filter(f=>later[f].size).length;
console.log(files.length+' scripts, '+Object.keys(owner).length+' global names, '+nl+' files with forward references (reviewed, see docs/MODULES.md)');
if(dups.length){console.error('DUPLICATE GLOBAL NAMES:\n  '+dups.join('\n  '));process.exit(1)}
console.log('no duplicate global names');
