/* ===================== MODAL ===================== */
function openModal(html,rc,cls){const sh=$('#sheet');sh.className='sheet'+(rc?' '+rc:'')+(cls?' '+cls:'');sh.innerHTML=html;$('#modal').hidden=false;sh.scrollTop=0;CG.play(false)}
function closeModal(){$('#modal').hidden=true;$('#sheet').innerHTML='';sheetUid=null;CG.play(true)}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)closeModal()});

/* ===================== HEROES ===================== */
let hv='roster',hf={r:-1,role:'',sort:'power',el:'',q:''},sellMode=false,sel=new Set(),showN=120,sellArm=false;
function cardHTML(u,o){
  o=o||{};const c=CH[u.c],r=c.r,ready=!u.evo&&canEvolve(u).ok;
  const tagR=o.sold?'<span class="tag lock" style="color:#ffadbb">SOLD</span>':o.isNew?'<span class="tag new">NEW</span>':u.lock?`<span class="tag lock">${svgi('lock',11)}</span>`:ready?'<span class="tag ready">EVO READY</span>':'';
  return `<button class="hcard r${r}${u.evo?' evo':''}${o.sel?' sel':''}${o.dis||o.sold?' dis':''}" data-id="${u.id}"><div class="in"><div class="artw"><img class="art" src="${heroURI(u.c,u.evo,1,o.live?1:0)}" alt=""${o.live?'':' loading="lazy"'}>${u.aw?`<span class="aw">${'★'.repeat(u.aw)}<span class="off">${'★'.repeat(AW_MAX-u.aw)}</span></span>`:''}${elIc(c.el,'card')}</div>${S.team.includes(u.id)?'<span class="tag team">TEAM</span>':''}${u.evo?'<span class="tag evo">EVOLVED</span>':''}${tagR}<div class="info"><div class="rt">${RAR[r].n}</div><div class="nm">${esc(uname(u))}</div><div class="meta"><span>Lv ${u.lv}</span><span>${svgi('sword',11)} ${fmt(power(u))}</span></div><div class="pills">${mutPill(u.m)}${traitPill(u.t)}</div></div></div></button>`;
}
/* v3.7: saved teams. Three presets, so you can switch teams for the Rift, dungeons or element weaknesses in one tap. */
const PRESETS=3;
function fixPresets(s){const PRESETS=3;/* runs while saves load, before this file's constants exist */if(!Array.isArray(s.presets))s.presets=[];const ids=new Set((s.units||[]).map(u=>u.id));
  s.presets=s.presets.slice(0,PRESETS).map((p,i)=>({n:typeof p?.n==='string'&&p.n.trim()?p.n.trim().slice(0,24):'Team '+(i+1),ids:Array.isArray(p?.ids)?[...new Set(p.ids)].filter(id=>ids.has(id)).slice(0,4):[]}));
  while(s.presets.length<PRESETS)s.presets.push({n:'Team '+(s.presets.length+1),ids:[]})}
function openPresets(){fixPresets(S);
  const row=(p,i)=>{const us=p.ids.map(getU).filter(Boolean),pw=us.reduce((a,u)=>a+power(u),0),same=us.length&&us.map(u=>u.id).join()===S.team.join();
    return `<div class="preset"><div class="prh"><input class="prn" data-prn="${i}" value="${esc(p.n)}" maxlength="24" aria-label="Name of saved team ${i+1}"><span class="mute" style="font-size:12px">${us.length?`Power ${fmt(pw)}`:'Empty'}</span></div>
     <div class="prheroes">${us.length?us.map(u=>`<img src="${heroURI(u.c,u.evo?1:0,0,0)}" alt="${esc(uname(u))}" title="${esc(uname(u))}">`).join(''):'<span class="mute" style="font-size:12.5px">Save your current team here.</span>'}</div>
     <div class="acts" style="margin:0"><button class="btn sm gold" data-pruse="${i}" ${us.length&&!same?'':'disabled'}>${same?'In use':'Use this team'}</button><button class="btn sm" data-prsave="${i}" ${S.team.length?'':'disabled'}>Save current team here</button></div></div>`};
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow">Heroes</div><h2 style="margin:2px 0">Saved teams</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <p class="mute" style="font-size:13px;margin:4px 0 10px">Keep up to ${PRESETS} teams and switch in one tap: one for the campaign, one for the Rift, one for a dungeon's element.</p>
   <div class="presets">${S.presets.map(row).join('')}</div>`);
  $('#mClose').addEventListener('click',closeModal);
  $$('#sheet [data-prsave]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.prsave;S.presets[i].ids=S.team.slice(0,4);save();sfx('coin');toast(`Saved as ${esc(S.presets[i].n)}`,'good');openPresets()}));
  $$('#sheet [data-pruse]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.pruse,ids=S.presets[i].ids.filter(id=>getU(id));if(!ids.length)return;
    if(B&&(B.wb||B.trial||B.dg||B.rift||B.ar||B.gt))return toast('Finish the fight you are in first.','bad');S.team=ids;save();startBattle();renderTeamList();if(tab==='heroes')renderHeroes();toast(`Now using ${esc(S.presets[i].n)}`,'good');openPresets()}));
  $$('#sheet [data-prn]').forEach(f=>f.addEventListener('change',()=>{const i=+f.dataset.prn;S.presets[i].n=f.value.trim().slice(0,24)||'Team '+(i+1);save()}));
}
function renderHeroes(){
  const v=$('#v-heroes');
  const sub=`<div class="subtabs">${[['roster','Roster'],['index',`Index ${idxCount()}/${CH.length}`],['traits','Traits & mutations']].map(([k,n])=>`<button class="chip" data-hv="${k}" aria-pressed="${hv===k}">${n}</button>`).join('')}</div>`;
  if(hv==='index'){v.innerHTML=sub+indexHTML();bindSub();bindIndex();return}
  if(hv==='traits'){v.innerHTML=sub+traitsHTML();bindSub();return}
  const t=teamUnits(),tp=t.reduce((a,u)=>a+power(u),0);
  const slots=Array.from({length:4},(_,i)=>{const u=t[i];if(!u)return `<div class="slot">Empty slot<span class="dim" style="font-size:11px">Tap a hero, then Add to team</span></div>`;const c=CH[u.c];return `<button class="slot f r${c.r}" data-id="${u.id}"><img src="${heroURI(u.c,u.evo,0,0)}" alt=""><span class="n">${esc(short(uname(u)))}</span><span class="p">Lv ${u.lv} · ${fmt(power(u))}</span></button>`}).join('');
  if(!hf.init){hf.init=1;if(S.set&&S.set.hs)hf.sort=S.set.hs}
  const hq=hf.q.trim().toLowerCase();
  let list=S.units.filter(u=>(hf.r<0||CH[u.c].r===hf.r)&&(!hf.role||CH[u.c].role===hf.role)&&(!hf.el||CH[u.c].el===hf.el)&&heroMatch(u,hq));
  const sorts={power:(a,b)=>power(b)-power(a),rarity:(a,b)=>(CH[b.c].r-CH[a.c].r)||(power(b)-power(a)),level:(a,b)=>(b.lv-a.lv)||(power(b)-power(a)),newest:(a,b)=>b.id-a.id,awaken:(a,b)=>((b.aw||0)-(a.aw||0))||(power(b)-power(a)),name:(a,b)=>uname(a).localeCompare(uname(b))||(power(b)-power(a)),grade:(a,b)=>(overall(b)-overall(a))||(power(b)-power(a))};
  list.sort(sorts[hf.sort]||sorts.power);
  const total=list.length;list=list.slice(0,showN);
  const rchips=`<button class="chip" data-fr="-1" aria-pressed="${hf.r<0}">All</button>`+RAR.map((r,i)=>S.units.some(u=>CH[u.c].r===i)?`<button class="chip r${i}" data-fr="${i}" aria-pressed="${hf.r===i}">${r.n}</button>`:'').join('');
  const sb=sellMode?sellbarHTML():'';
  v.innerHTML=sub+`<div class="panel teamrow">${slots}<div class="tside"><div><div class="eyebrow">Team power</div><div class="pw">${fmt(tp)}</div></div><button class="btn sm pri" id="bestTeam">Auto-pick best team</button><button class="btn sm" id="teamPre">Saved teams</button><button class="btn sm" id="teamTrain">Train team</button><button class="btn sm" id="team3D">Team in 3D</button><button class="btn sm ptb" id="teamPet">Pets</button><button class="btn sm" id="storBtn" title="Expand hero storage">Storage ${fmt(S.units.length)}/${fmt(S.storage)}</button></div><div class="synrow" style="grid-column:1/-1">${synChips(t)}${petChip()}</div></div>
  <div class="toolbar"><input type="search" id="fName" class="hsearch" placeholder="Search heroes" title="Search by name, role, element, rarity, trait or mutation" aria-label="Search heroes by name, role, element, rarity or trait" value="${esc(hf.q)}" autocomplete="off">${rchips}<select id="fRole" aria-label="Filter by role"><option value="">All roles</option>${Object.keys(ROLES).map(k=>`<option value="${k}"${hf.role===k?' selected':''}>${ROLES[k].n}</option>`).join('')}</select><select id="fEl" aria-label="Filter by element"><option value="">All elements</option>${EKEYS.map(k=>`<option value="${k}"${hf.el===k?' selected':''}>${ELEM[k].n}</option>`).join('')}</select><select id="fSort" aria-label="Sort heroes">${HSORTS.map(([k,n])=>`<option value="${k}"${hf.sort===k?' selected':''}>${n}</option>`).join('')}</select><span class="sp mute num" style="font-size:12px">Storage ${S.units.length}/${S.storage}</span><button class="btn sm" id="awAll" title="Feed spare duplicates into your best copy of each hero">★ Awaken duplicates</button><button class="btn sm ${sellMode?'danger':''}" id="sellBtn">${sellMode?'Exit sell mode':'Sell heroes'}</button></div>
  ${sb}<div class="hgrid" id="hgrid">${list.length?list.map(u=>cardHTML(u,{sel:sel.has(u.id),dis:sellMode&&!sellable(u)})).join(''):`<div class="empty" style="grid-column:1/-1"><h3>No heroes here</h3><p>Summon heroes to fill your roster.</p><button class="btn gold" id="goSum2">Go to Summon</button></div>`}</div>
  ${total>showN?`<div style="text-align:center;margin-top:12px"><button class="btn" id="more">Show ${Math.min(120,total-showN)} more of ${total-showN}</button></div>`:''}`;
  bindSub();
  $$('#v-heroes .slot[data-id]').forEach(b=>b.addEventListener('click',()=>openUnit(+b.dataset.id)));
  $('#team3D').addEventListener('click',openTeam3D);$('#teamPet').addEventListener('click',()=>openPets());
  $('#teamPre').addEventListener('click',openPresets);$('#teamTrain').addEventListener('click',()=>openTrain());
  {let qt=0;$('#fName').addEventListener('input',e=>{hf.q=e.target.value;clearTimeout(qt);qt=setTimeout(()=>{showN=120;renderHeroes();const f=$('#fName');if(f){f.focus();const n=f.value.length;try{f.setSelectionRange(n,n)}catch(_){}}},180)})}
  $('#bestTeam').addEventListener('click',()=>{S.team=S.units.slice().sort((a,b)=>power(b)-power(a)).slice(0,4).map(u=>u.id);save();startBattle();renderHeroes();toast('Best team set','good')});
  $$('#v-heroes [data-fr]').forEach(b=>b.addEventListener('click',()=>{hf.r=+b.dataset.fr;showN=120;renderHeroes()}));
  $('#fRole').addEventListener('change',e=>{hf.role=e.target.value;renderHeroes()});
  $('#fSort').addEventListener('change',e=>{hf.sort=e.target.value;S.set.hs=hf.sort;save();renderHeroes()});
  $('#fEl').addEventListener('change',e=>{hf.el=e.target.value;renderHeroes()});
  $('#awAll').addEventListener('click',openAwakenAll);
  $('#sellBtn').addEventListener('click',()=>{sellMode=!sellMode;sel.clear();sellArm=false;renderHeroes()});
  $('#storBtn').addEventListener('click',()=>openStorage(false));
  const gs=$('#goSum2');if(gs)gs.addEventListener('click',()=>showTab('summon'));
  const mo=$('#more');if(mo)mo.addEventListener('click',()=>{showN+=120;renderHeroes()});
  $('#hgrid').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b)return;const id=+b.dataset.id;
    if(sellMode){const u=getU(id);if(!u||!sellable(u))return toast(u&&u.lock?'That hero is locked.':'Heroes on your team or evolved heroes can only be sold from their own page.','bad');sel.has(id)?sel.delete(id):sel.add(id);sellArm=false;renderHeroes();return}
    openUnit(id)});
  if(sellMode)bindSellbar();
}
const sellable=u=>!u.lock&&!S.team.includes(u.id)&&!u.evo;
function awakenPlan(){
  const by={},plan=[];let kept=0;for(const u of S.units)(by[u.c]=by[u.c]||[]).push(u);
  const keep=u=>u.lock||u.evo||S.team.includes(u.id)||S.td.loadout.includes(u.id),special=u=>u.m||TRM[u.t].t>=4||(u.aw||0)>0;
  for(const c in by){const arr=by[c];if(arr.length<2)continue;
    const target=arr.slice().sort((a,b)=>(keep(b)-keep(a))||((b.aw||0)-(a.aw||0))||(power(b)-power(a)))[0];if((target.aw||0)>=AW_MAX)continue;
    const cand=arr.filter(u=>u!==target&&!keep(u));kept+=cand.filter(special).length;
    const fod=cand.filter(u=>!special(u)).sort((a,b)=>power(a)-power(b)).slice(0,AW_MAX-(target.aw||0));
    if(fod.length)plan.push({target,fod});
  }
  plan.sort((a,b)=>CH[b.target.c].r-CH[a.target.c].r);return {plan,kept};
}
function openAwakenAll(){
  const {plan,kept}=awakenPlan(),used=plan.reduce((a,p)=>a+p.fod.length,0);
  openModal(`<div class="ph"><h2>Awaken duplicates</h2><button class="btn sm" id="mClose">Close</button></div>
   ${plan.length?`<p class="mute" style="font-size:13px">Your best copy of each hero (team, loadout, locked and evolved copies first) eats its weakest spares. Locked, evolved, team and loadout copies are never used, and neither are copies with a mutation, an Epic or better trait, or stars of their own${kept?` (${kept} kept for that reason)`:''}.</p>
   <div class="awlist">${plan.slice(0,40).map(p=>{const c=CH[p.target.c],a=p.target.aw||0;return `<div class="awrow r${c.r}"><img src="${heroURI(p.target.c,p.target.evo,1,0)}" alt=""><div style="min-width:0"><div class="n">${esc(uname(p.target))}</div><div class="mute" style="font-size:11.5px">Uses ${p.fod.length} cop${p.fod.length>1?'ies':'y'}</div></div><span class="awm">${'★'.repeat(a)}<span style="color:#ffd24a99">${'★'.repeat(p.fod.length)}</span></span></div>`}).join('')}${plan.length>40?`<p class="mute">…and ${plan.length-40} more</p>`:''}</div>
   <div class="acts"><button class="btn gold" id="awGo">Awaken ${plan.length} hero${plan.length>1?'es':''} (uses ${used} copies)</button></div>`:`<p class="mute">No spare duplicates to use right now.${kept?` ${kept} cop${kept>1?'ies are':'y is'} kept because ${kept>1?'they have':'it has'} a mutation, an Epic or better trait, or stars.`:''} Summon more, or use Awakening Shards from a hero's Awaken tab.</p>`}`);
  $('#mClose').addEventListener('click',closeModal);
  const g=$('#awGo');if(g)g.addEventListener('click',()=>{const {plan:P}=awakenPlan();const rm=new Set();let stars=0;
    for(const p of P){const t=getU(p.target.id);if(!t)continue;for(const f of p.fod){if((t.aw||0)>=AW_MAX)break;if(!getU(f.id)||rm.has(f.id))continue;rm.add(f.id);t.aw=(t.aw||0)+1;stars++;S.st.maxAw=Math.max(S.st.maxAw||0,t.aw)}}
    S.units=S.units.filter(u=>!rm.has(u.id));badgeDirty=true;save();sfx('awaken');closeModal();startBattle();renderHeroes();toast(`Awakened: +${stars} star${stars>1?'s':''} using ${rm.size} duplicates`,'gold')});
}
function sellbarHTML(){
  let g=0,gm=0;for(const id of sel){const u=getU(id);if(u){const v=sellVal(u);g+=v.gold;gm+=v.gems}}
  return `<div class="sellbar"><b>${sel.size} selected</b><span class="mute">+${fmt(g)} gold${gm?` +${fmt(gm)} gems`:''}</span><span class="mute" style="font-size:12px">Quick select:</span>${[0,1,2,3].map(i=>`<button class="btn sm" data-qs="${i}">${RAR[i].n}</button>`).join('')}<button class="btn sm" data-qs="dup">Duplicates</button><button class="btn sm" data-qs="none">Clear</button><span style="margin-left:auto"></span><button class="btn sm danger" id="doSell" ${sel.size?'':'disabled'}>${sellArm?`Confirm: sell ${sel.size}`:`Sell ${sel.size}`}</button></div>`;
}
function bindSellbar(){
  $$('#v-heroes [data-qs]').forEach(b=>b.addEventListener('click',()=>{
    const q=b.dataset.qs;sellArm=false;
    if(q==='none')sel.clear();
    else if(q==='dup'){const best={};for(const u of S.units){const p=power(u);if(!best[u.c]||p>best[u.c].p)best[u.c]={id:u.id,p}}for(const u of S.units)if(sellable(u)&&best[u.c].id!==u.id)sel.add(u.id)}
    else{const r=+q;for(const u of S.units)if(CH[u.c].r===r&&sellable(u)&&!(u.m||TRM[u.t].t>=4))sel.add(u.id)}
    renderHeroes()}));
  $('#doSell').addEventListener('click',()=>{
    if(!sellArm){sellArm=true;renderHeroes();return}
    let g=0,gm=0,n=0;for(const id of sel){const u=getU(id);if(!u||!sellable(u))continue;const v=sellVal(u);g+=v.gold;gm+=v.gems;n++}
    S.units=S.units.filter(u=>!(sel.has(u.id)&&sellable(u)));S.gold+=g;S.gems+=gm;track('sold',n);sel.clear();sellArm=false;save();
    toast(`Sold ${n} heroes for ${ic('gold','s')} ${fmt(g)}${gm?` and ${ic('gems','s')} ${fmt(gm)}`:''}`,'gold');renderHeroes();
  });
}
function bindSub(){$$('#v-heroes [data-hv]').forEach(b=>b.addEventListener('click',()=>{hv=b.dataset.hv;sellMode=false;sel.clear();renderHeroes()}))}
function indexHTML(){
  const n=idxCount(),tot=CH.length,ms=[.25,.5,.75,1];
  const miles=ms.map(p=>{const need=Math.ceil(tot*p),got=n>=need;return `<div class="mile${got?' got':''}"><b>${need} heroes</b><br>+10% luck ${got?'✓':''}</div>`}).join('');
  const cards=CH.slice().sort((a,b)=>a.r-b.r||a.id-b.id).map(c=>{const seen=S.seen[c.id],ev=S.seenEvo[c.id],own=S.units.filter(u=>u.c===c.id).length;
    return `<button class="hcard r${c.r}${seen?'':' lockd'}" data-cid="${c.id}"><div class="in"><div class="artw"><img class="art" src="${heroURI(c.id,ev?1:0,1,0)}" alt="" loading="lazy">${seen?elIc(c.el,'card'):''}</div>${ev?'<span class="tag evo" style="top:8px">EVOLVED</span>':''}${NEW_BATCH.ids.includes(c.id)?'<span class="tag nbat">NEW</span>':''}<div class="info"><div class="rt">${RAR[c.r].n}</div><div class="nm">${seen?esc(c.n):c.ev?'Winter Festival':c.td?'Tower banner':'Undiscovered'}</div><div class="meta"><span>${ROLES[c.role].n}</span><span>${own?'Owned x'+own:''}</span></div></div></div></button>`}).join('');
  const em=elemMastery();
  const mast=`<div class="panel sec"><div class="ph"><h3>Element mastery</h3><span class="mute" style="font-size:12px">Discover half of an element's heroes for +5% damage, all of them for +12% damage and +6% HP, for every hero of that element</span></div><div class="emgrid">${EKEYS.map(k=>{const m=em[k];return `<div class="em${m.tier===2?' max':m.tier===1?' half':''}" style="--ec:${ELEM[k].c}">${elIc(k)}<b>${ELEM[k].n}</b><span class="num">${m.seen}/${m.total}</span><div class="prog"><i style="width:${m.seen/m.total*100}%;background:${ELEM[k].c}"></i></div><span class="bn">${m.tier===2?'+12% dmg, +6% HP':m.tier===1?'+5% dmg':`${Math.ceil(m.total/2)-m.seen} more for +5%`}</span></div>`}).join('')}</div></div>`;
  return mast+`<div class="panel idxhead"><div class="ph" style="margin:0"><h3>Index</h3><span class="mute">${n} of ${tot} discovered · each new hero pays gems, and so does each first evolution</span></div><div class="prog y"><i style="width:${n/tot*100}%"></i></div><div class="miles">${miles}</div></div><div class="hgrid">${cards}</div>`;
}
function bindIndex(){$$('#v-heroes [data-cid]').forEach(b=>b.addEventListener('click',()=>{const c=CH[+b.dataset.cid];if(!S.seen[c.id])return toast(c.ev==='rift'?'Find this hero in the Rift Shop (Battle tab > Rift).':c.ev==='winter'?'This hero comes from the Winter Festival.':c.td?'Earn this hero on the Tower banner in Defense.':NEW_BATCH.ids.includes(c.id)?'A new hero: the New Heroes banner on the Summon tab gives a 50% chance at it.':'Summon this hero to discover it.','bad');openInfo(c.id)}))}
function openInfo(cid){
  const c=CH[cid],ab=c.ab;
  openModal(`<div class="shd"><div class="hcard r${c.r}"><div class="in"><img class="art" src="${heroURI(cid,S.seenEvo[cid]?1:0,1,1)}" alt=""></div></div><div style="min-width:0"><div class="rt r${c.r}">${RAR[c.r].n}</div><h2>${esc(c.n)}</h2><div class="role">${ROLES[c.role].n} · ${esc(ROLES[c.role].tip)}</div><p class="mute" style="font-style:italic;margin-top:6px">${esc(c.lore)}</p><div style="margin-top:6px">${elChip(c.el)}</div><p class="mute" style="font-size:12.5px;margin-top:4px">${elDesc(c.el)}</p><p style="margin-top:6px;font-size:13px">Evolves into <b>${esc(c.evo)}</b>${c.td?' · Found on the Tower banner in Tower Defense':''}${c.ev?' · A limited Winter Festival hero':''}</p></div></div>
   <div class="skill"><span class="k">Ability · ${esc(ab.nm)} · every ${ab.cd}s</span>${abDesc(ab)}</div>${c.ps.map(p=>`<div class="skill"><span class="k">Passive</span>${psDesc(p)}</div>`).join('')}<div class="skill locked"><span class="k">Evolution passive</span>${psDesc(c.ep)}</div><div class="acts"><button class="btn" id="mClose">Close</button></div>`,'r'+c.r);
  $('#mClose').addEventListener('click',closeModal);
}
function traitsHTML(){
  const nw=TR.filter(x=>x.nw===PATCH).length;
  return `<p class="mute trintro">Every hero has one trait. A Trait Orb rerolls it; the tier odds are on the right of each box, shared evenly by the traits in that tier.${nw?` ${nw} traits are new in ${PATCH} (marked NEW).`:''} Lifesteal, dodge, armor pierce and skill haste from traits work in battles and stack with gear.</p><div class="trgrid">${TIERS.map((t,i)=>`<div class="trtier" style="--tc:${t.c}"><h3><span>${t.n} traits${i===6?' (the best)':''}</span><span class="num">${t.w}%</span></h3><ul>${TR.filter(x=>x.t===i).map(x=>`<li>${traitPill(x.k)}${x.nw===PATCH?'<span class="trnew">NEW</span>':''}<span class="mute">${trDesc(x)}</span></li>`).join('')}</ul>${i===6?'<div style="margin-top:10px"><button class="btn sm" id="monPrev">Preview the Monarch cutscene</button></div>':''}</div>`).join('')}
  <div class="trtier" style="--tc:#ff8a50"><h3><span>Mutations</span><span class="num">${MUT_CHANCE*100}% per summon</span></h3><ul>${MKEYS.map(k=>`<li>${mutPill(k)}<span class="mute">${MUT[k].tip} · ${(MUT[k].w/100*MUT_CHANCE*100).toFixed(1)}%</span></li>`).join('')}</ul><p class="mute" style="font-size:12px;margin-top:8px">A Mutagen gives a hero a new random mutation.</p></div></div>`;
}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='monPrev'){const u=mkUnit(CH.findIndex(c=>c.r===4),0);u.t='monarch';playCut('m',u)}});

