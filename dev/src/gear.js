/* ===================== HERO GEAR (v2.9) =====================
   Every hero has 3 gear slots: Weapon, Armor and Charm. Gear drops from campaign enemies (mostly bosses) and the World Boss.
   Save: S.gear = [{id,s,r,L,m,x,on,lk}], S.gearId (next id). Gear never touches u.g.
     s  slot index into GEAR_SLOTS        r  rarity index into GEAR_RAR        L  item level (enemy level it dropped at)
     m  main stat (% damage for weapons, % HP for armor, % of both at GEAR_CHARM_MUL for charms)
     x  substats {ls,dodge,pierce,haste,gold}        on  id of the hero wearing it (0 = in the bag)        lk  locked (never salvaged)
   GEAR_SLOTS, GEAR_RAR and GEAR_SUBK are index tables: append only, never reorder. */
const GEAR_SLOTS=[{k:'w',n:'Weapon',main:'damage'},{k:'a',n:'Armor',main:'HP'},{k:'c',n:'Charm',main:'damage and HP'}];
const GEAR_RAR=[
 {n:'Common',ri:0,m:4,subs:0,w:52},
 {n:'Uncommon',ri:1,m:6,subs:1,w:28},
 {n:'Rare',ri:2,m:9,subs:1,w:13},
 {n:'Epic',ri:3,m:13,subs:2,w:5.5},
 {n:'Legendary',ri:4,m:18,subs:3,w:1.3},
 {n:'Mythic',ri:5,m:25,subs:4,w:.2}];
const GEAR_NAMES=[
 ['Worn Blade','Iron Edge','Runed Saber','Stormfang','Dawnbreaker','Hollowcleaver'],
 ['Padded Vest','Chain Mail','Warden Plate','Tideguard Mail','Sunforged Plate','Primeval Bulwark'],
 ['Lucky Pebble','Jade Token','Moon Amulet','Ember Heart','Starlit Sigil','Hollowgate Crest']];
const GEAR_SUBK=['ls','dodge','pierce','haste','gold'];
const GEAR_SUBS={
 ls:{n:'Lifesteal',b:2.5,cap:30,tip:'Heals the hero for this share of the damage they deal.'},
 dodge:{n:'Dodge',b:2.5,cap:25,tip:'Chance to dodge enemy attacks.'},
 pierce:{n:'Armor Pierce',b:7,cap:60,tip:'Extra damage to bosses, elites, and shielded or plated enemies.'},
 haste:{n:'Skill Haste',b:6,cap:40,tip:'The ability recharges this much faster.'},
 gold:{n:'Gold Find',b:9,cap:100,tip:'More gold from battles for the whole team.'}};
const GEAR_MAX=200,GEAR_CHARM_MUL=.6,GEAR_LCAP=250;
const gearLvF=L=>1+Math.min(Math.max(1,L|0),GEAR_LCAP)/GEAR_LCAP;

/* ---- making gear ---- */
function gearRarity(minR,luck){const w=GEAR_RAR.map((x,i)=>i<(minR||0)?0:x.w*(i>=3?(luck||1):1));return pickW(w)}
function mkGear(s,r,L){
  L=Math.max(1,Math.min(999,Math.round(L)||1));
  const R=GEAR_RAR[r],f=gearLvF(L),m=Math.max(1,Math.round(R.m*f*rnd(.9,1.1))),x={};
  const keys=GEAR_SUBK.slice();
  for(let i=0;i<R.subs&&keys.length;i++){const k=keys.splice(Math.floor(Math.random()*keys.length),1)[0];
    x[k]=Math.max(.5,Math.round(GEAR_SUBS[k].b*(1+r*.3)*rnd(.6,1.2)*(1+(f-1)/2)*10)/10)}
  return {id:0,s,r,L,m,x,on:0,lk:0};
}
function gearLevelNow(){if(typeof S==='undefined'||!S)return 1;const st=Math.max(1,Math.min(10,reachOf(S.asc))),L=enemyLevel(st,10,S.asc||0,0);return L}
function reachOf(a){try{return (S.reach&&S.reach[a])||1}catch(e){return 1}}
/* add a gear item to the bag (or salvage it when the bag is full or auto-salvage covers it). Returns the item, or null if salvaged. */
function addGear(g,why){
  if(!Array.isArray(S.gear))S.gear=[];
  const auto=S.set.gearAuto;
  if(S.gear.length>=GEAR_MAX||(auto>=0&&g.r<=auto)){const v=gearSalvage(g);S.gold+=v;S.st.gearSalv=(S.st.gearSalv||0)+1;mark();return null}
  g.id=S.gearId++;S.gear.push(g);S.st.gearFound=(S.st.gearFound||0)+1;gearTouch();mark();return g;
}
const gearSalvage=g=>Math.round((20+g.L*4)*(1+g.r*g.r));

