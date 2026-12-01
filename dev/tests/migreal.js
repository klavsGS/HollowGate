// Authentic migration test: play the real v1.3 build, then open v2.0 on the same storage (+ mock cloud).
const {chromium}=require('playwright');const fs=require('fs');
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const V13=wrap(fs.readFileSync('v13_build.html','utf8')),V20=wrap(fs.readFileSync('hollowgate_v3.html','utf8'));
const PATH=process.cwd()+'/mig.html',URL='file://'+PATH;
const cloudStore={};let cloudDelay=+process.argv[3]||300;
const sum=()=>({units:S.units.length,ids:S.units.map(u=>u.id+':'+u.c+':'+u.g.join('')+':'+u.t+':'+u.lv).join('|').length,gems:S.gems,gold:Math.floor(S.gold),items:JSON.stringify(Object.fromEntries(Object.entries(S.items).filter(([k,v])=>v))),stage:S.stage,reach:JSON.stringify(S.reach),tok:S.td.tokens,summons:S.st.summons,team:S.team.length,patch:S.patch,welcomed:S.welcomed,savedAt:S.savedAt});
async function open(ctx,html,label,errs,withCloud){
  fs.writeFileSync(PATH,html);const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(label+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_/.test(m.text()))errs.push(label+' CONSOLE '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  if(withCloud){
    await p.exposeFunction('__cget',k=>cloudStore[k]?JSON.stringify(cloudStore[k]):null);
    await p.exposeFunction('__cset',(k,v)=>{cloudStore[k]=JSON.parse(v);return true});
    await p.addInitScript(d=>{window.claude={use:async n=>{await new Promise(r=>setTimeout(r,d));if(n==='user')return {id:async()=>'u123'};if(n==='db')return {doc:path=>({get:async()=>{const v=await window.__cget(path);return {exists:!!v,data:()=>JSON.parse(v)}},set:async o=>{await window.__cset(path,JSON.stringify(o))}})};return null}}},cloudDelay);
  }
  await p.goto(URL);return p;
}
(async()=>{
 const mode=process.argv[2]||'local';
 const b=await chromium.launch();const errs=[];
 // ---------- phase 1: real v1.3 play ----------
 const ctx=await b.newContext({viewport:{width:1280,height:900}});
 let p=await open(ctx,V13,'v13',errs,mode!=='local');await p.waitForTimeout(1200);
 await p.evaluate(()=>{if(!document.querySelector('#modal').hidden)closeModal()});
 await p.click('#t-summon');for(let i=0;i<5;i++){await p.evaluate(()=>{S.set.cut=false;summon(10)});await p.waitForTimeout(400)}
 await p.click('#t-heroes');await p.waitForTimeout(200);await p.evaluate(()=>{const b=document.querySelector('#bestTeam');if(b)b.click()});
 await p.click('#t-battle');await p.evaluate(()=>{S.speed=4});await p.waitForTimeout(12000);
 await p.click('#t-defense');await p.waitForTimeout(300);await p.evaluate(()=>{const b=document.querySelector('#tdStart');if(b&&!b.disabled)b.click()});await p.waitForTimeout(2500);
 await p.evaluate(()=>{if(typeof T!=='undefined'&&T){try{tdEnd(true)}catch(e){}}});await p.waitForTimeout(300);
 await p.evaluate(()=>{if(!document.querySelector('#modal').hidden)closeModal();showTab('battle')});await p.waitForTimeout(3000);
 const s13=await p.evaluate(sum);
 await p.close({runBeforeUnload:true});await new Promise(r=>setTimeout(r,500));
 const stored13=await (async()=>{const q=await ctx.newPage();await q.goto('about:blank');return null})();
 console.log('[v1.3 played]',JSON.stringify(s13));
 if(mode!=='local')console.log('[cloud after v1.3] savedAt',cloudStore['data/users/u123/hollowgate']&&cloudStore['data/users/u123/hollowgate'].savedAt,'units',cloudStore['data/users/u123/hollowgate']&&JSON.parse(cloudStore['data/users/u123/hollowgate'].json).units.length);
 // ---------- phase 2: open v2.0 ----------
 let ctx2=ctx;
 if(mode==='newdevice'){ctx2=await b.newContext({viewport:{width:1280,height:900}})}   // empty localStorage, cloud only
 p=await open(ctx2,V20,'v20',errs,mode!=='local');await p.waitForTimeout(1500+cloudDelay*2);
 const s20=await p.evaluate(sum);console.log('[v2.0 opened]',JSON.stringify(s20));
 await p.waitForTimeout(2000);
 const s20b=await p.evaluate(sum);console.log('[v2.0 +2s]  ',JSON.stringify(s20b));
 if(mode!=='local'){const c=cloudStore['data/users/u123/hollowgate'];console.log('[cloud after v2.0] units',c&&JSON.parse(c.json).units.length,'patch',c&&JSON.parse(c.json).patch)}
 const same=['units','ids','gems','items','stage','tok','summons','team'].filter(k=>s13[k]!==s20b[k]);
 console.log(same.length?'DIFFERENT FIELDS: '+same.join(','):'ALL KEY FIELDS PRESERVED');
 console.log('errors:',errs.length?errs:'none');
 await b.close();
})();
