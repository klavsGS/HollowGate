// v4.6 Battle in 3D (3D phase 3, dev/src/battle3d.js): an optional 3D battle view. Heroes fight as their 3D models,
// enemies stand as 3D cut-out figures, Arena ghosts as 3D heroes. Checks: off by default and three.js stays lazy,
// the 3D button and the Settings switch, the canvas sits behind the plates and is not blank, figures line up with the
// 2D sprites, attack / hit / death / victory, new waves and stages, Arena ghosts, frame time and mesh budget, pausing
// on other tabs and windows, turning it off frees everything, fallbacks (CDN blocked, no WebGL), the slow-device
// switch-off, the battle itself is unchanged, phone fit, old saves, the previous release, patch notes and builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8811;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seedTeam=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c,evo)=>({id,c,lv:40,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:evo||0,aw:0,lock:0});
  const pick=r=>CH.findIndex(c=>c.r===r&&!c.td);S.units=[mk(1,pick(2)),mk(2,pick(4)),mk(3,pick(6)),mk(4,pick(9),1)];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;save();closeModal();showTab('battle');startBattle()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.nogl)await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}});
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const st=p=>p.evaluate(()=>b3Stats());
const wait3d=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.rendered>5&&s.shown>0},null,{timeout:ms||15000}).then(()=>true,()=>false);
async function pixels(p,sel){const el=await p.$(sel);const b64=(await el.screenshot()).toString('base64');
  return p.evaluate(async b64=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();const c=document.createElement('canvas');c.width=160;c.height=120;const g=c.getContext('2d');g.drawImage(i,0,0,160,120);
    const d=g.getImageData(0,0,160,120).data;let s=0,s2=0,n=d.length/4;for(let k=0;k<d.length;k+=4){const v=(d[k]+d[k+1]+d[k+2])/3;s+=v;s2+=v*v}return {variance:Math.round(s2/n-(s/n)**2)}},b64)}