/* ---- who wears what (cached index, rebuilt when gear changes or the save object is replaced) ---- */
let _gIx=null,_gIxOf=null;
function gearTouch(){_gIx=null}
function gearIx(){
  if(typeof S==='undefined'||!S||!Array.isArray(S.gear))return null;
  if(_gIx&&_gIxOf===S.gear)return _gIx;
  _gIx=new Map();_gIxOf=S.gear;
  for(const g of S.gear){if(!g.on)continue;let a=_gIx.get(g.on);if(!a){a=[null,null,null];_gIx.set(g.on,a)}if(!a[g.s])a[g.s]=g}
  for(const [uid,a] of _gIx){const t={d:0,h:0,ls:0,dodge:0,pierce:0,haste:0,gold:0};
    for(const g of a){if(!g)continue;if(g.s===0)t.d+=g.m;else if(g.s===1)t.h+=g.m;else{t.d+=g.m*GEAR_CHARM_MUL;t.h+=g.m*GEAR_CHARM_MUL}for(const k in g.x)t[k]+=g.x[k]}
    for(const k of GEAR_SUBK)t[k]=Math.min(GEAR_SUBS[k].cap,t[k]);a.t=t}
  return _gIx;
}
const gearOn=u=>{const ix=gearIx();return (ix&&u&&ix.get(u.id))||[null,null,null]};
function gearTot(u){const ix=gearIx(),a=ix&&u&&ix.get(u.id);return a?a.t:null}
const gearHolder=g=>g&&g.on?getU(g.on):null;
const gearFree=g=>!gearHolder(g);
/* how good an item is (used to sort and to auto-equip) */
function gearScore(g){let v=g.m*(g.s===2?GEAR_CHARM_MUL*1.6:1);const x=g.x||{};v+=(x.ls||0)*1.4+(x.dodge||0)*1.4+(x.pierce||0)*.6+(x.haste||0)*.8+(x.gold||0)*.15;return v}
function equipGear(u,g){
  if(!u||!g)return;
  for(const o of S.gear)if(o.on===u.id&&o.s===g.s&&o!==g)o.on=0;
  g.on=u.id;gearTouch();
  const a=gearOn(u);if(a[0]&&a[1]&&a[2])S.st.gearFull=1;
}
function unequipGear(u,s){for(const o of S.gear)if(o.on===u.id&&(s==null||o.s===s))o.on=0;gearTouch()}
/* best free item for each slot (never takes gear off another hero). Returns how many slots changed. */
function autoEquip(u){
  let n=0;const cur=gearOn(u);
  for(let s=0;s<3;s++){let best=cur[s];
    for(const g of S.gear)if(g.s===s&&(g.on===u.id||gearFree(g))&&(!best||gearScore(g)>gearScore(best)))best=g;
    if(best&&best!==cur[s]){equipGear(u,best);n++}}
  return n;
}
/* clean-up used by fix(): valid items only, unique ids, one item per slot per hero, gear on heroes that are gone goes back to the bag */
function fixGear(s){
  const ids=new Set((s.units||[]).map(u=>u.id)),seen=new Set(),used=new Set();let mx=0;
  s.gear=(Array.isArray(s.gear)?s.gear:[]).filter(g=>g&&typeof g==='object'&&GEAR_SLOTS[g.s]&&GEAR_RAR[g.r]&&isFinite(g.L)&&isFinite(g.m));
  for(const g of s.gear){
    g.s|=0;g.r|=0;g.L=Math.max(1,Math.min(999,Math.round(g.L)));g.m=Math.max(0,Math.min(500,+g.m));g.lk=g.lk?1:0;
    const x={};if(g.x&&typeof g.x==='object')for(const k of GEAR_SUBK)if(isFinite(g.x[k])&&g.x[k]>0)x[k]=Math.min(100,+g.x[k]);g.x=x;
    if(!(g.id>0)||seen.has(g.id))g.id=0;else seen.add(g.id);mx=Math.max(mx,g.id|0);
    if(!g.on||!ids.has(g.on)||used.has(g.on+':'+g.s))g.on=0;else used.add(g.on+':'+g.s);
  }
  for(const g of s.gear)if(!g.id){g.id=++mx;seen.add(g.id)}
  s.gearId=Math.max(+s.gearId||1,mx+1);
  if(!s.set||typeof s.set!=='object')s.set={};
  s.set.gearAuto=[-1,0,1,2].includes(s.set.gearAuto)?s.set.gearAuto:-1;
  if(typeof gearTouch==='function')gearTouch();
  return s;
}

