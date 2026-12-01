const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:1280,height:900}});
 const url='file://'+process.cwd()+'/test_v3.html';
 let p=await ctx.newPage();await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.goto(url);await p.waitForTimeout(300);
 // previous-version save: no hw/mw/sel/daily/codes/patch
 await p.evaluate(()=>{S.welcomed=true;for(let i=0;i<30;i++){const u=rollUnit(S.uid++,1,0,0,null);u.lv=30;S.units.push(u);S.seen[u.c]=1}S.team=S.units.slice(0,4).map(u=>u.id);S.td.wins=[1,0,0,0,0];S.td.loadout=tdBestLoadout();const o=JSON.parse(JSON.stringify(S));delete o.td.hw;delete o.td.mw;delete o.td.sel;delete o.td.daily;delete o.codes;delete o.patch;localStorage.setItem(KEY,JSON.stringify(o));window.save=()=>{};window.removeEventListener('pagehide',save)});
 await p.evaluate(()=>{S=null});
 await p.close();
 p=await ctx.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_/.test(m.text()))errs.push('CONSOLE '+m.text())});
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.goto(url);await p.waitForTimeout(600);
 console.log('patch notes shown:',await p.evaluate(()=>document.querySelector('#sheet').textContent.slice(0,40)));
 await p.screenshot({path:'p_notes.png'});
 await p.click('#pnX');await p.click('#t-defense');await p.waitForTimeout(400);
 await p.screenshot({path:'p_lobby.png',fullPage:true});
 // ---- BUG REPRO: auto waves off, then start early
 await p.click('#tdStart');await p.waitForTimeout(200);
 await p.evaluate(()=>{const P=tdPath(T.m);let n=0;for(let x=60;x<900&&n<3;x+=40)for(let y=60;y<540&&n<3;y+=40){if(!tdCanPlace(T,x,y)){let near=false;for(const sg of P.segs)if(segDist(x,y,sg)<70)near=true;if(near&&typeof tdPlace(T,n%3,x,y)!=='string')n++}}});
 await p.click('#tdAutoN');await p.click('#tdGo');await p.evaluate(()=>{T.speed=3});
 for(let i=0;i<60&&await p.evaluate(()=>T&&T.phase!=='between');i++)await p.waitForTimeout(250);
 const c0=await p.evaluate(()=>T.cash);
 console.log('between with auto off, betweenT=',await p.evaluate(()=>T.betweenT),'button:',await p.evaluate(()=>document.querySelector('#tdGo').textContent));
 await p.click('#tdGo');await p.waitForTimeout(100);
 const c1=await p.evaluate(()=>T.cash);
 console.log('BUG CHECK cash before',c0,'after early start',c1,'gain',c1-c0);
 await p.click('#tdQuit');await p.click('#tdQuit');await p.waitForTimeout(300);await p.click('#tdLobby');
 // ---- difficulty + modifiers UI
 console.log('heroic enabled on Mossy:',await p.evaluate(()=>!document.querySelector('[data-diff="1"]').disabled),'mythic disabled:',await p.evaluate(()=>document.querySelector('[data-diff="2"]').disabled));
 await p.click('[data-diff="1"]');await p.click('[data-mod="swift"]');await p.click('[data-mod="hidden"]');await p.waitForTimeout(150);
 console.log('start label:',await p.evaluate(()=>document.querySelector('#tdStart').textContent),'|',await p.evaluate(()=>document.querySelector('#tdStart').nextElementSibling.textContent));
 await p.click('#tdStart');await p.waitForTimeout(200);
 await p.evaluate(()=>{T.cash=99999;const P=tdPath(T.m);let n=0;for(let x=50;x<920;x+=30)for(let y=50;y<560;y+=30){if(!tdCanPlace(T,x,y)){let near=false;for(const sg of P.segs)if(segDist(x,y,sg)<90)near=true;if(near&&typeof tdPlace(T,n%5,x,y)!=='string')n++}}T.wave=11;tdStartWave(T);T.speed=1});
 await p.waitForTimeout(5000);await p.screenshot({path:'p_heroic.png'});
 console.log('heroic match',await p.evaluate(()=>({diff:T.diff,mods:T.mods,mul:T.rwMul.toFixed(2),lvl:tdLvl(T,T.wave),hidden:T.en.filter(e=>e.hidden).length,armored:T.en.filter(e=>e.arm).length,en:T.en.length,det:T.towers.filter(t=>t.det).length+'/'+T.towers.length})));
 await p.evaluate(()=>{tdSel=T.towers[0];});await p.waitForTimeout(300);await p.screenshot({path:'p_panel.png'});
 await p.click('#tdQuit');await p.click('#tdQuit');await p.waitForTimeout(300);
 console.log('quit modal mul line:',await p.evaluate(()=>document.querySelector('#sheet').textContent.slice(0,110)));
 await p.click('#tdLobby');
 // ---- Frost Reach Mythic-free check of natural attributes on Hard map: flying/splitter/shielded
 await p.evaluate(()=>{S.td.wins=[1,1,1,0,0];renderDefense()});
 await p.click('[data-map="3"]');await p.click('[data-diff="0"]').catch(()=>{});
 await p.evaluate(()=>{S.td.sel.mods=[];renderDefense()});
 await p.click('#tdStart');await p.waitForTimeout(200);
 await p.evaluate(()=>{T.cash=999999;const P=tdPath(T.m);let n=0;for(let x=50;x<920;x+=40)for(let y=50;y<560;y+=40){if(!tdCanPlace(T,x,y)){let near=false;for(const sg of P.segs)if(segDist(x,y,sg)<80)near=true;if(near&&n<8&&typeof tdPlace(T,n%5,x,y)!=='string')n++}}T.wave=13;tdStartWave(T);T.speed=1});
 await p.waitForTimeout(7000);await p.screenshot({path:'p_attrs.png'});
 console.log('nightmare attrs',await p.evaluate(()=>({fly:T.en.filter(e=>e.flying).length,shield:T.en.filter(e=>e.shMax).length,split:T.en.filter(e=>e.split).length,heal:T.en.filter(e=>e.heal).length,mini:T.en.filter(e=>e.type==='mini').length,hidden:T.en.filter(e=>e.hidden).length})));
 await p.click('#tdQuit');await p.click('#tdQuit');await p.waitForTimeout(200);await p.click('#tdLobby');
 // ---- daily
 await p.click('#tdDaily');await p.waitForTimeout(200);console.log('daily match',await p.evaluate(()=>({daily:T.daily,mods:T.mods,map:T.m.n})));
 await p.evaluate(()=>{T.phase='won';T.ev.push({k:'won'})});await p.waitForTimeout(1200);
 console.log('daily end:',await p.evaluate(()=>document.querySelector('#sheet').textContent.slice(0,200)));
 console.log('daily state',await p.evaluate(()=>S.td.daily));
 await p.click('#tdLobby');
 // ---- codes
 await p.click('#setBtn');await p.fill('#codeIn','sorrycash');await p.click('#codeBtn');await p.waitForTimeout(100);
 console.log('code:',await p.evaluate(()=>document.querySelector('#codeN').textContent));
 await p.fill('#codeIn','SORRYCASH');await p.click('#codeBtn');console.log('again:',await p.evaluate(()=>document.querySelector('#codeN').textContent));
 await p.fill('#codeIn','nope');await p.click('#codeBtn');console.log('bad:',await p.evaluate(()=>document.querySelector('#codeN').textContent));
 await p.evaluate(()=>closeModal());
 // ---- new heroes on main banner reachable & td excluded
 console.log('main pool counts',await p.evaluate(()=>[0,1,2,3,4,5,6].map(r=>byRarity(r).length).join(',')),'td pool',await p.evaluate(()=>[1,2,3,4,5,6,7].map(r=>tdPool(r).length).join(',')));
 // mobile lobby
 const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});await m.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await m.goto(url);await m.waitForTimeout(400);await m.evaluate(()=>{if(!document.querySelector('#modal').hidden)closeModal()});await m.click('#t-defense');await m.waitForTimeout(300);
 await m.screenshot({path:'p_m_lobby.png',fullPage:true});
 console.log('mobile overflow',await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 console.log('errors:',errs.length?errs:'none');
 await b.close();
})();
