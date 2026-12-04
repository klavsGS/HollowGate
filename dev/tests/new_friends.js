// v2.8 Friend codes: two players swap codes and both get rewarded once; Redeem box accepts friend codes;
// bad, own, repeated and over-the-limit codes do nothing; old saves get a code without losing anything; phone fit; screenshots.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
const over=p=>p.evaluate(()=>{let w=0;for(const e of document.querySelectorAll('#v-quests *')){const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1)w=Math.max(w,r.right-innerWidth)}return Math.max(w,document.documentElement.scrollWidth-innerWidth)});
(async()=>{await new Promise(r=>srv.listen(8776,'127.0.0.1',r));const b=await chromium.launch();
 const player=async(opts)=>{const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts|cdnjs/,r=>r.abort());
   await p.goto('http://127.0.0.1:8776/');await p.waitForTimeout(1200);await p.click('#wGo');await p.evaluate(()=>{closeModal();S.set.cut=false;save()});return {ctx,p}};
 const A=await player(),B=await player();const a=A.p,bp=B.p;
 const ver=await a.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.FRIENDS28,old:Object.keys(CODES).length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH!=='v2.7'&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.code&&ver.old>=9,`patch ${ver.PATCH} set, all old codes kept including FRIENDS28`);
 const fa=await a.evaluate(()=>S.fid),fb=await bp.evaluate(()=>S.fid);
 check(/^[0-9A-Z]{10}$/.test(fa)&&fa!==fb,`each player has their own friend code (${fa}, ${fb})`);
 check(await a.evaluate(()=>S.fid===makeFid(S.created)&&normFid(showFid(S.fid))===S.fid),'the code is the save-line id with a check letter, and reads back from its shown form');
 // the Quests tab shows it
 await a.evaluate(()=>showTab('quests'));await a.waitForTimeout(300);
 const shown=await a.evaluate(()=>document.querySelector('#myFid')&&document.querySelector('#myFid').textContent);
 check(shown===await a.evaluate(()=>showFid(S.fid)),`Quests tab shows "${shown}"`);
 // A adds B's code in the Friends panel (typed lower case, with spaces)
 const g0=await a.evaluate(()=>({gems:S.gems,t:S.items.ticket||0}));
 const showB=await bp.evaluate(()=>showFid(S.fid));
 await a.fill('#fidIn',' '+showB.toLowerCase().replace(/-/g,' ')+' ');await a.click('#fidBtn');await a.waitForTimeout(300);
 const g1=await a.evaluate(()=>({gems:S.gems,t:S.items.ticket||0,f:S.friends.slice(),chips:document.querySelectorAll('.fchip').length}));
 check(g1.gems===g0.gems+150&&g1.t===g0.t+1&&g1.f.length===1&&g1.f[0]===fb&&g1.chips===1,'adding a friend gives 150 gems + 1 ticket and lists them');
 await a.fill('#fidIn',showB);await a.click('#fidBtn');await a.waitForTimeout(200);
 const g2=await a.evaluate(()=>({gems:S.gems,n:S.friends.length,msg:document.querySelector('#fidN').textContent}));
 check(g2.gems===g1.gems&&g2.n===1&&/already/.test(g2.msg),'the same friend twice gives nothing');
 // B adds A's code through the Settings redeem box
 const h0=await bp.evaluate(()=>S.gems);
 await bp.evaluate(()=>openSettings());await bp.fill('#codeIn',await a.evaluate(()=>showFid(S.fid)));await bp.click('#codeBtn');await bp.waitForTimeout(300);
 const h1=await bp.evaluate(()=>({gems:S.gems,f:S.friends.slice(),msg:document.querySelector('#codeN').textContent}));
 check(h1.gems===h0+150&&h1.f[0]===fa&&/Friend added/.test(h1.msg),'the Redeem box also accepts friend codes, so both players are rewarded');
 await bp.evaluate(()=>closeModal());
 // bad codes
 const bad=await a.evaluate(()=>{const g=S.gems,out=[];const typo=S.fid.slice(0,3)+(S.fid[3]==='7'?'8':'7')+S.fid.slice(4);
   for(const c of [typo,'HG-12345','HELLO',S.fid,showFid(S.fid)])out.push(addFriend(c).ok);return {out,same:S.gems===g,n:S.friends.length}});
 check(bad.out.every(x=>!x)&&bad.same&&bad.n===1,'a typo, a short code, a random word and your own code all do nothing');
 check(await a.evaluate(()=>{const fid=S.fid;let caught=0,tot=0;for(let i=0;i<10;i++)for(const ch of FID_AB){if(ch===fid[i])continue;tot++;if(!normFid(fid.slice(0,i)+ch+fid.slice(i+1)))caught++}return caught===tot}),'every single-character typo is caught by the check letter');
 check(await a.evaluate(()=>normFid(S.fid.replace(/0/g,'O').replace(/1/g,'I'))===S.fid),'O and I typed for 0 and 1 still work');
 // normal codes still work
 check(await a.evaluate(()=>{openSettings();document.querySelector('#codeIn').value='friends28';document.querySelector('#codeBtn').click();return new Promise(r=>setTimeout(()=>{const ok=!!S.codes.FRIENDS28;closeModal();r(ok)},200))}),'gift code FRIENDS28 still redeems normally');
 // the limit of 10
 const lim=await a.evaluate(()=>{const mk=i=>makeFid(1700000000000+i*7919);let n=0;for(let i=0;i<15;i++)if(addFriend(mk(i)).ok)n++;return {n,total:S.friends.length}});
 check(lim.n===9&&lim.total===10,`rewards stop at 10 friends (${lim.total})`);
 await a.evaluate(()=>{showTab('quests')});await a.waitForTimeout(300);
 check(await a.evaluate(()=>document.querySelector('#fidIn').disabled&&achVal('friends')===10&&ACH.some(x=>x.id==='fr3')),'the add box locks at 10, and the Better Together achievement can be claimed');
 // survives reopening
 await a.reload();await a.waitForTimeout(1500);
 check(await a.evaluate(()=>S.fid)===fa&&(await a.evaluate(()=>S.friends.length))===10,'friend code and friends survive reopening');
 // old saves: no fid/friends fields, created=1, broken data
 const old=await a.evaluate(()=>{const raw=JSON.parse(JSON.stringify(S));delete raw.fid;delete raw.friends;raw.units=[{id:1,c:0,g:[1,2,3,4,5],t:Object.keys(TRM)[0],lv:12,xp:0}];
   const s1=fix(merge(defaults(),JSON.parse(JSON.stringify(raw))));const s2=fix(merge(defaults(),JSON.parse(JSON.stringify(raw))));
   const r2=JSON.parse(JSON.stringify(raw));r2.created=1;const s3=fix(merge(defaults(),r2));
   const s4=fix(merge(defaults(),{created:raw.created,fid:'NOPE',friends:'x'}));const s5=fix(merge(defaults(),{created:raw.created,friends:[raw.fid,'bad',null,S.friends[0],S.friends[0]]}));
   return {u:s1.units.length,lv:s1.units[0].lv,f1:s1.fid,f2:s2.fid,ok3:!!normFid(s3.fid),f4:s4.fid,fr4:s4.friends,fr5:s5.friends.length,gems:s1.gems===raw.gems}});
 check(old.u===1&&old.lv===12&&old.gems,'an old save without friend fields keeps its heroes and gems');
 check(old.f1===old.f2&&old.f1===fa,'an old save always gets the same code from its save-line id');
 check(old.ok3,'a very old save without a save-line id still gets a valid code');
 check(old.f4===fa&&Array.isArray(old.fr4)&&old.fr4.length===0&&old.fr5===1,'broken friend data in a save is cleaned up');
 // patch notes button
 const pn=await bp.evaluate(()=>{S.patch='v2.7';closeModal();patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();const went=tab===PATCH_GO[1];showTab('quests');return ok&&went&&document.querySelector('#friendsP')!==null});
 check(pn,'patch notes show and the button opens the Friends panel');
 // screenshots: desktop + phone
 await a.evaluate(()=>{closeModal();showTab('quests')});await a.waitForTimeout(300);
 const el=await a.$('#friendsP');await el.screenshot({path:'friends_desktop.png'});
 const P=await player({...devices['iPhone 13']});const pp=P.p;
 await pp.evaluate(()=>{addFriend(makeFid(1765000000000));showTab('quests')});await pp.waitForTimeout(400);
 const ov=await over(pp);check(ov<=1,`fits an iPhone 13 screen (overflow ${ov}px)`);
 await (await pp.$('#friendsP')).screenshot({path:'friends_phone.png'});
 await pp.evaluate(()=>openSettings());await pp.waitForTimeout(200);check(await over(pp)<=1,'Settings still fits the phone');
 // CrazyGames build: no other-version links in the friend message
 const cg=fs.readFileSync('../dist/crazygames/index.html','utf8');check(cg.includes('function friendText')&&cg.includes('shareURL'),'CrazyGames build has friend codes and uses its own share link');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL friends: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