/* ---- drops ---- */
function gearDrop(B,e,i,minR){
  if(B.noLoot)return;
  B.loot.push({k:'gear',n:1,L:e.lvl,minR:minR||0,asc:B.asc||0});ev(B,{k:'drop',i,item:'gear',n:1});
}
function gearFromLoot(l){
  const luck=1+(l.asc||0)*.5,r=gearRarity(l.minR,luck),g=mkGear(Math.floor(Math.random()*3),r,l.L);
  return addGear(g,'battle')||{salvaged:true,r,s:g.s,gold:gearSalvage(g),g};
}
/* World Boss: tier 2+ gives gear, higher tiers give better and more */
function wbGear(k){
  if(k<2)return [];
  const n=k>=8?2:1,minR=k>=10?4:k>=6?3:2,L=Math.max(20,gearLevelNow()),out=[];
  for(let i=0;i<n;i++){const g=mkGear(Math.floor(Math.random()*3),gearRarity(minR,1.5),L);out.push(addGear(g,'wb')||{salvaged:true,r:g.r,s:g.s,gold:gearSalvage(g),g})}
  return out;
}

/* ---- text and art ---- */
const gearName=g=>GEAR_NAMES[g.s][g.r];
const gfmt=v=>(Math.round(v*10)/10).toString();
function gearMainTxt(g){return g.s===2?`+${gfmt(g.m*GEAR_CHARM_MUL)}% damage and HP`:`+${gfmt(g.m)}% ${GEAR_SLOTS[g.s].main}`}
function gearSubsTxt(g){return GEAR_SUBK.filter(k=>g.x[k]).map(k=>`${GEAR_SUBS[k].n} +${gfmt(g.x[k])}%`)}
function gearSVG(s,r){
  const c=RAR[GEAR_RAR[r].ri].c,I='#1d1626';let b='';
  if(s===0)b=`<path d="M33 7 L41 7 L41 15 L22 34 L14 26Z" fill="#e8ecff" stroke="${I}" stroke-width="1.4" stroke-linejoin="round"/><path d="M35 9 L39 9 L20 30 L18 28Z" fill="#fff" opacity=".6"/><path d="M10 26 L22 38 L19 41 L7 29Z" fill="${c}" stroke="${I}" stroke-width="1.3"/><path d="M13 35 L6 42" stroke="#7a4a1a" stroke-width="4" stroke-linecap="round"/><circle cx="5.5" cy="42.5" r="2.6" fill="${c}" stroke="${I}" stroke-width="1"/>`;
  else if(s===1)b=`<path d="M14 8 L20 6 Q24 10 28 6 L34 8 L42 14 L38 22 L34 20 L34 40 Q24 44 14 40 L14 20 L10 22 L6 14Z" fill="${c}" stroke="${I}" stroke-width="1.4" stroke-linejoin="round"/><path d="M20 6 Q24 12 28 6 M18 18 Q24 22 30 18 M18 27 Q24 31 30 27" stroke="${I}" stroke-width="1.1" fill="none" opacity=".7"/><path d="M16 12 L16 36" stroke="#fff" stroke-width="1.6" opacity=".4"/>`;
  else b=`<path d="M12 6 Q24 18 36 6" stroke="#d8c48a" stroke-width="2" fill="none"/><path d="M24 14 L36 27 L24 42 L12 27Z" fill="${c}" stroke="${I}" stroke-width="1.4" stroke-linejoin="round"/><path d="M24 19 L31 27 L24 36 L17 27Z" fill="#fff" opacity=".45"/><circle cx="24" cy="27" r="3" fill="#fff"/>`;
  const glow=r>=3?`<circle cx="24" cy="24" r="21" fill="${c}" opacity="${r>=5?.28:r>=4?.2:.13}"/>`:'';
  return `<svg xmlns="${XMLNS}" viewBox="0 0 48 48" width="96" height="96">${glow}${b}</svg>`;
}
function gearURI(s,r){const kk='g'+s+'_'+r;return _art[kk]||(_art[kk]=uri(gearSVG(s,r)))}
const gearIc=(g,cls)=>`<span class="gic ${cls||''}" style="--rc:${RAR[GEAR_RAR[g.r].ri].c}"><img src="${gearURI(g.s,g.r)}" alt=""></span>`;
const gearSlotIc=(s,cls)=>`<span class="gic empty ${cls||''}"><img src="${gearURI(s,0)}" alt=""></span>`;
function gearCard(g,btns,self){
  const h=gearHolder(g);
  return `<div class="gcard" data-gid="${g.id}" style="--rc:${RAR[GEAR_RAR[g.r].ri].c}">${gearIc(g)}<div class="gtx"><div class="gx-n">${esc(gearName(g))}${g.lk?` ${svgi('lock',12)}`:''}</div><div class="gx-r">${GEAR_RAR[g.r].n} ${GEAR_SLOTS[g.s].n} · iLv ${g.L}</div><div class="gx-m">${gearMainTxt(g)}</div>${gearSubsTxt(g).map(t=>`<div class="gx-s">${t}</div>`).join('')}${h&&!self?`<div class="gx-on">On ${esc(uname(h))}</div>`:''}</div>${btns?`<div class="gx-b">${btns}</div>`:''}</div>`;
}
function gearTotTxt(t){if(!t)return 'No gear yet.';const p=[];if(t.d)p.push(`+${gfmt(t.d)}% damage`);if(t.h)p.push(`+${gfmt(t.h)}% HP`);for(const k of GEAR_SUBK)if(t[k])p.push(`${GEAR_SUBS[k].n} ${gfmt(t[k])}%`);return p.join(' · ')||'No gear yet.'}

