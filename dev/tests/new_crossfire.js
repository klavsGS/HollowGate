// v7.3 Crossfire: flying and caster monsters on the Defense map lob a harmless shot at the nearest unit as they pass
// (tdui.js tdMsTick/tdMsFire/tdMsDraw, td3d.js td3MonShot with its own pool td3.p3m, proj3d.js kind 'glob').
// Checks: version and code; the kinds (casters their battle shot, flyers a glob, others nothing); display only (the match is
// unchanged, no Math.random); 2D shots in a real match (caster, flyer, throttle, hidden, stunned, paused, effects off, cap);
// every 2D kind draws; 3D shots on the 3D map (every kind, own pool and cap, the heroes' pool untouched, frame time);
// save unchanged and reload; patch notes; iPhone 13 fit with screenshots; CDN blocked; the previous release both ways;
// Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8879;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seed=()=>{S.welcomed=true;S.patch=PATCH;closeModal();S.set.cut=false;S.gems=5000;S.set.td3d=false;S.set.vfx=true;const ids=[];
  for(const role of ['striker','ranger','mage','vanguard','support']){const cid=CH.findIndex(c=>c.r===3&&c.role===role&&!c.ev&&!c.td);const u=mkUnit(cid>=0?cid:0,S.uid++);u.g=[4,4,4,4,4];u.t=TR[0].k;u.m=null;u.lv=20;S.units.push(u);ids.push(u.id)}
  S.td.loadout=ids;S.team=ids.slice(0,4);S.td.wins=[1,1,1,1,1];S.pet.act='';save();showTab('defense')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
// a match in a wave with one stunned unit (it never kills anything); one monster waits in the queue forever so the wave never ends
const STAGE=`if(T)tdEnd(true);closeModal();showTab('defense');tdStartMatch(0);T.cash=99999;T.autoNext=false;T.speed=1;
  let tw=null;for(let x=40;x<920&&!tw;x+=30)for(let y=40;y<560&&!tw;y+=30)if(!tdCanPlace(T,x,y)){const r=tdPlace(T,1,x,y);if(r&&r.id)tw=r}
  tdStartWave(T);T.q=[{t:'normal',tr:{},gap:1}];T.spawnT=1e9;T.en=[];tw.stun=T.t+9999;tdSel=null;window._tw=tw;tdMsReset();tdRender(0);`;
// a monster of a kind held still on the road next to the unit
const MON=(kind,o)=>`(()=>{const tw=window._tw,P=tdPath(T.m);let bd=1e9,bestD=0;for(let d=0;d<P.total;d+=5){const q=tdPos(P,d),dd=Math.hypot(q[0]-tw.x,q[1]-tw.y);if(dd<bd){bd=dd;bestD=d}}
  const e=tdSpawn(T,'normal',5,${JSON.stringify((o&&o.tr)||{})});e.kind='${kind}';e.d=bestD+(${(o&&o.off)||0});e.spd=0;e.hp=e.max=1e12;const q=tdPos(P,e.d);e.x=q[0];e.y=q[1];return {id:e.id,dist:Math.round(Math.hypot(e.x-tw.x,e.y-tw.y))}})()`;
