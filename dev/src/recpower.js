/* ===================== RECOMMENDED POWER (v5.5 Fair Climb) =====================
   A hint before campaign bosses and on every Trial Tower floor: "Recommended power about X, your team Y".
   Calibrated with the v5.3 simulation method (the game's own newBattle/newTrial and step, seeded, the team multiplier
   that wins 2 of 3 fights) for 4-hero teams of every rarity from Common to Mythic, Ascensions 0 to 2 and all 150 floors:
     needed team power ~ C(fight) x g(team rarity) x sqrt(enemy HP x enemy damage at that level).
   power() counts stats but not skills, so teams of rarer heroes win with less power than their number says: g() corrects
   for that from the team's own heroes (weighted by power), so the hint fits the team the player actually has.
   REC_MARGIN puts the hint a little above the 2-of-3 line, so "Ready" means a comfortable win for most teams.
   Display only: nothing here changes a fight or the save. */
const REC_MARGIN=1.2;
// g by rarity (index = RAR), normal waves and boss fights; rarities past Mythic are extrapolated (few heroes to test with).
const REC_G=[1.87,1.66,1.45,1.32,1.22,1,.74,.52,.34,.25,.2];
const REC_GB=[2.74,2.41,1.99,1.71,1.41,.95,.84,.5,.29,.22,.17];
// campaign bosses by stage (after the v5.3 BOSS_EASE)
const REC_CAMP=[.79,1,.86,1.03,1,1.03,.76,1.12,.88,1.87];
// Trial Tower: normal floors by trial stage (stage 10 only ever appears as a boss), a drift per 100 floors, boss floors 10..150
const REC_TN=[.96,1.08,1.09,1.22,1.47,1.09,.96,1.1,1.09,1.09],REC_TDRIFT=.729;
const REC_TB=[1.05,1.16,1.12,.96,1.14,1.13,.85,.94,.98,1.12,.73,.9,.71,.74,.64];
function recG(units,boss){const T=boss?REC_GB:REC_G;let w=0,a=0;
  for(const u of units||[]){const c=CH[u.c];if(!c)continue;const p=Math.max(1,power(u)),r=Math.max(0,Math.min(T.length-1,c.r|0));w+=p;a+=p*T[r]}
  return w?a/w:T[5]}
function teamPow(units){return (units||[]).reduce((a,u)=>a+power(u),0)}
const recRound=n=>{if(!(n>0)||!isFinite(n))return 0;const k=Math.pow(10,Math.max(0,Math.floor(Math.log10(n))-1));return Math.ceil(n/k)*k};
// campaign boss of stage st (wave 10) at an Ascension and threat
function recCamp(st,asc,threat,units){const L=enemyLevel(st,10,asc||0,threat||0);
  return recRound(REC_MARGIN*(REC_CAMP[st-1]||1)*recG(units,true)*Math.sqrt(sHP(L)*sDMG(L)))}
function recTrial(f,units){const L=trialL(f),boss=f%10===0;
  const c=boss?(REC_TB[f/10-1]||REC_TB[REC_TB.length-1]):(REC_TN[trialStage(f)]||1)*Math.pow(REC_TDRIFT,f/100);
  return recRound(REC_MARGIN*c*recG(units,boss)*Math.sqrt(eHP(L)*eDMG(L)))}
// 'ok' (ready), 'close' (within 25%) or 'low'
function recState(have,rec){return !rec||have>=rec?'ok':have>=rec*.75?'close':'low'}
const REC_WORD={ok:'Ready',close:'Close',low:'Tough'};
// very large numbers (late Rift tiers) as 1.2e18 instead of thousands of T
const recFmt=n=>!isFinite(n)?'∞':n>=1e15?n.toExponential(1).replace('e+','e'):fmt(n);
function recChip(label,rec,units,what){const have=teamPow(units),s=recState(have,rec);
  return `<span class="mchip rec ${s}" title="${esc(what||'Recommended team power')} about ${recFmt(rec)}. Your team has ${recFmt(have)}. ${s==='ok'?'You should be ready.':s==='close'?'A close fight: the right element, Rally, a pet or a few levels can tip it.':'Tough for now: level up, train, awaken or evolve your heroes, or bring heroes with the right element.'}">${label} ~${recFmt(rec)} · team ${recFmt(have)}</span>`}
