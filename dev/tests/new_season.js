// v4.5 Season Pass (dev/src/season.js): a free monthly pass on the Quests tab. Season XP from daily quests, the daily bonus,
// the daily login, dungeon quests, achievements and expeditions fills 30 reward tiers; Bonus Chests past tier 30.
// Checks the data (12 themes, 30 modest rewards, codes kept, achievement appended), earning XP through the real buttons,
// claiming one tier and Claim all, the Quests badge, finishing a season, Bonus Chests, the month change giving unclaimed
// rewards automatically, reload, old and broken saves, the previous release opening a save with a pass, phone and desktop
// fit with screenshots, patch notes, and the Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/prev')?'prev/site/index.html':'site/index.html';r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(f))});
const over=p=>p.evaluate(()=>{let w=0,el='';for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&r.right>innerWidth+1&&r.right-innerWidth>w){w=r.right-innerWidth;el=e.tagName+'.'+e.className+'#'+e.id}}if(el)console.log('wide: '+el+' '+w);return Math.round(w)});
const docW=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
async function player(b,opts,init,path){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/^wide: /.test(m.text()))console.log('  '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8798'+(path||'/'));await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
const seed=()=>{S.gems=1000;S.gold=50000;const mk=(id,c)=>({id,c,lv:30,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});S.units=[mk(1,3),mk(2,10),mk(3,20),mk(4,30)];S.team=[1,2,3,4];S.uid=5;save()};
(async()=>{await new Promise(r=>srv.listen(8798,'127.0.0.1',r));
 const b=await chromium.launch();
 const {ctx,p}=await player(b);
 // ---------------- version, data ----------------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.SEASON45,n:Object.keys(CODES).length,notes:NOTES.length,
   old:['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ASCEND27','FRIENDS28','GEARUP29','FORGE30','SNOWFALL31','DUNGEON32','BLOODLINE33','LIVELY34','REBORN35','RIFT36','EXPED37','SHARDS38','OMEN39','ARENA41','REVEAL42','WILDSTORM43','HATCH44'].every(k=>CODES[k])}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&!['v4.3','v4.4'].includes(ver.PATCH)&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=25&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems<=150&&Object.keys(ver.code).length<=2,'code SEASON45 is modest');
 const d=await p.evaluate(()=>{const tot={};for(const rw of SS_RW)for(const k in rw)tot[k]=(tot[k]||0)+rw[k];
   const i=ACH.findIndex(a=>a.id==='ss1');
   return {themes:SS_THEMES.length,names:new Set(SS_THEMES.map(t=>t.n)).size,tiers:SS_RW.length===SS_TIERS&&SS_TIERS===30,keys:SS_RW.every(rw=>Object.keys(rw).every(k=>k==='gems'||k==='gold'||ITEMS[k])),
     tot,ach:i>0&&ACH[i-1].id==='pt3'&&(ACH[i].rw.gems||0)<=500,uniq:new Set(ACH.map(a=>a.id)).size===ACH.length}});
 check(d.themes===12&&d.names===12&&d.tiers&&d.keys,'12 monthly themes and 30 reward tiers, every reward a real item');
 check(d.tot.gems<=1500&&(d.tot.ticket||0)<=12&&!d.tot.charm,`a full season stays modest (${d.tot.gems} gems, ${d.tot.ticket} tickets, ${d.tot.egg} eggs)`);
 check(d.ach&&d.uniq,'Season Finisher achievement appended after pt3, ids unique');
 // ---------------- fresh player: the pass on the Quests tab ----------------
 await p.evaluate(seed);
 await p.evaluate(()=>showTab('quests'));await p.waitForTimeout(300);
 const f0=await p.evaluate(()=>({panel:!!document.querySelector('#v-quests #ssP'),cells:document.querySelectorAll('#ssTrack .sst').length,can:document.querySelectorAll('#ssTrack .sst.can').length,
   h:document.querySelector('#ssP h3').textContent,theme:ssTheme().n,id:S.ss.id,month:today().slice(0,7),all:document.querySelector('#ssAll').disabled,xp:S.ss.xp}));
 check(f0.panel&&f0.cells===30&&f0.can===0&&f0.all&&f0.xp===0,'a new player sees the Season Pass on the Quests tab: 30 tiers, nothing to claim yet');
 check(f0.id===f0.month&&f0.h.includes(f0.theme)&&f0.h.includes('Tier 0'),`the season is this month (${f0.id}, "${f0.theme}")`);
 await p.screenshot({path:'shots/season_new_desktop.png'});
 // ---------------- earning XP through the real buttons ----------------
 const e1=await p.evaluate(()=>{const x0=S.ss.xp;document.querySelector('#loginBtn').click();const x1=S.ss.xp;
   const dq=dailyQuests();for(const q of dq)S.daily.p[q.k]=q.t;renderQuests();
   for(const q of dq)document.querySelector(`#v-quests [data-dq="${q.k}"]`).click();const x2=S.ss.xp;
   document.querySelector('#dBonus').click();const x3=S.ss.xp;return {login:x1-x0,quests:x2-x1,bonus:x3-x2,tier:ssTier(S.ss.xp),st:S.st.ssXP}});
 check(e1.login===50&&e1.quests===400&&e1.bonus===150&&e1.st===600,`the login (+${e1.login}), four daily quests (+${e1.quests}) and the daily bonus (+${e1.bonus}) give Season XP`);
 check(e1.tier===1,'a full day of quests reaches tier 1');
 const e2=await p.evaluate(()=>{const x0=S.ss.xp;S.st.kills=600;renderQuests();const b=document.querySelector('#v-quests [data-ach="k1"]');if(b)b.click();const x1=S.ss.xp;
   return {ach:x1-x0,exp:expClaim.toString().includes("ssAdd('exp')"),dg:claimDgQ.toString().includes("ssAdd('dungeon')")}});
 check(e2.ach===50&&e2.exp&&e2.dg,'achievements give Season XP, and expeditions and dungeon quests are hooked up');
 // the Quests badge and claiming
 const c1=await p.evaluate(()=>{S.ss.xp=2600;S.ss.cl=[];renderQuests();renderBadge();const ready=ssReady(),badge=+(document.querySelector('#t-quests .badge')||{}).textContent||0;
   const can=document.querySelectorAll('#ssTrack .sst.can').length;const g0=S.gems,d0=S.items.dice||0;
   document.querySelector('#ssTrack [data-sst="1"]').click();const g1=S.gems;document.querySelector('#ssTrack [data-sst="2"]').click();
   const locked=document.querySelector('#ssTrack [data-sst="9"]');locked.click();
   return {ready,badge,can,gem:g1-g0,dice:(S.items.dice||0)-d0,cl:S.ss.cl.join(),lockedNo:!S.ss.cl.includes(9),all:document.querySelector('#ssAll').textContent}});
 check(c1.ready===5&&c1.can===5&&c1.badge>=5,`2,600 XP is tier 5: 5 tiers ready, counted on the Quests badge (${c1.badge})`);
 check(c1.gem===60&&c1.dice===2&&c1.cl==='1,2'&&c1.lockedNo,'tapping a ready tier claims its reward; a locked tier does nothing');
 await p.screenshot({path:'shots/season_ready_desktop.png'});
 const c2=await p.evaluate(()=>{const t0=S.items.ticket||0,g0=S.gems;document.querySelector('#ssAll').click();return {cl:S.ss.cl.join(),t:(S.items.ticket||0)-t0,g:S.gems-g0,dis:document.querySelector('#ssAll').disabled,again:Object.keys(ssClaimAll()).length}});
 check(c2.cl==='1,2,3,4,5'&&c2.t===1&&c2.g===100&&c2.dis&&c2.again===0,'Claim all takes tiers 3 to 5 once (+1 ticket, +100 gems), then there is nothing left');
 // reload keeps it
 await p.reload();await p.waitForTimeout(1200);
 check(await p.evaluate(()=>S.ss.cl.join()==='1,2,3,4,5'&&S.ss.xp>=2600&&S.ss.id===today().slice(0,7)),'after a reload the pass, XP and claimed tiers are kept (since v4.8 the battle in the background can add play XP)');
 // ---------------- finishing the season, Bonus Chests ----------------
 const fin=await p.evaluate(()=>{closeModal();S.ss.xp=14990;S.ss.fin=0;S.st.ssDone=0;ssAdd('daily');const a={fin:S.ss.fin,done:S.st.ssDone,ach:achVal('ssDone'),tier:ssTier(S.ss.xp)};
   ssAdd('daily');a.done2=S.st.ssDone;S.ss.xp=15000+2*SS_BX_XP+300;showTab('quests');renderQuests();a.ready=ssReady();a.bx=!!document.querySelector('#ssBx');
   const g0=S.gems;document.querySelector('#ssBx').click();a.gem=S.gems-g0;a.bxN=S.ss.bx;
   S.ss.xp=15000+99*SS_BX_XP;renderQuests();a.cap=ssBxOpen(S.ss);return a});
 check(fin.tier===30&&fin.fin===1&&fin.done===1&&fin.done2===1&&fin.ach===1,'reaching tier 30 finishes the season once (Season Finisher ready)');
 check(fin.bx&&fin.gem===50&&fin.bxN===1&&fin.cap===5,'past tier 30 Bonus Chests open every 1,000 XP (50 gems each, 5 a season at most)');
 await p.evaluate(()=>{S.ss.xp=15000+2*SS_BX_XP+300;S.ss.bx=1;renderQuests();document.querySelector('#ssP').scrollIntoView()});await p.waitForTimeout(150);
 await p.screenshot({path:'shots/season_finished_desktop.png'});
 // ---------------- a new month: unclaimed rewards are given, the pass starts over ----------------
 const roll=await p.evaluate(()=>{S.ss={id:'2026-01',xp:3200,cl:[1,3],bx:0,fin:0,got:null};const g0=S.gems,t0=S.items.ticket||0,o0=S.items.orb||0,tm0=S.items.tome||0,w0=S.items.wisdom||0,f0=S.items.fortune||0;
   showTab('quests');renderQuests();const o={id:S.ss.id,xp:S.ss.xp,cl:S.ss.cl.length,gems:S.gems-g0,ticket:(S.items.ticket||0)-t0,orb:(S.items.orb||0)-o0,tome:(S.items.tome||0)-tm0,wis:(S.items.wisdom||0)-w0,fort:(S.items.fortune||0)-f0,got:JSON.stringify(S.ss.got),box:!!document.querySelector('.ssgot')};
   // the same check again gives nothing twice
   const g1=S.gems;ssState();o.twice=S.gems-g1;return o});
 // tier 6 reached (3200 XP), 1 and 3 claimed: 2 dice:2, 4 wisdom:1, 5 ticket:1+gems:100, 6 gems:60
 check(roll.id===f0.month&&roll.xp===0&&roll.cl===0,'a new month starts a fresh pass');
 check(roll.gems===160&&roll.ticket===1&&roll.wis===1&&roll.twice===0&&roll.box,`last season's unclaimed tiers were given automatically, once (${roll.got})`);
 await p.screenshot({path:'shots/season_newmonth_desktop.png'});
 await p.evaluate(()=>document.querySelector('#ssGotX').click());
 check(await p.evaluate(()=>S.ss.got===null&&!document.querySelector('.ssgot')),'the "added for you" note closes with OK');
 // ---------------- patch notes ----------------
 await p.evaluate(()=>{showTab('battle');S.patch='v4.4';patchNotes()});await p.waitForTimeout(200);
 const pn=await p.evaluate(()=>!!document.querySelector('#pnGo'));await p.screenshot({path:'shots/season_patchnotes_desktop.png'});
 await p.click('#pnGo');await p.waitForTimeout(300);
 // later patches point the button elsewhere: only expect the Season Pass while it is v4.5's button
 check(pn&&await p.evaluate(()=>PATCH_GO[2]==='season'?tab==='quests'&&!!document.querySelector('#ssP')&&S.patch===PATCH:tab===PATCH_GO[1]&&S.patch===PATCH),'the patch notes button opens its tab (the Season Pass on Quests in v4.5)');
 await ctx.close();
 // ---------------- phone (iPhone 13) ----------------
 {const P=await player(b,{...devices['iPhone 13']});const pp=P.p;
  await pp.evaluate(seed);await pp.evaluate(()=>showTab('quests'));await pp.waitForTimeout(300);
  let ov=await over(pp),dw=await docW(pp);check(ov<=1&&dw<=1,`phone: the Quests tab with a new pass fits (overflow ${ov}px, page ${dw}px)`);
  await pp.evaluate(()=>document.querySelector('#ssP').scrollIntoView());await pp.waitForTimeout(150);
  await pp.screenshot({path:'shots/season_new_phone.png'});
  await pp.evaluate(()=>{S.ss.xp=6300;S.ss.cl=[1,2,3,4,5,6,7];S.ss.got={gems:160,ticket:1,dice:2};renderQuests();document.querySelector('#ssP').scrollIntoView()});await pp.waitForTimeout(150);
  ov=await over(pp);dw=await docW(pp);
  const tr=await pp.evaluate(()=>{const t=document.querySelector('#ssTrack'),r=t.getBoundingClientRect(),cs=[...t.querySelectorAll('.sst')].map(c=>c.getBoundingClientRect());
    return {inside:cs.every(c=>c.left>=r.left-1&&c.right<=r.right+1),minW:Math.round(Math.min(...cs.map(c=>c.width))),cols:new Set(cs.map(c=>Math.round(c.left))).size,clip:[...t.querySelectorAll('.ssr')].every(e=>e.scrollWidth<=e.parentElement.parentElement.clientWidth+1)}});
  check(ov<=1&&dw<=1&&tr.inside&&tr.cols===5&&tr.minW>=56&&tr.clip,`phone: ready tiers and the note fit; all 30 tiers sit in 5 columns (cells ${tr.minW}px wide, overflow ${ov}px)`);
  await pp.screenshot({path:'shots/season_ready_phone.png'});
  await pp.evaluate(()=>{S.ss.got=null;S.ss.xp=17500;S.ss.cl=Array.from({length:30},(_,i)=>i+1);S.ss.bx=0;renderQuests();document.querySelector('#ssP').scrollIntoView()});await pp.waitForTimeout(150);
  ov=await over(pp);dw=await docW(pp);check(ov<=1&&dw<=1,`phone: a finished pass with Bonus Chests fits (overflow ${ov}px)`);
  await pp.screenshot({path:'shots/season_finished_phone.png'});
  await pp.evaluate(()=>{S.patch='v4.4';showTab('battle');patchNotes()});await pp.waitForTimeout(200);ov=await over(pp);
  check(ov<=1,`phone: the patch notes fit (overflow ${ov}px)`);await pp.screenshot({path:'shots/season_patchnotes_phone.png'});
  await P.ctx.close();}
 // ---------------- old and broken saves ----------------
 const cases=[['an old v4.4 save with no pass',undefined],['a save with broken pass data','junk'],['a save with pass data of the wrong shape',{id:5,xp:-40,cl:'1,2',bx:99,got:[3]}],
   ['a save with odd values in the pass',{id:'2026-13x',xp:'abc',cl:[0,1,1,2,31,'x'],bx:-1,fin:'yes',got:{gems:'40',bogus:5,ticket:-2}}]];
 for(const [label,ss] of cases){
   const init={fn:a=>{const s={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,items:{ticket:2,dice:7,egg:1},units:[{id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:92,lv:5,xp:0,g:[1,2,3,4,5],t:'brave'}],team:[1,2],uid:3,seen:{3:1,92:1},welcomed:true,patch:'v4.4',pet:{own:{ember:3},act:'ember',hatched:2,pity:0,day:'',bought:0,free:1}};if(a.ss!==undefined)s.ss=a.ss;localStorage.setItem('hollowgate-v3',JSON.stringify(s))},arg:{ss}};
   const Q=await player(b,null,init);const n0=errs.length;
   const r=await Q.p.evaluate(()=>{showTab('quests');const o={gold:S.gold,gems:S.gems,units:S.units.map(u=>u.c+':'+u.g.join('')).join(),ticket:S.items.ticket,dice:S.items.dice,egg:have('egg'),pet:JSON.stringify(S.pet.own),
     cells:document.querySelectorAll('#ssTrack .sst').length,ss:JSON.stringify(S.ss),id:S.ss.id===today().slice(0,7)};return o});
   console.log('  '+JSON.stringify(r));
   // the odd-values save has an old id, so its (validated) leftovers roll over: cl [1,2] at 0 XP gives nothing; got keeps the 40 gems note
   const ok=r.gold>=1234&&r.gems>=5678&&r.units==='3:33333,92:12345'&&r.ticket>=2&&r.dice>=7&&r.egg>=1/* v5.7: battles keep running while the page loads, and a loot drop can add a die under load */&&r.pet==='{"ember":3}'&&r.cells===30&&r.id&&errs.length===n0;
   check(ok,`${label}: gold, gems, heroes, items and pets kept, the pass works (${r.ss})`);
   await Q.ctx.close();
 }
 // ---------------- the previous release opening a save with a pass ----------------
 if(fs.existsSync('prev/site/index.html')){
   const init={fn:()=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');const n=new Date(),id=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0');
     const s={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,items:{ticket:1,egg:3},units:[{id:1,c:90,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,seen:{90:1},welcomed:true,patch:'v9.9',ss:{id,xp:4100,cl:[1,2,3],bx:0,fin:0,got:null},st:{ssXP:4100}};localStorage.setItem('hollowgate-v3',JSON.stringify(s))}};
   const Q=await player(b,null,init,'/prev/');const n0=errs.length;
   const r=await Q.p.evaluate(()=>{showTab('quests');S.gold+=50;save();return {units:S.units.length,ss:JSON.stringify(S.ss)}});
   check(errs.length===n0&&r.units===1&&/"xp":4100/.test(r.ss)&&/"cl":\[1,2,3\]/.test(r.ss),'the previous release opens a save with a Season Pass, keeps it and saves without errors');
   await Q.p.goto('http://127.0.0.1:8798/');await Q.p.waitForTimeout(1300);
   const r2=await Q.p.evaluate(()=>({gold:S.gold,xp:S.ss.xp,cl:S.ss.cl.join(),st:S.st.ssXP,ready:ssReady()}));
   check(r2.gold>=1049&&r2.xp>=4100&&r2.xp<4500&&r2.cl==='1,2,3'&&r2.st>=4100&&r2.ready===5,'back on the new release the Season XP and claimed tiers are all still there (5 tiers ready)');
   await Q.ctx.close();
 } else console.log('  (no previous release build to check)');
 // Claude-link and CrazyGames builds
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function ssHTML')&&cl.includes('SEASON45'),'Claude-link build has the Season Pass');
 check(cg.includes('function ssHTML')&&cg.includes('SEASON45')&&!/season[^"']*(github\.io|claude\.ai)/i.test(cg),'CrazyGames build has the Season Pass');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL season: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
