// v5.7 Tide & Ember: six new heroes appended to CH (ids 96-101), the 'trident' weapon art value (2D + 3D),
// NEW_BATCHES history (the banner features the latest batch, the v4.0 batch keeps its own achievements), nw3/nw4.
// Checks: append-only hero list (same names as the previous release), data and pools, power between rarity peers,
// a real battle with the new abilities (shield, meteor, heal, barrage, quake, revive), 2D art without broken values,
// 3D models with the trident under budget and a viewer that draws, achievements per batch, old saves, phone and
// desktop fit with screenshots, the patch notes button, and the Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/prev')?'prev/site/index.html':'site/index.html';r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(f))});
const over=p=>p.evaluate(()=>{let w=0,el='';for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&r.right>innerWidth+1&&r.right-innerWidth>w){w=r.right-innerWidth;el=e.tagName+'.'+e.className}}if(el)console.log('wide: '+el);return Math.max(w,document.documentElement.scrollWidth-innerWidth)});
async function pixels(p){const el=await p.$('#v3wrap');const b64=(await el.screenshot()).toString('base64');
  return p.evaluate(async b64=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();const c=document.createElement('canvas');c.width=120;c.height=120;const g=c.getContext('2d');g.drawImage(i,0,0,120,120);
    const d=g.getImageData(0,0,120,120).data;const bg=[d[0],d[1],d[2]];let s=0,s2=0,diff=0,n=d.length/4;
    for(let k=0;k<d.length;k+=4){const v=(d[k]+d[k+1]+d[k+2])/3;s+=v;s2+=v*v;if(Math.abs(d[k]-bg[0])+Math.abs(d[k+1]-bg[1])+Math.abs(d[k+2]-bg[2])>60)diff++}
    return {variance:Math.round(s2/n-(s/n)**2),changed:+(diff/n*100).toFixed(1)}},b64)}
async function player(b,opts,init,pth){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/^wide: /.test(m.text()))console.log('  '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto('http://127.0.0.1:8797'+(pth||'/'));await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed)S.welcomed=true;S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
const PLAN=[[96,'Coralind, Reef Paladin',6,'vanguard','water'],[97,'Pyrrha, Cinder Oracle',6,'mage','fire'],[98,'Maelis, Tide of Mercy',7,'support','water'],
  [99,'Solenne, Sunfall Archer',8,'ranger','fire'],[100,'Abyssor, the Deep Bulwark',9,'vanguard','water'],[101,'Ashara, the First Hearth',10,'support','fire']];