/* ---------- unit sheet ---------- */
const STATN=['Damage','HP','Crit chance','Crit damage','Seconds per attack'];
const pc=v=>Math.round(v*100)+'%';
function abDesc(a){const v=a.v;switch(a.t){
 case'strike':return `Strikes the target for ${pc(v)} damage.`;case'cleave':return `Hits every enemy for ${pc(v)} damage.`;case'chain':return `Arcs through up to 3 enemies for ${pc(v)} damage each.`;
 case'barrage':return `Fires 6 rapid strikes for ${pc(v)} damage each.`;case'meteor':return `Rains 5 blows on random enemies for ${pc(v)} damage each.`;case'quake':return `Hits every enemy for ${pc(v)} damage and stuns them for 1.5s.`;
 case'heal':return `Heals every ally for ${v}% of max HP.`;case'revive':return `Revives fallen allies at ${v}% HP and heals the rest for ${Math.round(v*.6)}%.`;case'shield':return `Shields every ally for ${v}% of max HP.`;
 case'haste':return `All allies attack ${v}% faster for 6s.`;case'warcry':return `All allies deal ${v}% more damage for 6s.`;case'rage':return `Gains +${pc(v)} damage for 6s.`;
 case'poison':return `Poisons the target for ${pc(v)} damage per second for 6s.`;case'mark':return `Marks the target: it takes ${pc(v)} more damage for 6s.`;
 case'stun':return `Stuns the target for ${v}s and deals ${pc(1.2)} damage.`;case'execute':return `Deals ${pc(v)} damage, tripled against enemies under 35% HP.`;case'drain':return `Deals ${pc(v)} damage and heals itself for the damage dealt.`}return ''}
function psDesc(p){const v=p.v;switch(p.t){
 case'lifesteal':return `Heals for ${v}% of damage dealt.`;case'ironSkin':return `Takes ${v}% less damage.`;case'regen':return `Whole team regenerates ${v}% max HP per second.`;
 case'fortify':return `Whole team gets +${v}% max HP.`;case'critAura':return `Whole team gets +${v}% crit chance.`;case'cdmgAura':return `Whole team gets +${v}x crit damage.`;
 case'dmgAura':return `Whole team deals +${v}% damage.`;case'haste':return `Whole team attacks ${v}% faster.`;case'thorns':return `Reflects ${v}% of damage taken.`;
 case'executioner':return `Deals +${v}% damage to enemies under 35% HP.`;case'bossSlayer':return `Whole team deals +${v}% damage to bosses.`;case'phoenix':return `Once per wave, rises again with ${v}% HP.`;
 case'gemFind':return `+${v}% gems from battles.`;case'goldFind':return `+${v}% gold from battles.`;case'dropFind':return `+${v}% chance for gem and item drops.`;
 case'dodge':return `${v}% chance to dodge attacks.`;case'berserk':return `Deals +${v}% damage while below half HP.`;
 case'detect':return `Tower Defense: sees hidden enemies. As a Support, reveals them to every unit in range.`;case'antiAir':return `Tower Defense: can hit flying enemies in any role and deals +${v}% damage to them.`}return ''}