// a fuller line for windows (Trial Tower, defeat at a boss)
function recLine(rec,units,head){const have=teamPow(units),s=recState(have,rec);
  return `<div class="recline ${s}"><span class="recdot"></span><div style="min-width:0"><b>${head?esc(head)+': ':''}Recommended power about ${recFmt(rec)}</b><div class="mute">Your team: ${recFmt(have)}</div><div class="mute" style="font-size:12px">${s==='ok'?'Ready: your team should win this.':s==='close'?'Close: the right element, a pet or a few levels can tip it.':'Tough for now: train, awaken or evolve your heroes first, or bring the element it is weak to.'}</div></div><span class="recw">${REC_WORD[s]}</span></div>`}

/* ===================== GAUNTLET AND RIFT (v5.8 Measure Up) =====================
   The same method for the two run modes (dev/CHANGELOG.md v5.8 has the numbers):
   - Gauntlet: whole runs simulated from wave 1 (health carries over, heroes heal between waves), 16 teams of Common to
     Primordial heroes, the team multiplier swept in 1.15x steps, median of 3 seeds. Power needed to clear wave w in a run
       ~ C(w) x g(team) x sqrt(eHP x eDMG at that wave's level), and since clearing w means clearing every wave before it,
     the need is the highest one up to w. Endless: C by 25 waves (REC_GTE), times REC_GTEF on the wave 50/100/150 final
     bosses (9x HP). Boss Rush: REC_GTB for every boss, REC_GTBF (by round) for the Hollow King, every 10th boss.
     Checked against the runs: the predicted reach is within 2 waves (median; 4 waves for 90%) in Endless and 1 boss in Boss Rush.
   - Rift: the Rift Lord with a fresh team and no relics, the 2-of-3 line found by bisection, per tier (REC_RIFT; the Lord's
     timed tricks pile up in long fights, so later tiers vary). Tiers past the table are beyond any team.
   Display only: nothing here changes a fight or the save. */
const REC_GTE=[1.5,1.48,1.33,1.2,1.2,1.1],REC_GTEF=[1.6,1.65,1.3];
const REC_GTB=1.1,REC_GTBF=[2.4,2.1,1.8,1.55];
const REC_RIFT=[1.91,1.33,1.46,1.46,1.7,1.51,1.51,1.25,1.38,1.43,1.77,1.02,1.43,1.06,2.41,3.37,.94,1.48,7.39,12,73.2,299,7470,1.43e5];
// power needed (no margin) to clear wave w of mode m ('e' Endless, 'b' Boss Rush), with g for normal and boss waves
function recGtRaw(m,w,gN,gB){
  if(m==='e'){const L=gtLE(w),boss=w%5===0;let c=REC_GTE[Math.min(REC_GTE.length-1,Math.floor((w-1)/25))];
    if(w%50===0)c*=REC_GTEF[Math.min(REC_GTEF.length-1,w/50-1)];return c*(boss?gB:gN)*Math.sqrt(eHP(L)*eDMG(L))}
  const n=w-1,L=gtLB(n),c=n%10===9?REC_GTBF[Math.min(REC_GTBF.length-1,Math.floor(n/10))]:REC_GTB;return c*gB*Math.sqrt(eHP(L)*eDMG(L))}
