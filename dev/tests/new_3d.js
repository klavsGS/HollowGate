// v2.6 3D hero viewer (3D phase 1): builds every hero in 3D, canvas not blank, frame time, drag, 2D toggle,
// stops rendering on close, lazy loading, fallback when the CDN is blocked or WebGL is missing, phone fit, saves untouched.
// The build environment can't reach cdnjs, so the test serves the identical three.js r128 file (npm three@0.128.0) at the cdnjs URL.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/site/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
async function open(ctx,url,label,cdn){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const mode=p=>p.evaluate(()=>{const w=document.querySelector('#v3wrap');return w?w.dataset.mode:'none'});
const waitMode=(p,m,ms)=>p.waitForFunction(m=>{const w=document.querySelector('#v3wrap');return w&&w.dataset.mode===m},m,{timeout:ms||15000}).then(()=>true,()=>false);
// read the rendered pixels from a real screenshot of the 3D box
async function pixels(p){const el=await p.$('#v3wrap');const b64=(await el.screenshot()).toString('base64');
  return p.evaluate(async b64=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();const c=document.createElement('canvas');c.width=120;c.height=120;const g=c.getContext('2d');g.drawImage(i,0,0,120,120);
    const d=g.getImageData(0,0,120,120).data;const bg=[d[0],d[1],d[2]];let s=0,s2=0,diff=0,n=d.length/4;
    for(let k=0;k<d.length;k+=4){const v=(d[k]+d[k+1]+d[k+2])/3;s+=v;s2+=v*v;if(Math.abs(d[k]-bg[0])+Math.abs(d[k+1]-bg[1])+Math.abs(d[k+2]-bg[2])>60)diff++}
    return {variance:Math.round(s2/n-(s/n)**2),changed:+(diff/n*100).toFixed(1)}},b64)}
const addHero=(p,r,evo)=>p.evaluate(([r,evo])=>{const cid=CH.findIndex(c=>c.r===r&&!c.td);const u=mkUnit(cid,S.uid++);if(evo)u.evo=1;S.units.push(u);save();return u.id},[r,evo]);

