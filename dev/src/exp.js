/* ===================== EXPEDITIONS (v3.7) =====================
   After AFK Arena's Bounty Board: a daily board of timed missions for your spare heroes, so the whole roster earns.
   - 4 expeditions a day (5 once you own 30 heroes), rarity Common..Mythic; rarer ones last longer, need more and rarer heroes, and pay more.
   - Each needs N heroes, at least one of a minimum rarity, and gives +50% if one of them has the expedition's element.
   - Heroes on an expedition can still fight in your team; a hero can only be on one expedition at a time.
   - Real time (Date.now); finish and Claim on the Quests tab. The board refreshes daily (running ones stay). One free reroll a day, then 30 gems.
   Save: S.exp = {day, rr, seq, list:[{id,seed,r,h,n,minR,el,place,verb,at,ids,rw}], done}  (expDefaults + fixExp in fix()). */
const EXP_RAR=[{n:'Common',c:'#c8d0e8',w:40,h:1,n_:1,minR:0},{n:'Rare',c:'#5ab8ff',w:30,h:2,n_:2,minR:1},{n:'Epic',c:'#c07cff',w:18,h:4,n_:2,minR:2},{n:'Legendary',c:'#ffb347',w:9,h:6,n_:3,minR:3},{n:'Mythic',c:'#ff5d73',w:3,h:8,n_:3,minR:4}];
const EXP_VERBS=['Scout','Escort a caravan through','Hunt beasts in','Map the ruins of','Gather herbs in','Guard the roads of','Recover a relic from','Rescue travellers in'];
const EXP_ELS=Object.keys(ELEM);
function expDefaults(){return {day:'',rr:0,seq:1,list:[],done:0}}
function fixExp(s){const d=expDefaults();if(!s.exp||typeof s.exp!=='object')s.exp=d;const X=s.exp;
  for(const k of Object.keys(d))if(X[k]===undefined)X[k]=d[k];
  if(!Array.isArray(X.list))X.list=[];X.rr=Math.max(0,X.rr|0);X.seq=Math.max(1,X.seq|0);X.done=Math.max(0,X.done|0);
  const ids=new Set((s.units||[]).map(u=>u.id)),used=new Set();
  X.list=X.list.filter(e=>e&&typeof e==='object'&&EXP_RAR[e.r]&&e.h>0&&e.n>0&&EXP_ELS.includes(e.el)&&e.rw&&typeof e.rw==='object').slice(0,6);
  for(const e of X.list){e.ids=Array.isArray(e.ids)?e.ids.filter(id=>ids.has(id)&&!used.has(id)):[];e.ids.forEach(id=>used.add(id));
    e.at=Number.isFinite(e.at)?e.at:0;if(e.at&&!e.ids.length)e.at=0;// its heroes are gone: back to the board
    for(const k of Object.keys(e.rw))if(!(Number.isFinite(e.rw[k])&&e.rw[k]>0))delete e.rw[k]}
  if(X.seq<=Math.max(0,...X.list.map(e=>e.id|0)))X.seq=Math.max(0,...X.list.map(e=>e.id|0))+1}
const expSlots=()=>4+(S.units.length>=30?1:0);
function expGoldPerHour(){const st=Math.max(1,reach()-1),L=enemyLevel(st,5,S.asc,0);return Math.round(600*.9*(4+L*1.3)*(1+S.asc*.5))}
function expReward(r,h){const g=Math.round(expGoldPerHour()*h*.35),rw={gold:g};
  if(r===0)Object.assign(rw,{dice:1,tome:1});
  if(r===1)Object.assign(rw,{orb:1,dice:2,gems:20});
  if(r===2)Object.assign(rw,{orb:2,gems:60,gtome:1});
  if(r===3)Object.assign(rw,{ticket:1,gems:120,shard:1});
  if(r===4)Object.assign(rw,{ticket:2,gems:250,mutagen:1});
  return rw}
