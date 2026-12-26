/* ===================== TOWER DEFENSE: UI ===================== */
let T=null,tdArm=-1,tdSel=null,tdPtr=null,tdFx=[],tdSideSig='',tdHotSig='',tdTopSig='',tdSelMap=null,tdTowerRes=null;
const TD_TOK1=150,TD_TOK10=1350,TD_PITY=60;
const TD_RATES=[0,42,30,18,7.5,2,.8,.5,0,0,0];
const TD_DAILY_RW={tokens:250,gems:150,ticket:1};
const TD_EXCH=[{k:'tome',n:1,p:30},{k:'dice',n:1,p:90},{k:'ticket',n:1,p:140},{k:'orb',n:1,p:220},{k:'shard',n:1,p:260},{k:'gtome',n:1,p:400},{k:'mutagen',n:1,p:600}];
const tdUnlocked=i=>i===0||(i===4?S.td.wins[1]>0:S.td.wins[i-1]>0);
const tdLoadout=()=>S.td.loadout.map(getU).filter(Boolean);
const _img={};function img(src){let i=_img[src];if(!i){i=_img[src]=new Image();i.src=src}return i}
const tdLive=()=>T&&!T.paused&&(T.phase==='wave'||T.phase==='between');
const tdHolds=()=>T&&!T.paused&&tab==='defense';
function tdBestLoadout(){const seen=new Set(),out=[];for(const u of S.units.slice().sort((a,b)=>power(b)-power(a))){if(seen.has(u.c))continue;seen.add(u.c);out.push(u.id);if(out.length>=5)break}return out}
function tdDiffOk(mi,d){if(TD_MAPS[mi].endless)return d===0;return d===0||(d===1?S.td.wins[mi]>0:S.td.hw[mi]>0)}
function tdDaily(){const d=today(),R=seeded(+d.replace(/-/g,'')*7+3),hi=[3,2,1,0].find(i=>tdUnlocked(i)),mi=Math.min(Math.floor(R()*4),hi);const pool=TD_MODS.filter(x=>x.k!=='sudden'&&x.k!=='nobank').map(x=>x.k),mods=[];while(mods.length<3)mods.push(pool.splice(Math.floor(R()*pool.length),1)[0]);return {d,mi,mods}}
const tdModChip=(k,on)=>{const m=TD_MODS.find(x=>x.k===k);return `<span class="mchip mod" title="${esc(m.d)}">${esc(m.n)}${on?'':''}</span>`};
function tdPause(){if(T&&(T.phase==='wave'||T.phase==='between')&&!T.paused){T.paused=true;if(tab==='defense')tdOverlay()}}

// v5.6: boss waves of the chosen map in the lobby, and a heads-up in the next-wave panel before a boss
function tdBossIntel(m,mods){
  if(m.endless)return `<div class="tdboss" id="tdBossIntel"><span class="eyebrow">Bosses</span><span>A boss every 10 waves. Enemies get new tricks as you go deeper.</span></div>`;
  const ws=tdBossWaves(m,new Set(mods||[])),mid=ws.filter(w=>w<m.waves),mi=TD_MAPS.indexOf(m),g=tdGuards(mi);
  return `<div class="tdboss" id="tdBossIntel"><span class="eyebrow">Bosses</span><span>${mid.length?`Wave${mid.length>1?'s':''} ${mid.join(', ')} · `:''}<b>Final boss at wave ${m.waves}</b>: stuns units near it for ${fmtS(tdStunS(mi,true))} and calls ${g} guard${g===1?'':'s'}. If it reaches your base the match ends.</span></div>`;
}
const fmtS=s=>(Math.round(s*10)/10)+' s';
// v6.0 Ready to Defend: how far this loadout should get on the chosen map (recpower.js tdPlan), and what to watch out for
function tdRecIntel(lo,mi,diff,mods){
  try{const m=TD_MAPS[mi];if(!lo.length||!m)return '';
    const P=tdPlan(lo,mi,diff,mods,60,tdPlanPet());if(!P)return '';
    const all=!P.endless&&P.reach>=P.waves,st=P.endless?(P.reach>=45?'ok':P.reach>=15?'close':'low'):all?'ok':P.worst>=.75?'close':'low';
    const hard=P.rows[P.wi-1],bossW=tdBossWaves(m,new Set(mods||[])),wb=w=>bossW.includes(w)?(w>=m.waves&&!P.endless?' (final boss)':' (boss)'):'';
    const head=P.endless?`Your loadout should last about ${P.reach} wave${P.reach===1?'':'s'}`:all?`Your loadout should hold all ${P.waves} waves`:`Your loadout should hold to about wave ${P.reach} of ${P.waves}`;
    const next=P.endless?P.rows[Math.min(P.rows.length-1,P.reach)]:all?hard:P.rows[Math.min(P.rows.length-1,P.reach)];
    const detail=next?(all?`Hardest: wave ${next.w}${wb(next.w)}, about ${recFmt(next.need)} damage a second needed, you can field about ${recFmt(next.have)}.`:`Wave ${next.w}${wb(next.w)} needs about ${recFmt(next.need)} damage a second; with the cash you will have by then your loadout fields about ${recFmt(next.have)}.`):'';
    const warn=[],start=Math.round(m.cash*((mods||[]).includes('broke')?.5:1)),cheap=Math.min(...lo.map(u=>TD_COST[CH[u.c].r]));
    if(cheap>start)warn.push(`None of these heroes fits your starting cash ($${fmt(start)}; the cheapest costs $${fmt(cheap)}). Add a cheaper hero to open with.`);
    const T0={m,diff:diff|0,M:new Set(mods||[])},n=P.endless?50:m.waves;let fly=0,hid=0;
    for(let w=1;w<=n&&!(fly&&hid);w++)for(const x of tdWaveList(m,w,T0)){if(x.tr.flying&&!fly)fly=w;if(x.tr.hidden&&!hid)hid=w}
    const B=lo.map(u=>tdBase(u));
    if(fly&&!B.some(b=>b.air))warn.push(`Flying enemies come from wave ${fly} and none of these heroes can hit them. Bring a Ranger, Mage or Support.`);
    if(hid&&!B.some(b=>b.det||b.detAura||b.role==='support'))warn.push(`Hidden enemies come from wave ${hid}: bring a Ranger, or upgrade a unit to 3 so it sees them.`);
    const tip=st==='ok'?'Ready: a good start. Goldie and upgrades in the right spots make it easier still.':st==='close'?'Close: upgrade your best units before boss waves, add Goldie early, or train the heroes in your loadout.':'Tough for now: level up, train or evolve your loadout heroes, try a lower difficulty, or bring heroes that upgrade more.';
    return `<div class="recline ${st} tdrec" id="tdRecIntel"><span class="recdot"></span><div style="min-width:0"><b>${head}</b><div class="mute" style="font-size:12px">${detail}</div><div class="mute" style="font-size:12px">${tip}</div>${warn.map(w=>`<div class="tdwarn">${esc(w)}</div>`).join('')}</div><span class="recw">${REC_WORD[st]}</span></div>`;
  }catch(e){logErr(e,'td rec');return ''}
}
// in a match: the next wave's need against the damage your units deal now
function tdRecNext(T,nw){
  try{if(!T||(!T.m.endless&&nw>T.m.waves))return '';
    const need=tdNeedRaw(T.mi,nw,T.diff,T.mods),have=T.towers.reduce((a,t)=>a+tdDps(T,t),0);
    if(tdNeedC(T.mi,nw)<.002){const st='ok';return `<div class="skill tdnext ${st}" id="tdRecNext" data-w="1"><span class="k">Wave ${nw} is a warm-up <span class="recw">Easy</span></span>${have>0?'Your units can handle it. Save some cash for the waves after it.':'A unit or two will do. A few enemies slipping through costs only a little base HP.'}</div>`}
    const st=recState(have,need);
    return `<div class="skill tdnext ${st}" id="tdRecNext"><span class="k">Wave ${nw} needs about ${recFmt(need)} damage a second <span class="recw">${REC_WORD[st]}</span></span>Your units deal about <b id="tdRecHave">${recFmt(have)}</b> now. ${st==='ok'?'You should hold it.':st==='close'?'Close: an upgrade or two before it starts can tip it.':'Spend your cash on placing and upgrading units before it starts.'}</div>`;
  }catch(e){logErr(e,'td rec next');return ''}
}

