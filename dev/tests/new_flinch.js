// v7.7 Flinch: units on the Defense map react in 2D when a monster shot lands (tdui.js tdFlinch/tdFlinchAt/tdFlinchSplat,
// called from the 2D shot landing and from td3MonShot's land for units drawn in 2D), and the Bestiary says what each
// Defense monster fires (bestiary.js bxDefShot).
// Checks: version and code; no Math.random; a real 2D shot makes the unit flinch, then it ends; the flinch draws (pixels move,
// splash colour); display only (match and unit unchanged); paused freezes it; effects off and a sold unit get none; reduced
// motion keeps the flash without the jolt; a 2D shot on a 3D unit kicks the 3D figure; the Bestiary line (casters, flyers, none
// for the World Boss); save unchanged and reload; patch notes; iPhone 13, 360 px and desktop fit with screenshots; CDN blocked;
// the previous release both ways; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8881;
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
// a match in a wave with one stunned unit (it never kills anything); one monster waits in the queue so the wave never ends
const STAGE=`if(T)tdEnd(true);closeModal();showTab('defense');tdStartMatch(0);T.cash=99999;T.autoNext=false;T.speed=1;
  let tw=null;for(let x=40;x<920&&!tw;x+=30)for(let y=40;y<560&&!tw;y+=30)if(!tdCanPlace(T,x,y)){const r=tdPlace(T,1,x,y);if(r&&r.id)tw=r}
  tdStartWave(T);T.q=[{t:'normal',tr:{},gap:1}];T.spawnT=1e9;T.en=[];tw.stun=T.t+9999;tdSel=null;window._tw=tw;tdMsReset();tdRender(0);`;
const MON=(kind,o)=>`(()=>{const tw=window._tw,P=tdPath(T.m);let bd=1e9,bestD=0;for(let d=0;d<P.total;d+=5){const q=tdPos(P,d),dd=Math.hypot(q[0]-tw.x,q[1]-tw.y);if(dd<bd){bd=dd;bestD=d}}
  const e=tdSpawn(T,'normal',5,${JSON.stringify((o&&o.tr)||{})});e.kind='${kind}';e.d=bestD;e.spd=0;e.hp=e.max=1e12;const q=tdPos(P,e.d);e.x=q[0];e.y=q[1];return {id:e.id,dist:Math.round(Math.hypot(e.x-tw.x,e.y-tw.y))}})()`;
// pixels of the canvas around the unit: [changed-pixel count vs. a reference, magenta-ish count]
const PIX=`(()=>{const cv=$('#tdc'),s=cv._s||1,tw=window._tw,c=cv.getContext('2d'),x=Math.max(0,Math.round((tw.x-45)*s)),y=Math.max(0,Math.round((tw.y-80)*s)),w=Math.round(90*s),h=Math.round(110*s);
  return Array.from(c.getImageData(x,y,w,h).data)})()`;
