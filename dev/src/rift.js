/* ===================== HOLLOW RIFT (v3.6) =====================
   A roguelike run, after AFK Arena's Arcane Labyrinth and the run maps of roguelike deckbuilders.
   - Spend a Rift Key (2 a day, they stack up to 4) to open a run on a tier. Your current team goes in and stays for the run.
   - The map has 8 rows of three lanes and a Rift Lord at the top. Each step you pick one of the (up to 3) rooms above you:
     Fight, Elite (drops a relic), Shrine (pick 1 of 3 relics), Spring (heal and revive), Chest, Mystery (a choice).
   - Hero HP carries over between fights, so the route matters. Relics stack buffs for the whole run.
   - Rift Shards from every room, spent in the Rift Shop (weekly stock). Beating the Rift Lord unlocks the next tier.
   Fights reuse the battle engine as B.rift = {r,x,kind} with Trial-style enemy scaling (B.trialL, eHP/eDMG).
   Save: S.rift = {day, keys, run, best, tier, clears, runs, wk, bought:{}}  (riftDefaults() + fixRift() in fix()).
   run = {t, seed, map:[string per row], r, x, team:[uid], hp:{uid:0..1}, relics:[id], shards, done:[["r,x"]], offer, ev}  */
const RIFT_ROWS=8,RIFT_TIERS=30,RIFT_KEYS=2,RIFT_KEYS_MAX=4;
const RIFT_ROOM={
 f:{n:'Fight',tip:'A pack of rift monsters.'},
 e:{n:'Elite',tip:'A tougher fight. Win a relic.'},
 s:{n:'Shrine',tip:'Choose 1 of 3 relics.'},
 h:{n:'Spring',tip:'Heal every hero 50% and revive the fallen.'},
 c:{n:'Chest',tip:'Rift Shards and gold.'},
 m:{n:'Mystery',tip:'Something strange. You choose what to do.'},
 v:{n:'Merchant',tip:'Spend the shards you found on relics or healing.'},
 b:{n:'Rift Lord',tip:'The boss of this rift.'}};
// relics: append-only ids. r: 0 common, 1 rare, 2 epic, 3 cursed (Mystery only)
const RIFT_RELICS=[
 {id:'ember',  n:'Ember Heart',     r:0,d:'+20% damage',fx:{dmg:20}},
 {id:'stone',  n:'Stoneblood',      r:0,d:'+25% max HP',fx:{hp:25}},
 {id:'keen',   n:'Keen Edge',       r:0,d:'+8% crit chance',fx:{cr:8}},
 {id:'brutal', n:'Brutal Grip',     r:0,d:'+0.4x crit damage',fx:{cdm:.4}},
 {id:'quick',  n:'Quickened Pulse', r:0,d:'Attacks 12% faster',fx:{spd:12}},
 {id:'fang',   n:'Vampire Fang',    r:1,d:'6% lifesteal',fx:{ls:6}},
 {id:'thorns', n:'Bramble Mail',    r:0,d:'Reflects 20% of damage taken',fx:{th:20}},
 {id:'phoenix',n:'Phoenix Feather', r:2,d:'Once a fight, a fallen hero rises with 40% HP',fx:{phx:40}},
 {id:'ward',   n:'Warding Sigil',   r:1,d:'Start every fight with a shield of 20% HP',fx:{shield:20}},
 {id:'dew',    n:'Morning Dew',     r:0,d:'Heal 15% HP after every fight',fx:{after:15}},
 {id:'slayer', n:'Giant Slayer',    r:1,d:'+35% damage to elites and the Rift Lord',fx:{big:35}},
 {id:'iron',   n:'Iron Will',       r:1,d:'Take 12% less damage',fx:{iron:12}},
 {id:'swift',  n:'Feather Step',    r:0,d:'+10% dodge chance',fx:{dodge:10}},
 {id:'fury',   n:'Fury Totem',      r:1,d:'+30% damage below half HP',fx:{berserk:30}},
 {id:'rune',   n:'Rune of Haste',   r:1,d:'Abilities charge 20% faster',fx:{cd:20}},
 {id:'idol',   n:'Shard Idol',      r:0,d:'+50% Rift Shards',fx:{shards:50}},
 {id:'wind',   n:'Second Wind',     r:2,d:'Fallen heroes rise with 30% HP after every fight',fx:{revive:30}},
 {id:'glass',  n:'Glass Cannon',    r:3,d:'+45% damage, but -20% max HP',fx:{dmg:45,hp:-20}},
 {id:'titan',  n:'Titan\'s Burden', r:3,d:'+50% max HP, but attacks 10% slower',fx:{hp:50,spd:-10}},
 {id:'prism',  n:'Prism Shard',     r:1,d:'+7% damage for each element in your team',fx:{prism:7}},
 {id:'lucky',  n:'Lucky Coin',      r:1,d:'Shrines offer 4 relics instead of 3',fx:{lucky:1}},
 {id:'horn',   n:'War Horn',        r:0,d:'+10% damage and +10% max HP',fx:{dmg:10,hp:10}},
 {id:'vigor',  n:'Vigor Charm',     r:1,d:'+15% max HP, heal 10% after every fight',fx:{hp:15,after:10}},
 {id:'crown',  n:'Hollow Crown',    r:2,d:'+15% damage, max HP and attack speed',fx:{dmg:15,hp:15,spd:15}},
 {id:'storm',  n:'Storm Bottle',    r:2,d:'+12% crit chance and +0.6x crit damage',fx:{cr:12,cdm:.6}},
 {id:'blood',  n:'Blood Pact',      r:3,d:'+25% lifesteal, but heroes start fights at 80% HP or less',fx:{ls:25,cap:80}}];
