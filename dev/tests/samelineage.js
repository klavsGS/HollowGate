const {chromium}=require('playwright');const fs=require('fs');
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const B20=wrap(fs.readFileSync('v20_build.html','utf8')),BFIX=wrap(fs.readFileSync('hollowgate_v3.html','utf8'));
const PATH=process.cwd()+'/same.html',URL='file://'+PATH;let cloud={};const errs=[];
async function openPage(ctx,html,label){fs.writeFileSync(PATH,html);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+' '+e.message));await p.route(/fonts/,r=>r.abort());
  await p.exposeFunction('__cget',k=>cloud[k]?JSON.stringify(cloud[k]):null);await p.exposeFunction('__cset',(k,v)=>{cloud[k]=JSON.parse(v);return true});
  await p.addInitScript(()=>{window.claude={use:async n=>{await new Promise(r=>setTimeout(r,300));if(n==='user')return {id:async()=>'u1'};if(n==='db')return {doc:path=>({get:async()=>{const v=await window.__cget(path);return {exists:!!v,data:()=>JSON.parse(v)}},set:async o=>{await window.__cset(path,JSON.stringify(o))}})};return null}}});
  await p.goto(URL);await p.waitForTimeout(2000);return p}
async function run(build,name){cloud={};const b=await chromium.launch();const pc=await b.newContext(),ph=await b.newContext();
  let p=await openPage(pc,build,'pc');await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();S.set.cut=false;S.gems=99999;for(let i=0;i<3;i++)summon(10);save();cloudSave(true)});await p.waitForTimeout(500);await p.close({runBeforeUnload:true});
  await new Promise(r=>setTimeout(r,5000));p=await openPage(ph,build,'ph');const a=await p.evaluate(()=>S.units.length);await p.evaluate(()=>{S.set.cut=false;S.gems=99999;for(let i=0;i<2;i++)summon(10);save();cloudSave(true)});await p.waitForTimeout(500);const b2=await p.evaluate(()=>S.units.length);await p.close({runBeforeUnload:true});
  await new Promise(r=>setTimeout(r,3500));
  p=await openPage(pc,build,'pc2');const c=await p.evaluate(()=>S.units.length);
  console.log(`${name}: PC 30 -> phone loads ${a}, phone plays to ${b2} -> PC reopens and shows ${c} (should be ${b2})`);await b.close()}
(async()=>{await run(B20,'LIVE v2.0');await run(BFIX,'FIXED   ');console.log('errors:',errs.length?errs:'none')})();
