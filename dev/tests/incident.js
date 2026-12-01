// Reproduce the cross-device overwrite with the live v2.0 build, then run the same sequence with the fix.
const {chromium}=require('playwright');const fs=require('fs');
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const B13=wrap(fs.readFileSync('v13_build.html','utf8')),B20=wrap(fs.readFileSync('v20_build.html','utf8')),BFIX=wrap(fs.readFileSync('hollowgate_v3.html','utf8'));
const PATH=process.cwd()+'/inc.html',URL='file://'+PATH;const KEY='data/users/u123/hollowgate';
let cloud={};const errs=[];
async function openPage(ctx,html,cloudOn,label){
  fs.writeFileSync(PATH,html);const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(label+' '+e.message));
  await p.route(/fonts/,r=>r.abort());
  await p.exposeFunction('__cget',k=>cloud[k]?JSON.stringify(cloud[k]):null);await p.exposeFunction('__cset',(k,v)=>{cloud[k]=JSON.parse(v);return true});
  await p.addInitScript(on=>{window.claude={use:async n=>{await new Promise(r=>setTimeout(r,300));if(!on)return null;if(n==='user')return {id:async()=>'u123'};if(n==='db')return {doc:path=>({get:async()=>{const v=await window.__cget(path);return {exists:!!v,data:()=>JSON.parse(v)}},set:async o=>{await window.__cset(path,JSON.stringify(o))}})};return null}}},cloudOn);
  await p.goto(URL);await p.waitForTimeout(1800);return p;
}
const info=async p=>p.evaluate(()=>({units:S.units.length,summons:S.st.summons,modal:document.querySelector('#modal').hidden?'':document.querySelector('#sheet').textContent.slice(0,60)}));
const cloudUnits=()=>cloud[KEY]?JSON.parse(cloud[KEY].json).units.length:'-';
async function run(build,name){
  cloud={};const b=await chromium.launch();
  const pc=await b.newContext(),phone=await b.newContext();
  // PC: real progress on v1.3 with cloud
  let p=await openPage(pc,B13,true,'pc13');await p.evaluate(()=>{S.welcomed=true;closeModal();S.set.cut=false;S.gems=99999;for(let i=0;i<6;i++)summon(10);S.st.play=36000;save()});await p.waitForTimeout(500);await p.evaluate(()=>cloudSave());await p.waitForTimeout(400);
  const real=await info(p);await p.close({runBeforeUnload:true});
  console.log(`\n### ${name}\n1. PC on v1.3: ${real.units} heroes, ${real.summons} summons. Cloud has ${cloudUnits()} heroes`);
  // Phone: opens the update where cloud does not connect -> fresh game, does the welcome summon
  p=await openPage(phone,build,false,'phone-off');await p.evaluate(()=>{S.welcomed=true;closeModal();S.set.cut=false;summon(10);save()});await p.waitForTimeout(300);
  console.log(`2. Phone, cloud not connected: ${(await info(p)).units} heroes (fresh game)`);await p.close({runBeforeUnload:true});
  // Phone again with cloud working
  p=await openPage(phone,build,true,'phone-on');await p.waitForTimeout(1500);const ph=await info(p);
  console.log(`3. Phone, cloud connected: phone shows ${ph.units} heroes; cloud now has ${cloudUnits()} heroes${ph.modal?' | prompt: '+ph.modal:''}`);await p.close({runBeforeUnload:true});
  // PC opens the update
  p=await openPage(pc,build,true,'pc');await p.waitForTimeout(1500);const pcI=await info(p);
  console.log(`4. PC opens the update: PC shows ${pcI.units} heroes; cloud has ${cloudUnits()} heroes${pcI.modal?' | prompt: '+pcI.modal:''}`);
  await p.close({runBeforeUnload:true});
  p=await openPage(phone,build,true,'phone-final');const f=await info(p);console.log(`5. Phone reopened: ${f.units} heroes`);
  await b.close();
}
(async()=>{await run(B20,'LIVE v2.0 (current)');await run(BFIX,'FIXED v2.0.1');console.log('\nerrors:',errs.length?errs:'none')})();
