/* ===================== PETS (v4.4) =====================
   Pet companions hatched from Pet Eggs. One pet is your companion at a time; it gives the whole team a passive bonus
   in every battle mode that uses teamAuras (campaign, World Boss, Trial Tower, Dungeons, Rift, Arena). Not Tower Defense.
   - Eggs: a free starter egg, stage bosses (10%, final bosses 40%), the daily "finish all four" bonus, and 2 a day for gold.
   - Hatching rolls a rarity (Common 58 / Rare 29 / Epic 11 / Legendary 2) with a pity: 15 eggs without Epic or better
     makes the next one Epic or better. A duplicate levels the pet up (max 10); at max level it turns into a few gems.
   - Training levels a pet up with gold.
   Save: S.items.egg (eggs, like any item) and S.pet = {own:{key:level}, act:key, hatched, pity, day, bought, free}
   (petDefaults() + fixPet() in fix()). Pet keys are stored in saves: PETS and PET_RAR are append-only, never rename a key.
   fixPet keeps pet keys this page doesn't know (a newer version may add pets) and simply ignores them. */
const PET_MAX=10,PET_BUY_DAY=2,PET_PITY=15;
// append-only: index = pet rarity
const PET_RAR=[{n:'Common',c:'#a9b1cc',w:58,dup:10},{n:'Rare',c:'#4aa8ff',w:29,dup:25},{n:'Epic',c:'#b36bff',w:11,dup:60},{n:'Legendary',c:'#ffc23d',w:2,dup:150}];
// bonus kinds = teamAuras keys. u: how the number is shown
const PET_STAT={dmg:{n:'damage',u:'%'},fort:{n:'HP',u:'%'},cr:{n:'crit chance',u:'%'},cdm:{n:'crit damage',u:'x'},haste:{n:'attack speed',u:'%'},regen:{n:'HP regen a second',u:'%'},gold:{n:'gold found',u:'%'},gem:{n:'gems found',u:'%'},boss:{n:'damage to bosses',u:'%'},drop:{n:'item drop chance',u:'%'}};
// append-only. b: {kind:[value at level 1, added per level]}
const PETS=[
 {k:'ember', n:'Ember Pup',        r:0,el:'fire',  sp:'pup',   c:'#ff8a4a',c2:'#ffe0c0',b:{dmg:[3,.6]}},
 {k:'moss',  n:'Mossbun',          r:0,el:'nature',sp:'bun',   c:'#7fd36a',c2:'#efffe4',b:{fort:[4,.8]}},
 {k:'moth',  n:'Glowmoth',         r:0,el:'light', sp:'moth',  c:'#ffe27a',c2:'#fff8dc',b:{gold:[8,1.6]}},
 {k:'newt',  n:'Puddle Newt',      r:0,el:'water', sp:'newt',  c:'#5ac8ff',c2:'#dcf4ff',b:{regen:[.2,.04]}},
 {k:'finch', n:'Sparkfinch',       r:1,el:'storm', sp:'bird',  c:'#ffd23a',c2:'#fff4c4',b:{haste:[3,.5]}},
 {k:'frost', n:'Frostkit',         r:1,el:'water', sp:'cat',   c:'#a8e0ff',c2:'#ffffff',b:{cr:[2,.4]}},
 {k:'shell', n:'Pebbleshell',      r:1,el:'nature',sp:'turtle',c:'#8ab86a',c2:'#e4d4a8',b:{fort:[6,1]}},
 {k:'magpie',n:'Coinbeak',         r:1,el:'shadow',sp:'bird',  c:'#4a4a72',c2:'#ffffff',b:{gold:[12,2.4],drop:[3,.5]}},
 {k:'lynx',  n:'Shade Lynx',       r:2,el:'shadow',sp:'cat',   c:'#8a6ad8',c2:'#e0d4ff',b:{cdm:[.12,.02]}},
 {k:'sprite',n:'Gem Sprite',       r:2,el:'light', sp:'sprite',c:'#7ae0ff',c2:'#ffffff',b:{gem:[8,1.5]}},
 {k:'owl',   n:'Rune Owl',         r:2,el:'storm', sp:'owl',   c:'#b08a5a',c2:'#f4e4c4',b:{dmg:[4,.6],cr:[2,.3]}},
 {k:'wyrm',  n:'Sunwyrm Hatchling',r:3,el:'fire',  sp:'dragon',c:'#ff6a3a',c2:'#ffd27a',b:{dmg:[7,1],fort:[5,.8]}},
 {k:'fox',   n:'Aurora Fox',       r:3,el:'light', sp:'fox',   c:'#ff9ad8',c2:'#c8f0ff',b:{boss:[10,2],haste:[3,.5]}},
 // v6.4 "Wild Friends": five new species
 {k:'hog',   n:'Bramblehog',       r:1,el:'nature',sp:'hog',   c:'#b0805a',c2:'#f6e0c4',b:{regen:[.3,.05]}},
 {k:'otter', n:'Ripple Otter',     r:2,el:'water', sp:'otter', c:'#9a7050',c2:'#f4e2cc',b:{haste:[4,.6],regen:[.2,.04]}},
 {k:'beetle',n:'Bastion Beetle',   r:2,el:'fire',  sp:'beetle',c:'#d8503a',c2:'#ffd27a',b:{fort:[7,1],boss:[6,1]}},
 {k:'whale', n:'Moonwhale Calf',   r:3,el:'water', sp:'whale', c:'#6a8cff',c2:'#e6eeff',b:{fort:[8,1.2],regen:[.4,.06]}},
 {k:'ray',   n:'Storm Ray',        r:3,el:'storm', sp:'ray',   c:'#4656b0',c2:'#8ae6ff',b:{cr:[4,.5],cdm:[.15,.025]}}];
const PETM={};PETS.forEach(p=>{PETM[p.k]=p});

