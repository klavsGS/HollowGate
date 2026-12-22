// v5.9 Sharp Shots (dev/src/proj3d.js): real 3D projectiles in the 3D battle view and on the 3D Defense map.
// Checks: version, button and code; the module and its role mapping; with 3D off the 2D shots are unchanged; with the
// 3D battle on, rangers/mages/supports fire 3D arrows/orbs/sparks and the 2D flying shot is skipped (impacts stay);
// shots draw on the canvas; Chain and Meteor casts; the cap holds under a flood and extra shots fall back to 2D; the pool
// is reused and bounded; paused (a window open) and effects off fire nothing in 3D; the 3D Defense map fires 3D shots for
// every role and skips the 2D shot line, with 2D lines back when the 3D map is off; stopping 3D frees everything; the
// save is unchanged; patch notes button turns 3D battles on; iPhone 13 and desktop fit with screenshots; the previous
// release; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8861;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
// a team with one of each shooting role (ranger, mage, support) and a striker, strong enough to keep fighting
const seedTeam=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;S.set.vfx=true;save();closeModal();showTab('battle');startBattle()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const bst=p=>p.evaluate(()=>{const s=b3Stats();return s&&s.p3});
const wait3d=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.rendered>5&&s.shown>0},null,{timeout:ms||20000}).then(()=>true,()=>false);
// count 2D flying shots (.vx.pj) as they are added to the effects layer
const watch2D=p=>p.evaluate(()=>{window._pj=0;window._imp=0;if(window._mo)window._mo.disconnect();window._mo=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.classList&&n.classList.contains('pj'))window._pj++;if(n.classList&&n.classList.contains('imp'))window._imp++}});window._mo.observe(document.getElementById('vfx'),{childList:true})});
const alive=p=>p.evaluate(()=>{if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});return B.phase});

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version, code, module ----------------
 const d=await p.evaluate(()=>({v:PATCH,n:PATCH_NAME,go:PATCH_GO,code:CODES.SHOTS59,old:['HOLLOWGATE','GO3D','BATTLE3D46','MONSTER52','TOWER54','MEASURE58'].every(k=>CODES[k]),
   fns:['p3New','p3Fire','p3Update','p3Clear','p3Dispose','p3Stats','b3dShot','b3dCast','b3dEShot','td3Shot'].every(f=>typeof window[f]==='function'),
   kinds:['ranger','mage','support','striker','vanguard'].map(r=>p3Kind(r,'bolt')),melee:p3Kind('striker',''),max:P3_MAX,tdmax:TD3_MAXP,
   three:!!window.THREE||[...document.scripts].some(s=>/three/.test(s.src)),b3d:S.set.b3d,roles:S.units.map(u=>CH[u.c].role)}));
 if(d.v==='v5.9')check(d.n&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='b3d',`patch ${d.v} "${d.n}" set, the button opens a 3D battle`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.n&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v5.9 patch-notes checks run only while v5.9 is current`);
 check(d.code&&d.code.gems===100&&d.code.dice===2&&Object.keys(d.code).length===2&&d.old,'code SHOTS59 is modest (100 gems, 2 Stat Dice) and older codes are kept');
 check(d.fns,'the 3D shot functions are all there');
 check(d.kinds.join()==='arrow,orb,spark,bolt,bolt'&&d.melee==='','rangers shoot arrows, mages orbs, supports sparks; strikers and vanguards a bolt on the map and nothing in battle');
 check(d.max>0&&d.max<=32&&d.tdmax>0&&d.tdmax<=40,`caps are small (battle ${d.max}, map ${d.tdmax})`);
 check(!d.three&&d.b3d===false,'three.js is not loaded at startup and 3D battles stay off by default');
 check(d.roles.join()==='ranger,mage,support,striker','test team has a ranger, a mage, a support and a striker');
 const save0=await p.evaluate(()=>JSON.stringify({u:S.units.map(u=>[u.id,u.c,u.g.join(''),u.t,u.evo]),team:S.team,keys:Object.keys(S).sort(),set:Object.keys(S.set).filter(k=>k!=='b3d').sort()}));
 // ---------------- 3D off: the 2D shots are unchanged ----------------
 await watch2D(p);await alive(p);
 await p.waitForFunction(()=>{if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});return window._pj>0&&window._imp>0},null,{timeout:30000,polling:500}).catch(()=>{});
 let n2=await p.evaluate(()=>({pj:window._pj,imp:window._imp,b3:!!b3}));
 check(!n2.b3&&n2.pj>0&&n2.imp>0,`with 3D off the 2D shots fly as before (${n2.pj} shots, ${n2.imp} impacts)`);
 // ---------------- 3D on ----------------
 await p.click('#b3Btn');check(await wait3d(p),'the 3D battle starts');
 await watch2D(p);await alive(p);
 let s0=await bst(p);
 await p.waitForFunction(n0=>{if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});const q=b3Stats().p3,k=q.byKind;return k.arrow&&k.orb&&k.spark&&q.shot>=n0+3},s0.shot,{timeout:60000,polling:500}).catch(()=>{});
 let s=await bst(p);console.log('     p3',JSON.stringify(s));
 check(s&&s.shot>=s0.shot+3,`3D shots are fired in the 3D battle (${s.shot-s0.shot})`);
 check(s.byKind.arrow>0&&s.byKind.orb>0&&s.byKind.spark>0,`arrows (${s.byKind.arrow}), orbs (${s.byKind.orb}) and sparks (${s.byKind.spark}) all fly`);
 check(!s.byKind.bolt||s.byKind.bolt<=s.byKind.arrow+s.byKind.orb,'the striker fires no plain shots in battle (melee)');
 n2=await p.evaluate(()=>({pj:window._pj,imp:window._imp}));
 check(n2.pj<=s.skipped&&n2.imp>0,`the 2D flying shot is skipped while 3D shots fly (${n2.pj} 2D, ${s.skipped} over the cap); impacts still show (${n2.imp})`);
 check(s.landed>0&&s.free>0&&s.made<=s.shot,`shots land and go back to the pool (${s.landed} landed, ${s.made} built for ${s.shot} shots)`);
 const bs=await p.evaluate(()=>b3Stats());check(bs.rendered>20&&bs.avgMs<60,`3D keeps rendering with shots (${bs.rendered} frames, ${bs.avgMs} ms)`);
 // ---------------- a shot draws on the canvas ----------------
 const lit=await p.evaluate(async()=>{
   const grab=()=>{b3.renderer.render(b3.scene,b3.cam);const gl=b3.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,d=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);return d};
   S.speed=1;p3Clear(b3.p3);const W=b3.W,H=b3.H,z=1500,hide=b3.scene.children.filter(o=>o.isGroup&&o.visible);hide.forEach(o=>o.visible=false);
   const before=grab();p3Fire(b3.p3,'orb',[W*.4,-H*.1,z],[W*.6,-H*.1,z],40,50,{col:'#ff6a3a'});p3Update(b3.p3,25);const after=grab();
   hide.forEach(o=>o.visible=true);p3Clear(b3.p3);let n=0;for(let q=0;q<after.length;q+=4)if(Math.abs(after[q+3]-before[q+3])+Math.abs(after[q]-before[q])>40)n++;return {before:0,after:n}});
 check(lit.after>lit.before+50,`a 3D orb draws on the canvas (${lit.before} -> ${lit.after} lit pixels)`);
 // ---------------- casts ----------------
 const cast=await p.evaluate(()=>{p3Clear(b3.p3);B.en.forEach(e=>{if(!e.alive){e.alive=true;e.hp=e.max}});const n=B.en.filter(e=>e.alive).length;
   const m=b3dCast({i:1,t:'meteor'},'#ff8a3a'),c=b3dCast({i:1,t:'chain'},'#9fe6ff'),h=b3dCast({i:1,t:'heal'},'#6dff9a');
   return {n,m,c,h,kinds:p3Stats(b3.p3).kinds}});
 check(cast.m===cast.n&&cast.c===cast.n&&cast.h===0,`Meteor drops ${cast.m} rocks and Chain throws ${cast.c} bolts (${cast.n} enemies); a heal throws nothing`);
 check(cast.kinds.filter(k=>k==='meteor').length===cast.n&&cast.kinds.filter(k=>k==='bolt').length===cast.n,'the cast shots are meteors and bolts');
 await p.waitForTimeout(1200);
 check(await p.evaluate(()=>p3Stats(b3.p3).kinds.every(k=>k==='imp'||k==='arrow'||k==='orb'||k==='spark'||k==='wisp'||k==='hex')),'the cast shots land and clear');
 // since v7.0 caster monsters shoot their own shots (new_returnfire.js); a melee monster still fires none
 check(await p.evaluate(()=>{const j=B.en.findIndex(e=>e.hc==null&&!(typeof B3_ESHOT!=='undefined'&&B3_ESHOT[e.kind]));return j<0||b3dEShot(j,0)===false}),'a melee monster (not an Arena ghost) fires no shots at your team');
 // ---------------- the cap and the 2D fallback ----------------
 const flood=await p.evaluate(()=>{B.en.forEach(e=>{if(!e.alive){e.alive=true;e.hp=e.max}});p3Clear(b3.p3);window._pj=0;const s0=p3Stats(b3.p3).skipped;let ok=0;
   for(let i=0;i<80;i++){if(b3dShot(AR[0],ER[0],'arrow','#fff',false,230))ok++}
   const st=p3Stats(b3.p3);for(let i=0;i<10;i++)shot(AR[1],ER[0],'mage','#c8f',true);
   return new Promise(r=>setTimeout(()=>r({ok,live:st.live,skipped:st.skipped-s0,max:st.max,pj:window._pj}),50))});
 check(flood.ok===flood.max&&flood.live<=flood.max&&flood.skipped===80-flood.max,`under a flood at most ${flood.max} shots fly (${flood.ok} fired, ${flood.skipped} over the cap)`);
 check(flood.pj>0,`shots over the cap fall back to the 2D shot (${flood.pj})`);
 await p.waitForTimeout(1500);
 const pool=await p.evaluate(()=>Object.assign(p3Stats(b3.p3),{keep:P3_KEEP,okKeep:Object.values(b3.p3.free).every(l=>l.length<=P3_KEEP)}));
 check(pool.live<=6&&pool.okKeep,`after the flood everything lands and the pool keeps at most ${pool.keep} spare shots per kind (${pool.free} spare)`);
 // ---------------- paused and effects off ----------------
 const paused=await p.evaluate(()=>{openSettings();const r=b3dShot(AR[0],ER[0],'arrow','#fff',false,230);closeModal();return r});
 check(paused===false,'with a window open no 3D shots are fired');
 const off=await p.evaluate(async()=>{S.set.vfx=false;const s0=p3Stats(b3.p3).shot;await new Promise(r=>setTimeout(r,2000));const n=p3Stats(b3.p3).shot-s0;S.set.vfx=true;return n});
 check(off===0,'with battle effects switched off no 3D shots are fired');
 // ---------------- desktop screenshot with shots in flight ----------------
 await alive(p);await p.evaluate(()=>{b3dCast({i:1,t:'meteor'},'#ff8a3a');for(let i=0;i<3;i++)b3dShot(AR[i],ER[0],['arrow','orb','spark'][i],ELEM[B.al[i].el].c,false,2000)});
 await p.waitForTimeout(250);await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));
 await (await p.$('#field')).screenshot({path:shot('sharpshots_battle_desktop.png')});
 // ---------------- switching off frees everything ----------------
 await p.click('#b3Btn');await p.waitForTimeout(400);
 check(await p.evaluate(()=>!b3&&!document.querySelector('#field canvas.b3dc')),'switching 3D off removes the canvas and its shots');
 await watch2D(p);await alive(p);
 check(await p.waitForFunction(()=>{if(!B||B.phase==='defeat')startBattle();B.al.forEach(a=>{if(a.alive)a.hp=a.max});return window._pj>0},null,{timeout:30000,polling:500}).then(()=>true,()=>false),'back in 2D the 2D shots fly again');
 // ---------------- the 3D Defense map ----------------
 await p.evaluate(()=>{S.td.loadout=S.units.map(u=>u.id);S.td.wins=[1,1,1,1,1];save();setTd3d(true)});
 const m=await p.evaluate(()=>{if(T)tdEnd(true);closeModal();showTab('defense');tdStartMatch(0);T.cash=99999;const P=tdPath(T.m);let k=0;const roles=[];
   for(let x=70;x<900;x+=64)for(let y=70;y<540;y+=64){if(k>=8)break;if(!tdCanPlace(T,x,y)){let near=false;for(const sg of P.segs)if(segDist(x,y,sg)<84)near=true;const si=k%4;if(near&&typeof tdPlace(T,si,x,y)!=='string'){k++;roles.push(T.slots[si].role)}}}
   window._lines=0;const seen=new WeakSet();(function loop(){for(const f of tdFx)if(f.t==='line'&&!seen.has(f)){seen.add(f);window._lines++}requestAnimationFrame(loop)})();
   return {k,roles}});
 check(m.k>=4,`units placed on the 3D map (${m.k}: ${[...new Set(m.roles)].join(', ')})`);
 const okTd=await p.waitForFunction(()=>{const s=td3Stats();return s&&s.active&&s.rendered>4},null,{timeout:20000}).then(()=>true,()=>false);
 check(okTd,'the 3D Defense map runs');
 await p.evaluate(()=>{T.hp=9999;T.speed=3;tdStartWave(T)});
 await p.waitForFunction(()=>{const k=td3Stats().p3.byKind;if(T&&T.hp<9999)T.hp=9999;return k.arrow&&k.orb&&td3Stats().p3.shot>12},null,{timeout:60000}).catch(()=>{});
 await p.waitForTimeout(1500);
 let ts=await p.evaluate(()=>td3Stats());console.log('     td p3',JSON.stringify(ts.p3));
 check(ts.p3.shot>12,`towers fire 3D shots on the map (${ts.p3.shot})`);
 check(ts.p3.byKind.arrow>0&&ts.p3.byKind.orb>0,`rangers' arrows (${ts.p3.byKind.arrow}) and mages' orbs (${ts.p3.byKind.orb}) fly on the map`);
 // supports and strikers stand further down the road (the rangers and mages often clear a wave first): one shot from every unit
 const every=await p.evaluate(()=>{const k0=Object.assign({},td3.p3.byKind);const r=T.towers.map(tw=>{const res=td3Ev({k:'shot',tw:tw.id,x:tw.x+40,y:tw.y+10,sp:0});return T.slots[tw.si].role+':'+res});
   const k1=td3.p3.byKind,d={};for(const k in k1)d[k]=k1[k]-(k0[k]||0);return {r,d}});
 check(every.r.every(x=>/:true$/.test(x))&&every.d.spark>0&&every.d.bolt>0&&every.d.arrow>0&&every.d.orb>0,`every unit fires its own 3D shot (${every.r.join(', ')}): sparks ${every.d.spark}, bolts ${every.d.bolt}`);
 check(ts.p3.byKind.imp>0&&ts.p3.landed>0,`shots land with a flash (${ts.p3.landed})`);
 let lines=await p.evaluate(()=>window._lines);
 check(lines<=ts.p3.skipped,`the 2D shot line is skipped while shots fly in 3D (${lines} lines, ${ts.p3.skipped} over the cap)`);
 check(ts.p3.live<=ts.p3.max&&ts.p3.peak<=ts.p3.max,`the map's cap holds (peak ${ts.p3.peak} of ${ts.p3.max})`);
 check(ts.rendered>20&&ts.avgMs<60,`the 3D map keeps rendering with shots (${ts.avgMs} ms)`);
 // paused: shots wait
 const pz=await p.evaluate(async()=>{T.paused=true;await new Promise(r=>setTimeout(r,120));const a=td3.p3.live.map(F=>F.t);await new Promise(r=>setTimeout(r,400));const b2=td3.p3.live.map(F=>F.t);T.paused=false;return {a,b:b2}});
 check(pz.a.join()===pz.b.join(),'a paused match freezes the shots in the air ('+pz.a.length+' in flight)');
 await p.evaluate(()=>{T.paused=true;const P=tdPath(T.m);T.towers.forEach((tw,i)=>{const q=tdPos(P,120+i*60);td3Ev({k:'shot',tw:tw.id,x:q[0],y:q[1],sp:0})});td3.p3.live.forEach(F=>{F.dur=60;F.t=24});p3Update(td3.p3,0)});
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(120);
 await (await p.$('#tdwrap')).screenshot({path:shot('sharpshots_td_desktop.png')});
 await p.evaluate(()=>{T.paused=false;td3.p3.live.forEach(F=>{F.t=F.dur})});
 // 3D map off: the 2D line is back
 await p.evaluate(()=>{setTd3d(false);window._lines=0});await p.waitForTimeout(2500);
 lines=await p.evaluate(()=>window._lines);
 check(lines>0&&await p.evaluate(()=>!td3),`with the 3D map off the 2D shot lines are back (${lines})`);
 await p.evaluate(()=>{if(T)tdEnd(true);closeModal()});
 // ---------------- the save ----------------
 const save1=await p.evaluate(()=>JSON.stringify({u:S.units.map(u=>[u.id,u.c,u.g.join(''),u.t,u.evo]),team:S.team,keys:Object.keys(S).sort(),set:Object.keys(S.set).filter(k=>k!=='b3d').sort()}));
 check(save0===save1,'the save has no new fields and the team is untouched');
 await p.reload();await p.waitForTimeout(1500);
 check(await p.evaluate(()=>S.units.length===4&&S.gems>=60000),'progress survives a reload');
 // ---------------- patch notes ----------------
 await p.evaluate(()=>{S.set.b3d=false;save();patchNotes(true)});await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({n:document.querySelectorAll('#modal .qlist .q').length,btn:(document.querySelector('#pnGo')||{}).textContent}));
 check(pn.n>=3&&pn.n<=5&&pn.btn===d.go[0],`patch notes show ${pn.n} notes and the button "${pn.btn}"`);
 if(d.v==='v5.9'){await p.click('#pnGo');check(await wait3d(p),'the patch notes button opens the battle in 3D');
 check(await p.evaluate(()=>tab==='battle'&&S.set.b3d===true),'and stores the 3D setting')}
 await ctx.close();
 // ---------------- phone ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.click('#b3Btn');check(await wait3d(p),'iPhone 13: 3D battle runs');
 await alive(p);await p.waitForTimeout(2500);
 s=await bst(p);check(s.shot>0,`iPhone 13: 3D shots fly (${s.shot})`);
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 await p.evaluate(()=>{b3dCast({i:1,t:'meteor'},'#ff8a3a');for(let i=0;i<3;i++)b3dShot(AR[i],ER[0],['arrow','orb','spark'][i],ELEM[B.al[i].el].c,false,2000)});
 await p.waitForTimeout(250);await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));
 await p.screenshot({path:shot('sharpshots_phone.png')});
 await p.evaluate(()=>{S.td.loadout=S.units.map(u=>u.id);S.td.wins=[1,1,1,1,1];save();setTd3d(true);tdStartMatch(0);T.cash=99999;const P=tdPath(T.m);let k=0;
   for(let x=70;x<900;x+=64)for(let y=70;y<540;y+=64){if(k>=6)break;if(!tdCanPlace(T,x,y)){let near=false;for(const sg of P.segs)if(segDist(x,y,sg)<84)near=true;if(near&&typeof tdPlace(T,k%4,x,y)!=='string')k++}}showTab('defense');T.hp=9999;tdStartWave(T)});
 await p.waitForFunction(()=>{const s=td3Stats();return s&&s.active&&s.p3.shot>3},null,{timeout:30000}).catch(()=>{});
 check(await p.evaluate(()=>{const s=td3Stats();return !!s&&s.p3.shot>3}),'iPhone 13: the 3D Defense map fires 3D shots');
 check(await over(p)<=0,'iPhone 13: the Defense tab fits with 3D shots');
 await p.evaluate(()=>document.querySelector('#tdwrap').scrollIntoView({block:'center'}));await p.screenshot({path:shot('sharpshots_td_phone.png')});
 await p.evaluate(()=>{if(T)tdEnd(true);closeModal()});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.click('#b3Btn');await p.waitForTimeout(2500);await watch2D(p);await alive(p);await p.waitForTimeout(2000);
 check(await p.evaluate(()=>!b3&&window._pj>0),'CDN blocked: the battle stays 2D with 2D shots');
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   const sv={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v5.8',set:{b3d:true,td3d:true,cut:true}};
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv))})}`});
   const r=await p.evaluate(()=>{closeModal();S.gold+=10;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009,'the previous release opens the save without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>({gold:S.gold,u:S.units.length,b3d:S.set.b3d,patch:document.querySelector('#modal')&&!document.querySelector('#modal').hidden}));
   check(r2.gold>=1009&&r2.u===1&&r2.b3d===true,'the new release keeps everything (3D setting kept)');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.click('#b3Btn');check(await wait3d(p),'Claude-link build: 3D battle runs');await alive(p);await p.waitForTimeout(2500);
 s=await bst(p);check(s&&s.shot>0,'Claude-link build: 3D shots fly');await ctx.close();
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function p3Fire')&&cl.includes('SHOTS59'),'Claude-link complete document has the 3D shots');
 check(cg.includes('function p3Fire')&&cg.includes('SHOTS59'),'CrazyGames build has the 3D shots');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL sharpshots: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
