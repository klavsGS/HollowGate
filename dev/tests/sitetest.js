// Website build: served over http with no Claude runtime, like on GitHub Pages.
const {chromium,devices}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
const PORT=8765,SITE=`http://localhost:${PORT}/`;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const errs=[];
const srv=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1'],{cwd:'site',stdio:'ignore'});
const sum=p=>p.evaluate(()=>({units:S.units.length,ids:S.units.map(u=>u.id+':'+u.c+':'+u.g.join('')+':'+u.t).join('|'),summons:S.st.summons,gems:S.gems,items:JSON.stringify(S.items),stage:S.stage}));
async function openSite(ctx,label){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+' '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|net::/.test(m.text()))errs.push(label+' console '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());await p.goto(SITE);await p.waitForTimeout(1500);return p}
(async()=>{
 await new Promise(r=>setTimeout(r,800));
 const b=await chromium.launch();
 // 1. first visit to the website
 const pc=await b.newContext({permissions:['clipboard-read','clipboard-write']});let p=await openSite(pc,'pc');
 const files={};for(const f of ['favicon.svg','icon-192.png','icon-512.png','apple-touch-icon.png','site.webmanifest']){const r=await p.request.get(SITE+f);files[f]=r.status()}
 const head=await p.evaluate(()=>({title:document.title,claude:typeof window.claude,manifest:!!document.querySelector('link[rel=manifest]'),
   modal:document.querySelector('#modal').hidden?'(none)':document.querySelector('#sheet').textContent.replace(/\s+/g,' ').slice(0,40),hasLoadBtn:!!document.querySelector('#wLoad')}));
 console.log('files',JSON.stringify(files));console.log('first visit',JSON.stringify(head));
 await p.click('#wGo');await p.waitForTimeout(300);
 await p.evaluate(()=>{closeModal();S.set.cut=false;S.gems=50000;for(let i=0;i<4;i++)summon(10);save()});
 await p.waitForTimeout(2500);
 const a=await sum(p);
 console.log('after playing: heroes',a.units,'| save status:',await p.evaluate(()=>document.querySelector('#saveSt').textContent),'| move notice:',await p.evaluate(()=>{const e=document.querySelector('#moveBar');return e?e.textContent.slice(0,45):'none'}));
 await p.screenshot({path:'site_pc.png'});
 await p.close({runBeforeUnload:true});
 // 2. come back later: progress is still there, no welcome screen
 p=await openSite(pc,'pc2');const a2=await sum(p);
 console.log('reopen: heroes',a2.units,'identical:',a2.ids===a.ids,'| modal:',await p.evaluate(()=>document.querySelector('#modal').hidden?'(none)':document.querySelector('#sheet').textContent.slice(0,40)));
 await p.evaluate(()=>openSettings());await p.waitForTimeout(200);
 console.log('settings save text:',await p.evaluate(()=>{const t=document.querySelector('#sheet').textContent;const i=t.indexOf('autosaves');return t.slice(Math.max(0,i-20),i+110)}));
 await p.evaluate(()=>closeModal());await p.close();
 // 3. a player moving from the Claude link: copy code there, load it on the website
 const cl=await b.newContext({permissions:['clipboard-read','clipboard-write']});const cp=await cl.newPage();cp.on('pageerror',e=>errs.push('claude '+e.message));
 await cp.addInitScript(()=>{const st={};window.claude={use:async n=>{await new Promise(r=>setTimeout(r,200));if(n==='user')return {id:async()=>'u9'};if(n==='db')return {doc:k=>({get:async()=>({exists:!!st[k],data:()=>st[k]}),set:async o=>{st[k]=o}})};return null}}});
 fs.writeFileSync('claude_link.html',wrap(fs.readFileSync('hollowgate_v3.html','utf8')));await cp.route(/fonts/,r=>r.abort());await cp.goto('file://'+process.cwd()+'/claude_link.html');await cp.waitForTimeout(1200);
 await cp.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();S.set.cut=false;S.gems=99999;for(let i=0;i<9;i++)summon(10);S.stage=7;S.st.play=9000;save()});
 const src=await sum(cp);await cp.evaluate(()=>openTransfer());await cp.click('#mvCopy');await cp.waitForTimeout(500);const code=await cp.evaluate(()=>document.querySelector('#mvOut').value);await cp.close();
 const ph=await b.newContext({...devices['iPhone 13'],permissions:[]});let m=await openSite(ph,'phone');
 await m.click('#wLoad');await m.fill('#mvIn',code.match(/.{1,70}/g).join('\n'));await m.click('#mvCheck');await m.waitForTimeout(300);
 console.log('phone preview:',await m.evaluate(()=>document.querySelector('#mvPrev').textContent.replace(/\s+/g,' ').slice(0,120)));
 await m.click('#mvGo');await m.waitForTimeout(500);const got=await sum(m);
 console.log('moved Claude link -> website: heroes',src.units,'->',got.units,'| identical:',got.ids===src.ids&&got.items===src.items&&got.summons===src.summons,'| stage',src.stage,'->',got.stage);
 await m.evaluate(()=>closeModal());await m.waitForTimeout(300);
 console.log('phone overflow',await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 await m.screenshot({path:'site_phone.png'});
 for(const t of ['heroes','summon','defense']){await m.evaluate(t=>showTab(t),t);await m.waitForTimeout(250);const o=await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)console.log('overflow on',t,o)}
 await m.close({runBeforeUnload:true});m=await openSite(ph,'phone2');console.log('phone reopen: heroes',(await sum(m)).units);
 console.log('errors:',errs.length?errs:'none');await b.close();srv.kill();
})().catch(e=>{console.log('FAIL',e.message);srv.kill();process.exit(1)});