const wait=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version and code ----------------
 let r=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.CROSS73,old:['HOLLOWGATE','TOWERUP','HATCH44','GUARD69','BOUNTY71','WATCH72'].every(k=>CODES[k])}));
 if(r.v==='v7.3')check(r.pn==='Crossfire'&&r.go&&r.go[0]&&r.go[1]==='defense','patch v7.3 "Crossfire" set, the button opens Defense');
 else check(/^v\d+\.\d+/.test(r.v)&&r.pn&&r.go&&r.go[0]&&r.go[1],`a later version is set (${r.v}); the v7.3 patch-notes checks run only while v7.3 is current`);
 check(r.code&&r.code.gems===100&&r.code.tokens===150&&Object.keys(r.code).length===2&&r.old,'code CROSS73 is modest (100 gems, 150 tokens) and older codes are kept');
 // ---------------- the kinds ----------------
 r=await p.evaluate(()=>{const o={};o.casters=[...BX_CASTER].map(k=>[k,tdMsKind({kind:k}),B3_ESHOT[k]]);o.fly=tdMsKind({kind:'imp',flying:true});o.flyCaster=tdMsKind({kind:'ghost',flying:true});o.none=['imp','spider','wolf','golem','knight','treant'].map(k=>tdMsKind({kind:k}));
   o.maps=TD_MAPS.map(m=>{const st=STAGES[m.st-1];return st.en.map(x=>x[1]).concat([st.boss[1]]).filter(k=>BX_CASTER.has(k)).join('/')});
   o.norand=!/random/.test(tdMsTick.toString()+tdMsFire.toString()+tdMsDraw.toString()+td3MonShot.toString()+tdMsReset.toString());return o});
 check(r.casters.every(x=>x[1]&&x[1]===x[2]),'every Bestiary caster shoots its battle shot on the map ('+r.casters.map(x=>x[0]+':'+x[1]).join(', ')+')');
 check(r.fly==='glob'&&r.flyCaster==='wisp','other flyers spit a glob; a flying caster keeps its own shot');
 check(r.none.every(x=>x===''),'walking monsters that are not casters hold their fire');
 console.log('     casters by map: '+r.maps.join(' | '));
 check(r.maps.filter(Boolean).length>=4,'most Defense maps have a caster in their waves');
 check(r.norand,'the shots use no Math.random');
 // ---------------- 2D: a caster next to a unit ----------------
 await p.evaluate(STAGE);
 r=await p.evaluate(MON('sprite'));
 check(r.dist<=TDMS_R_CHECK(),'the test sprite stands within reach of the unit ('+r.dist+')');
 const snap=`JSON.stringify({t:Math.round(T.t*0),hp:T.hp,cash:T.cash,leaks:T.leaks,en:T.en.map(e=>[e.id,e.hp,e.d,e.stun,e.slow,e.alive]),tw:T.towers.map(t=>[t.id,t.x,t.y,t.up,t.spent,t.stun]),pet:T.pet})`;
 const s0=await p.evaluate(snap);
 const got=await p.waitForFunction(()=>{const s=tdMsStats();return s&&s.n2>=1},null,{timeout:8000}).then(()=>true,()=>false);
 r=await p.evaluate(()=>({s:tdMsStats(),fx:tdFx.filter(f=>f.t==='ms').map(f=>f.k)}));
 check(got&&r.s.by.spark>=1&&r.s.last.d===2,'a sprite near a unit lobs a spark in 2D ('+JSON.stringify(r.s.by)+')');
 await p.waitForTimeout(150);await (await p.$('#tdwrap')).screenshot({path:shot('crossfire_2d_desk.png')});
 // throttled: one more shot takes about 3.4 s of match time
 r=await p.evaluate(async()=>{const n=tdMsStats().n2;await new Promise(r=>setTimeout(r,1800));return {a:n,b:tdMsStats().n2}});
 check(r.b===r.a,`one monster fires at most once every few seconds (${r.a} then ${r.b} after 1.8 s)`);
 r=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,2600));return tdMsStats().n2});
 check(r>=2,'and fires again later ('+r+')');
 const s1=await p.evaluate(snap);
 check(s0===s1,'display only: the match (HP, cash, leaks, monsters, units, events) is unchanged by the shots');if(s0!==s1)console.log('     before '+s0+'\n     after  '+s1);
 // paused: no new shots, shots in the air wait
 r=await p.evaluate(async()=>{T.paused=true;const n=tdMsStats().n2,ages=tdFx.filter(f=>f.t==='ms').map(f=>f.age).join();await new Promise(r=>setTimeout(r,4200));const o={a:n,b:tdMsStats().n2,ages,ages2:tdFx.filter(f=>f.t==='ms').map(f=>f.age).join()};T.paused=false;return o});
 check(r.a===r.b&&r.ages===r.ages2,'a paused match fires nothing and freezes the shots in the air');
 // effects off
 r=await p.evaluate(async()=>{S.set.vfx=false;const n=tdMsStats().n2;await new Promise(r=>setTimeout(r,4000));const o={a:n,b:tdMsStats().n2};S.set.vfx=true;return o});
 check(r.a===r.b,'with Battle effects off there are no monster shots');
 // a flyer spits a glob; a hidden one and a stunned one hold their fire
 await p.evaluate(STAGE);await p.evaluate(MON('imp',{tr:{flying:1}}));
 await p.waitForFunction(()=>tdMsStats().n2>=1,null,{timeout:8000}).catch(()=>{});
 r=await p.evaluate(()=>tdMsStats().by);
 check(r.glob>=1,'a flying imp spits a glob ('+JSON.stringify(r)+')');
 await p.evaluate(()=>{const f=tdFx.find(f=>f.t==='ms');if(f){f.fl=99;f.ttl=100;f.age=49.5}tdRender(0)});await p.waitForTimeout(100);
 await (await p.$('#tdwrap')).screenshot({path:shot('crossfire_glob_desk.png')});
 await p.evaluate(STAGE);await p.evaluate(MON('ghost',{tr:{hidden:1}}));await p.evaluate(()=>{const e=tdSpawn(T,'normal',5);e.kind='ghost';const h=T.en[0];e.d=h.d+4;e.spd=0;e.hp=e.max=1e12;e.stun=T.t+9999});
 r=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,4000));return tdMsStats().n2});
 check(r===0,'hidden and stunned monsters hold their fire');
 // a monster far from every unit holds its fire
 await p.evaluate(STAGE);await p.evaluate(()=>{const e=tdSpawn(T,'normal',5);e.kind='ghost';e.spd=0;e.hp=e.max=1e12;const P=tdPath(T.m);let bd=0,bestD=0;for(let d=0;d<P.total;d+=5){const q=tdPos(P,d),dd=Math.hypot(q[0]-window._tw.x,q[1]-window._tw.y);if(dd>bd){bd=dd;bestD=d}}e.d=bestD;window._far=Math.round(bd)});
 r=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,3500));return {n:tdMsStats().n2,far:window._far}});
 check(r.n===0,`a caster far from the units (${r.far}) holds its fire`);
 // the 2D cap
 await p.evaluate(STAGE);
 r=await p.evaluate(async()=>{for(let i=0;i<30;i++){const e=tdSpawn(T,'normal',5);e.kind='ghost';const P=tdPath(T.m);let bd=1e9,bestD=0;for(let d=0;d<P.total;d+=5){const q=tdPos(P,d),dd=Math.hypot(q[0]-window._tw.x,q[1]-window._tw.y);if(dd<bd){bd=dd;bestD=d}}e.d=bestD+(i%5)*3;e.spd=0;e.hp=e.max=1e12}
   let peak=0;for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,60));peak=Math.max(peak,tdMsStats().live2)}return {peak,s:tdMsStats()}});
 check(r.peak>0&&r.peak<=TDMS_MAX_CHECK(),`30 casters: at most ${10} shots in the air in 2D (peak ${r.peak}, ${r.s.n2} fired, ${r.s.skip} skipped)`);
 // every 2D kind draws something
 r=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=120;c.height=80;const x=c.getContext('2d'),out={};
   for(const k of ['glob','hex','wisp','bolt','spark']){x.clearRect(0,0,120,80);const f={t:'ms',k,x:10,y:40,x2:110,y2:40,col:'#7a3cff',fl:1,ttl:1.2,age:.5,arc:0,wob:0,r:5};tdMsDraw(x,f);x.globalAlpha=1;
     const d=x.getImageData(0,0,120,80).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)n++;out[k]=n}
   const f={t:'ms',k:'glob',x:10,y:40,x2:60,y2:40,col:'#7a3cff',fl:.5,ttl:.7,age:.6,arc:0,wob:0,r:5};x.clearRect(0,0,120,80);tdMsDraw(x,f);x.globalAlpha=1;const d=x.getImageData(0,0,120,80).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>20)n++;out.puff=n;return out});
 check(Object.values(r).every(n=>n>8),'every 2D shot kind and the landing puff draw ('+JSON.stringify(r)+')');
 // ---------------- 3D map ----------------
 await p.evaluate(STAGE);await p.evaluate(()=>setTd3d(true));
 const on3=await p.waitForFunction(()=>{const s=td3Stats();return s&&s.active},null,{timeout:20000}).then(()=>true,()=>false);
 check(on3,'the 3D map starts');
 if(on3){
   await p.evaluate(MON('king'));
   const g3=await p.waitForFunction(()=>{const s=tdMsStats();return s&&s.n3>=1},null,{timeout:10000}).then(()=>true,()=>false);
   r=await p.evaluate(()=>({s:tdMsStats(),pm:td3Stats().pm,p3:td3Stats().p3}));
   check(g3&&r.s.by.hex>=1&&r.pm.shot>=1&&r.s.n2===0,'on the 3D map the Hollow King\'s hex flies as a real 3D shot, not a 2D one ('+JSON.stringify(r.pm.byKind)+')');
   check(r.p3.shot===0,'the heroes\' shot pool is untouched (their shots and cap as before)');
   r=await p.evaluate(()=>{const e=T.en[0],tw=window._tw,o={};const h0=td3.p3.shot;for(const k of ['glob','hex','wisp','bolt','spark'])o[k]=td3MonShot(e,tw,k,'#7a3cff');
     let n=0;for(let i=0;i<20;i++)if(td3MonShot(e,tw,'glob','#7a3cff'))n++;o.capped=td3Stats().pm.live;o.n=n;o.max=TDMS_MAX3;o.heroes=td3.p3.shot-h0;return o});
   check(['glob','hex','wisp','bolt','spark'].every(k=>r[k]===true),'every shot kind flies in 3D');
   check(r.capped<=r.max&&r.n<20,`the monsters' 3D pool is capped (${r.capped} of ${r.max} in flight)`);
   check(r.heroes===0,'and the heroes\' pool did not change');
   r=await p.evaluate(()=>{const s=td3Stats();return {w:s.pm.live,pose:[...td3.en.values()][0]&&[...td3.en.values()][0].h.stateName()}});
   await p.waitForTimeout(80);await (await p.$('#tdwrap')).screenshot({path:shot('crossfire_3d_desk.png')});
   // over the pool, a shot falls back to 2D
   r=await p.evaluate(async()=>{for(let i=0;i<20;i++)td3MonShot(T.en[0],window._tw,'glob','#fff');const n2=tdMsStats().n2;tdMsFire(T.en[0],window._tw,'hex');return {a:n2,b:tdMsStats().n2}});
   check(r.b===r.a+1,'with the 3D pool full a shot flies in 2D instead');
   r=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,2500));const s=td3Stats();return {ms:s.avgMs,landed:s.pm.landed,imp:s.pm.byKind.imp||0,live:s.pm.live}});
   check(r.landed>0&&r.imp>0,`3D shots land with a flash (${r.landed})`);
   check(r.ms<60,`the 3D map keeps its frame time (${r.ms} ms)`);
   // a new match clears the pool
   r=await p.evaluate(async()=>{for(let i=0;i<5;i++)td3MonShot(T.en[0],window._tw,'wisp','#fff');tdEnd(true);closeModal();showTab('defense');tdStartMatch(0);await new Promise(r=>setTimeout(r,400));const s=td3Stats();return s?s.pm.live:-1});
   check(r===0,'a new match starts with no monster shots in the air');
 }
 await p.evaluate(()=>{setTd3d(false);if(T)tdEnd(true);closeModal()});
 // a real match plays as before with shots flying
 r=await p.evaluate(async()=>{showTab('defense');tdStartMatch(1);T.cash=99999;T.speed=2;const P=tdPath(T.m),q=tdPos(P,260),sp=[];
   for(let x=20;x<940;x+=12)for(let y=20;y<580;y+=12)if(!tdCanPlace(T,x,y)){const d=Math.hypot(x-q[0],y-q[1]);if(d>40&&d<110)sp.push([d,x,y])}sp.sort((a,b)=>a[0]-b[0]);
   const si=T.slots.findIndex(sl=>sl.role==='support'),sj=T.slots.findIndex(sl=>sl.role==='striker');let n=0;for(const [d,x,y] of sp){if(n>=2)break;if(tdCanPlace(T,x,y))continue;if(tdPlace(T,n?sj:si,x,y))n++}
   T.wave=7;tdStartWave(T);await new Promise(r=>setTimeout(r,9000));const o={ph:T.phase,w:T.wave,units:T.towers.length,s:tdMsStats()};tdEnd(true);closeModal();return o});
 console.log('     real match on Frost Reach: '+JSON.stringify(r));
 check(r.ph!=null&&r.s&&r.s.n2+r.s.n3>0,'a real match on Frost Reach plays with Ice Wraiths firing ('+(r.s?r.s.n2+r.s.n3:0)+' monster shots)');
 // ---------------- save ----------------
 const before=await p.evaluate(()=>JSON.stringify(Object.keys(S).sort()));
 r=await p.evaluate(()=>{save();return {k:JSON.stringify(Object.keys(S).sort()),has:/crossfire|tdMS/i.test(JSON.stringify(S))}});
 check(r.k===before&&!r.has,'no new save fields');
 await p.reload();await p.waitForTimeout(1500);
 r=await p.evaluate(()=>({lo:S.td.loadout.length,u:S.units.length}));
 check(r.lo===5&&r.u>=5,'after a reload the loadout and heroes are kept');
 if((await p.evaluate(()=>PATCH))==='v7.3'){
   r=await p.evaluate(()=>{closeModal();S.patch='v7.2';patchNotes(true);const t=$('#modal').textContent;$('#pnGo').click();return {t,tab,modal:$('#modal').hidden}});
   check(r.t.includes('Crossfire')&&r.t.includes('CROSS73')&&r.tab==='defense'&&r.modal,'patch notes show v7.3 and the button opens Defense');
 }
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(STAGE);await p.evaluate(MON('ghost'));
 const gp=await p.waitForFunction(()=>tdMsStats().n2>=1,null,{timeout:8000}).then(()=>true,()=>false);
 check(gp,'iPhone 13: a ghost sends a wisp');
 await p.evaluate(()=>{const f=tdFx.find(f=>f.t==='ms');if(f){f.fl=99;f.ttl=100;f.age=49.5}});await p.waitForTimeout(120);
 check(await over(p)<=0,'iPhone 13: the match fits ('+(await over(p))+'px over)');
 await p.evaluate(()=>document.querySelector('#tdwrap').scrollIntoView({block:'center'}));await p.screenshot({path:shot('crossfire_phone.png')});
 r=await p.evaluate(()=>{closeModal();S.patch='v7.2';patchNotes(true);return 0});await p.waitForTimeout(200);
 check(await over(p)<=0,'iPhone 13: the patch notes fit');await p.screenshot({path:shot('crossfire_notes_phone.png')});
 await p.evaluate(()=>closeModal());
 await p.evaluate(()=>setTd3d(true));
 const on3p=await p.waitForFunction(()=>{const s=td3Stats();return s&&s.active},null,{timeout:20000}).then(()=>true,()=>false);
 if(on3p){await p.evaluate(()=>{tdMsReset()});const g=await p.waitForFunction(()=>tdMsStats().n3>=1,null,{timeout:10000}).then(()=>true,()=>false);
   check(g,'iPhone 13: the 3D map fires 3D monster shots');await p.waitForTimeout(100);await p.screenshot({path:shot('crossfire_3d_phone.png')})}
 else check(false,'iPhone 13: the 3D map starts');
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.evaluate(()=>{setTd3d(true)});await p.evaluate(STAGE);await p.evaluate(MON('ghost'));
 const gb=await p.waitForFunction(()=>tdMsStats().n2>=1,null,{timeout:9000}).then(()=>true,()=>false);
 check(gb,'CDN blocked: the shots fly in 2D');
 await p.evaluate(()=>{setTd3d(false);if(T)tdEnd(true);closeModal()});
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:5,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1,2],uid:3,welcomed:true,patch:'v7.2',
     reach:{0:6},stage:6,wave:3,items:{dice:4,egg:2},pet:{own:{shell:4,ember:1,wyrm:2},act:'wyrm',hatched:5,pity:3,day:'',bought:0,free:1},td:{loadout:[1,2],tokens:77,wins:[1,0,0,0,0]},bxb:['s1a'],set:{b3d:false,p3d:true,td3d:false,vfx:true}};
   p=await open(ctx,U+'/site/','new',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   r=await p.evaluate(()=>{closeModal();showTab('defense');tdStartMatch(0);const o={pet:T&&T.pet&&T.pet.k,ok:typeof tdMsTick==='function'};tdEnd(true);closeModal();save();return Object.assign(o,{own:JSON.stringify(S.pet.own),tok:S.td.tokens,bxb:JSON.stringify(S.bxb)})});
   check(r.ok&&r.pet==='wyrm'&&r.own==='{"shell":4,"ember":1,"wyrm":2}'&&r.tok>=77&&r.bxb==='["s1a"]','an old save opens on the new release and plays Defense');
   const n0=errs.length;await p.goto(U+'/prev/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>{closeModal();S.gold+=10;const o={own:JSON.stringify(S.pet.own),act:S.pet.act,tok:S.td.tokens};save();return o});
   check(errs.length===n0&&r2.own==='{"shell":4,"ember":1,"wyrm":2}'&&r2.act==='wyrm','the previous release opens it without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r3=await p.evaluate(()=>({own:JSON.stringify(S.pet.own),act:S.pet.act,gold:S.gold,h:S.pet.hatched,dice:S.items.dice,egg:S.items.egg,u:S.units.length,tok:S.td.tokens,bxb:JSON.stringify(S.bxb)}));
   check(r3.own==='{"shell":4,"ember":1,"wyrm":2}'&&r3.act==='wyrm'&&r3.gold>=1009&&r3.h===5&&r3.dice>=4&&r3.egg===2&&r3.u===2&&r3.tok===r2.tok&&r3.bxb==='["s1a"]','back on the new release every pet, item, token, bounty and the gold are kept');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate(STAGE);await p.evaluate(MON('sprite'));
 r=await p.waitForFunction(()=>tdMsStats().n2>=1,null,{timeout:8000}).then(()=>true,()=>false);
 check(r,'Claude-link build: monster shots fly');
 await p.evaluate(()=>{if(T)tdEnd(true);closeModal()});
 await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('function tdMsTick')&&clH.includes('CROSS73'),'Claude-link complete document has Crossfire');
 check(cg.includes('function tdMsTick')&&cg.includes('CROSS73'),'CrazyGames build has Crossfire');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
function TDMS_R_CHECK(){return 158}
function TDMS_MAX_CHECK(){return 10}
