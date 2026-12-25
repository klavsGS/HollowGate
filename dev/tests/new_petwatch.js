// v7.2 Pet Watch: the Defense hint counts the companion (recpower.js tdPlan(..., pet), tdBuyer, tdPlanPet), and a tap on the
// 2D companion by the base shows its trick timer and its tally for the match (tdui.js tdPetTap/tdPetTimer).
// Checks: version and code; tdPlan without a pet is unchanged; the passive aura scales the fielded damage exactly; the cash
// pet adds wave-bonus cash; pets with nothing the hint counts change nothing; seeded placement-AI matches with a companion
// against the hint (same tolerance as v6.0, and on the safe side); the lobby line and hint; the tap (timer, waiting, tally,
// ring, units still selectable, armed placing untouched); ward soaks counted; save unchanged and reload; patch notes;
// iPhone 13 fit with screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8877;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seed=()=>{S.welcomed=true;S.patch=PATCH;closeModal();S.set.cut=false;S.gems=5000;S.set.td3d=false;const ids=[];
  for(const role of ['striker','ranger','mage','vanguard','support']){const cid=CH.findIndex(c=>c.r===3&&c.role===role&&!c.ev&&!c.td);const u=mkUnit(cid>=0?cid:0,S.uid++);u.g=[4,4,4,4,4];u.t=TR[0].k;u.m=null;u.lv=20;S.units.push(u);ids.push(u.id)}
  S.td.loadout=ids;S.team=ids.slice(0,4);S.td.wins=[1,1,1,1,1];
  S.pet.own={wyrm:3,beetle:2,sprite:1,owl:2,otter:1,magpie:2,moss:4,ember:1,frost:1,shell:2};S.pet.act='wyrm';S.pet.free=1;S.st.petSeen=1;save();showTab('defense')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const SEED=`const R0=Math.random;let s=4242;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};`;
// a match with a placed unit, waiting between waves (no monsters yet)
const STAGE=`if(T)tdEnd(true);closeModal();showTab('defense');tdStartMatch(0);T.cash=99999;T.autoNext=false;T.betweenT=Infinity;
  let tw=null;for(let x=40;x<920&&!tw;x+=30)for(let y=40;y<560&&!tw;y+=30)if(!tdCanPlace(T,x,y)){const r=tdPlace(T,1,x,y);if(r&&r.id)tw=r}tdSel=null;tdRender(0);`;
