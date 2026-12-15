/* ===================== SEASON PASS (v4.5) =====================
   A free monthly pass. Each calendar month (local time) is a season with its own theme (name and colour).
   Season XP comes from quests: daily quests, the daily bonus, the daily login, dungeon quests, achievements and
   expeditions. Every SS_XP points is a tier; each of the SS_TIERS tiers has a free reward to claim.
   Past the last tier, every SS_BX_XP more points opens a Bonus Chest (up to SS_BX_MAX a season).
   When a new month starts, anything reached but not claimed is given automatically (never lost), then the pass starts over.
   Save: S.ss = {id:'YYYY-MM', xp, cl:[claimed tier numbers], bx:bonus chests claimed, fin:1 once the last tier is reached,
   got:{...} rewards given automatically at the last season change (shown once, then cleared)}  (ssDefaults() + fixSeason() in fix()).
   SS_THEMES is indexed by month (0-11), SS_RW by tier: keep both 12 and SS_TIERS long. */
const SS_TIERS=30,SS_XP=500,SS_BX_XP=1000,SS_BX_MAX=5,SS_BX_RW={gems:50};
// Season XP for each source
const SS_GAIN={daily:100,bonus:150,login:50,dungeon:100,ach:50,exp:25};
// v4.8: Season XP from playing too (through track(): stat key -> XP each), up to SS_PLAY_CAP a day.
// Before this only claimed quests gave Season XP, so players who just played stayed on tier 0.
const SS_PLAY={waves:4,bosses:15,summons:2,tdWaves:3,dgClears:30,arWins:25,riftClears:30,wbRuns:30,gtBoss:10},SS_PLAY_CAP=300;
const SS_THEMES=[
 {n:'Frostbound',  c:'#9fe3ff',d:'Ice on the gate, fire in the heart.'},
 {n:'Heartfire',   c:'#ff7aa0',d:'Bonds forged in battle burn the brightest.'},
 {n:'Stormbreak',  c:'#ffd23a',d:'Thunder rolls across the Hollow.'},
 {n:'Bloomtide',   c:'#7fd36a',d:'The old roots wake up.'},
 {n:'Skyforge',    c:'#7cc4ff',d:'Steel tempered in the high winds.'},
 {n:'Sunspire',    c:'#ffb347',d:'The longest days, the boldest heroes.'},
 {n:'Tidecaller',  c:'#5ac8ff',d:'The deep sea answers the summons.'},
 {n:'Emberfall',   c:'#ff8a4a',d:'Sparks rain over the battlefield.'},
 {n:'Harvest Moon',c:'#e8b04a',d:'Gather your strength for the dark months.'},
 {n:'Hollow Night',c:'#b36bff',d:'Shadows grow long at the gate.'},
 {n:'Ironleaf',    c:'#c9a06a',d:'Hold the line as the leaves fall.'},
 {n:'Starfall',    c:'#f6c85a',d:'Wishes fall from a winter sky.'}];
// free rewards, tier 1 to 30 (modest: about 1,150 gems and 10 Summon Tickets for a full season)
const SS_RW=[
 {gems:60},{dice:2},{tome:4},{wisdom:1},{ticket:1,gems:100},
 {gems:60},{orb:1},{dice:2},{fortune:1},{ticket:2,egg:1},
 {gems:80},{tome:5},{orb:1},{dice:3},{ticket:1,gems:120},
 {gems:80},{luck:1},{gtome:1},{orb:2},{ticket:2,shard:2},
 {gems:100},{dice:3},{egg:1},{orb:2},{ticket:1,gems:150},
 {gems:100},{gtome:1},{mutagen:1},{shard:2},{ticket:3,egg:2,gems:300}];

