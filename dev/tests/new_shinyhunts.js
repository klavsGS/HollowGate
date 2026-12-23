// v7.4 Shiny Hunts (dev/src/bestiary.js): the first Shiny of each stage monster defeated earns a Bestiary stamp
// and a small one-time reward (S.bxs, append-only list of BX ids).
// Checks: version and code; the 30 stage monsters and modest rewards; achievement bx4 appended; a fresh save has no
// stamps; a Shiny defeat stamps once with a toast, a normal, Elite, boss or ghost does not; a real campaign battle and a
// real Defense kill stamp; the "appeared" toast mentions a new stamp; the window: the stamp line, gold tiles with the
// Shiny art, the stamp box; the achievement; save repair (S.bxs) and reload; patch notes; iPhone 13 and desktop fit with
// screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8881;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seedTeam=()=>{S.gems=6000;S.gold=50000;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;
  save();closeModal();showTab('battle')};
// a known state: reached Stage 4, nothing stamped
const known=()=>{S.reach={0:4};S.maxAsc=0;S.st.kingKills=0;S.bx={};S.bxb=[];S.bxs=[];S.ach=S.ach||{};save()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);await p.evaluate('window.known='+known.toString());
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const openBx=async p=>{await p.evaluate(()=>{closeModal();openMap()});await p.click('#mapBx');await p.waitForTimeout(250)};
const toasts=p=>p.evaluate(()=>[...document.querySelectorAll('#toasts .tst')].map(e=>e.textContent).join('|'));

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site',{keep:true});
 // ---------------- a fresh save ----------------
 const f0=await p.evaluate(()=>({bxs:S.bxs,n:bxStampN()}));
 check(Array.isArray(f0.bxs)&&f0.bxs.length===0&&f0.n===0,'a fresh save has no Shiny stamps');
 await p.evaluate(seedTeam);
 // ---------------- version, code, tables ----------------
 const d=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.SHINY74,old:['HOLLOWGATE','GO3D','BOUNTY71','WATCH72','CROSS73'].every(k=>CODES[k]),
   fns:['bxsDefaults','fixBxs','bxShinyList','bxShinyRw','bxStamped','bxStampN','bxShinyStamp','bxShinyHTML','bxShinyLine','bxShinyNew'].every(f=>typeof window[f]==='function'),
   n:bxShinyList().length,roles:[...new Set(bxShinyList().map(x=>x.role))].join(),
   tot:bxShinyList().reduce((a,x)=>{const r=bxShinyRw(x);for(const k in r)a[k]=(a[k]||0)+r[k];return a},{}),maxG:Math.max(...bxShinyList().map(x=>bxShinyRw(x).gems||0)),
   kinds:[...new Set(bxShinyList().flatMap(x=>Object.keys(bxShinyRw(x))))].sort().join(),
   last:ACH.slice(-1).map(a=>a.id+':'+a.k+':'+a.t+':'+a.rw.gems).join(),bx3:ACH.findIndex(a=>a.id==='bx3')===ACH.length-2,uniq:new Set(ACH.map(a=>a.id)).size===ACH.length,
   nr:/Math\.random/.test(bxShinyStamp.toString()+bxShinyRw.toString()+bxShinyNew.toString())}));
 if(d.v==='v7.4')check(d.pn==='Shiny Hunts'&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='bestiary',`patch ${d.v} "${d.pn}" set, the button opens the Bestiary`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v7.4 patch-notes checks run only while v7.4 is current`);
 check(d.code&&d.code.gems===100&&d.code.luck===1&&Object.keys(d.code).length===2&&d.old,'code SHINY74 is modest (100 gems, 1 Luck Potion) and older codes are kept');
 check(d.fns,'the Shiny hunt functions are all there');
 check(d.n===30&&d.roles==='en','30 stage monsters can be stamped (the ones that come as Shinies)');
 check(d.kinds==='gems,gold'&&d.maxG===20&&d.tot.gems===600,`rewards are modest: gems and gold only, 20 gems each, ${d.tot.gems} gems and ${d.tot.gold} gold in all`);
 check(d.last==='bx4:bxShiny:5:200'&&d.bx3&&d.uniq,'achievement bx4 (stamp 5 Shinies) appended at the end, after bx3');
 check(!d.nr,'no Math.random in the stamp code');
 // ---------------- stamping ----------------
 const k1=await p.evaluate(async()=>{known();const g0=S.gems,o0=S.gold;
   bxKill(mkEnemy({name:'Bog Imp',kind:'imp',hue:1,max:1,d:1,sp:2}));const plain=bxStampN();
   bxKill(mkEnemy({name:'Elite Bog Imp',kind:'imp',hue:1,max:1,d:1,sp:2,elite:true}));const elite=bxStampN();
   const g1=S.gems,o1=S.gold;
   bxKill(mkEnemy({name:'Shiny Bog Imp',kind:'imp',hue:1,max:1,d:1,sp:2,shiny:true}));
   await new Promise(r=>setTimeout(r,300));
   const t=[...document.querySelectorAll('#toasts .tst')].map(e=>e.textContent).join('|');
   const g2=S.gems,o2=S.gold;
   bxKill(mkEnemy({name:'Shiny Bog Imp',kind:'imp',hue:1,max:1,d:1,sp:2,shiny:true}));
   const g3=S.gems;
   bxKill(mkEnemy({name:'Shiny Mire Warden',kind:'treant',hue:1,max:1,d:1,sp:2,shiny:true,boss:1}));
   const e=mkEnemy({name:'Shiny Bog Imp',kind:'imp',hue:1,max:1,d:1,sp:2,shiny:true});e.hc=3;bxKill(e);
   return {plain,elite,base:g1-g0,dg:g2-g1,dgo:o2-o1,again:g3-g2,list:S.bxs.join(),t,n:bxStampN(),kills:S.bx.s1e0,st:bxStamped(BXM.s1e0)}});
 check(k1.plain===0&&k1.elite===0&&k1.base===0,'a normal or Elite Bog Imp gives no stamp');
 check(k1.dg===20&&k1.dgo===500&&k1.st,`the first Shiny Bog Imp stamps it and gives 20 gems and 500 gold (+${k1.dg}, +${k1.dgo})`);
 check(/Shiny stamp/.test(k1.t)&&/Bog Imp/.test(k1.t)&&/1 of 30/.test(k1.t),'with a gold toast saying so ('+(k1.t.split('|').find(s=>/Shiny stamp/.test(s))||'none')+')');
 check(k1.again===0&&k1.list==='s1e0'&&k1.n===1,'a second Shiny Bog Imp, a Shiny boss or an Arena ghost add nothing ('+k1.list+')');
 check(k1.kills===4,'defeats are still counted in the Bestiary ('+k1.kills+')');
 // a stage-6 monster gives gold by stage number
 const k6=await p.evaluate(()=>{const o0=S.gold,g0=S.gems;bxKill(mkEnemy({name:'Shiny Gale Harpy',kind:'harpy',hue:1,max:1,d:1,sp:2,shiny:true}));return {dg:S.gems-g0,dgo:S.gold-o0,st:bxStamped(BXM.s6e0)}});
 check(k6.st&&k6.dg===20&&k6.dgo===3000,`a Shiny Gale Harpy (Stage 6) gives 20 gems and 3,000 gold (+${k6.dgo})`);
 // a real campaign battle with Shinies forced
 const rb=await p.evaluate(()=>{S.bxs=[];const units=S.team.map(id=>S.units.find(u=>u.id===id));const B2=newBattle(units,{st:2,w:1});B2.shinyChance=1;
   spawnWave(B2);const sh=B2.en.filter(e=>e.shiny).map(e=>e.name);let i=0;
   while(i<3000&&B2.en.some(e=>e.alive&&e.shiny)){step(B2,.05);i++}
   return {sh,steps:i,list:S.bxs.slice(),ids:sh.map(n=>bxId({name:n}))}});
 check(rb.sh.length>0&&rb.list.length>0&&rb.list.every(id=>rb.ids.includes(id)),`a real Stage 2 battle: defeating its Shinies stamps them (${rb.sh.join(', ')} → ${rb.list.join()})`);
 // a real Defense kill
 const td=await p.evaluate(()=>{S.bxs=[];S.td.loadout=S.team.slice();closeModal();showTab('defense');tdStartMatch(0);T.autoNext=false;const e=tdSpawn(T,'normal',5);
   const was=e.name;if(!e.shiny){e.shiny=true;e.name='Shiny '+e.name}const id=bxId(e);const isNew=bxShinyNew(e);tdHurt(T,e,1e15,null,false,true);const st=bxStamped(BXM[id]);
   const isNew2=bxShinyNew(e);tdEnd(true);closeModal();showTab('battle');return {was,id,isNew,isNew2,st}});
 check(td.id&&td.isNew&&td.st&&!td.isNew2,`a Shiny defeated on the Defense map stamps too (${td.was} → ${td.id})`);
 // the "appeared" toast
 const ap=await p.evaluate(async()=>{S.bxs=[];const units=S.team.map(id=>S.units.find(u=>u.id===id));const keep=B;
   const B3=newBattle(units,{st:3,w:1});B3.shinyChance=1;spawnWave(B3);B3.en.forEach(e=>e.boss=0);
   B=B3;try{announceWave()}finally{B=keep}await new Promise(r=>setTimeout(r,200));
   const a=[...document.querySelectorAll('#toasts .tst')].map(e=>e.textContent).filter(t=>/appeared/.test(t)).pop()||'';
   const sh=B3.en.find(e=>e.shiny);bxShinyStamp(BXM[bxId(sh)]);B=B3;try{announceWave()}finally{B=keep}await new Promise(r=>setTimeout(r,200));
   const b2=[...document.querySelectorAll('#toasts .tst')].map(e=>e.textContent).filter(t=>/appeared/.test(t)).pop()||'';return {a,b:b2}});
 check(/new Bestiary stamp/.test(ap.a)&&!/new Bestiary stamp/.test(ap.b)&&/appeared/.test(ap.b),'the "A shiny … appeared" toast mentions a new stamp only when it would be one');
 // ---------------- achievement ----------------
 const ac=await p.evaluate(()=>{S.bxs=['s1e0','s1e1','s1e2','s2e0'];const a=achVal('bxShiny');S.bxs.push('s2e1');const b2=achVal('bxShiny');S.bxs.push('s1b','zz9');const c=achVal('bxShiny');return {a,b:b2,c}});
 check(ac.a===4&&ac.b===5&&ac.c===5,'the Shiny Stamps achievement counts stage-monster stamps only ('+[ac.a,ac.b,ac.c]+')');
 // ---------------- the window ----------------
 await p.evaluate(()=>{known();S.bxs=['s1e0','s2e1'];save()});
 await openBx(p);
 const w0=await p.evaluate(()=>({line:($('#sheet .bx-shl')||{}).textContent||'',tiles:$$('#sheet .bx-t.shs').map(b=>b.dataset.bx).join(),
   img:(document.querySelector('[data-bx="s1e0"] img')||{}).src===monsterURI('imp',BXM.s1e0.hue,0,0,1,0),imgN:(document.querySelector('[data-bx="s1e1"] img')||{}).src===monsterURI(BXM.s1e1.kind,BXM.s1e1.hue,0,0,0,0),
   lab:(document.querySelector('[data-bx="s1e0"]')||{getAttribute:()=>''}).getAttribute('aria-label')}));
 check(/Shiny stamps 2 of 30/.test(w0.line),'the window shows the stamp count ('+w0.line.trim()+')');
 check(w0.tiles==='s1e0,s2e1'&&w0.img&&w0.imgN&&/Shiny stamped/.test(w0.lab),'stamped tiles are gold with the Shiny art, the others unchanged');
 const i1=await p.evaluate(async()=>{document.querySelector('[data-bx="s1e0"]').click();await new Promise(r=>setTimeout(r,250));const a=($('#bxInfo .bx-shn')||{}).textContent||'',got=!!$('#bxInfo .bx-shn.got');
   document.querySelector('[data-bx="s3e0"]').click();await new Promise(r=>setTimeout(r,250));const b2=($('#bxInfo .bx-shn')||{}).textContent||'';
   document.querySelector('[data-bx="s1b"]').click();await new Promise(r=>setTimeout(r,250));const c=!!$('#bxInfo .bx-shn');
   document.querySelector('[data-bx="s1e0"]').click();await new Promise(r=>setTimeout(r,250));return {a,got,b:b2,c}});
 check(/Shiny stamp/.test(i1.a)&&/Stamped/.test(i1.a)&&i1.got,'a stamped monster\'s page says Stamped');
 check(/Defeat a Shiny one/.test(i1.b)&&/20/.test(i1.b),'an unstamped one says how to get it and the reward');
 check(!i1.c,'bosses have no stamp box (they never come as Shinies)');
 await p.waitForTimeout(400);await p.screenshot({path:shot('shinyhunts_desktop.png')});
 check(await over(p)<=0,'desktop: nothing wider than the screen');
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 // ---------------- the save ----------------
 const sv=await p.evaluate(()=>{const s=fix(merge(defaults(),{bxs:['s1e0','s1e0',5,'BAD','zz9',null,'s2e1']}));const s2=fix(merge(defaults(),{bxs:{a:1}}));const s3=fix(merge(defaults(),{}));
   return {a:JSON.stringify(s.bxs),b:JSON.stringify(s2.bxs),c:JSON.stringify(s3.bxs)}});
 check(sv.a==='["s1e0","zz9","s2e1"]','fix() keeps good and unknown ids once and drops bad ones ('+sv.a+')');
 check(sv.b==='[]'&&sv.c==='[]','a broken or missing list becomes empty');
 const keep=await p.evaluate(()=>{save();return {u:S.units.length,g:S.gems,s:JSON.stringify([S.bxs,S.bxb])}});
 await p.reload();await p.waitForTimeout(1500);
 const back=await p.evaluate(()=>({u:S.units.length,g:S.gems,s:JSON.stringify([S.bxs,S.bxb])}));
 check(back.u===keep.u&&back.s===keep.s&&back.g>=keep.g,'the stamps, gems and heroes survive a reload');
 // patch notes
 await p.evaluate(()=>{closeModal();patchNotes(true)});await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({t:$('#sheet').textContent,ok:$('#pnGo').textContent===PATCH_GO[0]}));
 check(pn.t.includes('What\'s new')&&pn.ok,'patch notes show with the button');
 await p.click('#pnGo');check(await p.waitForFunction(()=>$('#sheet h2')&&$('#sheet h2').textContent==='Bestiary',null,{timeout:5000}).then(()=>true,()=>false)||(await p.evaluate(()=>PATCH_GO[2]!=='bestiary')),'the patch button opens the Bestiary');
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{known();S.bx.s4e0=1;S.bxs=['s1e0','s1e2','s3e1','s4e0'];save()});
 await openBx(p);await p.evaluate(async()=>{document.querySelector('[data-bx="s4e0"]').click();await new Promise(r=>setTimeout(r,300))});
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 const ph=await p.evaluate(()=>{const s=$('#sheet').getBoundingClientRect(),l=$('#sheet .bx-shl').getBoundingClientRect(),y=$('#bxInfo .bx-shn').getBoundingClientRect(),t=document.querySelector('[data-bx="s1e0"]').getBoundingClientRect();
   return {ok:[l,y,t].every(q=>q.left>=s.left-1&&q.right<=s.right+1&&q.width>0)}});
 check(ph.ok,'iPhone 13: the stamp line, the stamp box and the gold tiles fit');
 await p.screenshot({path:shot('shinyhunts_phone.png')});
 await p.evaluate(()=>$('#bxInfo .bx-shn').scrollIntoView({block:'center'}));await p.waitForTimeout(200);await p.screenshot({path:shot('shinyhunts_phone_info.png')});
 await p.evaluate(()=>document.querySelector('[data-bx="s1e0"]').scrollIntoView({block:'center'}));await p.waitForTimeout(200);await p.screenshot({path:shot('shinyhunts_phone_tiles.png')});
 // the stamp toast on a phone
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal();bxKill(mkEnemy({name:'Shiny Ice Wraith',kind:'ghost',hue:1,max:1,d:1,sp:2,shiny:true}))});await p.waitForTimeout(400);
 check(await over(p)<=0,'iPhone 13: the stamp toast fits');
 await p.screenshot({path:shot('shinyhunts_phone_toast.png')});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.evaluate(()=>{known();S.bxs=['s1e0'];save()});await openBx(p);
 check(await p.waitForFunction(()=>$('#v3wrap')&&$('#v3wrap').dataset.mode==='2d',null,{timeout:20000}).then(()=>true,()=>false),'CDN blocked: the Bestiary shows the 2D art');
 check(await p.evaluate(()=>!!$('#sheet .bx-shl')&&!!$('#sheet .bx-t.shs')),'CDN blocked: the stamps still show');
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v7.3',
     reach:{0:6},stage:6,wave:3,items:{dice:4},bx:{s6e0:3},bxb:['s1e0']};
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r=await p.evaluate(()=>{closeModal();S.gold+=10;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009,'the previous release opens the save without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>({gold:S.gold,gems:S.gems,u:S.units.length,dice:S.items.dice,st:S.stage,bx:S.bx.s6e0,bxb:JSON.stringify(S.bxb),bxs:JSON.stringify(S.bxs)}));
   check(r2.gold>=1009&&r2.u===1&&r2.dice===4&&r2.st===6&&r2.bx===3&&r2.bxb==='["s1e0"]'&&r2.bxs==='[]','the new release keeps everything and adds an empty stamp list');
   await p.evaluate(()=>{closeModal();bxKill(mkEnemy({name:'Shiny Gale Harpy',kind:'harpy',hue:1,max:1,d:1,sp:2,shiny:true}));save()});
   const mid=await p.evaluate(()=>({g:S.gems,s:JSON.stringify(S.bxs)}));
   await p.goto(U+'/prev/');await p.waitForTimeout(1500);await p.evaluate(()=>{closeModal();S.gold+=1;save()});
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r3=await p.evaluate(()=>{const g=S.gems;bxKill(mkEnemy({name:'Shiny Gale Harpy',kind:'harpy',hue:1,max:1,d:1,sp:2,shiny:true}));return {g,g2:S.gems,s:JSON.stringify(S.bxs)}});
   check(mid.s==='["s6e0"]'&&r3.s===mid.s&&r3.g>=mid.g&&r3.g2===r3.g,'stamps survive a trip through the previous release (no double rewards)');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate(()=>{known();S.bxs=['s1e0'];save()});await openBx(p);
 check(await p.evaluate(()=>!!$('#sheet .bx-shl')&&!!$('#sheet .bx-t.shs')),'Claude-link build: stamps in the Bestiary');await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('function bxShinyStamp')&&clH.includes('SHINY74'),'Claude-link complete document has the stamps');
 check(cg.includes('function bxShinyStamp')&&cg.includes('SHINY74'),'CrazyGames build has the stamps');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
