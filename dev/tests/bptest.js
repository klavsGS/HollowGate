const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:1280,height:900}});
 const url='file://'+process.cwd()+'/test_v3.html';
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_/.test(m.text()))errs.push('CONSOLE '+m.text())});
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.goto(url);await p.waitForTimeout(400);
 console.log('welcome mentions path:',await p.evaluate(()=>document.querySelector('#sheet').textContent.includes("Beginner's Path")));
 await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();for(let i=0;i<6;i++){const u=mkUnit(byRarity(3)[i%byRarity(3).length],S.uid++,1);u.lv=40;S.units.push(u);S.seen[u.c]=1}S.team=S.units.slice(0,4).map(u=>u.id);S.td.loadout=tdBestLoadout();startBattle()});
 await p.click('#t-quests');await p.waitForTimeout(300);
 console.log('BP step:',await p.evaluate(()=>document.querySelector('.bpath h3').textContent),'| button:',await p.evaluate(()=>document.querySelector('#bpBtn').textContent),'| badge',await p.evaluate(()=>badgeCount()));
 await p.evaluate(()=>{S.st.summons=10;renderQuests()});const g0=await p.evaluate(()=>S.gems);
 await p.click('#bpBtn');await p.waitForTimeout(200);
 console.log('BP after claim: step',await p.evaluate(()=>S.bp),'gems +',await p.evaluate(()=>S.gems)-g0,'next:',await p.evaluate(()=>document.querySelector('.bpath h3').textContent));
 await p.screenshot({path:'bp_quests.png'});
 // synergy step auto-detect
 console.log('synAny flag',await p.evaluate(()=>S.st.synAny||0),'team syn',await p.evaluate(()=>synergy(teamUnits()).list.map(x=>x.k).join(',')));
 // ---- TD stars + auto-upgrade
 await p.click('#t-defense');await p.waitForTimeout(300);
 console.log('missions panel:',await p.evaluate(()=>document.querySelector('.tdmis').textContent.slice(0,120)));
 await p.click('#tdStart');await p.waitForTimeout(200);
 await p.click('#tdAutoU');
 await p.evaluate(()=>{T.cash=5000;const P=tdPath(T.m);let n=0;for(let x=60;x<900&&n<2;x+=40)for(let y=60;y<540&&n<2;y+=40){if(!tdCanPlace(T,x,y)){let near=false;for(const sg of P.segs)if(segDist(x,y,sg)<70)near=true;if(near&&typeof tdPlace(T,0,x,y)!=='string')n++}}tdStartWave(T);T.speed=3});
 await p.waitForTimeout(3000);
 console.log('auto upgrade: S.td.autoUp',await p.evaluate(()=>S.td.autoUp),'tower ups',await p.evaluate(()=>T.towers.map(t=>t.up).join(',')),'cash',await p.evaluate(()=>Math.round(T.cash)),'placed',await p.evaluate(()=>T.placed));
 await p.screenshot({path:'bp_tdauto.png'});
 // force a flawless lean win
 const t0=await p.evaluate(()=>({tok:S.td.tokens,gems:S.gems,sh:S.items.shard||0}));
 await p.evaluate(()=>{T.phase='won';T.wavesDone=T.m.waves;T.leaks=0;tdEnd(false)});await p.waitForTimeout(300);
 const t1=await p.evaluate(()=>({tok:S.td.tokens,gems:S.gems,sh:S.items.shard||0,stars:S.td.stars.join(','),modal:document.querySelector('#sheet').textContent.slice(0,200)}));
 console.log('stars',t1.stars,'| tokens +',t1.tok-t0.tok,'gems +',t1.gems-t0.gems,'shards +',t1.sh-t0.sh);console.log('modal:',t1.modal);
 await p.screenshot({path:'bp_tdstars.png'});
 await p.click('#tdLobby');await p.waitForTimeout(300);
 // second win: no new stars
 await p.click('#tdStart');await p.waitForTimeout(200);const g2=await p.evaluate(()=>S.gems);
 await p.evaluate(()=>{T.phase='won';T.wavesDone=T.m.waves;T.leaks=0;tdEnd(false)});await p.waitForTimeout(200);
 console.log('replay: new stars section?',await p.evaluate(()=>document.querySelector('#sheet').textContent.includes('New stars')));
 await p.click('#tdLobby');await p.waitForTimeout(300);await p.screenshot({path:'bp_lobby.png',fullPage:true});
 console.log('errors:',errs.length?errs:'none');
 await b.close();
})();