function petDefaults(){return {own:{},act:'',hatched:0,pity:0,day:'',bought:0,free:0}}
function fixPet(s){
  const P=s.pet&&typeof s.pet==='object'&&!Array.isArray(s.pet)?s.pet:petDefaults();
  const n=(v,lo,hi,dv)=>isFinite(+v)?Math.max(lo,Math.min(hi,Math.floor(+v))):dv;
  const own={};if(P.own&&typeof P.own==='object'&&!Array.isArray(P.own))for(const k in P.own)if(/^[a-z0-9_]{1,20}$/.test(k))own[k]=n(P.own[k],1,PET_MAX,1);
  P.own=own;P.act=typeof P.act==='string'&&own[P.act]?P.act:(Object.keys(own).find(k=>PETM[k])||'');
  P.hatched=n(P.hatched,0,1e9,0);P.pity=n(P.pity,0,PET_PITY,0);P.day=typeof P.day==='string'?P.day:'';P.bought=n(P.bought,0,PET_BUY_DAY,0);P.free=P.free?1:0;
  if(s.items&&typeof s.items==='object'){const e=+s.items.egg;s.items.egg=isFinite(e)&&e>0?Math.floor(e):0}
  s.pet=P;
}
const petVal=(p,s,lv)=>{const b=p.b[s];return +(b[0]+b[1]*(lv-1)).toFixed(3)};
function petBonus(k,lv){const p=PETM[k],o={};if(!p)return o;for(const s in p.b)o[s]=petVal(p,s,lv);return o}
function petActive(){const P=typeof S!=='undefined'&&S?S.pet:null;if(!P||!P.own||!PETM[P.act]||!P.own[P.act])return null;return {p:PETM[P.act],lv:P.own[P.act]}}
function petFmt(s,v){const t=PET_STAT[s];return t.u==='x'?`+${v.toFixed(2)}x ${t.n}`:`+${+v.toFixed(v<1?2:1)}% ${t.n}`}
function petDesc(k,lv){const b=petBonus(k,lv);return Object.keys(b).map(s=>petFmt(s,b[s])).join(', ')}
// called from teamAuras: the companion's bonus joins the team's auras
function petAuras(a){try{const A=petActive();if(!A)return;const b=petBonus(A.p.k,A.lv);for(const s in b)if(s in a)a[s]+=b[s]}catch(e){logErr(e,'pet aura')}}
// the running battle picks up a new companion or level at once
function petLive(prev){
  const now=petActive(),sub=prev?petBonus(prev.k,prev.lv):{},add=now?petBonus(now.p.k,now.lv):{};
  for(const bt of [typeof B!=='undefined'?B:null,typeof campB!=='undefined'?campB:null]){if(!bt||!bt.au||bt.ar)continue;
    for(const s in sub)if(s in bt.au)bt.au[s]-=sub[s];for(const s in add)if(s in bt.au)bt.au[s]+=add[s];
    if(bt===B)for(const a of bt.al){const u=getU(a.uid);if(u)try{refreshAlly(a,u)}catch(e){logErr(e,'pet live')}}}
  teamDirty=true;
}
const petPrev=()=>{const A=petActive();return A?{k:A.p.k,lv:A.lv}:null};
function petState(){const P=S.pet,t=today();if(P.day!==t){P.day=t;P.bought=0;mark()}return P}
function petEggCost(){let g=3000;try{g=expGoldPerHour()}catch(e){logErr(e,'pet egg cost')}return Math.max(2000,Math.round(g*1.2/100)*100)}
function petTrainCost(k){const p=PETM[k],lv=S.pet.own[k]||1;let g=3000;try{g=expGoldPerHour()}catch(e){logErr(e,'pet train cost')}return Math.max(1000,Math.round(g*(.4+.3*p.r)*lv/100)*100)}
function petRoll(){
  const P=S.pet;let r=pickW(PET_RAR.map(x=>x.w));
  if(P.pity+1>=PET_PITY&&r<2)r=Math.random()<.85?2:3;
  P.pity=r>=2?0:P.pity+1;
  const pool=PETS.filter(p=>p.r===r);return pool[Math.floor(Math.random()*pool.length)];
}
// hatch one egg: {p, lv, isNew, gems}
function petHatchOne(){
  const P=S.pet;if(!spend('egg',1))return null;
  const p=petRoll(),had=P.own[p.k]||0,prev=petPrev();let res;
  if(!had){P.own[p.k]=1;res={p,lv:1,isNew:true,gems:0};if(!P.act||!P.own[P.act])P.act=p.k}
  else if(had<PET_MAX){P.own[p.k]=had+1;res={p,lv:had+1,isNew:false,gems:0};if(had+1>=PET_MAX)S.st.petMax=1}
  else{const g=PET_RAR[p.r].dup;S.gems+=g;res={p,lv:had,isNew:false,gems:g}}
  P.hatched++;track('petsHatched',1);badgeDirty=true;
  petLive(prev);
  return res;
}
function petResHTML(x){return `<div class="petres r${x.p.r}"><img src="${petURI(x.p.k)}" alt=""><div style="min-width:0"><b>${esc(x.p.n)}</b> <span class="petrr" style="color:${PET_RAR[x.p.r].c}">${PET_RAR[x.p.r].n}</span><div class="mute" style="font-size:12px">${x.isNew?'New pet!':x.gems?`Already level ${PET_MAX}: +${x.gems} gems`:`Level up! Now level ${x.lv}`}</div></div></div>`}
let petBusy=false;
function petHatch(){
  if(petBusy||have('egg')<1)return;
  try{stop3D()}catch(e){}
  const x=petHatchOne();if(!x)return;save();petButton();
  const quick=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R=PET_RAR[x.p.r],in3d=x.p.r>=1&&!quick&&pet3dOn();
  if(in3d)loadThree().catch(()=>{});// fetch it while the egg wobbles
  const result=()=>{if(!$('#petHatch'))return;petBusy=false;sfx(x.p.r>=2?'win':'coin');
    $('#petHatch').innerHTML=`<div class="pethx r${x.p.r}" style="--pc:${R.c}"><div class="petburst"></div>${in3d?`<div class="petden big" id="petHx" data-mode="2d"><img class="petbig" src="${petURI(x.p.k)}" alt=""></div>`:`<img class="petbig" src="${petURI(x.p.k)}" alt="">`}</div>
     <div class="eyebrow" style="color:${R.c}">${R.n} pet${x.isNew?' · new!':''}</div><h2 style="margin:2px 0 4px">${esc(x.p.n)}</h2>
     <p class="mute" style="margin:0 0 4px">${x.isNew?'Joins your pets.':x.gems?`You already have it at level ${PET_MAX}, so it turned into ${x.gems} gems.`:`A second copy: ${esc(x.p.n)} grows to level ${x.lv}!`}</p>
     <p style="margin:0"><b>${esc(petDesc(x.p.k,S.pet.own[x.p.k]||1))}</b>${S.pet.act===x.p.k?' <span class="petact">Companion</span>':''}</p>
     <div class="acts">${have('egg')>0?`<button class="btn gold" id="petAgain">Hatch another (${fmt(have('egg'))})</button>`:''}${S.pet.act!==x.p.k?`<button class="btn" id="petUse">Make companion</button>`:''}<button class="btn" id="petBack">Pets</button></div>`;
    const a=$('#petAgain');if(a)a.addEventListener('click',petHatch);
    const u=$('#petUse');if(u)u.addEventListener('click',()=>{petSet(x.p.k);openPets()});
    $('#petBack').addEventListener('click',()=>openPets());
    if(in3d)try{petDenStart($('#petHx'),x.p,{intro:true})}catch(e){logErr(e,'pet hatch 3D')}};
  petBusy=true;
  openModal(`<div id="petHatch" class="pethatch"><div class="pethx"><img class="petegg" src="${itemURI('egg')}" alt="Pet Egg"></div><h2 style="margin:6px 0 2px">Hatching…</h2><p class="mute" style="margin:0">Tap to skip</p></div>`,'r6');
  const box=$('#petHatch');let done=false;const fin=()=>{if(done)return;done=true;result()};
  box.addEventListener('click',fin,{once:true});
  if(quick)fin();
  else{sfx('click');setTimeout(()=>{const e=$('#petHatch .petegg');if(e&&!done)e.classList.add('crack')},700);setTimeout(fin,1500)}
  // never leave the hatch screen stuck
  setTimeout(()=>{petBusy=false},2500);
}
function petHatchAll(){
  if(petBusy)return;const n=Math.min(10,have('egg'));if(n<1)return;try{stop3D()}catch(e){}
  const out=[];for(let i=0;i<n;i++){const x=petHatchOne();if(x)out.push(x)}
  save();petButton();sfx(out.some(x=>x.p.r>=2)?'win':'coin');
  openModal(`<div class="ph"><div><div class="eyebrow">Pets</div><h2 style="margin:2px 0">Hatched ${out.length} eggs</h2></div></div>
   <div class="petress">${out.map(petResHTML).join('')}</div>
   <div class="acts">${have('egg')>0?`<button class="btn gold" id="petAll2">Hatch ${Math.min(10,have('egg'))} more</button>`:''}<button class="btn" id="petBack">Pets</button></div>`,'r6');
  const a=$('#petAll2');if(a)a.addEventListener('click',petHatchAll);$('#petBack').addEventListener('click',()=>openPets());
}
function petSet(k){const P=S.pet;if(!P.own[k]||!PETM[k]||P.act===k)return;const prev=petPrev();P.act=k;petLive(prev);save();sfx('click');toast(`${esc(PETM[k].n)} is your companion: ${esc(petDesc(k,P.own[k]))}`,'good',3000);petField()}
function petTrain(k){const P=S.pet,lv=P.own[k];if(!lv||lv>=PET_MAX)return;const c=petTrainCost(k);
  if(!spend('gold',c))return toast(`You need ${fmt(c)} gold.`,'bad');
  const prev=petPrev();P.own[k]=lv+1;if(lv+1>=PET_MAX)S.st.petMax=1;badgeDirty=true;if(P.act===k)petLive(prev);save();sfx('coin');
  toast(`${esc(PETM[k].n)} reached level ${lv+1}`,'gold');openPets()}
