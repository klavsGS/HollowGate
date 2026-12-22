// v7.0 Return Fire: monsters that cast from afar shoot at your team, and whole-team boss moves send a volley.
// 3D battle: real 3D shots (hex, wisp, bolt, spark; volleys orb/meteor/hex/bolt) through proj3d.js caps; the caster model's
// own short orb is left out while a real shot flies. 2D: a 2D shot flies (3D off, paused, or over the 3D cap).
// Checks: version and code; the tables (every Bestiary caster has a shot, every whole-team move a volley); 2D shots in a
// real fight and direct calls (casters only, melee none, Arena-ghost-free, volley one per hero, throttled, effects off);
// 3D shots in a real fight with no 2D ones; direct 3D shots and volleys; hex and wisp draw on the canvas; the cap falls
// back to 2D; paused falls back to 2D; frame time; save unchanged and reload; patch notes; iPhone 13 fit with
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
// a sturdy team on Void Gate (Rift Shades are ghosts, Star Eaters eyes) so casters are on the field
const seedTeam=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:80,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('vanguard')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('ranger'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;S.set.vfx=true;
  S.stage=9;S.wave=3;save();closeModal();showTab('battle');startBattle()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const wait3d=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.rendered>5&&s.shown>0},null,{timeout:ms||20000}).then(()=>true,()=>false);
