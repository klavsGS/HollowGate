// v6.2 Know Your Foes (dev/src/bestiary.js): the Bestiary window with every monster as its real 3D model.
// Checks: version, button and code; the entry table (unique ids, every stage enemy and boss, world bosses, dungeon
// guardians, helpers, every kind has a 3D builder); bxId (prefixes, Arena ghosts); a fresh save meets stage 1;
// progress proves the rest (reach, Ascension, the World Boss week, dungeons, Defense maps); real battles record
// meetings and defeats, Defense too; the toast for a new monster; the window from the Stages window: counts,
// silhouettes, a 3D model that draws (readPixels), picking another monster swaps the model in the same renderer,
// Elite/Shiny looks, attack, 2D art and back, closing stops rendering; every entry builds in 3D; achievements;
// save repair (bad values out, unknown ids kept) and reload; patch notes; iPhone 13 and desktop fit with
// screenshots; CDN blocked; the previous release; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8864;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seedTeam=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;
  S.reach={0:4};S.stage=1;S.wave=1;save();closeModal();showTab('battle');startBattle()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const wait3=(p,ms)=>p.waitForFunction(()=>v3&&v3.bx&&v3.frames>5,null,{timeout:ms||20000}).then(()=>true,()=>false);
const openBx=async p=>{await p.evaluate(()=>{closeModal();openMap()});await p.click('#mapBx');await p.waitForTimeout(200)};

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site',{keep:true});
 // ---------------- a fresh save ----------------
 const f0=await p.evaluate(()=>({bx:S.bx,n:bxCount(),met:BX.filter(bxMet).map(x=>x.id)}));
 check(f0.bx&&typeof f0.bx==='object'&&Object.keys(f0.bx).length<=3,'a fresh save has the Bestiary record');
 check(f0.n===3&&f0.met.join()==='s1e0,s1e1,s1e2','a fresh save has met the three Stage 1 monsters ('+f0.met.join()+')');
 await p.evaluate(seedTeam);
 // ---------------- version, code, table ----------------
 const d=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.FOES62,old:['HOLLOWGATE','GO3D','MONSTER52','READY60','PALS61'].every(k=>CODES[k]),
   fns:['openBestiary','bxSee','bxKill','bxMet','bxCount','fixBx','buildBx3D','bxId'].every(f=>typeof window[f]==='function'),
   n:BX.length,ids:new Set(BX.map(x=>x.id)).size,kinds:BX.filter(x=>!MON3D_KINDS.includes(x.kind)).map(x=>x.id),
   stages:STAGES.every((s,i)=>s.en.every(e=>BX.some(x=>x.n===e[0]&&x.si===i))&&BX.some(x=>x.n===s.boss[0]&&x.role==='boss')),
   wb:WB_BOSSES.every(w=>BX.some(x=>x.n===w.n&&x.role==='wb')),dg:DG.length===BX.filter(x=>x.role==='guard').length,
   bad:BX.filter(x=>!/^[a-z0-9]{1,12}$/.test(x.id)||!ELEM[x.el]).map(x=>x.id),
   ach:(i=>ACH.slice(i,i+2))(ACH.findIndex(a=>a.id==='bx1')).map(a=>a.id+':'+a.k+':'+a.t).join(),three:!!window.THREE}));
 if(d.v==='v6.2')check(d.pn==='Know Your Foes'&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='bestiary',`patch ${d.v} "${d.pn}" set, the button opens the Bestiary`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v6.2 patch-notes checks run only while v6.2 is current`);
 check(d.code&&d.code.gems===100&&d.code.dice===2&&Object.keys(d.code).length===2&&d.old,'code FOES62 is modest (100 gems, 2 Stat Dice) and older codes are kept');
 check(d.fns,'the Bestiary functions are all there');
 check(d.n===52&&d.ids===d.n,`${d.n} entries with unique ids`);
 check(d.stages&&d.wb&&d.dg,'every stage monster and boss, every World Boss and every dungeon guardian is listed');
 check(d.kinds.length===0,'every entry has a 3D builder'+(d.kinds.length?' (missing '+d.kinds.join()+')':''));
 check(d.bad.length===0,'ids are save-safe and elements are real');
 check(d.ach==='bx1:bxMet:20,bx2:bxMet:40','two achievements appended (bx1, bx2)');
 check(!d.three,'three.js is not loaded at startup');
 const ids=await p.evaluate(()=>[bxId({name:'Bog Imp'}),bxId({name:'Elite Bog Imp'}),bxId({name:'Shiny Rime Wolf'}),bxId({name:'Rift Lord Mire Warden'}),bxId({name:'Rift Fen Crawler'}),
   bxId({name:'Repair Drone'}),bxId({name:'Spiderling'}),bxId({name:'Ember Forge Guardian'}),bxId({name:'Gorvax the Mountain'}),bxId({name:'Bog Imp',hc:3}),bxId({name:'Some Hero',gh:'mage'}),bxId({name:'nobody'})]);
 check(ids.join()==='s1e0,s1e0,s3e0,s1b,s1e1,m1,m2,dg0,wb0,,,','names map to entries, prefixes stripped, Arena ghosts and strangers ignored ('+ids.join()+')');
 // ---------------- progress proves the rest ----------------
 await p.evaluate(()=>{for(const k in S.bx)if(k.startsWith('s4'))delete S.bx[k]});
 const pr=await p.evaluate(()=>{const keep=JSON.stringify({r:S.reach,a:S.maxAsc,k:S.st.kingKills,wb:S.wb,dg:S.dg.best,td:S.td.best,bx:S.bx});S.bx={};
   const out={};out.r4=BX.filter(bxMet).map(x=>x.id);
   S.reach={0:4,1:10};out.r10=BX.filter(bxMet).length;S.st.kingKills=1;out.king=bxMet(BXM.s10b);out.drone=bxMet(BXM.m1);
   S.reach={0:2};S.st.kingKills=0;S.maxAsc=1;out.asc=BX.filter(x=>x.g.startsWith('s')).every(bxMet);S.maxAsc=0;
   S.wb.best=5000;S.wb.week=13;out.wb=BX.filter(x=>x.role==='wb'&&bxMet(x)).map(x=>x.id).join()+'|'+bxMet(BXM.m2);
   S.wb.best=0;S.dg.best={water:3};out.dg=BX.filter(x=>x.role==='guard'&&bxMet(x)).map(x=>x.id).join();S.dg.best={};
   S.td.best=[0,4,0,0,0];out.td=BX.filter(x=>x.si===2&&bxMet(x)).map(x=>x.id).join();
   const o=JSON.parse(keep);S.reach=o.r;S.maxAsc=o.a;S.st.kingKills=o.k;S.wb=o.wb;S.dg.best=o.dg;S.td.best=o.td;S.bx=o.bx;return out});
 check(pr.r4.join()==='s1e0,s1e1,s1e2,s1b,s2e0,s2e1,s2e2,s2b,s3e0,s3e1,s3e2,s3b,s4e0,s4e1,s4e2','reaching Stage 4 means stages 1-4 met and bosses 1-3 passed');
 check(pr.r10===40&&pr.king&&pr.drone,'reaching Stage 10 meets all 40 stage monsters but its king ('+pr.r10+'), beating him meets him; the Repair Drone comes with the Overseer');
 check(pr.asc,'an Ascension means every stage monster was met');
 check(pr.wb==='wb1|true','the World Boss of the week fought is met, with its Spiderlings ('+pr.wb+')');
 check(pr.dg==='dg1','a cleared dungeon meets its guardian ('+pr.dg+')');
 check(pr.td==='s3e0,s3e1,s3e2','a Defense map played meets its stage monsters ('+pr.td+')');
 // ---------------- battles record meetings and defeats ----------------
 await p.evaluate(()=>{S.stage=4;S.wave=1;S.mode='wave';save();startBattle()});
 check(await p.waitForFunction(()=>Object.keys(S.bx).some(k=>k.startsWith('s4')),null,{timeout:8000}).then(()=>true,()=>false),'a Stage 4 battle records the monsters it meets');
 check(await p.waitForFunction(()=>Object.keys(S.bx).some(k=>k.startsWith('s4')&&S.bx[k]>0),null,{timeout:30000}).then(()=>true,()=>false),'defeats are counted');
 const kc=await p.evaluate(()=>{const before=S.bx.s4e0|0;const e=mkEnemy({name:'Elite Drowned Knight',kind:'knight',hue:1,max:1,d:1,sp:2,elite:true});bxKill(e);bxKill(mkEnemy({name:'Hero',kind:'ghost',hc:2,gh:'mage',max:1,d:1,sp:2}));return {d:(S.bx.s4e0|0)-before,ghost:Object.keys(S.bx).length}});
 check(kc.d===1,'an Elite counts for its monster');
 // toast for a new one
 const tt=await p.evaluate(async()=>{delete S.bx.s9e2;S.reach={0:4};mkEnemy({name:'Star Eater',kind:'eye',hue:275,max:1,d:1,sp:2});await new Promise(r=>setTimeout(r,700));
   const t=[...document.querySelectorAll('#toasts .tst')].map(e=>e.textContent).join('|');S.reach={0:4};return {t,rec:S.bx.s9e2}});
 check(tt.rec===0&&/Bestiary/.test(tt.t)&&/Star Eater/.test(tt.t),'a monster met for the first time gets a toast and a record');
 // Defense
 const td=await p.evaluate(()=>{if(T)tdEnd(true);closeModal();S.td.loadout=S.units.map(u=>u.id);save();showTab('defense');tdStartMatch(0);T.cash=99999;
   delete S.bx.s1e0;const e=tdSpawn(T,'normal',1);const seen=S.bx[bxId(e)];const k0=S.bx[bxId(e)]|0;tdHurt(T,e,1e9,null,false,true);return {id:bxId(e),seen,d:(S.bx[bxId(e)]|0)-k0}});
 check(td.id&&td.seen===0&&td.d===1,'Defense monsters are met and counted too ('+JSON.stringify(td)+')');
 await p.evaluate(()=>{if(T)tdEnd(true);closeModal();showTab('battle')});
 // ---------------- the window ----------------
 await p.evaluate(()=>{S.reach={0:4};S.st.kingKills=0;S.maxAsc=0;save()});
 await openBx(p);
 const w0=await p.evaluate(()=>({h:$('#sheet h2').textContent,cnt:$('#bxCount').textContent,tiles:$$('#sheet [data-bx]').length,unk:$$('#sheet .bx-t.unk').length,dis:$$('#sheet .bx-t.unk').every(b=>b.disabled&&b.textContent.includes('???')),
   groups:$$('#sheet .bx-g').length,n:bxCount()}));
 check(w0.h==='Bestiary'&&w0.tiles===52&&w0.groups===12,'the Stages window opens the Bestiary: 52 monsters in 12 groups');
 check(w0.cnt===`Monsters met: ${w0.n} of 52`&&w0.unk===52-w0.n&&w0.dis,`the count is right (${w0.cnt}) and unmet ones are dark silhouettes`);
 check(await wait3(p),'the selected monster turns in 3D');
 const px=await p.evaluate(()=>{const V=v3;V.renderer.render(V.scene,V.cam);const gl=V.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,a=new Uint8Array(4*w*h);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>0)n++;return {n,tot:w*h,m:V.meshes,known:V.known,kind:V.kind}});
 check(px.n>px.tot*.04&&px.m>8&&px.known,`the model draws on the canvas (${(px.n/px.tot*100).toFixed(1)}% of pixels, ${px.m} meshes, ${px.kind})`);
 const sw=await p.evaluate(async()=>{const r0=v3.renderer;const btn=document.querySelector('[data-bx="s3b"]');btn.click();await new Promise(r=>setTimeout(r,300));
   return {same:v3&&v3.renderer===r0,kind:v3.kind,name:v3.name,info:$('#bxInfo h3').textContent,pressed:btn.getAttribute('aria-pressed'),trick:$('#bxInfo').textContent.includes('Trick'),where:$('#bxInfo').textContent.includes('Frost Reach'),m:v3.meshes}});
 check(sw.same&&sw.kind==='hound'&&sw.name==='Glacier Jaw'&&sw.info==='Glacier Jaw'&&sw.pressed==='true','picking Glacier Jaw swaps the model in the same renderer');
 check(sw.trick&&sw.where,'it shows the boss trick and where it appears');
 const ab=await p.evaluate(async()=>{document.querySelector('[data-bx="s2e0"]').click();await new Promise(r=>setTimeout(r,200));const m0=v3.meshes;
   document.querySelector('#bxInfo [data-v="elite"]').click();await new Promise(r=>setTimeout(r,200));const m1=v3.meshes;
   document.querySelector('#bxInfo [data-v="shiny"]').click();await new Promise(r=>setTimeout(r,200));const m2=v3.meshes;
   $('#bxAtk').click();await new Promise(r=>setTimeout(r,100));const pose=v3.poseName();await new Promise(r=>setTimeout(r,1300));
   return {m0,m1,m2,pose,after:v3.poseName(),locked:!!document.querySelector('[data-bx="s9e0"]').disabled}});
 check(ab.m1>ab.m0&&ab.m2>ab.m0,`Elite and Shiny looks add to the model (${ab.m0}, ${ab.m1}, ${ab.m2} meshes)`);
 check(ab.pose==='attack'&&ab.after==='idle','Attack plays and returns to idle');
 check(ab.locked,'a monster not met yet cannot be opened');
 // drag turns it
 const r0=await p.evaluate(()=>v3.rot);const cb=await p.locator('#v3wrap canvas').boundingBox();
 await p.mouse.move(cb.x+cb.width/2,cb.y+cb.height/2);await p.mouse.down();await p.mouse.move(cb.x+cb.width/2+120,cb.y+cb.height/2,{steps:6});await p.mouse.up();
 check(Math.abs(await p.evaluate(()=>v3.rot)-r0)>.5,'dragging turns the monster');
 await p.waitForTimeout(400);await p.screenshot({path:shot('bestiary_desktop.png')});
 const t2=await p.evaluate(async()=>{$('#bxMode').click();await new Promise(r=>setTimeout(r,200));const a={mode:$('#v3wrap').dataset.mode,img:!!$('#v3wrap img'),v3:!!v3,btn:$('#bxMode').textContent};
   document.querySelector('[data-bx="s1b"]').click();await new Promise(r=>setTimeout(r,200));a.still=$('#v3wrap').dataset.mode;a.name=$('#bxInfo h3').textContent;
   $('#bxMode').click();return a});
 check(t2.mode==='2d'&&t2.img&&!t2.v3&&t2.btn==='Show in 3D','"Show 2D art" shows the 2D art and stops 3D');
 check(t2.still==='2d'&&t2.name==='Mire Warden','picking another monster in 2D stays 2D');
 check(await wait3(p),'"Show in 3D" brings the model back');
 check(await p.evaluate(()=>v3.kind==='treant'),'with the monster picked in 2D');
 await p.evaluate(()=>$('#mClose').click());await p.waitForTimeout(150);
 check(await p.evaluate(()=>!v3&&$('#modal').hidden),'closing stops the 3D view');
 // every entry builds
 const all=await p.evaluate(async()=>{const T3=await loadThree();const out=[];for(const x of BX){try{const h=makeMonster3D(T3,{kind:x.kind,hue:x.hue,boss:x.boss||0});h.update(1,.016,0);out.push(h.info.known&&h.meshes()>5&&h.meshes()<600?'':x.id)}catch(e){out.push(x.id+':'+e)}}return out.filter(Boolean)});
 check(all.length===0,'all 52 entries build their 3D model'+(all.length?' ('+all.join()+')':''));
 // ---------------- achievements and the save ----------------
 const ac=await p.evaluate(()=>({v:achVal('bxMet'),n:bxCount()}));
 check(ac.v===ac.n,'the achievements count monsters met ('+ac.v+')');
 const sv=await p.evaluate(()=>{const s=fix(merge(defaults(),{bx:{s1e0:5,zz9:2,s2e0:-1,s3e0:'x',s4e0:'7',BAD:3,s5e0:1.7}}));const s2=fix(merge(defaults(),{bx:[1,2]}));const s3=fix(merge(defaults(),{}));
   return {a:JSON.stringify(s.bx),b:JSON.stringify(s2.bx),c:JSON.stringify(s3.bx)}});
 check(sv.a==='{"s1e0":5,"zz9":2,"s4e0":7,"s5e0":1}','fix() keeps good and unknown ids and drops bad values ('+sv.a+')');
 check(sv.b==='{}'&&sv.c==='{}','a broken or missing record becomes empty');
 const keep=await p.evaluate(()=>{S.bx.s2e1=42;save();return JSON.stringify({u:S.units.length,g:S.gems,bx:S.bx})});
 await p.reload();await p.waitForTimeout(1500);
 const back=await p.evaluate(()=>JSON.stringify({u:S.units.length,g:S.gems,bx:S.bx}));
 check(JSON.parse(back).bx.s2e1===42&&JSON.parse(back).u===4,'the record survives a reload');
 // patch notes
 await p.evaluate(()=>{closeModal();patchNotes(true)});await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({t:$('#sheet').textContent,ok:$('#pnGo').textContent===PATCH_GO[0]}));
 check(pn.t.includes('What\'s new')&&pn.ok,'patch notes show with the button');
 await p.click('#pnGo');check(await p.waitForFunction(()=>$('#sheet h2')&&$('#sheet h2').textContent==='Bestiary',null,{timeout:5000}).then(()=>true,()=>false)||(await p.evaluate(()=>PATCH_GO[2]!=='bestiary')),'the patch button opens the Bestiary');
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await openBx(p);check(await wait3(p),'iPhone 13: the Bestiary turns a monster in 3D');
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 const ph=await p.evaluate(()=>{const s=$('#sheet').getBoundingClientRect(),c=$('#v3wrap').getBoundingClientRect(),t=[...$$('#sheet .bx-t')].map(e=>e.getBoundingClientRect());return {sw:s.width,cw:c.width,out:t.filter(r=>r.right>s.right+1||r.left<s.left-1).length,minw:Math.min(...t.map(r=>r.width))}});
 check(ph.cw>200&&ph.cw<=ph.sw&&ph.out===0&&ph.minw>=70,`iPhone 13: the viewer (${Math.round(ph.cw)}px) and every tile fit (narrowest ${Math.round(ph.minw)}px)`);
 await p.screenshot({path:shot('bestiary_phone.png')});
 await p.evaluate(()=>$('#sheet .bx-list').scrollIntoView({block:'start'}));await p.waitForTimeout(200);await p.screenshot({path:shot('bestiary_phone_list.png')});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await openBx(p);
 check(await p.waitForFunction(()=>$('#v3wrap')&&$('#v3wrap').dataset.mode==='2d'&&$('#v3wrap img'),null,{timeout:20000}).then(()=>true,()=>false),'CDN blocked: the Bestiary shows the 2D art');
 check(await p.evaluate(()=>/network/.test($('#v3tip').textContent)&&$$('#sheet [data-bx]').length===52),'CDN blocked: it says why, and the list still works');
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v6.1',
     reach:{0:6},stage:6,wave:3,wb:{day:'',used:0,week:10,best:900},items:{dice:4},set:{b3d:true}};
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r=await p.evaluate(()=>{closeModal();S.gold+=10;save();return {u:S.units.length,gold:S.gold,bx:typeof S.bx}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009,'the previous release opens the save without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>({gold:S.gold,u:S.units.length,dice:S.items.dice,st:S.stage,b3d:S.set.b3d,n:bxCount(),wb:bxMet(BXM.wb2),bx:typeof S.bx}));
   check(r2.gold>=1009&&r2.u===1&&r2.dice===4&&r2.st===6&&r2.b3d===true&&r2.bx==='object','the new release keeps everything and adds the record');
   check(r2.n===24&&r2.wb,'and fills the Bestiary from the old progress ('+r2.n+' met)');
   // the record survives a trip back to the previous release
   await p.evaluate(()=>{closeModal();S.bx.s5e0=9;save()});
   await p.goto(U+'/prev/');await p.waitForTimeout(1500);await p.evaluate(()=>{closeModal();S.gold+=1;save()});
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   check(await p.evaluate(()=>S.bx.s5e0===9),'the record survives being opened by the previous release');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await openBx(p);check(await wait3(p),'Claude-link build: the Bestiary in 3D');await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('function openBestiary')&&clH.includes('FOES62'),'Claude-link complete document has the Bestiary');
 check(cg.includes('function openBestiary')&&cg.includes('FOES62'),'CrazyGames build has the Bestiary');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
