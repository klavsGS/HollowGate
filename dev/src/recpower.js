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
