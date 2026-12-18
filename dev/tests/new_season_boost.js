// v4.8 Season Boost: Season XP from playing (track() keys, 300 a day) and the instant mutation roll with Undo.
// Checks: version and code, play XP per source, the daily cap and its reset, quests still adding on top, a real battle
// filling the pass, the panel's play bar, old and odd saves, the mutation roll odds, single Mutagen + Undo, instant roll
// (found, already there, running out keeps the best), the hero sheet on phone and desktop, broken undo data,
// the previous release opening a save with the new fields, and the Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/prev')?'prev/site/index.html':'site/index.html';r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(f))});
const over=p=>p.evaluate(()=>{let w=0,el='';for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&!e.closest('.bintro,.vx,.pop')&&r.right>innerWidth+1&&r.right-innerWidth>w){w=r.right-innerWidth;el=e.tagName+'.'+e.className+'#'+e.id}}if(el)console.log('wide: '+el+' '+w);return Math.max(Math.round(w),document.documentElement.scrollWidth-innerWidth)});
const PORT=8803;
async function player(b,opts,init,path){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/^wide: /.test(m.text()))console.log('  '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto(`http://127.0.0.1:${PORT}`+(path||'/'));await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
// a team, with the battle paused so it adds no XP of its own
const seed=p=>p.evaluate(()=>{S.gems=1000;S.gold=50000;const mk=(id,c)=>({id,c,lv:30,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});S.units=[mk(1,3),mk(2,10),mk(3,20),mk(4,30)];S.team=[1,2,3,4];S.uid=5;save();startBattle();B.phase='hold'});
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));
 const b=await chromium.launch();
 const {ctx,p}=await player(b);
 // ---------------- version ----------------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.MUTATE48,g:CODES.GAUNTLET47,n:Object.keys(CODES).length,notes:NOTES.length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&!['v4.6','v4.7'].includes(ver.PATCH)&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.g&&ver.n>=28&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems<=150&&ver.code.mutagen===1,'code MUTATE48 is modest (100 gems, 1 Mutagen)');
 await seed(p);
 // ---------------- Season XP from playing ----------------
 const px=await p.evaluate(()=>{const x0=S.ss.xp;track('waves',10);const a=S.ss.xp-x0;track('bosses',2);const bo=S.ss.xp-x0-a;track('summons',10);const su=S.ss.xp-x0-a-bo;
   track('kills',50);track('gemsFound',99);const none=S.ss.xp-x0-a-bo-su;return {a,bo,su,none,pd:S.ss.pd,day:S.ss.pdy===today()}});
 check(px.a===40&&px.bo===30&&px.su===20&&px.none===0&&px.pd===90&&px.day,`play gives Season XP: 10 waves +${px.a}, 2 bosses +${px.bo}, 10 summons +${px.su}; kills and gems found give none`);
 const cap=await p.evaluate(()=>{const x0=S.ss.xp;track('waves',1000);const a=S.ss.xp-x0;track('dgClears',3);const b2=S.ss.xp-x0-a;return {a,b2,pd:S.ss.pd,t:ssTier(S.ss.xp)}});
 check(cap.a===210&&cap.b2===0&&cap.pd===300,`play XP stops at 300 a day (+${cap.a} more, then nothing)`);
 const q=await p.evaluate(()=>{const x0=S.ss.xp;ssAdd('daily');return S.ss.xp-x0});
 check(q===100,'quests still add their Season XP on top of the daily play limit');
 const nd=await p.evaluate(()=>{S.ss.pdy='2026-01-01';const x0=S.ss.xp;track('waves',5);return {d:S.ss.xp-x0,pd:S.ss.pd,day:S.ss.pdy===today()}});
 check(nd.d===20&&nd.pd===20&&nd.day,'the play limit starts over on a new day');
 const tr=await p.evaluate(()=>{S.ss.xp=490;S.ss.pd=0;track('waves',5);return {t:ssTier(S.ss.xp),ready:ssReady(),toast:true}});
 await p.waitForTimeout(500);const toast=await p.evaluate(()=>[...document.querySelectorAll('#toasts *,.toast')].some(e=>/tier 1 reached/.test(e.textContent)));
 check(tr.t===1&&tr.ready>=1&&toast,'playing can reach a tier, which shows the "tier reached" message');
 // a real campaign battle fills the pass
 const rb0=await p.evaluate(()=>{S.ss.pd=0;const x=S.ss.xp;S.speed=4;startBattle();for(const a of B.al){a.d*=1e4;a.max*=1e3;a.hp=a.max}showTab('battle');return x});
 const rb=await p.waitForFunction(x=>S.ss.xp>=x+12,rb0,{timeout:60000}).then(()=>true,()=>false);
 check(rb,'clearing waves in a real campaign battle gives Season XP');
 await p.evaluate(()=>{B.phase='hold';showTab('quests')});await p.waitForTimeout(200);
 const pan=await p.evaluate(()=>{const e=document.querySelector('#ssP .ssplay');return {bar:!!e,txt:e&&e.textContent,tip:/Playing earns Season XP/.test(document.querySelector('#ssP').textContent)}});
 check(pan.bar&&/\d+\/300/.test(pan.txt)&&pan.tip,`the Season Pass panel shows today's play XP (${pan.txt&&pan.txt.trim()}) and how it is earned`);
 await p.evaluate(()=>document.querySelector('#ssP').scrollIntoView());await p.screenshot({path:'shots/seasonboost_panel_desktop.png'});
 // ---------------- mutation rolls ----------------
 const odds=await p.evaluate(()=>{const c={};for(let i=0;i<40000;i++){const m=rollMut();c[m]=(c[m]||0)+1}const W=MKEYS.reduce((a,k)=>a+MUT[k].w,0);return MKEYS.every(k=>Math.abs(c[k]/40000-MUT[k].w/W)<.012)&&!!c.frenzied});
 check(odds,'mutation rolls follow the mutation odds (40,000 rolls)');
 const tg=await p.evaluate(()=>{const g=mutTarget('golden'),pr=mutTarget('prismatic'),v=mutTarget('void');return g.ok('golden')&&g.ok('void')&&g.ok('prismatic')&&!g.ok('frenzied')&&pr.ok('void')&&!pr.ok('golden')&&v.ok('void')&&!v.ok('prismatic')&&Math.abs(v.p-1/100)<1e-9});
 check(tg,'targets: Golden stops on Golden, Prismatic or Void; Prismatic also on Void; Void only on Void');
 const open=async(m,mg)=>{await p.evaluate(([m,mg])=>{closeModal();const u=S.units[0];u.m=m;delete u.pm;S.items.mutagen=mg;save();showTab('heroes');sheetTab='stats';openUnit(u.id)},[m,mg]);await p.waitForTimeout(200)};
 await open(null,5);
 const ui=await p.evaluate(()=>({sel:document.querySelectorAll('#amM option').length,first:document.querySelector('#amM option').value,go:!document.querySelector('#amGo').disabled,tip:document.querySelector('#amTip').textContent,undo:!!document.querySelector('#mutRev')}));
 check(ui.sel===8&&ui.first==='void'&&ui.go&&/Mutagens on average/.test(ui.tip)&&!ui.undo,`the hero's Stats page has the instant mutation roll (8 targets, rarest first, tip: "${ui.tip.slice(0,40)}...")`);
 await p.evaluate(()=>document.querySelector('#amGo').scrollIntoView({block:'center'}));await p.screenshot({path:'shots/mutroll_desktop.png'});
 // single Mutagen + Undo
 await p.click('#mutG');await p.waitForTimeout(150);
 const s1=await p.evaluate(()=>({m:S.units[0].m,pm:S.units[0].pm,mg:have('mutagen'),undo:!!document.querySelector('#mutRev')}));
 check(!!s1.m&&s1.pm===''&&s1.mg===4&&s1.undo,`one Mutagen gives a mutation (${s1.m}) and offers Undo`);
 await p.click('#mutRev');await p.waitForTimeout(150);
 const s2=await p.evaluate(()=>({m:S.units[0].m,pm:S.units[0].pm,undo:!!document.querySelector('#mutRev'),mg:have('mutagen')}));
 check(s2.m===null&&s2.pm===undefined&&!s2.undo&&s2.mg===4,'Undo puts back no mutation, and the Undo button goes away');
 // instant roll that finds its target
 await open('frenzied',2000);
 await p.selectOption('#amM','golden');await p.click('#amGo');await p.waitForTimeout(200);
 const f=await p.evaluate(()=>({m:S.units[0].m,pm:S.units[0].pm,used:2000-have('mutagen'),msg:document.querySelector('#sheet').textContent,set:S.set.arM}));
 check(['golden','prismatic','void'].includes(f.m)&&f.pm==='frenzied'&&f.used>=1&&f.used<200&&/after \d+ Mutagen/.test(f.msg)&&f.set==='golden',`Roll until found: ${f.m} after ${f.used} Mutagens, remembering Golden as the choice`);
 await p.click('#mutRev');await p.waitForTimeout(150);check(await p.evaluate(()=>S.units[0].m==='frenzied'),'Undo after an instant roll puts back Frenzied');
 // already there: nothing spent
 await open('prismatic',10);await p.selectOption('#amM','golden');await p.click('#amGo');await p.waitForTimeout(150);
 const a=await p.evaluate(()=>({m:S.units[0].m,mg:have('mutagen'),msg:document.querySelector('#sheet').textContent}));
 check(a.m==='prismatic'&&a.mg===10&&/already counts as Golden/.test(a.msg),'a hero that already has Prismatic spends nothing when Golden is the target');
 // running out keeps the best
 await open('void',0);const dis=await p.evaluate(()=>document.querySelector('#amGo').disabled);check(dis,'with no Mutagens the button is off');
 await open('frenzied',3);
 const ro=await p.evaluate(()=>{let i=0;const real=rollMut;window.rollMut=()=>['colossal','crimson','swift'][i++];return true});
 await p.selectOption('#amM','void');await p.click('#amGo');await p.waitForTimeout(150);
 const r=await p.evaluate(()=>({m:S.units[0].m,mg:have('mutagen'),msg:document.querySelector('#sheet').textContent,pm:S.units[0].pm}));
 check(r.m==='crimson'&&r.mg===0&&r.pm==='frenzied'&&/Kept the best one: Crimson/.test(r.msg),'out of Mutagens before Void: keeps the rarest one rolled (Crimson), Undo can go back to Frenzied');
 // the hero's stats really change
 const st=await p.evaluate(()=>{const u=S.units[0];u.m='frenzied';const d1=stats(u).d;u.m='void';const d2=stats(u).d;return d2>d1});
 check(st,'the mutation from the roll is the one the hero fights with');
 await ctx.close();
 // ---------------- phone ----------------
 {const P=await player(b,devices['iPhone 13']);const pp=P.p;await seed(pp);
  await pp.evaluate(()=>{track('waves',30);showTab('quests');document.querySelector('#ssP').scrollIntoView()});await pp.waitForTimeout(200);
  check(await over(pp)<=1,'phone: the Season Pass with the play bar fits');await pp.screenshot({path:'shots/seasonboost_panel_phone.png'});
  await pp.evaluate(()=>{const u=S.units[0];u.m='swift';u.pm='';S.items.mutagen=12;save();showTab('heroes');sheetTab='stats';openUnit(u.id)});await pp.waitForTimeout(250);
  await pp.evaluate(()=>document.querySelector('#amGo').scrollIntoView({block:'center'}));await pp.waitForTimeout(100);
  check(await over(pp)<=1,'phone: the hero Stats page with the instant mutation roll fits');await pp.screenshot({path:'shots/mutroll_phone.png'});
  await P.ctx.close()}
 // ---------------- old and odd saves ----------------
 const cases=[['an old v4.7 save (no play XP fields)',{ss:{id:'MONTH',xp:900,cl:[1],bx:0,fin:0,got:null},m:'golden',pm:undefined}],
   ['a save with odd values',{ss:{id:'MONTH',xp:900,cl:[1],bx:0,fin:0,got:null,pd:'lots',pdy:7},m:'golden',pm:'bogus'}],
   ['a save with a too-big play count and an empty undo',{ss:{id:'MONTH',xp:900,cl:[1],bx:0,fin:0,got:null,pd:99999,pdy:'TODAY'},m:'golden',pm:''}]];
 for(const [label,o] of cases){
   const init={fn:a=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');{const d=new Date();a.ss.id=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}if(a.ss.pdy==='TODAY'){const d=new Date();a.ss.pdy=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}const u={id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'brave',m:a.m};if(a.pm!==undefined)u.pm=a.pm;
     const s={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,items:{ticket:2,mutagen:3},units:[u,{id:2,c:92,lv:5,xp:0,g:[1,2,3,4,5],t:'brave'}],team:[1,2],uid:3,seen:{3:1,92:1},welcomed:true,patch:'v4.7',ss:a.ss};localStorage.setItem('hollowgate-v3',JSON.stringify(s))},arg:o};
   const Q=await player(b,null,init);const n0=errs.length;
   const r=await Q.p.evaluate(()=>{showTab('quests');const x0=S.ss.xp;track('waves',1);const gain=S.ss.xp-x0;showTab('heroes');sheetTab='stats';openUnit(1);
     return {gold:S.gold,gems:S.gems,units:S.units.map(u=>u.c+':'+u.g.join('')+':'+(u.m||'')).join(),mg:have('mutagen'),xp:S.ss.xp,cl:S.ss.cl.join(),gain,pd:S.ss.pd,pm:S.units[0].pm,row:!!document.querySelector('#amGo')}});
   console.log('  '+JSON.stringify(r));
   const ok=r.gold>=1234&&r.gems>=5678&&r.units==='3:33333:golden,92:12345:'&&r.mg===3&&r.xp>=900&&r.cl==='1'&&r.pd<=300&&r.row&&errs.length===n0;
   check(ok,`${label}: gold, gems, heroes, mutations, Mutagens and the pass kept; play XP and the roll work`);
   if(label.includes('odd'))check(r.pm===undefined&&r.gain===4,'a broken undo value is dropped, a broken play count starts at 0');
   if(label.includes('too-big'))check(r.pm===''&&r.gain===0&&r.pd===300,'a play count over the limit is held at 300, an empty undo is kept');
   await Q.ctx.close();
 }
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   const init={fn:()=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');const d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
     const s={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,items:{mutagen:4},units:[{id:1,c:90,lv:9,xp:0,g:[3,3,3,3,3],t:'brave',m:'void',pm:'swift'}],team:[1],uid:2,seen:{90:1},welcomed:true,patch:'v9.9',
       ss:{id:t.slice(0,7),xp:1700,cl:[1,2],bx:0,fin:0,got:null,pd:120,pdy:t}};localStorage.setItem('hollowgate-v3',JSON.stringify(s))}};
   const Q=await player(b,null,init,'/prev/');const n0=errs.length;
   await Q.p.waitForFunction(()=>typeof S!=='undefined'&&S.units&&S.units[0]&&S.units[0].m==='void',null,{timeout:15000}).catch(()=>{});// v5.7: under load the page can take longer to load the save
   const r=await Q.p.evaluate(()=>{showTab('quests');S.gold+=50;save();return {u:JSON.stringify(S.units[0]),ss:JSON.stringify(S.ss)}});
   const okP=errs.length===n0&&/"m":"void"/.test(r.u)&&(JSON.parse(r.ss).xp>=1700);// v5.9: play can add Season XP before this reads it (1704 under load)
   if(!okP)console.log('  prev',JSON.stringify(r),errs.slice(n0));
   check(okP,'the previous release opens a save with the new fields and saves without errors');
   await Q.p.goto(`http://127.0.0.1:${PORT}/`);await Q.p.waitForTimeout(1300);
   const r2=await Q.p.evaluate(()=>({gold:S.gold,m:S.units[0].m,pm:S.units[0].pm,xp:S.ss.xp,cl:S.ss.cl.join(),pd:S.ss.pd,mg:have('mutagen')}));
   check(r2.gold>=1049&&r2.m==='void'&&r2.pm==='swift'&&r2.xp>=1700&&r2.cl==='1,2'&&r2.pd>=120&&r2.mg===4,'back on the new release the mutation, its Undo, the Season XP, claimed tiers and play count are all there');
   await Q.ctx.close();
 } else console.log('  (no previous release build to check)');
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function ssPlay')&&cl.includes('id="amGo"')&&cl.includes('MUTATE48'),'Claude-link build has play XP and the instant mutation roll');
 check(cg.includes('function ssPlay')&&cg.includes('id="amGo"')&&cg.includes('MUTATE48'),'CrazyGames build has them too');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL season boost: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
