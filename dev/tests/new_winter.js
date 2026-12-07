// v3.1 Winter Festival: on from 1 Dec to 6 Jan (local date), off before and after; 2 winter heroes appended to CH and kept
// out of normal pools; Winter banner rate-up; Snowflakes from real battles with a daily cap; festive calendar (one gift a day,
// Holly on gift 7); festival shop with limits; new season resets calendar/shop but keeps Snowflakes; snow on the field;
// old saves and broken event data; reload; the santa hat in 2D and 3D; phone and desktop fit; screenshots.
// The clock is shifted inside the page (Date only), so this test works on any real date.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
const over=p=>p.evaluate(()=>{let w=0;for(const e of document.querySelectorAll('#v-quests *,#v-summon *,#sheet *')){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&r.right>innerWidth+1)w=Math.max(w,r.right-innerWidth)}return Math.max(w,document.documentElement.scrollWidth-innerWidth)});
const at=(y,m,d,h)=>new Date(y,m,d,h||10,0,0).getTime();
async function player(b,when,opts){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  await ctx.addInitScript(t=>{const D=Date,off=t-D.now();class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}}window.Date=FD},when);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());await p.route(CDN,r=>r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto('http://127.0.0.1:8785/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{if(!S.welcomed){S.welcomed=true}S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
(async()=>{await new Promise(r=>srv.listen(8785,'127.0.0.1',r));
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 // ---------------- during the festival (10 Dec 2026) ----------------
 const {ctx,p}=await player(b,at(2026,11,10));
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,n:Object.keys(CODES).length,forge:!!CODES.FORGE30}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH!=='v3.0'&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.n>=12&&ver.forge,`patch ${ver.PATCH} set and every old code kept (${ver.n} codes)`);
 const H=await p.evaluate(()=>({on:winterOn(),season:winterSeason(),holly:WIN_HOLLY,bor:WIN_BOREALIS,len:CH.length,hc:CH[WIN_HOLLY],bc:CH[WIN_BOREALIS],
   pools:[4,5].map(r=>byRarity(r)).flat(),old:CH.slice(0,CH.length-2).every(c=>!c.ev)}));
 check(H.on&&H.season==='w2026','the festival is on during December');
 check(H.holly>=80&&H.bor===H.holly+1&&H.bor===H.len-1&&H.old,`the 2 winter heroes are appended at the end of the hero list (${H.holly}, ${H.bor}); older heroes keep their places`);
 check(H.hc.r===4&&H.bc.r===5&&H.hc.ev==='winter'&&H.bc.ev==='winter'&&H.hc.el&&H.bc.el&&H.hc.art.hd.includes('santa'),'Holly is Legendary, Borealis is Mythic, both have elements, Holly wears the santa hat');
 check(!H.pools.includes(H.holly)&&!H.pools.includes(H.bor),'winter heroes are not in the normal summon pools');
 // the patch notes button opens the festival
 const pn=await p.evaluate(()=>{S.patch='v3.0';patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();const went=tab===PATCH_GO[1];closeModal();showTab('quests');return ok&&went&&!!document.querySelector('#winterP')});
 check(pn,'patch notes show, their button works, and the Quests tab has the Festival panel');// version-neutral since v3.2
 // calendar
 const c0=await p.evaluate(()=>({gems:S.gems,cal:S.ev.cal,badge:badgeCount(),ready:evGiftReady()}));
 check(c0.cal===0&&c0.ready,'a new player has gift 1 ready');
 await p.click('#winGift');await p.waitForTimeout(300);
 const c1=await p.evaluate(()=>({gems:S.gems,cal:S.ev.cal,calDay:S.ev.calDay,ready:evGiftReady(),dis:document.querySelector('#winGift').disabled,badge:badgeCount()}));
 check(c1.gems===c0.gems+100&&c1.cal===1&&c1.calDay===await p.evaluate(()=>today())&&!c1.ready&&c1.dis&&c1.badge===c0.badge-1,'gift 1 gives 100 gems, then the button waits for tomorrow');
 await p.evaluate(()=>openGift());check(await p.evaluate(()=>S.ev.cal)===1,'a second gift on the same day is refused');
 const g7=await p.evaluate(()=>{const n0=S.units.filter(u=>u.c===WIN_HOLLY).length;for(let i=0;i<6;i++){S.ev.calDay='2000-01-01';openGift()}
   return {cal:S.ev.cal,holly:S.units.filter(u=>u.c===WIN_HOLLY).length-n0,seen:!!S.seen[WIN_HOLLY],flakes:S.ev.flakes,u:S.units.find(u=>u.c===WIN_HOLLY)}});
 check(g7.cal===7&&g7.holly===1&&g7.seen&&g7.flakes===150,'gifts 2 to 7 open on later days; gift 5 gives 150 Snowflakes and gift 7 gives Holly Frostbell');
 check(g7.u&&Array.isArray(g7.u.g)&&g7.u.g.length===5&&TRMok(g7.u),'Holly arrives as a normal hero (5 stat grades, a trait)');
 function TRMok(u){return typeof u.t==='string'&&u.lv===1}
 const full=await p.evaluate(()=>{const st=S.storage;S.ev.calDay='2000-01-01';S.ev.cal=6;S.storage=S.units.length;openGift();const r={cal:S.ev.cal,modal:!document.querySelector('#modal').hidden};S.storage=st;closeModal();S.ev.cal=7;S.ev.calDay=today();return r});
 check(full.cal===6&&full.modal,'with full storage the Holly gift waits and the storage window opens');
 const all=await p.evaluate(()=>{for(let i=0;i<30;i++){S.ev.calDay='2000-01-01';openGift()}return {cal:S.ev.cal,ready:evGiftReady()}});
 check(all.cal===24&&!all.ready,'the calendar stops at 24 gifts');
 // Snowflakes: amounts and the daily cap
 const fl=await p.evaluate(()=>{S.ev.flakes=0;S.ev.today=0;const a=evAdd(3),b=evAdd(15),c=evAdd(1000),d=evAdd(5);return {a,b,c,d,f:S.ev.flakes,t:S.ev.today,cap:WIN_CAP}});
 check(fl.a===3&&fl.b===15&&fl.c===fl.cap-18&&fl.d===0&&fl.f===fl.cap,`Snowflakes stop at ${fl.cap} a day`);
 const nd=await p.evaluate(()=>{S.ev.day='2000-01-01';return evAdd(7)});check(nd===7,'the daily cap resets on a new day');
 // real battle: summon a team, let it fight, Snowflakes arrive from wave clears
 await p.evaluate(()=>{S.ev.today=0;S.ev.flakes=0;S.gems+=5000;S.speed=4;S.banner='std';showTab('summon')});
 await p.evaluate(()=>summon(10));await p.waitForTimeout(800);
 await p.evaluate(()=>{for(const u of teamUnits()){u.lv=50}startBattle();showTab('battle')});
 await p.waitForFunction(()=>S.ev.flakes>=6,null,{timeout:60000}).catch(()=>{});
 const bf=await p.evaluate(()=>({f:S.ev.flakes,w:S.st.waves,feed:feed.some(x=>x.k==='flake')}));
 check(bf.f>=6&&bf.f%3===0&&bf.feed,`real battles drop Snowflakes (${bf.f} after ${bf.w} waves) and show them in the loot feed`);
 check(await p.evaluate(()=>document.querySelector('#field').classList.contains('winter')&&getComputedStyle(document.querySelector('#field'),'::after').animationName==='hgsnow'),'snow falls on the battlefield');
 await p.screenshot({path:'winter_battle_desktop.png'});
 check(await p.evaluate(()=>{S.set.vfx=false;winterTheme();const off=!document.querySelector('#field').classList.contains('winter');S.set.vfx=true;winterTheme();return off}),'turning off battle effects also turns off the snow');
 // World Boss and Trial Tower hooks
 const hooks=await p.evaluate(()=>{S.ev.today=0;const f0=S.ev.flakes;startWB();B.t=WB_TIME;wbEnd(true);const f1=S.ev.flakes;startTrial(true);B.phase='clear';trialEnd(true);closeModal();return {wb:f1-f0,tr:S.ev.flakes-f1}});
 check(hooks.wb===25&&hooks.tr===10,`a World Boss run gives 25 and a new Trial Tower floor 10 Snowflakes (${hooks.wb}, ${hooks.tr})`);
 // winter banner
 await p.evaluate(()=>{S.banner='win';showTab('summon')});await p.waitForTimeout(300);
 const ban=await p.evaluate(()=>({tabs:document.querySelectorAll('#bantabs [data-b]').length,win:document.querySelector('[data-b="win"]').getAttribute('aria-pressed'),txt:document.querySelector('#banner').textContent,t:document.querySelector('#banT').textContent}));
 check(ban.tabs===4&&ban.win==='true'&&/Borealis/.test(ban.txt)&&/Holly/.test(ban.txt)&&/^Ends in \d+d/.test(ban.t),`the Winter banner tab shows both heroes and when it ends ("${ban.t}")`);
 await p.screenshot({path:'winter_banner_desktop.png'});
 const rate=await p.evaluate(()=>{const f={4:WIN_HOLLY,5:WIN_BOREALIS};let l=0,lh=0,m=0,mb=0,o=0;
   for(let i=0;i<6000;i++){const u=rollUnit(1,1,0,4,f);const r=CH[u.c].r;if(r===4){l++;if(u.c===WIN_HOLLY)lh++}else if(r===5){m++;if(u.c===WIN_BOREALIS)mb++}else if(CH[u.c].ev)o++}
   return {lh:lh/l,mb:mb/m,o}});
 check(rate.lh>.42&&rate.lh<.58&&rate.mb>.38&&rate.mb<.62&&rate.o===0,`rate up: ${(rate.lh*100).toFixed(0)}% of Legendaries are Holly, ${(rate.mb*100).toFixed(0)}% of Mythics are Borealis`);
 const real=await p.evaluate(async()=>{S.gems+=10000;const n0=S.st.summons;await summon(100);return {n:S.st.summons-n0,ok:S.units.every(u=>CH[u.c])}});
 check(real.n===100&&real.ok,'a x100 on the Winter banner works');
 const std=await p.evaluate(()=>{let n=0;for(let i=0;i<20000;i++){const u=rollUnit(1,50,0,4,null);if(CH[u.c].ev)n++}const ft=featured();return n+(CH[ft[4]].ev||CH[ft[5]].ev?1:0)});
 check(std===0,'the standard and Rate Up banners never give winter heroes');
 // shop (the team leaves the field first, so battles stop adding Snowflakes during the exact checks)
 await p.evaluate(()=>{S.team=[];startBattle();S.ev.flakes=7000;showTab('quests')});await p.click('#winShop');await p.waitForTimeout(300);
 await p.screenshot({path:'winter_shop_desktop.png'});
 const sh0=await p.evaluate(()=>({btn:document.querySelectorAll('#sheet [data-wsh]').length,n:S.units.filter(u=>u.c===WIN_BOREALIS).length}));
 await p.click('[data-wsh="borealis"]');await p.waitForTimeout(400);
 const sh1=await p.evaluate(()=>({f:S.ev.flakes,n:S.units.filter(u=>u.c===WIN_BOREALIS).length,b:S.ev.buy.borealis,dis:document.querySelector('[data-wsh="borealis"]').disabled}));
 check(sh0.btn===9&&sh1.f===1000&&sh1.n===sh0.n+1&&sh1.b===1&&sh1.dis,'the festival shop sells Borealis for 6,000 Snowflakes, once per festival');
 const sh2=await p.evaluate(()=>{const t=S.items.ticket||0;buyWinter('ticket');buyWinter('ticket');buyWinter('borealis');return {t:(S.items.ticket||0)-t,f:S.ev.flakes,b:S.ev.buy.borealis}});
 check(sh2.t===2&&sh2.f===700&&sh2.b===1,'tickets cost 150 each; a sold-out item cannot be bought again');
 const sh3=await p.evaluate(()=>{S.ev.flakes=100;const g=S.gems;buyWinter('gems');return S.gems===g&&S.ev.flakes===100});check(sh3,'not enough Snowflakes buys nothing');
 await p.evaluate(()=>closeModal());
 // new season: calendar and limits reset, Snowflakes kept
 const ns=await p.evaluate(()=>{S.ev.id='w2025';S.ev.flakes=321;evSync();return {id:S.ev.id,cal:S.ev.cal,buy:Object.keys(S.ev.buy).length,f:S.ev.flakes}});
 check(ns.id==='w2026'&&ns.cal===0&&ns.buy===0&&ns.f===321,'a new festival season resets the calendar and shop limits but keeps Snowflakes');
 // save safety: an old v3.0 save without the event field, and broken event data
 const old=await p.evaluate(()=>{const raw=JSON.parse(JSON.stringify(S));delete raw.ev;const n=raw.units.length;
   const s1=fix(merge(defaults(),JSON.parse(JSON.stringify(raw))));
   const r2=JSON.parse(JSON.stringify(raw));r2.ev={flakes:'lots',cal:99,buy:{borealis:7,nope:3},today:-5,id:5};const s2=fix(merge(defaults(),r2));
   const r3=JSON.parse(JSON.stringify(raw));r3.ev=[1,2];const s3=fix(merge(defaults(),r3));
   return {n,u1:s1.units.length,ev1:s1.ev,g:s1.gems===raw.gems&&s1.gold===raw.gold,ev2:s2.ev,ev3:s3.ev}});
 check(old.u1===old.n&&old.g&&old.ev1.flakes===0&&old.ev1.cal===0,`an old save without festival data keeps all ${old.n} heroes, gems and gold`);
 check(old.ev2.flakes===0&&old.ev2.cal===24&&old.ev2.buy.borealis===1&&!('nope' in old.ev2.buy)&&old.ev2.today===0&&old.ev2.id===''&&old.ev3.flakes===0&&old.ev3.buy,'broken festival data is cleaned up');
 // reload keeps everything
 const before=await p.evaluate(()=>{S.ev.flakes=555;S.ev.cal=3;save();return {u:S.units.length,ev:JSON.stringify(S.ev)}});
 await p.reload();await p.waitForTimeout(1500);
 const after=await p.evaluate(()=>({u:S.units.length,ev:JSON.stringify(S.ev)}));
 const E0=JSON.parse(before.ev),E1=JSON.parse(after.ev);// the team may win a wave right after reopening, so Snowflakes can only go up
 check(after.u===before.u&&E1.cal===E0.cal&&E1.id===E0.id&&E1.flakes>=E0.flakes&&E1.flakes<=E0.flakes+40&&JSON.stringify(E1.buy)===JSON.stringify(E0.buy),'heroes and festival progress survive reopening');
 // 2D art of the winter heroes (normal and evolved) has no broken values
 const art=await p.evaluate(()=>[WIN_HOLLY,WIN_BOREALIS].every(i=>[0,1].every(e=>{const s=heroSVG(i,e,1,1);return s.length>2000&&!/undefined|NaN/.test(s)}))&&!/undefined|NaN/.test(itemSVG('flake')));
 check(art,'2D art of both winter heroes (and evolved) and the Snowflake icon draw cleanly');
 // 3D: Holly with her hat
 const hid=await p.evaluate(()=>{closeModal();const u=S.units.find(u=>u.c===WIN_HOLLY);return u.id});
 await p.evaluate(id=>openUnit(id),hid);await p.click('#v3Btn');
 const m3=await p.waitForFunction(()=>{const w=document.querySelector('#v3wrap');return w&&w.dataset.mode==='3d'},null,{timeout:15000}).then(()=>true,()=>false);
 await p.waitForTimeout(1500);check(m3,'Holly builds in 3D');
 const el3=await p.$('#v3wrap');if(el3)await el3.screenshot({path:'winter_holly_3d.png'});
 await p.evaluate(()=>closeModal());
 // desktop panel screenshot
 await p.evaluate(()=>{S.ev.calDay='2000-01-01';showTab('quests')});await p.waitForTimeout(300);
 await (await p.$('#winterP')).screenshot({path:'winter_desktop.png'});
 await ctx.close();
 // ---------------- phone (iPhone 13), during the festival ----------------
 const P=await player(b,at(2026,11,24,20),{...devices['iPhone 13']});const pp=P.p;
 await pp.evaluate(()=>{S.ev.cal=6;S.ev.flakes=2400;showTab('quests')});await pp.waitForTimeout(400);
 let ov=await over(pp);check(ov<=1,`Festival panel fits an iPhone 13 screen (overflow ${ov}px)`);
 await (await pp.$('#winterP')).screenshot({path:'winter_phone.png'});
 await pp.evaluate(()=>{S.banner='win';showTab('summon')});await pp.waitForTimeout(400);ov=await over(pp);
 check(ov<=1,`Summon tab with 4 banners fits the phone (overflow ${ov}px)`);
 await pp.waitForTimeout(1600);
 const pt=await pp.evaluate(()=>({t:document.querySelector('#banT').textContent,on:[...document.querySelectorAll('#bantabs [aria-pressed="true"]')].map(b=>b.dataset.b)}));
 check(/^Ends in /.test(pt.t)&&pt.on.join()==='win',`only the Winter tab is selected and its timer keeps counting to the end ("${pt.t}")`);await pp.screenshot({path:'winter_banner_phone.png'});
 await pp.evaluate(()=>{showTab('quests');openWinterShop()});await pp.waitForTimeout(400);ov=await over(pp);
 check(ov<=1,`Festival shop fits the phone (overflow ${ov}px)`);await pp.screenshot({path:'winter_shop_phone.png'});
 await pp.evaluate(()=>{closeModal();showTab('battle')});await pp.waitForTimeout(300);ov=await over(pp);check(ov<=1,`Battle tab fits the phone (overflow ${ov}px)`);
 await P.ctx.close();
 // ---------------- after the festival (7 Jan 2027) and before it (30 Nov 2026) ----------------
 for(const [when,label] of [[at(2027,0,7,0),'7 January'],[at(2026,10,30,23),'30 November']]){
   const Q=await player(b,when);const q=Q.p;
   const r=await q.evaluate(()=>{S.ev.flakes=999;S.banner='win';showTab('summon');const tabs=document.querySelectorAll('#bantabs [data-b]').length,bn=S.banner;showTab('quests');
     return {on:winterOn(),tabs,bn,panel:!!document.querySelector('#winterP'),add:evAdd(50),f:S.ev.flakes,snow:document.querySelector('#field').classList.contains('winter'),gift:evGiftReady()}});
   check(!r.on&&r.tabs===3&&r.bn==='std'&&!r.panel&&r.add===0&&r.f===999&&!r.snow&&!r.gift,`on ${label} the festival is off: no panel, no Winter banner, no snow, no Snowflakes (and saved ones are kept)`);
   await Q.ctx.close();
 }
 // the last festival day still counts
 const L=await player(b,at(2027,0,6,23));check(await L.p.evaluate(()=>winterOn()&&winterSeason()==='w2026'),'6 January is still part of the 2026 festival');await L.ctx.close();
 // CrazyGames build has the festival and no links to other versions in it
 const cg=fs.readFileSync('../dist/crazygames/index.html','utf8');check(cg.includes('function winterHTML')&&!/klavsgs\.github\.io[^'"]*winter/i.test(cg),'CrazyGames build has the Winter Festival');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL winter: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