let sheetUid=null,sheetTab='stats',sheetNote='',sellArm2=false;
function syncAlly(u){if(!B)return;const a=B.al.find(x=>x.uid===u.id);if(a){refreshAlly(a,u);a.ab=ability(u)}teamDirty=true}
function openUnit(id,tabk,note){
  const u=getU(id);if(!u){closeModal();return}
  if(tabk)sheetTab=tabk;if(sheetUid!==id){sellArm2=false;gearPick=-1;gearForgeId=0;if(!tabk)sheetTab='stats'}
  sheetUid=id;sheetNote=note||'';
  const c=CH[u.c],s=stats(u),on=S.team.includes(id),ab=ability(u),ce=canEvolve(u),need=u.lv>=maxLv(u)?0:xpNeed(u.lv);
  const vals=[fmt(s.d),fmt(s.h),s.cr.toFixed(1)+'%','x'+s.cdm.toFixed(2),s.sp.toFixed(2)+'s'];
  const tabs=[['stats','Stats'],['gear','Gear'],['skills','Skills'],['level','Level'],['awaken','Awaken'],['evolve',u.evo?'Evolved':'Evolve']];
  const awN=u.aw||0,inLoad=x=>S.td.loadout.includes(x.id),copies=S.units.filter(x=>x.c===u.c&&x.id!==u.id&&!x.lock&&!x.evo&&!S.team.includes(x.id)&&!inLoad(x)).sort((a,b)=>power(a)-power(b)),shNeed=AW_SHARDS[c.r],awReady=awN<AW_MAX&&(copies.length>0||have('shard')>=shNeed);
  let body='';
  if(sheetTab==='stats'){
    body=`${STATN.map((n,i)=>`<div class="srow"><span>${n}</span><b>${vals[i]}</b>${gchip(u.g[i])}<button class="btn sm" data-rr="${i}" ${have('dice')<1?'disabled':''} title="Use 1 Stat Die">${ic('dice','s')} Reroll</button></div>`).join('')}
    <div class="acts" style="margin-top:8px"><button class="btn sm" id="rAll" ${have('dice')<3?'disabled':''}>${ic('dice','s')} Reroll all (3)</button>${u.pg?'<button class="btn sm" id="rRev">Undo last stat reroll</button>':''}<span class="mute" style="font-size:12px;align-self:center">You have ${have('dice')} Stat Dice</span></div>
    <div class="autor"><b>${svgi('bolt',14)} Instant roll</b><select id="asS" aria-label="Which stat">${[['all','All five stats'],...STATN.map((n,i)=>[String(i),n])].map(([v,n])=>`<option value="${v}"${String(S.set.arS)===v?' selected':''}>${n}</option>`).join('')}</select><span class="mute">to</span><select id="asG" aria-label="Target grade">${GRADES.map((g,i)=>i>=4?`<option value="${i}"${+S.set.arG===i?' selected':''}>${g} or better</option>`:'').join('')}</select><button class="btn sm gold" id="asGo" ${have('dice')<1?'disabled':''}>Roll until reached</button></div>
    <p class="mute autotip" id="asTip"></p>
    <div class="skill"><span class="k">Trait</span><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">${traitPill(u.t)}<span>${trDesc(TRM[u.t])}</span></div><div class="acts" style="margin-top:8px"><button class="btn sm" id="rTr" ${have('orb')<1?'disabled':''}>${ic('orb','s')} Reroll trait</button>${u.pt?'<button class="btn sm" id="rTrRev">Undo</button>':''}<span class="mute" style="font-size:12px;align-self:center">You have ${have('orb')} Trait Orbs · Monarch: 1 in 10,000</span></div><div class="autor"><b>${svgi('bolt',14)} Instant roll</b><select id="atT" aria-label="Target trait"><optgroup label="Any trait of this tier or better">${TIERS.map((t,i)=>i>=1?`<option value="tier:${i}"${S.set.arT==='tier:'+i?' selected':''}>${t.n} or better</option>`:'').join('')}</optgroup><optgroup label="One exact trait">${TR.filter(t=>t.t>=1).map(t=>`<option value="trait:${t.k}"${S.set.arT==='trait:'+t.k?' selected':''}>${t.n} (${TIERS[t.t].n})</option>`).join('')}</optgroup></select><button class="btn sm gold" id="atGo" ${have('orb')<1?'disabled':''}>Roll until found</button></div><p class="mute autotip" id="atTip"></p></div>
    <div class="skill"><span class="k">Mutation</span>${u.m?`${mutPill(u.m)} <span>${MUT[u.m].tip}</span>`:'<span class="mute">None</span>'}<div class="acts" style="margin-top:8px"><button class="btn sm" id="mutG" ${have('mutagen')<1?'disabled':''}>${ic('mutagen','s')} Use Mutagen</button>${typeof u.pm==='string'?'<button class="btn sm" id="mutRev">Undo</button>':''}<span class="mute" style="font-size:12px;align-self:center">You have ${have('mutagen')} Mutagens</span></div><div class="autor"><b>${svgi('bolt',14)} Instant roll</b><select id="amM" aria-label="Target mutation">${MKEYS.slice().sort((a,b)=>MUT[a].w-MUT[b].w).map(k=>`<option value="${k}"${S.set.arM===k?' selected':''}>${MUT[k].n} (${MUT[k].tip})</option>`).join('')}</select><button class="btn sm gold" id="amGo" ${have('mutagen')<1?'disabled':''}>Roll until found</button></div><p class="mute autotip" id="amTip"></p></div>`;
  }else if(sheetTab==='gear'){
    body=gearTabHTML(u);
  }else if(sheetTab==='skills'){
    body=`<div class="skill"><span class="k">Ability · ${esc(ab.nm)} · every ${ab.cd}s</span>${abDesc(ab)}</div>${c.ps.map(p=>`<div class="skill"><span class="k">Passive</span>${psDesc(p)}</div>`).join('')}<div class="skill${u.evo?'':' locked'}"><span class="k">Evolution passive${u.evo?'':' (unlocks on evolving)'}</span>${psDesc(c.ep)}</div><div class="skill"><span class="k">Role · ${ROLES[c.role].n}</span>${esc(ROLES[c.role].tip)}</div><div class="skill"><span class="k">Element · ${ELEM[c.el].n}</span>${elDesc(c.el)} Two or more heroes of one element on a team also unlock a synergy bonus.</div>`;
  }else if(sheetTab==='awaken'){
    const stars=Array.from({length:AW_MAX},(_,i)=>`<span class="${i<awN?'on':''}">★</span>`).join('');
    body=`<div class="awbig">${stars}</div><p style="text-align:center;margin:2px 0 10px"><b>${awN}/${AW_MAX} stars</b> <span class="mute">· +${awN*10}% damage and HP, +${awN}% crit chance${awN>=3?', ability recharges 8% faster':''}${awN>=AW_MAX?', ability +20% stronger':''}</span></p>
    <div class="skill"><span class="k">How awakening works</span>Feed a duplicate of this hero, or Awakening Shards, to add a star. Each star gives +10% damage and HP and +1% crit chance. At 3 stars the ability recharges 8% faster. At 5 stars the ability is 20% stronger.</div>
    ${awN>=AW_MAX?'<p class="good" style="text-align:center;margin-top:10px;color:var(--good)">Fully awakened.</p>':`<div class="req"><div>Spare copies of ${esc(c.n)} <span class="dim" style="font-size:11px">not locked, evolved, or on a team</span><span class="${copies.length?'ok':'no'}">${copies.length}</span></div><div>${ic('shard','s')} Awakening Shards<span class="${have('shard')>=shNeed?'ok':'no'}">${have('shard')} / ${shNeed}</span></div></div>
    <div class="acts" style="justify-content:center"><button class="btn gold" id="awCopy" ${copies.length?'':'disabled'}>Awaken with a copy</button><button class="btn pri" id="awShard" ${have('shard')>=shNeed?'':'disabled'}>${ic('shard','s')} Awaken with ${shNeed} shard${shNeed>1?'s':''}</button></div>
    <p class="mute" style="font-size:12px;text-align:center;margin-top:6px">The weakest spare copy is used. Shards come from the World Boss, the Shop and the Tower Defense exchange.</p>`}`;
  }else if(sheetTab==='level'){
    const tm=have('tome'),gt=have('gtome');
    body=`<p class="mute" style="font-size:13px">Heroes on your team earn XP from every kill. Heroes far below the team's average level learn twice as fast. Max level is ${MAXLV}, or ${MAXLV_EVO} once evolved. Each level adds 6% damage and HP.</p>
    <div class="acts"><button class="btn" data-tome="tome:1" ${tm<1||u.lv>=maxLv(u)?'disabled':''}>${ic('tome','s')} Use XP Tome</button><button class="btn" data-tome="tome:10" ${tm<2||u.lv>=maxLv(u)?'disabled':''}>${ic('tome','s')} Use up to 10</button><button class="btn" data-tome="gtome:1" ${gt<1||u.lv>=maxLv(u)?'disabled':''}>${ic('gtome','s')} Use Grand Tome</button></div><p class="mute" style="font-size:12px;margin-top:6px">You have ${tm} XP Tomes and ${gt} Grand Tomes. Buy more in the Shop.</p>${trUnitHTML(u)}`;
  }else{
    if(u.evo)body=`<div style="max-width:220px;margin:0 auto">${cardHTML(u)}</div><p class="mute" style="text-align:center;margin-top:10px">This hero has evolved: +60% damage and HP, a stronger ability, an extra passive, and a level cap of ${MAXLV_EVO}.</p>`;
    else{const fake=Object.assign({},u,{evo:1});
      body=`<div class="evoprev">${cardHTML(u)}<svg class="ui" viewBox="0 0 24 24" style="width:28px;height:28px;stroke:var(--gold)"><path d="M5 12h14M13 6l6 6-6 6"/></svg>${cardHTML(fake)}</div>
      <p class="mute" style="font-size:13px;margin-top:10px;text-align:center">Evolving gives +60% damage and HP, a stronger ability and a new passive, and raises the level cap to ${MAXLV_EVO}.</p><div class="skill"><span class="k">New passive</span>${psDesc(c.ep)}</div>
      <div class="req"><div>${svgi('heroes',16)} Level ${ce.rec.lv}<span class="${ce.lvOk?'ok':'no'}">${u.lv} / ${ce.rec.lv}</span></div>${ce.mats.map(m=>`<div>${ic(m.k,'s')} ${esc(ITEMS[m.k].n)} <span class="dim" style="font-size:11px">${esc(STAGES[ITEMS[m.k].relic-1].boss[0])}, stage ${ITEMS[m.k].relic}</span><span class="${m.have>=m.n?'ok':'no'}">${m.have} / ${m.n}</span></div>`).join('')}<div>${ic('gold','s')} Gold<span class="${ce.goldOk?'ok':'no'}">${fmt(S.gold)} / ${fmt(ce.rec.gold)}</span></div></div>
      <div class="acts" style="justify-content:center"><button class="btn gold" id="doEvo" ${ce.ok?'':'disabled'}>Evolve into ${esc(c.evo)}</button></div>
      <p class="mute" style="font-size:12px;text-align:center;margin-top:6px">Relics drop from stage bosses (and rarely from regular enemies there). Loop a stage to farm its relic, or buy them in the Shop's Relic Exchange.</p>`}
  }
  const sv=sellVal(u);
  openModal(`<div class="shd"><div class="v3cardw">${cardHTML(u,{live:1})}<button class="v3fab" id="v3Fab" aria-label="View ${esc(uname(u))} in 3D">3D</button></div><div style="min-width:0"><div class="rt r${c.r}">${RAR[c.r].n}${u.evo?' · Evolved':''}</div><h2 style="margin:2px 0">${esc(uname(u))}</h2><div class="role">${elChip(c.el)} ${ROLES[c.role].n} · Power ${fmt(power(u))}${awN?` · <span class="awm">${'★'.repeat(awN)}</span>`:''}</div><div class="pills">${mutPill(u.m)}${traitPill(u.t)}</div>
    <div class="xpl"><span>Level ${u.lv}${u.lv>=maxLv(u)?' (max)':''}</span><span>${need?fmt(u.xp)+' / '+fmt(need)+' XP':''}</span></div><div class="prog g"><i style="width:${need?Math.round(u.xp/need*100):100}%"></i></div>
    <p class="mute" style="font-style:italic;font-size:12.5px;margin-top:8px">${esc(c.lore)}</p></div></div>
    <div class="stabs" role="tablist">${tabs.map(([k,n])=>`<button role="tab" data-st="${k}" aria-selected="${sheetTab===k}">${n}${(k==='evolve'&&ce.ok)||(k==='awaken'&&awReady)?' ●':''}</button>`).join('')}</div>
    ${body}<div class="note">${sheetNote}</div>
    <div class="acts"><button class="btn ${on?'':'pri'}" id="tmBtn">${on?'Remove from team':'Add to team'}</button><button class="btn" id="lkBtn">${svgi(u.lock?'lock':'unlock',15)} ${u.lock?'Unlock':'Lock'}</button><button class="btn danger" id="slBtn" ${u.lock?'disabled':''}>${sellArm2?'Confirm sell':'Sell'} (+${fmt(sv.gold)}${sv.gems?` +${sv.gems} gems`:''})</button><button class="btn" id="v3Btn">3D</button><button class="btn" id="shBtn">Share</button><button class="btn" id="mClose" style="margin-left:auto">Close</button></div>`,'r'+c.r);
  $('#shBtn').addEventListener('click',()=>shareHero(u));
  $('#v3Btn').addEventListener('click',()=>open3D(u));$('#v3Fab').addEventListener('click',()=>open3D(u));
  $$('#sheet [data-st]').forEach(b=>b.addEventListener('click',()=>{sheetTab=b.dataset.st;openUnit(id)}));
  const done=msg=>{save();syncAlly(u);if(tab==='heroes')renderHeroes();openUnit(id,null,msg)};
  if(sheetTab==='gear')wireGearTab(u,done);
  $$('#sheet [data-rr]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.rr;if(!spend('dice',1))return;u.pg=u.g.slice();const old=u.g[i];u.g[i]=pickW(GW);track('dice',1);done(`${STATN[i]}: ${GRADES[old]} → ${GRADES[u.g[i]]}`)}));
  const ra=$('#rAll');if(ra)ra.addEventListener('click',()=>{if(!spend('dice',3))return;u.pg=u.g.slice();const o=overall(u);u.g=u.g.map(()=>pickW(GW));track('dice',3);done(`All stats rerolled. Overall ${GRADES[o]} → ${GRADES[overall(u)]}`)});
  const rv=$('#rRev');if(rv)rv.addEventListener('click',()=>{u.g=u.pg;u.pg=null;done('Stats restored.')});
  const rt=$('#rTr');if(rt)rt.addEventListener('click',async()=>{if(!spend('orb',1))return;const old=u.t;u.pt=old;u.t=rollTrait();save();if(u.t==='monarch'){S.st.monarch++;badgeDirty=true;if(S.set.cut){closeModal();await playCut('m',u)}}done(`Trait: ${TRM[old].n} → ${TRM[u.t].n}`)});

  /* ---- instant roll: stats ---- */
  const gwSum=GW.reduce((a,b)=>a+b,0),pG=g=>GW.slice(g).reduce((a,b)=>a+b,0)/gwSum;
  const asTip=()=>{const t=$('#asTip');if(!t)return;const sv=$('#asS').value,g=+$('#asG').value,idx=sv==='all'?[0,1,2,3,4]:[+sv],need=idx.filter(i=>u.g[i]<g);
    t.textContent=need.length?`About ${fmt(Math.ceil(need.length/pG(g)))} dice on average for ${need.length>1?need.length+' stats':STATN[need[0]]}. You have ${have('dice')}. Rolls only count when they beat the current grade, so stats never go down.`:`${idx.length>1?'Every stat is':STATN[idx[0]]+' is'} already ${GRADES[g]} or better.`};
  if($('#asS')){$('#asS').addEventListener('change',asTip);$('#asG').addEventListener('change',asTip);asTip()}
  const asg=$('#asGo');if(asg)asg.addEventListener('click',()=>{
    const sv=$('#asS').value,g=+$('#asG').value;S.set.arS=sv;S.set.arG=g;
    const idx=sv==='all'?[0,1,2,3,4]:[+sv],start=u.g.slice();let n=0;
    for(const i of idx){while(u.g[i]<g&&have('dice')>0){spend('dice',1);n++;const r=pickW(GW);if(r>u.g[i])u.g[i]=r}}
    if(!n){done(`Already ${GRADES[g]} or better.`);return}
    u.pg=start;track('dice',n);const left=idx.filter(i=>u.g[i]<g);sfx(left.length?'coin':'lvl');
    done(left.length?`Used ${n} Stat Dice and ran out before ${left.map(i=>STATN[i]).join(', ')} reached ${GRADES[g]}. Every improvement was kept.`:`Used ${n} Stat Dice. ${idx.length>1?'All five stats are':STATN[idx[0]]+' is'} now ${GRADES[g]} or better.`)});
  /* ---- instant roll: trait ---- */
  const tierW=TIERS.reduce((a,t)=>a+t.w,0),trScore=k=>{const t=TRM[k];return t.t*100+(t.d||0)*40+(t.h||0)*25+(t.cr||0)+(t.cdm||0)*20+(t.s||0)*60+((t.ls||0)+(t.dg||0))*1.5+((t.pc||0)+(t.hs||0))*.6};
  const trTarget=v=>{if(v.startsWith('tier:')){const k=+v.slice(5);return {ok:t=>TRM[t].t>=k,p:TIERS.slice(k).reduce((a,t)=>a+t.w,0)/tierW,label:TIERS[k].n+' or better'}}
    const key=v.slice(6),tt=TRM[key].t,n=TR.filter(x=>x.t===tt).length;return {ok:t=>t===key||TRM[t].t>tt,p:TIERS[tt].w/tierW/n+TIERS.slice(tt+1).reduce((a,t)=>a+t.w,0)/tierW,label:TRM[key].n}};
  const atTip=()=>{const t=$('#atTip');if(!t)return;const g=trTarget($('#atT').value);t.textContent=g.ok(u.t)?`${TRM[u.t].n} already counts as ${g.label}.`:`About ${fmt(Math.ceil(1/g.p))} orbs on average. You have ${have('orb')}. It stops early on anything from a higher tier, and if you run out first you keep the best trait rolled. Undo puts back ${TRM[u.t].n}.`};
  if($('#atT')){$('#atT').addEventListener('change',atTip);atTip()}
  const atg=$('#atGo');if(atg)atg.addEventListener('click',async()=>{
    const v=$('#atT').value,g=trTarget(v);S.set.arT=v;
    if(g.ok(u.t)){done(`${TRM[u.t].n} already counts as ${g.label}.`);return}
    const start=u.t;let best=u.t,n=0,hit=false;
    while(have('orb')>0){spend('orb',1);n++;const t=rollTrait();if(t==='monarch')S.st.monarch++;if(trScore(t)>trScore(best))best=t;if(g.ok(t)){best=t;hit=true;break}}
    u.pt=start;u.t=best;save();
    if(u.t==='monarch'&&start!=='monarch'){badgeDirty=true;if(S.set.cut){closeModal();await playCut('m',u)}}
    else sfx(hit?'lvl':'coin');
    done(hit?`Found ${TRM[u.t].n} after ${n} roll${n>1?'s':''}.`:`Out of Trait Orbs after ${n} roll${n>1?'s':''}. Kept the best one: ${TRM[u.t].n}.`)});
  const rtv=$('#rTrRev');if(rtv)rtv.addEventListener('click',()=>{u.t=u.pt;u.pt=null;done('Trait restored.')});
  const mg=$('#mutG');if(mg)mg.addEventListener('click',()=>{if(!spend('mutagen',1))return;const old=u.m;u.pm=old||'';u.m=rollMut();done(`Mutation: ${old?MUT[old].n:'none'} → ${MUT[u.m].n}`)});
  /* ---- instant roll: mutation (v4.8) ---- */
  const amTip=()=>{const t=$('#amTip');if(!t)return;const k=$('#amM').value;if(!MUT[k])return;const g=mutTarget(k);
    t.textContent=g.ok(u.m)?`${MUT[u.m].n} already counts as ${MUT[k].n}.`:`About ${fmt(Math.ceil(1/g.p))} Mutagens on average. You have ${have('mutagen')}. ${g.early?'It also stops on '+g.early+' (rarer and stronger). ':''}If you run out first you keep the best mutation rolled (rarer is better). Undo puts back ${u.m?MUT[u.m].n:'no mutation'}.`};
  if($('#amM')){$('#amM').addEventListener('change',amTip);amTip()}
  const amg=$('#amGo');if(amg)amg.addEventListener('click',()=>{
    const k=$('#amM').value;if(!MUT[k])return;const g=mutTarget(k);S.set.arM=k;
    if(g.ok(u.m)){done(`${MUT[u.m].n} already counts as ${MUT[k].n}.`);return}
    const start=u.m||'';let best=u.m||null,n=0,hit=false;
    while(have('mutagen')>0){spend('mutagen',1);n++;const m=rollMut();if(!best||mutScore(m)>mutScore(best))best=m;if(g.ok(m)){best=m;hit=true;break}}
    if(!n){done('No Mutagens left.');return}
    u.pm=start;u.m=best;sfx(hit?'lvl':'coin');
    done(hit?`Found ${MUT[u.m].n} after ${n} Mutagen${n>1?'s':''}.`:`Out of Mutagens after ${n} roll${n>1?'s':''}. Kept the best one: ${u.m?MUT[u.m].n:'none'}.`)});
  const mrv=$('#mutRev');if(mrv)mrv.addEventListener('click',()=>{if(typeof u.pm!=='string')return;u.m=u.pm&&MUT[u.pm]?u.pm:null;delete u.pm;done('Mutation restored.')});
  bindTrUnit(u,done);
  $$('#sheet [data-tome]').forEach(b=>b.addEventListener('click',()=>{const [k,n]=b.dataset.tome.split(':');let used=0,gl=0;for(let i=0;i<+n&&have(k)>0&&u.lv<maxLv(u);i++){spend(k,1);gl+=addXp(u,ITEMS[k].xp);used++}S.st.bestLv=Math.max(S.st.bestLv,u.lv);if(gl)track('levels',gl);done(`Used ${used} ${ITEMS[k].n}${used>1?'s':''}${gl?`: +${gl} level${gl>1?'s':''}`:''}`)}));
  const awDone=()=>{u.aw=(u.aw||0)+1;S.st.maxAw=Math.max(S.st.maxAw||0,u.aw);badgeDirty=true;sfx('awaken');done(`Awakened to ${u.aw} star${u.aw>1?'s':''}!`)};
  const awc=$('#awCopy');if(awc)awc.addEventListener('click',()=>{if((u.aw||0)>=AW_MAX)return;const x=copies[0];if(!x||!getU(x.id))return;S.units=S.units.filter(z=>z.id!==x.id);awDone()});
  const aws=$('#awShard');if(aws)aws.addEventListener('click',()=>{if((u.aw||0)>=AW_MAX||!spend('shard',shNeed))return;awDone()});
  const ev=$('#doEvo');if(ev)ev.addEventListener('click',async()=>{const ce2=canEvolve(u);if(!ce2.ok)return;spend('gold',ce2.rec.gold);for(const m of ce2.mats)spend(m.k,m.n);u.evo=1;S.st.evolves++;badgeDirty=true;let g=0;if(!S.seenEvo[u.c]){S.seenEvo[u.c]=1;g=RAR[c.r].idx;S.gems+=g}save();closeModal();if(S.set.cut)await playCut('evo',u);syncAlly(u);startBattle();openUnit(id,'evolve',`Evolved into ${c.evo}!${g?` First evolution bonus: +${g} gems.`:''}`)});
  $('#tmBtn').addEventListener('click',()=>{if(on)S.team=S.team.filter(x=>x!==id);else if(S.team.length<4)S.team.push(id);else return openUnit(id,null,'Your team is full. Remove a hero first, or use Auto-pick best team.');save();startBattle();if(tab==='heroes')renderHeroes();openUnit(id)});
  $('#lkBtn').addEventListener('click',()=>{u.lock=u.lock?0:1;done(u.lock?'Locked. This hero cannot be sold.':'Unlocked.')});
  $('#slBtn').addEventListener('click',()=>{if(u.lock)return;if(!sellArm2){sellArm2=true;openUnit(id,null,'Selling is permanent. Tap again to confirm.');return}const v=sellVal(u);S.units=S.units.filter(x=>x.id!==id);S.team=S.team.filter(x=>x!==id);S.gold+=v.gold;S.gems+=v.gems;track('sold',1);save();closeModal();startBattle();if(tab==='heroes')renderHeroes();toast(`Sold ${esc(uname(u))} for ${ic('gold','s')} ${fmt(v.gold)}`,'gold')});
  $('#mClose').addEventListener('click',closeModal);
}

/* ===================== SHOP ===================== */
const merchBlock=()=>Math.floor(Date.now()/(2*3600e3));
function genOffers(){
  const R=seeded(merchBlock()*97+S.shop.rr*131+5),out=[],cleared=[];for(let i=1;i<=10;i++)if(i<reach(0)||S.st.kingKills&&i===10)cleared.push(i);
  let guard=0;
  while(out.length<6&&guard++<60){
    const p=MERCH_POOL[(()=>{let t=0;for(const x of MERCH_POOL)t+=x.w;let r=R()*t;for(let i=0;i<MERCH_POOL.length;i++){r-=MERCH_POOL[i].w;if(r<=0)return i}return 0})()];
    const disc=[1,.9,.85,.75,.6][Math.floor(R()*5)];
    let k=p.k,n=p.n[0]+Math.floor(R()*(p.n[1]-p.n[0]+1)),price=p.p*n;
    if(k==='relic'){if(!cleared.length)continue;const st=cleared[Math.floor(R()*cleared.length)];k='relic'+st;price=1300*st*n}
    if(out.some(o=>o.k===k))continue;
    out.push({k,n,cur:p.cur,price:Math.max(1,Math.round(price*disc)),off:Math.round((1-disc)*100),sold:false});
  }
  return out;
}
function ensureShop(){
  if(S.shop.block!==merchBlock()){S.shop.block=merchBlock();S.shop.rr=0;S.shop.offers=genOffers();mark()}
  if(S.shop.day!==today()){S.shop.day=today();S.shop.pouch=0;S.shop.bought={};mark()}
}
const curIc=c=>ic(c==='gold'?'gold':'gems','s');
/* ---------- hero storage (v2.7: gold or gems, up to 2,000, easy to find) ---------- */
const STORAGE_MAX=2000,STORAGE_STEP=50;
const STORAGE_GOLD=750000;// owner's price for +50 storage with gold (flat)
function storageCost(){const k=Math.max(0,Math.round((S.storage-250)/STORAGE_STEP)),g=Math.min(600,150+50*k);return {gems:g,gold:STORAGE_GOLD}}
function buyStorage(cur){if(S.storage>=STORAGE_MAX)return false;const c=storageCost()[cur];if(!spend(cur,c))return false;S.storage=Math.min(STORAGE_MAX,S.storage+STORAGE_STEP);sfx('coin');save();toast(`Hero storage is now ${fmt(S.storage)}`,'good');return true}
function storageBoxHTML(){
  const c=storageCost(),full=S.storage>=STORAGE_MAX,pct=Math.min(100,Math.round(S.units.length/S.storage*100));
  return `<div class="storbox"><div class="storhead">${ic('storage','l')}<div style="min-width:0;flex:1"><div class="n">Hero storage <b class="num">${fmt(S.units.length)} / ${fmt(S.storage)}</b></div><div class="prog${pct>=90?' y':' g'}" style="margin-top:6px"><i style="width:${pct}%"></i></div></div></div>
  <p class="mute" style="font-size:12.5px;margin:8px 0 0">${full?'Storage is at the maximum of 2,000 heroes.':`Each upgrade adds room for ${STORAGE_STEP} more heroes, up to ${fmt(STORAGE_MAX)}. Pay with gems or gold.`}</p>
  ${full?'':`<div class="acts" style="margin-top:10px"><button class="btn pri" data-stor="gems" data-c="gems" data-p="${c.gems}" ${S.gems<c.gems?'disabled':''}>+${STORAGE_STEP} for ${curIc('gems')} ${fmt(c.gems)}</button><button class="btn gold" data-stor="gold" data-c="gold" data-p="${c.gold}" ${S.gold<c.gold?'disabled':''}>+${STORAGE_STEP} for ${curIc('gold')} ${fmt(c.gold)}</button></div>`}</div>`;
}
function storagePanelHTML(){return `<div class="panel sec"><div class="ph"><h3>Hero Storage</h3><span class="mute" style="font-size:12px">Room for more heroes</span></div>${storageBoxHTML()}</div>`}
function bindStorage(after){$$('[data-stor]').forEach(b=>b.addEventListener('click',()=>{if(buyStorage(b.dataset.stor))after()}))}
function openStorage(full){
  const draw=()=>{openModal(`<div class="ph"><h2>${full?'Hero storage is full':'Hero storage'}</h2><button class="btn sm" id="mClose">Close</button></div>
    ${full?`<p class="mute" style="margin-bottom:10px">There is no room for new heroes. Expand your storage, or sell heroes you don't need.</p>`:''}${storageBoxHTML()}
    <div class="acts"><button class="btn" id="stSell">Sell heroes</button><button class="btn" id="stAuto">Auto-sell settings</button></div>`);
    $('#mClose').addEventListener('click',closeModal);bindStorage(()=>{full=S.units.length>=S.storage;draw();if(tab==='shop')renderShop();if(tab==='heroes')renderHeroes()});
    $('#stSell').addEventListener('click',()=>{closeModal();hv='roster';sellMode=true;sel.clear();showTab('heroes')});
    $('#stAuto').addEventListener('click',()=>{closeModal();showTab('summon');const a=$('#autoSell');if(a){a.scrollIntoView({block:'center'});a.focus()}});
  };draw();
}
function itemIcon(k){return k==='hero3'?'crate3':k==='hero4'?'crate4':k}
function itemLabel(k){return k==='hero3'?'Epic Hero Crate':k==='hero4'?'Legendary Hero Crate':iname(k)}
function itemDesc(k){return k==='hero3'?'A random Epic hero with fresh rolls.':k==='hero4'?'A random Legendary hero with fresh rolls.':ITEMS[k]?ITEMS[k].d:''}
function renderShop(){
  ensureShop();
  const rrCost=30+20*S.shop.rr,tLeft=(merchBlock()+1)*2*3600e3-Date.now();
  const offers=S.shop.offers.map((o,i)=>`<div class="icard${o.sold?' sold':''}">${o.off?`<span class="off">-${o.off}%</span>`:''}<div class="top">${ic(itemIcon(o.k),'l')}<div style="min-width:0"><div class="n">${esc(itemLabel(o.k))}</div><div class="qty">x${o.n}</div></div></div><div class="d">${esc(itemDesc(o.k))}</div><button class="btn sm ${o.cur==='gems'?'pri':'gold'}" data-off="${i}" data-c="${o.cur}" data-p="${o.price}"${o.sold?' data-x="1"':''} ${o.sold||have(o.cur)<o.price?'disabled':''}>${o.sold?'Sold out':`${curIc(o.cur)} ${fmt(o.price)}`}</button></div>`).join('');
  const fixed=SHOP_FIXED.map(f=>`<div class="icard"><div class="top">${ic(f.k,'l')}<div style="min-width:0"><div class="n">${esc(iname(f.k))}</div><div class="qty">x${f.n}</div></div></div><div class="d">${esc(ITEMS[f.k].d)}</div><button class="btn sm ${f.cur==='gems'?'pri':'gold'}" data-fx="${f.id}" data-c="${f.cur}" data-p="${f.p}" ${have(f.cur)<f.p?'disabled':''}>${curIc(f.cur)} ${fmt(f.p)}</button></div>`).join('');
  const relics=STAGES.map((sg,i)=>{const n=i+1,ok=n<reach(0)||(n===10&&S.st.kingKills>0),bought=S.shop.bought['relic'+n]||0,price=1500*n;
    return `<div class="icard${ok?'':' sold'}"><div class="top">${ic('relic'+n,'l')}<div style="min-width:0"><div class="n">${esc(sg.relic)}</div><div class="qty">You have ${have('relic'+n)} · ${2-bought} left today</div></div></div><div class="d">${ok?`From ${esc(sg.boss[0])}.`:`Clear stage ${n} to unlock.`}</div><button class="btn sm gold" data-rel="${n}" data-c="gold" data-p="${price}"${!ok||bought>=2?' data-x="1"':''} ${!ok||bought>=2||S.gold<price?'disabled':''}>${curIc('gold')} ${fmt(price)}</button></div>`}).join('');
  const charmP=400+200*S.charmBought;
  const ups=`<div class="icard"><div class="top">${ic('charm','l')}<div><div class="n">Lucky Charm</div><div class="qty">Owned ${S.charm} · bought ${S.charmBought}/10</div></div></div><div class="d">Permanently adds 5% summon luck.</div><button class="btn sm pri" id="buyCharm" data-c="gems" data-p="${charmP}"${S.charmBought>=10?' data-x="1"':''} ${S.charmBought>=10||S.gems<charmP?'disabled':''}>${curIc('gems')} ${fmt(charmP)}</button></div>
  <div class="icard"><div class="top">${ic('gems','l')}<div><div class="n">Gem Pouch</div><div class="qty">${5-S.shop.pouch} left today</div></div></div><div class="d">Trade 10,000 gold for 60 gems.</div><button class="btn sm gold" id="buyPouch" data-c="gold" data-p="10000"${S.shop.pouch>=5?' data-x="1"':''} ${S.shop.pouch>=5||S.gold<10000?'disabled':''}>${curIc('gold')} 10,000</button></div>`;
  $('#v-shop').innerHTML=storagePanelHTML()+`<div class="panel sec"><div class="ph"><div><h3>Wandering Merchant</h3><span class="timer num" id="merchT">Restocks in ${fmtT(tLeft/1000)}</span></div><button class="btn sm" id="restock" data-c="gems" data-p="${rrCost}" ${S.gems<rrCost?'disabled':''}>Restock now ${curIc('gems')} ${rrCost}</button></div><div class="igrid">${offers}</div></div>
  <div class="panel sec"><div class="ph"><h3>Supplies</h3><span class="mute" style="font-size:12px">Always in stock</span></div><div class="igrid">${fixed}</div></div>
  <div class="panel sec"><div class="ph"><h3>Relic Exchange</h3><span class="mute" style="font-size:12px">2 of each per day, for bosses you have beaten</span></div><div class="igrid">${relics}</div></div>
  <div class="panel sec"><div class="ph"><h3>Upgrades</h3></div><div class="igrid">${ups}</div></div>`;
  $$('#v-shop [data-off]').forEach(b=>b.addEventListener('click',()=>{const o=S.shop.offers[+b.dataset.off];if(!o||o.sold)return;if((o.k==='hero3'||o.k==='hero4')&&S.units.length>=S.storage){openStorage(true);return}if(!spend(o.cur,o.price))return;sfx('coin');o.sold=true;
    if(o.k==='hero3'||o.k==='hero4')giveCrate(o.k==='hero4'?4:3);else{grant({[o.k]:o.n});toast(`Bought ${o.n}x ${esc(itemLabel(o.k))}`,'good')}save();renderShop()}));
  $$('#v-shop [data-fx]').forEach(b=>b.addEventListener('click',()=>{const f=SHOP_FIXED.find(x=>x.id===b.dataset.fx);if(!spend(f.cur,f.p))return;sfx('coin');grant({[f.k]:f.n});save();toast(`Bought ${f.n}x ${esc(iname(f.k))}`,'good');renderShop()}));
  $$('#v-shop [data-rel]').forEach(b=>b.addEventListener('click',()=>{const n=+b.dataset.rel,k='relic'+n;if((S.shop.bought[k]||0)>=2||!spend('gold',1500*n))return;S.shop.bought[k]=(S.shop.bought[k]||0)+1;grant({[k]:1});save();toast(`Bought ${esc(ITEMS[k].n)}`,'good');renderShop()}));
  $('#restock').addEventListener('click',()=>{if(!spend('gems',rrCost))return;S.shop.rr++;S.shop.offers=genOffers();save();renderShop()});
  $('#buyCharm').addEventListener('click',()=>{if(S.charmBought>=10||!spend('gems',charmP))return;S.charm++;S.charmBought++;save();toast('Luck +5%','good');renderShop()});
  bindStorage(renderShop);
  $('#buyPouch').addEventListener('click',()=>{if(S.shop.pouch>=5||!spend('gold',10000))return;S.shop.pouch++;S.gems+=60;save();toast('+60 gems','good');renderShop()});
}
async function giveCrate(r){
  if(S.units.length>=S.storage){toast('Storage is full, so the crate was refunded.','bad');return}
  const pool=byRarity(r),u=mkUnit(pool[Math.floor(Math.random()*pool.length)],S.uid++,luck());
  const nw=!S.seen[u.c];if(nw){S.seen[u.c]=1;S.gems+=RAR[r].idx}
  S.units.push(u);if(S.team.length<4){S.team.push(u.id);startBattle()}
  S.st.best=Math.max(S.st.best,r);save();
  if(r>=4&&S.set.cut)await playCut('r',u);
  toast(`${esc(RAR[r].n)} hero: <b>${esc(CH[u.c].n)}</b>${nw?' (new!)':''}`,'gold',4000);
}

/* ===================== BAG ===================== */
function renderBag(){
  const now=Date.now(),act=['luck','fortune','wisdom'].filter(boostOn);
  const items=ITEM_ORDER.map(k=>{const n=have(k),it=ITEMS[k];let btn='';
    if(it.use==='boost')btn=`<button class="btn sm good" data-use="${k}" ${n<1?'disabled':''}>Drink</button>`;
    else if(it.use==='summon')btn=`<button class="btn sm" data-go="summon">Go summon</button>`;
    else if(it.use==='hero')btn=`<button class="btn sm" data-go="heroes">Use on a hero</button>`;
    else if(it.use==='rift')btn=`<button class="btn sm" data-riftshop="1">Rift Shop</button>`;
    else if(it.use==='pet')btn=`<button class="btn sm" data-pets="1">Pets</button>`;
    let extra='';
    if(it.relic){const needs=S.units.filter(u=>!u.evo&&recipe(u.c).mats.some(m=>m.k===k)).map(u=>short(uname(u)));extra=`<div class="qty">${needs.length?'Needed by: '+esc([...new Set(needs)].slice(0,4).join(', '))+(new Set(needs).size>4?'…':''):'None of your heroes need this yet.'}</div>`}
    return `<div class="icard${n?'':' sold'}"><div class="top">${ic(k,'l')}<div style="min-width:0"><div class="n">${esc(it.n)}</div><div class="cnt">${fmt(n)}</div></div></div><div class="d">${esc(it.d)}</div>${extra}${btn}</div>`}).join('');
  const _gl=$('#gearPanel .glist.bag'),_gst=_gl?_gl.scrollTop:0;
  $('#v-bag').innerHTML=gearBagHTML()+`<div class="panel sec"><div class="ph"><h3>Active boosts</h3></div>${act.length?`<div class="igrid">${act.map(k=>`<div class="icard"><div class="top">${ic(k,'l')}<div><div class="n">${ITEMS[k].n}</div><div class="qty num" data-bt="${k}">${fmtT((S.boosts[k]-now)/1000)} left</div></div></div><div class="d">${ITEMS[k].d}</div></div>`).join('')}</div>`:'<p class="mute" style="font-size:13px">No boosts running. Potions stack time if you drink another while one is active.</p>'}</div>
  <div class="panel sec"><div class="ph"><h3>Currencies</h3></div><div class="igrid"><div class="icard"><div class="top">${ic('gold','l')}<div><div class="n">Gold</div><div class="cnt">${fmt(S.gold)}</div></div></div><div class="d">Dropped by most enemies. Spend it on supplies, relics and evolutions.</div></div><div class="icard"><div class="top">${ic('gems','l')}<div><div class="n">Gems</div><div class="cnt">${fmt(S.gems)}</div></div></div><div class="d">A chance drop from enemies, and a reward from bosses, quests and new Index entries. Spend it on summons.</div></div></div></div>
  <div class="panel sec"><div class="ph"><h3>Items</h3></div><div class="igrid">${items}</div></div>`;
  $$('#v-bag [data-use]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.use;if(!spend(k,1))return;S.boosts[k]=Math.max(Date.now(),S.boosts[k]||0)+ITEMS[k].dur*1000;save();toast(`${ic(k,'s')} ${ITEMS[k].n} active`,'good');renderBag();renderBoosts()}));
  $$('#v-bag [data-go]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.go,{view:'roster'})));
  $$('#v-bag [data-riftshop]').forEach(b=>b.addEventListener('click',()=>openRiftShop()));
  $$('#v-bag [data-pets]').forEach(b=>b.addEventListener('click',()=>openPets()));
  wireGearBag();{const gl=$('#gearPanel .glist.bag');if(gl&&_gst)gl.scrollTop=_gst}
}

/* ===================== QUESTS ===================== */
function achVal(k){if(k==='titles')return profTitlesN();if(k==='bxMet')return typeof bxCount==='function'?bxCount():0;if(k==='bxBty')return typeof bxClaimedN==='function'?bxClaimedN():0;if(k==='bxShiny')return typeof bxStampN==='function'?bxStampN():0;if(k==='petKinds')return S.pet?PETS.filter(p=>S.pet.own[p.k]).length:0;if(k==='petMax')return S.pet&&PETS.some(p=>(S.pet.own[p.k]||0)>=PET_MAX)?1:(S.st.petMax||0);if(/^newSeen\d*$/.test(k)){const b=NEW_BATCHES[(+k.slice(7)||1)-1];return b?b.ids.filter(i=>S.seen[i]).length:0}if(/^tdw\d$/.test(k))return S.td.wins[+k[3]]||0;if(k==='tdEnd')return S.td.best[4]||0;if(k==='tdHeroic')return S.td.hw.reduce((a,b)=>a+b,0);if(k==='tdMythic')return S.td.mw.reduce((a,b)=>a+b,0);if(k==='tdDaily')return S.td.daily.count||0;switch(k){case'maxStage':return Math.max(reach(0),S.st.kingKills?11:0);case'kingKills':return S.st.kingKills;case'maxAsc':return S.maxAsc;case'friends':return (S.friends||[]).length;case'index':return idxCount();case'trialBest':return S.trial.best;case'goldie':return S.td.bankT==='golden'||S.st.goldie?1:0;case'wbRuns':return S.st.wbRuns||0;case'synAny':return S.st.synAny||0;case'maxAw':return Math.max(S.st.maxAw||0,...S.units.map(u=>u.aw||0));case'trKinds':return new Set(S.units.map(u=>u.t)).size;case'trDragon':return S.units.some(u=>u.t==='dragonheart')?1:0;default:return S.st[k]||0}}
/* ---------- friends (v2.8): swap codes, each friend rewards once ---------- */
function addFriend(raw){
  const c=normFid(raw);
  if(!c)return {ok:false,msg:"That isn't a friend code. Friend codes look like HG-1A2B3-C4D5E. Check it for typos."};
  if(c===S.fid)return {ok:false,msg:"That's your own code. Send it to a friend, and add theirs here."};
  if(S.friends.includes(c))return {ok:false,msg:'You already added that friend.'};
  if(S.friends.length>=FRIEND_MAX)return {ok:false,msg:`You've added ${FRIEND_MAX} friends, the most that give rewards. Thanks for spreading the word!`};
  S.friends.push(c);grant(FRIEND_RW);save();sfx('coin');badgeDirty=true;
  return {ok:true,msg:`Friend added: ${rwHTML(FRIEND_RW)}. Remind them to add your code too, so they get theirs.`};
}
function friendText(){const url=shareURL();return `Add me as a friend in Hollowgate! My friend code is ${showFid(S.fid)}. Enter it in Quests, then send me yours and we both get gems and a summon ticket.`+(url?` Play free: ${url}`:'')}
function friendsHTML(){
  const n=S.friends.length,full=n>=FRIEND_MAX;
  return `<div class="panel sec" id="friendsP"><div class="ph"><h3>Friends</h3><span class="mute" style="font-size:12px">${n}/${FRIEND_MAX} added</span></div>
  <p class="mute" style="font-size:12.5px;margin:0 0 10px">Swap friend codes. Each friend you add gives you ${rwHTML(FRIEND_RW)}, and they get the same when they add yours. Up to ${FRIEND_MAX} friends.</p>
  <div class="fcols"><div><div class="eyebrow">Your friend code</div><div class="siterow"><span class="siteaddr fidcode" id="myFid">${showFid(S.fid)}</span><button class="btn sm gold" id="fidCopy">Copy</button>${navigator.share?'<button class="btn sm" id="fidShare">Share</button>':''}</div></div>
  <div><div class="eyebrow">Add a friend</div><div class="frow"><input type="text" id="fidIn" placeholder="HG-XXXXX-XXXXX" aria-label="Friend's code" autocomplete="off" spellcheck="false" ${full?'disabled':''}><button class="btn gold" id="fidBtn" ${full?'disabled':''}>Add</button></div></div></div>
  <div class="note" id="fidN"></div>
  ${n?`<div class="fchips">${S.friends.map((c,i)=>`<span class="fchip" title="Friend ${i+1}">${showFid(c)}</span>`).join('')}</div>`:''}</div>`;
}
function bindFriends(){
  const note=(t)=>{const e=$('#fidN');if(e)e.innerHTML=t};
  $('#fidCopy').addEventListener('click',()=>{const sel=()=>{selectText($('#myFid'));note('Code selected. Copy it with Ctrl+C, or press and hold.')};try{navigator.clipboard.writeText(friendText()).then(()=>{toast('Friend code copied','good');note('Copied a message with your code. Paste it to a friend.')},sel)}catch(e){sel()}});
  if($('#fidShare'))$('#fidShare').addEventListener('click',()=>{try{navigator.share({text:friendText()}).catch(()=>{})}catch(e){}});
  const add=()=>{const r=addFriend($('#fidIn').value);if(r.ok){toast(r.msg,'gold');renderQuests();note(r.msg)}else note(esc(r.msg))};
  $('#fidBtn').addEventListener('click',add);$('#fidIn').addEventListener('keydown',e=>{if(e.key==='Enter')add()});
}
function renderQuests(){
  ensureDaily();
  const td=today(),canLogin=S.login.last!==td,nextStreak=S.login.last===dayShift(td,-1)?S.login.streak+1:1,showDay=canLogin?((nextStreak-1)%7):((S.login.streak-1)%7);
  const login=LOGIN.map((rw,i)=>`<div class="lday${i<showDay||(!canLogin&&i===showDay)?' done':''}${canLogin&&i===showDay?' now':''}"><b>Day ${i+1}</b><span style="display:flex;gap:2px">${Object.keys(rw).map(k=>ic(k,'l')).join('')}</span><span>${Object.keys(rw).map(k=>`${fmt(rw[k])} ${esc(iname(k))}`).join(' + ')}</span></div>`).join('');
  const dq=dailyQuests(),allClaimed=dq.every(q=>S.daily.claimed.includes(q.k));
  const qs=dq.map(q=>{const p=Math.min(q.t,S.daily.p[q.k]||0),done=p>=q.t,cl=S.daily.claimed.includes(q.k);return `<div class="q${done?' done':''}${cl?' claimed':''}"><div><div class="t">${esc(q.n.replace('{n}',fmt(q.t)))}</div><div class="rw">Reward ${rwHTML(q.rw)}</div></div><button class="btn sm ${done&&!cl?'good':''}" data-dq="${q.k}" ${done&&!cl?'':'disabled'}>${cl?'Claimed':done?'Claim':`${fmt(p)}/${fmt(q.t)}`}</button><div class="prog g"><i style="width:${p/q.t*100}%"></i></div></div>`}).join('');
  const achs=ACH.map(a=>({a,v:achVal(a.k),got:S.ach[a.id]})).sort((x,y)=>((y.v>=y.a.t&&!y.got)-(x.v>=x.a.t&&!x.got))||((x.got?1:0)-(y.got?1:0)));
  const al=achs.map(({a,v,got})=>{const done=v>=a.t,pv=a.k==='best'?(done?1:0):Math.min(1,v/a.t);return `<div class="q${done?' done':''}${got?' claimed':''}"><div><div class="t">${esc(a.n)}</div><div class="rw">${esc(a.d)} · ${rwHTML(a.rw)}</div></div><button class="btn sm ${done&&!got?'good':''}" data-ach="${a.id}" ${done&&!got?'':'disabled'}>${got?'Claimed':done?'Claim':a.k==='best'?'Not yet':`${fmt(Math.min(v,a.t))}/${fmt(a.t)}`}</button><div class="prog g"><i style="width:${pv*100}%"></i></div></div>`}).join('');
  const st=S.st;
  const stats=[['Time played',fmtT(st.play)],['Enemies defeated',fmt(st.kills)],['Elites defeated',fmt(st.elites)],['Shinies defeated',fmt(st.shinies)],['Bosses defeated',fmt(st.bosses)],['Waves cleared',fmt(st.waves)],['Heroes summoned',fmt(st.summons)],['Rarest pull',st.best>=0?RAR[st.best].n:'None yet'],['Heroes evolved',fmt(st.evolves)],['Heroes sold',fmt(st.sold)],['Gems found in battle',fmt(st.gemsFound)],['Gold looted',fmt(st.goldFound)],['Monarch traits rolled',fmt(st.monarch)],['Highest ascension',S.maxAsc],['Defense waves cleared',fmt(st.tdWaves||0)],['Defense wins',fmt(S.td.wins.reduce((a,b)=>a+b,0))],['Best Endless wave',fmt(S.td.best[4])],['Gauntlet: best wave',fmt(S.gt?S.gt.best.e:0)],['Gauntlet: most bosses',fmt(S.gt?S.gt.best.b:0)],['Season XP earned',fmt(st.ssXP||0)],['Seasons finished',fmt(st.ssDone||0)]];
  const bp=BPATH[S.bp],bpv=bp?Math.min(bp.t,achVal(bp.k)):0,bpDone=bp&&bpv>=bp.t;
  const bpHTML=bp?`<div class="panel sec bpath"><div class="ph"><div><div class="eyebrow" style="color:var(--gold)">Beginner's Path · step ${S.bp+1} of ${BPATH.length}</div><h3 style="margin-top:2px">${esc(bp.n)}</h3></div><button class="btn sm ${bpDone?'gold':''}" id="bpBtn" ${bpDone?'':'disabled'}>${bpDone?'Claim':`${fmt(bpv)}/${fmt(bp.t)}`}</button></div><p class="mute" style="font-size:12.5px">${esc(bp.d)}</p><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin-top:6px;flex-wrap:wrap"><span style="display:flex;gap:10px;flex-wrap:wrap">Reward ${rwHTML(bp.rw)}</span><span class="bpdots">${BPATH.map((_,i)=>`<i class="${i<S.bp?'on':i===S.bp?'cur':''}"></i>`).join('')}</span></div><div class="prog y" style="margin-top:8px"><i style="width:${bpv/bp.t*100}%"></i></div></div>`:'';
  $('#v-quests').innerHTML=profStrip()+winterHTML()+bpHTML+ssHTML()+`<div class="panel sec"><div class="ph"><h3>Daily login</h3><button class="btn sm ${canLogin?'gold':''}" id="loginBtn" ${canLogin?'':'disabled'}>${canLogin?`Claim day ${showDay+1}`:'Come back tomorrow'}</button></div><div class="login">${login}</div><p class="mute" style="font-size:12px;margin-top:8px">Log in on consecutive days to climb the calendar. Missing a day starts it over.</p></div>
  ${expHTML()}
  ${friendsHTML()}
  <div class="qcols"><div class="panel sec"><div class="ph"><h3>Daily quests</h3><span class="timer" id="qT"></span></div><div class="qlist">${qs}<div class="q${allClaimed?' done':''}${S.daily.bonus?' claimed':''}"><div><div class="t">Finish all four</div><div class="rw">Bonus ${rwHTML({ticket:1,gems:100,egg:1})}</div></div><button class="btn sm ${allClaimed&&!S.daily.bonus?'good':''}" id="dBonus" ${allClaimed&&!S.daily.bonus?'':'disabled'}>${S.daily.bonus?'Claimed':'Claim'}</button></div></div></div>
  <div class="panel sec"><div class="ph"><h3>Records</h3></div><div class="kv">${stats.map(([k,v])=>`<span class="mute">${k}</span><span>${v}</span>`).join('')}</div></div></div>
  <div class="panel sec"><div class="ph"><h3>Achievements</h3><span class="mute" style="font-size:12px">${Object.keys(S.ach).length}/${ACH.length} claimed</span></div><div class="qlist">${al}</div></div>`;
  bindProfStrip();bindFriends();bindWinter();bindExp();bindSeason();
  const bpb=$('#bpBtn');if(bpb)bpb.addEventListener('click',()=>{const c=BPATH[S.bp];if(!c||achVal(c.k)<c.t)return;S.bp++;grant(c.rw);save();sfx('coin');toast(`Beginner's Path: ${esc(c.n)} ${rwHTML(c.rw)}`,'gold');badgeDirty=true;renderQuests()});
  $('#loginBtn').addEventListener('click',()=>{if(S.login.last===td)return;S.login.streak=nextStreak;S.login.last=td;const rw=LOGIN[showDay];grant(rw);ssAdd('login');save();toast(`Day ${showDay+1} reward: ${rwHTML(rw)}`,'gold');badgeDirty=true;renderQuests()});
  $$('#v-quests [data-dq]').forEach(b=>b.addEventListener('click',()=>{const q=DQ.find(x=>x.k===b.dataset.dq);if(S.daily.claimed.includes(q.k))return;S.daily.claimed.push(q.k);grant(q.rw);ssAdd('daily');save();toast(`Quest done: ${rwHTML(q.rw)}`,'good');badgeDirty=true;renderQuests()}));
  $('#dBonus').addEventListener('click',()=>{if(S.daily.bonus)return;S.daily.bonus=true;grant({ticket:1,gems:100,egg:1});ssAdd('bonus');save();toast('Daily bonus claimed','good');badgeDirty=true;renderQuests()});
  $$('#v-quests [data-ach]').forEach(b=>b.addEventListener('click',()=>{const a=ACH.find(x=>x.id===b.dataset.ach);if(S.ach[a.id])return;S.ach[a.id]=1;grant(a.rw);ssAdd('ach');save();toast(`Achievement: <b>${esc(a.n)}</b> ${rwHTML(a.rw)}`,'gold');badgeDirty=true;renderQuests()}));
}

/* ===================== SETTINGS ===================== */
/* ---------- developer mode: the owner's play-testing code ----------
   Only a SHA-256 hash of the code is in the source, so reading the page or the repo does not reveal it.
   While on, gold and gems stay topped up. Turning it off puts back the balances from before it was turned on.
   Anything bought or summoned meanwhile stays, so the owner tests on the private preview link (its own save). */
const DEV_HASH='e47599a5ab517d3afad3ce90a90e0baf250dfe58620d735ee250a3f05b5c8eee',DEV_FILL=1e12;
async function devHash(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return ''}}
function devFill(){if(!S.dev)return;S.gold=DEV_FILL;S.gems=DEV_FILL}
function devTag(){const t=$('#devTag');if(t)t.hidden=!S.dev}
function setDev(on){
  if(on&&!S.dev){S.dev={gold:S.gold,gems:S.gems,at:Date.now()};devFill()}
  else if(!on&&S.dev){S.gold=S.dev.gold;S.gems=S.dev.gems;S.dev=null}
  devTag();mark();save();
}
setInterval(()=>{devTag();if(S.dev&&(S.gold<DEV_FILL||S.gems<DEV_FILL)){devFill();mark()}},500);
/* v2.9.1 watchdog: clears anything that could leave the screen unresponsive (checked once a second) */
function uiWatchdog(now){
  try{
    const c=$('#cut');
    // a cutscene layer left on screen with nothing playing in it blocks every tap: take it away
    if(c&&!c.hidden&&(!cutLive||now-cutLive>60000)&&!c.classList.contains('on')){c.hidden=true;c.innerHTML='';logErr({message:'cleared a stuck cutscene layer'},'watchdog')}
    // a summon that never finished keeps the summon buttons off: release it once no cutscene is showing
    if(summoning&&c&&c.hidden&&now-summonAt>20000){summoning=false;renderSummonNums();logErr({message:'released a stuck summon'},'watchdog')}
  }catch(e){}
}
function openProblems(){
  openModal(`<div class="ph"><h2>Problem report</h2><button class="btn sm" id="mClose">Close</button></div>
    <p class="mute" style="font-size:13px">If the game misbehaves, copy this and send it to the developer. It has your device, the game version and any errors. No personal details.</p>
    <textarea id="probTxt" readonly style="min-height:200px">${esc(errReport())}</textarea>
    <div class="acts"><button class="btn gold" id="probCopy">Copy report</button><button class="btn" id="probClear" ${ERRS.length?'':'disabled'}>Clear</button></div><p class="note" id="probN"></p>`);
  $('#mClose').addEventListener('click',closeModal);
  $('#probCopy').addEventListener('click',()=>{const t=$('#probTxt');const sel=()=>{t.focus();t.select();$('#probN').textContent='Selected. Copy it with Ctrl+C, or press and hold.'};try{navigator.clipboard.writeText(t.value).then(()=>{$('#probN').textContent='Copied.'},sel)}catch(e){sel()}});
  $('#probClear').addEventListener('click',()=>{ERRS.length=0;try{localStorage.removeItem(ERR_KEY)}catch(e){}openProblems()});
}
function openSettings(){
  const cs=cloud.state==='on'?'Your progress is saved to your account, so it follows you to other devices. It also autosaves in this browser.':cloud.state==='connecting'?'Checking for cloud save…':cloud.state==='ro'?'Cloud save is read-only for you on this page, so progress is saved in this browser only.':'Progress autosaves in this browser only. Use "Move save to another device" below to carry it to another computer or phone.';
  openModal(`<div class="ph"><h2>Settings</h2><button class="btn sm" id="mClose">Close</button></div>
  <div class="qlist">
   <label class="q" style="cursor:pointer"><div><div class="t">Cutscenes</div><div class="rw">Play for Legendary and rarer pulls, evolutions and the Monarch trait</div></div><input type="checkbox" id="setCut" ${S.set.cut?'checked':''}></label>
   <label class="q" style="cursor:pointer"><div><div class="t">3D summon reveal</div><div class="rw">Big pulls spin in as 3D models. Turn off on slow devices to keep the 2D art</div></div><input type="checkbox" id="setCut3d" ${S.set.cut3d!==false?'checked':''}></label>
   <label class="q" style="cursor:pointer"><div><div class="t">3D pets</div><div class="rw">Your companion turns in 3D in the Pets window, and Rare or better eggs hatch in 3D. Turn off on slow devices to keep the 2D art</div></div><input type="checkbox" id="setP3d" ${S.set.p3d!==false?'checked':''}></label>
   <label class="q" style="cursor:pointer"><div><div class="t">3D battle view</div><div class="rw">Your heroes and the monsters fight as 3D models. Needs a stronger device; it switches back to 2D by itself if it runs slowly</div></div><input type="checkbox" id="setB3d" ${S.set.b3d?'checked':''}></label>
   <label class="q" style="cursor:pointer"><div><div class="t">3D Tower Defense map</div><div class="rw">Defense matches play on a 3D map with your heroes and the monsters as 3D models. Taps work the same; it switches back to 2D by itself if it runs slowly</div></div><input type="checkbox" id="setTd3d" ${S.set.td3d?'checked':''}></label>
   <label class="q" style="cursor:pointer"><div><div class="t">Damage numbers</div><div class="rw">Floating numbers in battle</div></div><input type="checkbox" id="setDmg" ${S.set.dmg?'checked':''}></label>
   <label class="q" style="cursor:pointer"><div><div class="t">Battle effects</div><div class="rw">Projectiles, impacts, screen shake and festival snow. Turn off on slow devices</div></div><input type="checkbox" id="setVfx" ${S.set.vfx?'checked':''}></label>
   <label class="q" style="cursor:pointer"><div><div class="t">Sound effects</div><div class="rw">Summons, menus, wins and Tower Defense</div></div><input type="checkbox" id="setSfx" ${S.set.sfx?'checked':''}></label>
   <label class="q" style="cursor:pointer"><div><div class="t">Battle sounds</div><div class="rw">Hits, crits and abilities during fights</div></div><input type="checkbox" id="setBsfx" ${S.set.bsfx?'checked':''}></label>
   <label class="q"><div><div class="t">Volume</div><div class="rw" id="volV">${Math.round(S.set.vol*100)}%</div></div><input type="range" id="setVol" min="0" max="100" step="5" value="${Math.round(S.set.vol*100)}" aria-label="Volume" style="width:140px"></label>
   <label class="q" style="cursor:pointer"><div><div class="t">Music</div><div class="rw">Themes for menus, battles, bosses and the Rift</div></div><input type="checkbox" id="setMus" ${S.set.music?'checked':''}></label>
   <label class="q"><div><div class="t">Music volume</div><div class="rw" id="mvolV">${Math.round(S.set.mvol*100)}%</div></div><input type="range" id="setMvol" min="0" max="100" step="5" value="${Math.round(S.set.mvol*100)}" aria-label="Music volume" style="width:140px"></label>
  </div>
  <h3 style="margin:16px 0 6px;font-size:16px">Save</h3><p class="mute" style="font-size:13px">${cs}</p><p class="mute" style="font-size:12px;margin-top:4px">Last saved ${lastLocal?new Date(lastLocal).toLocaleTimeString():'not yet'}${cloud.last?`, cloud ${new Date(cloud.last).toLocaleTimeString()}`:''}.</p>
  <h3 style="margin:16px 0 6px;font-size:16px">Redeem a code</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input type="text" id="codeIn" placeholder="Enter code" aria-label="Code" style="flex:1;min-width:160px;text-transform:uppercase"><button class="btn gold" id="codeBtn">Redeem</button></div><div class="note" id="codeN"></div>
  ${S.dev?`<div class="req"><div><span><b>Developer mode is on</b><br><span class="mute" style="font-size:12px">Unlimited gold and gems. Turning it off puts back the ${fmt(S.dev.gold)} gold and ${fmt(S.dev.gems)} gems you had.</span></span><button class="btn sm danger" id="devOff">Turn off</button></div></div>`:''}
  <div class="acts"><button class="btn" id="patchBtn">What's new in ${PATCH}</button></div>
  <div class="acts"><button class="btn" id="probBtn">Problem report${ERRS.length?` (${ERRS.length})`:''}</button></div>
  <h3 style="margin:16px 0 6px;font-size:16px">Save data</h3>
  ${(()=>{const c=restoreCands(restoreCloudJson).filter(x=>!(x.s.created===S.created&&Math.abs((x.s.savedAt||0)-(S.savedAt||0))<120000));return `<div class="ph" style="margin-top:12px"><h3>Save backups</h3><span class="mute" style="font-size:12px">Copies kept in case progress goes missing</span></div>${c.length?`<div class="req">${c.map((x,i)=>`<div><span><b>${esc(x.label)}</b><br><span class="mute" style="font-size:12px">${esc(saveLine(x.s))}</span></span><button class="btn sm" data-rs="${i}">Restore</button></div>`).join('')}</div>`:'<p class="mute" style="font-size:12.5px">No other saves found. Your current save is backed up automatically.</p>'}`})()}
  <div class="acts"><button class="btn" id="saveNow">Save now</button><button class="btn gold" id="mvBtn2">Move save to another device</button><button class="btn danger" id="rstBtn">Reset save</button></div>
  <div id="ioBox" style="margin-top:10px"></div>
  ${ON_SITE?'':`<h3 style="margin:16px 0 6px;font-size:16px">Play on the website</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Hollowgate also runs as a normal website, so friends can play without a Claude account. Saves there are separate: move yours with a save code.</p><div class="siterow"><span class="siteaddr" id="siteAddr">${SITE_SHOW}</span><a class="btn sm gold" href="${SITE_URL}" target="_blank" rel="noopener">Open</a><button class="btn sm" id="siteCopy">Copy link</button></div>`}`);
  $('#mClose').addEventListener('click',closeModal);
  if($('#siteCopy'))$('#siteCopy').addEventListener('click',()=>{const sel=()=>{selectText($('#siteAddr'));toast('Link selected, copy it with Ctrl+C','info')};try{navigator.clipboard.writeText(SITE_URL).then(()=>toast('Website link copied','good'),sel)}catch(e){sel()}});
  $('#setCut').addEventListener('change',e=>{S.set.cut=e.target.checked;save()});
  $('#setCut3d').addEventListener('change',e=>{S.set.cut3d=e.target.checked;save()});$('#setP3d').addEventListener('change',e=>{S.set.p3d=e.target.checked;save()});
  $('#setB3d').addEventListener('change',e=>setB3d(e.target.checked));
  $('#setTd3d').addEventListener('change',e=>setTd3d(e.target.checked));
  const redeem=async()=>{const c=$('#codeIn').value.trim().toUpperCase().replace(/\s+/g,''),rw=CODES[c],n=$('#codeN');if(!c)return;
    if(!rw&&await devHash(c)===DEV_HASH){if(!S.dev){setDev(true);toast('Developer mode on: unlimited gold and gems','gold')}openSettings();return}
    if(!rw&&normFid(c)){const r=addFriend(c);n.innerHTML=r.ok?r.msg:esc(r.msg);if(r.ok){toast(r.msg,'gold');$('#codeIn').value=''}return}
    if(!rw){n.textContent="That code doesn't exist. Check the spelling.";return}if(S.codes[c]){n.textContent='You already redeemed that code.';return}S.codes[c]=1;grant(rw);save();n.innerHTML='Redeemed: '+rwHTML(rw);toast('Code redeemed: '+rwHTML(rw),'gold');$('#codeIn').value=''};
  $('#codeBtn').addEventListener('click',redeem);
  $('#probBtn').addEventListener('click',openProblems);
  if($('#devOff'))$('#devOff').addEventListener('click',()=>{setDev(false);toast('Developer mode off','good');openSettings()});$('#codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')redeem()});
  $('#patchBtn').addEventListener('click',()=>patchNotes(true));
  $('#setDmg').addEventListener('change',e=>{S.set.dmg=e.target.checked;save()});
  $('#setVfx').addEventListener('change',e=>{S.set.vfx=e.target.checked;save();winterTheme()});
  $('#setSfx').addEventListener('change',e=>{S.set.sfx=e.target.checked;save();if(S.set.sfx)sfx('coin')});
  $('#setBsfx').addEventListener('change',e=>{S.set.bsfx=e.target.checked;save()});
  $('#setMus').addEventListener('change',e=>{S.set.music=e.target.checked;save();if(S.set.music){const c=sfxCtx();if(c&&c.state==='suspended')c.resume().catch(()=>{})}musTick()});
  $('#setMvol').addEventListener('input',e=>{S.set.mvol=+e.target.value/100;$('#mvolV').textContent=e.target.value+'%';musTick()});
  $('#setMvol').addEventListener('change',()=>save());
  $('#setVol').addEventListener('input',e=>{S.set.vol=+e.target.value/100;$('#volV').textContent=e.target.value+'%'});$('#setVol').addEventListener('change',()=>{save();sfx('coin')});
  $('#saveNow').addEventListener('click',async()=>{save();await cloudSave();toast('Saved','good')});
  $('#mvBtn2').addEventListener('click',()=>openTransfer());
  if($('#expBtn'))$('#expBtn').addEventListener('click',()=>{save();const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));$('#ioBox').innerHTML=`<textarea id="ioT" readonly aria-label="Save code">${code}</textarea><div class="acts"><button class="btn sm" id="cpBtn">Copy</button></div>`;
    $('#cpBtn').addEventListener('click',()=>{const t=$('#ioT');navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t.value).then(()=>toast('Copied','good'),()=>{t.select();toast('Press Ctrl+C or Cmd+C to copy','gold')}):(t.select(),toast('Press Ctrl+C or Cmd+C to copy','gold'))})});
  if($('#impBtn'))$('#impBtn').addEventListener('click',()=>{$('#ioBox').innerHTML=`<textarea id="ioT" placeholder="Paste a save code" aria-label="Save code to import"></textarea><div class="acts"><button class="btn sm danger" id="ldBtn">Load this save</button></div><div class="note" id="ioN"></div>`;let armed=false;
    $('#ldBtn').addEventListener('click',()=>{try{const ns=fix(merge(defaults(),JSON.parse(decodeURIComponent(escape(atob($('#ioT').value.trim()))))));if(!armed){armed=true;$('#ldBtn').textContent='Confirm: replace my save';$('#ioN').textContent=`That save has ${ns.units.length} heroes. Loading it replaces your current progress.`;return}lsPut(KEY_PREV,JSON.stringify(S));S=ns;S.forceAt=Date.now();S.dismissed=[];save();keepBest(S,null,true);if(cloud.ref)cloudSave(true);afterLoad();closeModal();toast('Save loaded','good')}catch(e){$('#ioN').textContent='That code could not be read. Paste the whole code from Export.'}})});
  {const c=restoreCands(restoreCloudJson).filter(x=>!(x.s.created===S.created&&Math.abs((x.s.savedAt||0)-(S.savedAt||0))<120000));
   $$('[data-rs]').forEach(b=>{let armed=false;b.addEventListener('click',()=>{const x=c[+b.dataset.rs];if(!x)return;if(!armed){armed=true;b.textContent='Tap again to restore';return}doRestore(x.s);closeModal()})})}
  let rArm=false;$('#rstBtn').addEventListener('click',e=>{if(!rArm){rArm=true;e.target.textContent='Tap again to erase everything';return}lsPut(KEY_PREV,JSON.stringify(S));S=defaults();S.forceAt=Date.now();save();keepBest(S,null,true);if(cloud.ref)cloudSave(true);afterLoad();closeModal();toast('Save reset','good');welcome()});
}
$('#setBtn').addEventListener('click',openSettings);

