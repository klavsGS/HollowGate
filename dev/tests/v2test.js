const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:1280,height:900}});
 const url='file://'+process.cwd()+'/test_v3.html';
 const hook=p=>{p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_/.test(m.text()))errs.push('CONSOLE '+m.text())})};
 let p=await ctx.newPage();await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.goto(url);await p.waitForTimeout(300);
 // ---- plant a v1.3-shaped save (no aw, no wb, no new settings, patch v1.3)
 const planted=await p.evaluate(()=>{
   S.welcomed=true;S.gems=12345;S.gold=67890;S.items={ticket:4,dice:9,orb:2,tome:11,relic3:5};
   for(let i=0;i<24;i++){const u=rollUnit(S.uid++,1,0,0,null);u.lv=25;S.units.push(u);S.seen[u.c]=1}
   for(let i=0;i<3;i++){const u=mkUnit(26,S.uid++,1);u.lv=40;S.units.push(u);S.seen[26]=1}   // 3 copies of Dragonlord Kharn
   S.team=[S.units[S.units.length-1].id,...S.units.slice(0,3).map(u=>u.id)];S.td.loadout=tdBestLoadout();S.td.tokens=777;S.stage=4;S.reach={0:5};
   const o=JSON.parse(JSON.stringify(S));o.patch='v1.3';delete o.wb;for(const u of o.units)delete u.aw;delete o.set.sfx;delete o.set.bsfx;delete o.set.vol;delete o.set.vfx;
   localStorage.setItem(KEY,JSON.stringify(o));window.save=()=>{};window.removeEventListener('pagehide',save);
   return {units:o.units.length,gems:o.gems,gold:o.gold,items:JSON.stringify(o.items),tokens:o.td.tokens,team:o.team.join(','),ids:o.units.map(u=>u.id+':'+u.c+':'+u.g.join('')+':'+u.t).join('|')};
 });
 await p.close();
 p=await ctx.newPage();hook(p);await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.goto(url);await p.waitForTimeout(700);
 const after=await p.evaluate(()=>({units:S.units.length,gems:S.gems,gold:S.gold,items:JSON.stringify(Object.fromEntries(Object.entries(S.items).filter(([k,v])=>v))),tokens:S.td.tokens,team:S.team.join(','),ids:S.units.map(u=>u.id+':'+u.c+':'+u.g.join('')+':'+u.t).join('|'),aw:S.units.every(u=>u.aw===0),wb:JSON.stringify(S.wb),set:JSON.stringify(S.set)}));
 console.log('MIGRATION units',planted.units,'->',after.units,'| gems',planted.gems,'->',after.gems,'| gold',planted.gold,'->',after.gold,'| tokens',planted.tokens,'->',after.tokens);
 console.log('items same:',planted.items===after.items,planted.items,after.items);
 console.log('unit identities same:',planted.ids===after.ids,'| team same:',planted.team===after.team,'| aw defaults 0:',after.aw,'| wb',after.wb,'| set',after.set);
 console.log('patch notes:',await p.evaluate(()=>document.querySelector('#sheet').textContent.slice(0,60)));
 await p.screenshot({path:'v2_notes.png'});
 await p.click('#pnX');await p.waitForTimeout(200);
 // ---- battle with vfx
 await p.evaluate(()=>{S.speed=2});
 let maxV=0;for(let i=0;i<20;i++){await p.waitForTimeout(150);maxV=Math.max(maxV,await p.evaluate(()=>document.querySelector('#vfx').childElementCount))}
 console.log('vfx elements seen (max):',maxV,'| stage chips:',await p.evaluate(()=>document.querySelector('#sbChips').textContent.slice(0,80)));
 await p.screenshot({path:'v2_battle.png'});
 console.log('team synergy text:',await p.evaluate(()=>document.querySelector('#tlist .synrow').textContent.slice(0,120)));
 // ---- heroes roster
 await p.click('#t-heroes');await p.waitForTimeout(400);await p.screenshot({path:'v2_heroes.png'});
 // ---- awakening with a copy, then shards
 const kid=await p.evaluate(()=>S.team[0]);
 await p.evaluate(id=>openUnit(id,'awaken'),kid);await p.waitForTimeout(200);
 await p.screenshot({path:'v2_awaken0.png'});
 const n0=await p.evaluate(()=>S.units.length);
 await p.click('#awCopy');await p.waitForTimeout(200);
 const r1=await p.evaluate(id=>({aw:getU(id).aw,units:S.units.length,note:document.querySelector('#sheet .note').textContent}),kid);
 console.log('AWAKEN copy: units',n0,'->',r1.units,'aw',r1.aw,'note:',r1.note);
 await p.evaluate(()=>{const b=document.querySelector('#awCopy');if(b&&!b.disabled)b.click()});await p.waitForTimeout(150);
 console.log('copies left button disabled:',await p.evaluate(()=>document.querySelector('#awCopy').disabled),'aw now',await p.evaluate(id=>getU(id).aw,kid));
 await p.evaluate(()=>{S.items.shard=20});await p.evaluate(id=>openUnit(id,'awaken'),kid);
 for(let i=0;i<5;i++){const d=await p.evaluate(()=>{const b=document.querySelector('#awShard');return !b||b.disabled});if(d)break;await p.click('#awShard');await p.waitForTimeout(120)}
 const r2=await p.evaluate(id=>({aw:getU(id).aw,shards:S.items.shard,pw:power(getU(id))}),kid);
 console.log('AWAKEN shards: aw',r2.aw,'shards left',r2.shards,'(Legendary needs',await p.evaluate(()=>AW_SHARDS[4]),'per star) power',r2.pw);
 await p.screenshot({path:'v2_awaken5.png'});
 await p.click('#mClose');
 // ---- world boss
 await p.click('#t-battle');await p.waitForTimeout(200);
 const g0=await p.evaluate(()=>({gems:S.gems,sh:S.items.shard||0}));
 await p.click('#wbBtn');await p.waitForTimeout(300);await p.screenshot({path:'v2_wbmodal.png'});
 await p.click('#wbGo');await p.waitForTimeout(400);
 console.log('WB started:',await p.evaluate(()=>!!(B&&B.wb)),'tries used',await p.evaluate(()=>S.wb.used),'campB kept',await p.evaluate(()=>!!campB));
 await p.evaluate(()=>{S.speed=4});await p.waitForTimeout(3000);await p.screenshot({path:'v2_wbfight.png'});
 console.log('WB mid: dmg',await p.evaluate(()=>Math.round(B.wbDmg)),'bar',await p.evaluate(()=>B.en[0].bar),'t',await p.evaluate(()=>B.t.toFixed(1)));
 // try exploit: open map during WB
 await p.click('#mapBtn');await p.waitForTimeout(100);console.log('map blocked during WB:',await p.evaluate(()=>document.querySelector('#modal').hidden));
 for(let i=0;i<60&&await p.evaluate(()=>!!(B&&B.wb));i++)await p.waitForTimeout(500);
 const wr=await p.evaluate(()=>({modal:document.querySelector('#sheet').textContent.slice(0,140),gems:S.gems,sh:S.items.shard||0,best:S.wb.best,used:S.wb.used,restored:!!B&&!B.wb,st:B&&B.st}));
 console.log('WB end:',wr.modal);console.log('  gems',g0.gems,'->',wr.gems,'shards',g0.sh,'->',wr.sh,'best',wr.best,'used',wr.used,'campaign restored',wr.restored,'stage',wr.st);
 await p.screenshot({path:'v2_wbresult.png'});
 await p.click('#wbOk');
 // tries cap
 await p.evaluate(()=>{S.wb.used=3});await p.click('#wbBtn');await p.waitForTimeout(200);
 console.log('WB button disabled at 0 tries:',await p.evaluate(()=>document.querySelector('#wbGo').disabled));await p.click('#mClose');
 // daily reset of tries
 await p.evaluate(()=>{S.wb.day='2000-01-01'});console.log('tries after new day:',await p.evaluate(()=>WB_TRIES-wbState().used));
 // ---- interrupted WB: team change mid-fight grants and restores
 await p.evaluate(()=>{startWB()});await p.waitForTimeout(800);
 await p.evaluate(()=>{S.team=S.team.slice(0,3);startBattle()});await p.waitForTimeout(300);
 console.log('interrupt: B.wb gone',await p.evaluate(()=>!B.wb),'campB null',await p.evaluate(()=>campB===null));
 // ---- settings
 await p.click('#setBtn');await p.waitForTimeout(200);
 console.log('settings toggles:',await p.evaluate(()=>['setSfx','setBsfx','setVol','setVfx'].map(i=>!!document.getElementById(i)).join(',')));
 await p.evaluate(()=>{document.querySelector('#codeIn').value='awaken20'});await p.click('#codeBtn');await p.waitForTimeout(100);
 console.log('code:',await p.evaluate(()=>document.querySelector('#codeN').textContent));
 await p.click('#mClose');
 // ---- TD with synergy + elements
 await p.click('#t-defense');await p.waitForTimeout(400);await p.screenshot({path:'v2_tdlobby.png',fullPage:true});
 await p.click('#tdStart');await p.waitForTimeout(300);
 const td=await p.evaluate(()=>{const P=tdPath(T.m);let n=0;for(let x=60;x<900&&n<4;x+=40)for(let y=60;y<540&&n<4;y+=40){if(!tdCanPlace(T,x,y)){let near=false;for(const sg of P.segs)if(segDist(x,y,sg)<70)near=true;if(near&&typeof tdPlace(T,n%4,x,y)!=='string')n++}}tdStartWave(T);T.speed=3;return {placed:n,sy:T.sy.list.map(x=>x.k).join(','),el:T.slots.filter(s=>s.kind==='hero').map(s=>s.base.el).join(',')}});
 await p.waitForTimeout(4000);
 console.log('TD placed',td.placed,'synergy',td.sy||'(none)','elements',td.el,'enemy el',await p.evaluate(()=>T.en[0]&&T.en[0].el),'wave',await p.evaluate(()=>T.wave));
 await p.screenshot({path:'v2_tdmatch.png'});
 await p.click('#tdQuit');await p.click('#tdQuit');await p.waitForTimeout(300);await p.click('#tdLobby');
 // ---- summon new heroes appear
 await p.evaluate(()=>{S.gems+=50000});await p.click('#t-summon');await p.waitForTimeout(200);
 const pool=await p.evaluate(()=>[0,1,2,3,4,5,7,8].map(r=>byRarity(r).filter(i=>i>=63).length).join(','));
 console.log('new heroes per rarity in main pool:',pool,'| td pool new:',await p.evaluate(()=>[2,4,5].map(r=>tdPool(r).filter(i=>i>=63).length).join(',')));
 // ---- mobile
 const m=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const mp=await m.newPage();hook(mp);await mp.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await mp.goto(url);await mp.waitForTimeout(400);
 await mp.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();for(let i=0;i<12;i++){const u=rollUnit(S.uid++,1,0,0,null);u.aw=i%6;S.units.push(u);S.seen[u.c]=1}S.team=S.units.slice(0,4).map(u=>u.id);startBattle();});
 await mp.waitForTimeout(1500);
 const ov=[];for(const t of ['battle','heroes','defense','shop']){await mp.evaluate(t=>showTab(t),t);await mp.waitForTimeout(300);ov.push(t+':'+await mp.evaluate(()=>document.documentElement.scrollWidth-innerWidth))}
 await mp.evaluate(()=>showTab('battle'));await mp.waitForTimeout(800);await mp.screenshot({path:'v2_m_battle.png'});
 await mp.evaluate(()=>openWB());await mp.waitForTimeout(300);ov.push('wb:'+await mp.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await mp.screenshot({path:'v2_m_wb.png'});
 await mp.evaluate(()=>{closeModal();openUnit(S.team[0],'awaken')});await mp.waitForTimeout(300);await mp.screenshot({path:'v2_m_awaken.png'});
 await mp.evaluate(()=>{closeModal();showTab('heroes')});await mp.waitForTimeout(400);await mp.screenshot({path:'v2_m_heroes.png'});
 console.log('mobile overflow',ov.join(' '));
 console.log('errors:',errs.length?errs:'none');
 await b.close();
})();
