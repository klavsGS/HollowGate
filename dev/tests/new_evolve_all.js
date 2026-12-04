// Every hero can evolve: valid recipes for all rarities (Primordial was missing before v2.9.2),
// and a Primordial evolves through the real Evolve tab with no "undefined" or "NaN" on screen.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
(async()=>{await new Promise(r=>srv.listen(8777,'127.0.0.1',r));const b=await chromium.launch();
 const ctx=await b.newContext(devices['iPhone 13']);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts|cdnjs/,r=>r.abort());
 await p.goto('http://127.0.0.1:8777/');await p.waitForTimeout(1300);await p.click('#wGo');await p.evaluate(()=>closeModal());
 const bad=await p.evaluate(()=>CH.map((c,i)=>[c,i]).filter(([c])=>!c.td).filter(([c,i])=>{const r=recipe(i);return !(r.lv>0&&r.lv<=MAXLV)||!(r.gold>0)||!r.mats.length||r.mats.some(m=>!(m.n>0)||!ITEMS[m.k])||!c.evo}).map(([c])=>c.n));
 check(!bad.length,'every hero has a valid evolution recipe and evolved name'+(bad.length?': '+bad.join(', '):''));
 const tables=await p.evaluate(()=>({evo:EVO_LV.length,rar:RAR.length}));check(tables.evo===tables.rar,`EVO_LV covers all ${tables.rar} rarities`);
 // Evolve tab text for one hero of every rarity
 const txt=await p.evaluate(()=>{const out=[];for(let r=0;r<RAR.length;r++){const ci=CH.findIndex(c=>c.r===r&&!c.td);if(ci<0)continue;const u=mkUnit(ci,S.uid++);u.lv=50;S.units.push(u);openUnit(u.id);document.querySelector('[data-st="evolve"]').click();const t=document.querySelector('#sheet').textContent;if(!/Evolve/.test(t))out.push(RAR[r].n+' (tab missing)');if(/undefined|NaN/.test(t))out.push(RAR[r].n);closeModal()}return out});
 check(!txt.length,'no "undefined" or "NaN" on any rarity\'s Evolve tab'+(txt.length?': '+txt.join(', '):''));
 // every tab of a hero sheet, for every rarity, before and after evolving
 const sweep=await p.evaluate(()=>{const out=[];for(let r=0;r<RAR.length;r++){const ci=CH.findIndex(c=>c.r===r&&!c.td);if(ci<0)continue;for(const evo of [0,1]){const u=mkUnit(ci,S.uid++);u.lv=evo?80:50;u.evo=evo;S.units.push(u);openUnit(u.id);
   for(const b of [...document.querySelectorAll('[data-st]')].map(x=>x.dataset.st)){document.querySelector(`[data-st="${b}"]`).click();const t=document.querySelector('#sheet').textContent;if(/undefined|NaN|Infinity/.test(t))out.push(RAR[r].n+(evo?' evolved':'')+' / '+b)}closeModal()}}return out});
 check(!sweep.length,'no "undefined", "NaN" or "Infinity" on any hero tab, any rarity, evolved or not'+(sweep.length?': '+sweep.join(', '):''));
 // every main screen with Primordials owned
 const scr=await p.evaluate(()=>{const out=[];for(const [t] of TABS){if(t==='battle')continue;showTab(t);const v=document.querySelector('#v-'+t);const txt=(v?v.textContent:'');if(/undefined|NaN/.test(txt))out.push(t)}showTab('summon');return out});
 check(!scr.length,'no "undefined" or "NaN" on any main screen'+(scr.length?': '+scr.join(', '):''));
 // evolve Vorthax for real
 const ev=await p.evaluate(()=>{const u=mkUnit(81,S.uid++);u.lv=50;S.units.push(u);const rec=recipe(81);S.gold+=rec.gold+5;for(const m of rec.mats)S.items[m.k]=(S.items[m.k]||0)+m.n;S.set.cut=false;
   const before=stats(u).d;openUnit(u.id);document.querySelector('[data-st="evolve"]').click();return {id:u.id,before,ok:canEvolve(u).ok,btn:!!document.querySelector('#doEvo')&&!document.querySelector('#doEvo').disabled}});
 check(ev.ok&&ev.btn,'with level 50, 180k gold and the relics, the Evolve button is ready');
 await p.click('#doEvo');await p.waitForTimeout(800);await p.evaluate(()=>{const c=document.querySelector('#cut');if(c&&!c.hidden){const s=c.querySelector('.cskip');if(s)s.click()}});await p.waitForTimeout(900);
 const af=await p.evaluate(id=>{const u=getU(id);return {evo:u.evo,mul:stats(u).d,max:maxLv(u),relic10:S.items.relic10||0}},ev.id);
 check(af.evo===1&&Math.abs(af.mul/ev.before-1.6)<0.01&&af.max===80,'Vorthax evolves: +60% damage and level cap 80 ('+JSON.stringify(af)+')');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL evolve: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