const RR=Object.fromEntries(RIFT_RELICS.map(x=>[x.id,x]));
const RIFT_RC=['#c8d0e8','#5ab8ff','#c07cff','#ff5d73'],RIFT_RN=['Common','Rare','Epic','Cursed'];
// weekly Rift Shop (append-only ids)
const RIFT_SHOP=[
 {id:'orb',   rw:{orb:1},    p:30, lim:10},
 {id:'dice',  rw:{dice:3},   p:30, lim:10},
 {id:'ticket',rw:{ticket:1}, p:50, lim:10},
 {id:'gtome', rw:{gtome:1},  p:40, lim:5},
 {id:'shard', rw:{shard:1},  p:60, lim:5},
 {id:'gear',  gear:1,        p:80, lim:3, n:'Epic or better gear'},
 {id:'mutagen',rw:{mutagen:1},p:100,lim:2},
 {id:'h_sable', hero:'Sable, Riftwalker',        p:500, lim:1},
 {id:'h_lumen', hero:'Lumen, the Shardbound',    p:1000,lim:1},
 {id:'h_varkhul',hero:'Varkhul, Breaker of Gates',p:1800,lim:1}];
const riftHeroId=it=>CH.findIndex(c=>c.ev==='rift'&&c.n===it.hero);
const riftL=(t,r)=>dgL(t)+Math.max(0,r);// one enemy level per room climbed
// v3.9: a weekly Rift Omen changes the rules for every run that week (stored on the run when it starts)
const RIFT_OMENS=[
 {k:'blood',n:'Blood Moon',d:'Enemies hit 20% harder, but every room gives 40% more Rift Shards.',edmg:20,shards:40},
 {k:'gild', n:'Gilded Rift',d:'Chests are twice as common and hold 50% more.',chest:1},
 {k:'storm',n:'Relic Storm',d:'Shrines and elites offer 4 relics.',more:1},
 {k:'iron', n:'Iron Tide',d:'Enemies have 30% more HP, but every room gives 40% more Rift Shards.',ehp:30,shards:40}];
const riftOmenNow=()=>RIFT_OMENS[((wbWeek()%RIFT_OMENS.length)+RIFT_OMENS.length)%RIFT_OMENS.length];
const riftOmen=run=>RIFT_OMENS.find(o=>o.k===(run&&run.omen))||null;

function riftDefaults(){return {day:'',keys:RIFT_KEYS,run:null,best:0,tier:0,clears:0,runs:0,wk:-1,bought:{}}}
function fixRift(s){
  const d=riftDefaults();if(!s.rift||typeof s.rift!=='object')s.rift=d;const R=s.rift;
  for(const k of Object.keys(d))if(R[k]===undefined||(typeof d[k]==='number'&&!Number.isFinite(R[k])))R[k]=d[k];
  R.keys=Math.max(0,Math.min(9,R.keys|0));/* daily refills stop at 4; codes can go above */R.best=Math.max(0,Math.min(RIFT_TIERS,R.best|0));R.tier=Math.max(0,Math.min(RIFT_TIERS,R.tier|0));
  if(!R.bought||typeof R.bought!=='object')R.bought={};
  const r=R.run;
  if(r){const ok=r&&Array.isArray(r.map)&&r.map.length===RIFT_ROWS+1&&r.map.every(x=>typeof x==='string'&&x.length===3)&&Number.isInteger(r.r)&&Number.isInteger(r.x)&&Array.isArray(r.team)&&r.team.length&&Array.isArray(r.relics)&&r.hp&&typeof r.hp==='object';
    if(!ok)R.run=null;else{r.relics=r.relics.filter(id=>RR[id]);r.shards=Math.max(0,r.shards|0);if(!Array.isArray(r.done))r.done=[];if(!(r.t>=1&&r.t<=RIFT_TIERS))r.t=1;
      for(const k of Object.keys(r.hp)){const v=+r.hp[k];r.hp[k]=Number.isFinite(v)?Math.max(0,Math.min(1,v)):1}
      if(r.omen!==undefined&&!['blood','gild','storm','iron'].includes(r.omen))delete r.omen;
      if(r.shop){const ok2=r.shop&&Array.isArray(r.shop.items)&&r.shop.items.every(x=>x&&RR[x.id]&&x.p>0)&&r.shop.heal>0;if(!ok2)r.shop=null}
      if(r.ev&&!['altar','gamble','stash','light','fountain','statue'].includes(r.ev))r.ev=null}}
}
function riftState(){const R=S.rift,t=today(),w=wbWeek();
  if(R.day!==t){if(R.day)R.keys=Math.max(R.keys,Math.min(RIFT_KEYS_MAX,R.keys+RIFT_KEYS));R.day=t;mark()}
  if(R.wk!==w){R.wk=w;R.bought={};mark()}
  return R}
// the tier that suits your team: enemies about as strong as your heroes' average level
// the tier that suits your team: its damage clears a room in about 8 seconds, and its HP can take that long a fight
function riftRec(){const team=teamUnits();if(!team.length)return 1;
  let dps=0,hp=0;try{const au=teamAuras(team);for(const u of team){const a=mkAlly(u,0,au.fort);dps+=a.d*(1+(au.dmg||0)/100)*(1+a.cr/100*(a.cdm-1))/a.sp;hp+=a.max}}catch(e){return 1}
  let t=1;while(t<RIFT_TIERS){const L=dgL(t+1)+4;if(dps<eHP(L)*.8||hp<eDMG(L)*9)break;t++}return t}