function expMake(seed){const R=riftRng(seed),tot=EXP_RAR.reduce((a,x)=>a+x.w,0);let v=R()*tot,r=0;for(;r<EXP_RAR.length-1;r++){v-=EXP_RAR[r].w;if(v<=0)break}
  const E=EXP_RAR[r];return {id:S.exp.seq++,seed,r,h:E.h,n:E.n_,minR:E.minR,el:EXP_ELS[Math.floor(R()*EXP_ELS.length)],place:Math.floor(R()*STAGES.length),verb:Math.floor(R()*EXP_VERBS.length),at:0,ids:[],rw:expReward(r,E.h)}}
function expState(){const X=S.exp,t=today();
  if(X.day!==t){X.day=t;X.rr=0;X.list=X.list.filter(e=>e.at);const base=(Date.now()>>>0)^0x5bd1e995;let k=0;while(X.list.filter(e=>!e.at).length<expSlots()&&k<20)X.list.push(expMake(base+(k++)*7919));mark()}
  return X}
const expName=e=>`${EXP_VERBS[e.verb]||'Scout'} ${STAGES[e.place]?STAGES[e.place].n:'the wilds'}`;
const expLeft=e=>e.at?Math.max(0,e.at+e.h*3600e3-Date.now()):e.h*3600e3;
const expDone=e=>e.at&&expLeft(e)<=0;
const expReady=()=>S.exp?S.exp.list.filter(expDone).length:0;
const expFinCost=e=>Math.max(5,Math.ceil(expLeft(e)/180000));// 1 gem per 3 minutes left
const expBusy=()=>new Set(S.exp.list.filter(e=>e.at).flatMap(e=>e.ids));
function expMeets(e,us){return us.length===e.n&&us.some(u=>CH[u.c].r>=e.minR)}
function expBonus(e,us){return us.some(u=>CH[u.c].el===e.el)}
function expAutoPick(e,busy){// cheapest heroes that meet it: one hero of the minimum rarity (the lowest that qualifies), the rest the lowest rarity available, an element match if possible
  const pool=S.units.filter(u=>!busy.has(u.id)&&!CH[u.c].td).sort((a,b)=>CH[a.c].r-CH[b.c].r||a.lv-b.lv);
  const key=pool.filter(u=>CH[u.c].r>=e.minR).sort((a,b)=>(CH[b.c].el===e.el)-(CH[a.c].el===e.el)||CH[a.c].r-CH[b.c].r)[0];if(!key)return null;
  const rest=pool.filter(u=>u!==key).sort((a,b)=>(CH[b.c].el===e.el&&CH[key.c].el!==e.el)-(CH[a.c].el===e.el&&CH[key.c].el!==e.el)||CH[a.c].r-CH[b.c].r).slice(0,e.n-1);
  if(rest.length<e.n-1)return null;return [key,...rest]}
function expSend(e,us){if(e.at||!expMeets(e,us))return false;const busy=expBusy();if(us.some(u=>busy.has(u.id)))return false;
  e.ids=us.map(u=>u.id);e.at=Date.now();track('expSent',1);save();return true}
function expClaim(e){if(!expDone(e))return null;const us=e.ids.map(getU).filter(Boolean),rw=Object.assign({},e.rw);
  if(expBonus(e,us))for(const k of Object.keys(rw))rw[k]=Math.round(rw[k]*1.5);
  grant(rw);ssAdd('exp');S.exp.done++;if(e.r===4)S.st.expMythic=(S.st.expMythic||0)+1;S.exp.list=S.exp.list.filter(x=>x!==e);track('expDone',1);
  // a finished slot is refilled straight away if today's board is short
  if(S.exp.list.filter(x=>!x.at).length<expSlots()&&S.exp.list.length<expSlots()+2)S.exp.list.push(expMake((Date.now()>>>0)^(e.id*2654435761)));
  save();badgeDirty=true;return rw}
