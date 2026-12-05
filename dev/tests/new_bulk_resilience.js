// v2.9.1: x50 / x100 summons, and the safety net (tabs always switch, the frame loop survives errors,
// cutscenes can't block the screen, stuck summons are released, Problem report in Settings).
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
async function open(ctx,label,expectErrors){const p=await ctx.newPage();p.on('pageerror',e=>{if(!expectErrors)errs.push(label+': '+e.message)});await p.route(/fonts|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8776/');await p.waitForTimeout(1300);await p.click('#wGo');await p.evaluate(()=>closeModal());return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
(async()=>{await new Promise(r=>srv.listen(8776,'127.0.0.1',r));const b=await chromium.launch();
 // ---- bulk summons
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,'bulk');
 await p.evaluate(()=>{S.gems=20000;S.set.cut=false;S.storage=2000;showTab('summon')});await p.waitForTimeout(200);
 const ui=await p.evaluate(()=>({b50:document.querySelector('#sum50').textContent.replace(/\s+/g,' ').trim(),b100:document.querySelector('#sum100').textContent.replace(/\s+/g,' ').trim()}));
 check(/x50.*4,500/.test(ui.b50)&&/x100.*9,000/.test(ui.b100),`buttons: "${ui.b50}" and "${ui.b100}"`);
 for(const n of [50,100]){
   const r=await p.evaluate(async n=>{const g=S.gems,u=S.units.length,s=S.st.summons,seen0=Object.assign({},S.seen);await summon(n);const idx=CH.filter(c=>S.seen[c.id]&&!seen0[c.id]).reduce((t,c)=>t+RAR[c.r].idx,0);const blocks=[];for(let b=0;b<n;b+=10)blocks.push(lastPull.slice(b,b+10).some(x=>CH[x.c].r>=2));
     const cards=[...document.querySelectorAll('#results .rc')].map(c=>+[...c.classList].find(k=>/^r\d+$/.test(k)).slice(1));
     return {spent:g-S.gems,idx,got:S.units.length-u,count:S.st.summons-s,blocks:blocks.every(Boolean),cards:cards.length,sorted:cards.every((x,i)=>!i||x<=cards[i-1]),summary:document.querySelector('.rcount')?document.querySelector('.rcount').textContent:''}},n);
   check(r.got===n&&r.count===n&&r.spent+r.idx===n*90,`x${n}: ${r.got} heroes, ${r.spent} gems net of a ${r.idx}-gem index bonus (${n*90} before it)`);
   check(r.blocks,`x${n}: every block of 10 has a Rare or better`);
   check(r.cards===n&&r.sorted&&r.summary.length>3,`x${n}: ${r.cards} cards, best first, summary "${r.summary.slice(0,60)}"`);
 }
 await p.waitForTimeout(4600);check(await p.evaluate(()=>[...document.querySelectorAll('#results .rc')].every(c=>c.classList.contains('on'))),'all 100 cards flip within about 5 seconds');
 const poor=await p.evaluate(()=>{S.gems=5000;renderSummonNums();return {b50:document.querySelector('#sum50').disabled,b100:document.querySelector('#sum100').disabled}});
 check(!poor.b50&&poor.b100,'x100 is disabled without 9,000 gems, x50 is not');
 const full=await p.evaluate(async()=>{S.gems=1e5;S.set.autoSell=-1;S.storage=S.units.length+20;await summon(50);return !document.querySelector('#modal').hidden&&document.querySelector('#sheet').textContent.includes('storage is full')});
 check(full,'x50 with too little room opens the storage window');await p.evaluate(()=>closeModal());
 const cut=await p.evaluate(async()=>{S.set.cut=true;S.storage=2000;const t0=Date.now();const pr=summon(100);await new Promise(r=>setTimeout(r,600));const vis=!document.querySelector('#cut').hidden;document.querySelector('#cut .cskip')&&document.querySelector('#cut .cskip').click();await pr;return {vis,ok:!summoning}});
 check(cut.ok,'x100 with a cutscene finishes and frees the buttons');
 await ctx.close();
 // ---- safety net
 ctx=await b.newContext({viewport:{width:1024,height:768}});p=await open(ctx,'safety',true);
 await p.evaluate(async()=>{S.gems=1e4;S.set.cut=false;await summon(10);S.team=S.units.slice(0,4).map(u=>u.id);save();startBattle()});
 // a screen that throws while drawing still opens, with a notice
 await p.evaluate(()=>{window.__rb=renderBag;renderBag=()=>{throw new Error('test: bag draw failed')}});await p.click('#t-bag');await p.waitForTimeout(200);
 const sb=await p.evaluate(()=>({tab,shown:!document.querySelector('#v-bag').hidden,box:!!document.querySelector('#v-bag .errbox'),logged:ERRS.some(e=>e.msg.includes('bag draw failed'))}));
 check(sb.tab==='bag'&&sb.shown&&sb.box&&sb.logged,'a Bag screen that fails still opens, shows "This screen hit a problem" and logs it');
 await p.click('#t-heroes');check(await p.evaluate(()=>tab==='heroes'&&!document.querySelector('#v-heroes').hidden),'other tabs keep working after that');
 await p.evaluate(()=>{renderBag=window.__rb});await p.click('#t-bag');await p.click('#v-bag [data-errretry]').catch(()=>{});await p.waitForTimeout(200);
 check(await p.evaluate(()=>!!document.querySelector('#gearPanel')&&!document.querySelector('#v-bag .errbox')),'"Try again" redraws the screen once it works');
 // the frame loop keeps running through errors
 await p.evaluate(()=>{showTab('battle');window.__st=step;let n=0;step=function(B,h){if(n++<3)throw new Error('test: battle tick failed');return window.__st(B,h)}});
 const t1=await p.evaluate(()=>sess.t);await p.waitForTimeout(1500);const t2=await p.evaluate(()=>sess.t);
 check(t2>t1+0.8,`battle keeps running after errors in the battle loop (+${(t2-t1).toFixed(1)} s)`);await p.evaluate(()=>{step=window.__st});
 // a cutscene layer left behind is cleared, and its fade-out can't wipe a newer cutscene
 await p.evaluate(()=>{const c=document.querySelector('#cut');c.hidden=false;c.innerHTML='<div style="position:absolute;inset:0"></div>';cutLive=0});await p.waitForTimeout(1300);
 check(await p.evaluate(()=>document.querySelector('#cut').hidden),'a stuck invisible cutscene layer is removed within a second or two');
 const race=await p.evaluate(async()=>{const u1=mkUnit(CH.findIndex(c=>c.r===4),9001),u2=mkUnit(CH.findIndex(c=>c.r===5),9002);
   const a=playCut('r',u1);await new Promise(r=>setTimeout(r,300));document.querySelector('#cut .cskip').click();await new Promise(r=>setTimeout(r,120));
   let done2=false;const b2=playCut('r',u2).then(()=>{done2=true});await new Promise(r=>setTimeout(r,500));
   const vis=!document.querySelector('#cut').hidden&&!!document.querySelector('#cut .cskip');document.querySelector('#cut .cskip').click();await new Promise(r=>setTimeout(r,600));await a;return {vis,done2,hidden:document.querySelector('#cut').hidden}});
 check(race.vis&&race.done2&&race.hidden,'a second cutscene started during the first one\'s fade-out still shows and closes normally');
 const stuck=await p.evaluate(()=>{summoning=true;summonAt=Date.now()-25000;uiWatchdog(Date.now());return summoning});check(!stuck,'a summon stuck for 20+ seconds is released');
 // Problem report
 await p.evaluate(()=>openSettings());check(await p.evaluate(()=>/Problem report \(\d+\)/.test(document.querySelector('#probBtn').textContent)),'Settings shows Problem report with a count');
 await p.click('#probBtn');const rep=await p.evaluate(()=>document.querySelector('#probTxt').value);
 check(rep.includes('Device:')&&rep.includes('bag draw failed')&&rep.includes('battle tick failed'),'the report has the device and the errors');
 await p.click('#probClear');check(await p.evaluate(()=>ERRS.length===0&&document.querySelector('#probTxt').value.includes('No problems')),'Clear empties the report');
 await p.evaluate(()=>closeModal());await ctx.close();
 // ---- phone and iPad fit
 for(const [name,dev] of [['iPhone 13',devices['iPhone 13']],['iPad portrait',{viewport:{width:810,height:1080},hasTouch:true,isMobile:true}]]){
   ctx=await b.newContext(dev);p=await open(ctx,name);await p.evaluate(async()=>{S.gems=20000;S.set.cut=false;S.storage=2000;showTab('summon');await summon(100)});await p.waitForTimeout(300);
   check(await over(p)===0,`${name}: summon screen with 100 results fits`);await p.screenshot({path:'bulk_'+name.replace(/\W+/g,'_')+'.png'});
   for(const t of ['bag','heroes','quests','battle']){await p.tap('#t-'+t);await p.waitForTimeout(150)}check(await p.evaluate(()=>tab==='battle'),`${name}: tapping the tabs works`);await ctx.close()}
 await b.close();srv.close();
 if(fails.length)console.log('FAIL bulk/resilience: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