function riftMaxTier(){const dg=S.dg&&S.dg.best?Math.max(0,...Object.values(S.dg.best)):0;return Math.max(1,Math.min(RIFT_TIERS,Math.max(S.rift.best+1,Math.floor(dg*.8),riftRec()+2)))}
function riftTierNow(){const m=riftMaxTier(),t=S.rift.tier|0;return t>=1&&t<=m?t:Math.min(m,riftRec())}
let riftRnd=null;
function riftRng(seed){let s=(seed>>>0)||1;return ()=>(s=(s*16807)%2147483647)/2147483647}
function riftMap(seed,omen){
  const R=riftRng(seed),rows=[],ch=omen==='gild'?2:1;
  const pick=(w)=>{let x=R()*w.reduce((a,b)=>a+b[1],0);for(const [k,v] of w){x-=v;if(x<=0)return k}return w[0][0]};
  for(let r=0;r<RIFT_ROWS;r++){
    let row='';
    for(let x=0;x<3;x++){
      if(x!==1&&r>0&&R()<.22){row+='-';continue}// the middle lane is always open, so every room leads on
      let k;
      if(r===0)k='f';
      else if(r===RIFT_ROWS-1)k=pick([['h',5],['s',4],['c',2*ch],['v',2]]);
      else k=pick([['f',44],['e',r>=2?16:0],['s',12],['h',r>=2?11:4],['c',9*ch],['m',10],['v',r>=2?7:0]]);
      row+=k}
    rows.push(row)}
  // at least one shrine on row 3 or 4, and one elite somewhere
  if(!rows[3].includes('s')&&!rows[4].includes('s'))rows[3]=rows[3].slice(0,2)+'s';
  if(!rows.some(r=>r.includes('e')))rows[5]='e'+rows[5].slice(1);
  rows.push('-b-');
  return rows}
function riftNext(run){// rooms you can step into
  if(run.r>=RIFT_ROWS)return[];
  const nr=run.r+1,row=run.map[nr];
  if(nr===RIFT_ROWS)return[[nr,1]];
  const out=[];for(let x=0;x<3;x++){if(row[x]==='-')continue;if(run.r<0||Math.abs(x-run.x)<=1)out.push([nr,x])}return out}
function riftTeam(run){return run.team.map(id=>getU(id)).filter(Boolean)}
function riftAlive(run){return riftTeam(run).filter(u=>(run.hp[u.id]==null?1:run.hp[u.id])>0)}
function riftFx(run){const f={};for(const id of run.relics){const x=RR[id];if(!x)continue;for(const k in x.fx)f[k]=(f[k]||0)+x.fx[k]}const o=riftOmen(run);if(o&&o.shards)f.shards=(f.shards||0)+o.shards;return f}

/* ---- run start / end ---- */
function riftStart(t){
  const R=riftState(),team=teamUnits();
  if(R.run)return openRift();
  if(!team.length)return toast('Add heroes to your team first.','bad');
  if(R.keys<1)return toast('No Rift Keys left. You get 2 more tomorrow.','bad');
  if(B&&(B.wb||B.trial||B.dg||B.ar||B.gt))return toast('Finish the fight you are in first.','bad');
  t=Math.max(1,Math.min(riftMaxTier(),t|0||riftTierNow()));
  R.keys--;R.runs++;R.tier=t;
  const seed=(Date.now()^Math.floor(Math.random()*1e9))>>>0;
  const om=riftOmenNow().k;
  R.run={t,seed,omen:om,map:riftMap(seed,om),r:-1,x:1,team:team.map(u=>u.id),hp:Object.fromEntries(team.map(u=>[u.id,1])),relics:[],shards:0,done:[],offer:null,ev:null};
  save();sfx('boss');openRift();
}
function riftFinish(won){
  const R=S.rift,run=R.run;if(!run)return;
  const t=run.t;let rw={};
  if(won){const first=t>R.best;R.clears++;if(first)R.best=t;
    rw={gems:60+t*12,gold:Math.round(2000*Math.pow(1.25,t))};if(first)rw.ticket=t%5===0?3:1;
    track('riftClears',1)}
  rw.rshard=run.shards;grant(rw);
  R.run=null;S.st.riftTop=Math.max(S.st.riftTop||0,won?t:0);save();badgeDirty=true;
  return rw;
}
function riftAbandon(){const run=S.rift.run;if(!run)return;const rw=riftFinish(false);
  openModal(`<div class="eyebrow" style="color:var(--mute)">Hollow Rift · tier ${run.t}</div><h2 style="margin:4px 0 6px">You left the rift</h2><p>You keep what you found: ${rwHTML(rw)}</p><div class="acts"><button class="btn" id="rfOk">OK</button></div>`);
  $('#rfOk').addEventListener('click',()=>openRift())}

/* ---- rooms ---- */
function riftEnter(r,x){
  const run=S.rift.run;if(!run)return;
  if(!riftNext(run).some(([a,b])=>a===r&&b===x))return;
  const k=run.map[r][x];
  if(k==='f'||k==='e'||k==='b'){riftFight(r,x,k);return}
  run.r=r;run.x=x;run.done.push(r+','+x);
  const t=run.t,fx=riftFx(run),sh=n=>Math.round(n*(1+(fx.shards||0)/100));
  if(k==='h'){for(const u of riftTeam(run)){const v=run.hp[u.id]==null?1:run.hp[u.id];run.hp[u.id]=v<=0?.3:Math.min(1,v+.5)}sfx('lvl');save();openRift('The spring heals your heroes by 50% and wakes the fallen.')}
  else if(k==='c'){const cm=run.omen==='gild'?1.5:1,n=sh(Math.round((14+t*3)*cm)),g=Math.round(400*Math.pow(1.2,t)*cm);run.shards+=n;S.gold+=g;sfx('coin');save();openRift(`The chest holds ${n} Rift Shards and ${fmt(g)} gold.`)}
  else if(k==='s'){riftOffer(run,'shrine');save();openRift()}
  else if(k==='v'){const R=riftRng(run.seed+r*53+x*7),pool=RIFT_RELICS.filter(x=>x.r<3&&!run.relics.includes(x.id));const items=[];
    for(let i=0;i<3&&pool.length;i++){const j=Math.floor(R()*pool.length);const rl=pool.splice(j,1)[0];items.push({id:rl.id,p:[25+t*2,45+t*3,70+t*4][rl.r]})}
    run.shop={items,heal:30+t*2,healed:false};save();openRift()}
  else if(k==='m'){const R=riftRng(run.seed+r*31+x),evs=['altar','gamble','stash','light','fountain','statue'];run.ev=evs[Math.floor(R()*evs.length)];save();openRift()}
}
function riftOffer(run,why){
  const R=riftRng(run.seed+run.r*97+run.x*13+run.relics.length*7),fx=riftFx(run);
  const om=riftOmen(run),n=(why==='shrine'&&fx.lucky)||(om&&om.more)?4:3,pool=RIFT_RELICS.filter(x=>x.r<3&&!run.relics.includes(x.id));
  const w=x=>why==='elite'?[3,4,3][x.r]:[6,3,1][x.r];
  const ids=[];for(let k=0;k<n&&pool.length;k++){let tot=pool.reduce((a,x)=>a+w(x),0),v=R()*tot,i=0;for(;i<pool.length-1;i++){v-=w(pool[i]);if(v<=0)break}ids.push(pool[i].id);pool.splice(i,1)}
  run.offer={ids,why};
}
function riftTake(id){const run=S.rift.run;if(!run||!run.offer||!run.offer.ids.includes(id))return;
  run.relics.push(id);run.offer=null;S.st.riftRelics=Math.max(S.st.riftRelics||0,run.relics.length);badgeDirty=true;
  // relics that change max HP change current HP by the same share (fractions stay)
  sfx('rare',2);save();openRift(`${RR[id].n}: ${RR[id].d}.`)}