function expHTML(){
  if(!S.exp)return '';const X=expState(),busy=expBusy();
  const card=e=>{const E=EXP_RAR[e.r],us=e.ids.map(getU).filter(Boolean),done=expDone(e),left=expLeft(e),pct=e.at?Math.min(100,100-left/(e.h*36e3)):0;
    const auto=!e.at?expAutoPick(e,busy):null;
    return `<div class="xcard" style="--c:${E.c}"><div class="xtop"><span class="xr">${E.n}</span><span class="mute">${e.h} h</span></div>
     <b class="xn">${esc(expName(e))}</b>
     <div class="xreq"><span>${e.n} hero${e.n>1?'es':''}</span>${e.minR>0?`<span>1+ ${RAR[e.minR].n} or better</span>`:''}<span title="+50% rewards with a ${ELEM[e.el].n} hero">${elIc(e.el)} +50%</span></div>
     <div class="xrw">${rwHTML(e.rw)}</div>
     ${e.at?`<div class="xheroes">${us.map(u=>`<img src="${heroURI(u.c,u.evo?1:0,0,0)}" alt="${esc(uname(u))}" title="${esc(uname(u))}">`).join('')}${expBonus(e,us)?`<span class="xbon">+50%</span>`:''}</div>
       <div class="xbar"><i style="width:${pct}%"></i></div>
       ${done?`<button class="btn sm gold" data-xclaim="${e.id}">Claim</button>`:`<div class="xrow"><span class="mute xleft" data-xleft="${e.id}">${fmtT(left/1000)} left</span><button class="btn sm" data-xfin="${e.id}" title="Finish now">Finish · ${ic('gems','s')} <span data-xcost="${e.id}">${expFinCost(e)}</span></button></div>`}`
      :`<div class="acts" style="margin:0"><button class="btn sm gold" data-xauto="${e.id}" ${auto?'':'disabled'}>${auto?'Send':'Not enough heroes'}</button><button class="btn sm" data-xpick="${e.id}">Choose</button></div>`}</div>`};
  const open=X.list.filter(e=>!e.at),ready=X.list.filter(expDone).length,canAll=open.some(e=>expAutoPick(e,busy));
  return `<div class="panel sec" id="expPanel"><div class="ph"><div><h3>Expeditions</h3><div class="mute" style="font-size:12.5px">Send spare heroes on timed missions. They can still fight in your team.</div></div>
    <div class="acts" style="margin:0">${ready?`<button class="btn sm gold" id="xClaimAll">Claim all (${ready})</button>`:''}<button class="btn sm ${canAll?'pri':''}" id="xSendAll" ${canAll?'':'disabled'}>Send all</button><button class="btn sm" id="xReroll" ${open.length?'':'disabled'} title="New expeditions in place of the ones you haven't sent">${X.rr<1?'Reroll (free)':`Reroll · ${ic('gems','s')} 30`}</button></div></div>
    <div class="xlist">${X.list.slice().sort((a,b)=>(expDone(b)-expDone(a))||((!!b.at)-(!!a.at))||b.r-a.r).map(card).join('')||'<p class="mute">New expeditions arrive tomorrow.</p>'}</div></div>`}