/* ===================== CUTSCENES ===================== */
const RAINBOW=['#ff6b6b','#ffd93d','#6bff95','#5ad7ff','#b38bff','#ff7ad9'];
const CUT={4:{t:'A Legendary answers the gate',dur:3800,cols:['#ffc23d','#fff3b0','#ffffff'],sh:1},5:{t:'A Mythic tears through the veil',dur:4800,cols:['#ff4d8d','#ffb347','#ffffff'],sh:2},
  6:{t:'A Divine presence descends',dur:6000,cols:['#fff1b8','#ffffff','#ffe27a'],sh:3},7:{t:'The stars themselves answer',dur:7000,cols:['#7df0ff','#b9a4ff','#ffffff'],sh:4},
  8:{t:'Reality yields to the gate',dur:8400,cols:RAINBOW,sh:5},9:{t:'ERROR: this summon should not exist',dur:8800,cols:['#00ff9a','#ff2a6a','#ffffff','#000000'],sh:6},
  10:{t:'Before the first dawn, there was this',dur:9800,cols:['#8affc1','#c77dff','#ffd76a','#ffffff'],sh:7},
  m:{t:'A crown that was never meant to be worn',dur:8400,cols:['#9b5cff','#ffd76a','#4b1d8f','#ffffff'],sh:5},
  evo:{t:'Something stirs within',dur:5200,cols:['#ffd66b','#ffffff','#8b7bff'],sh:3}};
