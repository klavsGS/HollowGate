/* ===================== HERO GEAR (v2.9) =====================
   Every hero has 3 gear slots: Weapon, Armor and Charm. Gear drops from campaign enemies (mostly bosses) and the World Boss.
   Save: S.gear = [{id,s,r,L,m,x,on,lk}], S.gearId (next id). Gear never touches u.g.
     s  slot index into GEAR_SLOTS        r  rarity index into GEAR_RAR        L  item level (enemy level it dropped at)
     m  main stat (% damage for weapons, % HP for armor, % of both at GEAR_CHARM_MUL for charms)
     x  substats {ls,dodge,pierce,haste,gold}        on  id of the hero wearing it (0 = in the bag)        lk  locked (never salvaged)
   v3.0 (Gear phase 2) adds three optional fields, so older items simply don't have them:
     u  upgrade level (0 to GEAR_UPMAX[r])     t  gear set index into GEAR_SETS (missing = no set)
     p  a substat reroll waiting for a choice: {o: old key, k: new key, v: new value}
   m and x stay the base values; the upgrade bonus is applied when they're read (gearM, gearX).
   GEAR_SLOTS, GEAR_RAR, GEAR_SUBK, GEAR_UPMAX and GEAR_SETS are index tables: append only, never reorder. */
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
/* ---- Gear phase 2 (v3.0): upgrades, rerolls and sets ---- */
const GEAR_UPMAX=[5,7,9,11,13,15];                 // highest upgrade per gear rarity
const GEAR_UP_M=.08,GEAR_UP_X=.05;                 // each upgrade: +8% of the base main stat, +5% of each base substat
const GEAR_SETS=[
 {k:'ember',n:'Ember',b:{d:10},c:'#ff8a4a'},
 {k:'stone',n:'Stoneheart',b:{h:12},c:'#c8b48a'},
 {k:'fang',n:'Bloodfang',b:{ls:5},c:'#ff5a7a'},
 {k:'gale',n:'Galeborn',b:{haste:8},c:'#7af0c8'},
 {k:'hunt',n:"Hunter's",b:{pierce:12},c:'#ffd24a'},
 {k:'gild',n:'Gilded',b:{gold:20},c:'#ffe48a'}];
const gearUpMax=g=>GEAR_UPMAX[g.r]||5;
const gearU=g=>Math.max(0,Math.min(gearUpMax(g),g.u|0));
const gearM=g=>g.m*(1+GEAR_UP_M*gearU(g));
const gearX=(g,k)=>(g.x[k]||0)*(1+GEAR_UP_X*gearU(g));
const gearSet=g=>g&&g.t!=null&&GEAR_SETS[g.t]?GEAR_SETS[g.t]:null;
function gearUpCost(g){return Math.round((30+g.L*3)*(1+g.r*.6)*Math.pow(gearU(g)+1,1.3))}
/* gold spent upgrading an item so far (half comes back when it is salvaged) */
function gearUpSpent(g){let t=0;const u=gearU(g);for(let i=0;i<u;i++)t+=gearUpCost({L:g.L,r:g.r,u:i});return t}
const gearRrCost=g=>({dice:1,gold:gearSalvage(g)});
const gearSetBonusTxt=(st,n)=>{const k=Object.keys(st.b)[0],v=st.b[k]*(n>=3?2:1);return k==='d'?`+${v}% damage`:k==='h'?`+${v}% HP`:`${GEAR_SUBS[k].n} +${v}%`};
function gearSubRoll(k,r,L){const f=gearLvF(L);return Math.max(.5,Math.round(GEAR_SUBS[k].b*(1+r*.3)*rnd(.6,1.2)*(1+(f-1)/2)*10)/10)}
function gearUpgrade(g){
  if(!g||gearU(g)>=gearUpMax(g))return false;
  const c=gearUpCost(g);if(!spend('gold',c))return false;
  g.u=gearU(g)+1;S.st.gearUp=(S.st.gearUp||0)+1;S.st.gearTop=Math.max(S.st.gearTop||0,g.u);gearTouch();return true;
}
/* reroll one substat: the new roll waits in g.p until the player keeps the old one or takes the new one */
function gearReroll(g,k){
  if(!g||!g.x[k]||g.p)return false;const c=gearRrCost(g);
  if(have('dice')<c.dice||have('gold')<c.gold)return false;
  spend('dice',c.dice);spend('gold',c.gold);
  const pool=GEAR_SUBK.filter(q=>q===k||!g.x[q]),nk=pool[Math.floor(Math.random()*pool.length)];
  g.p={o:k,k:nk,v:gearSubRoll(nk,g.r,g.L)};S.st.gearRr=(S.st.gearRr||0)+1;mark();return true;
}
function gearRerollPick(g,takeNew){
  if(!g||!g.p)return;const p=g.p;delete g.p;
  if(takeNew&&g.x[p.o]){delete g.x[p.o];g.x[p.k]=p.v}
  gearTouch();mark();
}
const gearLvF=L=>1+Math.min(Math.max(1,L|0),GEAR_LCAP)/GEAR_LCAP;

