const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:1280,height:900}});
 const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_/.test(m.text()))errs.push('CONSOLE '+m.text())});
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 const url='file://'+process.cwd()+'/test_v3.html';
 await p.goto(url);await p.waitForTimeout(600);
 await p.screenshot({path:'v3_welcome.png'});
 await p.click('#wGo');await p.waitForTimeout(300);
 await p.evaluate(()=>{S.set.cut=false});
 for(let i=0;i<2;i++){await p.click('#sum10');await p.waitForTimeout(3800)}
 await p.screenshot({path:'v3_summon.png'});
 console.log('units',await p.evaluate(()=>S.units.length),'team',await p.evaluate(()=>S.team.length),'gems',await p.evaluate(()=>S.gems));
 await p.click('#t-battle');await p.evaluate(()=>{S.speed=4});await p.waitForTimeout(9000);
 await p.screenshot({path:'v3_battle.png'});
 console.log('battle',await p.evaluate(()=>({st:S.stage,w:S.wave,kills:S.st.kills,gold:S.gold,gems:S.gems,lv:teamUnits().map(u=>u.lv)})));
 // boss wave
 await p.evaluate(()=>{S.wave=10;startBattle()});await p.waitForTimeout(1800);
 await p.screenshot({path:'v3_boss.png'});
 // heroes
 await p.click('#t-heroes');await p.waitForTimeout(400);await p.screenshot({path:'v3_heroes.png'});
 await p.click('#hgrid .hcard');await p.waitForTimeout(300);await p.screenshot({path:'v3_sheet.png'});
 await p.click('#sheet [data-rr="0"]');await p.waitForTimeout(150);
 await p.click('#sheet [data-st="level"]');await p.waitForTimeout(150);
 await p.click('#sheet [data-tome="tome:10"]');await p.waitForTimeout(150);
 console.log('note after tomes:',await p.evaluate(()=>document.querySelector('#sheet .note').textContent));
 // make it evolvable
 await p.evaluate(()=>{const u=getU(sheetUid);const ce=canEvolve(u);u.lv=Math.max(u.lv,ce.rec.lv);S.gold+=ce.rec.gold;for(const m of ce.mats)S.items[m.k]=(S.items[m.k]||0)+m.n;S.set.cut=true;openUnit(u.id,'evolve')});
 await p.waitForTimeout(300);await p.screenshot({path:'v3_evolve.png'});
 await p.click('#doEvo');await p.waitForTimeout(2600);await p.screenshot({path:'v3_evocut.png'});
 await p.click('.cskip');await p.waitForTimeout(700);
 console.log('evolved?',await p.evaluate(()=>getU(sheetUid)&&getU(sheetUid).evo),'note:',await p.evaluate(()=>{const n=document.querySelector('#sheet .note');return n&&n.textContent}));
 await p.evaluate(()=>closeModal());
 // sell mode
 await p.click('#sellBtn');await p.waitForTimeout(150);await p.click('[data-qs="0"]');await p.waitForTimeout(150);
 await p.screenshot({path:'v3_sell.png'});
 const before=await p.evaluate(()=>S.units.length);
 await p.click('#doSell');await p.click('#doSell');await p.waitForTimeout(150);
 console.log('sold',before,'->',await p.evaluate(()=>S.units.length));
 await p.click('[data-hv="index"]');await p.waitForTimeout(300);await p.screenshot({path:'v3_index.png'});
 // shop
 await p.click('#t-shop');await p.waitForTimeout(300);await p.screenshot({path:'v3_shop.png',fullPage:true});
 await p.evaluate(()=>{S.gold+=50000});await p.waitForTimeout(1200);await p.click('[data-fx="dice"]');
 // bag
 await p.click('#t-bag');await p.waitForTimeout(200);await p.evaluate(()=>{S.items.luck=2});await p.click('#t-bag');await p.click('[data-use="luck"]');await p.waitForTimeout(200);
 await p.screenshot({path:'v3_bag.png'});
 // quests
 await p.click('#t-quests');await p.waitForTimeout(200);await p.click('#loginBtn');await p.waitForTimeout(200);await p.screenshot({path:'v3_quests.png',fullPage:true});
 // map
 await p.click('#t-battle');await p.evaluate(()=>{S.reach[0]=6});await p.click('#mapBtn');await p.waitForTimeout(400);await p.screenshot({path:'v3_map.png'});
 await p.click('#sheet [data-st="3"]');await p.waitForTimeout(500);
 console.log('after map pick',await p.evaluate(()=>({st:S.stage,mode:S.mode})));
 // cutscene previews
 await p.evaluate(()=>{const u=mkUnit(CH.findIndex(c=>c.r===8),0);playCut('r',u)});await p.waitForTimeout(6600);await p.screenshot({path:'v3_cut8.png'});await p.click('.cskip');await p.waitForTimeout(600);
 await p.evaluate(()=>{const u=mkUnit(CH.findIndex(c=>c.r===4),0);u.t='monarch';playCut('m',u)});await p.waitForTimeout(6400);await p.screenshot({path:'v3_cutm.png'});await p.click('.cskip');await p.waitForTimeout(600);
 // auto summon
 await p.click('#t-summon');await p.evaluate(()=>{S.gems=20000;S.set.autoSell=0;S.set.cut=false});await p.click('#autoBtn');await p.waitForTimeout(5000);
 console.log('auto: summons',await p.evaluate(()=>S.st.summons),'units',await p.evaluate(()=>S.units.length),'autoOn',await p.evaluate(()=>autoOn));
 await p.click('#autoBtn');
 // settings + export
 await p.click('#setBtn');await p.screenshot({path:'v3_settings.png'});await p.click('#mvBtn2');await p.click('#mvCopy');await p.waitForTimeout(400);
 console.log('export len',await p.evaluate(()=>document.querySelector('#mvOut').value.length));
 await p.evaluate(()=>closeModal());
 // reload persistence
 await p.evaluate(()=>save());const n1=await p.evaluate(()=>S.units.length);
 await p.reload();await p.waitForTimeout(800);
 console.log('after reload units',await p.evaluate(()=>S.units.length),'expected',n1,'modal open?',await p.evaluate(()=>!document.querySelector('#modal').hidden));
 // mobile
 const m=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 m.on('pageerror',e=>errs.push('M PAGEERR '+e.message));
 await m.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await m.goto(url);await m.waitForTimeout(500);await m.click('#wGo');await m.evaluate(()=>{S.set.cut=false});await m.click('#sum10');await m.waitForTimeout(3600);
 await m.screenshot({path:'v3_m_summon.png'});
 await m.click('#t-battle');await m.waitForTimeout(3000);await m.screenshot({path:'v3_m_battle.png'});
 const ov=[];for(const t of ['battle','summon','heroes','shop','bag','quests']){await m.click('#t-'+t);await m.waitForTimeout(250);ov.push(t+':'+await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth))}
 console.log('mobile overflow',ov.join(' '));
 await m.click('#t-heroes');await m.waitForTimeout(300);await m.screenshot({path:'v3_m_heroes.png'});
 await m.click('#hgrid .hcard');await m.waitForTimeout(300);await m.screenshot({path:'v3_m_sheet.png'});
 console.log('errors:',errs.length?errs:'none');
 await b.close();
})();
