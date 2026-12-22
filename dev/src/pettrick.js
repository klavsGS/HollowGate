/* ===================== PET TRICKS (v6.5) =====================
   Every Epic and Legendary pet (and since v6.8 every Rare pet, a smaller one every 24 s) has a small active trick it does in battle as the companion: the first one 8 s into a
   battle, then every `cd` seconds while monsters are standing (the timer carries over between waves). Modest effects
   only, scaled a little by the pet's level. Works in every mode that runs step() (campaign, World Boss, Trial Tower,
   Dungeons, Rift, Arena, Gauntlet); Tower Defense has no step(): since v6.9 td.js runs the same tricks there its own way (tdPetDo).
   Data: PET_TRICK is keyed by pet key and append-only (a new Epic/Legendary pet adds its entry). Nothing is saved:
   the timer lives on the battle object (B.ptT) and the crit flash in B.ptCr.
   Effects (e: {kind:[value at level 1, added per level]}):
     heal   heals every living hero by v% of max HP
     shield gives every living hero a shield of v% of max HP (hero shields cap at 80% of max HP, as for heroes)
     haste  +v% attack speed for `d` seconds (a stronger haste a hero already has is kept)
     crit   +v% crit chance for the whole team for `d` seconds (read in hit(), core.js)
     stun   stuns the front monster for v seconds (bosses 40%, as for hero stuns)
     blast  hits every monster for v% of the team's average damage (with the team's damage aura, never a crit)
   No randomness here, so seeded tests and simulations see the same random numbers as before. */
const PET_TRICK_FIRST=8;
const PET_TRICK={
 lynx:  {n:'Shadow Pounce', cd:20,d:4,c:'#b08aff',e:{crit:[12,1.2],blast:[60,6]}},
 sprite:{n:'Prism Glow',    cd:20,     c:'#9ff0ff',e:{heal:[5,.5]}},
 owl:   {n:'Rune Flash',    cd:20,     c:'#ffd27a',e:{stun:[1,.05],blast:[50,5]}},
 otter: {n:'Splash Dash',   cd:20,d:4,c:'#7ad8ff',e:{haste:[15,1.5]}},
 beetle:{n:'Shell Up',      cd:20,     c:'#ff9a6a',e:{shield:[8,.7]}},
 wyrm:  {n:'Sun Breath',    cd:18,     c:'#ff7a3a',e:{blast:[100,10]}},
 fox:   {n:'Aurora Dance',  cd:18,d:4,c:'#ff9ad8',e:{haste:[15,1.5],crit:[8,.8]}},
 whale: {n:'Moon Song',     cd:18,     c:'#a8c4ff',e:{heal:[6,.6],shield:[6,.6]}},
 ray:   {n:'Thunder Dive',  cd:18,d:4,c:'#8ae6ff',e:{stun:[1.2,.06],crit:[10,1]}},
 // v6.8 "Little Tricks": every Rare pet gets a smaller trick, every 24 s (about half an Epic trick)
 finch: {n:'Spark Flutter', cd:24,d:3,c:'#ffd23a',e:{haste:[8,.8]}},
 frost: {n:'Frost Nip',     cd:24,     c:'#bfeaff',e:{stun:[.6,.03]}},
 shell: {n:'Pebble Guard',  cd:24,     c:'#b8d48a',e:{shield:[4,.4]}},
 magpie:{n:'Coin Toss',     cd:24,     c:'#ffd27a',e:{blast:[30,3]}},
 hog:   {n:'Bramble Mend',  cd:24,     c:'#9ad36a',e:{heal:[3,.3]}}};
const PET_TRICK_TXT={heal:v=>`heals the team ${v}% HP`,shield:v=>`shields the team for ${v}% HP`,haste:(v,d)=>`+${v}% attack speed for ${d} s`,
  crit:(v,d)=>`+${v}% crit chance for ${d} s`,stun:v=>`stuns the front monster for ${v} s`,blast:v=>`hits every monster for ${v}% of your team's damage`};
const ptVal=(t,s,lv)=>{const b=t.e[s];return +(b[0]+b[1]*(Math.max(1,Math.min(PET_MAX,lv))-1)).toFixed(2)};
function petTrickOf(k){return PET_TRICK[k]||null}
// one line for the Pets window and tooltips, e.g. "Shell Up: every 20 s shields the team for 8% HP"
function petTrickDesc(k,lv){const t=petTrickOf(k);if(!t)return '';
  return `${t.n}: every ${t.cd} s ${Object.keys(t.e).map(s=>PET_TRICK_TXT[s](ptVal(t,s,lv),t.d||4)).join(', ')}`}
// the trick line in the Pets window (Epic and Legendary pets)
function petTrickLine(k,lv){const t=petTrickOf(k);if(!t)return '';const d=petTrickDesc(k,lv),i=d.indexOf(': ');
  return `<div class="ptk" style="--tc:${t.c}"><b>Trick · ${esc(t.n)}</b> <span>${esc(d.slice(i+2))}</span></div>`}
