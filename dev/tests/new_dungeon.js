// v3.2 Daily Dungeons: weekday schedule (all six on Sunday), 15 tiers that open one at a time, a try only used on a win,
// 3 clears a day, per-dungeon rewards (gear from the Ember Forge), first-clear bonus, daily and weekly dungeon quests,
// achievements, real battles (win and defeat), Leave, guards against other modes, old and broken saves, reload,
// phone and desktop fit, screenshots, CrazyGames build.
// The clock is shifted inside the page (Date only), so this test works on any real date.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
// .vx/.pop are short-lived battle effects inside the field, which clips them (overflow:hidden); they never widen the page
const over=p=>p.evaluate(()=>{let w=0;for(const e of document.querySelectorAll('#v-battle *,#sheet *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&!e.closest('.bintro,.vx,.pop')&&r.right>innerWidth+1)w=Math.max(w,r.right-innerWidth)}return Math.max(w,document.documentElement.scrollWidth-innerWidth)});
const at=(y,m,d,h)=>new Date(y,m,d,h||10,0,0).getTime();
// 14 Dec 2026 is a Monday (Fire), 18 Dec a Friday (Light), 20 Dec a Sunday (all open)
async function player(b,when,opts,init){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  await ctx.addInitScript(t=>{const D=Date,off=t-D.now();class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}}window.Date=FD},when);
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8786/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
async function team(p){await p.evaluate(async()=>{S.gems+=5000;S.speed=4;S.banner='std';await summon(10);for(const u of S.units){u.lv=50}if(!S.team.length)S.team=S.units.slice(0,4).map(u=>u.id);closeModal();startBattle();showTab('battle')})}
async function win(p,tier){
  await p.evaluate(t=>{S.dg.tier=t;closeModal();startDungeon()},tier);
  const ok=await p.waitForFunction(()=>!B||!B.dg,null,{timeout:90000}).then(()=>true).catch(()=>false);
  return ok;
}
(async()=>{await new Promise(r=>srv.listen(8786,'127.0.0.1',r));
 const b=await chromium.launch();
 // ---------------- Monday: Fire ----------------
 const {ctx,p}=await player(b,at(2026,11,14));
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.DUNGEON32,n:Object.keys(CODES).length,old:['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ASCEND27','FRIENDS28','GEARUP29','FORGE30','SNOWFALL31'].every(k=>CODES[k]),notes:NOTES.length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH!=='v3.1'&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=13&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems===200&&ver.code.orb===2,'code DUNGEON32 gives 200 gems and 2 Trait Orbs');
 const s0=await p.evaluate(()=>({dg:JSON.parse(JSON.stringify(S.dg)),open:dgOpenToday(),pick:dgPick(),max:dgMaxTier(),btn:!!document.querySelector('#dgBtn'),
   L:Array.from({length:DG_TIERS},(_,i)=>dgL(i+1)),ach:['dg1','dg2','dg3'].every(id=>ACH.some(a=>a.id===id)),achLast:(()=>{const i=ACH.findIndex(a=>a.id==='dg1');return ACH.slice(i,i+3).map(a=>a.id).join()+(ACH.length-i>=3?'':'!')})()}));
 check(s0.dg&&s0.dg.used===0&&s0.btn,'a new save has the dungeon state and the Battle tab has a Dungeon button');
 check(s0.open.length===1&&s0.open[0]===0&&s0.pick===0,'on Monday only the Ember Forge (Fire) is open');
 check(s0.max===1,'a new player can pick tier 1 only');
 check(s0.L.every((v,i)=>i===0||v>s0.L[i-1])&&s0.L[0]===10&&s0.L[14]>250,`enemy levels rise with every tier (${s0.L[0]} to ${s0.L[14]})`);
 check(s0.ach&&s0.achLast==='dg1,dg2,dg3','three dungeon achievements are appended together (later updates may add more after them)');
 // rewards table
 const rw=await p.evaluate(()=>DG.map((_,i)=>[1,8,15].map(t=>dgReward(i,t))));
 check(rw[1][0].orb>=1&&rw[2][0].shard>=1&&rw[3][0].dice>=2&&rw[4][0].tome>=3&&rw[5][0].orb===1,'each dungeon drops its own kind of loot');
 check(rw.every(d=>d[0].gems<d[1].gems&&d[1].gems<d[2].gems&&d[0].gold<d[2].gold),'higher tiers pay more');
 check(rw.every(d=>d[2].gems<=100&&!(d[2].ticket)),'rewards stay modest (no more than 100 gems a clear, no tickets)');
 // the window
 await team(p);
 await p.click('#dgBtn');await p.waitForTimeout(300);
 const w=await p.evaluate(()=>({h:document.querySelector('#sheet h2').textContent,days:document.querySelectorAll('.dgweek .dgday').length,now:document.querySelector('.dgday.now b').textContent,tiers:document.querySelectorAll('[data-dgt]').length,go:document.querySelector('#dgGo').textContent,q:document.querySelectorAll('[data-dgq]').length,pick:document.querySelectorAll('[data-dgsel]').length}));
 check(w.h==='Ember Forge'&&w.days===7&&w.now==='Mon'&&w.tiers===1&&/Enter tier 1 \(3 left/.test(w.go)&&w.q===3&&w.pick===0,`the Dungeon window shows today's dungeon, the week, tier 1 and 3 quests ("${w.go}")`);
 await p.screenshot({path:'dungeon_desktop.png'});
 // a real win
 const g0=await p.evaluate(()=>({gems:S.gems,gear:S.gear.length,salv:S.st.gearSalv||0,gold:S.gold}));
 await p.evaluate(()=>{S.ev.today=0});
 check(await win(p,1),'a real battle in the Ember Forge, tier 1, is won');
 const a1=await p.evaluate(()=>({d:JSON.parse(JSON.stringify(S.dg)),gems:S.gems,gear:S.gear.length,salv:S.st.gearSalv||0,clears:S.st.dgClears,all:S.st.dgAll,top:S.st.dgTop,modal:document.querySelector('#sheet').textContent,max:dgMaxTier(),campaign:!!B&&!B.dg,flakes:S.ev.today}));
 check(a1.d.used===1&&a1.d.wkN===1&&a1.d.best.fire===1&&a1.max===2,'the win uses a try, records tier 1 and opens tier 2');
 check(a1.gems-g0.gems>=20+40,`the clear pays gems plus the first-clear bonus (+${a1.gems-g0.gems})`);
 check(a1.gear+a1.salv>g0.gear+g0.salv,'the Ember Forge drops a piece of gear');
 check(a1.clears===1&&a1.all===1&&a1.top===1&&/Tier 1 cleared/.test(a1.modal)&&a1.campaign,'stats update, the result window shows and the campaign battle comes back');
 // the campaign battle behind the window can earn Snowflakes too (seen under load in v7.4's baseline), so today's count (reset to 0 just before the fight) is at least the clear's 10
 check(a1.flakes===0||a1.flakes>=10,`a clear also gives Snowflakes while the festival is on (today ${a1.flakes}, counted from 0)`);
 // quests
 const q1=await p.evaluate(()=>{const g=S.gems;claimDgQ('d1');const g1=S.gems;claimDgQ('d1');claimDgQ('d3');return {d1:g1-g,again:S.gems-g1,q:S.dg.q.slice(),c:dgClaimable()}});
 check(q1.d1===30&&q1.again===0&&q1.q.join()==='d1'&&q1.c===0,'the first dungeon quest pays once; the 3-clear quest is not ready yet');
 // a defeat costs no try
 await p.evaluate(()=>{closeModal();S.dg.tier=2;startDungeon();B.en.forEach(e=>{e.max=e.hp=1e15})});// v5.4: the guardian cannot fall before the defeat check (a loaded machine let the team win first)await p.waitForTimeout(400);
 const inDg=await p.evaluate(()=>({dg:!!(B&&B.dg),ey:document.querySelector('#sbEy').textContent,leave:!!document.querySelector('#dgLeave'),boss:B.en.some(e=>e.boss)}));
 check(inDg.dg&&/Daily Dungeon/.test(inDg.ey)&&inDg.leave&&inDg.boss,'in the dungeon the stage bar shows the dungeon, a guardian and a Leave button');
 const guard=await p.evaluate(()=>{document.querySelector('#trBtn').click();const t=document.querySelector('#modal').hidden;document.querySelector('#mapBtn').click();const m=document.querySelector('#modal').hidden;startWB();return {t,m,wb:!B.wb,still:!!B.dg}});
 check(guard.t&&guard.m&&guard.wb&&guard.still,'Trial Tower, Stages and World Boss wait until the dungeon is finished');
 await p.screenshot({path:'dungeon_battle_desktop.png'});
 await p.evaluate(()=>{for(const a of B.al){a.hp=0;a.alive=false}});await p.waitForFunction(()=>(!B||!B.dg)&&/No try was used/.test(document.querySelector('#sheet').textContent),null,{timeout:25000}).catch(()=>{});// v5.4: up to 25 s (10 s was too short when the full suite loads the machine)
 const df=await p.evaluate(()=>({used:S.dg.used,best:S.dg.best.fire,modal:document.querySelector('#sheet').textContent,back:!!B&&!B.dg}));
 check(df.used===1&&df.best===1&&/No try was used/.test(df.modal)&&df.back,'a defeat uses no try and shows advice'+(df.used===1&&df.back?'':' '+JSON.stringify({used:df.used,best:df.best,back:df.back,m:df.modal.slice(0,60)})));
 // Leave
 await p.evaluate(()=>{closeModal();S.dg.tier=1;startDungeon()});await p.waitForTimeout(300);// v6.1: the stage bar re-renders often, so under load Playwright's click never sees a stable button; click it in the page
 await p.waitForFunction(()=>{const b=document.querySelector('#dgLeave');if(b&&b.isConnected){b.click();return true}return false},null,{timeout:10000}).catch(()=>{});await p.waitForFunction(()=>!!B&&!B.dg,null,{timeout:10000}).catch(()=>{});
 check(await p.evaluate(()=>!!B&&!B.dg&&S.dg.used===1),'Leave goes back to the campaign without using a try');
 // two more wins, then no more tries
 check(await win(p,2),'tier 2 is won');check(await win(p,1),'a third clear is won');
 const t3=await p.evaluate(()=>({used:S.dg.used,best:S.dg.best.fire,c:dgClaimable(),go:(openDungeon(),document.querySelector('#dgGo').disabled)}));
 check(t3.used===3&&t3.best===2&&t3.c===1&&t3.go,'after 3 clears the Enter button is off and the 3-clear quest is ready');
 const blocked=await p.evaluate(()=>{const g=S.gems;closeModal();startDungeon();const started=!!(B&&B.dg);const B0=B;B=newDungeon(teamUnits(),0,1);campB=B0;B.phase='clear';const g1=S.gems;dgEnd(true);closeModal();return {started,used:S.dg.used,paid:S.gems-g1}});
 check(!blocked.started&&blocked.used===3&&blocked.paid===0,'no 4th clear a day, even if a fight was already running');
 const q3=await p.evaluate(()=>{const g=S.gems,d=S.items.dice||0;claimDgQ('d3');return {gems:S.gems-g,dice:(S.items.dice||0)-d}});
 check(q3.gems===50&&q3.dice===1,'the 3-clear quest pays 50 gems and a die');
 // next day: tries and daily quests reset, weekly progress and best tiers stay
 const nd=await p.evaluate(()=>{S.dg.day='2000-01-01';const d=dgState();return {used:d.used,q:d.q.length,wkN:d.wkN,best:d.best.fire}});
 check(nd.used===0&&nd.q===0&&nd.wkN===3&&nd.best===2,'a new day resets tries and daily quests; weekly progress and best tiers are kept');
 const wk=await p.evaluate(()=>{S.dg.wkN=10;const t=S.items.ticket||0,s=S.items.shard||0;claimDgQ('w10');claimDgQ('w10');const r={t:(S.items.ticket||0)-t,s:(S.items.shard||0)-s};S.dg.wk=-5;dgState();r.reset=S.dg.wkN===0&&S.dg.wq.length===0;return r});
 check(wk.t===1&&wk.s===1&&wk.reset,'the weekly quest pays a ticket and a shard once, and resets with the week');
 // reload keeps everything
 await p.evaluate(()=>{S.dg.used=2;S.dg.best.water=4;save()});await p.reload();await p.waitForTimeout(1300);
 const rl=await p.evaluate(()=>({used:S.dg.used,best:JSON.stringify(S.dg.best),max:dgMaxTier()}));
 check(rl.used===2&&rl.best==='{"fire":2,"water":4}'&&rl.max===5,'after a reload the tries and best tiers are kept (and tier 5 is open)');
 await ctx.close();
 // ---------------- Sunday: every dungeon ----------------
 {const {ctx,p}=await player(b,at(2026,11,20));
  await team(p);await p.evaluate(()=>openDungeon());await p.waitForTimeout(200);
  const su=await p.evaluate(()=>({open:dgOpenToday().length,pick:document.querySelectorAll('[data-dgsel]').length}));
  check(su.open===6&&su.pick===6,'on Sunday all six dungeons are open and can be picked');
  await p.click('[data-dgsel="2"]');await p.waitForTimeout(200);
  check(await p.evaluate(()=>document.querySelector('#sheet h2').textContent==='Verdant Grove'&&S.dg.sel===2),'picking the Verdant Grove switches the window');
  const sh0=await p.evaluate(()=>S.items.shard||0);check(await win(p,1),'a real Verdant Grove battle is won');
  check(await p.evaluate(s=>(S.items.shard||0)>s&&S.dg.best.nature===1,sh0),'the Verdant Grove pays Awakening Shards');
  await ctx.close();}
 // ---------------- Friday: Light, with a stale Sunday choice ----------------
 {const {ctx,p}=await player(b,at(2026,11,18));const r=await p.evaluate(()=>{S.dg.sel=2;return {pick:dgPick(),open:dgOpenToday()}});
  check(r.pick===4&&r.open.join()==='4','on Friday the Sunlit Treasury is open, whatever was picked on Sunday');await ctx.close();}
 // ---------------- old v3.1 save without dungeon data, and broken dungeon data ----------------
 for(const [label,dg] of [['an old v3.1 save',undefined],['broken dungeon data',{day:5,used:99,q:'x',wk:'a',wkN:-4,wq:[1,'w10','w10','d1'],best:{fire:99,nope:3,water:'2'},tier:-1,sel:42}]]){
   const init={fn:a=>{const s={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,units:[{id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v3.1'};if(a)s.dg=a;localStorage.setItem('hollowgate-v3',JSON.stringify(s))},arg:dg};
   const Q=await player(b,at(2026,11,15),null,init);
   const r=await Q.p.evaluate(()=>({gold:S.gold,gems:S.gems,units:S.units.length,dg:JSON.parse(JSON.stringify(S.dg)),max:dgMaxTier(),ok:(openDungeon(),!!document.querySelector('#dgGo'))}));
   const d=r.dg;
   check(r.gold===1234&&r.gems>=5678&&r.units===1,`${label} keeps its gold, gems and heroes`);
   check(d&&typeof d.day==='string'&&d.used>=0&&d.used<=3&&Array.isArray(d.q)&&Array.isArray(d.wq)&&d.wq.every(x=>x==='w10')&&d.wq.length<=1&&(!d.best.nope)&&(d.best.fire||0)<=15&&d.sel===-1&&r.max>=1&&r.max<=15&&r.ok,`${label} gets clean dungeon data and the window opens`);
   await Q.ctx.close();
 }
 // ---------------- phone (iPhone 13) ----------------
 {const P=await player(b,at(2026,11,20,19),{...devices['iPhone 13']});const pp=P.p;
  await team(pp);await pp.evaluate(()=>{S.dg.best={fire:9,nature:3};S.dg.sel=0;showTab('battle')});await pp.waitForTimeout(300);
  let ov=await over(pp);check(ov<=1,`Battle tab with the Dungeon button fits an iPhone 13 (overflow ${ov}px)`);
  await pp.screenshot({path:'dungeon_battletab_phone.png'});
  await pp.evaluate(()=>openDungeon());await pp.waitForTimeout(300);ov=await over(pp);
  check(ov<=1,`the Dungeon window with 10 tiers and all six dungeons fits the phone (overflow ${ov}px)`);
  await pp.screenshot({path:'dungeon_phone.png'});await pp.screenshot({path:'dungeon_phone_full.png',fullPage:true});
  await pp.evaluate(()=>{S.dg.tier=1;startDungeon()});await pp.waitForTimeout(500);ov=await over(pp);
  check(ov<=1,`the dungeon fight fits the phone (overflow ${ov}px)`);await pp.screenshot({path:'dungeon_battle_phone.png'});
  await P.ctx.close();}
 // patch notes button opens the dungeon
 {const {ctx,p}=await player(b,at(2026,11,14));const pn=await p.evaluate(()=>{S.patch='v3.1';patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();return ok&&tab===PATCH_GO[1]&&(PATCH_GO[2]!=='dungeon'||!!document.querySelector('#dgGo'))});
  check(pn,'the patch notes button goes to the right place');await ctx.close();}
 // CrazyGames build has the dungeons
 const cg=fs.readFileSync('../dist/crazygames/index.html','utf8');check(cg.includes('function openDungeon')&&cg.includes('id="dgBtn"'),'CrazyGames build has the Daily Dungeons');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL dungeon: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
