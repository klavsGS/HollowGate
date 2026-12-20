// v6.4 Wild Friends: five new pets appended to PETS (pets.js) with five new species, each with 2D art (petSVG) and a
// 3D builder (makePet3D in pet3d.js), plus the Grand Menagerie achievement (pt4).
// Checks: version and code; append-only keys; new species, rarities and bonus mixes no older pet of that rarity has;
// modest numbers; fix() keeps the new keys; every new picture renders and differs; every new 3D model builds, stays in
// budget and draws (readPixels); a gallery shot; the Pets window shows every pet; a new pet as companion turns in the
// den and joins the team's auras; a new Legendary hatches in 3D; the achievement; iPhone 13 fit with screenshots;
// a save with new pets survives the previous release both ways; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8870;
const NEW=['hog','otter','beetle','whale','ray'];
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seed=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;
  S.pet.own={whale:3,ember:2,otter:1,hog:4};S.pet.act='whale';S.pet.free=1;S.st.petSeen=1;S.items.egg=0;save();closeModal();showTab('battle')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const waitDen=(p,ms)=>p.waitForFunction(()=>v3&&v3.pet&&v3.frames>5&&$('#petDen')&&$('#petDen').dataset.mode==='3d',null,{timeout:ms||20000}).then(()=>true,()=>false);
