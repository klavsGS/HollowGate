// v3.4.1 Quick Sell (owner request: selling gear took too long, and players wanted auto-sell).
// Bulk sell by rarity, auto-sell up to Legendary with a "keep team upgrades" safeguard, single sells that keep the list's scroll
// position, merged sell toasts, "Sell" wording, and save safety for the new settings.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
(async()=>{await new Promise(r=>srv.listen(8779,'127.0.0.1',r));const b=await chromium.launch();
 for(const dev of ['iPad Mini','iPhone 13']){
  const ctx=await b.newContext(devices[dev]);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(dev+': '+e.message));await p.route(/fonts|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8779/');await p.waitForTimeout(1300);await p.click('#wGo');
  await p.evaluate(()=>{closeModal();S.set.cut=false;S.patch=PATCH;save()});
  const tag=s=>`[${dev}] ${s}`;

  // ---- defaults and save safety ----
  const sv=await p.evaluate(()=>{const d=S.set;const o=JSON.parse(JSON.stringify(S));delete o.set.gearSellR;delete o.set.gearKeepF;delete o.set.gearKeepUp;o.set.gearAuto=2;
    const a=fix(merge(defaults(),o));const bad=JSON.parse(JSON.stringify(S));bad.set.gearAuto=5;bad.set.gearSellR=99;bad.set.gearKeepF='x';const c=fix(merge(defaults(),bad));
    const four=JSON.parse(JSON.stringify(S));four.set.gearAuto=4;const e=fix(merge(defaults(),four));
    return {def:d.gearSellR===1&&d.gearKeepF===true&&d.gearKeepUp===true,old:a.set.gearAuto===2&&a.set.gearSellR===1&&a.set.gearKeepF===true&&a.set.gearKeepUp===true&&a.units.length===S.units.length,
      bad:c.set.gearAuto===-1&&c.set.gearSellR===1&&c.set.gearKeepF===true,four:e.set.gearAuto===4}});
  check(sv.def&&sv.old&&sv.bad&&sv.four,tag('new settings have safe defaults; older saves keep their auto-salvage level; bad values are reset; Mythic (5) can never be the auto-sell level'));

  // ---- a bag with every kind of item ----
  const setup=await p.evaluate(()=>{S.set.gearAuto=-1;S.gear=[];gearTouch();S.gold=5e9;if(!teamUnits().length){for(let i=0;i<3;i++){const u=mkUnit(i*3,S.uid++);S.units.push(u);S.team.push(u.id)}}const u=teamUnits()[0];const mk=(s,r,L)=>addGear(mkGear(s,r,L));
    for(let i=0;i<150;i++)mk(i%3,i%6===5?(i%12===5?5:4):i%4,30+i);
    const worn=mk(0,1,40);equipGear(u,worn);const locked=mk(1,0,40);locked.lk=1;const forged=mk(2,1,40);const up=gearUpgrade(forged);
    S.set.gearSellR=1;S.set.gearKeepF=true;gearF.s=-1;gearF.arm=false;gearF.forge=0;save();showTab('bag');return {worn:worn.id,locked:locked.id,forged:forged.id,n:S.gear.length,up,team:teamUnits().length,wornOn:!gearFree(worn)}});
  check(setup.n>=150&&setup.up&&setup.team>0&&setup.wornOn,tag(`bag filled with ${setup.n} pieces, one worn, one locked, one forged`));
  const txt=await p.evaluate(()=>document.querySelector('#gearPanel').textContent);
  check(!/Salvage|salvage|undefined|NaN/.test(txt)&&/Sell spare gear/.test(txt)&&/Auto-sell drops/.test(txt),tag('the gear panel says Sell (not Salvage) and shows both sell controls, with no undefined/NaN'));
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tag('the Bag fits the screen width'));
  fs.mkdirSync('shots',{recursive:true});await p.screenshot({path:`shots/quicksell_${dev.replace(/ /g,'_')}.png`});

  // ---- bulk sell: Epic or lower ----
  await p.selectOption('#gSellR','3');
  const bulk=await p.evaluate(ids=>{const want=gearSellable(3,-1),v=want.reduce((a,g)=>a+gearSalvage(g),0),btn=document.querySelector('#gJunk').textContent;
    const g0=S.gold,n0=S.gear.length;document.querySelector('#gJunk').click();const armed=S.gear.length===n0&&/Tap again/.test(document.querySelector('#gJunk').textContent);
    const t0=performance.now();document.querySelector('#gJunk').click();const ms=performance.now()-t0;
    const has=id=>S.gear.some(g=>g.id===id);
    return {btnOk:btn.includes(String(want.length))&&btn.includes(fmt(v)),armed,sold:S.gear.length===n0-want.length,gold:S.gold===g0+v,
      kept:has(ids.worn)&&has(ids.locked)&&has(ids.forged),noLowSpare:!S.gear.some(g=>!g.lk&&gearFree(g)&&g.r<=3&&!gearForged(g)),highKept:S.gear.some(g=>g.r>=4),setR:S.set.gearSellR,ms}},setup);
  check(bulk.btnOk,tag('the Sell button shows how many pieces and how much gold'));
  check(bulk.armed&&bulk.sold&&bulk.gold,tag('bulk sell asks for a second tap, then sells every spare piece up to Epic for the right gold'));
  check(bulk.kept&&bulk.noLowSpare&&bulk.highKept&&bulk.setR===3,tag('worn, locked and forged gear and Legendary+ are kept; the rarity choice is saved '+JSON.stringify(bulk)));
  check(bulk.ms<1500,tag(`selling ${setup.n} pieces' worth takes ${bulk.ms.toFixed(0)} ms`));

  // forged gear only goes when "Keep forged gear" is unticked
  await p.uncheck('#gKeepF');await p.selectOption('#gSellR','1');
  const fg=await p.evaluate(id=>{const inList=gearSellable(1,-1).some(g=>g.id===id);document.querySelector('#gJunk').click();document.querySelector('#gJunk').click();return {inList,gone:!S.gear.some(g=>g.id===id),keepF:S.set.gearKeepF}},setup.forged);
  check(fg.inList&&fg.gone&&fg.keepF===false,tag('unticking "Keep forged gear" lets bulk sell take forged pieces'));
  await p.check('#gKeepF');

  // slot filter + Any rarity
  const fl=await p.evaluate(()=>{S.set.gearAuto=-1;for(let i=0;i<9;i++)addGear(mkGear(i%3,5,90));renderBag();document.querySelector('#gearPanel [data-gf="0"]').click();
    const sel=document.querySelector('#gSellR');sel.value='5';sel.dispatchEvent(new Event('change'));
    const w0=S.gear.filter(g=>g.s===0&&gearFree(g)&&!g.lk).length,o0=S.gear.filter(g=>g.s!==0).length;document.querySelector('#gJunk').click();const warn=/Legendary\+/.test(document.querySelector('#gJunk').textContent);document.querySelector('#gJunk').click();
    const out={w0,warn,weaponsGone:!S.gear.some(g=>g.s===0&&gearFree(g)&&!g.lk&&!gearForged(g)),othersKept:S.gear.filter(g=>g.s!==0).length===o0};
    document.querySelector('#gearPanel [data-gf="-1"]').click();return out});
  check(fl.w0>0&&fl.warn&&fl.weaponsGone&&fl.othersKept,tag('with the Weapon filter on and "Any rarity", only spare weapons are sold (Mythic too, with a warning on the confirm tap)'));

  // the confirm tap times out
  const to=await p.evaluate(async()=>{const sel=document.querySelector('#gSellR');sel.value='4';sel.dispatchEvent(new Event('change'));if(!gearSellable(4,-1).length){for(let i=0;i<3;i++)addGear(mkGear(i,4,50));renderBag()}
    document.querySelector('#gJunk').click();const a=gearF.arm;await new Promise(r=>setTimeout(r,6400));return {a,after:gearF.arm,txt:document.querySelector('#gJunk').textContent}});
  check(to.a&&!to.after&&!/Tap again/.test(to.txt),tag('an unconfirmed bulk sell disarms itself after a few seconds'));

  // ---- single sells keep the scroll position and add up in one toast ----
  const one=await p.evaluate(async()=>{S.set.gearAuto=-1;for(let i=0;i<60;i++)addGear(mkGear(i%3,i%3,60+i));renderBag();
    const gl=document.querySelector('#gearPanel .glist.bag');gl.scrollTop=gl.scrollHeight/2;const st=gl.scrollTop;
    const btns=[...gl.querySelectorAll('[data-gsv]')].filter(b=>{const r=b.getBoundingClientRect(),q=gl.getBoundingClientRect();return r.top>q.top&&r.bottom<q.bottom});
    const b1=btns[0],b2=btns[1],id1=+b1.dataset.gsv,id2=+b2.dataset.gsv,g0=S.gold,v=gearSalvage(S.gear.find(g=>g.id===id1))+gearSalvage(S.gear.find(g=>g.id===id2)),n0=S.gear.length;
    document.querySelectorAll('#toasts .tst').forEach(t=>t.remove());
    b1.click();b2.click();await new Promise(r=>setTimeout(r,50));
    const gl2=document.querySelector('#gearPanel .glist.bag');
    return {same:gl2===gl,kept:gl2.scrollTop>st*0.6,st,now:gl2.scrollTop,gone:!S.gear.some(g=>g.id===id1||g.id===id2)&&!gl2.querySelector(`[data-gid="${id1}"]`),gold:S.gold===g0+v,
      count:document.querySelector('#gCount').textContent===`${S.gear.length}/${GEAR_MAX}`&&S.gear.length===n0-2,toasts:[...document.querySelectorAll('#toasts .tst')].map(t=>t.textContent)}});
  check(one.same&&one.kept&&one.gone&&one.gold&&one.count,tag(`a single Sell removes just that card, pays the gold, updates the count and keeps the list where it was (scroll ${Math.round(one.st)} -> ${Math.round(one.now)})`));
  check(one.toasts.length===1&&/Sold 2 gear/.test(one.toasts[0]),tag('two quick sells show one "Sold 2 gear" message: '+JSON.stringify(one.toasts)));
  const lk=await p.evaluate(()=>{const gl=document.querySelector('#gearPanel .glist.bag');gl.scrollTop=gl.scrollHeight/3;const st=gl.scrollTop;const b=[...gl.querySelectorAll('[data-glk]')][12];b.click();const gl2=document.querySelector('#gearPanel .glist.bag');return Math.abs(gl2.scrollTop-st)<5});
  check(lk,tag('locking a piece redraws the bag without losing the scroll position'));

  // ---- auto-sell ----
  const au=await p.evaluate(()=>{S.gear=[];gearTouch();const team=teamUnits();
    for(const u of team)for(let s=0;s<3;s++){const g=addGear(mkGear(s,1,50));g.m=10;g.x={};equipGear(u,g)}
    const sel=document.querySelector('#gAutoS');renderBag();const sel2=document.querySelector('#gAutoS');sel2.value='4';sel2.dispatchEvent(new Event('change'));
    const opts=[...document.querySelector('#gAutoS').options].map(o=>o.textContent);
    const mk=(s,r,m)=>{const g=mkGear(s,r,50);g.m=m;g.x={};return g};
    const g0=S.gold,weakLeg=addGear(mk(0,4,1)),goldUp=S.gold>g0;
    const strongRare=addGear(mk(0,2,500));const lessRare=addGear(mk(0,2,400));const myth=addGear(mk(0,5,1));
    S.set.gearKeepUp=false;const off=addGear(mk(1,2,900));S.set.gearKeepUp=true;
    const n=S.gear.length;S.set.gearAuto=-1;
    return {set:S.set.gearAuto,opts,weakSold:weakLeg===null&&goldUp,upKept:!!strongRare,lessSold:lessRare===null,mythKept:!!myth,offSold:off===null,n}});
  check(au.opts.join('|')==='Off|Common only|Uncommon or lower|Rare or lower|Epic or lower|Legendary or lower',tag('auto-sell choices go up to Legendary: '+au.opts.join(', ')));
  check(au.weakSold,tag('auto-sell (Legendary or lower) turns a weak Legendary drop into gold'));
  check(au.upKept&&au.lessSold,tag('"Keep drops that upgrade my team" keeps a drop that beats the team\'s gear, but not one that is worse than a spare already in the bag '+JSON.stringify(au)));
  check(au.mythKept,tag('Mythic drops are never auto-sold'));
  check(au.offSold,tag('with "Keep drops that upgrade my team" unticked, auto-sell takes every drop at that rarity'));
  const tg=await p.evaluate(()=>{renderBag();const c=document.querySelector('#gKeepUp');c.click();const a=S.set.gearKeepUp;c.click();return a===false&&S.set.gearKeepUp===true});
  check(tg,tag('the "Keep drops that upgrade my team" box saves its setting'));

  // a battle drop goes through auto-sell
  const bt=await p.evaluate(()=>{S.set.gearAuto=4;S.set.gearKeepUp=false;const n0=S.gear.length,g0=S.gold;let wrong=0,myth=0,sold=0;for(let i=0;i<40;i++){const r=gearFromLoot({k:'gear',minR:i%5,L:60});if(r.salvaged)sold++;else if(r.r===5)myth++;else wrong++}
    S.set.gearAuto=-1;S.set.gearKeepUp=true;return {sold,wrong,myth,gold:S.gold>g0,n:S.gear.length-n0}});
  check(bt.sold>0&&bt.wrong===0&&bt.gold&&bt.n===bt.myth,tag(`battle drops up to Legendary are auto-sold (${bt.sold} sold, ${bt.myth} Mythic kept)`));

  // patch notes open the Bag
  const pn=await p.evaluate(()=>{S.patch='v3.4';patchNotes();const t=document.querySelector('#sheet,#modal,.modal')?document.body.textContent:'';const ok=/Sell gear in one tap/.test(document.body.textContent);document.querySelector('#pnGo').click();return {ok,tab:typeof tab!=='undefined'?tab:'',vis:!document.querySelector('#v-bag').hidden}});
  check(pn.ok&&pn.vis,tag('patch notes v3.4.1 show and their button opens the Bag'));
  await ctx.close();
 }
 await b.close();srv.close();
 if(fails.length)console.log('FAIL quicksell: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
