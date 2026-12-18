// v5.2 Monsters in 3D (dev/src/monster3d.js): the 3D battle view's enemies are real low-poly 3D monsters built in code.
// Checks: version and code, three.js stays lazy, every monster kind the 2D art draws has a 3D body, every kind in
// every look (plain, Elite, Shiny, boss, Final/World boss) builds within the mesh budget, animates, attacks, flashes and
// renders (a gallery screenshot), unknown kinds still build; in a real battle every enemy is a 3D monster lined up with
// its 2D sprite, attack poses come from the fight, hits flash, deaths fall, every kind on the field at once, models are
// reused on a restart and freed when gone, frame time and mesh budget, the World Boss, the Arena still uses 3D heroes,
// a monster that fails to build falls back to the painted card (recorded, no page error), 2D is unchanged, phone and
// desktop fit with screenshots, old saves, the previous release, the patch notes button, Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8823;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seedTeam=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c,evo)=>({id,c,lv:40,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:evo||0,aw:0,lock:0});
  const pick=r=>CH.findIndex(c=>c.r===r&&!c.td);S.units=[mk(1,pick(2)),mk(2,pick(4)),mk(3,pick(6)),mk(4,pick(9),1)];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;save();closeModal();showTab('battle');startBattle()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seedTeam);return p}
const st=p=>p.evaluate(()=>b3Stats());
const wait3d=(p,ms)=>p.waitForFunction(()=>{const s=b3Stats();return s&&s.rendered>5&&s.shown>0},null,{timeout:ms||15000}).then(()=>true,()=>false);
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const canvasVar=p=>p.evaluate(()=>{const c=document.querySelector('#field canvas.b3dc');if(!c)return -1;b3.renderer.render(b3.scene,b3.cam);const u=c.toDataURL();return new Promise(ok=>{const i=new Image();i.onload=()=>{const k=document.createElement('canvas');k.width=160;k.height=120;const g=k.getContext('2d');g.drawImage(i,0,0,160,120);
  const d=g.getImageData(0,0,160,120).data;let s=0,s2=0,n=0;for(let q=0;q<d.length;q+=4){if(d[q+3]<10)continue;const v=(d[q]+d[q+1]+d[q+2])/3;s+=v;s2+=v*v;n++}ok(n<50?0:Math.round(s2/n-(s/n)**2))};i.src=u})});