function ssDefaults(){return {id:'',xp:0,cl:[],bx:0,fin:0,got:null,pd:0,pdy:''}}
function fixSeason(s){
  const P=s.ss&&typeof s.ss==='object'&&!Array.isArray(s.ss)?s.ss:ssDefaults();
  P.id=typeof P.id==='string'&&/^\d{4}-\d{2}$/.test(P.id)?P.id:'';
  P.xp=isFinite(+P.xp)?Math.max(0,Math.min(1e7,Math.floor(+P.xp))):0;
  P.cl=Array.isArray(P.cl)?[...new Set(P.cl.map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=SS_TIERS))].sort((a,b)=>a-b):[];
  P.bx=isFinite(+P.bx)?Math.max(0,Math.min(SS_BX_MAX,Math.floor(+P.bx))):0;
  P.fin=P.fin?1:0;
  P.pdy=typeof P.pdy==='string'?P.pdy:'';P.pd=isFinite(+P.pd)?Math.max(0,Math.min(SS_PLAY_CAP,Math.floor(+P.pd))):0;
  if(P.got&&(typeof P.got!=='object'||Array.isArray(P.got)))P.got=null;
  if(P.got){const g={};for(const k in P.got){const v=+P.got[k];if(isFinite(v)&&v>0&&(k==='gold'||k==='gems'||ITEMS[k]))g[k]=Math.floor(v)}P.got=Object.keys(g).length?g:null}
  s.ss=P;
}
const ssMonth=()=>today().slice(0,7);
function ssTheme(id){const m=+String(id||ssMonth()).slice(5,7);return SS_THEMES[(isFinite(m)&&m>=1&&m<=12?m:1)-1]}
function ssEnds(){const n=new Date();return new Date(n.getFullYear(),n.getMonth()+1,1).getTime()}
const ssTier=xp=>Math.min(SS_TIERS,Math.floor(xp/SS_XP));
const ssBxOpen=P=>Math.min(SS_BX_MAX,Math.floor(Math.max(0,P.xp-SS_TIERS*SS_XP)/SS_BX_XP));
// tiers reached but not claimed, and bonus chests ready
function ssReady(){try{const P=ssState(),t=ssTier(P.xp);let n=0;for(let i=1;i<=t;i++)if(!P.cl.includes(i))n++;return n+Math.max(0,ssBxOpen(P)-P.bx)}catch(e){logErr(e,'season ready');return 0}}
function addRw(tot,rw){for(const k in rw)tot[k]=(tot[k]||0)+rw[k];return tot}
// the current season; on a new month, give whatever was left unclaimed and start over
function ssState(){
  const P=S.ss,id=ssMonth();
  if(P.id!==id){
    if(P.id){const t=ssTier(P.xp),tot={};
      for(let i=1;i<=t;i++)if(!P.cl.includes(i))addRw(tot,SS_RW[i-1]);
      for(let i=P.bx;i<ssBxOpen(P);i++)addRw(tot,SS_BX_RW);
      if(Object.keys(tot).length){grant(tot);P.got=addRw(P.got||{},tot)}}
    P.id=id;P.xp=0;P.cl=[];P.bx=0;P.fin=0;mark();badgeDirty=true;
  }
  return P;
}
// Season XP from a quest-like source (SS_GAIN key)
function ssAdd(src){const n=SS_GAIN[src];if(n)ssGive(n)}
// Season XP from playing (called by track()); at most SS_PLAY_CAP a day
function ssPlayToday(){const P=S.ss,d=today();if(P.pdy!==d){P.pdy=d;P.pd=0}return P.pd}
function ssPlay(k,cnt){
  try{const per=SS_PLAY[k];if(!per||!(cnt>0)||!S.ss)return;ssState();const used=ssPlayToday(),n=Math.min(Math.round(per*cnt),SS_PLAY_CAP-used);if(n<=0)return;
    S.ss.pd=used+n;ssGive(n)}catch(e){logErr(e,'season play xp')}
}
function ssGive(n){
  try{const P=ssState(),t0=ssTier(P.xp),b0=ssBxOpen(P);P.xp=Math.min(1e7,P.xp+n);const t1=ssTier(P.xp);
    if(t1>=SS_TIERS&&!P.fin){P.fin=1;S.st.ssDone=(S.st.ssDone||0)+1}
    S.st.ssXP=(S.st.ssXP||0)+n;mark();badgeDirty=true;
    if(t1>t0)setTimeout(()=>toast(`<b>Season Pass:</b> tier ${t1} reached! Claim ${rwHTML(SS_RW[t1-1])} on the Quests tab.`,'gold',3200),350);
    else if(ssBxOpen(P)>b0)setTimeout(()=>toast(`<b>Season Pass:</b> a Bonus Chest is ready on the Quests tab.`,'gold',3000),350);
  }catch(e){logErr(e,'season xp')}
}
function ssClaim(i){
  const P=ssState();if(i<1||i>ssTier(P.xp)||P.cl.includes(i))return null;
  P.cl.push(i);P.cl.sort((a,b)=>a-b);const rw=SS_RW[i-1];grant(rw);badgeDirty=true;return rw;
}
function ssClaimAll(){const P=ssState(),tot={};for(let i=1;i<=ssTier(P.xp);i++){const rw=ssClaim(i);if(rw)addRw(tot,rw)}
  while(P.bx<ssBxOpen(P)){P.bx++;grant(SS_BX_RW);addRw(tot,SS_BX_RW)}return tot}