function particles(cv,cols){
  const ctx=cv.getContext&&cv.getContext('2d');if(!ctx)return {burst(){},bolt(){},stop(){}};
  let W,H,run=true,out=false,ps=[],bolts=[];W=cv.width=innerWidth;H=cv.height=innerHeight;
  const col=()=>cols[Math.floor(Math.random()*cols.length)];
  (function loop(){if(!run)return;ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
    if(!out)for(let i=0;i<5;i++){const a=Math.random()*6.283,r=Math.max(W,H)*(.3+Math.random()*.4);ps.push({x:W/2+Math.cos(a)*r,y:H/2+Math.sin(a)*r,s:1+Math.random()*3,c:col(),in:1,life:1})}
    for(const p of ps){if(p.in){p.x+=(W/2-p.x)*.035;p.y+=(H/2-p.y)*.035;if(Math.abs(p.x-W/2)+Math.abs(p.y-H/2)<14)p.life=0}else{p.x+=p.vx;p.y+=p.vy;p.vy+=.07;p.life-=.012}ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,6.283);ctx.fill()}
    ps=ps.filter(p=>p.life>0&&p.x>-50&&p.x<W+50&&p.y<H+50);
    for(const b of bolts){ctx.globalAlpha=Math.max(0,b.l);ctx.strokeStyle=b.c;ctx.lineWidth=2.5;ctx.shadowColor=b.c;ctx.shadowBlur=14;ctx.beginPath();b.p.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();b.l-=.05}
    ctx.shadowBlur=0;bolts=bolts.filter(b=>b.l>0);requestAnimationFrame(loop)})();
  return {burst(n){out=true;ps=ps.filter(p=>!p.in);for(let i=0;i<n;i++){const a=Math.random()*6.283,v=2+Math.random()*11;ps.push({x:W/2,y:H/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:1+Math.random()*3.4,c:col(),life:1})}},
    bolt(){const a=Math.random()*6.283;let x=W/2,y=H/2;const p=[[x,y]];for(let i=0;i<14;i++){const d=Math.max(W,H)/12;x+=Math.cos(a+rnd(-.5,.5))*d;y+=Math.sin(a+rnd(-.5,.5))*d;p.push([x,y])}bolts.push({p,l:1,c:col()})},stop(){run=false}};
}
const CROWN=`<svg viewBox="0 0 100 60" aria-hidden="true"><path d="M6 52 L10 12 L30 32 L50 4 L70 32 L90 12 L94 52Z" fill="#f4c453" stroke="#5b3a00" stroke-width="2.5"/><rect x="6" y="48" width="88" height="8" rx="2" fill="#d99b1e" stroke="#5b3a00" stroke-width="2"/><circle cx="50" cy="38" r="6" fill="#b07cff" stroke="#2a1255" stroke-width="2"/><circle cx="24" cy="42" r="3.4" fill="#ff4d8d"/><circle cx="76" cy="42" r="3.4" fill="#5ad7ff"/><circle cx="50" cy="4" r="3.4" fill="#fff"/></svg>`;
let cutTok=0,cutLive=0;
function playCut(kind,u){
  return new Promise(res=>{const my=++cutTok;
    const el=$('#cut'),c=CH[u.c],r=c.r,cfg=kind==='m'?CUT.m:kind==='evo'?CUT.evo:CUT[r];
    if(!cfg){res();return}
    const quick=matchMedia('(prefers-reduced-motion:reduce)').matches,dur=quick?1800:cfg.dur,mon=kind==='m',evo=kind==='evo';
    el.style.setProperty('--c1',cfg.cols[0]);el.style.setProperty('--c2',cfg.cols[1]);
    const rainbowStyle=r===10&&!mon&&!evo?' style="background:linear-gradient(90deg,#8affc1,#c77dff,#ffd76a,#8affc1);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sheen 4s linear infinite"':r===8&&!mon&&!evo?' style="background:linear-gradient(90deg,#ff6b6b,#ffd93d,#6bff95,#5ad7ff,#b38bff,#ff6b6b);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sheen 3s linear infinite"':'';
    const title=mon?'<div class="cmon">MONARCH</div>':evo?'<div class="crar">Evolved</div>':`<div class="crar"${rainbowStyle}>${RAR[r].n}</div>`;
    const info=mon?`<span>${esc(uname(u))} gains the Monarch trait: ${trDesc(TRM.monarch)}</span>`:evo?`<span>+60% damage and HP · new passive · level cap ${MAXLV_EVO}</span>`:`${mutPill(u.m)}${traitPill(u.t)}<span>${ROLES[c.role].n}</span>`;
    el.innerHTML=`<div class="beams"></div><div class="vig"></div><canvas></canvas><div class="cflash"></div><button class="cskip" type="button">Skip</button>
      <div class="cstage"><div class="cline">${cfg.t}</div><div style="position:relative;width:100%;display:flex;justify-content:center"><div class="cart"><img src="${heroURI(u.c,evo?1:u.evo,0,1)}" alt="">${evo?`<img class="old" src="${heroURI(u.c,0,0,1)}" alt="">`:''}</div>${mon?`<div class="crown">${CROWN}</div>`:''}</div>
      ${title}<div class="cname">${esc(evo?c.evo:uname(u))}</div><div class="cinfo">${info}</div><button class="btn gold cgo" type="button">Continue</button></div>`;
    el.hidden=false;cutLive=Date.now();requestAnimationFrame(()=>{if(cutTok===my)el.classList.add('on')});
    const q=s=>el.querySelector(s),P=particles(q('canvas'),cfg.cols),stage=q('.cstage'),art=q('.cart'),timers=[];let done=false,ready=false;
    const at=(f,fn)=>timers.push(setTimeout(fn,dur*f));
    /* v4.2 3D summon reveal (3D phase 2): three.js starts loading now; at the flash the 2D art makes way for the
       3D model spinning in. Anything that goes wrong (no WebGL, blocked CDN, slow load, an error) keeps the 2D art. */
    let c3=null,flashed=false;el.dataset.r3d='off';
    const want3=S.set.cut3d!==false&&!quick&&typeof loadThree==='function'&&hasWebGL();
    let T3=null;
    const go3D=()=>{if(c3||done||!T3||!flashed||cutTok!==my)return;
      try{const box=document.createElement('div');box.className='c3d';art.parentNode.appendChild(box);
        box.addEventListener('click',e=>e.stopPropagation());// tapping the hero makes it attack; Continue still closes
        stop3D();build3D(T3,evo?Object.assign({},u,{evo:1}):u,box,{intro:Math.min(2.6,Math.max(1.3,dur*.00035)),cut:1});c3=v3;art.classList.add('gone');el.dataset.r3d='3d';requestAnimationFrame(()=>box.classList.add('on'))}
      catch(e){logErr(e,'3D reveal');el.dataset.r3d='2d';const b=q('.c3d');if(b)b.remove();if(v3&&v3.cut)stop3D()}};
    if(want3){el.dataset.r3d='loading';loadThree().then(t3=>{T3=t3;go3D()}).catch(()=>{if(el.dataset.r3d==='loading')el.dataset.r3d='2d'})}
    const finish=()=>{if(done)return;done=true;timers.forEach(clearTimeout);try{P.stop()}catch(e){}if(c3&&v3===c3)stop3D();if(cutTok!==my){res();return}el.classList.remove('on');setTimeout(()=>{if(cutTok===my){el.hidden=true;el.innerHTML='';cutLive=0}res()},380)};
    if(evo){art.classList.add('sil','rev');art.style.filter='none'}
    at(.03,()=>q('.cline').classList.add('on'));
    at(.28,()=>{q('.beams').classList.add('on');if(!quick&&cfg.sh>1)stage.classList.add('shake');if(evo)art.style.filter='brightness(3) drop-shadow(0 0 30px #ffd66b)'});
    if(mon||r>=9)for(let i=1;i<=(r===10?10:6);i++)at(.3+i*.045,()=>P.bolt());
    at(.56,()=>{flashed=true;go3D();stage.classList.remove('shake');q('.cflash').classList.add('go');P.burst(90+cfg.sh*50);if(evo){const o=q('.old');if(o)o.style.opacity=0;art.style.filter=''}else art.classList.add('sil');const cr=q('.crown');if(cr)cr.classList.add('on')});
    if(mon)at(.62,()=>{for(let i=0;i<4;i++)P.bolt()});
    at(.74,()=>{art.classList.add('rev');const rr=q('.crar'),m=q('.cmon');if(rr)rr.classList.add('on');if(m)m.classList.add('on');q('.cname').classList.add('on');P.burst(70)});
    at(.88,()=>{q('.cinfo').classList.add('on');q('.cgo').classList.add('on');ready=true;q('.cgo').focus()});
    q('.cskip').addEventListener('click',e=>{e.stopPropagation();finish()});
    q('.cgo').addEventListener('click',e=>{e.stopPropagation();finish()});
    el.onclick=()=>{if(ready)finish()};
  });
}

