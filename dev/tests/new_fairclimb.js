// v5.5 Fair Climb (balance pass, part 2): the Trial Tower boss floors that were walls (40, 80, 100, 140, 150) are eased
// with TRIAL_EASE (boss HP and the HP of its Elite escort and helpers), and a recommended-power hint (recpower.js) shows
// before campaign bosses (battle bar, Stages map, defeat toast) and on every Trial Tower floor (window and battle bar).
// Checks: version and code, the ease table only ever makes things easier and touches only those five floors, boss/escort
// HP, other floors and the campaign unchanged, a seeded simulation (floor 140 needs far less power than before, floor 139
// exactly the same), the hint's maths (rarer teams get a lower number, Ascension and floor raise it, states), a seeded
// fight at the recommended power wins and at 40% loses, the UI in every place it shows, the patch button, no save
// changes, iPhone 13 fit with screenshots, an old save, the previous release, Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const PORT=8833,U='http://127.0.0.1:'+PORT;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seedTeam=()=>{S.gems=5000;S.gold=5e5;const mk=(id,c)=>({id,c,lv:30,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=(r,k)=>CH.map((c,i)=>[c,i]).filter(([c])=>c.r===r&&!c.td&&!c.ev)[k][1];
  S.units=[mk(1,pick(3,0)),mk(2,pick(3,1)),mk(3,pick(3,2)),mk(4,pick(3,3)),mk(5,pick(7,0)),mk(6,pick(7,1)),mk(7,pick(7,2)),mk(8,pick(7,3))];
  S.team=[1,2,3,4];S.uid=9;S.welcomed=true;S.patch=PATCH;
  S.stage=3;S.wave=5;S.asc=0;S.mode='progress';S.reach[0]=4;save();closeModal();showTab('battle');startBattle()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const SEED=`const R0=Math.random;let s=4242;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};`;
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const b=await chromium.launch();
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','desk');
 const keys0=await p.evaluate(()=>{save();const s=JSON.parse(localStorage.getItem('hollowgate-v3'));return {top:Object.keys(s).sort(),st:Object.keys(s.st||{}).sort(),set:Object.keys(s.set||{}).sort()}});
 // ---------------- version and code ----------------
 let r=await p.evaluate(()=>({P:PATCH,N:PATCH_NAME,G:PATCH_GO,c:CODES.CLIMB55,old:['TOWER54','PATH53','MONSTER52','HOLLOWGATE'].every(k=>CODES[k])}));
 if(r.P==='v5.5')check(r.N==='Fair Climb'&&r.G[1]==='battle'&&r.G[2]==='trial','version v5.5 Fair Climb, button opens the Trial Tower');
 else check(/^v\d+\.\d+/.test(r.P)&&r.N&&r.G&&r.G[0]&&r.G[1],'a later version is set ('+r.P+'); the v5.5 patch-notes checks run only while v5.5 is current');
 check(r.c&&r.c.gems===100&&r.c.dice===2&&r.old,'code CLIMB55 (100 gems, 2 Stat Dice) added, old codes kept');
 r=await p.evaluate(()=>{const g=S.gems,d=S.items.dice||0;openSettings();document.querySelector('#codeIn').value='climb55';document.querySelector('#codeBtn').click();return new Promise(res=>setTimeout(()=>{const o={g:S.gems-g,d:(S.items.dice||0)-d};closeModal();res(o)},300))});
 check(r.g===100&&r.d===2,'redeeming CLIMB55 gives 100 gems and 2 Stat Dice');
 // ---------------- the Trial Tower ease ----------------
 r=await p.evaluate(()=>{const all=TRIAL_EASE.flat();const eased=[];for(let f=1;f<=TRIAL_MAX;f++){const z=trialEase(f);if(z.hp<1||z.min<1)eased.push(f)}
   return {rows:TRIAL_EASE.length,len:TRIAL_EASE.every(x=>x.length===10),ok:all.every(z=>z===null||(z.hp>0&&z.hp<=1&&z.min>0&&z.min<=1)),eased,camp:JSON.stringify(BOSS_EASE)}});
 check(r.rows===2&&r.len&&r.ok,'TRIAL_EASE has two climbs of 10 stages and only ever lowers HP (never above 1)');
 check(JSON.stringify(r.eased)==='[40,80,100,140,150]','only floors 40, 80, 100, 140 and 150 are eased');
 check(r.camp==='[null,null,null,{"hp":0.7,"min":0.7},null,null,null,{"hp":0.62,"min":0.7},null,{"hp":0.8,"min":0.5}]','the campaign BOSS_EASE is unchanged');
 r=await p.evaluate(()=>{const units=S.units.slice(0,4),o={};
   for(const f of [30,40,50,80,100,140,150]){const T=newTrial(units,f),L=trialL(f),si=trialStage(f),dread=STAGES[si].mod==='dread'?1.2:1,fin=si===9,z=trialEase(f);
     o[f]={b:T.en[0].max/(eHP(L)*(fin?9:7)*dread),e:T.en[1].max/(eHP(L)*3.2*dread),d:T.en[0].d/(eDMG(L)*(fin?1.8:1.5)*dread),minM:T.en[0].minM,z}}
   const n=newTrial(units,139),L=trialL(139);o.n=n.en.length===3&&n.en.every(e=>!e.minM&&!e.ease);o.n45=newTrial(units,45).en.length===4;return o});
 for(const f of [40,80,100,140,150])check(Math.abs(r[f].b-r[f].z.hp)<1e-9&&Math.abs(r[f].e-r[f].z.min)<1e-9&&r[f].minM===r[f].z.min,`floor ${f}: boss at ${Math.round(r[f].z.hp*100)}% HP, escort and helpers at ${Math.round(r[f].z.min*100)}%`);
 check(Math.abs(r[30].b-1)<1e-9&&Math.abs(r[30].e-1)<1e-9&&Math.abs(r[50].b-1)<1e-9,'floors 30 and 50: bosses unchanged');
 check([30,40,80,100,140,150].every(f=>Math.abs(r[f].d-1)<1e-9),'boss damage unchanged on every floor');
 check(r.n&&r.n45,'normal floors are unchanged (3 enemies, 4 on floors ending in 5, no ease)');
 r=await p.evaluate(()=>{const units=S.units.slice(0,4);const T=newTrial(units,140);T.noev=true;T.en[0].mt=0;for(const a of T.al)a.d=0;let n=0;
   while(T.en.length<3&&n<800){step(T,.05);n++;for(const a of T.al){a.hp=a.max;a.alive=true}}const m=T.en.find(e=>e.minion),L=trialL(140);return {ok:!!m,r:m?m.max/(eHP(L)*1.6):0}});
 check(r.ok&&Math.abs(r.r-.3)<1e-9,'floor 140: the Tidewalker\'s summons come in at 30% HP');
 // seeded simulation: power needed on floors 139 and 140, before and after
 r=await p.evaluate('(()=>{'+SEED+`const units=S.units.slice(0,4);
   const win=(f,k)=>{let v=0;for(let i=0;i<3;i++){const T=newTrial(units,f);T.noev=true;for(const a of T.al){a.d*=k;a.max*=k;a.hp=a.max}let n=0;while(T.phase==='fight'&&n<40000){step(T,.05);n++}if(T.phase==='clear')v++;if(v>=2||(i===1&&v===0))break}return v>=2};
   const need=f=>{let lo=Math.log(1e-4),hi=Math.log(1e12);for(let i=0;i<18;i++){const m=(lo+hi)/2;s=777+f*31;if(win(f,Math.exp(m)))hi=m;else lo=m}return Math.exp(hi)};
   const keep=TRIAL_EASE.map(x=>x.slice()),out={p:need(139),now:need(140)};
   for(const row of TRIAL_EASE)row.fill(null);out.old=need(140);out.p0=need(139);
   TRIAL_EASE.forEach((row,i)=>keep[i].forEach((z,j)=>row[j]=z));Math.random=R0;return out})()`);
 check(r.now<r.old*0.6,`floor 140 needs far less power than before (${(r.old/r.p).toFixed(2)}x → ${(r.now/r.p).toFixed(2)}x floor 139)`);
 check(r.now/r.p<2.2,'floor 140 is no longer a wall after floor 139');
 check(Math.abs(r.p0/r.p-1)<1e-6,'floor 139 needs exactly the same power as before (seeded)');
 // ---------------- recommended power maths ----------------
 r=await p.evaluate(()=>{const t3=S.units.slice(0,4),t7=S.units.slice(4,8);
   return {c1:recCamp(1,0,0,t3),c5:recCamp(5,0,0,t3),c5a:recCamp(5,1,0,t3),c5t:recCamp(5,0,3,t3),c5r7:recCamp(5,0,0,t7),t10:recTrial(10,t3),t11:recTrial(11,t3),t21:recTrial(21,t3),t20:recTrial(20,t3),t100:recTrial(100,t3),t150:recTrial(150,t3),
     st:[recState(100,100),recState(80,100),recState(74,100),recState(0,0)],tp:teamPow(t3),sum:t3.reduce((a,u)=>a+power(u),0),
     lens:[REC_G.length,REC_GB.length,REC_CAMP.length,REC_TN.length,REC_TB.length],fin:[...REC_G,...REC_GB,...REC_CAMP,...REC_TN,...REC_TB].every(x=>x>0&&isFinite(x)),
     round:[recRound(12345),recRound(987),recRound(0)],nan:[recCamp(10,2,9,[]),recTrial(150,[{c:99999,lv:1}].filter(u=>CH[u.c]))].every(x=>x>0&&isFinite(x))}});
 check(r.c1>0&&r.c5>r.c1&&r.c5a>r.c5&&r.c5t>r.c5,'campaign hint rises with the stage, Ascension and threat');
 check(r.c5r7<r.c5,'a team of rarer heroes gets a lower number (power undercounts their skills)');
 check(r.t21>r.t11&&r.t20>r.t10&&r.t150>r.t100&&r.t100>r.t10,'Trial Tower hint rises with the floor');
 check(JSON.stringify(r.st)==='["ok","close","low","ok"]','states: ready at the number, close within 25%, tough below');
 check(r.tp===r.sum,'team power is the sum of the heroes\' power');
 check(JSON.stringify(r.lens)==='[11,11,10,10,15]'&&r.fin&&r.nan,'tables cover every rarity, stage and boss floor, and never give NaN');
 check(JSON.stringify(r.round)==='[13000,990,0]','numbers round up to two digits');
 // seeded fights at the recommended power
 r=await p.evaluate('(()=>{'+SEED+`const units=S.units.slice(0,4),tp=teamPow(units),out=[];
   const fight=(mk,k)=>{let v=0;for(let i=0;i<3;i++){const B2=mk();B2.noev=true;for(const a of B2.al){a.d*=k;a.max*=k;a.hp=a.max}let n=0;while(B2.phase==='fight'&&n<40000){step(B2,.05);n++}if(B2.phase==='clear')v++}return v};
   for(const st of [2,6,9]){s=99+st;const rec=recCamp(st,0,0,units);out.push({k:'stage '+st+' boss',hi:fight(()=>newBattle(units,{st,w:10,asc:0}),rec/tp),lo:fight(()=>newBattle(units,{st,w:10,asc:0}),rec*.4/tp)})}
   for(const f of [25,60,140]){s=55+f;const rec=recTrial(f,units);out.push({k:'floor '+f,hi:fight(()=>newTrial(units,f),rec/tp),lo:fight(()=>newTrial(units,f),rec*.4/tp)})}
   Math.random=R0;return out})()`);
 for(const x of r)check(x.hi>=2&&x.lo<=1,`${x.k}: a team at the recommended power wins (${x.hi}/3), at 40% it loses (${x.lo}/3)`);
 // ---------------- the hint in the game ----------------
 const chip=()=>p.evaluate(()=>{const c=document.querySelector('#sbChips .mchip.rec');return c?{t:c.textContent,cl:c.className,title:c.title}:null});
 r=await chip();check(r===null,'no hint on an ordinary wave (wave 5)');
 await p.evaluate(()=>{S.wave=9;nextWaveUI()});r=await chip();
 check(r&&/^Boss next ~/.test(r.t)&&r.t.includes('team')&&/ (ok|close|low)$/.test(r.cl)&&r.title.includes('Recommended team power'),'wave 9: "Boss next" chip with the number, your team and a tip ('+(r&&r.t)+')');
 await p.evaluate(()=>{S.wave=10;nextWaveUI()});r=await chip();
 const bossRec=await p.evaluate(()=>recCamp(3,0,0,teamUnits()));
 check(r&&r.t.startsWith('Boss ~')&&r.t.includes(bossRec>=1e5?'':String(bossRec.toLocaleString('en-US'))),'wave 10: "Boss" chip shows the stage 3 boss number');
 r=await p.evaluate(()=>{const keep=S.team.slice();S.team=[5,6,7,8];for(const u of S.units)u.lv=120;renderStagebar();const a=document.querySelector('#sbChips .mchip.rec').className;
   S.team=[1];for(const u of S.units)u.lv=1;S.stage=10;S.reach[0]=10;nextWaveUI();const b=document.querySelector('#sbChips .mchip.rec').className;for(const u of S.units)u.lv=30;S.team=keep;S.stage=3;S.reach[0]=4;nextWaveUI();return {a,b}});
 check(r.a.includes(' ok')&&r.b.includes(' low'),'the chip turns green for a strong team and red for a weak one');
 await p.screenshot({path:shot('fairclimb_bar_desk.png')});
 // defeat at the boss with a weak team
 r=await p.evaluate(()=>{const keep=S.team.slice();S.team=[1];for(const u of S.units)u.lv=1;S.stage=10;nextWaveUI();for(const a of B.al){a.alive=false;a.hp=0}B.phase='defeat';onDefeat();const t=document.querySelector('#ftoast').textContent;
   for(const u of S.units)u.lv=30;S.team=keep;S.stage=3;nextWaveUI();return t});
 check(r.includes('Recommended power for this boss: about'),'losing to a boss with a weak team says the recommended power');
 r=await p.evaluate(()=>{S.wave=5;nextWaveUI();for(const a of B.al){a.alive=false;a.hp=0}B.phase='defeat';onDefeat();const t=document.querySelector('#ftoast').textContent;nextWaveUI();return t});
 check(!r.includes('Recommended power'),'an ordinary wave defeat does not');
 // Stages map
 r=await p.evaluate(()=>{openMap();const t=[...document.querySelectorAll('#sheet .stile')].map(x=>({lock:x.classList.contains('lock'),rec:!!x.querySelector('.s.rec'),t:(x.querySelector('.s.rec')||{}).textContent||''}));return t});
 check(r.length===10&&r.filter(x=>!x.lock).every(x=>x.rec&&/^Boss power ~/.test(x.t))&&r.filter(x=>x.lock).every(x=>!x.rec),'the Stages map shows the boss number on every open stage, none on locked ones');
 await p.screenshot({path:shot('fairclimb_map_desk.png')});await p.evaluate(()=>closeModal());
 // Trial Tower window and battle bar
 r=await p.evaluate(()=>{S.trial.floor=40;S.trial.best=39;openTrial();const l=document.querySelector('#sheet .recline');return {l:!!l,t:l?l.textContent:'',rec:recTrial(40,teamUnits())}});
 check(r.l&&r.t.includes('Recommended power about')&&r.t.includes('Your team')&&/Ready|Close|Tough/.test(r.t),'the Trial Tower window shows the recommended power for the floor');
 await p.screenshot({path:shot('fairclimb_trial_desk.png')});
 r=await p.evaluate(()=>{document.querySelector('#trGo').click();const c=document.querySelector('#sbChips .mchip.rec');return {tr:B&&B.trial,c:c?c.textContent:''}});
 check(r.tr===40&&/^Power ~/.test(r.c),'in a Trial Tower fight the battle bar shows the floor\'s number');
 await p.evaluate(()=>document.querySelector('#trLeave').click());
 r=await p.evaluate(()=>{S.team=[];openTrial();const o={l:!!document.querySelector('#sheet .recline')};closeModal();S.team=[1,2,3,4];return o});
 check(!r.l,'with no team the window shows no hint (and no error)');
 // ---------------- save ----------------
 r=await p.evaluate(()=>{save();const s=JSON.parse(localStorage.getItem('hollowgate-v3'));return {top:Object.keys(s).sort(),st:Object.keys(s.st||{}).sort(),set:Object.keys(s.set||{}).sort()}});
 check(JSON.stringify(r.top)===JSON.stringify(keys0.top)&&JSON.stringify(r.set)===JSON.stringify(keys0.set),'the save gains no new fields or settings');
 await p.reload();await p.waitForTimeout(1300);
 r=await p.evaluate(()=>({u:S.units.length,tr:S.trial.best,lv:S.units[0].lv}));check(r.u===8&&r.tr===39&&r.lv===30,'reload keeps heroes and Trial Tower progress');
 // patch notes
 if(await p.evaluate(()=>PATCH==='v5.5')){
   await p.evaluate(()=>{S.patch='v5.4';patchNotes(false)});await p.waitForTimeout(200);
   r=await p.evaluate(()=>document.querySelector('#sheet').textContent);check(r.includes('v5.5')&&r.includes('Fair Climb')&&r.includes('CLIMB55'),'patch notes show v5.5 with the code');
   await p.screenshot({path:shot('fairclimb_notes_desk.png')});
   await p.click('#pnGo');await p.waitForTimeout(300);r=await p.evaluate(()=>({tab,t:document.querySelector('#sheet').textContent}));
   check(r.tab==='battle'&&r.t.includes('Trial Tower')&&r.t.includes('Recommended power'),'the patch notes button opens the Trial Tower with the hint');
   await p.evaluate(()=>closeModal());
 }
 await ctx.close();
 // ---------------- phone ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{S.wave=10;nextWaveUI()});check(await over(p)===0,'iPhone 13: battle bar with the boss chip fits');await p.screenshot({path:shot('fairclimb_bar_phone.png')});
 await p.evaluate(()=>openMap());await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: the Stages map fits');await p.screenshot({path:shot('fairclimb_map_phone.png')});
 await p.evaluate(()=>{closeModal();S.trial.floor=140;S.trial.best=139;openTrial()});await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: the Trial Tower window fits');await p.screenshot({path:shot('fairclimb_trial_phone.png')});
 await p.evaluate(()=>{document.querySelector('#trGo').click()});await p.waitForTimeout(300);check(await over(p)===0,'iPhone 13: a Trial Tower fight bar fits');await p.screenshot({path:shot('fairclimb_trialbar_phone.png')});
 await p.evaluate(()=>{const l=document.querySelector('#trLeave');if(l)l.click();S.patch='v5.4';patchNotes(false)});await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: patch notes fit');
 await p.screenshot({path:shot('fairclimb_notes_phone.png')});await ctx.close();
 // ---------------- old saves ----------------
 const old={v:3,created:Date.now()-9e8,savedAt:Date.now()-1e6,gold:4321,gems:765,units:[{id:1,c:0,lv:12,xp:0,g:[3,3,3,3,3],t:null,evo:0,aw:0,lock:0}],team:[1],uid:2,welcomed:true,patch:'v5.3',stage:4,wave:10,mode:'progress',reach:[4],st:{},trial:{floor:40,best:39,auto:false}};
 ctx=await b.newContext({viewport:{width:1000,height:800}});let n0=errs.length;
 p=await open(ctx,U+'/site/','old',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(old))})}`});
 r=await p.evaluate(()=>({gold:S.gold,u:S.units.length,st:S.stage,w:S.wave,tr:S.trial.best,chip:!!document.querySelector('#sbChips .mchip.rec')}));
 check(errs.length===n0&&r.gold>=4321&&r.u===1&&r.st===4&&r.w===10&&r.tr===39,'a v5.3 save at the stage 4 boss with Trial floor 40 next loads with everything');
 check(r.chip,'and shows the boss hint');
 await ctx.close();
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});n0=errs.length;
   const sv=Object.assign({},old,{patch:'v9.9'});
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv))})}`});
   r=await p.evaluate(()=>{S.gold+=10;S.trial.best=40;S.trial.floor=41;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===1&&r.gold>=4331,'the previous release opens the save and plays on');
   await p.goto(U+'/site/');await p.waitForTimeout(1300);
   r=await p.evaluate(()=>({gold:S.gold,u:S.units.length,tr:S.trial.best,f:S.trial.floor}));check(r.gold>=4331&&r.u===1&&r.tr===40&&r.f===41,'back on the new release everything is still there');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- builds ----------------
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8'),v3=fs.readFileSync('hollowgate_v3.html','utf8');
 check([cl,cg,v3].every(t=>t.includes('TRIAL_EASE')&&t.includes('CLIMB55')&&t.includes('function recCamp')),'Claude-link, Claude and CrazyGames builds have the ease and the hint');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL fairclimb: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
