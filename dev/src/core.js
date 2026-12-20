/* ===================== CORE ===================== */
const rnd=(a,b)=>a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
function pickW(ws){let t=0;for(const w of ws)t+=w;let r=Math.random()*t;for(let i=0;i<ws.length;i++){r-=ws[i];if(r<=0)return i}return ws.length-1}
function rollTrait(){const t=pickW(TIERS.map(x=>x.w)),pool=TR.filter(x=>x.t===t);return pool[Math.floor(Math.random()*pool.length)].k}
function trDesc(t){const p=[];if(t.d)p.push(`+${Math.round(t.d*100)}% damage`);if(t.h)p.push(`+${Math.round(t.h*100)}% HP`);if(t.cr)p.push(`+${t.cr}% crit chance`);if(t.cdm)p.push(`+${t.cdm}x crit damage`);if(t.s)p.push(`${Math.round(t.s*100)}% faster attacks`);if(t.ls)p.push(`+${t.ls}% lifesteal`);if(t.dg)p.push(`+${t.dg}% dodge`);if(t.pc)p.push(`+${t.pc}% armor pierce`);if(t.hs)p.push(`+${t.hs}% skill haste`);return p.join(', ')}

/* ---------- hero stats ---------- */
const lvMul=lv=>1+(lv-1)*.06;
const EVO_MUL=1.6;
function baseStats(c){const P=RAR[c.r].p,R=ROLES[c.role];return {d:12*P*R.d,h:140*P*R.h,c:R.c+c.r*1.2,cd:R.cd+c.r*.08,s:R.s*(1-c.r*.02)}}
// v2.7 Ascension Blessing: every Ascension unlocked makes all heroes stronger
const ASC_BLESS=.15;
function ascBless(){return typeof S!=='undefined'&&S&&S.maxAsc>0?Math.min(S.maxAsc,10)*ASC_BLESS:0}
function stats(u){
  const c=CH[u.c],b=baseStats(c),g=u.g,m=u.m?MUT[u.m]:null,t=TRM[u.t]||null,lm=lvMul(u.lv||1),ev=u.evo?EVO_MUL:1;
  let d=b.d*GMULT[g[0]]*lm*ev,h=b.h*GMULT[g[1]]*lm*ev,cr=b.c*GMULT[g[2]],cdm=b.cd*GMULT[g[3]],sp=b.s/GMULT[g[4]];
  if(u.evo){cr+=3;cdm+=.15;sp*=.94}
  if(m){if(m.d)d*=m.d;if(m.h)h*=m.h;if(m.s)sp*=m.s;if(m.cr)cr+=m.cr;if(m.cdA)cdm+=m.cdA;if(m.all){d*=m.all;h*=m.all;cr*=m.all;cdm*=m.all;sp/=m.all}}
  if(t){d*=1+(t.d||0);h*=1+(t.h||0);sp/=1+(t.s||0);cr+=t.cr||0;cdm+=t.cdm||0}
  const aw=u.aw||0;if(aw){d*=1+aw*.1;h*=1+aw*.1;cr+=aw}
  if(typeof elemBonus==='function'){const eb=elemBonus(c.el);if(eb){d*=1+eb.d;h*=1+eb.h}}
  const bl=ascBless();if(bl){d*=1+bl;h*=1+bl}
  const gt=typeof gearTot==='function'?gearTot(u):null;if(gt){d*=1+gt.d/100;h*=1+gt.h/100}
  return {d,h,cr:Math.min(100,cr),cdm,sp:Math.max(.22,sp)};
}
function power(u){const s=stats(u);const dps=s.d*(1+s.cr/100*(s.cdm-1))/s.sp;const gt=typeof gearTot==='function'?gearTot(u):null,tx=TRM[u.t]||{},gp=1+(((gt?gt.ls+gt.dodge:0)+(tx.ls||0)+(tx.dg||0))*.5+((gt?gt.pierce+gt.haste:0)+(tx.pc||0)+(tx.hs||0))*.25)/100;return Math.round(Math.sqrt(dps*s.h)*(1+passives(u).length*.04)*gp)}
function ability(u){
  const c=CH[u.c],a=Object.assign({},c.ab);
  if(u.evo){
    if(['strike','cleave','chain','barrage','quake','execute','drain','meteor','poison'].includes(a.t))a.v=+(a.v*1.4).toFixed(2);
    else if(['heal','shield','mark','revive'].includes(a.t))a.v=+(a.v*1.3).toFixed(2);
    else if(['haste','warcry','rage'].includes(a.t))a.v=+(a.v*1.25).toFixed(2);
    else if(a.t==='stun')a.v=+(a.v+.6).toFixed(1);
    a.cd=+(a.cd*.85).toFixed(1);
  }
  if(u.m&&MUT[u.m].cdr)a.cd=+(a.cd*MUT[u.m].cdr).toFixed(1);
  if((u.aw||0)>=3)a.cd=+(a.cd*.92).toFixed(1);
  if((u.aw||0)>=AW_MAX&&a.t!=='stun')a.v=+(a.v*1.2).toFixed(2);
  const gt=typeof gearTot==='function'?gearTot(u):null;if(gt&&gt.haste)a.cd=Math.max(.5,+(a.cd/(1+gt.haste/100)).toFixed(1));
  const tr=TRM[u.t];if(tr&&tr.hs)a.cd=Math.max(.5,+(a.cd/(1+tr.hs/100)).toFixed(1));
  return a;
}
function passives(u){const c=CH[u.c],p=c.ps.slice();if(u.evo&&c.ep)p.push(c.ep);return p}
const maxLv=u=>u.evo?MAXLV_EVO:MAXLV;
const xpNeed=l=>Math.round(40*Math.pow(1.085,l-1));
function addXp(u,amt){
  if(u.lv>=maxLv(u)){u.xp=0;return 0}
  u.xp+=amt;let g=0;
  while(u.lv<maxLv(u)&&u.xp>=xpNeed(u.lv)){u.xp-=xpNeed(u.lv);u.lv++;g++}
  if(u.lv>=maxLv(u))u.xp=0;
  return g;
}
const overall=u=>Math.round(u.g.reduce((a,b)=>a+b,0)/5);

