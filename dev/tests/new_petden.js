// v6.3 Pet Den (dev/src/petden.js): the companion turning in 3D in the Pets window, and Rare or better eggs hatching in 3D.
// Checks: version, code and the new setting (default on, repaired by fix()); the den builds the companion in 3D and it
// draws (readPixels); tap makes it hop, Cheer cheers, drag turns it; switching companion and training rebuild with one
// renderer; every pet builds in the den; Show 2D (remembered, also turns the hatch reveal off) and back; closing stops
// rendering; the Settings switch; a Legendary and a Rare egg hatch in 3D (spin in, then cheer), a Common one stays 2D;
// "Hatch another" from the 3D result; frame time; reload; patch notes and button; iPhone 13 fit with screenshots; CDN
// blocked; the previous release both ways; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8866;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seed=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;
  S.pet.own={fox:3,ember:2,owl:1,frost:1};S.pet.act='fox';S.pet.free=1;S.st.petSeen=1;S.items.egg=0;save();closeModal();showTab('battle')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const waitDen=(p,ms)=>p.waitForFunction(()=>v3&&v3.pet&&v3.frames>5&&$('#petDen')&&$('#petDen').dataset.mode==='3d',null,{timeout:ms||20000}).then(()=>true,()=>false);
const openPetsW=async p=>{await p.evaluate(()=>{closeModal();openPets()});await p.waitForTimeout(150)};
const pixels=p=>p.evaluate(()=>{const V=v3;V.renderer.render(V.scene,V.cam);const gl=V.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,a=new Uint8Array(4*w*h);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>0)n++;return {n,tot:w*h,m:V.meshes,k:V.k,known:V.known}});
// make the next hatch give pet k (the roll is random)
const force=(p,k)=>p.evaluate(k=>{window.__roll=window.__roll||petRoll;petRoll=function(){const x=PETM[k];S.pet.pity=0;return x}},k);
const unforce=p=>p.evaluate(()=>{if(window.__roll)petRoll=window.__roll});

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site',{keep:true});
 // ---------------- version, code, setting ----------------
 const d=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.DEN63,old:['HOLLOWGATE','GO3D','HATCH44','PALS61','FOES62'].every(k=>CODES[k]),
   fns:['petDenStart','buildPetDen','petDenWire','pet3dOn','makePet3D','openPets','petHatch'].every(f=>typeof window[f]==='function'),
   set:S.set.p3d,def:defaults().set.p3d,three:!!window.THREE,
   fx:[fix(merge(defaults(),{set:{p3d:'x'}})).set.p3d,fix(merge(defaults(),{set:{p3d:false}})).set.p3d,fix(merge(defaults(),{set:{}})).set.p3d,fix(merge(defaults(),{})).set.p3d]}));
 if(d.v==='v6.3')check(d.pn==='Pet Den'&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='pets',`patch ${d.v} "${d.pn}" set, the button opens Pets`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v6.3 patch-notes checks run only while v6.3 is current`);
 check(d.code&&d.code.gems===100&&d.code.egg===1&&Object.keys(d.code).length===2&&d.old,'code DEN63 is modest (100 gems, 1 Pet Egg) and older codes are kept');
 check(d.fns,'the Pet Den functions are all there');
 check(d.set===true&&d.def===true,'the "3D pets" setting is on by default');
 check(d.fx.join()==='true,false,true,true','fix() repairs the setting and keeps it off when the player turned it off ('+d.fx.join()+')');
 check(!d.three,'three.js is not loaded at startup');
 await p.evaluate(seed);
 // ---------------- the den ----------------
 await p.click('#ptBtn');
 check(await waitDen(p),'the Pets window shows the companion in 3D');
 const px=await pixels(p);
 check(px.n>px.tot*.04&&px.n<px.tot*.95,`the 3D pet draws on the canvas (${Math.round(px.n/px.tot*100)}% of pixels)`);
 check(px.k==='fox'&&px.known&&px.m>10&&px.m<120,`it is the companion, the Aurora Fox (${px.m} meshes)`);
 const lay=await p.evaluate(()=>{const den=$('#petDen'),c=den.querySelector('canvas'),im=den.querySelector('img');const r=den.getBoundingClientRect(),cr=c.getBoundingClientRect();
   return {inCur:!!den.closest('.petcur'),w:r.width,cw:cr.width,hid:getComputedStyle(im).visibility,n:$$('#sheet canvas').length,cheer:!$('#petCheer').hidden,mode:$('#petMode').textContent}});
 check(lay.inCur&&lay.w>=80&&Math.abs(lay.cw-lay.w)<2,`it sits in the companion card (${Math.round(lay.w)}px)`);
 check(lay.hid==='hidden'&&lay.n===1,'the 2D picture is hidden under the 3D one, one canvas');
 check(lay.cheer&&lay.mode==='Show 2D','Cheer and Show 2D buttons are there');
 // tap to hop
 let cb=await p.locator('#petDen canvas').boundingBox();
 await p.mouse.click(cb.x+cb.width/2,cb.y+cb.height/2);await p.waitForTimeout(60);
 const hp=await p.evaluate(()=>({h:v3.hops,pose:v3.poseName()}));
 check(hp.h===1&&hp.pose==='hop','tapping the pet makes it hop');
 await p.waitForTimeout(700);
 await p.click('#petCheer');await p.waitForTimeout(60);
 const ch=await p.evaluate(()=>({c:v3.cheers,pose:v3.poseName()}));
 check(ch.c===1&&ch.pose==='cheer','Cheer makes it cheer');
 await p.waitForTimeout(1500);check(await p.evaluate(()=>v3.poseName()==='idle'),'and it goes back to idle');
 const r0=await p.evaluate(()=>v3.rot);cb=await p.locator('#petDen canvas').boundingBox();
 await p.mouse.move(cb.x+cb.width/2,cb.y+cb.height/2);await p.mouse.down();await p.mouse.move(cb.x+cb.width/2+80,cb.y+cb.height/2,{steps:6});await p.mouse.up();
 check(Math.abs(await p.evaluate(()=>v3.rot)-r0)>.4,'dragging turns it');
 await p.waitForTimeout(400);await p.screenshot({path:shot('petden_desktop.png')});
 const st=await p.evaluate(()=>v3Stats());
 check(st&&st.frames>20&&st.avgMs<40,`frame time is fine (${st&&st.avgMs} ms a frame over ${st&&st.frames} frames)`);
 // switching companion and training rebuild the den with one renderer
 const old=await p.evaluate(()=>{window.__oldV=v3;return true});
 await p.evaluate(()=>document.querySelector('#sheet [data-pact="owl"]').click());
 check(await waitDen(p),'making another pet the companion shows it in the den');
 const sw=await p.evaluate(()=>({k:v3.k,act:S.pet.act,same:window.__oldV===v3,oldCanvas:document.body.contains(window.__oldV.canvas),n:$$('#sheet canvas').length}));
 check(sw.k==='owl'&&sw.act==='owl'&&!sw.same&&!sw.oldCanvas&&sw.n===1,'it is the Rune Owl, and the old renderer is gone');
 await p.evaluate(()=>document.querySelector('#sheet [data-ptr="owl"]').click());
 check(await waitDen(p),'training the companion keeps the den in 3D');
 check(await p.evaluate(()=>S.pet.own.owl===2&&v3.k==='owl'&&$$('#sheet canvas').length===1),'the owl is level 2, still one canvas');
 // every pet builds in the den
 const all=await p.evaluate(()=>{const out=[];for(const x of PETS){try{v3.setPet(x);if(!(v3.k===x.k&&v3.known&&v3.meshes>10&&v3.meshes<120&&isFinite(v3.scale)&&v3.scale>0))out.push(x.k)}catch(e){out.push(x.k+':'+e)}}v3.setPet(PETM[S.pet.act]);return out});
 check(all.length===0,'every pet builds in the den'+(all.length?' ('+all.join()+')':''));
 // Show 2D and back
 await p.click('#petMode');await p.waitForTimeout(150);
 const t2=await p.evaluate(()=>({v3:!!v3,mode:$('#petDen').dataset.mode,canvas:!!$('#petDen canvas'),img:getComputedStyle($('#petDen img')).visibility,set:S.set.p3d,btn:$('#petMode').textContent,cheer:$('#petCheer').hidden}));
 check(!t2.v3&&t2.mode==='2d'&&!t2.canvas&&t2.img==='visible'&&t2.set===false,'"Show 2D" stops 3D and shows the 2D art');
 check(t2.btn==='Show in 3D'&&t2.cheer,'the button now says "Show in 3D" and Cheer hides');
 await p.click('#petDen');await p.waitForTimeout(60);
 check(await p.evaluate(()=>$('#petDen').classList.contains('hop')),'in 2D, tapping the pet makes the picture hop');
 await openPetsW(p);await p.waitForTimeout(500);
 check(await p.evaluate(()=>!v3&&$('#petDen').dataset.mode==='2d'),'the choice is remembered when the window opens again');
 await p.click('#petMode');
 check(await waitDen(p),'"Show in 3D" brings the 3D pet back');
 check(await p.evaluate(()=>S.set.p3d===true),'and turns the setting back on');
 await p.evaluate(()=>$('#mClose').click());await p.waitForTimeout(150);
 check(await p.evaluate(()=>!v3&&$('#modal').hidden),'closing the window stops the 3D view');
 // the Settings switch
 await p.evaluate(()=>openSettings());await p.waitForTimeout(150);
 const sset=await p.evaluate(()=>{const c=$('#setP3d');const a=!!c&&c.checked;c.click();const b=S.set.p3d;c.click();return {a,b,c:S.set.p3d,t:c.closest('label').textContent}});
 check(sset.a&&sset.b===false&&sset.c===true&&/3D pets/.test(sset.t),'Settings has a "3D pets" switch that turns it off and on');
 await p.evaluate(()=>closeModal());
 // ---------------- hatching in 3D ----------------
 await force(p,'wyrm');await p.evaluate(()=>{S.items.egg=3;save()});await openPetsW(p);
 await p.click('#petH');await p.waitForTimeout(500);
 check(await p.evaluate(()=>!!$('#petHatch .petegg')&&!$('#petHx')),'the egg wobbles first');
 check(await p.waitForFunction(()=>v3&&v3.pet&&$('#petHx')&&$('#petHx').dataset.mode==='3d',null,{timeout:20000}).then(()=>true,()=>false),'a Legendary egg reveals the pet in 3D');
 const hx=await p.evaluate(()=>({k:v3.k,intro:v3.intro,h2:$('#petHatch h2').textContent,own:S.pet.own.wyrm,n:$$('#sheet canvas').length}));
 check(hx.k==='wyrm'&&hx.h2==='Sunwyrm Hatchling'&&hx.own===1&&hx.n===1,'it is the Sunwyrm Hatchling, now owned');
 await p.waitForTimeout(250);await p.screenshot({path:shot('petden_hatch_spin_desktop.png')});
 check(await p.waitForFunction(()=>v3&&v3.intro===1&&v3.cheers>=1,null,{timeout:5000}).then(()=>true,()=>false),'it spins in, lands and cheers');
 const hpx=await pixels(p);check(hpx.n>hpx.tot*.04,'the hatched pet draws on the canvas');
 await p.waitForTimeout(300);await p.screenshot({path:shot('petden_hatch_desktop.png')});
 // Hatch another: a Rare one, also in 3D, the old renderer goes
 await force(p,'frost');await p.evaluate(()=>{window.__oldV=v3});await p.click('#petAgain');
 check(await p.waitForFunction(()=>v3&&v3.pet&&v3.k==='frost'&&$('#petHx')&&$('#petHx').dataset.mode==='3d',null,{timeout:20000}).then(()=>true,()=>false),'"Hatch another" with a Rare egg reveals it in 3D too');
 check(await p.evaluate(()=>!document.body.contains(window.__oldV.canvas)&&$$('#sheet canvas').length===1&&S.pet.own.frost===2),'with one renderer, and Frostkit levels up');
 // a Common egg stays 2D
 await force(p,'moss');await p.click('#petAgain');await p.waitForTimeout(1900);
 check(await p.evaluate(()=>!v3&&!$('#petHx')&&!!$('#petHatch .petbig')&&S.pet.own.moss===1),'a Common egg hatches with the 2D art');
 await p.click('#petBack');check(await waitDen(p),'"Pets" goes back to the den in 3D');
 // with 3D pets off the hatch is 2D
 await p.evaluate(()=>{S.set.p3d=false;S.items.egg=1;save()});await force(p,'lynx');await openPetsW(p);await p.click('#petH');await p.waitForTimeout(1900);
 check(await p.evaluate(()=>!v3&&!$('#petHx')&&!!$('#petHatch .petbig')&&S.pet.own.lynx===1),'with "3D pets" off, an Epic egg hatches in 2D');
 await p.evaluate(()=>{S.set.p3d=true;save();closeModal()});await unforce(p);
 // nothing else broke: the companion still gives its bonus, the save is fine after a reload
 const keep=await p.evaluate(()=>JSON.stringify({own:S.pet.own,act:S.pet.act,u:S.units.length,p3d:S.set.p3d}));
 await p.reload();await p.waitForTimeout(1500);
 check(await p.evaluate(()=>JSON.stringify({own:S.pet.own,act:S.pet.act,u:S.units.length,p3d:S.set.p3d}))===keep,'pets, companion, heroes and the setting survive a reload');
 // patch notes
 await p.evaluate(()=>{closeModal();patchNotes(true)});await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({t:$('#sheet').textContent,ok:$('#pnGo').textContent===PATCH_GO[0]}));
 check(pn.t.includes('What\'s new')&&pn.ok,'patch notes show with the button');
 if(d.v==='v6.3'){await p.click('#pnGo');check(await waitDen(p),'the patch notes button opens Pets with the 3D den')}
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await openPetsW(p);check(await waitDen(p),'iPhone 13: the den turns the companion in 3D');
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 const ph=await p.evaluate(()=>{const s=$('#sheet').getBoundingClientRect(),c=$('#petDen').getBoundingClientRect(),cur=$('#sheet .petcur').getBoundingClientRect(),bt=[...$$('#sheet .petdb button')].map(e=>e.getBoundingClientRect());
   return {sw:s.width,cw:c.width,in:c.left>=cur.left&&c.right<=cur.right,bout:bt.filter(r=>r.right>cur.right+1).length,bh:Math.min(...bt.map(r=>r.height))}});
 check(ph.cw>=70&&ph.in&&ph.bout===0&&ph.bh>=28,`iPhone 13: the den (${Math.round(ph.cw)}px) and its buttons fit the companion card`);
 await p.screenshot({path:shot('petden_phone.png')});
 await force(p,'fox');await p.evaluate(()=>{S.items.egg=1});await openPetsW(p);await p.click('#petH');
 check(await p.waitForFunction(()=>v3&&v3.pet&&v3.intro===1&&$('#petHx'),null,{timeout:20000}).then(()=>true,()=>false),'iPhone 13: a Legendary egg hatches in 3D');
 check(await over(p)<=0,'iPhone 13: the hatch fits the screen');
 await p.waitForTimeout(600);await p.screenshot({path:shot('petden_hatch_phone.png')});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await openPetsW(p);
 check(await p.waitForFunction(()=>$('#petDen')&&$('#petDen').dataset.mode==='2d',null,{timeout:20000}).then(()=>true,()=>false),'CDN blocked: the den keeps the 2D art');
 check(await p.evaluate(()=>!v3&&getComputedStyle($('#petDen img')).visibility==='visible'&&$$('#sheet .petc').length===PETS.length),'CDN blocked: the picture shows and the window works');
 await force(p,'wyrm');await p.evaluate(()=>{S.items.egg=1;openPets()});await p.click('#petH');await p.waitForTimeout(1900);
 check(await p.waitForFunction(()=>$('#petHx')&&$('#petHx').dataset.mode==='2d'&&getComputedStyle($('#petHx img')).visibility==='visible',null,{timeout:20000}).then(()=>true,()=>false),'CDN blocked: a Legendary egg hatches with the 2D art');
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v6.2',
     reach:{0:6},stage:6,wave:3,items:{dice:4,egg:2},pet:{own:{owl:4,ember:1},act:'owl',hatched:5,pity:3,day:'',bought:0,free:1},bx:{s1e0:7},set:{b3d:true}};
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r=await p.evaluate(()=>{closeModal();S.gold+=10;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009,'the previous release opens the save without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>({gold:S.gold,u:S.units.length,dice:S.items.dice,egg:S.items.egg,st:S.stage,b3d:S.set.b3d,p3d:S.set.p3d,own:JSON.stringify(S.pet.own),act:S.pet.act,h:S.pet.hatched,pity:S.pet.pity,bx:S.bx.s1e0}));
   check(r2.gold>=1009&&r2.u===1&&r2.dice===4&&r2.egg===2&&r2.st===6&&r2.b3d===true&&r2.bx===7,'the new release keeps everything');
   check(r2.own==='{"owl":4,"ember":1}'&&r2.act==='owl'&&r2.h===5&&r2.pity===3&&r2.p3d===true,'pets, levels, companion, hatch count and pity kept; 3D pets on');
   await openPetsW(p);check(await waitDen(p)&&await p.evaluate(()=>v3.k==='owl'),'the old save\'s companion turns in the den');
   await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal();S.set.p3d=false;S.pet.own.ember=2;save()});
   await p.goto(U+'/prev/');await p.waitForTimeout(1500);await p.evaluate(()=>{closeModal();S.gold+=1;save()});
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   check(await p.evaluate(()=>S.set.p3d===false&&S.pet.own.ember===2&&S.pet.own.owl===4),'the setting and pets survive being opened by the previous release');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await openPetsW(p);check(await waitDen(p),'Claude-link build: the den in 3D');await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('function buildPetDen')&&clH.includes('DEN63'),'Claude-link complete document has the Pet Den');
 check(cg.includes('function buildPetDen')&&cg.includes('DEN63'),'CrazyGames build has the Pet Den');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
