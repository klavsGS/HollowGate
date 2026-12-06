/* ===================== WINTER FESTIVAL (v3.1) =====================
   Runs every year from 1 December to 6 January (local date) and switches itself off on 7 January.
   Save: S.ev = {id, flakes, day, today, cal, calDay, buy, earned}  (defaults() + fixEv() in fix()).
   - id: the festival season ('w2026' for Dec 2026 to Jan 2027). A new season resets the calendar and shop limits
     but keeps unspent Snowflakes.
   - flakes: Snowflake currency. Earned in battle, capped at WIN_CAP a day (day/today).
   - cal: gifts opened (0..24), one per calendar day (calDay).
   - buy: {shopId: count bought this season}.
   Winter heroes are CH entries with ev:'winter'. They are left out of the normal summon pools (byRarity) and come
   from the Winter banner, the calendar and the festival shop. */
const WIN_CAP=400,WIN_GIFTS=24;
const WIN_HOLLY=CH.findIndex(c=>c.ev==='winter'&&c.r===4),WIN_BOREALIS=CH.findIndex(c=>c.ev==='winter'&&c.r===5);
function winterOn(d){d=d||new Date();const m=d.getMonth();return m===11||(m===0&&d.getDate()<=6)}
function winterSeason(d){d=d||new Date();return 'w'+(d.getMonth()===11?d.getFullYear():d.getFullYear()-1)}
// the moment the festival ends (7 January 00:00 local)
function winterEnds(d){d=d||new Date();const y=d.getMonth()===11?d.getFullYear()+1:d.getFullYear();return new Date(y,0,7).getTime()}
const fmtDays=s=>{s=Math.max(0,s);const d=Math.floor(s/86400);return d>=1?`${d}d ${Math.floor(s%86400/3600)}h`:fmtT(s)};
// calendar gifts: 'flake' = Snowflakes, 'hero' = a copy of Holly Frostbell (gift 7)
const WIN_CAL=[
 {gems:100},{gold:5000},{dice:3},{ticket:1},{flake:150},{orb:1},{hero:1},{tome:5},{gems:150},{shard:1},{luck:1},{ticket:2},
 {flake:250},{dice:5},{gtome:2},{fortune:1},{gems:200},{orb:2},{shard:2},{wisdom:1},{ticket:3},{flake:400},{mutagen:1},{gems:500,ticket:5}];
// festival shop (append-only ids; prices in Snowflakes; lim = per season)
const WIN_SHOP=[
 {id:'borealis',hero:'b',p:6000,lim:1},
 {id:'holly',hero:'h',p:1500,lim:2},
 {id:'ticket',k:'ticket',n:1,p:150,lim:10},
 {id:'shard',k:'shard',n:1,p:400,lim:5},
 {id:'orb',k:'orb',n:1,p:250,lim:5},
 {id:'dice',k:'dice',n:3,p:120,lim:10},
 {id:'gtome',k:'gtome',n:1,p:300,lim:5},
 {id:'luck',k:'luck',n:1,p:200,lim:3},
 {id:'gems',k:'gems',n:100,p:200,lim:5}];
function evDefaults(){return {id:'',flakes:0,day:'',today:0,cal:0,calDay:'',buy:{},earned:0}}
function fixEv(s){
  const e=s.ev&&typeof s.ev==='object'&&!Array.isArray(s.ev)?s.ev:evDefaults();
  e.id=typeof e.id==='string'?e.id:'';e.day=typeof e.day==='string'?e.day:'';e.calDay=typeof e.calDay==='string'?e.calDay:'';
  e.flakes=isFinite(+e.flakes)?Math.max(0,Math.floor(+e.flakes)):0;e.today=isFinite(+e.today)?Math.max(0,Math.floor(+e.today)):0;
  e.earned=isFinite(+e.earned)?Math.max(0,Math.floor(+e.earned)):0;
  e.cal=Math.max(0,Math.min(WIN_GIFTS,e.cal|0));
  const b={};if(e.buy&&typeof e.buy==='object')for(const it of WIN_SHOP){const n=e.buy[it.id]|0;if(n>0)b[it.id]=Math.min(it.lim,n)}e.buy=b;
  s.ev=e;
}
// start a new season's calendar and shop limits when the festival comes round again
function evSync(){const e=S.ev;if(!winterOn())return;const id=winterSeason();if(e.id!==id){e.id=id;e.cal=0;e.calDay='';e.buy={}}
  const td=today();if(e.day!==td){e.day=td;e.today=0}}