/* ---------- elements: team synergy ---------- */
function synergy(units){
  const cnt={};for(const u of units){const e=CH[u.c].el;cnt[e]=(cnt[e]||0)+1}
  const o={dmg:0,hp:0,cr:0,cdm:0,boss:0,list:[],cnt};
  for(const k of EKEYS){const c=cnt[k]||0;if(c<2)continue;const t=c>=4?[25,15]:c===3?[15,10]:[8,0];o.dmg+=t[0];o.hp+=t[1];o.list.push({k,n:c,txt:`${ELEM[k].n} x${c}: +${t[0]}% damage${t[1]?`, +${t[1]}% HP`:''}`})}
  if(Object.keys(cnt).length>=4){o.cr+=8;o.cdm+=.2;o.list.push({k:'prism',n:Object.keys(cnt).length,txt:'Prism (4+ elements): +8% crit chance, +0.2x crit damage'})}
  if(cnt.light&&cnt.shadow){o.boss+=15;o.list.push({k:'eclipse',n:2,txt:'Eclipse (Light + Shadow): +15% damage to bosses'})}
  return o;
}

/* ---------- summoning ---------- */
const byRarity=r=>CH.filter(c=>c.r===r&&!c.td&&!c.ev).map(c=>c.id);// ev: event heroes (v3.1) only come from their event
const tdPool=r=>CH.filter(c=>c.r===r&&c.td).map(c=>c.id);
function rarityWeights(luck,pity,minR){
  const w=RAR.map((x,i)=>x.w*(i>=3?luck:1));
  if(pity>73)w[4]+=(pity-73)*4.5;
  if(pity>=89)for(let i=0;i<4;i++)w[i]=0;
  if(minR)for(let i=0;i<minR;i++)w[i]=0;
  return w;
}
// v4.8 mutation rolls: rarer (lower weight) is better; Prismatic and Void beat every other mutation
function rollMut(){return MKEYS[pickW(MKEYS.map(k=>MUT[k].w))]}
const mutScore=k=>k&&MUT[k]?100/MUT[k].w:0;
function mutTarget(k){const W=MKEYS.reduce((a,x)=>a+MUT[x].w,0),top=['void','prismatic'].filter(x=>MUT[x]&&x!==k&&MUT[x].w<=MUT[k].w);
  return {ok:m=>m===k||top.includes(m),p:(MUT[k].w+top.reduce((a,x)=>a+MUT[x].w,0))/W,early:top.map(x=>MUT[x].n).join(' or ')}}
function mkUnit(cid,uid,luck){
  luck=luck||1;
  const g=[0,0,0,0,0].map(()=>pickW(GW));
  const m=Math.random()<MUT_CHANCE*Math.sqrt(luck)?MKEYS[pickW(MKEYS.map(k=>MUT[k].w))]:null;
  return {id:uid,c:cid,g,m,t:rollTrait(),lv:1,xp:0,evo:0,lock:0,aw:0};
}
function rollUnit(uid,luck,pity,minR,featured){
  const r=pickW(rarityWeights(luck,pity,minR)),pool=byRarity(r);
  let cid=pool[Math.floor(Math.random()*pool.length)];
  if(featured&&featured[r]!=null&&Math.random()<.5){const f=featured[r];cid=Array.isArray(f)?(f.length?f[Math.floor(Math.random()*f.length)]:cid):f}// v4.3: a list = one of them
  return mkUnit(cid,uid,luck);
}

