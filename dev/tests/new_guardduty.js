// v6.9 Guard Duty: the companion helps in Tower Defense (td.js tdPetNew/tdPetDo, tdui.js tdPetIntel/tdPetDraw/tdPetFx).
// Checks: version and code; the passive for every pet (half the battle bonus, cash, mend); every trick's effect on a real
// match object (blast, stun, haste, crit, heal once a wave, the ward, Sudden Death); the trick timer (8 s, only while
// monsters are on the map, then cd); a seeded placement-AI match: without a companion exactly as before, TD_EASE
// unchanged, with one a little better but not a lot; the Defense hint unchanged by the companion; the lobby line and the
// match panel; a trick on the 2D map and the 3D cheer; no companion; save unchanged; patch notes; iPhone 13 fit with
// screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const THREE_JS=fs.readFileSync(path.join(__dirname,'vendor','three-r128.min.js'));
const CDN=/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/;
fs.mkdirSync('shots',{recursive:true});const shot=f=>'shots/'+f;
const wrap=c=>'<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+c+'</body></html>';
const PORT=8876;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/prev/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('prev/site/index.html'))}
  if(u==='/claude/'){r.writeHead(200,{'content-type':'text/html'});return r.end(wrap(fs.readFileSync('hollowgate_v3.html','utf8')))}
  if(u==='/site/'||u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync('site/index.html'))}
  const f='site'+u;if(fs.existsSync(f)){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()});
const seed=()=>{S.welcomed=true;S.patch=PATCH;closeModal();S.set.cut=false;S.gems=5000;S.set.td3d=false;const ids=[];
  for(const role of ['striker','ranger','mage','vanguard','support']){const cid=CH.findIndex(c=>c.r===3&&c.role===role&&!c.ev&&!c.td);const u=mkUnit(cid>=0?cid:0,S.uid++);u.g=[4,4,4,4,4];u.t=TR[0].k;u.m=null;u.lv=20;S.units.push(u);ids.push(u.id)}
  S.td.loadout=ids;S.team=ids.slice(0,4);S.td.wins=[1,1,1,1,1];
  S.pet.own={wyrm:3,beetle:2,sprite:1,owl:2,otter:1,magpie:2,moss:4,ember:1,frost:1};S.pet.act='wyrm';S.pet.free=1;S.st.petSeen=1;save();showTab('defense')};
async function open(ctx,url,label,o){o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));
  if(o.init)await p.addInitScript(o.init);
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.route(CDN,r=>o.cdn==='block'?r.abort():r.fulfill({status:200,contentType:'application/javascript',body:THREE_JS}));
  await p.goto(url);await p.waitForTimeout(1200);
  if(!o.keep)await p.evaluate(seed);return p}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const SEED=`const R0=Math.random;let s=4242;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};`;
// a match with a monster on the map and a placed unit, the trick due now
const STAGE=`if(T)tdEnd(true);closeModal();showTab('defense');tdStartMatch(0);T.cash=99999;const P=tdPath(T.m);
  let tw=null;for(let x=40;x<920&&!tw;x+=30)for(let y=40;y<560&&!tw;y+=30)if(!tdCanPlace(T,x,y)){const r=tdPlace(T,1,x,y);if(r&&r.id)tw=r}
  tdStartWave(T);T.q=[];`;
// the trick fires on the 2D map (P.shown counts what tdPetFx drew)
const waitShown=(p,ms)=>p.waitForFunction(()=>{if(!T||!T.pet)return false;if(T.phase==='wave'&&T.pet.tt>.3)T.pet.tt=.3;if(T.phase==='between')tdStartWave(T);if(!T.en.some(e=>e.alive)){const m=tdSpawn(T,'tank',5);m.d=80}T.hp=T.maxHp;return (T.pet.shown||0)>0},null,{timeout:ms||15000,polling:100}).then(()=>true,()=>false);