/* ===================== OFFLINE + WELCOME ===================== */
function offlineCheck(since){
  const away=Math.min(8*3600,(Date.now()-since)/1000);
  if(away<180||!S.team.length)return;
  const st=Math.max(1,reach()-1),L=enemyLevel(st,5,S.asc,0),kpm=10,mins=away/60;
  const kills=Math.floor(kpm*mins),gold=Math.round(kills*.9*(4+L*1.3)*(1+S.asc*.5)),gems=Math.round(kills*.11*(3.5+L*.08)*(1+S.asc*.5)*.6),xp=Math.round(kills*xpKill(L)*.5);
  const tomes=Math.floor(kills*.012),dice=Math.floor(kills*.004);
  openModal(`<div class="eyebrow">Welcome back</div><h2 style="margin:4px 0 8px">Your team kept fighting</h2><p class="mute">You were away for ${fmtT(away)}${away>=8*3600?' (the 8 hour cap)':''}. Your team held the line at ${esc(STAGES[st-1].n)} and brought back:</p>
   <div class="igrid" style="margin-top:12px"><div class="icard"><div class="top">${ic('gold','l')}<div><div class="n">Gold</div><div class="cnt">${fmt(gold)}</div></div></div></div><div class="icard"><div class="top">${ic('gems','l')}<div><div class="n">Gems</div><div class="cnt">${fmt(gems)}</div></div></div></div><div class="icard"><div class="top">${ic('xp','l')}<div><div class="n">XP per hero</div><div class="cnt">${fmt(xp)}</div></div></div></div>${tomes?`<div class="icard"><div class="top">${ic('tome','l')}<div><div class="n">XP Tomes</div><div class="cnt">${tomes}</div></div></div></div>`:''}${dice?`<div class="icard"><div class="top">${ic('dice','l')}<div><div class="n">Stat Dice</div><div class="cnt">${dice}</div></div></div></div>`:''}</div>
   <div class="acts"><button class="btn gold" id="offClaim">Claim</button></div>`);
  $('#offClaim').addEventListener('click',()=>{S.gold+=gold;S.gems+=gems;{const fl=evAdd(Math.floor(away/240));if(fl)toast(`${ic('flake','s')} +${fl} Snowflakes while you were away`,'good')}S.items.tome=(S.items.tome||0)+tomes;S.items.dice=(S.items.dice||0)+dice;let g=0;for(const u of teamUnits())g+=addXp(u,xp);if(g)track('levels',g);S.st.bestLv=Math.max(S.st.bestLv,...teamUnits().map(u=>u.lv));save();closeModal();startBattle();toast('Offline rewards claimed','gold')});
}
const PATCH='v7.4',PATCH_NAME='Shiny Hunts',PATCH_GO=['Open the Bestiary','battle','bestiary'];// [button label, tab, optional window to open]
const CODES={HOLLOWGATE:{gems:500},TOWERUP:{tokens:400},SORRYCASH:{tokens:600,ticket:3},SIEGE13:{gems:300,orb:2},AWAKEN20:{shard:3,gems:300},INSTANT25:{orb:15,dice:30},GO3D:{gems:200,dice:5},ASCEND27:{gems:300,ticket:3},FRIENDS28:{gems:200,ticket:2},REBORN35:{gems:300,ticket:3},RIFT36:{gems:300,riftkey:2},EXPED37:{gems:300,ticket:1},SHARDS38:{gems:200,rshard:150},OMEN39:{gems:150,riftkey:2},ARENA41:{gems:150,dice:3},REVEAL42:{gems:150,ticket:1},GEARUP29:{gems:200,dice:3},FORGE30:{gems:200,dice:5},SNOWFALL31:{gems:200,ticket:2},DUNGEON32:{gems:200,orb:2},BLOODLINE33:{gems:200,orb:3},LIVELY34:{gems:200,dice:3},WILDSTORM43:{gems:150,ticket:1},HATCH44:{gems:100,egg:2},SEASON45:{gems:100,dice:2},BATTLE3D46:{gems:100,ticket:1},GAUNTLET47:{gems:100,dice:2},MUTATE48:{gems:100,mutagen:1},NAME49:{gems:100,dice:2},QUICK50:{gems:100,tome:10},SAFE51:{gems:100,ticket:1},MONSTER52:{gems:100,dice:2},PATH53:{gems:100,tome:5},TOWER54:{gems:100,tokens:150},CLIMB55:{gems:100,dice:2},HOLD56:{gems:100,tokens:150},TIDE57:{gems:100,ticket:1},MEASURE58:{gems:100,riftkey:1},SHOTS59:{gems:100,dice:2},READY60:{gems:100,tokens:150},PALS61:{gems:100,egg:1},FOES62:{gems:100,dice:2},DEN63:{gems:100,egg:1},WILD64:{gems:100,egg:1},TRICK65:{gems:100,egg:1},VISIT66:{gems:100,egg:1},CHARGE67:{gems:100,dice:2},LITTLE68:{gems:100,egg:1},GUARD69:{gems:100,tokens:150},FIRE70:{gems:100,dice:2},BOUNTY71:{gems:100,dice:2},WATCH72:{gems:100,tokens:150},CROSS73:{gems:100,tokens:150},SHINY74:{gems:100,luck:1}};
// Player-facing notes for the current PATCH: [title, text]. Shown once per version. Never link to other websites on CrazyGames (ON_CG).
const NOTES=[
 ['Shiny hunts','The first Shiny of each stage monster you defeat now earns a gold stamp in the Bestiary and a one-time reward of 20 gems and some gold. There are 30 to collect.'],
 ['In the Bestiary','Stamped monsters show their golden Shiny look on their tile, and the page of each monster says whether you have its stamp yet.'],
 ['Keep an eye out','A Shiny you have not stamped yet says so when it appears, in battles and on the Defense map. A Fortune Potion makes Shinies more common in battles.'],
 ['New achievement','Shiny Stamps: stamp 5 Shiny monsters for 200 gems and a Luck Potion.'],
 ['Code','SHINY74 gives 100 gems and a Luck Potion.']].filter(Boolean);
