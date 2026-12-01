const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const errs=[];
 const ctx=await b.newContext({viewport:{width:1280,height:900}});
 const url='file://'+process.cwd()+'/test_v3.html';
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_/.test(m.text()))errs.push('CONSOLE '+m.text())});
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.goto(url);await p.waitForTimeout(400);
 await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();for(let i=0;i<4;i++){const u=mkUnit(byRarity(6)[i%byRarity(6).length],S.uid++,1);u.lv=80;u.evo=1;S.units.push(u);S.seen[u.c]=1}S.team=S.units.slice(0,4).map(u=>u.id);S.stage=3;startBattle();S.speed=4});
 await p.waitForTimeout(300);
 await p.click('#trBtn');await p.waitForTimeout(300);await p.screenshot({path:'tr_modal.png'});
 const g0=await p.evaluate(()=>S.gems);
 await p.click('#trGo');await p.waitForTimeout(200);
 console.log('trial started floor',await p.evaluate(()=>B.trial),'enemies',await p.evaluate(()=>B.en.length),'campB stage',await p.evaluate(()=>campB&&campB.st));
 for(let i=0;i<40&&await p.evaluate(()=>!!(B&&B.trial));i++)await p.waitForTimeout(250);
 console.log('after floor 1:',await p.evaluate(()=>({modal:document.querySelector('#sheet').textContent.slice(0,60),floor:S.trial.floor,best:S.trial.best,gems:S.gems,restored:B&&!B.trial&&B.st})),'gems gained',await p.evaluate(()=>S.gems)-g0);
 await p.click('#trNext');await p.waitForTimeout(200);
 for(let i=0;i<40&&await p.evaluate(()=>!!(B&&B.trial));i++)await p.waitForTimeout(250);
 console.log('after floor 2: best',await p.evaluate(()=>S.trial.best));
 await p.click('#trBack');
 // auto-climb
 await p.evaluate(()=>{S.trial.auto=true;S.trial.floor=8;S.trial.best=7;startTrial()});
 for(let i=0;i<120&&await p.evaluate(()=>S.trial.best<10);i++){await p.waitForTimeout(250);if(i===30)await p.screenshot({path:'tr_fight.png'})}
 await p.waitForTimeout(1100);
 await p.screenshot({path:'tr_boss.png'});
 console.log('auto-climb reached best',await p.evaluate(()=>S.trial.best),'now on floor',await p.evaluate(()=>B&&B.trial),'bintro present',await p.evaluate(()=>!!document.querySelector('.bintro')));
 // leave button
 await p.evaluate(()=>{S.trial.auto=false});
 if(await p.evaluate(()=>!!(B&&B.trial))){await p.click('#trLeave');await p.waitForTimeout(200)}
 console.log('left trial, B.trial',await p.evaluate(()=>!!(B&&B.trial)),'campB',await p.evaluate(()=>campB));
 // defeat path: weak team on floor 90
 await p.evaluate(()=>{S.trial.floor=90;S.trial.best=89;startTrial()});
 for(let i=0;i<120&&await p.evaluate(()=>!!(B&&B.trial));i++)await p.waitForTimeout(250);
 console.log('defeat modal:',await p.evaluate(()=>document.querySelector('#sheet').textContent.slice(0,80)),'best stays',await p.evaluate(()=>S.trial.best));
 await p.click('#trBack');
 // campaign still runs
 const k0=await p.evaluate(()=>S.st.kills);await p.waitForTimeout(2500);
 console.log('campaign resumes, kills +',await p.evaluate(()=>S.st.kills)-k0,'stage',await p.evaluate(()=>B.st));
 // achievements
 console.log('ach tr10 val',await p.evaluate(()=>achVal('trialBest')));
 // campaign boss intro
 await p.evaluate(()=>{S.wave=10;B.w=9;B.phase='rest';B.rest=0;S.mode='wave'});await p.waitForTimeout(700);
 await p.screenshot({path:'tr_campboss.png'});
 console.log('errors:',errs.length?errs:'none');
 await b.close();
})();