/* ---- hero sheet: Gear tab ---- */
let gearPick=-1;
function gearTabHTML(u){
  const cur=gearOn(u),t=gearTot(u);
  const slots=GEAR_SLOTS.map((sl,s)=>{const g=cur[s];
    return `<div class="gslot"><div class="gsh"><b>${sl.n}</b><span class="mute">${s===2?'damage and HP':sl.main}</span></div>${g?gearCard(g,`<button class="btn sm" data-gpick="${s}">Change</button><button class="btn sm" data-goff="${s}">Remove</button>`,1):`<div class="gcard none">${gearSlotIc(s)}<div class="gtx"><div class="gx-n mute">Empty</div><div class="gx-r">${S.gear.filter(x=>x.s===s&&gearFree(x)).length} in your bag</div></div><div class="gx-b"><button class="btn sm pri" data-gpick="${s}">Equip</button></div></div>`}</div>`}).join('');
  let pick='';
  if(gearPick>=0){
    const list=S.gear.filter(g=>g.s===gearPick&&gearFree(g)).sort((a,b)=>gearScore(b)-gearScore(a)),c=cur[gearPick],cs=c?gearScore(c):0;
    pick=`<div class="gpick"><div class="ph"><h3>Choose a ${GEAR_SLOTS[gearPick].n.toLowerCase()}</h3><button class="btn sm" id="gpX">Done</button></div>${list.length?`<div class="glist">${list.slice(0,40).map(g=>{const d=gearScore(g)-cs;return gearCard(g,`<span class="gdiff ${d>0?'up':d<0?'dn':''}">${d>0?'▲ better':d<0?'▼ weaker':'same'}</span><button class="btn sm pri" data-gon="${g.id}">Equip</button>`)}).join('')}</div>${list.length>40?`<p class="mute" style="font-size:12px">Showing the best 40 of ${list.length}.</p>`:''}`:`<p class="mute" style="font-size:13px">No spare ${GEAR_SLOTS[gearPick].n.toLowerCase()}s in your bag. Gear drops from stage bosses, sometimes from other enemies, and from the World Boss.</p>`}</div>`;
  }
  return `<div class="gsum"><span class="k">Gear bonuses</span><span>${gearTotTxt(t)}</span></div><div class="gslots">${slots}</div>${pick}
   <div class="acts"><button class="btn gold" id="gAuto">Auto-equip best</button><button class="btn" id="gOff" ${cur.some(Boolean)?'':'disabled'}>Remove all</button><button class="btn" id="gBag">Gear bag (${S.gear.length}/${GEAR_MAX})</button></div>
   <p class="mute" style="font-size:12px;margin-top:6px">Gear stays in your bag when it isn't worn. Auto-equip only uses spare gear, never gear another hero is wearing. Selling a hero puts its gear back in the bag.</p>`;
}
function wireGearTab(u,done){
  $$('#sheet [data-gpick]').forEach(b=>b.addEventListener('click',()=>{gearPick=+b.dataset.gpick;openUnit(u.id)}));
  $$('#sheet [data-goff]').forEach(b=>b.addEventListener('click',()=>{unequipGear(u,+b.dataset.goff);done('Moved to the gear bag.')}));
  $$('#sheet [data-gon]').forEach(b=>b.addEventListener('click',()=>{const g=S.gear.find(x=>x.id===+b.dataset.gon);if(!g||!gearFree(g))return;equipGear(u,g);gearPick=-1;sfx('lvl');done(`Equipped ${gearName(g)}.`)}));
  const x=$('#gpX');if(x)x.addEventListener('click',()=>{gearPick=-1;openUnit(u.id)});
  $('#gAuto').addEventListener('click',()=>{const n=autoEquip(u);gearPick=-1;if(n)sfx('lvl');done(n?`Equipped the best spare gear in ${n} slot${n>1?'s':''}.`:'Already wearing the best spare gear.')});
  $('#gOff').addEventListener('click',()=>{unequipGear(u);done('All gear moved to the gear bag.')});
  $('#gBag').addEventListener('click',()=>{closeModal();showTab('bag')});
}