const tapPet=`(()=>{const sp=tdPetSpot();if(!sp)return null;const el=$('#tdToast');el.classList.remove('on');tdClick(sp[0],sp[1]-10);return {sp,on:el.classList.contains('on'),t:el.textContent,sel:tdSel,taps:T.pet.taps||0}})()`;

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version and code ----------------
 let r=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.WATCH72,old:['HOLLOWGATE','TOWERUP','HATCH44','GUARD69','BOUNTY71','READY60'].every(k=>CODES[k])}));
 if(r.v==='v7.2')check(r.pn==='Pet Watch'&&r.go&&r.go[0]&&r.go[1]==='defense','patch v7.2 "Pet Watch" set, the button opens Defense');
 else check(/^v\d+\.\d+/.test(r.v)&&r.pn&&r.go&&r.go[0]&&r.go[1],`a later version is set (${r.v}); the v7.2 patch-notes checks run only while v7.2 is current`);
 check(r.code&&r.code.gems===100&&r.code.tokens===150&&Object.keys(r.code).length===2&&r.old,'code WATCH72 is modest (100 gems, 150 tokens) and older codes are kept');
 // ---------------- the hint counts the companion ----------------
 r=await p.evaluate(()=>{const lo=tdLoadout(),o={};const J=x=>JSON.stringify(x);
   o.same=J(tdPlan(lo,1,0,[],60))===J(tdPlan(lo,1,0,[],60,null))&&J(tdPlan(lo,4,0,[],60))===J(tdPlan(lo,4,0,[],60,undefined));
   const none=tdPlan(lo,2,0,[],60),em=tdPlan(lo,2,0,[],60,tdPetNew({k:'ember',lv:1}));
   o.emR=em.rows.map((x,i)=>x.have/none.rows[i].have);o.emPet=em.pet&&!none.pet;
   const shell=tdPetNew({k:'shell',lv:2});o.shellNothing=!shell.a.d&&!shell.a.cr&&!shell.a.cdm&&!shell.a.s&&!shell.cash;
   o.shell=J(tdPlan(lo,2,0,[],60,shell).rows)===J(none.rows);
   const mg=tdPetNew({k:'magpie',lv:2}),mp=tdPlan(lo,2,0,[],60,mg);o.mgCash=mg.cash;o.mgA=mg.a.d+mg.a.cr+mg.a.s+mg.a.cdm;
   o.mg1=mp.rows[0].have===none.rows[0].have;o.mgMore=mp.rows.every((x,i)=>x.have>=none.rows[i].have-1e-9)&&mp.rows.some((x,i)=>x.have>none.rows[i].have);
   const wy=tdPetNew({k:'wyrm',lv:3});o.wy=['d','cr','cdm','s'].map(k=>wy.a[k]);
   o.wyMore=[0,1,2,3,4].every(mi=>{const a=tdPlan(lo,mi,0,[],60),b2=tdPlan(lo,mi,0,[],60,wy);return b2.reach>=a.reach&&b2.rows.every((x,i)=>x.have>=a.rows[i].have-1e-9)});
   o.wyUp=[0,1,2,3,4].some(mi=>{const a=tdPlan(lo,mi,0,[],60),b2=tdPlan(lo,mi,0,[],60,wy);return b2.rows.some((x,i)=>x.have>a.rows[i].have*1.001)});
   o.lim=[0,1,2,3,4].every(mi=>{const a=tdPlan(lo,mi,0,[],60),b2=tdPlan(lo,mi,0,[],60,wy);return b2.rows.every((x,i)=>x.have<=a.rows[i].have*1.25)});
   o.pp=tdPlanPet();o.ppk=o.pp&&o.pp.k;o.pplv=o.pp&&o.pp.lv;S.pet.act='';o.ppNone=tdPlanPet()===null;S.pet.act='wyrm';
   o.norand=!/random/.test(tdPlan.toString()+tdBuyer.toString()+tdPlanPet.toString());
   return o});
 check(r.same,'without a companion the hint is exactly as before (no pet, null, undefined)');
 check(r.emPet&&r.emR.every(x=>Math.abs(x-1.015)<1e-6),'Ember Pup (+1.5% damage in Defense) scales the fielded damage by exactly 1.015 at every wave');
 check(r.shellNothing&&r.shell,'a pet with nothing the hint counts (Pebbleshell: mends only) leaves it unchanged');
 check(r.mgCash>0&&r.mgA===0&&r.mg1&&r.mgMore,`a cash pet (Coinbeak, +${r.mgCash}% wave bonus) adds damage from wave 2 on, through cash`);
 check(r.wyMore&&r.wyUp,'Sunwyrm (aura '+r.wy.join('/')+') never lowers the hint and raises it somewhere');
 check(r.lim,'and modestly: never more than +25% damage fielded');
 check(r.ppk==='wyrm'&&r.pplv===3&&r.ppNone,'tdPlanPet() is the active companion at its level, null without one');
 check(r.norand,'the hint uses no Math.random');
 // ---------------- seeded placement-AI matches with a companion ----------------
 const KS=[[0,.06,'wyrm'],[1,.08,'wyrm'],[2,.15,'magpie'],[0,.1,'ember']];
 r=await p.evaluate('(()=>{'+SEED+`const AI=(T0,SP)=>{for(let g=0;g<6;g++){let best=null;
     T0.slots.forEach((sl,si)=>{if(sl.kind!=='hero'||tdCount(T0,si)>=sl.limit||sl.cost>T0.cash)return;const R=TD_ROLE[sl.role].range;let bs=null;for(const q of SP){if(T0.towers.some(t=>Math.hypot(t.x-q.x,t.y-q.y)<36))continue;if(!bs||q.c[R]>bs.c[R])bs=q}
       if(bs){const v=bs.c[R]*sl.base.d/sl.base.sp/sl.cost;if(!best||v>best.v)best={si,q:bs,v}}});
     if(best){tdPlace(T0,best.si,best.q.x,best.q.y);continue}if(!tdAutoUpgrade(T0))return}};
   const spots=mi=>{const m=TD_MAPS[mi],P=tdPath(m),T0={m,towers:[]},pts=[],out=[];for(let d=0;d<=P.total;d+=10)pts.push(tdPos(P,d));
     for(let x=30;x<=930;x+=20)for(let y=30;y<=570;y+=20)if(!tdCanPlace(T0,x,y)){const c={};for(const R of [88,100,130,140,185])c[R]=pts.filter(q=>Math.hypot(q[0]-x,q[1]-y)<=R*1.05).length;out.push({x,y,c})}return out};
   const lo=tdLoadout(),out=[],KS=${JSON.stringify(KS)};
   for(const [mi,k,pk] of KS){const SP=spots(mi),pet={k:pk,lv:3};const T0=tdNew(mi,lo,{mods:['nobank'],pet});for(const sl of T0.slots)if(sl.kind==='hero')sl.base.d*=k;T0.phase='between';T0.betweenT=1;let acc=0,n=0;
     while((T0.phase==='wave'||T0.phase==='between')&&n<200000){tdStep(T0,.1);n++;acc+=.1;if(acc>=.5){acc=0;AI(T0,SP);T0.ev.length=0}}
     const keep=tdBase;tdBase=u=>{const b=keep(u);b.d*=k;return b};const P=tdPlan(lo,mi,0,['nobank'],60,tdPetNew(pet)),P0=tdPlan(lo,mi,0,['nobank']);tdBase=keep;
     out.push({mi,k,pk,real:T0.wavesDone,pred:P.reach,pred0:P0.reach,n:P.waves})}
   Math.random=R0;return out})()`);
 for(const x of r)check(Math.abs(x.real-x.pred)<=Math.max(3,Math.round(x.n*.2))||(x.real>=x.n&&x.pred>=x.n-2),`map ${x.mi} at ${x.k}x with ${x.pk}: the AI held ${x.real} waves, the hint said ${x.pred} (${x.pred0} without the pet; of ${x.n})`);
 check(r.every(x=>x.pred>=x.pred0),'the companion never lowers the predicted reach');
 // ---------------- the lobby ----------------
 const before=await p.evaluate(()=>JSON.stringify(Object.keys(S).sort()));
 r=await p.evaluate(()=>{showTab('defense');tdSelMap=2;S.td.sel={diff:0,mods:[]};renderDefense();const a=document.querySelector('#tdPetIntel').textContent,h=document.querySelector('#tdRecIntel').textContent;
   S.pet.act='magpie';renderDefense();const m=document.querySelector('#tdPetIntel').textContent;S.pet.act='shell';renderDefense();const sh=document.querySelector('#tdPetIntel').textContent;S.pet.act='wyrm';renderDefense();
   return {a,h,m,sh}});
 check(/counts its help to your units/.test(r.a)&&/tricks are extra/.test(r.a)&&!/leaves it out/.test(r.a),'the lobby says the hint counts the companion ('+r.a.replace(/\s+/g,' ').slice(-70)+')');
 check(/counts its wave cash/.test(r.m)&&/leaves it out: its mends/.test(r.sh),'cash pets and mend-only pets are described right');
 check(r.h&&!/undefined|NaN/.test(r.h),'the hint line renders with a companion');
 await p.evaluate(()=>document.querySelector('#tdPetIntel').scrollIntoView({block:'center'}));await p.screenshot({path:shot('petwatch_lobby_desk.png')});
 // ---------------- the tap ----------------
 await p.evaluate(STAGE);
 r=await p.evaluate(tapPet);
 check(r&&r.on&&r.t.includes('Sunwyrm')&&/once monsters are on the map/.test(r.t)&&r.taps===1&&r.sel===null,'a tap on the companion between waves shows its timer waiting for monsters ('+(r&&r.t)+')');
 check(/This match: /.test(r.t)===false&&/damage/.test(r.t),'before any trick it shows the passive');
 r=await p.evaluate(()=>{T.q=[];tdStartWave(T);T.q=[];const m=tdSpawn(T,'tank',5);m.d=80;m.stun=T.t+30;tdStep(T,.01);T.pet.tt=4.25;return 0});
 r=await p.evaluate(tapPet);
 check(r.on&&/Sun Breath in 4\.[0-3] s/.test(r.t)&&!/once monsters/.test(r.t),'with monsters on the map it shows the seconds to the next trick ('+r.t+')');
 r=await p.evaluate(()=>{const fx=tdFx.filter(f=>f.t==='ring'&&f.r===26).length;return fx});
 check(r>=1,'the tap rings the companion');
 r=await p.evaluate(async()=>{T.pet.tt=.05;for(let i=0;i<40&&!T.pet.tn;i++){if(!T.en.some(e=>e.alive)){const m=tdSpawn(T,'tank',5);m.d=80}T.hp=T.maxHp;await new Promise(r=>setTimeout(r,100))}return T.pet.tn});
 check(r>=1,'the trick fires in the match');
 r=await p.evaluate(tapPet);
 check(r.on&&/This match: \d+ tricks?/.test(r.t),'after a trick the tap shows the tally ('+r.t+')');
 await p.waitForTimeout(150);await p.screenshot({path:shot('petwatch_tap_desk.png')});
 // units are still selectable, and an armed slot still places
 r=await p.evaluate(()=>{const tw=T.towers[0];tdClick(tw.x,tw.y-4);const a=tdSel===tw;tdSel=null;const sp=tdPetSpot(),n=T.towers.length,t0=T.pet.taps;tdArm=1;tdClick(sp[0],sp[1]-10);const o={a,armedTap:T.pet.taps===t0,arm:tdArm};tdArm=-1;return o});
 check(r.a,'a tap on a unit still selects it');
 check(r.armedTap,'with a unit armed a tap goes to placing, not the companion');
 // ward soaks are counted
 r=await p.evaluate(()=>{if(T.phase!=='wave'){tdStartWave(T);T.q=[]}T.hp=T.maxHp;T.pet.ward=5;T.pet.soaked=0;const e=tdSpawn(T,'normal',5);const P=tdPath(T.m);e.d=P.total+1;const hp=T.hp;tdStep(T,.05);return {s:T.pet.soaked,w:T.pet.ward}});
 check(r.s>0&&r.s+r.w===5,'leaks the ward blocks are counted ('+r.s+')');
 r=await p.evaluate(tapPet);
 check(/HP warded/.test(r.t),'and the tap shows them ('+r.t+')');
 r=await p.evaluate(()=>{const keep=T.pet;T.pet=null;const sp=tdPetSpotC;let err=null;try{tdClick(sp?sp[0]:900,sp?sp[1]-10:500)}catch(e){err=e.message}T.pet=keep;return err});
 check(r===null,'no companion: a tap there does nothing and throws nothing');
 // 3D map: the 2D tap still works on top
 await p.evaluate(()=>setTd3d(true));
 const on3=await p.waitForFunction(()=>{const s=td3Stats();return s&&s.active&&s.pet&&s.pet.on},null,{timeout:20000}).then(()=>true,()=>false);
 check(on3,'the 3D map shows the companion');
 if(on3){r=await p.evaluate(tapPet);check(r&&r.on&&r.t.includes('Sunwyrm'),'on the 3D map the tap shows the timer too');await p.waitForTimeout(200);await p.screenshot({path:shot('petwatch_tap_3d.png')})}
 await p.evaluate(()=>setTd3d(false));
 // save unchanged
 r=await p.evaluate(()=>{tdEnd(true);closeModal();save();return JSON.stringify(Object.keys(S).sort())});
 check(r===before,'no new save fields');
 await p.reload();await p.waitForTimeout(1500);
 r=await p.evaluate(()=>({own:JSON.stringify(S.pet.own),act:S.pet.act,lo:S.td.loadout.length}));
 check(r.act==='wyrm'&&r.own.includes('"wyrm":3')&&r.lo===5,'after a reload the pets and the loadout are kept');
 if((await p.evaluate(()=>PATCH))==='v7.2'){
   r=await p.evaluate(()=>{closeModal();S.patch='v7.1';patchNotes(true);const t=$('#modal').textContent;$('#pnGo').click();return {t,tab,modal:$('#modal').hidden}});
   check(r.t.includes('Pet Watch')&&r.t.includes('WATCH72')&&r.tab==='defense'&&r.modal,'patch notes show v7.2 and the button opens Defense');
 }
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{showTab('defense');tdSelMap=0;renderDefense()});await p.waitForTimeout(300);
 check(await over(p)<=0,'iPhone 13: the lobby fits ('+(await over(p))+'px over)');
 r=await p.evaluate(()=>{const e=document.querySelector('#tdPetIntel');e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth+.5});
 check(r,'iPhone 13: the companion line fits');
 await p.screenshot({path:shot('petwatch_lobby_phone.png')});
 await p.evaluate(STAGE);await p.evaluate(()=>{tdStartWave(T);T.q=[];const m=tdSpawn(T,'tank',5);m.d=80;T.pet.tn=2;T.pet.mended=2;T.pet.cashP=340});
 r=await p.evaluate(tapPet);
 check(r&&r.on,'iPhone 13: the tap shows the timer');
 await p.waitForTimeout(250);
 r=await p.evaluate(()=>{const q=$('#tdToast').getBoundingClientRect();return {l:q.left,r:q.right,w:innerWidth}});
 check(r.l>=0&&r.r<=r.w+.5,'iPhone 13: the timer note fits ('+Math.round(r.l)+'..'+Math.round(r.r)+' of '+r.w+')');
 check(await over(p)<=0,'iPhone 13: the match fits ('+(await over(p))+'px over)');
 await p.screenshot({path:shot('petwatch_tap_phone.png')});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.evaluate(()=>{setTd3d(true)});await p.evaluate(STAGE);await p.waitForTimeout(800);
 r=await p.evaluate(tapPet);
 check(r&&r.on,'CDN blocked: the tap works on the 2D map');
 await p.evaluate(()=>setTd3d(false));
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:5,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1,2],uid:3,welcomed:true,patch:'v7.1',
     reach:{0:6},stage:6,wave:3,items:{dice:4,egg:2},pet:{own:{shell:4,ember:1,wyrm:2},act:'wyrm',hatched:5,pity:3,day:'',bought:0,free:1},td:{loadout:[1,2],tokens:77,wins:[1,0,0,0,0]},bxb:['s1a'],set:{b3d:false,p3d:true}};
   p=await open(ctx,U+'/site/','new',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   r=await p.evaluate(()=>{closeModal();showTab('defense');renderDefense();const h=!!document.querySelector('#tdRecIntel');tdStartMatch(0);const o={h,pet:T&&T.pet&&T.pet.k};tdEnd(true);closeModal();save();return Object.assign(o,{own:JSON.stringify(S.pet.own),tok:S.td.tokens,bxb:JSON.stringify(S.bxb)})});
   check(r.h&&r.pet==='wyrm'&&r.own==='{"shell":4,"ember":1,"wyrm":2}'&&r.tok>=77&&r.bxb==='["s1a"]','an old save opens on the new release with its hint and companion');
   const n0=errs.length;await p.goto(U+'/prev/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>{closeModal();S.gold+=10;const o={own:JSON.stringify(S.pet.own),act:S.pet.act,tok:S.td.tokens};save();return o});
   check(errs.length===n0&&r2.own==='{"shell":4,"ember":1,"wyrm":2}'&&r2.act==='wyrm','the previous release opens it without errors, pets kept');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r3=await p.evaluate(()=>({own:JSON.stringify(S.pet.own),act:S.pet.act,gold:S.gold,h:S.pet.hatched,dice:S.items.dice,egg:S.items.egg,u:S.units.length,tok:S.td.tokens,bxb:JSON.stringify(S.bxb)}));
   check(r3.own==='{"shell":4,"ember":1,"wyrm":2}'&&r3.act==='wyrm'&&r3.gold>=1009&&r3.h===5&&r3.dice>=4&&r3.egg===2&&r3.u===2&&r3.tok===r2.tok&&r3.bxb==='["s1a"]','back on the new release every pet, item, token, bounty and the gold are kept');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate(STAGE);r=await p.evaluate(tapPet);
 check(r&&r.on,'Claude-link build: the tap shows the timer');
 await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('function tdPetTap')&&clH.includes('WATCH72'),'Claude-link complete document has Pet Watch');
 check(cg.includes('function tdPetTap')&&cg.includes('WATCH72'),'CrazyGames build has Pet Watch');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