// the canvas's own pixels (WebGL read back through toDataURL right after a render)
const canvasVar=p=>p.evaluate(()=>{const c=document.querySelector('#field canvas.b3dc');if(!c)return -1;b3.renderer.render(b3.scene,b3.cam);const u=c.toDataURL();return new Promise(ok=>{const i=new Image();i.onload=()=>{const k=document.createElement('canvas');k.width=160;k.height=120;const g=k.getContext('2d');g.drawImage(i,0,0,160,120);const d=g.getImageData(0,0,160,120).data;let n=0;for(let j=3;j<d.length;j+=4)if(d[j]>20)n++;ok(n)};i.src=u})});

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 // ---------------- data, defaults, code ----------------
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 const d=await p.evaluate(()=>({v:PATCH,n:PATCH_NAME,go:PATCH_GO,code:CODES.BATTLE3D46,old:['HOLLOWGATE','GO3D','SEASON45','HATCH44','WILDSTORM43'].every(k=>CODES[k]),def:S.set.b3d,three:!!window.THREE||[...document.scripts].some(s=>/three/.test(s.src)),
   btn:!!document.querySelector('#b3Btn'),pressed:document.querySelector('#b3Btn').getAttribute('aria-pressed'),cls:document.querySelector('#field').classList.contains('b3d'),cv:!!document.querySelector('#field canvas')}));
 check(/^v\d+\.\d+/.test(d.v)&&d.n&&d.go[1]&&d.code&&d.code.gems===100&&d.code.ticket===1,`patch ${d.v} "${d.n}" set, code BATTLE3D46 kept`);
 check(d.code&&d.code.gems===100&&d.code.ticket===1&&d.old,'code BATTLE3D46 is modest and older codes are all kept');
 check(d.def===false&&!d.three&&!d.cls&&!d.cv,'3D battles are off by default and three.js is not loaded at startup');
 check(d.btn&&d.pressed==='false','the battlefield has a 3D button, not pressed');
 // the 2D battle keeps running: nothing about the fight changes when 3D is switched on
 const sim=await p.evaluate(()=>JSON.stringify({u:S.units.map(u=>[u.id,u.c,u.g.join(''),u.t,u.evo]),team:S.team,set:Object.assign({},S.set,{b3d:0})}));
 // ---------------- switching on with the button ----------------
 await p.click('#b3Btn');
 check(await wait3d(p),'the 3D button switches the battle to 3D');
 let s=await st(p);console.log('     stats',JSON.stringify(s));
 check(await p.evaluate(()=>S.set.b3d===true&&document.querySelector('#b3Btn').getAttribute('aria-pressed')==='true'&&document.querySelector('#field').classList.contains('b3d')),'setting saved, button pressed, field in 3D mode');
 check(s.al===4&&s.en>0&&s.cards+s.ghosts+(s.mons||0)===s.en,`4 heroes and ${s.en} enemies in the scene`);
 check(await p.evaluate(()=>{const c=document.querySelector('#field canvas.b3dc');const f=document.querySelector('#field');return c&&f.firstElementChild===c&&getComputedStyle(c).pointerEvents==='none'}),'one canvas behind the plates and bars, never catching taps');
 check(await p.evaluate(()=>[...document.querySelectorAll('#field .ftr .spr img')].every(i=>getComputedStyle(i).visibility==='hidden')&&[...document.querySelectorAll('#field .ftr .plate')].every(x=>getComputedStyle(x).visibility==='visible')),'2D sprites hidden, names and health bars still showing');
 await p.waitForTimeout(800);
 check(await canvasVar(p)>800,'3D battle canvas is not blank');
 const px=await pixels(p,'#field');check(px.variance>300,'battlefield screenshot has detail (variance '+px.variance+')');
 // figures line up with the 2D sprites
 // (a hero's 2D sprite moves while it plays an attack or hit animation, and 3D positions are re-measured every 0.25 s,
 //  so measure a few times and pass when each hero lined up at least once)
 const al=[false,false,false,false];
 for(let k=0;k<8&&!al.every(Boolean);k++){const m=await p.evaluate(()=>{const fr=document.querySelector('#field').getBoundingClientRect();return b3.al.map((F,i)=>{const r=AR[i].spr.getBoundingClientRect();return Math.abs(F.x-(r.left-fr.left+r.width/2))<2&&Math.abs(-F.y-(r.top-fr.top+r.height*.97))<2})});m.forEach((v,i)=>{if(v)al[i]=true});al.length=m.length;if(!al.every(Boolean))await p.waitForTimeout(300)}
 check(al.length>0&&al.every(Boolean),'every hero stands where its 2D sprite is');
 await p.screenshot({path:shot('battle3d_desktop.png')});
 // attacks, hits and poses come from the real battle events
 await p.evaluate(()=>{S.speed=2;B.en.forEach(e=>{e.max=e.hp=1e15})});await p.waitForTimeout(1500);
 const seen=await p.evaluate(()=>new Promise(ok=>{const got=new Set();const iv=setInterval(()=>{b3.al.forEach(F=>got.add(F.h.stateName()))},50);setTimeout(()=>{clearInterval(iv);ok([...got])},3000)}));
 check(seen.includes('attack'),'heroes play their attack pose during the fight ('+seen.join(',')+')');
 // a hit on a card flashes it; a hero hit knocks back
 const fl=await p.evaluate(()=>{const i=B.en.findIndex(e=>e.alive);if(i<0)return null;anim(ER[i],'hit',220);const F=b3.en[i];return F.flash>0&&F.kick>0});
 check(fl!==false,'an enemy hit flashes its figure');
 // death: kill an enemy and a hero, their figures fall
 await p.evaluate(()=>{window.__ph=B.phase;B.phase='hold';const e=B.en.find(e=>e.alive&&!e.boss);if(e){e.hp=0;e.alive=false}B.al[0].hp=0;B.al[0].alive=false});await p.waitForTimeout(900);
 s=await st(p);check(s.dead[0]>.8&&s.dead.slice(4).some(x=>x>.8),'a defeated hero and enemy fall over ('+s.dead.join(',')+')');
 await p.evaluate(()=>{B.al[0].alive=true;B.al[0].hp=B.al[0].max});await p.waitForTimeout(900);
 s=await st(p);check(s.dead[0]<.2,'a revived hero stands up again');await p.evaluate(()=>{B.phase=window.__ph});
 // victory pose after a cleared wave, then the new wave builds new enemy figures
 const w0=await p.evaluate(()=>B.w);
 await p.evaluate(()=>{B.en.forEach(e=>{e.hp=1})});
 const vic=await p.waitForFunction(()=>b3.al.some(F=>F.h.stateName()==='victory'),null,{timeout:12000}).then(()=>true,()=>false);
 check(vic,'heroes celebrate a cleared wave');
 await p.waitForFunction(w0=>B&&B.w!==w0&&B.phase==='fight',w0,{timeout:15000}).catch(()=>{});await p.waitForTimeout(600);
 // v6.7: waits for the figures (up to 4 s) instead of sampling once; a slow machine can still be mid-layout at 600 ms
 await p.waitForFunction(()=>{const z=b3Stats();return z&&B&&z.en===B.en.length&&z.shown>=z.al},null,{timeout:4000,polling:100}).catch(()=>{});
 s=await st(p);check(s.en===await p.evaluate(()=>B.en.length)&&s.shown>=s.al,'the next wave gets its own enemy figures ('+s.en+')');
 // a new stage keeps the same hero models (no rebuild)
 const c0=s.cached;await p.evaluate(()=>{startBattle()});await p.waitForTimeout(500);s=await st(p);
 check(s.cached===c0&&s.al===4,'restarting the battle reuses the hero models');
 check(s.meshes<2000,'mesh budget: '+s.meshes+' meshes for the whole field');
 // frame time: let it run a while
 await p.waitForTimeout(2500);s=await st(p);console.log('     stats',JSON.stringify(s));
 check(s.rendered>=40,'renders continuously ('+s.rendered+' frames)');
 check(s.avgMs<45,`frame time ok: ${s.avgMs} ms per render on software rendering (budget 45)`);
 check(s.w<=s.cw*1.6+2,'pixel ratio capped ('+s.w+')');
 // pauses on other tabs and under windows
 let r0=await p.evaluate(()=>{showTab('heroes');return b3Stats().rendered});await p.waitForTimeout(700);s=await st(p);
 check(s.rendered===r0,'no 3D rendering while another tab is open');
 await p.evaluate(()=>showTab('battle'));await p.waitForTimeout(700);s=await st(p);check(s.rendered>r0,'rendering resumes on the battle tab');
 r0=await p.evaluate(()=>{openSettings();return b3Stats().rendered});await p.waitForTimeout(600);s=await st(p);check(s.rendered===r0,'no 3D rendering under a window');
 check(await p.evaluate(()=>{const c=document.querySelector('#setB3d');return !!c&&c.checked}),'Settings has the 3D battle view switch, on');
 await p.screenshot({path:shot('battle3d_settings.png')});
 // the Arena: ghosts are 3D heroes
 await p.evaluate(()=>closeModal());
 const ar=await p.evaluate(()=>{const a=arState();a.used=0;startArena(0);return !!(B&&B.ar)});
 if(ar){await p.waitForTimeout(1200);s=await st(p);check(s.ghosts>0&&s.ghosts===s.en&&s.shown>=s.al+1,'Arena opponents fight as 3D heroes ('+s.ghosts+')');await p.screenshot({path:shot('battle3d_arena.png')});await p.evaluate(()=>arLeave());await p.waitForTimeout(400);s=await st(p);check(s.ghosts===0&&(s.cards+(s.mons||0))>0,'leaving the Arena brings back the monster figures')}
 else check(false,'the Arena fight starts');
 // World Boss and a Dungeon open in 3D too
 const wb=await p.evaluate(()=>{try{startWB()}catch(e){return 'x'}return !!(B&&B.wb)});
 if(wb===true){await p.waitForTimeout(900);s=await st(p);check(s.en>=1&&s.shown>=s.al+1,'the World Boss stands in 3D');await p.screenshot({path:shot('battle3d_boss.png')});await p.evaluate(()=>wbEnd(true));await p.waitForTimeout(300)}
 // switching off frees the canvas and goes back to the 2D sprites
 await p.click('#b3Btn');await p.waitForTimeout(300);
 check(await p.evaluate(()=>b3Stats()===null&&!document.querySelector('#field canvas')&&!document.querySelector('#field').classList.contains('b3d')&&S.set.b3d===false&&[...document.querySelectorAll('#field .ftr .spr img')].every(i=>getComputedStyle(i).visibility==='visible')),'tapping 3D again goes back to 2D and frees the canvas');
 const after=await p.evaluate(()=>JSON.stringify({u:S.units.map(u=>[u.id,u.c,u.g.join(''),u.t,u.evo]),team:S.team,set:Object.assign({},S.set,{b3d:0})}));
 check(after===sim,'watching in 3D changes nothing in the save but the setting');
 // the setting survives a reload and starts 3D by itself
 await p.click('#b3Btn');await wait3d(p);await p.reload();await p.waitForTimeout(1500);
 check(await wait3d(p),'after a reload the battle opens in 3D again');
 // patch notes button switches it on
 // (v4.6's patch button switched 3D on; later patches point elsewhere, so switch it back on directly)
 await p.evaluate(()=>{closeModal();if(PATCH_GO[2]==='b3d'){setB3d(false);patchNotes(true);document.querySelector('#pnGo').click()}else{showTab('battle');setB3d(true)}});
 check(await wait3d(p)&&await p.evaluate(()=>tab==='battle'&&S.set.b3d),'3D battle switches on again (the patch notes button in v4.6)');
 // slow device: turns itself off
 await p.evaluate(()=>{B3_SLOW=0.0001});
 const off=await p.waitForFunction(()=>!S.set.b3d&&b3Stats()===null,null,{timeout:45000}).then(()=>true,()=>false);
 check(off,'when 3D runs far too slowly it switches back to 2D by itself');
 await p.evaluate(()=>{B3_SLOW=34});
 await ctx.close();
 // ---------------- fallbacks ----------------
 ctx=await b.newContext({viewport:{width:1280,height:900}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.click('#b3Btn');await p.waitForTimeout(2500);
 check(await p.evaluate(()=>b3Stats()===null&&!document.querySelector('#field').classList.contains('b3d')&&B&&B.phase&&[...document.querySelectorAll('#field .ftr .spr img')].every(i=>getComputedStyle(i).visibility==='visible')),'CDN blocked: the battle stays in 2D and keeps going');
 await ctx.close();
 ctx=await b.newContext({viewport:{width:1280,height:900}});p=await open(ctx,U+'/site/','nogl',{nogl:true});
 await p.click('#b3Btn');await p.waitForTimeout(800);
 check(await p.evaluate(()=>b3Stats()===null&&!document.querySelector('#field').classList.contains('b3d')&&!!B),'no WebGL: the battle stays in 2D');
 check(await p.evaluate(()=>document.querySelector('#b3Btn').getAttribute('aria-pressed')==='false'),'and the 3D button shows it is not on');
 await ctx.close();
 // ---------------- phone ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 check(await over(p)<=0,'iPhone 13: the battle tab fits ('+(await over(p))+'px over)');
 await p.click('#b3Btn');check(await wait3d(p),'iPhone 13: 3D battle runs');await p.waitForTimeout(900);
 s=await st(p);check(s.cw<=390&&s.shown>=s.al,'iPhone 13: canvas fits the field ('+s.cw+'px)');
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen with 3D on ('+(await over(p))+'px over)');
 await p.evaluate(()=>{const f=document.querySelector('#field');f.scrollIntoView({block:'center'})});await p.waitForTimeout(300);
 await p.screenshot({path:shot('battle3d_phone.png')});
 await p.evaluate(()=>openSettings());await p.waitForTimeout(300);check(await over(p)<=0,'iPhone 13: Settings fits');await p.screenshot({path:shot('battle3d_phone_settings.png')});
 await ctx.close();
 // ---------------- old and odd saves ----------------
 const saves={old:{v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v4.5',set:{cut:true,dmg:true}},
   odd:{v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v4.5',set:{b3d:'yes please'}},
   on:{v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v4.5',set:{b3d:true}}};
 for(const [k,sv] of Object.entries(saves)){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   p=await open(ctx,U+'/site/','save-'+k,{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv))})}`});
   const r=await p.evaluate(()=>({gold:S.gold,gems:S.gems,u:S.units.length,b3d:S.set.b3d}));
   const want=k==='on';
   check(r.gold>=1234&&r.gems>=5678&&r.u===1&&r.b3d===want&&errs.length===n0,`${k} save: progress kept, 3D setting ${r.b3d}`);
   if(want){check(await p.evaluate(()=>!document.querySelector('#modal').hidden&&(!b3Stats()||b3Stats().rendered===0)),'3D waits while the patch notes are open');
     await p.evaluate(()=>closeModal());check(await wait3d(p),'a save with 3D on opens the battle in 3D')}
   await ctx.close();
 }
 // ---------------- the previous release opening a save with the setting ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   const sv={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v9.9',set:{b3d:true,cut:true}};
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv))})}`});
   const r=await p.evaluate(()=>{S.gold+=10;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009,'the previous release opens a save with 3D on, without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1300);
   const r2=await p.evaluate(()=>({gold:S.gold,u:S.units.length,b3d:S.set.b3d}));
   check(r2.gold>=1009&&r2.u===1,'back on the new release everything is still there (3D '+r2.b3d+')');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.click('#b3Btn');check(await wait3d(p),'Claude-link build: 3D battle runs');await ctx.close();
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function b3dFrame')&&cl.includes('BATTLE3D46'),'Claude-link complete document has the 3D battle');
 check(cg.includes('function b3dFrame')&&cg.includes('BATTLE3D46'),'CrazyGames build has the 3D battle');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL battle3d: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
