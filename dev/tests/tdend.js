const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1280,height:900}});
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_/.test(m.text()))errs.push('CONSOLE '+m.text())});
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.goto('file://'+process.cwd()+'/test_v3.html');await p.waitForTimeout(300);
 await p.evaluate(()=>{S.welcomed=true;closeModal();S.set.cut=false;const ids=[];for(const r of [5,5,4,4,3]){const pool=byRarity(r);const u=mkUnit(pool[ids.length%pool.length],S.uid++);u.lv=50;u.evo=1;S.units.push(u);ids.push(u.id)}S.td.loadout=ids;S.team=ids.slice(0,4);save();startBattle()});
 await p.click('#t-defense');await p.waitForTimeout(200);
 console.log('loadout unique',await p.evaluate(()=>new Set(tdLoadout().map(u=>u.c)).size===tdLoadout().length));
 await p.click('#tdStart');await p.waitForTimeout(200);
 // jump near the end and place strong towers
 await p.evaluate(()=>{T.cash=99999;const P=tdPath(T.m);let n=0;for(let x=40;x<920;x+=26)for(let y=40;y<560;y+=26){if(!tdCanPlace(T,x,y)){let near=false;for(const sg of P.segs)if(segDist(x,y,sg)<100)near=true;if(near){const si=n%5;if(typeof tdPlace(T,si,x,y)!=='string')n++}}}for(const tw of T.towers)while(tdUpgrade(T,tw));T.wave=T.m.waves-1;tdStartWave(T);T.speed=3});
 const b0=await p.evaluate(()=>B.t);
 await p.waitForTimeout(1500);await p.screenshot({path:'td_final.png'});
 for(let i=0;i<40&&await p.evaluate(()=>!!T);i++)await p.waitForTimeout(500);
 await p.waitForTimeout(900);
 console.log('campaign advanced during live TD:',((await p.evaluate(()=>B.t))-b0).toFixed(2));
 console.log('end modal:',await p.evaluate(()=>document.querySelector('#sheet').textContent.slice(0,140)));
 await p.screenshot({path:'td_end.png'});
 console.log('after',await p.evaluate(()=>({tok:S.td.tokens,wins:S.td.wins,unlocked1:tdUnlocked(1),ach:badgeCount()})));
 await p.click('#tdLobby');await p.waitForTimeout(300);await p.screenshot({path:'td_lobby2.png'});
 // quit flow
 await p.click('#tdStart');await p.waitForTimeout(200);await p.click('#tdQuit');await p.click('#tdQuit');await p.waitForTimeout(300);
 console.log('quit modal:',await p.evaluate(()=>document.querySelector('#sheet').textContent.slice(0,60)),'T null',await p.evaluate(()=>T===null));
 await p.click('#tdLobby');
 // mobile match look
 const m=await b.newPage({viewport:{width:390,height:844}});await m.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await m.goto('file://'+process.cwd()+'/test_v3.html');await m.waitForTimeout(400);
 await m.evaluate(()=>{if(!document.querySelector('#modal').hidden)closeModal();S.welcomed=true;for(let i=0;i<6;i++){const u=rollUnit(S.uid++,1,0,0,null);S.units.push(u)}S.td.loadout=tdBestLoadout()});await m.click('#t-defense');await m.click('#tdStart');await m.waitForTimeout(200);
 await m.evaluate(()=>{T.cash=5000;const P=tdPath(T.m);let n=0;for(let x=60;x<900;x+=60)for(let y=60;y<540;y+=60){if(!tdCanPlace(T,x,y)){let near=false;for(const sg of P.segs)if(segDist(x,y,sg)<80)near=true;if(near&&n<6&&typeof tdPlace(T,n%5,x,y)!=='string')n++}}tdStartWave(T);T.speed=2});
 await m.waitForTimeout(3000);await m.screenshot({path:'td_m_match.png'});
 console.log('mobile overflow',await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 console.log('errors:',errs.length?errs:'none');await b.close();
})();
