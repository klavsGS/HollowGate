// v6.6 Den Visits (dev/src/petden.js petView, pets.js): tap any owned pet's picture in the Pets window to see it in the den
// without making it the companion.
// Checks: version and code; owned cards have a View button, locked ones do not; tapping one shows it in 3D in the den by
// swapping the model on the same renderer (no new WebGL context), draws (readPixels), hops, keeps the companion and the
// save unchanged; the info says Visiting with its bonus and trick; the card is marked; "Back to" and tapping the
// companion's card return; "Make companion" from a visit; Cheer and Show 2D work on the visitor; 2D mode swaps the
// picture; every owned pet visits; re-opening the window from outside shows the companion, training keeps the visit;
// patch notes and button; iPhone 13 fit with screenshots; CDN blocked; the previous release both ways; Claude-link and
// CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8867;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seed=()=>{S.gems=60000;S.gold=5e6;const mk=(id,c)=>({id,c,lv:60,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const pick=role=>CH.findIndex(c=>c.role===role&&!c.td&&!c.ev&&c.r>=3);
  S.units=[mk(1,pick('ranger')),mk(2,pick('mage')),mk(3,pick('support')),mk(4,pick('striker'))];S.team=[1,2,3,4];S.uid=5;S.welcomed=true;S.patch=PATCH;
  S.pet.own={fox:3,ember:2,owl:1,frost:1,lynx:4};S.pet.act='fox';S.pet.free=1;S.st.petSeen=1;S.items.egg=0;save();closeModal();showTab('battle')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const waitDen=(p,k,ms)=>p.waitForFunction(k=>v3&&v3.pet&&v3.frames>5&&$('#petDen')&&$('#petDen').dataset.mode==='3d'&&(!k||v3.k===k),k||'',{timeout:ms||20000}).then(()=>true,()=>false);
