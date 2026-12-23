/* ===================== TOWER DEFENSE: data + engine ===================== */
const TDW=960,TDH=600,TD_PW=46,TD_TR=19;
const TD_UPMAX=[2,3,4,5,6,7,8,9,9,10,10];          // upgrades per rarity: Common 2 ... Secret 10
const TD_LIMIT=[4,4,3,3,3,2,2,2,1,1,1];           // placements per hero
const TD_COST=[120,170,250,360,520,760,1100,1550,2150,3000,4200];
const TD_SKIP_MAX=6,TD_SKIP_RATE=12;            // early-start bonus: at most 6 seconds worth
const TD_ROLE={
  striker: {range:100,dm:1.25,splash:0,tip:'Hits one enemy hard at short range. Cannot hit flying enemies.'},
  ranger:  {range:185,dm:1.0,splash:0,tip:'Long range. Hits one enemy. Sees hidden enemies.'},
  mage:    {range:140,dm:.72,splash:52,tip:'Splash damage around the target.'},
  vanguard:{range:88,dm:.62,splash:44,slow:.3,tip:'Short range splash that slows enemies by 30%. Cannot hit flying enemies.'},
  support: {range:130,dm:.45,splash:0,buff:.15,tip:'Gives other units in range +15% damage. At upgrade 2 it also reveals hidden enemies to them.'}};
const BANK={n:'Goldie the Banker',cost:300,up:[250,450,700,1100],inc:[60,110,180,280,420],limit:3};
/* v2.5: Goldie's traits, rolled with Trait Orbs in the Defense lobby */
const BANK_TR=[
 {k:'none',n:'No trait',w:0,inc:0,disc:0,extra:0,c:'#8a8fb0'},
 {k:'thrifty',n:'Thrifty',w:45,inc:.10,disc:0,extra:0,c:'#a9b1cc'},
 {k:'savvy',n:'Savvy',w:30,inc:.20,disc:.10,extra:0,c:'#5fd68a'},
 {k:'investor',n:'Investor',w:16,inc:.35,disc:.10,extra:0,c:'#4aa8ff'},
 {k:'tycoon',n:'Tycoon',w:7,inc:.60,disc:.15,extra:0,c:'#b36bff'},
 {k:'golden',n:'Golden',w:2,inc:1.25,disc:.25,extra:1,c:'#ffd24a'}];
const BTR={};BANK_TR.forEach((t,i)=>{t.i=i;BTR[t.k]=t});
const rollBankTrait=()=>BANK_TR[pickW(BANK_TR.map(t=>t.w))].k;
function bankTrDesc(t){t=BTR[t]||BTR.none;if(t.k==='none')return 'No bonus yet. Roll a trait with a Trait Orb.';const p=[`+${Math.round(t.inc*100)}% cash per wave`];if(t.disc)p.push(`placing and upgrading ${Math.round(t.disc*100)}% cheaper`);if(t.extra)p.push(`${BANK.limit+t.extra} Goldies allowed instead of ${BANK.limit}`);return p.join(', ')}
const TD_EN={normal:{hp:1,spd:62,leak:2,cash:1},fast:{hp:.55,spd:112,leak:1,cash:.8},tank:{hp:3.2,spd:40,leak:5,cash:2.2},
  elite:{hp:5,spd:54,leak:8,cash:4},mini:{hp:.32,spd:86,leak:1,cash:.4},boss:{hp:24,spd:34,leak:40,cash:25},fboss:{hp:52,spd:29,leak:999,cash:60}};
const TD_ATTR={
  hidden:  {n:'Hidden',tip:'Only units with detection can hit it: Rangers, detection heroes, units at upgrade 3+, or units near a Support at upgrade 2+.'},
  flying:  {n:'Flying',tip:'Strikers and Vanguards cannot hit it, unless the hero has an anti-air passive.'},
  armored: {n:'Armored',tip:'Takes 40% less damage from normal hits. Critical hits and poison ignore armor.'},
  shielded:{n:'Shielded',tip:'A shield worth 60% of its HP must break first.'},
  healer:  {n:'Healer',tip:'Heals nearby enemies. Kill it first.'},
  splitter:{n:'Splitter',tip:'Splits into two fast minis when it dies. Splash damage cleans them up.'}};
const TD_DIFF=[{n:'Standard',lv:0,hp:1,rw:1,tier:0},{n:'Heroic',lv:12,hp:1.35,rw:1.8,tier:1},{n:'Mythic',lv:25,hp:1.8,rw:3,tier:2}];
const TD_MODS=[
  {k:'armored',n:'Ironclad',d:'Every enemy takes 25% less damage.',rw:.25},
  {k:'swift',n:'Swift',d:'Enemies move 25% faster.',rw:.2},
  {k:'thick',n:'Thick Skin',d:'Enemies have 50% more HP.',rw:.3},
  {k:'regen',n:'Regeneration',d:'Enemies regenerate 2% of max HP per second.',rw:.2},
  {k:'hidden',n:'Shadows',d:'A third of enemies are hidden.',rw:.3},
  {k:'flying',n:'Air Raid',d:'A third of enemies fly.',rw:.25},
  {k:'broke',n:'Tight Budget',d:'Start with half cash. Kills pay 30% less.',rw:.3},
  {k:'fragile',n:'Fragile Base',d:'Your base has 40 HP.',rw:.2},
  {k:'nobank',n:'No Banker',d:'Goldie stays home.',rw:.2},
  {k:'bossrush',n:'Boss Rush',d:'A boss joins every fifth wave. Bosses have double HP.',rw:.35},
  {k:'sudden',n:'Sudden Death',d:'Your base has 1 HP.',rw:.75}];
