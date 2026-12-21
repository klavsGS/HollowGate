// v6.8 Little Tricks: every Rare pet does a smaller trick in battle as the companion, every 24 s (pettrick.js PET_TRICK).
// Checks: version and code; the Rare table (every Rare pet, cd 24, smaller than the Epic trick of the same kind at every
// level, modest, grows with level, no randomness); each Rare effect on a real battle object; the timer (first at 8 s,
// then every 24 s); Epic and Legendary tricks unchanged; a real 2D battle shows a Rare trick and its charge ring; the
// 3D companion's glow; the Pets window and the den lines; the save unchanged; patch notes and button; iPhone 13 fit
// with screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8874;
const RARE=['finch','frost','shell','magpie','hog'];
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seed=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;S.set.vfx=true;
  S.pet.own={shell:4,finch:1,frost:2,magpie:1,hog:3,ember:2,beetle:2,wyrm:1};S.pet.act='shell';S.pet.free=1;S.st.petSeen=1;S.items.egg=0;save();closeModal();showTab('battle')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const wait3d=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.rendered>5&&s.shown>0},null,{timeout:ms||20000}).then(()=>true,()=>false);
const waitPet=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.pet&&s.pet.on},null,{timeout:ms||8000}).then(()=>true,()=>false);
const keep=`if(!$('#modal').hidden)closeModal();if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});`;
// a trick seen on the 2D companion: the label with the trick's name
const waitTrick=(p,nm,ms)=>p.waitForFunction(([k,nm])=>{eval(k);if(B.phase==='fight'&&B.ptT>.3)B.ptT=.3;const t=$('#petf .pettk');return !!(t&&t.textContent===nm)},[keep,nm],{timeout:ms||20000,polling:100}).then(()=>true,()=>false);

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version, code, table ----------------
 const d=await p.evaluate(R=>{const o={v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.LITTLE68,old:['HOLLOWGATE','GO3D','HATCH44','WILD64','TRICK65','VISIT66','CHARGE67'].every(k=>CODES[k]),notes:NOTES.length};
   const rare=PETS.filter(x=>x.r===1).map(x=>x.k);o.rare=rare.join();o.all=rare.every(k=>PET_TRICK[k]);
   o.cd=rare.every(k=>PET_TRICK[k].cd===24);
   // the strongest Epic value of each kind, at each level: a Rare trick stays below it
   const epic=PETS.filter(x=>x.r===2).map(x=>x.k);
   o.smaller=rare.every(k=>Object.keys(PET_TRICK[k].e).every(s=>{const es=epic.filter(e=>PET_TRICK[e].e[s]);if(!es.length)return true;
     for(let lv=1;lv<=PET_MAX;lv++){const best=Math.max(...es.map(e=>ptVal(PET_TRICK[e],s,lv)));if(ptVal(PET_TRICK[k],s,lv)>best*.65)return false}return true}));
   o.grows=rare.every(k=>Object.keys(PET_TRICK[k].e).every(s=>ptVal(PET_TRICK[k],s,PET_MAX)>ptVal(PET_TRICK[k],s,1)));
   o.names=new Set(Object.keys(PET_TRICK).map(k=>PET_TRICK[k].n)).size===Object.keys(PET_TRICK).length;
   o.kinds=new Set(rare.map(k=>Object.keys(PET_TRICK[k].e).join())).size===rare.length;
   o.single=rare.every(k=>Object.keys(PET_TRICK[k].e).length===1);
   // the Epic and Legendary tricks are exactly as in v6.5
   o.old=JSON.stringify(['lynx','sprite','owl','otter','beetle','wyrm','fox','whale','ray'].map(k=>[PET_TRICK[k].cd,PET_TRICK[k].e]));
   o.desc=rare.map(k=>petTrickDesc(k,1)+' | Lv10 '+petTrickDesc(k,PET_MAX));
   o.norand=!/random/.test(petTrick.toString()+petTrickDo.toString());
   return o},RARE);
 console.log('  rare tricks: '+d.desc.join(' ; '));
 if(d.v==='v6.8')check(d.pn==='Little Tricks'&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='pets',`patch ${d.v} "${d.pn}" set, the button opens Pets`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v6.8 patch-notes checks run only while v6.8 is current`);
 check(d.code&&d.code.gems===100&&d.code.egg===1&&Object.keys(d.code).length===2&&d.old,'code LITTLE68 is modest (100 gems, 1 Pet Egg) and older codes are kept');
 check(d.notes>=3&&d.notes<=5,`${d.notes} patch notes`);
 check(d.rare===RARE.join()&&d.all,'every Rare pet has a trick ('+d.rare+')');
 check(d.cd&&d.single&&d.kinds,'Rare tricks come every 24 s, one effect each, each a different kind');
 check(d.smaller,'at every level a Rare trick is at most 65% of the strongest Epic trick of its kind');
 check(d.grows&&d.names,'Rare tricks grow with the level and every trick has its own name');
 check(d.old===JSON.stringify([[20,{crit:[12,1.2],blast:[60,6]}],[20,{heal:[5,.5]}],[20,{stun:[1,.05],blast:[50,5]}],[20,{haste:[15,1.5]}],[20,{shield:[8,.7]}],[18,{blast:[100,10]}],[18,{haste:[15,1.5],crit:[8,.8]}],[18,{heal:[6,.6],shield:[6,.6]}],[18,{stun:[1.2,.06],crit:[10,1]}]]),'Epic and Legendary tricks are unchanged');
 check(d.norand,'tricks use no randomness');
 // ---------------- each effect on a battle object ----------------
 const fx=await p.evaluate(()=>{const mkB=k=>{S.pet.act=k;const B0=newBattle(teamUnits(),{st:1,w:1});B0.en.forEach(e=>{e.max=e.hp=1e12;e.d=0});B0.ev.length=0;return B0};
   const run=(B0,k)=>{petTrickDo(B0,petActive(),PET_TRICK[k]);return B0};const o={};
   let X=mkB('shell');run(X,'shell');o.shield=X.al.every(a=>Math.abs(a.shield-a.max*ptVal(PET_TRICK.shell,'shield',4)/100)<1e-6);
   X=mkB('hog');X.al.forEach(a=>a.hp=a.max*.5);run(X,'hog');o.heal=X.al.every(a=>Math.abs(a.hp-a.max*(.5+ptVal(PET_TRICK.hog,'heal',3)/100))<1e-6);
   X=mkB('finch');run(X,'finch');o.haste=X.al.every(a=>a.hasteUntil===X.t+3&&Math.abs(a.hasteV-.08)<1e-9);
   X=mkB('finch');X.al[0].hasteUntil=X.t+6;X.al[0].hasteV=.3;run(X,'finch');o.hasteKeep=X.al[0].hasteV===.3;
   X=mkB('frost');const f=firstE(X);run(X,'frost');o.stun=f.stun>X.t+.55&&f.stun<X.t+1;
   X=mkB('magpie');const hp=X.en.map(e=>e.hp);run(X,'magpie');o.blast=X.en.every((e,i)=>e.hp<hp[i]);
   o.ev=X.ev.some(e=>e.k==='pet'&&e.nm==='Coin Toss');
   // the timer: first at 8 s, then every 24 s
   X=mkB('frost');const runTo=t=>{while(X.t<t)step(X,.05)};runTo(7.9);o.before=X.ptN||0;runTo(8.1);o.first=X.ptN;runTo(31.9);o.mid=X.ptN;runTo(32.2);o.second=X.ptN;
   // the charge maths for a Rare pet
   const F={phase:'fight',t:0,al:[],en:[],ptT:12,ptN:1};S.pet.act='hog';const c=petCharge(F);o.charge=c&&c.p===.5&&c.n==='Bramble Mend';
   S.pet.act='shell';return o});
 check(fx.shield,'Pebble Guard shields every hero for its % of max HP');
 check(fx.heal,'Bramble Mend heals every hero');
 check(fx.haste&&fx.hasteKeep,'Spark Flutter hastes the team for 3 s and keeps a stronger haste');
 check(fx.stun,'Frost Nip stuns the front monster briefly');
 check(fx.blast&&fx.ev,'Coin Toss hits every monster, and the battle gets the trick event');
 check(fx.before===0&&fx.first===1&&fx.mid===1&&fx.second===2,'the first Rare trick comes at 8 s, then every 24 s');
 check(fx.charge,'the charge ring counts down a Rare trick (half way at 12 s of 24)');
 // ---------------- a real 2D battle ----------------
 const save0=await p.evaluate(()=>JSON.stringify({keys:Object.keys(S).sort(),pk:Object.keys(S.pet).sort(),own:S.pet.own,set:Object.keys(S.set).filter(k=>k!=='b3d').sort()}));
 await p.evaluate(()=>{startBattle();petField()});await p.waitForTimeout(400);
 check(await p.evaluate(()=>/Trick: Pebble Guard/.test($('#petf').title)&&!!$('#petf .ptchg')),'the Rare companion on the field names its trick and wears the charge ring');
 const nat=await p.waitForFunction(k=>{eval(k);return (B.ptN||0)>0},keep,{timeout:30000,polling:200}).then(()=>true,()=>false);
 check(nat,'a real battle: Pebbleshell does its trick by itself');
 check(await waitTrick(p,'Pebble Guard'),'the trick shows on the 2D companion');
 await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));await p.screenshot({path:shot('littletricks_battle_desktop.png')});
 for(const k of ['magpie','frost']){await p.evaluate(k=>{petSet(k);closeModal();petField()},k);
   const nm=await p.evaluate(k=>PET_TRICK[k].n,k);check(await waitTrick(p,nm),`switching to ${k}: "${nm}" shows in battle`)}
 // ---------------- the 3D battle ----------------
 await p.evaluate(k=>{eval(k);petSet('hog');closeModal();petField()},keep);await p.click('#b3Btn');
 check(await wait3d(p)&&await waitPet(p),'the 3D battle starts with the Bramblehog');
 const g=await p.waitForFunction(k=>{eval(k);const s=b3Stats().pet;return s&&s.glow&&s.glow.on?s.glow:null},keep,{timeout:10000,polling:100}).then(h=>h.jsonValue(),()=>null);
 check(!!g,'the 3D Rare companion has its glow ring');
 const c3=await p.waitForFunction(k=>{eval(k);if(B.phase==='fight'&&B.ptT>.3)B.ptT=.3;return b3.pet&&(b3.pet.tricks||0)>0},keep,{timeout:20000,polling:100}).then(()=>true,()=>false);
 check(c3,'the 3D Rare companion cheers its trick');
 await p.evaluate(()=>{S.set.b3d=false;save()});
 // ---------------- the Pets window and the den ----------------
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal();S.pet.act='shell';save();openPets()});await p.waitForTimeout(300);
 const w=await p.evaluate(()=>{const cards=$$('#sheet .petc');const by=k=>cards.find(c=>c.querySelector('img').src===petURI(k));
   return {cur:($('#sheet .petcur .ptk')||{}).textContent||'',hog:(by('hog').querySelector('.ptk')||{}).textContent||'',ember:!!by('ember').querySelector('.ptk'),
     want:petTrickDesc('hog',3),foot:/Rare, Epic and Legendary companions do a trick/.test($('#sheet').textContent)}});
 check(/Pebble Guard/.test(w.cur),`the companion card shows its Rare trick ("${w.cur}")`);
 check(/Bramble Mend/.test(w.hog)&&w.hog.includes(w.want.slice(w.want.indexOf(': ')+2)),`the Bramblehog card shows its trick at level 3 ("${w.hog}")`);
 check(!w.ember&&w.foot,'Common cards show no trick; the window says which companions do tricks');
 await p.screenshot({path:shot('littletricks_pets_desktop.png')});
 await p.evaluate(()=>petView('magpie'));await p.waitForTimeout(400);
 check(await p.evaluate(()=>/Coin Toss/.test(($('#petInfo .ptk')||{}).textContent||'')),'visiting Coinbeak in the den shows its trick');
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 // ---------------- the save ----------------
 const save1=await p.evaluate(()=>JSON.stringify({keys:Object.keys(S).sort(),pk:Object.keys(S.pet).sort(),own:S.pet.own,set:Object.keys(S.set).filter(k=>k!=='b3d').sort()}));
 check(save0===save1,'the save has no new fields; pets untouched');
 check(await p.evaluate(()=>!/ptT|ptCr|ptN/.test(JSON.stringify(S))),'nothing about tricks is saved');
 await p.reload();await p.waitForTimeout(1500);
 check(await p.evaluate(()=>S.units.length===4&&S.gems>=60000&&S.pet.own.shell===4&&S.pet.act==='shell'),'progress and pets survive a reload');
 // ---------------- patch notes ----------------
 await p.evaluate(()=>patchNotes(true));await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({n:document.querySelectorAll('#modal .qlist .q').length,btn:(document.querySelector('#pnGo')||{}).textContent}));
 check(pn.n>=3&&pn.n<=5&&pn.btn===d.go[0],`patch notes show ${pn.n} notes and the button "${pn.btn}"`);
 if(d.v==='v6.8'){await p.click('#pnGo');await p.waitForTimeout(400);check(await p.evaluate(()=>!$('#modal').hidden&&!!$('#sheet .petcur .ptk')),'the patch notes button opens Pets')}
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{S.pet.act='magpie';save();startBattle();petField()});
 check(await waitTrick(p,'Coin Toss'),'iPhone 13: Coinbeak tosses coins in battle');
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen during a trick ('+(await over(p))+'px over)');
 const fit=await p.evaluate(()=>{const t=$('#petf .pettk');if(!t)return true;const r=t.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1});
 check(fit,'iPhone 13: the trick label fits on screen');
 await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));await p.screenshot({path:shot('littletricks_battle_phone.png')});
 // v6.8 polish: a toast with a bold word keeps it in the sentence (one text span in the flex row)
 const ts=await p.evaluate(()=>{toast('New title unlocked: <b>Beastfriend</b>. Equip it on your Profile.','gold');toast(`${ic('egg','s')} A free <b>Pet Egg</b>!`);
   const t=[...$$('#toasts .tst')].slice(-2);return t.map(e=>[...e.children].map(c=>c.tagName).join()+'|'+e.textContent.trim())});
 check(ts[0]==='SPAN|New title unlocked: Beastfriend. Equip it on your Profile.'&&ts[1]==='IMG,SPAN|A free Pet Egg!','toasts keep bold words inside their sentence ('+ts.join(' ; ')+')');
 await p.evaluate(()=>{closeModal();openPets()});await p.waitForTimeout(400);
 check(await over(p)<=0,'iPhone 13: the Pets window fits ('+(await over(p))+'px over)');
 await p.evaluate(()=>{const c=$$('#sheet .petc').find(c=>c.querySelector('img').src===petURI('finch'));if(c)c.scrollIntoView({block:'center'})});
 await p.screenshot({path:shot('littletricks_pets_phone.png')});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.evaluate(()=>{S.pet.act='finch';save();startBattle();petField()});await p.click('#b3Btn').catch(()=>{});await p.waitForTimeout(1500);
 check(await waitTrick(p,'Spark Flutter'),'CDN blocked: the Sparkfinch trick still shows in 2D');
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v6.7',
     reach:{0:6},stage:6,wave:3,items:{dice:4,egg:2},pet:{own:{shell:4,ember:1,hog:2},act:'hog',hatched:5,pity:3,day:'',bought:0,free:1},set:{b3d:false,p3d:true}};
   p=await open(ctx,U+'/site/','new',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r1=await p.evaluate(()=>{closeModal();showTab('battle');startBattle();petField();for(let i=0;i<200&&B.phase==='fight';i++)step(B,.05);save();return {own:JSON.stringify(S.pet.own),gold:S.gold,n:B.ptN||0,ring:!!$('#petf .ptchg')}});
   check(r1.own==='{"shell":4,"ember":1,"hog":2}'&&r1.gold>=999&&r1.ring,'an old save opens on the new release, its Bramblehog with a charge ring');
   const n0=errs.length;await p.goto(U+'/prev/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>{closeModal();S.gold+=10;const o={own:JSON.stringify(S.pet.own),act:S.pet.act};save();return o});
   check(errs.length===n0&&r2.own==='{"shell":4,"ember":1,"hog":2}'&&r2.act==='hog','the previous release opens it without errors, pets kept');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r3=await p.evaluate(()=>({own:JSON.stringify(S.pet.own),act:S.pet.act,gold:S.gold,h:S.pet.hatched,pity:S.pet.pity,dice:S.items.dice,egg:S.items.egg,u:S.units.length}));
   check(r3.own==='{"shell":4,"ember":1,"hog":2}'&&r3.act==='hog'&&r3.gold>=1009&&r3.h===5&&r3.pity===3&&r3.dice>=4&&r3.egg===2&&r3.u===1,'back on the new release every pet, item and the gold are kept');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate(()=>{startBattle();petField()});
 check(await waitTrick(p,'Pebble Guard'),'Claude-link build: the Rare trick shows in battle');
 await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('Bramble Mend')&&clH.includes('LITTLE68'),'Claude-link complete document has the Rare tricks');
 check(cg.includes('Bramble Mend')&&cg.includes('LITTLE68'),'CrazyGames build has the Rare tricks');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
