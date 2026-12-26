// v2.9 Hero Gear: Weapon/Armor/Charm slots, 5 new substats, drops, equip screen, auto-equip, gear bag, salvage,
// save safety (old saves, broken gear, sold heroes, reloads), World Boss gear, phone fit, screenshots.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
const over=(p,sel)=>p.evaluate(sel=>{let w=0;for(const e of document.querySelectorAll(sel+' *')){const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1)w=Math.max(w,r.right-innerWidth)}return Math.max(w,document.documentElement.scrollWidth-innerWidth)},sel);
fs.mkdirSync('shots',{recursive:true});
(async()=>{await new Promise(r=>srv.listen(8779,'127.0.0.1',r));const b=await chromium.launch();
 const player=async(opts)=>{const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts|cdnjs/,r=>r.abort());
   await p.goto('http://127.0.0.1:8779/');await p.waitForTimeout(1200);await p.click('#wGo');
   await p.evaluate(()=>{closeModal();S.set.cut=false;S.gems=50000;showTab('summon');for(let i=0;i<3;i++)summon(10);closeModal();S.team=S.units.slice().sort((a,b)=>power(b)-power(a)).slice(0,4).map(u=>u.id);save();startBattle();showTab('battle')});
   await p.waitForTimeout(300);return {ctx,p}};
 const A=await player();const p=A.p;
 // hold the background battle: a drop or a level-up between two reads made this test flaky (about 1 run in 8)
 const hold=()=>p.evaluate(()=>{if(B)B.phase='hold'});await hold();

 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.GEARUP29,old:['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ASCEND27','FRIENDS28'].every(k=>CODES[k]),gear:Array.isArray(S.gear),ach:ACH.some(a=>a.id==='gear1')}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.code&&ver.old,`patch ${ver.PATCH} "${ver.PATCH_NAME}", every old code kept plus GEARUP29`);
 check(ver.gear&&ver.ach,'new saves start with an empty gear bag; Well Armed achievement exists');

 // making gear
 const mk=await p.evaluate(()=>{const out=[];for(let r=0;r<6;r++)for(let s=0;s<3;s++){const g=mkGear(s,r,120);out.push({r,s,m:g.m,n:Object.keys(g.x).length,want:GEAR_RAR[r].subs,keysOk:Object.keys(g.x).every(k=>GEAR_SUBK.includes(k)&&g.x[k]>0)})}
   const lo=mkGear(0,3,1).m,hi=mkGear(0,3,250).m;return {out,lo,hi}});
 check(mk.out.every(o=>o.n===o.want&&o.keysOk&&o.m>0),'every rarity rolls the right number of distinct substats (Common 0 to Mythic 4)');
 check(mk.hi>mk.lo,`higher item level gives a stronger main stat (iLv1 ${mk.lo}%, iLv250 ${mk.hi}%)`);

 // equipping changes stats and battle values
 // pin a plain trait: since v3.3 some traits add lifesteal/dodge/pierce/haste, which would skew the gear-only numbers below
 const eq=await p.evaluate(()=>{const u=S.units.find(x=>x.id===S.team[0]);u.t='sturdy';const s0=stats(u),p0=power(u),cd0=ability(u).cd;
   const w=addGear(Object.assign(mkGear(0,4,100),{m:20,x:{ls:5,pierce:10},t:undefined})),a=addGear(Object.assign(mkGear(1,3,100),{m:30,x:{dodge:4,haste:20},t:undefined})),c=addGear(Object.assign(mkGear(2,2,100),{m:10,x:{gold:12},t:undefined}));
   equipGear(u,w);equipGear(u,a);equipGear(u,c);const s1=stats(u),p1=power(u),cd1=ability(u).cd;
   const Bt=newBattle([u],{st:1,w:1}),al=Bt.al[0];
   return {dr:s1.d/s0.d,hr:s1.h/s0.h,p0,p1,cd0,cd1,ls:al.gls,dg:al.gdg,pi:al.pierce,gold:Bt.au.gold,full:S.st.gearFull,g:u.g.length,ach:achVal('gearFull')}});
 check(Math.abs(eq.dr-1.26)<.001&&Math.abs(eq.hr-1.36)<.001,`weapon adds damage, armor adds HP, charm adds both (x${eq.dr.toFixed(3)} damage, x${eq.hr.toFixed(3)} HP)`);
 check(eq.p1>eq.p0,`hero power goes up (${eq.p0} → ${eq.p1})`);
 check(eq.cd1<eq.cd0,`Skill Haste shortens the ability cooldown (${eq.cd0}s → ${eq.cd1}s)`);
 check(eq.ls===5&&eq.dg===4&&eq.pi===10&&eq.gold>=12,'Lifesteal, Dodge, Armor Pierce and Gold Find reach the battle');
 check(eq.full===1&&eq.ach===1&&eq.g===5,'filling 3 slots counts for Well Armed; stat grades still 5 long');
 // substats do their job in combat
 const fx=await p.evaluate(()=>{const u=S.units.find(x=>x.id===S.team[0]);const B1=newBattle([u],{st:1,w:1});const a=B1.al[0];
   const boss=mkEnemy({el:'fire',name:'T',kind:'slime',hue:0,lvl:1,max:1e15,d:1,sp:99,boss:1,mt:0});const mob=mkEnemy({el:'fire',name:'T',kind:'slime',hue:0,lvl:1,max:1e15,d:1,sp:99,boss:0});
   B1.en=[boss,mob];B1.mod='';B1.au.boss=0;B1.au.cr=0;B1.warcry=null;a.cr=-1e9;a.ex=0;a.berserk=0;let hb=0,hm=0;for(let i=0;i<300;i++){hb+=hit(B1,a,boss,1)/elemMul(a.el,'fire');hm+=hit(B1,a,mob,1)/elemMul(a.el,'fire')}
   a.hp=a.max*.5;const h0=a.hp;hit(B1,a,mob,1);const healed=a.hp>h0;
   let dodged=0;a.hp=a.max;a.dodge=0;for(let i=0;i<4000;i++){a.hp=a.max;a.alive=true;if(hurtA(B1,a,1,null)===0)dodged++}
   return {ratio:hb/hm,healed,dodge:dodged/4000}});
 check(Math.abs(fx.ratio-1.1)<.02,`Armor Pierce: +10% damage to bosses (ratio ${fx.ratio.toFixed(3)})`);
 check(fx.healed,'Lifesteal heals on hit');
 check(fx.dodge>.025&&fx.dodge<.06,`Dodge: about 4% of hits dodged (${(fx.dodge*100).toFixed(1)}%)`);

 // drops from battles
 const dr=await p.evaluate(()=>{const n0=S.gear.length;S.set.gearAuto=-1;const boss=mkEnemy({el:'fire',name:'Boss',kind:'slime',hue:0,lvl:60,max:1,d:1,sp:2,boss:2,mt:0});
   for(let i=0;i<10;i++)rollLoot(B,boss,0);const loot=B.loot.filter(l=>l.k==='gear').length;flush();
   const got=S.gear.slice(n0);return {loot,got:got.length,minR:Math.min(...got.map(g=>g.r)),lv:got.every(g=>g.L===60)}});
 check(dr.loot===10&&dr.got===10&&dr.minR>=2&&dr.lv,`final bosses always drop gear, Rare or better, at the boss's level (${dr.got} pieces)`);
 const mob=await p.evaluate(()=>{const B2=newBattle(teamUnits(),{st:2,w:1});let n=0;const e=mkEnemy({el:'fire',name:'M',kind:'slime',hue:0,lvl:20,max:1,d:1,sp:2,boss:0});for(let i=0;i<20000;i++){B2.loot.length=0;rollLoot(B2,e,0);if(B2.loot.some(l=>l.k==='gear'))n++}return n/20000});
 check(mob>.002&&mob<.008,`regular enemies drop gear now and then (${(mob*100).toFixed(2)}% per kill)`);
 const wb=await p.evaluate(()=>{const n0=S.gear.length;const a=wbGear(1).length,b=wbGear(5),c=wbGear(11);return {a,b:b.length,bR:b.every(g=>g.r>=2),c:c.length,cR:c.every(g=>g.r>=4),added:S.gear.length-n0}});
 check(wb.a===0&&wb.b===1&&wb.bR&&wb.c===2&&wb.cR&&wb.added===3,'World Boss: gear from tier 2 (Rare+), 2 pieces from tier 8, Legendary+ from tier 10');

 // hero sheet Gear tab
 await p.evaluate(()=>{const u=S.units.find(x=>x.id===S.team[1]);openUnit(u.id,'gear')});await p.waitForTimeout(200);
 check(await p.evaluate(()=>document.querySelectorAll('#sheet .gslot').length===3&&!!document.querySelector('#gAuto')),'hero sheet has a Gear tab with 3 slots');
 // v7.7 deflake: the spare gear so far is random (about 13 pieces in random slots), so now and then one slot had no spare piece
 // at all (about 1.5% of runs) and auto-equip rightly filled only 2; make sure each slot has at least one spare piece
 await p.evaluate(()=>{const au=S.set.gearAuto;S.set.gearAuto=-1;for(const s of [0,1,2])if(!S.gear.some(x=>x.s===s&&gearFree(x)))addGear(mkGear(s,2,60));S.set.gearAuto=au;openUnit(S.units.find(x=>x.id===S.team[1]).id,'gear')});await p.waitForTimeout(200);
 await p.click('#gAuto');await p.waitForTimeout(200);
 const au=await p.evaluate(()=>{const u=S.units.find(x=>x.id===S.team[1]);const a=gearOn(u);const first=S.units.find(x=>x.id===S.team[0]);
   const stolen=gearOn(first).filter(Boolean).length;const best=[0,1,2].every(s=>{const g=a[s];return g&&S.gear.filter(x=>x.s===s&&(x.on===u.id||gearFree(x))).every(x=>gearScore(x)<=gearScore(g))});return {n:a.filter(Boolean).length,best,stolen,note:document.querySelector('#sheet .note').textContent}});
 check(au.n===3&&au.best&&au.stolen===3,`Auto-equip best fills all slots with the best spare gear and leaves other heroes' gear alone ("${au.note}")`);
 await p.screenshot({path:'shots/gear_tab_desktop.png'});
 await p.click('#sheet [data-gpick="0"]');await p.waitForTimeout(150);
 const pk=await p.evaluate(()=>({list:document.querySelectorAll('#sheet .gpick .gcard').length,free:S.gear.filter(g=>g.s===0&&gearFree(g)).length}));
 check(pk.list===Math.min(40,pk.free),`Change opens a list of spare weapons (${pk.list})`);
 await p.screenshot({path:'shots/gear_pick_desktop.png'});
 if(pk.list){const gid=await p.evaluate(()=>+document.querySelector('#sheet [data-gon]').dataset.gon);await p.click('#sheet [data-gon]');await p.waitForTimeout(150);
   check(await p.evaluate(gid=>{const u=S.units.find(x=>x.id===S.team[1]);return gearOn(u)[0].id===gid&&S.gear.filter(g=>g.on===u.id&&g.s===0).length===1},gid),'Equip swaps the weapon, one item per slot')}
 await p.click('#sheet [data-goff="1"]');await p.waitForTimeout(150);
 check(await p.evaluate(()=>{const u=S.units.find(x=>x.id===S.team[1]);return !gearOn(u)[1]}),'Remove puts the armor back in the bag');

 // reload keeps everything
 const before=await p.evaluate(()=>{closeModal();save();return {n:S.gear.length,on:S.gear.filter(g=>g.on).map(g=>g.id+':'+g.on).sort().join(','),pw:power(S.units.find(x=>x.id===S.team[0])),units:S.units.length}});
 await p.reload();await p.waitForFunction(()=>typeof B!=='undefined'&&!!B&&typeof S!=='undefined');await hold();await p.waitForTimeout(1200);
 const after=await p.evaluate(()=>({n:S.gear.length,on:S.gear.filter(g=>g.on).map(g=>g.id+':'+g.on).sort().join(','),pw:power(S.units.find(x=>x.id===S.team[0])),units:S.units.length}));
 check(JSON.stringify(before)===JSON.stringify(after),`gear, who wears it and hero power survive a reload (${after.n} pieces)`);

 // selling a geared hero puts its gear back in the bag
 const sold=await p.evaluate(()=>{const u=S.units.find(x=>x.id===S.team[0]);u.lock=0;const ids=gearOn(u).filter(Boolean).map(g=>g.id);S.units=S.units.filter(x=>x.id!==u.id);S.team=S.team.filter(x=>x!==u.id);save();
   const free=ids.every(id=>gearFree(S.gear.find(g=>g.id===id)));const s2=fix(JSON.parse(JSON.stringify(S)));return {n:ids.length,free,cleared:ids.every(id=>s2.gear.find(g=>g.id===id).on===0),kept:s2.gear.length===S.gear.length}});
 check(sold.n===3&&sold.free&&sold.cleared&&sold.kept,'selling a hero returns its gear to the bag (and fix() clears it), nothing lost');

 // Bag tab gear panel
 await p.evaluate(()=>showTab('bag'));await p.waitForTimeout(200);
 check(await p.evaluate(()=>{renderBag();/* draw and count together: a battle drop can add gear in between */return !!document.querySelector('#gearPanel')&&document.querySelectorAll('#gearPanel .gcard').length===S.gear.length}),'Bag tab lists all gear');
 await p.screenshot({path:'shots/gear_bag_desktop.png'});
 await p.click('#gearPanel [data-gf="2"]');await p.waitForTimeout(100);
 check(await p.evaluate(()=>document.querySelectorAll('#gearPanel .gcard').length===S.gear.filter(g=>g.s===2).length),'slot filter works');
 await p.click('#gearPanel [data-gf="-1"]');await p.waitForTimeout(100);
 const sv=await p.evaluate(()=>{const g=S.gear.find(x=>gearFree(x));const id=g.id,gold=S.gold,v=gearSalvage(g);document.querySelector(`#gearPanel [data-glk="${id}"]`).click();
   const locked=S.gear.find(x=>x.id===id).lk===1&&!document.querySelector(`#gearPanel [data-gsv="${id}"]`);document.querySelector(`#gearPanel [data-glk="${id}"]`).click();
   document.querySelector(`#gearPanel [data-gsv="${id}"]`).click();return {locked,gone:!S.gear.some(x=>x.id===id),paid:S.gold===gold+v}});
 check(sv.locked&&sv.gone&&sv.paid,'lock hides Salvage; Salvage removes a spare piece for gold');
 const jk=await p.evaluate(()=>{for(let i=0;i<4;i++)addGear(mkGear(i%3,0,30));const eq=S.gear.find(g=>g.on);const n0=S.gear.length,junk=S.gear.filter(g=>!g.lk&&gearFree(g)&&g.r<=1).length;renderBag();document.querySelector('#gJunk').click();const armed=S.gear.length===n0;document.querySelector('#gJunk').click();
   return {armed,left:S.gear.length===n0-junk,eqKept:!eq||S.gear.includes(eq),noJunk:!S.gear.some(g=>!g.lk&&gearFree(g)&&g.r<=1)}});
 check(jk.armed&&jk.left&&jk.eqKept&&jk.noJunk,'Salvage spare Common/Uncommon asks for a second tap and never touches worn or locked gear');
 const as=await p.evaluate(()=>{S.set.gearKeepUp=false;// the "keep drops that upgrade my team" rule would randomly keep the test drop (a second cause of the old flake)
   const s=document.querySelector('#gAutoS');s.value='1';s.dispatchEvent(new Event('change'));const n0=S.gear.length,g0=S.gold;const r1=addGear(mkGear(0,1,10)),r2=addGear(mkGear(0,3,10));return {set:S.set.gearAuto,sal:r1===null&&S.gold>g0,kept:!!r2,n:S.gear.length===n0+1}});
 check(as.set===1&&as.sal&&as.kept&&as.n,'auto-salvage turns low drops into gold and keeps better ones');
 const full=await p.evaluate(()=>{S.set.gearAuto=-1;while(S.gear.length<GEAR_MAX)addGear(mkGear(0,0,5));const g0=S.gold,r=addGear(mkGear(0,5,5));const out={full:S.gear.length===GEAR_MAX,sal:r===null&&S.gold>g0};S.gear=S.gear.filter(g=>g.on||g.r>0);gearTouch();save();return out});
 check(full.full&&full.sal,'a full bag (200) salvages new drops for gold instead of losing them');
 await p.click('#gTeam');await p.waitForTimeout(200);
 check(await p.evaluate(()=>teamUnits().every(u=>[0,1,2].every(sl=>gearOn(u)[sl]||!S.gear.some(g=>g.s===sl&&gearFree(g))))),'Auto-equip team fills every slot it has spare gear for');

 // old saves and broken gear
 const old=await p.evaluate(()=>{const o=JSON.parse(JSON.stringify(S));delete o.gear;delete o.gearId;delete o.set.gearAuto;const s=fix(merge(defaults(),o));
   const u1=S.units[0].id,u2=S.units[1].id;const bad=JSON.parse(JSON.stringify(S));
   bad.gear=[{id:5,s:0,r:2,L:10,m:8,x:{ls:2,bogus:9},on:u1},{id:5,s:0,r:3,L:10,m:9,x:{},on:u1},{id:7,s:9,r:2,L:10,m:8,x:{}},{id:8,s:1,r:99,L:10,m:8,x:{}},null,'junk',{id:9,s:2,r:1,L:'x',m:3},{id:10,s:1,r:1,L:5,m:3,x:{dodge:-4},on:999999},{s:2,r:0,L:5,m:2,x:{},on:u2}];
   const f=fix(merge(defaults(),bad));const ids=f.gear.map(g=>g.id);
   return {oldOk:Array.isArray(s.gear)&&s.gear.length===0&&s.gearId>=1&&s.set.gearAuto===-1&&s.units.length===S.units.length,
     n:f.gear.length,uniq:new Set(ids).size===ids.length,oneSlot:f.gear.filter(g=>g.on===u1&&g.s===0).length===1,bogus:!('bogus' in f.gear[0].x),dangling:f.gear.find(g=>g.L===5&&g.s===1).on===0,neg:!('dodge' in f.gear.find(g=>g.L===5&&g.s===1).x),nextId:f.gearId>Math.max(...ids),units:f.units.length===S.units.length}});
 check(old.oldOk,'an old save with no gear loads with an empty bag and every hero kept');
 check(old.n===4&&old.uniq&&old.oneSlot&&old.bogus&&old.dangling&&old.neg&&old.nextId&&old.units,'broken gear data is cleaned up (bad items dropped, ids made unique, one item per slot, missing heroes unequipped)');

 // patch notes open the bag
 const pn=await p.evaluate(()=>{S.patch='v2.8';closeModal();patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();const went=tab===PATCH_GO[1];showTab('bag');return ok&&went&&!!document.querySelector('#gearPanel')});
 check(pn,'patch notes show, their button works, and the Bag has the gear panel');
 // code works
 await p.evaluate(()=>openSettings());const g0=await p.evaluate(()=>({gems:S.gems,d:S.items.dice||0}));await p.fill('#codeIn','gearup29');await p.click('#codeBtn');await p.waitForTimeout(200);
 const g1=await p.evaluate(()=>({gems:S.gems,d:S.items.dice||0,msg:document.querySelector('#codeN')&&document.querySelector('#codeN').textContent}));check(g1.gems>=g0.gems+200&&g1.d>=g0.d+3&&/Redeemed/.test(g1.msg),`code GEARUP29 gives 200 gems and 3 Stat Dice (${JSON.stringify([g0,g1,g1.msg])})`);
 await p.evaluate(()=>closeModal());

 // phone
 const P=await player({...devices['iPhone 13']});const pp=P.p;
 await pp.evaluate(()=>{for(let i=0;i<8;i++)addGear(mkGear(i%3,Math.min(5,i),80));const u=S.units.find(x=>x.id===S.team[0]);autoEquip(u);save();openUnit(u.id,'gear')});await pp.waitForTimeout(300);
 let ov=await over(pp,'#sheet');check(ov<=1,`Gear tab fits an iPhone 13 (overflow ${ov}px)`);await pp.screenshot({path:'shots/gear_tab_phone.png'});
 await pp.click('#sheet [data-gpick="2"]');await pp.waitForTimeout(200);ov=await over(pp,'#sheet');check(ov<=1,`gear picker fits an iPhone 13 (overflow ${ov}px)`);
 await pp.evaluate(()=>{const e=document.querySelector('#sheet .gpick');if(e)e.scrollIntoView()});await pp.screenshot({path:'shots/gear_pick_phone.png'});
 await pp.evaluate(()=>{closeModal();showTab('bag')});await pp.waitForTimeout(300);ov=await over(pp,'#v-bag');check(ov<=1,`gear bag fits an iPhone 13 (overflow ${ov}px)`);await pp.screenshot({path:'shots/gear_bag_phone.png'});
 // battle with gear runs without errors for a while
 await pp.evaluate(()=>{showTab('battle');S.speed=4});await pp.waitForTimeout(4000);

 // CrazyGames build
 const cg=fs.readFileSync('../dist/crazygames/index.html','utf8');check(cg.includes('function gearBagHTML')&&cg.includes('GEARUP29'),'CrazyGames build has gear');
 await b.close();srv.close();
 if(fails.length)console.log(`FAIL gear: ${fails.length} checks failed`);
 console.log('errors:',errs.length?errs:'none');
})();