// put a chosen line-up of monsters on the field (2D and 3D), unkillable and harmless
const lineup=async(p,list)=>{await p.waitForFunction(()=>B&&B.phase==='fight'&&B.en.some(e=>e.alive),null,{timeout:15000}).catch(()=>{});return p.evaluate(list=>{if(B.phase!=='fight'){B.rest=0;nextWaveUI()}/* v5.7: under load the wave could clear between the wait and this swap, and the next wave then replaced the lineup */B.en=list.map((o,i)=>mkEnemy(Object.assign({el:'fire',name:o.kind,hue:(i*67+20)%360,lvl:5,max:1e15,d:0,sp:2,boss:0},o,o.boss?{mech:Object.keys(MECH)[0],mt:0}:{})));buildEnemies();return B.en.length},list)};

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version, code, coverage ----------------
 const d=await p.evaluate(()=>{const arts=[...monsterSVG.toString().matchAll(/case'([a-z]+)'/g)].map(m=>m[1]);
   return {v:PATCH,n:PATCH_NAME,go:PATCH_GO,code:CODES.MONSTER52,old:['HOLLOWGATE','GO3D','BATTLE3D46','SAFE51','QUICK50'].every(k=>CODES[k]),
     three:!!window.THREE||[...document.scripts].some(s=>/three/.test(s.src)),kinds:MON3D_KINDS,arts,def:S.set.b3d}});
 check(/^v\d+\.\d+/.test(d.v)&&d.n&&d.go&&d.go[0]&&d.go[1],`patch ${d.v} "${d.n}" set`);
 check(d.code&&d.code.gems===100&&d.code.dice===2&&Object.keys(d.code).length===2&&d.old,'code MONSTER52 is modest (100 gems, 2 Stat Dice) and older codes are kept');
 check(!d.three&&d.def===false,'three.js is not loaded at startup and 3D battles are still off by default');
 const missing=d.arts.filter(k=>!d.kinds.includes(k));
 check(d.arts.length>=19&&missing.length===0,`every monster kind the 2D art draws has a 3D body (${d.arts.length} kinds${missing.length?', missing '+missing.join(','):''})`);
 // ---------------- the models on their own: every kind in every look ----------------
 const gal=await p.evaluate(async()=>{const T3=await loadThree();const K=MON3D_KINDS.concat(['notakind']);
   const looks=[{},{elite:true},{shiny:true},{boss:1},{boss:2}];
   const W=1200,H=920,r=new T3.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);r.setClearColor(0x2a2440);
   const cv=r.domElement;cv.id='mgal';cv.style.cssText='position:fixed;left:0;top:0;z-index:99999';document.body.appendChild(cv);
   const scene=new T3.Scene();scene.add(new T3.HemisphereLight(0xffffff,0x3a3a60,.5));const key=new T3.DirectionalLight(0xfff2e2,.62);key.position.set(.45,.8,1);scene.add(key);
   const cols=10,rows=Math.ceil(K.length/cols)*2;const cam=new T3.OrthographicCamera(0,cols*3,0,-rows*3.1,-100,100);cam.position.z=50;
   const out=[];let i=0,maxM=0,bad=[];
   for(const k of K)for(const lk of looks){let m;
     try{m=makeMonster3D(T3,Object.assign({kind:k,hue:(i*37)%360},lk))}catch(e){bad.push(k+' '+JSON.stringify(lk)+': '+e.message);i++;continue}
     try{for(let s=0;s<30;s++)m.update(s*.05,.05,0);m.pose('attack',1.5);for(let s=0;s<30;s++)m.update(1.5+s*.05,.05,0);m.pose('victory',3);m.update(3.4,.05,0);m.flash(1);m.flash(0);m.update(4,.05,1)}catch(e){bad.push(k+' motion: '+e.message)}
     maxM=Math.max(maxM,m.meshes());
     if(!(m.ht>0&&m.wd>0&&isFinite(m.ht)&&isFinite(m.wd)))bad.push(k+' size '+m.ht+'x'+m.wd);
     if(m.meshes()>120)bad.push(k+' '+m.meshes()+' meshes');
     // the gallery shows the plain and the Final/World-boss look of each kind
     if(!lk.elite&&!lk.shiny&&lk.boss!==1){const j=out.length;const g=new T3.Group();g.add(m.fig);g.scale.setScalar(2.3/Math.max(m.ht,m.wd*.9));g.rotation.set(.16,-.62,0);
       g.position.set((j%cols)*3+1.5,-Math.floor(j/cols)*3.1-2.8,0);m.update(0,0,0);scene.add(g);out.push(k)}
     i++}
   r.render(scene,cam);
   const k2=document.createElement('canvas');k2.width=120;k2.height=92;const g2=k2.getContext('2d');g2.drawImage(cv,0,0,120,92);const dd=g2.getImageData(0,0,120,92).data;let s=0,s2=0,n=dd.length/4;for(let q=0;q<dd.length;q+=4){const v=(dd[q]+dd[q+1]+dd[q+2])/3;s+=v;s2+=v*v}
   return {n:i,shown:out.length,maxM,bad,variance:Math.round(s2/n-(s/n)**2),known:makeMonster3D(T3,{kind:'notakind',hue:10}).info.known}});
 check(gal.bad.length===0,`every kind builds in every look and animates (${gal.n} models${gal.bad.length?': '+gal.bad.slice(0,4).join('; '):''})`);
 check(gal.maxM<=120,'mesh budget: at most '+gal.maxM+' meshes per monster (budget 120)');
 check(gal.variance>300,'the monster gallery renders (variance '+gal.variance+')');
 check(gal.known===false,'an unknown monster kind still gets a simple 3D body');
 await p.screenshot({path:shot('monsters3d_gallery.png')});
 await p.evaluate(()=>{const c=document.getElementById('mgal');if(c)c.remove()});
 // ---------------- in a real battle ----------------
 const sim=await p.evaluate(()=>JSON.stringify({u:S.units.map(u=>[u.id,u.c,u.g.join(''),u.t,u.evo]),team:S.team,gold:S.gold>0}));
 await p.click('#b3Btn');check(await wait3d(p),'the 3D button switches the battle to 3D');
 await p.waitForTimeout(700);let s=await st(p);console.log('     stats',JSON.stringify(s));
 check(s.en>0&&s.mons===s.en&&s.cards===0,`every campaign enemy is a 3D monster (${s.mons} of ${s.en})`);
 check(await canvasVar(p)>800,'the 3D battle canvas is not blank');
 const lined=[];for(let k=0;k<8;k++){const m=await p.evaluate(()=>{const fr=document.querySelector('#field').getBoundingClientRect();return b3.en.map((F,i)=>{if(!ER[i]||!ER[i].spr)return true;const r=ER[i].spr.getBoundingClientRect();return Math.abs(F.x-(r.left-fr.left+r.width/2))<2})});m.forEach((v,i)=>lined[i]=lined[i]||v);await p.waitForTimeout(150)}
 check(lined.length>0&&lined.every(Boolean),'every monster stands where its 2D sprite is');
 await p.screenshot({path:shot('monsters3d_desktop.png')});
 // attacks come from the fight
 await p.evaluate(()=>{S.speed=2;if(B.phase!=='fight'||!B.en.some(e=>e.alive)){B.rest=0;nextWaveUI()}B.en.forEach(e=>{e.max=e.hp=1e15})});// v5.5: under load the team could clear the wave first (heroes in victory, no monster left to attack), so start the next wave
 const seen=await p.evaluate(()=>new Promise(ok=>{const got=new Set();const t0=Date.now();const iv=setInterval(()=>{b3.en.forEach(F=>F.kind==='mon'&&got.add(F.h.stateName()));if(got.has('attack')||Date.now()-t0>15000){clearInterval(iv);ok([...got])}},40)}));// v5.3: up to 15 s (was a fixed 5 s, too short when the full suite loads the machine)
 check(seen.includes('attack'),'monsters play their attack during the fight ('+seen.join(',')+')');
 await p.waitForFunction(()=>B&&B.phase==='fight'&&B.en.some(e=>e.alive),null,{timeout:15000}).catch(()=>{});
 const fl=await p.evaluate(()=>{b3Layout();const i=B.en.findIndex((e,j)=>e.alive&&b3.en[j]&&b3.en[j].on);// v5.4: pick a monster that is laid out on the field (a newly spawned one may not be yet)
   if(i<0)return null;const F=b3.en[i];anim(ER[i],'hit',220);const f0=F.flash>0&&F.kick>0;b3dFrame(.016);
   let lit=false;F.h.fig.traverse(o=>{if(o.material&&o.material.emissive&&o.material.emissive.r>.2)lit=true});return f0&&lit});
 check(fl===true,'a hit flashes the monster');
 // every kind on the field at once (two line-ups), in every look
 const K=await p.evaluate(()=>MON3D_KINDS);let allOk=true,worst=0;
 for(let g=0;g<K.length;g+=5){const list=K.slice(g,g+5).map((k,i)=>({kind:k,elite:i===1,shiny:i===2,boss:i===3?1:i===4?2:0}));
   await lineup(p,list);await p.waitForTimeout(700);s=await st(p);if(!(s.mons===list.length&&s.shown>=s.al+list.length&&s.cards===0)){allOk=false;console.log('     lineup',g,JSON.stringify(s))}
   worst=Math.max(worst,s.meshes);if(g===10)await p.screenshot({path:shot('monsters3d_lineup.png')})}
 check(allOk,'every monster kind stands on the field in 3D, with Elite, Shiny and boss looks');
 check(worst<2000,'mesh budget for the whole field: '+worst+' meshes at most (budget 2000)');
 // death and revive
 await p.evaluate(()=>{window.__ph=B.phase;B.phase='hold';const e=B.en[0];e.hp=0;e.alive=false});await p.waitForTimeout(900);
 s=await st(p);check(s.dead[s.al]>.8,'a defeated monster falls ('+s.dead[s.al]+')');
 await p.evaluate(()=>{B.en[0].alive=true;B.en[0].hp=B.en[0].max;B.phase=window.__ph});
 // a restart reuses the monster models; a new stage frees the ones that are gone
 await p.evaluate(()=>startBattle());await p.waitForTimeout(600);
 const r1=await p.evaluate(()=>{const key=(e,i)=>[e.kind,e.hue,e.boss||0,e.elite?1:0,e.shiny?1:0,i].join('|');
   const k0=B.en.map(key),u0=b3.en.map(F=>F.h&&F.h.fig.uuid);b3dBuildEnemies();const same=b3.en.every((F,i)=>F.h&&F.h.fig.uuid===u0[i]);
   startBattle();const k1=B.en.map(key),u1=b3.en.map(F=>F.h&&F.h.fig.uuid);let match=0,kept=0;k1.forEach((k,i)=>{if(k===k0[i]){match++;if(u1[i]===u0[i])kept++}});
   return {same,match,kept,n:b3.mons.size,en:B.en.length}});
 check(r1.same&&r1.kept===r1.match&&r1.n===r1.en,`rebuilding the field reuses the monster models (${r1.kept} of ${r1.match} unchanged monsters kept after a restart)`);
 s=await st(p);check(s.monCached===s.mons,'monsters that left the field were freed ('+s.monCached+' cached for '+s.mons+' on the field)');
 // frame time
 await p.waitForTimeout(2500);s=await st(p);console.log('     stats',JSON.stringify(s));
 check(s.rendered>=40&&s.avgMs<45,`frame time ok: ${s.avgMs} ms per render on software rendering (budget 45)`);
 // World Boss in 3D
 const wb=await p.evaluate(()=>{try{startWB()}catch(e){return 'x'}return !!(B&&B.wb)});
 if(wb===true){await p.waitForTimeout(1000);s=await st(p);check(s.mons>=1&&s.shown>=s.al+1,'the World Boss is a 3D monster');await p.screenshot({path:shot('monsters3d_boss.png')});await p.evaluate(()=>wbEnd(true));await p.waitForTimeout(300)}
 else check(true,'(World Boss not open for this team)');
 // the Arena still uses 3D heroes, and monsters come back after
 const ar=await p.evaluate(()=>{const a=arState();a.used=0;startArena(0);return !!(B&&B.ar)});
 if(ar){await p.waitForTimeout(1200);s=await st(p);check(s.ghosts===s.en&&s.mons===0,'Arena opponents are still 3D heroes');await p.evaluate(()=>arLeave());await p.waitForTimeout(500);s=await st(p);check(s.mons>0&&s.ghosts===0,'leaving the Arena brings the 3D monsters back')}
 // a monster that fails to build falls back to the painted card
 const fb=await p.evaluate(()=>{window.__mk=makeMonster3D;window.makeMonster3D=()=>{throw new Error('test: no model')};b3.mons.forEach(F=>{b3.scene.remove(F.g)});b3.mons.clear();
   const n0=(window.ERRLOG||[]).length;buildEnemies();const r={cards:b3.en.filter(F=>F.kind==='card').length,en:b3.en.length};window.makeMonster3D=window.__mk;return r});
 await p.waitForTimeout(500);s=await st(p);
 check(fb.cards===fb.en&&fb.en>0&&s.shown>=s.al+1,'a monster that cannot be built shows as its painted card instead ('+fb.cards+')');
 await p.evaluate(()=>buildEnemies());await p.waitForTimeout(300);s=await st(p);check(s.mons===s.en,'and the next build uses 3D monsters again');
 // switching off: back to 2D, nothing in the save changed
 await p.click('#b3Btn');await p.waitForTimeout(300);
 check(await p.evaluate(()=>b3Stats()===null&&!document.querySelector('#field canvas')&&[...document.querySelectorAll('#field .ftr .spr img')].every(i=>getComputedStyle(i).visibility==='visible')),'switching 3D off brings back the 2D monsters');
 const after=await p.evaluate(()=>JSON.stringify({u:S.units.map(u=>[u.id,u.c,u.g.join(''),u.t,u.evo]),team:S.team,gold:S.gold>0}));
 check(after===sim,'watching 3D monsters changes nothing in the save');
 // the patch notes button (only while this version's button points at the 3D battle)
 if(PATCH_GO_IS_B3D(await p.evaluate(()=>PATCH_GO))){await p.evaluate(()=>{setB3d(false);patchNotes(true)});await p.waitForTimeout(300);
   await p.screenshot({path:shot('monsters3d_patch.png')});await p.click('#pnGo');check(await wait3d(p)&&await p.evaluate(()=>tab==='battle'&&S.set.b3d&&b3Stats().mons>0),'the patch notes button opens the battle in 3D with the new monsters')}
 await ctx.close();
 // ---------------- phone ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.click('#b3Btn');check(await wait3d(p),'iPhone 13: 3D battle runs');
 await lineup(p,[{kind:'wolf'},{kind:'golem',elite:true},{kind:'bat',shiny:true},{kind:'king',boss:1}]);await p.waitForTimeout(900);
 s=await st(p);check(s.mons===4&&s.shown>=s.al+4,'iPhone 13: four monsters in 3D');
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 await p.evaluate(()=>document.querySelector('#field').scrollIntoView({block:'center'}));await p.waitForTimeout(300);
 await p.screenshot({path:shot('monsters3d_phone.png')});
 await p.evaluate(()=>{patchNotes(true)});await p.waitForTimeout(300);check(await over(p)<=0,'iPhone 13: patch notes fit');await p.screenshot({path:shot('monsters3d_phone_notes.png')});
 await ctx.close();
 // ---------------- CDN blocked: still 2D ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.click('#b3Btn');await p.waitForTimeout(2500);
 check(await p.evaluate(()=>b3Stats()===null&&!!B&&[...document.querySelectorAll('#field .ftr .spr img')].every(i=>getComputedStyle(i).visibility==='visible')),'CDN blocked: the battle stays in 2D with the painted monsters');
 await ctx.close();
 // ---------------- old saves and the previous release ----------------
 const sv={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v5.1',set:{b3d:true,cut:true}};
 ctx=await b.newContext({viewport:{width:1000,height:800}});let n0=errs.length;
 p=await open(ctx,U+'/site/','oldsave',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv))})}`});
 let r=await p.evaluate(()=>({gold:S.gold,gems:S.gems,u:S.units.length,b3d:S.set.b3d}));
 check(r.gold>=1234&&r.gems>=5678&&r.u===1&&r.b3d===true&&errs.length===n0,'a v5.1 save with 3D on: progress kept');
 await p.evaluate(()=>closeModal());check(await wait3d(p)&&(await st(p)).mons>0,'and its battle opens with 3D monsters');
 await ctx.close();
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});n0=errs.length;
   const sv2=Object.assign({},sv,{gold:999,gems:4321,patch:'v9.9'});
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv2))})}`});
   r=await p.evaluate(()=>{S.gold+=10;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009,'the previous release opens the save without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1300);
   r=await p.evaluate(()=>({gold:S.gold,u:S.units.length}));check(r.gold>=1009&&r.u===1,'back on the new release everything is still there');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.click('#b3Btn');check(await wait3d(p)&&(await st(p)).mons>0,'Claude-link build: 3D monsters run');await ctx.close();
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function makeMonster3D')&&cl.includes('MONSTER52'),'Claude-link complete document has the 3D monsters');
 check(cg.includes('function makeMonster3D')&&cg.includes('MONSTER52'),'CrazyGames build has the 3D monsters');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL monsters3d: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
function PATCH_GO_IS_B3D(go){return !!go&&go[2]==='b3d'}