(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const U='http://127.0.0.1:'+PORT;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 let ctx=await b.newContext({viewport:{width:1280,height:900}});let p=await open(ctx,U+'/site/','site');
 // ---------------- version and code ----------------
 let r=await p.evaluate(()=>({v:PATCH,pn:PATCH_NAME,go:PATCH_GO,code:CODES.GUARD69,old:['HOLLOWGATE','TOWERUP','HATCH44','LITTLE68','CHARGE67','READY60'].every(k=>CODES[k])}));
 if(r.v==='v6.9')check(r.pn==='Guard Duty'&&r.go&&r.go[0]&&r.go[1]==='defense','patch v6.9 "Guard Duty" set, the button opens Defense');
 else check(/^v\d+\.\d+/.test(r.v)&&r.pn&&r.go&&r.go[0]&&r.go[1],`a later version is set (${r.v}); the v6.9 patch-notes checks run only while v6.9 is current`);
 check(r.code&&r.code.gems===100&&r.code.tokens===150&&Object.keys(r.code).length===2&&r.old,'code GUARD69 is modest (100 gems, 150 tokens) and older codes are kept');
 // ---------------- the passive for every pet ----------------
 r=await p.evaluate(()=>{const o={bad:[],n:PETS.length};
   for(const pt of PETS)for(const lv of [1,5,PET_MAX]){const P=tdPetNew({k:pt.k,lv}),b=petBonus(pt.k,lv);if(!P){o.bad.push(pt.k+' null');continue}
     const near=(a,x)=>Math.abs(a-x)<1.1e-3;
     if(!near(P.a.d,(b.dmg||0)/2)||!near(P.a.cr,(b.cr||0)/2)||!near(P.a.cdm,(b.cdm||0)/2)||!near(P.a.s,(b.haste||0)/2)||!near(P.a.boss,(b.boss||0)/2))o.bad.push(pt.k+' aura');
     if(!near(P.cash,(b.gold||0)/2+(b.gem||0)/2+(b.drop||0)))o.bad.push(pt.k+' cash');
     if(P.mend!==(b.fort||b.regen?2:0))o.bad.push(pt.k+' mend');
     if(P.tr!==(PET_TRICK[pt.k]||null))o.bad.push(pt.k+' trick');
     if(!tdPetPassive(P)&&!P.tr)o.bad.push(pt.k+' nothing');}
   o.none=tdPetNew(null)===null&&tdPetNew({k:'nope',lv:3})===null&&tdPetNew(undefined)===null;
   o.clamp=tdPetNew({k:'wyrm',lv:99}).lv===PET_MAX&&tdPetNew({k:'wyrm',lv:-3}).lv===1;
   o.desc=['ember','moss','magpie','wyrm','ray'].map(k=>k+': '+tdPetPassive(tdPetNew({k,lv:1})));
   o.norand=!/random/.test(tdPetNew.toString()+tdPetDo.toString()+tdPetTick.toString()+tdPetMend.toString());
   o.helps=PETS.every(pt=>{const P=tdPetNew({k:pt.k,lv:1});return P.tr||P.cash||P.mend||P.a.d||P.a.cr||P.a.s||P.a.cdm||P.a.boss});
   return o});
 console.log('  passives: '+r.desc.join(' ; '));
 check(!r.bad.length,`every pet (${r.n}) gives half its battle bonus in Defense, gold/gem/drop as wave cash, HP pets a mend, the same trick (${r.bad.slice(0,4).join(', ')})`);
 check(r.helps,'every pet helps in some way in Defense');
 check(r.none&&r.clamp,'no companion or an unknown pet gives no Defense pet; levels are clamped');
 check(r.norand,'the Defense pet code uses no randomness');
 // ---------------- each effect on a real match object ----------------
 r=await p.evaluate(()=>{const lo=tdLoadout(),o={};const put=T0=>{for(let x=40;x<920;x+=30)for(let y=40;y<560;y+=30)if(!tdCanPlace(T0,x,y)){const t=tdPlace(T0,1,x,y);if(t&&t.id)return t}return null};
   const mk=(k,lv,mods)=>{const T0=tdNew(0,lo,{pet:{k,lv},mods});T0.cash=1e6;const tw=put(T0);tdStartWave(T0);T0.q=[];const a=tdSpawn(T0,'tank',8),c=tdSpawn(T0,'normal',8);a.d=300;c.d=500;const P=tdPath(T0.m);for(const e of [a,c]){const q=tdPos(P,e.d);e.x=q[0];e.y=q[1]}return {T0,tw,a,c}};
   // aura: the companion's half reaches placed units
   {const {T0,tw}=mk('wyrm',1),n=tdNew(0,lo,{});n.cash=1e6;const tw2=put(n);o.aura=+(tw.au.d-tw2.au.d).toFixed(3);o.dmgUp=tdStats(T0,tw).dmg/tdStats(n,tw2).dmg}
   // blast (Sun Breath): every monster on the map
   {const {T0,a,c}=mk('wyrm',1);const h=[a.hp,c.hp];tdPetDo(T0);o.blast=[h[0]-a.hp,h[1]-c.hp].map(v=>Math.round(v));o.blastEv=T0.ev.some(x=>x.k==='pet'&&x.nm==='Sun Breath'&&x.hit&&x.hit.length===2)}
   // stun (Rune Owl): the monster nearest the base, boss 40%
   {const {T0,a,c}=mk('owl',1);tdPetDo(T0);o.stun=[+(a.stun-T0.t).toFixed(2),+(c.stun-T0.t).toFixed(2)];
    const B2=mk('owl',1),bo=tdSpawn(B2.T0,'boss',8);bo.d=900;bo.x=bo.y=200;tdPetDo(B2.T0);o.bstun=+(bo.stun-B2.T0.t).toFixed(2)}
   // haste and crit (Aurora Fox)
   {const {T0,tw}=mk('fox',1),r0=tdStats(T0,tw).rate,c0=tdStats(T0,tw).cr;tdPetDo(T0);const r1=tdStats(T0,tw).rate,c1=tdStats(T0,tw).cr;T0.t+=4.01;o.haste=[+(r0/r1).toFixed(3),+(c1-c0).toFixed(2),+(tdStats(T0,tw).rate/r0).toFixed(3)]}
   // heal (Gem Sprite): repairs ceil(5/2)=3 HP, once a wave
   {const {T0}=mk('sprite',1);T0.hp=50;tdPetDo(T0);const h1=T0.hp;tdPetDo(T0);const h2=T0.hp;T0.wave++;tdPetDo(T0);o.heal=[h1,h2,T0.hp];
    const F=mk('sprite',1);tdPetDo(F.T0);o.healFull=F.T0.hp===F.T0.maxHp}
   // shield (Bastion Beetle Lv2): a ward of round(8.7)=9 that soaks leaks
   {const {T0,a}=mk('beetle',2);tdPetDo(T0);o.ward=T0.pet.ward;tdPetDo(T0);o.wardNoStack=T0.pet.ward;a.d=tdPath(T0.m).total-1;a.leak=5;T0.hp=100;tdStep(T0,.05);o.soak=[T0.hp,T0.pet.ward,T0.leaks];
    const L=T0.en.find(e=>e.alive);if(L){L.d=tdPath(T0.m).total-1;L.leak=7;tdStep(T0,.05)}o.soak2=[T0.hp,T0.pet.ward]}
   // Sudden Death: no ward, no heal, no mend
   {const {T0}=mk('beetle',2,['sudden']);tdPetDo(T0);const S2=mk('sprite',1,['sudden']);S2.T0.hp=.5;tdPetDo(S2.T0);o.sudden=[T0.pet.ward,S2.T0.hp]}
   // the wave bonus (Coinbeak) and the mend (Mossbun) after wave 4
   {const T0=tdNew(0,lo,{pet:{k:'magpie',lv:1}});const n=tdNew(0,lo,{});for(const X of [T0,n]){X.wave=3;X.phase='wave';X.q=[];X.en=[];const c0=X.cash;tdWaveDone(X);X.gain=X.cash-c0}o.cash=[T0.gain,n.gain,T0.pet.cashP]}
   {const T0=tdNew(0,lo,{pet:{k:'moss',lv:1}});T0.hp=90;for(const w of [3,4,5]){T0.wave=w;T0.phase='wave';T0.q=[];T0.en=[];tdWaveDone(T0);if(w===3)o.m3=T0.hp;if(w===4)o.m4=T0.hp}o.m5=T0.hp}
   return o});
 check(r.aura===3.5&&r.dmgUp>1.03&&r.dmgUp<1.04,`Sunwyrm Lv1 gives every unit +3.5% damage (half of 7%): x${r.dmgUp.toFixed(4)}`);
 check(r.blast[0]>0&&r.blast[1]>0&&r.blastEv,`Sun Breath hits every monster on the map (${r.blast.join(', ')})`);
 check(r.stun[1]===1&&r.stun[0]<=0&&r.bstun===.4,`Rune Flash stuns the monster nearest the base for 1 s (bosses 0.4 s): ${r.stun.join(', ')} / ${r.bstun}`);
 check(r.haste[0]===1.15&&r.haste[1]===8&&r.haste[2]===1,`Aurora Dance: +15% attack speed and +8% crit for 4 s, then back (${r.haste.join(', ')})`);
 check(r.heal[0]===53&&r.heal[1]===53&&r.heal[2]===56&&r.healFull,`Prism Glow repairs the base 3 HP once a wave (${r.heal.join(' → ')}), nothing at full HP`);
 check(r.ward===9&&r.wardNoStack===9&&r.soak[0]===100&&r.soak[1]===4&&r.soak[2]===1&&r.soak2[0]===97&&r.soak2[1]===0,`Shell Up: a ward of 9 that soaks leaks and does not stack (${r.soak.join(',')} then ${r.soak2.join(',')})`);
 check(r.sudden[0]===0&&r.sudden[1]===.5,'Sudden Death: no ward and no repairs');
 check(r.cash[0]>r.cash[1]&&r.cash[2]===r.cash[0]-r.cash[1]&&r.cash[2]===Math.round((90+3*22)*.09),`Coinbeak adds 9% to the wave bonus (half its 12% gold plus its 3% drop) (+$${r.cash[2]})`);
 check(r.m3===90&&r.m4===92&&r.m5===92,`Mossbun mends the base 2 HP after every 4th wave (${r.m3} → ${r.m4} → ${r.m5})`);
 // ---------------- the trick timer ----------------
 r=await p.evaluate(()=>{const lo=tdLoadout(),T0=tdNew(0,lo,{pet:{k:'wyrm',lv:1}}),o={};T0.cash=1e6;
   T0.phase='between';T0.betweenT=99;for(let i=0;i<200;i++)tdStep(T0,.05);o.idle=+T0.pet.tt.toFixed(2);
   tdStartWave(T0);T0.q=[];const e=tdSpawn(T0,'elite',30);e.max=e.hp=1e12;e.spd=1;e.d=200;
   let t=0,first=0,second=0;for(let i=0;i<1000&&!second;i++){tdStep(T0,.05);t+=.05;if(T0.pet.tn===1&&!first)first=+t.toFixed(2);if(T0.pet.tn===2)second=+t.toFixed(2)}
   o.first=first;o.second=second;o.cd=PET_TRICK.wyrm.cd;return o});
 check(r.idle===8,'the trick timer does not run with no monsters on the map');
 check(Math.abs(r.first-8)<.11&&Math.abs(r.second-r.first-r.cd)<.11,`the first trick 8 s into the fighting, then every ${r.cd} s (${r.first} s, ${r.second} s)`);
 // ---------------- seeded match: TD_EASE, no companion as before, a companion helps a little ----------------
 r=await p.evaluate('(()=>{'+SEED+`const units=tdLoadout(),ease=JSON.stringify(TD_EASE);
   const spots=mi=>{const m=TD_MAPS[mi],P=tdPath(m),T0={m,towers:[]},pts=[],out=[];for(let d=0;d<=P.total;d+=10)pts.push(tdPos(P,d));
     for(let x=30;x<=930;x+=20)for(let y=30;y<=570;y+=20)if(!tdCanPlace(T0,x,y)){const c={};for(const R of [88,100,130,140,185])c[R]=pts.filter(q=>Math.hypot(q[0]-x,q[1]-y)<=R).length;out.push({x,y,c})}return out};
   const SP=spots(0);
   const play=(k,opt,sd)=>{s=sd||9001;const T0=tdNew(0,units,opt);for(const sl of T0.slots)if(sl.kind==='hero')sl.base.d*=k;T0.phase='between';T0.betweenT=1;let acc=0,n=0;
     const ai=()=>{for(let g=0;g<6;g++){let best=null;
       T0.slots.forEach((sl,si)=>{if(sl.kind!=='hero'||tdCount(T0,si)>=sl.limit||sl.cost>T0.cash)return;const R=TD_ROLE[sl.role].range;let bs=null;for(const q of SP){if(T0.towers.some(t=>Math.hypot(t.x-q.x,t.y-q.y)<36))continue;if(!bs||q.c[R]>bs.c[R])bs=q}
         if(bs){const v=bs.c[R]*sl.base.d/sl.base.sp/sl.cost;if(!best||v>best.v)best={si,q:bs,v}}});
       if(best){tdPlace(T0,best.si,best.q.x,best.q.y);continue}if(!tdAutoUpgrade(T0))return}};
     while((T0.phase==='wave'||T0.phase==='between')&&n<200000){tdStep(T0,.1);n++;acc+=.1;if(acc>=.5){acc=0;ai();T0.ev.length=0}}
     return {w:T0.wavesDone,hp:T0.hp,cash:Math.round(T0.cashEarned),k:T0.kills,tn:T0.pet?T0.pet.tn:0}};
   // one seed can flip the final boss either way, so score many: waves held + base HP left, over 8 seeds and 9 team strengths around the edge
   const sc=(opt,m)=>{let t=0;for(const sd of [9001,77,4242,31337,5,606,2024,8888])for(let i=-31;i<=-23;i++){const r=play(Math.pow(1.12,i)*(m||1),opt,sd);t+=r.w+r.hp/100}return +t.toFixed(2)};
   const a=play(.5,{}),b2=play(.5,{pet:null}),c=play(.5,{});
   const o={same:JSON.stringify(a)===JSON.stringify(b2)&&JSON.stringify(a)===JSON.stringify(c),a,
     none:sc({}),d15:sc({},1.015),d15p:sc({},1.15),ember:sc({pet:{k:'ember',lv:1}}),wyrm:sc({pet:{k:'wyrm',lv:1}}),magpie:sc({pet:{k:'magpie',lv:1}}),
     w1:play(.5,{pet:{k:'wyrm',lv:1}}),ease:ease===JSON.stringify(TD_EASE),easeV:ease};
   Math.random=R0;return o})()`);
 check(r.same,`without a companion a seeded match plays exactly the same (waves ${r.a.w}, HP ${r.a.hp}, kills ${r.a.k})`);
 check(r.ease&&r.easeV==='[{"b":1,"fb":0.45,"fs":0.6,"fm":2},{"b":0.85,"fb":0.4,"fs":0.6,"fm":2},{"b":0.85,"fb":0.35,"fs":0.6,"fm":2},{"b":0.85,"fb":0.3,"fs":0.6,"fm":2},{"b":0.8,"fb":1,"fs":1,"fm":3}]','TD_EASE is unchanged');
 check(r.w1.tn>3,`the companion does its trick in a whole seeded match (${r.w1.tn} times, wave ${r.w1.w} vs ${r.a.w})`);
 console.log(`  seeded scores (waves + HP/100 over 72 matches): none ${r.none}, +1.5% dmg ${r.d15}, +15% dmg ${r.d15p}, Ember Pup ${r.ember}, Sunwyrm ${r.wyrm}, Coinbeak ${r.magpie}`);
 check(Math.abs(r.ember-r.d15)<=r.none*.01,'Ember Pup in Defense plays like +1.5% damage (half its 3%)');
 check(r.wyrm>r.none&&r.magpie>r.none,'a Legendary (Sunwyrm) and a gold pet (Coinbeak) hold Mossy Hollow better than no companion');
 check(r.wyrm<r.d15p,'and modestly: Sunwyrm helps less than +15% damage would');
 // ---------------- the Defense hint leaves the companion out ----------------
 r=await p.evaluate(()=>{const lo=tdLoadout(),h=()=>JSON.stringify(tdPlan(lo,1,0,[],60));const a=h();S.pet.act='';const b=h();S.pet.act='wyrm';return a===b});
 check(r,'the Defense hint (tdPlan) is the same with or without a companion');
 // ---------------- the lobby and a match ----------------
 const before=await p.evaluate(()=>JSON.stringify(Object.keys(S).sort()));
 await p.evaluate(()=>{showTab('defense');tdSelMap=0;S.td.sel={diff:0,mods:[]};renderDefense()});
 r=await p.evaluate(()=>(document.querySelector('#tdPetIntel')||{}).textContent||'');
 check(r.includes('Sunwyrm Hatchling')&&r.includes('Lv 3')&&r.includes('Sun Breath')&&r.includes('damage'),'the lobby shows the companion, its bonus and trick ('+r.replace(/\s+/g,' ').slice(0,120)+')');
 await p.evaluate(()=>document.querySelector('#tdPetIntel').scrollIntoView({block:'center'}));await p.screenshot({path:shot('guardduty_lobby_desk.png')});
 r=await p.evaluate(()=>{S.pet.act='sprite';renderDefense();const a=document.querySelector('#tdPetIntel').textContent;S.pet.act='beetle';renderDefense();const b=document.querySelector('#tdPetIntel').textContent;S.pet.act='wyrm';renderDefense();return {a,b}});
 check(/repairs the base 3 HP/.test(r.a)&&/ward that blocks 9 HP/.test(r.b),'heal and shield tricks are described for the base ('+r.a.replace(/\s+/g,' ').slice(40,130)+')');
 await p.evaluate(STAGE);
 r=await p.evaluate(()=>({pet:T.pet&&T.pet.k,lv:T.pet&&T.pet.lv,side:(document.querySelector('#tdPetSide')||{}).textContent||''}));
 check(r.pet==='wyrm'&&r.lv===3&&r.side.includes('Sunwyrm')&&r.side.includes('Sun Breath'),'a match brings the companion; the match panel shows it');
 check(await waitShown(p),'the trick shows on the 2D map');
 await p.waitForTimeout(200);await p.screenshot({path:shot('guardduty_match_desk.png')});
 r=await p.evaluate(()=>{const c=$('#tdc'),x=c.getContext('2d'),sp=tdPetSpot(),s=c._s;if(!sp)return {sp:null};tdFx=[];
   const grab=()=>{tdRender(0);return x.getImageData(Math.round((sp[0]-20)*s),Math.round((sp[1]-30)*s),Math.round(40*s),Math.round(40*s)).data};
   const keep=T.pet;T.pet=null;const a=grab();T.pet=keep;const b2=grab();let diff=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b2[i])+Math.abs(a[i+1]-b2[i+1])+Math.abs(a[i+2]-b2[i+2])>90)diff++;return {sp,diff,n:a.length/4}});
 check(r.sp&&r.diff>r.n*.15,'the companion is drawn by the base on the 2D map ('+(r.sp||[]).join(',')+', '+r.diff+' of '+r.n+' px)');
 // 3D: the companion cheers its trick
 await p.evaluate(()=>setTd3d(true));
 const on3=await p.waitForFunction(()=>{const s=td3Stats();return s&&s.active&&s.pet&&s.pet.on},null,{timeout:20000}).then(()=>true,()=>false);
 check(on3,'the 3D map shows the companion');
 if(on3){r=await p.evaluate(async()=>{const t0=td3.pet.tricks||0,s0=T.pet.shown||0;T.pet.tt=.05;if(!T.en.some(e=>e.alive)){const m=tdSpawn(T,'tank',5);m.d=80}if(T.phase!=='wave')tdStartWave(T);
   for(let i=0;i<40&&(T.pet.shown||0)===s0;i++)await new Promise(r=>setTimeout(r,100));return {d:(td3.pet.tricks||0)-t0,pose:td3.pet.h.stateName()}});
   check(r.d>=1,'the 3D companion cheers its trick ('+r.pose+')');await p.waitForTimeout(150);await p.screenshot({path:shot('guardduty_match_3d.png')})}
 await p.evaluate(()=>setTd3d(false));
 // no companion
 r=await p.evaluate(()=>{tdEnd(true);closeModal();S.pet.act='';const a=S.pet.act;showTab('defense');renderDefense();const l=document.querySelector('#tdPetIntel');tdStartMatch(0);const o={pet:T.pet,l:l?l.textContent:'',side:!!document.querySelector('#tdPetSide')};tdEnd(true);closeModal();return o});
 check(r.pet===null&&!r.side,'with no companion the match has no pet');
 r=await p.evaluate(()=>{const keep=S.pet.own;S.pet.own={};renderDefense();const t=(document.querySelector('#tdPetIntel')||{}).textContent||'';S.pet.own=keep;fixPet(S);S.pet.act='wyrm';save();renderDefense();return t});
 check(r.includes('Hatch a Pet Egg'),'with no pets the lobby suggests hatching one');
 // save unchanged
 r=await p.evaluate(()=>{save();return JSON.stringify(Object.keys(S).sort())});
 check(r===before,'no new save fields');
 await p.reload();await p.waitForTimeout(1500);
 r=await p.evaluate(()=>({own:JSON.stringify(S.pet.own),act:S.pet.act,lo:S.td.loadout.length}));
 check(r.act==='wyrm'&&r.own.includes('"wyrm":3')&&r.lo===5,'after a reload the pets and the loadout are kept');
 // patch notes
 if((await p.evaluate(()=>PATCH))==='v6.9'){
   r=await p.evaluate(()=>{closeModal();S.patch='v6.8';patchNotes(true);const t=$('#modal').textContent;$('#pnGo').click();return {t,tab,modal:$('#modal').hidden}});
   check(r.t.includes('Guard Duty')&&r.t.includes('GUARD69')&&r.tab==='defense'&&r.modal,'patch notes show v6.9 and the button opens Defense');
 }
 await ctx.close();
 // ---------------- iPhone 13 ----------------
 ctx=await b.newContext({...devices['iPhone 13']});p=await open(ctx,U+'/site/','phone');
 await p.evaluate(()=>{showTab('defense');tdSelMap=0;renderDefense()});await p.waitForTimeout(300);
 check(await over(p)<=0,'iPhone 13: the lobby fits ('+(await over(p))+'px over)');
 r=await p.evaluate(()=>{const e=document.querySelector('#tdPetIntel');e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth+.5});
 check(r,'iPhone 13: the companion line fits');
 await p.screenshot({path:shot('guardduty_lobby_phone.png')});
 await p.evaluate(STAGE);
 check(await waitShown(p),'iPhone 13: the trick shows in a match');
 check(await over(p)<=0,'iPhone 13: the match fits ('+(await over(p))+'px over)');
 await p.screenshot({path:shot('guardduty_match_phone.png')});
 await p.evaluate(()=>document.querySelector('#tdPetSide').scrollIntoView({block:'center'}));await p.screenshot({path:shot('guardduty_side_phone.png')});
 await ctx.close();
 // ---------------- CDN blocked ----------------
 ctx=await b.newContext({viewport:{width:1000,height:800}});p=await open(ctx,U+'/site/','blocked',{cdn:'block'});
 await p.evaluate(()=>{setTd3d(true)});await p.evaluate(STAGE);await p.waitForTimeout(800);
 check(await waitShown(p),'CDN blocked: the companion still does its trick in 2D');
 await p.evaluate(()=>setTd3d(false));
 await ctx.close();
 // ---------------- the previous release ----------------
 if(fs.existsSync('prev/site/index.html')){
   ctx=await b.newContext({viewport:{width:1000,height:800}});
   const sv0={v:3,created:1764000000000,savedAt:Date.now(),gold:999,gems:4321,units:[{id:1,c:3,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'},{id:2,c:5,lv:9,xp:0,g:[3,3,3,3,3],t:'brave'}],team:[1,2],uid:3,welcomed:true,patch:'v6.8',
     reach:{0:6},stage:6,wave:3,items:{dice:4,egg:2},pet:{own:{shell:4,ember:1,wyrm:2},act:'wyrm',hatched:5,pity:3,day:'',bought:0,free:1},td:{loadout:[1,2],tokens:77,wins:[1,0,0,0,0]},set:{b3d:false,p3d:true}};
   p=await open(ctx,U+'/site/','new',{keep:true,init:`if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('hollowgate-v3',${JSON.stringify(JSON.stringify(sv0))})}`});
   r=await p.evaluate(()=>{closeModal();S.td.loadout=S.units.map(u=>u.id);showTab('defense');tdStartMatch(0);const o={pet:T&&T.pet&&T.pet.k};T.cash=5000;tdStartWave(T);for(let i=0;i<400&&T&&T.phase==='wave';i++)tdStep(T,.05);tdEnd(true);closeModal();save();return Object.assign(o,{own:JSON.stringify(S.pet.own),tok:S.td.tokens,lo:S.td.loadout.length})});
   check(r.pet==='wyrm'&&r.own==='{"shell":4,"ember":1,"wyrm":2}'&&r.tok>=77&&r.lo===2,'an old save opens on the new release and its Sunwyrm joins a Defense match');
   const n0=errs.length;await p.goto(U+'/prev/');await p.waitForTimeout(1500);
   const r2=await p.evaluate(()=>{closeModal();S.gold+=10;const o={own:JSON.stringify(S.pet.own),act:S.pet.act,tok:S.td.tokens};save();return o});
   check(errs.length===n0&&r2.own==='{"shell":4,"ember":1,"wyrm":2}'&&r2.act==='wyrm','the previous release opens it without errors, pets kept');
   await p.goto(U+'/site/');await p.waitForTimeout(1500);
   const r3=await p.evaluate(()=>({own:JSON.stringify(S.pet.own),act:S.pet.act,gold:S.gold,h:S.pet.hatched,dice:S.items.dice,egg:S.items.egg,u:S.units.length,tok:S.td.tokens}));
   check(r3.own==='{"shell":4,"ember":1,"wyrm":2}'&&r3.act==='wyrm'&&r3.gold>=1009&&r3.h===5&&r3.dice>=4&&r3.egg===2&&r3.u===2&&r3.tok===r2.tok,'back on the new release every pet, item, token and the gold are kept');
   await ctx.close();
 } else console.log('  (no previous release build to check)');
 // ---------------- Claude link and CrazyGames ----------------
 ctx=await b.newContext({viewport:{width:1100,height:850}});p=await open(ctx,U+'/claude/','claude');
 await p.evaluate(STAGE);
 check(await waitShown(p),'Claude-link build: the companion does its trick in Defense');
 await ctx.close();
 const clH=fs.readFileSync('claude/index.html','utf8'),cg=fs.readFileSync('../dist/crazygames/index.html','utf8');
 check(clH.includes('tdPetNew')&&clH.includes('GUARD69'),'Claude-link complete document has the Defense pet');
 check(cg.includes('tdPetNew')&&cg.includes('GUARD69'),'CrazyGames build has the Defense pet');
 await b.close();srv.close();
 console.log(fails.length?`${fails.length} FAILED`:'all checks passed');
 console.log(errs.length?'errors: '+errs.join(' | '):'errors: none');
})().catch(e=>{console.log('FAIL crashed: '+e.stack);console.log('errors: '+(errs.join(' | ')||'crash'));process.exit(1)});
