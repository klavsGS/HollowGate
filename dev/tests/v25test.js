const {chromium}=require('playwright');const fs=require('fs');
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const OLD=wrap(fs.readFileSync('v201_build.html','utf8')),NEW=wrap(fs.readFileSync('hollowgate_v3.html','utf8'));
const PATH=process.cwd()+'/v25.html',URL='file://'+PATH;const errs=[];
async function open(ctx,html,label,vp){fs.writeFileSync(PATH,html);const p=await ctx.newPage();if(vp)await p.setViewportSize(vp);
  p.on('pageerror',e=>errs.push(label+' '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_/.test(m.text()))errs.push(label+' CONSOLE '+m.text())});
  await p.route(/fonts/,r=>r.abort());await p.goto(URL);await p.waitForTimeout(900);return p}
const sumS=()=>({units:S.units.length,ids:S.units.map(u=>u.id+':'+u.c+':'+u.g.join('')+':'+u.t+':'+(u.aw||0)).join('|'),gems:S.gems,orb:S.items.orb||0,dice:S.items.dice||0,shard:S.items.shard||0,trial:S.trial.best,wb:S.wb.best,bp:S.bp,tok:S.td.tokens,stars:S.td.stars.join(',')});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900}});
 // ---- 1. real save from the live 2.0.1 build, upgraded to 2.5
 let p=await open(ctx,OLD,'old');
 await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();S.set.cut=false;S.gems=99999;for(let i=0;i<5;i++)summon(10);S.units[0].aw=2;S.trial.best=7;S.trial.floor=8;S.wb.best=12345;S.bp=3;S.td.stars[0]=5;S.items.orb=400;S.items.dice=600;S.items.shard=9;save()});
 await p.waitForTimeout(300);const before=await p.evaluate(sumS);await p.close({runBeforeUnload:true});
 p=await open(ctx,NEW,'new');const after=await p.evaluate(sumS);
 const diff=Object.keys(before).filter(k=>k!=='gems'&&before[k]!==after[k]);
 console.log('UPGRADE 2.0.1 -> 2.5:',diff.length?'CHANGED '+diff.join(',')+' '+JSON.stringify(diff.map(k=>[before[k],after[k]])):'all fields kept','| units',after.units,'| patch notes:',await p.evaluate(()=>document.querySelector('#sheet').textContent.slice(0,45)));
 await p.screenshot({path:'v25_notes.png'});await p.evaluate(()=>closeModal());
 // ---- 2. instant trait roll
 const uid=await p.evaluate(()=>{const u=S.units.find(x=>TRM[x.t].t<4);return u.id});
 // 3,000 orbs: with 400 a Mythic-or-better target (1% a roll) ran out by chance about 1 run in 55 (failed the v3.3 run once)
 await p.evaluate(id=>{S.items.orb=Math.max(S.items.orb||0,3000);openUnit(id,'stats')},uid);await p.waitForTimeout(200);
 console.log('trait tip:',await p.evaluate(()=>document.querySelector('#atTip').textContent.slice(0,90)));
 await p.selectOption('#atT','tier:5');const o0=await p.evaluate(()=>S.items.orb);const t0=await p.evaluate(id=>getU(id).t,uid);
 await p.click('#atGo');await p.waitForTimeout(300);
 let r=await p.evaluate(id=>({t:getU(id).t,tier:TRM[getU(id).t].t,orb:S.items.orb,note:document.querySelector('#sheet .note').textContent,pt:getU(id).pt}),uid);
 console.log('TRAIT tier5+: got',r.t,'tier',r.tier,'| orbs',o0,'->',r.orb,'| note:',r.note,'| undo keeps',r.pt===t0);
 await p.screenshot({path:'v25_traitroll.png'});
 await p.click('#rTrRev');await p.waitForTimeout(150);console.log('undo restored:',await p.evaluate(id=>getU(id).t,uid)===t0);
 // exact trait target
 await p.selectOption('#atT','trait:warlord');await p.click('#atGo');await p.waitForTimeout(200);
 r=await p.evaluate(id=>({t:getU(id).t,tier:TRM[getU(id).t].t}),uid);console.log('TRAIT exact warlord: got',r.t,'(tier',r.tier+')',r.t==='warlord'||r.tier>3?'OK':'BAD');
 // out of orbs keeps best
 await p.evaluate(()=>{S.items.orb=5});await p.evaluate(id=>{getU(id).t='sturdy';openUnit(id,'stats')},uid);await p.selectOption('#atT','tier:6');await p.click('#atGo');await p.waitForTimeout(200);
 r=await p.evaluate(id=>({t:getU(id).t,orb:S.items.orb,note:document.querySelector('#sheet .note').textContent}),uid);console.log('TRAIT out of orbs: orbs',r.orb,'| kept',r.t,'| note:',r.note);
 // ---- 3. instant stat roll
 await p.evaluate(id=>{getU(id).g=[0,1,2,3,4];openUnit(id,'stats')},uid);
 await p.selectOption('#asS','all');await p.selectOption('#asG','10');
 console.log('stat tip:',await p.evaluate(()=>document.querySelector('#asTip').textContent.slice(0,80)));
 const d0=await p.evaluate(()=>S.items.dice);await p.click('#asGo');await p.waitForTimeout(200);
 r=await p.evaluate(id=>({g:getU(id).g.join(','),dice:S.items.dice,note:document.querySelector('#sheet .note').textContent}),uid);
 console.log('STATS all to S: grades',r.g,'| dice',d0,'->',r.dice,'| note:',r.note);
 await p.screenshot({path:'v25_statroll.png'});
 await p.evaluate(()=>{S.items.dice=20});await p.evaluate(id=>openUnit(id,'stats'),uid);const g1=await p.evaluate(id=>getU(id).g.slice(),uid);
 await p.selectOption('#asS','0');await p.selectOption('#asG','13');await p.click('#asGo');await p.waitForTimeout(150);
 r=await p.evaluate(id=>({g:getU(id).g,dice:S.items.dice,note:document.querySelector('#sheet .note').textContent}),uid);
 console.log('STATS DMG to SSS w/20 dice: before',g1.join(','),'after',r.g.join(','),'| never lower:',r.g.every((x,i)=>x>=g1[i]),'| note:',r.note);
 await p.evaluate(()=>closeModal());
 // ---- 4. Goldie traits
 await p.evaluate(()=>{S.items.orb=400;S.td.loadout=tdBestLoadout();showTab('defense')});await p.waitForTimeout(300);
 console.log('goldie slot:',await p.evaluate(()=>document.querySelector('#bankSlot').textContent));
 await p.click('#bankSlot');await p.waitForTimeout(200);await p.screenshot({path:'v25_goldie0.png'});
 await p.click('#bkRoll');await p.waitForTimeout(150);console.log('single roll ->',await p.evaluate(()=>S.td.bankT),'| undo shown',await p.evaluate(()=>!!document.querySelector('#bkUndo')));
 await p.selectOption('#bkT','tier:5');await p.click('#bkGo');await p.waitForTimeout(200);
 r=await p.evaluate(()=>({t:S.td.bankT,orb:S.items.orb,note:document.querySelector('#sheet .note').textContent,ach:achVal('goldie')}));console.log('GOLDIE auto to Golden:',r.t,'| orbs left',r.orb,'| note:',r.note,'| achievement val',r.ach);
 await p.screenshot({path:'v25_goldie.png'});await p.click('#mClose');await p.waitForTimeout(200);
 console.log('lobby slot now:',await p.evaluate(()=>document.querySelector('#bankSlot').textContent),'gold class',await p.evaluate(()=>document.querySelector('#bankSlot').classList.contains('gold')));
 // golden in a match: cheaper, 4 allowed, more income
 await p.click('#tdStart');await p.waitForTimeout(300);
 r=await p.evaluate(()=>{const si=T.slots.findIndex(s=>s.kind==='bank'),sl=T.slots[si];T.cash=99999;const P=tdPath(T.m);let n=0;for(let x=60;x<900&&n<4;x+=50)for(let y=60;y<540&&n<4;y+=50){if(typeof tdPlace(T,si,x,y)!=='string')n++}
   const tw=T.towers.find(t=>T.slots[t.si].kind==='bank');const st=tdStats(T,tw);const c0=T.cash;tdWaveDone(T);return {name:sl.name,limit:sl.limit,cost:sl.cost,placed:n,upCost:tdUpCost(T,tw),inc:st.inc,gain:T.cash-c0}});
 console.log('MATCH golden: ',JSON.stringify(r),'(base: limit 3, cost 300, upgrade 250, income 60)');
 await p.waitForTimeout(600);await p.screenshot({path:'v25_tdgold.png'});
 await p.click('#tdQuit');await p.click('#tdQuit');await p.waitForTimeout(300);await p.evaluate(()=>{const b=document.querySelector('#tdLobby');if(b)b.click()});
 // ---- 5. Primordial
 const prim=await p.evaluate(()=>{const ids=byRarity(10);const u=mkUnit(ids[0],S.uid++,1);S.units.push(u);S.seen[u.c]=1;save();return {ids:ids.map(i=>CH[i].n).join(', '),rar:RAR[10].n,uid:u.id,odds:(RAR[10].w/RAR.reduce((a,x)=>a+x.w,0)*100).toFixed(5)}});
 console.log('PRIMORDIAL heroes:',prim.ids,'| base odds',prim.odds+'%');
 await p.evaluate(()=>{S.set.cut=true});const cut=p.evaluate(id=>playCut('r',getU(id)),prim.uid);await p.waitForTimeout(6500);await p.screenshot({path:'v25_primcut.png'});
 await p.evaluate(()=>{const s=document.querySelector('#cut .cskip');if(s)s.click()});await p.waitForTimeout(500);
 await p.evaluate(()=>{showTab('heroes');hf.r=10;renderHeroes()});await p.waitForTimeout(400);await p.screenshot({path:'v25_primcards.png'});
 await p.evaluate(()=>{hf.r=-1;showTab('summon')});await p.waitForTimeout(300);
 console.log('summon odds lists Primordial:',await p.evaluate(()=>document.querySelector('#v-summon').textContent.includes('Primordial')));
 // flip + rare sound class on summon results for r10
 await p.evaluate(()=>{const u=mkUnit(byRarity(10)[1],S.uid++,1);renderResults([u],[true],new Set(),{idxGems:0})});await p.waitForTimeout(300);
 console.log('r10 result card hot:',await p.evaluate(()=>{const c=document.querySelector('#results .rc');return c?c.className:'none'}));
 console.log('code INSTANT25:',await p.evaluate(()=>{const o=S.items.orb,d=S.items.dice;openSettings();document.querySelector('#codeIn').value='instant25';document.querySelector('#codeBtn').click();const r=[S.items.orb-o,S.items.dice-d];closeModal();return r.join(',')}));
 // ---- 6. mobile
 const m=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const mp=await open(m,NEW,'mob');
 await mp.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();for(let i=0;i<8;i++){const u=rollUnit(S.uid++,1,0,0,null);S.units.push(u)}S.units.push(mkUnit(byRarity(10)[2],S.uid++,1));S.items.orb=50;S.items.dice=50;S.td.loadout=tdBestLoadout();S.td.bankT='golden';startBattle()});
 const ov=[];await mp.evaluate(()=>openUnit(S.units[0].id,'stats'));await mp.waitForTimeout(300);ov.push('sheet:'+await mp.evaluate(()=>document.documentElement.scrollWidth-innerWidth+'/'+(document.querySelector('#sheet').scrollWidth-document.querySelector('#sheet').clientWidth)));await mp.screenshot({path:'v25_m_sheet.png',fullPage:false});
 await mp.evaluate(()=>{closeModal();showTab('defense')});await mp.waitForTimeout(300);ov.push('defense:'+await mp.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 await mp.evaluate(()=>openBank());await mp.waitForTimeout(300);ov.push('goldie:'+await mp.evaluate(()=>document.documentElement.scrollWidth-innerWidth+'/'+(document.querySelector('#sheet').scrollWidth-document.querySelector('#sheet').clientWidth)));await mp.screenshot({path:'v25_m_goldie.png'});
 await mp.evaluate(()=>{closeModal();showTab('heroes')});await mp.waitForTimeout(300);ov.push('heroes:'+await mp.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 console.log('mobile overflow',ov.join(' '));
 console.log('errors:',errs.length?errs:'none');await b.close()})();
