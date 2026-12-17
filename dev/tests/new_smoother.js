// v5.3 Smoother Path (balance pass): three campaign bosses that walled players are eased (BOSS_EASE in core.js:
// boss HP and their helpers' HP), and Rally gives +8% damage and HP per defeat in a row on a campaign wave (up to +40%).
// Checks: version and code, the ease table only ever makes things easier, eased boss and minion HP in the campaign,
// other stages and every other mode unchanged, a seeded simulation showing the eased bosses need less power than before
// while other bosses are unchanged, Rally through the real defeat/retry/clear flow (chip, defeat text, cap, damage,
// HP, ends on a win, not in Loop mode or other modes), no new save fields beyond one record, old saves, the previous
// release, patch notes button, phone and desktop fit with screenshots, Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const PORT=8829,U='http://127.0.0.1:'+PORT;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seedTeam=()=>{S.gems=5000;S.gold=5e5;const mk=(id,c)=>({id,c,lv:30,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=(r,k)=>CH.map((c,i)=>[c,i]).filter(([c])=>c.r===r&&!c.td&&!c.ev)[k][1];
  S.units=[mk(1,pick(3,0)),mk(2,pick(3,1)),mk(3,pick(3,2)),mk(4,pick(3,3))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;
  S.stage=4;S.wave=10;S.asc=0;S.mode='progress';S.reach[0]=4;save();closeModal();showTab('battle');startBattle()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const b=await chromium.launch();
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','desk');
 // ---------------- version and code ----------------
 let r=await p.evaluate(()=>({P:PATCH,N:PATCH_NAME,G:PATCH_GO,c:CODES.PATH53,old:['MONSTER52','QUICK50','HOLLOWGATE'].every(k=>CODES[k])}));
 if(r.P==='v5.3')check(r.N==='Smoother Path'&&r.G[1]==='battle','version v5.3 Smoother Path, button opens the battle');
 else check(/^v\d+\.\d+/.test(r.P)&&r.N&&r.G&&r.G[0]&&r.G[1],'a later version is set ('+r.P+'); the v5.3 patch-notes checks run only while v5.3 is current');
 check(r.c&&r.c.gems===100&&r.c.tome===5&&r.old,'code PATH53 (100 gems, 5 XP Tomes) added, old codes kept');
 r=await p.evaluate(()=>{const g=S.gems,t=S.items.tome||0;openSettings();document.querySelector('#codeIn').value='path53';document.querySelector('#codeBtn').click();return new Promise(res=>setTimeout(()=>{const o={g:S.gems-g,t:(S.items.tome||0)-t};closeModal();res(o)},300))});
 check(r.g===100&&r.t===5,'redeeming PATH53 gives 100 gems and 5 XP Tomes');
 // ---------------- the ease table ----------------
 r=await p.evaluate(()=>({n:BOSS_EASE.length,ok:BOSS_EASE.every(z=>z===null||(z.hp>0&&z.hp<=1&&z.min>0&&z.min<=1)),
   eased:BOSS_EASE.map((z,i)=>z?i+1:0).filter(Boolean),plain:[1,2,3,5,6,7,9].every(s=>{const z=bossEase(s);return z.hp===1&&z.min===1})}));
 check(r.n===10&&r.ok,'BOSS_EASE has one entry per stage and only ever lowers HP (never above 1)');
 check(JSON.stringify(r.eased)==='[4,8,10]'&&r.plain,'eased stages are 4, 8 and 10; the other seven bosses are unchanged');
 // eased boss HP in the campaign, and every other enemy/mode unchanged
 r=await p.evaluate(()=>{const units=S.units.slice(0,4);const out={};
   for(const st of [3,4,8,10]){const B=newBattle(units,{st,w:10,asc:1});const e=B.en[0],L=enemyLevel(st,10,1,0),dread=STAGES[st-1].mod==='dread'?1.2:1;
     out[st]={ratio:e.max/(sHP(L)*(st===10?12:8)*dread),minM:e.minM,d:e.d/(sDMG(L)*(st===10?2:1.6)*dread)}}
   const B9=newBattle(units,{st:8,w:9,asc:0});out.w9=B9.en.every(e=>!e.minM&&!e.ease);
   const T=newTrial(units,25);out.trial=T.en.every(e=>!e.minM);return out});
 check(Math.abs(r[3].ratio-1)<1e-9&&r[3].minM===1,'stage 3 boss: same HP as before');
 check(Math.abs(r[4].ratio-.7)<1e-9&&r[4].minM===.7,'The Tidewalker (stage 4): 70% HP, helpers 70%');
 check(Math.abs(r[8].ratio-.62)<1e-9&&r[8].minM===.7,'Overseer Mk. IX (stage 8): 62% HP, drones 70%');
 check(Math.abs(r[10].ratio-.8)<1e-9&&r[10].minM===.5,'The Hollow King (stage 10): 80% HP, guards 50%');
 check([3,4,8,10].every(s=>Math.abs(r[s].d-1)<1e-9),'boss damage unchanged everywhere');
 check(r.w9&&r.trial,'normal waves and Trial Tower bosses are untouched');
 // minions follow the ease, other modes keep full helpers
 r=await p.evaluate(()=>{const units=S.units.slice(0,4);const B=newBattle(units,{st:4,w:10,asc:0});B.noev=true;const L=enemyLevel(4,10,0,0);
   B.en[0].mt=0;for(const a of B.al)a.d=0;let n=0;while(B.en.length<2&&n<600){step(B,.05);n++;for(const a of B.al){a.hp=a.max;a.alive=true}}
   const m=B.en.find(e=>e.minion);return {ok:!!m,r:m?m.max/(sHP(L)*1.6):0}});
 check(r.ok&&Math.abs(r.r-.7)<1e-9,'Tidewalker summons Drowned Knights at 70% of their old HP');
 r=await p.evaluate(()=>{const units=S.units.slice(0,4);const B=newBattle(units,{st:10,w:10,asc:0});B.noev=true;const e=B.en[0],L=enemyLevel(10,10,0,0);
   e.hp=e.max*.65;dmgE(B,e,1,null,false,true);const g=B.en.filter(x=>x.minion);return {n:g.length,r:g.length?g[0].max/sHP(L):0}});
 check(r.n===2&&Math.abs(r.r-1.25)<1e-9,'Hollow King guards come in at half their old HP');
 // seeded simulation: power needed (team multiplier) for each boss, before vs after
 r=await p.evaluate(()=>{const R0=Math.random;let s=12345;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
   const units=S.units.slice(0,4);
   const win=(st,w,k)=>{let v=0;for(let i=0;i<3;i++){const B=newBattle(units,{st,w,asc:0});B.noev=true;for(const a of B.al){a.d*=k;a.max*=k;a.hp=a.max}let n=0;while(B.phase==='fight'&&n<6000){step(B,.05);n++}if(B.phase==='clear')v++}return v>=2};
   const need=(st,w)=>{let lo=Math.log(1e-3),hi=Math.log(1e6);for(let i=0;i<16;i++){const m=(lo+hi)/2;s=777+st*31+w;if(win(st,w,Math.exp(m)))hi=m;else lo=m}return Math.exp(hi)};
   const keep=BOSS_EASE.slice();const out={};
   for(const st of [2,4,8,10]){out[st]={w9:need(st,9),now:need(st,10)}}
   for(let i=0;i<10;i++)BOSS_EASE[i]=null;for(const st of [2,4,8,10])out[st].old=need(st,10);
   for(let i=0;i<10;i++)BOSS_EASE[i]=keep[i];Math.random=R0;return out});
 for(const st of [4,8,10])check(r[st].now<r[st].old*0.97,`stage ${st} boss needs less power than before (${(r[st].old/r[st].w9).toFixed(2)}x → ${(r[st].now/r[st].w9).toFixed(2)}x the wave 9 team)`);
 check(Math.abs(r[2].now/r[2].old-1)<1e-6,'stage 2 boss needs exactly the same power as before (seeded)');
 check(r[4].now/r[4].w9<1.8&&r[8].now/r[8].w9<1.8,'stage 4 and 8 bosses are no longer about 2x the stage before them');
 // ---------------- Rally ----------------
 const defeat=()=>p.evaluate(()=>{for(const a of B.al){a.alive=false;a.hp=0}B.phase='defeat';onDefeat();nextWaveUI();
   return {rally:B.rally||0,chip:document.querySelector('#sbChips').textContent,max:B.al.map(a=>a.max),hp:B.al.every(a=>a.alive&&a.hp===a.max)}});
 r=await p.evaluate(()=>({rally:B.rally||0,chip:document.querySelector('#sbChips').textContent,max:B.al.map(a=>a.max)}));
 const max0=r.max;check(!r.rally&&!r.chip.includes('Rally'),'no Rally before any defeat');
 const d1=await defeat();
 check(d1.rally===8&&d1.chip.includes('Rally +8%'),'one defeat: Rally +8% chip on the battle bar');
 check(d1.hp,'the retry starts at full health');
 r=await p.evaluate(()=>{const f=B.au.fort;return f});
 check(d1.max.every((m,i)=>Math.abs(m/max0[i]-(1+(r+8)/100)/(1+r/100))<1e-6),'Rally +8% raises max HP by 8 points');
 r=await p.evaluate(()=>{const B2=B,e=B2.en[0],a=B2.al[0];a.cr=0;const cr0=B2.au.cr;B2.au.cr=0;const keepM=B2.mod;const h0=e.hp;const rr=B2.rally;B2.rally=0;const x=hit(B2,a,e,1);e.hp=h0;B2.rally=rr;const y=hit(B2,a,e,1);e.hp=h0;B2.mod=keepM;B2.au.cr=cr0;return {x,y}});
 check(r.x>0&&Math.abs(r.y/r.x-1.08)<0.02,'Rally +8% raises damage by 8% (hit '+Math.round(r.x)+' → '+Math.round(r.y)+')');
 let dn;for(let i=0;i<6;i++)dn=await defeat();
 check(dn.rally===40&&dn.chip.includes('Rally +40%'),'Rally stops at +40% after many defeats');
 await p.screenshot({path:shot('smoother_rally_desk.png')});
 r=await p.evaluate(()=>{for(const e of B.en){e.alive=false;e.hp=0}B.phase='clear';onClear();return {rally:B.rally||0,chip:document.querySelector('#sbChips').textContent,max:B.al.map(a=>a.max),wins:S.st.rallyWins,stage:S.stage}});
 check(r.rally===0&&!r.chip.includes('Rally')&&r.max.every((m,i)=>Math.abs(m-max0[i])<1e-6),'winning the wave ends the Rally and HP goes back to normal');
 check(r.wins===1&&r.stage===5,'the stage clears, and the record counts a rally win');
 r=await p.evaluate(()=>{nextWaveUI();return B.rally||0});check(r===0,'the next stage starts without Rally');
 r=await p.evaluate(()=>{S.mode='loop';renderStagebar();for(const a of B.al){a.alive=false;a.hp=0}B.phase='defeat';onDefeat();nextWaveUI();const o=B.rally||0;S.mode='progress';return o});
 check(r===0,'no Rally in Loop mode (threat drops instead)');
 r=await p.evaluate(()=>{const keep=B;const G={gt:1,al:[],au:{fort:0}};B=G;setRally(20);const o=G.rally;B=keep;return o});
 check(r===undefined,'Rally never touches the Gauntlet or other special fights');
 // ---------------- save ----------------
 r=await p.evaluate(()=>{save();const s=JSON.parse(localStorage.getItem('hollowgate-v3'));return {rally:'rally' in s,k:Object.keys(s.st).filter(k=>/rally/i.test(k))}});
 check(!r.rally&&JSON.stringify(r.k)==='["rallyWins"]','the save only gains the record st.rallyWins');
 await p.reload();await p.waitForTimeout(1300);
 r=await p.evaluate(()=>({u:S.units.length,w:S.st.rallyWins,st:S.stage}));check(r.u===4&&r.w===1&&r.st===5,'reload keeps heroes, stage and the record');
 // patch notes
 if(await p.evaluate(()=>PATCH==='v5.3')){
 await p.evaluate(()=>{S.patch='v5.2';patchNotes(false)});await p.waitForTimeout(200);
 r=await p.evaluate(()=>({t:document.querySelector('#sheet').textContent}));check(r.t.includes('v5.3')&&r.t.includes('Smoother Path')&&r.t.includes('PATH53'),'patch notes show v5.3 with the code');
 await p.screenshot({path:shot('smoother_notes_desk.png')});
 await p.click('#pnGo');await p.waitForTimeout(200);r=await p.evaluate(()=>({tab,m:document.querySelector('#modal').hidden}));check(r.tab==='battle'&&r.m,'the patch notes button goes to the battle');}
 await ctx.close();
 // ---------------- phone ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{for(let i=0;i<3;i++){for(const a of B.al){a.alive=false;a.hp=0}B.phase='defeat';onDefeat();nextWaveUI()}});
 check(await over(p)===0,'iPhone 13: battle bar with the Rally chip fits');await p.screenshot({path:shot('smoother_rally_phone.png')});
 await p.evaluate(()=>{S.patch='v5.2';patchNotes(false)});await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: patch notes fit');
 await p.screenshot({path:shot('smoother_notes_phone.png')});await ctx.close();
 // ---------------- old saves ----------------
 const old={v:3,created:Date.now()-9e8,savedAt:Date.now()-1e6,gold:4321,gems:765,units:[{id:1,c:0,lv:12,xp:0,g:[3,3,3,3,3],t:null,evo:0,aw:0,lock:0}],team:[1],uid:2,welcomed:true,patch:'v5.2',stage:8,wave:10,mode:'progress',reach:[8],st:{}};
 ctx=await b.newContext({viewport:{width:1000,height:800}});let n0=errs.length;
 p=await open(ctx,U+'/site/','old',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(old))})}`});
 r=await p.evaluate(()=>({gold:S.gold,gems:S.gems,u:S.units.length,st:S.stage,w:S.wave,boss:B&&B.en[0]&&B.en[0].name,ez:B&&B.en[0]&&B.en[0].minM}));
 check(errs.length===n0&&r.gold>=4321&&r.u===1&&r.st===8&&r.w===10,'a v5.2 save at the stage 8 boss loads with everything');
 check(r.boss==='Overseer Mk. IX'&&r.ez===.7,'and faces the eased Overseer');
 await ctx.close();
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});n0=errs.length;
   const sv=Object.assign({},old,{st:{rallyWins:3},patch:'v9.9'});
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv))})}`});
   r=await p.evaluate(()=>{S.gold+=10;save();return {u:S.units.length,gold:S.gold,w:S.st.rallyWins}});
   check(errs.length===n0&&r.u===1&&r.gold>=4331&&r.w===3,'the previous release opens a v5.3 save and keeps the record');
   await p.goto(U+'/site/');await p.waitForTimeout(1300);
   r=await p.evaluate(()=>({gold:S.gold,u:S.units.length,w:S.st.rallyWins}));check(r.gold>=4331&&r.u===1&&r.w===3,'back on the new release everything is still there');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- builds ----------------
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8'),v3=fs.readFileSync('hollowgate_v3.html','utf8');
 check([cl,cg,v3].every(t=>t.includes('BOSS_EASE')&&t.includes('PATH53')&&t.includes('function setRally')),'Claude-link, Claude and CrazyGames builds have the balance pass and Rally');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL smoother: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