const TD_MAPS=[
  {n:'Mossy Hollow',key:'moss',st:1,diff:'Easy',tier:0,waves:15,L0:1,Ls:1.3,cash:600,hp:100,tm:1,tok:60,gems:80,first:150,road:'#8a7448',edge:'#4a3a1e',
   path:[[-40,120],[260,120],[260,330],[110,330],[110,505],[520,505],[520,240],[760,240],[760,440],[925,440]]},
  {n:'Frost Reach',key:'frost',st:3,diff:'Normal',tier:1,waves:20,L0:12,Ls:1.6,cash:650,hp:100,tm:1.5,tok:120,gems:150,first:300,road:'#e6eef8',edge:'#7a93ad',
   path:[[-40,485],[160,485],[160,110],[380,110],[380,470],[600,470],[600,130],[820,130],[820,330],[925,330]]},
  {n:'Sunken Crypt',key:'crypt',st:4,diff:'Hard',tier:2,waves:25,L0:25,Ls:1.8,cash:700,hp:100,tm:2.2,tok:220,gems:250,first:500,road:'#3a6a6a',edge:'#163a3a',
   path:[[480,-40],[480,90],[140,90],[140,515],[820,515],[820,205],[330,205],[330,395],[640,395],[640,300]]},
  {n:'Throne of the Hollow',key:'throne',st:10,diff:'Nightmare',tier:3,waves:30,L0:50,Ls:2.2,cash:800,hp:100,tm:3.2,tok:400,gems:450,first:1000,road:'#4a2a4a',edge:'#1a0a1a',
   path:[[-40,90],[880,90],[880,230],[80,230],[80,370],[880,370],[880,510],[40,510]]},
  {n:'Void Gate',key:'void',st:9,diff:'Endless',tier:0,waves:0,endless:1,L0:8,Ls:1.8,cash:700,hp:100,tm:2,tok:0,gems:0,first:0,road:'#2e1f52',edge:'#0e0620',
   path:[[-40,300],[200,300],[200,90],[480,90],[480,510],[760,510],[760,300],[925,300]]}];
/* v5.6 Hold the Line (Balance pass part 3): every Tower Defense map and difficulty was simulated with a placement AI
   (dev/CHANGELOG.md v5.6). Waves grow smoothly, but each map's final boss was a wall (2 to 4.6x the team the wave before
   needed): its HP, its stun and the guards it calls stacked up, and it ends the match if it reaches the base.
   TD_EASE (index = map, easier only, never above 1): b = HP of the wave 10/20 bosses, fb = final boss HP,
   fs = final boss stun length, fm = guards it calls each time (was 3). Rewards are unchanged. */