function evAdd(n){
  if(!winterOn()||!(n>0))return 0;evSync();const e=S.ev;
  n=Math.min(Math.floor(n),WIN_CAP-e.today);if(n<=0)return 0;
  e.flakes+=n;e.today+=n;e.earned+=n;return n;
}
// battle hook: called on every campaign wave clear
function evWave(w){try{const n=evAdd(w===10?15:3);if(n)feedAdd('flake',n)}catch(e){logErr(e,'winter wave')}}
function evGiftReady(){if(!winterOn())return false;evSync();return S.ev.cal<WIN_GIFTS&&S.ev.calDay!==today()}
function evRwHTML(rw){return Object.keys(rw).map(k=>k==='hero'?`<span style="display:inline-flex;align-items:center;gap:3px"><img class="ic s hero" src="${heroURI(WIN_HOLLY,0,0,0)}" alt="">${esc(short(CH[WIN_HOLLY].n))}</span>`:`<span style="display:inline-flex;align-items:center;gap:3px">${ic(k,'s')}${fmt(rw[k])}</span>`).join(' ')}
// give one winter hero (returns the unit, or null when storage is full)
function evGiveHero(cid){
  if(S.units.length>=S.storage)return null;
  const u=mkUnit(cid,S.uid++,luck());
  if(!S.seen[u.c]){S.seen[u.c]=1;S.gems+=RAR[CH[cid].r].idx}
  S.units.push(u);if(S.team.length<4){S.team.push(u.id);startBattle()}
  S.st.best=Math.max(S.st.best,CH[cid].r);badgeDirty=true;return u;
}
function evGrant(rw){
  const r=Object.assign({},rw);
  if(r.flake){S.ev.flakes+=r.flake;delete r.flake}
  let u=null;if(r.hero){u=evGiveHero(WIN_HOLLY);delete r.hero}
  grant(r);return u;
}
function openGift(){
  if(!evGiftReady())return;const i=S.ev.cal,rw=WIN_CAL[i];
  if(rw.hero&&S.units.length>=S.storage){openStorage(true);toast('Make room for a hero first: this gift is Holly Frostbell.','bad',4000);return}
  S.ev.cal=i+1;S.ev.calDay=today();const u=evGrant(rw);save();sfx('coin');
  toast(`Gift ${i+1} of ${WIN_GIFTS}: ${evRwHTML(rw)}`,'gold',3600);renderQuests();
  if(u&&S.set.cut)playCut('r',u);
}
function winterHTML(){
  if(!winterOn())return '';evSync();const e=S.ev,ready=evGiftReady(),left=winterEnds()-Date.now();
  const cells=WIN_CAL.map((rw,i)=>{const done=i<e.cal,now=ready&&i===e.cal,k=Object.keys(rw)[0];
    return `<div class="wday${done?' done':''}${now?' now':''}${i===WIN_GIFTS-1?' big':''}" title="Gift ${i+1}"><b>${i+1}</b>${k==='hero'?`<img class="ic l hero" src="${heroURI(WIN_HOLLY,0,0,0)}" alt="">`:ic(k==='flake'?'flake':k,'l')}</div>`}).join('');
  const next=e.cal<WIN_GIFTS?WIN_CAL[e.cal]:null;
  return `<div class="panel sec winter" id="winterP"><div class="ph"><div><div class="eyebrow" style="color:#bfe8ff">Winter Festival · ends in <span class="num" id="winT">${fmtDays(left/1000)}</span></div><h3 style="margin-top:2px">${ic('flake','s')} <span class="num" id="winF">${fmt(e.flakes)}</span> Snowflakes</h3></div>
   <div class="acts" style="margin:0"><button class="btn sm pri" id="winShop">Festival shop</button><button class="btn sm" id="winBan">Winter banner</button></div></div>
   <p class="mute" style="font-size:12.5px">Battles drop Snowflakes: 3 a wave, 15 for a boss, more from the World Boss and new Trial Tower floors. Today ${fmt(e.today)} / ${WIN_CAP}.</p>
   <div class="prog" style="margin:6px 0 10px"><i style="width:${Math.min(100,e.today/WIN_CAP*100)}%;background:linear-gradient(90deg,#9fe3ff,#ffffff)"></i></div>
   <div class="ph" style="margin-top:4px"><h3 style="font-size:15px">Festive calendar · ${e.cal}/${WIN_GIFTS}</h3><button class="btn sm ${ready?'gold':''}" id="winGift" ${ready?'':'disabled'}>${e.cal>=WIN_GIFTS?'All gifts opened':ready?`Open gift ${e.cal+1}`:'Next gift tomorrow'}</button></div>
   <div class="wcal">${cells}</div>
   <p class="mute" style="font-size:12px;margin-top:8px">${next?`Next gift: ${evRwHTML(next)}. `:''}One gift a day you play, no streak needed. Gift 7 is the Legendary hero Holly Frostbell.</p></div>`;
}
function bindWinter(){
  if(!$('#winterP'))return;
  $('#winGift').addEventListener('click',openGift);
  $('#winShop').addEventListener('click',openWinterShop);
  $('#winBan').addEventListener('click',()=>{S.banner='win';save();showTab('summon')});
}
function winShopCard(it){
  const e=S.ev,n=e.buy[it.id]||0,out=n>=it.lim,cid=it.hero==='b'?WIN_BOREALIS:it.hero==='h'?WIN_HOLLY:-1,can=!out&&e.flakes>=it.p;
  const top=cid>=0?`<img class="ic l hero" src="${heroURI(cid,0,0,0)}" alt=""><div style="min-width:0"><div class="n">${esc(short(CH[cid].n))}</div><div class="qty r${CH[cid].r}" style="color:${RAR[CH[cid].r].c}">${RAR[CH[cid].r].n} hero</div></div>`
    :`${ic(it.k,'l')}<div style="min-width:0"><div class="n">${esc(iname(it.k))}</div><div class="qty">x${fmt(it.n)}</div></div>`;
  const d=cid>=0?esc(CH[cid].lore):it.k==='gems'?'A small pile of gems.':esc(ITEMS[it.k]?ITEMS[it.k].d:'');
  return `<div class="icard${out?' sold':''}"><div class="top">${top}</div><div class="d">${d}</div><div class="mute" style="font-size:11px">${it.lim-n} of ${it.lim} left this festival</div><button class="btn sm pri" data-wsh="${it.id}" ${can?'':'disabled'}>${out?'Sold out':`${ic('flake','s')} ${fmt(it.p)}`}</button></div>`;
}
function openWinterShop(){
  if(!winterOn())return;evSync();
  openModal(`<div class="ph"><div><div class="eyebrow" style="color:#bfe8ff">Winter Festival</div><h2 style="margin:2px 0">Festival shop</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <p class="mute" style="font-size:12.5px;margin-bottom:10px">You have ${ic('flake','s')} <b class="num">${fmt(S.ev.flakes)}</b> Snowflakes. Unspent Snowflakes are kept for next winter.</p>
   <div class="igrid">${WIN_SHOP.map(winShopCard).join('')}</div>`,'','wide');
  $('#mClose').addEventListener('click',closeModal);
  $$('#modal [data-wsh]').forEach(b=>b.addEventListener('click',()=>buyWinter(b.dataset.wsh)));
}
async function buyWinter(id){
  const it=WIN_SHOP.find(x=>x.id===id),e=S.ev;if(!it||!winterOn())return;
  if((e.buy[id]||0)>=it.lim||e.flakes<it.p)return;
  if(it.hero&&S.units.length>=S.storage){closeModal();openStorage(true);return}
  e.flakes-=it.p;e.buy[id]=(e.buy[id]||0)+1;
  let u=null;if(it.hero)u=evGiveHero(it.hero==='b'?WIN_BOREALIS:WIN_HOLLY);else grant({[it.k]:it.n});
  save();sfx('coin');toast(`Bought ${it.hero?esc(short(CH[u.c].n)):`${fmt(it.n)}x ${esc(iname(it.k))}`}`,'good');
  if(tab==='quests')renderQuests();
  if(u&&S.set.cut){closeModal();await playCut('r',u)}else openWinterShop();
}
// snow over the battlefield during the festival (CSS only, off with "Effects")
function winterTheme(){const f=$('#field');if(f)f.classList.toggle('winter',winterOn()&&!!S.set.vfx)}
