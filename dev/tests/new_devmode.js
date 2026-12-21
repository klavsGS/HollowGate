// Developer mode (owner's play-testing code). The code is never in the repo: only its SHA-256 hash.
// Set HG_DEV_CODE=<code> to also check the real code through the Settings box; otherwise dev mode is switched on directly.
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const crypto=require('crypto');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
(async()=>{await new Promise(r=>srv.listen(8775,'127.0.0.1',r));const b=await chromium.launch();const ctx=await b.newContext();
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts|cdnjs/,r=>r.abort());
 await p.goto('http://127.0.0.1:8775/');await p.waitForTimeout(1200);await p.click('#wGo');await p.evaluate(()=>{closeModal();S.gold=1234;S.gems=567;S.set.cut=false;save()});
 const h=await p.evaluate(()=>devHash('hello'));check(h===crypto.createHash('sha256').update('hello').digest('hex'),'page hashes codes the same way as Node (SHA-256)');
 const enter=async c=>{await p.evaluate(()=>openSettings());await p.fill('#codeIn',c);await p.click('#codeBtn');await p.waitForTimeout(300)};
 await enter('NOT-A-REAL-CODE');check(await p.evaluate(()=>!S.dev&&document.querySelector('#codeN').textContent.includes("doesn't exist")),'a wrong code does nothing');
 await enter('HGDEV');check(await p.evaluate(()=>!S.dev),'a partial code does nothing');
 if(process.env.HG_DEV_CODE){await enter(process.env.HG_DEV_CODE.toLowerCase());check(await p.evaluate(()=>!!S.dev),'the real developer code (typed in lower case) turns developer mode on')}
 else{await p.evaluate(()=>{closeModal();setDev(true)});console.log('note: HG_DEV_CODE not set, switched developer mode on directly')}
 await p.evaluate(()=>closeModal());await p.waitForTimeout(600);
 const on=await p.evaluate(()=>({gold:S.gold,gems:S.gems,tag:!document.querySelector('#devTag').hidden,hud:document.querySelector('#h-gems').textContent,bak:S.dev}));
 check(on.gold===1e12&&on.gems===1e12&&on.tag,`gold and gems are unlimited and the DEV tag shows (HUD gems: ${on.hud})`);
 check(on.bak.gold===1234&&on.bak.gems===567,'the balances from before are kept');
 const after=await p.evaluate(()=>{showTab('summon');const n0=S.units.length;for(let i=0;i<5;i++)summon(10);spend('gold',5e9);return {gems:S.gems,gold:S.gold,got:S.units.length-n0}});
 check(after.gems===1e12&&after.gold===1e12&&after.got===50,'summoning 50 heroes and spending gold leaves both full');
 await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&!!S.dev&&S.gems===1e12&&document.querySelector('#devTag')&&!document.querySelector('#devTag').hidden,null,{timeout:20000}).catch(()=>{});check(await p.evaluate(()=>!!S.dev&&S.gems===1e12&&!document.querySelector('#devTag').hidden),'developer mode stays on after reopening');
 await p.evaluate(()=>{closeModal();openSettings()});check(!!(await p.$('#devOff')),'Settings shows "Developer mode is on" with Turn off');
 await p.click('#devOff');await p.waitForTimeout(700);
 const off=await p.evaluate(()=>({dev:S.dev,gold:S.gold,gems:S.gems,tag:document.querySelector('#devTag').hidden}));
 check(!off.dev&&off.gold>=1234&&off.gold<1234+20000&&off.gems>=567&&off.gems<567+300&&off.tag,`Turn off puts back the old balances, plus anything earned since (${off.gold} gold, ${off.gems} gems), and hides the tag`);
 const fx=await p.evaluate(()=>{const s=merge(defaults(),{dev:{gold:'x',gems:5}});fix(s);const t=merge(defaults(),{dev:'yes'});fix(t);return [s.dev,t.dev]});
 check(fx[0]===null&&fx[1]===null,'broken developer data in a save is cleaned up');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL devmode: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