const TD_EASE=[{b:1,fb:.45,fs:.6,fm:2},{b:.85,fb:.4,fs:.6,fm:2},{b:.85,fb:.35,fs:.6,fm:2},{b:.85,fb:.3,fs:.6,fm:2},{b:.8,fb:1,fs:1,fm:3}];
const tdEz=mi=>TD_EASE[mi]||{b:1,fb:1,fs:1,fm:3};
function tdEase(mi,boss){const z=tdEz(mi);if(!boss)return 1;return Math.max(0,Math.min(1,boss===2?z.fb:z.b))}
const tdStunS=(mi,fin)=>fin?2.5*Math.max(0,Math.min(1,tdEz(mi).fs)):1.6;
const tdGuards=mi=>Math.max(0,Math.min(3,tdEz(mi).fm|0));
// boss waves of a map (for the lobby and the next-wave panel)
function tdBossWaves(m,M){const out=[];if(m.endless)return out;for(let w=1;w<=m.waves;w++)if(w>=m.waves||w%10===0||(M&&M.has('bossrush')&&w%5===0))out.push(w);return out}
const tdHP=L=>34*Math.pow(1.068,L-1);
const tdLevel=(m,w)=>Math.round(m.L0+(w-1)*m.Ls);
const tdLvl=(T,w)=>tdLevel(T.m,w)+TD_DIFF[T.diff].lv;
function tdPath(m){
  if(m._p)return m._p;const pts=m.path,segs=[];let cum=0;
  for(let i=0;i<pts.length-1;i++){const [x1,y1]=pts[i],[x2,y2]=pts[i+1],len=Math.hypot(x2-x1,y2-y1);segs.push({x1,y1,x2,y2,len,cum});cum+=len}
  return m._p={pts,segs,total:cum,end:pts[pts.length-1]};
}
function tdPos(P,d){for(const s of P.segs){if(d<=s.cum+s.len){const f=Math.max(0,(d-s.cum)/s.len);return [s.x1+(s.x2-s.x1)*f,s.y1+(s.y2-s.y1)*f]}}return P.end}
function segDist(px,py,s){const dx=s.x2-s.x1,dy=s.y2-s.y1,l2=dx*dx+dy*dy;let t=l2?((px-s.x1)*dx+(py-s.y1)*dy)/l2:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(s.x1+dx*t),py-(s.y1+dy*t))}
function tdCanPlace(T,x,y){
  if(!isFinite(x)||!isFinite(y)||x<24||x>TDW-24||y<24||y>TDH-24)return 'Too close to the edge.';
  const P=tdPath(T.m);
  for(const s of P.segs)if(segDist(x,y,s)<TD_PW/2+TD_TR-2)return 'Units cannot stand on the path.';
  if(Math.hypot(x-P.end[0],y-P.end[1])<48)return 'Too close to your base.';
  for(const t of T.towers)if(Math.hypot(t.x-x,t.y-y)<TD_TR*2-2)return 'Too close to another unit.';
  return '';
}
function tdBase(u){
  const s=stats(u),c=CH[u.c],R=TD_ROLE[c.role],ab=ability(u),ps=passives(u),pv=t=>ps.filter(p=>p.t===t).reduce((a,p)=>a+p.v,0);
  const aa=pv('antiAir'),det=c.role==='ranger'||pv('detect')>0;
  return {d:s.d*R.dm,sp:s.sp,cr:s.cr,cdm:s.cdm,range:R.range,splash:R.splash,slow:R.slow||0,buff:R.buff||0,ab,ex:pv('executioner'),role:c.role,el:c.el,syBoss:0,
    det,detAura:c.role==='support'&&pv('detect')>0,air:(c.role!=='striker'&&c.role!=='vanguard')||aa>0,aa,
    aura:{d:pv('dmgAura'),cr:pv('critAura'),cdm:pv('cdmgAura'),s:pv('haste'),boss:pv('bossSlayer')}};
}
function tdModMul(mods){return 1+mods.reduce((a,k)=>{const m=TD_MODS.find(x=>x.k===k);return a+(m?m.rw:0)},0)}
function tdNew(mi,units,opt){
  opt=opt||{};const m=TD_MAPS[mi],diff=Math.max(0,Math.min(2,opt.diff|0)),mods=(opt.mods||[]).filter(k=>TD_MODS.some(x=>x.k===k)),M=new Set(mods);
  const sy=synergy(units);
  const slots=units.map(u=>{const c=CH[u.c],base=tdBase(u);base.d*=1+sy.dmg/100;base.cr=Math.min(100,base.cr+sy.cr);base.cdm+=sy.cdm;base.syBoss=sy.boss;return {kind:'hero',uid:u.id,cid:u.c,evo:u.evo,r:c.r,role:c.role,name:u.evo?c.evo:c.n,base,limit:TD_LIMIT[c.r],cost:TD_COST[c.r],upmax:TD_UPMAX[c.r]}});
  const btr=BTR[opt.bank]||BTR.none;
  if(!M.has('nobank'))slots.push({kind:'bank',r:3,name:btr.k==='golden'?'Golden Goldie':BANK.n,limit:BANK.limit+btr.extra,cost:Math.round(BANK.cost*(1-btr.disc)),upmax:BANK.up.length,btr:btr.k,golden:btr.k==='golden'});
  const hp=M.has('sudden')?1:M.has('fragile')?40:m.hp;
  return {mi,m,diff,mods,M,sy,btr,daily:!!opt.daily,rwMul:TD_DIFF[diff].rw*tdModMul(mods),slots,towers:[],en:[],ev:[],wave:0,phase:'prep',hp,maxHp:hp,
    cash:Math.round(m.cash*(M.has('broke')?.5:1)),t:0,q:[],spawnT:0,betweenT:0,autoNext:true,
    tid:1,eid:1,tok:0,gems:0,gold:0,xp:0,kills:0,leaks:0,wavesDone:0,cashEarned:0,pet:tdPetNew(opt.pet)};
}
const tdCount=(T,si)=>T.towers.filter(t=>t.si===si).length;
function tdPlace(T,si,x,y){
  const sl=T.slots[si];if(!sl)return 'That unit is not in this match.';
  if(tdCount(T,si)>=sl.limit)return `You can place ${sl.limit} of this unit.`;
  if(!(T.cash>=sl.cost))return 'Not enough cash.';
  const why=tdCanPlace(T,x,y);if(why)return why;
  T.cash-=sl.cost;
  const tw={id:T.tid++,si,x,y,up:0,spent:sl.cost,cd:.25,abT:sl.kind==='hero'?sl.base.ab.cd*.6:0,mode:'first',kills:0,dmg:0,stun:0,tb:null,bd:0,au:{d:0,s:0,cr:0,cdm:0,boss:0},det:false,air:false,earned:0};
  T.towers.push(tw);T.placed=(T.placed||0)+1;tdBuffs(T);T.ev.push({k:'place',id:tw.id,x,y});
  return tw;
}
function tdUpCost(T,tw){const sl=T.slots[tw.si];if(tw.up>=sl.upmax)return 0;return sl.kind==='bank'?Math.round(BANK.up[tw.up]*(1-(T.btr?T.btr.disc:0))):Math.round(sl.cost*(.55+.4*tw.up))}
function tdUpgrade(T,tw){const c=tdUpCost(T,tw);if(!c||!(T.cash>=c))return false;T.cash-=c;tw.spent+=c;tw.up++;tdBuffs(T);T.ev.push({k:'up',x:tw.x,y:tw.y});return true}
function tdSell(T,tw){if(!T.towers.includes(tw))return 0;const v=Math.round(tw.spent*.6);T.cash+=v;T.towers=T.towers.filter(t=>t!==tw);tdBuffs(T);return v}
function tdStats(T,tw){
  const sl=T.slots[tw.si];if(sl.kind==='bank'){const m=1+(T.btr?T.btr.inc:0);return {inc:Math.round(BANK.inc[tw.up]*m),next:BANK.inc[tw.up+1]!=null?Math.round(BANK.inc[tw.up+1]*m):undefined}}
  const b=sl.base,up=tw.up,au=tw.au;
  let dmg=b.d*(1+up*.5)*(1+tw.bd+au.d/100),rate=b.sp/((1+up*.06)*(1+au.s/100)),range=b.range*(1+up*.05);
  if(tw.tb&&tw.tb.until>T.t){dmg*=1+tw.tb.d;rate/=1+tw.tb.s}
  const pt=T.pet;if(pt&&pt.hs&&pt.hs.until>T.t)rate/=1+pt.hs.v/100;
  const pcr=pt&&pt.cr&&pt.cr.until>T.t?pt.cr.v:0;
  return {dmg,rate,range,cr:Math.min(100,b.cr+au.cr+pcr),cdm:b.cdm+au.cdm,boss:au.boss+(b.syBoss||0),splash:b.splash?b.splash*(1+up*.04):0,slow:b.slow};
}
function tdDps(T,tw){const s=tdStats(T,tw);if(s.inc!=null)return 0;return s.dmg*(1+s.cr/100*(s.cdm-1))/s.rate*(s.splash?1.6:1)}
function tdBuffs(T){
  for(const t of T.towers){const sl=T.slots[t.si];t.bd=0;t.au={d:0,s:0,cr:0,cdm:0,boss:0};if(sl.kind==='hero'){t.det=sl.base.det||t.up>=3;t.air=sl.base.air}}
  for(const s of T.towers){
    const sl=T.slots[s.si];if(sl.kind!=='hero')continue;
    const b=sl.base,a=b.aura,rng=b.range*(1+s.up*.05),reveal=b.role==='support'&&(s.up>=2||b.detAura);
    if(!(a.d||a.cr||a.cdm||a.s||a.boss||b.buff||reveal))continue;
    for(const t of T.towers){
      if(T.slots[t.si].kind!=='hero'||Math.hypot(t.x-s.x,t.y-s.y)>rng)continue;
      if(b.buff&&t!==s)t.bd+=b.buff*(1+s.up*.25);
      if(reveal)t.det=true;
      t.au.d+=a.d*.5;t.au.cr+=a.cr*.5;t.au.cdm+=a.cdm*.5;t.au.s+=a.s*.5;t.au.boss+=a.boss;
    }
  }
  // v6.9: the companion's half bonus reaches every hero unit on the map
  const pa=T.pet&&T.pet.a;if(pa)for(const t of T.towers)if(T.slots[t.si].kind==='hero'){t.au.d+=pa.d;t.au.cr+=pa.cr;t.au.cdm+=pa.cdm;t.au.s+=pa.s;t.au.boss+=pa.boss}
}
const canHit=(tw,e)=>(!e.hidden||tw.det)&&(!e.flying||tw.air);
function tdTier(T,m,w){const base=m.endless?Math.min(3,Math.floor(w/8)):m.tier;return Math.min(3,base+(T?TD_DIFF[T.diff].tier:0))}
function tdWaveList(m,w,T){
  const last=!m.endless&&w>=m.waves,out=[],n=Math.round(4+w*1.25+(m.endless?w*.35:0)),tier=tdTier(T,m,w),M=T?T.M:new Set();
  for(let i=0;i<n;i++){
    let t='normal';
    if(w>=3&&i%3===2)t='fast';
    if(w>=5&&i%5===4)t='tank';
    if(w>=8&&i%9===8)t='elite';
    const tr={};
    if(tier>=1&&w>=10&&i%7===3)tr.hidden=1;
    if(tier>=1&&w>=7&&i%6===4&&(t==='normal'||t==='tank'))tr.armored=1;
    if(tier>=1&&w>=12&&i%11===6)tr.healer=1;
    if(tier>=2&&w>=6&&i%8===5)tr.flying=1;
    if(tier>=2&&w>=5&&i%10===2&&t!=='fast')tr.splitter=1;
    if(tier>=3&&w>=8&&i%6===1)tr.shielded=1;
    if(M.has('hidden')&&(i*37+w*11)%3===0)tr.hidden=1;
    if(M.has('flying')&&(i*29+w*7)%3===1)tr.flying=1;
    out.push({t,tr,gap:t==='fast'?.45:t==='tank'?1.1:.85});
  }
  if(last)out.push({t:'fboss',tr:{},gap:2});
  else if(w%10===0||(M.has('bossrush')&&w%5===0))out.push({t:'boss',tr:{},gap:1.6});
  return out;
}
function tdSpawn(T,type,L,tr){
  tr=tr||{};const S_=STAGES[T.m.st-1],E=TD_EN[type],M=T.M,D=TD_DIFF[T.diff];let name,kind,hue=S_.hue,boss=0;
  if(type==='boss'||type==='fboss'){name=S_.boss[0];kind=S_.boss[1];boss=type==='fboss'?2:1}
  else{const e=S_.en[T.eid%3];name=e[0];kind=e[1];hue+=type==='fast'?28:type==='tank'?-22:type==='mini'?40:0}
  const shiny=!boss&&type!=='mini'&&Math.random()<1/160,elite=type==='elite';
  const hp=tdHP(L)*E.hp*D.hp*(shiny?2:1)*(M.has('thick')?1.5:1)*(boss&&M.has('bossrush')?2:1)*tdEase(T.mi,boss);
  const e={id:T.eid++,el:S_.el,type,name:(shiny?'Shiny ':elite?'Elite ':'')+name,kind,hue,L:L+(boss?5:elite?2:0),max:hp,hp,spd:E.spd*(.94+Math.random()*.12)*(M.has('swift')?1.25:1),d:0,x:-99,y:-99,
    leak:E.leak,cash:Math.max(1,Math.round((4+L*.5)*E.cash*(shiny?5:1)*(M.has('broke')?.7:1))),boss,elite,shiny,alive:true,slow:0,slowT:0,stun:0,poison:null,mark:null,mt:0,ht:0,
    hidden:!!tr.hidden,flying:!!tr.flying,arm:!!tr.armored,heal:!!tr.healer,split:!!tr.splitter,sh:tr.shielded?hp*.6:0,shMax:tr.shielded?hp*.6:0,
    size:boss===2?2.1:boss?1.7:type==='tank'?1.25:type==='fast'?.85:type==='mini'?.6:elite?1.25:1};
  T.en.push(e);if(shiny)T.ev.push({k:'shiny',name:e.name});
  if(typeof bxSee==='function')bxSee(e);// Bestiary (v6.2)
  return e;
}
function tdStartWave(T){
  T.wave++;T.q=tdWaveList(T.m,T.wave,T);T.spawnT=0;T.phase='wave';T.betweenT=0;
  T.ev.push({k:'wave',w:T.wave,boss:T.q.some(x=>x.t==='boss'||x.t==='fboss'),fin:T.q.some(x=>x.t==='fboss')});
}
// Early start pays for the time you skip, capped at TD_SKIP_MAX seconds. With auto waves off the timer is "infinite", so the cap matters.
function tdSkipBonus(T){if(T.phase!=='between')return 0;const s=Math.max(0,Math.min(TD_SKIP_MAX,T.betweenT));return isFinite(s)?Math.round(s*TD_SKIP_RATE):0}
function tdSkip(T){if(T.phase!=='between')return 0;const b=tdSkipBonus(T);T.cash+=b;T.cashEarned+=b;tdStartWave(T);return b}
function tdPick(list,mode){
  let best=list[0];
  for(const e of list){if(mode==='first'?e.d>best.d:mode==='last'?e.d<best.d:mode==='strong'?e.hp>best.hp:e.hp<best.hp)best=e}
  return best;
}
function tdHurt(T,e,d,tw,crit,silent){
  if(!e.alive||!(d>0))return;
  if(e.mark&&e.mark.until>T.t)d*=1+e.mark.v;
  if(T.M.has('armored'))d*=.75;
  if(e.sh>0){const s=Math.min(e.sh,d);e.sh-=s;d-=s;if(tw)tw.dmg+=s;if(d<=0){if(!silent)T.ev.push({k:'hit',x:e.x,y:e.y,v:s,crit,sh:1});return}}
  e.hp-=d;if(tw)tw.dmg+=d;
  if(!silent)T.ev.push({k:'hit',x:e.x,y:e.y,v:d,crit});
  if(e.hp<=0){
    e.alive=false;T.kills++;if(tw)tw.kills++;if(typeof bxKill==='function')bxKill(e);
    T.cash+=e.cash;T.cashEarned+=e.cash;
    T.xp+=xpKill(e.L)*(e.boss?10:e.elite?3:e.type==='mini'?.3:1)*.25;
    T.gold+=Math.round((3+e.L*.8)*(e.boss?15:e.elite?3:e.type==='mini'?.3:1));
    if(Math.random()<(e.boss||e.shiny?1:e.elite?.2:.03)){const g=Math.round((2+e.L*.07)*(e.boss?8:e.shiny?10:e.elite?2:1));T.gems+=g;T.ev.push({k:'gem',x:e.x,y:e.y,v:g})}
    T.ev.push({k:'kill',x:e.x,y:e.y,cash:e.cash,boss:e.boss});
    if(e.split){for(let i=0;i<2;i++){const m=tdSpawn(T,'mini',e.L);m.d=Math.max(0,e.d-6-i*12);m.hidden=e.hidden;m.flying=e.flying;const p=tdPos(tdPath(T.m),m.d);m.x=p[0];m.y=p[1]}T.ev.push({k:'split',x:e.x,y:e.y})}
  }
}
function tdDmg(T,tw,st,e,mult){
  let d=st.dmg*mult;const crit=Math.random()*100<st.cr;if(crit)d*=st.cdm;
  if(e.boss)d*=1+st.boss/100;
  const b=T.slots[tw.si].base;d*=elemMul(b.el,e.el);if(b.ex&&e.hp/e.max<.35)d*=1+b.ex/100;
  if(e.flying&&b.aa)d*=1+b.aa/100;
  if(e.arm&&!crit)d*=.6;
  tdHurt(T,e,d,tw,crit);
}
function tdAttack(T,tw,st,tgt){
  if(st.splash){for(const e of T.en)if(e.alive&&canHit(tw,e)&&Math.hypot(e.x-tgt.x,e.y-tgt.y)<=st.splash)tdDmg(T,tw,st,e,e===tgt?1:.6)}
  else tdDmg(T,tw,st,tgt,1);
  if(st.slow)for(const e of T.en)if(e.alive&&canHit(tw,e)&&Math.hypot(e.x-tgt.x,e.y-tgt.y)<=st.splash){e.slow=e.boss?st.slow*.5:st.slow;e.slowT=T.t+1.2}
  T.ev.push({k:'shot',tw:tw.id,x:tgt.x,y:tgt.y,sp:st.splash});
}
function tdCast(T,tw,st,tgt,inR){
  const ab=T.slots[tw.si].base.ab,v=ab.v;
  switch(ab.t){
    case'strike':case'drain':tdDmg(T,tw,st,tgt,v);break;
    case'rage':tdDmg(T,tw,st,tgt,2+v*2);break;
    case'execute':tdDmg(T,tw,st,tgt,v*(tgt.hp/tgt.max<.35?3:1));break;
    case'cleave':for(const e of inR)tdDmg(T,tw,st,e,v*.6);break;
    case'quake':for(const e of inR){tdDmg(T,tw,st,e,v*.5);e.stun=Math.max(e.stun,T.t+(e.boss?.4:1.2))}break;
    case'chain':inR.slice().sort((a,b)=>Math.hypot(a.x-tw.x,a.y-tw.y)-Math.hypot(b.x-tw.x,b.y-tw.y)).slice(0,3).forEach(e=>tdDmg(T,tw,st,e,v));break;
    case'barrage':for(let i=0;i<6&&tgt.alive;i++)tdDmg(T,tw,st,tgt,v);break;
    case'meteor':for(let i=0;i<5;i++){const a=inR.filter(e=>e.alive);if(!a.length)break;tdDmg(T,tw,st,a[Math.floor(Math.random()*a.length)],v)}break;
    case'poison':tgt.poison={dps:st.dmg*v,until:T.t+6};break;
    case'stun':tgt.stun=Math.max(tgt.stun,T.t+(tgt.boss?v*.35:v));tdDmg(T,tw,st,tgt,1.2);break;
    case'mark':tgt.mark={v,until:T.t+6};tdDmg(T,tw,st,tgt,1);break;
    default:{const d=ab.t==='warcry'?v/100:ab.t==='haste'?0:.3,s=ab.t==='haste'?v/100:0;
      for(const t of T.towers)if(T.slots[t.si].kind==='hero'&&Math.hypot(t.x-tw.x,t.y-tw.y)<=st.range)t.tb={d,s,until:T.t+6}}
  }
  T.ev.push({k:'cast',tw:tw.id,nm:ab.nm,x:tgt.x,y:tgt.y,t:ab.t,r:st.range});
}
function tdBossMech(T,e,dt){
  e.mt+=dt;const fin=e.boss===2;
  if(e.mt>=(fin?7:9)){
    e.mt=0;const R=fin?170:130,s=tdStunS(T.mi,fin);
    for(const t of T.towers)if(Math.hypot(t.x-e.x,t.y-e.y)<=R)t.stun=T.t+s;
    T.ev.push({k:'bstun',x:e.x,y:e.y,r:R,name:e.name});
    if(fin)for(let i=0,n=tdGuards(T.mi);i<n;i++){const m=tdSpawn(T,'normal',e.L-5);m.d=Math.max(0,e.d-24-i*16)}
  }
}
function tdWaveDone(T){
  const w=T.wave,bonus=Math.round(90+w*22);let inc=0;
  const bm=1+(T.btr?T.btr.inc:0);for(const t of T.towers)if(T.slots[t.si].kind==='bank'){const v=Math.round(BANK.inc[t.up]*bm);inc+=v;t.earned+=v;T.ev.push({k:'bank',x:t.x,y:t.y,v})}
  const pc=T.pet&&T.pet.cash?Math.round(bonus*T.pet.cash/100):0;if(pc){inc+=pc;T.pet.cashP+=pc}
  T.cash+=bonus+inc;T.cashEarned+=bonus+inc;T.tok+=Math.round((3+Math.floor(w/3))*T.m.tm);T.wavesDone=w;
  T.ev.push({k:'wdone',w,bonus,inc,pet:pc});
  if(T.pet&&T.pet.mend&&w%TD_PET_MEND[0]===0)tdPetMend(T,T.pet.mend);
  if(!T.m.endless&&w>=T.m.waves){T.phase='won';T.ev.push({k:'won'});return}
  T.phase='between';T.betweenT=T.autoNext?6:Infinity;
}
function tdStep(T,dt){
  if(T.phase!=='wave'&&T.phase!=='between')return;
  if(!isFinite(T.cash)||T.cash<0)T.cash=0;
  T.t+=dt;
  if(T.phase==='between'){T.betweenT-=dt;if(T.betweenT<=0)tdStartWave(T);return}
  if(T.q.length){T.spawnT-=dt;while(T.spawnT<=0&&T.q.length){const s=T.q.shift();tdSpawn(T,s.t,tdLvl(T,T.wave),s.tr);T.spawnT+=s.gap}}
  const P=tdPath(T.m),regen=T.M.has('regen');
  for(const e of T.en){
    if(!e.alive)continue;
    if(e.poison){if(T.t>e.poison.until)e.poison=null;else tdHurt(T,e,e.poison.dps*dt,null,false,true)}
    if(!e.alive)continue;
    if(regen)e.hp=Math.min(e.max,e.hp+e.max*.02*dt);
    if(e.stun<=T.t){
      e.d+=e.spd*(e.slowT>T.t?1-e.slow:1)*dt;
      if(e.d>=P.total){e.alive=false;const wd=T.pet&&T.pet.ward>0?Math.min(T.pet.ward,e.leak):0;if(wd){T.pet.ward-=wd;T.pet.soaked+=wd;T.ev.push({k:'ward',v:wd})}
        T.hp-=e.leak-wd;T.leaks++;if(e.leak>wd)T.ev.push({k:'leak',v:e.leak-wd,boss:e.boss,name:e.name});if(T.hp<=0){T.hp=0;T.phase='lost';T.ev.push({k:'lost'});return}continue}
    }
    const p=tdPos(P,e.d);e.x=p[0];e.y=p[1];
    if(e.boss)tdBossMech(T,e,dt);
    if(e.heal){e.ht+=dt;if(e.ht>=1){e.ht=0;let n=0;for(const o of T.en)if(o!==e&&o.alive&&Math.hypot(o.x-e.x,o.y-e.y)<=95){o.hp=Math.min(o.max,o.hp+o.max*(o.boss?.01:.05));n++}if(n)T.ev.push({k:'heal',x:e.x,y:e.y})}}
  }
  if(T.pet&&T.pet.tr)tdPetTick(T,dt);
  for(const tw of T.towers){
    const sl=T.slots[tw.si];if(sl.kind!=='hero')continue;
    tw.cd-=dt;tw.abT-=dt;
    if(tw.stun>T.t||(tw.cd>0&&tw.abT>0))continue;
    const st=tdStats(T,tw),inR=[];
    for(const e of T.en)if(e.alive&&e.x>-50&&canHit(tw,e)&&Math.hypot(e.x-tw.x,e.y-tw.y)<=st.range+8*e.size)inR.push(e);
    if(!inR.length){if(tw.abT<0)tw.abT=0;continue}
    const tgt=tdPick(inR,tw.mode);
    if(tw.cd<=0){tdAttack(T,tw,st,tgt);tw.cd=st.rate}
    if(tw.abT<=0){tdCast(T,tw,st,tgt,inR);tw.abT=sl.base.ab.cd*1.1}
  }
  if(T.en.some(e=>!e.alive))T.en=T.en.filter(e=>e.alive);
  if(!T.q.length&&!T.en.length)tdWaveDone(T);
}
function tdRewards(T){
  const won=T.phase==='won',m=T.m,k=T.rwMul;
  return {won,waves:T.wavesDone,tokens:Math.round((T.tok+(won?m.tok:0))*k),gems:Math.round((T.gems+(won?m.gems:0))*k),gold:Math.round(T.gold*k),xp:Math.round(T.xp*Math.sqrt(k)),mul:k};
}