function tdBossTip(T,list){
  if(!list||!list.length||T.phase==='wave')return '';
  const fin=list.some(x=>x.t==='fboss'),boss=fin||list.some(x=>x.t==='boss');if(!boss)return '';
  return `<div class="skill tdbtip" id="tdBossTip"><span class="k" style="color:#ff8a9a">${fin?'Final boss next':'Boss next'}</span>${fin?`It ends the match if it reaches your base. It stuns units near it every 7 s for ${fmtS(tdStunS(T.mi,true))} and calls ${tdGuards(T.mi)} guards. Spend your cash on upgrades first and spread your strongest units along the road.`:`Bosses stun units near them every 9 s. Upgrade your best units before it arrives.`}</div>`;
}
function renderDefense(){
  const v=$('#v-defense');
  if(T){if(!$('#tdc'))buildMatch();tdOverlay();return}
  if(tdSelMap==null)tdSelMap=Math.min(S.td.map||0,TD_MAPS.length-1);if(!tdUnlocked(tdSelMap))tdSelMap=0;
  const sel=S.td.sel;if(!tdDiffOk(tdSelMap,sel.diff))sel.diff=0;
  const lo=tdLoadout(),dy=tdDaily(),dyDone=S.td.daily.day===dy.d&&S.td.daily.done;
  const pip=(on,c,t)=>`<i class="${on?'on':''}" style="--pc:${c}" title="${t}"></i>`;
  const maps=TD_MAPS.map((m,i)=>{const un=tdUnlocked(i),Lhi=m.endless?'∞':tdLevel(m,m.waves);
    return `<button class="stile tdmap${un?'':' lock'}${tdSelMap===i?' cur':''}" data-map="${i}" ${un?'':'disabled'} style="background-image:url(&quot;${sceneURI(m.key,false)}&quot;)"><span class="st">${un?(m.endless?(S.td.best[i]?`BEST ${S.td.best[i]}`:'ENDLESS'):`<span class="dpips">${pip(S.td.wins[i],'#7ef0b0','Standard')}${pip(S.td.hw[i],'#ffb347','Heroic')}${pip(S.td.mw[i],'#ff4d8d','Mythic')}</span>`):'LOCKED'}</span><span class="rel"><span class="dchip d${i}">${m.diff}</span></span><div class="b"><div class="eyebrow" style="color:#c8ccf0">${m.endless?'Endless waves':m.waves+' waves'} · Lv ${m.L0}–${Lhi}</div><h4>${esc(m.n)} <span class="tstars">${[0,1,2].map(j=>`<i class="${S.td.stars[i]&(1<<j)?'on':''}">★</i>`).join('')}</span></h4><div class="s">${un?(m.endless?'How long can you last?':`Win: ${m.tok} tokens, ${m.gems} gems${S.td.wins[i]?'':` · first win +${m.first} gems`}`):i===4?'Win on Normal to unlock':`Win ${esc(TD_MAPS[i-1].n)} to unlock`}</div></div></button>`}).join('');
  const m0=TD_MAPS[tdSelMap],mul=TD_DIFF[sel.diff].rw*tdModMul(sel.mods);
  const diffSeg=m0.endless?'':`<div class="seg" role="group" aria-label="Difficulty">${TD_DIFF.map((d,i)=>{const ok=tdDiffOk(tdSelMap,i);return `<button data-diff="${i}" aria-pressed="${sel.diff===i}" ${ok?'':'disabled'} title="${ok?`${d.n}: enemies +${d.lv} levels and tougher, rewards x${d.rw}`:i===1?'Win Standard on this map first':'Win Heroic on this map first'}">${ok?'':svgi('lock',12)+' '}${d.n}</button>`}).join('')}</div>`;
  const modChips=TD_MODS.map(x=>`<button class="chip modc" data-mod="${x.k}" aria-pressed="${sel.mods.includes(x.k)}" title="${esc(x.d)}">${esc(x.n)} <b>+${Math.round(x.rw*100)}%</b></button>`).join('');
  const slots=Array.from({length:5},(_,i)=>{const u=lo[i];if(!u)return `<button class="slot" data-lslot="${i}">Empty slot<span class="dim" style="font-size:11px">Tap to choose</span></button>`;const c=CH[u.c],b=tdBase(u);return `<button class="slot f r${c.r}" data-lslot="${i}"><img src="${heroURI(u.c,u.evo,0,0)}" alt=""><span class="n">${elIc(c.el)}${esc(short(uname(u)))}</span><span class="p">$${fmt(TD_COST[c.r])} · ${TD_UPMAX[c.r]} up</span><span class="caps">${b.det?'<i title="Sees hidden enemies">DET</i>':''}${b.air?'<i title="Can hit flying enemies">AIR</i>':''}</span></button>`}).join('')+
    `<button class="slot f r4 bankslot${S.td.bankT==='golden'?' gold':''}" id="bankSlot" title="Roll Goldie's trait"><img src="${bankerURI(0,0,S.td.bankT==='golden')}" alt=""><span class="n">${S.td.bankT==='golden'?'Golden Goldie':'Goldie'}</span><span class="p" style="color:${BTR[S.td.bankT].c}">${S.td.bankT==='none'?'Tap to roll a trait':BTR[S.td.bankT].n+' trait'}</span></button>`;
  const L=luck(),w=TD_RATES.map((x,i)=>x*(i>=3?L:1)),tot=w.reduce((a,b)=>a+b,0);
  const rates=TD_RATES.map((x,i)=>x?`<div class="r${i}"><i></i><span>${RAR[i].n}: ${tdPool(i).map(id=>esc(short(CH[id].n))).join(', ')}</span><span class="p">${(w[i]/tot*100).toFixed(w[i]/tot<.01?2:1)}%</span></div>`:'').join('');
  const exch=TD_EXCH.map((e,i)=>`<button class="btn sm" data-ex="${i}" data-c="tokens" data-p="${e.p}" ${S.td.tokens<e.p?'disabled':''}>${ic(e.k,'s')} ${esc(iname(e.k))} <span class="cost">${ic('tokens','s')}${e.p}</span></button>`).join('');
  const rec=TD_MAPS.map((m,i)=>`<span class="mute">${esc(m.n)}</span><span>${m.endless?`best wave ${S.td.best[i]}`:`${S.td.wins[i]} / ${S.td.hw[i]} / ${S.td.mw[i]} wins · best ${S.td.best[i]}`}</span>`).join('');
  const now=new Date(),mid=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  v.innerHTML=`<div class="panel tdhead"><div style="min-width:0"><div class="eyebrow" style="color:var(--gold)">Tower Defense</div><h2 style="font-size:24px;margin:2px 0 6px">Hold the gate</h2><p class="mute" style="font-size:13px;max-width:72ch">Place your heroes beside the path and stop the mobs before they reach your base. Each match has its own <b style="color:#7ef0b0">cash</b> that resets when it ends. Clear waves for <b style="color:var(--gold)">Tokens</b> and spend them on the Tower banner. Watch for hidden and flying enemies on harder maps: Rangers and detection heroes see hidden ones, and Strikers and Vanguards can't hit fliers.</p></div><div class="tokbox">${ic('tokens','l')}<div><div class="eyebrow">Tokens</div><div class="cnt num" id="tdTok">${fmt(S.td.tokens)}</div></div></div></div>
  <div class="tdl">
   <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
    <div class="panel tddaily"><div class="ph"><div><div class="eyebrow" style="color:var(--gold)">Daily Challenge</div><h3 style="margin-top:2px">${esc(TD_MAPS[dy.mi].n)}</h3></div><span class="timer num" id="tdDT">Resets in ${fmtT((mid-now)/1000)}</span></div>
     <div class="sb-chips">${dy.mods.map(k=>tdModChip(k)).join('')}<span class="mute" style="font-size:12px">Rewards x${tdModMul(dy.mods).toFixed(2)}</span></div>
     <div class="acts" style="align-items:center;margin-top:10px"><button class="btn gold" id="tdDaily" ${lo.length?'':'disabled'}>${dyDone?'Play again':'Take the challenge'}</button><span class="mute" style="font-size:12.5px">${dyDone?'Completed today. Come back tomorrow for a new one.':`First win today: ${rwHTML(TD_DAILY_RW)}`}</span></div></div>
    <div class="panel"><div class="ph"><h3>Choose a map</h3></div><div class="mapgrid">${maps}</div>
     <div class="tdopts"><div><div class="eyebrow" style="margin-bottom:6px">Difficulty</div>${diffSeg||'<span class="mute" style="font-size:12.5px">Endless runs on Standard. Modifiers still raise rewards.</span>'}</div>
      <div><div class="eyebrow" style="margin-bottom:6px">Modifiers <span class="mute" style="text-transform:none;letter-spacing:0">(each one makes the match harder and pays more)</span></div><div class="modgrid">${modChips}</div></div></div>
     ${tdBossIntel(m0,sel.mods)}${tdRecIntel(lo,tdSelMap,m0.endless?0:sel.diff,sel.mods)}${tdPetIntel()}<div class="tdmis"><div class="eyebrow" style="margin-bottom:6px">Star missions · ${esc(m0.n)}</div>${tdStarDefs(tdSelMap).map((d,j)=>{const got=S.td.stars[tdSelMap]&(1<<j);return `<div class="tdm${got?' got':''}"><span class="st">★</span><span>${esc(d.n)}</span><span class="rw">${got?'Done':rwHTML(tdStarRw(tdSelMap,j))}</span></div>`}).join('')}</div>
     <div class="acts" style="align-items:center"><button class="btn gold" id="tdStart" ${lo.length?'':'disabled'}>Defend ${esc(m0.n)}${m0.endless?'':' · '+TD_DIFF[sel.diff].n}</button><span class="mute" style="font-size:12.5px">${lo.length?`Rewards <b style="color:var(--gold)">x${mul.toFixed(2)}</b> · start with $${fmt(Math.round(m0.cash*(sel.mods.includes('broke')?.5:1)))} · base HP ${sel.mods.includes('sudden')?1:sel.mods.includes('fragile')?40:m0.hp}`:'Pick at least one hero for your loadout first.'}</span></div></div>
    <div class="panel"><div class="ph"><h3>Loadout</h3><div style="display:flex;gap:6px"><button class="btn sm" id="tdEdit">Edit</button><button class="btn sm pri" id="tdAuto">Auto-pick best</button></div></div>
     <div class="teamrow tdslots">${slots}</div><div class="synrow">${synChips(lo)}</div>
     <p class="mute" style="font-size:12px;margin-top:8px">Up to five different heroes plus Goldie the Banker. Rarer heroes cost more to place but upgrade more times (Common 2, up to Secret 10). DET marks heroes that see hidden enemies, AIR marks heroes that can hit flying ones. Any hero gains detection at upgrade 3.</p></div>
   </div>
   <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
    <div class="panel"><div class="ph"><h3>Tower banner</h3><span class="mute num" style="font-size:12px">Pity ${S.td.pity}/${TD_PITY}</span></div>
     <div class="banner" style="min-height:180px"><div class="arts">${[CH.findIndex(c=>c.td&&c.r===5),CH.findIndex(c=>c.td&&c.r===6),CH.findIndex(c=>c.td&&c.r===7)].map(i=>`<img src="${heroURI(i,0,0,1)}" alt="">`).join('')}</div><div class="cap"><div class="eyebrow" style="color:var(--gold)">Tower Defense exclusives</div><h2 style="font-size:19px">${CH.filter(c=>c.td).length} heroes you can't get anywhere else</h2><p>They fight in both modes.</p></div></div>
     <div class="sbtns"><button class="btn pri" id="tdS1" ${S.td.tokens<TD_TOK1?'disabled':''}>Summon x1 <span class="cost">${ic('tokens','s')}${TD_TOK1}</span></button><button class="btn gold" id="tdS10" ${S.td.tokens<TD_TOK10?'disabled':''}>Summon x10 <span class="cost">${ic('tokens','s')}${fmt(TD_TOK10)}</span></button></div>
     <details style="margin-top:10px"><summary class="mute" style="cursor:pointer;font-weight:600;font-size:13px">Rates (luck x${L.toFixed(2)})</summary><div class="rates tdrates">${rates}</div><p class="mute" style="font-size:11.5px;margin-top:6px">A Legendary or better is guaranteed within ${TD_PITY} summons.</p></details>
     <div id="tdRes" style="margin-top:10px"></div></div>
    <div class="panel"><div class="ph"><h3>Enemy types</h3></div><div class="kv" style="grid-template-columns:auto 1fr">${Object.keys(TD_ATTR).map(k=>`<span class="achip a-${k}">${TD_ATTR[k].n}</span><span class="mute" style="text-align:left;font-weight:500;font-size:12px">${esc(TD_ATTR[k].tip)}</span>`).join('')}</div></div>
    <div class="panel"><div class="ph"><h3>Token exchange</h3></div><div style="display:flex;flex-wrap:wrap;gap:6px">${exch}</div></div>
    <div class="panel"><div class="ph"><h3>Records</h3><span class="mute" style="font-size:11.5px">Standard / Heroic / Mythic</span></div><div class="kv">${rec}<span class="mute">Daily challenges won</span><span>${S.td.daily.count||0}</span></div></div>
   </div>
  </div>`;
  $$('#v-defense [data-map]').forEach(b=>b.addEventListener('click',()=>{tdSelMap=+b.dataset.map;S.td.map=tdSelMap;renderDefense()}));
  $$('#v-defense [data-diff]').forEach(b=>b.addEventListener('click',()=>{sel.diff=+b.dataset.diff;mark();renderDefense()}));
  $$('#v-defense [data-mod]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.mod;sel.mods=sel.mods.includes(k)?sel.mods.filter(x=>x!==k):[...sel.mods,k];if(k==='sudden'&&sel.mods.includes('sudden'))sel.mods=sel.mods.filter(x=>x!=='fragile');if(k==='fragile'&&sel.mods.includes('fragile'))sel.mods=sel.mods.filter(x=>x!=='sudden');mark();renderDefense()}));
  $('#tdStart').addEventListener('click',()=>tdStartMatch(tdSelMap,{diff:m0.endless?0:sel.diff,mods:sel.mods.slice()}));
  $('#tdDaily').addEventListener('click',()=>tdStartMatch(dy.mi,{diff:0,mods:dy.mods,daily:true}));
  $('#tdEdit').addEventListener('click',tdPicker);
  $$('#v-defense [data-lslot]').forEach(b=>b.addEventListener('click',tdPicker));
  const bs=$('#bankSlot');if(bs)bs.addEventListener('click',()=>openBank());
  $('#tdAuto').addEventListener('click',()=>{S.td.loadout=tdBestLoadout();save();renderDefense();toast('Loadout set to your strongest different heroes','good')});
  $('#tdS1').addEventListener('click',()=>tdSummon(1));$('#tdS10').addEventListener('click',()=>tdSummon(10));
  $$('#v-defense [data-ex]').forEach(b=>b.addEventListener('click',()=>{const e=TD_EXCH[+b.dataset.ex];if(!spend('tokens',e.p))return;grant({[e.k]:e.n});save();toast(`Bought ${esc(iname(e.k))}`,'good');renderDefense()}));
}
function tdPicker(){
  const sel=new Set(S.td.loadout.filter(id=>getU(id)));
  const draw=()=>{
    const list=S.units.slice().sort((a,b)=>power(b)-power(a));
    openModal(`<div class="ph"><h2>Tower loadout</h2><span class="mute">${sel.size}/5 chosen</span></div><p class="mute" style="font-size:12.5px;margin-bottom:10px">Tap heroes to add or remove them. Each hero type can go in once. Cost, upgrade cap and placement limit come from rarity. Damage comes from the hero's own stats, level and evolution.</p>
     <div class="hgrid">${list.map(u=>{const c=CH[u.c],R=TD_ROLE[c.role];return `<button class="hcard r${c.r}${sel.has(u.id)?' sel':''}" data-pid="${u.id}"><div class="in"><img class="art" src="${heroURI(u.c,u.evo,1,0)}" alt="" loading="lazy"><div class="info"><div class="rt">${RAR[c.r].n}</div><div class="nm">${esc(uname(u))}</div><div class="meta"><span>$${fmt(TD_COST[c.r])}</span><span>${TD_UPMAX[c.r]} up · x${TD_LIMIT[c.r]}</span></div><div class="meta"><span>${ROLES[c.role].n}</span><span>Lv ${u.lv}</span></div></div></div></button>`}).join('')||'<p class="mute">Summon some heroes first.</p>'}</div>
     <div class="acts"><button class="btn gold" id="pkDone">Done</button><button class="btn" id="pkClear">Clear</button></div>`,null,'wide');
    $$('#sheet [data-pid]').forEach(b=>b.addEventListener('click',()=>{const id=+b.dataset.pid;if(sel.has(id))sel.delete(id);else if(sel.size>=5){toast('Your loadout holds 5 heroes.','bad');return}else if([...sel].some(x=>{const a=getU(x);return a&&a.c===getU(id).c})){toast('That hero is already in your loadout. Each hero type can go in once.','bad');return}else sel.add(id);const y=$('#sheet').scrollTop;draw();$('#sheet').scrollTop=y}));
    $('#pkDone').addEventListener('click',()=>{S.td.loadout=[...sel];save();closeModal();renderDefense()});
    $('#pkClear').addEventListener('click',()=>{sel.clear();draw()});
  };
  draw();
}
async function tdSummon(n){
  const cost=n===1?TD_TOK1:TD_TOK10;if(S.td.tokens<cost)return;
  const space=S.storage-S.units.length;if(space<n){openStorage(true);return}
  S.td.tokens-=cost;const L=luck(),res=[];
  for(let i=0;i<n;i++){
    const w=TD_RATES.map((x,r)=>x*(r>=3?L:1));if(S.td.pity>=TD_PITY-1)for(let r=0;r<4;r++)w[r]=0;
    const r=pickW(w),pool=tdPool(r),u=mkUnit(pool[Math.floor(Math.random()*pool.length)],S.uid++,L);
    S.td.pity=r>=4?0:S.td.pity+1;res.push(u);
  }
  S.td.pulls+=n;track('summons',n);
  const news=[];let g=0;for(const u of res){const nw=!S.seen[u.c];news.push(nw);if(nw){S.seen[u.c]=1;g+=RAR[CH[u.c].r].idx}}
  S.gems+=g;S.units.push(...res);
  for(const u of res)if(S.td.loadout.length<5&&!S.td.loadout.some(id=>{const a=getU(id);return a&&a.c===u.c}))S.td.loadout.push(u.id);
  const best=Math.max(...res.map(u=>CH[u.c].r));S.st.best=Math.max(S.st.best,best);
  const mons=res.filter(u=>u.t==='monarch');if(mons.length)S.st.monarch+=mons.length;
  save();renderDefense();
  if(S.set.cut&&(mons.length||best>=4))await playCut(mons.length?'m':'r',mons[0]||res.find(u=>CH[u.c].r===best));
  $('#tdRes').innerHTML=`<div class="rsum">Best: <b class="rt r${best}" style="font-size:12px">${RAR[best].n}</b>${g?` · new to your Index (+${g} gems)`:''}</div><div class="rgrid">${res.map((u,i)=>`<div class="rc on">${cardHTML(u,{isNew:news[i]})}</div>`).join('')}</div>`;
  $$('#tdRes [data-id]').forEach(b=>b.addEventListener('click',()=>openUnit(+b.dataset.id)));
  badgeDirty=true;
}

/* ---------- match ---------- */
function tdStartMatch(mi,opt){
  opt=Object.assign({diff:0,mods:[]},opt||{},{bank:S.td.bankT});
  const lo=tdLoadout();if(!lo.length||!tdUnlocked(mi))return;
  if(!opt.daily&&!tdDiffOk(mi,opt.diff||0))opt.diff=0;
  try{const A=typeof petActive==='function'?petActive():null;opt.pet=A?{k:A.p.k,lv:A.lv}:null}catch(e){logErr(e,'defense pet');opt.pet=null}
  T=tdNew(mi,lo,opt);T.speed=S.td.speed||1;T.autoNext=S.td.auto!==false;T.autoUp=!!S.td.autoUp;tdArm=-1;tdSel=null;tdFx=[];tdSideSig=tdHotSig=tdTopSig='';
  S.td.map=mi;save();buildMatch();tdToast('Place your units','Then press Start wave 1');
}
function buildMatch(){
  const m=T.m;
  $('#v-defense').innerHTML=`<div class="panel tdbar"><div style="min-width:0"><div class="eyebrow"><span class="dchip d${T.mi}">${m.diff}</span> ${esc(m.n)}${T.diff?` · <b style="color:${T.diff===2?'#ff4d8d':'#ffb347'}">${TD_DIFF[T.diff].n}</b>`:''}${T.daily?' · <b style="color:var(--gold)">Daily Challenge</b>':''}</div><h2 id="tdWave"></h2>${T.mods.length?`<div class="sb-chips" style="margin-top:4px">${T.mods.map(k=>tdModChip(k)).join('')}<span class="mute" style="font-size:11.5px">Rewards x${T.rwMul.toFixed(2)}</span></div>`:T.diff?`<div class="mute" style="font-size:11.5px">Rewards x${T.rwMul.toFixed(2)}</div>`:''}</div>
   <div class="tdstat"><div class="hpw"><div class="hpl"><span>Base</span><b class="num" id="tdHpT"></b></div><div class="bar" style="height:10px"><i id="tdHp" style="background:linear-gradient(90deg,#ff4d6d,#ffb347)"></i></div></div><div class="cashb">${ic('cash','l')}<b class="num" id="tdCash"></b></div></div>
   <div class="tdctl"><div class="seg" id="tdSpd">${[1,2,3].map(s=>`<button data-tsp="${s}" aria-pressed="${T.speed===s}">${s}x</button>`).join('')}</div><button class="btn sm" id="tdAutoN" title="Start the next wave automatically after 6 seconds">${T.autoNext?'Auto waves: on':'Auto waves: off'}</button><button class="btn sm" id="tdAutoU" title="Spend cash on the best-value upgrade for your placed heroes. It pauses while you are choosing where to place a unit.">${T.autoUp?'Auto upgrade: on':'Auto upgrade: off'}</button><button class="btn sm b3b" id="td3B" aria-pressed="false" title="See this map in 3D"><svg class="ui" viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>3D</button><button class="btn sm" id="tdPauseB">Pause</button><button class="btn sm danger" id="tdQuit">Quit</button></div></div>
   <div class="tdgrid"><div class="tdmain" style="min-width:0"><div class="tdwrap" id="tdwrap"><canvas id="tdc"></canvas><div class="tdover" id="tdOver" hidden></div><div class="ftoast" id="tdToast"></div></div><div class="hotbar" id="hotbar"></div><p class="mute tdhint">Tap a unit below, then tap beside the path to place it. Tap a placed unit to upgrade, retarget or sell it. Keys: 1–6 pick a unit, U upgrades, Esc cancels.</p></div>
   <aside class="panel tdside" id="tdSide"></aside></div>`;
  const cv=$('#tdc');
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*TDW,(e.clientY-r.top)/r.height*TDH]};
  cv.addEventListener('pointermove',e=>{tdPtr=pos(e)});
  cv.addEventListener('pointerleave',()=>{tdPtr=null});
  cv.addEventListener('click',e=>{const [x,y]=pos(e);tdClick(x,y)});
  $$('#tdSpd [data-tsp]').forEach(b=>b.addEventListener('click',()=>{T.speed=+b.dataset.tsp;S.td.speed=T.speed;mark();$$('#tdSpd [data-tsp]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.tsp===T.speed))}));
  $('#tdAutoU').addEventListener('click',e=>{T.autoUp=!T.autoUp;S.td.autoUp=T.autoUp;mark();e.target.textContent=T.autoUp?'Auto upgrade: on':'Auto upgrade: off'});
  $('#tdAutoN').addEventListener('click',e=>{T.autoNext=!T.autoNext;S.td.auto=T.autoNext;mark();e.target.textContent=T.autoNext?'Auto waves: on':'Auto waves: off';if(T.phase==='between')T.betweenT=T.autoNext?Math.min(T.betweenT,6):Infinity;tdSideSig=''});
  $('#td3B').addEventListener('click',()=>{setTd3d(!S.set.td3d);if(S.set.td3d)tdToast(td3Fail?'3D is not available on this device':'3D map','Tap 3D again for the 2D view',1400)});td3Btn();
  $('#tdPauseB').addEventListener('click',()=>{if(T.phase==='wave'||T.phase==='between'){T.paused=!T.paused;tdOverlay()}});
  let qa=false;$('#tdQuit').addEventListener('click',e=>{if(!qa){qa=true;e.target.textContent='Tap again to quit';setTimeout(()=>{qa=false;if(e.target.isConnected)e.target.textContent='Quit'},3000);return}tdEnd(true)});
  tdResize();tdHot(true);tdSide(true);tdTop(true);tdOverlay();
}
function tdResize(){const cv=$('#tdc');if(!cv)return;const w=cv.parentNode.clientWidth,h=Math.round(w*TDH/TDW),dpr=Math.min(2,window.devicePixelRatio||1);cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv._s=w*dpr/TDW}
window.addEventListener('resize',()=>{if(T&&tab==='defense')tdResize()});
function tdOverlay(){
  const o=$('#tdOver');if(!o)return;
  if(T.paused){o.hidden=false;o.innerHTML=`<div class="tdpause"><h3>Paused</h3><p class="mute">The campaign keeps fighting while this match is paused.</p><button class="btn gold" id="tdResume">Resume</button></div>`;$('#tdResume').addEventListener('click',()=>{T.paused=false;tdOverlay()})}
  else{o.hidden=true;o.innerHTML=''}
  const pb=$('#tdPauseB');if(pb)pb.textContent=T.paused?'Resume':'Pause';
}
function tdToast(t,sub,ms){const el=$('#tdToast');if(!el)return;el.innerHTML=esc(t)+(sub?`<small>${sub}</small>`:'');el.classList.add('on');clearTimeout(tdToast.t);tdToast.t=setTimeout(()=>el.classList.remove('on'),ms||1600)}
function tdClick(x,y){
  if(!T||T.paused)return;
  if(tdArm>=0){
    const r=tdPlace(T,tdArm,x,y);
    if(typeof r==='string'){tdFx.push({t:'ring',x,y,r:TD_TR,col:'#ff4d6d',ttl:.4,age:0});toast(esc(r),'bad',1800);return}
    const sl=T.slots[tdArm];tdFx.push({t:'ring',x,y,r:34,col:'#ffe27a',ttl:.5,age:0});sfx('place');
    tdSel=r;tdArm=-1;
    return;
  }
  let best=null,bd=30;for(const t of T.towers){const d=Math.hypot(t.x-x,t.y+4-y);if(d<bd){bd=d;best=t}}
  if(T.pet){const sp=tdPetSpot();if(sp&&Math.hypot(sp[0]-x,sp[1]-10-y)<Math.min(bd,30)){tdPetTap();return}}
  tdSel=best;tdSideSig='';
}
function tdHot(force){
  const hb=$('#hotbar');if(!hb)return;
  if(force||hb.children.length!==T.slots.length){
    hb.innerHTML=T.slots.map((sl,i)=>{const src=sl.kind==='bank'?bankerURI(0,0,sl.golden):heroURI(sl.cid,sl.evo,0,0);
      return `<button class="hot r${sl.r}" data-si="${i}" title="${esc(sl.name)}"><span class="hk">${i+1}</span><img src="${src}" alt=""><span class="hn">${sl.kind==='hero'?elIc(CH[sl.cid].el):''}${esc(short(sl.name))}</span><span class="hc">$${fmt(sl.cost)}</span>${sl.kind==='hero'?`<span class="caps">${sl.base.det?'<i title="Sees hidden enemies">DET</i>':''}${sl.base.air?'<i title="Can hit flying enemies">AIR</i>':''}</span>`:''}<span class="hl"></span></button>`}).join('');
    $$('#hotbar [data-si]').forEach(b=>b.addEventListener('click',()=>tdArmSlot(+b.dataset.si)));
  }
  [...hb.children].forEach((b,i)=>{const sl=T.slots[i],n=tdCount(T,i),off=n>=sl.limit||T.cash<sl.cost;
    b.classList.toggle('armed',tdArm===i);b.classList.toggle('off',off);const t=n+'/'+sl.limit,hl=b.lastElementChild;if(hl.textContent!==t)hl.textContent=t});
}
function tdArmSlot(i){
  if(!T||!T.slots[i])return;const sl=T.slots[i];
  if(tdArm===i){tdArm=-1;tdHotSig='';return}
  if(tdCount(T,i)>=sl.limit){toast(`You can place ${sl.limit} of ${esc(short(sl.name))}.`,'bad',1800);return}
  if(T.cash<sl.cost){toast(`You need $${fmt(sl.cost)} to place ${esc(short(sl.name))}.`,'bad',1800);return}
  tdArm=i;tdSel=null;tdHotSig='';tdSideSig='';
}
function tdTop(force){
  const sig=T.wave+'|'+T.hp+'|'+Math.floor(T.cash)+'|'+T.phase;if(!force&&sig===tdTopSig)return;tdTopSig=sig;
  $('#tdWave').textContent=T.phase==='prep'?'Get ready':`Wave ${T.wave}${T.m.endless?'':' / '+T.m.waves}`;
  $('#tdHpT').textContent=`${Math.max(0,Math.ceil(T.hp))} / ${T.maxHp}`;$('#tdHp').style.transform=`scaleX(${Math.max(0,T.hp/T.maxHp)})`;
  $('#tdCash').textContent='$'+fmt(T.cash);
}
const TMODES=[['first','First'],['last','Last'],['strong','Strongest'],['weak','Weakest']];
const setT=(id,v)=>{const e=document.getElementById(id);if(e&&e.textContent!==v)e.textContent=v};
function tdSide(force){
  const el=$('#tdSide');if(!el)return;
  const tw=tdSel&&T.towers.includes(tdSel)?tdSel:null;if(!tw)tdSel=null;
  const sig=tw?['t',tw.id,tw.up,tw.mode].join('|'):['n',T.phase,T.wave,T.betweenT>1e8?1:0].join('|');
  if(force||sig!==tdSideSig){tdSideSig=sig;tdSideBuild(el,tw)}
  if(tw){
    const sl=T.slots[tw.si],uc=tdUpCost(T,tw),ub=$('#twUp');if(ub)ub.disabled=!uc||T.cash<uc;
    if(sl.kind==='bank')setT('twE','$'+fmt(tw.earned));
    else{setT('twK',fmt(tw.kills));setT('twD',fmt(tw.dmg));setT('twDps',fmt(tdDps(T,tw)))}
  }else{
    const nw=T.phase==='prep'?1:T.wave+1;
    if(T.phase==='between'&&T.betweenT<1e8){setT('tdCd',`Next wave in ${Math.ceil(T.betweenT)}s`);setT('tdGo',`Start wave ${nw} now (+$${fmt(tdSkipBonus(T))})`)}
    if(T.phase==='wave')setT('tdQl',`${T.q.length} still coming · ${T.en.length} on the field`);
    setT('tdRwT',`${fmt(T.tok)} tokens · ${fmt(T.gems)} gems · ${fmt(T.gold)} gold`);
    tdRecTick();
  }
}
// keeps the in-match hint current while you place and upgrade (cheap: one tdDps per unit, only when the numbers change)
let tdRecSig='';
function tdRecTick(){const el=document.getElementById('tdRecNext');if(!el||!T)return;
  try{const have=T.towers.reduce((a,t)=>a+tdDps(T,t),0),sig=T.wave+'|'+Math.round(have);if(sig===tdRecSig&&el.dataset.s)return;tdRecSig=sig;
    const nw=T.phase==='prep'?1:T.wave+1,need=tdNeedRaw(T.mi,nw,T.diff,T.mods),st=tdNeedC(T.mi,nw)<.002?'w'+(have>0?1:0):recState(have,need);
    if(el.dataset.s!==st){el.dataset.s=st;const tmp=document.createElement('div');tmp.innerHTML=tdRecNext(T,nw);const n=tmp.firstElementChild;if(n){n.dataset.s=st;el.replaceWith(n)}return}
    setT('tdRecHave',recFmt(have))}catch(e){logErr(e,'td rec tick')}}
function tdSideBuild(el,tw){
  if(tw){
    const sl=T.slots[tw.si],uc=tdUpCost(T,tw),sv=Math.round(tw.spent*.6),src=sl.kind==='bank'?bankerURI(1,0,sl.golden):heroURI(sl.cid,sl.evo,1,0);
    const pips=Array.from({length:sl.upmax},(_,i)=>`<i class="${i<tw.up?'on':''}"></i>`).join('');
    let body;
    if(sl.kind==='bank'){const st=tdStats(T,tw);body=`<div class="kv"><span class="mute">Cash per wave</span><span>$${fmt(st.inc)}</span>${st.next!=null?`<span class="mute">After upgrade</span><span style="color:#7ef0b0">$${fmt(st.next)}</span>`:''}<span class="mute">Earned this match</span><span id="twE">$${fmt(tw.earned)}</span></div><p class="mute" style="font-size:12px;margin-top:8px">Goldie pays out at the end of every wave. Up to ${sl.limit} Bankers, ${BANK.up.length} upgrades each.${T.btr&&T.btr.k!=='none'?` Trait: <b style="color:${T.btr.c}">${T.btr.n}</b> (${bankTrDesc(T.btr.k)}).`:''}</p>`}
    else{const st=tdStats(T,tw),ab=sl.base.ab;let nx='';
      if(uc){const s2=tdStats(T,Object.assign({},tw,{up:tw.up+1}));nx=`<p class="mute" style="font-size:12px;margin-top:6px">Next upgrade: damage ${fmt(st.dmg)} → <b style="color:#7ef0b0">${fmt(s2.dmg)}</b>, range ${Math.round(st.range)} → <b style="color:#7ef0b0">${Math.round(s2.range)}</b>, faster attacks</p>`}
      body=`<div class="kv"><span class="mute">Damage</span><span>${fmt(st.dmg)}${st.splash?' (splash)':''}</span><span class="mute">Attacks every</span><span>${st.rate.toFixed(2)}s</span><span class="mute">Range</span><span>${Math.round(st.range)}</span><span class="mute">Crit</span><span>${st.cr.toFixed(0)}% · x${st.cdm.toFixed(2)}</span><span class="mute">DPS (approx.)</span><span id="twDps">${fmt(tdDps(T,tw))}</span><span class="mute">Kills</span><span id="twK">${fmt(tw.kills)}</span><span class="mute">Damage dealt</span><span id="twD">${fmt(tw.dmg)}</span></div>
      <div class="caps big"><i class="${tw.det?'':'no'}" title="${tw.det?'Can hit hidden enemies':'Cannot see hidden enemies. Reach upgrade 3, or stand near a Support at upgrade 2.'}">${tw.det?'Sees hidden':'No detection'}</i><i class="${tw.air?'':'no'}">${tw.air?'Hits flying':'Cannot hit flying'}</i></div>
      ${tw.bd||tw.au.d?`<p style="font-size:12px;color:#a8f5c8;margin-top:6px">Buffed: +${Math.round(tw.bd*100+tw.au.d)}% damage from nearby allies</p>`:''}
      <div class="skill"><span class="k">${esc(ab.nm)} · every ${(ab.cd*1.1).toFixed(1)}s</span>${abDesc(ab)}</div>${nx}
      <div style="margin-top:10px"><div class="eyebrow" style="margin-bottom:5px">Target</div><div class="seg">${TMODES.map(([k,n])=>`<button data-tm="${k}" aria-pressed="${tw.mode===k}">${n}</button>`).join('')}</div></div>`}
    el.innerHTML=`<div class="twh"><img src="${src}" alt=""><div style="min-width:0"><div class="rt r${sl.r}">${sl.kind==='bank'?'Money unit':RAR[sl.r].n}</div><b>${esc(sl.name)}</b><div class="mute" style="font-size:12px">Upgrade ${tw.up} / ${sl.upmax}</div><div class="upips">${pips}</div></div></div>${body}
      <div class="acts"><button class="btn gold" id="twUp" ${!uc||T.cash<uc?'disabled':''}>${uc?`Upgrade $${fmt(uc)}`:'Fully upgraded'}</button><button class="btn danger" id="twSell">Sell +$${fmt(sv)}</button><button class="btn sm" id="twX">Close</button></div>`;
    $('#twUp').addEventListener('click',()=>{if(tdUpgrade(T,tw)){sfx('upgrade');if(sl.kind==='bank'&&tw.up>=sl.upmax){S.st.tdBank=(S.st.tdBank||0)+1;badgeDirty=true}}});
    $('#twSell').addEventListener('click',()=>{const v=tdSell(T,tw);sfx('sell');tdFx.push({t:'text',x:tw.x,y:tw.y-30,txt:'+$'+fmt(v),col:'#7ef0b0',ttl:1,age:0});tdSel=null});
    $('#twX').addEventListener('click',()=>{tdSel=null});
    $$('#tdSide [data-tm]').forEach(b=>b.addEventListener('click',()=>{tw.mode=b.dataset.tm}));
    return;
  }
  const nw=T.phase==='prep'?1:T.wave+1,L=tdLvl(T,nw),list=T.m.endless||nw<=T.m.waves?tdWaveList(T.m,nw,T):[];
  const cnt={},att={};list.forEach(x=>{cnt[x.t]=(cnt[x.t]||0)+1;for(const k in x.tr)att[k]=(att[k]||0)+1});
  const names={normal:'Normal',fast:'Fast',tank:'Tank',elite:'Elite',boss:'Boss',fboss:'Final boss'};
  let ctrl='';
  if(T.phase==='prep')ctrl=`<button class="btn gold" id="tdGo" style="width:100%">Start wave 1</button>`;
  else if(T.phase==='between')ctrl=`<button class="btn gold" id="tdGo" style="width:100%">Start wave ${nw} now</button><p class="mute" id="tdCd" style="font-size:12px;margin-top:6px">${T.betweenT<1e8?'':'Auto waves are off.'}</p>`;
  else ctrl=`<p class="mute" id="tdQl" style="font-size:13px"></p>`;
  el.innerHTML=`<h3 style="font-size:16px;margin-bottom:8px">${T.phase==='wave'?'Wave '+T.wave+' in progress':'Next: wave '+nw}</h3>${ctrl}
   ${list.length&&T.phase!=='wave'?`<div class="kv" style="margin-top:10px"><span class="mute">Enemy level</span><span>${L}</span>${Object.keys(cnt).map(k=>`<span class="mute">${names[k]}</span><span>${cnt[k]}</span>`).join('')}${Object.keys(att).map(k=>`<span class="achip a-${k}" title="${esc(TD_ATTR[k].tip)}">${TD_ATTR[k].n}</span><span>${att[k]}</span>`).join('')}</div>`:''}
   ${T.phase!=='wave'?tdRecNext(T,nw):''}${tdBossTip(T,list)}${tdPetSide(T)}
   <div class="skill"><span class="k">How it works</span>Enemies that reach your base take HP away. Bosses stun nearby units every few seconds. You earn cash for every kill and a bonus for every wave, and Goldie pays out after each wave.</div>
   <div class="skill"><span class="k">Rewards so far</span><span id="tdRwT"></span></div>`;
  const go=$('#tdGo');if(go)go.addEventListener('click',()=>{if(!T)return;if(T.phase==='prep')tdStartWave(T);else if(T.phase==='between'){const b=tdSkip(T);if(b)tdFx.push({t:'text',x:TDW/2,y:60,txt:'+$'+fmt(b)+' early start',col:'#7ef0b0',sz:16,ttl:1.4,age:0})}});
}
function tdDrain(){
  const dmg=S.set.dmg,P=tdPath(T.m);
  for(const x of T.ev){
    if(td3&&td3Ev(x))x.p3=1;// v5.9: the shot flies in 3D
    switch(x.k){
      case'hit':if(dmg&&tdFx.length<160)tdFx.push({t:'text',x:x.x+rnd(-10,10),y:x.y-20,txt:fmt(x.v),col:x.sh?'#7fd4ff':x.crit?'#ffd24a':'#ffffff',sz:x.crit?17:13,ttl:.7,age:0});break;
      case'heal':tdFx.push({t:'ring',x:x.x,y:x.y,r:95,col:'#6aff8a',ttl:.6,age:0});break;
      case'split':tdFx.push({t:'ring',x:x.x,y:x.y,r:26,col:'#ffb347',ttl:.4,age:0});break;
      case'kill':sfx('kill');tdFx.push({t:'text',x:x.x,y:x.y-34,txt:'+$'+x.cash,col:'#7ef0b0',sz:12,ttl:.9,age:0});if(x.boss)tdToast('Boss defeated!');break;
      case'gem':tdFx.push({t:'icon',x:x.x,y:x.y-40,k:'gems',txt:'+'+x.v,ttl:1.2,age:0});break;
      case'shot':{const tw=T.towers.find(t=>t.id===x.tw);if(tw&&!x.p3){const sl=T.slots[tw.si];tdFx.push({t:'line',x:tw.x,y:tw.y-18,x2:x.x,y2:x.y,col:sl.kind==='hero'?ELEM[CH[sl.cid].el].c:RAR[sl.r].c,ttl:.14,age:0})}if(x.sp)tdFx.push({t:'ring',x:x.x,y:x.y,r:x.sp,col:'#ffb347',ttl:.3,age:0});break}
      case'cast':{const tw=T.towers.find(t=>t.id===x.tw);if(tw){tdFx.push({t:'ring',x:tw.x,y:tw.y,r:x.r,col:'#c8b8ff',ttl:.5,age:0});tdFx.push({t:'text',x:tw.x,y:tw.y-48,txt:x.nm,col:'#d9d2ff',sz:12,ttl:1,age:0})}break}
      case'bstun':tdFx.push({t:'ring',x:x.x,y:x.y,r:x.r,col:'#ff4d6d',ttl:.7,age:0,w:4});tdToast(`${x.name} stuns your units!`,'',1200);break;
      case'leak':sfx('leak');tdFx.push({t:'flash',col:'#ff2a4a',ttl:.4,age:0});tdFx.push({t:'text',x:P.end[0],y:P.end[1]-40,txt:'-'+x.v+' HP',col:'#ff6a7a',sz:16,ttl:1.2,age:0});break;
      case'wave':sfx(x.boss||x.fin?'boss':'wave');tdToast(x.fin?'Final wave':x.boss?`Wave ${x.w}: boss`:`Wave ${x.w}`,x.boss?esc(STAGES[T.m.st-1].boss[0])+' approaches':'',1600);break;
      case'wdone':track('tdWaves',1);tdFx.push({t:'text',x:TDW/2,y:80,txt:`Wave cleared +$${fmt(x.bonus)}${x.inc-(x.pet||0)>0?` · Bankers +$${fmt(x.inc-(x.pet||0))}`:''}${x.pet?` · ${T.pet?T.pet.n:'Pet'} +$${fmt(x.pet)}`:''}`,col:'#7ef0b0',sz:18,ttl:1.8,age:0});break;
      case'pet':tdPetFx(x);break;
      case'petmend':{const [bx,by]=P.end;tdFx.push({t:'ring',x:bx,y:by,r:44,col:'#6dff9a',ttl:.7,age:0});tdFx.push({t:'text',x:bx,y:by-58,txt:`+${x.v} HP · ${T.pet?T.pet.n:''}`,col:'#8affb0',sz:14,ttl:1.6,age:0});sfx('heal');break}
      case'ward':{const [bx,by]=P.end;tdFx.push({t:'ring',x:bx,y:by,r:40,col:'#7ad8ff',ttl:.5,age:0,w:4});tdFx.push({t:'text',x:bx,y:by-58,txt:`Ward blocked ${x.v} HP`,col:'#9fe4ff',sz:14,ttl:1.3,age:0});break}
      case'bank':tdFx.push({t:'text',x:x.x,y:x.y-46,txt:'+$'+fmt(x.v),col:'#ffd24a',sz:15,ttl:1.4,age:0});break;
      case'shiny':toast(`<span><b style="color:var(--gold)">${esc(x.name)}</b> appeared! It drops extra cash and gems.${typeof bxShinyNew==='function'&&T&&bxShinyNew(T.en.find(e=>e.alive&&e.shiny&&e.name===x.name))?' Defeat it for a new Bestiary stamp!':''}</span>`,'gold',3000);break;
      case'place':case'up':tdFx.push({t:'ring',x:x.x,y:x.y,r:30,col:'#ffe27a',ttl:.45,age:0});break;
      case'won':case'lost':setTimeout(()=>tdEnd(false),700);break;
    }
  }
  T.ev.length=0;
}
function tdEnd(quit){
  if(!T||T.ending)return;T.ending=true;
  const r=tdRewards(T),mi=T.mi,m=T.m,diff=T.diff,mods=T.mods.slice(),daily=T.daily,first=r.won&&diff===0&&!S.td.wins[mi]&&!m.endless;
  if(first)r.gems+=m.first;
  const dayBonus=daily&&r.won&&!(S.td.daily.day===today()&&S.td.daily.done);
  S.td.tokens+=r.tokens;S.gems+=r.gems;S.gold+=r.gold;
  if(r.won){if(diff===2)S.td.mw[mi]++;else if(diff===1)S.td.hw[mi]++;else S.td.wins[mi]++;if(mods.length>=5)S.st.tdMods5=(S.st.tdMods5||0)+1}
  if(dayBonus){S.td.daily={day:today(),done:1,count:(S.td.daily.count||0)+1};grant(TD_DAILY_RW)}
  S.td.best[mi]=Math.max(S.td.best[mi]||0,r.waves);
  const newStars=[];const Tref=T;tdStarDefs(mi).forEach((d,j)=>{if(!(S.td.stars[mi]&(1<<j))&&d.ok(Tref,r)){S.td.stars[mi]|=1<<j;const rw=tdStarRw(mi,j);grant(rw);newStars.push(`<div class="tdm got"><span class="st">★</span><span>${esc(d.n)}</span><span class="rw">${rwHTML(rw)}</span></div>`)}});
  let lv=0;for(const u of tdLoadout()){lv+=addXp(u,r.xp);S.st.bestLv=Math.max(S.st.bestLv,u.lv)}if(lv)track('levels',lv);
  badgeDirty=true;save();
  const title=r.won?'Victory!':quit?'Match ended':'The gate has fallen';sfx(r.won?'win':'lose');
  T=null;tdSel=null;tdArm=-1;
  if(tab==='defense')renderDefense();
  openModal(`<div class="eyebrow" style="color:${r.won?'var(--good)':'var(--bad)'}">${esc(m.n)} · ${m.diff}</div><h2 style="margin:4px 0 8px">${title}</h2>${diff||mods.length?`<p class="mute" style="font-size:12.5px;margin-bottom:6px">${TD_DIFF[diff].n}${mods.length?' with '+mods.map(k=>TD_MODS.find(x=>x.k===k).n).join(', '):''} · rewards x${r.mul.toFixed(2)}</p>`:''}${dayBonus?`<p style="color:var(--gold);font-size:13px;margin-bottom:6px">Daily Challenge complete: ${rwHTML(TD_DAILY_RW)}</p>`:''}<p class="mute">${r.won?`You held all ${m.waves} waves.`:`You cleared ${r.waves} wave${r.waves===1?'':'s'}${m.endless?'':` of ${m.waves}`}.`}${first?` First win bonus: +${m.first} gems.`:''}${r.won&&diff===0&&mi<3&&S.td.wins[mi]===1?` ${esc(TD_MAPS[mi+1].n)} is now unlocked.`:''}${r.won&&diff===0&&mi===1&&S.td.wins[1]===1?' Endless mode is unlocked too.':''}${r.won&&diff<2&&!m.endless&&((diff===0&&S.td.wins[mi]===1)||(diff===1&&S.td.hw[mi]===1))?` ${TD_DIFF[diff+1].n} difficulty is now open on this map.`:''}</p>
   ${newStars.length?`<div class="tdmis" style="margin-top:10px"><div class="eyebrow" style="color:var(--gold);margin-bottom:6px">New stars</div>${newStars.join('')}</div>`:''}
   <div class="igrid" style="margin-top:12px">${[['tokens','Tokens',r.tokens],['gems','Gems',r.gems],['gold','Gold',r.gold],['xp','XP per hero',r.xp]].map(([k,n,v])=>`<div class="icard"><div class="top">${ic(k,'l')}<div><div class="n">${n}</div><div class="cnt">${fmt(v)}</div></div></div></div>`).join('')}</div>
   <div class="acts"><button class="btn gold" id="tdAgain">Play again</button><button class="btn" id="tdLobby">Back to lobby</button></div>`);
  $('#tdAgain').addEventListener('click',()=>{closeModal();showTab('defense');tdStartMatch(mi,{diff,mods,daily})});
  $('#tdLobby').addEventListener('click',()=>{closeModal();showTab('defense')});
}
/* ---------- canvas ---------- */
function tdRender(dt){
  const cv=$('#tdc');if(!cv||!T)return;
  if(!cv._s||Math.abs(cv.width-cv.parentNode.clientWidth*Math.min(2,window.devicePixelRatio||1))>2)tdResize();
  const ctx=cv.getContext('2d'),s=cv._s;ctx.setTransform(s,0,0,s,0,0);
  const m=T.m,P=tdPath(m);
  const D3=td3Active();
  if(D3){ctx.clearRect(0,0,TDW,TDH)}else{
  const bg=img(sceneURI(m.key,false));
  if(bg.complete&&bg.naturalWidth){const ir=bg.naturalWidth/bg.naturalHeight,cr=TDW/TDH;let w=TDW,h=TDH,x=0,y=0;if(ir>cr){w=TDH*ir;x=(TDW-w)/2}else{h=TDW/ir;y=(TDH-h)/2}ctx.drawImage(bg,x,y,w,h)}else{ctx.fillStyle='#10122a';ctx.fillRect(0,0,TDW,TDH)}
  ctx.fillStyle='rgba(6,8,20,.22)';ctx.fillRect(0,0,TDW,TDH);
  // path
  ctx.lineJoin='round';ctx.lineCap='round';
  const line=()=>{ctx.beginPath();P.pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]))};
  line();ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=TD_PW+14;ctx.stroke();
  line();ctx.strokeStyle=m.edge;ctx.lineWidth=TD_PW+8;ctx.stroke();
  line();ctx.strokeStyle=m.road;ctx.lineWidth=TD_PW;ctx.stroke();
  line();ctx.setLineDash([10,14]);ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([]);
  // spawn + base
  const sp=tdPos(P,58);ctx.save();ctx.translate(sp[0],sp[1]);ctx.fillStyle='rgba(20,0,30,.7)';ctx.beginPath();ctx.arc(0,0,22,0,7);ctx.fill();ctx.strokeStyle='#b07cff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,22,T.t*2,T.t*2+4.5);ctx.stroke();ctx.restore();
  }
  const [bx,by]=P.end;ctx.save();ctx.translate(bx,by);
  if(!D3){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,26,34,9,0,0,7);ctx.fill();
  const grd=ctx.createLinearGradient(0,-40,0,26);grd.addColorStop(0,'#bff6ff');grd.addColorStop(1,'#3a6aff');ctx.fillStyle=grd;
  ctx.beginPath();ctx.moveTo(0,-42);ctx.lineTo(20,-6);ctx.lineTo(12,24);ctx.lineTo(-12,24);ctx.lineTo(-20,-6);ctx.closePath();ctx.fill();ctx.strokeStyle='#0c1a40';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.moveTo(0,-42);ctx.lineTo(-8,-6);ctx.lineTo(0,18);ctx.closePath();ctx.fill();}
  ctx.fillStyle='#000a';ctx.fillRect(-26,32,52,7);ctx.fillStyle=T.hp/T.maxHp>.4?'#4ade9b':'#ff4d6d';ctx.fillRect(-26,32,52*Math.max(0,T.hp/T.maxHp),7);
  ctx.restore();
  tdPetDraw(ctx,D3);
  // ranges
  const showR=(x,y,r,ok)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=ok?'rgba(126,240,176,.10)':'rgba(255,77,109,.12)';ctx.fill();ctx.strokeStyle=ok?'rgba(126,240,176,.7)':'rgba(255,77,109,.8)';ctx.lineWidth=2;ctx.stroke()};
  if(tdSel&&T.towers.includes(tdSel)){const st=tdStats(T,tdSel);if(st.range)showR(tdSel.x,tdSel.y,st.range,true)}
  // towers
  const towers=T.towers.slice().sort((a,b)=>a.y-b.y);
  for(const tw of towers){
    const sl=T.slots[tw.si],rc=RAR[sl.r].c,stun=tw.stun>T.t,t3=D3&&td3Has(tw),fl=tdFlinchAt(tw,dt);
    if(!t3){ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(tw.x,tw.y+12,20,7,0,0,7);ctx.fill();
    ctx.strokeStyle=sl.kind==='bank'?'#ffd24a':rc;ctx.lineWidth=tdSel===tw?4:2.5;ctx.beginPath();ctx.ellipse(tw.x,tw.y+12,21,8,0,0,7);ctx.stroke();}else if(tdSel===tw){ctx.strokeStyle='#ffe27a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(tw.x,tw.y+12,26,18,0,0,7);ctx.stroke()}
    if(tw.tb&&tw.tb.until>T.t){ctx.fillStyle='rgba(200,184,255,.25)';ctx.beginPath();ctx.arc(tw.x,tw.y-10,28,0,7);ctx.fill()}
    if(!t3&&sl.golden){const p=.5+.5*Math.sin(performance.now()/300+tw.id);ctx.save();ctx.globalAlpha=.25+.25*p;ctx.fillStyle='#ffd24a';ctx.shadowColor='#ffd24a';ctx.shadowBlur=18;ctx.beginPath();ctx.ellipse(tw.x,tw.y+10,26,10,0,0,7);ctx.fill();ctx.restore()}
    if(!t3){const im=img(sl.kind==='bank'?bankerURI(0,0,sl.golden):heroURI(sl.cid,sl.evo,0,0));
    if(im.complete&&im.naturalWidth){// v7.7: a flinch when a monster shot lands
      if(fl){ctx.save();ctx.translate(tw.x+fl.ox,tw.y+12+fl.oy);ctx.rotate(fl.rot);ctx.scale(1+fl.sq*.06,1-fl.sq*.08);ctx.globalAlpha=stun?.55:1;ctx.drawImage(im,-27,-66,54,67.5);
        if(fl.fl>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fl.fl*.5;ctx.drawImage(im,-27,-66,54,67.5)}ctx.restore();tdFlinchSplat(ctx,tw,fl)}
      else{ctx.globalAlpha=stun?.55:1;ctx.drawImage(im,tw.x-27,tw.y-54,54,67.5);ctx.globalAlpha=1}}}
    else if(fl)tdFlinchSplat(ctx,tw,fl);
    if(stun){ctx.fillStyle='#ffe27a';for(let i=0;i<3;i++){const a=T.t*4+i*2.1;ctx.beginPath();ctx.arc(tw.x+Math.cos(a)*14,tw.y-56+Math.sin(a)*4,3,0,7);ctx.fill()}}
    for(let i=0;i<sl.upmax;i++){ctx.fillStyle=i<tw.up?'#ffd24a':'rgba(0,0,0,.55)';const px=tw.x-(sl.upmax-1)*3.2+i*6.4;ctx.beginPath();ctx.arc(px,tw.y+24,2.4,0,7);ctx.fill()}
  }
  // enemies
  for(const e of T.en.slice().sort((a,b)=>a.y-b.y)){
    if(!e.alive||e.x<-60)continue;const sz=40*e.size,fy=e.flying?-20:0;
    const e3=D3&&td3Has(e),im=e3?null:img(monsterURI(e.kind,e.hue,e.boss,e.elite,e.shiny,0));
    if(!e3){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(e.x,e.y+sz*.38,sz*.36*(e.flying?.7:1),sz*.12*(e.flying?.7:1),0,0,7);ctx.fill()}
    if(e.heal){ctx.strokeStyle=`rgba(106,255,138,${.35+.25*Math.sin(T.t*4)})`;ctx.lineWidth=2;ctx.setLineDash([4,6]);ctx.beginPath();ctx.arc(e.x,e.y,95,0,7);ctx.stroke();ctx.setLineDash([])}
    if(im&&im.complete&&im.naturalWidth){const bob=Math.sin(T.t*8+e.id)*(e.flying?3:1.5);ctx.globalAlpha=e.hidden?.42:1;ctx.drawImage(im,e.x-sz/2,e.y-sz*.62+bob+fy,sz,sz*.97);ctx.globalAlpha=1}
    if(e.flying&&!e3){ctx.fillStyle='#e8f4ff';for(const sx of [-1,1]){ctx.beginPath();ctx.ellipse(e.x+sx*sz*.42,e.y-sz*.2+fy,sz*.2,sz*.08,sx*.5,0,7);ctx.fill()}}
    if(e.sh>0){ctx.strokeStyle='rgba(127,212,255,.9)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(e.x,e.y-sz*.14+fy,sz*.55,0,7);ctx.stroke();ctx.fillStyle='rgba(127,212,255,.12)';ctx.fill()}
    if(e.arm){ctx.fillStyle='#b8c0d8';ctx.strokeStyle='#2a2a3a';ctx.lineWidth=1.2;ctx.beginPath();const ax=e.x+sz*.34,ay=e.y-sz*.5+fy;ctx.moveTo(ax-6,ay-6);ctx.lineTo(ax+6,ay-6);ctx.lineTo(ax+6,ay+1);ctx.quadraticCurveTo(ax,ay+9,ax-6,ay+1);ctx.closePath();ctx.fill();ctx.stroke()}
    if(e.split){ctx.fillStyle='#ffb347';ctx.font='800 11px "Chakra Petch",system-ui,sans-serif';ctx.textAlign='center';ctx.fillText('×2',e.x-sz*.36,e.y-sz*.46+fy)}
    if(e.hidden){ctx.strokeStyle='rgba(200,184,255,.7)';ctx.lineWidth=1.5;ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(e.x,e.y-sz*.14+fy,sz*.5,0,7);ctx.stroke();ctx.setLineDash([])}
    if(e.slowT>T.t){ctx.strokeStyle='rgba(122,216,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(e.x,e.y+sz*.38,sz*.4,sz*.14,0,0,7);ctx.stroke()}
    if(e.stun>T.t){ctx.fillStyle='#ffe27a';for(let i=0;i<3;i++){const a=T.t*5+i*2.1;ctx.beginPath();ctx.arc(e.x+Math.cos(a)*sz*.3,e.y-sz*.7+Math.sin(a)*3,2.6,0,7);ctx.fill()}}
    const bw=Math.max(30,sz*.8),hy=e.y-sz*.72+fy;ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(e.x-bw/2,hy,bw,5);ctx.fillStyle=e.boss?'#ff4d6d':e.shiny?'#ffd24a':e.elite?'#ff9a5a':'#ff6a7a';ctx.fillRect(e.x-bw/2,hy,bw*Math.max(0,e.hp/e.max),5);
    if(e.shMax){ctx.fillStyle='#7fd4ff';ctx.fillRect(e.x-bw/2,hy-4,bw*Math.max(0,e.sh/e.shMax),3)}
    if(e.boss){ctx.font='700 12px "Chakra Petch",system-ui,sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffd0dc';ctx.strokeStyle='#000';ctx.lineWidth=3;ctx.strokeText(`${e.name} · Lv ${e.L}`,e.x,hy-5);ctx.fillText(`${e.name} · Lv ${e.L}`,e.x,hy-5)}
  }
  // ghost
  if(tdArm>=0&&tdPtr){const sl=T.slots[tdArm],[x,y]=tdPtr,ok=!tdCanPlace(T,x,y);if(sl.kind==='hero')showR(x,y,sl.base.range,ok);else{ctx.beginPath();ctx.arc(x,y,TD_TR+4,0,7);ctx.strokeStyle=ok?'#7ef0b0':'#ff4d6d';ctx.lineWidth=2;ctx.stroke()}
    const im=img(sl.kind==='bank'?bankerURI(0,0,sl.golden):heroURI(sl.cid,sl.evo,0,0));if(im.complete){ctx.globalAlpha=.6;ctx.drawImage(im,x-27,y-54,54,67.5);ctx.globalAlpha=1}}
  // fx
  ctx.textAlign='center';
  for(const f of tdFx){
    f.age+=dt;const k=Math.min(1,f.age/f.ttl),a=1-k;
    if(f.t==='line'){ctx.globalAlpha=a;ctx.strokeStyle=f.col;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x2,f.y2);ctx.stroke()}
    else if(f.t==='ring'){ctx.globalAlpha=a;ctx.strokeStyle=f.col;ctx.lineWidth=f.w||2.5;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.6+.4*k),0,7);ctx.stroke()}
    else if(f.t==='text'){ctx.globalAlpha=a;ctx.font=`800 ${f.sz||13}px "Chakra Petch",system-ui,sans-serif`;ctx.lineWidth=3;ctx.strokeStyle='#000';const y=f.y-k*26;ctx.strokeText(f.txt,f.x,y);ctx.fillStyle=f.col;ctx.fillText(f.txt,f.x,y)}
    else if(f.t==='icon'){ctx.globalAlpha=a;const y=f.y-k*24,im=img(itemURI(f.k));if(im.complete)ctx.drawImage(im,f.x-18,y-12,18,18);ctx.font='800 13px "Chakra Petch",system-ui,sans-serif';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.textAlign='left';ctx.strokeText(f.txt,f.x+2,y+2);ctx.fillStyle='#9fd6ff';ctx.fillText(f.txt,f.x+2,y+2);ctx.textAlign='center'}
    else if(f.t==='flash'){ctx.globalAlpha=a*.35;ctx.fillStyle=f.col;ctx.fillRect(0,0,TDW,TDH)}
    else if(f.t==='ms'){if(!f.hit&&f.age>=f.fl){f.hit=1;tdFlinch(f.tw,f.x2-f.x,f.y2-f.y,f.col,f.k)}tdMsDraw(ctx,f)}
  }
  ctx.globalAlpha=1;tdFx=tdFx.filter(f=>f.age<f.ttl);
}
function tdFrame(real){
  if(!T)return;
  if(tdLive()){let a=real*T.speed;while(a>0&&T&&(T.phase==='wave'||T.phase==='between')){const h=Math.min(.05,a);a-=h;tdStep(T,h)}}
  if(!T)return;
  if(T.autoUp&&tdArm<0&&(T.phase==='wave'||T.phase==='between')&&tdLive()){T._au=(T._au||0)+real*T.speed;if(T._au>=.5){T._au=0;if(tdAutoUpgrade(T)){tdSideSig='';sfx('upgrade')}}}
  tdDrain();
  if(!T||tab!=='defense'||!$('#tdc'))return;
  if(S.set.td3d)td3Frame(real);
  tdMsTick();// v7.3: monster shots (display only)
  tdRender(T.paused?0:real*T.speed);tdTop();tdHot();tdSide();
}
document.addEventListener('keydown',e=>{
  if(!T||tab!=='defense'||!$('#modal').hidden||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||''))return;
  if(e.key==='Escape'){tdArm=-1;tdSel=null;tdSideSig=tdHotSig=''}
  else if(/^[1-6]$/.test(e.key))tdArmSlot(+e.key-1);
  else if((e.key==='u'||e.key==='U')&&tdSel){if(tdUpgrade(T,tdSel))tdSideSig=''}
});

