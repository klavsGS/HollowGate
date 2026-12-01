// Upgrade test: a player on the PREVIOUS release opens the NEW release. Nothing may be lost.
// Run from dev/out (run_tests.sh does this). Needs:
//   prev/site/index.html  prev/hollowgate_v3.html  (built from git HEAD = what's live now)
//   site/index.html       hollowgate_v3.html       (built from the working tree = the new release)
// Checks three paths: website (browser save), Claude link (browser + cloud save), and a new device that only has the cloud save.
const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');
const errs=[],fails=[];
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const have=f=>fs.existsSync(f);
// one static server so prev and new share an origin (and so share localStorage), like the real address does across releases
const files={'/prev/site/':'prev/site/index.html','/site/':'site/index.html','/prev/claude/':'prev/hollowgate_v3.html','/claude/':'hollowgate_v3.html'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=files[u];if(!f||!have(f)){r.writeHead(404);return r.end()}
  let body=fs.readFileSync(f,'utf8');if(u.includes('claude'))body=wrap(body);r.writeHead(200,{'content-type':'text/html'});r.end(body)});
const IMPORTANT=['gold','gems','stage','maxAsc','bp','td.tokens','trial.best','st.summons','st.kills','uid'];
const get=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
function compare(label,a,b){
  const out=[];
  const bu=new Map((b.units||[]).map(u=>[u.id,u]));
  for(const u of a.units||[]){const v=bu.get(u.id);
    if(!v){out.push(`hero #${u.id} (${u.c}) missing`);continue}
    if(v.c!==u.c)out.push(`hero #${u.id} changed type ${u.c}->${v.c}`);
    if(JSON.stringify(v.g)!==JSON.stringify(u.g))out.push(`hero #${u.id} grades changed`);
    if(v.t!==u.t)out.push(`hero #${u.id} trait changed`);
    for(const k of ['lv','xp','aw','stars','evo'])if(typeof u[k]==='number'&&!(v[k]>=u[k]))out.push(`hero #${u.id} ${k} ${u[k]}->${v[k]}`)}
  for(const k of IMPORTANT){const x=get(a,k),y=get(b,k);if(typeof x==='number'&&!(typeof y==='number'&&y>=x*0.995-1))out.push(`${k} ${x}->${y}`)}
  for(const k in a.items||{}){if((b.items||{})[k]==null||b.items[k]<a.items[k])out.push(`item ${k} ${a.items[k]}->${(b.items||{})[k]}`)}
  if(JSON.stringify(a.team)!==JSON.stringify(b.team))out.push('team changed');
  if(a.created!==b.created)out.push('save line (created) changed');
  console.log(`${label}: heroes ${(a.units||[]).length} -> ${(b.units||[]).length} | ${out.length?'LOST: '+out.slice(0,6).join('; '):'all kept'}`);
  if(out.length)fails.push(label);
}
const cloud={};// node-side cloud store shared by every page, like the real per-user docs
async function page(ctx,label,url,cloudOn){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(cloudOn){await p.exposeFunction('__cg',k=>cloud[k]?JSON.stringify(cloud[k]):null);await p.exposeFunction('__cs',(k,v)=>{cloud[k]=JSON.parse(v)});
    await p.addInitScript(()=>{window.claude={use:async n=>{await new Promise(r=>setTimeout(r,150));if(n==='user')return {id:async()=>'player1'};
      if(n==='db')return {doc:k=>({get:async()=>{const v=await window.__cg(k);return {exists:!!v,data:()=>v&&JSON.parse(v)}},set:async o=>{await window.__cs(k,JSON.stringify(o))}})};return null}}})}
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());await p.goto(url);await p.waitForTimeout(1800);return p}
async function playPrev(p){// a mid-game player, using only long-standing game functions
  if(await p.$('#wGo'))await p.click('#wGo').catch(()=>{});
  await p.evaluate(()=>{try{closeModal()}catch(e){}S.set.cut=false;S.gems=300000;S.gold=123456;for(let i=0;i<8;i++)summon(10);
    S.units.slice(0,6).forEach((u,i)=>{if(typeof u.lv==='number')u.lv+=i*3});S.team=S.units.slice(0,4).map(u=>u.id);
    S.stage=6;S.reach[0]=6;S.trial.best=7;S.td.tokens=999;S.items.orb=(S.items.orb||0)+12;S.st.play=7200;save()});
  await p.waitForTimeout(2500);await p.evaluate(()=>save());
  return p.evaluate(()=>JSON.parse(JSON.stringify(S)));
}
(async()=>{
  if(!have('prev/site/index.html')){console.log('no previous release found: skipping upgrade test');console.log('errors: none');process.exit(0)}
  await new Promise(r=>srv.listen(8790,'127.0.0.1',r));const B='http://127.0.0.1:8790';
  const b=await chromium.launch();
  // 1. website player
  let ctx=await b.newContext();let p=await page(ctx,'site prev',B+'/prev/site/');const a1=await playPrev(p);await p.close({runBeforeUnload:true});
  p=await page(ctx,'site new',B+'/site/');compare('website upgrade',a1,await p.evaluate(()=>JSON.parse(JSON.stringify(S))));
  await p.reload();await p.waitForTimeout(1500);compare('website upgrade, reopened',a1,await p.evaluate(()=>JSON.parse(JSON.stringify(S))));await ctx.close();
  // 2. Claude link player with cloud save, same device
  if(have('prev/hollowgate_v3.html')){
    ctx=await b.newContext();p=await page(ctx,'claude prev',B+'/prev/claude/',true);const a2=await playPrev(p);await p.waitForTimeout(1500);await p.evaluate(()=>cloudSave&&cloudSave(true)).catch(()=>{});await p.waitForTimeout(800);await p.close({runBeforeUnload:true});
    p=await page(ctx,'claude new',B+'/claude/',true);await p.waitForTimeout(1200);compare('Claude link upgrade',a2,await p.evaluate(()=>JSON.parse(JSON.stringify(S))));await ctx.close();
    // 3. same player on a new device: only the cloud copy exists
    ctx=await b.newContext({...devices['iPhone 13']});p=await page(ctx,'claude newdevice',B+'/claude/',true);await p.waitForTimeout(1500);
    compare('Claude link upgrade, new device from cloud',a2,await p.evaluate(()=>JSON.parse(JSON.stringify(S))));await ctx.close();
  }else console.log('no previous Claude build: skipped Claude link upgrade');
  await b.close();srv.close();
  if(fails.length)console.log('FAIL upgrade: '+fails.join(', '));
  console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
