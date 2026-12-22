// v4.7 The Gauntlet: Endless Waves and Boss Rush on the Battle tab, with best-run records.
// Checks: version and data, the button and window, a real Endless run (waves, bosses, scene changes, carry-over health,
// rewards paid as you go, the daily gem cap, milestones), guards against other modes, Leave and the results window,
// Boss Rush (defeat with nothing cleared, a real run with bosses), records and top-5 lists, start-wave choices,
// a reload in the middle of a run, the campaign taking over, achievements, the Records panel, patch notes,
// phone and desktop fit with screenshots, old and broken saves, the previous release opening a save with Gauntlet
// records, and the Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/prev')?'prev/site/index.html':'site/index.html';r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(f))});
const over=p=>p.evaluate(()=>{let w=0,el='';for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&!e.closest('.bintro,.vx,.pop')&&r.right>innerWidth+1&&r.right-innerWidth>w){w=r.right-innerWidth;el=e.tagName+'.'+e.className+'#'+e.id}}if(el)console.log('wide: '+el+' '+w);return Math.max(Math.round(w),document.documentElement.scrollWidth-innerWidth)});
const PORT=8801;
async function player(b,opts,init,path){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/^wide: /.test(m.text()))console.log('  '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto(`http://127.0.0.1:${PORT}`+(path||'/'));await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
const seed=p=>p.evaluate(()=>{S.gems=1000;S.gold=50000;const mk=(id,c)=>({id,c,lv:30,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});S.units=[mk(1,3),mk(2,10),mk(3,20),mk(4,30)];S.team=[1,2,3,4];S.uid=5;S.speed=4;save();startBattle();showTab('battle')});
// make the running team unbeatable (only the battle copy, not the saved heroes)
const strong=p=>p.evaluate(()=>{for(const a of B.al){a.d*=1e5;a.max*=1e4;a.hp=a.max;a.sp=.25}});
const waitWave=(p,w,ms)=>p.waitForFunction(w=>B&&B.gt&&B.gt.n>=w,w,{timeout:ms||90000}).then(()=>true,()=>false);
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));
 const b=await chromium.launch();
 const {ctx,p}=await player(b);
 // ---------------- version, data ----------------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.GAUNTLET47,n:Object.keys(CODES).length,notes:NOTES.length,
   old:['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ASCEND27','FRIENDS28','GEARUP29','FORGE30','SNOWFALL31','DUNGEON32','BLOODLINE33','LIVELY34','REBORN35','RIFT36','EXPED37','SHARDS38','OMEN39','ARENA41','REVEAL42','WILDSTORM43','HATCH44','SEASON45','BATTLE3D46'].every(k=>CODES[k]),
   ach:(()=>{const i=ACH.findIndex(a=>a.id==='gt1');return i>0&&ACH[i-1].id==='ss1'&&ACH[i+1].id==='gt2'})(),
   ms:['e','b'].every(m=>GT_MS[m].every((x,i)=>i===0||x.v>GT_MS[m][i-1].v)&&GT_MS[m].every(x=>x.rw.gems<=200&&(x.rw.ticket||0)<=2)),
   lv:[1,5,10,30,50,100].map(gtLE).every((v,i,a)=>i===0||v>a[i-1])&&[0,3,9,10,20].map(gtLB).every((v,i,a)=>i===0||v>a[i-1]),def:JSON.stringify(S.gt)}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH!=='v4.6'&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=27&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems<=150&&Object.keys(ver.code).length<=2,'code GAUNTLET47 is modest');
 check(ver.ach,'the two Gauntlet achievements are appended after the last one');
 check(ver.ms&&ver.lv,'milestones rise and stay modest (at most 200 gems, 2 tickets); enemy levels rise with every wave and boss');
 check(/"best":\{"e":0,"b":0\}/.test(ver.def)&&/"cur":null/.test(ver.def),'a new save starts with empty Gauntlet records');
 await seed(p);
 const s0=await p.evaluate(()=>({btn:!!document.querySelector('#gtBtn'),tag:document.querySelector('#gtBtn .dgn').textContent}));
 check(s0.btn&&s0.tag==='NEW','the Battle tab has a Gauntlet button marked NEW');
 // ---------------- the window ----------------
 await p.click('#gtBtn');await p.waitForTimeout(300);
 const w=await p.evaluate(()=>({cards:document.querySelectorAll('#sheet .gtcard').length,go:[...document.querySelectorAll('#sheet [data-gtgo]')].map(b=>b.disabled).join(),starts:document.querySelectorAll('#sheet [data-gts]').length,
   recs:document.querySelectorAll('#sheet .gtrecs .ph').length,tag:document.querySelector('#gtBtn .dgn').hidden,seen:S.st.gtSeen}));
 check(w.cards===2&&w.go==='false,false'&&w.starts===1&&w.recs===2,'the window shows Endless Waves and Boss Rush with Start buttons, wave 1 as the only start, and two record lists');
 check(w.tag&&w.seen===1,'opening it clears the NEW tag');
 await p.screenshot({path:'shots/gauntlet_window_desktop.png'});
 // ---------------- a real Endless run ----------------
 const g0=await p.evaluate(()=>({gems:S.gems,gold:S.gold,waves:S.st.waves||0}));
 // read the state in the same moment the run starts (a strong team can clear wave 1 within a frame)
 const in1=await p.evaluate(()=>{document.querySelector('[data-gtgo="e"]').click();return {gt:!!(B&&B.gt),m:B.gt.m,w:B.gt.w,en:B.en.length,ey:document.querySelector('#sbEy').textContent,nm:document.querySelector('#sbName').textContent,leave:!!document.querySelector('#gtLeave'),cur:JSON.stringify(S.gt.cur),runs:S.gt.runs,lv:B.trialL,camp:!!campB&&!campB.gt}});
 check(in1.gt&&in1.m==='e'&&in1.w===1&&in1.en===3&&/Gauntlet/.test(in1.ey)&&in1.nm==='Wave 1'&&in1.leave&&in1.camp,'Endless starts at wave 1 with 3 enemies, the stage bar shows the Gauntlet and a Leave button, the campaign waits');
 check(/"m":"e","v":0/.test(in1.cur)&&in1.runs===1&&in1.lv===gtLEval(1),`the run is noted in the save (${in1.cur})`);
 function gtLEval(w){return Math.round(6+w*2.2)}
 const guard=await p.evaluate(()=>{const was=B;for(const id of ['trBtn','mapBtn','dgBtn','rfBtn','arBtn','wbBtn','gtBtn'])document.querySelector('#'+id).click();const shut=document.querySelector('#modal').hidden;
   startDungeon();startArena(0);startGauntlet('b');return shut&&B===was&&!!B.gt&&B.gt.m==='e'});
 check(guard,'Trial Tower, Stages, Dungeon, Rift, Arena, World Boss and a second run all wait while a run is going');
 await strong(p);
 check(await waitWave(p,6),'waves 1 to 6 are cleared in a real battle, including the boss on wave 5');
 await p.waitForFunction(()=>B&&B.gt&&B.gt.w>=7&&B.phase==='fight',null,{timeout:20000}).catch(()=>{});
 const at6=await p.evaluate(()=>({st:B.st,nm:document.querySelector('#sbName').textContent,boss:S.st.gtBoss||0}));
 check(at6.st===2&&at6.boss===1&&/^Wave \d+$/.test(at6.nm),`one boss wave beaten, and after 5 waves the run moves to the next land (stage ${at6.st}, ${at6.nm})`);
 // carry-over: a hurt hero heals only a little between waves; a fallen one stands up after a boss
 await p.waitForFunction(()=>B&&B.gt&&B.phase==='fight'&&B.gt.w%5!==4&&B.gt.w%5!==0,null,{timeout:20000}).catch(()=>{});
 const co=await p.evaluate(()=>{const a=B.al[1],h=a.max*.1;a.hp=h;const w=B.gt.w;gtHeal(B,false);const healed=a.hp/a.max;const z=B.al[2];z.alive=false;z.hp=0;gtHeal(B,false);const stillDown=!z.alive;gtHeal(B,true);const up=z.alive&&Math.abs(z.hp/z.max-.3)<.01;return {healed,stillDown,up}});
 check(Math.abs(co.healed-.3)<.01&&co.stillDown&&co.up,'between waves living heroes heal 20%, fallen heroes stand up (30%) only after a boss wave');
 await strong(p);
 check(await waitWave(p,10),'ten waves cleared, including two bosses');
 const r10=await p.evaluate(g0=>({gems:S.gems-g0.gems,gold:S.gold-g0.gold,gm:S.gt.gm,ms:S.gt.ms.e,best:S.gt.best.e,cur:S.gt.cur.v,waves:(S.st.waves||0)-g0.waves,gtE:S.st.gtE}),g0);
 console.log('  after 10:',JSON.stringify(r10));
 check(r10.ms===1&&r10.best>=10&&r10.cur>=10&&r10.gtE>=10,'reaching wave 10 pays the first milestone and sets the best');
 check(r10.gold>0&&r10.gems>=r10.gm+50&&r10.gm>=10&&r10.gm<=80&&r10.waves>=10,`rewards are paid wave by wave (+${r10.gold} gold, +${r10.gm} gems + 50 milestone) and count as waves cleared (the campaign may add a few gems before the run)`);
 // daily gem cap
 await p.evaluate(()=>{S.gt.gm=79});const gc0=await p.evaluate(()=>S.gems);const nNow=await p.evaluate(()=>B.gt.n);
 await waitWave(p,nNow+3);const gc=await p.evaluate(()=>({gm:S.gt.gm}));
 check(gc.gm===80,'the daily Gauntlet gems stop at 80 (milestones and gold still count)');
 await p.screenshot({path:'shots/gauntlet_run_desktop.png'});
 // Leave: results window, a record
 await p.evaluate(()=>{B.phase='hold'});const lastV=await p.evaluate(()=>S.gt.cur.v);
 await p.click('#gtLeave');await p.waitForTimeout(400);
 const lv=await p.evaluate(()=>({camp:!!B&&!B.gt,h:document.querySelector('#sheet h2').textContent,newb:!!document.querySelector('#sheet .gtnew'),rec:JSON.stringify(S.gt.rec.e),cur:S.gt.cur,best:S.gt.best.e,ey:document.querySelector('#sbEy').textContent}));
 check(lv.camp&&!/Gauntlet/.test(lv.ey)&&lv.cur===null,'Leave ends the run and the campaign carries on');
 check(lv.h===`Reached wave ${lastV}`&&lv.newb&&new RegExp(`^\\[\\{"v":${lastV},`).test(lv.rec)&&lv.best===lastV,`the results window says "${lv.h}" and New best; the run is in the records`);
 await p.screenshot({path:'shots/gauntlet_result_desktop.png'});
 await p.click('#gtAgain');await p.waitForTimeout(300);
 const recRow=await p.evaluate(()=>({rows:document.querySelectorAll('#sheet .gtrec').length,imgs:document.querySelectorAll('#sheet .gtrec .gth img').length,on:!!document.querySelector('#sheet .gtcard.on'),got:document.querySelectorAll('#sheet .gtm.got').length}));
 check(recRow.rows===1&&recRow.imgs===4&&recRow.on&&recRow.got===1,'Run again reopens the window with the run in Best Endless runs (with its team) and the milestone ticked');
 // ---------------- Boss Rush ----------------
 await p.evaluate(()=>closeModal());
 await p.evaluate(()=>{startGauntlet('b');for(const a of B.al){a.d=0;a.max=1;a.hp=1}});
 await p.waitForFunction(()=>B&&!B.gt,null,{timeout:60000}).catch(()=>{});
 const bd=await p.evaluate(()=>({h:(document.querySelector('#sheet h2')||{}).textContent,rec:S.gt.rec.b.length,camp:!!B&&!B.gt,cur:S.gt.cur}));
 check(bd.camp&&bd.h==='0 bosses defeated'&&bd.rec===0&&bd.cur===null,'a Boss Rush lost at the first boss ends the run and keeps no empty record');
 await p.evaluate(()=>closeModal());
 const b1=await p.evaluate(()=>(startGauntlet('b'),{en:B.en.length,boss:B.en[0].boss,nm:document.querySelector('#sbName').textContent,pips:document.querySelectorAll('#pips i').length}));
 check(b1.en===1&&b1.boss>=1&&b1.nm==='Boss 1 of 10'&&b1.pips===10,'Boss Rush starts with the first stage boss alone, "Boss 1 of 10" and 10 pips');
 await strong(p);
 // hold the run in the page the moment Round 2 starts: on a busy machine polling from here was too slow and the
 // strong team raced on to later rounds before the check (v6.4)
 await p.evaluate(()=>{const iv=setInterval(()=>{if(B&&B.gt&&B.gt.w===11&&B.phase==='fight'){B.phase='hold';clearInterval(iv)}},10)});
 check(await waitWave(p,10,120000),'all ten bosses beaten in a real Boss Rush');
 await p.waitForFunction(()=>B&&B.gt&&B.gt.w===11&&(B.phase==='fight'||B.phase==='hold'),null,{timeout:20000}).catch(()=>{});
 const b11=await p.evaluate(()=>({nm:document.querySelector('#sbName').textContent,ms:S.gt.ms.b,gtB:S.st.gtB,ach:achVal('gtB'),lv:B.trialL}));
 check(/Boss 1 of 10 · Round 2/.test(b11.nm)&&b11.ms===3&&b11.gtB>=10&&b11.ach>=10&&b11.lv===Math.round(12+10*6.5),`after the tenth boss they return in Round 2 (${b11.nm}); 3 milestones paid; the Boss Rusher achievement is ready`);
 await p.evaluate(()=>{B.phase='hold';gtLeave()});await p.waitForTimeout(300);
 const br=await p.evaluate(()=>({h:document.querySelector('#sheet h2').textContent,rec:S.gt.rec.b.map(r=>r.v).join(),best:S.gt.best.b}));
 check(/^1[0-9] bosses defeated$/.test(br.h)&&br.best>=10&&br.rec===String(br.best),`Boss Rush results: "${br.h}", kept as the best Boss Rush`);
 await p.evaluate(()=>closeModal());
 // ---------------- start further in ----------------
 const st=await p.evaluate(()=>{S.gt.best.e=Math.max(S.gt.best.e,40);return gtStarts().join()});
 check(st==='1,11,21','with a best of 40, runs can start at wave 1, 11 or 21');
 await p.evaluate(()=>openGauntlet());await p.click('[data-gts="21"]');await p.waitForTimeout(200);
 await p.click('[data-gtgo="e"]');await p.waitForTimeout(300);
 const s21=await p.evaluate(()=>({w:B.gt.w,s:B.gt.s,lv:B.trialL,st:B.st,start:S.gt.start}));
 check(s21.w===21&&s21.s===21&&s21.lv===gtLEval(21)&&s21.st===5&&s21.start===21,'a run started at wave 21 begins there, at that wave\'s level and land');
 // the campaign taking over (a team change) ends the run quietly and keeps it
 await strong(p);await waitWave(p,2);
 const q1=await p.evaluate(()=>{const v=S.gt.cur.v;startBattle();return {v,camp:!!B&&!B.gt,cur:S.gt.cur,has:S.gt.rec.e.some(r=>r.v===v&&r.s===21),modal:document.querySelector('#modal').hidden}});
 check(q1.camp&&q1.cur===null&&q1.has&&q1.modal&&q1.v>=22,`when the campaign restarts (a team change), the run ends quietly and its record is kept (wave ${q1.v})`);
 // ---------------- reload in the middle of a run ----------------
 await p.evaluate(()=>{S.gt.start=1;startGauntlet('e')});await strong(p);await waitWave(p,3);
 const before=await p.evaluate(()=>{B.phase='hold';save();return {v:S.gt.cur.v,gold:S.gold,gems:S.gems,n:S.gt.rec.e.length}});
 await p.reload();await p.waitForTimeout(1500);
 const after=await p.evaluate(()=>{closeModal();return {gt:!!(B&&B.gt),cur:S.gt.cur,gold:S.gold,gems:S.gems,rec:S.gt.rec.e.map(r=>r.v+'/'+r.s).join(),n:S.gt.rec.e.length}});
 check(!after.gt&&after.cur===null&&after.gold>=before.gold&&after.gems>=before.gems&&after.rec.includes(before.v+'/1'),`after a reload mid-run, its rewards stay and the run is kept as a record (${after.rec})`);
 // records: top 5 only, sorted
 const t5=await p.evaluate(()=>{for(let i=0;i<8;i++)gtRecord({m:'e',v:1+i,t:10,s:1,h:[S.units[0].c]});const L=S.gt.rec.e;return L.length===5&&L.every((r,i)=>i===0||r.v<=L[i-1].v)});
 check(t5,'record lists keep the 5 best runs, best first');
 // achievements and the Records panel
 const ac=await p.evaluate(()=>{S.st.gtE=30;showTab('quests');const t=document.querySelector('#v-quests').textContent;return {e:achVal('gtE')>=30,b:achVal('gtB')>=10,rec:/Gauntlet: best wave/.test(t)&&/Gauntlet: most bosses/.test(t)}});
 check(ac.e&&ac.b&&ac.rec,'both achievements count, the Records panel shows the Gauntlet bests');
 // patch notes button
 const pn=await p.evaluate(()=>{showTab('battle');S.patch='v4.6';patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();return ok&&tab===PATCH_GO[1]&&(PATCH_GO[2]!=='gauntlet'||document.querySelectorAll('#sheet .gtcard').length===2)});
 check(pn,'the patch notes button opens the Gauntlet');
 await p.evaluate(()=>closeModal());
 await ctx.close();
 // ---------------- phone ----------------
 {const P=await player(b,devices['iPhone 13']);const pp=P.p;await seed(pp);
  await pp.evaluate(()=>{S.gt.best.e=40;gtRecord({m:'e',v:37,t:612,s:11,h:S.team.map(id=>getU(id).c)});gtRecord({m:'b',v:12,t:403,s:1,h:S.team.map(id=>getU(id).c)});save();openGauntlet()});await pp.waitForTimeout(300);
  check(await over(pp)<=1,'phone: the Gauntlet window fits the iPhone 13 screen');await pp.screenshot({path:'shots/gauntlet_window_phone.png',fullPage:false});
  await pp.evaluate(()=>{document.querySelector('#sheet').scrollTop=9999});await pp.waitForTimeout(150);await pp.screenshot({path:'shots/gauntlet_records_phone.png'});
  await pp.click('[data-gtgo="b"]');await pp.waitForTimeout(500);await strong(pp);await waitWave(pp,1);await pp.waitForTimeout(400);
  check(await over(pp)<=1,'phone: the battle field and stage bar fit during a run');await pp.screenshot({path:'shots/gauntlet_run_phone.png'});
  await pp.evaluate(()=>{B.phase='hold';gtLeave()});await pp.waitForTimeout(300);
  check(await over(pp)<=1,'phone: the results window fits');await pp.screenshot({path:'shots/gauntlet_result_phone.png'});
  await P.ctx.close()}
 // ---------------- old and broken saves ----------------
 const cases=[['an old v4.6 save with no Gauntlet',undefined],['a save with broken Gauntlet data','junk'],['a save with Gauntlet data of the wrong shape',[1,2,3]],
   ['a save with odd values in the Gauntlet',{day:5,gm:999,best:{e:'12',b:-4},ms:{e:99,b:'x'},rec:{e:[{v:9,t:-1,h:[3,99999,'a']},null,{v:'abc'},{v:40,t:20,s:0,d:7,h:'no'}],b:'x'},runs:-2,cur:{m:'z',v:3},start:'x'}],
   ['a save closed in the middle of a run',{day:'',gm:3,best:{e:7,b:0},ms:{e:0,b:0},rec:{e:[],b:[]},runs:1,cur:{m:'e',v:7,t:90,s:1,h:[3,10]},start:1}]];
 for(const [label,gt] of cases){
   const init={fn:a=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');const s={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,items:{ticket:2,dice:7,egg:1},units:[{id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:92,lv:5,xp:0,g:[1,2,3,4,5],t:'brave'}],team:[1,2],uid:3,seen:{3:1,92:1},welcomed:true,patch:'v4.6',ss:{id:'2026-12',xp:900,cl:[1],bx:0,fin:0,got:null}};if(a.gt!==undefined)s.gt=a.gt;localStorage.setItem('hollowgate-v3',JSON.stringify(s))},arg:{gt}};
   const Q=await player(b,null,init);const n0=errs.length;
   await Q.p.waitForTimeout(400);// v5.4: let a late patch-notes window open first, so it cannot replace the Gauntlet window under load
   const r=await Q.p.evaluate(()=>{closeModal();showTab('battle');openGauntlet();return {gold:S.gold,gems:S.gems,units:S.units.map(u=>u.c+':'+u.g.join('')).join(),ticket:S.items.ticket,dice:S.items.dice,ss:S.ss.xp,cards:document.querySelectorAll('#sheet .gtcard').length,gt:JSON.stringify(S.gt),
     ok:S.gt.gm>=0&&S.gt.gm<=GT_GEMCAP&&S.gt.best.e>=0&&S.gt.best.b>=0&&S.gt.ms.e<=GT_MS.e.length&&S.gt.ms.b<=GT_MS.b.length&&S.gt.rec.e.every(x=>x.v>0&&x.h.every(c=>CH[c]))&&S.gt.cur===null}});
   console.log('  '+r.gt);
   // v7.0: tickets, like dice, can only go up (the campaign battle behind the window can drop one on a slow machine)
   check(r.gold>=1234&&r.gems>=5678&&r.units==='3:33333,92:12345'&&r.ticket>=2&&r.dice>=7&&r.ss>=900&&r.cards===2&&r.ok&&errs.length===n0,`${label}: gold, gems, heroes, items and the pass kept, the Gauntlet works`+(r.gold>=1234&&r.gems>=5678&&r.units==='3:33333,92:12345'&&r.ticket>=2&&r.dice>=7&&r.ss>=900&&r.cards===2&&r.ok&&errs.length===n0?'':' '+JSON.stringify({gold:r.gold,gems:r.gems,units:r.units,ticket:r.ticket,dice:r.dice,ss:r.ss,cards:r.cards,ok:r.ok,errs:errs.slice(n0)})));
   if(label.includes('middle'))check(/"rec":\{"e":\[\{"v":7,/.test(r.gt)&&/"best":\{"e":7/.test(r.gt),'the run that was going when the page closed is kept as a record');
   await Q.ctx.close();
 }
 // ---------------- the previous release opening a save with Gauntlet records ----------------
 if(fs.existsSync('prev/site/index.html')){
   const init={fn:()=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');
     const s={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,items:{ticket:1},units:[{id:1,c:90,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,seen:{90:1},welcomed:true,patch:'v9.9',st:{gtE:23,gtB:4},
       gt:{day:'',gm:12,best:{e:23,b:4},ms:{e:2,b:1},rec:{e:[{v:23,t:300,s:1,d:'2026-12-15',h:[90]}],b:[{v:4,t:200,s:1,d:'2026-12-15',h:[90]}]},runs:3,cur:null,start:11}};localStorage.setItem('hollowgate-v3',JSON.stringify(s))}};
   const Q=await player(b,null,init,'/prev/');const n0=errs.length;
   const r=await Q.p.evaluate(()=>{showTab('battle');S.gold+=50;save();return {units:S.units.length,gt:JSON.stringify(S.gt)}});
   check(errs.length===n0&&r.units===1&&/"e":23/.test(r.gt||''),'the previous release opens a save with Gauntlet records, keeps them and saves without errors');
   await Q.p.goto(`http://127.0.0.1:${PORT}/`);await Q.p.waitForTimeout(1300);
   const r2=await Q.p.evaluate(()=>({gold:S.gold,best:S.gt.best,ms:S.gt.ms,n:S.gt.rec.e.length+S.gt.rec.b.length,start:gtStartNow()}));
   check(r2.gold>=1049&&r2.best.e===23&&r2.best.b===4&&r2.ms.e===2&&r2.ms.b===1&&r2.n===2&&r2.start===11,'back on the new release the Gauntlet records and milestones are all still there');
   await Q.ctx.close();
 } else console.log('  (no previous release build to check)');
 // Claude-link and CrazyGames builds
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function openGauntlet')&&cl.includes('GAUNTLET47')&&cl.includes('id="gtBtn"'),'Claude-link build has the Gauntlet');
 const gsrc=fs.readFileSync('../src/gauntlet.js','utf8');
 check(cg.includes('function openGauntlet')&&cg.includes('GAUNTLET47')&&!/github\.io|claude\.ai/i.test(gsrc),'CrazyGames build has the Gauntlet, which links nowhere');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL gauntlet: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
