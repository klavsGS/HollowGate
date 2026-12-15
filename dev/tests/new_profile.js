// v4.9 Make Your Name: the profile window, titles, the showcase hero, renaming, the profile share card and the pf1 achievement.
// Checks: version and code, title data, the Quests strip, the window on a new save, a title unlocking (toast once),
// equipping (and locked titles staying locked), renaming with unsafe text, the showcase hero and its fallback,
// the share card picture, the achievement, the patch notes button, phone and desktop fit with screenshots,
// old and odd saves (no flood of toasts for old players), the previous release, and the Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
fs.mkdirSync('shots',{recursive:true});
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/prev')?'prev/site/index.html':'site/index.html';r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(f))});
const over=p=>p.evaluate(()=>{let w=0,el='';for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&!e.closest('.bintro,.vx,.pop')&&r.right>innerWidth+1&&r.right-innerWidth>w){w=r.right-innerWidth;el=e.tagName+'.'+e.className+'#'+e.id}}if(el)console.log('wide: '+el+' '+w);return Math.max(Math.round(w),document.documentElement.scrollWidth-innerWidth)});
const PORT=8807;
async function player(b,opts,init,path){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/^wide: /.test(m.text()))console.log('  '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto(`http://127.0.0.1:${PORT}`+(path||'/'));await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
// a small team, with the battle paused so it changes nothing by itself
const seed=p=>p.evaluate(()=>{S.gems=1000;S.gold=50000;const mk=(id,c,lv)=>({id,c,lv,xp:0,g:[5,5,5,5,5],t:TR[0].k,evo:0,aw:0,lock:0});S.units=[mk(1,3,30),mk(2,10,30),mk(3,20,30),mk(4,30,30),mk(5,90,60)];S.team=[1,2,3,4];S.uid=6;save();startBattle();B.phase='hold'});
const toasts=p=>p.evaluate(()=>[...document.querySelectorAll('#toasts *,.toast')].map(e=>e.textContent).join(' | '));
const clearToasts=p=>p.evaluate(()=>{for(const e of document.querySelectorAll('#toasts>*,.toast'))e.remove()});
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));
 const b=await chromium.launch();
 const {ctx,p}=await player(b);
 // ---------------- version and data ----------------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.NAME49,old:CODES.MUTATE48&&CODES.GAUNTLET47&&CODES.HOLLOWGATE,n:Object.keys(CODES).length,notes:NOTES.length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&!['v4.7','v4.8'].includes(ver.PATCH)&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=29&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems<=150&&ver.code.dice===2,'code NAME49 is modest (100 gems, 2 Stat Dice)');
 const dat=await p.evaluate(()=>{const ids=PT.map(x=>x.id),i=ACH.findIndex(a=>a.id==='pf1');
   return {n:PT.length,uniq:new Set(ids).size===ids.length,tiers:PT.every(x=>PT_TIER[x.c]&&x.n&&x.d&&(x.k===''||x.t>0)),first:PT[0].id==='new'&&PT[0].k==='',
     ach:i>0&&ACH[i-1].id==='gt2'&&ACH[i].k==='titles'&&ACH[i].t===10&&(ACH[i].rw.gems||0)<=300,achU:new Set(ACH.map(a=>a.id)).size===ACH.length,
     vals:PT.every(x=>isFinite(profVal(x.k)))}});
 check(dat.n>=20&&dat.uniq&&dat.tiers&&dat.first&&dat.vals,`${dat.n} titles with unique ids, a tier, a description and a working progress value; Newcomer first`);
 check(dat.ach&&dat.achU,'achievement pf1 "Making a Name" (10 titles) appended after gt2, ids still unique, reward modest');
 await seed(p);
 // ---------------- the Quests strip and the window on a new save ----------------
 await p.evaluate(()=>showTab('quests'));await p.waitForTimeout(200);
 const strip=await p.evaluate(()=>{const e=document.querySelector('#pfP');return e&&{first:e===document.querySelector('#v-quests').firstElementChild,txt:e.textContent,img:!!e.querySelector('img.pfav'),btn:!!e.querySelector('#pfOpen')}});
 check(strip&&strip.first&&/Gatekeeper/.test(strip.txt)&&/Newcomer/.test(strip.txt)&&/Titles 1\/\d+/.test(strip.txt)&&strip.img&&strip.btn,`the Profile strip leads the Quests tab ("${strip&&strip.txt.replace(/\s+/g,' ').trim()}")`);
 await p.screenshot({path:'shots/profile_strip_desktop.png'});
 await p.click('#pfOpen');await p.waitForTimeout(250);
 const w=await p.evaluate(()=>({nm:document.querySelector('#pfNm').textContent,pill:document.querySelector('.pfcard .pftl').textContent,stats:document.querySelectorAll('.pfstats>div').length,
   tl:document.querySelectorAll('.pftitles .pftb').length,ok:document.querySelectorAll('.pftitles .pftb.ok').length,on:document.querySelector('.pftb.on').dataset.pt,
   art:document.querySelector('.pfart img').getAttribute('src')===heroURI(90,0,1,1),sel:document.querySelectorAll('#pfHero option').length,share:!document.querySelector('#pfShare').disabled,
   txt:document.querySelector('.pfstats').textContent}));
 check(w.nm==='Gatekeeper'&&w.pill==='Newcomer'&&w.stats===10&&w.tl===dat.n&&w.ok===1&&w.on==='new',`the window shows the default name, Newcomer, 10 numbers and all ${w.tl} titles (1 unlocked)`);
 check(w.art&&w.sel===6&&w.share&&/Team power/.test(w.txt)&&/Heroes found/.test(w.txt),'the showcase is the strongest hero, the hero picker lists every hero plus automatic');
 await p.screenshot({path:'shots/profile_window_desktop.png'});
 // ---------------- a title unlocks ----------------
 await clearToasts(p);
 await p.evaluate(()=>{closeModal();S.st.summons=150;badgeDirty=true});await p.waitForTimeout(1400);
 const t1=await toasts(p),s1=await p.evaluate(()=>S.prof.seen.includes('sum1'));
 check(/New title unlocked: Summoner/.test(t1)&&s1,'reaching 100 summons unlocks Summoner with a toast');
 await clearToasts(p);await p.evaluate(()=>{badgeDirty=true});await p.waitForTimeout(1300);
 check(!/title/i.test(await toasts(p)),'the toast for a title shows only once');
 // ---------------- equipping ----------------
 await p.evaluate(()=>showTab('quests'));await p.click('#pfOpen');await p.waitForTimeout(200);
 const locked=await p.evaluate(()=>{const b=document.querySelector('[data-pt="sum3"]');b.click();return {dis:b.disabled,t:S.prof.t,prog:b.querySelector('em').textContent}});
 check(locked.dis&&locked.t==='new'&&/150\/20,000/.test(locked.prog),`a locked title can't be equipped and shows its progress (${locked.prog})`);
 await p.click('[data-pt="sum1"]');await p.waitForTimeout(200);
 const eq=await p.evaluate(()=>({t:S.prof.t,on:document.querySelector('.pftb.on').dataset.pt,pill:document.querySelector('.pfcard .pftl').textContent}));
 check(eq.t==='sum1'&&eq.on==='sum1'&&eq.pill==='Summoner','tapping an unlocked title equips it');
 await p.evaluate(()=>{closeModal();renderQuests()});
 check(await p.evaluate(()=>/Summoner/.test(document.querySelector('#pfP').textContent)),'the Quests strip shows the equipped title');
 // ---------------- renaming ----------------
 await p.click('#pfOpen');await p.waitForTimeout(150);await p.click('#pfRen');
 await p.fill('#pfIn','<b>Zed</b>!!  the   Great one');
 const exp=await p.evaluate(()=>{const v=document.querySelector('#pfIn').value;return v.length<=16&&profName(v)});
 await p.click('#pfSave');await p.waitForTimeout(200);
 const rn=await p.evaluate(()=>({nm:S.prof.nm,shown:document.querySelector('#pfNm').textContent,html:document.querySelector('#pfNm').innerHTML,note:document.querySelector('#pfN').textContent}));
 check(rn.nm===exp&&rn.nm.length<=16&&!/[<>!]/.test(rn.nm)&&rn.shown===rn.nm&&!/<b>/.test(rn.html)&&/Name saved/.test(rn.note),`renaming keeps only safe letters, 16 at most ("${rn.nm}")`);
 await p.click('#pfRen');await p.fill('#pfIn','   ');await p.press('#pfIn','Enter');await p.waitForTimeout(200);
 check(await p.evaluate(()=>S.prof.nm===''&&document.querySelector('#pfNm').textContent==='Gatekeeper'),'an empty name goes back to Gatekeeper (Enter saves too)');
 await p.click('#pfRen');await p.fill('#pfIn','Nova');await p.click('#pfSave');await p.waitForTimeout(150);
 // ---------------- showcase hero ----------------
 await p.selectOption('#pfHero','2');await p.waitForTimeout(200);
 const sh=await p.evaluate(()=>({h:S.prof.hero,art:document.querySelector('.pfart img').getAttribute('src')===heroURI(10,0,1,1)}));
 check(sh.h===2&&sh.art,'picking a showcase hero shows that hero');
 const fb=await p.evaluate(()=>{S.prof.hero=999;const u=profHero();return u&&u.id===5});
 check(fb,'a showcase hero that is gone (sold) falls back to the strongest hero');
 await p.evaluate(()=>{S.prof.hero=2;save()});
 // ---------------- share card ----------------
 await p.evaluate(()=>{closeModal();openProfile()});await p.waitForTimeout(150);
 const sh0=await p.evaluate(()=>S.st.shares||0);
 await p.click('#pfShare');
 const pic=await p.waitForFunction(()=>{const i=document.querySelector('#pfPic');return i&&i.complete&&i.naturalWidth?[i.naturalWidth,i.naturalHeight]:null},null,{timeout:15000}).then(h=>h.jsonValue(),()=>null);
 check(pic&&pic[0]===1080&&pic[1]===1350,`the profile card is drawn as a 1080x1350 picture (${pic})`);
 const px=await p.evaluate(()=>new Promise(ok=>{const i=document.querySelector('#pfPic'),c=document.createElement('canvas');c.width=60;c.height=75;const g=c.getContext('2d');g.drawImage(i,0,0,60,75);const d=g.getImageData(0,0,60,75).data;const s=new Set();for(let k=0;k<d.length;k+=16)s.add(d[k]>>4<<8|d[k+1]>>4<<4|d[k+2]>>4);ok(s.size)}));
 check(px>40,`the card is not blank (${px} colours)`);
 await p.screenshot({path:'shots/profile_share_desktop.png'});
 const cp=await p.evaluate(()=>{const t=profShareText();return {t,ok:/Nova/.test(t)&&/Summoner/.test(t)}});
 check(cp.ok,`the share message names the player and title ("${cp.t.slice(0,70)}...")`);
 await p.click('#shCopy');await p.waitForTimeout(300);
 const cn=await p.evaluate(()=>document.querySelector('#shNote').textContent);
 check(cn.length>0,'Copy message answers (copied, or shows the text to copy)');
 await p.click('#pfBack');await p.waitForTimeout(200);check(await p.evaluate(()=>!!document.querySelector('.pfcard')),'Back to profile returns to the window');
 // ---------------- achievement ----------------
 await p.evaluate(()=>{closeModal();Object.assign(S.st,{summons:2500,bosses:300,kills:30000,monarch:1,best:9,play:200000,tdWaves:600});S.maxAsc=1;badgeDirty=true;showTab('quests')});await p.waitForTimeout(1300);
 const ac=await p.evaluate(()=>({n:profTitlesN(),v:achVal('titles'),btn:!!document.querySelector('[data-ach="pf1"]:not([disabled])')}));
 check(ac.n>=10&&ac.v===ac.n&&ac.btn,`${ac.n} titles unlocked makes Making a Name claimable`);
 const t2=await toasts(p);check(/new titles unlocked/.test(t2),'several titles at once give one toast');
 const g0=await p.evaluate(()=>S.gems);await p.click('[data-ach="pf1"]');await p.waitForTimeout(200);
 check(await p.evaluate(g0=>S.ach.pf1===1&&S.gems===g0+250,g0),'claiming Making a Name gives its reward');
 // ---------------- patch notes button ----------------
 await p.evaluate(()=>{closeModal();patchNotes(true)});await p.waitForTimeout(150);await p.click('#pnGo');await p.waitForTimeout(250);
 check(await p.evaluate(()=>PATCH_GO[2]==='profile'?!!document.querySelector('.pfcard')&&tab==='quests':tab===PATCH_GO[1]),'the patch notes button opens the right place (the profile while v4.9 is current)');
 // ---------------- reload keeps everything ----------------
 const before=await p.evaluate(()=>{closeModal();save();return JSON.stringify({nm:S.prof.nm,t:S.prof.t,h:S.prof.hero})});
 await p.reload();await p.waitForTimeout(1300);
 const after=await p.evaluate(()=>JSON.stringify({nm:S.prof.nm,t:S.prof.t,h:S.prof.hero}));
 check(before===after&&/Nova/.test(after),`name, title and showcase survive a reload (${after})`);
 await ctx.close();
 // ---------------- phone ----------------
 {const P=await player(b,devices['iPhone 13']);const pp=P.p;await seed(pp);
  await pp.evaluate(()=>{S.st.summons=5000;S.st.bosses=400;S.prof.nm='Wwwwwwwwwwwwwwww';S.prof.t='sum2';profCheck();showTab('quests')});await pp.waitForTimeout(250);
  check(await over(pp)<=1,'phone: the Quests tab with the Profile strip fits');await pp.screenshot({path:'shots/profile_strip_phone.png'});
  await pp.click('#pfOpen');await pp.waitForTimeout(250);
  check(await over(pp)<=1,'phone: the profile window fits');await pp.screenshot({path:'shots/profile_window_phone.png'});
  await pp.evaluate(()=>document.querySelector('.pftitles').scrollIntoView());await pp.waitForTimeout(100);await pp.screenshot({path:'shots/profile_titles_phone.png'});
  await pp.click('#pfRen');await pp.waitForTimeout(100);check(await over(pp)<=1,'phone: the rename row fits');
  await pp.click('#pfShare');await pp.waitForFunction(()=>document.querySelector('#pfPic'),null,{timeout:15000}).catch(()=>{});await pp.waitForTimeout(300);
  check(await over(pp)<=1,'phone: the share window fits');await pp.screenshot({path:'shots/profile_share_phone.png'});
  await P.ctx.close()}
 // ---------------- old and odd saves ----------------
 const cases=[['an old v4.8 save with lots done (no profile field)',null],
   ['a save with odd profile values',{nm:'<img src=x onerror=alert(1)> Very long name indeed',t:'bogus',hero:'abc',seen:'x',ok:'yes'}],
   ['a save whose profile is an array',[1,2,3]],
   ['a save with a title it has not earned',{nm:'Ok',t:'sum3',hero:-4,seen:['new','zzz','new'],ok:1}]];
 for(const [label,pf] of cases){
   const init={fn:pf=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');
     const s={v:3,created:1764000000000,savedAt:Date.now(),gold:1234,gems:5678,items:{ticket:2},units:[{id:1,c:3,lv:20,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:92,lv:5,xp:0,g:[1,2,3,4,5],t:'brave'}],team:[1,2],uid:3,seen:{3:1,92:1},welcomed:true,patch:'v4.8',
       st:{summons:5000,bosses:400,kills:30000,monarch:1,best:8,play:9000,shares:0},maxAsc:1,ach:{st1:1,st3:1}};if(pf!==null)s.prof=pf;localStorage.setItem('hollowgate-v3',JSON.stringify(s))},arg:pf};
   const Q=await player(b,null,init);const n0=errs.length;await Q.p.waitForTimeout(1300);
   const tt=await toasts(Q.p);
   const r=await Q.p.evaluate(()=>{showTab('quests');const strip=!!document.querySelector('#pfP');openProfile();return {gold:S.gold,gems:S.gems,units:S.units.map(u=>u.c+':'+u.g.join('')).join(),st:S.st.summons,prof:S.prof,strip,win:!!document.querySelector('.pfcard'),title:profTitle().id,have:profTitlesN()}});
   console.log('  '+JSON.stringify(r.prof));
   const P=r.prof;const shape=typeof P.nm==='string'&&P.nm.length<=16&&!/[<>=()]/.test(P.nm)&&PT_OK(P.t)&&Number.isInteger(P.hero)&&P.hero>=0&&Array.isArray(P.seen)&&(P.ok===0||P.ok===1);
   const ok=r.gold>=1234&&r.gems>=5678&&r.units==='3:33333,92:12345'&&r.st===5000&&r.strip&&r.win&&shape&&errs.length===n0;
   check(ok,`${label}: gold, gems, heroes and records kept; the profile is valid and opens`);
   if(label.includes('old'))check(!/title/i.test(tt)&&P.seen.includes('sum2')&&P.seen.includes('mon')&&P.ok===1&&r.have>=8,`an old player's ${r.have} earned titles are there without a flood of toasts`);
   if(label.includes('odd'))check(P.t==='new'&&P.hero===0&&/^img srcx onerror/.test(P.nm),'odd profile values are cleaned (unsafe name characters dropped, unknown title, bad hero)');
   if(label.includes('earned'))check(P.t==='sum3'&&r.title==='new'&&P.hero===0&&P.seen.filter(k=>k==='new').length===1&&!P.seen.includes('zzz'),'an unearned title shows as Newcomer without being erased, bad seen ids dropped');
   await Q.ctx.close();
 }
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   const init={fn:()=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');
     const s={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,items:{},units:[{id:1,c:90,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1],uid:2,seen:{90:1},welcomed:true,patch:'v9.9',
       st:{summons:150},prof:{nm:'Nova',t:'sum1',hero:1,seen:['new','sum1'],ok:1}};localStorage.setItem('hollowgate-v3',JSON.stringify(s))}};
   const Q=await player(b,null,init,'/prev/');const n0=errs.length;
   const r=await Q.p.evaluate(()=>{showTab('quests');S.gold+=50;save();return JSON.stringify(S.prof)});
   check(errs.length===n0&&/"nm":"Nova"/.test(r),'the previous release opens a save with a profile and saves it without errors');
   await Q.p.goto(`http://127.0.0.1:${PORT}/`);await Q.p.waitForTimeout(1300);
   const r2=await Q.p.evaluate(()=>({gold:S.gold,nm:S.prof.nm,t:S.prof.t,h:S.prof.hero,u:S.units.length}));
   check(r2.gold>=1049&&r2.nm==='Nova'&&r2.t==='sum1'&&r2.h===1&&r2.u===1,'back on the new release the name, title and showcase are all there');
   await Q.ctx.close();
 } else console.log('  (no previous release build to check)');
 const cl=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(cl.includes('function openProfile')&&cl.includes('NAME49')&&cl.includes("id:'pf1'"),'Claude-link build has the profile');
 check(cg.includes('function openProfile')&&cg.includes('NAME49')&&!/klavsgs\.github\.io/i.test(cg.slice(cg.indexOf('function profShareText'),cg.indexOf('function profShareText')+400)),'CrazyGames build has it too, and its share text uses no outside links');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL profile: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
function PT_OK(t){return typeof t==='string'&&t.length>0}
