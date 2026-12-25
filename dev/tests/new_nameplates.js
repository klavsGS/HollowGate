// v7.6 Name Plates (dev/src/arena.js): your name, title and framed showcase hero on your Arena card, and a title and
// frame for every Arena ghost, generated from its seed (display only, nothing saved).
// Checks: version and code; arGhostPlate is stable, uses real titles, a frame that belongs to the title (or Plain) and
// one of the ghost's own heroes, no Math.random; rarer titles for harder ghosts with rarer heroes; the Arena window
// (your plate follows your Profile, every opponent's plate matches arGhostPlate); the fight bar pill and start toast;
// the result screen's VS row; the save keeps no plate data; reload; patch notes; iPhone 13, 360 px and desktop fit with
// screenshots; the previous release both ways; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8884;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seedTeam=()=>{S.gems=6000;S.gold=50000;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;S.set.cut=false;
  S.st.arSeen=1;save();closeModal();showTab('battle');try{if(B)B.paused=true}catch(e){}};
// many titles unlocked (Summoner, Lord of the Gate, Throne Breaker, Star-Touched, Monarch ...)
const lots=()=>{S.st.summons=25000;S.reach={0:11};S.st.kingKills=1;S.maxAsc=5;S.st.best=8;S.st.monarch=1;S.prof.ok=1;S.prof.seen=PT.map(t=>t.id);save()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(/cdnjs/,r=>r.abort());
  await p.goto(url);await p.waitForTimeout(1200);await p.evaluate('window.lots='+lots.toString());
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch();
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version, code, functions ----------------
 const d=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.PLATES76,old:['HOLLOWGATE','NAME49','SHINY74','FRAME75'].every(k=>CODES[k]),
   fns:[typeof arGhostPlate,typeof arMyPlate,typeof arPlateHTML,typeof arVsHTML].every(t=>t==='function'),
   nr:/Math\.random/.test(arGhostPlate.toString()+arMyPlate.toString()+arPlateHTML.toString()+arVsHTML.toString())}));
 if(d.v==='v7.6')check(d.pn==='Name Plates'&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='arena',`patch ${d.v} "${d.pn}" set, the button opens the Arena`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v7.6 patch-notes checks run only while v7.6 is current`);
 check(d.code&&d.code.gems===100&&d.code.ticket===1&&Object.keys(d.code).length===2&&d.old,'code PLATES76 is modest (100 gems, 1 ticket) and older codes are kept');
 check(d.fns,'the plate functions are all there');
 check(!d.nr,'no Math.random in the plate code');
 // ---------------- ghost plates ----------------
 const g=await p.evaluate(()=>{const pool=arPool(),out={stable:true,real:true,frame:true,hero:true,easyLow:true,hardTop:0,tiers:[0,0,0,0],fr:0,n:0};
   const pickR=(lo,hi)=>pool.filter(c=>CH[c].r>=lo&&CH[c].r<=hi);
   for(let i=0;i<300;i++){const d=i%3,lo=i%2?0:6,hs=pickR(lo,lo?10:1),h=[0,1,2,3].map(k=>hs[(i*7+k*13)%hs.length]),o={n:'G',h,d,s:1000+i*7919};
     const a=arGhostPlate(o),b2=arGhostPlate(JSON.parse(JSON.stringify(o)));out.n++;
     if(a.t.id!==b2.t.id||a.f.id!==b2.f.id||a.h!==b2.h)out.stable=false;
     if(!PTM[a.t.id]||a.t.id==='new')out.real=false;
     if(!(a.f.id==='none'||a.f.pt===a.t.id))out.frame=false;else if(a.f.id!=='none')out.fr++;
     if(!h.includes(a.h)||h.some(c=>CH[c].r>CH[a.h].r))out.hero=false;
     out.tiers[a.t.c]++;
     if(!lo&&d===0&&a.t.c>0)out.easyLow=false;
     if(lo&&d===2&&a.t.c===3)out.hardTop++}
   // real ghosts from the game's own generator
   S.ar.opp=[];arFill();out.live=S.ar.opp.map(o=>{const x=arGhostPlate(o);return x.t.n+'/'+x.f.n}).join(', ');
   out.keys=S.ar.opp.every(o=>Object.keys(o).sort().join()==='d,h,n,s');return out});
 check(g.stable,'a ghost\'s plate is the same every time (from its seed)');
 check(g.real,'every ghost title is a real title (never Newcomer)');
 check(g.frame&&g.fr>g.n*.4&&g.fr<g.n*.95,`a ghost's frame belongs to its title or is Plain (${g.fr} of ${g.n} framed)`);
 check(g.hero,'a ghost shows its rarest hero');
 check(g.easyLow,'Easy ghosts with low-rarity heroes carry Common titles');
 check(g.hardTop>5&&g.tiers.every(x=>x>0),`Hard ghosts with rare heroes can carry Legendary titles (${g.hardTop}; tiers ${g.tiers})`);
 check(g.keys,'the saved opponents hold no plate data (n, h, d, s only): '+g.live);
 // ---------------- the Arena window ----------------
 await p.evaluate(()=>{lots();S.prof.nm='Snow Keeper';S.prof.t='mon';profSetFrame('crown');S.ar.opp=[];arFill();save();openArena()});await p.waitForTimeout(300);
 const w=await p.evaluate(()=>{const me=$('#sheet .arme .arplate.me');const opps=$$('#sheet .aropp');
   return {me:!!me,nm:me&&me.querySelector('.arnm').textContent,t:me&&me.dataset.arpt,f:me&&me.dataset.arpf,fr:!!(me&&me.querySelector('.pffr.fr[data-fr="crown"] img')),pill:me&&me.querySelector('.pftl').textContent,
     n:opps.length,match:opps.every((e,k)=>{const x=arGhostPlate(S.ar.opp[k]),pl=e.querySelector('.arplate.gh');return pl&&pl.dataset.arpt===x.t.id&&pl.dataset.arpf===x.f.id&&pl.querySelector('.arnm').textContent===S.ar.opp[k].n&&pl.querySelector('.pftl').textContent===x.t.n}),
     fight:$$('#sheet [data-arf]').length,pow:$$('#sheet .arpow').length,rank:!!$('#sheet .arme .arrkln .aremb')}});
 check(w.me&&w.nm==='Snow Keeper'&&w.t==='mon'&&w.f==='crown'&&w.fr&&w.pill==='Monarch','your plate shows your name, title (Monarch) and the Monarch Crown frame');
 check(w.n===3&&w.match,'every opponent shows its name, title and frame');
 check(w.fight===3&&w.pow===3&&w.rank,'Fight buttons, power lines and your rank are still there');
 await p.waitForTimeout(200);await p.screenshot({path:shot('plates_desktop.png')});
 check(await over(p)<=0,'desktop: nothing wider than the screen');
 // Plain frame, default name
 await p.evaluate(()=>{S.prof.nm='';S.prof.t='new';S.prof.f='none';save();openArena()});await p.waitForTimeout(200);
 const w2=await p.evaluate(()=>{const me=$('#sheet .arme .arplate.me');return {nm:me.querySelector('.arnm').textContent,f:me.dataset.arpf,img:!!me.querySelector('img.pfav'),fr:!!me.querySelector('.pffr.fr')}});
 check(w2.nm===await p.evaluate(()=>PF_DEFNAME)&&w2.f==='none'&&w2.img&&!w2.fr,'with no name and Plain, your plate shows the default name and the rarity border');
 // ---------------- a fight ----------------
 await p.evaluate(()=>{S.prof.nm='Snow Keeper';S.prof.t='mon';profSetFrame('crown');save();S.ar.used=0;closeModal()});
 await p.evaluate(()=>{openArena()});await p.waitForTimeout(150);
 const exp=await p.evaluate(()=>({t:arGhostPlate(S.ar.opp[2]).t.n,n:S.ar.opp[2].n}));
 await p.click('#sheet [data-arf="2"]');await p.waitForTimeout(250);
 const f1=await p.evaluate(()=>({ar:!!(B&&B.ar),h:B&&B.ar&&B.ar.h&&B.ar.h.length,pill:($('#sbChips .pftl.arsbt')||{}).textContent,ft:$('#ftoast').textContent,leave:!!$('#arLeave')}));
 check(f1.ar&&f1.h===4&&f1.leave,'the fight starts and remembers the ghost\'s heroes');
 check(f1.pill===exp.t,`the fight bar shows the ghost's title (${f1.pill})`);
 check(f1.ft.includes(exp.n)&&f1.ft.includes(exp.t),'the start banner names the ghost and its title');
 await p.screenshot({path:shot('plates_fight.png')});
 // win it
 await p.evaluate(()=>{for(const e of B.en){e.alive=false;e.hp=0}B.phase='clear';arEnd(true)});
 const end=await p.waitForFunction(()=>!B||!B.ar,null,{timeout:20000}).then(()=>true,()=>false);await p.waitForTimeout(300);
 const r1=await p.evaluate(()=>{const v=$('#sheet .arvs');return {v:!!v,me:v&&v.querySelector('.arplate.me .arnm').textContent,gh:v&&v.querySelector('.arplate.gh .arnm').textContent,gt:v&&v.querySelector('.arplate.gh .pftl').textContent,x:v&&v.querySelector('.arvsx').textContent,won:/Victory/.test($('#sheet').textContent)}});
 check(end&&r1.won&&r1.v&&r1.me==='Snow Keeper'&&r1.gh===exp.n&&r1.gt===exp.t&&r1.x==='VS','the result screen shows your plate and the ghost\'s side by side');
 await p.screenshot({path:shot('plates_result_desktop.png')});
 check(await over(p)<=0,'desktop: the result fits');
 // the result also works for a battle with no stored heroes (an old battle object)
 const old=await p.evaluate(()=>{closeModal();const B0=B;B=newArena(teamUnits(),S.ar.opp[0]);delete B.ar.h;campB=B0;arEnd(false);const ok=!!$('#sheet .arvs')&&/Defeat/.test($('#sheet').textContent);closeModal();return ok});
 check(old,'a fight without stored heroes still ends with the VS row');
 // ---------------- the save ----------------
 const keep=await p.evaluate(()=>{save();return {u:S.units.length,g:S.gems,pts:S.ar.pts,opp:S.ar.opp.map(o=>o.s).join(),plates:S.ar.opp.map(o=>arGhostPlate(o).t.id).join()}});
 await p.reload();await p.waitForTimeout(1500);
 const back=await p.evaluate(()=>({u:S.units.length,g:S.gems,pts:S.ar.pts,opp:S.ar.opp.map(o=>o.s).join(),plates:S.ar.opp.map(o=>arGhostPlate(o).t.id).join(),keys:Object.keys(S.ar).sort().join()}));
 check(back.u===keep.u&&back.g>=keep.g&&back.pts===keep.pts&&back.opp===keep.opp,'heroes, gems, points and opponents survive a reload');
 check(back.plates===keep.plates,'the ghosts keep the same titles after a reload');
 check(back.keys==='day,fights,log,opp,pend,pts,rr,seq,top,used,wins,wk,wkN,wkTop','the Arena save has no new fields');
 // patch notes
 await p.evaluate(()=>{closeModal();patchNotes(true)});await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({t:$('#sheet').textContent,ok:$('#pnGo').textContent===PATCH_GO[0]}));
 check(pn.t.includes('What\'s new')&&pn.ok,'patch notes show with the button');
 await p.click('#pnGo');check(await p.waitForFunction(()=>!!$('#sheet .aropps'),null,{timeout:5000}).then(()=>true,()=>false)||(await p.evaluate(()=>PATCH_GO[2]!=='arena')),'the patch button opens the Arena');
 await p.evaluate(()=>closeModal());
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{lots();S.prof.nm='Snowy McLongname';S.prof.t='kill';S.st.kills=30000;profSetFrame('gate');S.ar.opp=[];arFill();save();openArena()});await p.waitForTimeout(400);
 check(await over(p)<=0,'iPhone 13: the Arena fits ('+(await over(p))+'px over)');
 const ph=await p.evaluate(()=>{const s=$('#sheet').getBoundingClientRect();const bs=$$('#sheet .arplate').map(e=>e.getBoundingClientRect());
   return {n:bs.length,ok:bs.every(q=>q.left>=s.left-1&&q.right<=s.right+1&&q.width>0)}});
 check(ph.n===4&&ph.ok,'iPhone 13: your plate and the three ghost plates fit');
 await p.screenshot({path:shot('plates_phone.png')});
 await p.evaluate(()=>$('#sheet .aropps').scrollIntoView({block:'start'}));await p.waitForTimeout(200);await p.screenshot({path:shot('plates_phone_opps.png')});
 await p.evaluate(()=>{closeModal();S.ar.used=0;startArena(1)});await p.waitForTimeout(300);
 check(await over(p)<=0,'iPhone 13: the fight bar fits');await p.screenshot({path:shot('plates_phone_fight.png')});
 await p.evaluate(()=>{for(const e of B.en){e.alive=false;e.hp=0}B.phase='clear';arEnd(true)});
 await p.waitForFunction(()=>!B||!B.ar,null,{timeout:20000}).catch(()=>{});await p.waitForTimeout(300);
 const pr=await p.evaluate(()=>{const v=$('#sheet .arvs');if(!v)return {v:false};const s=$('#sheet').getBoundingClientRect(),q=v.getBoundingClientRect();return {v:true,fit:q.left>=s.left-1&&q.right<=s.right+1}});
 check(pr.v&&pr.fit&&await over(p)<=0,'iPhone 13: the result VS row fits');
 await p.screenshot({path:shot('plates_phone_result.png')});
 await ctx.close();
 // narrow phone
 ctx=await b.newContext({viewport:{width:360,height:740},deviceScaleFactor:1,isMobile:true,hasTouch:true});p=await open(ctx,U+'/site/','narrow');
 await p.evaluate(()=>{lots();profSetFrame('aurora');openArena()});await p.waitForTimeout(300);
 check(await over(p)<=0,'360 px: the Arena fits');await p.screenshot({path:shot('plates_narrow.png')});await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v7.5',
     reach:{0:6},stage:6,wave:3,items:{dice:4},st:{summons:150,arSeen:1},prof:{nm:'Old Timer',t:'sum1',hero:0,seen:['new','sum1','stg5'],ok:1,f:'sil'},
     ar:{pts:1320,top:1340,day:'',used:2,rr:0,seq:9,opp:[],wk:-1,wkTop:1320,wkN:1,pend:-1,wins:7,fights:9,log:[]}};
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r=await p.evaluate(()=>{closeModal();S.gold+=10;arState();save();return {u:S.units.length,gold:S.gold,opp:S.ar.opp.map(o=>o.s).join()}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009,'the previous release opens the save without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>{closeModal();openArena();return {gold:S.gold,u:S.units.length,dice:S.items.dice,nm:S.prof.nm,f:S.prof.f,pts:S.ar.pts,wins:S.ar.wins,opp:S.ar.opp.map(o=>o.s).join(),
     me:($('#sheet .arplate.me .arnm')||{}).textContent,gh:$$('#sheet .arplate.gh').length}});
   check(r2.gold>=1009&&r2.u===1&&r2.dice===4&&r2.nm==='Old Timer'&&r2.f==='sil'&&r2.pts===1320&&r2.wins===7&&r2.opp===r.opp,'the new release keeps everything, Arena points and opponents included');
   check(r2.me==='Old Timer'&&r2.gh===3,'an old save\'s opponents get plates at once');
   await p.evaluate(()=>{closeModal();S.gold+=1;save()});
   await p.goto(U+'/prev/');await p.waitForTimeout(1500);const r3=await p.evaluate(()=>{closeModal();openArena();return {pts:S.ar.pts,nm:S.prof.nm,u:S.units.length,gold:S.gold,ok:!!$('#sheet .aropps')}});
   check(r3.pts===1320&&r3.nm==='Old Timer'&&r3.u===1&&r3.gold>=1010&&r3.ok,'the previous release still opens the Arena from the new save');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate(()=>{lots();openArena()});await p.waitForTimeout(250);
 check(await p.evaluate(()=>!!$('#sheet .arplate.me')&&$$('#sheet .arplate.gh').length===3),'Claude-link build: plates in the Arena');await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('function arGhostPlate')&&clH.includes('PLATES76'),'Claude-link complete document has the plates');
 check(cg.includes('function arGhostPlate')&&cg.includes('PLATES76'),'CrazyGames build has the plates');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