/* ---------- enemies ---------- */
const enemyLevel=(st,w,asc,threat)=>(st-1)*10+w+asc*50+(threat||0)*3;
const eHP=L=>60*Math.pow(1.068,L-1),eDMG=L=>6.5*Math.pow(1.057,L-1);// World Boss and Trial Tower keep these
// v2.7: on campaign stages, enemy growth slows above level 100. Each Ascension adds 50 enemy levels, and at the old
// rates (+6.8% HP, +5.7% damage per level) Ascension 2's later stages needed ~20x more team power than Ascension 1's end.
const E_KNEE=100,E_HP_HI=1.045,E_DMG_HI=1.04;
const sHP=L=>L<=E_KNEE?eHP(L):eHP(E_KNEE)*Math.pow(E_HP_HI,L-E_KNEE),sDMG=L=>L<=E_KNEE?eDMG(L):eDMG(E_KNEE)*Math.pow(E_DMG_HI,L-E_KNEE);
// v5.3 Smoother Path: the balance pass found three campaign bosses that needed far more power than the stage before them
// (about 2x the wave-9 team for The Tidewalker and Overseer Mk. IX, 2.3x for The Hollow King, against 1.0-1.3x for the rest).
// Campaign bosses only (World Boss, Trial Tower, Gauntlet, Rift and Dungeons build their own): hp = boss HP, min = minion HP.
// Easier only, never harder. Index = stage - 1.
const BOSS_EASE=[null,null,null,{hp:.7,min:.7},null,null,null,{hp:.62,min:.7},null,{hp:.8,min:.5}];
function bossEase(st){const z=BOSS_EASE[st-1];return {hp:z?z.hp:1,min:z?z.min:1}}
const xpKill=L=>Math.round((3+L*.7)*Math.pow(1.02,L));
function mkEnemy(o){const e=Object.assign({hp:o.max,alive:true,stun:0,atk:o.sp*rnd(.5,1),poison:null,mark:null,shield:0,immune:0,mt:0,hits:0,phase:0},o);if(typeof bxSee==='function')bxSee(e);return e}// bxSee: Bestiary (v6.2)
function spawnWave(B){
  const S_=STAGES[B.st-1],L=enemyLevel(B.st,B.w,B.asc,B.threat),dread=S_.mod==='dread'?1.2:1,out=[];
  if(B.w<10){
    const k=B.w<=3?2:B.w<=6?3:4;
    for(let i=0;i<k;i++){
      const e=S_.en[(i+B.w)%3],shiny=Math.random()<B.shinyChance,elite=!shiny&&Math.random()<.07;
      out.push(mkEnemy({el:S_.el,name:(shiny?'Shiny ':elite?'Elite ':'')+e[0],kind:e[1],hue:S_.hue+i*14,lvl:L+(elite?2:0),max:sHP(L)*rnd(.9,1.1)*(elite?3:1)*(shiny?2:1)*dread,d:sDMG(L)*(elite?1.4:1)*dread,sp:2+(i%2)*.3,elite,shiny,boss:0}));
    }
  }else{
    const fin=B.st===10;
    const ez=bossEase(B.st);
    out.push(mkEnemy({el:S_.el,name:S_.boss[0],kind:S_.boss[1],hue:S_.hue,lvl:L+5,max:sHP(L)*(fin?12:8)*dread*ez.hp,d:sDMG(L)*(fin?2:1.6)*dread,sp:fin?1.6:1.8,boss:fin?2:1,mech:S_.boss[2],mt:0,minM:ez.min,ease:ez.hp<1||ez.min<1?1:0}));
  }
  B.en=out;B.ev.push({k:'spawn'});
}
function addMinion(B,name,kind,mult){
  const S_=STAGES[B.st-1],L=B.trialL||enemyLevel(B.st,B.w,B.asc,B.threat);
  const fH=B.trialL?eHP:sHP,fD=B.trialL?eDMG:sDMG;
  B.en.push(mkEnemy({el:S_.el,name,kind,hue:S_.hue+20,lvl:L,max:fH(L)*mult,d:fD(L)*.8,sp:2.2,boss:0,minion:1}));
  B.ev.push({k:'spawn'});
}

