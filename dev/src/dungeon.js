/* ===================== DAILY DUNGEONS (v3.2) =====================
   One element dungeon a weekday (Mon Fire, Tue Water, Wed Nature, Thu Storm, Fri Light, Sat Shadow); on Sunday all six are open.
   Each dungeon drops its own kind of reward. 3 clears a day (a try is only used when you win, so a defeat costs nothing).
   15 tiers. The highest tier you can pick is one above your best clear in any dungeon, so it grows with your team.
   Battles reuse the Trial Tower enemy scaling (B.trialL with eHP/eDMG) and run as B.dg = {i, t}.
   Save: S.dg = {day, used, q, wk, wkN, wq, best:{el:tier}, tier, sel}  (defaults() + fixDg() in fix()). */
const DG_TRIES=3,DG_TIERS=15;
// append-only: index = dungeon id. si = stage used for the scene, enemies and boss mechanic
const DG=[
 {el:'fire',  n:'Ember Forge',    si:1,drop:'Gear',                 tip:'A piece of gear every clear, rarer on higher tiers.'},
 {el:'water', n:'Tide Sanctum',   si:2,drop:'Trait Orbs',           tip:'Trait Orbs to reroll your heroes\' traits.'},
 {el:'nature',n:'Verdant Grove',  si:0,drop:'Awakening Shards',     tip:'Awakening Shards to awaken your heroes.'},
 {el:'storm', n:'Thunder Vault',  si:5,drop:'Stat Dice',            tip:'Stat Dice to reroll stat grades.'},
 {el:'light', n:'Sunlit Treasury',si:4,drop:'Gold and XP Tomes',    tip:'Piles of gold and XP Tomes.'},
 {el:'shadow',n:'Umbral Archive', si:8,drop:'Orbs, shards and dice', tip:'A little of everything: orbs, dice, and shards on higher tiers.'}];
// getDay(): 0 Sunday .. 6 Saturday. -1 = every dungeon is open
const DG_WEEK=[-1,0,1,2,3,4,5];
const DG_DAYN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const dgL=t=>Math.round(10*Math.pow(1.28,Math.max(1,t)-1));
// daily and weekly dungeon quests (append-only ids)
const DG_Q=[
 {id:'d1',n:'Clear a Daily Dungeon',t:1,rw:{gems:30}},
 {id:'d3',n:'Clear 3 Daily Dungeons today',t:3,rw:{gems:50,dice:1}},
 {id:'w10',wk:1,n:'Clear 10 Daily Dungeons this week',t:10,rw:{ticket:1,shard:1}}];
function dgDefaults(){return {day:'',used:0,q:[],wk:-1,wkN:0,wq:[],best:{},tier:0,sel:-1}}
function fixDg(s){
  const d=s.dg&&typeof s.dg==='object'&&!Array.isArray(s.dg)?s.dg:dgDefaults();
  const n=(v,hi)=>isFinite(+v)?Math.max(0,Math.min(hi,Math.floor(+v))):0;
  d.day=typeof d.day==='string'?d.day:'';d.used=n(d.used,DG_TRIES);d.wk=isFinite(+d.wk)?Math.floor(+d.wk):-1;d.wkN=n(d.wkN,1e6);
  d.q=Array.isArray(d.q)?[...new Set(d.q.filter(id=>DG_Q.some(q=>q.id===id&&!q.wk)))]:[];
  d.wq=Array.isArray(d.wq)?[...new Set(d.wq.filter(id=>DG_Q.some(q=>q.id===id&&q.wk)))]:[];
  const b={};if(d.best&&typeof d.best==='object')for(const k of EKEYS){const v=n(d.best[k],DG_TIERS);if(v)b[k]=v}d.best=b;
  d.tier=n(d.tier,DG_TIERS);d.sel=Number.isInteger(d.sel)&&d.sel>=0&&d.sel<DG.length?d.sel:-1;
  s.dg=d;
}
// reset the daily tries and quests at local midnight, the weekly quest with the World Boss week
function dgState(){const d=S.dg,t=today(),w=wbWeek();if(d.day!==t){d.day=t;d.used=0;d.q=[];mark()}if(d.wk!==w){d.wk=w;d.wkN=0;d.wq=[];mark()}return d}
function dgOpenToday(dt){const k=DG_WEEK[(dt||new Date()).getDay()];return k<0?DG.map((_,i)=>i):[k]}
function dgPick(){const open=dgOpenToday(),d=S.dg;return open.includes(d.sel)?d.sel:open[0]}
const dgMaxTier=()=>Math.min(DG_TIERS,1+Math.max(0,...Object.values(S.dg.best||{})));
function dgTierNow(){const m=dgMaxTier(),t=S.dg.tier|0;return t>=1&&t<=m?t:m}
// what one clear pays (gear for the Ember Forge comes from dgGear)
function dgReward(i,t){
  const r={gems:15+5*t,gold:Math.round(400*t*(1+.25*t))},el=DG[i].el;
  if(el==='water')r.orb=1+Math.floor(t/6);
  else if(el==='nature')r.shard=1+Math.floor(t/7);
  else if(el==='storm')r.dice=2+Math.floor(t/3);
  else if(el==='light'){r.gold*=3;r.tome=2+t;if(t>=8)r.gtome=1+Math.floor((t-8)/4)}
  else if(el==='shadow'){r.orb=1;r.dice=1+Math.floor(t/5);if(t>=5)r.shard=1}
  return r;
}
const dgFirst=t=>({gems:30+10*t});
const dgGearMin=t=>t>=12?4:t>=8?3:t>=4?2:1;
function dgGear(t){
  const g=mkGear(Math.floor(Math.random()*3),gearRarity(dgGearMin(t),1.25),dgL(t));
  return addGear(g,'dg')||{salvaged:true,r:g.r,s:g.s,gold:gearSalvage(g),g};
}
function dgQVal(q){const d=dgState();return q.wk?d.wkN:d.used}
function dgClaimable(){if(!S.dg)return 0;const d=dgState();return DG_Q.filter(q=>dgQVal(q)>=q.t&&!(q.wk?d.wq:d.q).includes(q.id)).length}
function dgButton(){const b=$('#dgBtn');if(!b)return;const d=dgState(),left=DG_TRIES-d.used,c=dgClaimable(),n=b.querySelector('.dgn');
  const txt=c?'!':left>0?String(left):'';if(n){n.textContent=txt;n.hidden=!txt;n.classList.toggle('q',!!c)}}