const openPetsW=async p=>{await p.evaluate(()=>{closeModal();openPets()});await p.waitForTimeout(150)};
const pixels=p=>p.evaluate(()=>{const V=v3;V.renderer.render(V.scene,V.cam);const gl=V.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,a=new Uint8Array(4*w*h);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>0)n++;return {n,tot:w*h,k:V.k}});
const saveSig=p=>p.evaluate(()=>JSON.stringify({own:S.pet.own,act:S.pet.act,gold:S.gold,gems:S.gems,eggs:have('egg'),u:S.units.length}));
const visit=async(p,k)=>{await p.click(`#sheet [data-pview="${k}"]`);await p.waitForTimeout(120)};

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site',{keep:true});
 // ---------------- version, code ----------------
 const d=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.VISIT66,old:['HOLLOWGATE','GO3D','HATCH44','DEN63','WILD64','TRICK65'].every(k=>CODES[k]),
   fns:['petView','petCurHTML','petCurWire','petDenPet','petInfoHTML','petDenWire','openPets'].every(f=>typeof window[f]==='function')}));
 if(d.v==='v6.6')check(d.pn==='Den Visits'&&d.go&&d.go[0]&&d.go[1]==='battle'&&d.go[2]==='pets',`patch ${d.v} "${d.pn}" set, the button opens Pets`);
 else check(/^v\d+\.\d+/.test(d.v)&&d.pn&&d.go&&d.go[0]&&d.go[1],`a later version is set (${d.v}); the v6.6 patch-notes checks run only while v6.6 is current`);
 check(d.code&&d.code.gems===100&&d.code.egg===1&&Object.keys(d.code).length===2&&d.old,'code VISIT66 is modest (100 gems, 1 Pet Egg) and older codes are kept');
 check(d.fns,'the Den Visits functions are all there');
 await p.evaluate(seed);
 // ---------------- visiting ----------------
 await p.click('#ptBtn');
 check(await waitDen(p,'fox'),'the Pets window shows the companion in 3D');
 const cards=await p.evaluate(()=>({own:$$('#sheet .petc:not(.lockd) [data-pview]').length,owned:Object.keys(S.pet.own).length,locked:$$('#sheet .petc.lockd [data-pview]').length}));
 check(cards.own===cards.owned&&cards.locked===0,`every owned pet's picture is a View button (${cards.own}), locked ones are not`);
 const s0=await saveSig(p);
 await p.evaluate(()=>{window.__r=v3.renderer;window.__c=v3.canvas;window.__ctx=0;const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t){if(/webgl/i.test(String(t)))window.__ctx++;return g.apply(this,arguments)}});
 const h0=await p.evaluate(()=>v3.hops);
 await visit(p,'lynx');
 check(await waitDen(p,'lynx'),'tapping Shade Lynx shows it in the den in 3D');
 const v1=await p.evaluate(()=>({same:v3.renderer===window.__r&&v3.canvas===window.__c&&$('#petDen').contains(window.__c),ctx:window.__ctx,n:$$('#sheet canvas').length,
   info:$('#petInfo').textContent,eyebrow:$('#petInfo .eyebrow').textContent,trick:!!$('#petInfo .ptk'),viewing:$$('#sheet .petc.viewing').map(c=>c.dataset.pck).join(),
   act:S.pet.act,back:!!$('#petVBack'),make:!!$('#petVAct'),visit:$('#sheet .petcur').classList.contains('visit'),pc:$('#sheet .petcur').style.getPropertyValue('--pc'),label:v3.canvas.getAttribute('aria-label'),visits:v3.visits,hops:v3.hops}));
 check(v1.same&&v1.ctx===0&&v1.n===1,`the model is swapped on the same renderer (no new canvas or WebGL context: ${v1.ctx}, canvases ${v1.n})`);
 check(/Visiting/.test(v1.eyebrow)&&v1.info.includes('Shade Lynx')&&v1.info.includes('Lv 4')&&v1.trick&&v1.info.includes('still your companion'),'the info shows Visiting, the name, level, bonus and trick, and that the companion stays');
 check(v1.viewing==='lynx'&&v1.visit&&!!v1.pc,'the visited card is marked and the den card shows the visit');
 check(v1.act==='fox'&&v1.back&&v1.make,'the companion is unchanged; Make companion and Back are offered');
 check(/Shade Lynx/.test(v1.label||''),'the 3D canvas label names the visiting pet');
 check(v1.visits===1&&v1.hops>h0,'the visitor hops in');
 check(await saveSig(p)===s0,'visiting changes nothing in the save');
 const px=await pixels(p);
 check(px.k==='lynx'&&px.n>px.tot*.04&&px.n<px.tot*.95,`the visiting pet draws on the canvas (${Math.round(px.n/px.tot*100)}% of pixels)`);
 await p.waitForTimeout(400);await p.screenshot({path:shot('denvisits_desktop.png')});
 // cheer and turn on the visitor
 await p.waitForFunction(()=>v3.poseName()==='idle',null,{timeout:5000}).catch(()=>{});
 const c0=await p.evaluate(()=>v3.cheers);await p.click('#petCheer');await p.waitForTimeout(80);
 check(await p.evaluate(c0=>v3.cheers===c0+1&&v3.k==='lynx',c0),'Cheer works on the visiting pet');
 // every owned pet visits, still one renderer
 const ks=await p.evaluate(()=>Object.keys(S.pet.own).filter(k=>k!==S.pet.act));
 let allOk=true;for(const k of ks){await visit(p,k);if(!await waitDen(p,k,8000))allOk=false}
 const v2=await p.evaluate(()=>({ctx:window.__ctx,same:v3.renderer===window.__r,n:$$('#sheet canvas').length,vis:v3.visits,ms:v3.ms/Math.max(1,v3.frames)}));
 check(allOk&&v2.same&&v2.ctx===0&&v2.n===1,`all ${ks.length} owned pets visit on one renderer`);
 check(v2.ms<40,`frame time is fine (${v2.ms.toFixed(1)} ms a frame)`);
 // back to the companion
 await p.click('#petVBack');await p.waitForTimeout(120);
 const bk=await p.evaluate(()=>({k:v3.k,eb:$('#petInfo .eyebrow').textContent,back:!!$('#petVBack'),viewing:$$('#sheet .petc.viewing').length,visit:$('#sheet .petcur').classList.contains('visit'),view:petViewK}));
 check(bk.k==='fox'&&/Companion/.test(bk.eb)&&!bk.back&&!bk.viewing&&!bk.visit&&bk.view==='','"Back to" returns to the companion');
 await visit(p,'owl');await visit(p,'fox');
 check(await p.evaluate(()=>v3.k==='fox'&&petViewK===''&&!$('#petVBack')),'tapping the companion\'s own card also returns to it');
 // training keeps the visit, re-opening from outside does not
 await visit(p,'owl');
 await p.click('#sheet [data-ptr="owl"]');await p.waitForTimeout(150);
 check(await waitDen(p,'owl')&&await p.evaluate(()=>S.pet.own.owl===2&&petViewK==='owl'&&$('#sheet .petc.viewing').dataset.pck==='owl'&&$('#petInfo').textContent.includes('Lv 2')),'training a visiting pet keeps it in the den at its new level');
 await openPetsW(p);
 check(await waitDen(p,'fox')&&await p.evaluate(()=>petViewK===''),'opening the window again shows the companion');
 // make companion from a visit
 await visit(p,'ember');await waitDen(p,'ember');await p.click('#petVAct');await p.waitForTimeout(150);
 check(await waitDen(p,'ember')&&await p.evaluate(()=>S.pet.act==='ember'&&petViewK===''&&/Companion/.test($('#petInfo .eyebrow').textContent)&&$('#sheet .petc.on').dataset.pck==='ember'),'Make companion from a visit makes it the companion');
 check(await p.evaluate(()=>{const x=JSON.parse(localStorage.getItem('hollowgate-v3'));return x.pet.act==='ember'}),'the new companion is saved');
 // 2D mode
 await visit(p,'lynx');await p.click('#petMode');await p.waitForTimeout(120);
 const m2=await p.evaluate(()=>({v3:!!v3,mode:$('#petDen').dataset.mode,src:$('#petDen img').src===petURI('lynx'),set:S.set.p3d}));
 check(!m2.v3&&m2.mode==='2d'&&m2.src&&m2.set===false,'Show 2D on a visitor shows its picture');
 await visit(p,'owl');
 check(await p.evaluate(()=>$('#petDen').dataset.mode==='2d'&&$('#petDen img').src===petURI('owl')&&$('#petDen').classList.contains('hop')&&!v3),'in 2D, visiting swaps the picture and it hops');
 await p.click('#petMode');
 check(await waitDen(p,'owl'),'Show in 3D brings the visitor back in 3D');
 // patch notes
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal();patchNotes(true)});await p.waitForTimeout(300);
 const pn=await p.evaluate(()=>({t:$('#sheet').textContent,ok:$('#pnGo').textContent===PATCH_GO[0]}));
 check(pn.t.includes('What\'s new')&&pn.ok,'patch notes show with the button');
 if(d.v==='v6.6'){await p.click('#pnGo');check(await waitDen(p)&&await p.evaluate(()=>$$('#sheet [data-pview]').length>0),'the patch notes button opens Pets with the den and View buttons')}
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await openPetsW(p);check(await waitDen(p,'fox'),'iPhone 13: the den turns the companion in 3D');
 await p.locator('#sheet [data-pview="lynx"]').scrollIntoViewIfNeeded();await p.locator('#sheet [data-pview="lynx"]').tap();await p.waitForTimeout(700);
 check(await waitDen(p,'lynx'),'iPhone 13: tapping a card shows the pet in the den');
 check(await over(p)<=0,'iPhone 13: nothing wider than the screen ('+(await over(p))+'px over)');
 const ph=await p.evaluate(()=>{const cur=$('#sheet .petcur').getBoundingClientRect(),bt=[...$$('#sheet .petdb button')].map(e=>e.getBoundingClientRect()),vh=innerHeight,lab=$('#sheet .petc.viewing .petvt').getBoundingClientRect(),card=$('#sheet .petc.viewing').getBoundingClientRect();
   return {bout:bt.filter(r=>r.right>cur.right+1||r.left<cur.left-1).length,bh:Math.min(...bt.map(r=>r.height)),n:bt.length,top:cur.top,bot:cur.bottom,vh,lab:lab.left>=card.left&&lab.right<=card.right}});
 check(ph.n===4&&ph.bout===0&&ph.bh>=28,`iPhone 13: the 4 den buttons fit the card (${ph.n}, ${ph.bout} out)`);
 check(ph.top>=-1&&ph.top<ph.vh,'iPhone 13: the den scrolls into view when a pet is tapped');
 check(ph.lab,'iPhone 13: the View label sits inside the card');
 await p.waitForTimeout(300);await p.screenshot({path:shot('denvisits_phone.png')});
 await p.evaluate(()=>{const s=$('#sheet .petgrid');s&&s.scrollIntoView()});await p.waitForTimeout(200);await p.screenshot({path:shot('denvisits_phone_grid.png')});
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await openPetsW(p);
 await p.waitForFunction(()=>$('#petDen')&&$('#petDen').dataset.mode==='2d',null,{timeout:20000}).catch(()=>{});
 await visit(p,'lynx');
 check(await p.evaluate(()=>!v3&&$('#petDen').dataset.mode==='2d'&&$('#petDen img').src===petURI('lynx')&&getComputedStyle($('#petDen img')).visibility==='visible'&&$('#petInfo').textContent.includes('Shade Lynx')),'CDN blocked: visiting shows the 2D picture and the info');
 await ctx.close();
 // ---------------- no companion but pets owned ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','nocomp');
 await p.evaluate(()=>{S.pet.act='';save();closeModal();openPets()});await p.waitForTimeout(150);
 const nc=await p.evaluate(()=>({den:!!$('#petDen'),msg:$('#sheet .petcur').textContent}));
 await visit(p,'owl');
 check(!nc.den&&/No companion/.test(nc.msg)&&await waitDen(p,'owl')&&await p.evaluate(()=>!!$('#petVAct')&&!$('#petVBack')),'with no companion, tapping a pet opens the den for it with Make companion');
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});const n0=errs.length;
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,welcomed:true,patch:'v6.5',
     reach:{0:6},stage:6,wave:3,items:{dice:4,egg:2},pet:{own:{owl:4,ember:1,ray:2},act:'owl',hatched:5,pity:3,day:'',bought:0,free:1},bx:{s1e0:7},set:{b3d:true,p3d:true}};
   p=await open(ctx,U+'/prev/','prev',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   const r=await p.evaluate(()=>{closeModal();S.gold+=10;save();return {u:S.units.length,gold:S.gold}});
   check(errs.length===n0&&r.u===1&&r.gold>=1009,'the previous release opens the save without errors');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>({gold:S.gold,u:S.units.length,dice:S.items.dice,egg:S.items.egg,st:S.stage,own:JSON.stringify(S.pet.own),act:S.pet.act,h:S.pet.hatched,pity:S.pet.pity,bx:S.bx.s1e0}));
   check(r2.gold>=1009&&r2.u===1&&r2.dice===4&&r2.egg===2&&r2.st===6&&r2.bx===7,'the new release keeps everything');
   check(r2.own==='{"owl":4,"ember":1,"ray":2}'&&r2.act==='owl'&&r2.h===5&&r2.pity===3,'pets, levels, companion, hatch count and pity kept');
   await openPetsW(p);await visit(p,'ray');check(await waitDen(p,'ray')&&await p.evaluate(()=>S.pet.act==='owl'),'the old save\'s pets visit the den');
   await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal();S.pet.own.ember=3;save()});
   await p.goto(U+'/prev/');await p.waitForTimeout(1500);await p.evaluate(()=>{closeModal();S.gold+=1;save()});
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   check(await p.evaluate(()=>S.pet.own.ember===3&&S.pet.own.ray===2&&S.pet.act==='owl'),'pets survive being opened by the previous release');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await openPetsW(p);await visit(p,'lynx');check(await waitDen(p,'lynx'),'Claude-link build: a visiting pet in 3D');await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('function petView')&&clH.includes('VISIT66'),'Claude-link complete document has Den Visits');
 check(cg.includes('function petView')&&cg.includes('VISIT66'),'CrazyGames build has Den Visits');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
