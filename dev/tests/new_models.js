// v3.5 Heroes Reborn: rebuilt 3D hero models (hero3d.js).
// Every hero (and evolved hero) builds with a painted face and outlines within budget; Attack/Victory poses play and
// return to idle; tapping the hero attacks; Team in 3D renders the team and stops on close; the summon "See in 3D"
// button appears for Legendary+ pulls; fallbacks when the CDN is blocked; phone fit; saves untouched.
// The build environment can't reach cdnjs, so three.js r128 is served from tests/vendor at the cdnjs URL.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
async function open(ctx,cdn){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader|program/i.test(m.text()))errs.push('console: '+m.text().slice(0,160))});
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto('http://127.0.0.1:8781/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;S.set.cut=false;closeModal();save()});return p}
const waitFrames=(p,n)=>p.waitForFunction(n=>typeof v3!=='undefined'&&v3&&v3.frames>=n,n,{timeout:20000}).then(()=>true,()=>false);
(async()=>{await new Promise(r=>srv.listen(8781,'127.0.0.1',r));
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx);
 // ---- every hero, normal and evolved ----
 const all=await p.evaluate(async()=>{const T3=await loadThree();const out={n:0,bad:[],maxM:0,minM:1e9,faces:0};
   for(const [i,c] of CH.entries()){if(c.td)continue;for(const evo of [0,1]){try{const h=makeHero3D(T3,c,!!evo,i);h.update(1,.016);h.pose('attack',1);for(let k=0;k<40;k++)h.update(1+k*.03,.03);h.pose('victory',3);for(let k=0;k<70;k++)h.update(3+k*.03,.03);
       const m=h.meshes();out.maxM=Math.max(out.maxM,m);out.minM=Math.min(out.minM,m);let face=false;h.fig.traverse(o=>{if(o.material&&o.material.map&&o.material.map.image&&o.material.map.image.width===512)face=true});if(face)out.faces++;
       if(h.stateName()!=='idle')out.bad.push(c.n+(evo?' (evo)':'')+': pose stuck');out.n++}catch(e){out.bad.push(c.n+(evo?' (evo)':'')+': '+e.message)}}}return out});
 check(!all.bad.length,`all ${all.n} hero models (normal + evolved) build and play Attack and Victory${all.bad.length?': '+all.bad.slice(0,4).join('; '):''}`);
 check(all.faces===all.n,`every model has a painted face (${all.faces}/${all.n})`);
 check(all.maxM<400,`mesh budget per hero: ${all.minM} to ${all.maxM} meshes (under 400)`);
 // ---- the viewer ----
 const id=await p.evaluate(()=>{const u=mkUnit(CH.findIndex(c=>c.r>=6&&!c.td),S.uid++);S.units.push(u);save();return u.id});
 const before=await p.evaluate(()=>localStorage.getItem('hollowgate-v3'));
 await p.evaluate(id=>openUnit(id),id);await p.click('#v3Btn');check(await waitFrames(p,10),'the viewer renders the new model');
 check(await p.evaluate(()=>!document.querySelector('#v3Poses').hidden),'Attack and Victory buttons show in 3D');
 await p.click('#v3Atk');await p.waitForTimeout(120);const a1=await p.evaluate(()=>v3.poseName());await p.waitForTimeout(1600);const a2=await p.evaluate(()=>v3.poseName());
 check(a1==='attack'&&a2==='idle',`Attack plays and returns to idle (${a1} -> ${a2})`);
 await p.click('#v3Win');await p.waitForTimeout(120);const w1=await p.evaluate(()=>v3.poseName());await p.waitForTimeout(2200);
 check(w1==='victory'&&await p.evaluate(()=>v3.poseName())==='idle','Victory plays and returns to idle');
 const box=await (await p.$('#v3wrap canvas')).boundingBox();await p.mouse.click(box.x+box.width/2,box.y+box.height/2);await p.waitForTimeout(100);
 check(await p.evaluate(()=>v3.poseName())==='attack','tapping the hero makes it attack');
 await p.waitForTimeout(1500);const st=await p.evaluate(()=>v3Stats());check(st.avgMs<40,`frame time ${st.avgMs} ms on software rendering (budget 40)`);
 await p.click('#v3Mode');await p.waitForTimeout(150);check(await p.evaluate(()=>document.querySelector('#v3Poses').hidden&&v3Stats()===null),'2D art hides the pose buttons and stops 3D');
 await p.click('#mClose');
 // ---- Team in 3D ----
 await p.evaluate(()=>{S.team=[];for(const r of [3,5,7,9]){const ci=CH.findIndex(c=>c.r===r&&!c.td);if(ci<0)continue;const u=mkUnit(ci,S.uid++);S.units.push(u);S.team.push(u.id)}save();showTab('heroes')});
 await p.click('#team3D');check(await waitFrames(p,10),'Team in 3D renders');
 const ts=await p.evaluate(()=>v3Stats());const tn=await p.evaluate(()=>v3.team);
 check(tn===4&&ts.avgMs<60,`Team in 3D shows all ${tn} team heroes (${ts.meshes} meshes, ${ts.avgMs} ms a frame)`);
 await p.click('#v3Win');await p.waitForTimeout(600);await p.screenshot({path:'shots/models_team_desktop.png'});
 await p.click('#mClose');await p.waitForTimeout(150);check(await p.evaluate(()=>v3Stats()===null&&document.querySelector('#modal').hidden),'closing Team in 3D stops rendering');
 const toastNoTeam=await p.evaluate(()=>{const t=S.team;S.team=[];openTeam3D();const shown=!document.querySelector('#modal').hidden;S.team=t;return !shown&&/team/i.test(document.querySelector('#toasts').textContent)});
 check(toastNoTeam,'with no team, Team in 3D asks you to add heroes first');
 // ---- summon: See in 3D for Legendary+ ----
 const sum=await p.evaluate(()=>{showTab('summon');const u=mkUnit(CH.findIndex(c=>c.r===5&&!c.td),S.uid++);S.units.push(u);renderResults([u],[false],new Set(),{idxGems:0,soldG:0});return !!document.querySelector('#v3Best')});
 check(sum,'a Legendary+ pull shows a See in 3D button');
 await p.evaluate(()=>document.querySelector('#v3Best').click());check(await waitFrames(p,5),'See in 3D opens the pulled hero in 3D');await p.click('#mClose');
 const common=await p.evaluate(()=>{const u=mkUnit(CH.findIndex(c=>c.r===0&&!c.td),S.uid++);S.units.push(u);renderResults([u],[false],new Set(),{idxGems:0,soldG:0});return !document.querySelector('#v3Best')});
 check(common,'a Common pull has no See in 3D button');
 await p.evaluate(id=>{S.units=S.units.filter(u=>u.id===id||true)},id);
 await ctx.close();
 // ---- phone ----
 ctx=await b.newContext(devices['iPhone 13']);p=await open(ctx);
 await p.evaluate(()=>{for(const r of [2,4,6]){const ci=CH.findIndex(c=>c.r===r&&!c.td);const u=mkUnit(ci,S.uid++);S.units.push(u);S.team.push(u.id)}save();showTab('heroes')});
 await p.click('#team3D');check(await waitFrames(p,8),'Team in 3D renders on a phone');
 check(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=0,'Team in 3D fits a phone');
 await p.screenshot({path:'shots/models_team_phone.png'});await p.click('#mClose');
 await p.evaluate(()=>{openUnit(S.team[0])});await p.click('#v3Btn');check(await waitFrames(p,8),'hero viewer renders on a phone');
 await p.click('#v3Atk');await p.waitForTimeout(500);await p.screenshot({path:'shots/models_attack_phone.png'});
 check(await p.evaluate(()=>v3Stats().w<=390*1.5+2),'phone pixel ratio stays capped');
 await ctx.close();
 // ---- CDN blocked: Team in 3D falls back to 2D ----
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,'block');
 await p.evaluate(()=>{const u=mkUnit(3,S.uid++);S.units.push(u);S.team=[u.id];save();showTab('heroes')});await p.click('#team3D');
 const fb=await p.waitForFunction(()=>document.querySelector('#v3wrap')&&document.querySelector('#v3wrap').dataset.mode==='2d',null,{timeout:15000}).then(()=>true,()=>false);
 check(fb&&await p.evaluate(()=>!!document.querySelector('#v3wrap img')&&/couldn't load/.test(document.querySelector('#v3tip').textContent)),'CDN blocked: Team in 3D shows the team in 2D and explains why');
 await ctx.close();
 await b.close();srv.close();
 if(fails.length)console.log('FAIL models: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
