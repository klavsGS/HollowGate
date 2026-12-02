// CrazyGames build (dev/dist/crazygames/index.html) with a mock CrazyGames SDK v3.
// Checks: SDK init + loading/gameplay events, saves in the SDK Data module, progress follows the account to a new device,
// mute setting, no links to other websites, share uses the CrazyGames link, works when the SDK is blocked or "disabled".
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const CG_FILE=path.join(__dirname,'..','dist','crazygames','index.html');
const srv=http.createServer((q,r)=>{if(q.url.split('?')[0]==='/cg/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync(CG_FILE))}r.writeHead(404);r.end()});
const SDK_URL='https://sdk.crazygames.com/crazygames-sdk-v3.js';
const mockSDK=(env)=>`window.CrazyGames={SDK:{environment:'disabled',calls:[],
  init:function(){var s=this;return new Promise(function(r){setTimeout(function(){s.environment=${JSON.stringify(env)};s.calls.push('init');r()},300)})},
  game:{settings:{muteAudio:false},_l:[],addSettingsChangeListener:function(f){this._l.push(f)},
    loadingStart:function(){CrazyGames.SDK.calls.push('loadingStart')},loadingStop:function(){CrazyGames.SDK.calls.push('loadingStop')},
    gameplayStart:function(){CrazyGames.SDK.calls.push('gameplayStart')},gameplayStop:function(){CrazyGames.SDK.calls.push('gameplayStop')},
    happytime:function(){CrazyGames.SDK.calls.push('happytime')},inviteLink:function(p){return 'https://www.crazygames.com/game/hollowgate?from='+p.from}},
  data:{_s:window.__cgSeed||{},getItem:function(k){return k in this._s?this._s[k]:null},setItem:function(k,v){this._s[k]=String(v)},removeItem:function(k){delete this._s[k]},clear:function(){this._s={}}}}};`;
async function open(ctx,label,{env='local',seed=null,block=false}={}){
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(seed)await p.addInitScript(s=>{window.__cgSeed=s},seed);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(SDK_URL,r=>block?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:mockSDK(env)}));
  await p.goto('http://127.0.0.1:8772/cg/');await p.waitForFunction(()=>typeof S!=='undefined',null,{timeout:12000});await p.waitForTimeout(900);return p}
const calls=p=>p.evaluate(()=>window.CrazyGames?CrazyGames.SDK.calls.slice():[]);
(async()=>{await new Promise(r=>srv.listen(8772,'127.0.0.1',r));const b=await chromium.launch();
 // 1. guest on device A
 let ctx=await b.newContext({permissions:['clipboard-read','clipboard-write']});let p=await open(ctx,'cgA');
 let c=await calls(p);check(c[0]==='init'&&c.includes('loadingStart')&&c.includes('loadingStop'),'SDK init and loading events: '+c.join(','));
 check(await p.evaluate(()=>CG.on&&PLATFORM==='crazygames'&&ON_SITE&&ON_CG),'game knows it is on CrazyGames');
 check(!c.includes('gameplayStop'),'no gameplayStop before play has started');
 await p.click('#wGo');await p.evaluate(()=>closeModal());c=await calls(p);check(c.includes('gameplayStart'),'gameplayStart once the welcome closes');
 await p.evaluate(()=>{S.set.cut=false;S.gems=50000;for(let i=0;i<3;i++)summon(10);save()});
 await p.evaluate(()=>openSettings());c=await calls(p);check(c[c.length-1]==='gameplayStop','opening a menu sends gameplayStop');
 await p.evaluate(()=>closeModal());c=await calls(p);check(c[c.length-1]==='gameplayStart','closing it sends gameplayStart');
 const saved=await p.evaluate(()=>{const v=CrazyGames.SDK.data.getItem('hollowgate-v3');return v?JSON.parse(v).units.length:-1});
 const units=await p.evaluate(()=>S.units.length);check(saved===units&&units>=30,`save stored in the CrazyGames Data module (${saved} heroes)`);
 const size=await p.evaluate(()=>JSON.stringify(CrazyGames.SDK.data._s).length);check(size<1048576,`Data module use ${Math.round(size/1024)} KB (limit 1024 KB)`);
 await p.evaluate(()=>CrazyGames.SDK.game._l.forEach(f=>f({muteAudio:true})));check(await p.evaluate(()=>CG.muted),'mute setting from CrazyGames is respected');
 // no links to other websites anywhere a player can go
 const links=[];for(const t of ['battle','defense','summon','heroes','shop','bag','quests']){await p.evaluate(t=>showTab(t),t);await p.waitForTimeout(150);links.push(...await p.evaluate(()=>[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>/^https?:/.test(h))))}
 await p.evaluate(()=>openSettings());links.push(...await p.evaluate(()=>[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>/^https?:/.test(h))));
 const txt=await p.evaluate(()=>document.body.innerText);await p.evaluate(()=>closeModal());
 check(!links.length,'no links to other websites: '+(links.join(' ')||'none'));check(!/github\.io|claude\.ai/i.test(txt),'no mention of the website or Claude link');
 await p.evaluate(()=>{S.patch='v2.5';patchNotes(false)});const pn=await p.evaluate(()=>document.querySelector('#sheet').textContent);await p.evaluate(()=>closeModal());
 const pnName=await p.evaluate(()=>PATCH_NAME);check(pn.includes(pnName)&&!pn.includes('website'),'patch notes on CrazyGames leave out the website');
 await p.evaluate(()=>openUnit(S.units[0].id));await p.click('#shBtn');await p.waitForSelector('#shCopy',{timeout:8000});await p.click('#shCopy');await p.waitForTimeout(200);
 const clip=await p.evaluate(()=>navigator.clipboard.readText());check(clip.includes('crazygames.com/game/hollowgate')&&!clip.includes('github'),'share message uses the CrazyGames link: '+clip.slice(-60));
 await p.evaluate(()=>closeModal());
 await p.evaluate(()=>{const cid=CH.findIndex(c=>c.r===8);S.gems+=1;const u=mkUnit(cid,S.uid++);S.units.push(u);if(CH[u.c].r>=8)CG.happy()});check((await calls(p)).includes('happytime'),'happytime for a huge pull');
 await p.evaluate(()=>save());const store=await p.evaluate(()=>CrazyGames.SDK.data._s);await ctx.close();
 // 2. same CrazyGames account on a new device (empty browser storage)
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,'cgB',{seed:store});
 const u2=await p.evaluate(()=>S.units.length);check(u2===units+1,`new device loads the account save (${u2} heroes)`);
 check(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)===0,'fits a phone screen');await p.screenshot({path:'cg_phone.png'});await ctx.close();
 // 3. SDK blocked (e.g. by a filter): the game still starts and saves in the browser
 ctx=await b.newContext();p=await open(ctx,'cgBlocked',{block:true});check(await p.evaluate(()=>!CG.on&&!!document.querySelector('#wGo')),'SDK blocked: game still starts');
 await p.click('#wGo');await p.evaluate(()=>{closeModal();save()});check(await p.evaluate(()=>!!localStorage.getItem('hollowgate-v3')),'SDK blocked: saves in the browser');await ctx.close();
 // 4. CrazyGames build opened somewhere else (SDK says "disabled")
 ctx=await b.newContext();p=await open(ctx,'cgDisabled',{env:'disabled'});check(await p.evaluate(()=>!CG.on&&!!document.querySelector('#wGo')),'SDK disabled: game runs without it');await ctx.close();
 await b.close();srv.close();
 if(fails.length)console.log('FAIL crazygames: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
