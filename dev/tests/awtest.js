const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const errs=[];
 const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_/.test(m.text()))errs.push('CONSOLE '+m.text())});
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+process.cwd()+'/test_v3.html');await p.waitForTimeout(400);
 await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();
   for(let k=0;k<4;k++)for(let i=0;i<4;i++){const u=mkUnit(k,S.uid++,1);u.m=null;u.t='sharp';S.units.push(u);S.seen[k]=1}  // 4 copies each of heroes 0..3
   const mu=mkUnit(0,S.uid++,1);mu.m='golden';S.units.push(mu);  // mutated copy should be kept
   S.units[0].lock=1;S.team=[S.units[4].id];S.td.loadout=[];startBattle()});
 const pw0=await p.evaluate(()=>power(S.units[4]));
 await p.click('#t-heroes');await p.waitForTimeout(300);await p.click('#awAll');await p.waitForTimeout(200);
 console.log('plan:',await p.evaluate(()=>document.querySelector('#sheet').textContent.slice(0,260)));
 await p.screenshot({path:'aw_all.png'});
 const n0=await p.evaluate(()=>S.units.length);await p.click('#awGo');await p.waitForTimeout(300);
 console.log('units',n0,'->',await p.evaluate(()=>S.units.length),'| stars by hero',await p.evaluate(()=>S.units.filter(u=>u.aw).map(u=>u.c+':'+u.aw).join(' ')),'| locked kept',await p.evaluate(()=>S.units.some(u=>u.lock)),'| mutated kept',await p.evaluate(()=>S.units.some(u=>u.m==='golden')),'| team member target aw',await p.evaluate(()=>getU(S.team[0]).aw));
 // second run: nothing
 await p.click('#awAll');await p.waitForTimeout(200);console.log('second run:',await p.evaluate(()=>document.querySelector('#sheet').textContent.slice(0,140)));await p.click('#mClose');
 // mastery
 const before=await p.evaluate(()=>{const u=S.units.find(x=>x.c===0);return {pw:power(u),eb:JSON.stringify(elemBonus(CH[0].el))}});
 await p.evaluate(()=>{for(const c of CH)if(c.el===CH[0].el)S.seen[c.id]=1});
 const after=await p.evaluate(()=>{const u=S.units.find(x=>x.c===0);return {pw:power(u),eb:JSON.stringify(elemBonus(CH[0].el))}});
 console.log('mastery',CH0=await p.evaluate(()=>CH[0].el),'power',before.pw,'->',after.pw,'bonus',before.eb,'->',after.eb);
 await p.click('#t-battle');await p.click('#t-heroes');await p.click('[data-hv="index"]');await p.waitForTimeout(300);await p.screenshot({path:'aw_mastery.png'});
 console.log('errors:',errs.length?errs:'none');await b.close()})();
