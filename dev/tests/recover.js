const {chromium}=require('playwright');const fs=require('fs');
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const B13=wrap(fs.readFileSync('v13_build.html','utf8')),B20=wrap(fs.readFileSync('v20_build.html','utf8')),BFIX=wrap(fs.readFileSync('hollowgate_v3.html','utf8'));
const PATH=process.cwd()+'/rec.html',URL='file://'+PATH;const KEY='data/users/u123/hollowgate';
let cloud={};const errs=[];
async function openPage(ctx,html,cloudOn,label,wait){
  fs.writeFileSync(PATH,html);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+' '+e.message));await p.route(/fonts/,r=>r.abort());
  await p.exposeFunction('__cget',k=>cloud[k]?JSON.stringify(cloud[k]):null);await p.exposeFunction('__cset',(k,v)=>{cloud[k]=JSON.parse(v);return true});
  await p.addInitScript(on=>{window.claude={use:async n=>{await new Promise(r=>setTimeout(r,300));if(!on)return null;if(n==='user')return {id:async()=>'u123'};if(n==='db')return {doc:path=>({get:async()=>{const v=await window.__cget(path);return {exists:!!v,data:()=>JSON.parse(v)}},set:async o=>{await window.__cset(path,JSON.stringify(o))}})};return null}}},cloudOn);
  await p.goto(URL);await p.waitForTimeout(wait||2000);return p;
}
const info=p=>p.evaluate(()=>({units:S.units.length,modal:document.querySelector('#modal').hidden?'':document.querySelector('#sheet').textContent.replace(/\s+/g,' ').slice(0,90)}));
const cu=()=>cloud[KEY]?JSON.parse(cloud[KEY].json).units.length:'-';
const play=async(p,n)=>{await p.evaluate(n=>{S.welcomed=true;S.patch=PATCH;closeModal();S.set.cut=false;S.gems=99999;for(let i=0;i<n;i++)summon(10);S.st.play+=3600*n;save()},n);await p.waitForTimeout(300)};
(async()=>{const b=await chromium.launch();
 // ---- S2: damage already done by the live build: cloud = fresh 10, PC local = real 60
 {cloud={};const pc=await b.newContext(),phone=await b.newContext();
  let p=await openPage(pc,B13,true,'pc13');await play(p,6);await p.evaluate(()=>cloudSave());await p.waitForTimeout(300);await p.close({runBeforeUnload:true});
  p=await openPage(phone,B20,false,'ph');await play(p,1);await p.close({runBeforeUnload:true});
  p=await openPage(phone,B20,true,'ph2');await p.close({runBeforeUnload:true});
  console.log('S2 damage state: cloud has',cu(),'heroes (was 60)');
  p=await openPage(pc,BFIX,true,'pcfix');console.log('S2 PC opens fix:',JSON.stringify(await info(p)),'cloud now',cu());await p.close({runBeforeUnload:true});
  p=await openPage(phone,BFIX,true,'phfix');console.log('S2 phone opens fix:',JSON.stringify(await info(p)));await p.close();}
 // ---- S4: local-only player, main save later replaced by a fresh one -> restore prompt from local backup
 {cloud={};const c=await b.newContext();
  let p=await openPage(c,BFIX,false,'lo');await play(p,5);await p.evaluate(()=>{keepBest(S,null,true)});await p.close({runBeforeUnload:true});
  p=await openPage(c,BFIX,false,'lo2');console.log('S4 reload keeps',(await info(p)).units,'heroes');
  await p.evaluate(()=>{const f=defaults();f.welcomed=true;f.patch=PATCH;localStorage.setItem(KEY,JSON.stringify(f));window.save=()=>{};window.removeEventListener('pagehide',save)});await p.close();
  p=await openPage(c,BFIX,false,'lo3');let i=await info(p);console.log('S4 after main save wiped: units',i.units,'| prompt:',i.modal);
  await p.screenshot({path:'restore_prompt.png'});
  if(await p.$('#rsGo')){await p.click('#rsGo');await p.waitForTimeout(400)}console.log('S4 after Restore:',(await info(p)).units,'heroes');
  await p.close({runBeforeUnload:true});p=await openPage(c,BFIX,false,'lo4');i=await info(p);console.log('S4 reload after restore:',i.units,'heroes, prompt:',i.modal||'none');
  // settings backup list renders
  await p.click('#setBtn');await p.waitForTimeout(200);console.log('S4 settings backups section:',await p.evaluate(()=>{const h=[...document.querySelectorAll('#sheet h3')].find(x=>x.textContent==='Save backups');return h?h.parentElement.nextElementSibling.textContent.replace(/\s+/g,' ').slice(0,140):'missing'}));
  await p.screenshot({path:'settings_backups.png'});await p.close();}
 // ---- S3: deliberate reset must not nag, and propagates via cloud
 {cloud={};const pc=await b.newContext(),phone=await b.newContext();
  let p=await openPage(pc,BFIX,true,'r1');await play(p,4);await p.evaluate(()=>cloudSave(true));await p.waitForTimeout(400);await p.close({runBeforeUnload:true});
  p=await openPage(phone,BFIX,true,'r2');console.log('S3 phone loads',(await info(p)).units,'heroes from cloud');await p.close({runBeforeUnload:true});
  p=await openPage(pc,BFIX,true,'r3');await p.evaluate(()=>{openSettings();document.querySelector('#rstBtn').click();document.querySelector('#rstBtn').click()});await p.waitForTimeout(500);await p.evaluate(()=>closeModal());
  console.log('S3 after reset: PC',(await info(p)).units,'heroes, cloud',cu());await p.close({runBeforeUnload:true});
  p=await openPage(pc,BFIX,true,'r4');let i=await info(p);console.log('S3 PC reload after reset:',i.units,'heroes, prompt:',i.modal.includes('Restore your bigger')?'RESTORE PROMPT (bad)':'none');await p.close({runBeforeUnload:true});
  p=await openPage(phone,BFIX,true,'r5');i=await info(p);console.log('S3 phone (had old 40-hero copy):',i.units,'heroes, prompt:',i.modal.includes('Restore your bigger')?'RESTORE PROMPT (bad)':'none');await p.close();}
 console.log('errors:',errs.length?errs:'none');await b.close()})();