function riftBuy(id){const run=S.rift.run;if(!run||!run.shop)return;
  if(id==='heal'){if(run.shop.healed||run.shards<run.shop.heal)return;run.shards-=run.shop.heal;run.shop.healed=true;for(const u of riftTeam(run)){const v=run.hp[u.id]==null?1:run.hp[u.id];if(v>0)run.hp[u.id]=Math.min(1,v+.4)}sfx('lvl');save();openRift('Your heroes are patched up: +40% HP.');return}
  const it=run.shop.items.find(x=>x.id===id);if(!it||it.sold||run.shards<it.p||run.relics.includes(id))return;run.shards-=it.p;it.sold=true;run.relics.push(id);S.st.riftRelics=Math.max(S.st.riftRelics||0,run.relics.length);
  sfx('rare',2);save();openRift(`Bought ${RR[id].n}: ${RR[id].d}.`)}
function riftEvent(choice){
  const run=S.rift.run;if(!run||!run.ev)return;const ev=run.ev,t=run.t;run.ev=null;let msg='';
  if(ev==='altar'){if(choice===1){const id=Math.random()<.5?'glass':run.relics.includes('glass')?'titan':'glass';if(!run.relics.includes(id)){run.relics.push(id);msg=`You take the ${RR[id].n}: ${RR[id].d}.`}else msg='The altar has nothing more to give.'}else msg='You leave the altar alone.'}
  else if(ev==='gamble'){if(choice===1){for(const u of riftTeam(run)){const v=run.hp[u.id]==null?1:run.hp[u.id];if(v>0)run.hp[u.id]=Math.max(.05,v-.25)}riftOffer(run,'elite');msg='The shadow takes its price. Choose your prize.'}else msg='You walk past the shadow.'}
  else if(ev==='stash'){const n=Math.round((20+t*4)*(1+(riftFx(run).shards||0)/100));run.shards+=n;msg=`A hidden stash: ${n} Rift Shards.`}
  else if(ev==='light'){for(const u of riftTeam(run)){const v=run.hp[u.id]==null?1:run.hp[u.id];if(v>0)run.hp[u.id]=Math.min(1,v+.25)}msg='A warm light heals your heroes by 25%.'}
  else if(ev==='fountain'){if(choice===1){if(run.shards<20)msg='You need 20 Rift Shards to make a wish.';else{run.shards-=20;if(riftRng(run.seed+run.r*101+run.shards)()<.7){riftOffer(run,'elite');msg='The water glows. Choose your wish.'}else msg='The shards sink without a ripple. Nothing happens.'}}else msg='You keep your shards.'}
  else if(ev==='statue'){if(choice===1){const al=riftAlive(run);if(al.length<2)msg='The statue wants more than you have left.';else{const v=al[Math.floor(riftRng(run.seed+run.r*211)()*al.length)];run.hp[v.id]=0;riftOffer(run,'elite');msg=`${esc(uname(v))} turns to stone for the rest of the run. Choose your relic.`}}else msg='You walk away from the statue.'}
  save();openRift(msg)}