/* ---------- v2.0: star missions + auto upgrade ---------- */
function tdStarDefs(mi){
  const m=TD_MAPS[mi];
  if(m.endless)return [{n:'Survive 15 waves',ok:(T,r)=>r.waves>=15},{n:'Survive 30 waves',ok:(T,r)=>r.waves>=30},{n:'Survive 45 waves',ok:(T,r)=>r.waves>=45}];
  return [{n:'Win on any difficulty',ok:(T,r)=>r.won},{n:'Flawless: win with no enemy reaching your base',ok:(T,r)=>r.won&&T.leaks===0},{n:'Lean: win placing 6 units or fewer',ok:(T,r)=>r.won&&(T.placed||0)<=6}];
}
function tdStarRw(mi,j){const g=[100,160,240,400,300][mi]||100,t=[60,100,160,260,200][mi]||60,r={gems:g,tokens:t};if(j===2)r.shard=mi>=2?2:1;return r}
function tdAutoUpgrade(T){
  let best=null;
  for(const tw of T.towers){const sl=T.slots[tw.si];if(sl.kind!=='hero')continue;const c=tdUpCost(T,tw);if(!c||c>T.cash)continue;const b=sl.base,v=b.d/b.sp*(1+b.cr/100*(b.cdm-1))*(b.splash?1.6:1)/c;if(!best||v>best.v)best={tw,v}}
  if(best)return tdUpgrade(T,best.tw);return false;
}

