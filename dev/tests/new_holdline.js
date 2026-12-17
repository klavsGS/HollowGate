// v5.6 Hold the Line (balance pass, part 3): Tower Defense. Every map's final boss was a wall in simulation, so TD_EASE
// (td.js) lowers final boss HP, shortens its stun and has it call 2 guards instead of 3, and eases the wave 10/20 bosses
// a little on maps 2 to 5. The lobby lists a map's boss waves and the next-wave panel warns before a boss.
// Checks: version and code, the ease table only ever makes things easier, boss/final boss/normal enemy HP on every map
// and difficulty, the final boss stun and guards, a seeded simulation with a simple placement AI (the final wave needs far
// less power than before, the waves before it exactly the same), the lobby line (normal, Boss Rush, endless), the
// next-wave warning, no save changes, reload, patch notes and button, iPhone 13 fit with screenshots, an old save, the
// previous release, Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const PORT=8834,U='http://127.0.0.1:'+PORT;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
// a 5-hero loadout (one per role, Rare), every map unlocked
const seed=()=>{S.welcomed=true;S.patch=PATCH;closeModal();S.set.cut=false;S.gems=5000;const ids=[];
  for(const role of ['striker','ranger','mage','vanguard','support']){const cid=CH.findIndex(c=>c.r===3&&c.role===role&&!c.ev&&!c.td);const u=mkUnit(cid>=0?cid:0,S.uid++);u.g=[4,4,4,4,4];u.t=TR[0].k;u.m=null;u.lv=20;S.units.push(u);ids.push(u.id)}
  S.td.loadout=ids;S.team=ids.slice(0,4);S.td.wins=[1,1,1,1,1];save();showTab('defense')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const SEED=`const R0=Math.random;let s=4242;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};`;
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const b=await chromium.launch();
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','desk');
 const keys0=await p.evaluate(()=>{save();const s=JSON.parse(localStorage.getItem('hollowgate-v3'));return {top:Object.keys(s).sort(),st:Object.keys(s.st||{}).sort(),set:Object.keys(s.set||{}).sort(),td:Object.keys(s.td||{}).sort()}});
 // ---------------- version and code ----------------
 let r=await p.evaluate(()=>({P:PATCH,N:PATCH_NAME,G:PATCH_GO,c:CODES.HOLD56,old:['CLIMB55','TOWER54','PATH53','HOLLOWGATE'].every(k=>CODES[k])}));
 if(r.P==='v5.6')check(r.N==='Hold the Line'&&r.G[1]==='defense','version v5.6 Hold the Line, button opens Defense');
 else check(/^v\d+\.\d+/.test(r.P)&&r.N&&r.G&&r.G[0]&&r.G[1],'a later version is set ('+r.P+'); the v5.6 patch-notes checks run only while v5.6 is current');
 check(r.c&&r.c.gems===100&&r.c.tokens===150&&r.old,'code HOLD56 (100 gems, 150 Defense tokens) added, old codes kept');
 r=await p.evaluate(()=>{const g=S.gems,t=S.td.tokens;openSettings();document.querySelector('#codeIn').value='hold56';document.querySelector('#codeBtn').click();return new Promise(res=>setTimeout(()=>{const o={g:S.gems-g,t:S.td.tokens-t};closeModal();res(o)},300))});
 check(r.g===100&&r.t===150,'redeeming HOLD56 gives 100 gems and 150 tokens');
 // ---------------- the ease table ----------------
 r=await p.evaluate(()=>({n:TD_EASE.length,maps:TD_MAPS.length,ok:TD_EASE.every(z=>z.b>0&&z.b<=1&&z.fb>0&&z.fb<=1&&z.fs>0&&z.fs<=1&&z.fm>=0&&z.fm<=3),
   m0:TD_EASE[0].b===1,end:TD_EASE[4].fb===1&&TD_EASE[4].fm===3&&TD_EASE[4].fs===1,fin:TD_EASE.slice(0,4).every(z=>z.fb<1&&z.fs<1&&z.fm===2),
   oob:[tdEase(99,1),tdEase(99,2),tdEase(0,0),tdStunS(99,true),tdGuards(99)]}));
 check(r.n===r.maps&&r.ok,'TD_EASE has one entry per map and only ever makes things easier (never above 1, at most 3 guards)');
 check(r.m0&&r.end&&r.fin,'Mossy Hollow keeps its wave 10 boss; Void Gate has no final boss to ease; every other final boss is eased');
 check(JSON.stringify(r.oob)==='[1,1,1,2.5,3]','an unknown map or a normal enemy is never changed');
 // enemy HP on every map and difficulty
 r=await p.evaluate(()=>{const units=tdLoadout(),out=[];
   for(let mi=0;mi<TD_MAPS.length;mi++)for(const diff of [0,1,2]){const T0=tdNew(mi,units,{diff});const L=tdLvl(T0,10),D=TD_DIFF[diff];
     const bo=tdSpawn(T0,'boss',L),fb=tdSpawn(T0,'fboss',L),nm=tdSpawn(T0,'tank',L),base=tdHP(L)*D.hp;
     out.push({mi,diff,b:bo.max/(base*TD_EN.boss.hp),f:fb.max/(base*TD_EN.fboss.hp),n:nm.max/(base*TD_EN.tank.hp)/(nm.shiny?2:1),z:TD_EASE[mi]})}
   const R=tdNew(1,units,{mods:['bossrush']}),Lr=tdLvl(R,10),rb=tdSpawn(R,'boss',Lr).max/(tdHP(Lr)*TD_EN.boss.hp*2);
   return {out,rb,e1:TD_EASE[1].b}});
 for(const x of r.out.filter(x=>x.diff===0))check(Math.abs(x.b-x.z.b)<1e-9&&Math.abs(x.f-x.z.fb)<1e-9,`map ${x.mi+1}: boss at ${Math.round(x.z.b*100)}% HP, final boss at ${Math.round(x.z.fb*100)}%`);
 check(r.out.every(x=>Math.abs(x.b-x.z.b)<1e-9&&Math.abs(x.f-x.z.fb)<1e-9),'the same on Heroic and Mythic');
 check(r.out.every(x=>Math.abs(x.n-1)<1e-9),'normal enemies keep their HP on every map and difficulty');
 check(Math.abs(r.rb-r.e1)<1e-9,'Boss Rush still doubles boss HP (then the ease applies)');
 // final boss stun and guards
 r=await p.evaluate(()=>{const put=T0=>{for(let x=40;x<920;x+=30)for(let y=40;y<560;y+=30)if(!tdCanPlace(T0,x,y)){const t=tdPlace(T0,0,x,y);if(t&&t.id)return t}return null};
   const out=[];for(const mi of [0,3,4]){const T0=tdNew(mi,tdLoadout(),{});T0.cash=1e6;const P=tdPath(T0.m);
     const fin=tdSpawn(T0,'fboss',30);fin.d=P.total*.5;const pos=tdPos(P,fin.d);fin.x=pos[0];fin.y=pos[1];
     const tw=put(T0);if(tw){tw.x=fin.x+50;tw.y=fin.y}
     const n0=T0.en.length;fin.mt=7;tdBossMech(T0,fin,0);out.push({mi,g:T0.en.length-n0,st:tw&&tw.stun?+(tw.stun-T0.t).toFixed(3):null})}
   const T1=tdNew(0,tdLoadout(),{});T1.cash=1e6;const bo=tdSpawn(T1,'boss',20);bo.x=bo.y=300;const tw=put(T1);if(tw){tw.x=340;tw.y=300}bo.mt=9;tdBossMech(T1,bo,0);
   return {out,boss:tw&&tw.stun?+(tw.stun-T1.t).toFixed(3):null}});
 check(r.out[0].g===2&&r.out[1].g===2&&r.out[2].g===3,'the final boss calls 2 guards on eased maps (3 where unchanged)');
 check(r.out[0].st===1.5&&r.out[1].st===1.5,'its stun lasts 1.5 s instead of 2.5 s');
 check(r.boss===1.6,'normal bosses still stun for 1.6 s');
 // ---------------- seeded simulation with a placement AI ----------------
 r=await p.evaluate('(()=>{'+SEED+`const units=tdLoadout();
   const spots=mi=>{const m=TD_MAPS[mi],P=tdPath(m),T0={m,towers:[]},pts=[],out=[];for(let d=0;d<=P.total;d+=10)pts.push(tdPos(P,d));
     for(let x=30;x<=930;x+=20)for(let y=30;y<=570;y+=20)if(!tdCanPlace(T0,x,y)){const c={};for(const R of [88,100,130,140,185])c[R]=pts.filter(q=>Math.hypot(q[0]-x,q[1]-y)<=R).length;out.push({x,y,c})}return out};
   const SP=spots(0);
   const play=(k)=>{s=9001;const T0=tdNew(0,units,{});for(const sl of T0.slots)if(sl.kind==='hero')sl.base.d*=k;T0.phase='between';T0.betweenT=1;let acc=0,n=0;
     const ai=()=>{for(let g=0;g<6;g++){let best=null;
       T0.slots.forEach((sl,si)=>{if(sl.kind!=='hero'||tdCount(T0,si)>=sl.limit||sl.cost>T0.cash)return;const R=TD_ROLE[sl.role].range;let bs=null;for(const q of SP){if(T0.towers.some(t=>Math.hypot(t.x-q.x,t.y-q.y)<36))continue;if(!bs||q.c[R]>bs.c[R])bs=q}
         if(bs){const v=bs.c[R]*sl.base.d/sl.base.sp/sl.cost;if(!best||v>best.v)best={si,q:bs,v}}});
       if(best){tdPlace(T0,best.si,best.q.x,best.q.y);continue}if(!tdAutoUpgrade(T0))return}};
     while((T0.phase==='wave'||T0.phase==='between')&&n<200000){tdStep(T0,.1);n++;acc+=.1;if(acc>=.5){acc=0;ai();T0.ev.length=0}}
     return T0.wavesDone};
   const need=w=>{for(let i=-40;i<60;i++){const k=Math.pow(1.12,i);if(play(k)>=w)return k}return 1e9};
   const keep=TD_EASE.map(z=>Object.assign({},z)),out={n14:need(14),n15:need(15)};
   for(const z of TD_EASE)Object.assign(z,{b:1,fb:1,fs:1,fm:3});out.o14=need(14);out.o15=need(15);
   TD_EASE.forEach((z,i)=>Object.assign(z,keep[i]));Math.random=R0;return out})()`);
 check(r.o15>r.o14*1.9,`before: the final wave was a wall (${(r.o15/r.o14).toFixed(2)}x the wave before)`);
 check(r.n15<r.o15*.75&&r.n15/r.n14<r.o15/r.o14,`now the final wave needs far less (${(r.o15/r.o14).toFixed(2)}x → ${(r.n15/r.n14).toFixed(2)}x wave 14)`);
 check(Math.abs(r.n14/r.o14-1)<1e-9,'waves 1 to 14 need exactly the same as before (seeded)');
 // ---------------- the lobby ----------------
 await p.evaluate(()=>{showTab('defense');tdSelMap=0;S.td.sel={diff:0,mods:[]};renderDefense()});
 r=await p.evaluate(()=>(document.querySelector('#tdBossIntel')||{}).textContent||'');
 check(r.includes('Final boss at wave 15')&&r.includes('Wave 10')&&r.includes('1.5 s')&&r.includes('2 guards'),'the lobby lists Mossy Hollow\'s bosses ('+r.replace(/\s+/g,' ').slice(0,90)+')');
 await p.screenshot({path:shot('holdline_lobby_desk.png')});
 r=await p.evaluate(()=>{tdSelMap=3;S.td.sel={diff:0,mods:['bossrush']};renderDefense();const a=document.querySelector('#tdBossIntel').textContent;
   tdSelMap=4;S.td.sel={diff:0,mods:[]};renderDefense();const e=document.querySelector('#tdBossIntel').textContent;tdSelMap=0;renderDefense();return {a,e}});
 check(r.a.includes('5, 10, 15, 20, 25')&&r.a.includes('Final boss at wave 30'),'Boss Rush adds a boss every fifth wave to the list');
 check(r.e.includes('every 10 waves')&&!r.e.includes('Final'),'Void Gate (endless) says a boss comes every 10 waves');
 // ---------------- the next-wave warning ----------------
 const side=()=>p.evaluate(()=>{tdSideSig='';tdSide(true);const t=document.querySelector('#tdBossTip');return t?t.textContent:''});
 await p.evaluate(()=>{tdStartMatch(0);T.cash=5000});
 check(await side()==='','no warning before wave 1');
 await p.evaluate(()=>{T.wave=9;T.phase='between';T.betweenT=6});r=await side();
 check(r.startsWith('Boss next')&&r.includes('9 s'),'before wave 10: "Boss next" with the stun timing');
 await p.evaluate(()=>{T.wave=14;T.phase='between';T.betweenT=6});r=await side();
 check(r.startsWith('Final boss next')&&r.includes('1.5 s')&&r.includes('2 guards'),'before wave 15: "Final boss next" with the eased stun and guards');
 await p.screenshot({path:shot('holdline_tip_desk.png')});
 await p.evaluate(()=>{T.wave=15;T.phase='wave'});check(await side()==='','no warning while a wave runs');
 await p.evaluate(()=>{T.wave=4;T.phase='between'});check(await side()==='','no warning before an ordinary wave');
 await p.evaluate(()=>tdEnd(true));await p.waitForTimeout(200);await p.evaluate(()=>closeModal());
 // ---------------- save ----------------
 r=await p.evaluate(()=>{save();const s=JSON.parse(localStorage.getItem('hollowgate-v3'));return {top:Object.keys(s).sort(),st:Object.keys(s.st||{}).sort(),set:Object.keys(s.set||{}).sort(),td:Object.keys(s.td||{}).sort()}});
 check(JSON.stringify(r.top)===JSON.stringify(keys0.top)&&JSON.stringify(r.set)===JSON.stringify(keys0.set)&&JSON.stringify(r.td)===JSON.stringify(keys0.td),'the save gains no new fields or settings');
 await p.reload();await p.waitForTimeout(1300);
 r=await p.evaluate(()=>({u:S.units.length,lo:S.td.loadout.length,w:S.td.wins.join('')}));check(r.u>=5&&r.lo===5&&r.w==='11111','reload keeps heroes, the loadout and Defense wins');
 // patch notes
 if(await p.evaluate(()=>PATCH==='v5.6')){
   await p.evaluate(()=>{S.patch='v5.5';patchNotes(false)});await p.waitForTimeout(200);
   r=await p.evaluate(()=>document.querySelector('#sheet').textContent);check(r.includes('v5.6')&&r.includes('Hold the Line')&&r.includes('HOLD56'),'patch notes show v5.6 with the code');
   await p.screenshot({path:shot('holdline_notes_desk.png')});
   await p.click('#pnGo');await p.waitForTimeout(300);r=await p.evaluate(()=>({tab,b:!!document.querySelector('#tdBossIntel')}));
   check(r.tab==='defense'&&r.b,'the patch notes button opens Defense with the boss list');
 }
 await ctx.close();
 // ---------------- phone ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{tdSelMap=2;S.td.sel={diff:0,mods:['bossrush']};renderDefense()});await p.waitForTimeout(200);
 check(await over(p)===0,'iPhone 13: the Defense lobby with the boss list fits');
 await p.evaluate(()=>document.querySelector('#tdBossIntel').scrollIntoView({block:'center'}));await p.screenshot({path:shot('holdline_lobby_phone.png')});
 await p.evaluate(()=>{tdStartMatch(2);T.wave=24;T.phase='between';T.betweenT=6;tdSideSig='';tdSide(true)});await p.waitForTimeout(300);
 check(await over(p)===0,'iPhone 13: a match with the final boss warning fits');
 await p.evaluate(()=>{const t=document.querySelector('#tdBossTip');if(t)t.scrollIntoView({block:'center'})});await p.screenshot({path:shot('holdline_tip_phone.png')});
 await p.evaluate(()=>{tdEnd(true)});await p.waitForTimeout(200);
 await p.evaluate(()=>{closeModal();S.patch='v5.5';patchNotes(false)});await p.waitForTimeout(200);check(await over(p)===0,'iPhone 13: patch notes fit');
 await p.screenshot({path:shot('holdline_notes_phone.png')});await ctx.close();
 // ---------------- old saves ----------------
 const old={v:3,created:Date.now()-9e8,savedAt:Date.now()-1e6,gold:4321,gems:765,units:[{id:1,c:0,lv:12,xp:0,g:[3,3,3,3,3],t:null,evo:0,aw:0,lock:0}],team:[1],uid:2,welcomed:true,patch:'v5.4',stage:4,wave:3,mode:'progress',reach:[4],st:{},
   td:{tokens:777,loadout:[1],wins:[2,1,0,0,0],hw:[1,0,0,0,0],mw:[0,0,0,0,0],best:[15,20,3,0,0],stars:[3,1,0,0,0],map:1}};
 ctx=await b.newContext({viewport:{width:1000,height:800}});let n0=errs.length;
 p=await open(ctx,U+'/site/','old',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(old))})}`});
 r=await p.evaluate(()=>{closeModal();showTab('defense');return {gold:S.gold,u:S.units.length,tok:S.td.tokens,w:S.td.wins.join(','),best:S.td.best.join(','),b:!!document.querySelector('#tdBossIntel')}});
 check(errs.length===n0&&r.gold>=4321&&r.u===1&&r.tok>=777&&r.w==='2,1,0,0,0'&&r.best==='15,20,3,0,0','a v5.4 save with Defense progress loads with everything');
 check(r.b,'and its Defense lobby shows the boss list');
 await ctx.close();
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});n0=errs.length;
   const sv=Object.assign({},old,{patch:'v9.9'});
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv))})}`});
   r=await p.evaluate(()=>{S.gold+=10;S.td.tokens+=5;S.td.wins[2]=1;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===1&&r.gold>=4331,'the previous release opens the save and plays on');
   await p.goto(U+'/site/');await p.waitForTimeout(1300);
   r=await p.evaluate(()=>({gold:S.gold,u:S.units.length,tok:S.td.tokens,w:S.td.wins.join(',')}));check(r.gold>=4331&&r.u===1&&r.tok>=782&&r.w==='2,1,1,0,0','back on the new release everything is still there');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- builds ----------------
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8'),v3=fs.readFileSync('hollowgate_v3.html','utf8');
 check([cl,cg,v3].every(t=>t.includes('TD_EASE')&&t.includes('HOLD56')&&t.includes('function tdBossIntel')),'Claude-link, Claude and CrazyGames builds have the ease and the boss list');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL holdline: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
