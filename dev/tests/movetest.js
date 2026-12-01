const {chromium}=require('playwright');const fs=require('fs');
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const NEW=wrap(fs.readFileSync('hollowgate_v3.html','utf8')),OLD=wrap(fs.readFileSync('v201_build.html','utf8'));
const PATH=process.cwd()+'/move.html',URL='file://'+PATH;const errs=[];
async function open(ctx,html,label,cloudOn){fs.writeFileSync(PATH,html);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+' '+e.message));await p.route(/fonts/,r=>r.abort());
  if(cloudOn)await p.addInitScript(()=>{const st={};window.claude={use:async n=>{await new Promise(r=>setTimeout(r,200));if(n==='user')return {id:async()=>'u9'};if(n==='db')return {doc:k=>({get:async()=>({exists:!!st[k],data:()=>st[k]}),set:async o=>{st[k]=o}})};return null}}});
  await p.goto(URL);await p.waitForTimeout(1200);return p}
const sum=p=>p.evaluate(()=>({units:S.units.length,ids:S.units.map(u=>u.id+':'+u.c+':'+u.g.join('')+':'+u.t).join('|'),summons:S.st.summons,gems:S.gems,items:JSON.stringify(S.items)}));
const modal=p=>p.evaluate(()=>document.querySelector('#modal').hidden?'(none)':document.querySelector('#sheet').textContent.replace(/\s+/g,' ').slice(0,80));
async function copyCode(p){await p.evaluate(()=>openTransfer());await p.click('#mvCopy');await p.waitForTimeout(400);return p.evaluate(()=>document.querySelector('#mvOut').value)}
async function loadCode(p,code,viaWelcome){if(viaWelcome)await p.click('#wLoad');else await p.evaluate(()=>openTransfer('load'));await p.fill('#mvIn',code);await p.click('#mvCheck');await p.waitForTimeout(300);const prev=await p.evaluate(()=>document.querySelector('#mvPrev').textContent.replace(/\s+/g,' ').slice(0,160));const btn=await p.$('#mvGo');if(btn){await btn.click();await p.waitForTimeout(300)}return prev}
(async()=>{const b=await chromium.launch();
 const school=await b.newContext({permissions:['clipboard-read','clipboard-write']}),home=await b.newContext({permissions:['clipboard-read','clipboard-write']});
 // school: play, no cloud
 let s=await open(school,NEW,'school');await s.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();S.set.cut=false;S.gems=99999;for(let i=0;i<8;i++)summon(10);S.st.play=7200;save()});
 await s.waitForTimeout(2500);console.log('school notice:',await s.evaluate(()=>{const b=document.querySelector('#moveBar');return b?b.textContent.slice(0,60):'none'}));
 const schoolSum=await sum(s);let code=await copyCode(s);
 console.log('school: heroes',schoolSum.units,'| code',code.slice(0,4),code.length,'chars | clipboard matches:',await s.evaluate(async c=>{try{return (await navigator.clipboard.readText())===c}catch(e){return 'blocked'}},code),'| footer:',await s.evaluate(()=>document.querySelector('#mvSave').textContent));
 await s.screenshot({path:'move_copy.png'});await s.close({runBeforeUnload:true});
 // home: brand new device, loads from the welcome screen; code wrapped like an email would
 let h=await open(home,NEW,'home');console.log('home first screen:',(await modal(h)).slice(0,40));
 const wrapped=code.match(/.{1,76}/g).join('\n');const prev=await loadCode(h,wrapped,true);console.log('home preview:',prev);
 let hs=await sum(h);console.log('home after load: heroes',hs.units,'| identical to school:',hs.ids===schoolSum.ids&&hs.items===schoolSum.items&&hs.summons===schoolSum.summons);
 await h.screenshot({path:'move_load.png'});
 await h.evaluate(()=>{S.set.cut=false;for(let i=0;i<3;i++)summon(10);save()});const homeSum=await sum(h);const code2=await copyCode(h);await h.evaluate(()=>closeModal());await h.close({runBeforeUnload:true});
 // reopen home: progress stays, tip not shown again
 h=await open(home,NEW,'home2');await h.waitForTimeout(2500);console.log('home reopen: heroes',(await sum(h)).units,'| notice:',await h.evaluate(()=>document.querySelector('#moveBar')?'shown again':'none'),'| modal:',await modal(h));await h.close();
 // back at school next day: load home code
 s=await open(school,NEW,'school2');await s.waitForTimeout(500);const p2=await loadCode(s,code2,false);const s2=await sum(s);
 console.log('school next day: heroes',s2.units,'(home had',homeSum.units+') identical:',s2.ids===homeSum.ids,'| preview warned?',/older|less progress/.test(p2));
 // loading an older code warns
 await s.evaluate(()=>openTransfer('load'));await s.fill('#mvIn',code);await s.click('#mvCheck');await s.waitForTimeout(300);console.log('old code warning:',await s.evaluate(()=>{const e=document.querySelector('#mvPrev .mvbad');return e?e.textContent:'none'}));
 // broken code
 await s.fill('#mvIn',code.slice(0,code.length/2));await s.click('#mvCheck');await s.waitForTimeout(200);console.log('half a code:',await s.evaluate(()=>document.querySelector('#mvPrev').textContent));
 // from a file
 fs.writeFileSync('save_code.txt',code2);await s.setInputFiles('#mvFile','save_code.txt');await s.waitForTimeout(400);console.log('file preview shows:',await s.evaluate(()=>document.querySelector('#mvPrev').textContent.replace(/\s+/g,' ').slice(0,60)));
 // backup of the replaced save is listed in Settings
 await s.evaluate(()=>{closeModal();openSettings()});await s.waitForTimeout(200);console.log('settings backups:',await s.evaluate(()=>{const h=[...document.querySelectorAll('#sheet h3')].find(x=>x.textContent==='Save backups');return h?h.parentElement.nextElementSibling.textContent.replace(/\s+/g,' ').slice(0,120):'missing'}));
 await s.evaluate(()=>closeModal());await s.close();
 // old-format code from the 2.0.1 export still loads
 const oc=await b.newContext();let o=await open(oc,OLD,'old');await o.evaluate(()=>{S.welcomed=true;closeModal();S.set.cut=false;S.gems=9999;summon(10);save()});const oldCode=await o.evaluate(()=>btoa(unescape(encodeURIComponent(JSON.stringify(S)))));const oldN=await o.evaluate(()=>S.units.length);await o.close();
 const nc=await b.newContext();let n=await open(nc,NEW,'new');await loadCode(n,oldCode,true);console.log('old-format code: heroes',oldN,'->',(await sum(n)).units);await n.close();
 // cloud on: no tip, footer reads "Move save"
 const cc=await b.newContext();let c=await open(cc,NEW,'cloud',true);await c.evaluate(()=>{S.welcomed=true;closeModal();save()});await c.waitForTimeout(3000);console.log('cloud on: notice',await c.evaluate(()=>document.querySelector('#moveBar')?'shown':'none'),'modal',await modal(c),'| footer',await c.evaluate(()=>document.querySelector('#mvSave').textContent));await c.close();
 // mobile layout
 const m=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});let mp=await open(m,NEW,'mob');await mp.evaluate(()=>{S.welcomed=true;closeModal();openTransfer()});await mp.waitForTimeout(300);
 console.log('mobile overflow',await mp.evaluate(()=>document.documentElement.scrollWidth-innerWidth),await mp.evaluate(()=>document.querySelector('#sheet').scrollWidth-document.querySelector('#sheet').clientWidth));await mp.screenshot({path:'move_mobile.png'});
 console.log('errors:',errs.length?errs:'none');await b.close()})();
