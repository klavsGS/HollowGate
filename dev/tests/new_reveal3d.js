// v4.2 3D summon reveal (3D phase 2): Legendary+ cutscenes show the hero's 3D model spinning in.
// Checks: three.js stays lazy, the model appears at the flash, spins in and ends in a Victory pose, canvas not blank,
// frame time, drag, tapping the hero doesn't close the cutscene, Continue stops rendering, a real summon, evolution and
// Monarch cutscenes, the Settings switch, fallbacks (CDN blocked, no WebGL, reduced motion), old saves, phone fit,
// the Claude-link build, patch notes and the code. three.js r128 is served from dev/tests/vendor at the cdnjs URL.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/site/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.nogl)await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}});
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;S.set.cut=true;closeModal();save()});return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const r3d=p=>p.evaluate(()=>document.querySelector('#cut').dataset.r3d||'');
const wait3d=(p,ms)=>p.waitForFunction(()=>document.querySelector('#cut').dataset.r3d==='3d',null,{timeout:ms||15000}).then(()=>true,()=>false);
const waitReady=p=>p.waitForFunction(()=>{const g=document.querySelector('#cut .cgo');return g&&g.classList.contains('on')},null,{timeout:15000}).then(()=>true,()=>false);
const cutGone=p=>p.waitForFunction(()=>document.querySelector('#cut').hidden,null,{timeout:5000}).then(()=>true,()=>false);
const addHero=(p,r)=>p.evaluate(r=>{const cid=CH.findIndex(c=>c.r===r&&!c.td&&!c.ev);const u=mkUnit(cid,S.uid++);S.units.push(u);save();return u.id},r);
const cutFor=(p,id,kind)=>p.evaluate(([id,kind])=>{window.__cutDone=false;playCut(kind||'r',S.units.find(u=>u.id===id)).then(()=>window.__cutDone=true)},[id,kind]);
async function pixels(p,sel){const el=await p.$(sel);const b64=(await el.screenshot()).toString('base64');
  return p.evaluate(async b64=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();const c=document.createElement('canvas');c.width=120;c.height=120;const g=c.getContext('2d');g.drawImage(i,0,0,120,120);
    const d=g.getImageData(0,0,120,120).data;let s=0,s2=0,n=d.length/4;for(let k=0;k<d.length;k+=4){const v=(d[k]+d[k+1]+d[k+2])/3;s+=v;s2+=v*v}return {variance:Math.round(s2/n-(s/n)**2)}},b64)}

