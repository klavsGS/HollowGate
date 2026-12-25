/* ===================== ARENA (v4.1) =====================
   Fight "ghost" teams of other heroes, climb ranks, and collect a weekly reward. Fully offline: the ghost teams are generated.
   - 5 fights a day (win or lose). Three opponents at a time: Easy, Even and Hard. A beaten opponent is replaced.
   - Ghost strength is measured from YOUR team at the start of each fight (damage and HP), so the Arena stays fair at any power.
     Difficulty only changes the multiplier. Ghosts are real heroes from the hero list with their element, role and a role skill.
   - Points: a win adds points (Hard pays most), a loss takes a few. Rank protection: a loss never drops you below your best rank's floor.
   - Weekly reward: by the highest rank reached in a week (needs one fight that week). It waits to be claimed after the week ends.
   Name plates (v7.6): display only, from the Profile and each ghost's seed (arGhostPlate).
   Save: S.ar = {pts, top, day, used, rr, seq, opp:[{n,h:[cid x4],d,s}], wk, wkTop, wkN, pend, wins, fights, log:[{n,w,d,p}]}
   (arDefaults() + fixArena() in fix()). Achievements use S.st.arWins and S.st.arRank. */
const AR_TRIES=5,AR_START=1000,AR_REROLL=20;
// append-only: index = rank id (S.st.arRank and S.ar.pend store it)
const AR_RANKS=[
 {n:'Bronze',  p:0,   c:'#c98a5a',rw:{gems:60,dice:1}},
 {n:'Silver',  p:1150,c:'#c9d3e0',rw:{gems:100,dice:2}},
 {n:'Gold',    p:1300,c:'#ffcf4a',rw:{gems:150,dice:2,orb:1}},
 {n:'Platinum',p:1500,c:'#7fe3d6',rw:{gems:200,orb:1,ticket:1}},
 {n:'Diamond', p:1700,c:'#8ec5ff',rw:{gems:260,orb:2,ticket:1}},
 {n:'Master',  p:1900,c:'#c79bff',rw:{gems:320,ticket:2,shard:1}},
 {n:'Champion',p:2150,c:'#ff7a8a',rw:{gems:400,ticket:2,shard:2}}];
// m: ghost strength vs your team. win/lose: points before the rank scaling
const AR_DIFF=[{n:'Easy',m:.8,win:12,lose:8,gems:8,gold:.25,c:'var(--good)'},{n:'Even',m:1,win:18,lose:5,gems:12,gold:.35,c:'var(--gold)'},{n:'Hard',m:1.17,win:28,lose:3,gems:18,gold:.5,c:'var(--bad)'}];
// calibrated with the game's own newBattle/step over many random teams (dev/CHANGELOG.md v4.1): Easy almost always, Even about 3 in 4, Hard about 2 in 5
const AR_KH=16,AR_KD=.051,AR_SP={vanguard:2.2,striker:1.7,ranger:1.5,mage:2,support:2};
const AR_NA=['Ash','Briar','Cinder','Dusk','Ember','Frost','Gloom','Hex','Iron','Jade','Kestrel','Lumen','Moss','Nyx','Onyx','Pyre','Quill','Rune','Sable','Thorn','Umber','Vale','Wisp','Wren','Zephyr','Coral','Flint','Hollow','Mist','Rook'];
const AR_NB=['fang','heart','blade','wing','shade','storm','born','light','mane','song','fall','crest','claw','root','spark','veil'];