/* ---------- v2.5: Goldie's traits ---------- */
function openBank(msg){
  const t=BTR[S.td.bankT],tot=BANK_TR.reduce((a,x)=>a+x.w,0),gold=t.k==='golden';
  const odds=BANK_TR.filter(x=>x.w).map(x=>`<div class="btr${x.k===t.k?' cur':''}" style="--bc:${x.c}"><b>${x.n}</b><span class="mute">${bankTrDesc(x.k)}</span><span class="num">${(x.w/tot*100).toFixed(0)}%</span></div>`).join('');
  openModal(`<div class="bankhead${gold?' gold':''}"><img src="${bankerURI(1,1,gold)}" alt=""><div style="min-width:0"><div class="eyebrow" style="color:var(--gold)">Money unit · Tower Defense</div><h2 style="margin:2px 0 6px">${gold?'Golden Goldie':'Goldie the Banker'}</h2>
     <div class="btrpill" style="--bc:${t.c}">${t.k==='none'?'No trait':t.n}</div><p style="margin-top:6px;font-size:13px">${bankTrDesc(t.k)}</p></div></div>
   <div class="acts" style="margin-top:10px"><button class="btn pri" id="bkRoll" ${have('orb')<1?'disabled':''}>${ic('orb','s')} Roll trait (1 orb)</button>${S.td.bankPt?'<button class="btn" id="bkUndo">Undo</button>':''}<span class="mute" style="font-size:12px;align-self:center">You have ${have('orb')} Trait Orbs</span></div>
   <div class="autor"><b>${svgi('bolt',14)} Instant roll</b><select id="bkT" aria-label="Target trait">${BANK_TR.filter(x=>x.i>=2).map(x=>`<option value="tier:${x.i}"${S.set.abT==='tier:'+x.i?' selected':''}>${x.n}${x.k==='golden'?'':' or better'}</option>`).join('')}</select><button class="btn sm gold" id="bkGo" ${have('orb')<1?'disabled':''}>Roll until found</button></div>
   <p class="mute autotip" id="bkTip"></p>
   <div class="ph" style="margin-top:10px"><h3>Trait odds</h3><span class="mute" style="font-size:12px">A single roll replaces the current trait</span></div><div class="btrlist">${odds}</div>
   <div class="note">${msg||''}</div><div class="acts"><button class="btn" id="mClose">Close</button></div>`,gold?'r4':'r3');
  $('#mClose').addEventListener('click',()=>{closeModal();if(tab==='defense'&&!T)renderDefense()});
  const tgt=()=>+$('#bkT').value.slice(5);
  const tip=()=>{const k=tgt(),p=BANK_TR.slice(k).reduce((a,x)=>a+x.w,0)/tot;$('#bkTip').textContent=BTR[S.td.bankT].i>=k?`Goldie already has ${BTR[S.td.bankT].n}.`:`About ${Math.ceil(1/p)} orbs on average. You have ${have('orb')}. If you run out first, Goldie keeps the best trait rolled. Undo puts back ${BTR[S.td.bankT].n.toLowerCase()==='no trait'?'no trait':BTR[S.td.bankT].n}.`};
  $('#bkT').addEventListener('change',tip);tip();
  const fin=(m,old)=>{S.td.bankPt=old;if(S.td.bankT==='golden'&&old!=='golden'){S.st.goldie=1;badgeDirty=true;sfx('rare',6)}else sfx('coin');save();openBank(m)};
  const r1=$('#bkRoll');if(r1)r1.addEventListener('click',()=>{if(!spend('orb',1))return;const old=S.td.bankT;S.td.bankT=rollBankTrait();fin(`${BTR[old].n} → <b style="color:${BTR[S.td.bankT].c}">${BTR[S.td.bankT].n}</b>`,old)});
  const ub=$('#bkUndo');if(ub)ub.addEventListener('click',()=>{S.td.bankT=S.td.bankPt||'none';S.td.bankPt='';save();openBank('Trait restored.')});
  $('#bkGo').addEventListener('click',()=>{const k=tgt();S.set.abT='tier:'+k;const old=S.td.bankT;if(BTR[old].i>=k){openBank(`Goldie already has ${BTR[old].n}.`);return}
    let best=BTR[old].i,n=0,hit=false;while(have('orb')>0){spend('orb',1);n++;const i=BTR[rollBankTrait()].i;if(i>best)best=i;if(i>=k){hit=true;break}}
    S.td.bankT=BANK_TR[best].k;fin(hit?`Rolled <b style="color:${BTR[S.td.bankT].c}">${BTR[S.td.bankT].n}</b> after ${n} orb${n>1?'s':''}.`:`Out of Trait Orbs after ${n} roll${n>1?'s':''}. Goldie kept the best: <b style="color:${BTR[S.td.bankT].c}">${BTR[S.td.bankT].n}</b>.`,old)});
}