/* ---- making gear ---- */
function gearRarity(minR,luck){const w=GEAR_RAR.map((x,i)=>i<(minR||0)?0:x.w*(i>=3?(luck||1):1));return pickW(w)}
function mkGear(s,r,L){
  L=Math.max(1,Math.min(999,Math.round(L)||1));
  const R=GEAR_RAR[r],f=gearLvF(L),m=Math.max(1,Math.round(R.m*f*rnd(.9,1.1))),x={};
  const keys=GEAR_SUBK.slice();
  for(let i=0;i<R.subs&&keys.length;i++){const k=keys.splice(Math.floor(Math.random()*keys.length),1)[0];x[k]=gearSubRoll(k,r,L)}
  const g={id:0,s,r,L,m,x,on:0,lk:0,u:0};
  if(r>=1)g.t=Math.floor(Math.random()*GEAR_SETS.length);   // Uncommon and better belong to a set
  return g;
}
function gearLevelNow(){if(typeof S==='undefined'||!S)return 1;const st=Math.max(1,Math.min(10,reachOf(S.asc))),L=enemyLevel(st,10,S.asc||0,0);return L}
function reachOf(a){try{return (S.reach&&S.reach[a])||1}catch(e){return 1}}
/* add a gear item to the bag (or sell it when the bag is full or auto-sell covers it). Returns the item, or null if sold.
   v3.4.1: auto-sell (S.set.gearAuto) goes up to GEAR_AUTO_MAX (Legendary); Mythic is never auto-sold.
   With S.set.gearKeepUp (default on) a drop that would upgrade the team is kept even when auto-sell covers its rarity. */
const GEAR_AUTO_MAX=4;
function addGear(g,why){
  if(!Array.isArray(S.gear))S.gear=[];
  const auto=Math.min(S.set.gearAuto,GEAR_AUTO_MAX);
  if(S.gear.length>=GEAR_MAX||(auto>=0&&g.r<=auto&&!(S.set.gearKeepUp!==false&&gearTeamUp(g)))){const v=gearSalvage(g);S.gold+=v;S.st.gearSalv=(S.st.gearSalv||0)+1;S.st.gearAutoSold=(S.st.gearAutoSold||0)+1;mark();return null}
  g.id=S.gearId++;S.gear.push(g);S.st.gearFound=(S.st.gearFound||0)+1;gearTouch();mark();return g;
}
const gearSalvage=g=>Math.round((20+g.L*4)*(1+g.r*g.r))+Math.round(gearUpSpent(g)/2);
/* would this item upgrade a team hero? It must beat what the weakest team hero wears in that slot and every spare item of that slot in the bag. */
function gearTeamUp(g){
  let team=[];try{team=teamUnits()}catch(e){}
  if(!team.length)return false;
  let bar=0;for(const o of S.gear)if(o.s===g.s&&gearFree(o))bar=Math.max(bar,gearScore(o));
  let low=Infinity;for(const u of team){const c=gearOn(u)[g.s];low=Math.min(low,c?gearScore(c):0)}
  return gearScore(g)>Math.max(bar,low);
}
/* forged gear: upgraded, or a substat reroll waiting for a choice */
const gearForged=g=>gearU(g)>0||!!g.p;
/* spare gear the bulk sell would take: not worn, not locked, rarity up to r, optional slot, and (by default) not forged */
function gearSellable(r,slot){const kf=S.set.gearKeepF!==false;return S.gear.filter(g=>!g.lk&&gearFree(g)&&g.r<=r&&(slot==null||slot<0||g.s===slot)&&!(kf&&gearForged(g)))}
/* sell a list of bag items for gold. Returns the gold. */
function gearSell(list){
  const ids=new Set(list.filter(g=>g&&!g.lk&&gearFree(g)).map(g=>g.id));if(!ids.size)return 0;
  let v=0;S.gear=S.gear.filter(g=>{if(ids.has(g.id)){v+=gearSalvage(g);return false}return true});
  gearTouch();S.gold+=v;S.st.gearSalv=(S.st.gearSalv||0)+ids.size;save();return v;
}

