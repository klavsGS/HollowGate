// v5.1 Keep It Safe: Save picture on the Claude link through the `downloads` capability (pull and profile share cards),
// "Save as a file" for the save code in the Move save window, and the "Last backup" line.
// Checks: version and code, website downloads (picture, profile picture, save file that loads back through Load from a file),
// the backup line and its reminder, Copy code marking a backup, the patch notes and their button, the Claude link with a
// mocked downloads capability (saved, declined, busy, app cannot save, missing, no runtime at all), phone and desktop fit
// with screenshots, old and odd saves, the previous release, Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  const f=u.startsWith('/prev')?'prev/site/index.html':u.startsWith('/claude')?'claude/index.html':'site/index.html';
  r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(f))});
const over=p=>p.evaluate(()=>{let w=0,el='';for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&!e.closest('.bintro,.vx,.pop')&&r.right>innerWidth+1&&r.right-innerWidth>w){w=r.right-innerWidth;el=e.tagName+'.'+e.className+'#'+e.id}}if(el)console.log('wide: '+el+' '+w);return Math.max(Math.round(w),document.documentElement.scrollWidth-innerWidth)});
const PORT=8817;
// the Claude runtime, mocked: no cloud save (db/user null) and a downloads namespace whose answer is set by window.__dlMode
const claudeMock=mode=>{window.__dl=[];window.__dlMode=mode;window.claude={use:async n=>{await new Promise(r=>setTimeout(r,120));
  if(n==='downloads'){if(window.__dlMode==='none')return null;return Object.freeze({save:async req=>{
    const d=req.data;window.__dl.push({filename:req.filename,blob:d instanceof Blob,size:d instanceof Blob?d.size:String(d).length,text:typeof d==='string'?d:''});
    const m=window.__dlMode;if(m==='decline')throw {code:'declined',message:'no'};if(m==='busy')throw {code:'rate_limited',message:'busy'};
    if(m==='host')throw {code:'host_unavailable',message:'app'};if(m==='gone')throw {code:'capability_removed',message:'gone'};return {status:'saved'}}})}
  return null}}};