/* ---------- battle ---------- */
function mkAlly(u,i,fort){
  const s=stats(u),c=CH[u.c],ab=ability(u),ps=passives(u);
  const o={i,uid:u.id,cid:u.c,evo:u.evo,role:c.role,name:c.n,el:c.el,d:s.d,max:s.h*(1+fort/100),hp:0,cr:s.cr,cdm:s.cdm,sp:s.sp,atk:s.sp*rnd(.3,1),ab,
    cdT:ab.cd*rnd(.35,.7),shield:0,rageUntil:0,rageV:0,hasteUntil:0,hasteV:0,stun:0,alive:true,ls:0,iron:0,th:0,ex:0,phx:0,phxUsed:false,dodge:0,berserk:0};
  o.hp=o.max;
  for(const p of ps){
    if(p.t==='lifesteal')o.ls+=p.v;else if(p.t==='ironSkin')o.iron+=p.v;else if(p.t==='thorns')o.th+=p.v;
    else if(p.t==='executioner')o.ex+=p.v;else if(p.t==='phoenix')o.phx=Math.max(o.phx,p.v);else if(p.t==='dodge')o.dodge+=p.v;else if(p.t==='berserk')o.berserk+=p.v;
  }
  if(u.m&&MUT[u.m].dodge)o.dodge+=MUT[u.m].dodge;
  gearAlly(o,u);traitAlly(o,u);
  return o;
}
// v3.3 battle-only trait stats; called after gearAlly (which sets o.pierce)
function traitAlly(o,u){const t=TRM[u.t]||{};o.tls=t.ls||0;o.tdg=t.dg||0;if(t.pc)o.pierce=(o.pierce||0)+t.pc}
function gearAlly(o,u){const gt=typeof gearTot==='function'?gearTot(u):null;o.gls=gt?gt.ls:0;o.gdg=gt?gt.dodge:0;o.pierce=gt?gt.pierce:0}
function teamAuras(units){
  const a={dmg:0,cr:0,cdm:0,haste:0,regen:0,boss:0,gem:0,gold:0,drop:0,fort:0};
  for(const u of units){
    for(const p of passives(u)){switch(p.t){
      case'dmgAura':a.dmg+=p.v;break;case'critAura':a.cr+=p.v;break;case'cdmgAura':a.cdm+=p.v;break;case'haste':a.haste+=p.v;break;
      case'regen':a.regen+=p.v;break;case'bossSlayer':a.boss+=p.v;break;case'gemFind':a.gem+=p.v;break;case'goldFind':a.gold+=p.v;break;
      case'dropFind':a.drop+=p.v;break;case'fortify':a.fort+=p.v;break}}
    if(u.m==='golden')a.gold+=MUT.golden.gold;
    const gt=typeof gearTot==='function'?gearTot(u):null;if(gt&&gt.gold)a.gold+=gt.gold;
  }
  if(units.length&&typeof petAuras==='function')petAuras(a);
  return a;
}
function newBattle(units,o){
  const au=teamAuras(units),sy=synergy(units);au.dmg+=sy.dmg;au.fort+=sy.hp;au.cr+=sy.cr;au.cdm+=sy.cdm;au.boss+=sy.boss;
  const B={units,al:units.map((u,i)=>mkAlly(u,i,au.fort)),en:[],st:o.st,w:o.w,asc:o.asc||0,threat:o.threat||0,mod:STAGES[o.st-1].mod,
    t:0,phase:'fight',ev:[],loot:[],xp:0,kills:{n:0,elite:0,shiny:0,boss:0,gems:0,gold:0},rest:0,next:'',stormT:6,warcry:null,
    au,sy,fortune:o.fortune?2:1,wisdom:o.wisdom?2:1,shinyChance:(o.fortune?1.5:1)/300,noev:false};
  spawnWave(B);return B;
}
function nextWave(B,full){
  for(const a of B.al){
    if(full||!a.alive){a.alive=true;a.hp=full?a.max:a.max*.4}else a.hp=Math.min(a.max,a.hp+a.max*.3);
    a.shield=0;a.phxUsed=false;a.rageUntil=0;a.hasteUntil=0;a.stun=0;a.atk=a.sp*rnd(.3,1);
  }
  B.warcry=null;B.stormT=6;B.phase='fight';spawnWave(B);
}
const ev=(B,o)=>{if(!B.noev)B.ev.push(o)};
const firstE=B=>{for(const e of B.en)if(e.alive)return e;return null};
const aliveE=B=>B.en.filter(e=>e.alive);
const aliveA=B=>B.al.filter(a=>a.alive);
function heal(B,a,amt,quiet){if(!a.alive)return;const h=Math.min(amt,a.max-a.hp);if(h<=0)return;a.hp+=h;if(!quiet&&h>=1)ev(B,{k:'heal',i:a.i,v:h})}