function bindExp(){
  const P=$('#expPanel');if(!P)return;
  const find=id=>S.exp.list.find(e=>e.id===+id);
  $$('#expPanel [data-xauto]').forEach(b=>b.addEventListener('click',()=>{const e=find(b.dataset.xauto);if(!e)return;const us=expAutoPick(e,expBusy());if(us&&expSend(e,us)){sfx('coin');toast(`Sent ${us.length} hero${us.length>1?'es':''}: back in ${e.h} h`,'good');renderQuests()}}));
  $$('#expPanel [data-xpick]').forEach(b=>b.addEventListener('click',()=>{const e=find(b.dataset.xpick);if(e)openExpPick(e)}));
  $$('#expPanel [data-xfin]').forEach(b=>b.addEventListener('click',()=>{const e=find(b.dataset.xfin);if(!e||!e.at||expDone(e))return;const c=expFinCost(e);if(S.gems<c)return toast(`You need ${c} gems.`,'bad');S.gems-=c;e.at=Date.now()-e.h*3600e3-1;save();sfx('coin');renderQuests();renderBadge();toast('Expedition finished. Claim your rewards!','good')}));
  $$('#expPanel [data-xclaim]').forEach(b=>b.addEventListener('click',()=>{const e=find(b.dataset.xclaim);if(!e)return;const rw=expClaim(e);if(rw){sfx('coin');toast('Expedition done: '+rwHTML(rw),'gold');renderQuests();renderBadge()}}));
  const ca=$('#xClaimAll');if(ca)ca.addEventListener('click',()=>{const tot={};for(const e of S.exp.list.filter(expDone)){const rw=expClaim(e);if(rw)for(const k in rw)tot[k]=(tot[k]||0)+rw[k]}sfx('coin');toast('Expeditions done: '+rwHTML(tot),'gold');renderQuests();renderBadge()});
  $('#xSendAll').addEventListener('click',()=>{let n=0;for(const e of S.exp.list.filter(e=>!e.at).sort((a,b)=>b.r-a.r)){const us=expAutoPick(e,expBusy());if(us&&expSend(e,us))n++}if(n){sfx('coin');toast(`Sent ${n} expedition${n>1?'s':''}`,'good')}renderQuests()});
  $('#xReroll').addEventListener('click',()=>{const X=S.exp;if(X.rr>=1&&S.gems<30)return toast('You need 30 gems.','bad');if(X.rr>=1)S.gems-=30;X.rr++;
    const keep=X.list.filter(e=>e.at),n=X.list.length-keep.length;X.list=keep;for(let k=0;k<n;k++)X.list.push(expMake((Date.now()>>>0)^(k*40503+X.rr*977)));save();sfx('roll');renderQuests()});
}
let expSeen=0;
function expTick(){// called every second while the Quests tab is open
  if(tab!=='quests')return;let flip=false;
  $$('#expPanel [data-xleft]').forEach(el=>{const e=S.exp.list.find(x=>x.id===+el.dataset.xleft);if(!e)return;if(expDone(e))flip=true;else{el.textContent=fmtT(expLeft(e)/1000)+' left';const c=$(`#expPanel [data-xcost="${e.id}"]`);if(c)c.textContent=expFinCost(e)}});
  if(flip){renderQuests();renderBadge()}}
function openExpPick(e){
  const busy=expBusy(),pool=S.units.filter(u=>!CH[u.c].td).sort((a,b)=>CH[b.c].r-CH[a.c].r||b.lv-a.lv),sel=new Set();
  const draw=()=>{const us=[...sel].map(getU),ok=expMeets(e,us);
    openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow" style="color:${EXP_RAR[e.r].c}">${EXP_RAR[e.r].n} expedition · ${e.h} h</div><h2 style="margin:2px 0">${esc(expName(e))}</h2></div><button class="btn sm" id="mClose">Close</button></div>
     <p class="mute" style="font-size:13px;margin:4px 0 8px">Choose ${e.n} hero${e.n>1?'es':''}, with at least one ${RAR[e.minR].n} or better. A ${ELEM[e.el].n} hero ${elIc(e.el)} adds +50% rewards. Heroes away on another expedition are greyed out.</p>
     <div class="xpick">${pool.map(u=>{const c=CH[u.c],b=busy.has(u.id),on=sel.has(u.id);return `<button class="xp${on?' on':''}${b?' busy':''}" data-xu="${u.id}" ${b?'disabled':''} style="--rc:${RAR[c.r].c}" aria-pressed="${on}"><img src="${heroURI(u.c,u.evo?1:0,0,0)}" alt=""><span>${esc(uname(u))}</span><small>${RAR[c.r].n} ${elIc(c.el)}</small></button>`}).join('')}</div>
     <div class="acts"><button class="btn gold" id="xGo" ${ok?'':'disabled'}>Send ${sel.size}/${e.n}</button>${expBonus(e,us)?'<span class="xbon">+50% element bonus</span>':''}</div>`,'r6','wide');
    $('#mClose').addEventListener('click',closeModal);
    $$('#sheet [data-xu]').forEach(b=>b.addEventListener('click',()=>{const id=+b.dataset.xu;if(sel.has(id))sel.delete(id);else if(sel.size<e.n)sel.add(id);else{sel.delete([...sel][0]);sel.add(id)}draw()}));
    $('#xGo').addEventListener('click',()=>{const us2=[...sel].map(getU);if(expSend(e,us2)){sfx('coin');closeModal();toast(`Sent: back in ${e.h} h`,'good');if(tab==='quests')renderQuests()}})};
  draw()}