/* ---- who wears what (cached index, rebuilt when gear changes or the save object is replaced) ---- */
let _gIx=null,_gIxOf=null;
function gearTouch(){_gIx=null}
function gearIx(){
  if(typeof S==='undefined'||!S||!Array.isArray(S.gear))return null;
  if(_gIx&&_gIxOf===S.gear)return _gIx;
  _gIx=new Map();_gIxOf=S.gear;
  for(const g of S.gear){if(!g.on)continue;let a=_gIx.get(g.on);if(!a){a=[null,null,null];_gIx.set(g.on,a)}if(!a[g.s])a[g.s]=g}
  for(const [uid,a] of _gIx){const t={d:0,h:0,ls:0,dodge:0,pierce:0,haste:0,gold:0};
    const sets={};
    for(const g of a){if(!g)continue;const m=gearM(g);if(g.s===0)t.d+=m;else if(g.s===1)t.h+=m;else{t.d+=m*GEAR_CHARM_MUL;t.h+=m*GEAR_CHARM_MUL}for(const k in g.x)t[k]+=gearX(g,k);
      const st=gearSet(g);if(st)sets[g.t]=(sets[g.t]||0)+1}
    t.sets=[];
    for(const i in sets){const n=sets[i],st=GEAR_SETS[i];if(n<2)continue;t.sets.push({i:+i,n});for(const k in st.b)t[k]+=st.b[k]*(n>=3?2:1)}
    for(const k of GEAR_SUBK)t[k]=Math.min(GEAR_SUBS[k].cap,t[k]);a.t=t}
  return _gIx;
}
const gearOn=u=>{const ix=gearIx();return (ix&&u&&ix.get(u.id))||[null,null,null]};
function gearTot(u){const ix=gearIx(),a=ix&&u&&ix.get(u.id);return a?a.t:null}
const gearHolder=g=>g&&g.on?getU(g.on):null;
const gearFree=g=>!gearHolder(g);
/* how good an item is (used to sort and to auto-equip) */
function gearScore(g){let v=gearM(g)*(g.s===2?GEAR_CHARM_MUL*1.6:1);const x=k=>gearX(g,k);v+=x('ls')*1.4+x('dodge')*1.4+x('pierce')*.6+x('haste')*.8+x('gold')*.15;return v}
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
    g.u=Math.max(0,Math.min(GEAR_UPMAX[g.r]||5,Math.floor(+g.u)||0));
    if(g.t!=null&&!(Number.isInteger(g.t)&&GEAR_SETS[g.t]))delete g.t;
    if(g.p!=null){const p=g.p;if(!(p&&typeof p==='object'&&x[p.o]&&GEAR_SUBS[p.k]&&isFinite(p.v)&&p.v>0&&(p.k===p.o||!x[p.k])))delete g.p;else g.p={o:p.o,k:p.k,v:Math.min(100,+p.v)}}
    if(!(g.id>0)||seen.has(g.id))g.id=0;else seen.add(g.id);mx=Math.max(mx,g.id|0);
    if(!g.on||!ids.has(g.on)||used.has(g.on+':'+g.s))g.on=0;else used.add(g.on+':'+g.s);
  }
  for(const g of s.gear)if(!g.id){g.id=++mx;seen.add(g.id)}
  s.gearId=Math.max(+s.gearId||1,mx+1);
  if(!s.set||typeof s.set!=='object')s.set={};
  s.set.gearAuto=Number.isInteger(s.set.gearAuto)&&s.set.gearAuto>=-1&&s.set.gearAuto<=GEAR_AUTO_MAX?s.set.gearAuto:-1;
  s.set.gearSellR=Number.isInteger(s.set.gearSellR)&&s.set.gearSellR>=0&&s.set.gearSellR<GEAR_RAR.length?s.set.gearSellR:1;
  s.set.gearKeepF=s.set.gearKeepF!==false;s.set.gearKeepUp=s.set.gearKeepUp!==false;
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

