// v3.0 The Forge (Gear phase 2): gear upgrades, substat rerolls with a keep/take choice, gear sets with 2- and 3-piece
// bonuses, Trial Tower gear drops, save safety (old gear, broken new fields, reloads), phone and desktop fit, screenshots.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
const over=(p,sel)=>p.evaluate(sel=>{let w=0;for(const e of document.querySelectorAll(sel+' *')){const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1)w=Math.max(w,r.right-innerWidth)}return Math.max(w,document.documentElement.scrollWidth-innerWidth)},sel);
fs.mkdirSync('shots',{recursive:true});
(async()=>{await new Promise(r=>srv.listen(8781,'127.0.0.1',r));const b=await chromium.launch();
 const player=async(opts)=>{const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts|cdnjs/,r=>r.abort());
   await p.goto('http://127.0.0.1:8781/');await p.waitForTimeout(1200);await p.click('#wGo');
   await p.evaluate(()=>{closeModal();S.set.cut=false;S.gems=50000;showTab('summon');for(let i=0;i<3;i++)summon(10);closeModal();S.team=S.units.slice().sort((a,b)=>power(b)-power(a)).slice(0,4).map(u=>u.id);save();startBattle();showTab('battle')});
   await p.waitForTimeout(300);return {ctx,p}};
 const A=await player();const p=A.p;

 // version, codes, achievement
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.FORGE30,old:['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ASCEND27','FRIENDS28','GEARUP29'].every(k=>CODES[k]),
   ach:ACH.some(a=>a.id==='gear2'&&a.k==='gearTop'),ach1:ACH.some(a=>a.id==='gear1'),notes:NOTES.length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" with ${ver.notes} notes`);
 check(ver.code&&ver.old,'code FORGE30 exists and every older code is still there');
 check(ver.ach&&ver.ach1,'Master Smith achievement added, Well Armed still there');

 // new gear has sets and starts at +0
 const mk=await p.evaluate(()=>{const o=[];for(let i=0;i<300;i++){const r=i%6,g=mkGear(i%3,r,100);o.push({r,t:g.t,u:g.u})}
   return {c:o.filter(x=>x.r===0).every(x=>x.t==null),set:o.filter(x=>x.r>0).every(x=>Number.isInteger(x.t)&&x.t>=0&&x.t<GEAR_SETS.length),all:new Set(o.filter(x=>x.r>0).map(x=>x.t)).size,u:o.every(x=>x.u===0)}});
 check(mk.c&&mk.set&&mk.all===6&&mk.u,`Common gear has no set; Uncommon+ belongs to one of the 6 sets (${mk.all} seen); new gear starts at +0`);

 // upgrading
 const up=await p.evaluate(()=>{S.set.gearAuto=-1;const u=S.units.find(x=>x.id===S.team[0]);unequipGear(u);
   const g=addGear(Object.assign(mkGear(0,3,100),{m:20,x:{ls:4,pierce:10}}));delete g.t;equipGear(u,g);gearTouch();
   const d0=stats(u).d,p0=power(u);S.gold=1e9;const gold0=S.gold,c1=gearUpCost(g);const ok1=gearUpgrade(g);const paid=gold0-S.gold;
   const d1=stats(u).d;for(let i=0;i<20;i++)gearUpgrade(g);const top=gearU(g),mx=gearUpMax(g);
   const m=gearM(g),ls=gearX(g,'ls'),gold1=S.gold,extra=gearUpgrade(g);
   S.gold=5;const g2=addGear(mkGear(1,2,50));const poor=gearUpgrade(g2);
   return {ok1,paid,c1,dr:d1/d0,top,mx,m,ls,extra,goldSame:S.gold===5,poor,p1:power(u),p0,gearTop:S.st.gearTop,ach:achVal('gearTop'),g2u:gearU(g2),costs:[0,1,2,3].map(i=>gearUpCost({L:100,r:3,u:i}))}});
 check(up.ok1&&up.paid===up.c1,`upgrading costs gold (${up.c1} for +1)`);
 check(Math.abs(up.dr-(1+.20*1.08)/(1.20))<.001,`+1 raises the main stat by 8% of its base (damage x${up.dr.toFixed(4)})`);
 check(up.top===up.mx&&up.mx===11&&!up.extra,`Epic gear stops at +${up.mx}`);
 check(Math.abs(up.m-20*1.88)<1e-9&&Math.abs(up.ls-4*1.55)<1e-9,`at +11: main stat ${up.m.toFixed(1)}% (base 20), Lifesteal ${up.ls.toFixed(2)}% (base 4)`);
 check(up.costs.every((c,i)=>!i||c>up.costs[i-1]),'each upgrade costs more than the last ('+up.costs.join(', ')+')');
 check(!up.poor&&up.goldSame&&up.g2u===0,'without enough gold nothing is spent and nothing changes');
 check(up.p1>up.p0,`hero power goes up (${up.p0} → ${up.p1})`);
 check(up.gearTop===11&&up.ach===11,'upgrading to +10 or more counts for Master Smith');

 // salvage gives back half the upgrade gold
 const sv=await p.evaluate(()=>{const g=mkGear(0,2,60);const base=gearSalvage(g);S.gold=1e9;g.u=0;const a=addGear(g);for(let i=0;i<4;i++)gearUpgrade(a);const spent=gearUpSpent(a);return {base,now:gearSalvage(a),spent}});
 check(sv.now===sv.base+Math.round(sv.spent/2),`salvaging upgraded gear returns half the upgrade gold (${sv.base} + ${Math.round(sv.spent/2)})`);
 // bulk junk salvage leaves upgraded gear alone
 const jk=await p.evaluate(()=>{const g=addGear(mkGear(1,0,10));S.gold=1e9;gearUpgrade(g);const plain=addGear(mkGear(1,0,10));showTab('bag');document.querySelector('#gJunk').click();document.querySelector('#gJunk').click();return {kept:S.gear.includes(g),gone:!S.gear.includes(plain)}});
 check(jk.kept&&jk.gone,'"Salvage spare Common/Uncommon" skips upgraded gear');

 // rerolling
 const rr=await p.evaluate(()=>{const g=addGear(Object.assign(mkGear(2,4,120),{x:{ls:3,dodge:3,gold:10}}));S.gold=1e9;S.items.dice=2;
   const d0=S.items.dice,g0=S.gold,cost=gearRrCost(g).gold;const ok=gearReroll(g,'dodge');const p1=JSON.parse(JSON.stringify(g.p));const paid={d:d0-S.items.dice,g:g0-S.gold};
   const twice=gearReroll(g,'ls');const xSame=JSON.stringify(g.x)==='{"ls":3,"dodge":3,"gold":10}';
   gearRerollPick(g,false);const kept=JSON.stringify(g.x)==='{"ls":3,"dodge":3,"gold":10}'&&!g.p;
   let swaps=0,bad=0;S.items.dice=200;for(let i=0;i<150;i++){gearReroll(g,Object.keys(g.x)[i%3]);const pp=g.p;gearRerollPick(g,true);const ks=Object.keys(g.x);if(ks.length!==3||new Set(ks).size!==3||!ks.every(k=>GEAR_SUBK.includes(k)&&g.x[k]>0))bad++;if(pp.k!==pp.o)swaps++}
   S.items.dice=0;const none=gearReroll(g,Object.keys(g.x)[0]);
   const c=addGear(mkGear(0,0,10));S.items.dice=5;const common=gearReroll(c,'ls');
   return {ok,p1,paid,cost,twice,xSame,kept,bad,swaps,none,common}});
 check(rr.ok&&rr.paid.d===1&&rr.paid.g===rr.cost,`a reroll costs 1 Stat Die and ${rr.cost} gold`);
 check(rr.p1&&rr.p1.o==='dodge'&&rr.xSame&&!rr.twice,'the new roll waits for a choice and changes nothing until then (and blocks a second reroll)');
 check(rr.kept,'"Keep" keeps the old bonus exactly');
 check(rr.bad===0&&rr.swaps>30,`"Take the new one" swaps it in; bonus stats stay 3 distinct valid stats (150 tries, ${rr.swaps} changed type)`);
 check(!rr.none&&!rr.common,'no reroll without a Stat Die, and Common gear has nothing to reroll');

 // sets
 const st=await p.evaluate(()=>{const u=S.units.find(x=>x.id===S.team[1]);unequipGear(u);
   const mkS=(s,t)=>{const g=addGear(Object.assign(mkGear(s,2,100),{m:10,x:{}}));g.t=t;return g};
   const d0=stats(u).d,h0=stats(u).h;
   const w=mkS(0,0),a=mkS(1,0),c=mkS(2,1);equipGear(u,w);equipGear(u,a);equipGear(u,c);gearTouch();
   const two=stats(u).d/d0,t2=gearTot(u).sets;
   const c2=mkS(2,0);equipGear(u,c2);gearTouch();const three=stats(u).d/d0,t3=gearTot(u).sets;
   const c3=mkS(2,2);const a2=mkS(1,3);equipGear(u,c3);equipGear(u,a2);gearTouch();const mixed=stats(u).d/d0,tm=gearTot(u).sets;
   // Bloodfang adds Lifesteal and still respects the cap
   const u2=S.units.find(x=>x.id===S.team[2]);unequipGear(u2);const f1=addGear(Object.assign(mkGear(0,5,250),{m:10,x:{ls:20}}));f1.t=2;const f2=addGear(Object.assign(mkGear(1,5,250),{m:10,x:{ls:20}}));f2.t=2;equipGear(u2,f1);equipGear(u2,f2);gearTouch();
   const Bt=newBattle([u2],{st:1,w:1});
   return {two,three,mixed,t2,t3,tm,ls:Bt.al[0].gls,txt:gearSetsTxt(gearTot(u2))}});
 // weapon 10 + charm 6 = 16% base; Ember 2 pieces +10, 3 pieces +20
 check(Math.abs(st.two-1.26/1.0)<.001||Math.abs(st.two-(1+.10+.06+.10))<.001,`2 Ember pieces add +10% damage (x${st.two.toFixed(3)})`);
 check(Math.abs(st.three-(1+.10+.06+.20))<.001&&st.t3.length===1&&st.t3[0].n===3,`all 3 Ember pieces double it to +20% (x${st.three.toFixed(3)})`);
 check(Math.abs(st.mixed-(1+.10+.06))<.001&&st.tm.length===0,'3 different sets give no set bonus');
 check(st.ls===30&&/Bloodfang 2\/3/.test(st.txt),`Bloodfang adds Lifesteal and the 30% cap still holds (${st.ls}%)`);

 // Trial Tower gear
 const tr=await p.evaluate(()=>{const n0=S.gear.length;S.set.gearAuto=-1;const out={};
   for(const f of [5,10,100]){const rs=[];for(let i=0;i<40;i++){const g=trialGear(f);rs.push(g.salvaged?g.r:g.r);}out[f]=Math.min(...rs)}
   let hit=0;for(let i=0;i<2000;i++){if(trialGear(7))hit++}
   const lv=trialGear(20);S.gear=S.gear.slice(0,n0);gearTouch();return {out,rate:hit/2000,lv:lv.L||lv.g.L,want:trialL(20)}});
 check(tr.out[5]>=2&&tr.out[10]>=3&&tr.out[100]>=4,`Trial Tower: every 5th floor Rare+, boss floors Epic+, floor 100+ bosses Legendary+ (${JSON.stringify(tr.out)})`);
 check(tr.rate>.15&&tr.rate<.25&&tr.lv===tr.want,`other first clears drop gear about 20% of the time (${(tr.rate*100).toFixed(1)}%), at the floor's level`);
 const tw=await p.evaluate(async()=>{const n0=S.gear.length;S.trial.auto=false;S.trial.floor=5;S.trial.best=4;startTrial(false);trialEnd(true);await new Promise(r=>setTimeout(r,200));
   const got=S.gear.slice(n0);const modal=!document.querySelector('#modal').hidden&&!!document.querySelector('#modal .gcard');
   const best=S.trial.best;S.trial.floor=5;trialEnd&&0;closeModal();return {n:got.length,r:got[0]&&got[0].r,modal,best}});
 check(tw.n===1&&tw.r>=2&&tw.modal&&tw.best===5,'clearing floor 5 for the first time drops a Rare+ piece and the result window shows it');

 // old gear and broken new fields
 const old=await p.evaluate(()=>{const u=S.units.find(x=>x.id===S.team[3]);unequipGear(u);
   const raw=JSON.parse(JSON.stringify(S));const oldItems=[{id:900001,s:0,r:4,L:120,m:22,x:{ls:3,pierce:9,gold:11},on:u.id,lk:0},{id:900002,s:1,r:3,L:120,m:30,x:{dodge:3,haste:8},on:u.id,lk:1}];
   raw.gear=raw.gear.concat(oldItems);const f=fix(merge(defaults(),raw));const a=f.gear.find(g=>g.id===900001),c=f.gear.find(g=>g.id===900002);
   const bad=JSON.parse(JSON.stringify(S));bad.gear=[{id:1,s:0,r:2,L:10,m:8,x:{ls:2},u:99,t:77,p:{o:'ls',k:'zap',v:3}},{id:2,s:1,r:1,L:10,m:8,x:{dodge:2},u:-3,t:'x',p:{o:'gold',k:'ls',v:2}},{id:3,s:2,r:5,L:10,m:8,x:{ls:2,gold:3},u:4.7,t:5,p:{o:'ls',k:'gold',v:2}},{id:4,s:2,r:5,L:10,m:8,x:{ls:2,gold:3},u:'7',t:3,p:{o:'ls',k:'haste',v:4}}];
   const fb=fix(merge(defaults(),bad)).gear;
   return {oldU:a.u===0&&c.u===0,oldT:a.t==null&&c.t==null,oldM:gearM(a)===22&&gearX(a,'pierce')===9,oldOn:a.on===u.id&&c.on===u.id&&c.lk===1,
     b1:fb[0].u===2*0+9&&!('t' in fb[0])&&!fb[0].p,b2:fb[1].u===0&&!('t' in fb[1])&&!fb[1].p,b3:fb[2].u===4&&fb[2].t===5&&!fb[2].p,b4:fb[3].u===7&&fb[3].t===3&&fb[3].p&&fb[3].p.k==='haste',units:f.units.length===S.units.length,fb}});
 check(old.oldU&&old.oldT&&old.oldM&&old.oldOn&&old.units,'gear from v2.9 keeps its exact stats, wearer and lock (counts as +0, no set)');
 check(old.b1&&old.b2&&old.b3&&old.b4,'broken upgrade levels, sets and pending rerolls are cleaned up: '+JSON.stringify(old.fb.map(g=>[g.u,g.t,g.p])));

 // reload keeps upgrades, sets and a waiting reroll
 // hold the background battle so a gear drop or level-up can't land between the two reads (made this check flaky)
 const before=await p.evaluate(()=>{if(B)B.phase='hold';const u=S.units.find(x=>x.id===S.team[0]);const g=gearOn(u)[0];S.items.dice=3;S.gold=1e9;gearReroll(g,Object.keys(g.x)[0]);save();return JSON.stringify({gear:S.gear.map(g=>[g.id,g.u,g.t,g.p,g.on]),pw:power(u)})});
 await p.reload();await p.waitForFunction(()=>typeof B!=='undefined'&&!!B&&typeof S!=='undefined');await p.evaluate(()=>{B.phase='hold'});await p.waitForTimeout(1200);
 const after=await p.evaluate(()=>{const u=S.units.find(x=>x.id===S.team[0]);return JSON.stringify({gear:S.gear.map(g=>[g.id,g.u,g.t,g.p,g.on]),pw:power(u)})});
 check(before===after,'upgrades, sets and a waiting reroll survive a reload');

 // UI: hero Gear tab forge (desktop)
 await p.evaluate(()=>{closeModal();const u=S.units.find(x=>x.id===S.team[2]);openUnit(u.id,'gear')});await p.waitForTimeout(200);
 check(await p.evaluate(()=>{const u=S.units.find(x=>x.id===S.team[2]);return document.querySelectorAll('#sheet [data-gforge]').length===gearOn(u).filter(Boolean).length&&/Bloodfang 2\/3/.test((document.querySelector('#sheet .gsets')||{}).textContent||'')}),'Gear tab: a Forge button on every worn piece, and active set bonuses shown');
 await p.click('#sheet [data-gforge]');await p.waitForTimeout(200);
 check(await p.evaluate(()=>!!document.querySelector('#gForge #gfUp')),'Forge opens with an Upgrade button');
 const ui1=await p.evaluate(()=>{const id=gearForgeId,g=S.gear.find(x=>x.id===id);S.gold=1e9;S.items.dice=5;return {id,u:gearU(g)}});
 await p.click('#gfUp');await p.waitForTimeout(200);
 const ui2=await p.evaluate(id=>{const g=S.gear.find(x=>x.id===id);return {u:gearU(g),badge:/\+1/.test(document.querySelector('#gForge .gup')?document.querySelector('#gForge .gup').textContent:''),still:!!document.querySelector('#gForge')}},ui1.id);
 check(ui2.u===ui1.u+1&&ui2.badge&&ui2.still,'tapping Upgrade raises it to +1, shows the badge and keeps the Forge open');
 await p.screenshot({path:'shots/forge_desktop.png'});
 const hasRr=await p.evaluate(()=>!!document.querySelector('#gForge [data-grr]'));
 if(hasRr){await p.click('#gForge [data-grr]');await p.waitForTimeout(200);
   check(await p.evaluate(()=>!!document.querySelector('#gfNew')&&!!document.querySelector('#gfOld')),'Reroll shows "Take the new one" and "Keep"');
   await p.screenshot({path:'shots/forge_reroll_desktop.png'});
   await p.click('#gfNew');await p.waitForTimeout(200);check(await p.evaluate(()=>!S.gear.find(x=>x.id===gearForgeId).p&&!!document.querySelector('#gForge [data-grr]')),'taking the new roll applies it and the Forge is ready again');}
 else check(false,'test gear should have bonus stats to reroll');
 await p.click('#gfX');await p.waitForTimeout(150);check(await p.evaluate(()=>!document.querySelector('#gForge')),'Done closes the Forge');
 // Bag forge
 await p.evaluate(()=>{closeModal();showTab('bag')});await p.waitForTimeout(200);
 await p.click('#gearPanel [data-gbf]');await p.waitForTimeout(200);check(await p.evaluate(()=>!!document.querySelector('#gearPanel #gForge')),'the Bag has a Forge button on each piece');
 await p.screenshot({path:'shots/forge_bag_desktop.png'});
 // patch notes button goes to the Bag
 const pn=await p.evaluate(()=>{S.patch='v2.9.2';closeModal();patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();return ok&&tab===PATCH_GO[1]&&!!document.querySelector('#gearPanel')});
 check(pn,'patch notes show and their button opens the Bag with the gear panel');
 // code
 await p.evaluate(()=>openSettings());const g0=await p.evaluate(()=>({gems:S.gems,d:S.items.dice||0}));await p.fill('#codeIn','forge30');await p.click('#codeBtn');await p.waitForTimeout(200);
 const g1=await p.evaluate(()=>({gems:S.gems,d:S.items.dice||0}));check(g1.gems>=g0.gems+200&&g1.d>=g0.d+5,'code FORGE30 gives 200 gems and 5 Stat Dice');
 await p.evaluate(()=>closeModal());

 // phone
 const P=await player({...devices['iPhone 13']});const pp=P.p;
 await pp.evaluate(()=>{S.gold=1e9;S.items.dice=10;for(let i=0;i<9;i++){const g=addGear(mkGear(i%3,Math.min(5,2+i%4),120));g.t=i<3?0:i%6}const u=S.units.find(x=>x.id===S.team[0]);autoEquip(u);for(const g of gearOn(u))if(g){gearUpgrade(g);gearUpgrade(g)}save();openUnit(u.id,'gear')});await pp.waitForTimeout(300);
 let ov=await over(pp,'#sheet');check(ov<=1,`Gear tab with sets fits an iPhone 13 (overflow ${ov}px)`);
 await pp.click('#sheet [data-gforge]');await pp.waitForTimeout(200);ov=await over(pp,'#sheet');check(ov<=1,`Forge fits an iPhone 13 (overflow ${ov}px)`);
 await pp.evaluate(()=>{const e=document.querySelector('#gForge');if(e)e.scrollIntoView()});await pp.screenshot({path:'shots/forge_phone.png'});
 if(await pp.evaluate(()=>!!document.querySelector('#gForge [data-grr]'))){await pp.click('#gForge [data-grr]');await pp.waitForTimeout(200);ov=await over(pp,'#sheet');check(ov<=1,`reroll choice fits an iPhone 13 (overflow ${ov}px)`);
   await pp.evaluate(()=>{const e=document.querySelector('#gForge');if(e)e.scrollIntoView()});await pp.screenshot({path:'shots/forge_reroll_phone.png'});await pp.click('#gfOld')}
 await pp.evaluate(()=>{closeModal();showTab('bag')});await pp.waitForTimeout(300);await pp.click('#gearPanel [data-gbf]');await pp.waitForTimeout(200);
 ov=await over(pp,'#v-bag');check(ov<=1,`Bag with the Forge fits an iPhone 13 (overflow ${ov}px)`);await pp.evaluate(()=>{const e=document.querySelector('#gForge');if(e)e.scrollIntoView()});await pp.screenshot({path:'shots/forge_bag_phone.png'});
 // Trial Tower result window on a phone
 await pp.evaluate(async()=>{showTab('battle');S.trial.auto=false;S.trial.floor=10;S.trial.best=9;startTrial(false);trialEnd(true)});await pp.waitForTimeout(400);
 ov=await over(pp,'#modal');check(ov<=1,`Trial Tower reward window with gear fits an iPhone 13 (overflow ${ov}px)`);await pp.screenshot({path:'shots/forge_trial_phone.png'});
 await pp.evaluate(()=>{closeModal();S.speed=4});await pp.waitForTimeout(3000);

 // CrazyGames build
 const cg=fs.readFileSync('../dist/crazygames/index.html','utf8');check(cg.includes('function gearForgeHTML')&&cg.includes('FORGE30')&&!/klavsgs\.github\.io/i.test(cg.split('NOTES=')[1].slice(0,3000)),'CrazyGames build has the Forge and its notes mention no other website');
 await b.close();srv.close();
 if(fails.length)console.log(`FAIL forge: ${fails.length} checks failed`);
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
