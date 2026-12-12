// Copies the web app into a folder for Capacitor (APK):   node tools/prepare-www.js android/www
// v0.17.4.3: ROOT-CAUSE FIX of the "Incomplete or missing files: session-clock/src/*.js" error in the APK.
//   Before, only a fixed list of folders was copied, so every folder added later (session-clock/) was silently left out of the APK.
//   Now: (1) every folder/file that index.html or the web manifest refers to is copied automatically,
//        (2) the copy is VERIFIED — if any referenced file is missing in the output the script FAILS (the APK build stops, nothing is hidden).
const fs=require('fs'),path=require('path');
const out=process.argv[2]||'android/www';
const html=fs.readFileSync('index.html','utf8');
const refs=[...html.matchAll(/(?:src|href)="([^"#?]+)"/g)].map(m=>m[1]).filter(u=>!/^(https?:|data:|mailto:|\/\/)/.test(u));
let man={};try{man=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'))}catch(e){}
(man.icons||[]).forEach(i=>refs.push(i.src));
const base=['index.html','manifest.webmanifest','sw.js','css','js','views','config','icons','fox','content','session-clock'];   // always shipped
const top=new Set(base);refs.forEach(r=>top.add(r.replace(/^\.\//,'').split('/')[0]));
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const i of top){if(fs.existsSync(i))fs.cpSync(i,path.join(out,i),{recursive:true,filter:s=>!/(^|[\\/])(node_modules|\.git|_backup)([\\/]|$)/.test(s)})}
const missing=[...new Set(refs.map(r=>r.replace(/^\.\//,'')))].filter(r=>!fs.existsSync(path.join(out,r)));
if(missing.length){console.error('FAILED: files referenced by index.html/manifest are missing in '+out+':\n  '+missing.join('\n  '));process.exit(1)}
console.log('web files copied to',out,'—',new Set(refs).size,'referenced files verified');