/* Trial Tower (v3.0): first clears of every 5th floor give a piece of gear (Rare+, Epic+ on boss floors, Legendary+ from floor 100); other first clears 20% Uncommon+ */
function trialGear(f){
  const L=trialL(f);let minR=-1;
  if(f%10===0)minR=f>=100?4:3;else if(f%5===0)minR=2;else if(Math.random()<.2)minR=1;
  if(minR<0)return null;
  const g=mkGear(Math.floor(Math.random()*3),gearRarity(minR,1.25),L);
  return addGear(g,'trial')||{salvaged:true,r:g.r,s:g.s,gold:gearSalvage(g),g};
}

/* ---- text and art ---- */
const gearName=g=>{const st=gearSet(g);return (st?st.n+' ':'')+GEAR_NAMES[g.s][g.r]};
const gfmt=v=>(Math.round(v*10)/10).toString();
function gearMainTxt(g){const m=gearM(g);return g.s===2?`+${gfmt(m*GEAR_CHARM_MUL)}% damage and HP`:`+${gfmt(m)}% ${GEAR_SLOTS[g.s].main}`}
function gearSubsTxt(g){return GEAR_SUBK.filter(k=>g.x[k]).map(k=>`${GEAR_SUBS[k].n} +${gfmt(gearX(g,k))}%`)}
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
  return `<div class="gcard" data-gid="${g.id}" style="--rc:${RAR[GEAR_RAR[g.r].ri].c}">${gearIc(g)}<div class="gtx"><div class="gx-n">${esc(gearName(g))}${gearU(g)?` <span class="gup">+${gearU(g)}</span>`:''}${g.lk?` ${svgi('lock',12)}`:''}</div><div class="gx-r">${GEAR_RAR[g.r].n} ${GEAR_SLOTS[g.s].n} · iLv ${g.L}</div><div class="gx-m">${gearMainTxt(g)}</div>${gearSubsTxt(g).map(t=>`<div class="gx-s">${t}</div>`).join('')}${gearSet(g)?`<div class="gx-set" style="--sc:${gearSet(g).c}">${esc(gearSet(g).n)} set</div>`:''}${g.p?`<div class="gx-on">Reroll waiting</div>`:''}${h&&!self?`<div class="gx-on">On ${esc(uname(h))}</div>`:''}</div>${btns?`<div class="gx-b">${btns}</div>`:''}</div>`;
}
function gearTotTxt(t){if(!t)return 'No gear yet.';const p=[];if(t.d)p.push(`+${gfmt(t.d)}% damage`);if(t.h)p.push(`+${gfmt(t.h)}% HP`);for(const k of GEAR_SUBK)if(t[k])p.push(`${GEAR_SUBS[k].n} ${gfmt(t[k])}%`);return p.join(' · ')||'No gear yet.'}
function gearSetsTxt(t){return t&&t.sets&&t.sets.length?t.sets.map(o=>`<span class="gset-on" style="--sc:${GEAR_SETS[o.i].c}">${esc(GEAR_SETS[o.i].n)} ${o.n}/3: ${gearSetBonusTxt(GEAR_SETS[o.i],o.n)}</span>`).join(' '):''}