function recGtNeed(m,w,units){const gN=recG(units,false),gB=recG(units,true);let x=0;for(let i=1;i<=Math.max(1,w|0);i++)x=Math.max(x,recGtRaw(m,i,gN,gB));return x}
// the hint for wave w (with the margin, rounded)
function recGt(m,w,units){return recRound(REC_MARGIN*recGtNeed(m,w,units))}
// how far a team should get in one run: the last wave (Endless) or boss count (Boss Rush) whose need it meets
function gtReach(m,units,cap){const tp=teamPow(units);if(!(tp>0))return 0;cap=cap||999;const gN=recG(units,false),gB=recG(units,true);
  let w=0,x=0;while(w<cap){x=Math.max(x,recGtRaw(m,w+1,gN,gB));if(!(x<=tp))break;w++}return w}
// the Rift Lord of tier t (fresh team, no relics); Infinity past the table
// (a tier never asks for less than the tier below it: tier 2's Lord simulated a little easier than tier 1's)
function recRift(t,units){t=t|0;if(!(t>=1&&t<=REC_RIFT.length))return Infinity;let x=0;
  for(let i=1;i<=t;i++){const L=riftL(i,RIFT_ROWS)+4;x=Math.max(x,REC_RIFT[i-1]*Math.sqrt(eHP(L)*eDMG(L)))}
  const v=REC_MARGIN*recG(units,true)*x;return isFinite(v)?recRound(v):Infinity}

/* ===================== DEFENSE (v6.0 Ready to Defend) =====================
   power() fits Tower Defense badly: there a hero's cost, its placement limit and its number of upgrades all come from its
   rarity, and the cash you have decides what you can field. So Defense gets its own measure, the damage per second a
   loadout can field by a wave:
     tdPlan(units, map, diff, mods, cap, pet) spends the cash a player has at the start of each wave (starting cash, every wave
     bonus and every kill before it, no Goldie) the way a good player would: always the best damage per cash among placing
     another copy and upgrading one (tdUnitDps is the same per-unit number tdDps uses in a match).
     The need of wave w is REC_TDC x (the wave's total enemy HP, with difficulty, modifiers and the boss ease) per second,
     fitted per map to the v5.6 placement-AI simulation (dev/sim/td.js, dev/CHANGELOG.md v6.0 has the numbers), and like
     the Gauntlet, clearing wave w means clearing every wave before it. The first waves of every map are warm-ups (a few
     enemies slipping through cost little base HP, so the simulated player got through them with almost nothing).
   v7.2: with a companion (a tdPetNew object, tdPlanPet() in the lobby) its passive aura (damage, crit, crit damage, attack
   speed) joins every unit and its wave-bonus cash joins the cash; boss damage, mends and tricks stay out (the safe side).
   In a match the next-wave panel compares the units actually on the field (tdDps) with the next wave's need.
   Display only: nothing here changes a match or the save. */
