// v3.7 Expeditions (exp.js): a daily board of timed missions for spare heroes.
// Save defaults/repair, daily board, requirements and auto-pick, send/busy rules, timer and claim (+50% element bonus),
// Send all / Claim all, reroll (free then 30 gems), quests badge, hero picker, removed heroes, phone fit.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
async function open(ctx){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8783/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;S.set.cut=false;closeModal();
    for(let i=0;i<24;i++){const ci=CH.findIndex((c,j)=>!c.td&&c.r===(i%6)&&!S.units.some(u=>u.c===j));if(ci<0)continue;const u=mkUnit(ci,S.uid++);u.lv=20;S.units.push(u)}
    S.team=S.units.slice(0,4).map(u=>u.id);save()});return p}
(async()=>{await new Promise(r=>srv.listen(8783,'127.0.0.1',r));const b=await chromium.launch();
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx);
 const sv=await p.evaluate(()=>{const o=JSON.parse(JSON.stringify(S));delete o.exp;const a=fix(merge(defaults(),o));
   const bad=JSON.parse(JSON.stringify(S));bad.exp={list:[{id:3,r:9},{id:4,r:1,h:2,n:2,minR:1,el:'fire',rw:{gold:5,gems:-3,x:'y'},ids:[S.units[0].id,999999],at:5},{id:5,r:0,h:1,n:1,minR:0,el:'water',rw:{gold:1},ids:[S.units[0].id],at:7}],seq:-1,rr:'x'};const c=fix(merge(defaults(),bad));
   return {def:!!a.exp&&Array.isArray(a.exp.list)&&a.exp.list.length===0,bad:c.exp.list.length===2&&c.exp.list[0].ids.length===1&&c.exp.list[0].rw.gems===undefined&&c.exp.list[0].rw.x===undefined&&c.exp.list[1].at===0&&c.exp.seq>4&&c.exp.rr===0}});
 check(sv.def,'older saves get an empty Expeditions board');check(sv.bad,'broken expeditions are repaired (bad ones dropped, missing heroes removed, a hero only on one expedition)');
 // the board
 await p.evaluate(()=>showTab('quests'));await p.waitForTimeout(200);
 const bd=await p.evaluate(()=>({n:S.exp.list.length,slots:expSlots(),cards:document.querySelectorAll('#expPanel .xcard').length,day:S.exp.day===today()}));
 check(bd.n===bd.slots&&bd.cards===bd.n&&bd.day,`the Quests tab shows today's board (${bd.n} expeditions)`);
 await p.screenshot({path:'shots/exp_desktop.png'});
 const rules=await p.evaluate(()=>{const out=[];for(let s=1;s<200;s++){const e=expMake(s*7919);const E=EXP_RAR[e.r];if(e.h!==E.h||e.n!==E.n_||e.minR!==E.minR||!ELEM[e.el]||!(e.rw.gold>0))out.push(e)}return out.length});
 check(rules===0,'200 generated expeditions follow their rarity rules and pay gold');
 // auto pick meets requirements and prefers the element
 const ap=await p.evaluate(()=>{const e=expMake(42);e.n=2;e.minR=3;e.el=CH[S.units.find(u=>CH[u.c].r>=3).c].el;const us=expAutoPick(e,new Set());return {ok:expMeets(e,us),el:expBonus(e,us),n:us.length}});
 check(ap.ok&&ap.n===2&&ap.el,'auto-pick meets the rarity need and finds an element match when it can');
 // send / busy / timer / claim
 const sc=await p.evaluate(()=>{const e=S.exp.list[0];const us=expAutoPick(e,expBusy());const ok=expSend(e,us);const again=expSend(S.exp.list[1],us.slice(0,S.exp.list[1].n));
   const busy=expBusy();const notDone=!expDone(e)&&expClaim(e)===null;e.at-=e.h*3600e3+1000;const g0=S.gold,rw=expClaim(e);
   const want=Object.assign({},e.rw);if(expBonus(e,us))for(const k in want)want[k]=Math.round(want[k]*1.5);
   return {ok,again,busy:us.every(u=>busy.has(u.id)),notDone,paid:!!rw&&S.gold-g0===want.gold,gone:!S.exp.list.includes(e),refill:S.exp.list.filter(x=>!x.at).length>=1,done:S.exp.done}});
 check(sc.ok&&!sc.again&&sc.busy,'sending marks its heroes busy; they cannot go on a second expedition at once');
 check(sc.notDone,'an expedition cannot be claimed before its time is up');
 check(sc.paid&&sc.gone&&sc.done===1,'claiming pays the rewards (with the +50% element bonus when it applies)');
 const team=await p.evaluate(()=>{const e=S.exp.list.find(x=>!x.at);const u=getU(S.team[0]);e.n=1;e.minR=0;return expSend(e,[u])&&S.team.includes(u.id)});
 check(team,'heroes in your team can go on expeditions and stay in the team');
 // UI: Send all, Claim all, badge
 await p.evaluate(()=>renderQuests());await p.click('#xSendAll');await p.waitForTimeout(150);
 const sa=await p.evaluate(()=>({open:S.exp.list.filter(e=>!e.at&&expAutoPick(e,expBusy())).length,sent:S.exp.list.filter(e=>e.at).length}));
 check(sa.open===0&&sa.sent>=2,`Send all dispatches every expedition it can fill (${sa.sent} out)`);
 const bg0=await p.evaluate(()=>badgeCount());
 await p.evaluate(()=>{for(const e of S.exp.list)if(e.at)e.at-=99*3600e3});await p.waitForTimeout(1300);
 const bg=await p.evaluate(()=>({n:badgeCount(),ready:expReady(),btn:!!document.querySelector('#xClaimAll')}));
 check(bg.ready>=2&&bg.n===bg0+bg.ready&&bg.btn,`finished expeditions count on the Quests badge and show Claim all (${bg.ready} ready)`);
 const g0=await p.evaluate(()=>S.gold);await p.click('#xClaimAll');await p.waitForTimeout(150);
 const cl=await p.evaluate(g0=>({ready:expReady(),gold:S.gold>g0,done:S.exp.done}),g0);
 check(cl.ready===0&&cl.gold&&cl.done>=3,'Claim all collects every finished expedition');
 // finish now
 const fn=await p.evaluate(()=>{const e=S.exp.list.find(x=>!x.at)||(()=>{const x=expMake(9);S.exp.list.push(x);return x})();e.n=1;e.minR=0;const u=S.units.find(u=>!expBusy().has(u.id));expSend(e,[u]);renderQuests();
   const cost=expFinCost(e),g0=S.gems=Math.max(S.gems,1000);document.querySelector(`#expPanel [data-xfin="${e.id}"]`).click();return {paid:g0-S.gems===cost,done:expDone(e),cost,claim:!!document.querySelector(`#expPanel [data-xclaim="${e.id}"]`)}});
 check(fn.paid&&fn.done&&fn.claim&&fn.cost>=5,`Finish now ends an expedition for gems (${fn.cost} gems)`);
 // reroll
 const rr=await p.evaluate(()=>{renderQuests();const before=S.exp.list.filter(e=>!e.at).map(e=>e.id).join();const gm=S.gems;document.querySelector('#xReroll').click();const a=S.exp.list.filter(e=>!e.at).map(e=>e.id).join();
   const g1=S.gems;document.querySelector('#xReroll').click();return {changed:before!==a,free:g1===gm,paid:gm-S.gems===30}});
 check(rr.changed&&rr.free&&rr.paid,'reroll swaps the unsent expeditions: free once a day, then 30 gems');
 // new day keeps running ones
 const nd=await p.evaluate(()=>{const e=S.exp.list.find(x=>!x.at);const us=expAutoPick(e,expBusy());expSend(e,us);const id=e.id;S.exp.day='2000-01-01';expState();return {kept:S.exp.list.some(x=>x.id===id),fresh:S.exp.list.filter(x=>!x.at).length===expSlots(),rr:S.exp.rr}});
 check(nd.kept&&nd.fresh&&nd.rr===0,'a new day brings a fresh board and keeps expeditions that are out');
 // hero picker
 const pk=await p.evaluate(()=>{const e=S.exp.list.find(x=>!x.at);e.n=2;e.minR=0;openExpPick(e);const busyBtn=document.querySelector('#sheet .xp.busy');
   const free=[...document.querySelectorAll('#sheet .xp:not(.busy)')].slice(0,2);free[0].click();document.querySelector('#sheet .xp[data-xu="'+free[0].dataset.xu+'"]');
   const b2=[...document.querySelectorAll('#sheet .xp:not(.busy):not(.on)')][0];b2.click();const go=document.querySelector('#xGo');const en=!go.disabled;go.click();return {busy:!!busyBtn&&busyBtn.disabled,en,sent:!!e.at&&e.ids.length===2,closed:document.querySelector('#modal').hidden}});
 check(pk.busy&&pk.en&&pk.sent&&pk.closed,'the hero picker greys out busy heroes and sends the chosen two');
 // a hero that is sold while away
 const sold=await p.evaluate(()=>{const e=S.exp.list.find(x=>x.at);const id=e.ids[0];S.units=S.units.filter(u=>u.id!==id);S.team=S.team.filter(x=>x!==id);const s=fix(merge(defaults(),JSON.parse(JSON.stringify(S))));const e2=s.exp.list.find(x=>x.id===e.id);return !e2.ids.includes(id)});
 check(sold,'a hero that leaves your roster is taken off its expedition on load');
 await ctx.close();
 ctx=await b.newContext(devices['iPhone 13']);p=await open(ctx);
 await p.evaluate(()=>showTab('quests'));await p.waitForTimeout(200);const o1=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 await (await p.$('#expPanel')).screenshot({path:'shots/exp_phone.png'});
 await p.evaluate(()=>openExpPick(S.exp.list[0]));await p.waitForTimeout(150);const o2=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 const ic=await p.evaluate(()=>{const s=document.querySelector('#sheet .xp small svg, #sheet .xp small img');return s?s.getBoundingClientRect().width:0});
 check(o1<=0&&o2<=0&&ic<=16,`Expeditions fit a phone (overflow ${o1}, ${o2}; icons ${Math.round(ic)}px)`);
 await ctx.close();
 await b.close();srv.close();
 if(fails.length)console.log('FAIL exp: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