function petBuy(){const P=petState(),c=petEggCost();if(P.bought>=PET_BUY_DAY)return;if(!spend('gold',c))return toast(`You need ${fmt(c)} gold.`,'bad');P.bought++;grant({egg:1});save();sfx('coin');petButton();openPets()}
function petButton(){try{const b=$('#ptBtn');if(!b||!S.pet)return;const n=b.querySelector('.dgn'),e=have('egg')+(S.pet.free?0:1);const txt=!S.st.petSeen?'NEW':e>0?String(e):'';if(n){n.textContent=txt;n.hidden=!txt}}catch(e){logErr(e,'pet button')}}
// the companion follows the team in battle (bottom-left corner of the field)
function petField(){try{const f=$('#field');if(!f)return;let el=$('#petf');const A=petActive();
  if(!A||!B){if(el)el.remove();return}
  if(!el){el=document.createElement('button');el.id='petf';el.className='petf';el.type='button';el.addEventListener('click',()=>openPets());f.appendChild(el)}
  if(el.dataset.k!==A.p.k+A.lv){el.dataset.k=A.p.k+A.lv;el.className='petf r'+A.p.r;el.title=`${A.p.n} (level ${A.lv}): ${petDesc(A.p.k,A.lv)}${PET_TRICK[A.p.k]?'. Trick: '+petTrickDesc(A.p.k,A.lv):''}`;el.setAttribute('aria-label',`Companion ${A.p.n}`);el.innerHTML=`<img src="${petURI(A.p.k)}" alt=""><span>Lv ${A.lv}</span>`}
}catch(e){logErr(e,'pet field')}}
function petChip(){const A=petActive();return A?`<span class="synchip petchip" title="${esc(A.p.n)}: ${esc(petDesc(A.p.k,A.lv))}${PET_TRICK[A.p.k]?esc('. Trick: '+petTrickDesc(A.p.k,A.lv)):''}"><img src="${petURI(A.p.k)}" alt="">${esc(A.p.n)}: ${esc(petDesc(A.p.k,A.lv))}</span>`:''}