/* ---- fights ---- */
function newRiftBattle(units,run,r,x,k){
  const si=(run.t+r)%STAGES.length,S_=STAGES[si],L=riftL(run.t,r),B=newBattle(units,{st:si+1,w:1});
  B.rift={r,x,k};B.trialL=L;B.noLoot=true;B.en=[];B.ev.length=0;
  if(k==='b'){B.en.push(mkEnemy({el:S_.el,name:'Rift Lord '+S_.boss[0],kind:S_.boss[1],hue:S_.hue+40,lvl:L+4,max:eHP(L+4)*12,d:eDMG(L+4)*1.4,sp:1.9,boss:1,mech:S_.boss[2],mt:0}));
    for(let i=0;i<2;i++){const e=S_.en[i];B.en.push(mkEnemy({el:S_.el,name:e[0],kind:e[1],hue:S_.hue+i*14,lvl:L,max:eHP(L)*2.4,d:eDMG(L),sp:2+i*.3,boss:0}))}}
  else if(k==='e'){const e=S_.en[2];B.en.push(mkEnemy({el:S_.el,name:'Rift '+e[0],kind:e[1],hue:S_.hue+60,lvl:L+2,max:eHP(L+2)*7,d:eDMG(L+2)*1.3,sp:1.8,elite:true,boss:0}));
    for(let i=0;i<2;i++){const e2=S_.en[i];B.en.push(mkEnemy({el:S_.el,name:e2[0],kind:e2[1],hue:S_.hue+i*14,lvl:L,max:eHP(L)*2.4,d:eDMG(L),sp:2+i*.3,boss:0}))}}
  else for(let i=0;i<4;i++){const e=S_.en[i%3];B.en.push(mkEnemy({el:S_.el,name:e[0],kind:e[1],hue:S_.hue+i*12,lvl:L,max:eHP(L)*2.6,d:eDMG(L)*.95,sp:2+(i%2)*.3,boss:0}))}
  {const om=riftOmen(run);if(om)for(const e of B.en){if(om.ehp){e.max*=1+om.ehp/100;e.hp=e.max}if(om.edmg)e.d*=1+om.edmg/100}}
  // carry HP and apply relics
  const fx=riftFx(run),els=new Set(units.map(u=>CH[u.c].el)).size;
  const dm=1+((fx.dmg||0)+(fx.prism||0)*els)/100,hm=Math.max(.2,1+(fx.hp||0)/100);
  for(const a of B.al){
    a.d*=dm;a.max*=hm;a.cr+=fx.cr||0;a.cdm+=fx.cdm||0;if(fx.spd)a.sp/=1+fx.spd/100;a.atk=Math.min(a.atk,a.sp);
    a.ls+=fx.ls||0;a.iron+=fx.iron||0;a.th+=fx.th||0;a.dodge+=fx.dodge||0;a.berserk+=fx.berserk||0;if(fx.phx)a.phx=Math.max(a.phx,fx.phx);
    if(fx.cd&&a.ab){a.ab=Object.assign({},a.ab,{cd:a.ab.cd/(1+fx.cd/100)});a.cdT=Math.min(a.cdT,a.ab.cd)}
    const f=run.hp[a.uid]==null?1:run.hp[a.uid];
    if(f<=0){a.alive=false;a.hp=0}else{a.hp=a.max*Math.min(f,fx.cap?fx.cap/100:1)}
    if(fx.shield&&a.alive)a.shield=a.max*fx.shield/100}
  if(fx.big)B.au.boss+=fx.big;
  B.riftBig=fx.big||0;
  B.ev.push({k:'spawn'});return B}
function riftFight(r,x,k){
  const run=S.rift.run,units=riftAlive(run);
  if(!units.length){riftLose();return}
  if(B&&(B.wb||B.trial||B.dg||B.ar||B.gt))return toast('Finish the fight you are in first.','bad');
  closeModal();if(tab!=='battle')showTab('battle');
  if(!(B&&B.rift))campB=B;
  B=newRiftBattle(riftTeam(run),run,r,x,k);B._k={n:0,elite:0,shiny:0,boss:0};buildField();renderStagebar();renderTeamList();
  sfx('boss');if(k!=='f')bossIntro(B.en[0]);
}
function riftSnap(){// remember each hero's HP share from the current rift fight
  const run=S.rift.run;if(!run||!B||!B.rift)return;
  for(const a of B.al)run.hp[a.uid]=a.alive?Math.max(.01,Math.min(1,a.hp/a.max)):0}
function riftLeaveFight(){if(!B||!B.rift)return;riftSnap();B=campB;campB=null;if(B){buildField();renderStagebar();renderTeamList()}else startBattle();save();openRift('You pulled back. Your heroes keep the wounds from that fight.')}
function riftEnd(won){
  const run=S.rift.run,{r,x,k}=B.rift;riftSnap();
  B=campB;campB=null;if(B){buildField();renderStagebar();renderTeamList()}else startBattle();
  if(!run)return;
  if(!won){riftLose();return}
  run.r=r;run.x=x;run.done.push(r+','+x);
  const fx=riftFx(run),t=run.t,sh=n=>Math.round(n*(1+(fx.shards||0)/100));
  const got=sh(k==='b'?80+t*10:k==='e'?24+t*4:10+t*2);run.shards+=got;
  for(const u of riftTeam(run)){let v=run.hp[u.id]==null?1:run.hp[u.id];if(v<=0&&fx.revive)v=fx.revive/100;else if(v>0&&fx.after)v=Math.min(1,v+fx.after/100);run.hp[u.id]=v}
  {const fl=evAdd(k==='b'?15:4);if(fl)feedAdd('flake',fl)}
  if(k==='b'){const rw=riftFinish(true);sfx('win');
    openModal(`<div class="eyebrow" style="color:var(--gold)">Hollow Rift · tier ${t}</div><h2 style="margin:4px 0 6px">Rift Lord defeated!</h2>
     <p style="display:flex;flex-wrap:wrap;gap:10px">${rwHTML(rw)}</p>
     <p class="mute" style="font-size:13px">${t<RIFT_TIERS?`Tier ${Math.min(RIFT_TIERS,t+1)} is open. `:''}You have ${S.rift.keys} Rift ${S.rift.keys===1?'Key':'Keys'} left.</p>
     <div class="acts"><button class="btn gold" id="rfAgain">Back to the Rift</button><button class="btn" id="rfShop">Rift Shop</button></div>`,'r6');
    $('#rfAgain').addEventListener('click',()=>openRift());$('#rfShop').addEventListener('click',()=>openRiftShop());return}
  if(k==='e')riftOffer(run,'elite');
  sfx('win');save();
  if(!$('#modal').hidden||tab!=='battle'){toast(`Rift room cleared: +${got} Rift Shards`,'gold');return}
  openRift(`Room cleared: +${got} Rift Shards.`)}
function riftLose(){const run=S.rift.run,t=run?run.t:1;const rw=riftFinish(false);sfx('lose');
  openModal(`<div class="eyebrow" style="color:var(--bad)">Hollow Rift · tier ${t}</div><h2 style="margin:4px 0 6px">Your team fell</h2>
   <p>The rift closes, but you keep what you found: ${rwHTML(rw)}</p><p class="mute" style="font-size:13px">Tip: Springs heal and revive, and relics stack up. A lower tier, or a stronger team, gets you further.</p>
   <div class="acts"><button class="btn gold" id="rfAgain">Back to the Rift</button><button class="btn" id="rfShop">Rift Shop</button></div>`);
  $('#rfAgain').addEventListener('click',()=>openRift());$('#rfShop').addEventListener('click',()=>openRiftShop())}