const diff=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>40)n++;return n};
const mag=a=>{let n=0;for(let i=0;i<a.length;i+=4)if(a[i]>170&&a[i+2]>170&&a[i]-a[i+1]>90&&a[i+2]-a[i+1]>90)n++;return n};

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version and code ----------------
 let r=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.FLINCH77,old:['HOLLOWGATE','TOWERUP','CROSS73','PLATES76','FRAME75'].every(k=>CODES[k])}));
 if(r.v==='v7.7')check(r.pn==='Flinch'&&r.go&&r.go[0]&&r.go[1]==='defense','patch v7.7 "Flinch" set, the button opens Defense');
 else check(/^v\d+\.\d+/.test(r.v)&&r.pn&&r.go&&r.go[0]&&r.go[1],`a later version is set (${r.v}); the v7.7 patch-notes checks run only while v7.7 is current`);
 check(r.code&&r.code.gems===100&&r.code.tokens===150&&Object.keys(r.code).length===2&&r.old,'code FLINCH77 is modest (100 gems, 150 tokens) and older codes are kept');
 r=await p.evaluate(()=>!/random/.test(tdFlinch.toString()+tdFlinchAt.toString()+tdFlinchSplat.toString()+bxDefShot.toString()));
 check(r,'the flinch and the Bestiary line use no Math.random');
 // ---------------- a real 2D shot ----------------
 await p.evaluate(STAGE);
 const keys0=await p.evaluate(()=>JSON.stringify(Object.keys(window._tw).sort()));
 const snap=`JSON.stringify({hp:T.hp,cash:T.cash,leaks:T.leaks,en:T.en.map(e=>[e.id,e.hp,e.d,e.stun,e.slow,e.alive]),tw:T.towers.map(t=>[t.id,t.x,t.y,t.up,t.spent,t.stun])})`;
 await p.evaluate(MON('sprite'));const s0=await p.evaluate(snap);
 const fl1=await p.waitForFunction(()=>tdFlinchStats().n>=1,null,{timeout:9000,polling:16}).then(()=>true,()=>false);
 r=await p.evaluate(()=>({f:tdFlinchStats(),m:tdMsStats()}));
 check(fl1&&r.m.n2>=1&&r.m.fl>=1,`a sprite's 2D spark lands and the unit flinches (${r.m.n2} shot, ${r.f.n} flinch)`);
 const gone=await p.waitForFunction(()=>tdFlinchStats().live===0,null,{timeout:3000}).then(()=>true,()=>false);
 check(gone,'the flinch ends by itself a moment later');
 const s1=await p.evaluate(snap);
 check(s0===s1,'display only: the match (HP, cash, leaks, monsters, units) is unchanged');
 r=await p.evaluate(()=>JSON.stringify(Object.keys(window._tw).sort()));
 check(r===keys0,'nothing is written on the unit');
 // ---------------- it draws ----------------
 await p.evaluate(()=>{T.paused=true;T.en=[];tdFx=tdFx.filter(f=>f.t!=='ms');tdRender(0)});
 const ref=await p.evaluate(PIX);
 await p.evaluate(()=>{tdFlinch(window._tw,1,0,'#ff00ff','glob');tdFL.get(window._tw).a=.09;tdRender(0)});
 const mid=await p.evaluate(PIX);
 const dpx=diff(ref,mid),mpx=mag(mid);
 check(dpx>120,`a flinching unit is drawn moved and flashed (${dpx} pixels changed)`);
 check(mpx>8,`drops of the shot's colour splash on it (${mpx} magenta pixels)`);
 await (await p.$('#tdwrap')).screenshot({path:shot('flinch_desk.png')});
 // paused: it waits
 r=await p.evaluate(async()=>{const a=tdFL.get(window._tw).a;await new Promise(r=>setTimeout(r,700));const o=tdFL.get(window._tw);return {a,b:o&&o.a}});
 check(r.b!=null&&Math.abs(r.a-r.b)<1e-9,'a paused match holds the flinch where it is');
 await p.evaluate(()=>{tdFL.delete(window._tw);tdRender(0)});
 const back=await p.evaluate(PIX);
 check(diff(ref,back)<15,'after the flinch the unit is drawn exactly as before');
 // effects off, a sold unit, reduced motion
 r=await p.evaluate(()=>{S.set.vfx=false;const a=tdFlinch(window._tw,1,0,'#fff','spark');S.set.vfx=true;
   const fake={id:999,x:10,y:10};const b=tdFlinch(fake,1,0,'#fff','spark');return {a,b,has:tdFL.has(window._tw)}});
 check(r.a===false&&!r.has,'with Battle effects off nothing flinches');
 check(r.b===false,'a unit that is no longer on the map is left alone');
 r=await p.evaluate(()=>{tdFlRM=true;tdFlinch(window._tw,0,1,'#fff','hex');tdFL.get(window._tw).a=.1;const f=tdFlinchAt(window._tw,0);tdFlRM=null;
   tdFL.get(window._tw).a=.1;const g=tdFlinchAt(window._tw,0);tdFL.delete(window._tw);return {f,g}});
 check(r.f&&r.f.ox===0&&r.f.oy===0&&r.f.rot===0&&r.f.fl>0,'reduced motion keeps the flash but not the jolt');
 check(r.g&&Math.abs(r.g.oy)>1&&r.g.fl>0,'otherwise the unit jolts away from the shot ('+(r.g&&r.g.oy.toFixed(2))+' px)');
 r=await p.evaluate(()=>{const a=tdFlinchAt(window._tw,0);tdFlinch(window._tw,1,0,'#fff','bolt');const b=tdFlinchAt(window._tw,.2),c=tdFlinchAt(window._tw,.2);return {a,b:!!b,c}});
 check(r.a===null&&r.b&&r.c===null,`a flinch lasts about a third of a second (${0.34} s)`);
 await p.evaluate(()=>{T.paused=false});
 // a glob from a flyer
 await p.evaluate(STAGE);await p.evaluate(MON('imp',{tr:{flying:1}}));
 const fl2=await p.waitForFunction(()=>tdFlinchStats().n>=2,null,{timeout:9000,polling:16}).then(()=>true,()=>false);
 check(fl2,'a flying imp\'s glob makes the unit flinch too');
 // ---------------- 3D ----------------
 await p.evaluate(()=>setTd3d(true));
 const on3=await p.waitForFunction(()=>{const s=td3Stats();return s&&s.active&&s.towers>0},null,{timeout:20000}).then(()=>true,()=>false);
 if(on3){r=await p.evaluate(()=>{const G=td3.tw.get(window._tw.id);if(!G||G.bad)return {skip:1};G.kick=0;tdFlinch(window._tw,1,0,'#fff','glob');return {k:G.kick}});
   check(r.skip||r.k>=.35,'a 2D shot on a 3D unit makes its 3D figure flinch too');
   r=await p.evaluate(()=>/tdFlinch/.test(td3MonShot.toString()));
   check(r,'a 3D shot that lands on a unit drawn in 2D makes it flinch in 2D');
   await p.evaluate(()=>{tdMsReset()});
   const g=await p.waitForFunction(()=>tdMsStats().n3>=1,null,{timeout:10000}).then(()=>true,()=>false);
   check(g,'the 3D map still fires 3D monster shots');
   await p.waitForTimeout(400);r=await p.evaluate(()=>td3Stats().avgMs);check(r<60,'3D frame time is fine ('+r+' ms)');}
 else check(false,'the 3D map starts');
 await p.evaluate(()=>{setTd3d(false);if(T)tdEnd(true);closeModal()});
 // ---------------- the Bestiary line ----------------
 r=await p.evaluate(()=>{const td=new Set(TD_MAPS.map(m=>m.st-1));const ghost=BX.find(x=>x.kind==='ghost'&&x.role==='en'&&td.has(x.si)),walk=BX.find(x=>x.role==='en'&&td.has(x.si)&&!B3_ESHOT[x.kind]),
   wb=BX.find(x=>x.role==='wb'),guard=BX.find(x=>x.role==='guard'),off=BX.find(x=>(x.role==='en')&&!td.has(x.si));
   return {g:ghost&&[ghost.id,bxDefShot(ghost)],w:walk&&[walk.id,bxDefShot(walk)],wb:bxDefShot(wb),gd:guard?bxDefShot(guard):'',off:off?bxDefShot(off):'',n:BX.filter(x=>bxDefShot(x)).length}});
 check(r.g&&/wisp/.test(r.g[1]),'a ghost on a Defense stage: "'+(r.g&&r.g[1])+'"');
 check(r.w&&/glob/.test(r.w[1]),'a walker: flying ones spit a glob');
 check(r.wb===''&&r.gd===''&&r.off==='','no line for the World Boss, dungeon guardians or monsters with no Defense map');
 console.log('     '+r.n+' Bestiary entries have a Defense line');
 await p.evaluate(id=>{S.bx=S.bx||{};S.bx[id]=1;openBestiary(id)},r.g[0]);await p.waitForTimeout(500);
 r=await p.evaluate(()=>{const e=$('#bxInfo .bx-ds');return e?e.textContent:''});
 check(/On the Defense map/.test(r)&&/wisp/.test(r),'the ghost\'s Bestiary page shows the line');
 await p.screenshot({path:shot('flinch_bestiary_desk.png')});
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 // ---------------- save ----------------
 const before=await p.evaluate(()=>JSON.stringify(Object.keys(S).sort()));
 r=await p.evaluate(()=>{save();return {k:JSON.stringify(Object.keys(S).sort()),has:/flinch|tdFL/i.test(JSON.stringify(S))}});
 check(r.k===before&&!r.has,'no new save fields');
 await p.reload();await p.waitForTimeout(1500);
 r=await p.evaluate(()=>({lo:S.td.loadout.length,u:S.units.length}));
 check(r.lo===5&&r.u>=5,'after a reload the loadout and heroes are kept');
 if((await p.evaluate(()=>PATCH))==='v7.7'){
   r=await p.evaluate(()=>{closeModal();S.patch='v7.6';patchNotes(true);const t=$('#modal').textContent;$('#pnGo').click();return {t,tab,modal:$('#modal').hidden}});
   check(r.t.includes('Flinch')&&r.t.includes('FLINCH77')&&r.tab==='defense'&&r.modal,'patch notes show v7.7 and the button opens Defense');
 }
 await ctx.close();
 // ---------------- phones ----------------
 for(const [nm,dev] of [['iPhone 13',devices['iPhone 13']],['360 px',{viewport:{width:360,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
   ctx=await b.newContext(dev);p=await open(ctx,U+'/site/','phone');
   await p.evaluate(STAGE);await p.evaluate(MON('ghost'));
   const gp=await p.waitForFunction(()=>tdFlinchStats().n>=1,null,{timeout:9000,polling:16}).then(()=>true,()=>false);
   check(gp,nm+': a ghost\'s wisp makes the unit flinch');
   await p.evaluate(()=>{T.paused=true;tdFlinch(window._tw,1,.3,'#ff7ad9','wisp');tdFL.get(window._tw).a=.09;tdRender(0)});await p.waitForTimeout(80);
   check(await over(p)<=0,nm+': the match fits ('+(await over(p))+'px over)');
   await p.evaluate(()=>document.querySelector('#tdwrap').scrollIntoView({block:'center'}));
   if(nm==='iPhone 13')await p.screenshot({path:shot('flinch_phone.png')});
   await p.evaluate(()=>{T.paused=false;tdEnd(true);closeModal();const x=BX.find(x=>x.kind==='ghost'&&x.role==='en');S.bx=S.bx||{};S.bx[x.id]=1;openBestiary(x.id)});await p.waitForTimeout(500);
   check(await over(p)<=0,nm+': the Bestiary page with the Defense line fits');
   if(nm==='iPhone 13'){await p.evaluate(()=>{const e=$('#bxInfo .bx-ds');if(e)e.scrollIntoView({block:'center'})});await p.screenshot({path:shot('flinch_bestiary_phone.png')})}
   await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal();S.patch='v7.6';patchNotes(true)});await p.waitForTimeout(200);
   check(await over(p)<=0,nm+': the patch notes fit');if(nm==='iPhone 13')await p.screenshot({path:shot('flinch_notes_phone.png')});
   await ctx.close();
 }
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.evaluate(()=>{setTd3d(true)});await p.evaluate(STAGE);await p.evaluate(MON('ghost'));
 const gb=await p.waitForFunction(()=>tdFlinchStats().n>=1,null,{timeout:9000,polling:16}).then(()=>true,()=>false);
 check(gb,'CDN blocked: units flinch in 2D');
 await p.evaluate(()=>{setTd3d(false);if(T)tdEnd(true);closeModal()});
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:5,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1,2],uid:3,welcomed:true,patch:'v7.6',
     reach:{0:6},stage:6,wave:3,items:{dice:4,egg:2},pet:{own:{shell:4,ember:1,wyrm:2},act:'wyrm',hatched:5,pity:3,day:'',bought:0,free:1},td:{loadout:[1,2],tokens:77,wins:[1,0,0,0,0]},bxb:['s1a'],prof:{f:'none'},set:{b3d:false,p3d:true,td3d:false,vfx:true}};
   p=await open(ctx,U+'/site/','new',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   r=await p.evaluate(()=>{closeModal();showTab('defense');tdStartMatch(0);const o={ok:typeof tdFlinch==='function'&&!!T};tdEnd(true);closeModal();save();return Object.assign(o,{own:JSON.stringify(S.pet.own),tok:S.td.tokens,bxb:JSON.stringify(S.bxb)})});
   check(r.ok&&r.own==='{"shell":4,"ember":1,"wyrm":2}'&&r.tok>=77&&r.bxb==='["s1a"]','an old save opens on the new release and plays Defense');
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
 r=await p.waitForFunction(()=>tdFlinchStats().n>=1,null,{timeout:9000,polling:16}).then(()=>true,()=>false);
 check(r,'Claude-link build: units flinch');
 await p.evaluate(()=>{if(T)tdEnd(true);closeModal()});
 await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('function tdFlinch')&&clH.includes('FLINCH77'),'Claude-link complete document has Flinch');
 check(cg.includes('function tdFlinch')&&cg.includes('FLINCH77')&&!/klavsgs\.github\.io|claude\.ai\/artifact/i.test(cg.match(/const NOTES=\[[\s\S]*?\]\.filter/)[0]),'CrazyGames build has Flinch and its notes link nowhere');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
