// v5.8 Measure Up: recommended power for the Gauntlet and the Hollow Rift (recpower.js, display only).
// - Gauntlet: "Your team: about wave N" (Endless) / "about N bosses" (Boss Rush) and the power the next milestone needs, in
//   both cards of the Gauntlet window; a chip on the battle bar for the coming boss wave, the boss wave and every Boss Rush boss.
// - Rift: the Rift Lord's recommended power for the chosen tier in the Rift window (updates when the tier changes, "beyond any
//   team" past the table), and a chip in the Rift Lord fight.
// Checks: version and code, the tables, the maths (rises with wave/tier, final bosses, rarer teams lower, reach consistent with
// the need), seeded runs with the game's own Gauntlet and Rift code (the predicted reach is close to the real one; at the Rift
// Lord's number a fresh team wins, at 40% it loses), every place the hint shows, no team, no save changes, reload, patch
// notes and button, iPhone 13 fit with screenshots, a v5.7 save with Gauntlet and Rift progress, the previous release,
// Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const PORT=8858,U='http://127.0.0.1:'+PORT;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seedTeam=()=>{S.gems=5000;S.gold=5e5;const mk=(id,c)=>({id,c,lv:30,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=(r,k)=>CH.map((c,i)=>[c,i]).filter(([c])=>c.r===r&&!c.td&&!c.ev)[k][1];
  S.units=[mk(1,pick(3,0)),mk(2,pick(3,1)),mk(3,pick(3,2)),mk(4,pick(3,3)),mk(5,pick(7,0)),mk(6,pick(7,1)),mk(7,pick(7,2)),mk(8,pick(7,3))];
  S.team=[1,2,3,4];S.uid=9;S.welcomed=true;S.patch=PATCH;S.rift.keys=4;
  S.stage=3;S.wave=5;S.asc=0;S.mode='progress';S.reach[0]=4;save();closeModal();showTab('battle');startBattle()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const SEED=`const R0=Math.random;let s=5858;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};`;
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const b=await chromium.launch();
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','desk');
 const keys0=await p.evaluate(()=>{save();const s=JSON.parse(localStorage.getItem('hollowgate-v3'));return {top:Object.keys(s).sort(),set:Object.keys(s.set||{}).sort(),gt:Object.keys(s.gt||{}).sort(),rift:Object.keys(s.rift||{}).sort()}});
 // ---------------- version and code ----------------
 let r=await p.evaluate(()=>({P:PATCH,N:PATCH_NAME,G:PATCH_GO,c:CODES.MEASURE58,old:['TIDE57','HOLD56','CLIMB55','HOLLOWGATE'].every(k=>CODES[k])}));
 if(r.P==='v5.8')check(r.N==='Measure Up'&&r.G[1]==='battle'&&r.G[2]==='gauntlet','version v5.8 Measure Up, button opens the Gauntlet');
 else check(/^v\d+\.\d+/.test(r.P)&&r.N&&r.G&&r.G[0]&&r.G[1],'a later version is set ('+r.P+'); the v5.8 patch-notes checks run only while v5.8 is current');
 check(r.c&&r.c.gems===100&&r.c.riftkey===1&&r.old,'code MEASURE58 (100 gems, 1 Rift Key) added, old codes kept');
 r=await p.evaluate(()=>{S.rift.keys=2;const g=S.gems,k=S.rift.keys;openSettings();document.querySelector('#codeIn').value='measure58';document.querySelector('#codeBtn').click();return new Promise(res=>setTimeout(()=>{const o={g:S.gems-g,k:S.rift.keys-k};S.rift.keys=4;closeModal();res(o)},300))});
 check(r.g===100&&r.k===1,'redeeming MEASURE58 gives 100 gems and 1 Rift Key');
 // ---------------- tables ----------------
 r=await p.evaluate(()=>({e:REC_GTE.length,ef:REC_GTEF.length,bf:REC_GTBF.length,rf:REC_RIFT.length,fin:[...REC_GTE,...REC_GTEF,REC_GTB,...REC_GTBF,...REC_RIFT].every(x=>x>0&&isFinite(x)),
   old:JSON.stringify([REC_G,REC_GB,REC_CAMP,REC_TN,REC_TB,REC_MARGIN])}));
 check(r.e===6&&r.ef===3&&r.bf===4&&r.rf===24&&r.fin,'Gauntlet and Rift tables are complete, positive and finite');
 check(r.old==='[[1.87,1.66,1.45,1.32,1.22,1,0.74,0.52,0.34,0.25,0.2],[2.74,2.41,1.99,1.71,1.41,0.95,0.84,0.5,0.29,0.22,0.17],[0.79,1,0.86,1.03,1,1.03,0.76,1.12,0.88,1.87],[0.96,1.08,1.09,1.22,1.47,1.09,0.96,1.1,1.09,1.09],[1.05,1.16,1.12,0.96,1.14,1.13,0.85,0.94,0.98,1.12,0.73,0.9,0.71,0.74,0.64],1.2]','the v5.5 campaign and Trial Tower tables are unchanged');
 // ---------------- maths ----------------
 r=await p.evaluate(()=>{const t3=S.units.slice(0,4),t7=S.units.slice(4,8),o={};
   const e=[];for(let w=1;w<=160;w++)e.push(recGtNeed('e',w,t3));o.eMono=e.every((x,i)=>!i||x>=e[i-1]);
   o.jump50=recGtRaw('e',50,recG(t3,false),recG(t3,true))/recGtRaw('e',49,recG(t3,false),recG(t3,true));
   const bb=[];for(let w=1;w<=40;w++)bb.push(recGtNeed('b',w,t3));o.bMono=bb.every((x,i)=>!i||x>=bb[i-1]);
   o.king=recGtRaw('b',10,1,1)/recGtRaw('b',9,1,1);
   o.rarer=recGt('e',30,t7)<recGt('e',30,t3)&&recRift(8,t7)<recRift(8,t3);
   const tp=teamPow(t3),re=gtReach('e',t3),rb=gtReach('b',t3);o.re=re;o.rb=rb;
   o.reOk=recGtNeed('e',re,t3)<=tp&&recGtNeed('e',re+1,t3)>tp;o.rbOk=(rb===0||recGtNeed('b',rb,t3)<=tp)&&recGtNeed('b',rb+1,t3)>tp;
   const rr=[];for(let t=1;t<=24;t++)rr.push(recRift(t,t3));o.rMono=rr.every((x,i)=>isFinite(x)&&x>0&&(!i||x>=rr[i-1]))&&rr[23]>rr[0]*1e6&&rr[11]>rr[5];
   o.inf=[25,26,30].every(t=>recRift(t,t3)===Infinity)&&recState(1e300,Infinity)==='low';
   o.none=[gtReach('e',[]),gtReach('b',[])];o.fmt=[recFmt(12345),recFmt(2.5e18),recFmt(Infinity)];
   o.strong=gtReach('e',t3.map(u=>Object.assign({},u,{lv:300})))>re;return o});
 check(r.eMono&&r.bMono,'the Gauntlet need never drops from one wave to the next (clearing wave w means clearing every wave before it)');
 check(r.jump50>1.5&&r.king>1.8,`final bosses ask for more: Endless wave 50 ${r.jump50.toFixed(2)}x wave 49, the Hollow King ${r.king.toFixed(2)}x the boss before`);
 check(r.rarer,'a team of rarer heroes gets lower numbers (power undercounts their skills)');
 check(r.reOk&&r.rbOk&&r.re>0,`the reach matches the need: the team meets wave ${r.re} and not the next one (Boss Rush ${r.rb})`);
 check(r.strong,'a stronger team reaches further');
 check(r.rMono,'the Rift Lord number never drops from one tier to the next, 1 to 24');
 check(r.inf,'tiers past the table are "beyond any team" (Infinity, shown as Tough)');
 check(JSON.stringify(r.none)==='[0,0]'&&r.fmt[0]==='12,345'&&r.fmt[1]==='2.5e18'&&r.fmt[2]==='∞','no team gives 0, and huge numbers read as 2.5e18');
 // ---------------- seeded runs with the game's own code ----------------
 r=await p.evaluate('(()=>{'+SEED+`const units=S.units.slice(0,4),tp=teamPow(units),out={e:[],b:[]};
   const run=(m,k,cap)=>{const B2=newGauntlet(units,m,1);B2.noev=true;for(const a of B2.al){a.d*=k;a.max*=k;a.hp=a.max}let w=0;
     while(w<cap){let n=0;while(B2.phase==='fight'&&n<18000){step(B2,.05);n++}if(B2.phase!=='clear')break;w=B2.gt.w;const boss=m==='b'||B2.gt.w%5===0;B2.gt.w++;gtHeal(B2,boss);gtSpawn(B2);B2.phase='fight'}return w};
   const med3=(m,k,cap)=>{const a=[run(m,k,cap),run(m,k,cap),run(m,k,cap)].sort((x,y)=>x-y);return a[1]};
   for(const k of [1,3,12,60]){const p2=(()=>{const g=recG(units,false),gb=recG(units,true);let w=0,x=0;while(w<200){x=Math.max(x,recGtRaw('e',w+1,g,gb));if(!(x<=tp*k))break;w++}return w})();
     out.e.push({k,pred:p2,sim:med3('e',k,200)})}
   for(const k of [1,4,20]){const g=recG(units,false),gb=recG(units,true);let w=0,x=0;while(w<60){x=Math.max(x,recGtRaw('b',w+1,g,gb));if(!(x<=tp*k))break;w++}out.b.push({k,pred:w,sim:med3('b',k,60)})}
   const lord=(t,pw)=>{let v=0;for(let i=0;i<3;i++){const B2=newRiftBattle(units,{t,relics:[],hp:{},omen:null},RIFT_ROWS,1,'b');B2.noev=true;const k=pw/tp;for(const a of B2.al){a.d*=k;a.max*=k;a.hp=a.max}let n=0;while(B2.phase==='fight'&&n<18000){step(B2,.05);n++}if(B2.phase==='clear')v++}return v};
   out.r=[3,7,11].map(t=>{const rec=recRift(t,units);return {t,hi:lord(t,rec),lo:lord(t,rec*.4)}});
   Math.random=R0;return out})()`);
 for(const x of r.e)check(Math.abs(x.pred-x.sim)<=6,`Endless with ${x.k}x the team: predicted wave ${x.pred}, simulated ${x.sim}`);
 for(const x of r.b)check(Math.abs(x.pred-x.sim)<=2,`Boss Rush with ${x.k}x the team: predicted ${x.pred} bosses, simulated ${x.sim}`);
 for(const x of r.r)check(x.hi>=2&&x.lo<=1,`Rift Lord tier ${x.t}: a fresh team at the recommended power wins (${x.hi}/3), at 40% it loses (${x.lo}/3)`);
 // ---------------- the Gauntlet window ----------------
 r=await p.evaluate(()=>{openGauntlet();const L=[...document.querySelectorAll('#sheet .gtcard .gtpred')].map(x=>({t:x.textContent,c:x.className}));return {L,re:gtReach('e',teamUnits()),rb:gtReach('b',teamUnits())}});
 check(r.L.length===2&&r.L[0].t.includes('Your team: about wave '+r.re)&&/next milestone, wave 10: about/.test(r.L[0].t)&&/ (ok|close|low)$/.test(r.L[0].c),'Endless card: "Your team: about wave '+r.re+'" and what wave 10 (the next milestone) needs');
 check(r.L[1]&&(r.L[1].t.includes('Your team: about '+r.rb+' boss')||(r.rb===0&&r.L[1].t.includes('first boss will be tough')))&&/next milestone, boss 3: about/.test(r.L[1].t),'Boss Rush card: how many bosses, and what boss 3 needs');
 await p.screenshot({path:shot('measureup_gauntlet_desk.png')});
 r=await p.evaluate(()=>{const keep={ms:{...S.gt.ms},best:{...S.gt.best}};S.gt.ms.e=GT_MS.e.length;S.gt.best.e=160;openGauntlet();const t=document.querySelector('#sheet .gtcard .gtpred').textContent;S.gt.ms=keep.ms;S.gt.best=keep.best;
   const wk=S.team.slice();for(const u of S.units)u.lv=1;S.team=[1];openGauntlet();const w=document.querySelector('#sheet .gtcard .gtpred');const o={t,weak:w?w.className:''};for(const u of S.units)u.lv=30;S.team=wk;
   S.team=[];openGauntlet();o.none=document.querySelectorAll('#sheet .gtpred').length;S.team=wk;closeModal();return o});
 check(r.t.includes('a new best, wave 161'),'past every milestone the card aims at a new best');
 check(/ (close|low)$/.test(r.weak),'a weak team gets gold or red ('+r.weak+')');
 check(r.none===0,'with no team the cards show no hint (and no error)');
 // ---------------- the Gauntlet battle bar ----------------
 const chip=()=>p.evaluate(()=>{const c=document.querySelector('#sbChips .mchip.rec');return c?{t:c.textContent,cl:c.className,title:c.title}:null});
 await p.evaluate(()=>startGauntlet('e'));r=await chip();check(r===null,'Endless wave 1: no chip');
 await p.evaluate(()=>{B.gt.w=4;renderStagebar()});r=await chip();
 const rec5=await p.evaluate(()=>recFmt(recGt('e',5,B.units)));
 check(r&&r.t.startsWith('Boss next ~'+rec5)&&r.t.includes('team')&&r.title.includes('Power to get this far in one run'),'Endless wave 4: "Boss next" with wave 5\'s number ('+(r&&r.t)+')');
 await p.evaluate(()=>{B.gt.w=5;renderStagebar()});r=await chip();check(r&&r.t.startsWith('Boss ~'),'Endless wave 5: "Boss" chip');
 await p.screenshot({path:shot('measureup_gtbar_desk.png')});
 await p.evaluate(()=>{B.gt.w=6;renderStagebar()});r=await chip();check(r===null,'Endless wave 6: no chip');
 await p.evaluate(()=>{gtLeave();closeModal();startGauntlet('b')});r=await chip();
 check(r&&r.t.startsWith('Boss ~'),'Boss Rush: every boss shows the chip');
 await p.evaluate(()=>{gtLeave();closeModal()});
 // ---------------- the Rift window ----------------
 r=await p.evaluate(()=>{S.rift.run=null;S.rift.best=12;openRift();const l=document.querySelector('#rfRec .recline'),sel=document.querySelector('#rfT');
   return {l:l?l.textContent:'',t:+sel.value,n:sel.options.length,rec:recRift(+sel.value,teamUnits())}});
 check(r.l.includes('Rift Lord, tier '+r.t+': Recommended power about '+r.rec.toLocaleString('en-US'))&&r.l.includes('Your team'),'the Rift window shows the Rift Lord\'s number for the chosen tier ('+r.l.slice(0,60)+'...)');
 await p.screenshot({path:shot('measureup_rift_desk.png')});
 r=await p.evaluate(()=>{const sel=document.querySelector('#rfT');sel.value=String(Math.min(sel.options.length,10));sel.dispatchEvent(new Event('change'));return {l:document.querySelector('#rfRec .recline').textContent,t:+sel.value,tier:S.rift.tier,beyond:riftRecHTML(25)}});
 check(r.l.includes('Rift Lord, tier '+r.t)&&r.tier===r.t,'changing the tier updates the line (tier '+r.t+')');
 check(r.beyond.includes('beyond any team')&&r.beyond.includes('low'),'tier 25 reads "beyond any team for now"');
 // Rift Lord fight
 r=await p.evaluate(()=>{S.rift.tier=3;closeModal();riftStart(3);const run=S.rift.run;if(!run)return {run:false};riftFight(RIFT_ROWS,1,'b');const c=document.querySelector('#sbChips .mchip.rec');
   const o={run:true,k:B&&B.rift&&B.rift.k,c:c?c.textContent:'',rec:recRift(3,riftAlive(run)),nm:document.querySelector('#sbName').textContent};return o});
 check(r.nm==='Rift Lord · the top of the rift','the Rift Lord fight is named "the top of the rift" (it said "room 9 of 8")');
 check(r.run&&r.k==='b'&&r.c.startsWith('Rift Lord ~'+r.rec.toLocaleString('en-US')),'the Rift Lord fight shows its number on the battle bar ('+r.c+')');
 await p.screenshot({path:shot('measureup_riftbar_desk.png')});
 r=await p.evaluate(()=>{riftLeaveFight();closeModal();riftFight(0,1,'f');const c=document.querySelector('#sbChips .mchip.rec');riftLeaveFight();closeModal();riftAbandon();closeModal();return {c:!!c,run:!!S.rift.run}});
 check(!r.c&&!r.run,'an ordinary Rift fight has no chip; leaving the run works');
 // ---------------- save ----------------
 r=await p.evaluate(()=>{save();const s=JSON.parse(localStorage.getItem('hollowgate-v3'));return {top:Object.keys(s).sort(),set:Object.keys(s.set||{}).sort(),gt:Object.keys(s.gt||{}).sort(),rift:Object.keys(s.rift||{}).sort()}});
 check(JSON.stringify(r)===JSON.stringify(keys0),'the save gains no new fields or settings');
 await p.reload();await p.waitForTimeout(1300);
 r=await p.evaluate(()=>({u:S.units.length,lv:S.units[0].lv,gt:S.gt.runs,rb:S.rift.best}));check(r.u===8&&r.lv===30&&r.gt>=2&&r.rb===12,'reload keeps heroes, Gauntlet runs and Rift progress');
 // patch notes
 if(await p.evaluate(()=>PATCH==='v5.8')){
   await p.evaluate(()=>{S.patch='v5.7';patchNotes(false)});await p.waitForTimeout(200);
   r=await p.evaluate(()=>document.querySelector('#sheet').textContent);check(r.includes('v5.8')&&r.includes('Measure Up')&&r.includes('MEASURE58'),'patch notes show v5.8 with the code');
   await p.screenshot({path:shot('measureup_notes_desk.png')});
   await p.click('#pnGo');await p.waitForTimeout(300);r=await p.evaluate(()=>({tab,t:document.querySelector('#sheet').textContent}));
   check(r.tab==='battle'&&r.t.includes('The Gauntlet')&&r.t.includes('Your team: about'),'the patch notes button opens the Gauntlet with the estimate');
   await p.evaluate(()=>closeModal());
 }
 await ctx.close();
 // ---------------- phone ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>openGauntlet());await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: the Gauntlet window fits');await p.screenshot({path:shot('measureup_gauntlet_phone.png')});
 await p.evaluate(()=>{closeModal();startGauntlet('e');B.gt.w=5;renderStagebar()});await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: the Endless boss-wave bar fits');await p.screenshot({path:shot('measureup_gtbar_phone.png')});
 await p.evaluate(()=>{gtLeave();closeModal();S.rift.run=null;S.rift.best=6;openRift()});await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: the Rift window fits');await p.screenshot({path:shot('measureup_rift_phone.png')});
 await p.evaluate(()=>{closeModal();riftStart(2);riftFight(RIFT_ROWS,1,'b')});await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: the Rift Lord fight bar fits');await p.screenshot({path:shot('measureup_riftbar_phone.png')});
 await p.evaluate(()=>{riftLeaveFight();closeModal();riftAbandon();closeModal();S.patch='v5.7';patchNotes(true)});await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: patch notes fit');
 await p.screenshot({path:shot('measureup_notes_phone.png')});await ctx.close();
 // ---------------- old saves ----------------
 const old={v:3,created:Date.now()-9e8,savedAt:Date.now()-1e6,gold:4321,gems:765,units:[{id:1,c:0,lv:12,xp:0,g:[3,3,3,3,3],t:null,evo:0,aw:0,lock:0},{id:2,c:96,lv:5,xp:0,g:[4,4,4,4,4],t:null,evo:0,aw:0,lock:0}],team:[1,2],uid:3,welcomed:true,patch:'v5.7',stage:4,wave:3,mode:'progress',reach:[4],st:{gtRuns:3},
   gt:{day:'',gm:0,best:{e:23,b:4},ms:{e:2,b:2},rec:{e:[{v:23,t:400,s:1,d:'2026-12-17',h:[0]}],b:[]},runs:3,cur:null,start:1},rift:{day:'',keys:3,run:null,best:5,tier:5,clears:6,runs:8,wk:-1,bought:{}}};
 ctx=await b.newContext({viewport:{width:1000,height:800}});let n0=errs.length;
 p=await open(ctx,U+'/site/','old',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(old))})}`});
 r=await p.evaluate(()=>{openGauntlet();const g=document.querySelectorAll('#sheet .gtpred').length;closeModal();openRift();const rl=!!document.querySelector('#rfRec .recline');closeModal();
   return {gold:S.gold,u:S.units.length,c1:S.units[1]&&S.units[1].c,be:S.gt.best.e,bb:S.gt.best.b,rec:S.gt.rec.e.length,rb:S.rift.best,cl:S.rift.clears,g,rl}});
 check(errs.length===n0&&r.gold>=4321&&r.u===2&&r.c1===96&&r.be===23&&r.bb===4&&r.rec===1&&r.rb===5&&r.cl===6,'a v5.7 save with Gauntlet records and Rift progress loads with everything');
 check(r.g===2&&r.rl,'and shows the Gauntlet estimate and the Rift Lord line');
 await ctx.close();
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});n0=errs.length;
   const sv=Object.assign({},old,{patch:'v9.9'});
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv))})}`});
   r=await p.evaluate(()=>{S.gold+=10;S.gt.best.e=24;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===2&&r.gold>=4331,'the previous release opens the save and plays on');
   await p.goto(U+'/site/');await p.waitForTimeout(1300);
   r=await p.evaluate(()=>({gold:S.gold,u:S.units.length,be:S.gt.best.e,rb:S.rift.best}));check(r.gold>=4331&&r.u===2&&r.be===24&&r.rb===5,'back on the new release everything is still there');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- builds ----------------
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8'),v3=fs.readFileSync('hollowgate_v3.html','utf8');
 check([cl,cg,v3].every(t=>t.includes('function recGt(')&&t.includes('function recRift(')&&t.includes('MEASURE58')),'Claude-link, Claude and CrazyGames builds have the Gauntlet and Rift hints');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL measureup: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