// count 2D monster shots (.vx.pj.e) as they are added to the effects layer, by kind
const watch2D=p=>p.evaluate(()=>{window._ej={};if(window._mo)window._mo.disconnect();window._mo=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.classList&&n.classList.contains('pj')&&n.classList.contains('e')){const k=[...n.classList].find(c=>!['vx','pj','e'].includes(c))||'?';window._ej[k]=(window._ej[k]||0)+1}}});window._mo.observe(document.getElementById('vfx'),{childList:true})});
const n2D=p=>p.evaluate(()=>Object.values(window._ej||{}).reduce((a,b)=>a+b,0));
// keep the fight going: heal the team, restart a lost or cleared battle, keep casters alive
const keep=()=>{if(!B||B.phase!=='fight'){startBattle()}B.al.forEach(a=>{a.alive=true;a.hp=a.max});return B.phase};
// indexes of a caster and a melee monster on the field (revived if needed)
const PICK=()=>{const i=B.en.findIndex(e=>B3_ESHOT[e.kind]&&e.hc==null),j=B.en.findIndex(e=>!B3_ESHOT[e.kind]&&e.hc==null);[i,j].forEach(k=>{if(k>=0){B.en[k].alive=true;B.en[k].hp=B.en[k].max}});return {i,j,ki:i>=0?B.en[i].kind:'',kj:j>=0?B.en[j].kind:''}};

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version, code, tables ----------------
 let r=await p.evaluate(()=>({v:PATCH,n:PATCH_NAME,go:PATCH_GO,code:CODES.FIRE70,old:['HOLLOWGATE','GO3D','SHOTS59','CHARGE67','LITTLE68','GUARD69'].every(k=>CODES[k]),
   fns:['eShot','eShot2D','eVolley','b3dEShot','b3dVolley','b3EShotCol','p3Fire'].every(f=>typeof window[f]==='function'),
   casters:[...BX_CASTER].sort().join(),shots:Object.keys(B3_ESHOT).sort().join(),kinds:Object.values(B3_ESHOT).concat(Object.values(B3_VOLLEY)),
   vol:Object.keys(B3_VOLLEY).sort().join(),stage:S.stage,b3d:S.set.b3d,three:!!window.THREE}));
 if(r.v==='v7.0')check(r.n==='Return Fire'&&r.go&&r.go[0]&&r.go[1]==='battle'&&r.go[2]==='b3d',`patch ${r.v} "${r.n}", the button opens a 3D battle`);
 else check(/^v\d+\.\d+/.test(r.v)&&r.n&&r.go&&r.go[0]&&r.go[1],`a later version is set (${r.v}); the v7.0 patch-notes checks run only while v7.0 is current`);
 check(r.code&&r.code.gems===100&&r.code.dice===2&&Object.keys(r.code).length===2&&r.old,'code FIRE70 is modest (100 gems, 2 Stat Dice) and older codes are kept');
 check(r.fns,'the monster-shot functions are all there');
 check(r.casters===r.shots,`every monster kind the Bestiary calls a caster has a shot (${r.shots})`);
 check(['nova','inferno','king','storm','freeze'].every(k=>r.vol.split(',').includes(k)),`the whole-team boss moves send a volley (${r.vol})`);
 check(r.kinds.every(k=>['hex','wisp','bolt','spark','orb','meteor'].includes(k)),'every monster shot is a kind proj3d.js can build');
 check(!r.three&&r.b3d===false,'three.js is not loaded at startup and 3D battles stay off by default');
 const save0=await p.evaluate(()=>JSON.stringify(Object.keys(S).sort())+'|'+JSON.stringify(Object.keys(S.set).filter(k=>k!=='b3d').sort()));
 // the bosses' whole-team moves in core.js match the volley table (a new one should get a volley)
 r=await p.evaluate(()=>{const src=bossMech.toString(),all=[...src.matchAll(/case'(\w+)':[^\n]*?for\(const a of B\.al\)hurtA/g)].map(m=>m[1]);return {all,miss:all.filter(k=>!B3_VOLLEY[k]&&k!=='quake')}});// Earthshatter is a stomp (the field shakes), not a shot
 check(r.all.length>=4&&!r.miss.length,`every boss move that hits the whole team has a volley, Earthshatter stomps (${r.all.join(', ')})`);
 // ---------------- 2D ----------------
 await p.evaluate('window.PICK='+PICK.toString()+';window.KEEP='+keep.toString());
 await watch2D(p);
 await p.waitForFunction(()=>{KEEP();return Object.values(window._ej).reduce((a,b)=>a+b,0)>=3},null,{timeout:45000,polling:400}).catch(()=>{});
 r=await p.evaluate(()=>({ej:window._ej,kinds:B.en.map(e=>e.kind).join(),n:eShot.n||0,b3:!!b3}));
 console.log('     2D',JSON.stringify(r));
 check(!r.b3&&r.n>=3&&Object.keys(r.ej).every(k=>['wisp','beam','spark','hex'].includes(k)),`in a real 2D fight casters shoot at the team (${JSON.stringify(r.ej)})`);
 r=await p.evaluate(()=>{KEEP();const q=PICK();if(q.i<0)return q;const r0=ER[q.i];if(r0)r0._ej=0;const cnt=()=>document.querySelectorAll('#vfx .pj.e').length;const n0=cnt();
   eShot(q.i,0);const a=cnt();if(q.j>=0)eShot(q.j,0);const bm=cnt();eShot(q.i,1);const c=cnt();
   const el=[...document.querySelectorAll('#vfx .pj.e')].pop();return Object.assign(q,{one:a-n0,melee:bm-a,thr:c-bm,cls:el?el.className:''})});
 check(r.i>=0&&r.one===1&&/pj e (wisp|beam|hex|spark)/.test(r.cls),`a caster (${r.ki}) fires one 2D shot (${r.cls})`);
 check(r.j<0||r.melee===0,`a melee monster (${r.kj}) fires none`);
 check(r.thr===0,'a second shot from the same caster right away is skipped (throttled like the heroes\' shots)');
 r=await p.evaluate(()=>{KEEP();const q=PICK();const e=B.en[q.i];const m0=e.mech;const cnt=()=>document.querySelectorAll('#vfx .pj.e').length;const n0=cnt();
   e.mech='nova';eVolley(q.i);const a=cnt()-n0;e.mech='king';eVolley(q.i);const k=document.querySelectorAll('#vfx .pj.e.hex').length;e.mech='quake';const n1=cnt();eVolley(q.i);const qk=cnt()-n1;e.mech=m0;return {a,k,qk,al:B.al.length}});
 check(r.a===r.al&&r.k>=r.al&&r.qk===0,`a 2D volley sends one shot at each of the ${r.al} heroes (Nova ${r.a}, Hollow Nova hexes ${r.k}); Earthshatter sends none`);
 r=await p.evaluate(()=>{const q=PICK();S.set.vfx=false;const cnt=()=>document.querySelectorAll('#vfx .pj.e').length;const n0=cnt();ER[q.i]._ej=0;eShot(q.i,0);eVolley(q.i);const d=cnt()-n0;S.set.vfx=true;return d});
 check(r===0,'with battle effects off no monster shots fly');
 await p.waitForTimeout(400);await p.evaluate(()=>{const q=PICK();ER[q.i]._ej=0;eShot(q.i,0);const e=B.en[q.i],m0=e.mech;e.mech='nova';eVolley(q.i);e.mech=m0});await p.waitForTimeout(110);
 await p.screenshot({path:shot('returnfire_2d_desktop.png')});
 // ---------------- 3D ----------------
 await p.click('#b3Btn');check(await wait3d(p),'the 3D battle starts');
 await watch2D(p);
 const s0=await p.evaluate(()=>b3Stats().es);
 await p.waitForFunction(n0=>{KEEP();return b3Stats().es>=n0+3},s0,{timeout:60000,polling:400}).catch(()=>{});
 r=await p.evaluate(()=>{const s=b3Stats();return {es:s.es,p3:s.p3,avg:s.avgMs,rendered:s.rendered}});console.log('     3D',JSON.stringify(r));
 check(r.es>=s0+3,`in a real 3D fight casters shoot 3D shots at the team (${r.es-s0})`);
 check((r.p3.byKind.wisp||0)+(r.p3.byKind.bolt||0)+(r.p3.byKind.hex||0)>0,`wisps or beams fly (${JSON.stringify(r.p3.byKind)})`);
 const n2=await n2D(p);check(n2<=r.p3.skipped,`no 2D monster shots while 3D ones fly (${n2} 2D, ${r.p3.skipped} over the cap)`);
 check(r.rendered>20&&r.avg<60,`3D keeps rendering with monster shots (${r.rendered} frames, ${r.avg} ms)`);
 r=await p.evaluate(()=>{KEEP();const q=PICK();b3Layout();const F=b3.en[q.i],G=q.j>=0?b3.en[q.j]:null;b3.eLast={};p3Clear(b3.p3);
   const ok=b3dEShot(q.i,0),k=p3Stats(b3.p3).kinds.slice(),thr=b3dEShot(q.i,1),mel=q.j>=0?b3dEShot(q.j,0):false;
   return Object.assign(q,{ok,k,thr,mel,shotBy:!!(F&&F.kind==='mon'&&F.h.shotBy&&F.h.shotBy()),melBy:!!(G&&G.kind==='mon'&&G.h.shotBy)})});
 check(r.ok===true&&r.k.length===1&&r.k[0]===B3K(r.ki),`a ${r.ki} fires a 3D ${r.k[0]}`);
 check(r.thr===false&&r.mel===false,'throttled right after, and a melee monster fires no 3D shot');
 check(r.shotBy&&!r.melBy,'the caster model leaves out its own short orb while real shots fly');
 r=await p.evaluate(()=>{KEEP();const q=PICK();const e=B.en[q.i],m0=e.mech;b3.eLast={};p3Clear(b3.p3);const out={};
   for(const m of ['nova','inferno','king','storm','freeze','quake']){b3.eLast={};p3Clear(b3.p3);e.mech=m;out[m]={n:b3dVolley(q.i),k:[...new Set(p3Stats(b3.p3).kinds)].join()}}
   e.mech=m0;b3.eLast={};p3Clear(b3.p3);b3dEShot(q.i,0);e.mech='nova';const dd=b3dVolley(q.i);e.mech=m0;return {out,al:B.al.length,dd,vol:b3Stats().vol}});
 console.log('     volleys',JSON.stringify(r));
 check(['nova','inferno','king','storm','freeze'].every(m=>r.out[m].n===r.al)&&r.out.quake.n===0,`each whole-team move sends ${r.al} 3D shots, one per hero; Earthshatter none`);
 check(r.out.king.k==='hex'&&r.out.inferno.k==='meteor'&&r.out.storm.k==='bolt'&&r.out.nova.k==='orb',`volley shots: Hollow Nova hexes, Inferno fireballs, Chain Lightning bolts, Nova orbs`);
 check(r.dd===r.al-1,`a hero the boss just shot is skipped in the volley (${r.dd} of ${r.al})`);
 // hex and wisp draw on the canvas
 r=await p.evaluate(async()=>{
   const grab=()=>{b3.renderer.render(b3.scene,b3.cam);const gl=b3.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,d=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);return d};
   const out={};p3Clear(b3.p3);const W=b3.W,H=b3.H,z=1500,hide=b3.scene.children.filter(o=>o.isGroup&&o.visible);hide.forEach(o=>o.visible=false);const before=grab();
   for(const k of ['hex','wisp']){p3Fire(b3.p3,k,[W*.4,-H*.1,z],[W*.6,-H*.1,z],40,50,{col:'#b46aff',wob:20});p3Update(b3.p3,25);const after=grab();p3Clear(b3.p3);let n=0;for(let q=0;q<after.length;q+=4)if(Math.abs(after[q+3]-before[q+3])+Math.abs(after[q]-before[q])>40)n++;out[k]=n}
   hide.forEach(o=>o.visible=true);return out});
 check(r.hex>50&&r.wisp>50,`a 3D hex and a 3D wisp draw on the canvas (${r.hex}, ${r.wisp} lit pixels)`);
 // over the cap: back to 2D
 r=await p.evaluate(()=>{KEEP();const q=PICK();p3Clear(b3.p3);for(let i=0;i<P3_MAX+4;i++)p3Fire(b3.p3,'orb',[0,0,0],[10,0,0],10,50,{});b3.eLast={};ER[q.i]._ej=0;
   const cnt=()=>document.querySelectorAll('#vfx .pj.e').length,n0=cnt();eShot(q.i,0);const d=cnt()-n0;p3Clear(b3.p3);return d});
 check(r===1,'a monster shot over the 3D cap falls back to a 2D shot');
 r=await p.evaluate(()=>{KEEP();const q=PICK();openSettings();b3.eLast={};ER[q.i]._ej=0;const cnt=()=>document.querySelectorAll('#vfx .pj.e').length,n0=cnt(),t=b3dEShot(q.i,0);eShot(q.i,0);const d=cnt()-n0;closeModal();return {t,d}});
 check(r.t===false&&r.d===1,'paused (a window open): no 3D shot, the 2D one flies');
 await p.waitForTimeout(500);
 await p.evaluate(()=>{KEEP();const q=PICK();const e=B.en[q.i],m0=e.mech;b3.eLast={};b3dEShot(q.i,0);e.mech='king';b3.eLast={};b3dVolley(q.i);e.mech=m0});await p.waitForTimeout(120);
 await p.screenshot({path:shot('returnfire_3d_desktop.png')});
 r=await p.evaluate(()=>{const s=b3Stats();return {avg:s.avgMs,meshes:s.p3.meshes}});
 check(r.avg<60,`frame time stays fine (${r.avg} ms)`);
 await p.evaluate(()=>setB3d(false));
 // ---------------- save unchanged, reload ----------------
 r=await p.evaluate(()=>{save();return JSON.stringify(Object.keys(S).sort())+'|'+JSON.stringify(Object.keys(S.set).filter(k=>k!=='b3d').sort())});
 check(r===save0,'no new save fields');
 const u0=await p.evaluate(()=>JSON.stringify(S.units.map(u=>[u.id,u.c,u.lv,u.g.join('')])));
 await p.reload();await p.waitForTimeout(1500);
 check(await p.evaluate(()=>JSON.stringify(S.units.map(u=>[u.id,u.c,u.lv,u.g.join('')])))===u0,'after a reload every hero is kept');
 // ---------------- patch notes ----------------
 if((await p.evaluate(()=>PATCH))==='v7.0'){
   r=await p.evaluate(()=>{closeModal();S.patch='v6.9';patchNotes(true);const t=$('#modal').textContent;$('#pnGo').click();return {t,tab,b3d:S.set.b3d,modal:$('#modal').hidden}});
   check(r.t.includes('Return Fire')&&r.t.includes('FIRE70')&&r.tab==='battle'&&r.b3d===true&&r.modal,'patch notes show v7.0 and the button turns on a 3D battle');
   await p.evaluate(()=>setB3d(false));
 }
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate('window.PICK='+PICK.toString()+';window.KEEP='+keep.toString());
 if((await p.evaluate(()=>PATCH))==='v7.0'){await p.evaluate(()=>{S.patch='v6.9';patchNotes(true)});await p.waitForTimeout(300);
   check(await over(p)<=0,'iPhone 13: the patch notes fit ('+(await over(p))+'px over)');await p.screenshot({path:shot('returnfire_notes_phone.png')});await p.evaluate(()=>closeModal())}
 await p.evaluate(()=>{const g=$('#field');if(g)g.scrollIntoView({block:'center'})});await p.waitForTimeout(300);
 await p.evaluate(()=>{KEEP();const q=PICK();ER[q.i]._ej=0;eShot(q.i,0);const e=B.en[q.i],m0=e.mech;e.mech='king';eVolley(q.i);e.mech=m0});await p.waitForTimeout(120);
 check(await over(p)<=0,'iPhone 13: the battle with monster shots fits ('+(await over(p))+'px over)');
 await p.screenshot({path:shot('returnfire_2d_phone.png')});
 await p.evaluate(()=>setB3d(true));
 if(await wait3d(p)){await p.evaluate(()=>{const g=$('#field');if(g)g.scrollIntoView({block:'center'})});await p.waitForTimeout(300);
   await p.evaluate(()=>{KEEP();const q=PICK();b3Layout();const e=B.en[q.i],m0=e.mech;b3.eLast={};b3dEShot(q.i,0);e.mech='storm';b3dVolley(q.i);e.mech=m0});await p.waitForTimeout(90);
   check(await over(p)<=0,'iPhone 13: the 3D battle with monster shots fits');await p.screenshot({path:shot('returnfire_3d_phone.png')})}
 else check(false,'iPhone 13: the 3D battle starts');
 await p.evaluate(()=>setB3d(false));
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.evaluate('window.PICK='+PICK.toString()+';window.KEEP='+keep.toString());
 await p.evaluate(()=>{try{setB3d(true)}catch(e){}});await p.waitForTimeout(2500);
 r=await p.evaluate(()=>{KEEP();const q=PICK();ER[q.i]._ej=0;const n0=document.querySelectorAll('#vfx .pj.e').length;eShot(q.i,0);return {d:document.querySelectorAll('#vfx .pj.e').length-n0,b3:!!b3}});
 check(r.d===1&&!r.b3,'CDN blocked: the battle stays 2D and monster shots still fly in 2D');
 await p.evaluate(()=>{try{setB3d(false)}catch(e){}});
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:5,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1,2],uid:3,welcomed:true,patch:'v6.9',
     reach:{0:9},stage:9,wave:3,items:{dice:4,egg:2},set:{b3d:false}};
   p=await open(ctx,U+'/site/','new',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   r=await p.evaluate(()=>{closeModal();showTab('battle');startBattle();const o={u:S.units.length,st:S.stage,gems:S.gems};save();return o});
   check(r.u===2&&r.st===9&&r.gems>=4321,'an old save opens on the new release on Void Gate');
   const n0=errs.length;await p.goto(U+'/prev/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>{closeModal();S.gold+=10;const o={u:S.units.length,st:S.stage};save();return o});
   check(errs.length===n0&&r2.u===2&&r2.st===9,'the previous release opens it without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r3=await p.evaluate(()=>({u:S.units.map(u=>u.c).join(),gold:S.gold,dice:S.items.dice,egg:S.items.egg}));
   check(r3.u==='3,5'&&r3.gold>=1009&&r3.dice>=4&&r3.egg===2,'back on the new release every hero, item and the gold are kept');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate('window.PICK='+PICK.toString()+';window.KEEP='+keep.toString());
 r=await p.evaluate(()=>{KEEP();const q=PICK();ER[q.i]._ej=0;const n0=document.querySelectorAll('#vfx .pj.e').length;eShot(q.i,0);return document.querySelectorAll('#vfx .pj.e').length-n0});
 check(r===1,'Claude-link build: monster shots fly');
 await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('b3dVolley')&&clH.includes('FIRE70'),'Claude-link complete document has the monster shots');
 check(cg.includes('b3dVolley')&&cg.includes('FIRE70'),'CrazyGames build has the monster shots');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
function B3K(k){return {king:'hex',ghost:'wisp',eye:'bolt',sprite:'spark'}[k]}
