// v5.4 Defense in 3D (dev/src/td3d.js): the optional 3D Tower Defense map (3D phase 4).
// Checks: version and code, three.js stays lazy and the 3D map is off by default; the 3D button turns it on; every one of
// the 5 maps builds (ground, road, portal, base, scenery) and renders; ground points land on exactly the same pixels as the
// 2D map (so taps and overlays line up); tapping still places and selects units; placed heroes and Goldie are 3D models
// that turn and attack; enemies are 3D monsters that walk, flash and fall; the model caps hold with a crowd (extra ones
// drawn in 2D); selling removes the model; scenery steps aside for units; frame time; switching off brings back the 2D
// map; Settings switch; CDN blocked and a monster that cannot be built both stay playable with no page error; the save only
// gains S.set.td3d (old, odd and junk saves load); patch notes button; iPhone 13 and desktop fit with screenshots; the
// previous release; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8831;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
// a strong 5-hero loadout, every map unlocked; Goldie is the 6th slot
const seed=()=>{S.welcomed=true;S.patch=PATCH;closeModal();S.set.cut=false;S.gems=5000;const ids=[];
  for(const r of [5,6,4,4,3]){const pool=byRarity(r);const u=mkUnit(pool[ids.length%pool.length],S.uid++);u.lv=50;u.evo=1;S.units.push(u);ids.push(u.id)}
  S.td.loadout=ids;S.team=ids.slice(0,4);S.td.wins=[1,1,1,1,1];save();showTab('defense')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
// start a match on map mi and place up to n units beside the path (slot 5 = Goldie if bank)
const match=(p,mi,n,bank)=>p.evaluate(([mi,n,bank])=>{if(T)tdEnd(true);closeModal();showTab('defense');tdStartMatch(mi);T.cash=99999;const P=tdPath(T.m);let k=0;
  for(let x=70;x<900;x+=64)for(let y=70;y<540;y+=64){if(k>=n)break;if(!tdCanPlace(T,x,y)){let near=false;for(const sg of P.segs)if(segDist(x,y,sg)<84)near=true;
    const si=bank&&k===0?T.slots.findIndex(s=>s.kind==='bank'):k%5;if(near&&si>=0&&typeof tdPlace(T,si,x,y)!=='string')k++}}return {placed:k,slots:T.slots.map(s=>s.kind)}},[mi,n,!!bank]);
const st=p=>p.evaluate(()=>typeof td3Stats==='function'?td3Stats():null);
const wait3d=(p,ms)=>p.waitForFunction(()=>{const s=td3Stats();return s&&s.active&&s.rendered>4},null,{timeout:ms||20000}).then(()=>true,()=>false);
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const variance=p=>p.evaluate(()=>{td3.renderer.render(td3.scene,td3.cam);const u=td3.canvas.toDataURL();return new Promise(ok=>{const i=new Image();i.onload=()=>{const k=document.createElement('canvas');k.width=160;k.height=100;const g=k.getContext('2d');g.drawImage(i,0,0,160,100);
  const d=g.getImageData(0,0,160,100).data;let s=0,s2=0,n=0;for(let q=0;q<d.length;q+=4){const v=(d[q]+d[q+1]+d[q+2])/3;s+=v;s2+=v*v;n++}ok(Math.round(s2/n-(s/n)**2))};i.src=u})});

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version, code, defaults ----------------
 const d=await p.evaluate(()=>({v:PATCH,n:PATCH_NAME,go:PATCH_GO,code:CODES.TOWER54,old:['HOLLOWGATE','TOWERUP','GO3D','BATTLE3D46','MONSTER52','PATH53'].every(k=>CODES[k]),
   three:!!window.THREE||[...document.scripts].some(s=>/three/.test(s.src)),def:S.set.td3d,themes:Object.keys(TD3_THEME),maps:TD_MAPS.map(m=>m.key)}));
 check(/^v\d+\.\d+/.test(d.v)&&d.n&&d.go&&d.go[0]&&d.go[1],`patch ${d.v} "${d.n}" set`);
 check(d.code&&d.code.gems===100&&d.code.tokens===150&&Object.keys(d.code).length===2&&d.old,'code TOWER54 is modest (100 gems, 150 tokens) and older codes are kept');
 check(!d.three&&d.def===false,'three.js is not loaded at startup and the 3D map is off by default');
 check(d.maps.every(k=>d.themes.includes(k)),'every Tower Defense map has a 3D theme ('+d.maps.join(', ')+')');
 // ---------------- a 2D match is unchanged while off ----------------
 let m=await match(p,0,6,true);await p.waitForTimeout(800);
 check(m.placed>=5&&await p.evaluate(()=>!td3&&!document.querySelector('canvas.td3c')),'with the 3D map off a match is plain 2D (no WebGL canvas)');
 const sim=await p.evaluate(()=>JSON.stringify({u:S.units.map(u=>[u.id,u.c,u.g.join(''),u.t,u.evo,u.lv]),loadout:S.td.loadout,team:S.team,set:Object.keys(S.set).filter(k=>k!=='td3d').sort()}));
 // ---------------- the 3D button ----------------
 await p.click('#td3B');check(await wait3d(p),'the 3D button switches the match to the 3D map');
 let s=await st(p);console.log('     stats',JSON.stringify(s));
 check(s.map==='moss'&&s.props>=10&&s.towers===m.placed,`the Mossy Hollow map is built (${s.props} pieces of scenery) and every placed unit is a 3D model (${s.towers} of ${m.placed})`);
 check(await p.evaluate(()=>{const c=document.querySelector('#tdwrap canvas.td3c'),t=document.getElementById('tdc');return !!c&&c.nextElementSibling===t&&getComputedStyle(c).pointerEvents==='none'&&+getComputedStyle(t).zIndex>0}),'the 3D canvas sits behind the 2D canvas and never takes taps');
 check(await p.evaluate(()=>document.getElementById('td3B').getAttribute('aria-pressed')==='true'&&S.set.td3d===true),'the button shows it is on and the setting is stored');
 // the 2D canvas is see-through where the ground is (no painted background on top of the 3D map)
 check(await p.evaluate(()=>{const c=document.getElementById('tdc'),g=c.getContext('2d');const s=c.width/TDW;const a=g.getImageData(Math.round(480*s),Math.round(20*s),1,1).data[3];return a===0}),'the 2D layer no longer paints the map background');
 // ground alignment: a point on the ground lands on the same pixel as in 2D
 const al=await p.evaluate(()=>{const T3=td3.T3,c=td3.cam,w=td3.W,h=td3.H;let worst=0;
   for(const [x,y] of [[0,0],[TDW,TDH],[480,300],[120,505],[900,60],[333,444]]){const v=new T3.Vector3(...td3W(x,y)).project(c);const px=(v.x+1)/2*w,py=(1-v.y)/2*h;worst=Math.max(worst,Math.abs(px-x*w/TDW),Math.abs(py-y*h/TDH))}
   return +worst.toFixed(3)});
 check(al<0.6,'ground points land on the same pixels as the 2D map (worst '+al+' px)');
 check(await variance(p)>200,'the 3D map renders (not blank)');
 // taps still work: place a unit by tapping, then select it
 const tap=await p.evaluate(()=>{const P=tdPath(T.m);for(let x=420;x<900;x+=17)for(let y=150;y<560;y+=17){if(!tdCanPlace(T,x,y)&&P.segs.some(sg=>segDist(x,y,sg)<70)&&!T.towers.some(t=>Math.hypot(t.x-x,t.y-y)<60))return [x,y]}return null});
 const box=await p.evaluate(()=>{const r=document.getElementById('tdc').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
 const n0=await p.evaluate(()=>T.towers.length);
 await p.keyboard.press('1');await p.mouse.click(box.x+tap[0]/960*box.w,box.y+tap[1]/600*box.h);await p.waitForTimeout(500);
 const n1=await p.evaluate(()=>T.towers.length);
 check(n1===n0+1,'tapping the 3D map places a unit where you tap');
 await p.mouse.click(box.x+tap[0]/960*box.w,box.y+tap[1]/600*box.h);await p.waitForTimeout(400);
 check(await p.evaluate(()=>!!tdSel&&T.towers.includes(tdSel)),'tapping a placed unit selects it');
 s=await st(p);check(s.towers===n1,'the new unit appears as a 3D model');
 check(await p.evaluate(()=>{const F=[...td3.tw.values()].find(F=>F.bank);return !!F&&F.n>5}),'Goldie the banker is a 3D treasure chest');
 // the scenery steps aside where a unit stands
 check(await p.evaluate(()=>td3.props.every(pr=>!pr.g.visible||!T.towers.some(t=>Math.hypot(t.x-pr.x,t.y-pr.y)<34))),'no scenery stands on a placed unit');
 // a wave: monsters walk, units attack, hits flash, deaths fall
 await p.evaluate(()=>{T.wave=6;tdStartWave(T);T.speed=2});
 const seen=await p.evaluate(()=>new Promise(ok=>{const o={en:0,att:0,flash:0,dying:0,turn:0,moved:0,maxd:0};const t0=performance.now();let pos=new Map();
   const iv=setInterval(()=>{for(const e of T.en)if(!e._tk){e._tk=1;e.max*=400;e.hp=e.max}const s=td3Stats();if(!s)return;o.en=Math.max(o.en,s.en);if(s.poses.includes('attack'))o.att=1;if(s.dying)o.dying=1;
     for(const [e,F] of td3.en){o.maxd=Math.max(o.maxd,e.d|0);if(F.flash>0)o.flash=1;if(Math.abs(F.yaw-Math.PI/2)>.3)o.turn=1;const q=pos.get(e);if(q&&Math.hypot(q[0]-F.g.position.x,q[1]-F.g.position.z)>3)o.moved=1;pos.set(e,[F.g.position.x,F.g.position.z])}
     if((o.en&&o.att&&o.flash&&o.dying&&o.turn&&o.moved)||performance.now()-t0>25000){clearInterval(iv);ok(o)}},120)}));
 console.log('     wave',JSON.stringify(seen));
 check(seen.en>0&&seen.moved,'enemies are 3D monsters walking the road ('+seen.en+' at once)');
 check(seen.turn,'monsters turn to follow the road');
 check(seen.att,'placed heroes play their attack');
 check(seen.flash,'monsters flash when hit');
 check(seen.dying,'beaten monsters fall');
 // every enemy on the field is drawn once: either a 3D model or (over the cap) its 2D art
 const crowd=await p.evaluate(()=>{for(let i=0;i<45;i++){const e=tdSpawn(T,'normal',5);e.max=e.hp=1e15;e.d=60+i*14;const q=tdPos(tdPath(T.m),e.d);e.x=q[0];e.y=q[1]}
   return new Promise(ok=>setTimeout(()=>{const live=T.en.filter(e=>e.alive&&e.x>=-60);ok({n:live.length,in3d:live.filter(e=>td3Has(e)).length,max:TD3_MAXM,meshes:td3Stats().meshes,ms:td3Stats().avgMs})},2500))});
 console.log('     crowd',JSON.stringify(crowd));
 check(crowd.n>crowd.max&&crowd.in3d===crowd.max,`a crowd of ${crowd.n} enemies: ${crowd.in3d} in 3D (the cap is ${crowd.max}), the rest drawn in 2D`);
 check(crowd.ms<120,'render time stays reasonable even in the software renderer ('+crowd.ms+' ms)');
 await p.evaluate(()=>{for(const e of T.en)e.alive=false});await p.waitForTimeout(800);
 // selling a unit removes its model
 const sold=await p.evaluate(()=>new Promise(ok=>{const tw=T.towers[T.towers.length-1],id=tw.id;tdSell(T,tw);setTimeout(()=>ok({gone:!td3.tw.has(id),n:td3.tw.size,t:T.towers.length}),400)}));
 check(sold.gone&&sold.n===sold.t,'selling a unit removes its 3D model');
 await p.screenshot({path:shot('td3d_desktop.png')});
 // ---------------- every map ----------------
 const mapKeys=[];
 for(const mi of [1,2,3,4]){await match(p,mi,4,false);await p.evaluate(()=>{tdStartWave(T);T.speed=2});await p.waitForTimeout(2500);
   s=await st(p);mapKeys.push(s.map);const vv=await variance(p);
   check(s.active&&s.map===TD_KEY(mi)&&s.props>=8&&s.towers>=3&&vv>150,`${['','Frost Reach','Sunken Crypt','Throne of the Hollow','Void Gate'][mi]}: 3D map with ${s.props} pieces of scenery, ${s.towers} units, ${s.en} monsters (variance ${vv})`);
   await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:shot('td3d_map'+mi+'.png')})}
 // ---------------- a monster that cannot be built: drawn in 2D, no page error ----------------
 const fb=await p.evaluate(()=>new Promise(ok=>{window.__mk=makeMonster3D;window.makeMonster3D=()=>{throw new Error('test: no model')};td3.pool.clear();td3.poolN=0;
   for(const [e,F] of td3.en){td3.scene.remove(F.g)}td3.en.clear();T.wave=3;tdStartWave(T);
   // wait until monsters are on the road (spawns are staggered, so a fixed wait was flaky on a busy machine), at most 8 s
   const t0=Date.now();const look=()=>{const live=T.en.filter(e=>e.alive&&e.x>=-60);if((live.length&&Date.now()-t0>=2500&&td3.noMon)||Date.now()-t0>8000){const r={n:live.length,in3d:live.filter(e=>td3Has(e)).length,noMon:!!td3.noMon,active:td3Active()};window.makeMonster3D=window.__mk;td3.noMon=0;ok(r)}else setTimeout(look,250)};setTimeout(look,250)}));
 check(fb.active&&fb.noMon&&fb.in3d===0&&fb.n>0,'a monster that cannot be built is drawn in 2D and the 3D map keeps running');
 // ---------------- switching off ----------------
 await p.click('#td3B');await p.waitForTimeout(400);
 check(await p.evaluate(()=>!td3&&!document.querySelector('canvas.td3c')&&S.set.td3d===false),'switching off goes back to the 2D map');
 check(await p.evaluate(()=>{const c=document.getElementById('tdc'),g=c.getContext('2d');const s=c.width/TDW;return g.getImageData(Math.round(480*s),Math.round(20*s),1,1).data[3]===255}),'and the 2D map background is painted again');
 // Settings switch
 await p.evaluate(()=>{if(T)tdEnd(true);closeModal();openSettings()});await p.waitForTimeout(300);
 check(await p.evaluate(()=>!!document.getElementById('setTd3d')&&!document.getElementById('setTd3d').checked),'Settings has a 3D Tower Defense map switch (off)');
 await p.click('#setTd3d');check(await p.evaluate(()=>S.set.td3d===true),'the Settings switch turns the 3D map on');
 await p.evaluate(()=>closeModal());
 await match(p,0,3,false);check(await wait3d(p),'with the setting on, a new match opens in 3D');
 const after=await p.evaluate(()=>JSON.stringify({u:S.units.map(u=>[u.id,u.c,u.g.join(''),u.t,u.evo,u.lv]),loadout:S.td.loadout,team:S.team,set:Object.keys(S.set).filter(k=>k!=='td3d').sort()}));
 check(after===sim,'playing on the 3D map changes nothing in the heroes, loadout or settings but the 3D map setting');
 // reload keeps the setting
 await p.evaluate(()=>{if(T)tdEnd(true);save()});await p.reload();await p.waitForTimeout(1300);
 check(await p.evaluate(()=>S.set.td3d===true&&!td3),'the setting survives a reload and three.js still waits until a match');
 // the patch notes button (only while this version's button points at the 3D map)
 if(await p.evaluate(()=>PATCH_GO[2]==='td3d')){await p.evaluate(()=>{closeModal();setTd3d(false);patchNotes(true)});await p.waitForTimeout(300);
   await p.screenshot({path:shot('td3d_patch.png')});await p.click('#pnGo');await p.waitForTimeout(300);
   check(await p.evaluate(()=>tab==='defense'&&S.set.td3d===true),'the patch notes button opens Defense with the 3D map on')}
 await ctx.close();
 // ---------------- phone ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await match(p,2,6,true);await p.click('#td3B');check(await wait3d(p),'iPhone 13: the 3D map runs');
 await p.evaluate(()=>{tdStartWave(T);T.speed=2});await p.waitForTimeout(3500);
 s=await st(p);check(s.towers>=5&&s.cw>300,'iPhone 13: units in 3D on a full-width map ('+s.cw+'x'+s.ch+')');
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 check(await p.evaluate(()=>{const r=document.getElementById('td3B').getBoundingClientRect();return r.width>30&&r.right<=innerWidth}),'iPhone 13: the 3D button fits on the match bar');
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(200);await p.screenshot({path:shot('td3d_phone.png')});
 await p.evaluate(()=>{tdPause();patchNotes(true)});await p.waitForTimeout(300);check(await over(p)<=0,'iPhone 13: patch notes fit');await p.screenshot({path:shot('td3d_phone_notes.png')});
 await ctx.close();
 // ---------------- CDN blocked: stays 2D ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await match(p,0,3,false);await p.click('#td3B');await p.waitForTimeout(2500);
 await p.evaluate(()=>{tdStartWave(T)});await p.waitForTimeout(1200);
 check(await p.evaluate(()=>!td3&&td3Fail==='load'&&!!T&&T.phase==='wave'&&!document.querySelector('canvas.td3c')),'CDN blocked: the match stays in 2D and keeps playing');
 await ctx.close();
 // ---------------- old, odd and junk saves; the previous release ----------------
 const sv={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v5.3',set:{b3d:true,cut:true}};
 for(const [lab,extra,want] of [['a v5.3 save',{},false],['a save with the 3D map on',{td3d:true},true],['a save with a junk setting',{td3d:'yes'},false]]){
   const sv1=JSON.parse(JSON.stringify(sv));Object.assign(sv1.set,extra);
   ctx=await b.newContext({viewport:{width:1000,height:800}});const e0=errs.length;
   p=await open(ctx,U+'/site/','old',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv1))})}`});
   const r=await p.evaluate(()=>({gold:S.gold,gems:S.gems,u:S.units.length,g:S.units[0].g.length,td3d:S.set.td3d,b3d:S.set.b3d}));
   check(r.gold>=1234&&r.gems>=5678&&r.u===1&&r.g===5&&r.td3d===want&&r.b3d===true&&errs.length===e0,`${lab}: progress kept, 3D map ${want?'on':'off'}`);
   await ctx.close()}
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const e0=errs.length;
   const sv2=JSON.parse(JSON.stringify(sv));Object.assign(sv2,{gold:999,gems:4321,patch:'v9.9'});sv2.set.td3d=true;
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv2))})}`});
   let r=await p.evaluate(()=>{S.gold+=10;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===e0&&r.u===1&&r.gold>=1009,'the previous release opens a save with the 3D map setting without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1300);
   r=await p.evaluate(()=>({gold:S.gold,u:S.units.length}));check(r.gold>=1009&&r.u===1,'back on the new release everything is still there');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await match(p,0,3,false);await p.click('#td3B');check(await wait3d(p),'Claude-link build: the 3D map runs');await ctx.close();
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function td3Frame')&&cl.includes('TOWER54'),'Claude-link complete document has the 3D map');
 check(cg.includes('function td3Frame')&&cg.includes('TOWER54'),'CrazyGames build has the 3D map');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL td3d: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
function TD_KEY(mi){return ['moss','frost','crypt','throne','void'][mi]}
