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
function recChip(label,rec,units){const have=teamPow(units),s=recState(have,rec);
  return `<span class="mchip rec ${s}" title="Recommended team power about ${fmt(rec)}. Your team has ${fmt(have)}. ${s==='ok'?'You should be ready.':s==='close'?'A close fight: the right element, Rally, a pet or a few levels can tip it.':'Tough for now: level up, train, awaken or evolve your heroes, or bring heroes with the right element.'}">${label} ~${fmt(rec)} · team ${fmt(have)}</span>`}
// a fuller line for windows (Trial Tower, defeat at a boss)
function recLine(rec,units){const have=teamPow(units),s=recState(have,rec);
  return `<div class="recline ${s}"><span class="recdot"></span><div style="min-width:0"><b>Recommended power about ${fmt(rec)}</b><div class="mute">Your team: ${fmt(have)}</div><div class="mute" style="font-size:12px">${s==='ok'?'Ready: your team should win this.':s==='close'?'Close: the right element, a pet or a few levels can tip it.':'Tough for now: train, awaken or evolve your heroes first, or bring the element it is weak to.'}</div></div><span class="recw">${REC_WORD[s]}</span></div>`}