function ssRwCell(rw){return Object.keys(rw).map(k=>`<span class="ssr">${ic(k,'s')}<b class="num">${fmt(rw[k])}</b></span>`).join('')}
function ssHTML(){
  try{
  const P=ssState(),T=ssTheme(P.id),t=ssTier(P.xp),inT=t>=SS_TIERS?SS_XP:P.xp-t*SS_XP,ready=ssReady(),left=ssEnds()-Date.now();
  const cells=SS_RW.map((rw,k)=>{const i=k+1,got=P.cl.includes(i),can=i<=t&&!got;
    return `<button type="button" class="sst${got?' got':''}${can?' can':''}${i>t?' lk':''}${i%5===0?' big':''}" data-sst="${i}" ${can?'':'aria-disabled="true"'} title="Tier ${i}: ${esc(Object.keys(rw).map(x=>fmt(rw[x])+' '+iname(x)).join(', '))}"><span class="ssn">${i}</span><span class="ssrw">${ssRwCell(rw)}</span><span class="sss">${got?'Claimed':can?'Claim':i===t+1?`${fmt(inT)}/${SS_XP}`:'&nbsp;'}</span></button>`}).join('');
  const bxOpen=ssBxOpen(P),bxCan=bxOpen>P.bx,bxXP=t>=SS_TIERS?(P.xp-SS_TIERS*SS_XP)-bxOpen*SS_BX_XP:0;
  const bonus=t>=SS_TIERS?`<div class="ssbx${bxCan?' can':''}"><span>${ic('gems','s')} <b>Bonus Chest</b> every ${fmt(SS_BX_XP)} Season XP past tier ${SS_TIERS}: ${rwHTML(SS_BX_RW)} <span class="mute num">(${P.bx}/${SS_BX_MAX} opened${!bxCan&&bxOpen<SS_BX_MAX?`, next ${fmt(Math.max(0,bxXP))}/${fmt(SS_BX_XP)}`:''})</span></span>${bxCan?`<button class="btn sm gold" id="ssBx">Open</button>`:''}</div>`:'';
  const got=P.got?`<div class="ssgot"><span>Last season's unclaimed rewards were added for you: ${rwHTML(P.got)}</span><button class="btn sm" id="ssGotX">OK</button></div>`:'';
  const pd=P.pdy===today()?P.pd:0;
  const nxt=t<SS_TIERS?`Next: tier ${t+1} ${rwHTML(SS_RW[t])}`:'Every tier reached!';
  return `<div class="panel sec sspass" id="ssP" style="--ssc:${T.c}"><div class="ph"><div style="min-width:0"><div class="eyebrow" style="color:${T.c}">Season Pass · free · ends in <span class="num" id="ssT">${fmtDays(left/1000)}</span></div><h3 style="margin-top:2px">${esc(T.n)} <span class="mute num" style="font-size:13px;font-weight:600">Tier ${t} / ${SS_TIERS}</span></h3></div>
   <button class="btn sm ${ready?'gold':''}" id="ssAll" ${ready?'':'disabled'}>${ready?`Claim all (${ready})`:'Nothing to claim'}</button></div>
   ${got}
   <p class="mute" style="font-size:12.5px;margin:2px 0 6px">${esc(T.d)} ${nxt}</p>
   <div class="prog ssprog"><i style="width:${Math.min(100,inT/SS_XP*100)}%"></i></div>
   <div class="sstrack" id="ssTrack">${cells}</div>
   ${bonus}
   <div class="ssplay"><span>Season XP from playing today</span><div class="prog g" style="flex:1"><i style="width:${pd/SS_PLAY_CAP*100}%"></i></div><b class="num">${pd}/${SS_PLAY_CAP}</b></div>
   <p class="mute" style="font-size:12px;margin-top:8px">Playing earns Season XP (up to ${SS_PLAY_CAP} a day): ${SS_PLAY.waves} a wave, ${SS_PLAY.bosses} a boss, ${SS_PLAY.summons} a hero summoned, ${SS_PLAY.tdWaves} a Defense wave, and ${SS_PLAY.dgClears} for a dungeon, Rift or World Boss run, ${SS_PLAY.arWins} for an Arena win. Quests give more: daily quests ${SS_GAIN.daily}, the daily bonus ${SS_GAIN.bonus}, the daily login ${SS_GAIN.login}, dungeon quests ${SS_GAIN.dungeon}, achievements ${SS_GAIN.ach}, expeditions ${SS_GAIN.exp}. ${fmt(SS_XP)} XP a tier. A new season starts each month, and anything you reached but didn't claim is given to you then.</p></div>`;
  }catch(e){logErr(e,'season panel');return ''}
}
function bindSeason(){
  try{const tr=$('#ssTrack');if(!tr)return;
  $$('#ssTrack [data-sst]').forEach(b=>b.addEventListener('click',()=>{const rw=ssClaim(+b.dataset.sst);if(!rw)return;save();sfx('coin');toast(`Season Pass tier ${b.dataset.sst}: ${rwHTML(rw)}`,'gold');renderQuests();renderBadge();try{petButton()}catch(e){}}));
  const a=$('#ssAll');if(a)a.addEventListener('click',()=>{const tot=ssClaimAll();if(!Object.keys(tot).length)return;save();sfx('coin');toast(`Season Pass: ${rwHTML(tot)}`,'gold',3200);renderQuests();renderBadge();try{petButton()}catch(e){}});
  const bx=$('#ssBx');if(bx)bx.addEventListener('click',()=>{const P2=ssState();if(P2.bx>=ssBxOpen(P2))return;P2.bx++;grant(SS_BX_RW);save();sfx('coin');toast(`Bonus Chest: ${rwHTML(SS_BX_RW)}`,'gold');renderQuests();renderBadge()});
  const gx=$('#ssGotX');if(gx)gx.addEventListener('click',()=>{S.ss.got=null;save();renderQuests()});
  }catch(e){logErr(e,'season bind')}
}