/* ---- v5.8 Measure Up: the Rift Lord's recommended power (recpower.js has the model) ---- */
function riftRecHTML(t){try{const team=teamUnits();if(!team.length)return '';const rec=recRift(t,team);
  if(!isFinite(rec))return `<div class="recline low"><span class="recdot"></span><div style="min-width:0"><b>Rift Lord, tier ${t}: beyond any team for now</b><div class="mute" style="font-size:12px">Pick a lower tier.</div></div><span class="recw">${REC_WORD.low}</span></div>`;
  return recLine(rec,team,`Rift Lord, tier ${t}`)+`<p class="mute rfrecn">For the Rift Lord with fresh heroes. Relics and Springs help on the way; the rooms before it wear your team down.</p>`}catch(e){logErr(e,'rift rec');return ''}}
function riftRecChip(B){try{const run=S.rift.run;if(!run||!B||!B.rift||B.rift.k!=='b')return '';const u=riftAlive(run);if(!u.length)return '';
  return recChip('Rift Lord',recRift(run.t,u),u,'Recommended power for this Rift Lord (fresh heroes, no relics; your relics help)')}catch(e){logErr(e,'rift chip');return ''}}

/* ---- windows ---- */
const RIFT_SVG={
 f:'<path d="M5 19 19 5M14 5h5v5M5 14l5 5M3 21l3-3"/>',
 e:'<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z"/>',
 s:'<path d="M12 3v18M7 8h10M5 21h14M9 3h6"/><circle cx="12" cy="13" r="2.5"/>',
 h:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
 c:'<path d="M4 10h16v10H4zM4 10l2-5h12l2 5M12 10v4"/>',
 m:'<path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 1-1 1.7V15M12 19h.01"/>',
 b:'<path d="M4 18l2-11 4 5 2-7 2 7 4-5 2 11z"/>',
 v:'<path d="M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2"/><circle cx="12" cy="14" r="2"/>'};
