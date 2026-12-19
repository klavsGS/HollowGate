// v6.0 Ready to Defend: recommended power for Tower Defense (recpower.js tdPlan/tdNeedRaw, tdui.js tdRecIntel/tdRecNext).
// Display only. Defense gets its own measure: the damage per second a loadout can field with the cash a player has by each
// wave (greedy best damage per cash, tdFieldDps), against the wave's total HP times a need fitted per map to the placement-AI
// simulation (dev/sim/td.js).
// Checks: version and code; tables complete; the maths (cash grows, more cash fields more damage, rarer loadouts can't open
// with the starting cash, harder difficulty and Thick Skin ask more, the need never drops below a wave's own HP share);
// seeded matches played in the browser by the placement AI end close to the predicted wave; the lobby line for every map and
// difficulty, the flying/hidden/cash warnings, no loadout; the in-match next-wave line and its live update after placing
// units; no save changes, reload; patch notes and button; iPhone 13 fit with screenshots; an old save; the previous release;
// Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const PORT=8860,U='http://127.0.0.1:'+PORT;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
// a 5-hero loadout of rarity r (one per role where possible), plus two rare heroes kept out of the loadout
const seed=()=>{S.gems=5000;S.gold=5e5;const mk=(id,c)=>({id,c,lv:1,xp:0,g:[4,4,4,4,4],t:null,evo:0,aw:0,lock:0});
  const roles=['striker','ranger','mage','vanguard','support'],pick=r=>roles.map(ro=>CH.findIndex(c=>c.r===r&&c.role===ro&&!c.ev));
  const ids=pick(3);S.units=ids.map((c,i)=>mk(i+1,c));S.units.push(mk(6,CH.findIndex(c=>c.r===9&&!c.ev)),mk(7,CH.findIndex(c=>c.r===10&&!c.ev)));
  S.team=[1,2,3,4];S.uid=8;S.welcomed=true;S.patch=PATCH;S.td.loadout=[1,2,3,4,5];S.td.wins=[1,1,1,1,0];S.td.hw=[1,0,0,0,0];save();closeModal();showTab('defense')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const SEED=`const R0=Math.random;let s=6060;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};`;
const KS=[[0,.03],[0,.06],[0,.1],[1,.08],[2,.15],[3,.3]];
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const b=await chromium.launch();
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','desk');
 const save0=await p.evaluate(()=>{save();const s=JSON.parse(localStorage.getItem('hollowgate-v3'));return {top:Object.keys(s).sort(),td:Object.keys(s.td||{}).sort(),set:Object.keys(s.set||{}).sort()}});
 // ---------------- version and code ----------------
 let r=await p.evaluate(()=>({P:PATCH,N:PATCH_NAME,G:PATCH_GO,c:CODES.READY60,old:['SHOTS59','MEASURE58','TIDE57','HOLLOWGATE'].every(k=>CODES[k])}));
 if(r.P==='v6.0')check(r.N==='Ready to Defend'&&r.G[1]==='defense','version v6.0 Ready to Defend, the button opens Defense');
 else check(/^v\d+\.\d+/.test(r.P)&&r.N&&r.G&&r.G[0]&&r.G[1],'a later version is set ('+r.P+'); the v6.0 patch-notes checks run only while v6.0 is current');
 check(r.c&&r.c.gems===100&&r.c.tokens===150&&r.old,'code READY60 (100 gems, 150 Tokens) added, old codes kept');
 r=await p.evaluate(()=>{const g=S.gems,k=S.td.tokens;openSettings();document.querySelector('#codeIn').value='ready60';document.querySelector('#codeBtn').click();return new Promise(res=>setTimeout(()=>{const o={g:S.gems-g,k:S.td.tokens-k};closeModal();showTab('defense');res(o)},300))});
 check(r.g===100&&r.k===150,'redeeming READY60 gives 100 gems and 150 Tokens');
 // ---------------- tables and maths ----------------
 r=await p.evaluate(()=>({n:REC_TDC.length,maps:TD_MAPS.length,len:REC_TDC.map((t,i)=>t.length>=(TD_MAPS[i].endless?1:TD_MAPS[i].waves)),pos:REC_TDC.every(t=>t.every(x=>x>0&&isFinite(x))),d:REC_TDD.length===3&&REC_TDD[0]===1&&REC_TDD.every(x=>x>0)}));
 check(r.n===r.maps&&r.len.every(Boolean)&&r.pos&&r.d,'REC_TDC has a need for every wave of every map, REC_TDD one factor per difficulty');
 r=await p.evaluate(()=>{const lo=tdLoadout(),c=[1,5,10,15].map(w=>tdCashTo(0,0,[],w)),f=[600,3000,12000].map(x=>tdFieldDps(lo,x));
   const rare=[S.units[5],S.units[6]];return {c,f,first:tdCashTo(0,0,[],1),broke:tdCashTo(0,0,['broke'],1),rare0:tdFieldDps(rare,600),rare1:tdFieldDps(rare,5000),none:tdFieldDps([],1e6)}});
 check(r.c.every((x,i)=>!i||x>r.c[i-1])&&r.first===600&&r.broke===300,'cash by wave grows from the starting $600 (half with Tight Budget)');
 check(r.f[0]>0&&r.f[1]>r.f[0]&&r.f[2]>r.f[1],'more cash fields more damage ('+r.f.map(x=>Math.round(x)).join(' < ')+')');
 check(r.rare0===0&&r.rare1>0&&r.none===0,'Secret and Primordial heroes cannot open with $600, can later; no loadout fields nothing');
 r=await p.evaluate(()=>({d:[0,1,2].map(d=>tdNeedRaw(1,10,d,[])),th:tdNeedRaw(0,8,0,['thick'])/tdNeedRaw(0,8,0,[]),sw:tdNeedRaw(0,8,0,['swift'])>tdNeedRaw(0,8,0,[]),
   b:tdWaveHP(0,10,0,[])>tdWaveHP(0,9,0,[])*1.5,fb:tdWaveHP(0,15,0,[])>tdWaveHP(0,14,0,[]),grow:[1,5,9,13].every((w,i,a)=>!i||tdWaveHP(2,w,0,[])>tdWaveHP(2,a[i-1],0,[]))}));
 check(r.d[1]>r.d[0]&&r.d[2]>r.d[1],'Heroic and Mythic ask for more than Standard');
 check(Math.abs(r.th-1.5)<1e-9&&r.sw,'Thick Skin asks 1.5x, Swift asks more');
 check(r.b&&r.fb&&r.grow,'boss waves bring far more HP; waves grow');
 r=await p.evaluate(()=>{const lo=tdLoadout(),P=tdPlan(lo,0,0,[]),Q=tdPlan(lo,0,2,[]),E=tdPlan(lo,4,0,[],60);
   const ok=P.rows.every(x=>x.need>0&&x.have>=0)&&P.rows.length===15&&P.rows.slice(0,5).every(x=>x.warm)&&!P.rows[6].warm;let cons=true;for(const x of P.rows){if(x.w<=P.reach&&x.r<1)cons=false}if(P.reach<15&&P.rows[P.reach].r>=1)cons=false;
   return {ok,cons,reach:P.reach,hr:Q.reach,er:E.reach,el:E.rows.length,endless:E.endless}});
 check(r.ok&&r.cons,'a plan has 15 waves on Mossy Hollow and its reach is the first wave the loadout falls short of, minus one');
 check(r.hr<=r.reach&&r.endless&&r.el===60,'Mythic reaches no further than Standard; Void Gate plans 60 waves (reach '+r.reach+' / '+r.hr+' / endless '+r.er+')');
 // ---------------- seeded matches with the placement AI ----------------
 r=await p.evaluate('(()=>{'+SEED+`const AI=(T0,SP)=>{for(let g=0;g<6;g++){let best=null;
     T0.slots.forEach((sl,si)=>{if(sl.kind!=='hero'||tdCount(T0,si)>=sl.limit||sl.cost>T0.cash)return;const R=TD_ROLE[sl.role].range;let bs=null;for(const q of SP){if(T0.towers.some(t=>Math.hypot(t.x-q.x,t.y-q.y)<36))continue;if(!bs||q.c[R]>bs.c[R])bs=q}
       if(bs){const v=bs.c[R]*sl.base.d/sl.base.sp/sl.cost;if(!best||v>best.v)best={si,q:bs,v}}});
     if(best){tdPlace(T0,best.si,best.q.x,best.q.y);continue}if(!tdAutoUpgrade(T0))return}};
   const spots=mi=>{const m=TD_MAPS[mi],P=tdPath(m),T0={m,towers:[]},pts=[],out=[];for(let d=0;d<=P.total;d+=10)pts.push(tdPos(P,d));
     for(let x=30;x<=930;x+=20)for(let y=30;y<=570;y+=20)if(!tdCanPlace(T0,x,y)){const c={};for(const R of [88,100,130,140,185])c[R]=pts.filter(q=>Math.hypot(q[0]-x,q[1]-y)<=R*1.05).length;out.push({x,y,c})}return out};
   const lo=tdLoadout(),out=[],KS=${JSON.stringify(KS)};
   for(const [mi,k] of KS){const SP=spots(mi);const T0=tdNew(mi,lo,{mods:['nobank']});for(const sl of T0.slots)if(sl.kind==='hero')sl.base.d*=k;T0.phase='between';T0.betweenT=1;let acc=0,n=0;
     while((T0.phase==='wave'||T0.phase==='between')&&n<200000){tdStep(T0,.1);n++;acc+=.1;if(acc>=.5){acc=0;AI(T0,SP);T0.ev.length=0}}
     const lk=lo.map(u=>Object.assign({},u));const keep=tdBase;tdBase=u=>{const b=keep(u);b.d*=k;return b};const P=tdPlan(lo,mi,0,['nobank']);tdBase=keep;
     out.push({mi,k,real:T0.wavesDone,pred:P.reach,n:P.waves})}
   Math.random=R0;return out})()`);
 for(const x of r)check(Math.abs(x.real-x.pred)<=Math.max(3,Math.round(x.n*.2))||(x.real>=x.n&&x.pred>=x.n-2),`map ${x.mi} at ${x.k}x damage: the AI held ${x.real} waves, the hint said ${x.pred} (of ${x.n})`);
 // ---------------- the lobby ----------------
 await p.evaluate(()=>{tdSelMap=0;S.td.sel={diff:0,mods:[]};renderDefense()});
 r=await p.evaluate(()=>{const e=document.querySelector('#tdRecIntel');return e?{t:e.textContent,c:e.className}:null});
 check(r&&/Your loadout should (hold|last)/.test(r.t)&&/Ready|Close|Tough/.test(r.t)&&/damage a second/.test(r.t),'the lobby says how far the loadout should get ('+(r?r.t.replace(/\s+/g,' ').slice(0,110):'none')+')');
 await p.screenshot({path:shot('readydefend_lobby_desk.png')});
 r=await p.evaluate(()=>{const o=[];for(let mi=0;mi<TD_MAPS.length;mi++)for(const d of TD_MAPS[mi].endless?[0]:[0,1,2]){tdSelMap=mi;S.td.sel={diff:d,mods:[]};S.td.hw[mi]=1;S.td.wins[mi]=1;renderDefense();const e=document.querySelector('#tdRecIntel');o.push(!!e&&!/undefined|NaN/.test(e.textContent))}
   tdSelMap=4;S.td.sel={diff:0,mods:[]};renderDefense();const ev=document.querySelector('#tdRecIntel').textContent;tdSelMap=0;renderDefense();return {o,ev}});
 check(r.o.every(Boolean)&&r.o.length===13,'every map and difficulty shows the line, with no undefined or NaN');
 check(/last about \d+ wave/.test(r.ev),'Void Gate says how many waves the loadout should last');
 r=await p.evaluate(()=>{const a=document.querySelector('#tdRecIntel').className;const st=a.match(/\b(ok|close|low)\b/);
   S.td.sel={diff:2,mods:['thick','swift','regen']};renderDefense();const b=document.querySelector('#tdRecIntel');S.td.sel={diff:0,mods:[]};renderDefense();return {a:st&&st[1],b:b.className.match(/\b(ok|close|low)\b/)[1],bt:b.textContent}});
 check(r.a&&r.b&&['ok','close','low'].indexOf(r.b)>=['ok','close','low'].indexOf(r.a),'harder settings never look easier ('+r.a+' → '+r.b+')');
 // warnings: a melee-only loadout on a map with fliers, a loadout that can't open, no loadout
 r=await p.evaluate(()=>{const keep=S.td.loadout.slice(),mk=(id,c)=>({id,c,lv:1,xp:0,g:[4,4,4,4,4],t:null,evo:0,aw:0,lock:0});
   const st=CH.findIndex(c=>c.r===2&&c.role==='striker'&&!c.ev),va=CH.findIndex(c=>c.r===2&&c.role==='vanguard'&&!c.ev);S.units.push(mk(20,st),mk(21,va));
   S.td.loadout=[20,21];tdSelMap=2;S.td.sel={diff:0,mods:[]};renderDefense();const fly=document.querySelector('#tdRecIntel').textContent;
   S.td.loadout=[6,7];tdSelMap=0;renderDefense();const cash=document.querySelector('#tdRecIntel').textContent;
   S.td.loadout=[];renderDefense();const none=!document.querySelector('#tdRecIntel');
   S.td.loadout=keep;S.units=S.units.filter(u=>u.id<20);renderDefense();return {fly,cash,none}});
 check(/Flying enemies come from wave \d+/.test(r.fly)&&/Hidden enemies come from wave \d+/.test(r.fly),'a melee-only loadout is warned about flying and hidden enemies on Sunken Crypt');
 check(/None of these heroes fits your starting cash/.test(r.cash)&&/Tough/.test(r.cash),'a Secret + Primordial loadout is warned it cannot open, and is Tough');
 check(r.none,'with no loadout there is no line');
 // ---------------- in a match ----------------
 await p.evaluate(()=>{tdSelMap=0;S.td.sel={diff:0,mods:[]};renderDefense();tdStartMatch(0)});await p.waitForTimeout(300);
 r=await p.evaluate(()=>{tdSideSig='';tdSide(true);const e=document.querySelector('#tdRecNext');return e?{t:e.textContent,c:e.className}:null});
 check(r&&/Wave 1 is a warm-up/.test(r.t),'before wave 1: a warm-up note ('+(r?r.t.replace(/\s+/g,' ').slice(0,80):'none')+')');
 r=await p.evaluate(()=>{T.wave=7;T.phase='between';T.betweenT=6;tdSideSig='';tdSide(true);const e=document.querySelector('#tdRecNext');return e?{t:e.textContent,c:e.className}:null});
 check(r&&/Wave 8 needs about [\d,.]+[KMBT]? damage a second/.test(r.t)&&/Your units deal about 0/.test(r.t)&&/\blow\b/.test(r.c),'before wave 8 with no units: "Wave 8 needs about ..., your units deal about 0" (Tough)');
 r=await p.evaluate(()=>{T.cash=50000;const SPx=[[200,200],[330,180],[60,240],[190,420],[330,440],[600,330],[680,170],[840,330]];let k=0;
   for(let si=0;si<T.slots.length&&k<SPx.length;si++)if(T.slots[si].kind==='hero')for(let j=0;j<T.slots[si].limit&&k<SPx.length;j++){const t=tdPlace(T,si,SPx[k][0],SPx[k][1]);k++;if(t&&t.id)for(let u=0;u<3;u++)tdUpgrade(T,t)}
   tdSide();tdSide();const e=document.querySelector('#tdRecNext');return {n:T.towers.length,t:e.textContent,c:e.className,dps:T.towers.reduce((a,t)=>a+tdDps(T,t),0)}});
 check(r.n>=3&&!/deal about 0 /.test(r.t)&&/\bok\b/.test(r.c),'after placing and upgrading '+r.n+' units the wave 8 line updates by itself and says Ready ('+r.t.replace(/\s+/g,' ').slice(0,90)+')');
 await p.screenshot({path:shot('readydefend_match_desk.png')});
 r=await p.evaluate(()=>{T.wave=0;T.phase='between';tdStartWave(T);tdSideSig='';tdSide(true);const a=!!document.querySelector('#tdRecNext');T.q=[];T.en=[];tdStep(T,.1);tdSideSig='';tdSide(true);const e=document.querySelector('#tdRecNext');return {a,b:e&&e.textContent,ph:T.phase}});
 if(!r.b)console.log('  (phase '+r.ph+')');
 check(!r.a&&r.b&&/Wave 2 (needs|is a warm-up)/.test(r.b),'hidden while a wave runs, back for wave 2 afterwards');
 r=await p.evaluate(()=>{T.wave=14;T.phase='between';T.betweenT=6;tdSideSig='';tdSide(true);const a=document.querySelector('#tdRecNext').textContent;T.wave=15;T.phase='won';tdSideSig='';return {a}});
 check(/Wave 15 needs/.test(r.a),'the final wave gets a line too');
 await p.evaluate(()=>{T=null;renderDefense()});
 // ---------------- save unchanged, reload ----------------
 r=await p.evaluate(()=>{save();const s=JSON.parse(localStorage.getItem('hollowgate-v3'));return {top:Object.keys(s).sort(),td:Object.keys(s.td||{}).sort(),set:Object.keys(s.set||{}).sort()}});
 check(JSON.stringify(r)===JSON.stringify(save0),'the save has exactly the same fields as before');
 await p.reload();await p.waitForTimeout(1300);r=await p.evaluate(()=>({u:S.units.length,lo:S.td.loadout.length}));check(r.u===7&&r.lo===5,'reload keeps heroes and the loadout');
 // ---------------- patch notes ----------------
 r=await p.evaluate(()=>{S.patch='v5.9';patchNotes(true);const t=document.querySelector('#sheet').textContent,go=document.querySelector('#pnGo');const lab=go&&go.textContent;if(go)go.click();return {t,lab,tab,P:PATCH,N:PATCH_NAME,G:PATCH_GO}});
 check(r.t.includes(r.P)&&r.t.includes(r.N)&&r.lab===r.G[0]&&r.tab===r.G[1],'patch notes show '+r.P+' and the button opens '+r.G[1]);
 await ctx.close();
 // ---------------- phone ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{tdSelMap=2;S.td.sel={diff:0,mods:[]};S.td.loadout=[1,2,6];renderDefense();document.querySelector('#tdRecIntel').scrollIntoView({block:'center'})});await p.waitForTimeout(200);
 check(await over(p)===0,'iPhone 13: the lobby line fits');await p.screenshot({path:shot('readydefend_lobby_phone.png')});
 await p.evaluate(()=>{S.td.loadout=[1,2,3,4,5];tdStartMatch(0);T.cash=3000;tdSideSig='';tdSide(true);const e=document.querySelector('#tdRecNext');if(e)e.scrollIntoView({block:'center'})});await p.waitForTimeout(300);
 check(await over(p)===0,'iPhone 13: the match with the next-wave line fits');await p.screenshot({path:shot('readydefend_match_phone.png')});
 await p.evaluate(()=>{T=null;S.patch='v5.9';patchNotes(true)});await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: patch notes fit');
 await ctx.close();
 // ---------------- old save ----------------
 const old={v:3,created:Date.now()-9e8,savedAt:Date.now()-1e6,gold:4321,gems:765,units:[{id:1,c:0,lv:12,xp:0,g:[3,3,3,3,3],t:null,evo:0,aw:0,lock:0},{id:2,c:97,lv:5,xp:0,g:[4,4,4,4,4],t:null,evo:0,aw:0,lock:0}],team:[1,2],uid:3,welcomed:true,patch:'v5.9',stage:4,wave:3,mode:'progress',reach:[4],
   td:{tokens:321,loadout:[1,2],wins:[2,1,0,0,0],hw:[1,0,0,0,0],mw:[0,0,0,0,0],best:[15,20,0,0,12],stars:[3,1,0,0,1],sel:{diff:1,mods:['thick']},map:0}};
 ctx=await b.newContext({viewport:{width:1000,height:800}});let n0=errs.length;
 p=await open(ctx,U+'/site/','old',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(old))})}`});
 r=await p.evaluate(()=>{closeModal();showTab('defense');const e=document.querySelector('#tdRecIntel');return {gold:S.gold,u:S.units.length,c1:S.units[1]&&S.units[1].c,tok:S.td.tokens,w:S.td.wins.join(),best:S.td.best.join(),st:S.td.stars.join(),lo:S.td.loadout.length,line:!!e}});
 check(errs.length===n0&&r.gold>=4321&&r.u===2&&r.c1===97&&r.tok===321&&r.w==='2,1,0,0,0'&&r.best==='15,20,0,0,12'&&r.st==='3,1,0,0,1'&&r.lo===2,'a v5.9 save with Defense progress loads with everything');
 check(r.line,'and shows the Defense line for its loadout');
 await ctx.close();
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});n0=errs.length;
   const sv=Object.assign({},old,{patch:'v9.9'});
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv))})}`});
   r=await p.evaluate(()=>{S.gold+=10;S.td.tokens+=5;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===2&&r.gold>=4331,'the previous release opens the save and plays on');
   await p.goto(U+'/site/');await p.waitForTimeout(1300);
   r=await p.evaluate(()=>({gold:S.gold,u:S.units.length,tok:S.td.tokens,w:S.td.wins.join()}));check(r.gold>=4331&&r.u===2&&r.tok===326&&r.w==='2,1,0,0,0','back on the new release everything is still there');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- builds ----------------
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8'),v3=fs.readFileSync('hollowgate_v3.html','utf8');
 check([cl,cg,v3].every(t=>t.includes('function tdPlan(')&&t.includes('function tdRecIntel(')&&t.includes('READY60')),'Claude-link, Claude and CrazyGames builds have the Defense hint');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL readydefend: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