/* ---------- loot ---------- */
function addLoot(B,k,n,i){if(n<=0)return;B.loot.push({k,n});if(k==='gems')B.kills.gems+=n;if(k==='gold')B.kills.gold+=n;ev(B,{k:'drop',i,item:k,n})}
function rollLoot(B,e,i){
  const L=e.lvl,asc=1+B.asc*.5,th=B.threat,f=B.fortune*(1+B.au.drop/100)*(1+th*.08),gm=(1+B.au.gold/100)*(1+th*.05)*asc,gem=(1+B.au.gem/100)*asc;
  const ch=p=>Math.random()<p*f;
  if(e.boss){
    const fin=e.boss===2;
    addLoot(B,'gold',Math.round((40+L*14)*gm*(fin?3:1)),i);
    if(Math.random()<.85||fin)addLoot(B,'gems',Math.round((14+L*.5)*gem*(fin?3:1)),i);
    const rk='relic'+B.st;
    if(fin){addLoot(B,rk,1+(Math.random()<.5?1:0)+(B.asc?1:0),i)}else if(Math.random()<.6+B.asc*.1){addLoot(B,rk,1+(Math.random()<.2?1:0),i)}
    if(Math.random()<.6||fin)addLoot(B,'dice',1+(Math.random()<.3?1:0)+(fin?2:0),i);
    if(Math.random()<(fin?.7:.25))addLoot(B,'orb',1,i);
    if(Math.random()<.5)addLoot(B,'tome',ri(1,3),i);
    if(Math.random()<.1)addLoot(B,'gtome',1,i);
    if(Math.random()<(fin?.3:.08))addLoot(B,'ticket',1,i);
    if(fin||Math.random()<.35*Math.min(2,f))gearDrop(B,e,i,fin?2:1);
    if(Math.random()<(fin?.4:.1))addLoot(B,'egg',1,i);
    B.kills.boss++;
    return;
  }
  const em=e.elite?3:1;
  if(Math.random()<.9)addLoot(B,'gold',Math.round((4+L*1.3)*rnd(.8,1.2)*gm*em),i);
  if(Math.random()<Math.min(.9,.11*f*em))addLoot(B,'gems',Math.round((2+L*.08+rnd(0,3))*gem*(e.elite?2:1)),i);
  if(ch(.025*em))addLoot(B,'tome',1,i);
  if(ch(.01*em))addLoot(B,'dice',1,i);
  if(ch(.0045*em))addLoot(B,'orb',1,i);
  if(ch(.003*em))addLoot(B,'ticket',1,i);
  if(ch(.002*em))addLoot(B,'gtome',1,i);
  if(ch(.0015*em))addLoot(B,'luck',1,i);
  if(ch(.0015*em))addLoot(B,'fortune',1,i);
  if(ch(.002*em))addLoot(B,'wisdom',1,i);
  if(ch(.001*em))addLoot(B,'mutagen',1,i);
  if(ch(.003*em))addLoot(B,'relic'+B.st,1,i);
  if(ch(.004*em))gearDrop(B,e,i,0);
  if(e.shiny){addLoot(B,'gems',Math.round((25+L*.8)*gem),i);addLoot(B,['orb','ticket','mutagen','luck','gtome'][ri(0,4)],1,i);B.kills.shiny++}
  if(e.elite)B.kills.elite++;
}

