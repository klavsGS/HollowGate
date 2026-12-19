// v6.1 Side by Side (dev/src/pet3d.js): the companion as a small 3D model in the 3D battle and by the base on the 3D Defense map.
// Checks: version, button and code; every pet species has a 3D builder and every pet builds (mesh budget, size, poses),
// an unknown species still builds; a gallery screenshot of all pets; in the 3D battle the companion stands where the 2D pet
// is (2D picture hidden, label and tap kept), draws on the canvas, hops when heroes attack, cheers a cleared wave,
// follows a change of companion and goes away without one, with mesh counts kept honest; 3D off brings the 2D pet back;
// on the 3D Defense map the companion stands by the base clear of the road and the units on all 5 maps, moves when a unit
// is placed on its spot, turns to the nearest monster, hops when the base is hit and cheers a cleared wave; no companion,
// no model; the save is unchanged; patch notes; iPhone 13 fit with screenshots; CDN blocked; the previous release keeps a
// pet save; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8863;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
// a strong team of four and a Legendary fox as the companion (plus an ember pup to switch to)
const seedTeam=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;S.set.vfx=true;
  S.pet.own={fox:4,ember:2};S.pet.act='fox';S.pet.free=1;S.st.petSeen=1;save();closeModal();showTab('battle');startBattle();petField()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const wait3d=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.rendered>5&&s.shown>0},null,{timeout:ms||20000}).then(()=>true,()=>false);