function arDefaults(){return {pts:AR_START,top:AR_START,day:'',used:0,rr:0,seq:0,opp:[],wk:-1,wkTop:AR_START,wkN:0,pend:-1,wins:0,fights:0,log:[]}}
// heroes a ghost may use: normal summon heroes only (no Tower Defense or event heroes)
function arPool(){return CH.filter(c=>c&&!c.td&&!c.ev).map(c=>c.id)}
function fixArena(s){
  const a=s.ar&&typeof s.ar==='object'&&!Array.isArray(s.ar)?s.ar:arDefaults();
  const n=(v,lo,hi,dv)=>isFinite(+v)?Math.max(lo,Math.min(hi,Math.floor(+v))):dv;
  a.pts=n(a.pts,0,1e6,AR_START);a.top=Math.max(a.pts,n(a.top,0,1e6,a.pts));
  a.day=typeof a.day==='string'?a.day:'';a.used=n(a.used,0,AR_TRIES,0);a.rr=n(a.rr,0,1e4,0);a.seq=n(a.seq,0,1e9,0);
  a.wk=n(a.wk,-1,1e7,-1);a.wkTop=n(a.wkTop,0,1e6,a.pts);a.wkN=n(a.wkN,0,1e6,0);a.pend=n(a.pend,-1,AR_RANKS.length-1,-1);
  a.wins=n(a.wins,0,1e9,0);a.fights=Math.max(a.wins,n(a.fights,0,1e9,0));
  const ok=new Set(arPool());
  a.opp=Array.isArray(a.opp)?a.opp.filter(o=>o&&typeof o==='object'&&typeof o.n==='string'&&Array.isArray(o.h)&&o.h.length>=1&&o.h.length<=4&&o.h.every(c=>ok.has(c))&&[0,1,2].includes(o.d)).slice(0,3).map(o=>({n:o.n.slice(0,24),h:o.h.slice(),d:o.d,s:n(o.s,0,1e9,0)})):[];
  a.log=Array.isArray(a.log)?a.log.filter(x=>x&&typeof x.n==='string').slice(0,6).map(x=>({n:x.n.slice(0,24),w:!!x.w,d:[0,1,2].includes(x.d)?x.d:1,p:n(x.p,-1e4,1e4,0)})):[];
  s.ar=a;
}
const arRank=p=>{let k=0;for(let i=0;i<AR_RANKS.length;i++)if(p>=AR_RANKS[i].p)k=i;return k};
const arWeekEnds=()=>((wbWeek()+1)*7-3)*864e5;
// daily tries and opponents reset at local midnight; the week (with the World Boss week) closes the weekly reward
function arState(){
  const a=S.ar,t=today(),w=wbWeek();
  if(a.day!==t){a.day=t;a.used=0;a.rr=0;a.opp=[];mark()}
  if(a.wk!==w){
    if(a.wk>=0&&a.wkN>0)a.pend=Math.max(a.pend,arRank(a.wkTop));
    a.wk=w;a.wkTop=a.pts;a.wkN=0;mark();
  }
  if(a.opp.length<3||!a.opp.every(o=>o.h.every(c=>CH[c])))arFill();
  return a;
}
// one opponent of difficulty d: 4 heroes near the rarity of your team
function arGen(d){
  const a=S.ar,seed=(++a.seq)*7919+((Date.now()/864e5)|0),R=seeded(seed),team=teamUnits(),pool=arPool();
  const avg=team.length?team.reduce((s,u)=>s+CH[u.c].r,0)/team.length:1;
  const h=[];
  for(let k=0;k<4;k++){
    const want=Math.max(0,Math.min(RAR.length-1,Math.round(avg+(R()-.5)*2.2+(d-1)*.6)));
    let cand=[];for(let r=want;r>=0&&!cand.length;r--)cand=byRarity(r).filter(c=>!h.includes(c));
    if(!cand.length)cand=pool.filter(c=>!h.includes(c));
    h.push(cand[Math.floor(R()*cand.length)]);
  }
  const nm=AR_NA[Math.floor(R()*AR_NA.length)]+AR_NB[Math.floor(R()*AR_NB.length)];
  return {n:R()<.4?nm+(10+Math.floor(R()*89)):nm,h,d,s:seed};
}
function arFill(){const a=S.ar;const have=a.opp.map(o=>o.d);for(const d of [0,1,2])if(!have.includes(d))a.opp.push(arGen(d));a.opp.sort((x,y)=>x.d-y.d);a.opp=a.opp.slice(0,3);mark()}
function arReroll(){
  const a=arState(),free=a.rr<1;
  if(!free&&S.gems<AR_REROLL)return toast(`You need ${AR_REROLL} gems.`,'bad');
  if(!free)S.gems-=AR_REROLL;a.rr++;a.opp=[];arFill();save();sfx('coin');openArena();
}
// points for a result; gains shrink a little as you climb
const arGainMul=p=>Math.max(.5,1-(p-AR_START)/2500);
function arWinPts(d,p){return Math.max(4,Math.round(AR_DIFF[d].win*arGainMul(p)))}
function arWinRw(d){let g=500;try{g=expGoldPerHour()}catch(e){logErr(e,'arena gold')}return {gems:AR_DIFF[d].gems,gold:Math.max(100,Math.round(g*AR_DIFF[d].gold))}}
function arLevel(){const t=teamUnits();return t.length?Math.round(t.reduce((s,u)=>s+u.lv,0)/t.length):1}