(async()=>{await new Promise(r=>srv.listen(8797,'127.0.0.1',r));
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const {ctx,p}=await player(b);
 // ---------------- version ----------------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.TIDE57,n:Object.keys(CODES).length,old:['HOLLOWGATE','WILDSTORM43','HOLD56','CLIMB55','TOWER54'].every(k=>CODES[k]),notes:NOTES.length}));
 if(ver.PATCH!=='v5.7')check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH_NAME&&ver.PATCH_GO&&ver.PATCH_GO[0]&&ver.PATCH_GO[1]&&ver.notes>=3&&ver.notes<=5,`a later version is set (${ver.PATCH}); the v5.7 patch-notes checks run only while v5.7 is current`);
 else check(ver.PATCH==='v5.7'&&ver.PATCH_NAME==='Tide & Ember'&&ver.PATCH_GO[1]==='summon'&&ver.PATCH_GO[2]==='newban'&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" opens the New Heroes banner, ${ver.notes} notes`);
 check(ver.old&&ver.n>=37&&ver.code&&ver.code.gems===100&&ver.code.ticket===1,`code TIDE57 added (100 gems, 1 ticket), old codes kept (${ver.n} codes)`);
 // ---------------- append-only hero list ----------------
 const now=await p.evaluate(()=>CH.map(c=>c.n));
 let prevNames=null;
 if(fs.existsSync('prev/site/index.html')){const Q=await player(b,null,null,'/prev/');prevNames=await Q.p.evaluate(()=>CH.map(c=>c.n));await Q.ctx.close()}
 check(prevNames&&prevNames.length>=96&&prevNames.every((n,i)=>now[i]===n)&&now.length>=102&&now.length>=prevNames.length,`the hero list only grew: ${prevNames?prevNames.length:'?'} -> ${now.length}, every old hero keeps its position`);
 const d=await p.evaluate(PLAN=>{const out={bad:[]};for(const [i,n,r,role,el] of PLAN){const c=CH[i];if(!c||c.n!==n||c.r!==r||c.role!==role||c.el!==el||c.ev||c.td)out.bad.push(i+' '+(c&&c.n));
     if(!byRarity(r).includes(i))out.bad.push(i+' not in pool')}
   out.batch=JSON.stringify(NEW_BATCH.ids);out.first=JSON.stringify(NEW_BATCHES[0].ids);out.name=NEW_BATCH.n;
   out.pas=PLAN.every(([i])=>CH[i].ps.every(x=>typeof x.v==='number'&&x.v>0)&&CH[i].ab.cd>0&&CH[i].ab.v>0&&CH[i].lore&&CH[i].evo);
   // power between the peers of the same rarity (same grades, no trait, level 1)
   out.pw=PLAN.map(([i,,r])=>{const pw=ci=>{const u=mkUnit(ci,9999,1);u.g=[6,6,6,6,6];u.t='sturdy';u.m=null;u.lv=1;u.aw=0;return power(u)};
     const peers=byRarity(r).filter(x=>x!==i&&!CH[x].td).map(pw).sort((a,b)=>a-b);return {i,me:pw(i),lo:peers[0],hi:peers[peers.length-1]}});
   return out},PLAN);
 check(!d.bad.length,`ids 96-101 are the six planned heroes with rarity, role and element, in the summon pools${d.bad.length?': '+d.bad.join('; '):''}`);
 check(d.pas,'every new hero has an ability, positive passives, an evolution and lore');
 console.log('  power',JSON.stringify(d.pw));
 check(d.pw.every(x=>x.me>=x.lo*.85&&x.me<=x.hi*1.25),'each new hero\'s power sits among its rarity peers (within the range, a Vanguard\'s HP may lift it up to 25% above)');
 check(d.batch==='[96,97,98,99,100,101]'&&d.first==='[90,91,92,93,94,95]'&&d.name==='Tide & Ember','NEW_BATCH is Tide & Ember (96-101); the v4.0 batch stays first in NEW_BATCHES');
 // ---------------- a real battle with the new heroes ----------------
 const bt=await p.evaluate(()=>{const mk=lv=>[96,97,98,99,100,101].map((c,k)=>{const u=mkUnit(c,5000+k,1);u.lv=lv;return u});
   // every new ability cast directly once (deterministic), then real waves of a stage with level 1 heroes
   const tank=B=>{for(const e of B.en){e.max*=1e4;e.hp=e.max}return B};const B0=tank(newBattle(mk(1),{st:8,w:10,asc:0}));const types=[];for(const a of B0.al){cast(B0,a);for(const e of B0.ev.splice(0))if(e.k==='cast')types.push(e.t)}
   const kinds=new Set();let t=0,n=0,nan=false,waves=0;
   for(let w=1;w<=10;w++){const B=newBattle(mk(1),{st:8,w,asc:0});for(let k=0;k<2400&&B.phase==='fight';k++){step(B,.05);t+=.05;for(const e of B.ev.splice(0)){kinds.add(e.k==='cast'?'cast:'+e.t:e.k);n++}}
     if(B.al.some(a=>!isFinite(a.hp)||!isFinite(a.max))||B.en.some(e=>!isFinite(e.hp)))nan=true;if(B.phase!=='fight')waves++}
   // a long fight against very tough enemies: every ability comes round several times
   {const B=tank(newBattle(mk(1),{st:8,w:5,asc:0}));for(let k=0;k<800&&B.phase==='fight';k++){step(B,.05);t+=.05;for(const e of B.ev.splice(0)){kinds.add(e.k==='cast'?'cast:'+e.t:e.k);n++}}if(B.al.some(a=>!isFinite(a.hp))||B.en.some(e=>!isFinite(e.hp)))nan=true}
   // a fallen ally is brought back by Ashara's Rekindle
   const B2=newBattle(mk(1).slice(5).concat(mk(1).slice(0,1)),{st:3,w:2,asc:0});B2.al[1].alive=false;B2.al[1].hp=0;cast(B2,B2.al[0]);
   const rev=B2.ev.some(e=>e.k==='revive')&&B2.al[1].alive&&B2.al[1].hp>=B2.al[1].max*.99;
   return {t:Math.round(t),n,waves,types:types.join(),kinds:[...kinds].filter(k=>/^cast/.test(k)).join(),rev,nan}});
 console.log('  battle',JSON.stringify(bt));
 check(bt.types==='shield,meteor,heal,barrage,quake,revive',`each new ability casts (${bt.types})`);
 check(bt.n>50&&bt.waves===10&&!bt.nan&&['shield','meteor','heal','barrage','quake','revive'].every(k=>bt.kinds.includes('cast:'+k)),`10 real waves with all six finish and a long fight casts every ability (${bt.t}s, ${bt.n} events, ${bt.kinds}) with no broken numbers`);
 check(bt.rev,'Ashara\'s Rekindle brings a fallen ally back');
 // ---------------- 2D art ----------------
 const art=await p.evaluate(()=>[96,97,98,99,100,101].map(i=>{const out=[];for(const evo of [0,1])for(const an of [0,1]){const s=decodeURIComponent(heroURI(i,evo,1,an).replace(/^data:image\/svg\+xml[^,]*,/,''));out.push(s)}
   // the trident draws 3 metal prongs and a crossbar where a spear draws 1 head: compare the same hero holding a spear
   let tri=true;if([96,100].includes(i)){const c=CH[i],w=c.art.w,n=x=>(x.match(/url\(#mt\)/g)||[]).length,a=heroSVG(i,0,1,0);c.art.w=['spear',w[1]];const b=heroSVG(i,0,1,0);c.art.w=w;tri=n(a)===n(b)+3}
   return {i,ok:out.every(s=>s.length>2000&&!/undefined|NaN/.test(s)),tri}}));
 check(art.every(a=>a.ok),'2D art (normal, evolved, animated) draws for all six with no undefined or NaN');
 check(art.every(a=>a.tri),'Coralind and Abyssor hold the new trident in 2D');
 // ---------------- 3D ----------------
 const m3=await p.evaluate(async()=>{const T3=await loadThree();const out={bad:[],m:{}};for(const i of [96,97,98,99,100,101])for(const evo of [0,1]){try{const h=makeHero3D(T3,CH[i],!!evo,i);h.update(1,.016);h.pose('attack',1);for(let k=0;k<40;k++)h.update(1+k*.03,.03);out.m[i+(evo?'e':'')]=h.meshes()}catch(e){out.bad.push(i+': '+e.message)}}
   // the trident adds its own prongs: compare with the same hero holding a spear
   const c=JSON.parse(JSON.stringify(CH[96]));const sp=Object.assign({},CH[96],{art:Object.assign({},CH[96].art,{w:['spear','shield']})});
   out.tri=makeHero3D(T3,CH[96],false,96).meshes(),out.spear=makeHero3D(T3,sp,false,96).meshes();return out});
 console.log('  meshes',JSON.stringify(m3.m));
 check(!m3.bad.length&&Object.values(m3.m).every(n=>n>40&&n<400),`3D models build for all six (normal + evolved) under 400 meshes${m3.bad.length?': '+m3.bad.join('; '):''}`);
 check(m3.tri>m3.spear,`the trident has its own 3D model (${m3.tri} meshes vs ${m3.spear} with a spear)`);
 const uid=await p.evaluate(()=>{const u=mkUnit(100,S.uid++,1);S.units.push(u);S.seen[100]=1;save();return u.id});
 await p.evaluate(id=>{showTab('heroes');openUnit(id)},uid);await p.waitForTimeout(500);
 await p.screenshot({path:'shots/tideember_unit_desktop.png'});
 await p.click('#v3Btn');
 const drew=await p.waitForFunction(()=>typeof v3!=='undefined'&&v3&&v3.frames>=8,null,{timeout:20000}).then(()=>true,()=>false);
 const px=drew?await pixels(p):{variance:0,changed:0};
 check(drew&&px.variance>150&&px.changed>4,`Abyssor's 3D viewer draws (variance ${px.variance}, ${px.changed}% drawn)`);
 await p.waitForTimeout(300);await p.screenshot({path:'shots/tideember_3d_desktop.png'});
 await p.evaluate(()=>{try{stop3D()}catch(e){}closeModal()});
 // ---------------- achievements per batch ----------------
 const ac=await p.evaluate(()=>{const keep=Object.assign({},S.seen);for(const b of NEW_BATCHES)for(const i of b.ids)delete S.seen[i];S.seen[90]=1;
   const a={old1:achVal('newSeen'),new0:achVal('newSeen2')};S.seen[96]=1;S.seen[98]=1;a.new2=achVal('newSeen2');a.old1b=achVal('newSeen');
   const i=ACH.findIndex(x=>x.id==='nw3');a.pos=i>0&&ACH[i-1].id==='pf1'&&ACH[i+1].id==='nw4'&&ACH[i].k==='newSeen2'&&ACH[i+1].k==='newSeen2'&&ACH[i+1].t<=6&&ACH[i].rw.gems<=200&&ACH[i+1].rw.gems<=800;
   a.uniq=new Set(ACH.map(x=>x.id)).size===ACH.length;a.nw2=ACH.find(x=>x.id==='nw2').k==='newSeen'&&ACH.find(x=>x.id==='nw2').t===6;a.unk=achVal('newSeen9');S.seen=keep;return a});
 check(ac.old1===1&&ac.new0===0&&ac.new2===2&&ac.old1b===1,'Wildwood & Storm and Tide & Ember heroes count for their own achievements');
 check(ac.pos&&ac.uniq&&ac.nw2&&ac.unk===0,'nw3/nw4 appended at the end with modest rewards; nw1/nw2 still track Wildwood & Storm');
 // ---------------- the banner and the Index on desktop ----------------
 await p.evaluate(()=>{S.banner='new';showTab('summon')});await p.waitForTimeout(400);
 const bn=await p.evaluate(()=>({h:document.querySelector('#banner h2').textContent,chips:[...document.querySelectorAll('#banner [data-nh]')].map(e=>+e.dataset.nh).join(),txt:document.querySelector('#banner p').textContent}));
 check(bn.h==='Tide & Ember'&&bn.chips.split(',').sort().join()==='100,101,96,97,98,99'&&/Divine/.test(bn.txt)&&/Primordial/.test(bn.txt),`the New Heroes banner shows Tide & Ember with its six heroes (${bn.txt.slice(0,90)}...)`);
 await p.screenshot({path:'shots/tideember_banner_desktop.png'});
 await p.click('#banner [data-nh="100"]');await p.waitForTimeout(300);
 check(await p.evaluate(()=>!document.querySelector('#modal').hidden&&/Abyssor/.test(document.querySelector('#sheet').textContent)),'tapping a found batch hero opens their details');
 await p.screenshot({path:'shots/tideember_info_desktop.png'});await p.evaluate(()=>closeModal());
 // patch notes button
 if(await p.evaluate(()=>PATCH==='v5.7')){
 const pn=await p.evaluate(()=>{S.patch='v5.6';S.banner='std';patchNotes();const ok=!!document.querySelector('#pnGo');if(ok)document.querySelector('#pnGo').click();return ok&&tab==='summon'&&S.banner==='new'&&document.querySelector('#banner').classList.contains('newban')});
 check(pn,'the patch notes button opens the Tide & Ember banner');
 }
 await p.evaluate(()=>{S.patch='v5.6';patchNotes()});await p.waitForTimeout(200);await p.screenshot({path:'shots/tideember_notes_desktop.png'});
 check(await over(p)<=1,'patch notes fit on desktop');await p.evaluate(()=>closeModal());
 await ctx.close();
 // ---------------- phone (iPhone 13) ----------------
 {const P=await player(b,{...devices['iPhone 13']});const pp=P.p;
  await pp.evaluate(()=>{for(const i of [96,99,101])S.seen[i]=1;S.banner='new';showTab('summon')});await pp.waitForTimeout(400);
  let ov=await over(pp);check(ov<=1,`phone: the Tide & Ember banner fits an iPhone 13 (overflow ${ov}px)`);
  await pp.screenshot({path:'shots/tideember_banner_phone.png'});
  const uid=await pp.evaluate(()=>{const u=mkUnit(101,S.uid++,1);S.units.push(u);save();return u.id});
  await pp.evaluate(id=>{showTab('heroes');openUnit(id)},uid);await pp.waitForTimeout(400);
  ov=await over(pp);check(ov<=1,`phone: Ashara's hero page (4 passives) fits (overflow ${ov}px)`);
  await pp.screenshot({path:'shots/tideember_unit_phone.png'});
  await pp.evaluate(()=>{closeModal();openInfo(97)});await pp.waitForTimeout(300);
  ov=await over(pp);check(ov<=1,`phone: Pyrrha's Index details fit (overflow ${ov}px)`);await pp.screenshot({path:'shots/tideember_info_phone.png'});
  await pp.evaluate(()=>{closeModal();showTab('heroes');hv='index';renderHeroes()});await pp.waitForTimeout(400);
  const ix=await pp.evaluate(()=>({tags:document.querySelectorAll('#v-heroes .tag.nbat').length}));
  ov=await over(pp);check(ov<=1&&ix.tags===6,`phone: the Index fits and tags the 6 new heroes (overflow ${ov}px)`);
  await pp.evaluate(()=>{S.patch='v5.6';patchNotes()});await pp.waitForTimeout(200);ov=await over(pp);check(ov<=1,`phone: patch notes fit (overflow ${ov}px)`);
  await pp.screenshot({path:'shots/tideember_notes_phone.png'});
  await P.ctx.close();}
 // ---------------- old saves ----------------
 for(const [label,extra] of [['a v5.6 save that found the Wildwood & Storm heroes',{seen:{3:1,90:1,91:1,92:1,93:1,94:1,95:1},banner:'new'}],['an old save with no banner',{seen:{3:1}}]]){
   const init={fn:a=>{const s=Object.assign({v:3,created:1764000000000,savedAt:Date.now(),gold:4321,gems:8765,units:[{id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'sturdy'},{id:2,c:95,lv:5,xp:0,g:[1,2,3,4,5],t:'sturdy'}],team:[1,2],uid:3,welcomed:true,patch:'v5.6'},a);localStorage.setItem('hollowgate-v3',JSON.stringify(s))},arg:extra};
   const Q=await player(b,null,init);
   const r=await Q.p.evaluate(()=>{showTab('summon');return {gold:S.gold,gems:S.gems,units:S.units.map(u=>u.c).join(),h:document.querySelector('#banner h2').textContent,old:achVal('newSeen'),nw:achVal('newSeen2')}});console.log('  '+JSON.stringify(r));
   check(r.gold>=4321&&r.gems>=8765&&r.units==='3,95'&&r.h.length>0&&r.nw===0&&(extra.banner?r.old===6:r.old===0),`${label} keeps its gold, gems, heroes and achievement progress`);
   await Q.ctx.close();
 }
 // the previous release opening a save that owns a new hero (an older tab still open somewhere)
 if(fs.existsSync('prev/site/index.html')){
   const init={fn:()=>{const s={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'sturdy'},{id:2,c:101,lv:9,xp:0,g:[3,3,3,3,3],t:'sturdy'}],team:[1],uid:3,seen:{3:1,101:1},welcomed:true,patch:'v9.9'};localStorage.setItem('hollowgate-v3',JSON.stringify(s))}};
   const Q=await player(b,null,init,'/prev/');const n0=errs.length;
   const r=await Q.p.evaluate(()=>({gold:S.gold,units:S.units.map(u=>u.c).join()}));console.log('  prev '+JSON.stringify(r),errs.slice(n0));
   check(r.gold>=999&&r.units.startsWith('3'),'the previous release still opens a save that has a new hero (it can not show it, but keeps the rest)');
   errs.length=n0;// the previous page may log its own complaint about an unknown hero; that is the old page, not this release
   await Q.ctx.close();
 }
 // ---------------- builds ----------------
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('Ashara, the First Hearth')&&cl.includes("case'trident'")&&cl.includes('NEW_BATCHES'),'Claude-link build has the new heroes and the trident');
 check(cg.includes('Ashara, the First Hearth')&&cg.includes('TIDE57'),'CrazyGames build has the new heroes');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL tideember: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
