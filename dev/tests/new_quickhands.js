// v5.0 Quick Hands: Train team (bulk XP Tomes), one-tap level up on a hero, smarter hero search and sorts,
// Teams and Train buttons on the Battle tab's Team panel.
// Checks: version and code, the training plan (lowest level first, Grand Tomes only without waste, caps, maxed heroes),
// spending exactly what the plan shows, the window and its settings, the hero Level page button, search by role,
// element, rarity and trait, the new sorts and the remembered sort, the Battle tab buttons, the patch notes button,
// reload, phone and desktop fit with screenshots, old and odd saves, the previous release, Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/prev')?'prev/site/index.html':'site/index.html';r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(f))});
const over=p=>p.evaluate(()=>{let w=0,el='';for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&!e.closest('.bintro,.vx,.pop')&&r.right>innerWidth+1&&r.right-innerWidth>w){w=r.right-innerWidth;el=e.tagName+'.'+e.className+'#'+e.id}}if(el)console.log('wide: '+el+' '+w);return Math.max(Math.round(w),document.documentElement.scrollWidth-innerWidth)});
const PORT=8813;
async function player(b,opts,init,path){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/^wide: /.test(m.text()))console.log('  '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto(`http://127.0.0.1:${PORT}`+(path||'/'));await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
// (the campaign keeps running in the old-save checks, so drops and XP may only add to what the save had)
// a team of four at different levels plus spare heroes, with the battle held so it changes nothing by itself
const seed=p=>p.evaluate(()=>{S.gems=1000;S.gold=50000;S.items.tome=200;S.items.gtome=5;
  const mk=(id,c,lv,aw)=>({id,c,lv,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:aw||0,lock:0});
  const fire=CH.findIndex(c=>c.el==='fire'&&!c.ev),water=CH.findIndex(c=>c.el==='water'&&!c.ev);
  S.units=[mk(1,3,10),mk(2,10,20,2),mk(3,20,30),mk(4,30,40),mk(5,fire,5,4),mk(6,water,50),mk(7,90,12,1)];S.team=[1,2,3,4];S.uid=8;save();startBattle();B.phase='hold'});
const lv=p=>p.evaluate(()=>S.units.map(u=>u.lv).join());
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));
 const b=await chromium.launch();
 const {ctx,p}=await player(b);
 // ---------------- version and code ----------------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.QUICK50,old:CODES.NAME49&&CODES.MUTATE48&&CODES.GAUNTLET47&&CODES.HOLLOWGATE&&CODES.INSTANT25,n:Object.keys(CODES).length,notes:NOTES.length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&!['v4.8','v4.9'].includes(ver.PATCH)&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=30&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems<=150&&ver.code.tome===10,'code QUICK50 is modest (100 gems, 10 XP Tomes)');
 await seed(p);
 // ---------------- the plan ----------------
 const pl=await p.evaluate(()=>{const t=teamUnits(),o={tm:30,gt:0,useG:false,cap:0};const a=trPlan(t,o);
   const z=trPlan(t,{tm:0,gt:0,useG:true});
   const capd=trPlan(t,{tm:200,gt:5,useG:true,cap:10});
   const noG=trPlan(t,{tm:200,gt:5,useG:false});
   const low=trPlan([getU(4)],{tm:0,gt:3,useG:true});// level 40 needs far more than 6000 XP: grand tomes used
   const nearMax={id:99,c:3,lv:49,xp:0,g:[1,1,1,1,1],t:TR[0].k,evo:0,aw:0};const nm=trPlan([nearMax],{tm:10,gt:5,useG:true});
   const maxed={id:98,c:3,lv:50,xp:0,g:[1,1,1,1,1],t:TR[0].k,evo:0,aw:0};const mx=trPlan([maxed],{tm:50,gt:5,useG:true});
   const big=trPlan(t,{tm:999999,gt:99999,useG:true});
   return {a:a.rows.map(s=>s.lv),at:a.t,ag:a.g,lowFirst:a.rows[0].t>a.rows[3].t,z:z.lv,cap:capd.t+capd.g,noG:noG.g,low:low.g,nm:{g:nm.g,t:nm.t,lv:nm.rows[0].lv},mx:mx.lv+mx.t+mx.g,
     big:big.rows.every(s=>s.lv===s.max),same:JSON.stringify(t.map(u=>u.lv))==='[10,20,30,40]'}});
 console.log('  plan '+JSON.stringify(pl));
 check(pl.at===30&&pl.ag===0&&pl.lowFirst&&pl.a[0]>10&&pl.a[3]===40,'30 XP Tomes go to the lowest level heroes first (the level 40 hero gets none)');
 check(pl.same,'planning changes nothing on the real heroes');
 check(pl.z===0&&pl.cap===10&&pl.noG===0&&pl.low===3,'no tomes means no plan; the spend cap holds; Grand Tomes are off when switched off and used on a hero that needs lots of XP');
 check(pl.nm.g===0&&pl.nm.t>=1&&pl.nm.t<=6&&pl.nm.lv===50,'a hero one level from max gets XP Tomes, not a wasted Grand Tome, and stops at max');
 check(pl.mx===0&&pl.big,'a hero at max level gets nothing; huge stacks of tomes take everyone to max and stop');
 // ---------------- spending exactly what the plan shows ----------------
 const ap=await p.evaluate(()=>{const o=trOpts();const plan=trPlan(teamUnits(),o);const t0=have('tome'),g0=have('gtome'),lv0=teamUnits().reduce((a,u)=>a+u.lv,0),lvl0=S.st.levels||0;
   const r=trApply(teamUnits(),o);return {plan:{t:plan.t,g:plan.g,lv:plan.lv,to:plan.rows.map(s=>s.lv)},r:{t:r.t,g:r.g,lv:r.lv},spentT:t0-have('tome'),spentG:g0-have('gtome'),gain:teamUnits().reduce((a,u)=>a+u.lv,0)-lv0,to:teamUnits().map(u=>u.lv),levels:(S.st.levels||0)-lvl0,trained:S.st.trained}});
 console.log('  apply '+JSON.stringify(ap));
 check(ap.plan.t===ap.spentT&&ap.plan.g===ap.spentG&&ap.plan.lv===ap.gain&&ap.r.lv===ap.gain&&JSON.stringify(ap.plan.to)===JSON.stringify(ap.to),'Train spends exactly the tomes the plan shows and reaches exactly the levels it shows');
 check(ap.levels===ap.gain&&ap.trained===ap.spentT+ap.spentG,'levels gained are counted in the records');
 // ---------------- the window ----------------
 await p.evaluate(()=>{S.items.tome=60;S.items.gtome=2;const L=[10,20,30,40];teamUnits().forEach((u,i)=>{u.lv=L[i];u.xp=0});save();showTab('heroes')});await p.waitForTimeout(200);
 check(await p.$('#teamTrain')!==null,'the Heroes tab has a Train team button');
 await p.click('#teamTrain');await p.waitForTimeout(150);
 const w1=await p.evaluate(()=>({rows:document.querySelectorAll('#sheet .trrow').length,go:document.querySelector('#trGo').textContent,dis:document.querySelector('#trGo').disabled,txt:document.querySelector('#sheet').textContent}));
 check(w1.rows===4&&/Train: \+\d+ levels?/.test(w1.go)&&!w1.dis&&/60\s*XP Tomes/.test(w1.txt),'the window lists the 4 team heroes with what they will reach and a Train button');
 await p.screenshot({path:'shots/quickhands_train_desktop.png'});
 await p.click('[data-trl="10"]');await p.waitForTimeout(100);
 const capT=await p.evaluate(()=>({set:S.set.trL,pressed:document.querySelector('[data-trl="10"]').getAttribute('aria-pressed')}));
 const t0=await p.evaluate(()=>have('tome')+have('gtome'));
 await p.click('#trGo');await p.waitForTimeout(150);
 const after=await p.evaluate(()=>({n:have('tome')+have('gtome'),note:(document.querySelector('.trnote')||{}).textContent||''}));
 check(capT.set===10&&capT.pressed==='true'&&t0-after.n===10&&/Used .*level/.test(after.note),'"up to 10" spends exactly 10 tomes and the window says what happened');
 await p.click('#trG');await p.waitForTimeout(100);
 const gOff=await p.evaluate(()=>{const g=have('gtome');document.querySelector('[data-trl="0"]').click();return {set:S.set.trG,g}});
 await p.waitForTimeout(100);
 await p.click('#trGo');await p.waitForTimeout(150);
 const gAfter=await p.evaluate(()=>({g:have('gtome'),t:have('tome')}));
 check(gOff.set===false&&gAfter.g===gOff.g&&gAfter.t===0,'with Grand Tomes switched off, Train uses every XP Tome and keeps the Grand Tomes');
 await p.evaluate(()=>{S.set.trG=true;S.items.tome=20;openTrain()});await p.waitForTimeout(100);
 const one=await p.evaluate(()=>{const u=getU(4),l0=u.lv,o=getU(1).lv;document.querySelector('[data-tro="4"]').click();return {l0,l1:getU(4).lv,o0:o,o1:getU(1).lv}});
 check(one.l1>one.l0&&one.o1===one.o0,'"Only this hero" levels just that hero');
 await p.evaluate(()=>{S.items.tome=0;S.items.gtome=0;openTrain()});await p.waitForTimeout(100);
 const none=await p.evaluate(()=>({dis:document.querySelector('#trGo').disabled,txt:document.querySelector('#trGo').textContent}));
 check(none.dis&&/Nothing to train/.test(none.txt),'with no tomes the Train button is off');
 await p.click('#trShop');await p.waitForTimeout(150);
 check(await p.evaluate(()=>tab==='shop'&&document.querySelector('#modal').hidden),'Buy tomes goes to the Shop');
 // ---------------- the hero Level page ----------------
 await p.evaluate(()=>{S.items.tome=25;S.items.gtome=1;const u=getU(1);u.lv=8;u.xp=0;save();openUnit(1,'level')});await p.waitForTimeout(150);
 const lp=await p.evaluate(()=>{const b=document.querySelector('#trOne'),box=document.querySelector('.trbox');const m=(box&&box.textContent.match(/Lv 8 → (\d+)/))||[];return {b:!!b,dis:b&&b.disabled,to:+m[1]}});
 await p.screenshot({path:'shots/quickhands_level_desktop.png'});
 await p.click('#trOne');await p.waitForTimeout(150);
 const lp2=await p.evaluate(()=>({lv:getU(1).lv,t:have('tome'),g:have('gtome'),open:!document.querySelector('#modal').hidden}));
 check(lp.b&&!lp.dis&&lp.to>8&&lp2.lv===lp.to&&lp2.open,`the Level page shows "Lv 8 → ${lp.to}" and one tap gets exactly there`);
 await p.evaluate(()=>{const u=getU(6);u.lv=maxLv(u);openUnit(6,'level')});await p.waitForTimeout(100);
 check(await p.evaluate(()=>!document.querySelector('.trbox')),'a hero at max level shows no level-up box');
 await p.evaluate(()=>closeModal());
 // ---------------- search and sort ----------------
 const se=await p.evaluate(()=>{const res=q=>{hf.q=q;hf.r=-1;hf.role='';hf.el='';showN=120;renderHeroes();return [...document.querySelectorAll('#hgrid [data-id]')].map(b=>+b.dataset.id)};
   const fireEl=ELEM.fire.n.toLowerCase(),role=ROLES[CH[getU(3).c].role].n,rar=RAR[CH[getU(7).c].r].n,tr=TRM[getU(1).t].n;
   const f=res(fireEl),r=res(role.toLowerCase()),ra=res(rar.toUpperCase().toLowerCase()),t=res(tr.toLowerCase()),nm=res(uname(getU(2)).slice(0,4)),zz=res('zzzqqq');
   hf.q='';renderHeroes();
   return {fire:f.includes(5)&&f.every(id=>CH[getU(id).c].el==='fire'),role:r.includes(3)&&r.every(id=>ROLES[CH[getU(id).c].role].n===role),rar:ra.includes(7),tr:t.length===S.units.length,nm:nm.includes(2),zz:zz.length===0,ph:document.querySelector('#fName').placeholder}});
 check(se.fire&&se.role&&se.rar&&se.tr&&se.nm&&se.zz,'search finds heroes by element, role, rarity, trait and name, and nothing for nonsense');
 const so=await p.evaluate(()=>{const ids=()=>[...document.querySelectorAll('#hgrid [data-id]')].map(b=>getU(+b.dataset.id));const sel=document.querySelector('#fSort');
   sel.value='awaken';sel.dispatchEvent(new Event('change'));const aw=ids().map(u=>u.aw||0);
   document.querySelector('#fSort').value='name';document.querySelector('#fSort').dispatchEvent(new Event('change'));const nm=ids().map(u=>uname(u));
   const sortedNm=nm.slice().sort((a,b)=>a.localeCompare(b));
   return {aw:aw.every((x,i)=>!i||aw[i-1]>=x),nm:JSON.stringify(nm)===JSON.stringify(sortedNm),hs:S.set.hs,opts:[...document.querySelectorAll('#fSort option')].map(o=>o.value).join()}});
 check(so.aw&&so.nm&&so.hs==='name'&&/awaken/.test(so.opts)&&/name/.test(so.opts),'new sorts by awakening and by name work and the choice is stored');
 // ---------------- Battle tab buttons ----------------
 await p.evaluate(()=>showTab('battle'));await p.waitForTimeout(150);
 await p.click('#teamPreB');await p.waitForTimeout(120);
 const bt1=await p.evaluate(()=>document.querySelectorAll('#sheet .preset').length);
 await p.evaluate(()=>closeModal());await p.click('#teamTrB');await p.waitForTimeout(120);
 const bt2=await p.evaluate(()=>!!document.querySelector('#trGo'));
 check(bt1===3&&bt2,'the Battle tab Team panel opens saved teams and Train');
 await p.evaluate(()=>closeModal());
 // ---------------- patch notes button ----------------
 await p.evaluate(()=>{patchNotes(true)});await p.waitForTimeout(150);await p.click('#pnGo');await p.waitForTimeout(200);
 const pg=await p.evaluate(()=>({tab,go:PATCH_GO[2],train:!!document.querySelector('#trGo')}));
 check(pg.tab===ver.PATCH_GO[1]&&(pg.go!=='train'||pg.train),'the patch notes button opens the right place');
 // ---------------- reload ----------------
 const before=await p.evaluate(()=>{closeModal();save();return JSON.stringify({l:S.units.map(u=>u.lv),t:have('tome'),hs:S.set.hs,trG:S.set.trG,trL:S.set.trL})});
 await p.reload();await p.waitForTimeout(1300);
 const aft=await p.evaluate(()=>{closeModal();showTab('heroes');return {s:JSON.stringify({l:S.units.map(u=>u.lv),t:have('tome'),hs:S.set.hs,trG:S.set.trG,trL:S.set.trL}),sel:document.querySelector('#fSort').value}});
 // v5.9: the battle keeps running around the reload, so a hero can gain a level or a tome can drop: never less, settings exact
 const B0=JSON.parse(before),A0=JSON.parse(aft.s),kept=A0.l.length===B0.l.length&&A0.l.every((v,i)=>v>=B0.l[i])&&A0.t>=B0.t&&A0.hs===B0.hs&&A0.trG===B0.trG&&A0.trL===B0.trL;
 if(!kept)console.log('     reload',before,aft.s);
 check(kept&&aft.sel==='name','levels, tomes and settings survive a reload, and the sort is remembered');
 await p.screenshot({path:'shots/quickhands_heroes_desktop.png'});
 await ctx.close();
 // ---------------- phone ----------------
 {const P=await player(b,devices['iPhone 13']);const pp=P.p;await seed(pp);
  await pp.evaluate(()=>showTab('heroes'));await pp.waitForTimeout(200);
  check(await over(pp)<=1,'phone: the Heroes tab with Train team fits');await pp.screenshot({path:'shots/quickhands_heroes_phone.png'});
  await pp.evaluate(()=>openTrain());await pp.waitForTimeout(150);
  check(await over(pp)<=1,'phone: the Train team window fits');await pp.screenshot({path:'shots/quickhands_train_phone.png'});
  await pp.evaluate(()=>{closeModal();openUnit(1,'level')});await pp.waitForTimeout(150);
  await pp.evaluate(()=>{const b=document.querySelector('.trbox');if(b)b.scrollIntoView()});
  check(await over(pp)<=1,'phone: the Level page with the level-up box fits');await pp.screenshot({path:'shots/quickhands_level_phone.png'});
  await pp.evaluate(()=>{closeModal();showTab('battle');document.querySelector('#teamTrB').scrollIntoView()});await pp.waitForTimeout(150);
  check(await over(pp)<=1,'phone: the Battle tab Team panel with its buttons fits');await pp.screenshot({path:'shots/quickhands_battle_phone.png'});
  await P.ctx.close()}
 // ---------------- old and odd saves ----------------
 const cases=[['an old v4.9 save (no new settings)',null],['a save with odd settings',{trG:'no',trL:7,hs:'bogus'}],['a save with settings of the wrong type',{trG:0,trL:'50',hs:5}]];
 for(const [label,st] of cases){
   const init={fn:st=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');
     const s={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,items:{ticket:2,tome:7,gtome:1},units:[{id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:92,lv:5,xp:0,g:[1,2,3,4,5],t:'brave'}],team:[1,2],uid:3,seen:{3:1,92:1},welcomed:true,patch:'v4.9',
       st:{summons:50},set:Object.assign({sfx:false},st||{})};localStorage.setItem('hollowgate-v3',JSON.stringify(s))},arg:st};
   const Q=await player(b,null,init);const n0=errs.length;
   const r=await Q.p.evaluate(()=>{showTab('heroes');openTrain();return {gold:S.gold,gems:S.gems,t:have('tome'),g:have('gtome'),units:S.units.map(u=>u.c+':'+u.g.join('')).join(),lvOk:getU(1).lv>=20&&getU(2).lv>=5,trG:S.set.trG,trL:S.set.trL,hs:S.set.hs,sfx:S.set.sfx,win:!!document.querySelector('#trGo'),sort:document.querySelector('#fSort')&&document.querySelector('#fSort').value}});
   console.log('  '+JSON.stringify(r));
   const ok=r.gold>=1234&&r.gems>=5678&&r.t>=7&&r.g>=1&&r.units==='3:33333,92:12345'&&r.lvOk&&r.sfx===false&&r.win&&typeof r.trG==='boolean'&&[0,10,50,200].includes(r.trL)&&r.hs&&errs.length===n0;
   check(ok,`${label}: gold, gems, tomes, heroes and other settings kept; Train opens; settings valid (${r.trG}/${r.trL}/${r.hs})`);
   if(label.includes('old'))check(r.trG===true&&r.trL===0&&r.hs==='power','an old save gets the defaults: Grand Tomes on, spend all, sort by power');
   await Q.ctx.close();
 }
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   const init={fn:()=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');
     const s={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,items:{tome:3},units:[{id:1,c:90,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,seen:{90:1},welcomed:true,patch:'v9.9',
       st:{summons:150,trained:12},set:{trG:false,trL:50,hs:'name'}};localStorage.setItem('hollowgate-v3',JSON.stringify(s))}};
   const Q=await player(b,null,init,'/prev/');const n0=errs.length;
   const r=await Q.p.evaluate(()=>{showTab('heroes');S.gold+=50;save();return JSON.stringify(S.set)});
   check(errs.length===n0&&/"trL":50/.test(r)&&/"hs":"name"/.test(r),'the previous release opens a save with the new settings and keeps them');
   await Q.p.goto(`http://127.0.0.1:${PORT}/`);await Q.p.waitForTimeout(1300);
   const r2=await Q.p.evaluate(()=>({gold:S.gold,trG:S.set.trG,trL:S.set.trL,hs:S.set.hs,u:S.units.length,t:have('tome'),tr:S.st.trained}));
   check(r2.gold>=1049&&r2.trG===false&&r2.trL===50&&r2.hs==='name'&&r2.u===1&&r2.t>=3&&r2.tr===12,'back on the new release everything is there');
   await Q.ctx.close();
 } else console.log('  (no previous release build to check)');
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function openTrain')&&cl.includes('QUICK50')&&cl.includes('function heroMatch'),'Claude-link build has Quick Hands');
 check(cg.includes('function openTrain')&&cg.includes('QUICK50'),'CrazyGames build has it too');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL quickhands: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