/* ===================== v6.9 Guard Duty: the companion helps in Defense =====================
   tdNew(mi,units,{pet:{k,lv}}) puts the companion in the match as T.pet (null without one, so the node simulations
   in dev/sim/ and every seeded test that leaves opt.pet out run exactly as before). Session only: nothing is saved.
   Passive, half of the pet's battle bonus (TD_PET_HALF):
     dmg, cr, cdm, haste, boss  join every hero unit's aura (tdBuffs)
     gold, gem (half) and drop  add that % to each wave-clear bonus
     fort or regen              mend the base 2 HP after every 4th wave held, when it is hurt
   Trick (PET_TRICK, the same table and values as in battle): the first 8 s into a wave's fighting, then every cd s while
   monsters are on the map (the timer only runs while they are):
     heal   repairs the base ceil(v/2) HP, at most once a wave
     shield a ward that soaks round(v) HP of leaks (refreshed, never stacked)
     haste  +v% attack speed for every unit for d s
     crit   +v% crit chance for every unit for d s
     stun   stuns the monster closest to the base for v s (bosses 40%)
     blast  hits every monster on the map for v% of your units' average hit (never a crit)
   Base effects (heal, shield, mend) are off in Sudden Death. No Math.random here. The Defense hint (tdPlan) counts the
   passive aura and the cash since v7.2, and leaves boss damage, mends and tricks out, so it stays on the safe side. */
