// v6.7 Trick Charge: a small ring on the 2D companion fills toward its next trick (pettrick.js petCharge/petRingTick),
// glowing in the last 2 s, and a glow ring at the 3D companion's feet brightens the same way (battle3d.js).
// Checks: version and code; petCharge maths (first 8 s, then cd, paused between waves, never touches the timer, null
// for Common/Rare pets or no companion); the ring in a real 2D battle fills, glows when near, drains after the trick,
// hidden for a pet without a trick; no extra writes when nothing moves; the 3D glow (mesh, opacity grows, counted);
// tricks still fire on the same timing; the save unchanged; patch notes; iPhone 13 fit with screenshots; CDN blocked;
// the previous release both ways; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8873;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seed=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;S.set.vfx=true;
  S.pet.own={lynx:3,ember:2,wyrm:1,beetle:5,sprite:1,owl:1,otter:1,fox:1,whale:1,ray:1};S.pet.act='beetle';S.pet.free=1;S.st.petSeen=1;S.items.egg=0;save();closeModal();showTab('battle')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const wait3d=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.rendered>5&&s.shown>0},null,{timeout:ms||20000}).then(()=>true,()=>false);
const waitPet=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.pet&&s.pet.on},null,{timeout:ms||8000}).then(()=>true,()=>false);
// keep the battle going and in the fight: close windows, restart after a defeat, top the heroes and the monsters up
const keep=`if(!$('#modal').hidden)closeModal();if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});B.en.forEach(e=>{if(e.alive)e.hp=e.max});`;
const ringP=p=>p.evaluate(()=>{const r=$('#petf .ptchg');return r&&!r.hasAttribute('hidden')?+(r.dataset.p||0):-1});

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version and code ----------------
 const d=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.CHARGE67,old:['HOLLOWGATE','GO3D','HATCH44','PALS61','DEN63','WILD64','TRICK65','VISIT66'].every(k=>CODES[k]),
   notes:NOTES.length,frame:/petRingTick/.test(frameBody.toString())}));
 if(d.v==='v6.7')check(d.pn==='Trick Charge'&&d.go&&d.go[0]&&d.go[1]==='battle',`patch ${d.v} "${d.pn}" set, the button opens the Battle tab`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v6.7 patch-notes checks run only while v6.7 is current`);
 check(d.code&&d.code.gems===100&&d.code.dice===2&&Object.keys(d.code).length===2&&d.old,'code CHARGE67 is modest (100 gems, 2 Stat Dice) and older codes are kept');
 check(d.notes>=3&&d.notes<=5&&d.frame,`${d.notes} patch notes; the frame loop ticks the ring`);
 const save0=await p.evaluate(()=>JSON.stringify({keys:Object.keys(S).sort(),pk:Object.keys(S.pet).sort(),own:S.pet.own,set:Object.keys(S.set).filter(k=>k!=='b3d').sort()}));
 // ---------------- petCharge maths ----------------
 const m=await p.evaluate(()=>{const o={};
   o.noB=petCharge(null)===null;
   const F={phase:'fight',t:0,al:[],en:[]};// a stand-in battle object (petCharge only reads ptT/ptN)
   o.start=petCharge(F);o.untouched=F.ptT===undefined;
   F.ptT=4;o.half=petCharge(F);o.untouched2=F.ptT===4;
   F.ptT=PET_TRICK.beetle.cd;F.ptN=1;o.after=petCharge(F);
   F.ptT=5;o.late=petCharge(F);F.ptT=-1;o.over=petCharge(F);
   S.pet.act='ember';o.common=petCharge(F);S.pet.act='beetle';
   const act=S.pet.act;S.pet.act='';o.none=petCharge(F);S.pet.act=act;
   o.bc=PET_TRICK.beetle.c;o.html=petRingHTML('beetle');o.htmlEmber=petRingHTML('ember');
   o.norand=!/random/.test(petCharge.toString()+petRingTick.toString());
   return o});
 check(m.noB&&m.start&&m.start.p===0&&m.start.left===8&&m.untouched,'before the battle clock starts the charge is empty (8 s to the first trick) and the timer is untouched');
 check(m.half&&m.half.p===.5&&m.half.left===4&&m.untouched2,'halfway to the first trick the charge is 0.5');
 check(m.after&&m.after.p===0&&m.late&&Math.abs(m.late.p-.75)<.001&&m.over.p===1,'after a trick it counts the 20 s cooldown (0, then 0.75 at 5 s left, full at 0)');
 check(m.start.c===m.bc&&m.start.n==='Shell Up','the charge carries the trick colour and name');
 check(m.common===null&&m.none===null,'no charge for a Common pet or with no companion');
 check(/class="ptchg"/.test(m.html)&&m.htmlEmber==='','the ring is drawn only for pets with a trick');
 check(m.norand,'no randomness in the charge (seeded tests unchanged)');
 // ---------------- the ring in a real 2D battle ----------------
 await p.evaluate(()=>{closeModal();startBattle();petField()});await p.waitForTimeout(300);
 const r0=await ringP(p);check(r0>=0&&r0<.25,`the 2D companion wears the ring, nearly empty at the start (${r0})`);
 const fill=await p.waitForFunction(k=>{eval(k);return +($('#petf .ptchg').dataset.p||0)>=.5},keep,{timeout:15000,polling:100}).then(()=>true,()=>false);
 check(fill,'the ring fills as the battle goes on');
 const near=await p.waitForFunction(k=>{eval(k);if(B.phase==='fight'&&B.ptT>1.5)B.ptT=1.5;const r=$('#petf .ptchg');return r.classList.contains('soon')&&+r.dataset.p>=.9},keep,{timeout:10000,polling:50}).then(()=>true,()=>false);
 check(near,'the ring is nearly full and glows in the last 2 s');
 const geo=await p.evaluate(()=>{const r=$('#petf .ptchg').getBoundingClientRect(),i=$('#petf img').getBoundingClientRect(),f=$('#field').getBoundingClientRect(),c=$('#petf .ptchg .fg');
   return {w:r.width,inside:r.left>=f.left-1&&r.right<=f.right+1&&r.top>=f.top-1,near:Math.abs(r.right-i.right)<16&&Math.abs(r.top-i.top)<16,stroke:getComputedStyle(c).stroke}});
 check(geo.w>=14&&geo.w<=24&&geo.inside&&geo.near,`the ring sits at the pet's top corner inside the field (${geo.w}px)`);
 check(/rgb/.test(geo.stroke)&&geo.stroke!=='rgb(255, 255, 255)','the ring is drawn in the trick colour ('+geo.stroke+')');
 await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));await p.screenshot({path:shot('trickcharge_battle_desktop.png')});
 const n0=await p.evaluate(()=>B.ptN||0);
 const drain=await p.waitForFunction(([k,n])=>{eval(k);if(B.phase==='fight'&&B.ptT>.3)B.ptT=.3;return (B.ptN||0)>n&&+$('#petf .ptchg').dataset.p<.3&&!$('#petf .ptchg').classList.contains('soon')},[keep,n0],{timeout:15000,polling:50}).then(()=>true,()=>false);
 check(drain,'the trick fires and the ring starts over');
 // tricks keep their timing: the ring only reads the timer
 const tm=await p.evaluate(()=>{closeModal();startBattle();petField();const o=[];for(const v of [undefined,7.3,0.4]){B.ptT=v;B.phase='fight';for(let i=0;i<10;i++)petRingTick();o.push(B.ptT===v)}
   B.ptT=undefined;for(let i=0;i<20;i++){step(B,.05);petRingTick()}o.push(B.phase!=='fight'||B.ptT<8);return o});
 check(tm.every(Boolean),'the ring never changes the trick timer, and the timer still counts down ('+tm+')');
 // writes only when it moves: between waves (paused) the ring is not rewritten
 const quiet=await p.evaluate(()=>{const r=$('#petf .ptchg'),fg=r.lastChild;let n=0;const o=new MutationObserver(l=>n+=l.length);o.observe(fg,{attributes:true});
   B.phase='rest';B.rest=99;for(let i=0;i<30;i++)petRingTick();return new Promise(res=>setTimeout(()=>{o.disconnect();B.rest=0;B.phase='fight';res(n)},50))});
 check(quiet===0,`a paused charge does not rewrite the ring (${quiet} writes)`);
 // a pet without a trick: no ring
 await p.evaluate(()=>{S.pet.act='ember';petField();petRingTick()});
 check(await p.evaluate(()=>!$('#petf .ptchg')),'a Common companion has no ring');
 await p.evaluate(()=>{S.pet.act='beetle';save();petField();petRingTick()});
 check(await p.evaluate(()=>!!$('#petf .ptchg')&&!$('#petf .ptchg').hasAttribute('hidden')),'switching back to an Epic pet brings the ring back');
 // ---------------- the 3D battle ----------------
 await p.evaluate(k=>{eval(k)},keep);await p.click('#b3Btn');check(await wait3d(p),'the 3D battle starts');check(await waitPet(p),'the companion stands on the 3D field');
 const g0=await p.evaluate(k=>{eval(k);B.ptT=PET_TRICK_FIRST;B.ptN=0;return new Promise(r=>setTimeout(()=>r(b3Stats().pet),300))},keep);
 check(g0&&g0.glow&&g0.glow.on&&g0.meshes>=2,`the 3D companion has its glow ring (counted in its ${g0&&g0.meshes} meshes)`);
 const g1=await p.waitForFunction(k=>{eval(k);if(B.phase==='fight'&&B.ptT>1.2)B.ptT=1.2;const s=b3Stats().pet;return s&&s.glow&&s.glow.p>.8?s.glow:null},keep,{timeout:10000,polling:50}).then(h=>h.jsonValue(),()=>null);
 check(g1&&g0.glow&&g1.op>g0.glow.op+.2,`the glow brightens toward the trick (${g0.glow&&g0.glow.op} -> ${g1&&g1.op})`);
 const sz=await p.evaluate(()=>{const v=new b3.T3.Vector3(),w=F=>{F.sh.getWorldScale(v);return v.x};const fw=$('#field').clientWidth;
   b3.pet.glow.getWorldScale(v);const gw=v.x,pw=$('#petf img').getBoundingClientRect().width;
   const on=b3.al.concat(b3.en).filter(F=>F.on);return {fw,gw,pw,max:Math.max(...on.map(w),w(b3.pet)),bad:on.filter(F=>!isFinite(F.s)).length}});
 check(sz.max<sz.fw*.3&&!sz.bad,`3D shadows sit under their figures, not over the field (widest ${Math.round(sz.max)}px of ${sz.fw}px, ${sz.bad} with no size; v6.7 fix, only figures on show)`);
 check(sz.gw>sz.pw*.6&&sz.gw<sz.pw*2.5,`the glow ring is about the pet's size (${Math.round(sz.gw)}px for a ${Math.round(sz.pw)}px pet)`);
 check(await p.evaluate(()=>{const r=$('#petf .ptchg');return !!r&&getComputedStyle(r).visibility==='visible'&&!r.hasAttribute('hidden')}),'the 2D ring stays visible over the 3D field');
 await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));await p.waitForTimeout(150);await p.screenshot({path:shot('trickcharge_3d_desktop.png')});
 const before=await p.evaluate(()=>b3Stats().meshes);
 await p.evaluate(()=>{S.pet.act='ember';petField();b3PetSync()});
 const g2=await p.evaluate(()=>({pet:b3Stats().pet,m:b3Stats().meshes}));
 check(g2.pet&&g2.pet.glow===null&&g2.m>0,'a pet without a trick has no glow ring');
 await p.evaluate(()=>{S.pet.act='beetle';save();petField();b3PetSync();S.set.b3d=false;save()});
 // ---------------- the save ----------------
 const save1=await p.evaluate(()=>JSON.stringify({keys:Object.keys(S).sort(),pk:Object.keys(S.pet).sort(),own:S.pet.own,set:Object.keys(S.set).filter(k=>k!=='b3d').sort()}));
 check(save0===save1,'the save has no new fields; pets untouched');
 await p.reload();await p.waitForTimeout(1500);
 check(await p.evaluate(()=>S.units.length===4&&S.gems>=60000&&S.pet.own.beetle===5&&S.pet.act==='beetle'),'progress and pets survive a reload');
 // ---------------- patch notes ----------------
 await p.evaluate(()=>patchNotes(true));await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({n:document.querySelectorAll('#modal .qlist .q').length,btn:(document.querySelector('#pnGo')||{}).textContent}));
 check(pn.n>=3&&pn.n<=5&&pn.btn===d.go[0],`patch notes show ${pn.n} notes and the button "${pn.btn}"`);
 await p.click('#pnGo');await p.waitForTimeout(300);check(await p.evaluate(()=>{const win=PATCH_GO[2]&&!['b3d','newban','traits'].includes(PATCH_GO[2]);return tab===PATCH_GO[1]&&(win?!$('#modal').hidden:$('#modal').hidden)}),'the patch notes button goes to its tab (and its window, if any; b3d, newban and traits open none)');// v7.0: 'b3d' turns 3D battles on
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{S.pet.act='wyrm';save();startBattle();petField()});
 const ph=await p.waitForFunction(k=>{eval(k);if(B.phase==='fight'&&B.ptT>1.5)B.ptT=1.5;const r=$('#petf .ptchg');return r&&r.classList.contains('soon')},keep,{timeout:10000,polling:50}).then(()=>true,()=>false);
 check(ph,'iPhone 13: the Sunwyrm ring fills and glows');
 const pg=await p.evaluate(()=>{const r=$('#petf .ptchg').getBoundingClientRect(),f=$('#field').getBoundingClientRect();return {w:r.width,ok:r.left>=-1&&r.right<=innerWidth+1&&r.right<=f.right+1&&r.top>=f.top-2}});
 check(pg.ok&&pg.w>=12&&pg.w<=18,`iPhone 13: the ring is small and on screen (${pg.w}px)`);
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));await p.screenshot({path:shot('trickcharge_battle_phone.png')});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.evaluate(()=>{startBattle();petField()});await p.click('#b3Btn').catch(()=>{});await p.waitForTimeout(1500);
 check(await p.waitForFunction(k=>{eval(k);return +($('#petf .ptchg')||{dataset:{}}).dataset.p>=.2},keep,{timeout:15000,polling:100}).then(()=>true,()=>false),'CDN blocked: the 2D ring still fills');
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v6.6',
     reach:{0:6},stage:6,wave:3,items:{dice:4,egg:2},pet:{own:{wyrm:4,ember:1,ray:2},act:'ray',hatched:5,pity:3,day:'',bought:0,free:1},set:{b3d:false,p3d:true}};
   p=await open(ctx,U+'/site/','new',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r1=await p.evaluate(()=>{closeModal();showTab('battle');startBattle();petField();for(let i=0;i<60&&B.phase==='fight';i++){step(B,.05);petRingTick()}save();return {own:JSON.stringify(S.pet.own),gold:S.gold,ring:!!$('#petf .ptchg')}});
   check(r1.own==='{"wyrm":4,"ember":1,"ray":2}'&&r1.gold>=999&&r1.ring,'an old save opens on the new release with the ring on its Storm Ray');
   const n0=errs.length;await p.goto(U+'/prev/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>{closeModal();S.gold+=10;const o={own:JSON.stringify(S.pet.own),act:S.pet.act};save();return o});
   check(errs.length===n0&&r2.own==='{"wyrm":4,"ember":1,"ray":2}'&&r2.act==='ray','the previous release opens it without errors, pets kept');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r3=await p.evaluate(()=>({own:JSON.stringify(S.pet.own),act:S.pet.act,gold:S.gold,h:S.pet.hatched,pity:S.pet.pity,dice:S.items.dice,egg:S.items.egg,u:S.units.length}));
   check(r3.own==='{"wyrm":4,"ember":1,"ray":2}'&&r3.act==='ray'&&r3.gold>=1009&&r3.h===5&&r3.pity===3&&r3.dice>=4&&r3.egg===2&&r3.u===1,'back on the new release every pet, item and the gold are kept');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate(()=>{startBattle();petField()});
 check(await p.waitForFunction(k=>{eval(k);return +($('#petf .ptchg')||{dataset:{}}).dataset.p>=.2},keep,{timeout:15000,polling:100}).then(()=>true,()=>false),'Claude-link build: the ring fills in battle');
 await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('petRingTick')&&clH.includes('CHARGE67'),'Claude-link complete document has the charge ring');
 check(cg.includes('petRingTick')&&cg.includes('CHARGE67'),'CrazyGames build has the charge ring');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