const REC_TDC=[[0.000366,0.000274,0.000306,0.000335,0.000236,0.00596,0.0146,0.0161,0.0175,0.0119,0.0226,0.0242,0.0224,0.0233,0.0187],[0.000198,0.000142,0.000151,0.000171,0.000125,0.00619,0.0133,0.0157,0.0155,0.0124,0.0216,0.0203,0.0203,0.0203,0.0213,0.0204,0.0185,0.0176,0.0179,0.0169],[8.46e-05,6.39e-05,7.44e-05,8.28e-05,5.48e-05,0.00483,0.00748,0.00765,0.00861,0.00601,0.0105,0.0112,0.01,0.0107,0.0103,0.011,0.01,0.00815,0.0088,0.00672,0.00903,0.00823,0.00785,0.0082,0.00831],[1.9e-05,1.56e-05,1.93e-05,1.84e-05,1.21e-05,0.00501,0.00863,0.00796,0.008,0.00572,0.0106,0.012,0.0108,0.0109,0.0101,0.00958,0.00902,0.00763,0.00728,0.00626,0.00833,0.00854,0.00806,0.00742,0.00696,0.00653,0.00721,0.00721,0.00656,0.00835],[0.000608,0.000519,0.000555,0.000525,0.000329,0.0107,0.0158,0.0151,0.0165,0.0136,0.0236,0.0241,0.0228,0.0227,0.0198,0.0168,0.0179,0.0181,0.019,0.0146,0.0179,0.0163,0.0137,0.013,0.0142,0.0123,0.0116,0.0115,0.0117,0.00901,0.0101,0.0103,0.00905,0.00947,0.00919,0.0087,0.00838,0.00813,0.0083,0.00744,0.00766,0.00767,0.00738,0.00717,0.00738,0.007,0.00641,0.00607,0.00591,0.00524]];
const REC_TDD=[1,1,1];                    // difficulty factor
var REC_TDR={striker:1,ranger:1,mage:1,vanguard:1,support:1};   // how much of a unit's damage lands, by role (range, fliers)
// damage per second of one placed unit at upgrade level up (no auras, no support buff)
function tdUnitDps(b,up){return (REC_TDR[b.role]||1)*b.d*(1+.5*up)*(1+.06*up)*(1+Math.min(100,b.cr)/100*(b.cdm-1))/b.sp*(b.splash?1.6:1)}
// total HP the enemies of wave w bring (bosses with their ease, splitters' minis, shields), per difficulty and modifiers
function tdWaveHP(mi,w,diff,mods){const m=TD_MAPS[mi],M=new Set(mods||[]),D=TD_DIFF[diff|0]||TD_DIFF[0],L=tdLevel(m,w)+D.lv,T0={m,diff:diff|0,M};
  let h=0;for(const s of tdWaveList(m,w,T0)){const E=TD_EN[s.t],boss=s.t==='fboss'?2:s.t==='boss'?1:0;
    let x=tdHP(L)*E.hp*D.hp*(M.has('thick')?1.5:1)*(boss&&M.has('bossrush')?2:1)*tdEase(mi,boss);
    if(s.tr.shielded)x*=1.6;if(s.tr.splitter)x+=2*tdHP(L)*TD_EN.mini.hp*D.hp*(M.has('thick')?1.5:1);if(s.tr.armored)x/=.8;h+=x}
  if(M.has('armored'))h/=.75;if(M.has('swift'))h*=1.25;if(M.has('regen'))h*=1.2;return h}
// cash a player has by the start of wave w (everything before it cleared), and the kill cash of wave w itself
function tdCashTo(mi,diff,mods,w){let c=Math.round(TD_MAPS[mi].cash*((mods||[]).includes('broke')?.5:1));for(let v=1;v<w;v++)for(const x of tdWaveCash(mi,diff,mods,v))c+=x;return c}
// a buyer that spends cash as it comes, the way the simulated player does: whenever it can afford one, the best damage per
// cash among placing another copy and upgrading the lowest copy (so it never saves up for an expensive unit)
function tdBuyer(units,pet){const sl=(units||[]).map(u=>{const c=CH[u.c];if(!c)return null;const b=tdBase(u);return {b,cost:TD_COST[c.r],lim:TD_LIMIT[c.r],max:TD_UPMAX[c.r],ups:[]}}).filter(Boolean);
  if(sl.length){const sy=synergy(units);for(const s of sl){s.b.d*=1+sy.dmg/100;s.b.cr=Math.min(100,s.b.cr+sy.cr);s.b.cdm+=sy.cdm}}
  // v7.2: the companion's passive aura, the way tdBuffs/tdStats apply it in a match (boss damage and tricks left out)
  const pa=pet&&pet.a;if(pa)for(const s of sl){s.b.d*=1+(pa.d||0)/100;s.b.sp/=1+(pa.s||0)/100;s.b.cr=Math.min(100,s.b.cr+(pa.cr||0));s.b.cdm+=pa.cdm||0}
  const B={cash:0,dps:0,add(c){B.cash+=c;for(let g=0;g<400;g++){let best=null;
    for(const s of sl){if(s.ups.length<s.lim&&s.cost<=B.cash){const add=tdUnitDps(s.b,0),v=add/s.cost;if(!best||v>best.v)best={s,v,c:s.cost,add,i:-1}}
      let lo=-1;s.ups.forEach((u,i)=>{if(u<s.max&&(lo<0||u<s.ups[lo]))lo=i});
      if(lo>=0){const u=s.ups[lo],c=Math.round(s.cost*(.55+.4*u));if(c<=B.cash){const add=tdUnitDps(s.b,u+1)-tdUnitDps(s.b,u),v=add/c;if(!best||v>best.v)best={s,v,c,add,i:lo}}}}
    if(!best)break;B.cash-=best.c;B.dps+=best.add;if(best.i<0)best.s.ups.push(0);else best.s.ups[best.i]++}return B}};return B}