/* ---- battle ---- */
// your team's strength from a fresh battle: damage per second (attacks and abilities, with auras and crits) and
// effective HP (iron skin, dodge, heals and shields over a fight)
const AR_AB={strike:1,cleave:3,chain:2.6,barrage:6,meteor:5,quake:3,execute:1.6,drain:1,poison:6,mark:1.6,stun:1.2,rage:1.5};
function arMeasure(B){
  let dps=0,hp=0,buff=0,sus=0;const au=B.au;
  for(const a of B.al){const cr=Math.min(100,a.cr+au.cr)/100,hd=a.d*(1+au.dmg/100)*(1+cr*Math.max(0,a.cdm+au.cdm-1)),ab=a.ab,cd=Math.max(1,ab.cd);
    dps+=hd/Math.max(.2,a.sp);
    const f=AR_AB[ab.t];if(f)dps+=hd*f*(ab.t==='rage'?ab.v:ab.v||1)/cd;
    if(ab.t==='warcry'||ab.t==='haste')buff+=ab.v/100*6/cd;
    if(ab.t==='heal'||ab.t==='shield'||ab.t==='revive')sus+=ab.v/100*20/cd;
    hp+=a.max/(1-Math.min(80,a.iron)/100)/(1-Math.min(60,(a.dodge||0)+(a.gdg||0)+(a.tdg||0))/100)*(1+((a.ls||0)+(a.gls||0)+(a.tls||0))/100);
  }
  return {dps:dps*(1+buff),hp:hp*(1+sus+au.regen/100*20)};
}
function newArena(units,o){
  const si=o.s%STAGES.length,B=newBattle(units,{st:si+1,w:1}),D=AR_DIFF[o.d],m=D.m;
  B.ar={o:o.s,d:o.d,n:o.n,h:o.h.slice()};B.mod='arena';B.noLoot=true;B.en=[];B.ev.length=0;B.trialL=arLevel();
  const me=arMeasure(B),cs=o.h.map(c=>CH[c]),sh=cs.reduce((s,c)=>s+ROLES[c.role].h,0),sd=cs.reduce((s,c)=>s+ROLES[c.role].d,0);
  const HP=AR_KH*me.dps*m,DPS=AR_KD*me.hp*m;
  cs.forEach((c,k)=>{const sp=AR_SP[c.role]||2;
    B.en.push(mkEnemy({el:c.el,name:short(c.n),kind:'ghost',hc:c.id,gh:c.role,hue:0,lvl:B.trialL,max:HP*ROLES[c.role].h/sh,d:DPS*ROLES[c.role].d/sd*sp,sp,boss:0,mt:-k*1.3}))});
  B.ev.push({k:'spawn'});return B;
}
// each ghost uses its role's skill every 8 seconds (called from step)
function arSkill(B,e,dt){
  e.mt+=dt;if(e.mt<8)return;e.mt=0;const idx=B.en.indexOf(e);
  switch(e.gh){
    case'vanguard':e.shield=Math.min(e.max*.5,e.shield+e.max*.2);ev(B,{k:'mech',i:idx,txt:'Guard'});break;
    case'striker':{const t=pickAlly(B);if(t)hurtA(B,t,e.d*2,e);ev(B,{k:'mech',i:idx,txt:'Strike'});break}
    case'ranger':{let t=null;for(const a of B.al)if(a.alive&&(!t||a.hp/a.max<t.hp/t.max))t=a;if(t)hurtA(B,t,e.d*1.6,e);ev(B,{k:'mech',i:idx,txt:'Snipe'});break}
    case'mage':for(const a of B.al)if(a.alive)hurtA(B,a,e.d*.6,e);ev(B,{k:'mech',i:idx,txt:'Blast'});break;
    case'support':for(const x of B.en)if(x.alive)x.hp=Math.min(x.max,x.hp+x.max*.12);ev(B,{k:'mech',i:idx,txt:'Mend'});break;
  }
}
function arBusy(){return !!(B&&(B.wb||B.trial||B.dg||B.rift||B.gt))}
function startArena(k){
  const a=arState(),o=a.opp[k],team=teamUnits();
  if(!o||!team.length)return;
  if(a.used>=AR_TRIES)return toast('No Arena fights left today. More at midnight.','bad');
  if(arBusy())return toast('Finish the fight you are in first.','bad');
  closeModal();if(tab!=='battle')showTab('battle');
  if(!(B&&B.ar))campB=B;
  B=newArena(team,o);B._k={n:0,elite:0,shiny:0,boss:0};buildField();renderStagebar();renderTeamList();
  sfx('boss');let tn='';try{tn=' · '+esc(arGhostPlate(o).t.n)}catch(e){logErr(e,'arena plate')}
  ftoast('Arena',`vs ${esc(o.n)}${tn} · ${AR_DIFF[o.d].n}`,1800);
}
function arLeave(){if(!B||!B.ar)return;B=campB;campB=null;if(B){buildField();renderStagebar();renderTeamList()}else startBattle()}
function arEnd(won){
  const {o:seed,d,n,h}=B.ar,a=arState();let vs='';try{vs=arVsHTML({s:seed,d,n,h:h||[]})}catch(e){logErr(e,'arena plate')}
  B=campB;campB=null;if(B){buildField();renderStagebar();renderTeamList()}else startBattle();
  if(a.used>=AR_TRIES){toast('That fight did not count: today\'s Arena fights were already used.','bad',3200);return}
  a.used++;a.fights++;a.wkN++;
  const before=a.pts,rk0=arRank(a.pts),floor=AR_RANKS[arRank(a.top)].p;
  let rw=null;
  if(won){a.pts+=arWinPts(d,a.pts);a.wins++;rw=arWinRw(d);grant(rw);
    const i=a.opp.findIndex(x=>x.s===seed);if(i>=0){a.opp.splice(i,1);a.opp.push(arGen(d));a.opp.sort((x,y)=>x.d-y.d)}
    try{const fl=evAdd(8);if(fl)feedAdd('flake',fl)}catch(e){logErr(e,'arena flakes')}
    track('arWins',1)}
  else a.pts=Math.max(floor,a.pts-AR_DIFF[d].lose);
  a.top=Math.max(a.top,a.pts);a.wkTop=Math.max(a.wkTop,a.pts);
  const rk=arRank(a.pts);if(rk>(S.st.arRank||0)){S.st.arRank=rk;badgeDirty=true}
  const dp=a.pts-before;a.log.unshift({n,w:won,d,p:dp});a.log=a.log.slice(0,6);
  save();sfx(won?'win':'lose');arButton();
  const quiet=!$('#modal').hidden||tab!=='battle';
  const up=rk>rk0;
  if(quiet){toast(won?`Arena win vs ${esc(n)}: +${dp} points ${rwHTML(rw)}`:`Arena loss vs ${esc(n)}: ${dp} points`,won?'gold':'bad',3600);return}
  const left=AR_TRIES-a.used;
  openModal(`<div class="eyebrow" style="color:${won?'var(--gold)':'var(--bad)'}">Arena · ${AR_DIFF[d].n} opponent</div><h2 style="margin:4px 0 6px">${won?'Victory':'Defeat'} vs ${esc(n)}</h2>${vs}
   <div class="arres">${arEmblem(rk,46)}<div><b style="color:${AR_RANKS[rk].c}">${AR_RANKS[rk].n}</b> · <span class="num">${fmt(a.pts)}</span> points <span class="num ${dp>=0?'arup':'ardn'}">${dp>=0?'+':''}${dp}</span>${up?`<div class="arnew">Rank up! You reached ${AR_RANKS[rk].n}.</div>`:''}${!won&&dp===0?'<div class="mute" style="font-size:12.5px">Rank protection kept your points.</div>':''}</div></div>
   ${rw?`<p style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px">${rwHTML(rw)}</p>`:`<p class="mute" style="font-size:13px">Their team was tough. Check their elements before you fight, try an Easy opponent, or power up and come back.</p>`}
   <p class="mute" style="font-size:12.5px;margin-top:8px">${left?`${left} Arena ${left===1?'fight':'fights'} left today.`:'That was today\'s last Arena fight. More at midnight.'}</p>
   <div class="acts"><button class="btn gold" id="arMore">${left?'Next opponent':'Arena'}</button><button class="btn" id="arBack">Back to the campaign</button></div>`,'r6');
  $('#arMore').addEventListener('click',()=>openArena());$('#arBack').addEventListener('click',closeModal);
}

/* ---- name plates (v7.6) ----
   Display only, nothing saved. Your plate: your Profile name, equipped title and frame around your showcase hero.
   A ghost's plate comes from its seed (o.s) and heroes (o.h), so it is the same every time you look: a title (harder
   ghosts with rarer heroes carry rarer titles), the frame that comes with that title most of the time, and its rarest
   hero on show. Uses seeded(), never Math.random. */
function arGhostPlate(o){
  const R=seeded(((o.s|0)^0x2f6b1d)>>>0),hs=(o.h||[]).filter(c=>CH[c]);
  const avg=hs.length?hs.reduce((s,c)=>s+CH[c].r,0)/hs.length:1,d=[0,1,2].includes(o.d)?o.d:1;
  const cap=Math.max(0,Math.min(3,Math.round(avg/2.5)-1+d));
  const r1=R(),tier=Math.max(0,cap-(r1<.5?0:r1<.8?1:2));
  const pool=PT.filter(t=>t.c===tier&&t.id!=='new');
  const t=pool.length?pool[Math.floor(R()*pool.length)]:PTM.new;
  const f=R()<.7?(pfrFor(t.id)||PFRM.none):PFRM.none;
  let h=hs[0];for(const c of hs)if(CH[c].r>CH[h].r)h=c;
  return {t,f,h};
}
function arMyPlate(){let u=null,t=PTM.new,f=PFRM.none,nm=PF_DEFNAME;
  try{u=profHero();t=profTitle();f=profFrame();nm=profNameShow()}catch(e){logErr(e,'arena plate')}
  return {nm,t,f,h:u?u.c:-1,evo:u&&u.evo?1:0}}
// plate HTML: framed hero picture, name, title pill. cls 'me' marks your own
function arPlateHTML(nm,P,cls){const h=P.h>=0&&CH[P.h]?P.h:-1;
  const pic=h>=0?pfrWrap(P.f,`<img class="pfav arpav" src="${heroURI(h,P.evo||0,1,0)}" alt="" style="--pc:${RAR[CH[h].r].c}">`,'pfavw arpw'):'<span class="pfav arpav pfnone">?</span>';
  return `<div class="arplate ${cls||''}" data-arpt="${P.t.id}" data-arpf="${P.f.id}">${pic}<div class="arptx"><b class="arnm">${esc(nm)}</b>${ptPill(P.t,'arpill')}</div></div>`}
function arVsHTML(o){const me=arMyPlate(),g=arGhostPlate(o);
  return `<div class="arvs">${arPlateHTML(me.nm,me,'me')}<span class="arvsx" aria-label="versus">VS</span>${arPlateHTML(o.n,g,'gh')}</div>`}

/* ---- window ---- */
function arEmblem(k,sz){const R=AR_RANKS[k]||AR_RANKS[0],c=R.c,st=Math.min(k,6);
  const pips=Array.from({length:st},(_,i)=>`<circle cx="${32-(st-1)*4+i*8}" cy="50" r="2.6" fill="${c}"/>`).join('');
  return `<svg class="aremb" width="${sz}" height="${sz}" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 54 12v18c0 14-9 24-22 30C19 54 10 44 10 30V12z" fill="#0f1220" stroke="${c}" stroke-width="3"/><path d="M32 12 47 17.5V30c0 9.5-6 17-15 21.5C23 47 17 39.5 17 30V17.5z" fill="${c}" opacity=".22"/><path d="M24 22l8 16 8-16M22 34h20" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${pips}</svg>`}
function arButton(){const b=$('#arBtn');if(!b||!S.ar)return;const a=arState(),n=b.querySelector('.dgn');const left=AR_TRIES-a.used;
  const txt=!S.st.arSeen?'NEW':a.pend>=0?'!':left>0?String(left):'';if(n){n.textContent=txt;n.hidden=!txt;n.classList.toggle('q',a.pend>=0)}}
function arClaim(){const a=arState();if(a.pend<0)return;const R=AR_RANKS[a.pend];a.pend=-1;grant(R.rw);save();sfx('coin');toast(`Weekly Arena reward (${R.n}): ${rwHTML(R.rw)}`,'gold',3600);arButton();openArena()}
function openArena(){
  const a=arState();if(!S.st.arSeen){S.st.arSeen=1;mark();arButton()}
  const rk=arRank(a.pts),R=AR_RANKS[rk],nx=AR_RANKS[rk+1],team=teamUnits(),left=AR_TRIES-a.used,me=team.reduce((s,u)=>s+power(u),0);
  const prog=nx?Math.max(0,Math.min(1,(a.pts-R.p)/(nx.p-R.p))):1,wkR=arRank(a.wkTop);
  const opp=a.opp.map((o,k)=>{const D=AR_DIFF[o.d];
    const g=arGhostPlate(o);
    return `<div class="aropp" style="--dc:${D.c}"><div class="arophd">${arPlateHTML(o.n,g,'gh')}<span class="ardiff">${D.n}</span></div><span class="mute num arpow">Power ~${fmt(Math.round(me*D.m))}</span>
     <div class="arheroes">${o.h.map(c=>`<span class="arh r${CH[c].r}" title="${esc(CH[c].n)} · ${RAR[CH[c].r].n} ${ELEM[CH[c].el].n} ${ROLES[CH[c].role].n}"><img src="${heroURI(c,0,0,0)}" alt="${esc(CH[c].n)}">${elIc(CH[c].el)}</span>`).join('')}</div>
     <div class="arwin mute">Win: <b class="arup">+${arWinPts(o.d,a.pts)}</b> points ${rwHTML(arWinRw(o.d))}</div>
     <button class="btn sm ${o.d===2?'gold':''}" data-arf="${k}" ${left>0&&team.length?'':'disabled'}>Fight</button></div>`}).join('');
  const ranks=AR_RANKS.map((x,i)=>`<div class="arrk${i===rk?' on':''}${i===wkR?' wk':''}">${arEmblem(i,26)}<b style="color:${x.c}">${x.n}</b><span class="mute num">${fmt(x.p)}+</span><span class="arrw">${rwHTML(x.rw)}</span></div>`).join('');
  const log=a.log.length?a.log.map(x=>`<div class="arlog"><span class="${x.w?'arup':'ardn'}">${x.w?'Win':'Loss'}</span><span class="arlnm">vs ${esc(x.n)} <span class="mute">(${AR_DIFF[x.d].n})</span></span><span class="num ${x.p>=0?'arup':'ardn'}">${x.p>=0?'+':''}${x.p}</span></div>`).join(''):'<p class="mute" style="font-size:12.5px">No fights yet.</p>';
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow" style="color:${R.c}">Arena${S.st.arWins?'':' · new mode'}</div><h2 style="margin:2px 0">Arena</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <div class="arme">${(()=>{const m=arMyPlate();return arPlateHTML(m.nm,m,'me big')})()}<div style="min-width:0;flex:1"><div class="arrkln">${arEmblem(rk,30)}<b style="color:${R.c};font-size:18px">${R.n}</b> <span class="num">${fmt(a.pts)} points</span></div>
    <div class="prog y" style="height:7px;margin:5px 0 3px"><i style="width:${Math.round(prog*100)}%"></i></div>
    <div class="mute" style="font-size:12px">${nx?`${fmt(nx.p-a.pts)} to ${nx.n}`:'The top rank!'} · ${fmt(a.wins)} wins · best ${AR_RANKS[arRank(a.top)].n}</div></div></div>
   ${a.pend>=0?`<div class="arpend">${arEmblem(a.pend,34)}<div style="min-width:0;flex:1"><b>Last week's reward: ${AR_RANKS[a.pend].n}</b><div>${rwHTML(AR_RANKS[a.pend].rw)}</div></div><button class="btn sm gold" id="arClaim">Claim</button></div>`:''}
   <p class="mute" style="font-size:12.5px;margin:8px 0 4px">Fight ghost teams of other heroes. Their strength is matched to your team, so Hard means hard at any power. Losses never drop you below your best rank.</p>
   <div class="ph" style="margin-top:6px"><h3>Opponents</h3><span class="mute" style="font-size:12px"><b class="num">${left}/${AR_TRIES}</b> fights left today</span></div>
   <div class="aropps">${opp}</div>
   <div style="display:flex;justify-content:flex-end;margin-top:6px"><button class="btn sm" id="arRr">${a.rr<1?'New opponents (free today)':`New opponents (${AR_REROLL} gems)`}</button></div>
   <div class="ph" style="margin-top:12px"><h3>Weekly reward</h3><span class="mute num" style="font-size:12px">Week ends in ${fmtT((arWeekEnds()-Date.now())/1000)}</span></div>
   <p class="mute" style="font-size:12.5px;margin:0 0 6px">Paid for the highest rank you reach this week${a.wkN?`: <b style="color:${AR_RANKS[wkR].c}">${AR_RANKS[wkR].n}</b> so far`:'. Fight once this week to qualify'}.</p>
   <div class="arranks">${ranks}</div>
   <div class="ph" style="margin-top:12px"><h3>Recent fights</h3></div><div class="arlogs">${log}</div>
   <div class="acts"><button class="btn" id="mClose2">Close</button></div>`,'r6','wide');
  $('#mClose').addEventListener('click',closeModal);$('#mClose2').addEventListener('click',closeModal);
  $('#arRr').addEventListener('click',arReroll);
  if($('#arClaim'))$('#arClaim').addEventListener('click',arClaim);
  $$('#sheet [data-arf]').forEach(b=>b.addEventListener('click',()=>startArena(+b.dataset.arf)));
}