// called from step() (core.js) while the fight is on
function petTrick(B,dt){
  try{
    if(!B||B.phase!=='fight'||typeof S==='undefined'||!S)return;
    const A=petActive();if(!A)return;const t=PET_TRICK[A.p.k];if(!t)return;
    if(B.ptT===undefined)B.ptT=PET_TRICK_FIRST;
    B.ptT-=dt;if(B.ptT>0)return;
    B.ptT=t.cd;petTrickDo(B,A,t);
  }catch(e){logErr(e,'pet trick')}
}
function petTrickDo(B,A,t){
  const lv=A.lv,d=t.d||4,al=B.al.filter(a=>a.alive);if(!al.length)return;
  for(const s in t.e){const v=ptVal(t,s,lv);switch(s){
    case'heal':for(const a of al)heal(B,a,a.max*v/100,true);break;
    case'shield':for(const a of al)a.shield=Math.min(a.max*.8,a.shield+a.max*v/100);break;
    case'haste':for(const a of al){const on=a.hasteUntil>B.t;if(on&&a.hasteV>=v/100)continue;a.hasteV=v/100;a.hasteUntil=B.t+d}break;
    case'crit':B.ptCr={v,until:B.t+d};break;
    case'stun':{const e=firstE(B);if(e)stunE(B,e,v);break}
    case'blast':{const avg=al.reduce((n,a)=>n+a.d,0)/al.length,amt=avg*v/100*(1+(B.au?B.au.dmg:0)/100);for(const e of B.en.slice())if(e.alive)dmgE(B,e,amt,-1,false);break}
  }}
  B.ptN=(B.ptN||0)+1;
  ev(B,{k:'pet',nm:t.n,c:t.c,fx:Object.keys(t.e)});
}
// the crit flash, read in hit() (core.js)
function petCrit(B){return B&&B.ptCr&&B.ptCr.until>B.t?B.ptCr.v:0}

/* ---- display: the 2D field and the 3D companion ---- */
function petTrickFx(x){
  try{
    const el=document.getElementById('petf');
    if(el){el.classList.remove('trick');void el.offsetWidth;el.classList.add('trick');el.style.setProperty('--tc',x.c||'#fff');
      const old=el.querySelector('.pettk');if(old)old.remove();
      const tk=document.createElement('b');tk.className='pettk';tk.textContent=x.nm;el.appendChild(tk);
      clearTimeout(petTrickFx.t);petTrickFx.t=setTimeout(()=>{el.classList.remove('trick');tk.remove()},1500)}
    const fx=x.fx||[];
    if(fx.some(s=>s==='heal'||s==='shield'||s==='haste'||s==='crit'))B.al.forEach((z,i)=>{if(!z.alive)return;const q=fxPos(AR[i]);if(q)vfx('aura',q[0],q[1],fx.includes('heal')?'#6dff9a':fx.includes('shield')?'#7ad8ff':x.c,700)});
    if(fx.includes('blast')||fx.includes('stun'))B.en.forEach((e,i)=>{if(!e.alive&&!fx.includes('blast'))return;const q=fxPos(ER[i]);if(!q)return;if(fx.includes('blast'))vfx('burst',q[0],q[1],x.c,520);else if(i===B.en.findIndex(z=>z.alive))vfx('bolt',q[0],q[1],x.c,420)});
    if(fx.includes('blast'))shake(4);
    sfx(fx.includes('heal')?'heal':'cast');
    // 3D: the companion cheers (a trick always shows, even right after a wave cheer)
    if(typeof b3!=='undefined'&&b3&&b3.pet&&b3.pet.on){const F=b3.pet;F.tricks=(F.tricks||0)+1;if(F.h.stateName()!=='cheer'){F.h.pose('cheer',b3.t);F.lastCheer=b3.t}}
  }catch(e){logErr(e,'pet trick fx')}
}

/* ---- v6.7 Trick charge: how close the companion is to its next trick ----
   petCharge(B) -> null (no battle, no companion or a pet without a trick) or {p: 0..1 filled, left: seconds to the
   trick, c: the trick colour, n: its name}. Read only; it never touches the timer (B.ptT), so tricks fire exactly
   as before. The 2D companion shows it as a small ring (.ptchg in #petf, petRingTick, every frame on the Battle
   tab, written only when it moves a step); the 3D companion as a glow at its feet (battle3d.js). */
const PET_RING_L=50.27;// circumference of the r=8 ring
function petCharge(B){
  try{
    if(!B||typeof S==='undefined'||!S)return null;const A=petActive();if(!A)return null;const t=PET_TRICK[A.p.k];if(!t)return null;
    const tot=B.ptN?t.cd:PET_TRICK_FIRST,left=B.ptT===undefined?PET_TRICK_FIRST:Math.max(0,Math.min(tot,B.ptT));
    return {p:+(1-left/tot).toFixed(3),left,c:t.c,n:t.n};
  }catch(e){logErr(e,'pet charge');return null}
}
function petRingHTML(k){const t=PET_TRICK[k];if(!t)return '';
  return `<svg class="ptchg" viewBox="0 0 20 20" aria-hidden="true" style="--tc:${t.c}"><circle cx="10" cy="10" r="8" class="bg"/><circle cx="10" cy="10" r="8" class="fg" stroke-dasharray="${PET_RING_L}" stroke-dashoffset="${PET_RING_L}"/></svg>`}
function petRingTick(){
  try{
    const el=document.getElementById('petf');if(!el)return;const r=el._ring&&el._ring.isConnected?el._ring:(el._ring=el.querySelector('.ptchg'));if(!r)return;
    const c=petCharge(B);if(!c){if(!r.hasAttribute('hidden'))r.setAttribute('hidden','');return}
    if(r.hasAttribute('hidden'))r.removeAttribute('hidden');
    const q=Math.round(c.p*48)/48;
    if(q!==el._q){el._q=q;r.lastChild.setAttribute('stroke-dashoffset',(PET_RING_L*(1-q)).toFixed(2));r.dataset.p=q.toFixed(2)}
    const soon=B.phase==='fight'&&c.left<=2;if(soon!==r.classList.contains('soon'))r.classList.toggle('soon',soon);
  }catch(e){logErr(e,'pet ring')}
}
