// v2.5.3 Share your pulls: picture card, Share / Save / Copy, achievement, patch notes. Website + Claude link, desktop + phone.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/site/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
async function open(ctx,url,label){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());await p.goto(url);await p.waitForTimeout(1500);return p}
async function picOK(p){await p.waitForSelector('#shPic',{timeout:8000});await p.waitForFunction(()=>{const i=document.querySelector('#shPic');return i&&i.complete&&i.naturalWidth>0},null,{timeout:8000});
  return p.evaluate(()=>{const i=document.querySelector('#shPic');const c=document.createElement('canvas');c.width=108;c.height=135;const g=c.getContext('2d');g.drawImage(i,0,0,108,135);
    const d=g.getImageData(0,0,108,135).data;let s=0,s2=0,n=d.length/4;for(let k=0;k<d.length;k+=4){const v=(d[k]+d[k+1]+d[k+2])/3;s+=v;s2+=v*v}const varc=s2/n-(s/n)**2;
    return {w:i.naturalWidth,h:i.naturalHeight,variance:Math.round(varc)}})}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
(async()=>{await new Promise(r=>srv.listen(8771,'127.0.0.1',r));const B='http://127.0.0.1:8771';const b=await chromium.launch();
 // ---- website, desktop
 let ctx=await b.newContext({acceptDownloads:true,permissions:['clipboard-read','clipboard-write'],viewport:{width:1280,height:900}});let p=await open(ctx,B+'/site/','site');
 await p.click('#wGo');await p.evaluate(()=>{closeModal();S.set.cut=false});
 const leg=await p.evaluate(()=>{const cid=CH.findIndex(c=>c.r===4&&!c.td);const u=mkUnit(cid,S.uid++);S.units.push(u);showTab('summon');renderResults([u],[false],new Set(),{idxGems:0});return {cid,name:uname(u)}});
 check(!!(await p.$('#shBest')),'results show "Share this pull" for a Legendary pull');
 await p.click('#shBest');const pic=await picOK(p);
 check(pic.w===1080&&pic.h===1350,`card is 1080x1350 (got ${pic.w}x${pic.h})`);check(pic.variance>200,`card is not blank (variance ${pic.variance})`);
 await p.screenshot({path:'share_desktop.png'});
 check(!!(await p.$('#shSave')),'website offers Save picture');
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.click('#shSave')]);
 check(!!dl&&/^hollowgate-.*\.png$/.test(dl.suggestedFilename()),'Save picture downloads '+(dl?dl.suggestedFilename():'nothing'));
 await p.click('#shCopy');await p.waitForTimeout(200);const clip=await p.evaluate(()=>navigator.clipboard.readText());
 check(clip.includes(leg.name)&&clip.includes('klavsgs.github.io/HollowGate'),'copied message: '+clip.slice(0,90));
 const st=await p.evaluate(()=>({shares:S.st.shares,ach:achVal('shares'),achDef:!!ACH.find(a=>a.id==='share1')}));check(st.shares>=1&&st.ach>=1&&st.achDef,'shares counted and Show Off achievement ready '+JSON.stringify(st));
 await p.evaluate(()=>closeModal());await p.evaluate(()=>openUnit(S.units[0].id));check(!!(await p.$('#shBtn')),'hero page has Share');
 await p.click('#shBtn');await picOK(p);check(true,'hero page share card draws');await p.evaluate(()=>closeModal());
 // returning player from v2.5 sees the patch notes once
 await p.evaluate(()=>{S.patch='v2.5';save()});await p.reload();await p.waitForTimeout(1500);
 const pn=await p.evaluate(()=>document.querySelector('#modal').hidden?'':document.querySelector('#sheet').textContent);
 const pv=await p.evaluate(()=>({v:PATCH,name:PATCH_NAME,go:PATCH_GO[1]}));// written for v2.5.3; checks whatever patch is current
 check(pn.includes(pv.name)&&pn.includes(pv.v)&&pn.includes('Hollowgate is now a website'),`patch notes ${pv.v} show on the website`);
 await p.click('#pnGo');await p.waitForTimeout(200);check(await p.evaluate(go=>tab===go,pv.go),`patch notes button opens ${pv.go}`);
 await ctx.close();
 // ---- website, phone
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,B+'/site/','phone');await p.click('#wGo');await p.evaluate(()=>{closeModal();openUnit(S.units[0]?S.units[0].id:(S.units.push(mkUnit(0,S.uid++)),S.units[0].id))});
 await p.click('#shBtn');await picOK(p);check(await over(p)===0,'share window fits a phone screen');await p.screenshot({path:'share_phone.png'});await ctx.close();
 // ---- Claude link (downloads are blocked there, so no Save button; press-and-hold hint instead)
 ctx=await b.newContext({permissions:['clipboard-read','clipboard-write']});p=await open(ctx,B+'/claude/','claude');await p.click('#wGo');
 await p.evaluate(()=>{closeModal();S.units.push(mkUnit(CH.findIndex(c=>c.r===5),S.uid++));openUnit(S.units[S.units.length-1].id)});await p.click('#shBtn');await picOK(p);
 const cl=await p.evaluate(()=>({save:!!document.querySelector('#shSave'),hint:document.querySelector('#sheet').textContent.includes('Press and hold')}));
 check(!cl.save&&cl.hint,'Claude link: no Save button, shows the press-and-hold hint');
 await p.click('#shCopy');await p.waitForTimeout(200);check((await p.evaluate(()=>navigator.clipboard.readText())).includes('klavsgs.github.io/HollowGate'),'Claude link message points to the website');
 await ctx.close();await b.close();srv.close();
 if(fails.length)console.log('FAIL share: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