(async()=>{await new Promise(r=>srv.listen(8773,'127.0.0.1',r));const B='http://127.0.0.1:8773';
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 // ---------- website, desktop ----------
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,B+'/site/','site');
 check(await p.evaluate(()=>!window.THREE&&![...document.scripts].some(s=>/three/.test(s.src))),'three.js is not loaded at startup');
 const id=await addHero(p,7,true);const before=await p.evaluate(()=>JSON.stringify({u:S.units,g:S.gems,i:S.items}));
 await p.evaluate(id=>openUnit(id),id);
 check(!!(await p.$('#v3Btn'))&&!!(await p.$('#v3Fab')),'hero page has a 3D button and a 3D badge on the portrait');
 await p.click('#v3Btn');check(await waitMode(p,'3d'),'3D model builds (mode '+(await mode(p))+')');
 await p.waitForTimeout(2500);
 const px=await pixels(p);check(px.variance>150&&px.changed>4,`3D canvas is not blank (variance ${px.variance}, ${px.changed}% drawn)`);
 const st=await p.evaluate(()=>v3Stats());console.log('     stats',JSON.stringify(st));
 check(st&&st.frames>=20,'renders continuously ('+(st&&st.frames)+' frames in 2.5 s)');
 check(st&&st.avgMs<40,`frame time ok: ${st&&st.avgMs} ms per frame on software rendering (budget 40)`);
 check(st&&st.meshes<400,`low-poly budget: ${st&&st.meshes} meshes`);
 check(st&&st.w<=1280*1.5,'pixel ratio capped');
 await p.screenshot({path:'v3_desktop.png'});
 // drag to rotate
 const box=await (await p.$('#v3wrap canvas')).boundingBox();const r0=(await p.evaluate(()=>v3Stats())).rot;
 await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.mouse.move(box.x+box.width/2+160,box.y+box.height/2,{steps:8});await p.mouse.up();
 const r1=(await p.evaluate(()=>v3Stats())).rot;check(r1-r0>1,`dragging turns the hero (${r0} → ${r1})`);
 // 2D toggle stops 3D, and back again
 await p.click('#v3Mode');await p.waitForTimeout(200);
 check(await p.evaluate(()=>!!document.querySelector('#v3wrap img')&&!document.querySelector('#v3wrap canvas')&&v3Stats()===null),'"Show 2D art" shows the 2D art and stops 3D');
 await p.click('#v3Mode');check(await waitMode(p,'3d'),'"Show in 3D" brings the model back');
 // back to hero, and closing stops rendering
 await p.click('#v3Back');await p.waitForTimeout(200);check(await p.evaluate(()=>!!document.querySelector('#shBtn')&&v3Stats()===null),'"Back to hero" reopens the hero and stops 3D');
 await p.click('#v3Fab');check(await waitMode(p,'3d'),'3D badge on the portrait opens the viewer');
 await p.click('#mClose');await p.waitForTimeout(150);check(await p.evaluate(()=>v3Stats()===null&&document.querySelector('#modal').hidden),'Close stops rendering');
 await p.evaluate(id=>open3D(S.units.find(u=>u.id===id)),id);await waitMode(p,'3d');await p.evaluate(()=>closeModal());await p.waitForTimeout(300);
 check(await p.evaluate(()=>v3Stats()===null),'closing the window any other way also stops rendering');
 // every hero, plain and evolved
 const all=await p.evaluate(async()=>{const bad=[];let n=0;const ids=CH.map((c,i)=>i).filter(i=>!CH[i].td);
   for(const cid of ids)for(const evo of [0,1]){const u=mkUnit(cid,999000+cid);u.evo=evo;open3D(u);
     const t0=Date.now();while(Date.now()-t0<8000){const m=document.querySelector('#v3wrap').dataset.mode;if(m!=='loading')break;await new Promise(r=>setTimeout(r,20))}
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const m=document.querySelector('#v3wrap').dataset.mode;if(m!=='3d'||!v3Stats()||!v3Stats().frames)bad.push(CH[cid].n+(evo?' (evolved)':'')+': '+m);n++}
   stop3D();closeModal();return {n,bad}});
 check(!all.bad.length,`all ${all.n} hero models build and render (${all.bad.length} problems${all.bad.length?': '+all.bad.slice(0,5).join(', '):''})`);
 // a few close-ups for the eyes
 for(const [r,evo,f] of [[0,0,'v3_common.png'],[4,0,'v3_legendary.png'],[10,0,'v3_primordial.png'],[9,1,'v3_secret_evo.png']]){
   const hid=await addHero(p,r,evo);await p.evaluate(id=>open3D(S.units.find(u=>u.id===id)),hid);await waitMode(p,'3d');await p.waitForTimeout(900);await (await p.$('#v3wrap')).screenshot({path:f});await p.evaluate(()=>{stop3D();closeModal()})}
 const after=await p.evaluate(ids=>{const keep=S.units.filter(u=>ids.includes(u.id));return JSON.stringify({u:keep,g:S.gems,i:S.items})},JSON.parse(before).u.map(u=>u.id));
 check(after===before,'viewing in 3D changes nothing in the save');
 // patch notes and code
 await p.evaluate(()=>{S.patch='v2.5.3';save()});await p.reload();await p.waitForTimeout(1500);
 const pn=await p.evaluate(()=>document.querySelector('#modal').hidden?'':document.querySelector('#sheet').textContent);
 // later versions replace the notes, so check the current ones generically (v2.6 itself said "Heroes in 3D" and GO3D)
 const pv=await p.evaluate(()=>({v:PATCH,name:PATCH_NAME,go:PATCH_GO[1]}));
 check(pn.includes(pv.v)&&pn.includes(pv.name),`patch notes ${pv.v} show once after updating`);
 await p.click('#pnGo');await p.waitForTimeout(200);check(await p.evaluate(go=>tab===go,pv.go),`patch notes button opens ${pv.go}`);
 const g0=await p.evaluate(()=>S.gems);await p.evaluate(()=>{openSettings();document.querySelector('#codeIn').value='go3d';document.querySelector('#codeBtn').click()});
 check(await p.evaluate(g0=>S.gems===g0+200&&S.codes.GO3D===1,g0),'code GO3D gives 200 gems once');
 check(await p.evaluate(()=>['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25'].every(k=>CODES[k])),'all older codes still exist');
 await ctx.close();
 // ---------- website, phone ----------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,B+'/site/','phone');const pid=await addHero(p,5,false);
 await p.evaluate(id=>openUnit(id),pid);check(await over(p)===0,'hero page with the 3D button fits a phone: overflow '+(await over(p)));await p.screenshot({path:'v3_hero_phone.png'});
 await p.click('#v3Btn');check(await waitMode(p,'3d'),'3D builds on a phone');await p.waitForTimeout(1500);
 check(await over(p)===0,'3D viewer fits a phone: overflow '+(await over(p)));
 const sz=await p.evaluate(()=>{const w=document.querySelector('#v3wrap').getBoundingClientRect();return {w:Math.round(w.width),h:Math.round(w.height)}});check(sz.w>=250&&sz.w<=390,'3D box size on a phone '+JSON.stringify(sz));
 const ppx=await pixels(p);check(ppx.variance>150,`phone canvas is not blank (variance ${ppx.variance})`);
 const pst=await p.evaluate(()=>v3Stats());check(pst&&pst.w<=390*1.5+2,`phone pixel ratio capped at 1.5 (canvas ${pst&&pst.w}px wide, device ratio 3)`);
 // touch drag
 const cb=await (await p.$('#v3wrap canvas')).boundingBox();const tr0=pst.rot;
 await p.evaluate(({x,y})=>{const c=document.querySelector('#v3wrap canvas');const ev=(t,x)=>c.dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:true}));ev('pointerdown',x);for(let i=1;i<=6;i++)ev('pointermove',x+i*20);ev('pointerup',x+120)},{x:cb.x+cb.width/2,y:cb.y+cb.height/2});
 let trd=0;for(let i=0;i<20&&trd<=.8;i++){await p.waitForTimeout(100);trd=(await p.evaluate(()=>v3Stats())).rot-tr0}check(trd>.8,'touch drag turns the hero');
 await p.screenshot({path:'v3_phone.png'});await ctx.close();
 // ---------- CDN blocked (school networks) ----------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,B+'/site/','blocked','block');const bid=await addHero(p,3,false);
 await p.evaluate(id=>open3D(S.units.find(u=>u.id===id)),bid);check(await waitMode(p,'2d'),'CDN blocked: falls back to the 2D art');
 const bt=await p.evaluate(()=>({img:!!document.querySelector('#v3wrap img'),tip:document.querySelector('#v3tip').textContent}));check(bt.img&&/couldn't load/.test(bt.tip),'CDN blocked: explains it: '+bt.tip);
 await p.screenshot({path:'v3_blocked.png'});await p.evaluate(()=>closeModal());await ctx.close();
 // ---------- no WebGL ----------
 ctx=await b.newContext();p=await ctx.newPage();p.on('pageerror',e=>errs.push('nogl: '+e.message));
 await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}});
 await p.route(CDN,r=>r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());await p.goto(B+'/site/');await p.waitForTimeout(1200);
 await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();const u=mkUnit(3,S.uid++);S.units.push(u);open3D(u)});
 check(await waitMode(p,'2d'),'no WebGL: falls back to the 2D art without errors');await ctx.close();
 // ---------- Claude link ----------
 ctx=await b.newContext({viewport:{width:900,height:800}});p=await open(ctx,B+'/claude/','claude');const cid=await addHero(p,8,true);
 await p.evaluate(id=>openUnit(id),cid);await p.click('#v3Btn');check(await waitMode(p,'3d'),'Claude link: 3D model builds');await p.waitForTimeout(800);
 const cpx=await pixels(p);check(cpx.variance>150,`Claude link canvas is not blank (variance ${cpx.variance})`);await p.screenshot({path:'v3_claude.png'});
 await ctx.close();await b.close();srv.close();
 if(fails.length)console.log('FAIL 3d: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
