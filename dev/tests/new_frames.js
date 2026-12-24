// v7.5 Frame It (dev/src/profile.js): profile frames around the showcase hero, each unlocked by a title
// (S.prof.f, append-only PF_FR ids), plus two titles appended (Monster Scholar, Shiny Hunter).
// Checks: version and code; the frame table (ids, colours, every frame tied to a real title, titles appended at the end);
// a fresh save is Plain; unlocking and equipping (locked frames refuse); a frame that is not unlocked shows as Plain;
// the Quests strip and the Profile window (grid, Equipped, Needs title, tap to equip, the framed art, animations);
// the new titles and the toast naming their frame; the share card draws the frame; save repair and reload; patch
// notes; iPhone 13 and desktop fit with screenshots; CDN blocked; the previous release both ways; Claude-link and
// CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8883;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seedTeam=()=>{S.gems=6000;S.gold=50000;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;S.set.cut=false;
  save();closeModal();showTab('battle');try{if(B)B.paused=true}catch(e){}};
// nothing unlocked beyond Newcomer
const none=()=>{S.st.summons=0;S.reach={0:1};S.st.kingKills=0;S.maxAsc=0;S.st.best=-1;S.st.monarch=0;S.bx={};S.bxs=[];S.prof.f='none';S.prof.ok=1;S.prof.seen=PT.map(t=>t.id);save()};
// a lot unlocked: Summoner, Gatecaller, Lord of the Gate, Wayfarer, Throne Breaker, Ascendant, Star-Touched, Fortune's Favourite, Monarch
const lots=()=>{S.st.summons=25000;S.reach={0:11};S.st.kingKills=1;S.maxAsc=5;S.st.best=8;S.st.monarch=1;S.prof.ok=1;S.prof.seen=PT.map(t=>t.id);save()};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(/cdnjs/,r=>r.abort());
  await p.goto(url);await p.waitForTimeout(1200);await p.evaluate('window.none='+none.toString()+';window.lots='+lots.toString());
  if(!o.keep)await p.evaluate(seedTeam);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const toasts=p=>p.evaluate(()=>[...document.querySelectorAll('#toasts .tst,#toasts>*')].map(e=>e.textContent).join('|'));