async function player(b,opts,init,url){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900},acceptDownloads:true,permissions:['clipboard-read','clipboard-write']});
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/^wide: /.test(m.text()))console.log('  '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto(`http://127.0.0.1:${PORT}`+(url||'/'));await p.waitForTimeout(1300);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
const seed=p=>p.evaluate(()=>{const mk=(id,c,lv)=>({id,c,lv,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});
  const leg=CH.findIndex(c=>c.r===5&&!c.td&&!c.ev);S.units=[mk(1,3,10),mk(2,10,20),mk(3,leg,30)];S.team=[1,2,3];S.uid=4;save()});
const note=p=>p.evaluate(()=>(document.querySelector('#shNote')||{}).textContent||'');
const mvNote=p=>p.evaluate(()=>(document.querySelector('#mvOutN')||{}).textContent||'');
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));
 const b=await chromium.launch();
 // ================= website =================
 let {ctx,p}=await player(b);
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.SAFE51,old:CODES.QUICK50&&CODES.NAME49&&CODES.GAUNTLET47&&CODES.HOLLOWGATE&&CODES.INSTANT25,n:Object.keys(CODES).length,notes:NOTES.length,pairs:NOTES.every(x=>Array.isArray(x)&&x.length===2)}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&!['v4.9','v5.0'].includes(ver.PATCH)&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=31,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.notes>=3&&ver.notes<=5&&ver.pairs,`patch notes are 3 to 5 [title, text] pairs (${ver.notes})`);
 check(ver.code&&ver.code.gems<=150&&ver.code.ticket===1,'code SAFE51 is modest (100 gems, 1 ticket)');
 const fx=await p.evaluate(()=>({plat:PLATFORM,can:canSaveFile(),ns:typeof dlNS,saveF:typeof saveFile,msg:saveFileMsg({ok:true},'Picture')}));
 check(fx.plat==='web'&&fx.can&&fx.saveF==='function'&&/downloads/.test(fx.msg),'website: files save as normal downloads '+JSON.stringify(fx));
 await seed(p);
 // pull share card
 await p.evaluate(()=>shareHero(S.units[2]));await p.waitForSelector('#shSave',{timeout:8000});
 let [dl]=await Promise.all([p.waitForEvent('download',{timeout:6000}).catch(()=>null),p.click('#shSave')]);
 check(!!dl&&/^hollowgate-.*\.png$/.test(dl.suggestedFilename()),'website: Save picture downloads '+(dl?dl.suggestedFilename():'nothing'));
 await p.waitForTimeout(150);check(/downloads/.test(await note(p)),'website: picture note says it went to downloads');
 check(await p.evaluate(()=>S.st.shares>=1),'a saved picture counts as a share');
 await p.evaluate(()=>closeModal());
 // profile share card
 await p.evaluate(()=>shareProfile());await p.waitForSelector('#shSave',{timeout:8000});
 [dl]=await Promise.all([p.waitForEvent('download',{timeout:6000}).catch(()=>null),p.click('#shSave')]);
 check(!!dl&&/^hollowgate-profile-.*\.png$/.test(dl.suggestedFilename()),'website: profile Save picture downloads '+(dl?dl.suggestedFilename():'nothing'));
 await p.evaluate(()=>closeModal());
 // Move save: backup line, Save as a file, load it back
 await p.evaluate(()=>openTransfer());await p.waitForSelector('#mvSaveF',{timeout:4000});
 check(/never/.test(await p.evaluate(()=>$('#mvLast').textContent)),'Move save shows "Last backup: never" on a new save');
 await p.screenshot({path:'shots/keepsafe_move_desktop.png'});
 [dl]=await Promise.all([p.waitForEvent('download',{timeout:8000}).catch(()=>null),p.click('#mvSaveF')]);
 const fname=dl?dl.suggestedFilename():'';check(/^hollowgate-save-\d{4}-\d\d-\d\d\.txt$/.test(fname),'Save as a file downloads '+(fname||'nothing'));
 let fpath='';if(dl){fpath=path.resolve('shots/keepsafe_save.txt');await dl.saveAs(fpath)}
 const txt=fpath?fs.readFileSync(fpath,'utf8'):'';
 const back=await p.evaluate(async t=>{try{const o=await readCode(t);return {u:o.units.length,c:o.created===S.created}}catch(e){return {err:e.message}}},txt);
 check(back.u===3&&back.c,'the file holds a save code for this save '+JSON.stringify(back));
 await p.waitForTimeout(150);
 const st=await p.evaluate(()=>({f:S.st.saveFiles,at:S.st.backupAt,line:$('#mvLast').textContent}));
 check(st.f===1&&st.at>Date.now()-60000&&/today/.test(st.line),'saving the file marks a backup: '+st.line);
 check(/Load from a file/.test(await mvNote(p)),'the note says how to load it on the other device');
 if(fpath){await p.setInputFiles('#mvFile',fpath);await p.waitForSelector('#mvGo',{timeout:5000}).catch(()=>{});check(!!(await p.$('#mvGo')),'Load from a file reads the saved file back (preview shows Load this save)')}
 const lines=await p.evaluate(()=>{const n=Date.now(),D=86400000;S.st.backupAt=n-D-1000;const a=backupLine(n);S.st.backupAt=n-8*D;const c=backupLine(n);S.st.backupAt='junk';const d=backupLine(n);S.st.backupAt=0;return [a,c,d]});
 check(/yesterday/.test(lines[0])&&/8 days ago/.test(lines[1])&&/fresh one/.test(lines[1])&&/never/.test(lines[2]),'backup line: yesterday, 8 days with a reminder, junk reads as never');
 await p.evaluate(()=>{closeModal();openTransfer()});await p.click('#mvCopy');await p.waitForTimeout(400);
 check(await p.evaluate(()=>S.st.backupAt>Date.now()-60000&&/today/.test($('#mvLast').textContent)),'Copy my save code also marks a backup');
 await p.evaluate(()=>closeModal());
 // patch notes
 await p.evaluate(()=>{S.patch='v5.0';save()});await p.reload();await p.waitForTimeout(1500);
 const pn=await p.evaluate(()=>document.querySelector('#modal').hidden?'':document.querySelector('#sheet').textContent);
 check(pn.includes(ver.PATCH_NAME)&&pn.includes(ver.PATCH),'patch notes show once for a v5.0 player');
 check(!/Save picture here too/.test(pn),'website notes leave out the Claude-link-only line');
 await p.click('#pnGo');await p.waitForTimeout(300);
 const go=await p.evaluate(()=>({tab,mv:!!document.querySelector('#mvCopy')}));
 check(go.tab===ver.PATCH_GO[1]&&(ver.PATCH_GO[2]!=='move'||go.mv),'patch notes button opens '+ver.PATCH_GO.join('/'));
 await p.evaluate(()=>closeModal());
 const kept=await p.evaluate(()=>({f:S.st.saveFiles,u:S.units.length}));check(kept.f===1&&kept.u===3,'reload keeps the backup records and heroes');
 await ctx.close();
 // phone
 ({ctx,p}=await player(b,{...devices['iPhone 13'],acceptDownloads:true}));await seed(p);
 await p.evaluate(()=>openTransfer());await p.waitForSelector('#mvSaveF');let o=await over(p);check(o===0,'iPhone 13: Move save window fits (over '+o+')');
 await p.screenshot({path:'shots/keepsafe_move_phone.png'});
 await p.evaluate(()=>{closeModal();shareHero(S.units[2])});await p.waitForSelector('#shSave',{timeout:8000});o=await over(p);check(o===0,'iPhone 13: share window fits (over '+o+')');
 await p.evaluate(()=>closeModal());await ctx.close();
 // ================= Claude link, downloads capability =================
 ({ctx,p}=await player(b,null,{fn:claudeMock,arg:'ok'},'/claude/'));await seed(p);
 check(await p.evaluate(()=>PLATFORM==='claude'),'Claude build runs as the Claude link');
 await p.evaluate(()=>shareHero(S.units[2]));await p.waitForSelector('#shSave',{timeout:8000}).catch(()=>{});
 check(!!(await p.$('#shSave')),'Claude link: Save picture is offered once the downloads capability answers');
 check(!(await p.evaluate(()=>$('#shHint').textContent)),'Claude link: the press-and-hold hint is gone when Save is offered');
 await p.screenshot({path:'shots/keepsafe_share_claude.png'});
 await p.click('#shSave');await p.waitForTimeout(300);
 let D=await p.evaluate(()=>window.__dl);
 check(D.length===1&&D[0].blob&&D[0].size>1000&&/^hollowgate-.*\.png$/.test(D[0].filename),'Claude link: Save picture hands a PNG to downloads.save '+JSON.stringify(D.map(x=>x.filename)));
 check(/^Picture saved\.$/.test(await note(p)),'Claude link: note says "Picture saved."');
 await p.evaluate(()=>{window.__dlMode='decline'});await p.click('#shSave');await p.waitForTimeout(300);
 check(/cancelled/.test(await note(p))&&!!(await p.$('#shSave')),'declined: says cancelled and keeps the button');
 await p.evaluate(()=>{window.__dlMode='busy'});await p.click('#shSave');await p.waitForTimeout(300);
 check(/already waiting/.test(await note(p))&&!!(await p.$('#shSave')),'busy: asks to try again and keeps the button');
 await p.evaluate(()=>{window.__dlMode='host'});await p.click('#shSave');await p.waitForTimeout(300);
 check(/web browser/.test(await note(p))&&!(await p.$('#shSave')),'app cannot save: explains and hides the button');
 await p.evaluate(()=>{closeModal();window.__dlMode='gone'});
 await p.evaluate(()=>shareProfile());await p.waitForSelector('#shSave',{timeout:8000}).catch(()=>{});
 check(!!(await p.$('#shSave')),'Claude link: profile card offers Save picture');
 await p.click('#shSave');await p.waitForTimeout(300);
 check(!(await p.$('#shSave'))&&/Press and hold/.test(await p.evaluate(()=>$('#shHint').textContent)),'capability removed: hides Save and shows the press-and-hold hint');
 await p.evaluate(()=>{closeModal();window.__dlMode='ok';window.__dl=[]});
 await p.evaluate(()=>openTransfer());await p.waitForSelector('#mvSaveF',{timeout:4000}).catch(()=>{});
 check(!!(await p.$('#mvSaveF')),'Claude link: Move save offers Save as a file');
 await p.click('#mvSaveF');await p.waitForTimeout(600);D=await p.evaluate(()=>window.__dl);
 check(D.length===1&&/^hollowgate-save-.*\.txt$/.test(D[0].filename)&&/^HG2-|^[A-Za-z0-9+/=]+$/.test(D[0].text)&&D[0].size>100,'Claude link: the save code goes to downloads.save as a .txt');
 check(/Save file saved/.test(await mvNote(p))&&await p.evaluate(()=>S.st.saveFiles===1&&/today/.test($('#mvLast').textContent)),'Claude link: saved file marks a backup');
 await p.evaluate(()=>{S.patch='v5.0';save()});await p.reload();await p.waitForTimeout(1500);
 const pnc=await p.evaluate(()=>document.querySelector('#modal').hidden?'':document.querySelector('#sheet').textContent);
 // (v5.1's notes had a Claude-link-only line; later patches replace the notes, so check only while v5.1 is current)
 if(ver.PATCH==='v5.1')check(/Save picture here too/.test(pnc),'Claude link notes mention Save picture');
 else check(pnc.length>0,'Claude link shows the patch notes after an update');
 await ctx.close();
 // capability missing (null), and no runtime at all
 for(const [label,init] of [['capability missing',{fn:claudeMock,arg:'none'}],['no Claude runtime',null]]){
   ({ctx,p}=await player(b,null,init,'/claude/'));await seed(p);
   await p.evaluate(()=>shareHero(S.units[2]));await p.waitForSelector('#shPic',{timeout:8000}).catch(()=>{});await p.waitForTimeout(400);
   const r=await p.evaluate(()=>({save:!!$('#shSave'),hint:/Press and hold/.test($('#shHint').textContent)}));
   check(!r.save&&r.hint,label+': no Save button, press-and-hold hint instead');
   await p.evaluate(()=>{closeModal();openTransfer()});await p.waitForTimeout(400);
   check(!(await p.$('#mvSaveF'))&&!!(await p.$('#mvCopy')),label+': no Save as a file, Copy code still there');
   await ctx.close();
 }
 // ================= old and odd saves =================
 const olds=[
   ['a v5.0 save without the new records',s=>{delete s.st.saveFiles;delete s.st.backupAt;s.patch='v5.0'}],
   ['junk backup records',s=>{s.st.saveFiles='x';s.st.backupAt={a:1}}],
   ['a save without st at all',s=>{delete s.st}],
 ];
 for(const [label,mut] of olds){
   ({ctx,p}=await player(b));await seed(p);
   const raw=await p.evaluate(()=>JSON.stringify(S));const s=JSON.parse(raw);mut(s);
   await p.evaluate(j=>{localStorage.setItem('hollowgate-v3',j)},JSON.stringify(s));const n0=errs.length;await p.reload();await p.waitForTimeout(1500);
   const r=await p.evaluate(()=>{closeModal();openTransfer();return {u:S.units.length,line:$('#mvLast').textContent,f:S.st.saveFiles,at:S.st.backupAt}});
   check(errs.length===n0&&r.u===3&&/Last backup/.test(r.line)&&r.f===0&&r.at===0,label+': loads with every hero, Move save opens ('+r.line.slice(0,26)+')');
   await ctx.close();
 }
 // ================= previous release =================
 if(fs.existsSync('prev/site/index.html')){
   ({ctx,p}=await player(b));await seed(p);await p.evaluate(()=>{S.st.saveFiles=2;S.st.backupAt=Date.now()-3*86400000;S.gold=777;save()});
   const j=await p.evaluate(()=>localStorage.getItem('hollowgate-v3'));await ctx.close();
   const init={fn:j=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('hollowgate-v3',j);sessionStorage.setItem('seeded','1')}},arg:j};
   const Q=await player(b,null,init,'/prev/');const n0=errs.length;
   await Q.p.evaluate(()=>{S.gold+=50;save()});
   check(errs.length===n0,'the previous release opens a save with backup records');
   await Q.p.goto(`http://127.0.0.1:${PORT}/`);await Q.p.waitForTimeout(1300);
   const r=await Q.p.evaluate(()=>({gold:S.gold,f:S.st.saveFiles,u:S.units.length,line:backupLine()}));
   check(r.gold>=827&&r.f===2&&r.u===3&&/3 days ago/.test(r.line),'back on the new release the records and heroes are there '+JSON.stringify(r));
   await Q.ctx.close();
 } else console.log('  (no previous release build to check)');
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes("claude.use('downloads')")&&cl.includes('SAFE51')&&cl.includes('function mvFileWire'),'Claude-link build has Keep It Safe');
 check(cg.includes('function mvFileWire')&&cg.includes('SAFE51'),'CrazyGames build has it too');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL keepsafe: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