/* ---------- damage ---------- */
function dmgE(B,e,d,src,crit,silent){
  if(!e.alive)return 0;
  const idx=B.en.indexOf(e);
  if(e.immune>B.t){if(!silent)ev(B,{k:'immune',i:idx});return 0}
  if(B.mod==='plated')d*=.75;
  if(e.mech==='drones')d*=.8;
  if(e.mark&&e.mark.until>B.t)d*=1+e.mark.v;
  if(e.shield>0){const s=Math.min(e.shield,d);e.shield-=s;d-=s;if(d<=0){if(!silent)ev(B,{k:'hit',to:'e',i:idx,v:s,crit,src,sh:1});return s}}
  if(e.wb){const dealt=Math.min(d,e.hp);B.wbDmg+=dealt;e.hp-=dealt;if(!silent)ev(B,{k:'hit',to:'e',i:idx,v:d,crit,src});if(e.hp<=0)wbBar(B,e,idx);return d}
  e.hp-=d;
  if(!silent)ev(B,{k:'hit',to:'e',i:idx,v:d,crit,src});
  if(e.hp<=0){
    e.alive=false;e.hp=0;B.kills.n++;if(typeof bxKill==='function')bxKill(e);
    if(!B.noLoot){B.xp+=xpKill(e.lvl)*(e.boss?15:e.elite?3:e.shiny?5:1)*(e.minion?.3:1)*B.wisdom;rollLoot(B,e,idx)}
    ev(B,{k:'kill',i:idx});
  }else if(e.mech==='king'){
    const p=e.hp/e.max;
    if(e.phase===0&&p<.66){e.phase=1;addMinion(B,'Hollow Guard','knight',2.5*(e.minM||1));addMinion(B,'Hollow Guard','knight',2.5*(e.minM||1));ev(B,{k:'mech',i:idx,txt:'Guards!'})}
    else if(e.phase===1&&p<.33){e.phase=2;addMinion(B,'Dread Knight','knight',3.5*(e.minM||1));addMinion(B,'Dread Knight','knight',3.5*(e.minM||1));ev(B,{k:'mech',i:idx,txt:'Rise!'})}
  }
  return d;
}
function hit(B,a,e,mult){
  if(!e||!e.alive)return 0;
  if(B.mod==='mirage'&&Math.random()<.15){ev(B,{k:'miss',to:'e',i:B.en.indexOf(e)});return 0}
  const au=B.au;
  let d=a.d*(1+au.dmg/100)*mult;
  if(B.rally)d*=1+B.rally/100;// v5.3 Rally (campaign retries only)
  if(B.warcry&&B.warcry.until>B.t)d*=1+B.warcry.v/100;
  if(a.rageUntil>B.t)d*=1+a.rageV;
  if(e.boss)d*=1+au.boss/100;
  d*=elemMul(a.el,e.el);
  if(a.ex&&e.hp/e.max<.35)d*=1+a.ex/100;
  if(a.berserk&&a.hp/a.max<.5)d*=1+a.berserk/100;
  if(a.pierce&&(e.boss||e.elite||e.shield>0||B.mod==='plated'||e.mech==='drones'))d*=1+a.pierce/100;
  const crit=Math.random()*100<Math.min(100,a.cr+au.cr+(typeof petCrit==='function'?petCrit(B):0));
  if(crit)d*=a.cdm+au.cdm;
  const dealt=dmgE(B,e,d,a.i,crit);
  if((a.ls||a.gls||a.tls)&&dealt>0)heal(B,a,dealt*(a.ls+(a.gls||0)+(a.tls||0))/100,true);
  return dealt;
}
function stunE(B,e,s){if(!e.alive)return;e.stun=Math.max(e.stun,B.t+s*(e.boss?.4:1))}
function pickTarget(B,a){
  if(a.role==='ranger'){let best=null;for(const e of B.en)if(e.alive&&(!best||e.hp/e.max<best.hp/best.max))best=e;return best}
  return firstE(B);
}
function cast(B,a){
  const ab=a.ab,f=pickTarget(B,a);if(!f)return;
  switch(ab.t){
    case'strike':hit(B,a,f,ab.v);break;
    case'cleave':for(const e of aliveE(B))hit(B,a,e,ab.v);break;
    case'chain':for(const e of aliveE(B).slice(0,3))hit(B,a,e,ab.v);break;
    case'barrage':for(let k=0;k<6;k++){const e=pickTarget(B,a);if(!e)break;hit(B,a,e,ab.v)}break;
    case'meteor':for(let k=0;k<5;k++){const al=aliveE(B);if(!al.length)break;hit(B,a,al[Math.floor(Math.random()*al.length)],ab.v)}break;
    case'quake':for(const e of aliveE(B)){hit(B,a,e,ab.v);stunE(B,e,1.5)}break;
    case'heal':for(const x of B.al)heal(B,x,x.max*ab.v/100);break;
    case'revive':for(const x of B.al){if(!x.alive){x.alive=true;x.hp=x.max*ab.v/100;ev(B,{k:'revive',i:x.i})}else heal(B,x,x.max*ab.v*.6/100)}break;
    case'shield':for(const x of B.al)if(x.alive)x.shield=Math.min(x.max*.8,x.shield+x.max*ab.v/100);break;
    case'haste':for(const x of B.al){x.hasteUntil=B.t+6;x.hasteV=ab.v/100}break;
    case'warcry':B.warcry={v:ab.v,until:B.t+6};break;
    case'rage':a.rageUntil=B.t+6;a.rageV=ab.v;break;
    case'poison':f.poison={dps:a.d*ab.v*(1+B.au.dmg/100),until:B.t+6};break;
    case'mark':f.mark={v:ab.v,until:B.t+6};hit(B,a,f,1);break;
    case'stun':stunE(B,f,ab.v);hit(B,a,f,1.2);break;
    case'execute':hit(B,a,f,ab.v*(f.hp/f.max<.35?3:1));break;
    case'drain':{const d=hit(B,a,f,ab.v);heal(B,a,d);break}
  }
  ev(B,{k:'cast',i:a.i,nm:ab.nm,t:ab.t});
}
function hurtA(B,a,amt,src){
  if(!a.alive)return 0;
  if((a.dodge||a.gdg||a.tdg)&&Math.random()*100<Math.min(60,a.dodge+(a.gdg||0)+(a.tdg||0))){ev(B,{k:'miss',to:'a',i:a.i});return 0}
  amt*=1-Math.min(80,a.iron)/100;
  if(src)amt*=elemMulIn(src.el,a.el);
  if(a.shield>0){const s=Math.min(a.shield,amt);a.shield-=s;amt-=s}
  a.hp-=amt;
  ev(B,{k:'hit',to:'a',i:a.i,v:amt,src:src?B.en.indexOf(src):-1});
  if(src&&src.alive){
    if(a.th)dmgE(B,src,amt*a.th/100,a.i,false,true);
    let lf=0;if(B.mod==='blood')lf+=.25;if(src.mech==='leech')lf+=.4;
    if(lf&&src.alive)src.hp=Math.min(src.max,src.hp+amt*lf);
  }
  if(a.hp<=0){
    if(a.phx&&!a.phxUsed){a.phxUsed=true;a.hp=a.max*a.phx/100;ev(B,{k:'revive',i:a.i})}
    else{a.alive=false;a.hp=0;ev(B,{k:'down',i:a.i})}
  }
  return amt;
}
function pickAlly(B){
  const live=aliveA(B);if(!live.length)return null;
  const w=live.map(a=>ROLES[a.role].aggro);return live[pickW(w)];
}
function bossMech(B,e,dt){
  const idx=B.en.indexOf(e);e.mt+=dt;
  const every=(s,fn)=>{if(e.mt>=s){e.mt=0;fn()}};
  switch(e.mech){
    case'root':every(9,()=>{const a=pickAlly(B);if(a){a.stun=B.t+2;ev(B,{k:'mech',i:idx,txt:'Root'});ev(B,{k:'stunA',i:a.i})}});break;
    case'nova':every(10,()=>{for(const a of B.al)hurtA(B,a,e.d*.9,e);ev(B,{k:'mech',i:idx,txt:'Nova',fx:'nova'})});break;
    case'freeze':every(12,()=>{for(const a of B.al)if(a.alive){a.stun=B.t+1.2;ev(B,{k:'stunA',i:a.i})}ev(B,{k:'mech',i:idx,txt:'Freeze',fx:'freeze'})});break;
    case'summon':every(12,()=>{if(aliveE(B).length<4){addMinion(B,'Drowned Knight','knight',1.6*(e.minM||1));addMinion(B,'Crypt Eel','serpent',1.2*(e.minM||1));ev(B,{k:'mech',i:idx,txt:'Summon'})}});break;
    case'shield':every(10,()=>{e.shield=Math.min(e.max*.45,e.shield+e.max*.15);ev(B,{k:'mech',i:idx,txt:'Sun Shield'})});break;
    case'storm':e.sint=e.sint||7;if(e.mt>=e.sint){e.mt=0;e.sint=Math.max(3.5,e.sint-.5);for(const a of B.al)hurtA(B,a,e.d*.55,e);ev(B,{k:'mech',i:idx,txt:'Chain Lightning',fx:'storm'})}break;
    case'drones':every(11,()=>{if(aliveE(B).length<3){addMinion(B,'Repair Drone','sprite',.8*(e.minM||1));B.en[B.en.length-1].healer=1;ev(B,{k:'mech',i:idx,txt:'Drones'})}});break;
    case'phase':every(11,()=>{e.immune=B.t+2.5;ev(B,{k:'mech',i:idx,txt:'Phase'})});break;
    case'quake':every(10,()=>{for(const a of B.al)if(a.alive){a.stun=B.t+1;ev(B,{k:'stunA',i:a.i})}for(const a of B.al)hurtA(B,a,e.d*.5,e);ev(B,{k:'mech',i:idx,txt:'Earthshatter',fx:'quake'})});break;
    case'brood':every(8,()=>{if(aliveE(B).length<5){for(let k=0;k<2;k++)wbMinion(B,e,'Spiderling','spider',.12);ev(B,{k:'mech',i:idx,txt:'Brood'})}});break;
    case'inferno':every(9,()=>{e.heat=(e.heat||0)+1;for(const a of B.al)hurtA(B,a,e.d*(.6+e.heat*.12),e);ev(B,{k:'mech',i:idx,txt:'Inferno',fx:'nova'})});break;
    case'tide':every(12,()=>{e.shield=Math.min(e.max*.3,e.shield+e.max*.1);ev(B,{k:'mech',i:idx,txt:'Tidal Shield',fx:'freeze'})});break;
    case'king':every(8,()=>{for(const a of B.al)hurtA(B,a,e.d*.8,e);ev(B,{k:'mech',i:idx,txt:'Hollow Nova',fx:'nova'})});break;
  }
}
function step(B,dt){
  if(B.phase!=='fight')return;
  B.t+=dt;
  const au=B.au,al=B.al,en=B.en,mod=B.mod;
  if(au.regen>0)for(const a of al)if(a.alive)heal(B,a,a.max*au.regen/100*dt,true);
  if(mod==='burn')for(const a of al)if(a.alive&&a.hp>1)a.hp=Math.max(1,a.hp-a.max*.006*dt);
  if(mod==='storm'){B.stormT-=dt;if(B.stormT<=0){B.stormT=6;const a=pickAlly(B);if(a){const L=B.trialL||enemyLevel(B.st,B.w,B.asc,B.threat);hurtA(B,a,(B.trialL?eDMG:sDMG)(L)*1.2,null);ev(B,{k:'bolt',i:a.i})}}}
  for(const e of en){
    if(!e.alive)continue;
    if(e.poison){if(B.t>e.poison.until)e.poison=null;else dmgE(B,e,e.poison.dps*dt,-1,false,true)}
    if(e.alive&&mod==='undying')e.hp=Math.min(e.max,e.hp+e.max*.015*dt);
    if(e.alive&&e.healer){const b=en.find(x=>x.boss&&x.alive);if(b)b.hp=Math.min(b.max,b.hp+b.max*.01*dt)}
  }
  if(typeof petTrick==='function')petTrick(B,dt);// v6.5 Pet Tricks
  const chill=mod==='chill'?1.15:1,cdm=mod==='nullz'?1.3:1;
  for(const a of al){
    if(!a.alive)continue;
    if(!firstE(B))break;
    if(a.stun>B.t)continue;
    a.cdT-=dt;a.atk-=dt;
    if(a.cdT<=0){cast(B,a);a.cdT=a.ab.cd*cdm;if(!firstE(B))break}
    if(a.atk<=0){const e=pickTarget(B,a);if(e){hit(B,a,e,1);ev(B,{k:'atk',i:a.i});const h=au.haste+(a.hasteUntil>B.t?a.hasteV*100:0);a.atk=Math.max(.2,a.sp*chill/(1+h/100))}}
  }
  if(!firstE(B)){B.phase='clear';return}
  for(const e of en){
    if(!e.alive)continue;
    if(e.boss)bossMech(B,e,dt);else if(e.gh&&typeof arSkill==='function')arSkill(B,e,dt);
    if(e.stun>B.t)continue;
    e.atk-=dt;
    if(e.atk<=0){
      const t=pickAlly(B);if(!t)break;
      let m=1;if(e.mech==='king'&&e.hp<e.max*.3)m=1.4;if(B.wb)m*=1+B.t/30;
      hurtA(B,t,e.d*m,e);ev(B,{k:'eatk',i:en.indexOf(e)});
      e.atk=e.sp*(e.mech==='king'&&e.hp<e.max*.3?.8:1);
    }
  }
  if(!al.some(a=>a.alive))B.phase='defeat';
}