/* ---- the Forge: upgrade an item and reroll its substats (shown in the hero Gear tab and in the Bag) ---- */
let gearForgeId=0;
function gearForgeHTML(g){
  if(!g)return '';
  const u=gearU(g),mx=gearUpMax(g),c=u<mx?gearUpCost(g):0,rc=gearRrCost(g),st=gearSet(g);
  let next='';
  if(u<mx){const n=Object.assign({},g,{u:u+1});next=`<div class="gf-next"><span class="k">At +${u+1}</span>${gearMainTxt(n)}${gearSubsTxt(n).length?' · '+gearSubsTxt(n).join(' · '):''}</div>`}
  const subs=GEAR_SUBK.filter(k=>g.x[k]);
  let rr='';
  if(g.p){const p=g.p;rr=`<div class="gf-rr"><b>New roll:</b> ${GEAR_SUBS[p.o].n} +${gfmt(gearX(g,p.o))}% → <b class="good">${GEAR_SUBS[p.k].n} +${gfmt(p.v*(1+GEAR_UP_X*u))}%</b>
     <div class="acts" style="margin-top:6px"><button class="btn sm pri" id="gfNew">Take the new one</button><button class="btn sm" id="gfOld">Keep ${GEAR_SUBS[p.o].n}</button></div></div>`}
  else if(subs.length)rr=`<div class="gf-subs">${subs.map(k=>`<div class="gf-sub"><span>${GEAR_SUBS[k].n} +${gfmt(gearX(g,k))}%</span><button class="btn sm" data-grr="${k}" ${have('dice')>=rc.dice&&have('gold')>=rc.gold?'':'disabled'}>Reroll</button></div>`).join('')}</div>
     <p class="mute gf-note">A reroll costs ${ic('dice','s')} 1 Stat Die + ${ic('gold','s')} ${fmt(rc.gold)}. You see the new bonus first and choose which one to keep.</p>`;
  else rr=`<p class="mute gf-note">Common gear has no bonus stats to reroll.</p>`;
  return `<div class="gforge" id="gForge"><div class="ph"><h3>Forge</h3><button class="btn sm" id="gfX">Done</button></div>${gearCard(g,'',1)}
   <div class="gf-row"><div><div class="gf-lv">Upgrade <b>+${u}</b> / +${mx}</div><div class="gf-bar"><i style="width:${Math.round(u/mx*100)}%"></i></div></div>
    ${u<mx?`<button class="btn gold" id="gfUp" ${have('gold')>=c?'':'disabled'}>Upgrade ${ic('gold','s')} ${fmt(c)}</button>`:`<span class="good" style="font-weight:800">Fully upgraded</span>`}</div>
   ${next}
   <h4 class="gf-h">Bonus stats</h4>${rr}
   ${st?`<p class="mute gf-note"><b style="color:${st.c}">${esc(st.n)} set:</b> wear 2 pieces for ${gearSetBonusTxt(st,2)}, all 3 for ${gearSetBonusTxt(st,3)}.</p>`:`<p class="mute gf-note">This piece isn't part of a set. Uncommon and better gear found from now on belongs to a set.</p>`}</div>`;
}
function wireGearForge(g,rerender){
  if(!g)return;
  const x=$('#gfX');if(x)x.addEventListener('click',()=>{gearForgeId=0;rerender()});
  const up=$('#gfUp');if(up)up.addEventListener('click',()=>{if(gearUpgrade(g)){sfx('upgrade');syncWearer(g);save();toast(`${esc(gearName(g))} is now +${gearU(g)}`,'good')}else toast('Not enough gold.','bad');rerender()});
  $$('#gForge [data-grr]').forEach(b=>b.addEventListener('click',()=>{if(gearReroll(g,b.dataset.grr)){sfx('roll');save()}else toast('You need 1 Stat Die and enough gold.','bad');rerender()}));
  const nw=$('#gfNew');if(nw)nw.addEventListener('click',()=>{gearRerollPick(g,true);syncWearer(g);save();sfx('lvl');rerender()});
  const od=$('#gfOld');if(od)od.addEventListener('click',()=>{gearRerollPick(g,false);save();rerender()});
}
function syncWearer(g){try{const h=gearHolder(g);if(h&&typeof syncAlly==='function')syncAlly(h)}catch(e){logErr(e,'gear sync')}}

