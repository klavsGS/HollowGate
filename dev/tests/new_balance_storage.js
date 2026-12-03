// v2.7 Ascension Relief: enemy growth above level 100 on campaign stages, Ascension Blessing, hero storage (gold or gems, up to 2,000).
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=u==='/'?'site/index.html':'site'+u;if(fs.existsSync(f)){r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'application/octet-stream'});return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
async function open(ctx,label){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());await p.goto('http://127.0.0.1:8774/');await p.waitForTimeout(1200);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
(async()=>{await new Promise(r=>srv.listen(8774,'127.0.0.1',r));const b=await chromium.launch();
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,'desk');await p.click('#wGo');await p.evaluate(()=>closeModal());
 // 1. enemy formulas: unchanged up to level 100, gentler above it, World Boss / Trial curve untouched
 const f=await p.evaluate(()=>({same:[1,50,99,100].every(L=>sHP(L)===eHP(L)&&sDMG(L)===eDMG(L)),r150:eHP(150)/sHP(150),r200:eHP(200)/sHP(200),d200:eDMG(200)/sDMG(200),
   monotone:Array.from({length:299},(_,i)=>i+1).every(L=>sHP(L+1)>sHP(L)&&sDMG(L+1)>sDMG(L))}));
 check(f.same,'enemy HP and damage unchanged up to level 100 (Normal mode)');check(f.monotone,'enemies still get tougher every level');
 check(f.r150>2&&f.r150<3,`level 150 enemies have ${f.r150.toFixed(2)}x less HP than before`);check(f.r200>4&&f.d200>3,`level 200: ${f.r200.toFixed(1)}x less HP, ${f.d200.toFixed(1)}x less damage`);
 const sp=await p.evaluate(()=>{const u=[mkUnit(0,1)];const B=newBattle(u,{st:10,w:5,asc:2});const L=enemyLevel(10,5,2,0);return {L,hp:Math.max(...B.en.map(e=>e.max/eHP(L)))}});
 check(sp.L===195&&sp.hp<0.5,'Ascension 2 stage 10 waves use the new curve (level '+sp.L+')');
 // 2. Ascension Blessing: +15% damage and HP per Ascension unlocked
 const bl=await p.evaluate(()=>{const u=mkUnit(5,7);S.maxAsc=0;const a=stats(u);S.maxAsc=2;const c=stats(u);const chip=(renderStagebar(),document.querySelector('#sbChips').textContent);S.maxAsc=0;const z=stats(u);return {d:c.d/a.d,h:c.h/a.h,cr:c.cr===a.cr,back:z.d===a.d,chip}});
 check(Math.abs(bl.d-1.3)<1e-9&&Math.abs(bl.h-1.3)<1e-9&&bl.cr,'Ascension 2 player: heroes +30% damage and HP, crit unchanged');check(bl.back,'no blessing before the first Ascension');
 check(bl.chip.includes('Blessing +30%'),'battle bar shows the blessing');
 // 3. a team that just finished Ascension 1 can now push into the late stages of Ascension 2 (it walled at stage 5 before)
 const sim=await p.evaluate(()=>{const ids=CH.map((c,i)=>[c,i]).filter(([c])=>c.r===7&&!c.td).map(([,i])=>i);
   const units=[0,1,2,3].map(j=>{const u=mkUnit(ids[j%ids.length],500+j);u.lv=80;u.evo=1;u.aw=3;u.g=[8,8,8,8,8];u.t=0;u.m=0;return u});S.maxAsc=2;
   const win=(st,w)=>{for(let t=0;t<3;t++){const B=newBattle(units,{st,w,asc:2});B.noev=true;let n=0;while(B.phase==='fight'&&n<4000){step(B,.05);n++}if(B.phase==='clear')return true}return false};
   const r={st6boss:win(6,10),st7boss:win(7,10)};S.maxAsc=0;return r});
 check(sim.st6boss&&sim.st7boss,'Celestial team (lv80, evolved, 3 stars) beats the Ascension 2 stage 6 and 7 bosses');
 // 4. storage: Shop panel at the top, gold or gems, +50, price rises, cap 2,000
 await p.evaluate(()=>{S.gold=5e7;S.gems=5e5;S.storage=250;showTab('shop')});await p.waitForTimeout(200);
 const sh=await p.evaluate(()=>({first:document.querySelector('#v-shop .panel h3').textContent,btns:[...document.querySelectorAll('#v-shop [data-stor]')].map(b=>b.textContent.trim())}));
 check(sh.first==='Hero Storage'&&sh.btns.length===2,'Shop opens with the Hero Storage panel (gems and gold buttons): '+sh.btns.join(' | '));
 const g0=await p.evaluate(()=>S.gold);await p.click('#v-shop [data-stor="gold"]');const a1=await p.evaluate(()=>({st:S.storage,gold:S.gold}));
 check(a1.st===300&&g0-a1.gold===750000,'gold buy: +50 storage for 750,000 gold');
 const m0=await p.evaluate(()=>S.gems);await p.click('#v-shop [data-stor="gems"]');const a2=await p.evaluate(()=>({st:S.storage,gems:S.gems}));
 check(a2.st===350&&m0-a2.gems===200,'gem buy: +50 storage for 200 gems (price rises 50 with each buy)');
 const cap=await p.evaluate(()=>{let n=0;while(buyStorage('gold')&&n<100)n++;return {st:S.storage,n,c:storageCost(),again:buyStorage('gems')}});
 check(cap.st===2000&&!cap.again,`storage stops at 2,000 (${cap.n} more buys; top price ${cap.c.gems} gems / ${cap.c.gold} gold)`);
 await p.evaluate(()=>renderShop());check(!(await p.$('#v-shop [data-stor]')),'buttons disappear at the maximum');
 const nb=await p.evaluate(()=>{S.gold=0;S.gems=0;S.storage=250;renderShop();return [...document.querySelectorAll('#v-shop [data-stor]')].every(b=>b.disabled)});check(nb,'buttons disabled when you cannot afford them');
 // 5. Heroes tab button and the full-storage window from summoning
 await p.evaluate(()=>{showTab('heroes')});check(!!(await p.$('#storBtn')),'Heroes tab shows a Storage button');await p.click('#storBtn');
 check(await p.evaluate(()=>!!document.querySelector('#sheet [data-stor]')),'Storage button opens the storage window');await p.evaluate(()=>closeModal());
 await p.evaluate(()=>{S.gems=1e5;S.set.autoSell=-1;S.set.cut=false;while(S.units.length<S.storage)S.units.push(mkUnit(0,S.uid++));showTab('summon');summon(10)});await p.waitForTimeout(200);
 const fullM=await p.evaluate(()=>!document.querySelector('#modal').hidden&&document.querySelector('#sheet').textContent);
 check(!!fullM&&fullM.includes('Hero storage is full'),'summoning with full storage opens the storage window');
 await p.evaluate(()=>{S.gold=2e6});await p.evaluate(()=>{closeModal();openStorage(true)});await p.click('#sheet [data-stor="gold"]');
 check(await p.evaluate(()=>S.storage===300&&document.querySelector('#sheet').textContent.includes('300')),'buying from the full-storage window works and updates it');
 await p.click('#stSell');check(await p.evaluate(()=>tab==='heroes'&&sellMode),'"Sell heroes" opens Heroes in sell mode');
 // 6. patch notes
 await p.evaluate(()=>{S.patch='v2.6';patchNotes(false)});const pn=await p.evaluate(()=>({t:document.querySelector('#sheet').textContent,P:PATCH,N:PATCH_NAME}));
 check(pn.t.includes(pn.P)&&pn.t.includes(pn.N),'current patch notes show ('+pn.P+')');await p.evaluate(()=>closeModal());
 const code=await p.evaluate(()=>{const g=S.gems,t=S.items.ticket||0;openSettings();document.querySelector('#codeIn').value='ascend27';document.querySelector('#codeBtn').click();return {g:S.gems-g,t:(S.items.ticket||0)-t}});
 check(code.g===300&&code.t===3,'code ASCEND27 gives 300 gems and 3 tickets');await p.evaluate(()=>closeModal());
 await ctx.close();
 // 7. phone fit
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,'phone');await p.click('#wGo');await p.evaluate(()=>{closeModal();S.gold=1e6;S.gems=1e4;showTab('shop')});await p.waitForTimeout(200);
 check(await over(p)===0,'Shop fits a phone screen');await p.screenshot({path:'storage_phone.png'});
 await p.evaluate(()=>openStorage(true));check(await over(p)===0,'storage window fits a phone screen');await p.screenshot({path:'storage_full_phone.png'});
 await p.evaluate(()=>{closeModal();showTab('heroes')});check(await over(p)===0,'Heroes tab fits a phone screen');
 await ctx.close();await b.close();srv.close();
 if(fails.length)console.log('FAIL balance/storage: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