const TD_PET_HALF=.5,TD_PET_MEND=[4,2];
function tdPetNew(o){
  try{
    if(!o||typeof PETM==='undefined'||typeof petBonus!=='function')return null;const p=PETM[o.k];if(!p)return null;
    const lv=Math.max(1,Math.min(typeof PET_MAX!=='undefined'?PET_MAX:10,(o.lv|0)||1)),b=petBonus(p.k,lv),h=TD_PET_HALF,r3=v=>+(v||0).toFixed(3);
    const a={d:r3((b.dmg||0)*h),cr:r3((b.cr||0)*h),cdm:r3((b.cdm||0)*h),s:r3((b.haste||0)*h),boss:r3((b.boss||0)*h)};
    const tr=typeof PET_TRICK!=='undefined'&&PET_TRICK[p.k]||null;
    return {k:p.k,n:p.n,lv,r:p.r,a,cash:r3((b.gold||0)*h+(b.gem||0)*h+(b.drop||0)),mend:b.fort||b.regen?TD_PET_MEND[1]:0,
      tr,tt:typeof PET_TRICK_FIRST!=='undefined'?PET_TRICK_FIRST:8,tn:0,ward:0,hs:null,cr:null,healW:0,mended:0,cashP:0,soaked:0};
  }catch(e){if(typeof logErr==='function')logErr(e,'defense pet');return null}
}
function tdPetMend(T,v){
  if(T.M.has('sudden')||!(T.hp<T.maxHp)||T.phase==='lost')return 0;
  const r=Math.min(T.maxHp-T.hp,v);T.hp+=r;T.pet.mended+=r;T.ev.push({k:'petmend',v:r});return r;
}
function tdPetTick(T,dt){
  const P=T.pet;if(!T.en.some(e=>e.alive&&e.x>-50))return;
  P.tt-=dt;if(P.tt>0)return;P.tt=P.tr.cd;tdPetDo(T);
}
function tdPetDo(T){
  const P=T.pet,t=P.tr,d=t.d||4,sd=T.M.has('sudden'),val=s=>{const b=t.e[s];return +(b[0]+b[1]*(P.lv-1)).toFixed(2)};
  const x={k:'pet',nm:t.n,c:t.c,fx:Object.keys(t.e)};
  for(const s in t.e){const v=val(s);switch(s){
    case'heal':if(P.healW!==T.wave){const r=tdPetMend(T,Math.ceil(v/2));if(r){P.healW=T.wave;T.ev.pop();x.heal=r}}break;
    case'shield':if(!sd){P.ward=Math.max(P.ward,Math.round(v));x.ward=P.ward}break;
    case'haste':P.hs={v,until:T.t+d};break;
    case'crit':P.cr={v,until:T.t+d};break;
    case'stun':{let f=null;for(const e of T.en)if(e.alive&&e.x>-50&&(!f||e.d>f.d))f=e;
      if(f){f.stun=Math.max(f.stun,T.t+(f.boss?v*.4:v));x.sx=f.x;x.sy=f.y}break}
    case'blast':{const hs=T.towers.filter(w=>T.slots[w.si].kind==='hero');if(!hs.length)break;
      const amt=hs.reduce((n,w)=>n+tdStats(T,w).dmg,0)/hs.length*v/100;x.hit=[];
      for(const e of T.en.slice())if(e.alive&&e.x>-50){x.hit.push([e.x,e.y]);tdHurt(T,e,amt,null,false,true)}break}
  }}
  P.tn++;T.ev.push(x);
}
// the passive in words, for the lobby and the match panel
function tdPetPassive(P){
  if(!P)return '';const a=P.a,o=[],f=v=>+(+v).toFixed(v<1?2:1);
  if(a.d)o.push(`+${f(a.d)}% damage`);if(a.cr)o.push(`+${f(a.cr)}% crit chance`);if(a.cdm)o.push(`+${(Math.round(a.cdm*100)/100).toFixed(2)}x crit damage`);
  if(a.s)o.push(`+${f(a.s)}% attack speed`);if(a.boss)o.push(`+${f(a.boss)}% damage to bosses`);
  const s=o.length?o.join(', ')+' for every unit':'';const r=[];if(s)r.push(s);
  if(P.cash)r.push(`+${f(P.cash)}% wave bonus cash`);if(P.mend)r.push(`mends the base ${P.mend} HP every ${TD_PET_MEND[0]} waves`);
  return r.join('; ');
}