function patchNotes(force){
  if(!force&&(S.patch===PATCH||!S.welcomed))return false;
  S.patch=PATCH;save();
  openModal(`<div class="eyebrow" style="color:var(--gold)">Patch ${PATCH} · ${PATCH_NAME}</div><h2 style="margin:4px 0 12px">What's new</h2><div class="qlist">${NOTES.map(([t,d])=>`<div class="q"><div><div class="t">${esc(t)}</div><div class="rw" style="display:block;line-height:1.5">${esc(d)}</div></div></div>`).join('')}</div><div class="acts"><button class="btn gold" id="pnGo">${esc(PATCH_GO[0])}</button><button class="btn" id="pnX">Close</button></div>`);
  $('#pnGo').addEventListener('click',()=>{closeModal();if(PATCH_GO[2]==='newban'){S.banner='new';save()}showTab(PATCH_GO[1],PATCH_GO[2]==='traits'?{view:'traits'}:undefined);if(PATCH_GO[2]==='team3d'&&teamUnits().length)try{openTeam3D()}catch(e){logErr(e,'patch team3d')}
    if(PATCH_GO[2]==='rift')try{openRift()}catch(e){logErr(e,'patch rift')}
    if(PATCH_GO[2]==='riftshop')try{openRiftShop()}catch(e){logErr(e,'patch riftshop')}
    if(PATCH_GO[2]==='dungeon')try{openDungeon()}catch(e){logErr(e,'patch go')}
    if(PATCH_GO[2]==='arena')try{openArena()}catch(e){logErr(e,'patch arena')}
    if(PATCH_GO[2]==='pets')try{openPets()}catch(e){logErr(e,'patch pets')}
    if(PATCH_GO[2]==='b3d')try{if(!S.set.b3d)setB3d(true)}catch(e){logErr(e,'patch b3d')}
    if(PATCH_GO[2]==='gauntlet')try{openGauntlet()}catch(e){logErr(e,'patch gauntlet')}
    if(PATCH_GO[2]==='td3d')try{if(!S.set.td3d)setTd3d(true)}catch(e){logErr(e,'patch td3d')}
    if(PATCH_GO[2]==='b3d')try{if(!S.set.b3d)setB3d(true)}catch(e){logErr(e,'patch b3d')}
    if(PATCH_GO[2]==='profile')try{openProfile()}catch(e){logErr(e,'patch profile')}
    if(PATCH_GO[2]==='train')try{openTrain()}catch(e){logErr(e,'patch train')}
    if(PATCH_GO[2]==='trial')try{openTrial()}catch(e){logErr(e,'patch trial')}
    if(PATCH_GO[2]==='move')try{openTransfer()}catch(e){logErr(e,'patch move')}
    if(PATCH_GO[2]==='bestiary')try{openBestiary()}catch(e){logErr(e,'patch bestiary')}
    if(PATCH_GO[2]==='season')try{const e=$('#ssP');if(e)e.scrollIntoView({block:'start'})}catch(e){logErr(e,'patch season')}});$('#pnX').addEventListener('click',closeModal);
  return true;
}
function welcome(){
  if(S.welcomed)return;
  openModal(`<div class="eyebrow" style="color:var(--gold)">A fresh start</div><h2 style="margin:4px 0 10px">Welcome to Hollowgate</h2>
   <div class="qlist" style="font-size:13px">
    <div class="q"><div><div class="t">1. Summon heroes</div><div class="rw">${CH.filter(c=>!c.td).length} heroes across ${RAR.length} rarities. Each one rolls stats from C- to SSS, a trait, and sometimes a mutation. You start with 2,000 gems and 5 tickets.</div></div></div>
    <div class="q"><div><div class="t">2. They fight on their own</div><div class="rw">Clear 10 waves, beat the boss, move to the next stage. Enemies drop gold, and sometimes gems and items. Bosses drop relics.</div></div></div>
    <div class="q"><div><div class="t">3. Grow stronger</div><div class="rw">Level up, reroll stats with Stat Dice, reroll traits with Trait Orbs, and evolve heroes with relics from different bosses.</div></div></div>
    <div class="q"><div><div class="t">4. Follow the Beginner's Path</div><div class="rw">The Quests tab walks you through every mode, from Tower Defense to the Trial Tower and the weekly World Boss, with rewards at each step.</div></div></div>
   </div><div class="acts"><button class="btn gold" id="wGo">Start summoning</button><button class="btn" id="wLoad">I have a save code</button></div>`);
  $('#wGo').addEventListener('click',()=>{S.welcomed=true;save();closeModal();showTab('summon')});
  $('#wLoad').addEventListener('click',()=>openTransfer('load'));
}
function afterLoad(){
  B=null;campB=null;T=null;tdSel=null;tdArm=-1;runs=0;fails=0;feed=[];feedDirty=true;sel.clear();sellMode=false;
  Object.keys(hudLast).forEach(k=>delete hudLast[k]);
  startBattle();renderBoosts();badgeDirty=true;showTab(tab);
}