function riftHeroes(run){return riftTeam(run).map(u=>{const v=run.hp[u.id]==null?1:run.hp[u.id];return `<div class="rfh${v<=0?' dead':''}"><img src="${heroURI(u.c,u.evo?1:0,0,0)}" alt=""><div class="rfhb"><i style="width:${Math.round(v*100)}%"></i></div><span>${v<=0?'Fallen':Math.round(v*100)+'%'}</span></div>`}).join('')}
function riftRelicChip(id){const x=RR[id];return `<span class="rfrel" style="--c:${RIFT_RC[x.r]}" title="${esc(x.d)}"><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span>`}
function riftMapHTML(run){
  const rows=RIFT_ROWS+1,H=rows*62,next=riftNext(run).map(([a,b])=>a+','+b),done=new Set(run.done);
  const P=(r,x)=>[x===undefined?150:50+x*100,H-31-r*62];
  let lines='';for(let r=0;r<rows-1;r++)for(let x=0;x<3;x++){if(run.map[r][x]==='-')continue;
    const tgt=r+1===RIFT_ROWS?[1]:[x-1,x,x+1].filter(n=>n>=0&&n<3&&run.map[r+1][n]!=='-');
    for(const n of tgt){const [x1,y1]=P(r,x),[x2,y2]=P(r+1,n),on=(done.has(r+','+x)&&(run.r===r&&run.x===x||done.has((r+1)+','+n)));lines+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${on?'on':''}"/>`}}
  let nodes='';for(let r=0;r<rows;r++)for(let x=0;x<3;x++){const k=run.map[r][x];if(k==='-')continue;const [cx,cy]=P(r,x),key=r+','+x,st=done.has(key)?(run.r===r&&run.x===x?'here':'done'):next.includes(key)?'next':'lock';
    nodes+=`<button class="rfn ${k} ${st}" style="left:${cx/3}%;top:${cy/H*100}%" ${st==='next'?`data-rf="${key}"`:'disabled'} aria-label="${RIFT_ROOM[k].n}${st==='next'?': '+RIFT_ROOM[k].tip:''}" title="${RIFT_ROOM[k].n}: ${RIFT_ROOM[k].tip}"><svg class="ui" viewBox="0 0 24 24">${RIFT_SVG[k]}</svg></button>`}
  return `<div class="rfmap" style="aspect-ratio:300/${H}"><svg viewBox="0 0 300 ${H}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${nodes}</div>`}
function openRift(msg){
  const R=riftState(),run=R.run;if(!S.st.riftSeen){S.st.riftSeen=1;mark();riftButton()}
  if(!run){const m=riftMaxTier(),t=riftTierNow();
    openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow" style="color:var(--rift)">New mode</div><h2 style="margin:2px 0">Hollow Rift</h2></div><button class="btn sm" id="mClose">Close</button></div>
     <p class="mute" style="font-size:13px;margin:4px 0 10px">A run through a twisting rift. Pick your path room by room: fights, elites, shrines, springs, chests and mysteries, with the Rift Lord at the top. <b>HP carries over</b> between fights, and the <b>relics</b> you find power up your team for the whole run.</p>
     <div class="rfkeys"><span>${ic('riftkey','s')} Rift Keys: <b>${R.keys}</b></span><span class="mute">+${RIFT_KEYS} every day, up to ${RIFT_KEYS_MAX}</span><span>${ic('rshard','s')} <b>${fmt(S.items.rshard||0)}</b> Rift Shards</span></div>
     <div class="rftier"><label for="rfT">Tier</label><select id="rfT">${Array.from({length:m},(_,i)=>i+1).map(i=>`<option value="${i}"${i===t?' selected':''}>Tier ${i}${i<=R.best?' ✓':''}${i===riftRec()?' (recommended)':''} · enemies Lv ${riftL(i,0)}+</option>`).join('')}</select>
      <span class="mute" style="font-size:12.5px">Best clear: ${R.best?'tier '+R.best:'none yet'} · ${R.clears} clears</span></div>
     <div id="rfRec">${riftRecHTML(t)}</div>
     <div class="rfomen"><b>This week's omen: ${riftOmenNow().n}.</b> ${riftOmenNow().d}</div>
     <div class="rfteam">${teamUnits().map(u=>`<img src="${heroURI(u.c,u.evo?1:0,0,0)}" alt="${esc(uname(u))}" title="${esc(uname(u))}">`).join('')||'<span class="mute">Add heroes to your team first.</span>'}</div>
     <p class="mute" style="font-size:12.5px">Your current team goes in and stays for the whole run.</p>
     <div class="acts"><button class="btn gold" id="rfGo" ${R.keys<1||!teamUnits().length?'disabled':''}>Enter the Rift (1 key)</button><button class="btn" id="rfShop">Rift Shop</button></div>`,'r7','wide');
    $('#mClose').addEventListener('click',closeModal);$('#rfShop').addEventListener('click',()=>openRiftShop());
    $('#rfT').addEventListener('change',e=>{S.rift.tier=+e.target.value;save();const r=$('#rfRec');if(r)r.innerHTML=riftRecHTML(+e.target.value)});
    $('#rfGo').addEventListener('click',()=>riftStart(+$('#rfT').value));return}
  const fx=riftFx(run),alive=riftAlive(run).length;
  let panel='';
  const om=riftOmen(run);
  if(run.shop&&!run.offer)panel=`<div class="rfoffer"><h3>The Rift Merchant</h3><p class="mute" style="margin:0 0 8px;font-size:13px">Pay with the ${ic('rshard','s')} ${run.shards} Rift Shards found on this run.</p><div class="rfopts">${run.shop.items.map(it=>{const x=RR[it.id];return `<button class="rfopt" style="--c:${RIFT_RC[x.r]}" data-mbuy="${it.id}" ${it.sold||run.shards<it.p?'disabled':''}><span class="rt" style="color:${RIFT_RC[x.r]}">${RIFT_RN[x.r]} · ${it.sold?'sold':it.p+' shards'}</span><b>${esc(x.n)}</b><span>${esc(x.d)}</span></button>`}).join('')}</div><div class="acts"><button class="btn sm" data-mbuy="heal" ${run.shop.healed||run.shards<run.shop.heal?'disabled':''}>Heal everyone 40% · ${run.shop.heal} shards</button><button class="btn sm gold" id="rfMDone">Move on</button></div></div>`;
  else if(run.offer)panel=`<div class="rfoffer"><h3>${run.offer.why==='elite'?'The elite drops a relic':'A shrine of relics'}: choose one</h3><div class="rfopts">${run.offer.ids.map(id=>{const x=RR[id];return `<button class="rfopt" style="--c:${RIFT_RC[x.r]}" data-take="${id}"><span class="rt" style="color:${RIFT_RC[x.r]}">${RIFT_RN[x.r]}</span><b>${esc(x.n)}</b><span>${esc(x.d)}</span></button>`}).join('')}</div><button class="btn sm" id="rfSkip">Take nothing</button></div>`;
  else if(run.ev){const E={altar:['A cursed altar','A relic hums on a black altar. Its power is real, and so is its price.','Take the relic','Leave it'],
      gamble:['A whispering shadow','"A quarter of your strength, for a prize." Every hero would lose 25% HP, and you would choose a rare relic.','Pay the price','Walk on'],
      stash:['A hidden stash','Something glitters in the rubble.','Take it',null],light:['A warm light','The air hums with healing.','Rest in it',null],
      fountain:['A wishing fountain','Toss 20 Rift Shards and make a wish. It usually answers.','Toss 20 shards','Keep them'],
      statue:['A hungry statue','It offers a relic of your choice, for a hero. One of your heroes would turn to stone for the rest of the run.','Make the deal','Refuse']}[run.ev];
    panel=`<div class="rfoffer"><h3>${E[0]}</h3><p>${E[1]}</p><div class="acts"><button class="btn gold" data-evc="1">${E[2]}</button>${E[3]?`<button class="btn" data-evc="0">${E[3]}</button>`:''}</div></div>`}
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow" style="color:var(--rift)">Hollow Rift · tier ${run.t} · enemies Lv ${riftL(run.t,Math.max(0,run.r+1))}${om?' · '+om.n:''}</div><h2 style="margin:2px 0">${run.r<0?'Choose your first room':run.r>=RIFT_ROWS?'The Rift Lord':'Room '+(run.r+1)+' of '+RIFT_ROWS+' cleared'}</h2></div><button class="btn sm" id="mClose">Close</button></div>
   ${msg?`<p class="rfmsg">${msg}</p>`:''}
   <div class="rfgrid"><div>${riftMapHTML(run)}<div class="rfleg">${'feshcmv'.split('').map(k=>`<span class="${k}"><svg class="ui" viewBox="0 0 24 24">${RIFT_SVG[k]}</svg>${RIFT_ROOM[k].n}</span>`).join('')}</div><p class="mute" style="font-size:12px;text-align:center;margin:6px 0 0">Tap a glowing room to step in.</p></div>
    <div><h3 class="rfh3">Your team</h3><div class="rfheroes">${riftHeroes(run)}</div>
     <h3 class="rfh3">Relics (${run.relics.length})</h3><div class="rfrels">${run.relics.length?run.relics.map(riftRelicChip).join(''):'<span class="mute" style="font-size:12.5px">None yet. Shrines and elites give relics.</span>'}</div>
     <p style="font-size:13px;margin:10px 0 0">${ic('rshard','s')} <b>${run.shards}</b> Rift Shards found this run</p>
     <div class="acts" style="margin-top:10px"><button class="btn sm danger" id="rfQuit">Leave the run</button></div></div></div>
   ${panel}`,'r7','wide');
  $('#mClose').addEventListener('click',closeModal);
  let quitArm=false;$('#rfQuit').addEventListener('click',e=>{if(!quitArm){quitArm=true;e.target.textContent='Tap again to leave (keep shards)';return}riftAbandon()});
  $$('#sheet [data-mbuy]').forEach(b=>b.addEventListener('click',()=>riftBuy(b.dataset.mbuy)));if($('#rfMDone'))$('#rfMDone').addEventListener('click',()=>{run.shop=null;save();openRift()});
  $$('#sheet [data-rf]').forEach(b=>b.addEventListener('click',()=>{if(run.offer||run.ev||run.shop)return toast('Make your choice first.','bad');const [r,x]=b.dataset.rf.split(',').map(Number);riftEnter(r,x)}));
  $$('#sheet [data-take]').forEach(b=>b.addEventListener('click',()=>riftTake(b.dataset.take)));
  if($('#rfSkip'))$('#rfSkip').addEventListener('click',()=>{run.offer=null;save();openRift()});
  $$('#sheet [data-evc]').forEach(b=>b.addEventListener('click',()=>riftEvent(+b.dataset.evc)));
  // bring the rooms you can pick into view (the map is tall on phones)
  {const nx=$('#sheet .rfn.next')||$('#sheet .rfn.here');if(nx&&nx.scrollIntoView&&!run.offer&&!run.ev&&!run.shop)try{nx.scrollIntoView({block:'nearest'})}catch(e){}}
  if(!alive)setTimeout(riftLose,50);
}
function openRiftShop(){
  const R=riftState(),have=S.items.rshard||0;
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow" style="color:var(--rift)">Hollow Rift</div><h2 style="margin:2px 0">Rift Shop</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <p style="margin:4px 0 10px">${ic('rshard','s')} You have <b>${fmt(have)}</b> Rift Shards. Stock refills every week.</p>
   <h3 class="rfh3" style="margin-top:4px">Rift heroes</h3><p class="mute" style="font-size:12.5px;margin:0 0 8px">Only found here, never in summons. One of each a week.</p>
   <div class="rfshop">${RIFT_SHOP.filter(it=>it.hero).map(it=>{const ci=riftHeroId(it),c=CH[ci],left=it.lim-(R.bought[it.id]||0),own=S.units.some(u=>u.c===ci);
     return `<div class="rfsi rfhero" style="--rc:${RAR[c.r].c}"><img class="rfhimg" src="${heroURI(ci,0,0,0)}" alt=""><div style="min-width:0"><span class="rt r${c.r}" style="font-size:11px">${RAR[c.r].n} · ${ELEM[c.el].n} ${ROLES[c.role].n}</span><b style="display:block">${esc(c.n)}</b><div class="mute" style="font-size:12px">${esc(c.ab.nm)}${own?' · you own one':''}</div></div><div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end"><button class="btn sm gold" data-rbuy="${it.id}" ${left<1||have<it.p?'disabled':''}>${ic('rshard','s')} ${it.p}</button><button class="btn sm" data-rview="${ci}">View</button></div></div>`}).join('')}</div>
   <h3 class="rfh3" style="margin-top:12px">Supplies</h3>
   <div class="rfshop">${RIFT_SHOP.filter(it=>!it.hero).map(it=>{const left=it.lim-(R.bought[it.id]||0),nm=it.n||Object.keys(it.rw).map(k=>(it.rw[k]>1?it.rw[k]+' x ':'')+ITEMS[k].n).join(', ');
     return `<div class="rfsi"><div class="rfsic">${it.gear?gearIc({s:0,r:3},''):ic(Object.keys(it.rw)[0])}</div><div style="min-width:0"><b>${esc(nm)}</b><div class="mute" style="font-size:12px">${left} of ${it.lim} left this week</div></div><button class="btn sm gold" data-rbuy="${it.id}" ${left<1||have<it.p?'disabled':''}>${ic('rshard','s')} ${it.p}</button></div>`}).join('')}</div>
   <div class="acts"><button class="btn" id="rfBack">Back to the Rift</button></div>`,'r7');
  $('#mClose').addEventListener('click',closeModal);$('#rfBack').addEventListener('click',()=>openRift());
  $$('#sheet [data-rview]').forEach(b=>b.addEventListener('click',()=>{try{openInfo(+b.dataset.rview)}catch(e){logErr(e,'rift view')}}));
  $$('#sheet [data-rbuy]').forEach(b=>b.addEventListener('click',()=>{const it=RIFT_SHOP.find(x=>x.id===b.dataset.rbuy);if(!it)return;const R2=riftState();
    if((S.items.rshard||0)<it.p||(R2.bought[it.id]||0)>=it.lim)return;
    if(it.hero&&S.units.length>=S.storage){closeModal();openStorage(true);toast('Make room for a hero first.','bad',4000);return}
    S.items.rshard-=it.p;R2.bought[it.id]=(R2.bought[it.id]||0)+1;
    if(it.hero){const ci=riftHeroId(it),u=mkUnit(ci,S.uid++,luck());if(!S.seen[ci]){S.seen[ci]=1;S.gems+=RAR[CH[ci].r].idx}S.units.push(u);if(S.team.length<4){S.team.push(u.id);startBattle()}
      sfx('rare',CH[ci].r);save();toast(`${esc(CH[ci].n)} joins you!`,'gold',4000);openRiftShop();return}
    if(it.gear){const g=mkGear(Math.floor(Math.random()*3),Math.random()<.25?4:3,Math.max(10,riftL(Math.max(1,R2.best),2)));const got=addGear(g,'rift');toast(got?`Got ${esc(gearName(got))}`:'Your bag was full, so the gear was sold for gold.','gold')}
    else{grant(it.rw);toast('Bought '+rwHTML(it.rw),'gold')}
    sfx('coin');save();openRiftShop()}));
}
function riftButton(){const b=$('#rfBtn');if(!b)return;const R=riftState(),n=b.querySelector('.dgn');const txt=!S.st.riftSeen?'NEW':R.run?'!':R.keys>0?String(R.keys):'';if(n){n.textContent=txt;n.hidden=!txt;n.classList.toggle('q',!!R.run)}}
