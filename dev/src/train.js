/* v5.0 Quick Hands: train heroes in bulk with XP Tomes and Grand Tomes.
   trPlan() simulates first, so the window can show exactly what a tap will do; trApply() then spends the same tomes.
   Uses only existing save fields plus two settings: S.set.trG (use Grand Tomes, default true) and S.set.trL (spend cap). */
const TR_LIMITS=[0,10,50,200];// 0 = no cap. Index-free: the value itself is stored.
const TR_ITER=200000;
// XP a simulated hero still needs to reach its cap, stopping early once it passes `stop` (keeps the plan cheap)
function trLeft(s,stop){if(s.lv>=s.max)return 0;let x=xpNeed(s.lv)-s.xp;for(let l=s.lv+1;l<s.max&&x<stop;l++)x+=xpNeed(l);return Math.max(0,x)}
function trGain(s,amt){s.xp+=amt;while(s.lv<s.max&&s.xp>=xpNeed(s.lv)){s.xp-=xpNeed(s.lv);s.lv++}if(s.lv>=s.max)s.xp=0}
// units: heroes to train. o: {tm, gt, useG, cap}. Lowest level first (ties: least XP), so a team evens out.
// A Grand Tome is used only when the hero still needs at least a Grand Tome's worth of XP (or no XP Tomes are left).
function trPlan(units,o){
  o=o||{};const sim=(units||[]).filter(Boolean).map(u=>({u,lv:u.lv,xp:+u.xp||0,max:maxLv(u),from:u.lv,t:0,g:0}));
  let tm=Math.max(0,o.tm|0),gt=o.useG?Math.max(0,o.gt|0):0,used=0,n=0;const cap=o.cap>0?o.cap:Infinity;
  const GX=ITEMS.gtome.xp,TX=ITEMS.tome.xp;
  while((tm>0||gt>0)&&used<cap&&n++<TR_ITER){
    let s=null;for(const z of sim)if(z.lv<z.max&&(!s||z.lv<s.lv||(z.lv===s.lv&&z.xp<s.xp)))s=z;
    if(!s)break;
    let k;if(gt>0&&(tm<=0||trLeft(s,GX)>=GX))k='g';else if(tm>0)k='t';else break;
    if(k==='g'){gt--;s.g++;trGain(s,GX)}else{tm--;s.t++;trGain(s,TX)}used++;
  }
  const t=sim.reduce((a,s)=>a+s.t,0),g=sim.reduce((a,s)=>a+s.g,0),lv=sim.reduce((a,s)=>a+s.lv-s.from,0);
  return {rows:sim,t,g,lv}
}
function trOpts(){return {tm:have('tome'),gt:have('gtome'),useG:S.set.trG!==false,cap:+S.set.trL||0}}
// spend what the plan says (recomputed from the live state, so a stale button can never overspend)
function trApply(units,o){
  const p=trPlan(units,o||trOpts());if(!p.t&&!p.g)return p;
  if(have('tome')<p.t||have('gtome')<p.g)return {rows:[],t:0,g:0,lv:0};
  let gl=0;
  for(const s of p.rows){if(!s.t&&!s.g)continue;
    if(s.t)spend('tome',s.t);if(s.g)spend('gtome',s.g);
    gl+=addXp(s.u,s.t*ITEMS.tome.xp+s.g*ITEMS.gtome.xp);S.st.bestLv=Math.max(S.st.bestLv||0,s.u.lv);
    try{syncAlly(s.u)}catch(e){logErr(e,'train sync')}}
  if(gl){track('levels',gl);teamDirty=true}
  S.st.trained=(S.st.trained||0)+p.t+p.g;
  save();return Object.assign(p,{lv:gl})
}
function trUseText(p){const a=[];if(p.t)a.push(`${fmt(p.t)} XP Tome${p.t>1?'s':''}`);if(p.g)a.push(`${fmt(p.g)} Grand Tome${p.g>1?'s':''}`);return a.join(' and ')}
// the hero page: "Level up as far as my tomes go"
function trUnitHTML(u){
  if(u.lv>=maxLv(u))return '';
  const p=trPlan([u],Object.assign(trOpts(),{cap:0}));
  return `<div class="trbox"><div style="min-width:0"><b>Level up in one tap</b><div class="mute" style="font-size:12px">${p.lv?`Lv ${u.lv} → ${p.rows[0].lv}${p.rows[0].lv>=maxLv(u)?' (max)':''} with ${trUseText(p)}`:'No tomes to use.'}</div></div><button class="btn sm gold" id="trOne" ${p.lv?'':'disabled'}>Level up +${p.lv}</button></div>`;
}
function bindTrUnit(u,done){const b=$('#trOne');if(!b)return;b.addEventListener('click',()=>{const r=trApply([u],Object.assign(trOpts(),{cap:0}));if(!r.lv)return done('Nothing to level up.');sfx('lvl');done(`Used ${trUseText(r)}: +${r.lv} level${r.lv>1?'s':''}`)})}
// the Train team window
function openTrain(note){
  const t=teamUnits(),o=trOpts(),p=trPlan(t,o),useG=o.useG,cap=o.cap;
  const rows=t.length?p.rows.map(s=>{const c=CH[s.u.c],mx=s.lv>=s.max;return `<div class="trrow r${c.r}"><img src="${heroURI(s.u.c,s.u.evo?1:0,0,0)}" alt=""><div style="min-width:0"><div class="n">${esc(uname(s.u))}</div><div class="mute" style="font-size:12px">${s.from>=s.max?'Already at max level':`Lv ${s.from} → <b style="color:${s.lv>s.from?'var(--good)':'var(--mute)'}">${s.lv}</b>${mx?' (max)':''}${s.t||s.g?` · ${trUseText(s)}`:''}`}</div></div><button class="btn sm" data-tro="${s.u.id}" title="Use tomes on this hero only">Only this hero</button></div>`}).join(''):'<p class="mute">Your team is empty. Add heroes first.</p>';
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow">Heroes</div><h2 style="margin:2px 0">Train team</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <p class="mute" style="font-size:13px;margin:4px 0 10px">Spend XP Tomes on your team in one tap. The lowest level hero goes first, so the team levels up evenly. Grand Tomes are only used where their XP won't go to waste.</p>
   ${note?`<p class="trnote">${esc(note)}</p>`:''}
   <div class="trhave">${ic('tome','s')} <b>${fmt(have('tome'))}</b> XP Tomes <span class="dim">·</span> ${ic('gtome','s')} <b>${fmt(have('gtome'))}</b> Grand Tomes</div>
   <div class="trset"><button class="chip" id="trG" aria-pressed="${useG}">Use Grand Tomes</button><span class="mute" style="font-size:12px">Spend</span>${TR_LIMITS.map(v=>`<button class="chip" data-trl="${v}" aria-pressed="${cap===v}">${v?'up to '+v:'all'}</button>`).join('')}</div>
   <div class="trlist">${rows}</div>
   <div class="acts"><button class="btn gold" id="trGo" ${p.lv?'':'disabled'}>${p.lv?`Train: +${p.lv} level${p.lv>1?'s':''}`:'Nothing to train'}</button><button class="btn" id="trShop">Buy tomes</button></div>
   <p class="mute" style="font-size:12px;text-align:center;margin-top:6px">${p.lv?`Uses ${trUseText(p)}.`:t.length&&t.every(u=>u.lv>=maxLv(u))?'Your whole team is at max level. Evolving raises the cap.':'XP Tomes drop in battles and dungeons, and the Shop sells them.'}</p>`);
  $('#mClose').addEventListener('click',closeModal);
  $('#trG').addEventListener('click',()=>{S.set.trG=!useG;save();openTrain()});
  $$('#sheet [data-trl]').forEach(b=>b.addEventListener('click',()=>{S.set.trL=+b.dataset.trl;save();openTrain()}));
  $('#trShop').addEventListener('click',()=>{closeModal();showTab('shop')});
  const fin=(r)=>{sfx('lvl');if(tab==='heroes')renderHeroes();renderTeamList();openTrain(`Used ${trUseText(r)}: +${r.lv} level${r.lv>1?'s':''}.`)};
  $('#trGo').addEventListener('click',()=>{const r=trApply(teamUnits(),trOpts());if(!r.lv)return openTrain('Nothing to train.');fin(r)});
  $$('#sheet [data-tro]').forEach(b=>b.addEventListener('click',()=>{const u=getU(+b.dataset.tro);if(!u)return;const r=trApply([u],trOpts());if(!r.lv)return openTrain(`${uname(u)} has nothing to gain right now.`);fin(r)}));
}
// search: name, hero name, role, element, rarity and trait all match
function heroMatch(u,q){if(!q)return true;const c=CH[u.c];const tr=TRM[u.t];
  return [uname(u),c.n,ROLES[c.role]&&ROLES[c.role].n,ELEM[c.el]&&ELEM[c.el].n,RAR[c.r]&&RAR[c.r].n,tr&&tr.n,u.m&&MUT[u.m]&&MUT[u.m].n].some(s=>s&&String(s).toLowerCase().includes(q))}
const HSORTS=[['power','Sort: power'],['rarity','Sort: rarity'],['level','Sort: level'],['grade','Sort: stat grades'],['awaken','Sort: awakening'],['name','Sort: name'],['newest','Sort: newest']];