const clearToasts=p=>p.evaluate(()=>{for(const e of document.querySelectorAll('#toasts>*'))e.remove()});

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch();
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site',{keep:true});
 // ---------------- a fresh save ----------------
 const f0=await p.evaluate(()=>({f:S.prof.f,cur:profFrame().id,n:pfrUnlocked().map(f=>f.id).join()}));
 check(f0.f==='none'&&f0.cur==='none'&&f0.n==='none','a fresh save shows the Plain frame and has no others ('+f0.n+')');
 await p.evaluate(seedTeam);
 // ---------------- version, code, tables ----------------
 const d=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.FRAME75,old:['HOLLOWGATE','NAME49','BOUNTY71','CROSS73','SHINY74'].every(k=>CODES[k]),
   fns:[typeof profFrame,typeof pfrWrap,typeof pfrGridHTML,typeof profSetFrame,typeof pfrUnlocked,typeof pfrHas,typeof pfrFor].every(t=>t==='function'),
   n:PF_FR.length,ids:PF_FR.map(f=>f.id),first:PF_FR[0].id==='none'&&PF_FR[0].pt==='',
   idok:PF_FR.every(f=>/^[a-z0-9]{1,12}$/.test(f.id)),uniq:new Set(PF_FR.map(f=>f.id)).size===PF_FR.length,
   pts:PF_FR.slice(1).every(f=>PTM[f.pt]),one:new Set(PF_FR.slice(1).map(f=>f.pt)).size===PF_FR.length-1,
   cols:PF_FR.slice(1).every(f=>f.c.length>=3&&f.c.length<=4&&f.c.every(c=>/^#[0-9a-f]{6}$/i.test(c))&&(!f.fx||['glow','shift'].includes(f.fx))),
   pt:PT.slice(0,27).map(t=>t.id).join(),ptNew:PT.slice(27).map(t=>t.id+':'+t.k+':'+t.t).join(),ptN:PT.length,
   vals:PT.every(x=>isFinite(profVal(x.k))),nr:/Math\.random/.test(profFrame.toString()+pfrWrap.toString()+pfrGridHTML.toString()+profSetFrame.toString())}));
 if(d.v==='v7.5')check(d.pn==='Frame It'&&d.go&&d.go[0]&&d.go[1]==='quests'&&d.go[2]==='profile',`patch ${d.v} "${d.pn}" set, the button opens the Profile`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v7.5 patch-notes checks run only while v7.5 is current`);
 check(d.code&&d.code.gems===100&&d.code.dice===2&&Object.keys(d.code).length===2&&d.old,'code FRAME75 is modest (100 gems, 2 Stat Dice) and older codes are kept');
 check(d.fns,'the frame functions are all there');
 check(d.n>=18&&d.first&&d.idok&&d.uniq,`${d.n} frames with unique ids, Plain first`);
 check(d.pts&&d.one,'every frame but Plain comes with a real title, one frame per title');
 check(d.cols,'every frame has 3 or 4 colours and a known effect');
 check(d.pt==='new,sum1,stg5,idx,boss,fr,pet,td,arena,sum2,stg11,asc1,kill,tower,gt,gtb,rift,dg,ss,ach,time,mon,pull,asc5,arena2,idx2,sum3','the first 27 titles are unchanged and in order');
 check(d.ptNew.startsWith('bxm:bxMet:40,shiny:bxShiny:10')&&d.vals,'Monster Scholar and Shiny Hunter appended at the end ('+d.ptNew+')');
 check(!d.nr,'no Math.random in the frame code');
 // ---------------- unlocking and equipping ----------------
 const e1=await p.evaluate(()=>{none();const a=profSetFrame('sil'),f1=S.prof.f;S.st.summons=100;const b2=profSetFrame('sil'),f2=S.prof.f;
   const c=profSetFrame('crown'),d2=profSetFrame('zzz'),f3=S.prof.f;
   S.prof.f='crown';const shown=profFrame().id;S.prof.f='sil';return {a,f1,b:b2,f2,c,d:d2,f3,shown,unl:pfrUnlocked().map(f=>f.id).join()}});
 check(!e1.a&&e1.f1==='none','a locked frame cannot be equipped (Silver Ring before 100 summons)');
 check(e1.b&&e1.f2==='sil'&&e1.unl==='none,sil','100 summons unlocks Summoner and its Silver Ring, which equips');
 check(!e1.c&&!e1.d&&e1.f3==='sil','a locked or unknown frame is refused and the equipped one stays');
 check(e1.shown==='none','a frame that is not unlocked shows as Plain');
 // ---------------- the Quests strip ----------------
 await p.evaluate(()=>{save();closeModal();showTab('quests')});await p.waitForTimeout(250);
 const s1=await p.evaluate(()=>{const e=$('#pfP .pffr.fr');return {fr:e&&e.dataset.fr,img:!!(e&&e.querySelector('img.pfav')),bg:e?getComputedStyle(e).backgroundImage:'',an:e?getComputedStyle(e).animationName:''}});
 check(s1.fr==='sil'&&s1.img&&/linear-gradient/.test(s1.bg),'the Quests strip shows the hero in the Silver Ring');
 await p.evaluate(()=>{S.prof.f='none';save();renderQuests()});
 const s2=await p.evaluate(()=>({fr:!!$('#pfP .pffr.fr'),img:!!$('#pfP img.pfav'),b:getComputedStyle($('#pfP img.pfav')).borderTopWidth}));
 check(!s2.fr&&s2.img&&s2.b==='2px','with Plain, the strip looks as before (the rarity border)');
 // ---------------- the window ----------------
 await p.evaluate(()=>{S.prof.f='sil';S.reach={0:5};save();openProfile()});await p.waitForTimeout(250);
 const w1=await p.evaluate(()=>({n:$$('#sheet .pfframes .pffb').length,ok:$$('#sheet .pffb.ok').length,on:($('#sheet .pffb.on')||{dataset:{}}).dataset.pfr,
   art:($('#sheet .pfartw.fr')||{dataset:{}}).dataset.fr,img:!!$('#sheet .pfartw.fr .pfart img'),cnt:($('#pfFrN')||{}).textContent||'',
   lock:(()=>{const x=$('#sheet [data-pfr="crown"]');return x&&x.disabled&&/Needs title Monarch/.test(x.textContent)})(),
   tl:$$('#sheet .pftitles .pftb').length}));
 check(w1.n===d.n&&w1.ok===3&&w1.on==='sil'&&/3\/\d+ unlocked/.test(w1.cnt),`the window lists all ${w1.n} frames, 3 unlocked, Silver Ring equipped (${w1.cnt})`);
 check(w1.art==='sil'&&w1.img,'the showcase art wears the frame');
 check(w1.lock,'a locked frame is disabled and names its title');
 check(w1.tl===d.ptN,'the titles are still all listed ('+w1.tl+')');
 await clearToasts(p);
 await p.click('#sheet [data-pfr="crown"]',{force:true}).catch(()=>{});
 const w2=await p.evaluate(()=>S.prof.f);check(w2==='sil','tapping a locked frame does nothing');
 await p.click('#sheet [data-pfr="brz"]');await p.waitForTimeout(250);
 const w3=await p.evaluate(()=>({f:S.prof.f,on:($('#sheet .pffb.on')||{dataset:{}}).dataset.pfr,art:($('#sheet .pfartw.fr')||{dataset:{}}).dataset.fr,strip:($('#pfP .pffr.fr')||{dataset:{}}).dataset.fr}));
 const t1=await toasts(p);
 check(w3.f==='brz'&&w3.on==='brz'&&w3.art==='brz'&&/Frame equipped/.test(t1)&&/Bronze Band/.test(t1),'tapping Bronze Band equips it, with a toast');
 check(w3.strip==='brz','the Quests strip behind follows');
 // effects: glow / shift in the window, none on the strip
 await p.evaluate(()=>{lots();profSetFrame('aurora');openProfile()});await p.waitForTimeout(250);
 const fx=await p.evaluate(()=>({a:getComputedStyle($('#sheet .pfartw')).animationName,g:getComputedStyle($('#sheet .pfartw'),'::before').content,
   ok:$$('#sheet .pffb.ok').length,s:getComputedStyle($('#pfP .pffr')).animationName}));
 check(fx.a==='pfShift'&&fx.g!=='none'&&fx.g!=='normal','Aurora flows (pfShift) and has corner gems in the window');
 check(fx.s==='none','the small strip frame does not animate (light on Chromebooks)');
 await p.waitForTimeout(300);await p.screenshot({path:shot('frames_desktop.png')});
 check(await over(p)<=0,'desktop: nothing wider than the screen');
 await p.evaluate(()=>$('#sheet .pfframes').scrollIntoView({block:'center'}));await p.waitForTimeout(200);await p.screenshot({path:shot('frames_desktop_grid.png')});
 await p.evaluate(()=>closeModal());
 // ---------------- the new titles and their toast ----------------
 const nt=await p.evaluate(async()=>{none();S.prof.seen=S.prof.seen.filter(x=>x!=='bxm'&&x!=='shiny');for(const e of document.querySelectorAll('#toasts>*'))e.remove();
   const ids=Object.keys(BXM);ids.slice(0,40).forEach(k=>S.bx[k]=1);profCheck();await new Promise(r=>setTimeout(r,200));
   const a=[...document.querySelectorAll('#toasts>*')].map(e=>e.textContent).join('|');
   for(const e of document.querySelectorAll('#toasts>*'))e.remove();
   S.bxs=bxShinyList().slice(0,10).map(x=>x.id);profCheck();await new Promise(r=>setTimeout(r,200));
   const b2=[...document.querySelectorAll('#toasts>*')].map(e=>e.textContent).join('|');
   return {a,b:b2,m:ptHas(PTM.bxm),s:ptHas(PTM.shiny),fr:pfrHas(PFRM.scroll)&&pfrHas(PFRM.shiny)}});
 check(nt.m&&/Monster Scholar/.test(nt.a)&&/Scholar's Ink/.test(nt.a),'meeting 40 monsters unlocks Monster Scholar, and the toast names its frame');
 check(nt.s&&/Shiny Hunter/.test(nt.b)&&/Shimmer/.test(nt.b)&&nt.fr,'10 Shiny stamps unlock Shiny Hunter and the Shimmer frame');
 // ---------------- the share card ----------------
 const px=await p.evaluate(async()=>{const read=async()=>{const bl=await profCard();const im=await createImageBitmap(bl);const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
     const at=(x,y)=>[...g.getImageData(x,y,1,1).data].slice(0,3);return {w:im.width,side:at(276,520),corner:at(276,190)}};
   lots();S.st.summons=100;S.reach={0:5};S.bx={};for(const k of Object.keys(BXM).slice(0,40))S.bx[k]=1;S.st.bosses=Math.max(S.st.bosses||0,250);S.prof.f='none';const a=await read();profSetFrame('ember');const e=await read();
   profSetFrame('scroll');const t=await read();lots();profSetFrame('crown');const c=await read();return {a,e,t,c,ok:pfrHas(PFRM.ember)}});
 const diff=(x,y)=>Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2]);
 check(px.a.w===1080&&diff(px.e.side,px.t.side)>60&&(diff(px.a.side,px.e.side)>40||diff(px.a.side,px.t.side)>40),`the share card draws the frame (side ${px.a.side} Plain, ${px.e.side} Emberforge, ${px.t.side} Scholar's Ink)`);
 check(px.e.side[0]>px.e.side[2]+40,'Emberforge is warm on the card');
 check(diff(px.c.corner,px.e.corner)>40,`Monarch Crown adds a gem at the corner (${px.c.corner} vs ${px.e.corner})`);
 // share window still opens
 await p.evaluate(()=>{shareProfile()});check(await p.waitForFunction(()=>$('#pfPic')||/could not be drawn/.test(($('#sheet')||{}).textContent||''),null,{timeout:8000}).then(()=>true,()=>false),'the share window draws the card');
 await p.evaluate(()=>closeModal());
 // ---------------- the save ----------------
 const sv=await p.evaluate(()=>{const f=x=>fix(merge(defaults(),{prof:x})).prof.f;
   return [f({nm:'A',t:'new',f:'BAD!'}),f({nm:'A',f:'future1'}),f({f:5}),f({nm:'B'}),fix(merge(defaults(),{})).prof.f,f({f:'brz'})].join()});
 check(sv==='none,future1,none,none,none,brz','fix() keeps good and unknown-but-valid ids, drops bad ones, and missing is Plain ('+sv+')');
 const keep=await p.evaluate(()=>{lots();profSetFrame('star');save();return {u:S.units.length,g:S.gems,f:S.prof.f,nm:S.prof.nm}});
 await p.reload();await p.waitForTimeout(1500);
 const back=await p.evaluate(()=>({u:S.units.length,g:S.gems,f:S.prof.f,nm:S.prof.nm,cur:profFrame().id}));
 check(back.u===keep.u&&back.f==='star'&&back.cur==='star'&&back.g>=keep.g,'the frame, gems and heroes survive a reload');
 // patch notes
 await p.evaluate(()=>{closeModal();patchNotes(true)});await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({t:$('#sheet').textContent,ok:$('#pnGo').textContent===PATCH_GO[0]}));
 check(pn.t.includes('What\'s new')&&pn.ok,'patch notes show with the button');
 await p.click('#pnGo');check(await p.waitForFunction(()=>!!$('#sheet .pfframes'),null,{timeout:5000}).then(()=>true,()=>false)||(await p.evaluate(()=>PATCH_GO[2]!=='profile')),'the patch button opens the Profile with its frames');
 await p.evaluate(()=>closeModal());
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{lots();profSetFrame('crown');closeModal();showTab('quests')});await p.waitForTimeout(300);
 check(await over(p)<=0,'iPhone 13: the Quests tab with a framed strip fits');
 await p.screenshot({path:shot('frames_phone_strip.png')});
 await p.evaluate(()=>openProfile());await p.waitForTimeout(400);
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 const ph=await p.evaluate(()=>{const s=$('#sheet').getBoundingClientRect();const bs=[$('#sheet .pfartw'),...$$('#sheet .pffb')].map(e=>e.getBoundingClientRect());
   return {ok:bs.every(q=>q.left>=s.left-1&&q.right<=s.right+1&&q.width>0),names:$$('#sheet .pffb b').every(e=>e.scrollWidth<=e.clientWidth+2||getComputedStyle(e).textOverflow==='ellipsis')}});
 check(ph.ok&&ph.names,'iPhone 13: the framed art and every frame button fit');
 await p.screenshot({path:shot('frames_phone.png')});
 await p.evaluate(()=>$('#sheet .pfframes').scrollIntoView({block:'start'}));await p.waitForTimeout(200);await p.screenshot({path:shot('frames_phone_grid.png')});
 await p.evaluate(()=>closeModal());await ctx.close();
 // narrow phone (one-column card)
 ctx=await b.newContext({viewport:{width:360,height:740},deviceScaleFactor:1,isMobile:true,hasTouch:true});p=await open(ctx,U+'/site/','narrow');
 await p.evaluate(()=>{lots();profSetFrame('gate');openProfile()});await p.waitForTimeout(300);
 check(await over(p)<=0,'360 px: the profile fits');await p.screenshot({path:shot('frames_narrow.png')});await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v7.4',
     reach:{0:6},stage:6,wave:3,items:{dice:4},st:{summons:150},prof:{nm:'Old Timer',t:'sum1',hero:0,seen:['new','sum1','stg5'],ok:1}};
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r=await p.evaluate(()=>{closeModal();S.gold+=10;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009,'the previous release opens the save without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>({gold:S.gold,u:S.units.length,dice:S.items.dice,st:S.stage,nm:S.prof.nm,t:S.prof.t,f:S.prof.f}));
   check(r2.gold>=1009&&r2.u===1&&r2.dice===4&&r2.st===6&&r2.nm==='Old Timer'&&r2.t==='sum1'&&r2.f==='none','the new release keeps everything (name, title) and starts with the Plain frame');
   await p.evaluate(()=>{closeModal();profSetFrame('brz');save()});
   await p.goto(U+'/prev/');await p.waitForTimeout(1500);const r3=await p.evaluate(()=>{closeModal();S.gold+=1;save();return {f:S.prof.f,nm:S.prof.nm}});
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r4=await p.evaluate(()=>({f:S.prof.f,cur:profFrame().id,nm:S.prof.nm,u:S.units.length,gold:S.gold}));
   check(r3.f==='brz'&&r4.f==='brz'&&r4.cur==='brz'&&r4.nm==='Old Timer'&&r4.u===1&&r4.gold>=1010,'the frame survives a trip through the previous release');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate(()=>{lots();profSetFrame('void');openProfile()});await p.waitForTimeout(250);
 check(await p.evaluate(()=>!!$('#sheet .pfartw.fr[data-fr="void"]')&&$$('#sheet .pffb').length===PF_FR.length),'Claude-link build: frames in the Profile');await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('const PF_FR')&&clH.includes('FRAME75'),'Claude-link complete document has the frames');
 check(cg.includes('const PF_FR')&&cg.includes('FRAME75'),'CrazyGames build has the frames');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