/* ---- battle ---- */
function newDungeon(units,i,t){
  const D=DG[i],S_=STAGES[D.si],L=dgL(t),B=newBattle(units,{st:D.si+1,w:1});
  B.dg={i,t};B.trialL=L;B.noLoot=true;B.en=[];B.ev.length=0;
  B.en.push(mkEnemy({el:S_.el,name:D.n+' Guardian',kind:S_.boss[1],hue:S_.hue+20,lvl:L+3,max:eHP(L)*5,d:eDMG(L)*1.35,sp:1.9,boss:1,mech:S_.boss[2],mt:0}));
  for(let k=0;k<3;k++){const e=S_.en[k],el=k===2;
    B.en.push(mkEnemy({el:S_.el,name:(el?'Elite ':'')+e[0],kind:e[1],hue:S_.hue+k*14,lvl:L+(el?2:0),max:eHP(L)*1.6*(el?2.4:1),d:eDMG(L)*(el?1.3:1),sp:2+(k%2)*.3,elite:el,boss:0}))}
  B.ev.push({k:'spawn'});return B;
}
function dgBusy(){return !!(B&&(B.wb||B.trial||B.dg||B.rift||B.ar||B.gt))}
function startDungeon(){
  const team=teamUnits(),d=dgState(),i=dgPick(),t=dgTierNow();
  if(!team.length||d.used>=DG_TRIES||(B&&(B.wb||B.trial||B.rift||B.ar||B.gt)))return;
  closeModal();if(tab!=='battle')showTab('battle');
  if(!(B&&B.dg))campB=B;
  B=newDungeon(team,i,t);B._k={n:0,elite:0,shiny:0,boss:0};buildField();renderStagebar();renderTeamList();
  sfx('boss');bossIntro(B.en[0]);
}
function dgLeave(){if(!B||!B.dg)return;B=campB;campB=null;if(B){buildField();renderStagebar();renderTeamList()}else startBattle()}
function dgEnd(won){
  const {i,t}=B.dg,D=DG[i];
  B=campB;campB=null;if(B){buildField();renderStagebar();renderTeamList()}else startBattle();
  const quiet=!$('#modal').hidden||tab!=='battle';
  if(!won){sfx('lose');dgButton();
    if(quiet){toast(`Defeated in the ${esc(D.n)} (no try used)`,'bad');return}
    openModal(`<div class="eyebrow" style="color:var(--bad)">Daily Dungeon · ${esc(D.n)}</div><h2 style="margin:4px 0 6px">Defeated on tier ${t}</h2><p class="mute">No try was used. These enemies are ${ELEM[D.el].n}, so ${ELEM[weakTo(D.el)].n} heroes hit them hardest. Try a lower tier, or power up your team and come back.</p><div class="acts"><button class="btn gold" id="dgRetry">Try again</button><button class="btn" id="dgBack">Back to the campaign</button></div>`);
    $('#dgRetry').addEventListener('click',()=>openDungeon());$('#dgBack').addEventListener('click',closeModal);return}
  const d=dgState();
  if(d.used>=DG_TRIES){sfx('win');toast(`${esc(D.n)} cleared, but today's 3 tries were already used.`,'bad',3200);return}
  d.used++;d.wkN++;
  const rw=dgReward(i,t),first=t>(d.best[D.el]||0),fb=first?dgFirst(t):null;
  grant(rw);if(fb)grant(fb);
  if(first)d.best[D.el]=t;
  let g=null;if(D.el==='fire'){try{g=dgGear(t)}catch(e){logErr(e,'dungeon gear')}}
  {const fl=evAdd(10);if(fl)feedAdd('flake',fl)}
  track('dgClears',1);S.st.dgTop=Math.max(S.st.dgTop||0,t);S.st.dgAll=Object.keys(d.best).length;badgeDirty=true;
  save();sfx('win');dgButton();
  const gH=g?(g.salvaged?` <span style="display:inline-flex;align-items:center;gap:3px">${gearIc(g.g,'s')} sold +${fmt(g.gold)} gold</span>`:` <span style="display:inline-flex;align-items:center;gap:3px">${gearIc(g,'s')} ${esc(gearName(g))}</span>`):'';
  if(quiet){toast(`${esc(D.n)} tier ${t} cleared ${rwHTML(rw)}${gH}`,'gold',3600);return}
  const left=DG_TRIES-d.used;
  openModal(`<div class="eyebrow" style="color:var(--gold)">Daily Dungeon · ${esc(D.n)}</div><h2 style="margin:4px 0 6px">Tier ${t} cleared</h2>
   <p style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px">${rwHTML(rw)}</p>
   ${fb?`<p class="mute" style="font-size:13px;margin-top:6px">First clear of tier ${t} here: ${rwHTML(fb)}${t<DG_TIERS?` · tier ${Math.min(DG_TIERS,t+1)} is now open`:''}</p>`:''}
   ${g?(g.salvaged?`<p class="mute" style="font-size:13px">Gear dropped, but your bag was full or auto-sell took it: +${fmt(g.gold)} gold.</p>`:`<div style="margin-top:8px">${gearCard(g)}</div>`):''}
   <p class="mute" style="font-size:12.5px;margin-top:8px">${left?`${left} ${left===1?'try':'tries'} left today.`:'That was today\'s last try. New tries at midnight.'}${dgClaimable()?' A dungeon quest is ready to claim.':''}</p>
   <div class="acts"><button class="btn gold" id="dgMore">${left?'Go again':'Dungeon quests'}</button><button class="btn" id="dgBack">Back to the campaign</button></div>`,'r6');
  $('#dgMore').addEventListener('click',()=>openDungeon());$('#dgBack').addEventListener('click',closeModal);
}