function openPets(){
  try{stop3D()}catch(e){}
  const P=petState();
  if(!P.free){P.free=1;grant({egg:1});save();setTimeout(()=>toast(`${ic('egg','s')} A free Pet Egg to start your collection!`,'gold',3200),50)}
  if(!S.st.petSeen){S.st.petSeen=1;mark()}
  petButton();
  const eggs=have('egg'),A=petActive(),cost=petEggCost(),left=PET_BUY_DAY-P.bought,found=PETS.filter(p=>P.own[p.k]).length;
  const cur=A?`<div class="petcur r${A.p.r}" style="--pc:${PET_RAR[A.p.r].c}"><div class="petden" id="petDen" data-mode="2d" title="Tap to make ${esc(A.p.n)} hop"><img src="${petURI(A.p.k)}" alt=""></div><div style="min-width:0;flex:1"><div class="eyebrow" style="color:${PET_RAR[A.p.r].c}">Companion · ${PET_RAR[A.p.r].n}</div><b class="petnm">${esc(A.p.n)}</b> <span class="mute num">Lv ${A.lv}/${PET_MAX}</span><div class="petbn">${esc(petDesc(A.p.k,A.lv))}</div>${petTrickLine(A.p.k,A.lv)}<div class="mute" style="font-size:12px">For the whole team in every battle except Tower Defense.</div><div class="petdb"><button class="btn sm" id="petCheer">Cheer</button><button class="btn sm" id="petMode"></button></div></div></div>`
    :`<div class="petcur"><div class="mute">No companion yet. Hatch an egg to get your first pet.</div></div>`;
  const cards=PETS.map(p=>{const lv=P.own[p.k],R=PET_RAR[p.r];
    if(!lv)return `<div class="petc lockd r${p.r}"><img src="${petURI(p.k)}" alt=""><div class="pnm">???</div><div class="prr" style="color:${R.c}">${R.n}</div><div class="pbn mute">${esc(Object.keys(p.b).map(s=>PET_STAT[s].n).join(', '))}</div>${PET_TRICK[p.k]?`<div class="ptk mute">Trick: ${esc(PET_TRICK[p.k].n)}</div>`:''}</div>`;
    const on=P.act===p.k,mx=lv>=PET_MAX;
    return `<div class="petc r${p.r}${on?' on':''}" style="--pc:${R.c}"><img src="${petURI(p.k)}" alt=""><div class="pnm">${esc(p.n)}</div><div class="prr"><span style="color:${R.c}">${R.n}</span> · <span class="num">Lv ${lv}${mx?' (max)':''}</span></div><div class="petlv"><i style="width:${lv/PET_MAX*100}%"></i></div><div class="pbn">${esc(petDesc(p.k,lv))}</div>${petTrickLine(p.k,lv)}
     <div class="pbt">${on?'<span class="petact">Companion</span>':`<button class="btn sm" data-pact="${p.k}">Make companion</button>`}${mx?'':`<button class="btn sm" data-ptr="${p.k}" title="Train to level ${lv+1}">Train ${ic('gold','s')}${fmt(petTrainCost(p.k))}</button>`}</div></div>`}).join('');
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow" style="color:#ffb3d9">Pets &amp; companions</div><h2 style="margin:2px 0">Pets</h2></div><button class="btn sm" id="mClose">Close</button></div>
   ${cur}
   <div class="petegs"><img src="${itemURI('egg')}" alt=""><div style="min-width:0;flex:1"><b>Pet Eggs: <span class="num">${fmt(eggs)}</span></b><div class="mute" style="font-size:12px">From stage bosses, the daily quest bonus, and the egg seller below. A copy of a pet you have levels it up.</div></div>
    <div class="petebt"><button class="btn gold" id="petH" ${eggs?'':'disabled'}>Hatch</button>${eggs>1?`<button class="btn" id="petHA">Hatch ${Math.min(10,eggs)}</button>`:''}</div></div>
   <div class="petbuy"><span>Egg seller: <b>1 egg</b> for ${ic('gold','s')}<b class="num">${fmt(cost)}</b> gold</span><span class="mute num" style="font-size:12px">${left}/${PET_BUY_DAY} left today</span><button class="btn sm" id="petB" ${left>0&&S.gold>=cost?'':'disabled'}>Buy</button></div>
   <div class="ph" style="margin-top:12px"><h3>Collection</h3><span class="mute num" style="font-size:12px">${found} / ${PETS.length} found</span></div>
   <div class="petgrid">${cards}</div>
   <p class="mute" style="font-size:12px;margin:8px 0 0">Hatch odds: ${PET_RAR.map(r=>`${r.n} ${r.w}%`).join(', ')}. ${PET_PITY} eggs in a row without an Epic or better make the next one Epic or better${P.pity?` (${PET_PITY-P.pity} to go)`:''}.</p>
   <div class="acts"><button class="btn" id="mClose2">Close</button></div>`,'r6','wide');
  $('#mClose').addEventListener('click',closeModal);$('#mClose2').addEventListener('click',closeModal);
  $('#petH').addEventListener('click',petHatch);if($('#petHA'))$('#petHA').addEventListener('click',petHatchAll);
  $('#petB').addEventListener('click',petBuy);
  $$('#sheet [data-pact]').forEach(b=>b.addEventListener('click',()=>{petSet(b.dataset.pact);openPets()}));
  $$('#sheet [data-ptr]').forEach(b=>b.addEventListener('click',()=>petTrain(b.dataset.ptr)));
  if(A)try{petDenWire(A)}catch(e){logErr(e,'pet den')}
}

/* ---- art: procedural chibi pets (64x64) ---- */
function petURI(k){const kk='pet'+k;return _art[kk]||(_art[kk]=uri(petSVG(k)))}
function petSVG(k){
  const p=PETM[k]||PETS[0],I='#1d1626',c=p.c,c2=p.c2,dc=dk(c,.28),R=PET_RAR[p.r].c,sp=p.sp;
  const d=[sp==='fox'?VG('pb','#ffb0e0','#8ad8ff'):VG('pb',lt(c,.2),dk(c,.12)),RG('gl',[[0,R,.55],[1,R,0]])];
  if(sp==='sprite')d.push(LG('cr','#ffffff','#7ae0ff',true));
  const st=`stroke="${I}" stroke-width="1.5" stroke-linejoin="round"`;
  let back='',body='',head='',front='';
  const eyes=(y,sz)=>{sz=sz||1;return `<ellipse cx="26.5" cy="${y}" rx="${2.7*sz}" ry="${3.3*sz}" fill="${I}"/><ellipse cx="37.5" cy="${y}" rx="${2.7*sz}" ry="${3.3*sz}" fill="${I}"/><circle cx="${27.4}" cy="${y-1.3}" r="${1.1*sz}" fill="#fff"/><circle cx="${38.4}" cy="${y-1.3}" r="${1.1*sz}" fill="#fff"/>`};
  const blush=y=>`<ellipse cx="22.5" cy="${y}" rx="2.5" ry="1.4" fill="#ff7aa0" opacity=".55"/><ellipse cx="41.5" cy="${y}" rx="2.5" ry="1.4" fill="#ff7aa0" opacity=".55"/>`;
  const smile=y=>`<path d="M29.5 ${y} Q32 ${y+2.4} 34.5 ${y}" stroke="${I}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  const feet=`<ellipse cx="25" cy="56.5" rx="4.4" ry="2.6" fill="${dc}" ${st}/><ellipse cx="39" cy="56.5" rx="4.4" ry="2.6" fill="${dc}" ${st}/>`;
  const stdBody=`<ellipse cx="32" cy="46" rx="14" ry="11" fill="url(#pb)" ${st}/><ellipse cx="32" cy="49" rx="8" ry="6" fill="${c2}" opacity=".9"/>`;
  const stdHead=(r)=>`<circle cx="32" cy="28" r="${r||14}" fill="url(#pb)" ${st}/>`;
  const face=(y)=>eyes(y||29)+blush((y||29)+4.5)+smile((y||29)+4.2);
  switch(sp){
    case'pup':
      back=`<path d="M44 47 Q55 43 53 32" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M44 47 Q55 43 53 32" stroke="${I}" stroke-width="1" fill="none" opacity=".4"/>`;
      body=stdBody+feet;head=stdHead();
      front=`<ellipse cx="18.5" cy="28" rx="4.6" ry="9" transform="rotate(18 18.5 28)" fill="${dc}" ${st}/><ellipse cx="45.5" cy="28" rx="4.6" ry="9" transform="rotate(-18 45.5 28)" fill="${dc}" ${st}/>`+face()+`<ellipse cx="32" cy="32.2" rx="2" ry="1.4" fill="${I}"/>`
        +`<path d="M32 9 Q37 13 35 17 Q39 15 37.5 20 H26.5 Q25 15 29 16.5 Q27 12 32 9Z" fill="#ffb53a" stroke="${I}" stroke-width="1.2"/><path d="M32 13 Q34 16 32.5 19 H30 Q30 16 32 13Z" fill="#fff1a8"/>`;break;
    case'bun':
      back=`<ellipse cx="25" cy="13" rx="4.6" ry="11" transform="rotate(-12 25 13)" fill="url(#pb)" ${st}/><ellipse cx="25" cy="14" rx="2.2" ry="7.5" transform="rotate(-12 25 14)" fill="${c2}"/><ellipse cx="39" cy="13" rx="4.6" ry="11" transform="rotate(12 39 13)" fill="url(#pb)" ${st}/><ellipse cx="39" cy="14" rx="2.2" ry="7.5" transform="rotate(12 39 14)" fill="${c2}"/><circle cx="46" cy="50" r="4.5" fill="#fff" ${st}/>`;
      body=stdBody+feet;head=stdHead();front=face()+`<path d="M30.5 31.6 L33.5 31.6 L32 33.2Z" fill="#ff7aa0"/><path d="M21 18 q3 -3 6 0" stroke="#4aa83a" stroke-width="2" fill="none"/><circle cx="24" cy="17" r="2" fill="#ff9ad0"/>`;break;
    case'moth':
      back=`<ellipse cx="16" cy="36" rx="13" ry="11" transform="rotate(-28 16 36)" fill="url(#pb)" ${st}/><ellipse cx="48" cy="36" rx="13" ry="11" transform="rotate(28 48 36)" fill="url(#pb)" ${st}/><circle cx="14" cy="35" r="3.6" fill="${c2}"/><circle cx="50" cy="35" r="3.6" fill="${c2}"/><circle cx="14" cy="35" r="1.6" fill="${dc}"/><circle cx="50" cy="35" r="1.6" fill="${dc}"/><ellipse cx="18" cy="49" rx="7" ry="5" transform="rotate(20 18 49)" fill="${dc}" ${st}/><ellipse cx="46" cy="49" rx="7" ry="5" transform="rotate(-20 46 49)" fill="${dc}" ${st}/>`
        +`<circle cx="32" cy="36" r="24" fill="url(#gl)" opacity=".5"/>`;
      body=`<ellipse cx="32" cy="46" rx="9" ry="11" fill="${c2}" ${st}/><path d="M24 45 H40 M25 50 H39" stroke="${dc}" stroke-width="1.2"/>`;head=stdHead(12.5);
      front=`<path d="M28 17 Q24 8 19 7" stroke="${I}" stroke-width="1.5" fill="none"/><path d="M36 17 Q40 8 45 7" stroke="${I}" stroke-width="1.5" fill="none"/><circle cx="19" cy="7" r="2.4" fill="${c2}" ${st}/><circle cx="45" cy="7" r="2.4" fill="${c2}" ${st}/>`+face(29);break;
    case'newt':
      back=`<path d="M42 50 Q56 54 58 44 Q60 38 55 38" stroke="${c}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
      body=`<ellipse cx="32" cy="47" rx="15" ry="10" fill="url(#pb)" ${st}/><ellipse cx="32" cy="50" rx="9" ry="5" fill="${c2}"/>`+feet;
      head=`<path d="M15 24 l-6 -4 l3 7 l-5 1 l7 3Z M49 24 l6 -4 l-3 7 l5 1 l-7 3Z" fill="#ff8ab8" ${st}/><ellipse cx="32" cy="29" rx="17" ry="12.5" fill="url(#pb)" ${st}/>`;
      front=face(28)+`<circle cx="24" cy="40" r="1.6" fill="${c2}"/><circle cx="41" cy="42" r="1.3" fill="${c2}"/>`;break;
    case'bird':{const bk=k==='magpie'?'#ffd24a':'#ff9a2a';
      back=`<path d="M44 50 L56 54 L52 46Z" fill="${dc}" ${st}/>`;
      body=`<ellipse cx="32" cy="44" rx="15" ry="13" fill="url(#pb)" ${st}/><ellipse cx="32" cy="48" rx="9" ry="7.5" fill="${c2}"/><ellipse cx="17.5" cy="43" rx="5" ry="8.5" transform="rotate(20 17.5 43)" fill="${dc}" ${st}/><ellipse cx="46.5" cy="43" rx="5" ry="8.5" transform="rotate(-20 46.5 43)" fill="${dc}" ${st}/><path d="M26 56.5 v3 M24 59.5 h4 M38 56.5 v3 M36 59.5 h4" stroke="${bk}" stroke-width="2" stroke-linecap="round"/>`;
      head=stdHead(13);
      front=`<path d="M30 15 Q28 8 32 6 Q31 11 33 14 Q35 8 39 9 Q35 12 34.5 15.5Z" fill="${dc}" ${st}/>`+eyes(27)+blush(32)+`<path d="M28.5 31 L35.5 31 L32 35.5Z" fill="${bk}" ${st}/>`
        +(k==='magpie'?`<circle cx="49" cy="20" r="4.5" fill="#ffd24a" ${st}/><path d="M49 17.5 v5" stroke="#a8761a" stroke-width="1.3"/>`:`<path d="M49 12 l-3 6 h3.5 l-2.5 6" stroke="#ffe24a" stroke-width="2" fill="none" stroke-linejoin="round"/>`);break}
    case'cat':{const lx=k==='lynx';
      back=`<path d="M44 50 Q58 50 56 36 Q55 30 51 31" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M44 50 Q58 50 56 36 Q55 30 51 31" stroke="${I}" stroke-width="1" fill="none" opacity=".35"/>`;
      body=stdBody+feet;
      head=`<path d="M19 22 L19.5 8 L29 16Z" fill="url(#pb)" ${st}/><path d="M45 22 L44.5 8 L35 16Z" fill="url(#pb)" ${st}/><path d="M21 18 L21.4 12 L26 15.5Z M43 18 L42.6 12 L38 15.5Z" fill="${c2}"/>`+(lx?`<path d="M19.5 8 L18 2 M44.5 8 L46 2" stroke="${I}" stroke-width="2" stroke-linecap="round"/>`:'')+stdHead();
      front=face()+`<path d="M30.8 31.4 L33.2 31.4 L32 32.8Z" fill="#ff7aa0"/><path d="M17 31 L24 32 M17 35 L24 34 M47 31 L40 32 M47 35 L40 34" stroke="${I}" stroke-width=".9" opacity=".6"/>`
        +(lx?`<path d="M32 15 L30 19 M27 16 L26.5 19.5 M37 16 L37.5 19.5" stroke="${dc}" stroke-width="1.6" stroke-linecap="round"/>`:`<path d="M48 14 l1.5 3 3 1.5 -3 1.5 -1.5 3 -1.5 -3 -3 -1.5 3 -1.5Z" fill="#fff" stroke="#7ac8f0" stroke-width=".8"/>`);break}
    case'turtle':
      back=`<path d="M46 50 L53 52 L47 54Z" fill="${c2}" ${st}/>`;
      body=`<ellipse cx="23" cy="56" rx="4.6" ry="2.8" fill="${c2}" ${st}/><ellipse cx="41" cy="56" rx="4.6" ry="2.8" fill="${c2}" ${st}/><path d="M13 52 Q13 34 32 33 Q51 34 51 52Z" fill="url(#pb)" ${st}/><path d="M32 36 L25 41 L27 49 L37 49 L39 41Z M25 41 L17 44 M39 41 L47 44 M27 49 L22 52 M37 49 L42 52 M32 36 V33.5" stroke="${dc}" stroke-width="1.3" fill="${lt(c,.18)}"/><path d="M13 52 H51" stroke="${I}" stroke-width="1.5"/>`;
      head=`<circle cx="32" cy="24" r="12" fill="${c2}" ${st}/>`;front=eyes(24)+blush(28.5)+smile(28.2)+`<path d="M26 13 q2 -5 6 -3 q4 -3 6 2" stroke="#6a9a4a" stroke-width="2" fill="none" stroke-linecap="round"/>`;break;
    case'sprite':
      back=`<circle cx="32" cy="34" r="27" fill="url(#gl)" opacity=".7"/><ellipse cx="17" cy="36" rx="10" ry="6" transform="rotate(-30 17 36)" fill="#ffffff" opacity=".55" ${st}/><ellipse cx="47" cy="36" rx="10" ry="6" transform="rotate(30 47 36)" fill="#ffffff" opacity=".55" ${st}/>`;
      body=`<path d="M32 36 L43 46 L32 61 L21 46Z" fill="url(#cr)" ${st}/><path d="M21 46 H43 M32 36 L28 46 L32 61 L36 46Z" stroke="${dk(c,.3)}" stroke-width="1" fill="none"/>`;
      head=stdHead(12.5);
      front=`<path d="M32 4 L36 11 L32 18 L28 11Z" fill="url(#cr)" ${st}/><circle cx="12" cy="18" r="1.6" fill="#fff"/><circle cx="53" cy="52" r="1.4" fill="#fff"/>`+face(29);break;
    case'owl':
      back=`<path d="M42 52 L48 58 L38 56Z" fill="${dc}" ${st}/>`;
      body=`<ellipse cx="32" cy="44" rx="16" ry="14" fill="url(#pb)" ${st}/><ellipse cx="32" cy="48" rx="9.5" ry="8.5" fill="${c2}"/><path d="M27 45 q1.5 1.5 3 0 M34 45 q1.5 1.5 3 0 M30 50 q1.5 1.5 3 0" stroke="${dc}" stroke-width="1.1" fill="none"/><ellipse cx="17" cy="45" rx="4.6" ry="9" fill="${dc}" ${st}/><ellipse cx="47" cy="45" rx="4.6" ry="9" fill="${dc}" ${st}/>`+feet.replace(new RegExp(dc,'g'),'#ffb53a');
      head=`<path d="M19 19 L17 7 L27 15Z M45 19 L47 7 L37 15Z" fill="${dc}" ${st}/>`+stdHead(15);
      front=`<circle cx="26" cy="28" r="6.2" fill="${c2}" ${st}/><circle cx="38" cy="28" r="6.2" fill="${c2}" ${st}/>`+eyes(28,1.05)+`<path d="M30 32 L34 32 L32 36Z" fill="#ffb53a" ${st}/><path d="M32 13 l1.2 2.4 2.6.4-1.9 1.8.5 2.6L32 19l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4Z" fill="#8affe0" stroke="${I}" stroke-width=".7"/>`;break;
    case'dragon':
      back=`<path d="M20 40 L5 24 L9 36 L2 35 L9 44 L4 46 L18 49Z" fill="${dc}" ${st}/><path d="M44 40 L59 24 L55 36 L62 35 L55 44 L60 46 L46 49Z" fill="${dc}" ${st}/><path d="M42 52 Q54 56 56 48 L60 46 L57 52 Q52 60 40 56" fill="url(#pb)" ${st}/>`
        +`<circle cx="32" cy="34" r="29" fill="url(#gl)" opacity=".55"/>`;
      body=`<ellipse cx="32" cy="46" rx="14" ry="11" fill="url(#pb)" ${st}/><ellipse cx="32" cy="49" rx="8" ry="6.5" fill="${c2}"/><path d="M26 46 H38 M25.5 50 H38.5 M27 54 H37" stroke="${dk(c2,.25)}" stroke-width="1"/>`+feet;
      head=`<path d="M22 18 Q16 10 17 4 Q21 10 26 14Z M42 18 Q48 10 47 4 Q43 10 38 14Z" fill="${c2}" ${st}/>`+stdHead();
      front=face()+`<circle cx="29.5" cy="33" r=".8" fill="${I}"/><circle cx="34.5" cy="33" r=".8" fill="${I}"/><path d="M28 15 l4 -4 l4 4" stroke="${c2}" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`;break;
    case'fox':
      back=`<path d="M42 52 Q62 50 60 30 Q58 20 52 22 Q56 34 44 42Z" fill="url(#pb)" ${st}/><path d="M60 30 Q58 20 52 22 Q55 26 55 31Z" fill="#fff"/>`
        +`<circle cx="32" cy="34" r="29" fill="url(#gl)" opacity=".55"/>`;
      body=stdBody+feet;
      head=`<path d="M18 24 L15 4 L30 15Z" fill="url(#pb)" ${st}/><path d="M46 24 L49 4 L34 15Z" fill="url(#pb)" ${st}/><path d="M19 19 L17.5 9 L26 15Z M45 19 L46.5 9 L38 15Z" fill="#fff4fb"/>`+stdHead();
      front=`<path d="M22 32 Q32 42 42 32 Q38 38 32 38.5 Q26 38 22 32Z" fill="#fff"/>`+face(28)+`<ellipse cx="32" cy="32" rx="1.8" ry="1.3" fill="${I}"/>`;break;
    case'hog':{// v6.4 a round hedgehog with a ring of spines and a berry
      const sp2=[];for(let i=0;i<=16;i++){const a=Math.PI*(1.06+i/16*.88),r1=i%2?16:23;sp2.push(`${(32+Math.cos(a)*r1*1.12).toFixed(1)} ${(40+Math.sin(a)*r1).toFixed(1)}`)}
      back=`<path d="M${sp2.join(' L')} L51 50 L13 50Z" fill="${dc}" ${st}/><path d="M18 30 L22 26 M42 26 L46 30 M30 20 L32 16 L34 20" stroke="${lt(c,.25)}" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="45" cy="21" r="3" fill="#d83a5a" ${st}/><circle cx="44" cy="20" r=".9" fill="#fff"/><path d="M45 18 q1 -2 3 -2" stroke="#4aa83a" stroke-width="1.4" fill="none"/>`;
      body=stdBody+feet;head=`<ellipse cx="32" cy="31" rx="12.5" ry="11.5" fill="${c2}" ${st}/>`;
      front=face(30)+`<ellipse cx="32" cy="33.6" rx="2.2" ry="1.6" fill="${I}"/>`;break}
    case'otter':
      back=`<path d="M43 52 Q58 56 60 46 Q61 40 56 41 Q55 48 44 46Z" fill="${dc}" ${st}/>`;
      body=`<ellipse cx="32" cy="46" rx="13" ry="12" fill="url(#pb)" ${st}/><ellipse cx="32" cy="48" rx="8" ry="7.5" fill="${c2}"/>`+feet;
      head=`<circle cx="20.5" cy="18.5" r="3.6" fill="${dc}" ${st}/><circle cx="43.5" cy="18.5" r="3.6" fill="${dc}" ${st}/>`+stdHead(13.5);
      front=`<ellipse cx="32" cy="33" rx="7.5" ry="5" fill="${c2}"/>`+eyes(27)+blush(31.5)+`<ellipse cx="32" cy="31" rx="2.2" ry="1.5" fill="${I}"/><path d="M29.5 34 Q32 36 34.5 34" stroke="${I}" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M17 32 L24 33 M17 35.5 L24 34.5 M47 32 L40 33 M47 35.5 L40 34.5" stroke="${I}" stroke-width=".9" opacity=".55"/>`
        +`<path d="M26 44 Q32 38 38 44 Q32 47 26 44Z" fill="#ffd8e8" ${st}/><path d="M29 43.5 L30 41.5 M32 43 V40.5 M35 43.5 L34 41.5" stroke="#d88aa8" stroke-width=".9"/><ellipse cx="25" cy="45" rx="3" ry="2.4" fill="${dc}" ${st}/><ellipse cx="39" cy="45" rx="3" ry="2.4" fill="${dc}" ${st}/>`;break;
    case'beetle':
      back=`<path d="M16 41 L9 37 M15 47 L8 48 M17 53 L11 58 M48 41 L55 37 M49 47 L56 48 M47 53 L53 58" stroke="${I}" stroke-width="2.2" stroke-linecap="round"/>`;
      body=`<ellipse cx="32" cy="45" rx="16.5" ry="13.5" fill="url(#pb)" ${st}/><path d="M32 32 V58.5" stroke="${I}" stroke-width="1.4"/><ellipse cx="25" cy="41" rx="3" ry="2.4" fill="${c2}"/><ellipse cx="39" cy="41" rx="3" ry="2.4" fill="${c2}"/><ellipse cx="24" cy="50" rx="2.4" ry="2" fill="${c2}"/><ellipse cx="40" cy="50" rx="2.4" ry="2" fill="${c2}"/><path d="M21 36 Q26 33 30 34" stroke="#fff" stroke-width="1.4" fill="none" opacity=".55" stroke-linecap="round"/>`;
      head=`<path d="M27 19 Q22 12 23 6 M37 19 Q42 12 41 6" stroke="${I}" stroke-width="1.4" fill="none"/><circle cx="23" cy="6" r="1.8" fill="${c2}" ${st}/><circle cx="41" cy="6" r="1.8" fill="${c2}" ${st}/><ellipse cx="32" cy="27" rx="12" ry="10.5" fill="${dk(c,.45)}" ${st}/><path d="M29 19 Q30 9 36 7 Q33 12 35 19Z" fill="${c2}" ${st}/>`;
      front=eyes(27,.95)+blush(31)+smile(30.6);break;
    case'whale':
      back=`<path d="M50 38 Q58 30 54 20 Q58 22 62 18 Q62 28 54 40Z" fill="${dc}" ${st}/><circle cx="32" cy="36" r="29" fill="url(#gl)" opacity=".5"/>`;
      body=`<path d="M8 38 Q8 18 30 18 Q54 18 56 38 Q56 54 32 54 Q8 54 8 38Z" fill="url(#pb)" ${st}/><path d="M12 44 Q30 58 52 44 Q48 52 32 53 Q16 52 12 44Z" fill="${c2}"/><path d="M20 48 H24 M28 50 H34 M38 48 H43" stroke="${dk(c2,.2)}" stroke-width="1"/><ellipse cx="16" cy="47" rx="5" ry="2.4" transform="rotate(-25 16 47)" fill="${dc}" ${st}/>`;
      head=`<path d="M33 7 A6 6 0 1 0 39 14 A4.6 4.6 0 1 1 33 7Z" fill="#fff2a8" stroke="${I}" stroke-width="1"/><path d="M26 16 q-2 -4 0 -6 M30 15 q0 -4 2 -5" stroke="#bfe0ff" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
      front=eyes(33)+blush(37.5)+smile(37.2);break;
    case'ray':
      back=`<path d="M32 46 Q34 54 32 58 Q30 61 33 62" stroke="${dc}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M33 59 l2 1.6 -1 1.8 2.6 .4" stroke="#ffe24a" stroke-width="1.6" fill="none"/>`;
      body=`<path d="M32 20 Q46 20 60 33 Q48 34 40 46 Q32 50 24 46 Q16 34 4 33 Q18 20 32 20Z" fill="url(#pb)" ${st}/><path d="M12 31 Q20 30 24 36 M52 31 Q44 30 40 36" stroke="${c2}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M47 26 l-3 4 h3 l-2 4" stroke="#ffe24a" stroke-width="1.5" fill="none" stroke-linejoin="round"/>`;
      head=`<path d="M25 22 Q22 16 25 13 Q26 18 28 21Z M39 22 Q42 16 39 13 Q38 18 36 21Z" fill="${dc}" ${st}/>`;
      front=eyes(29)+blush(33.5)+smile(33.4)+`<circle cx="32" cy="40" r="2" fill="${c2}"/>`;break;
  }
  let spark='';
  if(p.r>=3)spark=[[9,14,3],[56,12,2.4],[8,48,2],[57,58,2.6]].map(([x,y,s])=>`<path d="M${x} ${y-s*2} L${x+s*.6} ${y-s*.6} L${x+s*2} ${y} L${x+s*.6} ${y+s*.6} L${x} ${y+s*2} L${x-s*.6} ${y+s*.6} L${x-s*2} ${y} L${x-s*.6} ${y-s*.6}Z" fill="${R}" stroke="${I}" stroke-width=".6"/>`).join('');
  else if(p.r===2)spark=`<circle cx="10" cy="16" r="1.8" fill="${R}"/><circle cx="55" cy="14" r="1.4" fill="${R}"/><circle cx="56" cy="56" r="1.6" fill="${R}"/>`;
  return `<svg xmlns="${XMLNS}" viewBox="0 0 64 64" width="128" height="128"><defs>${d.join('')}</defs><ellipse cx="32" cy="60" rx="15" ry="2.6" fill="#000" opacity=".25"/>${back}${body}${head}${front}${spark}</svg>`;
}
