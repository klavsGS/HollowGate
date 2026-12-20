// v4.4 Pets and companions (dev/src/pets.js): Pet Eggs hatch into 13 pets; one is the team's companion and adds its bonus
// to teamAuras in every battle. Checks the data (append-only tables, codes kept, achievements appended), art for every pet,
// the free starter egg (once), hatching (animation and skip), duplicates levelling up, gems at max level, pity, training,
// the egg seller's daily limit, the live battle bonus, the companion on the field, boss egg drops, the daily bonus egg,
// the Bag and Heroes tab entries, old saves and broken pet data, a newer save's unknown pet kept, the previous release
// opening a save with pets, phone and desktop fit with screenshots, patch notes, and the Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/prev')?'prev/site/index.html':'site/index.html';r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(f))});
const over=p=>p.evaluate(()=>{let w=0,el='';for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&r.right>innerWidth+1&&r.right-innerWidth>w){w=r.right-innerWidth;el=e.tagName+'.'+e.className+'#'+e.id}}if(el)console.log('wide: '+el+' '+w);return Math.round(w)});
async function player(b,opts,init,path){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/^wide: /.test(m.text()))console.log('  '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8797'+(path||'/'));await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
// a small team so battles run
const seedTeam=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:30,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});S.units=[mk(1,3),mk(2,10),mk(3,20),mk(4,30)];S.team=[1,2,3,4];S.uid=5;save();startBattle()};
(async()=>{await new Promise(r=>srv.listen(8797,'127.0.0.1',r));
 const b=await chromium.launch();
 const {ctx,p}=await player(b);
 // ---------------- version, data tables ----------------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.HATCH44,n:Object.keys(CODES).length,
   old:['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ASCEND27','FRIENDS28','GEARUP29','FORGE30','SNOWFALL31','DUNGEON32','BLOODLINE33','LIVELY34','REBORN35','RIFT36','EXPED37','SHARDS38','OMEN39','ARENA41','REVEAL42','WILDSTORM43'].every(k=>CODES[k]),notes:NOTES.length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH!=='v4.3'&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=24&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems===100&&ver.code.egg===2,'code HATCH44 gives 100 gems and 2 Pet Eggs');
 const d=await p.evaluate(()=>{const au=teamAuras([]);return {n:PETS.length,uniq:new Set(PETS.map(x=>x.k)).size,rar:[0,1,2,3].every(r=>PETS.some(x=>x.r===r)),
   kinds:PETS.every(x=>Object.keys(x.b).every(s=>PET_STAT[s]&&s in au)),first:PETS.slice(0,4).map(x=>x.k).join(),first13:PETS.slice(0,13).map(x=>x.k).join(),
   ach:(()=>{const i=ACH.findIndex(a=>a.id==='pt1');return i>0&&ACH[i-1].id==='nw2'&&ACH[i+1].id==='pt2'&&ACH[i+2].id==='pt3'})(),
   rw:ACH.filter(a=>/^pt/.test(a.id)).map(a=>a.rw),egg:ITEMS.egg&&ITEM_ORDER.includes('egg'),noPet:JSON.stringify(teamAuras([]))}});
 check(d.n>=13&&d.uniq===d.n&&d.rar&&d.first==='ember,moss,moth,newt'&&d.first13==='ember,moss,moth,newt,finch,frost,shell,magpie,lynx,sprite,owl,wyrm,fox',`${d.n} pets with unique keys across 4 rarities, the first 13 keys unchanged (append only)`);
 check(d.kinds,'every pet bonus is a known teamAuras key');
 check(d.ach&&d.rw.every(r=>(r.gems||0)<=500&&(r.ticket||0)<=1),'three pet achievements appended after nw2, with modest rewards');
 check(d.egg,'Pet Egg is an item and shows in the Bag order');
 // ---------------- art ----------------
 const art=await p.evaluate(async()=>{const ok=[];for(const x of PETS){const im=new Image();im.src=petURI(x.k);await new Promise(r=>{im.onload=r;im.onerror=r});ok.push(im.naturalWidth>0)}
   const e=new Image();e.src=itemURI('egg');await new Promise(r=>{e.onload=r;e.onerror=r});return {all:ok.every(Boolean),egg:e.naturalWidth>0}});
 check(art.all&&art.egg,'every pet picture and the egg icon render');
 // ---------------- fresh player: free egg, hatch ----------------
 await p.evaluate(seedTeam);await p.waitForTimeout(400);
 const f0=await p.evaluate(()=>({own:Object.keys(S.pet.own).length,eggs:have('egg'),btn:!!document.querySelector('#ptBtn'),badge:document.querySelector('#ptBtn .dgn').textContent}));
 check(f0.own===0&&f0.eggs===0&&f0.btn&&f0.badge==='NEW','a new player has no pets, and the Battle tab has a Pets button marked NEW');
 await p.click('#ptBtn');await p.waitForTimeout(300);
 const f1=await p.evaluate(()=>({eggs:have('egg'),cards:document.querySelectorAll('#sheet .petc').length,locked:document.querySelectorAll('#sheet .petc.lockd').length,free:S.pet.free}));
 check(f1.eggs===1&&f1.cards===d.n&&f1.locked===d.n&&f1.free===1,`opening Pets gives one free egg and shows ${d.n} locked pets`);
 await p.screenshot({path:'shots/pets_window_new_desktop.png'});
 await p.evaluate(()=>{closeModal();openPets()});
 check(await p.evaluate(()=>have('egg'))===1,'the free egg is given only once');
 await p.click('#petH');await p.waitForTimeout(600);
 await p.screenshot({path:'shots/pets_hatching_desktop.png'});
 await p.waitForTimeout(1300);
 const h1=await p.evaluate(()=>({own:Object.keys(S.pet.own),act:S.pet.act,eggs:have('egg'),h2:(document.querySelector('#petHatch h2')||{}).textContent,nm:PETM[Object.keys(S.pet.own)[0]].n,st:S.st.petsHatched,ach:achVal('petsHatched'),busy:petBusy}));
 check(h1.own.length===1&&h1.act===h1.own[0]&&h1.eggs===0&&h1.h2===h1.nm&&h1.st===1&&h1.ach===1&&!h1.busy,`hatching the egg gives ${h1.h2}, who becomes the companion (First Friend done)`);
 await p.screenshot({path:'shots/pets_hatched_desktop.png'});
 // skip by tapping
 await p.evaluate(()=>{S.items.egg=1;petHatch()});await p.waitForTimeout(150);await p.click('#petHatch');await p.waitForTimeout(150);
 check(await p.evaluate(()=>!!document.querySelector('#petBack')&&!petBusy&&S.pet.hatched===2),'tapping the egg skips straight to the result');
 // ---------------- companion bonus in battle ----------------
 const bn=await p.evaluate(()=>{closeModal();const t=teamUnits(),k=S.pet.act,lv=S.pet.own[k],withP=teamAuras(t),save_=S.pet.act;S.pet.act='';const without=teamAuras(t);S.pet.act=save_;
   const exp=petBonus(k,lv);return {ok:Object.keys(exp).every(s=>Math.abs(withP[s]-without[s]-exp[s])<1e-9),exp,desc:petDesc(k,lv)}});
 check(bn.ok,`the companion's bonus is added to the team's auras (${bn.desc})`);
 // the first egg is random: if it hatched Sunwyrm, switch to the fox first so switching to Sunwyrm is a real change (v5.1 fix)
 const live=await p.evaluate(()=>{S.pet.own.fox=S.pet.own.fox||1;if(S.pet.act==='wyrm')petSet('fox');S.pet.own.wyrm=3;const f=S.pet.act,fd=petBonus(f,S.pet.own[f]).dmg||0;const d0=B.au.dmg;petSet('wyrm');const d1=B.au.dmg;const hp=B.al[0].max;petSet('fox');const hp2=B.al[0].max;
   const nb=newBattle(teamUnits(),{st:1,w:1});return {up:d1-d0,want:9-fd,boss:B.au.boss>=10,hpDown:hp2<hp,fresh:nb.au.boss===B.au.boss&&Math.abs(nb.au.dmg-B.au.dmg)<1e-9}});
 check(Math.abs(live.up-live.want)<1e-9,`switching companion updates the running battle (+${live.up.toFixed(1)}% damage with Sunwyrm level 3)`);
 check(live.boss&&live.hpDown&&live.fresh,'switching again swaps the bonus (Aurora Fox adds boss damage, the Sunwyrm HP bonus goes away), and new battles match');
 // the companion on the field
 await p.evaluate(()=>{showTab('battle');buildField()});await p.waitForSelector('#field #petf img',{timeout:5000}).catch(()=>{});await p.waitForTimeout(300);
 const fld=await p.evaluate(()=>{const e=document.querySelector('#field #petf');return e?{t:e.title,img:!!e.querySelector('img'),lv:e.textContent}:null});
 check(fld&&/Aurora Fox/.test(fld.t)&&fld.img&&/Lv 1/.test(fld.lv),'the companion appears on the battlefield with its level');
 await p.click('#petf');await p.waitForTimeout(250);
 check(await p.evaluate(()=>!!document.querySelector('#sheet .petgrid')),'tapping the companion on the field opens Pets');
 await p.screenshot({path:'shots/pets_window_desktop.png'});
 await p.evaluate(()=>closeModal());await p.screenshot({path:'shots/pets_field_desktop.png'});
 // ---------------- duplicates, max level, pity ----------------
 const dup=await p.evaluate(()=>{S.items.egg=400;const g0=S.gems;const res=[];for(let i=0;i<400;i++)res.push(petHatchOne());
   const lv=Object.values(S.pet.own);return {n:res.filter(Boolean).length,all:PETS.every(x=>S.pet.own[x.k]),max:Math.max(...lv),min:Math.min(...lv),gems:S.gems-g0,gemRes:res.filter(x=>x&&x.gems).length,eggs:have('egg'),kinds:achVal('petKinds'),pm:achVal('petMax')}});
 check(dup.n===400&&dup.eggs===0&&dup.max===10&&dup.min>=1,`400 eggs: levels stay between 1 and 10 (max ${dup.max})`);
 check(dup.gemRes>0&&dup.gems>0,`duplicates of level 10 pets turn into gems (${dup.gemRes} times, ${dup.gems} gems)`);
 check(dup.kinds>=8&&dup.pm===1,`Menagerie and Best Friends complete (${dup.kinds} kinds)`);
 const pity=await p.evaluate(()=>{const P=S.pet;P.pity=0;let run=0,maxRun=0;const cnt=[0,0,0,0];for(let i=0;i<20000;i++){const x=petRoll();cnt[x.r]++;if(x.r<2){run++;maxRun=Math.max(maxRun,run)}else run=0}return {cnt,maxRun}});
 console.log('  rarity counts',pity.cnt.join('/'),'longest run below Epic',pity.maxRun);
 check(pity.maxRun<15&&pity.cnt[3]>100&&pity.cnt[0]>pity.cnt[1]&&pity.cnt[1]>pity.cnt[2]&&pity.cnt[2]>pity.cnt[3],'odds follow the rarities and pity never lets 15 in a row go below Epic');
 // ---------------- training and the egg seller ----------------
 const tr=await p.evaluate(()=>{S.pet.own.moss=2;openPets();const c=petTrainCost('moss'),g0=S.gold;document.querySelector('#sheet [data-ptr="moss"]').click();return {lv:S.pet.own.moss,paid:g0-S.gold,c,none:!document.querySelector('#sheet [data-ptr="wyrm"]')||S.pet.own.wyrm<10}});
 check(tr.lv===3&&tr.paid===tr.c&&tr.c>0,`training Mossbun costs ${tr.c} gold and adds a level`);
 const by=await p.evaluate(()=>{S.items.egg=0;const g0=S.gold,c=petEggCost();openPets();document.querySelector('#petB').click();document.querySelector('#petB').click();const dis=document.querySelector('#petB').disabled;
   const e=have('egg'),paid=g0-S.gold;S.pet.day='2000-01-01';openPets();return {e,paid,c,dis,again:!document.querySelector('#petB').disabled}});
 check(by.e===2&&by.paid===2*by.c&&by.dis&&by.again,`the egg seller sells 2 eggs a day for ${by.c} gold each, and resets the next day`);
 const poor=await p.evaluate(()=>{S.gold=0;S.pet.day='2000-01-02';openPets();return document.querySelector('#petB').disabled});
 check(poor,'the Buy button is off without enough gold');
 // ---------------- egg sources ----------------
 const drop=await p.evaluate(()=>{let n=0,f=0;for(let i=0;i<1500;i++){B.loot.length=0;rollLoot(B,{boss:1,lvl:20},0);n+=B.loot.filter(l=>l.k==='egg').length}
   for(let i=0;i<300;i++){B.loot.length=0;rollLoot(B,{boss:2,lvl:20},0);f+=B.loot.filter(l=>l.k==='egg').length}B.loot.length=0;
   let m=0;for(let i=0;i<3000;i++){B.loot.length=0;rollLoot(B,{boss:0,lvl:20},0);m+=B.loot.filter(l=>l.k==='egg').length}B.loot.length=0;return {boss:n/1500,fin:f/300,mob:m}});
 check(drop.boss>.06&&drop.boss<.14&&drop.fin>.3&&drop.fin<.5&&drop.mob===0,`stage bosses drop eggs (${(drop.boss*100).toFixed(1)}%, final bosses ${(drop.fin*100).toFixed(0)}%), normal enemies don't`);
 const dl=await p.evaluate(()=>{ensureDaily();S.daily.claimed=dailyQuests().map(q=>q.k);S.daily.bonus=false;const e0=have('egg');showTab('quests');const bt=document.querySelector('#dBonus');bt.click();return {got:have('egg')-e0}});
 check(dl.got===1,'the daily "finish all four" bonus includes a Pet Egg');
 // ---------------- Bag and Heroes tab ----------------
 const bag=await p.evaluate(()=>{S.items.egg=3;showTab('bag');const c=[...document.querySelectorAll('#v-bag .icard')].find(e=>/Pet Egg/.test(e.textContent));if(!c)return null;const bt=c.querySelector('[data-pets]');bt.click();return {cnt:/3/.test(c.textContent),open:!!document.querySelector('#sheet .petgrid')}});
 check(bag&&bag.cnt&&bag.open,'the Bag shows Pet Eggs with a Pets button that opens the window');
 const hr=await p.evaluate(()=>{closeModal();showTab('heroes');hv='roster';renderHeroes();return {btn:!!document.querySelector('#teamPet'),chip:(document.querySelector('#v-heroes .petchip')||{}).textContent||''}});
 check(hr.btn&&/Aurora Fox/.test(hr.chip),`the Heroes tab has a Pets button and shows the companion (${hr.chip})`);
 // hatch several at once
 await p.evaluate(()=>{S.items.egg=12;openPets()});await p.click('#petHA');await p.waitForTimeout(250);
 const ha=await p.evaluate(()=>({n:document.querySelectorAll('#sheet .petres').length,left:have('egg'),more:!!document.querySelector('#petAll2')}));
 check(ha.n===10&&ha.left===2&&ha.more,'Hatch 10 hatches ten eggs and lists the results');
 await p.screenshot({path:'shots/pets_hatch10_desktop.png'});
 // reload keeps pets
 const before=await p.evaluate(()=>{save();return JSON.stringify(S.pet.own)+'|'+S.pet.act+'|'+have('egg')});
 await p.reload();await p.waitForTimeout(1300);
 check(await p.evaluate(()=>JSON.stringify(S.pet.own)+'|'+S.pet.act+'|'+have('egg'))===before,'pets, companion and eggs survive a reload');
 // patch notes button
 const pn=await p.evaluate(()=>{S.patch='v4.3';patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();return ok&&tab===PATCH_GO[1]&&(PATCH_GO[2]!=='pets'||!!document.querySelector('#sheet .petgrid'))});
 check(pn,'the patch notes button opens Pets');
 await p.evaluate(()=>{closeModal();S.patch='v4.3';patchNotes()});await p.waitForTimeout(200);await p.screenshot({path:'shots/pets_notes_desktop.png'});
 await ctx.close();
 // ---------------- phone (iPhone 13) ----------------
 {const P=await player(b,{...devices['iPhone 13']});const pp=P.p;
  await pp.evaluate(seedTeam);await pp.waitForTimeout(400);
  let ov=await over(pp);check(ov<=1,`phone: the Battle tab with the Pets button fits (overflow ${ov}px)`);
  await pp.evaluate(()=>openPets());await pp.waitForTimeout(300);ov=await over(pp);
  check(ov<=1,`phone: the Pets window for a new player fits (overflow ${ov}px)`);
  await pp.screenshot({path:'shots/pets_window_new_phone.png'});
  await pp.click('#petH');await pp.waitForTimeout(1900);ov=await over(pp);
  check(ov<=1&&await pp.evaluate(()=>!!document.querySelector('#petBack')),`phone: the hatch result fits (overflow ${ov}px)`);
  await pp.screenshot({path:'shots/pets_hatched_phone.png'});
  await pp.evaluate(()=>{for(const x of PETS)S.pet.own[x.k]=1+(x.r*3)%10;S.pet.own.wyrm=10;S.pet.act='wyrm';S.items.egg=5;petLive(null);openPets()});await pp.waitForTimeout(300);ov=await over(pp);
  const cw=await pp.evaluate(()=>[...document.querySelectorAll('#sheet .petc')].map(e=>Math.round(e.getBoundingClientRect().width)));
  check(ov<=1&&cw.every(w=>w>=140),`phone: the full collection fits in two columns (cards at least ${Math.min(...cw)}px wide; overflow ${ov}px)`);
  await pp.screenshot({path:'shots/pets_window_phone.png',fullPage:false});
  await pp.evaluate(()=>document.querySelector('#sheet .petgrid').scrollIntoView());await pp.waitForTimeout(150);await pp.screenshot({path:'shots/pets_grid_phone.png'});
  await pp.click('#petHA');await pp.waitForTimeout(250);ov=await over(pp);check(ov<=1,`phone: the Hatch 5 results fit (overflow ${ov}px)`);
  await pp.screenshot({path:'shots/pets_hatchall_phone.png'});
  await pp.evaluate(()=>{closeModal();showTab('battle');buildField()});await pp.waitForTimeout(400);ov=await over(pp);
  const pf=await pp.evaluate(()=>{const e=document.querySelector('#petf'),f=document.querySelector('#field');if(!e)return null;const r=e.getBoundingClientRect(),q=f.getBoundingClientRect();return {in:r.left>=q.left&&r.bottom<=q.bottom+1&&r.right<=q.right,w:r.width}});
  check(ov<=1&&pf&&pf.in&&pf.w<=50,`phone: the companion sits small inside the battlefield (${pf&&pf.w}px)`);
  await pp.screenshot({path:'shots/pets_field_phone.png'});
  await pp.evaluate(()=>{showTab('heroes');hv='roster';renderHeroes()});await pp.waitForTimeout(300);ov=await over(pp);
  check(ov<=1,`phone: the Heroes tab with the Pets button and companion chip fits (overflow ${ov}px)`);
  await pp.screenshot({path:'shots/pets_heroes_phone.png'});
  await P.ctx.close();}
 // ---------------- old and broken saves ----------------
 const cases=[['an old v4.3 save with no pets',undefined,undefined],['a save with broken pet data','junk',{egg:'x'}],['a save with pet data of the wrong shape',{own:[1,2],act:5,pity:-4,bought:99,free:'yes'},{egg:-3}],
   ['a newer save with a pet this version does not know',{own:{ember:12,zzpet:4},act:'zzpet',hatched:3},{egg:4}]];
 for(const [label,pet,items] of cases){
   const init={fn:a=>{const s={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,items:Object.assign({ticket:2,dice:7},a.items||{}),units:[{id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:92,lv:5,xp:0,g:[1,2,3,4,5],t:'brave'}],team:[1,2],uid:3,seen:{3:1,92:1},welcomed:true,patch:'v4.3'};if(a.pet!==undefined)s.pet=a.pet;localStorage.setItem('hollowgate-v3',JSON.stringify(s))},arg:{pet,items}};
   const Q=await player(b,null,init);const n0=errs.length;
   const r=await Q.p.evaluate(()=>{openPets();const o={gold:S.gold,gems:S.gems,units:S.units.map(u=>u.c+':'+u.g.join('')).join(),ticket:S.items.ticket,dice:S.items.dice,egg:have('egg'),own:JSON.stringify(S.pet.own),act:S.pet.act,cards:document.querySelectorAll('#sheet .petc').length,pity:S.pet.pity,bought:S.pet.bought,auras:JSON.stringify(teamAuras(teamUnits()))};closeModal();return o});
   console.log('  '+JSON.stringify(r));
   const okBase=r.gold>=1234&&r.gems>=5678&&r.units==='3:33333,92:12345'&&r.ticket>=2&&r.dice>=7&&r.cards===d.n&&errs.length===n0;
   let okPet=true;
   // a newer version's companion is kept as it is (this page just gives no bonus for it), so nothing is lost going back
   if(label.startsWith('a newer'))okPet=r.own==='{"ember":10,"zzpet":4}'&&r.act==='zzpet'&&r.egg===5&&!/"dmg":4[1-9]/.test(r.auras);
   // free:'yes' counts as the starter egg already given; a negative egg count becomes 0
   else if(label.startsWith('a save with pet data'))okPet=r.own==='{}'&&r.act===''&&r.pity===0&&r.bought<=2&&r.egg===0;
   else okPet=r.own==='{}'&&r.egg===1;
   check(okBase&&okPet,`${label}: gold, gems, heroes and items kept, Pets works (eggs ${r.egg}, pets ${r.own})`);
   await Q.ctx.close();
 }
 // ---------------- the previous release opening a save with pets ----------------
 if(fs.existsSync('prev/site/index.html')){
   const init={fn:()=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');const s={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,items:{ticket:1,egg:3},units:[{id:1,c:90,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,seen:{90:1},welcomed:true,patch:'v9.9',pet:{own:{ember:4,fox:2},act:'fox',hatched:6,pity:3,day:'',bought:0,free:1}};localStorage.setItem('hollowgate-v3',JSON.stringify(s))}};
   const Q=await player(b,null,init,'/prev/');const n0=errs.length;
   const r=await Q.p.evaluate(async()=>{showTab('bag');S.gold+=50;save();return {gold:S.gold,units:S.units.length,pet:JSON.stringify(S.pet),egg:S.items.egg}});
   check(errs.length===n0&&r.units===1&&r.egg===3&&/"fox":2/.test(r.pet),'the previous release opens a save with pets and eggs, keeps them and saves without errors');
   await Q.p.goto('http://127.0.0.1:8797/');await Q.p.waitForTimeout(1300);
   const r2=await Q.p.evaluate(()=>({gold:S.gold,own:JSON.stringify(S.pet.own),act:S.pet.act,egg:have('egg'),hatched:S.pet.hatched}));
   check(r2.gold>=1049&&r2.own==='{"ember":4,"fox":2}'&&r2.act==='fox'&&r2.egg===3&&r2.hatched===6,'back on the new release the pets, companion and eggs are all still there');
   await Q.ctx.close();
 } else console.log('  (no previous release build to check)');
 // Claude-link and CrazyGames builds
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function openPets')&&cl.includes('HATCH44'),'Claude-link build has Pets');
 check(cg.includes('function openPets')&&cg.includes('HATCH44')&&!/hatch[^"']*(github\.io|claude\.ai)/i.test(cg),'CrazyGames build has Pets');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL pets: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
