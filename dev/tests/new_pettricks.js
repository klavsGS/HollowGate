// v6.5 Pet Tricks: every Epic and Legendary pet does a small trick in battle as the companion (pettrick.js):
// first 8 s in, then every `cd` seconds; heal, shield, haste, crit flash, stun or blast, a little stronger per level.
// Checks: version and code; the table (every Rare/Epic/Legendary pet since v6.8, no Common, valid effects, modest numbers);
// no randomness; each effect works on a real battle object; the timer (first at 8 s, then every cd, carries over
// waves, none without a companion or with a Common pet, none outside the fight); crit flash read by hit(); a real
// 2D battle shows the trick on the companion; the 3D companion cheers; the Pets window lines; the save unchanged;
// patch notes; iPhone 13 fit with screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8871;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seed=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;S.set.vfx=true;
  S.pet.own={lynx:3,ember:2,wyrm:1,beetle:5,sprite:1,owl:1,otter:1,fox:1,whale:1,ray:1};S.pet.act='lynx';S.pet.free=1;S.st.petSeen=1;S.items.egg=0;save();closeModal();showTab('battle')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const wait3d=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.rendered>5&&s.shown>0},null,{timeout:ms||20000}).then(()=>true,()=>false);
const waitPet=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.pet&&s.pet.on},null,{timeout:ms||8000}).then(()=>true,()=>false);
// keep the battle going: close windows, restart after a defeat, top the heroes up
const alive=p=>p.evaluate(()=>{if(!$('#modal').hidden)closeModal();if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});return B.phase});
// a trick seen on the 2D companion: the label with the trick's name
const waitTrick=(p,ms)=>p.waitForFunction(()=>{if(!$('#modal').hidden)closeModal();if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});
  if(B.phase==='fight'&&B.ptT>.3)B.ptT=.3;const t=$('#petf .pettk');return !!(t&&t.textContent)},null,{timeout:ms||20000,polling:100}).then(()=>true,()=>false);

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version, code, table ----------------
 const d=await p.evaluate(()=>{const kinds=['heal','shield','haste','crit','stun','blast'],cap={heal:12,shield:15,haste:30,crit:25,stun:2,blast:200};
   const ks=Object.keys(PET_TRICK);
   return {v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.TRICK65,old:['HOLLOWGATE','GO3D','HATCH44','PALS61','FOES62','DEN63','WILD64'].every(k=>CODES[k]),
     every:PETS.filter(x=>x.r>=1).every(x=>PET_TRICK[x.k]),none:PETS.filter(x=>x.r<1).every(x=>!PET_TRICK[x.k]),known:ks.every(k=>PETM[k]),
     valid:ks.every(k=>{const t=PET_TRICK[k];return t.n&&t.c&&t.cd>=15&&t.cd<=30&&Object.keys(t.e).length&&Object.keys(t.e).every(s=>kinds.includes(s)&&t.e[s].length===2&&t.e[s][0]>0&&t.e[s][1]>=0)})&&ks.every(k=>!Object.keys(PET_TRICK[k].e).some(s=>s==='haste'||s==='crit')||PET_TRICK[k].d<=6),
     modest:ks.every(k=>Object.keys(PET_TRICK[k].e).every(s=>ptVal(PET_TRICK[k],s,PET_MAX)<=cap[s])),
     over:ks.filter(k=>Object.keys(PET_TRICK[k].e).some(s=>ptVal(PET_TRICK[k],s,PET_MAX)>cap[s])).join(),
     names:new Set(ks.map(k=>PET_TRICK[k].n)).size===ks.length,
     grows:ks.every(k=>{const t=PET_TRICK[k];return Object.keys(t.e).every(s=>ptVal(t,s,PET_MAX)>=ptVal(t,s,1))}),
     desc:ks.map(k=>petTrickDesc(k,1)),descMax:petTrickDesc('wyrm',PET_MAX),
     norand:!/random/.test(petTrick.toString()+petTrickDo.toString()+petCrit.toString()),
     core:/typeof petTrick==='function'/.test(step.toString())&&/typeof petCrit==='function'/.test(hit.toString())}});
 console.log('  tricks: '+d.desc.join(' ; '));
 if(d.v==='v6.5')check(d.pn==='Pet Tricks'&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='pets',`patch ${d.v} "${d.pn}" set, the button opens Pets`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v6.5 patch-notes checks run only while v6.5 is current`);
 check(d.code&&d.code.gems===100&&d.code.egg===1&&Object.keys(d.code).length===2&&d.old,'code TRICK65 is modest (100 gems, 1 Pet Egg) and older codes are kept');
 check(d.every&&d.none&&d.known,'every Rare, Epic and Legendary pet has a trick (Rare since v6.8), Common pets none');
 check(d.valid&&d.names,'every trick is well formed (known effects, 15-30 s apart, short durations, its own name)');
 check(d.modest&&d.grows,'numbers stay modest at level 10 and grow with the level ('+d.descMax+(d.over?'; too strong: '+d.over:'')+')');
 check(d.norand,'tricks use no randomness (seeded tests and simulations are unchanged)');
 check(d.core,'step() and hit() reach the tricks through typeof guards (the node simulations run without them)');
 // ---------------- each effect on a battle object ----------------
 const fx=await p.evaluate(()=>{const mkB=k=>{S.pet.act=k;const B0=newBattle(teamUnits(),{st:1,w:1});B0.en.forEach(e=>{e.max=e.hp=1e12;e.d=0});B0.ev.length=0;return B0};
   const run=(B0,k)=>{petTrickDo(B0,petActive(),PET_TRICK[k]);return B0};const o={};
   let X=mkB('beetle');run(X,'beetle');o.shield=X.al.every(a=>Math.abs(a.shield-a.max*ptVal(PET_TRICK.beetle,'shield',5)/100)<1e-6);
   X=mkB('sprite');X.al.forEach(a=>a.hp=a.max*.5);run(X,'sprite');o.heal=X.al.every(a=>Math.abs(a.hp-a.max*.55)<1e-6);
   X=mkB('sprite');run(X,'sprite');o.healCap=X.al.every(a=>a.hp===a.max);
   X=mkB('otter');run(X,'otter');o.haste=X.al.every(a=>a.hasteUntil===X.t+4&&Math.abs(a.hasteV-.15)<1e-9);
   X=mkB('otter');X.al[0].hasteUntil=X.t+6;X.al[0].hasteV=.5;run(X,'otter');o.hasteKeep=X.al[0].hasteV===.5&&X.al[0].hasteUntil===X.t+6;
   X=mkB('lynx');run(X,'lynx');o.crit=petCrit(X)===ptVal(PET_TRICK.lynx,'crit',3);X.t+=4.01;o.critEnd=petCrit(X)===0;
   X=mkB('owl');const f=firstE(X);run(X,'owl');o.stun=f.stun>X.t+.9;
   X=mkB('wyrm');const hp=X.en.map(e=>e.hp);run(X,'wyrm');o.blast=X.en.every((e,i)=>e.hp<hp[i]);
   X=mkB('whale');X.al.forEach(a=>a.hp=a.max*.5);run(X,'whale');o.whale=X.al.every(a=>a.hp>a.max*.5&&a.shield>0);
   X=mkB('ray');const f2=firstE(X);run(X,'ray');o.ray=f2.stun>X.t&&petCrit(X)>0;
   X=mkB('fox');run(X,'fox');o.fox=X.al.every(a=>a.hasteUntil>X.t)&&petCrit(X)>0;
   o.ev=X.ev.some(e=>e.k==='pet'&&e.nm==='Aurora Dance');
   // a boss is stunned for less
   X=mkB('owl');const bf=firstE(X);bf.boss=1;run(X,'owl');o.boss=bf.stun<X.t+.6&&bf.stun>X.t;
   // the crit flash reaches hit(): all crits with the flash at 100%
   X=mkB('lynx');X.al.forEach(a=>a.cr=0);X.au.cr=0;X.ptCr={v:100,until:X.t+5};let c=0;for(let i=0;i<20;i++){X.ev.length=0;hit(X,X.al[0],firstE(X),1);if(X.ev.some(e=>e.k==='hit'&&e.crit))c++}
   X.ptCr=null;let c0=0;for(let i=0;i<20;i++){X.ev.length=0;hit(X,X.al[0],firstE(X),1);if(X.ev.some(e=>e.k==='hit'&&e.crit))c0++}o.hit=[c,c0];
   S.pet.act='lynx';return o});
 check(fx.shield,'Shell Up shields every hero for its % of max HP');
 check(fx.heal&&fx.healCap,'Prism Glow heals every hero, never above max HP');
 check(fx.haste&&fx.hasteKeep,'Splash Dash hastes the team for 4 s and keeps a stronger haste a hero already has');
 check(fx.crit&&fx.critEnd,'Shadow Pounce gives the crit flash for 4 s, then it ends');
 check(fx.stun&&fx.boss,'Rune Flash stuns the front monster (a boss for less)');
 check(fx.blast,'Sun Breath hits every monster');
 check(fx.whale&&fx.ray&&fx.fox&&fx.ev,'the two-effect tricks do both, and the battle gets the trick event');
 check(fx.hit[0]===20&&fx.hit[1]===0,`hit() reads the crit flash (${fx.hit[0]}/20 crits with it, ${fx.hit[1]}/20 without)`);
 // ---------------- the timer ----------------
 const tm=await p.evaluate(()=>{const mkB=k=>{S.pet.act=k;const B0=newBattle(teamUnits(),{st:1,w:1});B0.en.forEach(e=>{e.max=e.hp=1e12;e.d=0});return B0};
   const runTo=(B0,t)=>{while(B0.t<t)step(B0,.05)};const o={};
   let X=mkB('beetle');runTo(X,7.9);o.before=X.ptN||0;runTo(X,8.1);o.first=X.ptN;runTo(X,27.9);o.mid=X.ptN;runTo(X,28.2);o.second=X.ptN;
   X.phase='rest';const n=X.ptN,t0=X.ptT;step(X,1);o.rest=X.ptN===n&&X.ptT===t0;
   X.phase='fight';nextWave(X);X.en.forEach(e=>{e.max=e.hp=1e12;e.d=0});const left=X.ptT;o.carry=left>0&&left<20;
   X=mkB('ember');runTo(X,30);o.common=!X.ptN&&!X.ptCr;
   S.pet.act='';X=newBattle(teamUnits(),{st:1,w:1});X.en.forEach(e=>{e.max=e.hp=1e12;e.d=0});runTo(X,30);o.noPet=!X.ptN;
   X=mkB('wyrm');runTo(X,40);o.wyrm=X.ptN;
   S.pet.act='lynx';return o});
 check(tm.before===0&&tm.first===1,'the first trick comes 8 s into the battle');
 check(tm.mid===1&&tm.second===2,'then every 20 s (Epic)');
 check(tm.wyrm===2,'every 18 s for a Legendary (2 by 40 s for the Sunwyrm)');
 check(tm.rest,'no trick and no countdown between waves');
 check(tm.carry,'the countdown carries over to the next wave');
 check(tm.common&&tm.noPet,'no trick with a Common pet or with no companion');
 // ---------------- a real 2D battle ----------------
 const save0=await p.evaluate(()=>JSON.stringify({keys:Object.keys(S).sort(),pk:Object.keys(S.pet).sort(),own:S.pet.own,set:Object.keys(S.set).filter(k=>k!=='b3d').sort()}));
 await p.evaluate(()=>{startBattle();petField()});await p.waitForTimeout(400);
 check(await p.evaluate(()=>/Trick: Shadow Pounce/.test($('#petf').title)),'the companion on the field names its trick');
 const nat=await p.waitForFunction(()=>{if(!$('#modal').hidden)closeModal();if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});return (B.ptN||0)>0},null,{timeout:30000,polling:200}).then(()=>true,()=>false);
 check(nat,'a real battle: the lynx does its trick by itself');
 check(await waitTrick(p),'the trick shows on the 2D companion (label and leap)');
 const lab=await p.evaluate(()=>({t:$('#petf .pettk').textContent,cls:$('#petf').classList.contains('trick')}));
 check(lab.t==='Shadow Pounce'&&lab.cls,`the label says "${lab.t}"`);
 await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));await p.screenshot({path:shot('pettricks_battle_desktop.png')});
 const ptN0=await p.evaluate(()=>B?B.ptN||0:0);
 // the label hides 1.5 s after the trick; wait up to 5 s (a slow, loaded machine), unless a newer trick legitimately showed it again
 check(await p.waitForFunction(n0=>(!$('#petf .pettk')&&!$('#petf').classList.contains('trick'))||(B&&(B.ptN||0)>n0),ptN0,{timeout:5000,polling:100}).then(()=>true,()=>false),'the label goes away again');
 // switching companion mid-battle: the new pet's trick
 await p.evaluate(()=>{petSet('beetle');closeModal()});
 check(await waitTrick(p)&&await p.evaluate(()=>$('#petf .pettk').textContent==='Shell Up'),'a new companion brings its own trick at once');
 // ---------------- the 3D battle ----------------
 await alive(p);await p.click('#b3Btn');check(await wait3d(p),'the 3D battle starts');check(await waitPet(p),'the companion stands on the 3D field');
 const c3=await p.waitForFunction(()=>{if(!$('#modal').hidden)closeModal();if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});
   if(B.phase==='fight'&&B.ptT>.3)B.ptT=.3;return b3.pet&&(b3.pet.tricks||0)>0&&b3.pet.h.stateName()==='cheer'},null,{timeout:20000,polling:100}).then(()=>true,()=>false);
 check(c3,'the 3D companion cheers its trick');
 check(await p.evaluate(()=>{const t=$('#petf .pettk');return !t||getComputedStyle(t).visibility==='visible'}),'the trick label stays visible over the 3D field');
 await p.evaluate(()=>{S.set.b3d=false;save()});
 // ---------------- the Pets window ----------------
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal();openPets()});await p.waitForTimeout(200);
 const w=await p.evaluate(()=>{const cards=$$('#sheet .petc');const by=k=>cards.find(c=>c.querySelector('img').src===petURI(k));
   return {cur:($('#sheet .petcur .ptk')||{}).textContent||'',beetle:(by('beetle').querySelector('.ptk')||{}).textContent||'',ember:!!by('ember').querySelector('.ptk'),
     locked:cards.filter(c=>c.classList.contains('lockd')&&c.querySelector('.ptk')).length,lockedEpic:PETS.filter(x=>x.r>=1&&!S.pet.own[x.k]).length,
     tricks:cards.filter(c=>c.querySelector('.ptk')).length,epic:PETS.filter(x=>x.r>=1).length,want:petTrickDesc('beetle',5)}});
 check(/Shell Up/.test(w.cur)&&/10\.8% HP/.test(w.cur)&&w.want.includes('10.8% HP'),`the companion card shows its trick ("${w.cur}")`);
 check(/Shell Up/.test(w.beetle)&&/10\.8% HP/.test(w.beetle),'the beetle card shows its trick at level 5 (10.8% shield)');
 check(!w.ember&&w.tricks===w.epic&&w.locked===w.lockedEpic,`only Rare, Epic and Legendary cards show a trick (${w.tricks}), locked ones by name`);
 await p.screenshot({path:shot('pettricks_pets_desktop.png')});
 await p.evaluate(()=>closeModal());
 // ---------------- the save ----------------
 const save1=await p.evaluate(()=>JSON.stringify({keys:Object.keys(S).sort(),pk:Object.keys(S.pet).sort(),own:S.pet.own,set:Object.keys(S.set).filter(k=>k!=='b3d').sort()}));
 check(save0===save1,'the save has no new fields; pets untouched');
 check(await p.evaluate(()=>!/ptT|ptCr|ptN/.test(JSON.stringify(S))),'nothing about tricks is saved');
 await p.reload();await p.waitForTimeout(1500);
 check(await p.evaluate(()=>S.units.length===4&&S.gems>=60000&&S.pet.own.beetle===5&&S.pet.act==='beetle'),'progress and pets survive a reload');
 // ---------------- patch notes ----------------
 await p.evaluate(()=>patchNotes(true));await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({n:document.querySelectorAll('#modal .qlist .q').length,btn:(document.querySelector('#pnGo')||{}).textContent}));
 check(pn.n>=3&&pn.n<=5&&pn.btn===d.go[0],`patch notes show ${pn.n} notes and the button "${pn.btn}"`);
 if(d.v==='v6.5'){await p.click('#pnGo');await p.waitForTimeout(300);check(await p.evaluate(()=>!$('#modal').hidden&&!!$('#sheet .petcur .ptk')),'the patch notes button opens Pets with the tricks')}
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{S.pet.act='wyrm';save();startBattle();petField()});
 check(await waitTrick(p),'iPhone 13: the Sunwyrm breathes in battle');
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen during a trick ('+(await over(p))+'px over)');
 const fit=await p.evaluate(()=>{const t=$('#petf .pettk');if(!t)return true;const r=t.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1});
 check(fit,'iPhone 13: the trick label fits on screen');
 await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));await p.screenshot({path:shot('pettricks_battle_phone.png')});
 await p.evaluate(()=>{closeModal();openPets()});await p.waitForTimeout(300);
 check(await over(p)<=0,'iPhone 13: the Pets window fits');
 const cw=await p.evaluate(()=>$$('#sheet .petc,#sheet .petcur').every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1}));
 check(cw,'iPhone 13: every pet card with its trick line fits');
 await p.screenshot({path:shot('pettricks_pets_phone.png')});
 await p.evaluate(()=>{const g=$$('#sheet .petc').find(c=>c.querySelector('.ptk'));if(g)g.scrollIntoView({block:'center'})});await p.waitForTimeout(200);
 await p.screenshot({path:shot('pettricks_cards_phone.png')});
 await ctx.close();
 // ---------------- CDN blocked: 3D falls back, tricks still show ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.evaluate(()=>{startBattle();petField()});await p.click('#b3Btn').catch(()=>{});await p.waitForTimeout(1500);
 check(await waitTrick(p),'CDN blocked: the trick still shows on the 2D companion');
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v6.4',
     reach:{0:6},stage:6,wave:3,items:{dice:4,egg:2},pet:{own:{wyrm:4,ember:1,ray:2},act:'wyrm',hatched:5,pity:3,day:'',bought:0,free:1},set:{b3d:true,p3d:false}};
   p=await open(ctx,U+'/site/','new',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r1=await p.evaluate(()=>{closeModal();startBattle();for(let i=0;i<200&&B.phase==='fight';i++)step(B,.05);showTab('battle');save();return {own:JSON.stringify(S.pet.own),gold:S.gold,p3d:S.set.p3d}});
   check(r1.own==='{"wyrm":4,"ember":1,"ray":2}'&&r1.gold>=999&&r1.p3d===false,'an old save opens on the new release and battles with tricks');
   const n0=errs.length;await p.goto(U+'/prev/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>{closeModal();S.gold+=10;openPets();const o={own:JSON.stringify(S.pet.own),act:S.pet.act};closeModal();save();return o});
   check(errs.length===n0&&r2.own==='{"wyrm":4,"ember":1,"ray":2}'&&r2.act==='wyrm','the previous release opens it without errors, pets kept');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r3=await p.evaluate(()=>({own:JSON.stringify(S.pet.own),act:S.pet.act,gold:S.gold,h:S.pet.hatched,pity:S.pet.pity,dice:S.items.dice,egg:S.items.egg,u:S.units.length}));
   check(r3.own==='{"wyrm":4,"ember":1,"ray":2}'&&r3.act==='wyrm'&&r3.gold>=1009&&r3.h===5&&r3.pity===3&&r3.dice===4&&r3.egg===2&&r3.u===1,'back on the new release every pet, item and the gold are kept');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate(()=>{startBattle();petField()});check(await waitTrick(p),'Claude-link build: the trick shows in battle');await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('Shadow Pounce')&&clH.includes('TRICK65'),'Claude-link complete document has the tricks');
 check(cg.includes('Shadow Pounce')&&cg.includes('TRICK65'),'CrazyGames build has the tricks');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