/* ---------- world boss ---------- */
const wbBarHP=L=>eHP(L)*26;
function newWB(units){
  const W=wbBoss(),B=newBattle(units,{st:W.st||1,w:1});
  B.wb=W;B.mod='wb';B.noLoot=true;B.wbDmg=0;B.en=[];B.ev.length=0;
  const L=12;
  B.en.push(mkEnemy({el:W.el,name:W.n,kind:W.kind,hue:W.hue,lvl:L,max:wbBarHP(L),d:eDMG(L)*1.6,sp:1.8,boss:2,mech:W.mech,mt:0,wb:1,bar:1}));
  B.ev.push({k:'spawn'});return B;
}
function wbBar(B,e,idx){
  e.bar++;e.lvl+=7;e.max=wbBarHP(e.lvl);e.hp=e.max;e.shield=0;e.d=eDMG(e.lvl)*1.6;
  ev(B,{k:'mech',i:idx,txt:'Bar '+e.bar,fx:'bar'});
}
function wbMinion(B,boss,name,kind,mult){
  B.en.push(mkEnemy({el:boss.el,name,kind,hue:boss.hue+30,lvl:boss.lvl,max:boss.max*mult,d:boss.d*.45,sp:1.6,boss:0,minion:1}));
  B.ev.push({k:'spawn'});
}
function wbTier(dmg){let k=0;while(k<WB_TIERS.length&&dmg>=WB_TIERS[k])k++;return k}

