// v4.1 Arena: ghost teams (Easy / Even / Hard) matched to your team, 5 fights a day, points and 7 ranks with rank protection,
// a beaten opponent is replaced, free then paid opponent refresh, weekly reward by the best rank of the week (claim once),
// achievements, real battles (win, defeat, Leave), guards against other modes, ghost skills, a balance simulation,
// old and broken saves, reload, phone and desktop fit, screenshots, patch notes button, CrazyGames build.
// The clock is shifted inside the page (Date only), so this test works on any real date.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
// .vx/.pop are short-lived battle effects inside the field, which clips them (overflow:hidden); they never widen the page
const over=p=>p.evaluate(()=>{let w=0;for(const e of document.querySelectorAll('#v-battle *,#sheet *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&!e.closest('.bintro,.vx,.pop')&&r.right>innerWidth+1)w=Math.max(w,r.right-innerWidth)}return Math.max(w,document.documentElement.scrollWidth-innerWidth)});
const at=(y,m,d,h)=>new Date(y,m,d,h||10,0,0).getTime();
async function player(b,when,opts,init){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  await ctx.addInitScript(t=>{const D=Date,off=t-D.now();class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}}window.Date=FD},when);
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8795/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
async function team(p){await p.evaluate(async()=>{S.gems+=5000;S.speed=4;S.banner='std';await summon(10);for(const u of S.units){u.lv=50}if(!S.team.length)S.team=S.units.slice(0,4).map(u=>u.id);closeModal();startBattle();showTab('battle')})}
const ended=p=>p.waitForFunction(()=>!B||!B.ar,null,{timeout:90000}).then(()=>true).catch(()=>false);
(async()=>{await new Promise(r=>srv.listen(8795,'127.0.0.1',r));
 const b=await chromium.launch();
 const {ctx,p}=await player(b,at(2026,11,15));
 // ---------------- version, data tables ----------------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.ARENA41,n:Object.keys(CODES).length,old:['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ASCEND27','FRIENDS28','GEARUP29','FORGE30','SNOWFALL31','DUNGEON32','BLOODLINE33','LIVELY34','REBORN35','RIFT36','EXPED37','SHARDS38','OMEN39'].every(k=>CODES[k]),notes:NOTES.length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH!=='v4.0'&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=21&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems===150&&ver.code.dice===3,'code ARENA41 gives 150 gems and 3 Stat Dice');
 const s0=await p.evaluate(()=>({ar:JSON.parse(JSON.stringify(S.ar)),btn:!!document.querySelector('#arBtn'),tag:document.querySelector('#arBtn .dgn').textContent,
   ranks:AR_RANKS.map(r=>r.p),rw:AR_RANKS.map(r=>r.rw),ach:(()=>{const i=ACH.findIndex(a=>a.id==='ar1');return i>0&&ACH.slice(i,i+3).map(a=>a.id).join()==='ar1,ar2,ar3'})()}));
 check(s0.ar&&s0.ar.pts===1000&&s0.ar.pend===-1&&s0.btn&&s0.tag==='NEW','a new save starts at 1000 points and the Battle tab has an Arena button marked NEW');
 check(s0.ranks.length===7&&s0.ranks.every((v,i)=>i===0||v>s0.ranks[i-1]),'7 ranks with rising thresholds');
 check(s0.rw.every((r,i)=>i===0||r.gems>s0.rw[i-1].gems)&&s0.rw.every(r=>r.gems<=400&&(r.ticket||0)<=2),'weekly rewards rise with rank and stay modest (at most 400 gems, 2 tickets)');
 check(s0.ach,'three Arena achievements are appended together');
 // ---------------- the window ----------------
 await team(p);
 await p.click('#arBtn');await p.waitForTimeout(300);
 const w=await p.evaluate(()=>({h:document.querySelector('#sheet h2').textContent,opp:document.querySelectorAll('.aropp').length,heroes:[...document.querySelectorAll('.aropp')].map(o=>o.querySelectorAll('.arh').length),diff:[...document.querySelectorAll('.ardiff')].map(e=>e.textContent).join(),fight:[...document.querySelectorAll('[data-arf]')].every(x=>!x.disabled),ranks:document.querySelectorAll('.arrk').length,tag:document.querySelector('#arBtn .dgn').textContent,seen:S.st.arSeen,
   ok:S.ar.opp.every(o=>o.h.every(c=>CH[c]&&!CH[c].ev&&!CH[c].td)&&new Set(o.h).size===o.h.length)}));
 check(w.h==='Arena'&&w.opp===3&&w.heroes.join()==='4,4,4'&&w.diff==='Easy,Even,Hard'&&w.fight&&w.ranks===7,'the Arena window shows 3 opponents (Easy, Even, Hard) with 4 heroes each, Fight buttons and the 7 ranks');
 check(w.ok,'ghost teams use normal summon heroes only, no repeats in a team');
 check(w.seen===1&&w.tag==='5','after opening, the NEW tag becomes the fights left (5)');
 await p.screenshot({path:'arena_desktop.png'});
 // ---------------- a real win ----------------
 const g0=await p.evaluate(()=>({gems:S.gems,gold:S.gold,seed:S.ar.opp[0].s}));
 await p.click('[data-arf="0"]');await p.waitForTimeout(500);
 const inA=await p.evaluate(()=>({ar:!!(B&&B.ar),ey:document.querySelector('#sbEy').textContent,leave:!!document.querySelector('#arLeave'),en:B.en.length,gh:document.querySelectorAll('#enemies .ftr.ghost .ghf img').length,
   imgs:[...document.querySelectorAll('#enemies .ftr.ghost .ghf img')].every(i=>/^data:image\/svg/.test(i.src)&&i.getBoundingClientRect().width>20),hc:B.en.every(e=>CH[e.hc]&&e.gh===CH[e.hc].role&&e.el===CH[e.hc].el)}));
 check(inA.ar&&/Arena/.test(inA.ey)&&inA.leave,'in the Arena the stage bar shows the Arena and a Leave button');
 console.log('  ghost',JSON.stringify(inA));check(inA.en===4&&inA.gh===4&&inA.imgs&&inA.hc,'the ghost team is 4 real heroes, drawn with their hero art, with their own element and role');
 const guard=await p.evaluate(()=>{document.querySelector('#trBtn').click();const t=document.querySelector('#modal').hidden;document.querySelector('#mapBtn').click();const m=document.querySelector('#modal').hidden;document.querySelector('#dgBtn').click();const d=document.querySelector('#modal').hidden;document.querySelector('#rfBtn').click();const r=document.querySelector('#modal').hidden;startWB();startDungeon();return {t,m,d,r,wb:!B.wb,dg:!B.dg,still:!!B.ar}});
 check(guard.t&&guard.m&&guard.d&&guard.r&&guard.wb&&guard.dg&&guard.still,'Trial Tower, Stages, Dungeon, Rift and World Boss wait until the Arena fight is finished');
 await p.screenshot({path:'arena_battle_desktop.png'});
 await p.evaluate(()=>{for(const a of B.al){a.d*=40;a.max*=20;a.hp=a.max}});
 check(await ended(p),'a real Arena battle against the Easy opponent finishes');
 const a1=await p.evaluate(()=>({a:JSON.parse(JSON.stringify(S.ar)),gems:S.gems,gold:S.gold,modal:document.querySelector('#sheet').textContent,campaign:!!B&&!B.ar,wins:S.st.arWins,ach:achVal('arWins')}));
 check(a1.a.used===1&&a1.a.wins===1&&a1.a.fights===1&&a1.a.pts>1000&&a1.a.pts<=1012&&a1.a.top===a1.a.pts,`the win uses a fight and adds points (${a1.a.pts})`);
 // v5.8: the campaign battle resumes after the Arena fight and may drop a few gems before this reads them (seen under load);
 // 8 to 15 still catches a missing or doubled payout
 check(a1.gems-g0.gems>=8&&a1.gems-g0.gems<16&&a1.gold>g0.gold,`the win pays 8 gems and some gold (+${a1.gems-g0.gems} gems, +${a1.gold-g0.gold} gold)`);
 check(!a1.a.opp.some(o=>o.s===g0.seed)&&a1.a.opp.length===3&&a1.a.opp[0].d===0,'the beaten opponent is replaced by a new Easy one');
 check(/Victory/.test(a1.modal)&&a1.campaign&&a1.wins===1&&a1.ach===1&&a1.a.log.length===1&&a1.a.log[0].w,'the result window shows, the campaign comes back, the win is logged and counts for achievements');
 // ---------------- a defeat ----------------
 await p.evaluate(()=>{closeModal();startArena(1)});await p.waitForTimeout(300);
 await p.evaluate(()=>{for(const a of B.al){a.hp=0;a.alive=false}});check(await ended(p),'a lost fight ends');
 const df=await p.evaluate(()=>({a:JSON.parse(JSON.stringify(S.ar)),modal:document.querySelector('#sheet').textContent}));
 check(df.a.used===2&&df.a.pts===a1.a.pts-5&&df.a.top===a1.a.pts&&/Defeat/.test(df.modal)&&df.a.log[0].w===false&&df.a.log[0].p===-5,'a defeat uses a fight and takes 5 points (Even)');
 // ---------------- rank protection ----------------
 const rp=await p.evaluate(()=>{closeModal();S.ar.pts=1152;S.ar.top=1160;const B0=B;B=newArena(teamUnits(),S.ar.opp[0]);campB=B0;arEnd(false);const r={pts:S.ar.pts,rank:arRank(S.ar.pts)};closeModal();
   S.ar.pts=1150;const B1=B;B=newArena(teamUnits(),S.ar.opp[0]);campB=B1;arEnd(false);r.pts2=S.ar.pts;closeModal();return r});
 check(rp.pts===1150&&rp.rank===1&&rp.pts2===1150,'rank protection: a loss never drops below the floor of your best rank (Silver stays Silver)');
 // ---------------- Leave ----------------
 await p.evaluate(()=>{startArena(0)});await p.waitForTimeout(300);await p.click('#arLeave');await p.waitForTimeout(200);
 check(await p.evaluate(()=>!!B&&!B.ar&&S.ar.used===4),'Leave goes back to the campaign without using a fight');
 // ---------------- ghost skills ----------------
 const sk=await p.evaluate(()=>{const BB=newArena(teamUnits(),{n:'Test',h:CH.filter(c=>!c.ev&&!c.td).reduce((o,c)=>{if(!o.some(x=>CH[x].role===c.role))o.push(c.id);return o},[]).slice(0,4),d:1,s:5});for(const a of BB.al){a.max*=50;a.hp=a.max;a.d*=.01}
   const txt=new Set();for(let t=0;t<30&&BB.phase==='fight';t+=.05){step(BB,.05);for(const x of BB.ev)if(x.k==='mech')txt.add(x.txt);BB.ev.length=0}return [...txt]});
 check(sk.length>=3&&sk.every(t=>['Guard','Strike','Snipe','Blast','Mend'].includes(t)),`ghosts use their role skills (${sk.join(', ')})`);
 // ---------------- balance ----------------
 const bal=await p.evaluate(()=>{const w=[0,0,0],N=30;for(let n=0;n<N;n++){S.ar.opp=[];arFill();for(let d=0;d<3;d++){const BB=newArena(teamUnits(),S.ar.opp[d]);BB.noev=true;for(let t=0;t<180&&BB.phase==='fight';t+=.05)step(BB,.05);if(BB.phase==='clear')w[d]++}}S.ar.opp=[];arFill();return w.map(x=>Math.round(x/N*100))});
 check(bal[0]>=70&&bal[0]+10>=bal[1]&&bal[1]+10>=bal[2],`difficulty works: Easy ${bal[0]}%, Even ${bal[1]}%, Hard ${bal[2]}% wins in simulated fights`);
 // ---------------- the last fight, then none ----------------
 await p.evaluate(()=>{startArena(0)});await p.waitForTimeout(200);await p.evaluate(()=>{for(const a of B.al){a.d*=40;a.max*=20;a.hp=a.max}});await ended(p);
 const lim=await p.evaluate(()=>{closeModal();const r={used:S.ar.used};openArena();r.dis=[...document.querySelectorAll('[data-arf]')].every(x=>x.disabled);closeModal();startArena(0);r.started=!!(B&&B.ar);
   const g=S.gems,pt=S.ar.pts,B0=B;B=newArena(teamUnits(),S.ar.opp[0]);campB=B0;arEnd(true);closeModal();r.paid=S.gems-g;r.dp=S.ar.pts-pt;r.used2=S.ar.used;return r});
 check(lim.used===5&&lim.dis&&!lim.started&&lim.paid===0&&lim.dp===0&&lim.used2===5,'after 5 fights the Fight buttons are off and nothing more is paid that day');
 // ---------------- opponent refresh ----------------
 const rr=await p.evaluate(()=>{S.ar.rr=0;const s0=S.ar.opp.map(o=>o.s).join(),g=S.gems;arReroll();const s1=S.ar.opp.map(o=>o.s).join(),g1=S.gems;arReroll();return {changed:s0!==s1,free:g1===g,paid:g1-S.gems,n:S.ar.opp.length,d:S.ar.opp.map(o=>o.d).join()}});
 check(rr.changed&&rr.free&&rr.paid===20&&rr.n===3&&rr.d==='0,1,2','New opponents is free once a day, then costs 20 gems');
 await p.evaluate(()=>closeModal());
 // ---------------- new day, new week ----------------
 const nd=await p.evaluate(()=>{const pts=S.ar.pts,s=S.ar.opp.map(o=>o.s).join();S.ar.day='2000-01-01';const a=arState();return {used:a.used,rr:a.rr,same:a.pts===pts,newOpp:a.opp.map(o=>o.s).join()!==s}});
 check(nd.used===0&&nd.rr===0&&nd.same&&nd.newOpp,'a new day resets fights, the free refresh and opponents; points are kept');
 const wk=await p.evaluate(()=>{S.ar.wkN=4;S.ar.wkTop=1320;S.ar.wk=wbWeek()-1;const a=arState();const r={pend:a.pend,wkN:a.wkN};arButton();r.tag=document.querySelector('#arBtn .dgn').textContent;
   const g=S.gems,d=S.items.dice||0,o=S.items.orb||0;arClaim();arClaim();r.gems=S.gems-g;r.dice=(S.items.dice||0)-d;r.orb=(S.items.orb||0)-o;r.after=S.ar.pend;closeModal();
   S.ar.wkN=0;S.ar.wk=wbWeek()-1;arState();r.none=S.ar.pend===-1;return r});
 check(wk.pend===2&&wk.wkN===0&&wk.tag==='!','when the week ends, the best rank of that week (Gold) waits as a reward and the Arena button shows !');
 check(wk.gems===150&&wk.dice===2&&wk.orb===1&&wk.after===-1,'the Gold weekly reward pays 150 gems, 2 dice and an orb, only once');
 check(wk.none,'a week with no Arena fights gives no reward');
 // ---------------- reload keeps everything ----------------
 await p.evaluate(()=>{S.ar.pts=1234;S.ar.used=3;S.ar.top=1300;save()});await p.reload();await p.waitForTimeout(1300);
 const rl=await p.evaluate(()=>({pts:S.ar.pts,used:S.ar.used,top:S.ar.top,log:S.ar.log.length,opp:S.ar.opp.length}));
 check(rl.pts===1234&&rl.used===3&&rl.top===1300&&rl.log>=3&&rl.opp===3,'after a reload the points, fights used, best and log are kept');
 await ctx.close();
 // ---------------- old v4.0 save without Arena data, and broken Arena data ----------------
 for(const [label,ar] of [['an old v4.0 save',undefined],['broken Arena data',{pts:-50,top:'x',day:7,used:99,rr:-1,seq:'q',opp:[{n:'Bad',h:[99999,-1],d:1,s:1},{n:5},{n:'Ok',h:[1,2,3,4],d:7,s:2},'junk'],wk:'a',wkTop:null,wkN:-3,pend:99,wins:-2,fights:'z',log:[{n:'x',w:1,d:9,p:'a'},null]}]]){
   const init={fn:a=>{const s={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,units:[{id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v4.0'};if(a)s.ar=a;localStorage.setItem('hollowgate-v3',JSON.stringify(s))},arg:ar};
   const Q=await player(b,at(2026,11,16),null,init);
   const r=await Q.p.evaluate(()=>({gold:S.gold,gems:S.gems,units:S.units.length,ar:JSON.parse(JSON.stringify(S.ar)),heroesOk:S.ar.opp.every(o=>o.h.every(c=>CH[c])),ok:(openArena(),document.querySelectorAll('.aropp').length)}));
   const a=r.ar;
   check(r.gold===1234&&r.gems>=5678&&r.units===1,`${label} keeps its gold, gems and heroes`);
   check(a&&a.pts>=0&&a.top>=a.pts&&a.used>=0&&a.used<=5&&a.pend>=-1&&a.pend<=6&&a.wins>=0&&a.fights>=a.wins&&a.opp.length===3&&r.heroesOk&&a.log.every(x=>typeof x.p==='number'&&[0,1,2].includes(x.d))&&r.ok===3,`${label} gets clean Arena data and the window opens`);
   await Q.ctx.close();
 }
 // ---------------- phone (iPhone 13) ----------------
 {const P=await player(b,at(2026,11,15,19),{...devices['iPhone 13']});const pp=P.p;
  await team(pp);await pp.evaluate(()=>{S.ar.pend=3;S.ar.log=[{n:'Kestrelfang42',w:true,d:2,p:28},{n:'Gloomheart',w:false,d:1,p:-5}];showTab('battle')});await pp.waitForTimeout(300);
  let ov=await over(pp);check(ov<=1,`Battle tab with the Arena button fits an iPhone 13 (overflow ${ov}px)`);
  await pp.screenshot({path:'arena_battletab_phone.png'});
  await pp.evaluate(()=>openArena());await pp.waitForTimeout(300);ov=await over(pp);
  check(ov<=1,`the Arena window fits the phone (overflow ${ov}px)`);
  await pp.screenshot({path:'arena_phone.png'});await pp.screenshot({path:'arena_phone_full.png',fullPage:true});
  await pp.evaluate(()=>{startArena(2)});await pp.waitForTimeout(600);ov=await over(pp);
  check(ov<=1,`the Arena fight fits the phone (overflow ${ov}px)`);await pp.screenshot({path:'arena_battle_phone.png'});
  await pp.evaluate(()=>{for(const a of B.al){a.d*=40;a.max*=20;a.hp=a.max}});await ended(pp);await pp.waitForTimeout(300);ov=await over(pp);
  check(ov<=1,`the result window fits the phone (overflow ${ov}px)`);await pp.screenshot({path:'arena_result_phone.png'});
  await P.ctx.close();}
 // patch notes button opens the Arena
 {const {ctx,p}=await player(b,at(2026,11,15));const pn=await p.evaluate(()=>{S.patch='v4.0';patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();return ok&&tab===PATCH_GO[1]&&(PATCH_GO[2]!=='arena'||document.querySelector('#sheet h2').textContent==='Arena')});
  check(pn,'the patch notes button goes to the right place');await ctx.close();}
 // CrazyGames build has the Arena
 const cg=fs.readFileSync('../dist/crazygames/index.html','utf8');check(cg.includes('function openArena')&&cg.includes('id="arBtn"'),'CrazyGames build has the Arena');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL arena: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