const openPetsW=async p=>{await p.evaluate(()=>{closeModal();openPets()});await p.waitForTimeout(150)};
const pixels=p=>p.evaluate(()=>{const V=v3;V.renderer.render(V.scene,V.cam);const gl=V.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,a=new Uint8Array(4*w*h);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>0)n++;return {n,tot:w*h,m:V.meshes,k:V.k,known:V.known}});
const force=(p,k)=>p.evaluate(k=>{window.__roll=window.__roll||petRoll;petRoll=function(){const x=PETM[k];S.pet.pity=0;return x}},k);
const unforce=p=>p.evaluate(()=>{if(window.__roll)petRoll=window.__roll});

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site',{keep:true});
 // ---------------- version, code, data ----------------
 const d=await p.evaluate(NEW=>{const au=teamAuras([]);const old=PETS.slice(0,13),nw=NEW.map(k=>PETM[k]);
   const combo=x=>Object.keys(x.b).sort().join('+');
   const maxOld={};for(const x of old)for(const s in x.b)maxOld[s]=Math.max(maxOld[s]||0,petVal(x,s,PET_MAX));
   return {v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.WILD64,old:['HOLLOWGATE','GO3D','HATCH44','PALS61','FOES62','DEN63'].every(k=>CODES[k]),
     n:PETS.length,first:old.map(x=>x.k).join(),last:PETS.slice(13).map(x=>x.k).join(),all:nw.every(Boolean),
     rar:nw.map(x=>x&&x.r).join(),sp:nw.map(x=>x&&x.sp),oldSp:old.map(x=>x.sp),known:nw.every(x=>x&&PET3D_SP.includes(x.sp)),
     kinds:nw.every(x=>Object.keys(x.b).every(s=>PET_STAT[s]&&s in au)),els:nw.every(x=>ELEM[x.el]),
     fresh:nw.every(x=>!old.some(o=>o.r===x.r&&combo(o)===combo(x))),
     modest:nw.every(x=>Object.keys(x.b).every(s=>petVal(x,s,PET_MAX)<=2*maxOld[s])),
     desc:nw.map(x=>petDesc(x.k,1)+' | '+petDesc(x.k,PET_MAX)),
     ach:(()=>{const i=ACH.findIndex(a=>a.id==='pt4');return i>0&&ACH[i-1].id==='bx2'&&ACH[i].k==='petKinds'&&ACH[i].t===15&&(ACH[i].rw.gems||0)<=500})(),
     uniqAch:new Set(ACH.map(a=>a.id)).size===ACH.length,
     fx:(()=>{const s=fix(merge(defaults(),{pet:{own:{whale:3,ray:11,hog:1,zzz:2},act:'ray',hatched:4}}));return JSON.stringify(s.pet.own)+'|'+s.pet.act})(),
     three:!!window.THREE}},NEW);
 console.log('  new pets: '+d.desc.join(' ; '));
 if(d.v==='v6.4')check(d.pn==='Wild Friends'&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='pets',`patch ${d.v} "${d.pn}" set, the button opens Pets`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v6.4 patch-notes checks run only while v6.4 is current`);
 check(d.code&&d.code.gems===100&&d.code.egg===1&&Object.keys(d.code).length===2&&d.old,'code WILD64 is modest (100 gems, 1 Pet Egg) and older codes are kept');
 check(d.n>=18&&d.first==='ember,moss,moth,newt,finch,frost,shell,magpie,lynx,sprite,owl,wyrm,fox'&&d.last.startsWith(NEW.join())&&d.all,`five pets appended after the first 13 (${d.n} pets)`);
 check(d.rar==='1,2,2,3,3','one Rare, two Epic and two Legendary');
 check(d.sp.every(s=>s&&!d.oldSp.includes(s))&&new Set(d.sp).size===5&&d.known,'five new species, each with a 3D builder');
 check(d.kinds&&d.els,'every bonus is a teamAuras key and every element is real');
 check(d.fresh,'each new pet brings a bonus mix no older pet of its rarity has');
 check(d.modest,'numbers stay modest (at level 10 never more than twice the best older pet of that bonus)');
 check(d.ach&&d.uniqAch,'Grand Menagerie (15 kinds) appended after bx2 with a modest reward');
 check(d.fx==='{"whale":3,"ray":10,"hog":1,"zzz":2}|ray','fix() keeps new pet keys, caps levels, keeps unknown future keys');
 check(!d.three,'three.js is not loaded at startup');
 // ---------------- 2D art ----------------
 const art=await p.evaluate(async NEW=>{const out=[];for(const k of NEW){const u=petURI(k),im=new Image();im.src=u;await new Promise(r=>{im.onload=r;im.onerror=r});
   const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.drawImage(im,0,0,64,64);const a=g.getImageData(0,0,64,64).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>0)n++;
   out.push({k,w:im.naturalWidth,n,u:u.length})}return {out,uniq:new Set(NEW.map(k=>petURI(k))).size}},NEW);
 console.log('  2D '+JSON.stringify(art.out.map(x=>x.k+':'+x.n)));
 check(art.out.every(x=>x.w>0&&x.n>900)&&art.uniq===5,'every new pet picture renders, filled in and different from the others');
 // ---------------- 3D models ----------------
 const m3=await p.evaluate(async NEW=>{const T3=await loadThree();const out=[];
   const r=new T3.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});r.setSize(160,160);
   for(const k of NEW){const pt=PETM[k];try{const h=makePet3D(T3,pt);let bad=0;h.fig.traverse(o=>{if(o.geometry&&o.geometry.attributes&&o.geometry.attributes.position){const a=o.geometry.attributes.position.array;for(let i=0;i<a.length;i++)if(!isFinite(a[i]))bad++}});
     h.pose('hop',0);h.update(.2,.016);const ph=h.stateName();h.update(.8,.016);const af=h.stateName();h.pose('cheer',1);h.update(1.9,.016);const c1=h.stateName();h.update(2.4,.016);
     const sc=new T3.Scene();sc.add(new T3.HemisphereLight(0xffffff,0x404060,.9));sc.add(h.fig);const cam=new T3.PerspectiveCamera(35,1,.1,50);cam.position.set(0,h.ht*.5,3.4);cam.lookAt(0,h.ht*.45,0);
     r.render(sc,cam);const gl=r.getContext(),a=new Uint8Array(4*160*160);gl.readPixels(0,0,160,160,gl.RGBA,gl.UNSIGNED_BYTE,a);let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>0)n++;
     out.push({k,known:h.info.known,m:h.meshes(),ht:+h.ht.toFixed(2),wd:+h.wd.toFixed(2),bad,px:n,ok:ph==='hop'&&af==='idle'&&c1==='cheer'&&h.stateName()==='idle'})}catch(e){out.push({k,err:String(e)})}}
   r.dispose();return out},NEW);
 console.log('  3D '+JSON.stringify(m3.map(x=>x.err?x.k+':ERR '+x.err:`${x.k}:${x.m}m ${x.ht}h ${x.wd}w ${x.px}px`)));
 check(m3.every(x=>!x.err&&x.known&&!x.bad),'every new pet builds as its own species with finite geometry');
 check(m3.every(x=>x.m>=12&&x.m<=80),'every new pet stays within the 80-mesh budget');
 check(m3.every(x=>x.ht>=.6&&x.ht<=2.2&&x.wd>=.6&&x.wd<=2.4),'every new pet has a sensible size');
 check(m3.every(x=>x.px>1500),'every new pet draws (pixels read back)');
 check(m3.every(x=>x.ok),'hop and cheer play and end at idle');
 const gal=await p.evaluate(async NEW=>{const T3=await loadThree(),W=1100,H=300;const r=new T3.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(W,H);r.setClearColor(0x232a44,1);
   const sc=new T3.Scene();sc.add(new T3.HemisphereLight(0xffffff,0x3a3a60,.55));const k=new T3.DirectionalLight(0xfff2e2,.65);k.position.set(.45,.8,1);sc.add(k);const bk=new T3.DirectionalLight(0xb48cff,.35);bk.position.set(-.3,.7,-1);sc.add(bk);
   const cam=new T3.OrthographicCamera(0,W,H,0,-2000,2000);cam.position.set(0,0,1000);
   NEW.forEach((kk,i)=>{const h=makePet3D(T3,PETM[kk]);h.update(1.3,.016);const g=new T3.Group();g.add(h.fig);g.rotation.y=.5;g.rotation.x=.2;const s=170/h.ht;g.scale.setScalar(s);g.position.set(120+i*215,60,0);sc.add(g)});
   r.render(sc,cam);const url=r.domElement.toDataURL('image/png');r.dispose();return url},NEW);
 fs.writeFileSync(shot('wildfriends_gallery.png'),Buffer.from(gal.split(',')[1],'base64'));
 // ---------------- the Pets window, the den and the team ----------------
 await p.evaluate(seed);await openPetsW(p);
 const w=await p.evaluate(NEW=>({n:PETS.length,cards:$$('#sheet .petc').length,locked:$$('#sheet .petc.lockd').length,newShown:NEW.every(k=>$$('#sheet .petc img').some(i=>i.src===petURI(k))),
   found:($('#sheet .petgrid')&&$('#sheet .petgrid').previousElementSibling.textContent)||''}),NEW);
 check(w.cards===w.n&&w.locked===w.n-4&&w.newShown&&/4 \/ \d+ found/.test(w.found),`the Pets window shows all ${w.cards} pets, the new ones included (${w.found.trim()})`);
 check(await waitDen(p),'the Moonwhale Calf as companion turns in the den');
 const px=await pixels(p);check(px.k==='whale'&&px.known&&px.n>500,`the den draws the whale (${px.n} pixels, ${px.m} meshes)`);
 await p.screenshot({path:shot('wildfriends_pets_desktop.png')});
 const au=await p.evaluate(()=>{const units=teamUnits();const a=teamAuras(units);const keep=S.pet.act;S.pet.act='';const b=teamAuras(units);S.pet.act=keep;return {reg:+(a.regen-b.regen).toFixed(3),fort:+(a.fort-b.fort).toFixed(3),want:petBonus('whale',3)}});
 check(au.reg===au.want.regen&&au.fort===au.want.fort&&au.reg>0,`the whale's bonus joins the team (+${au.fort}% HP, +${au.reg}% regen)`);
 for(const k of ['ray','beetle','otter','hog']){await p.evaluate(k=>{S.pet.own[k]=S.pet.own[k]||1;petSet(k);openPets()},k);
   check(await waitDen(p)&&await p.evaluate(k=>v3.k===k&&v3.known,k),`${k} as companion turns in the den`)}
 // hatch a new Legendary in 3D
 await force(p,'ray');await p.evaluate(()=>{S.items.egg=1;delete S.pet.own.ray;openPets()});await p.click('#petH');
 check(await p.waitForFunction(()=>v3&&v3.pet&&v3.intro===1&&$('#petHx')&&v3.k==='ray',null,{timeout:20000}).then(()=>true,()=>false),'a Storm Ray egg hatches in 3D');
 await p.waitForTimeout(900);await p.screenshot({path:shot('wildfriends_hatch_desktop.png')});
 check(await p.evaluate(()=>S.pet.own.ray===1&&/Storm Ray/.test($('#petHatch').textContent)),'the Storm Ray joins your pets');
 await unforce(p);
 // achievement
 const ac=await p.evaluate(()=>{const keep=JSON.stringify(S.pet.own);PETS.slice(0,15).forEach(x=>S.pet.own[x.k]=S.pet.own[x.k]||1);const v=achVal('petKinds');const a=ACH.find(x=>x.id==='pt4');const done=v>=a.t;S.pet.own=JSON.parse(keep);return {v,done}});
 check(ac.done&&ac.v>=15,`Grand Menagerie completes at 15 kinds (${ac.v})`);
 // battle with the new companion on the field
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal();S.pet.act='whale';startBattle();petField()});await p.waitForTimeout(600);
 check(await p.evaluate(()=>!!$('#petf img')&&$('#petf').title.includes('Moonwhale')),'the whale follows the team in battle');
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{PETS.forEach((x,i)=>S.pet.own[x.k]=1+i%10);S.pet.act='ray';save()});
 await openPetsW(p);check(await waitDen(p),'iPhone 13: the den turns the Storm Ray');
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 await p.screenshot({path:shot('wildfriends_pets_phone.png')});
 await p.evaluate(()=>{const g=$('#sheet .petgrid');if(g)g.scrollIntoView({block:'end'})});await p.waitForTimeout(200);
 const cw=await p.evaluate(()=>{const c=$$('#sheet .petc').slice(-5);return c.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1})});
 check(cw,'iPhone 13: the new pet cards fit');
 await p.screenshot({path:shot('wildfriends_cards_phone.png')});
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v6.3',
     reach:{0:6},stage:6,wave:3,items:{dice:4,egg:2},pet:{own:{owl:4,ember:1},act:'owl',hatched:5,pity:3,day:'',bought:0,free:1},set:{b3d:true,p3d:false}};
   p=await open(ctx,U+'/site/','new',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r1=await p.evaluate(()=>{closeModal();S.pet.own.whale=2;S.pet.own.hog=5;S.pet.act='whale';save();return {own:JSON.stringify(S.pet.own),gold:S.gold,p3d:S.set.p3d}});
   check(r1.own==='{"owl":4,"ember":1,"whale":2,"hog":5}'&&r1.gold>=999&&r1.p3d===false,'an old save opens on the new release, and new pets are added to it');
   const n0=errs.length;await p.goto(U+'/prev/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>{closeModal();S.gold+=10;openPets();const o={own:JSON.stringify(S.pet.own),act:S.pet.act,gold:S.gold};closeModal();save();return o});
   check(errs.length===n0&&r2.own.includes('"whale":2')&&r2.own.includes('"hog":5'),'the previous release opens it without errors and keeps the new pets it does not know');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r3=await p.evaluate(()=>({own:JSON.stringify(S.pet.own),act:S.pet.act,gold:S.gold,h:S.pet.hatched,pity:S.pet.pity,dice:S.items.dice,egg:S.items.egg,u:S.units.length}));
   check(r3.own==='{"owl":4,"ember":1,"whale":2,"hog":5}'&&r3.gold>=1009&&r3.h===5&&r3.pity===3&&r3.dice===4&&r3.egg===2&&r3.u===1,'back on the new release every pet, level, item and the gold are kept');
   check(r3.act==='whale'||r3.act==='owl','a companion is still set ('+r3.act+')');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await openPetsW(p);check(await waitDen(p)&&await p.evaluate(()=>v3.k==='whale'),'Claude-link build: the whale in the den');await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('Moonwhale Calf')&&clH.includes('WILD64'),'Claude-link complete document has the new pets');
 check(cg.includes('Moonwhale Calf')&&cg.includes('WILD64'),'CrazyGames build has the new pets');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
