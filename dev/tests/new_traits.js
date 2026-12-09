// v3.3 Bloodlines: 8 new traits appended to TR (one new Mythic, Dragonheart) with battle-only stats
// (lifesteal, dodge, armor pierce, skill haste). Checks: old traits untouched and in order, tier odds unchanged,
// every new trait can roll, descriptions, battle wiring (mkAlly, refreshAlly, dodge and lifesteal in the real
// combat functions, skill haste), power, Instant roll to an exact new trait, achievements, old saves and reload,
// the Traits page and hero sheet on desktop and iPhone 13, the patch-notes button, and the CrazyGames build.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
const over=p=>p.evaluate(()=>{let w=0;for(const e of document.querySelectorAll('#v-heroes *,#sheet *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&r.right>innerWidth+1)w=Math.max(w,r.right-innerWidth)}return Math.round(w)});
const OLD=['sturdy','sharp','nimble','vigorous','deadeye','fierce','berserker','bulwark','tempest','warlord','assassin','titanborn','ascendant','reaper','sovereign','eternal','monarch'];
const NEW=['thirsty','elusive','piercing','spellweaver','vampiric','phantom','archmage','dragonheart'];
async function player(b,opts,init){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8791/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
async function team(p){await p.evaluate(async()=>{S.gems+=5000;S.speed=4;S.banner='std';await summon(10);for(const u of S.units)u.lv=50;if(!S.team.length)S.team=S.units.slice(0,4).map(u=>u.id);closeModal();startBattle();showTab('battle')})}
(async()=>{await new Promise(r=>srv.listen(8791,'127.0.0.1',r));
 const b=await chromium.launch();
 const {ctx,p}=await player(b);
 // ---------- version, codes ----------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.BLOODLINE33,n:Object.keys(CODES).length,old:['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ASCEND27','FRIENDS28','GEARUP29','FORGE30','SNOWFALL31','DUNGEON32'].every(k=>CODES[k]),notes:NOTES.length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH!=='v3.2'&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=14&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems===200&&ver.code.orb===3,'code BLOODLINE33 gives 200 gems and 3 Trait Orbs');
 // ---------- the trait table ----------
 const t=await p.evaluate(()=>({keys:TR.map(x=>x.k),tiers:TR.map(x=>x.t),uniq:new Set(TR.map(x=>x.k)).size===TR.length,
   per:TIERS.map((_,i)=>TR.filter(x=>x.t===i).length),old:JSON.stringify(TR.slice(0,17)),w:TIERS.map(x=>x.w),
   desc:TR.map(x=>trDesc(x)),mapped:TR.every(x=>TRM[x.k]===x)}));
 check(OLD.every((k,i)=>t.keys[i]===k),'the 17 original traits keep their place in the list');
 check(NEW.every((k,i)=>t.keys[17+i]===k)&&t.keys.length>=25&&t.uniq&&t.mapped,`8 new traits are appended (${t.keys.length} in all, keys unique)`);
 check(t.old==='[{"k":"sturdy","n":"Sturdy","t":0,"h":0.1},{"k":"sharp","n":"Sharp","t":0,"d":0.1},{"k":"nimble","n":"Nimble","t":0,"s":0.08},{"k":"vigorous","n":"Vigorous","t":1,"h":0.18,"d":0.05},{"k":"deadeye","n":"Deadeye","t":1,"cr":6,"cdm":0.1},{"k":"fierce","n":"Fierce","t":1,"d":0.18},{"k":"berserker","n":"Berserker","t":2,"d":0.28,"s":0.04},{"k":"bulwark","n":"Bulwark","t":2,"h":0.35,"d":0.08},{"k":"tempest","n":"Tempest","t":2,"s":0.15,"d":0.1},{"k":"warlord","n":"Warlord","t":3,"d":0.45,"h":0.15},{"k":"assassin","n":"Assassin","t":3,"cr":12,"cdm":0.35,"d":0.2},{"k":"titanborn","n":"Titanborn","t":3,"h":0.7,"d":0.2},{"k":"ascendant","n":"Ascendant","t":4,"d":0.7,"h":0.4,"s":0.08},{"k":"reaper","n":"Reaper","t":4,"cr":18,"cdm":0.7,"d":0.4},{"k":"sovereign","n":"Sovereign","t":5,"d":1.2,"h":0.8,"cr":10,"cdm":0.6,"s":0.15},{"k":"eternal","n":"Eternal","t":5,"d":0.9,"h":1.5,"s":0.12},{"k":"monarch","n":"Monarch","t":6,"d":3,"h":1,"cr":20,"cdm":1,"s":0.25}]','no original trait got weaker (values identical)');
 check(JSON.stringify(t.w)==='[40,28,17,9.5,4.5,0.99,0.01]','tier odds are unchanged');
 check(t.per.slice(0,6).every(n=>n>=3)&&t.per[6]===1&&t.tiers[t.keys.indexOf('dragonheart')]===5,`every tier below Monarch has 3+ traits (${t.per.join('/')}), Dragonheart is Mythic, Monarch stays alone`);
 check(t.desc.every(d=>d&&!/undefined|NaN/.test(d)),'every trait has a clean description');
 const d=Object.fromEntries(NEW.map((k,i)=>[k,t.desc[17+i]]));
 check(/lifesteal/.test(d.thirsty)&&/dodge/.test(d.elusive)&&/armor pierce/.test(d.piercing)&&/skill haste/.test(d.spellweaver)&&/lifesteal/.test(d.vampiric)&&/dodge/.test(d.phantom)&&/skill haste/.test(d.archmage)&&/lifesteal/.test(d.dragonheart)&&/armor pierce/.test(d.dragonheart),`new stats are described (Dragonheart: ${d.dragonheart})`);
 // ---------- rolling ----------
 const roll=await p.evaluate(()=>{const N=300000,c={},tc=Array(7).fill(0);for(let i=0;i<N;i++){const k=rollTrait();c[k]=(c[k]||0)+1;tc[TRM[k].t]++}return {c,tc:tc.map(x=>x/N*100),N}});
 check(roll.tc.slice(0,5).every((x,i)=>Math.abs(x-[40,28,17,9.5,4.5][i])<0.6)&&Math.abs(roll.tc[5]-.99)<.15,`300,000 rolls keep the tier odds (${roll.tc.map(x=>x.toFixed(2)).join(' / ')})`);
 check(NEW.every(k=>roll.c[k]>0),`every new trait can roll (Dragonheart ${roll.c.dragonheart} times, about ${(roll.c.dragonheart/roll.N*100).toFixed(2)}%)`);
 // ---------- battle wiring ----------
 await team(p);
 const bw=await p.evaluate(()=>{const u=S.units[0],keep=u.t;const r={};
   for(const k of ['vampiric','phantom','piercing','sturdy']){u.t=k;const a=mkAlly(u,0,0);r[k]={tls:a.tls,tdg:a.tdg,pierce:a.pierce,ls:a.ls,dodge:a.dodge}}
   const g=gearTot(u);r.gp=g?g.pierce:0;
   u.t='sturdy';const cd0=ability(u).cd;u.t='archmage';const cd1=ability(u).cd;u.t='spellweaver';const cd2=ability(u).cd;r.cd=[cd0,cd1,cd2];
   r.pow={};for(const k of TR.map(x=>x.k)){u.t=k;r.pow[k]=power(u)}
   u.t='warlord';const pw=power(u);u.t='vampiric';const pv=power(u);r.lsCounts=pv>0&&Math.abs(pv/pw-1)<.5;
   u.t=keep;return r});
 check(bw.vampiric.tls===6&&bw.phantom.tdg===10&&bw.sturdy.tls===0&&bw.sturdy.tdg===0,'trait lifesteal and dodge reach the hero in battle (Vampiric 6%, Phantom 10%)');
 check(Math.abs(bw.piercing.pierce-(bw.gp+15))<1e-9&&Math.abs(bw.sturdy.pierce-bw.gp)<1e-9,`Piercing adds 15% armor pierce on top of gear (${bw.gp}%)`);
 check(bw.cd[1]<bw.cd[0]&&bw.cd[2]<bw.cd[0]&&bw.cd[1]<=bw.cd[2],`skill haste shortens the ability (${bw.cd.join('s, ')}s)`);
 check(Object.values(bw.pow).every(v=>isFinite(v)&&v>0)&&bw.lsCounts,'power is a clean number for every trait');
 const rf=await p.evaluate(()=>{const u=teamUnits()[0],a=B.al.find(x=>x.uid===u.id),keep=u.t;u.t='phantom';syncAlly(u);const r1=[a.tls,a.tdg];u.t='vampiric';syncAlly(u);const r2=[a.tls,a.tdg];u.t=keep;syncAlly(u);return [r1,r2]});
 check(rf[0][0]===0&&rf[0][1]===10&&rf[1][0]===6&&rf[1][1]===0,'a reroll during a battle swaps the trait stats cleanly (nothing left over)');
 const dodge=await p.evaluate(()=>{const a={alive:true,hp:1e12,max:1e12,dodge:0,gdg:0,tdg:40,iron:0,shield:0,th:0,i:0,phx:0,phxUsed:true,berserk:0};let miss=0;const N=4000;for(let i=0;i<N;i++){if(hurtA(B,a,1)===0)miss++}a.tdg=0;let miss0=0;for(let i=0;i<N;i++){if(hurtA(B,a,1)===0)miss0++}B.ev.length=0;return [miss/N,miss0/N]});
 check(dodge[0]>.34&&dodge[0]<.46&&dodge[1]<.02,`trait dodge works in the real damage code (40% dodge: ${(dodge[0]*100).toFixed(1)}% missed, 0%: ${(dodge[1]*100).toFixed(1)}%)`);
 const ls=await p.evaluate(async()=>{const u=teamUnits()[0],keep=u.t;u.t='dragonheart';syncAlly(u);const a=B.al.find(x=>x.uid===u.id);
   const e=B.en.find(x=>x.alive)||B.en[0];if(!e)return null;a.alive=true;a.hp=a.max*.3;const h0=a.hp;e.hp=e.max=1e15;e.alive=true;for(let i=0;i<6&&a.hp===h0;i++)hit(B,a,e,1);const h1=a.hp;u.t=keep;syncAlly(u);return {h0,h1,tls:8}});
 check(ls&&ls.h1>ls.h0,'trait lifesteal heals in the real hit code (Dragonheart)');
 await p.waitForTimeout(3000);
 check(await p.evaluate(()=>!!B&&B.al.length>0),'the campaign keeps running with the new traits on the team');
 // ---------- instant roll to an exact new trait ----------
 const ir=await p.evaluate(async()=>{const u=S.units[0];u.t='sturdy';S.items.orb=20000;openUnit(u.id,'stats');await new Promise(r=>setTimeout(r,200));
   const sel=document.querySelector('#atT');if(!sel)return {sel:false};const opts=[...sel.options].map(o=>o.value);
   sel.value='trait:dragonheart';sel.dispatchEvent(new Event('change'));const tip=document.querySelector('#atTip').textContent;
   document.querySelector('#atGo').click();await new Promise(r=>setTimeout(r,300));return {sel:true,opts,tip,t:u.t,left:S.items.orb,pt:u.pt}});
 check(ir.sel&&NEW.filter(k=>k!=='thirsty').every(k=>ir.opts.includes('trait:'+k))&&!ir.opts.includes('trait:thirsty'),'Instant roll lists every new Uncommon-or-better trait as a target (Common ones are never targets)');
 check(/About \d+ orbs/.test(ir.tip),`Instant roll shows the odds for Dragonheart ("${(ir.tip||'').slice(0,40)}...")`);
 check(['dragonheart','monarch'].includes(ir.t)&&ir.left<20000&&ir.pt==='sturdy',`Instant roll found ${ir.t} after ${20000-ir.left} orbs, Undo keeps Sturdy`);
 // ---------- achievements ----------
 const ac=await p.evaluate(()=>{const ids=ACH.map(a=>a.id),i=ids.indexOf('tr1');const k0=achVal('trKinds');S.units[1].t='dragonheart';const dr=achVal('trDragon');
   const set=new Set(S.units.map(u=>u.t)).size;return {pair:ids.slice(i,i+2).join(),after:i>ids.indexOf('dg3'),uniq:new Set(ids).size===ids.length,k0,set,dr,rw:ACH.filter(a=>a.id==='tr1'||a.id==='tr2').map(a=>a.rw)}});
 check(ac.pair==='tr1,tr2'&&ac.after&&ac.uniq,'two trait achievements are appended after the dungeon ones');
 check(ac.dr===1&&ac.k0>=1&&ac.set>=1,`achievement values work (different traits now: ${ac.set}, Dragonheart: ${ac.dr})`);
 check(ac.rw.every(r=>(r.gems||0)<=2500&&!r.ticket),'achievement rewards stay modest');
 // reload keeps new trait keys
 const keys=await p.evaluate(()=>{S.units[2].t='archmage';S.units[3].t='thirsty';save();return S.units.map(u=>u.t)});
 await p.reload();await p.waitForTimeout(1200);
 const keys2=await p.evaluate(()=>S.units.map(u=>u.t));
 check(JSON.stringify(keys)===JSON.stringify(keys2),'new traits survive a reload unchanged');
 // ---------- Traits page (desktop) ----------
 await p.evaluate(()=>{closeModal();showTab('heroes',{view:'traits'})});await p.waitForTimeout(300);
 const tp=await p.evaluate(()=>({want:TR.filter(x=>x.nw===PATCH).length,v33:TR.filter(x=>x.nw==='v3.3').length,nw:document.querySelectorAll('#v-heroes .trnew').length,intro:!!document.querySelector('.trintro'),txt:document.querySelector('#v-heroes').textContent}));
 // NEW marks only traits added in the current PATCH (8 while v3.3 was live, none after): version-neutral since v3.4
 check(tp.v33===8&&tp.nw===tp.want&&tp.intro&&/Dragonheart/.test(tp.txt)&&!/undefined|NaN/.test(tp.txt),`the Traits page lists the new traits, NEW only on the current version's (${tp.nw} marked)`);
 await p.screenshot({path:'traits_desktop.png'});
 await ctx.close();
 // ---------- old v3.2 save ----------
 {const init={fn:()=>{const s={v:3,created:1764000000000,savedAt:Date.now(),gold:4321,gems:8765,units:[{id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'sovereign'},{id:2,c:5,lv:30,xp:0,g:[4,4,4,4,4],t:'monarch'},{id:3,c:7,lv:10,xp:0,g:[1,2,3,4,5],t:'sturdy',pt:'eternal'}],team:[1,2,3],uid:4,welcomed:true,patch:'v3.2'};localStorage.setItem('hollowgate-v3',JSON.stringify(s))}};
  const Q=await player(b,null,init);
  const r=await Q.p.evaluate(()=>({gold:S.gold,gems:S.gems,t:S.units.map(u=>u.t),pt:S.units[2].pt,g:S.units.map(u=>u.g.join(''))}));
  check(r.gold>=4321&&r.gems>=8765&&r.t.join()==='sovereign,monarch,sturdy'&&r.pt==='eternal'&&r.g.join()==='33333,44444,12345','an old v3.2 save keeps every hero, trait, Undo and resource');
  await Q.ctx.close();}
 // ---------- phone (iPhone 13) ----------
 {const P=await player(b,{...devices['iPhone 13']});const pp=P.p;
  await team(pp);
  await pp.evaluate(()=>{closeModal();showTab('heroes',{view:'traits'})});await pp.waitForTimeout(300);
  let ov=await over(pp);check(ov<=1,`the Traits page fits an iPhone 13 (overflow ${ov}px)`);
  await pp.screenshot({path:'traits_phone.png'});await pp.screenshot({path:'traits_phone_full.png',fullPage:true});
  await pp.evaluate(()=>{const u=S.units[0];u.t='dragonheart';openUnit(u.id,'stats')});await pp.waitForTimeout(300);
  ov=await over(pp);check(ov<=1,`a hero with Dragonheart fits the phone (overflow ${ov}px)`);
  await pp.screenshot({path:'traits_hero_phone.png'});
  await pp.evaluate(()=>{S.patch='v3.2';closeModal();patchNotes()});await pp.waitForTimeout(300);
  ov=await over(pp);check(ov<=1,`the patch notes fit the phone (overflow ${ov}px)`);await pp.screenshot({path:'traits_notes_phone.png'});
  await P.ctx.close();}
 // patch notes button opens the Traits page
 {const {ctx,p}=await player(b);const pn=await p.evaluate(()=>{S.patch='v3.2';patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();return ok&&tab===PATCH_GO[1]&&(PATCH_GO[2]!=='traits'||!!document.querySelector('#v-heroes .trgrid'))});
  check(pn,'the patch notes button goes to the right place');await ctx.close();}
 const cg=fs.readFileSync('../dist/crazygames/index.html','utf8');check(cg.includes("k:'dragonheart'")&&cg.includes('function traitAlly'),'CrazyGames build has the new traits');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL traits: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