/* ---- Bag tab: gear panel ---- */
let gearF={s:-1,arm:false};
function gearBagHTML(){
  const list=S.gear.filter(g=>gearF.s<0||g.s===gearF.s).sort((a,b)=>(gearFree(a)-gearFree(b))||(b.r-a.r)||(gearScore(b)-gearScore(a)));
  const junk=S.gear.filter(g=>!g.lk&&gearFree(g)&&g.r<=1),jv=junk.reduce((a,g)=>a+gearSalvage(g),0);
  return `<div class="panel sec" id="gearPanel"><div class="ph"><h3>Gear</h3><span class="mute num">${S.gear.length}/${GEAR_MAX}</span></div>
   <p class="mute" style="font-size:12.5px;margin:0 0 8px">Weapons add damage, armor adds HP and charms add both. Better gear also has bonus stats: ${GEAR_SUBK.map(k=>GEAR_SUBS[k].n).join(', ')}. Equip gear from a hero's Gear tab, or use Auto-equip team.</p>
   <div class="toolbar"><div class="seg" role="tablist">${[[-1,'All'],...GEAR_SLOTS.map((s,i)=>[i,s.n])].map(([v,n])=>`<button data-gf="${v}" aria-selected="${gearF.s===v}">${n}</button>`).join('')}</div>
    <button class="btn sm gold" id="gTeam">Auto-equip team</button>
    <button class="btn sm ${gearF.arm?'danger':''}" id="gJunk" ${junk.length?'':'disabled'}>${gearF.arm?`Confirm: salvage ${junk.length}`:`Salvage spare Common/Uncommon (${junk.length})`}${jv?` +${fmt(jv)} gold`:''}</button>
    <label class="mute" style="font-size:12.5px;display:inline-flex;gap:6px;align-items:center">Auto-salvage drops<select id="gAutoS" aria-label="Auto-salvage drops">${[[-1,'Off'],[0,'Common'],[1,'Uncommon or lower'],[2,'Rare or lower']].map(([v,n])=>`<option value="${v}"${S.set.gearAuto===v?' selected':''}>${n}</option>`).join('')}</select></label></div>
   ${list.length?`<div class="glist bag">${list.map(g=>gearCard(g,`<button class="btn sm" data-glk="${g.id}" aria-label="${g.lk?'Unlock':'Lock'}">${svgi(g.lk?'lock':'unlock',14)}</button>${gearFree(g)&&!g.lk?`<button class="btn sm" data-gsv="${g.id}">Salvage +${fmt(gearSalvage(g))}</button>`:''}`)).join('')}</div>`:`<p class="mute" style="font-size:13px">No gear yet. Stage bosses drop gear often, other enemies now and then, and the World Boss gives gear from tier 2.</p>`}</div>`;
}
function wireGearBag(){
  $$('#gearPanel [data-gf]').forEach(b=>b.addEventListener('click',()=>{gearF.s=+b.dataset.gf;gearF.arm=false;renderBag()}));
  $$('#gearPanel [data-glk]').forEach(b=>b.addEventListener('click',()=>{const g=S.gear.find(x=>x.id===+b.dataset.glk);if(!g)return;g.lk=g.lk?0:1;save();renderBag()}));
  $$('#gearPanel [data-gsv]').forEach(b=>b.addEventListener('click',()=>{const i=S.gear.findIndex(x=>x.id===+b.dataset.gsv);if(i<0)return;const g=S.gear[i];if(g.lk||!gearFree(g))return;S.gear.splice(i,1);gearTouch();const v=gearSalvage(g);S.gold+=v;S.st.gearSalv=(S.st.gearSalv||0)+1;save();sfx('coin');toast(`Salvaged ${esc(gearName(g))} for ${ic('gold','s')} ${fmt(v)}`,'gold');renderBag()}));
  const j=$('#gJunk');if(j)j.addEventListener('click',()=>{if(!gearF.arm){gearF.arm=true;renderBag();return}gearF.arm=false;let v=0,n=0;S.gear=S.gear.filter(g=>{if(!g.lk&&gearFree(g)&&g.r<=1){v+=gearSalvage(g);n++;return false}return true});gearTouch();S.gold+=v;S.st.gearSalv=(S.st.gearSalv||0)+n;save();sfx('coin');toast(`Salvaged ${n} gear for ${ic('gold','s')} ${fmt(v)}`,'gold');renderBag()});
  $('#gTeam').addEventListener('click',()=>{const team=teamUnits().slice().sort((a,b)=>power(b)-power(a));let n=0;for(const u of team){n+=autoEquip(u);syncAlly(u)}save();if(n)sfx('lvl');toast(team.length?(n?`Equipped ${n} piece${n>1?'s':''} of gear on your team.`:'Your team already wears the best spare gear.'):'Add heroes to your team first.',n?'good':'');renderBag()});
  $('#gAutoS').addEventListener('change',e=>{S.set.gearAuto=+e.target.value;save()});
}