/* ---- hero sheet: Gear tab ---- */
let gearPick=-1;
function gearTabHTML(u){
  const cur=gearOn(u),t=gearTot(u);
  const slots=GEAR_SLOTS.map((sl,s)=>{const g=cur[s];
    return `<div class="gslot"><div class="gsh"><b>${sl.n}</b><span class="mute">${s===2?'damage and HP':sl.main}</span></div>${g?gearCard(g,`<button class="btn sm gold" data-gforge="${g.id}">Forge</button><button class="btn sm" data-gpick="${s}">Change</button><button class="btn sm" data-goff="${s}">Remove</button>`,1):`<div class="gcard none">${gearSlotIc(s)}<div class="gtx"><div class="gx-n mute">Empty</div><div class="gx-r">${S.gear.filter(x=>x.s===s&&gearFree(x)).length} in your bag</div></div><div class="gx-b"><button class="btn sm pri" data-gpick="${s}">Equip</button></div></div>`}</div>`}).join('');
  let pick='';
  if(gearPick>=0){
    const list=S.gear.filter(g=>g.s===gearPick&&gearFree(g)).sort((a,b)=>gearScore(b)-gearScore(a)),c=cur[gearPick],cs=c?gearScore(c):0;
    pick=`<div class="gpick"><div class="ph"><h3>Choose a ${GEAR_SLOTS[gearPick].n.toLowerCase()}</h3><button class="btn sm" id="gpX">Done</button></div>${list.length?`<div class="glist">${list.slice(0,40).map(g=>{const d=gearScore(g)-cs;return gearCard(g,`<span class="gdiff ${d>0?'up':d<0?'dn':''}">${d>0?'▲ better':d<0?'▼ weaker':'same'}</span><button class="btn sm pri" data-gon="${g.id}">Equip</button>`)}).join('')}</div>${list.length>40?`<p class="mute" style="font-size:12px">Showing the best 40 of ${list.length}.</p>`:''}`:`<p class="mute" style="font-size:13px">No spare ${GEAR_SLOTS[gearPick].n.toLowerCase()}s in your bag. Gear drops from stage bosses, sometimes from other enemies, and from the World Boss.</p>`}</div>`;
  }
  const fg=gearForgeId&&S.gear.find(x=>x.id===gearForgeId&&x.on===u.id);if(!fg)gearForgeId=0;
  return `<div class="gsum"><span class="k">Gear bonuses</span><span>${gearTotTxt(t)}</span>${gearSetsTxt(t)?`<div class="gsets">${gearSetsTxt(t)}</div>`:''}</div>${fg?gearForgeHTML(fg):''}<div class="gslots">${slots}</div>${pick}
   <div class="acts"><button class="btn gold" id="gAuto">Auto-equip best</button><button class="btn" id="gOff" ${cur.some(Boolean)?'':'disabled'}>Remove all</button><button class="btn" id="gBag">Gear bag (${S.gear.length}/${GEAR_MAX})</button></div>
   <p class="mute" style="font-size:12px;margin-top:6px">Gear stays in your bag when it isn't worn. Auto-equip only uses spare gear, never gear another hero is wearing. Selling a hero puts its gear back in the bag.</p>`;
}
function wireGearTab(u,done){
  $$('#sheet [data-gpick]').forEach(b=>b.addEventListener('click',()=>{gearPick=+b.dataset.gpick;gearForgeId=0;openUnit(u.id)}));
  $$('#sheet [data-gforge]').forEach(b=>b.addEventListener('click',()=>{gearForgeId=+b.dataset.gforge;gearPick=-1;openUnit(u.id)}));
  if(gearForgeId)wireGearForge(S.gear.find(x=>x.id===gearForgeId),()=>openUnit(u.id));
  $$('#sheet [data-goff]').forEach(b=>b.addEventListener('click',()=>{unequipGear(u,+b.dataset.goff);done('Moved to the gear bag.')}));
  $$('#sheet [data-gon]').forEach(b=>b.addEventListener('click',()=>{const g=S.gear.find(x=>x.id===+b.dataset.gon);if(!g||!gearFree(g))return;equipGear(u,g);gearPick=-1;sfx('lvl');done(`Equipped ${gearName(g)}.`)}));
  const x=$('#gpX');if(x)x.addEventListener('click',()=>{gearPick=-1;openUnit(u.id)});
  $('#gAuto').addEventListener('click',()=>{const n=autoEquip(u);gearPick=-1;if(n)sfx('lvl');done(n?`Equipped the best spare gear in ${n} slot${n>1?'s':''}.`:'Already wearing the best spare gear.')});
  $('#gOff').addEventListener('click',()=>{unequipGear(u);done('All gear moved to the gear bag.')});
  $('#gBag').addEventListener('click',()=>{closeModal();showTab('bag')});
}

