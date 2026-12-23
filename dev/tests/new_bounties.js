// v7.1 Bounty Board (dev/src/bestiary.js): a lore line for every Bestiary monster and a one-time bounty for each.
// Checks: version and code; lore for every entry; bounties modest (totals); achievement bx3 appended; a fresh save has
// nothing to claim; a defeat makes a bounty ready (with a toast) and the progress of old saves proves earlier
// defeats; claiming once only; the window: the ready line, gold dots on tiles, lore and the bounty box, Claim and
// Claim all, the Stages button badge; save repair (S.bxb) and reload; patch notes; iPhone 13 and desktop fit with
// screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds.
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
// a team, but no battle running, so no defeats happen behind the checks
const seedTeam=()=>{S.gems=6000;S.gold=50000;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;
  save();closeModal();showTab('battle')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);await p.evaluate('window.known='+known.toString());
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const openBx=async p=>{await p.evaluate(()=>{closeModal();openMap()});await p.click('#mapBx');await p.waitForTimeout(250)};
// a known state: reached Stage 4 (stages 1-3 cleared), no Ascension, no king, no World Boss, no dungeons, no Defense wins
const known=()=>{S.reach={0:4};S.maxAsc=0;S.st.kingKills=0;S.wb.best=0;S.dg.best={};S.td.wins=S.td.wins.map(()=>0);S.bx={};S.bxb=[];save()};

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site',{keep:true});
 // ---------------- a fresh save ----------------
 const f0=await p.evaluate(()=>({bxb:S.bxb,ready:bxReady().length,stopped:typeof stopBattle}));
 check(Array.isArray(f0.bxb)&&f0.bxb.length===0,'a fresh save has an empty bounty list');
 check(f0.ready===0,'a fresh save has no bounty ready ('+f0.ready+')');
 await p.evaluate(seedTeam);
 // ---------------- version, code, tables ----------------
 const d=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.BOUNTY71,old:['HOLLOWGATE','GO3D','FOES62','GUARD69','FIRE70'].every(k=>CODES[k]),
   fns:['bxLore','bxBounty','bxBeaten','bxClaim','bxReady','fixBxb','bxbDefaults','bxClaimedN'].every(f=>typeof window[f]==='function'),
   n:BX.length,noLore:BX.filter(x=>!BX_LORE[x.id]||BX_LORE[x.id].length<20).map(x=>x.id),extra:Object.keys(BX_LORE).filter(k=>!BXM[k]),
   tot:BX.reduce((a,x)=>{const r=bxBounty(x);for(const k in r)a[k]=(a[k]||0)+r[k];return a},{}),maxG:Math.max(...BX.map(x=>bxBounty(x).gems||0)),
   kinds:[...new Set(BX.flatMap(x=>Object.keys(bxBounty(x))))].sort().join(),
   ach:(i=>i>0?ACH.slice(i-1,i+1).map(a=>a.id+':'+a.k+':'+a.t).join():'')(ACH.findIndex(a=>a.id==='bx3')),ids:ACH.map(a=>a.id).slice(0,-1).join()}));
 if(d.v==='v7.1')check(d.pn==='Bounty Board'&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='bestiary',`patch ${d.v} "${d.pn}" set, the button opens the Bestiary`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v7.1 patch-notes checks run only while v7.1 is current`);
 check(d.code&&d.code.gems===100&&d.code.dice===2&&Object.keys(d.code).length===2&&d.old,'code BOUNTY71 is modest (100 gems, 2 Stat Dice) and older codes are kept');
 check(d.fns,'the bounty functions are all there');
 check(d.noLore.length===0&&d.extra.length===0,`every one of the ${d.n} entries has a lore line`+(d.noLore.length?' (missing '+d.noLore.join()+')':'')+(d.extra.length?' (stray '+d.extra.join()+')':''));
 check(d.kinds==='gems,gold'&&d.maxG<=40&&d.tot.gems>=600&&d.tot.gems<=1000,`bounties are modest: gems and gold only, at most ${d.maxG} gems each, ${d.tot.gems} gems and ${d.tot.gold} gold in all`);
 check(d.ach==='pt4:petKinds:15,bx3:bxBty:30','achievement bx3 (claim 30 bounties) appended after pt4 (later ones may follow)');
 // ---------------- what is ready ----------------
 const pr=await p.evaluate(()=>{known();const out={};
   out.r4=bxReady().map(x=>x.id).join();
   out.met4=bxMet(BXM.s4e0)&&!bxBeaten(BXM.s4e0);
   S.maxAsc=1;out.asc=BX.filter(x=>x.g.startsWith('s')&&x.role!=='minion').every(bxBeaten);S.maxAsc=0;
   S.reach={0:10};S.st.kingKills=1;out.king=bxBeaten(BXM.s10b)&&bxBeaten(BXM.m1);S.st.kingKills=0;out.noKing=!bxBeaten(BXM.s10b);
   S.wb.best=5000;S.wb.week=13;out.wb=BX.filter(x=>x.role==='wb'&&bxBeaten(x)).map(x=>x.id).join()+'|'+bxBeaten(BXM.m2);S.wb.best=0;
   S.dg.best={water:3};out.dg=BX.filter(x=>x.role==='guard'&&bxBeaten(x)).map(x=>x.id).join();S.dg.best={};
   S.reach={0:4};return out});
 check(pr.r4==='s1e0,s1e1,s1e2,s1b,s2e0,s2e1,s2e2,s2b,s3e0,s3e1,s3e2,s3b','reaching Stage 4 makes the bounties of stages 1-3 ready ('+pr.r4+')');
 check(pr.met4,'Stage 4 monsters are met but their bounty waits for a defeat');
 check(pr.asc,'an Ascension proves every stage monster and boss defeated');
 check(pr.king&&pr.noKing,'the Hollow King needs a win against him (the Repair Drone comes with the Overseer)');
 check(pr.wb==='wb1|true','the World Boss fought counts, with its Spiderlings ('+pr.wb+')');
 check(pr.dg==='dg1','a cleared dungeon readies its guardian ('+pr.dg+')');
 // a real defeat
 const kd=await p.evaluate(async()=>{const e=mkEnemy({name:'Elite Drowned Knight',kind:'knight',hue:1,max:1,d:1,sp:2,elite:true});const before=bxCanClaim(BXM.s4e0);bxKill(e);
   await new Promise(r=>setTimeout(r,1500));const t=[...document.querySelectorAll('#toasts .tst')].map(e=>e.textContent).join('|');
   bxKill(mkEnemy({name:'Drowned Knight',kind:'knight',hue:1,max:1,d:1,sp:2}));
   return {before,after:bxCanClaim(BXM.s4e0),t,kills:S.bx.s4e0}});
 check(!kd.before&&kd.after&&kd.kills===2,'defeating a Drowned Knight makes its bounty ready');
 check(/Bounty ready/.test(kd.t)&&/Drowned Knight/.test(kd.t),'with a toast saying so');
 const kq=await p.evaluate(async()=>{const n0=document.querySelectorAll('#toasts .tst').length;bxKill(mkEnemy({name:'Bog Imp',kind:'imp',hue:1,max:1,d:1,sp:2}));
   await new Promise(r=>setTimeout(r,1500));return [...document.querySelectorAll('#toasts .tst')].map(e=>e.textContent).filter(t=>/Bounty ready/.test(t)&&/Bog Imp/.test(t)).length});
 check(kq===0,'no toast for a monster the progress already proved defeated');
 // claiming
 const cl=await p.evaluate(()=>{const g0=S.gems,o0=S.gold;const r=bxClaim('s1e0');const g1=S.gems,o1=S.gold;const again=bxClaim('s1e0');const not=bxClaim('s5e0');
   return {r,dg:g1-g0,dgo:o1-o0,again,not,same:S.gems===g1&&S.gold===o1,list:S.bxb.join(),n:achVal('bxBty')}});
 check(cl.r&&cl.dg===10&&cl.dgo===250,`claiming the Bog Imp gives 10 gems and 250 gold (+${cl.dg}, +${cl.dgo})`);
 check(cl.again===null&&cl.not===null&&cl.same&&cl.list==='s1e0','it can be claimed once only, and not before a defeat');
 check(cl.n===1,'the Bounty Hunter achievement counts claims ('+cl.n+')');
 // ---------------- the window ----------------
 await openBx(p);
 const w0=await p.evaluate(()=>({line:($('#bxReady')||{}).textContent||'',all:!!$('#bxAll'),dots:$$('#sheet .bx-t.rdy').map(b=>b.dataset.bx).join(),ready:bxReady().map(x=>x.id).join(),badge:''}));
 check(/12 bounties ready/.test(w0.line)&&w0.all,'the window says 12 bounties are ready, with Claim all ('+w0.line.trim()+')');
 check(w0.dots===w0.ready,'ready monsters have a gold dot on their tile');
 const i1=await p.evaluate(async()=>{document.querySelector('[data-bx="s2b"]').click();await new Promise(r=>setTimeout(r,250));
   return {lore:($('#bxInfo .bx-lore')||{}).textContent,bty:($('#bxInfo .bx-bty')||{}).textContent,rdy:!!$('#bxInfo .bx-bty.rdy'),btn:!!$('#bxClaim')}});
 check(i1.lore===await p.evaluate(()=>BX_LORE.s2b),'the info panel shows the lore line');
 check(i1.rdy&&i1.btn&&/Bounty/.test(i1.bty)&&/25/.test(i1.bty),'and the bounty with a Claim button (Magma Hound, 25 gems)');
 await p.waitForTimeout(300);await p.screenshot({path:shot('bounties_desktop.png')});
 const c1=await p.evaluate(async()=>{const g0=S.gems;$('#bxClaim').click();await new Promise(r=>setTimeout(r,250));
   return {d:S.gems-g0,done:!!$('#bxInfo .bx-bty.done'),chip:$('#bxInfo .bx-bty').textContent.includes('Claimed'),dot:document.querySelector('[data-bx="s2b"]').classList.contains('rdy'),line:$('#bxReady').textContent,name:$('#bxInfo h3').textContent}});
 check(c1.d===25&&c1.done&&c1.chip&&!c1.dot,'Claim pays 25 gems, shows Claimed and clears the dot');
 check(/11 bounties ready/.test(c1.line)&&c1.name==='Magma Hound','the ready line counts down and the panel stays on the monster');
 const s4=await p.evaluate(async()=>{document.querySelector('[data-bx="s4e1"]').click();await new Promise(r=>setTimeout(r,200));return {t:$('#bxInfo .bx-bty').textContent,btn:!!$('#bxClaim')}});
 check(/Defeat one to claim/.test(s4.t)&&!s4.btn,'a monster met but not defeated says "Defeat one to claim"');
 const ca=await p.evaluate(async()=>{const g0=S.gems,o0=S.gold;const exp=bxReady().reduce((a,x)=>a+bxBounty(x).gems,0);$('#bxAll').click();await new Promise(r=>setTimeout(r,300));
   return {d:S.gems-g0,exp,line:$('#bxReady').textContent.trim(),dots:$$('#sheet .bx-t.rdy').length,n:S.bxb.length,uniq:new Set(S.bxb).size,toast:[...document.querySelectorAll('#toasts .tst')].map(e=>e.textContent).join('|')}});
 check(ca.d===ca.exp&&ca.d>0&&ca.line===''&&ca.dots===0,`Claim all pays every ready bounty at once (+${ca.d} gems) and the line and dots go`);
 check(ca.n===ca.uniq&&ca.n===13,'each bounty is in the list once ('+ca.n+')');
 check(/Claimed 11 bounties/.test(ca.toast),'a toast sums it up');
 check(await p.evaluate(()=>bxClaim()===null),'nothing left to claim');
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 // the Stages badge
 const bg=await p.evaluate(()=>{S.bx.s5e0=1;openMap();const a=$('#mapBx').innerHTML;closeModal();S.bxb.push('s5e0');openMap();const b2=$('#mapBx').innerHTML;closeModal();return {a,b:b2}});
 check(/bxdot/.test(bg.a)&&/>1</.test(bg.a)&&!/bxdot/.test(bg.b),'the Stages window\'s Bestiary button shows how many bounties are ready');
 // ---------------- the save ----------------
 const sv=await p.evaluate(()=>{const s=fix(merge(defaults(),{bxb:['s1e0','s1e0',5,'BAD','zz9',null,'s2b']}));const s2=fix(merge(defaults(),{bxb:{a:1}}));const s3=fix(merge(defaults(),{}));
   return {a:JSON.stringify(s.bxb),b:JSON.stringify(s2.bxb),c:JSON.stringify(s3.bxb)}});
 check(sv.a==='["s1e0","zz9","s2b"]','fix() keeps good and unknown ids once and drops bad ones ('+sv.a+')');
 check(sv.b==='[]'&&sv.c==='[]','a broken or missing list becomes empty');
 // the campaign battle behind keeps earning gems until the reload (a v7.4 baseline failed on an exact match under load), so gems may only go up
 const keep=await p.evaluate(()=>{save();return {u:S.units.length,g:S.gems,b:JSON.stringify(S.bxb)}});
 await p.reload();await p.waitForTimeout(1500);
 const back=await p.evaluate(()=>({u:S.units.length,g:S.gems,b:JSON.stringify(S.bxb)}));
 check(back.u===keep.u&&back.b===keep.b&&back.g>=keep.g,'the claimed bounties, gems and heroes survive a reload');
 // patch notes
 await p.evaluate(()=>{closeModal();patchNotes(true)});await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({t:$('#sheet').textContent,ok:$('#pnGo').textContent===PATCH_GO[0]}));
 check(pn.t.includes('What\'s new')&&pn.ok,'patch notes show with the button');
 await p.click('#pnGo');check(await p.waitForFunction(()=>$('#sheet h2')&&$('#sheet h2').textContent==='Bestiary',null,{timeout:5000}).then(()=>true,()=>false)||(await p.evaluate(()=>PATCH_GO[2]!=='bestiary')),'the patch button opens the Bestiary');
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{known();S.bx.s4e0=1;save()});
 await openBx(p);await p.evaluate(async()=>{document.querySelector('[data-bx="s4e0"]').click();await new Promise(r=>setTimeout(r,300))});
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 const ph=await p.evaluate(()=>{const s=$('#sheet').getBoundingClientRect(),r=$('#bxReady .bx-ready').getBoundingClientRect(),y=$('#bxInfo .bx-bty').getBoundingClientRect(),c=$('#bxClaim').getBoundingClientRect();
   return {ok:[r,y,c].every(q=>q.left>=s.left-1&&q.right<=s.right+1&&q.width>0),ch:c.height,cw:c.width}});
 check(ph.ok&&ph.ch>=28,`iPhone 13: the ready line, the bounty box and the Claim button fit (button ${Math.round(ph.cw)}x${Math.round(ph.ch)}px)`);
 await p.screenshot({path:shot('bounties_phone.png')});
 await p.evaluate(()=>$('#bxInfo .bx-bty').scrollIntoView({block:'center'}));await p.waitForTimeout(200);await p.screenshot({path:shot('bounties_phone_info.png')});
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal();openMap()});await p.waitForTimeout(200);
 check(await over(p)<=0,'iPhone 13: the Stages window with the badge fits');
 await p.screenshot({path:shot('bounties_phone_stages.png')});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.evaluate(()=>{known()});await openBx(p);
 check(await p.waitForFunction(()=>$('#v3wrap')&&$('#v3wrap').dataset.mode==='2d',null,{timeout:20000}).then(()=>true,()=>false),'CDN blocked: the Bestiary shows the 2D art');
 const cbk=await p.evaluate(async()=>{const g0=S.gems;$('#bxAll').click();await new Promise(r=>setTimeout(r,200));return {d:S.gems-g0,lore:!!$('#bxInfo .bx-lore')}});
 check(cbk.d>0&&cbk.lore,'CDN blocked: lore and Claim all still work');
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v7.0',
     reach:{0:6},stage:6,wave:3,items:{dice:4},bx:{s6e0:3}};
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r=await p.evaluate(()=>{closeModal();S.gold+=10;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009,'the previous release opens the save without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>({gold:S.gold,gems:S.gems,u:S.units.length,dice:S.items.dice,st:S.stage,bx:S.bx.s6e0,bxb:JSON.stringify(S.bxb),ready:bxReady().map(x=>x.id)}));
   check(r2.gold>=1009&&r2.u===1&&r2.dice===4&&r2.st===6&&r2.bx===3&&r2.bxb==='[]','the new release keeps everything and adds an empty bounty list');
   check(r2.ready.length===21&&r2.ready.includes('s6e0')&&r2.ready.includes('s5b'),'old progress makes its bounties ready at once ('+r2.ready.length+': stages 1-5 and the Gale Harpy)');
   await p.evaluate(()=>{closeModal();bxClaim();save()});
   const mid=await p.evaluate(()=>({g:S.gems,n:S.bxb.length}));
   await p.goto(U+'/prev/');await p.waitForTimeout(1500);await p.evaluate(()=>{closeModal();S.gold+=1;save()});
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r3=await p.evaluate(()=>({g:S.gems,n:S.bxb.length,ready:bxReady().length}));
   check(r3.n===mid.n&&r3.n===21&&r3.ready===0&&r3.g>=mid.g,'claimed bounties survive a trip through the previous release (no double claims)');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate(()=>{known()});await openBx(p);
 check(await p.evaluate(()=>!!$('#bxAll')&&!!$('#bxInfo .bx-lore')),'Claude-link build: lore and bounties in the Bestiary');await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('function bxClaim')&&clH.includes('BOUNTY71'),'Claude-link complete document has the bounties');
 check(cg.includes('function bxClaim')&&cg.includes('BOUNTY71'),'CrazyGames build has the bounties');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