/* ===================== LOOP + BOOT ===================== */
let last=performance.now(),secT=0,saveT=0,cloudT=0,hiddenAt=0;
let frameErrs=0;
function frame(now){
  try{frameBody(now);frameErrs=0}
  catch(e){logErr(e,'frame');if(++frameErrs>=5&&B&&!B.wb&&!B.trial&&!B.dg&&!B.rift&&!B.ar&&!B.gt){frameErrs=0;try{startBattle()}catch(e2){logErr(e2,'restart battle')}}}
  requestAnimationFrame(frame);
}
function frameBody(now){
  const real=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
  tdFrame(real);
  if(B&&!tdHolds()){
    B.fortune=boostOn('fortune')?2:1;B.wisdom=boostOn('wisdom')?2:1;B.shinyChance=(B.fortune>1?1.5:1)/300;
    let a=real*S.speed;sess.t+=real;S.st.play+=real;
    while(a>0){const h=Math.min(.05,a);a-=h;
      if(B.phase==='fight'){step(B,h);flush();if(B.wb){if(B.phase!=='fight'||B.t>=WB_TIME){wbEnd();break}}else if(B.trial){if(B.phase==='clear'){trialEnd(true);break}if(B.phase==='defeat'){trialEnd(false);break}}else if(B.dg){if(B.phase==='clear'){dgEnd(true);break}if(B.phase==='defeat'){dgEnd(false);break}}else if(B.rift){if(B.phase==='clear'){riftEnd(true);break}if(B.phase==='defeat'){riftEnd(false);break}}else if(B.ar){if(B.phase==='clear'){arEnd(true);break}if(B.phase==='defeat'){arEnd(false);break}}else if(B.gt){if(B.phase==='clear'){gtClear();break}if(B.phase==='defeat'){gtEnd('defeat');break}}else if(B.phase==='clear')onClear();else if(B.phase==='defeat')onDefeat()}
      else if(B.phase==='rest'){B.rest-=h;if(B.rest<=0)nextWaveUI()}
      if(!B)break;
    }
    if(B){drainEvents();if(tab==='battle'){updateField();if(typeof petRingTick==='function')petRingTick();b3dFrame(real)}}
  }
  hudTick();autoTick(now);
  secT+=real;saveT+=real;cloudT+=real;
  if(secT>=1){secT=0;renderBoosts();if(tab==='battle'){renderSess();renderFeed();if(teamDirty)renderTeamList()}
    if(tab==='summon'){const bt=$('#banT');if(bt){const wb=S.banner==='win',end=wb?winterEnds():S.banner==='el'?spotlight().ends:featured().ends;if(end<=Date.now())renderSummon();else bt.textContent=(wb?'Ends in ':'Rotates in ')+(wb?fmtDays:fmtT)((end-Date.now())/1000)}}
    if(tab==='shop'){$$('#v-shop [data-c]').forEach(b=>{if(b.dataset.x)return;b.disabled=have(b.dataset.c)<+b.dataset.p});const m=$('#merchT');if(m){const tl=(merchBlock()+1)*2*3600e3-Date.now();if(tl<=0)renderShop();else m.textContent='Restocks in '+fmtT(tl/1000)}}
    if(tab==='bag')$$('#v-bag [data-bt]').forEach(e=>{const k=e.dataset.bt;e.textContent=boostOn(k)?fmtT((S.boosts[k]-Date.now())/1000)+' left':'Ended'});
    if(tab==='defense'&&!T){const tk=$('#tdTok');if(tk)tk.textContent=fmt(S.td.tokens);$$('#v-defense [data-c]').forEach(b=>{b.disabled=have(b.dataset.c)<+b.dataset.p})}
    if(tab==='quests'){const q=$('#qT');if(q){const n=new Date(),mid=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);q.textContent='Resets in '+fmtT((mid-n)/1000)}}
    if(badgeDirty){badgeDirty=false;renderBadge();profCheck()}
    $('#foot').textContent=`Hollowgate ${PATCH} · ${fmt(S.st.summons)} summons · ${S.units.length}/${S.storage} heroes · ${idxCount()}/${CH.length} discovered`;
  }
  if(dirty&&saveT>8){saveT=0;save()}
  if(cloud.dirty&&cloudT>45){cloudT=0;cloudSave()}
  if(secT===0){uiWatchdog(Date.now());try{const n=expReady();if(n!==expSeen){expSeen=n;badgeDirty=true}expTick()}catch(e){logErr(e,'exp tick')}}
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){tdPause();hiddenAt=Date.now();save();cloudSave()}
  else if(hiddenAt){const h=hiddenAt;hiddenAt=0;last=performance.now();if($('#modal').hidden&&$('#cut').hidden)offlineCheck(h)}
});
window.addEventListener('pagehide',()=>{save();keepBest(S,null)});
(function boot(){
  buildTabs();buildHUD();
  const since=S.lastSeen;
  ensureDaily();ensureShop();
  startBattle();renderStagebar();renderSess();renderFeed();renderBoosts();renderBadge();renderSaveSt();
  showTab('battle');
  if(!S.welcomed){welcome();S.patch=PATCH}else if(!patchNotes(false)&&hadLocal)offlineCheck(since);
  try{profCheck()}catch(e){logErr(e,'boot profile')}
  save();
  requestAnimationFrame(t=>{last=t;frame(t)});
  try{musStart()}catch(e){logErr(e,'music start')}
  setTimeout(cloudInit,50);
  if(CG.on){try{CG.sdk.game.loadingStop()}catch(e){}CG.play($('#modal').hidden)}
})();