(async()=>{await new Promise(r=>srv.listen(8797,'127.0.0.1',r));const B='http://127.0.0.1:8797';
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 // ---------- website, desktop ----------
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,B+'/site/','site');
 check(await p.evaluate(()=>!window.THREE&&![...document.scripts].some(s=>/three/.test(s.src))),'three.js is not loaded at startup');
 check(await p.evaluate(()=>S.set.cut3d===true),'3D reveal is on by default');
 const id=await addHero(p,4);const before=await p.evaluate(()=>JSON.stringify({u:S.units,g:S.gems,i:S.items,go:S.gold}));
 await cutFor(p,id);
 check(await p.evaluate(()=>document.querySelector('#cut').dataset.r3d==='loading'),'cutscene starts loading three.js');
 check(await wait3d(p),'Legendary cutscene switches to the 3D model (r3d '+(await r3d(p))+')');
 const s0=await p.evaluate(()=>v3Stats());check(s0&&s0.cut&&s0.intro<1,'the model spins in (intro '+(s0&&s0.intro)+')');
 check(await p.evaluate(()=>document.querySelector('#cut .cart').classList.contains('gone')&&!!document.querySelector('#cut .c3d canvas')),'2D art makes way for the 3D canvas');
 await p.waitForTimeout(400);await p.screenshot({path:shot('reveal_spin_desktop.png')});
 check(await waitReady(p),'cutscene reaches Continue');await p.waitForFunction(()=>v3Stats()&&v3Stats().intro===1,null,{timeout:8000}).catch(()=>{});await p.waitForTimeout(900);
 const s1=await p.evaluate(()=>v3Stats());console.log('     stats',JSON.stringify(s1));
 check(s1&&s1.intro===1,'spin-in finishes');
 check(await p.evaluate(()=>/gradient/.test(getComputedStyle(document.querySelector('#cut .cgo')).backgroundImage)),'Continue keeps its gold look (readable)');
 check(s1&&s1.frames>=20,'renders continuously ('+(s1&&s1.frames)+' frames)');
 check(s1&&s1.avgMs<40,`frame time ok: ${s1&&s1.avgMs} ms per frame on software rendering (budget 40)`);
 check(s1&&s1.meshes<400,'low-poly budget: '+(s1&&s1.meshes)+' meshes');
 check(s1&&s1.w<=1280*1.5,'pixel ratio capped');
 const px=await pixels(p,'#cut .c3d');check(px.variance>150,'3D reveal canvas is not blank (variance '+px.variance+')');
 await p.screenshot({path:shot('reveal_desktop.png')});
 // drag turns the hero, a tap makes it attack and keeps the cutscene open
 const cb=await (await p.$('#cut .c3d canvas')).boundingBox();const r0=s1.rot;
 await p.mouse.move(cb.x+cb.width/2,cb.y+cb.height/2);await p.mouse.down();await p.mouse.move(cb.x+cb.width/2+150,cb.y+cb.height/2,{steps:8});await p.mouse.up();
 const r1=(await p.evaluate(()=>v3Stats())).rot;check(Math.abs(r1-r0)>.8,`dragging turns the hero (${r0} → ${r1})`);
 await p.mouse.click(cb.x+cb.width/2,cb.y+cb.height*.55);await p.waitForTimeout(250);
 check(await p.evaluate(()=>!document.querySelector('#cut').hidden&&!window.__cutDone),'tapping the hero does not close the cutscene');
 await p.click('#cut .cgo');check(await cutGone(p),'Continue closes the cutscene');
 check(await p.evaluate(()=>v3Stats()===null&&window.__cutDone&&!document.querySelector('#cut canvas')),'closing stops 3D rendering and frees the canvas');
 // Skip during the spin-in
 await cutFor(p,id);await wait3d(p);await p.click('#cut .cskip');check(await cutGone(p)&&await p.evaluate(()=>v3Stats()===null),'Skip during the spin-in stops 3D too');
 const after=await p.evaluate(ids=>{const keep=S.units.filter(u=>ids.includes(u.id));return JSON.stringify({u:keep,g:S.gems,i:S.items,go:S.gold})},JSON.parse(before).u.map(u=>u.id));
 check(after===before,'watching the 3D reveal changes nothing in the save');
 // a real summon with a forced Legendary
 await p.evaluate(()=>{S.gems+=5000;const cid=CH.findIndex(c=>c.r===5&&!c.td&&!c.ev);window.__ru=rollUnit;window.rollUnit=(id)=>mkUnit(cid,id);showTab('summon')});
 const n0=await p.evaluate(()=>S.units.length);await p.evaluate(()=>{window.__sp=summon(1)});
 check(await wait3d(p),'a real Mythic summon plays the 3D reveal');
 check(await waitReady(p),'summon cutscene reaches Continue');await p.click('#cut .cgo');await cutGone(p);await p.evaluate(()=>window.__sp);await p.waitForTimeout(300);
 check(await p.evaluate(n0=>S.units.length===n0+1&&!summoning&&v3Stats()===null&&!!document.querySelector('#results .rc'),n0),'summon finishes: hero kept, results shown, summoning released');
 await p.evaluate(()=>{window.rollUnit=window.__ru});
 // evolution and Monarch cutscenes
 await cutFor(p,id,'evo');check(await wait3d(p),'evolution cutscene shows the 3D model');await p.click('#cut .cskip');await cutGone(p);
 check(await p.evaluate(id=>!S.units.find(u=>u.id===id).evo,id),'the evolution preview does not evolve the saved hero');
 await cutFor(p,id,'m');check(await wait3d(p),'Monarch cutscene shows the 3D model');await p.waitForTimeout(700);await p.screenshot({path:shot('reveal_monarch.png')});await p.click('#cut .cskip');await cutGone(p);
 // Settings switch
 await p.evaluate(()=>openSettings());check(await p.evaluate(()=>{const c=document.querySelector('#setCut3d');return !!c&&c.checked}),'Settings has the 3D summon reveal switch, on');
 await p.click('#setCut3d');check(await p.evaluate(()=>S.set.cut3d===false),'switch turns it off');await p.evaluate(()=>closeModal());
 await cutFor(p,id);await p.waitForTimeout(2600);
 check(await p.evaluate(()=>document.querySelector('#cut').dataset.r3d==='off'&&!document.querySelector('#cut .c3d')&&v3Stats()===null&&!document.querySelector('#cut .cart').classList.contains('gone')),'with it off the classic 2D cutscene plays');
 await p.click('#cut .cskip');await cutGone(p);
 await p.reload();await p.waitForTimeout(1200);check(await p.evaluate(()=>S.set.cut3d===false),'the switch is remembered after reloading');
 // old save without the field
 const fx=await p.evaluate(()=>{const a=JSON.parse(JSON.stringify(S));delete a.set.cut3d;const m1=fix(merge(defaults(),a));const b2=JSON.parse(JSON.stringify(S));b2.set.cut3d='x';const m2=fix(merge(defaults(),b2));return [m1.set.cut3d,m2.set.cut3d,m1.units.length===S.units.length]});
 check(fx[0]===true&&fx[1]===true&&fx[2],'old saves get the reveal on and keep every hero; junk values are repaired '+JSON.stringify(fx));
 // patch notes and code
 const pv=await p.evaluate(()=>({v:PATCH,name:PATCH_NAME,go:PATCH_GO}));check(/^v\d+\.\d+/.test(pv.v)&&pv.v!=='v4.1'&&pv.name&&pv.go[1],'patch '+JSON.stringify(pv));
 await p.evaluate(()=>{S.patch='v4.1';save()});await p.reload();await p.waitForTimeout(1500);
 const pn=await p.evaluate(()=>document.querySelector('#modal').hidden?'':document.querySelector('#sheet').textContent);
 check(pn.includes(pv.v)&&pn.includes(pv.name),'patch notes show once after updating');
 await p.click('#pnGo');await p.waitForTimeout(200);check(await p.evaluate(()=>tab===PATCH_GO[1]),'patch notes button opens its tab');
 const g0=await p.evaluate(()=>[S.gems,have('ticket')]);await p.evaluate(()=>{openSettings();document.querySelector('#codeIn').value='reveal42';document.querySelector('#codeBtn').click()});
 check(await p.evaluate(g0=>S.gems===g0[0]+150&&have('ticket')===g0[1]+1&&S.codes.REVEAL42===1,g0),'code REVEAL42 gives 150 gems and 1 ticket');
 await p.evaluate(()=>{document.querySelector('#codeIn').value='REVEAL42';document.querySelector('#codeBtn').click()});
 check(await p.evaluate(g0=>S.gems===g0[0]+150,g0),'code works only once');
 check(await p.evaluate(()=>['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ARENA41','OMEN39','LIVELY34'].every(k=>CODES[k])),'all older codes still exist');
 await p.evaluate(()=>closeModal());await ctx.close();
 // ---------- phone ----------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,B+'/site/','phone');const pid=await addHero(p,7);
 await cutFor(p,pid);check(await wait3d(p),'3D reveal on an iPhone 13');await waitReady(p);await p.waitForTimeout(800);
 check(await over(p)===0,'cutscene fits a phone: overflow '+(await over(p)));
 const sz=await p.evaluate(()=>{const r=document.querySelector('#cut .c3d').getBoundingClientRect(),g=document.querySelector('#cut .cgo').getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),go:Math.round(g.bottom),H:innerHeight}});
 check(sz.l>=0&&sz.r<=390&&sz.w>=250,'3D box on a phone '+JSON.stringify(sz));check(sz.go<=sz.H,'Continue stays on screen');
 const pst=await p.evaluate(()=>v3Stats());check(pst&&pst.w<=400*1.5+2,'phone pixel ratio capped ('+(pst&&pst.w)+'px)');
 const ppx=await pixels(p,'#cut .c3d');check(ppx.variance>150,'phone canvas is not blank (variance '+ppx.variance+')');
 await p.screenshot({path:shot('reveal_phone.png')});
 await p.click('#cut .cgo');check(await cutGone(p),'Continue works on a phone');
 await p.evaluate(()=>openSettings());await p.waitForTimeout(200);check(await over(p)===0,'Settings fits a phone');await p.screenshot({path:shot('reveal_settings_phone.png')});await p.evaluate(()=>closeModal());
 await ctx.close();
 // ---------- CDN blocked ----------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,B+'/site/','blocked',{cdn:'block'});let bid=await addHero(p,4);
 await cutFor(p,bid);check(await waitReady(p),'CDN blocked: cutscene still plays');
 check(await p.evaluate(()=>document.querySelector('#cut').dataset.r3d==='2d'&&!document.querySelector('#cut .c3d')&&!document.querySelector('#cut .cart').classList.contains('gone')),'CDN blocked: the 2D art is shown');
 await p.click('#cut .cgo');check(await cutGone(p),'CDN blocked: Continue works');await ctx.close();
 // ---------- no WebGL ----------
 ctx=await b.newContext();p=await open(ctx,B+'/site/','nogl',{nogl:1});bid=await addHero(p,4);
 await cutFor(p,bid);check(await waitReady(p),'no WebGL: cutscene plays');check(await r3d(p)==='off'&&await p.evaluate(()=>!window.THREE),'no WebGL: 2D only, three.js not even loaded');
 await p.click('#cut .cgo');await cutGone(p);await ctx.close();
 // ---------- reduced motion ----------
 ctx=await b.newContext({reducedMotion:'reduce'});p=await open(ctx,B+'/site/','reduced');bid=await addHero(p,4);
 await cutFor(p,bid);await waitReady(p);check(await r3d(p)==='off','reduced motion: the short 2D cutscene');await p.click('#cut .cgo');await cutGone(p);await ctx.close();
 // ---------- Claude link ----------
 ctx=await b.newContext({viewport:{width:900,height:800}});p=await open(ctx,B+'/claude/','claude');const cid=await addHero(p,8);
 await cutFor(p,cid);check(await wait3d(p),'Claude link: 3D reveal works');await waitReady(p);await p.waitForTimeout(600);
 const cpx=await pixels(p,'#cut .c3d');check(cpx.variance>150,'Claude link canvas is not blank (variance '+cpx.variance+')');await p.screenshot({path:shot('reveal_claude.png')});
 await p.click('#cut .cgo');await cutGone(p);
 await ctx.close();await b.close();srv.close();
 if(fails.length)console.log('FAIL reveal3d: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