/* ---------- v6.9 Guard Duty: the companion in Defense ----------
   The engine part is in td.js (tdPetNew, tdPetDo). Here: the lobby line, the match panel block, the 2D companion by the
   base (the 3D one is td3d.js's) with its charge ring and ward, and the trick effects. */
function tdPetIntel(){
  try{const A=typeof petActive==='function'?petActive():null;
    if(!A){const own=S.pet&&Object.keys(S.pet.own||{}).some(k=>PETM[k]);return own?'':`<div class="tdboss tdpetn" id="tdPetIntel"><span class="eyebrow">Companion</span><span>Hatch a Pet Egg: your companion helps in Defense too.</span></div>`}
    const P=tdPetNew({k:A.p.k,lv:A.lv});if(!P)return '';const tr=P.tr?petTrickDesc(P.k,P.lv).replace(/hits every monster for/,'hits every monster on the map for').replace(/your team's damage/,"your units' hit").replace(/heals the team ([\d.]+)% HP/,(m,v)=>`repairs the base ${Math.ceil(+v/2)} HP`).replace(/shields the team for ([\d.]+)% HP/,(m,v)=>`a ward that blocks ${Math.round(+v)} HP of leaks`).replace(/the front monster/,'the monster nearest your base'):'';
    return `<div class="tdboss tdpet" id="tdPetIntel"><img src="${petURI(P.k)}" alt=""><span class="eyebrow">Companion</span><span><b style="color:${PET_RAR[P.r].c}">${esc(P.n)}</b> · Lv ${P.lv}: ${esc(tdPetPassive(P)||'keeps watch')}.${tr?` <b>Trick</b> ${esc(tr)}.`:''} <span class="mute">${tdPetHintNote(P)}</span></span></div>`;
  }catch(e){logErr(e,'defense pet intel');return ''}
}
// v7.2: what the lobby hint counts of the companion (recpower.js tdBuyer/tdPlan)
function tdPetHintNote(P){const c=[];if(P.a.d||P.a.cr||P.a.cdm||P.a.s)c.push('its help to your units');if(P.cash)c.push('its wave cash');
  const x=[P.a.boss&&'boss damage',P.mend&&'mends',P.tr&&'tricks'].filter(Boolean),xs=x.length>1?x.slice(0,-1).join(', ')+' and '+x[x.length-1]:x[0];
  return c.length?`The hint above counts ${c.join(' and ')}${xs?`; its ${xs} are extra`:''}.`:`The hint above leaves it out${xs?`: its ${xs} are extra`:''}.`}
function tdPetSide(T){
  const P=T&&T.pet;if(!P)return '';
  return `<div class="skill tdpet" id="tdPetSide"><span class="k"><img src="${petURI(P.k)}" alt="">${esc(P.n)} · Lv ${P.lv}</span>${esc(tdPetPassive(P)||'Keeps watch by the base.')}${P.tr?`<br><b>${esc(P.tr.n)}</b> every ${P.tr.cd} s while monsters are on the map.`:''}<br><span class="mute">Tap it by your base for its trick timer.</span></div>`;
}
// v7.2 Pet Watch: a tap on the companion by the base shows its trick timer and what it has done this match
function tdPetTimer(T){
  const P=T&&T.pet;if(!P)return null;if(!P.tr)return {txt:'Keeps watch by the base.',live:false,s:0};
  const s=Math.max(0,Math.round(P.tt*10)/10),live=T.en.some(e=>e.alive&&e.x>-50);
  return {s,live,txt:live?(s<=.05?`${P.tr.n} now!`:`${P.tr.n} in ${fmtS(s)}`):`${P.tr.n} in ${fmtS(s)} once monsters are on the map`};
}
function tdPetTap(){
  try{const P=T&&T.pet;if(!P)return;const tm=tdPetTimer(T),sp=tdPetSpot(),o=[];
    if(P.tn)o.push(`${P.tn} trick${P.tn===1?'':'s'}`);if(P.mended)o.push(`+${P.mended} HP mended`);if(P.cashP)o.push(`+$${fmt(P.cashP)} cash`);if(P.soaked)o.push(`${P.soaked} HP warded`);
    tdToast(P.n,`<b>${esc(tm.txt)}</b><br>${esc(o.length?'This match: '+o.join(', '):(tdPetPassive(P)||'Keeps watch by the base.'))}`,2600);
    if(sp)tdFx.push({t:'ring',x:sp[0],y:sp[1]-6,r:26,col:P.tr?P.tr.c:'#ffe27a',ttl:.5,age:0,w:3});
    T._petHop=performance.now()/1000;P.taps=(P.taps||0)+1;
  }catch(e){logErr(e,'defense pet tap')}
}
let tdPetSpotC=null,tdPetSig='';
function tdPetSpot(){
  const sig=T.mi+'|'+T.towers.map(x=>x.id+':'+Math.round(x.x)+','+Math.round(x.y)).join(',');
  if(sig!==tdPetSig){tdPetSig=sig;try{tdPetSpotC=typeof td3PetSpot==='function'?td3PetSpot():null}catch(e){logErr(e,'defense pet spot');tdPetSpotC=null}}
  return tdPetSpotC;
}
function tdPetDraw(ctx,D3){
  const P=T.pet;if(!P)return;
  try{
    const [bx,by]=tdPath(T.m).end,now=performance.now()/1000;
    if(P.ward>0){ctx.save();ctx.strokeStyle='rgba(122,216,255,'+(.55+.25*Math.sin(now*4))+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(bx,by-6,40,0,7);ctx.stroke();
      ctx.font='800 12px "Chakra Petch",system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText('Ward '+P.ward,bx,by+54);ctx.fillStyle='#9fe4ff';ctx.fillText('Ward '+P.ward,bx,by+54);ctx.restore()}
    const sp=tdPetSpot();if(!sp)return;const [x,y]=sp;
    const in3d=D3&&typeof td3!=='undefined'&&td3&&td3.pet&&td3.pet.on;
    const hop=T._petHop?Math.max(0,1-(now-T._petHop)/.6):0,dy=-Math.sin(hop*Math.PI)*18;
    if(!in3d){const im=img(petURI(P.k));
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y+14,16,5,0,0,7);ctx.fill();
      if(im.complete&&im.naturalWidth)ctx.drawImage(im,x-20,y-26+dy+Math.sin(now*3)*1.5,40,40)}
    if(P.tr){// the charge ring: fills toward the next trick, only while it counts
      const tot=P.tn?P.tr.cd:(typeof PET_TRICK_FIRST!=='undefined'?PET_TRICK_FIRST:8),f=Math.max(0,Math.min(1,1-P.tt/tot)),cx=x+18,cy=y-26;
      ctx.save();ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.arc(cx,cy,7,0,7);ctx.stroke();
      ctx.strokeStyle=P.tr.c;if(P.tt<=2&&T.phase==='wave'){ctx.shadowColor=P.tr.c;ctx.shadowBlur=8}ctx.beginPath();ctx.arc(cx,cy,7,-Math.PI/2,-Math.PI/2+f*Math.PI*2);ctx.stroke();ctx.restore()}
  }catch(e){logErr(e,'defense pet draw')}
}
function tdPetFx(x){
  try{
    const P=T.pet,sp=tdPetSpot(),[bx,by]=tdPath(T.m).end,fx=x.fx||[];T._petHop=performance.now()/1000;
    if(sp){tdFx.push({t:'ring',x:sp[0],y:sp[1]-6,r:30,col:x.c,ttl:.6,age:0,w:3});tdFx.push({t:'text',x:sp[0],y:sp[1]-44,txt:x.nm,col:x.c,sz:15,ttl:1.5,age:0})}
    if(x.hit)for(const h of x.hit.slice(0,14))tdFx.push({t:'ring',x:h[0],y:h[1],r:26,col:x.c,ttl:.5,age:0,w:3});
    if(x.sx!=null){tdFx.push({t:'ring',x:x.sx,y:x.sy,r:30,col:'#ffe27a',ttl:.6,age:0,w:4})}
    if(x.heal)tdFx.push({t:'text',x:bx,y:by-58,txt:`+${x.heal} HP`,col:'#8affb0',sz:15,ttl:1.5,age:0});
    if(x.heal||x.ward)tdFx.push({t:'ring',x:bx,y:by-6,r:46,col:x.heal?'#6dff9a':'#7ad8ff',ttl:.7,age:0,w:3});
    if(fx.includes('haste')||fx.includes('crit'))for(const t of T.towers.slice(0,16))if(T.slots[t.si].kind==='hero')tdFx.push({t:'ring',x:t.x,y:t.y-10,r:24,col:x.c,ttl:.6,age:0});
    sfx(x.heal?'heal':'cast');
    if(typeof td3!=='undefined'&&td3&&td3.pet&&td3.pet.on){const F=td3.pet;F.tricks=(F.tricks||0)+1;F.h.pose('cheer',td3.t)}
    if(P)P.shown=(P.shown||0)+1;
  }catch(e){logErr(e,'defense pet fx')}
}

/* ---------- v7.3 "Crossfire": monster shots on the Defense map ----------
   Flying monsters and the casters (the Bestiary's BX_CASTER: ghosts, Star Eaters, sprites, the Hollow King) lob a harmless
   shot at the nearest unit as they pass: casters their battle shot (B3_ESHOT: wisp, beam, spark, hex), other flyers a glob
   of spit, in the monster's element colour. Display only: it reads the match (positions and match time, so it follows the
   speed and waits while paused) and never writes to it; damage, timing, simulations and seeded checks are unchanged, and
   the per-monster timers live here (a WeakMap), not on the monsters. On the 3D map the shot is a real 3D one (td3MonShot,
   its own pool td3.p3m); otherwise, or over the cap, a 2D one (at most TDMS_MAX in flight). Hidden and stunned monsters hold their fire.
   Off with Battle effects off (S.set.vfx). No Math.random: a monster's first shot is staggered by its id. */
var TDMS_R=150,TDMS_CD=3.4,TDMS_BCD=2.6,TDMS_MAX=10,TDMS_MAX3=8,tdMS=null;
function tdMsReset(){tdMS={T,next:new WeakMap(),n2:0,n3:0,skip:0,by:{},last:null}}
function tdMsKind(e){const c=typeof B3_ESHOT!=='undefined'&&B3_ESHOT[e.kind];return c||(e.flying?'glob':'')}
function tdMsCol(e,kind){try{if(typeof b3EShotCol==='function')return b3EShotCol(e,kind)}catch(x){}return (ELEM[e.el]||{}).c||'#c79bff'}
function tdMsTick(){
  if(!T)return;if(!tdMS||tdMS.T!==T)tdMsReset();
  if(T.paused||T.phase!=='wave'||!S.set.vfx||!T.towers.length)return;
  const M=tdMS;let fired=0;
  try{
    for(const e of T.en){
      if(!e.alive||e.x<-30||e.hidden)continue;const kind=tdMsKind(e);if(!kind)continue;
      let nx=M.next.get(e);if(nx!=null&&(T.t<nx||fired>=2))continue;
      if(e.stun>T.t){if(nx!=null)M.next.set(e,T.t+.4);continue}
      let tw=null,bd=TDMS_R+8*(e.size||1);for(const t of T.towers){const d=Math.hypot(t.x-e.x,t.y-e.y);if(d<bd){bd=d;tw=t}}
      if(!tw){if(nx!=null)M.next.set(e,T.t+.4);continue}
      if(nx==null){M.next.set(e,T.t+.25+(e.id%5)*.15);continue}// the first shot comes a moment after a unit is in reach, staggered by id
      M.next.set(e,T.t+(e.boss?TDMS_BCD:TDMS_CD)+(e.id%3)*.2);
      if(tdMsFire(e,tw,kind))fired++;
    }
  }catch(err){logErr(err,'defense monster shot')}
}
function tdMsFire(e,tw,kind){
  if(!tdMS||tdMS.T!==T)tdMsReset();
  const M=tdMS,col=tdMsCol(e,kind);
  if(typeof td3MonShot==='function'&&td3MonShot(e,tw,kind,col)){M.n3++;M.by[kind]=(M.by[kind]||0)+1;M.last={k:kind,d:3,e:e.id,tw:tw.id};return true}
  if(tdFx.filter(f=>f.t==='ms').length>=TDMS_MAX){M.skip++;return false}
  const sz=40*(e.size||1),fy=e.flying?-20:0,x=e.x,y=e.y-sz*.3+fy,x2=tw.x,y2=tw.y-22,dist=Math.hypot(x2-x,y2-y);
  const fl=Math.max(.22,Math.min(.6,dist/(kind==='bolt'?620:320)))*(kind==='wisp'?1.2:1);
  tdFx.push({t:'ms',k:kind,tw,x,y,x2,y2,col,fl,ttl:fl+.2,age:0,arc:kind==='glob'?dist*.3:kind==='bolt'?0:dist*.1,wob:kind==='wisp'?14:0,r:kind==='hex'?7.5:kind==='glob'?7:5.5});
  M.n2++;M.by[kind]=(M.by[kind]||0)+1;M.last={k:kind,d:2,e:e.id,tw:tw.id};return true;
}
function tdMsPos(f,q){const h=f.arc*4*q*(1-q)+(f.wob?Math.sin(q*Math.PI*3)*f.wob*(1-q):0);return [f.x+(f.x2-f.x)*q,f.y+(f.y2-f.y)*q-h]}
function tdMsDraw(ctx,f){
  if(f.age>=f.fl){// a small puff where it lands
    const z=Math.min(1,(f.age-f.fl)/Math.max(.01,f.ttl-f.fl));ctx.globalAlpha=.85*(1-z);ctx.strokeStyle=f.col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x2,f.y2,5+z*12,0,7);ctx.stroke();return}
  const q=f.age/f.fl,[px,py]=tdMsPos(f,q),r=f.r;
  if(f.k==='bolt'){const [ox,oy]=tdMsPos(f,Math.max(0,q-.18));ctx.globalAlpha=1;ctx.lineCap='round';ctx.strokeStyle=f.col;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(px,py);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.stroke();return}
  for(let i=2;i>=1;i--){const [tx,ty]=tdMsPos(f,Math.max(0,q-i*.08));ctx.globalAlpha=.32-i*.09;ctx.fillStyle=f.col;ctx.beginPath();ctx.arc(tx,ty,r*(1-i*.18),0,7);ctx.fill()}
  ctx.globalAlpha=.3;ctx.fillStyle=f.col;ctx.beginPath();ctx.arc(px,py,r*1.9,0,7);ctx.fill();
  ctx.globalAlpha=1;
  if(f.k==='spark'){ctx.fillStyle='#ffffff';ctx.save();ctx.translate(px,py);ctx.rotate(q*9);ctx.beginPath();for(let i=0;i<8;i++){const rr=i%2?r*.45:r*1.3,a=i*Math.PI/4;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.fill();ctx.restore();return}
  if(f.k==='glob'){ctx.fillStyle=f.col;ctx.beginPath();ctx.ellipse(px,py,r*1.15,r*.85,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(px-r*.35,py-r*.3,r*.3,0,7);ctx.fill();return}
  ctx.fillStyle=f.k==='hex'?'#1a1024':'#f4f0ff';ctx.beginPath();ctx.arc(px,py,f.k==='wisp'?r*.8:r,0,7);ctx.fill();
  if(f.k==='hex'){ctx.strokeStyle=f.col;ctx.lineWidth=1.6;ctx.stroke()}
}
/* ---------- v7.7 "Flinch": units react in 2D when a monster shot lands ----------
   The roadmap item from v7.3. When a 2D shot lands (or a 3D shot lands on a unit drawn in 2D, td3MonShot's land), the unit
   jolts a few pixels away from the shot, tilts, squashes and flashes for TDFL_T seconds, with a few drops of the shot's
   colour on it. Display only, like the shots: the state lives in a WeakMap keyed by the unit (never on it or on T), it ages
   with the drawn time (so it waits while paused and follows the speed), and there is no Math.random (the drops are spread
   by the unit id and the hit count). Reduced motion keeps the flash and drops but not the jolt. Off with Battle effects off. */
var TDFL_T=.34,TDFL_PX=5,tdFL=new WeakMap(),tdFlN=0,tdFlRM=null;
function tdFlinch(tw,dx,dy,col,kind){
  try{if(!tw||!S.set.vfx||!T||!T.towers.includes(tw))return false;
    const d=Math.hypot(dx,dy)||1,o=tdFL.get(tw),n=(o?o.n:0)+1;
    tdFL.set(tw,{a:0,ux:dx/d,uy:dy/d,col:col||'#c79bff',k:kind||'',n,str:kind==='hex'||kind==='bolt'?1.25:kind==='glob'?1.1:1});
    tdFlN++;if(tdMS&&tdMS.T===T)tdMS.fl=(tdMS.fl||0)+1;
    if(typeof td3!=='undefined'&&td3&&td3.tw){const G=td3.tw.get(tw.id);if(G&&!G.bad)G.kick=Math.max(G.kick||0,.35)}// a 2D shot on a 3D unit: the 3D figure flinches too
    return true}
  catch(e){logErr(e,'defense flinch');return false}
}
function tdFlinchAt(tw,dt){
  const o=tdFL.get(tw);if(!o)return null;o.a+=dt||0;if(o.a>=TDFL_T){tdFL.delete(tw);return null}
  if(tdFlRM===null)try{tdFlRM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){tdFlRM=false}
  const k=o.a/TDFL_T,j=Math.sin(Math.min(1,k*1.6)*Math.PI)*(1-k*.4)*o.str,m=tdFlRM?0:1;
  return {k,ox:o.ux*TDFL_PX*j*m,oy:o.uy*TDFL_PX*.6*j*m,rot:(o.ux>=0?1:-1)*.13*j*m,sq:j*m,fl:Math.max(0,1-k*2.2),col:o.col,n:o.n,id:tw.id}
}
function tdFlinchSplat(ctx,tw,f){
  const a=Math.max(0,1-f.k*1.1);if(a<=0)return;ctx.save();ctx.globalAlpha=.95*a;ctx.fillStyle=f.col;ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;
  for(let i=0;i<4;i++){const ang=(tw.id*1.7+f.n*2.3+i*1.57)%6.283,r=8+f.k*12+(i%2)*4;ctx.beginPath();ctx.arc(tw.x+Math.cos(ang)*r,tw.y-26+Math.sin(ang)*r*.7,3.4-i*.4,0,7);ctx.fill();ctx.stroke()}
  ctx.restore()
}
/* for tests */
function tdFlinchStats(){return {n:tdFlN,live:T?T.towers.filter(t=>tdFL.has(t)).length:0}}
function tdMsStats(){const M=tdMS;return M?{n2:M.n2,n3:M.n3,fl:M.fl||0,skip:M.skip,by:Object.assign({},M.by),live2:tdFx.filter(f=>f.t==='ms').length,live3:typeof td3!=='undefined'&&td3&&td3.p3m?td3.p3m.live.length:0,last:M.last}:null}
