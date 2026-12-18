// v4.3 New Heroes banner: a 4th summon banner (5th during the Winter Festival) for the latest hero batch (NEW_BATCH).
// Checks the data (append-only heroes and achievements, codes kept), the 50% rate-up per rarity, a real summon on the
// banner, the collection row (locked / found, tap for details), Index NEW tags, achievements, the tab layout with and
// without the Winter tab, phone and desktop fit, screenshots, patch notes button, old saves, the previous release
// opening a save that has the new banner selected, and the Claude-link and CrazyGames builds.
// The clock is shifted inside the page (Date only), so this test works on any real date.
// v5.7: generalised to whichever batch is latest (NEW_BATCH = last of NEW_BATCHES); the v4.0 batch stays NEW_BATCHES[0] for nw1/nw2.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/prev')?'prev/site/index.html':'site/index.html';r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(f))});
const over=p=>p.evaluate(()=>{let w=0,el='';for(const e of document.querySelectorAll('#v-summon *,#v-heroes *,#sheet *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&r.right>innerWidth+1&&r.right-innerWidth>w){w=r.right-innerWidth;el=e.tagName+'.'+e.className}}if(el)console.log('wide: '+el);return Math.max(w,document.documentElement.scrollWidth-innerWidth)});
const at=(y,m,d,h)=>new Date(y,m,d,h||10,0,0).getTime();
async function player(b,when,opts,init,path){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  await ctx.addInitScript(t=>{const D=Date,off=t-D.now();class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}}window.Date=FD},when);
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/^wide: /.test(m.text()))console.log('  '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8796'+(path||'/'));await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
const NAMES=['Thornwarden Sylva','Zephyr, Gale Archer',"Verdantia, World Tree's Heart",'Raijin, Storm Herald','Lyra, Starlit Huntress','Gaia, the First Garden'];
(async()=>{await new Promise(r=>srv.listen(8796,'127.0.0.1',r));
 const b=await chromium.launch();
 const {ctx,p}=await player(b,at(2026,11,15));
 // ---------------- version, data tables ----------------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.WILDSTORM43,n:Object.keys(CODES).length,old:['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ASCEND27','FRIENDS28','GEARUP29','FORGE30','SNOWFALL31','DUNGEON32','BLOODLINE33','LIVELY34','REBORN35','RIFT36','EXPED37','SHARDS38','OMEN39','ARENA41','REVEAL42'].every(k=>CODES[k]),notes:NOTES.length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH!=='v4.2'&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=23&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems===150&&ver.code.ticket===1,'code WILDSTORM43 gives 150 gems and 1 Summon Ticket');
 const d=await p.evaluate(()=>({len:CH.length,names:NEW_BATCHES[0].ids.map(i=>CH[i].n),ids:NEW_BATCH.ids,pool:newPool(),feat:newFeat(),last:NEW_BATCH===NEW_BATCHES[NEW_BATCHES.length-1],
   want:(()=>{const f={};for(const i of NEW_BATCH.ids)(f[CH[i].r]=f[CH[i].r]||[]).push(i);return f})(),
   ach:(()=>{const i=ACH.findIndex(a=>a.id==='nw1');return i>0&&ACH[i-1].id==='ar3'&&ACH[i+1]&&ACH[i+1].id==='nw2'&&ACH[i+1].t===NEW_BATCHES[0].ids.length})(),
   rw:ACH.filter(a=>/^nw/.test(a.id)).map(a=>a.rw)}));
 check(d.len>=96&&d.names.join('|')===NAMES.join('|')&&d.last,'the first batch is still the six v4.0 heroes (ids 90-95, hero list not reordered) and NEW_BATCH is the latest batch');
 check(d.pool.length===d.ids.length&&d.pool.length>=4&&JSON.stringify(d.feat)===JSON.stringify(d.want),`the banner features the latest batch by rarity (${JSON.stringify(d.feat)})`);
 check(d.ach&&d.rw.every(r=>(r.gems||0)<=800&&(r.ticket||0)<=2),'two achievements appended after the Arena ones, with modest rewards');
 // ---------------- rate-up maths (rollUnit with a list) ----------------
 const rate=await p.evaluate(()=>{const F=newFeat(),rs=Object.keys(F).map(Number).sort((a,b)=>a-b),r1=rs[0],r2=rs[1],out={r1,r2,n1:RAR[r1].n,n2:RAR[r2].n};for(const [lab,f] of [['new',F],['none',null]]){let m=0,hit=0,dv=0,dh=0,old=0;
    for(let i=0;i<6000;i++){const u=rollUnit(1,1,0,r1,f);const r=CH[u.c].r;if(r===r1){m++;if(F[r1].includes(u.c))hit++}else if(r===r2){dv++;if(F[r2].includes(u.c))dh++}if(CH[u.c].ev||CH[u.c].td)old++}
    out[lab]={m:hit/m,dv:dh/Math.max(1,dv),bad:old}}
   const L4=byRarity(4)[0],M5=byRarity(5)[0];let hit=0;for(let i=0;i<400;i++){const u=rollUnit(1,1,0,4,{4:L4,5:M5});if(u.c===L4||u.c===M5)hit++}out.single=hit>100;
   out.empty=CH[rollUnit(1,1,0,5,{5:[],6:[],7:[],8:[],9:[],10:[]}).c]!=null;return out});
 console.log('  rates',JSON.stringify(rate));
 check(rate.new.m>0.55&&rate.new.m<0.8&&rate.none.m<0.4,`${rate.n1} pulls: ${(rate.new.m*100).toFixed(0)}% new heroes on the banner vs ${(rate.none.m*100).toFixed(0)}% without`);
 check(rate.new.dv>0.45&&rate.none.dv<rate.new.dv,`${rate.n2} pulls: ${(rate.new.dv*100).toFixed(0)}% new heroes on the banner`);
 check(rate.new.bad===0&&rate.none.bad===0&&rate.single&&rate.empty,'no event or Tower heroes leak in, single-id rate up (Rate Up, Winter) still works, an empty list is safe');
 // ---------------- the banner ----------------
 await p.evaluate(()=>{S.gems=50000;showTab('summon')});await p.waitForTimeout(300);
 await p.click('#bantabs [data-b="new"]');await p.waitForTimeout(300);
 const bn=await p.evaluate(()=>({banner:S.banner,tabs:document.querySelectorAll('#bantabs .bantab').length,five:document.querySelector('#bantabs').classList.contains('five'),cls:document.querySelector('#banner').classList.contains('newban'),
   h:document.querySelector('#banner h2').textContent,chips:document.querySelectorAll('#banner [data-nh]').length,locked:document.querySelectorAll('#banner .newh.lockd').length,ct:document.querySelector('#banner .newct').textContent,
   arts:[...document.querySelectorAll('#banner .arts img')].every(i=>/^data:image\/svg/.test(i.src)),pressed:document.querySelector('#bantabs [data-b="new"]').getAttribute('aria-pressed')}));
 const BN=await p.evaluate(()=>NEW_BATCH.n),ID=await p.evaluate(()=>NEW_BATCH.ids.slice()),LK=await p.evaluate(()=>NEW_BATCHES.length>1?'newSeen'+NEW_BATCHES.length:'newSeen');
 check(bn.banner==='new'&&bn.pressed==='true'&&bn.cls&&bn.h===BN&&bn.arts,`the New Heroes tab opens the ${BN} banner with hero art`);
 check(bn.tabs===5&&bn.five,'during the Winter Festival there are 5 banner tabs');
 check(bn.chips===6&&bn.locked===6&&/^0 \/ 6/.test(bn.ct),'a new player sees 6 locked heroes and 0 / 6 found');
 await p.click(`#banner [data-nh="${ID[2]}"]`);await p.waitForTimeout(200);
 check(await p.evaluate(()=>document.querySelector('#modal').hidden),'tapping a locked hero shows a hint, not its details');
 // a real summon on the banner passes the batch to rollUnit
 const sm=await p.evaluate(async()=>{const rec=[],orig=rollUnit;window.rollUnit=(...a)=>{rec.push(a[4]);return orig(...a)};
   const n0=S.units.length;await summon(10);closeModal();const got=S.units.length-n0;
   const want=JSON.stringify(newFeat()),fNew=rec.length&&rec.every(f=>f&&JSON.stringify(f)===want);
   rec.length=0;S.banner='std';await summon(10);closeModal();const fStd=rec.length&&rec.every(f=>f==null);
   window.rollUnit=orig;S.banner='new';renderSummon();return {got,fNew,fStd}});
 check(sm.got>0&&sm.fNew&&sm.fStd,'a real x10 on the banner rolls with the new heroes featured, the Standard banner does not');
 // discovering heroes
 // (the real x10 above can roll batch heroes too, so start this check from none found)
 await p.evaluate(ID=>{for(const i of NEW_BATCH.ids)delete S.seen[i];S.seen[ID[0]]=1;S.seen[ID[2]]=1;renderSummon()},ID);await p.waitForTimeout(200);
 const fd=await p.evaluate(([ID,LK])=>({locked:document.querySelectorAll('#banner .newh.lockd').length,ct:document.querySelector('#banner .newct').textContent,nm:document.querySelector(`#banner [data-nh="${ID[0]}"] span`).textContent,v:achVal(LK)}),[ID,LK]);
 check(fd.locked===4&&/^2 \/ 6/.test(fd.ct)&&fd.nm.length>1&&fd.nm!=='???'&&fd.v===2,`found heroes show their name and count (${fd.ct}, achievement value ${fd.v})`);
 await p.screenshot({path:'shots/newbanner_desktop.png'});
 await p.click(`#banner [data-nh="${ID[2]}"]`);await p.waitForTimeout(250);
 const info=await p.evaluate(()=>({open:!document.querySelector('#modal').hidden,h:(document.querySelector('#sheet h2')||{}).textContent}));
 check(info.open&&info.h===await p.evaluate(i=>CH[i].n,ID[2]),'tapping a found hero opens their details');
 await p.evaluate(()=>closeModal());
 await p.evaluate(()=>{for(const b of NEW_BATCHES)for(const i of b.ids)S.seen[i]=1});
 check(await p.evaluate(()=>achVal('newSeen')===6&&ACH.filter(a=>/^nw/.test(a.id)).every(a=>achVal(a.k)>=a.t)),'finding every batch hero completes every New Heroes achievement');
 // Index NEW tags
 await p.evaluate(()=>{showTab('heroes');hv='index';renderHeroes()});await p.waitForTimeout(400);
 const ix=await p.evaluate(()=>({tags:document.querySelectorAll('#v-heroes .tag.nbat').length,on:[...document.querySelectorAll('#v-heroes .tag.nbat')].every(t=>NEW_BATCH.ids.includes(+t.closest('[data-cid]').dataset.cid))}));
 check(ix.tags===ID.length&&ix.on,`the Index marks the ${ID.length} newest heroes NEW`);
 await p.screenshot({path:'shots/newbanner_index_desktop.png'});
 // reload keeps the banner choice
 await p.evaluate(()=>{S.banner='new';save()});await p.reload();await p.waitForTimeout(1300);
 check(await p.evaluate(()=>{showTab('summon');return S.banner==='new'&&document.querySelector('#banner').classList.contains('newban')}),'after a reload the New Heroes banner is still selected');
 await ctx.close();
 // ---------------- after the festival: 4 tabs ----------------
 {const {ctx,p}=await player(b,at(2027,1,10));await p.evaluate(()=>{S.banner='new';showTab('summon')});await p.waitForTimeout(300);
  const t=await p.evaluate(()=>({n:document.querySelectorAll('#bantabs .bantab').length,four:document.querySelector('#bantabs').classList.contains('four'),five:document.querySelector('#bantabs').classList.contains('five')}));
  check(t.n===4&&t.four&&!t.five,'outside the festival there are 4 banner tabs');
  await p.click('#bantabs [data-b="std"]');await p.waitForTimeout(200);
  check(await p.evaluate(()=>S.banner==='std'&&!document.querySelector('#banner').classList.contains('newban')&&/Hollowgate Summon/.test(document.querySelector('#banner h2').textContent)),'switching back to Standard restores the Standard banner');
  await ctx.close();}
 // ---------------- phone (iPhone 13), with and without Winter ----------------
 for(const [lab,when] of [['festival',at(2026,11,20)],['after festival',at(2027,1,10)]]){
  const P=await player(b,when,{...devices['iPhone 13']});const pp=P.p;
  await pp.evaluate(()=>{S.seen[92]=1;S.seen[95]=1;S.banner='new';showTab('summon')});await pp.waitForTimeout(400);
  let ov=await over(pp);check(ov<=1,`${lab}: the Summon tab with the New Heroes banner fits an iPhone 13 (overflow ${ov}px)`);
  const tb=await pp.evaluate(()=>[...document.querySelectorAll('#bantabs .bantab')].map(e=>Math.round(e.getBoundingClientRect().height)));
  check(tb.every(h=>h>=36&&h<=90),`${lab}: banner tabs are a readable size (${tb.join(',')} px tall)`);
  const ch=await pp.evaluate(()=>[...document.querySelectorAll('#banner .newh')].map(e=>{const r=e.getBoundingClientRect();return r.width>=36&&r.right<=innerWidth}).every(Boolean));
  check(ch,`${lab}: the six hero chips are at least 36px wide and on screen`);
  await pp.screenshot({path:`shots/newbanner_phone_${lab.replace(/ /g,'_')}.png`});
  await pp.evaluate(()=>{showTab('heroes');hv='index';renderHeroes()});await pp.waitForTimeout(300);ov=await over(pp);
  check(ov<=1,`${lab}: the Index with NEW tags fits the phone (overflow ${ov}px)`);
  await P.ctx.close();}
 // ---------------- old saves ----------------
 for(const [label,banner] of [['an old v4.2 save',undefined],['a save with an unknown banner','zzz'],['a save with the Winter banner after the festival','win']]){
   const init={fn:a=>{const s={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,units:[{id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:92,lv:5,xp:0,g:[1,2,3,4,5],t:'brave'}],team:[1,2],uid:3,seen:{3:1,92:1},welcomed:true,patch:'v4.2'};if(a)s.banner=a;localStorage.setItem('hollowgate-v3',JSON.stringify(s))},arg:banner};
   const Q=await player(b,at(2027,1,12),null,init);
   const r=await Q.p.evaluate(()=>{showTab('summon');return {gold:S.gold,gems:S.gems,units:S.units.map(u=>u.c).join(),h:document.querySelector('#banner h2').textContent,v:achVal('newSeen')}});console.log('  '+JSON.stringify(r));
   check(r.gold>=1234&&r.gems>=5678&&r.units==='3,92'&&r.h.length>0&&r.v===1,`${label} keeps its gold, gems and heroes and the Summon tab works (${r.h})`);
   await Q.ctx.close();
 }
 // ---------------- the previous release opening a save with the new banner selected ----------------
 if(fs.existsSync('prev/site/index.html')){
   const init={fn:()=>{const s={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:90,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,seen:{90:1},welcomed:true,patch:'v9.9',banner:'new'};localStorage.setItem('hollowgate-v3',JSON.stringify(s))}};
   const Q=await player(b,at(2027,1,12),null,init,'/prev/');const n0=errs.length;
   const r=await Q.p.evaluate(async()=>{showTab('summon');S.gems+=2000;await summon(10);closeModal();return {gold:S.gold,units:S.units.length,c0:S.units[0].c,h:document.querySelector('#banner h2').textContent}});console.log('  '+JSON.stringify(r),errs.slice(n0));
   check(r.gold>=999&&r.units>=2&&r.c0===90&&r.h.length>0&&errs.length===n0,`the previous release opens a save with the new banner chosen, shows a normal banner (${r.h}) and summons`);
   await Q.ctx.close();
 } else console.log('  (no previous release build to check)');
 // patch notes button opens the New Heroes banner
 {const {ctx,p}=await player(b,at(2026,11,15));const pn=await p.evaluate(()=>{S.patch='v4.2';S.banner='std';patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();
   return ok&&tab===PATCH_GO[1]&&(PATCH_GO[2]!=='newban'||(S.banner==='new'&&document.querySelector('#banner').classList.contains('newban')))});
  check(pn,'the patch notes button goes to the right place');
  await p.evaluate(()=>{S.patch='v4.2';patchNotes()});await p.waitForTimeout(200);await p.screenshot({path:'shots/newbanner_notes_desktop.png'});await ctx.close();}
 // Claude-link and CrazyGames builds have the banner
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function newBanHTML')&&cl.includes('NEW_BATCH'),'Claude-link build has the New Heroes banner');
 check(cg.includes('function newBanHTML')&&cg.includes('WILDSTORM43'),'CrazyGames build has the New Heroes banner');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL newbanner: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