/* ---- window ---- */
function dgRwLine(i,t){const rw=dgReward(i,t);return rwHTML(rw)+(DG[i].el==='fire'?` <span style="display:inline-flex;align-items:center;gap:3px">${gearIc({s:0,r:dgGearMin(t)},'s')}1 ${GEAR_RAR[dgGearMin(t)].n}+ gear</span>`:'')}
function openDungeon(){
  const d=dgState(),open=dgOpenToday(),i=dgPick(),D=DG[i],S_=STAGES[D.si],t=dgTierNow(),mx=dgMaxTier(),left=DG_TRIES-d.used,team=teamUnits(),wd=new Date().getDay();
  const n=new Date(),mid=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);
  const week=DG_DAYN.map((dn,k)=>({dn,k})).slice(1).concat([{dn:'Sun',k:0}]).map(({dn,k})=>{const di=DG_WEEK[k];
    return `<div class="dgday${k===wd?' now':''}" title="${di<0?'Every dungeon':esc(DG[di].n)}"><b>${dn}</b>${di<0?'<span class="dgall">All</span>':elIc(DG[di].el)}</div>`}).join('');
  const pick=open.length>1?`<div class="dgpick">${open.map(k=>`<button class="btn sm${k===i?' on':''}" data-dgsel="${k}" aria-pressed="${k===i}">${elIc(DG[k].el)}${esc(DG[k].n)}</button>`).join('')}</div>`:'';
  const tiers=Array.from({length:mx},(_,k)=>k+1).map(k=>`<button class="dgt${k===t?' on':''}${k<=(d.best[D.el]||0)?' got':''}" data-dgt="${k}" aria-pressed="${k===t}">${k}</button>`).join('');
  const qs=DG_Q.map(q=>{const v=Math.min(q.t,dgQVal(q)),cl=(q.wk?d.wq:d.q).includes(q.id),done=v>=q.t;
    return `<div class="q${done?' done':''}${cl?' claimed':''}"><div><div class="t">${esc(q.n)}${q.wk?' <span class="mute" style="font-size:11px">(weekly)</span>':''}</div><div class="rw">Reward ${rwHTML(q.rw)}</div></div><button class="btn sm ${done&&!cl?'good':''}" data-dgq="${q.id}" ${done&&!cl?'':'disabled'}>${cl?'Claimed':done?'Claim':`${v}/${q.t}`}</button><div class="prog g"><i style="width:${v/q.t*100}%"></i></div></div>`}).join('');
  openModal(`<div class="ph"><div><div class="eyebrow" style="color:${ELEM[D.el].c}">Daily Dungeon · ${open.length>1?'Sunday: every dungeon is open':'today'}</div><h2 style="margin:2px 0">${esc(D.n)}</h2></div><span class="mute num" style="font-size:12.5px">New tries in ${fmtT((mid-n)/1000)}</span></div>
   <div class="dgweek">${week}</div>${pick}
   <div class="trprev" style="background-image:url(&quot;${sceneURI(S_.key,false)}&quot;)"><div class="trmons"><img src="${monsterURI(S_.boss[1],S_.hue+20,1,0,0,0)}" alt="" class="big">${S_.en.map((e,k)=>`<img src="${monsterURI(e[1],S_.hue+k*14,0,k===2,0,0)}" alt="">`).join('')}</div></div>
   <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${elChip(D.el)}<span class="mchip">Weak to ${elIc(weakTo(D.el))}${ELEM[weakTo(D.el)].n}</span><span class="mchip mod" title="${esc(MODS[S_.mod].tip)}">${esc(MODS[S_.mod].n)}</span><span class="mchip">Enemies Lv ${dgL(t)}</span><span class="mchip thr">Drops: ${esc(D.drop)}</span></div>
   <p class="mute" style="font-size:12.5px;margin-top:6px">${esc(D.tip)} ${esc(MODS[S_.mod].tip)} The guardian: ${esc(MECH[S_.boss[2]])}</p>
   <div class="ph" style="margin-top:10px"><h3>Tier</h3><span class="mute" style="font-size:12px">Clear a tier in any dungeon to open the next (up to ${DG_TIERS})</span></div>
   <div class="dgtiers">${tiers}</div>
   <div class="stats4 dgst" style="margin:10px 0"><div class="stat"><div class="v">${left}/${DG_TRIES}</div><div class="k">Tries today</div></div><div class="stat"><div class="v">${d.best[D.el]||0}</div><div class="k">Best tier here</div></div></div>
   <div class="ph"><h3>Each clear</h3></div><p style="display:flex;flex-wrap:wrap;gap:10px">${dgRwLine(i,t)}</p>
   ${t>(d.best[D.el]||0)?`<p class="mute" style="font-size:12px;margin-top:4px">First clear of tier ${t} here adds ${rwHTML(dgFirst(t))}</p>`:''}
   <p class="mute" style="font-size:12px;margin-top:6px">A try is only used when you win.</p>
   <div class="ph" style="margin-top:12px"><h3>Dungeon quests</h3></div><div class="qlist">${qs}</div>
   <div class="acts"><button class="btn gold" id="dgGo" ${left>0&&team.length?'':'disabled'}>${!team.length?'Add heroes to your team first':left>0?`Enter tier ${t} (${left} left today)`:'No tries left today'}</button><button class="btn" id="mClose">Close</button></div>`,'r6','wide');
  $('#mClose').addEventListener('click',closeModal);
  $('#dgGo').addEventListener('click',startDungeon);
  $$('#sheet [data-dgsel]').forEach(b=>b.addEventListener('click',()=>{S.dg.sel=+b.dataset.dgsel;save();openDungeon()}));
  $$('#sheet [data-dgt]').forEach(b=>b.addEventListener('click',()=>{S.dg.tier=+b.dataset.dgt;save();openDungeon()}));
  $$('#sheet [data-dgq]').forEach(b=>b.addEventListener('click',()=>claimDgQ(b.dataset.dgq)));
}
function claimDgQ(id){
  const q=DG_Q.find(x=>x.id===id),d=dgState();if(!q)return;const list=q.wk?d.wq:d.q;
  if(list.includes(id)||dgQVal(q)<q.t)return;
  list.push(id);grant(q.rw);ssAdd('dungeon');save();sfx('coin');toast(`Dungeon quest: ${rwHTML(q.rw)}`,'good');dgButton();openDungeon();
}