const waitPet=(p,k,ms)=>p.waitForFunction(k=>{const s=b3Stats();return s&&s.pet&&s.pet.on&&(!k||s.pet.k===k)},k||'',{timeout:ms||8000}).then(()=>true,()=>false);
const alive=p=>p.evaluate(()=>{if(!$('#modal').hidden)closeModal();if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});return B.phase});

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version, code, module ----------------
 const d=await p.evaluate(()=>({v:PATCH,n:PATCH_NAME,go:PATCH_GO,code:CODES.PALS61,old:['HOLLOWGATE','GO3D','HATCH44','BATTLE3D46','MONSTER52','SHOTS59','READY60'].every(k=>CODES[k]),
   fns:['makePet3D','b3PetSync','b3PetPose','td3PetSpot','td3PetSync','td3PetTick'].every(f=>typeof window[f]==='function'),
   sp:[...new Set(PETS.map(x=>x.sp))].filter(s=>!PET3D_SP.includes(s)),three:!!window.THREE,b3d:S.set.b3d,pet:S.pet.act}));
 if(d.v==='v6.1')check(d.n==='Side by Side'&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='b3d',`patch ${d.v} "${d.n}" set, the button opens a 3D battle`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.n&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v6.1 patch-notes checks run only while v6.1 is current`);
 check(d.code&&d.code.gems===100&&d.code.egg===1&&Object.keys(d.code).length===2&&d.old,'code PALS61 is modest (100 gems, 1 Pet Egg) and older codes are kept');
 check(d.fns,'the 3D pet functions are all there');
 check(d.sp.length===0,'every pet species has a 3D builder'+(d.sp.length?' (missing: '+d.sp.join()+')':''));
 check(!d.three&&d.b3d===false&&d.pet==='fox','three.js is not loaded at startup, 3D battles stay off by default, the test companion is set');
 const save0=await p.evaluate(()=>JSON.stringify({u:S.units.map(u=>[u.id,u.c,u.g.join(''),u.t,u.evo]),team:S.team,pet:S.pet.own,keys:Object.keys(S).sort(),pk:Object.keys(S.pet).sort(),set:Object.keys(S.set).filter(k=>k!=='b3d'&&k!=='td3d').sort()}));
 // ---------------- every pet builds ----------------
 const all=await p.evaluate(async()=>{const T3=await loadThree();const out=[];
   for(const pt of PETS.concat([{k:'mystery',n:'?',r:1,sp:'unknown',c:'#88aaff',c2:'#ffffff'}])){try{const h=makePet3D(T3,pt);const bb=new T3.Box3().setFromObject(h.fig);
     let bad=0;h.fig.traverse(o=>{if(o.geometry&&o.geometry.attributes&&o.geometry.attributes.position){const a=o.geometry.attributes.position.array;for(let i=0;i<a.length;i+=7)if(!isFinite(a[i]))bad++}});
     h.pose('hop',0);h.update(.2,.016);const ph=h.stateName();h.update(.8,.016);const after=h.stateName();h.pose('cheer',1);h.update(1.9,.016);const c1=h.stateName();h.update(2.4,.016);
     out.push({k:pt.k,sp:pt.sp,known:h.info.known,m:h.meshes(),ht:+h.ht.toFixed(2),wd:+h.wd.toFixed(2),fin:isFinite(bb.min.x+bb.max.y)&&!bad,ph,after,c1,end:h.stateName()})}catch(e){out.push({k:pt.k,err:String(e)})}}
   return out});
 const pets=all.filter(x=>x.k!=='mystery'),mys=all.find(x=>x.k==='mystery');
 console.log('     pets',JSON.stringify(all.map(x=>x.err?x.k+':ERR '+x.err:`${x.k}:${x.m}m ${x.ht}h`)));
 check(pets.every(x=>!x.err&&x.known&&x.fin),`all ${pets.length} pets build as their own species with finite geometry`);
 check(pets.every(x=>x.m>=12&&x.m<=80),`each pet is small (${Math.min(...pets.map(x=>x.m))} to ${Math.max(...pets.map(x=>x.m))} meshes, budget 80)`);
 check(pets.every(x=>x.ht>=.6&&x.ht<=2.2&&x.wd>=.6&&x.wd<=2.4),'each pet has a sensible size');
 check(pets.every(x=>x.ph==='hop'&&x.after==='idle'&&x.c1==='cheer'&&x.end==='idle'),'hop and cheer play and end back at idle');
 check(mys&&!mys.err&&mys.known===false&&mys.m>=8,'an unknown species still builds a plain critter');
 // gallery: every pet in a row (for looking at)
 const gal=await p.evaluate(async()=>{const T3=await loadThree(),W=1560,H=300;const r=new T3.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(W,H);r.setClearColor(0x232a44,1);
   const sc=new T3.Scene();sc.add(new T3.HemisphereLight(0xffffff,0x3a3a60,.55));const k=new T3.DirectionalLight(0xfff2e2,.65);k.position.set(.45,.8,1);sc.add(k);const bk=new T3.DirectionalLight(0xb48cff,.35);bk.position.set(-.3,.7,-1);sc.add(bk);
   const cam=new T3.OrthographicCamera(0,W,H,0,-2000,2000);cam.position.set(0,0,1000);
   PETS.forEach((pt,i)=>{const h=makePet3D(T3,pt);h.update(1.3,.016);const g=new T3.Group();g.add(h.fig);g.rotation.y=.45;g.rotation.x=.18;const s=150/h.ht;g.scale.setScalar(s);g.position.set(60+i*(W-120)/(PETS.length-1),70,0);sc.add(g)});
   r.render(sc,cam);const url=r.domElement.toDataURL('image/png');r.dispose();return url});
 fs.writeFileSync(shot('sidebyside_gallery.png'),Buffer.from(gal.split(',')[1],'base64'));
 // ---------------- the 3D battle ----------------
 check(await p.evaluate(()=>!!document.querySelector('#petf img')),'the 2D companion is on the field');
 await p.click('#b3Btn');check(await wait3d(p),'the 3D battle starts');
 check(await waitPet(p,'fox'),'the companion stands on the 3D field');
 let st=await p.evaluate(()=>{const el=document.querySelector('#petf'),img=el.querySelector('img'),lb=el.querySelector('span'),bs=b3Stats(),F=b3.pet;
   const ir=img.getBoundingClientRect(),fr=document.querySelector('#field').getBoundingClientRect();
   return {p3:el.classList.contains('p3'),vis:getComputedStyle(img).visibility,lab:lb?getComputedStyle(lb).visibility:'none',pet:bs.pet,
     dx:Math.abs((ir.left-fr.left+ir.width/2)-F.x),dy:Math.abs(-(ir.top-fr.top+ir.height*.94)-F.y)}});
 check(st.p3&&st.vis==='hidden'&&st.lab==='visible','the 2D pet picture is hidden while its level label stays');
 check(st.dx<2&&st.dy<2,`the 3D companion stands where the 2D pet is (${st.dx.toFixed(1)}, ${st.dy.toFixed(1)} px off)`);
 check(st.pet.meshes>=12&&st.pet.meshes<=81&&st.pet.sp==='fox'&&st.pet.known,`the companion model is the fox (${st.pet.meshes} meshes)`);
 // draws on the canvas
 const lit=await p.evaluate(()=>{const grab=()=>{b3.renderer.render(b3.scene,b3.cam);const gl=b3.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,d=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);return d};
   const others=b3.scene.children.filter(o=>o.isGroup&&o.visible&&o!==b3.pet.g);others.forEach(o=>o.visible=false);b3.pet.g.visible=false;const a=grab();b3.pet.g.visible=true;const c=grab();others.forEach(o=>o.visible=true);
   let n=0;for(let q=0;q<a.length;q+=4)if(Math.abs(a[q+3]-c[q+3])+Math.abs(a[q]-c[q])>40)n++;return n});
 check(lit>150,`the 3D companion draws on the canvas (${lit} lit pixels)`);
 // a tap still opens Pets
 await p.click('#petf',{force:true});await p.waitForTimeout(300);
 check(await p.evaluate(()=>!$('#modal').hidden&&/Pets/.test($('#modal').textContent)),'tapping the companion still opens Pets');
 await p.evaluate(()=>closeModal());
 // hops along with the heroes' attacks
 await alive(p);
 const hopped=await p.waitForFunction(()=>{if(!$('#modal').hidden)closeModal();if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});return b3Stats().pet.hops>0},null,{timeout:45000,polling:400}).then(()=>true,()=>false);
 check(hopped,'the companion hops along when the heroes attack ('+(await p.evaluate(()=>b3Stats().pet.hops))+' hops, stage '+(await p.evaluate(()=>S.stage+'/'+(B&&B.phase)))+')');
 // cheers a cleared wave
 const ch=await p.evaluate(async()=>{b3.pet.h.pose('idle',b3.t);B.en.forEach(e=>{e.alive=false;e.hp=0});
   for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,100));if(b3.pet.h.stateName()==='cheer')return 'cheer'}return b3.pet.h.stateName()+'/'+B.phase});
 check(ch==='cheer','the companion cheers when a wave is cleared ('+ch+')');
 // desktop screenshot
 await alive(p);await p.waitForTimeout(700);await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));
 await (await p.$('#field')).screenshot({path:shot('sidebyside_battle_desktop.png')});
 // switch companion: the old model leaves the scene and its meshes are taken off the count (checked synchronously)
 st=await p.evaluate(()=>{const m0=b3.meshes,old=b3.pet,n0=old.n;petSet('ember');b3PetSync();const F=b3.pet;
   return {m0,m1:b3.meshes,n0,n1:F?F.n:0,sp:F?F.h.info.sp:'',gone:!b3.scene.children.includes(old.g),one:b3.scene.children.filter(o=>o===F.g).length}});
 check(st.sp==='pup'&&st.gone&&st.one===1&&st.m1===st.m0-st.n0+st.n1,`a new companion (the Ember Pup) replaces the old one and meshes are counted right (${st.m0} -> ${st.m1})`);
 check(await waitPet(p,'ember'),'the Ember Pup stands on the 3D field');
 // no companion
 st=await p.evaluate(()=>{const m0=b3.meshes,n0=b3.pet.n,g=b3.pet.g;S.pet.act='';petField();b3PetSync();return {m0,m1:b3.meshes,n0,pet:!!b3.pet,el:!!document.querySelector('#petf'),gone:!b3.scene.children.includes(g)}});
 check(!st.pet&&!st.el&&st.gone&&st.m1===st.m0-st.n0,'with no companion there is no pet model (and no 2D pet)');
 await p.evaluate(()=>{S.pet.act='fox';petField()});check(await waitPet(p,'fox'),'the companion comes back');
 // paused: no update while a window is open (rendering is paused)
 const pz=await p.evaluate(async()=>{openSettings();const r0=b3.rendered;await new Promise(r=>setTimeout(r,500));const r1=b3.rendered;closeModal();return r1-r0});
 check(pz===0,'nothing renders while a window is open');
 // 3D off
 await p.click('#b3Btn');await p.waitForTimeout(400);
 st=await p.evaluate(()=>{const el=document.querySelector('#petf');return {b3:!!b3,p3:el.classList.contains('p3'),vis:getComputedStyle(el.querySelector('img')).visibility}});
 check(!st.b3&&!st.p3&&st.vis==='visible','switching 3D off brings the 2D pet back');
 // ---------------- the 3D Defense map ----------------
 await p.evaluate(()=>{S.td.loadout=S.units.map(u=>u.id);S.td.wins=[1,1,1,1,1];save();setTd3d(true)});
 await p.evaluate(()=>{if(T)tdEnd(true);closeModal();showTab('defense');tdStartMatch(0);T.cash=99999});
 const okTd=await p.waitForFunction(()=>{const s=td3Stats();return s&&s.active&&s.rendered>4&&s.pet&&s.pet.on},null,{timeout:20000}).then(()=>true,()=>false);
 check(okTd,'the companion stands on the 3D Defense map');
 const spot=await p.evaluate(()=>{const s=td3Stats().pet,P=tdPath(T.m),[bx,by]=P.end;return {s,road:Math.min(...P.segs.map(g=>segDist(s.x,s.y,g))),base:Math.hypot(s.x-bx,s.y-16-by),
   props:td3.props.filter(q=>Math.hypot(q.x-s.x,q.y-s.y)<32).every(q=>!q.g.visible),pos:td3.pet.g.position.toArray().map(v=>+v.toFixed(1)),w:td3W(s.x,s.y).map(v=>+v.toFixed(1))}});
 check(spot.road>=41&&spot.base<=120&&spot.s.x>=24&&spot.s.x<=936,`it stands by the base (${Math.round(spot.base)} px away), clear of the road (${Math.round(spot.road)} px)`);
 check(spot.props&&spot.pos.join()===spot.w.join(),'scenery on its spot steps aside and the model sits on its ground spot');
 // a unit placed on its spot: it moves
 const mv=await p.evaluate(async()=>{const s0=td3Stats().pet;let r='';for(let si=0;si<4&&typeof r!=='undefined';si++){r=tdPlace(T,si,s0.x,s0.y);if(typeof r!=='string')break}
   await new Promise(r=>setTimeout(r,400));const s1=td3Stats().pet;return {placed:typeof r!=='string',r,s0,s1,near:T.towers.map(tw=>Math.hypot(tw.x-s1.x,tw.y-s1.y)).reduce((a,b)=>Math.min(a,b),999)}});
 check(mv.placed&&(mv.s1.x!==mv.s0.x||mv.s1.y!==mv.s0.y)&&mv.near>=36&&mv.s1.on,`a unit placed on its spot makes it move (${mv.s0.x},${mv.s0.y} -> ${mv.s1.x},${mv.s1.y})`+(mv.placed?'':' place: '+mv.r));
 // a wave: it turns to watch, hops when the base is hit, cheers when cleared
 await p.evaluate(()=>{T.hp=9999;tdStartWave(T)});
 const turn=await p.waitForFunction(()=>{if(!T.en.some(e=>e.alive&&e.x>0))return false;const F=td3.pet;let d=F.want-F.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));return Math.abs(F.want)>.05&&Math.abs(d)<.3},null,{timeout:20000}).then(()=>true,()=>false);
 check(turn,'it turns to watch the monsters');
 const hit=await p.evaluate(async()=>{const h0=td3.pet.hops;td3.pet.h.pose('idle',td3.t);T.hp-=5;await new Promise(r=>setTimeout(r,250));return {d:td3.pet.hops-h0,pose:td3.pet.h.stateName()}});
 check(hit.d===1&&hit.pose==='hop','it hops when the base is hit');
 const cl=await p.evaluate(async()=>{const c0=td3.pet.cheers;T.q=[];T.en.length=0;for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,100));if(td3.pet.cheers>c0)break}return {d:td3.pet.cheers-c0,ph:T.phase}});
 check(cl.d===1&&(cl.ph==='between'||cl.ph==='won'),'it cheers when the wave is cleared');
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(200);
 await (await p.$('#tdwrap')).screenshot({path:shot('sidebyside_td_desktop.png')});
 // every map
 const maps=await p.evaluate(async()=>{const out=[];const n=TD_MAPS.length;for(let mi=0;mi<n;mi++){if(T)tdEnd(true);closeModal();tdStartMatch(mi);
     for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,100));const s=td3Stats();if(s&&s.map===T.m.key&&s.pet&&s.pet.on)break}
     const s=td3Stats(),P=tdPath(T.m);out.push({m:T.m.key,on:!!(s.pet&&s.pet.on),road:s.pet?Math.round(Math.min(...P.segs.map(g=>segDist(s.pet.x,s.pet.y,g)))):0})}return out});
 check(maps.length>=5&&maps.every(x=>x.on&&x.road>=41),'the companion finds a spot on every map ('+maps.map(x=>x.m+':'+x.road).join(', ')+')');
 // no companion on the map
 await p.evaluate(()=>{S.pet.act=''});await p.waitForTimeout(400);
 check(await p.evaluate(()=>!td3Stats().pet),'with no companion there is no pet on the map');
 await p.evaluate(()=>{S.pet.act='fox';if(T)tdEnd(true);closeModal();setTd3d(false)});await p.waitForTimeout(300);
 check(await p.evaluate(()=>!td3),'the 3D map switches off');
 // ---------------- the save ----------------
 const save1=await p.evaluate(()=>JSON.stringify({u:S.units.map(u=>[u.id,u.c,u.g.join(''),u.t,u.evo]),team:S.team,pet:S.pet.own,keys:Object.keys(S).sort(),pk:Object.keys(S.pet).sort(),set:Object.keys(S.set).filter(k=>k!=='b3d'&&k!=='td3d').sort()}));
 check(save0===save1,'the save has no new fields; team and pets untouched');
 await p.reload();await p.waitForTimeout(1500);
 check(await p.evaluate(()=>S.units.length===4&&S.gems>=60000&&S.pet.own.fox===4&&S.pet.act==='fox'),'progress and pets survive a reload');
 // ---------------- patch notes ----------------
 await p.evaluate(()=>{S.set.b3d=false;save();patchNotes(true)});await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({n:document.querySelectorAll('#modal .qlist .q').length,btn:(document.querySelector('#pnGo')||{}).textContent}));
 check(pn.n>=3&&pn.n<=5&&pn.btn===d.go[0],`patch notes show ${pn.n} notes and the button "${pn.btn}"`);
 if(d.v==='v6.1'){await p.click('#pnGo');check(await wait3d(p),'the patch notes button opens the battle in 3D');
   check(await waitPet(p,'fox'),'with the companion in 3D')}
 await ctx.close();
 // ---------------- phone ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.click('#b3Btn');check(await wait3d(p),'iPhone 13: 3D battle runs');
 check(await waitPet(p,'fox'),'iPhone 13: the companion stands on the 3D field');
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 await alive(p);await p.waitForTimeout(800);await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));
 await p.screenshot({path:shot('sidebyside_phone.png')});
 await p.evaluate(()=>{S.td.loadout=S.units.map(u=>u.id);S.td.wins=[1,1,1,1,1];save();setTd3d(true);tdStartMatch(0);showTab('defense')});
 check(await p.waitForFunction(()=>{const s=td3Stats();return s&&s.active&&s.pet&&s.pet.on},null,{timeout:20000}).then(()=>true,()=>false),'iPhone 13: the companion stands on the 3D Defense map');
 check(await over(p)<=0,'iPhone 13: the Defense tab fits');
 await p.evaluate(()=>document.querySelector('#tdwrap').scrollIntoView({block:'center'}));await p.waitForTimeout(200);await p.screenshot({path:shot('sidebyside_td_phone.png')});
 await p.evaluate(()=>{if(T)tdEnd(true);closeModal()});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.click('#b3Btn');await p.waitForTimeout(2500);
 check(await p.evaluate(()=>!b3&&!document.querySelector('#petf').classList.contains('p3')&&getComputedStyle(document.querySelector('#petf img')).visibility==='visible'),'CDN blocked: the battle stays 2D with the 2D pet');
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   const sv={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v6.0',
     pet:{own:{owl:3,moss:1},act:'owl',hatched:2,pity:1,day:'',bought:0,free:1},items:{egg:2},set:{b3d:true,td3d:true,cut:true}};
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv))})}`});
   const r=await p.evaluate(()=>{closeModal();S.gold+=10;save();return {u:S.units.length,gold:S.gold,pet:S.pet.act}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009&&r.pet==='owl','the previous release opens the pet save without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>({gold:S.gold,u:S.units.length,b3d:S.set.b3d,own:S.pet.own,act:S.pet.act,egg:S.items.egg,h:S.pet.hatched}));
   check(r2.gold>=1009&&r2.u===1&&r2.b3d===true&&r2.act==='owl'&&r2.own.owl===3&&r2.own.moss===1&&r2.egg===2&&r2.h===2,'the new release keeps everything (pets, eggs, 3D setting)');
   await p.evaluate(()=>{closeModal();showTab('battle')});check(await waitPet(p,'owl',15000),'and shows that companion in 3D');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.click('#b3Btn');check(await wait3d(p),'Claude-link build: 3D battle runs');
 check(await waitPet(p,'fox'),'Claude-link build: the companion in 3D');await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('function makePet3D')&&clH.includes('PALS61'),'Claude-link complete document has the 3D pets');
 check(cg.includes('function makePet3D')&&cg.includes('PALS61'),'CrazyGames build has the 3D pets');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
 process.exit(fails.length||errs.length?1:0);
})().catch(e=>{console.log('FAIL crash '+(e&&e.stack||e));console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