/* ---------- trial tower ---------- */
// v5.5 Fair Climb: the balance pass, part 2, simulated every Trial Tower floor (the v5.3 method). Normal floors grow smoothly,
// but some boss floors needed far more power than the floors before them: the summoner (stage 4), the drone boss (stage 8)
// and the Hollow King (stage 10), and on the second climb (floors 110-150) the summoner and the sun shield (stage 5),
// whose timed mechanics outpace long fights. Row 0 = floors 10-100, row 1 = floors 110-150; index = stage - 1.
// hp = boss HP, min = HP of its helpers (the Elite escort and anything it summons). Easier only, never above 1. Normal floors are unchanged.
const TRIAL_EASE=[[null,null,null,{hp:.5,min:.45},null,null,null,{hp:.45,min:.6},null,{hp:.35,min:.35}],
                  [null,null,null,{hp:.3,min:.3},{hp:.25,min:1},null,null,null,null,null]];
function trialEase(f){const z=f%10===0?(TRIAL_EASE[f>100?1:0]||[])[trialStage(f)]:null;return {hp:z?z.hp:1,min:z?z.min:1}}
function newTrial(units,f){
  const si=trialStage(f),S_=STAGES[si],L=trialL(f),B=newBattle(units,{st:si+1,w:1});
  B.trial=f;B.trialL=L;B.noLoot=true;B.en=[];B.ev.length=0;
  const dread=S_.mod==='dread'?1.2:1;
  if(f%10===0){
    const fin=si===9;
    const ez=trialEase(f);
    B.en.push(mkEnemy({el:S_.el,name:S_.boss[0],kind:S_.boss[1],hue:S_.hue,lvl:L+3,max:eHP(L)*(fin?9:7)*dread*ez.hp,d:eDMG(L)*(fin?1.8:1.5)*dread,sp:fin?1.6:1.8,boss:fin?2:1,mech:S_.boss[2],mt:0,minM:ez.min,ease:ez.hp<1||ez.min<1?1:0}));
    B.en.push(mkEnemy({el:S_.el,name:'Elite '+S_.en[0][0],kind:S_.en[0][1],hue:S_.hue+14,lvl:L+2,max:eHP(L)*3.2*dread*ez.min,d:eDMG(L)*1.4*dread,sp:2,elite:true,boss:0}));
  }else{
    const k=3+(f%5===0?1:0);
    for(let i=0;i<k;i++){const e=S_.en[(i+f)%3],el=i===3;
      B.en.push(mkEnemy({el:S_.el,name:(el?'Elite ':'')+e[0],kind:e[1],hue:S_.hue+i*14,lvl:L+(el?2:0),max:eHP(L)*1.7*(el?2.6:1)*dread,d:eDMG(L)*1.1*(el?1.4:1)*dread,sp:2+(i%2)*.3,elite:el,boss:0}))}
  }
  B.ev.push({k:'spawn'});return B;
}
