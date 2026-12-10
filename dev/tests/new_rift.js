// v3.6 Hollow Rift: roguelike runs (rift.js).
// Save defaults/repair, keys, map rules, rooms (fight/elite/shrine/spring/chest/mystery/boss), HP carry-over, relics
// applied in fights, leaving a fight, defeat, boss clear and tier unlock, Rift Shop, other modes blocked, phone fit.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
async function open(ctx){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8782/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;S.set.cut=false;closeModal();
    S.team=[];for(const r of [3,4,4,5]){const ci=CH.findIndex((c,i)=>c.r===r&&!c.td&&!S.units.some(u=>u.c===i));const u=mkUnit(ci,S.uid++);u.lv=30;S.units.push(u);S.team.push(u.id)}save();showTab('battle')});return p}
const fight=p=>p.evaluate(()=>{let n=0;while(B&&B.rift&&B.phase==='fight'&&n<30000){step(B,.05);flush();n++}const ph=B&&B.phase;if(B&&B.rift){if(ph==='clear')riftEnd(true);else if(ph==='defeat')riftEnd(false)}return ph});
(async()=>{await new Promise(r=>srv.listen(8782,'127.0.0.1',r));const b=await chromium.launch();
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx);
 // ---- save ----
 const sv=await p.evaluate(()=>{const o=JSON.parse(JSON.stringify(S));delete o.rift;const a=fix(merge(defaults(),o));
   const bad=JSON.parse(JSON.stringify(S));bad.rift={keys:99,best:-4,run:{map:['xx'],r:'a'},bought:5};const c=fix(merge(defaults(),bad));window.__c=c.rift;
   const g=JSON.parse(JSON.stringify(S));g.rift.run={t:3,seed:5,map:riftMap(5),r:2,x:1,team:[S.team[0]],hp:{[S.team[0]]:2,x:'y'},relics:['ember','nope'],shards:-5,done:[],offer:null,ev:null};const d=fix(merge(defaults(),g));
   return {def:a.rift&&a.rift.keys===RIFT_KEYS&&a.rift.run===null&&a.units.length===S.units.length,bad:c.rift.keys===9&&c.rift.best===0&&c.rift.run===null&&typeof c.rift.bought==='object',
     good:!!d.rift.run&&d.rift.run.relics.join()==='ember'&&d.rift.run.shards===0&&d.rift.run.hp[S.team[0]]===1}});
 check(sv.def,'older saves get a Rift with 2 keys and no run');check(sv.bad,'broken Rift data is repaired (keys capped at 9, bad run dropped)');check(sv.good,'a saved run keeps its valid parts (unknown relics dropped, HP clamped)');
 // ---- map rules ----
 const mp=await p.evaluate(()=>{let bad=[];for(let s=1;s<=300;s++){const m=riftMap(s*7919);if(m.length!==RIFT_ROWS+1)bad.push('rows');if(m[RIFT_ROWS]!=='-b-')bad.push('boss');if(!/^[f-]+$/.test(m[0]))bad.push('row0');
     for(let r=0;r<RIFT_ROWS;r++){if(m[r][1]==='-')bad.push('mid '+r);}if(!m[3].includes('s')&&!m[4].includes('s'))bad.push('shrine');if(!m.some(x=>x.includes('e')))bad.push('elite')}return bad.slice(0,5)});
 check(!mp.length,'300 maps: 8 rows plus the boss, fights first, the middle lane always open, a shrine at rows 4-5 and an elite'+(mp.length?': '+mp.join(','):''));
 // ---- intro and start ----
 await p.click('#rfBtn');await p.waitForTimeout(150);
 const intro=await p.evaluate(()=>({t:document.querySelector('#sheet').textContent,go:!document.querySelector('#rfGo').disabled,opts:document.querySelectorAll('#rfT option').length,rec:/recommended/.test(document.querySelector('#rfT').textContent)}));
 check(/Hollow Rift/.test(intro.t)&&intro.go&&intro.opts>=1&&intro.rec,`the Rift button opens the Rift with a tier picker (${intro.opts} tiers, one recommended)`);
 await p.screenshot({path:'shots/rift_intro_desktop.png'});
 await p.click('#rfGo');await p.waitForTimeout(150);
 const st=await p.evaluate(()=>({keys:S.rift.keys,run:!!S.rift.run,next:document.querySelectorAll('#sheet [data-rf]').length,nodes:document.querySelectorAll('#sheet .rfn').length,team:S.rift.run.team.length}));
 check(st.keys===1&&st.run&&st.next>=1&&st.nodes>=17&&st.team===4,`entering uses a key and shows the map (${st.nodes} rooms, ${st.next} to pick)`);
 await p.screenshot({path:'shots/rift_map_desktop.png'});
 // ---- a fight, leaving it, finishing it ----
 const f0=await p.evaluate(()=>{const run=S.rift.run;run.map[0]='fff';const [r,x]=riftNext(run)[0];document.querySelector(`#sheet [data-rf="${r},${x}"]`).click();return {rift:!!(B&&B.rift),bar:document.querySelector('#sbEy').textContent,tab}});
 check(f0.rift&&/Hollow Rift/.test(f0.bar)&&f0.tab==='battle','a Fight room starts a Rift battle on the Battle tab');
 const blocked=await p.evaluate(()=>{const w=document.querySelector('#toasts');document.querySelector('#dgBtn').click();return /Rift fight/.test(w.textContent)&&!(B&&B.dg)});
 check(blocked,'other modes wait while a Rift fight runs');
 const lv=await p.evaluate(()=>{for(let i=0;i<40;i++){step(B,.05);flush()}const a=B.al[0];a.hp=a.max*.4;document.querySelector('#rfLeave').click();return {back:!(B&&B.rift),hp:S.rift.run.hp[a.uid],r:S.rift.run.r,modal:!document.querySelector('#modal').hidden}});
 check(lv.back&&Math.abs(lv.hp-.4)<.02&&lv.r===-1&&lv.modal,'Leave returns to the campaign; the hero keeps its wounds (40%) and the room stays open');
 const in0=await p.evaluate(()=>{const [r,x]=riftNext(S.rift.run)[0];riftEnter(r,x);const a=B.al.find(a=>a.uid===S.rift.run.team[0]);return a.hp/a.max});
 check(Math.abs(in0-.4)<.02,'the wounded hero starts the next fight at 40% HP');
 const mid=await p.evaluate(()=>{for(let i=0;i<20;i++){step(B,.05);flush()}const a=B.al.find(a=>a.uid===S.rift.run.team[0]);a.hp=a.max*.33;for(const x of B.al){x.ls=0;x.gls=0;x.tls=0}return 1});
 const ph=await fight(p);
 const w1=await p.evaluate(()=>({r:S.rift.run.r,sh:S.rift.run.shards,hp:S.rift.run.hp[S.rift.run.team[0]]}));
 check(ph==='clear'&&w1.r===0&&w1.sh>0,`winning clears the room and gives Rift Shards (+${w1.sh})`);
 check(w1.hp<1-1e-6&&w1.hp>0,'HP after a fight carries over to the run ('+(w1.hp*100).toFixed(0)+'%)');
 // ---- rooms ----
 const rooms=await p.evaluate(()=>{const run=S.rift.run;const out={};
   run.map[1]='hcs';run.x=1;run.hp[run.team[1]]=0;run.hp[run.team[2]]=.2;riftEnter(1,0);out.spring=run.hp[run.team[1]]===.3&&Math.abs(run.hp[run.team[2]]-.7)<1e-9;
   run.map[2]='-c-';const sh0=run.shards,g0=S.gold;riftEnter(2,1);out.chest=run.shards>sh0&&S.gold>g0;
   run.map[3]='-s-';riftEnter(3,1);out.offer=!!run.offer&&run.offer.ids.length===3&&!!document.querySelector('#sheet [data-take]');
   const id=run.offer.ids[0];document.querySelector(`#sheet [data-take="${id}"]`).click();out.took=run.relics.includes(id)&&!run.offer;
   run.map[4]='-m-';riftEnter(4,1);out.ev=!!run.ev&&!!document.querySelector('#sheet [data-evc]');
   const evs={};for(const e of ['altar','gamble','stash','light']){run.ev=e;const before=JSON.stringify([run.relics,run.shards,run.hp]);riftEvent(1);evs[e]=before!==JSON.stringify([run.relics,run.shards,run.hp])||!!run.offer;if(run.offer){run.offer=null}}
   out.events=Object.values(evs).every(Boolean);out.evs=evs;return out});
 check(rooms.spring,'a Spring heals 50% and wakes fallen heroes at 30%');check(rooms.chest,'a Chest gives Rift Shards and gold');
 check(rooms.offer&&rooms.took,'a Shrine offers 3 relics and you take one');check(rooms.ev&&rooms.events,'every Mystery choice does something '+JSON.stringify(rooms.evs));
 // v3.9: merchant, new mysteries, weekly omen
 const v39=await p.evaluate(()=>{const run=S.rift.run;const out={};run.offer=null;run.ev=null;run.shards=500;
   run.map[5]='-v-';run.r=4;run.x=1;riftEnter(5,1);out.shop=!!run.shop&&run.shop.items.length===3&&!!document.querySelector('#sheet [data-mbuy]');
   const it=run.shop.items[0];const sh=run.shards;document.querySelector(`#sheet [data-mbuy="${it.id}"]`).click();out.bought=run.relics.includes(it.id)&&run.shards===sh-it.p;
   const u=riftTeam(run)[0];run.hp[u.id]=.3;document.querySelector('#sheet [data-mbuy="heal"]').click();out.heal=Math.abs(run.hp[u.id]-.7)<1e-9&&run.shop.healed;
   const blocked=(()=>{const n=document.querySelector('#sheet [data-rf]');if(!n)return true;n.click();return run.r===5})();out.blocked=blocked;
   document.querySelector('#rfMDone').click();out.done=run.shop===null;
   run.ev='fountain';const s0=run.shards;riftEvent(1);out.fountain=run.shards===s0-20;run.offer=null;
   const al=riftAlive(run).length;run.ev='statue';riftEvent(1);out.statue=riftAlive(run).length===al-1&&!!run.offer;run.offer=null;
   for(const u2 of riftTeam(run))run.hp[u2.id]=1;
   out.omens=RIFT_OMENS.length===4&&!!riftOmenNow()&&RIFT_OMENS.some(o=>o.k===run.omen);
   const save0=run.omen;run.omen='iron';const units=riftTeam(run);const B1=newRiftBattle(units,run,5,1,'f');run.omen=null;const B2=newRiftBattle(units,run,5,1,'f');run.omen=save0;
   out.iron=Math.abs(B1.en[0].max/B2.en[0].max-1.3)<.01;
   run.omen='blood';out.blood=(riftFx(run).shards||0)>=40;run.omen=save0;
   const m=riftMap(77,'gild').join('').split('').filter(c=>c==='c').length,m2=riftMap(77,'').join('').split('').filter(c=>c==='c').length;out.gild=m>=m2;
   const bad=JSON.parse(JSON.stringify(S));bad.rift.run.omen='nope';bad.rift.run.shop={items:[{id:'zzz',p:3}],heal:5};bad.rift.run.ev='weird';const f=fix(merge(defaults(),bad));out.fix=f.rift.run.omen===undefined&&f.rift.run.shop===null&&f.rift.run.ev===null;
   return out});
 check(v39.shop&&v39.bought&&v39.heal&&v39.blocked&&v39.done,'the Rift Merchant sells relics and a heal for the shards found on the run '+JSON.stringify(v39));
 check(v39.fountain&&v39.statue,'the wishing fountain and the hungry statue work');
 check(v39.omens&&v39.iron&&v39.blood&&v39.gild,'the weekly omen is stored on the run and changes enemies, shards and chests');
 check(v39.fix,'a saved run with an unknown omen, shop or event is repaired');
 // relics change the fight
 const rel=await p.evaluate(()=>{const run=S.rift.run;run.relics=['ember','stone','ward'];const units=riftTeam(run);run.hp=Object.fromEntries(units.map(u=>[u.id,1]));
   const B0=newBattle(units,{st:1,w:1}),B1=newRiftBattle(units,run,5,1,'f');const a0=B0.al[0],a1=B1.al[0];
   run.relics=[];return {d:a1.d/a0.d,h:a1.max/a0.max,sh:a1.shield/a1.max}});
 check(Math.abs(rel.d-1.2)<.01&&Math.abs(rel.h-1.25)<.01&&Math.abs(rel.sh-.2)<.01,`relics apply in fights (damage x${rel.d.toFixed(2)}, HP x${rel.h.toFixed(2)}, shield ${Math.round(rel.sh*100)}%)`);
 const dead=await p.evaluate(()=>{const run=S.rift.run,units=riftTeam(run);run.hp[units[0].id]=0;const B1=newRiftBattle(units,run,5,1,'f');run.hp[units[0].id]=1;return !B1.al[0].alive&&B1.al[1].alive});
 check(dead,'fallen heroes stay down in the next fight');
 // elite drops a relic
 const el=await p.evaluate(()=>{const run=S.rift.run;run.map[5]='-e-';run.r=4;run.x=1;riftEnter(5,1);return !!(B&&B.rift&&B.rift.k==='e')});await fight(p);
 const el2=await p.evaluate(()=>({offer:!!S.rift.run&&!!S.rift.run.offer,why:S.rift.run&&S.rift.run.offer&&S.rift.run.offer.why}));
 check(el&&el2.offer&&el2.why==='elite','beating an Elite offers a relic');
 // boss: clear the run and unlock the next tier
 const bs=await p.evaluate(()=>{const run=S.rift.run;run.offer=null;run.r=RIFT_ROWS-1;run.x=1;const best=S.rift.best,t=run.t,sh=S.items.rshard||0;riftEnter(RIFT_ROWS,1);return {boss:!!(B&&B.rift&&B.rift.k==='b'),best,t,sh}});
 const bph=await fight(p);
 const be=await p.evaluate(()=>({run:S.rift.run,best:S.rift.best,clears:S.rift.clears,sh:S.items.rshard||0,txt:document.querySelector('#sheet').textContent}));
 check(bs.boss&&bph==='clear'&&be.run===null&&be.best===Math.max(bs.best,bs.t)&&be.clears===1&&be.sh>bs.sh&&/Rift Lord defeated/.test(be.txt),'beating the Rift Lord ends the run, pays out shards and rewards, and opens the next tier');
 // defeat
 const df=await p.evaluate(()=>{closeModal();S.rift.keys=2;riftStart(1);const run=S.rift.run;const k0=S.rift.keys;run.map[0]='fff';riftEnter(0,0);window.__dfdbg={rift:!!(B&&B.rift),run:!!run};/* the engine's own wipe detection is tested elsewhere; this checks the Rift's handling of a loss */for(const a of B.al){a.hp=0;a.alive=false}B.phase='defeat';return k0});
 const dph=await fight(p);
 const dfe=await p.evaluate(()=>({run:S.rift.run,txt:document.querySelector('#sheet').textContent,campaign:!(B&&B.rift)}));
 check(dph==='defeat'&&dfe.run===null&&/Your team fell/.test(dfe.txt)&&dfe.campaign,'losing a fight ends the run and goes back to the campaign ('+dph+' '+JSON.stringify(await p.evaluate(()=>window.__dfdbg))+')');
 // abandon
 const ab=await p.evaluate(()=>{S.rift.keys=2;riftStart(1);S.rift.run.shards=7;const s0=S.items.rshard||0;riftAbandon();return {run:S.rift.run,got:(S.items.rshard||0)-s0}});
 check(ab.run===null&&ab.got===7,'leaving a run keeps the shards found');
 // keys refill
 const ky=await p.evaluate(()=>{S.rift.keys=3;S.rift.day='2000-01-01';riftState();const a=S.rift.keys;S.rift.keys=0;S.rift.day='2000-01-01';riftState();return [a,S.rift.keys]});
 check(ky[0]===4&&ky[1]===2,`keys refill by 2 a day and stack up to 4 (${ky.join(', ')})`);
 const kc=await p.evaluate(()=>{S.rift.keys=4;grant({riftkey:2});const a=S.rift.keys;S.rift.day='2000-01-01';riftState();const b=S.rift.keys;S.rift.keys=2;return [a,b]});
 check(kc[0]===6&&kc[1]===6,'code keys can go above 4, and a new day never takes keys away ('+kc.join(', ')+')');
 // shop
 const sp=await p.evaluate(()=>{S.items.rshard=1000;const o0=S.items.orb||0,g0=S.gear.length;openRiftShop();document.querySelector('[data-rbuy="orb"]').click();document.querySelector('[data-rbuy="gear"]').click();
   const w=JSON.parse(JSON.stringify(S.rift.bought));for(let i=0;i<12;i++){const b=document.querySelector('[data-rbuy="ticket"]');if(b&&!b.disabled)b.click()}
   return {orb:(S.items.orb||0)-o0,gear:S.gear.length-g0,sh:S.items.rshard,t:S.rift.bought.ticket,dis:document.querySelector('[data-rbuy="ticket"]').disabled}});
 check(sp.orb===1&&sp.gear===1&&sp.t===10&&sp.dis&&sp.sh===1000-30-80-500,'the Rift Shop sells items for shards with weekly limits '+JSON.stringify(sp));
 const wk=await p.evaluate(()=>{S.rift.wk=-5;riftState();return Object.keys(S.rift.bought).length});check(wk===0,'shop stock refills every week');
 // v3.8 Rift heroes
 const rh=await p.evaluate(()=>{const ids=CH.map((c,i)=>i).filter(i=>CH[i].ev==='rift');const inPool=RAR.some((_,r)=>byRarity(r).some(i=>ids.includes(i)));
   S.items.rshard=600;S.rift.bought={};const n0=S.units.length;openRiftShop();const btn=document.querySelector('[data-rbuy="h_sable"]');btn.click();const got=S.units.length===n0+1&&CH[S.units[S.units.length-1].c].n==='Sable, Riftwalker';
   const again=document.querySelector('[data-rbuy="h_sable"]').disabled;S.items.rshard=5000;const st=S.storage;S.storage=S.units.length;document.querySelector('[data-rbuy="h_lumen"]').click();const full=S.units.length===n0+1&&S.items.rshard===5000;S.storage=st;closeModal();
   return {n:ids.length,inPool,got,again,full,seen:!!S.seen[ids[0]]}});
 check(rh.n===3&&!rh.inPool,'3 Rift heroes exist and never appear in summons');
 check(rh.got&&rh.again&&rh.seen,'a Rift hero can be bought once a week and joins the roster');
 check(rh.full,'with full storage, buying a Rift hero asks for room and spends nothing');
 const ach=await p.evaluate(()=>{const ids=['rf1','rf2','rf3','ex1','ex2'];return {all:ids.every(id=>ACH.some(a=>a.id===id)),uniq:new Set(ACH.map(a=>a.id)).size===ACH.length,clr:achVal('riftClears')>=1,rel:achVal('riftRelics')>=1,seen:S.st.riftSeen===1,nb:document.querySelector('#rfBtn .dgn').textContent!=='NEW'}});
 check(ach.all&&ach.uniq&&ach.clr&&ach.rel,'Rift and Expedition achievements exist and count Rift clears and relics');
 check(ach.seen&&ach.nb,'the Rift button stops saying NEW once the Rift has been opened');
 // bag
 const bag=await p.evaluate(()=>{showTab('bag');return !!document.querySelector('#v-bag [data-riftshop]')});check(bag,'the Bag shows Rift Shards with a Rift Shop button');
 // team change during a rift fight keeps wounds
 const tc=await p.evaluate(()=>{showTab('battle');S.rift.keys=2;riftStart(1);const run=S.rift.run;run.map[0]='fff';riftEnter(0,1);B.al[1].hp=B.al[1].max*.5;startBattle();return {back:!(B&&B.rift),hp:run.hp[B?S.rift.run.team[1]:0]}});
 check(tc.back&&Math.abs(tc.hp-.5)<.02,'changing the team mid-fight goes back to the campaign and keeps the wounds');
 await ctx.close();
 // ---- phone ----
 ctx=await b.newContext(devices['iPhone 13']);p=await open(ctx);
 const ov=[];await p.click('#rfBtn');await p.waitForTimeout(150);ov.push(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.screenshot({path:'shots/rift_intro_phone.png'});
 await p.click('#rfGo');await p.waitForTimeout(150);ov.push(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.screenshot({path:'shots/rift_map_phone.png',fullPage:true});
 await p.evaluate(()=>{const run=S.rift.run;riftOffer(run,'shrine');openRift('A test message.')});ov.push(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.screenshot({path:'shots/rift_offer_phone.png',fullPage:true});
 await p.evaluate(()=>openRiftShop());ov.push(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 check(ov.every(v=>v<=0),'Rift windows fit a phone '+JSON.stringify(ov));
 const tap=await p.evaluate(()=>{const n=document.querySelector('.rfn.next');if(!n)return 'none';const r=n.getBoundingClientRect();return Math.min(r.width,r.height)});
 await ctx.close();
 await b.close();srv.close();
 if(fails.length)console.log('FAIL rift: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