/* ---- Bag tab: gear panel ---- */
let gearF={s:-1,arm:false,forge:0,to:0};
/* v3.4.1 Quick Sell: bulk sell by rarity, auto-sell up to Legendary, single sells that don't redraw the list */
const GEAR_SELL_OPTS=()=>GEAR_RAR.map((r,i)=>[i,i===0?'Common only':i===GEAR_RAR.length-1?'Any rarity':r.n+' or lower']);
const GEAR_AUTO_OPTS=()=>[[-1,'Off'],...GEAR_RAR.slice(0,GEAR_AUTO_MAX+1).map((r,i)=>[i,i?r.n+' or lower':'Common only'])];
function gearSellBoxHTML(){
  const r=S.set.gearSellR,slot=gearF.s,list=gearSellable(r,slot),v=list.reduce((a,g)=>a+gearSalvage(g),0),armed=gearF.arm&&list.length>0;
  const hasM=list.some(g=>g.r>=4);
  return `<div class="gsrow"><span class="gsl">Sell spare gear</span><select id="gSellR" aria-label="Rarity of spare gear to sell">${GEAR_SELL_OPTS().map(([i,n])=>`<option value="${i}"${r===i?' selected':''}>${n}</option>`).join('')}</select>
    <button class="btn sm ${armed?'danger':'gold'}" id="gJunk" ${list.length?'':'disabled'}>${armed?`Tap again to sell ${list.length}${hasM?' (incl. Legendary+)':''}`:list.length?`Sell ${list.length} · +${fmt(v)} gold`:'Nothing to sell'}</button>
    <label class="gchk"><input type="checkbox" id="gKeepF" ${S.set.gearKeepF!==false?'checked':''}>Keep forged gear</label></div>
   <div class="gsrow"><span class="gsl">Auto-sell drops</span><select id="gAutoS" aria-label="Auto-sell drops">${GEAR_AUTO_OPTS().map(([v,n])=>`<option value="${v}"${S.set.gearAuto===v?' selected':''}>${n}</option>`).join('')}</select>
    <label class="gchk"><input type="checkbox" id="gKeepUp" ${S.set.gearKeepUp!==false?'checked':''}>Keep drops that upgrade my team</label></div>
   <p class="mute gsnote">Locked and equipped gear is never sold.${slot>=0?` Only ${GEAR_SLOTS[slot].n} gear is counted while that filter is on.`:''} Mythic drops are never auto-sold.</p>`;
}
function gearBagHTML(){
  const list=S.gear.filter(g=>gearF.s<0||g.s===gearF.s).sort((a,b)=>(gearFree(a)-gearFree(b))||(b.r-a.r)||(gearScore(b)-gearScore(a)));
  return `<div class="panel sec" id="gearPanel"><div class="ph"><h3>Gear</h3><span class="mute num" id="gCount">${S.gear.length}/${GEAR_MAX}</span></div>
   <p class="mute" style="font-size:12.5px;margin:0 0 8px">Weapons add damage, armor adds HP and charms add both. Better gear also has bonus stats: ${GEAR_SUBK.map(k=>GEAR_SUBS[k].n).join(', ')}. Equip gear from a hero's Gear tab, or use Auto-equip team.</p>
   <div class="toolbar"><div class="seg" role="tablist">${[[-1,'All'],...GEAR_SLOTS.map((s,i)=>[i,s.n])].map(([v,n])=>`<button data-gf="${v}" aria-selected="${gearF.s===v}">${n}</button>`).join('')}</div>
    <button class="btn sm gold" id="gTeam">Auto-equip team</button></div>
   <div class="gsell" id="gSellBox">${gearSellBoxHTML()}</div>
   ${gearF.forge&&S.gear.find(x=>x.id===gearF.forge)?gearForgeHTML(S.gear.find(x=>x.id===gearF.forge)):''}
   ${list.length?`<div class="glist bag">${list.map(g=>gearCard(g,`<button class="btn sm gold" data-gbf="${g.id}">Forge</button><button class="btn sm" data-glk="${g.id}" aria-label="${g.lk?'Unlock':'Lock'}">${svgi(g.lk?'lock':'unlock',14)}</button>${gearFree(g)&&!g.lk?`<button class="btn sm" data-gsv="${g.id}">Sell +${fmt(gearSalvage(g))}</button>`:''}`)).join('')}</div>`:`<p class="mute" style="font-size:13px">No gear yet. Stage bosses drop gear often, other enemies now and then, and the World Boss gives gear from tier 2.</p>`}</div>`;
}
/* one toast that adds up quick single sells instead of a stack of them */
let gearSoldRun=null;
function gearSoldToast(g,v){
  const live=gearSoldRun&&gearSoldRun.el&&gearSoldRun.el.isConnected&&!gearSoldRun.el.classList.contains('out');
  if(live){gearSoldRun.n++;gearSoldRun.v+=v}else gearSoldRun={n:1,v,el:null};
  const html=gearSoldRun.n>1?`Sold ${gearSoldRun.n} gear for ${ic('gold','s')} ${fmt(gearSoldRun.v)}`:`Sold ${esc(gearName(g))} for ${ic('gold','s')} ${fmt(v)}`;
  if(live)gearSoldRun.el.innerHTML=html;else{toast(html,'gold');const box=$('#toasts');gearSoldRun.el=box?box.lastElementChild:null}
}
function gearSellRefresh(){const b=$('#gSellBox');if(b){b.innerHTML=gearSellBoxHTML();wireGearSell()}const c=$('#gCount');if(c)c.textContent=`${S.gear.length}/${GEAR_MAX}`}
function wireGearSell(){
  const j=$('#gJunk');if(j)j.addEventListener('click',()=>{const list=gearSellable(S.set.gearSellR,gearF.s);if(!list.length)return;
    if(!gearF.arm){gearF.arm=true;gearSellRefresh();clearTimeout(gearF.to);gearF.to=setTimeout(()=>{if(gearF.arm){gearF.arm=false;gearSellRefresh()}},6000);return}
    gearF.arm=false;clearTimeout(gearF.to);const n=list.length,v=gearSell(list);sfx('coin');toast(`Sold ${n} gear for ${ic('gold','s')} ${fmt(v)}`,'gold');
    if(gearF.forge&&!S.gear.some(x=>x.id===gearF.forge))gearF.forge=0;renderBag()});
  $('#gSellR').addEventListener('change',e=>{S.set.gearSellR=+e.target.value;gearF.arm=false;save();gearSellRefresh()});
  $('#gKeepF').addEventListener('change',e=>{S.set.gearKeepF=e.target.checked;gearF.arm=false;save();gearSellRefresh()});
  $('#gAutoS').addEventListener('change',e=>{S.set.gearAuto=+e.target.value;save();const a=S.set.gearAuto;
    if(a>=0){const m=gearSellable(a,-1).length;toast(`Auto-sell is on: ${GEAR_AUTO_OPTS().find(o=>o[0]===a)[1].replace(' only','')} drops turn into gold.${m?` You already have ${m} spare like that: tap Sell to clear ${m>1?'them':'it'}.`:''}`,'good',4500);
      if(m&&S.set.gearSellR!==a){S.set.gearSellR=a;gearF.arm=false;save();gearSellRefresh()}}});
  $('#gKeepUp').addEventListener('change',e=>{S.set.gearKeepUp=e.target.checked;save()});
}
function wireGearBag(){
  const fg=gearF.forge&&S.gear.find(x=>x.id===gearF.forge);if(fg)wireGearForge(fg,()=>{gearF.forge=gearForgeId;renderBag()});
  gearForgeId=fg?fg.id:0;
  $$('#gearPanel [data-gbf]').forEach(b=>b.addEventListener('click',()=>{gearF.forge=+b.dataset.gbf;renderBag();const f=$('#gForge');if(f&&f.scrollIntoView)f.scrollIntoView({block:'nearest'})}));
  $$('#gearPanel [data-gf]').forEach(b=>b.addEventListener('click',()=>{gearF.s=+b.dataset.gf;gearF.arm=false;renderBag()}));
  $$('#gearPanel [data-glk]').forEach(b=>b.addEventListener('click',()=>{const g=S.gear.find(x=>x.id===+b.dataset.glk);if(!g)return;g.lk=g.lk?0:1;save();renderBag()}));
  $$('#gearPanel [data-gsv]').forEach(b=>b.addEventListener('click',()=>{const g=S.gear.find(x=>x.id===+b.dataset.gsv);if(!g||g.lk||!gearFree(g))return;
    const v=gearSell([g]);sfx('coin');gearSoldToast(g,v);
    // remove just this card so the list keeps its scroll position (a full redraw jumped back to the top)
    if(gearF.forge===g.id){gearF.forge=0;renderBag();return}
    const c=b.closest('.gcard');if(c)c.remove();
    if(!S.gear.some(x=>gearF.s<0||x.s===gearF.s))renderBag();else gearSellRefresh()}));
  wireGearSell();
  $('#gTeam').addEventListener('click',()=>{const team=teamUnits().slice().sort((a,b)=>power(b)-power(a));let n=0;for(const u of team){n+=autoEquip(u);syncAlly(u)}save();if(n)sfx('lvl');toast(team.length?(n?`Equipped ${n} piece${n>1?'s':''} of gear on your team.`:'Your team already wears the best spare gear.'):'Add heroes to your team first.',n?'good':'');renderBag()});
}