// the damage per second a loadout fields with one budget spent at once
function tdFieldDps(units,cash){return tdBuyer(units).add(cash).dps}
// cash a match pays during wave w (its wave bonus and every kill), in the order it comes
function tdWaveCash(mi,diff,mods,w){const m=TD_MAPS[mi],M=new Set(mods||[]),D=TD_DIFF[diff|0]||TD_DIFF[0],L=tdLevel(m,w)+D.lv,out=[];
  const pay=t=>Math.max(1,Math.round((4+L*.5)*TD_EN[t].cash*(M.has('broke')?.7:1)));
  for(const s of tdWaveList(m,w,{m,diff:diff|0,M}))out.push(pay(s.t)+(s.tr.splitter?2*pay('mini'):0));out.push(Math.round(90+w*22));return out}
const tdNeedC=(mi,w)=>{const t=REC_TDC[mi]||REC_TDC[0];return t[Math.min(t.length-1,Math.max(0,w-1))]};
// need (damage per second) of wave w alone, and with every wave before it
function tdNeedRaw(mi,w,diff,mods){return tdNeedC(mi,w)*(REC_TDD[diff|0]||1)*tdWaveHP(mi,w,diff,mods)}
// a whole plan for the lobby: per wave the loadout's damage and the need; reach = the last wave the loadout should clear
function tdPlan(units,mi,diff,mods,cap,pet){const m=TD_MAPS[mi];if(!m)return null;const n=m.endless?(cap||60):m.waves,rows=[];let reach=0,stop=false,worst=Infinity,wi=1;
  // with a companion three buyers spend side by side (its aura and its cash; its aura only; no companion) and the plan takes
  // the best of them at each wave: the greedy buyer can come out a little lower with more cash, and the companion never hurts
  const c0=Math.round(m.cash*((mods||[]).includes('broke')?.5:1)),pc=pet&&pet.cash||0,BB=pet?[tdBuyer(units,pet),tdBuyer(units,pet),tdBuyer(units)]:[tdBuyer(units)];
  for(const B of BB)B.add(c0);
  for(let w=1;w<=n;w++){if(w>1){const c=tdWaveCash(mi,diff,mods,w-1);for(const x of c)for(const B of BB)B.add(x);if(pc)BB[0].add(Math.round(c[c.length-1]*pc/100))}const have=Math.max(...BB.map(B=>B.dps)),need=tdNeedRaw(mi,w,diff,mods),warm=tdNeedC(mi,w)<.002,r=warm||!(need>0)?Infinity:have/need;rows.push({w,have,need,r,warm});
    if(r<worst){worst=r;wi=w}if(!stop&&r>=1)reach=w;else stop=true}
  return {rows,reach,waves:n,endless:!!m.endless,worst,wi,pet:!!pet}}
// v7.2 Pet Watch: the companion the lobby hint counts (the active pet, as tdStartMatch passes it), or null
function tdPlanPet(){try{const A=typeof petActive==='function'?petActive():null;return A&&typeof tdPetNew==='function'?tdPetNew({k:A.p.k,lv:A.lv}):null}catch(e){if(typeof logErr==='function')logErr(e,'td plan pet');return null}}
