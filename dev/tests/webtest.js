// "Now on the web" notice: shows on the Claude link (cloud on and off), never on the website.
const {chromium,devices}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
fs.writeFileSync('claude_link.html',wrap(fs.readFileSync('hollowgate_v3.html','utf8')));
const errs=[];const PORT=8766;const srv=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1'],{cwd:'site',stdio:'ignore'});
const mock=()=>{const st={};window.claude={use:async n=>{await new Promise(r=>setTimeout(r,200));if(n==='user')return {id:async()=>'u9'};if(n==='db')return {doc:k=>({get:async()=>({exists:!!st[k],data:()=>st[k]}),set:async o=>{st[k]=o}})};return null}}};
async function open(ctx,url,label,cloudOn){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+' '+e.message));if(cloudOn)await p.addInitScript(mock);await p.route(/fonts/,r=>r.abort());await p.goto(url);await p.waitForTimeout(1500);return p}
const bars=p=>p.evaluate(()=>({web:!!document.querySelector('#webBar'),move:!!document.querySelector('#moveBar'),first:(document.querySelector('#v-battle').firstElementChild||{}).id||''}));
(async()=>{await new Promise(r=>setTimeout(r,700));const b=await chromium.launch();const CL='file://'+process.cwd()+'/claude_link.html';
 // Claude link, cloud on (the owner)
 const c1=await b.newContext();let p=await open(c1,CL,'cloud',true);await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();save()});await p.waitForTimeout(2000);
 p=await open(c1,CL,'cloud2',true);await p.waitForTimeout(1500);console.log('Claude link, cloud on:',JSON.stringify(await bars(p)),'| cloud',await p.evaluate(()=>cloud.state));
 const link=await p.evaluate(()=>{const a=document.querySelector('#wbOpen');return a&&{href:a.href,target:a.target}});console.log('open button:',JSON.stringify(link));
 await p.click('#wbCode');await p.waitForTimeout(300);console.log('copy-code opens:',await p.evaluate(()=>document.querySelector('#sheet').textContent.replace(/\s+/g,' ').slice(0,50)));
 await p.evaluate(()=>closeModal());await p.evaluate(()=>openSettings());await p.waitForTimeout(200);
 console.log('settings row:',await p.evaluate(()=>{const r=document.querySelector('.siterow');return r?r.textContent.replace(/\s+/g,' ').trim():'none'}));
 await p.click('#siteCopy');await p.waitForTimeout(300);console.log('copy link toast:',await p.evaluate(()=>[...document.querySelectorAll('#toasts .tst')].map(t=>t.textContent).slice(-1)[0]));
 await p.evaluate(()=>closeModal());await p.click('#wbNo');await p.waitForTimeout(200);console.log('after Hide:',JSON.stringify(await bars(p)));
 p=await open(c1,CL,'cloud3',true);await p.waitForTimeout(1500);console.log('reopen after Hide:',JSON.stringify(await bars(p)));
 // Claude link, no cloud (friends on the public link)
 const c2=await b.newContext({...devices['iPhone 13']});p=await open(c2,CL,'nocloud');await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;closeModal();save()});
 p=await open(c2,CL,'nocloud2');console.log('Claude link, no cloud, phone:',JSON.stringify(await bars(p)),'| overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 await p.screenshot({path:'webbar_phone.png'});
 await p.evaluate(()=>openSettings());await p.waitForTimeout(200);console.log('settings overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 await p.evaluate(()=>{const r=document.querySelector('.siterow');r&&r.scrollIntoView()});await p.screenshot({path:'webset_phone.png'});
 // Website build
 const c3=await b.newContext();p=await open(c3,`http://localhost:${PORT}/`,'site');await p.click('#wGo');await p.evaluate(()=>{closeModal();save()});
 p=await open(c3,`http://localhost:${PORT}/`,'site2');console.log('website:',JSON.stringify(await bars(p)));
 await p.evaluate(()=>openSettings());await p.waitForTimeout(200);console.log('website settings row:',await p.evaluate(()=>document.querySelector('.siterow')?'SHOWN (bad)':'none'));
 console.log('errors:',errs.length?errs:'none');await b.close();srv.kill();
})().catch(e=>{console.log('FAIL',e.message);srv.kill();process.exit(1)});
