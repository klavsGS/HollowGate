/* ===================== THE GAUNTLET (v4.7) =====================
   Two endless-style runs on the Battle tab, played with your current team:
   - Endless Waves ('e'): wave after wave with no rests, a boss every 5th wave, the scene and element change every 5 waves.
   - Boss Rush ('b'): the ten stage bosses back to back, then again a round stronger.
   Health carries over between waves (living heroes heal a little, fallen heroes stand up after boss waves).
   A run ends on defeat or Leave; how far you got is your record. Records: best per mode and your top 5 runs.
   Rewards are paid per wave as you go (so nothing is lost if the page closes): gold, and gems up to GT_GEMCAP a day,
   plus one-time milestone rewards for new bests. Enemies use the Trial Tower scaling (eHP/eDMG via B.trialL).
   Battles run as B.gt = {m, w, s, n, rw:{gold,gems}}.
   Save: S.gt = {day, gm, best:{e,b}, ms:{e,b}, rec:{e:[],b:[]}, runs, cur, start}  (gtDefaults() + fixGt() in fix()). */
const GT_GEMCAP=80,GT_REC=5;
const GT_MODES={e:{n:'Endless Waves',c:'#ffb35c',tip:'Wave after wave with no rests. A boss every 5th wave; the scene and element change every 5 waves.'},
                b:{n:'Boss Rush',c:'#ff6b8b',tip:'The ten stage bosses back to back, each with its own trick. After the tenth, they all return a round stronger.'}};
// one-time milestone rewards for a new best (append-only: index = milestone id, stored as a count in S.gt.ms)
const GT_MS={
 e:[{v:10,rw:{gems:50}},{v:20,rw:{gems:50,dice:2}},{v:30,rw:{gems:60,ticket:1}},{v:40,rw:{gems:60,orb:2}},{v:50,rw:{gems:80,ticket:1}},
    {v:65,rw:{gems:80,shard:1}},{v:80,rw:{gems:100,ticket:1}},{v:100,rw:{gems:120,ticket:2}},{v:125,rw:{gems:150,shard:2}},{v:150,rw:{gems:200,ticket:2}}],
 b:[{v:3,rw:{gems:50}},{v:5,rw:{gems:60,dice:2}},{v:10,rw:{gems:80,ticket:1}},{v:15,rw:{gems:100,orb:2}},{v:20,rw:{gems:120,ticket:1}},{v:30,rw:{gems:150,ticket:2}}]};
const gtLE=w=>Math.round(6+w*2.2);          // Endless wave level
const gtLB=n=>Math.round(12+n*6.5);         // Boss Rush level for boss n (0-based)
function gtDefaults(){return {day:'',gm:0,best:{e:0,b:0},ms:{e:0,b:0},rec:{e:[],b:[]},runs:0,cur:null,start:1}}
function fixGt(s){
  const d=s.gt&&typeof s.gt==='object'&&!Array.isArray(s.gt)?s.gt:gtDefaults();
  const n=(v,hi)=>isFinite(+v)?Math.max(0,Math.min(hi,Math.floor(+v))):0;
  d.day=typeof d.day==='string'?d.day:'';d.gm=n(d.gm,GT_GEMCAP);d.runs=n(d.runs,1e9);
  const b=d.best&&typeof d.best==='object'?d.best:{};d.best={e:n(b.e,1e6),b:n(b.b,1e6)};
  const m=d.ms&&typeof d.ms==='object'?d.ms:{};d.ms={e:n(m.e,GT_MS.e.length),b:n(m.b,GT_MS.b.length)};
  const r=d.rec&&typeof d.rec==='object'?d.rec:{},cl=a=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x==='object'&&isFinite(+x.v)&&+x.v>0).map(x=>({v:n(x.v,1e6),t:n(x.t,1e9),s:Math.max(1,n(x.s,1e6)),d:typeof x.d==='string'?x.d.slice(0,10):'',h:(Array.isArray(x.h)?x.h:[]).filter(c=>Number.isInteger(c)&&c>=0&&c<CH.length).slice(0,4)})).sort((a,b)=>b.v-a.v||a.t-b.t).slice(0,GT_REC);
  d.rec={e:cl(r.e),b:cl(r.b)};
  for(const k of ['e','b'])if(d.rec[k].length)d.best[k]=Math.max(d.best[k],d.rec[k][0].v);
  const c=d.cur;d.cur=c&&typeof c==='object'&&(c.m==='e'||c.m==='b')&&isFinite(+c.v)?{m:c.m,v:n(c.v,1e6),t:n(c.t,1e9),s:Math.max(1,n(c.s,1e6)),h:(Array.isArray(c.h)?c.h:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<CH.length).slice(0,4)}:null;
  d.start=Math.max(1,n(d.start,1e6));
  s.gt=d;
}
function gtState(){const d=S.gt,t=today();if(d.day!==t){d.day=t;d.gm=0;mark()}
  // a run that was still going when the page closed: keep its record (its rewards were already paid wave by wave)
  if(d.cur&&!(typeof B!=='undefined'&&B&&B.gt)){try{gtRecord(d.cur)}catch(e){logErr(e,'gauntlet recover')}d.cur=null;mark()}
  return d}
// Endless start choices: wave 1, and every 10th wave up to 60% of your best
function gtStarts(){const b=S.gt.best.e,out=[1];for(let w=11;w-1<=Math.floor(b*.6);w+=10)out.push(w);return out}
function gtStartNow(){const st=gtStarts(),s=S.gt.start|0;return st.includes(s)?s:1}
function gtBusy(){return !!(B&&(B.wb||B.trial||B.dg||B.rift||B.ar||B.gt))}
// the guard for the other mode buttons while a run is going
function gtBlock(){if(B&&B.gt){toast('A Gauntlet run is going. Keep fighting, or press Leave.','bad');return true}return false}

/* ---- waves ---- */
function gtStageOf(m,w){return m==='e'?Math.floor((w-1)/5)%10:(w-1)%10}
function gtSpawn(B){
  const g=B.gt,w=g.w,si=gtStageOf(g.m,w),S_=STAGES[si];
  B.st=si+1;B.mod=S_.mod;B.en=[];B.warcry=null;B.stormT=6;
  const dread=S_.mod==='dread'?1.2:1;
  if(g.m==='e'){
    const L=gtLE(w);B.trialL=L;
    if(w%5===0){const fin=w%50===0;
      B.en.push(mkEnemy({el:S_.el,name:S_.boss[0],kind:S_.boss[1],hue:S_.hue,lvl:L+3,max:eHP(L)*(fin?9:6)*dread,d:eDMG(L)*(fin?1.7:1.4)*dread,sp:fin?1.6:1.8,boss:fin?2:1,mech:S_.boss[2],mt:0}));
      B.en.push(mkEnemy({el:S_.el,name:'Elite '+S_.en[0][0],kind:S_.en[0][1],hue:S_.hue+14,lvl:L+2,max:eHP(L)*2.8*dread,d:eDMG(L)*1.3*dread,sp:2,elite:true,boss:0}));
    }else{
      const k=3+(w%5===4?1:0);
      for(let i=0;i<k;i++){const e=S_.en[(i+w)%3],el=i===3;
        B.en.push(mkEnemy({el:S_.el,name:(el?'Elite ':'')+e[0],kind:e[1],hue:S_.hue+i*14,lvl:L+(el?2:0),max:eHP(L)*1.5*(el?2.6:1)*dread,d:eDMG(L)*1.05*(el?1.35:1)*dread,sp:2+(i%2)*.3,elite:el,boss:0}))}
    }
  }else{
    const n=w-1,L=gtLB(n),fin=si===9;B.trialL=L;
    B.en.push(mkEnemy({el:S_.el,name:S_.boss[0],kind:S_.boss[1],hue:S_.hue,lvl:L,max:eHP(L)*(fin?9:7)*dread,d:eDMG(L)*(fin?1.8:1.5)*dread,sp:fin?1.6:1.8,boss:fin?2:1,mech:S_.boss[2],mt:0}));
  }
  B.ev.push({k:'spawn'});
}
function newGauntlet(units,m,start){
  const B=newBattle(units,{st:1,w:1});B.noLoot=true;B.en=[];B.ev.length=0;
  B.gt={m,w:m==='e'?start:1,s:m==='e'?start:1,n:0,rw:{gold:0,gems:0},ms:[]};
  gtSpawn(B);return B;
}
// between waves: living heroes heal a little, fallen heroes stand up after a boss (every wave in Boss Rush)
function gtHeal(B,boss){
  const m=B.gt.m;
  for(const a of B.al){
    if(!a.alive){if(boss){a.alive=true;a.hp=a.max*.3}}
    else a.hp=Math.min(a.max,a.hp+a.max*(m==='b'?.35:.2));
    a.shield=0;a.phxUsed=false;a.rageUntil=0;a.hasteUntil=0;a.stun=0;a.atk=a.sp*rnd(.3,1);
  }
}
// what one cleared wave pays
function gtWaveRw(m,w){
  if(m==='e'){const L=gtLE(w),boss=w%5===0;return {gold:Math.round(20*L*(1+L/40)*(boss?3:1)),gems:boss?4:1}}
  const L=gtLB(w-1);return {gold:Math.round(70*L*(1+L/40)),gems:5};
}
function startGauntlet(m){
  const team=teamUnits();m=m==='b'?'b':'e';
  if(!team.length||gtBusy())return;
  gtState();
  closeModal();if(tab!=='battle')showTab('battle');
  campB=B;
  const start=m==='e'?gtStartNow():1;
  B=newGauntlet(team,m,start);B._k={n:0,elite:0,shiny:0,boss:0};
  S.gt.runs++;S.gt.cur={m,v:0,t:0,s:start,h:team.map(u=>u.c)};S.st.gtRuns=(S.st.gtRuns||0)+1;save();
  buildField();renderStagebar();renderTeamList();
  const b=B.en.find(e=>e.boss);if(b){sfx('boss');bossIntro(b)}else{sfx('boss');ftoast(GT_MODES[m].n,`Wave ${start}`,1400)}
}
// a wave was cleared: pay it, note the record, then a short pause before the next one
function gtClear(){
  const g=B.gt,d=gtState(),boss=g.m==='b'||g.w%5===0,rw=gtWaveRw(g.m,g.w);
  rw.gems=Math.max(0,Math.min(rw.gems,GT_GEMCAP-d.gm));d.gm+=rw.gems;
  grant(rw);g.rw.gold+=rw.gold;g.rw.gems+=rw.gems;g.n++;
  track('waves',1);if(boss)track('gtBoss',1);
  const v=g.w;
  if(d.cur){d.cur.v=v;d.cur.t=Math.round(B.t)}
  // milestones for a new best are paid at once
  const L=GT_MS[g.m];while(d.ms[g.m]<L.length&&v>=L[d.ms[g.m]].v){const M=L[d.ms[g.m]];d.ms[g.m]++;grant(M.rw);g.ms.push(M);toast(`${GT_MODES[g.m].n} milestone (${g.m==='e'?'wave':'boss'} ${M.v}): ${rwHTML(M.rw)}`,'gold',3600)}
  if(v>d.best[g.m]){d.best[g.m]=v;if(g.m==='e')S.st.gtE=Math.max(S.st.gtE||0,v);else S.st.gtB=Math.max(S.st.gtB||0,v);badgeDirty=true}
  save();
  ftoast(g.m==='e'?`Wave ${g.w} cleared`:`${B.en[0]?B.en[0].name:'Boss'} defeated`,`+${fmt(rw.gold)} gold${rw.gems?` · +${rw.gems} gems`:''}`,1100);if(boss)sfx('clear');
  B.phase='rest';B.rest=boss?1.6:.8;B.next='gt';
}
function gtNext(){
  if(!B||!B.gt)return;const g=B.gt,boss=g.m==='b'||g.w%5===0,prevSt=B.st;
  g.w++;gtHeal(B,boss);gtSpawn(B);B.phase='fight';
  if(B.st!==prevSt)$('#field').style.backgroundImage=`url("${sceneURI(STAGES[B.st-1].key,true)}")`;
  renderStagebar();renderTeamList();
  const b=B.en.find(e=>e.boss);if(b){bossIntro(b);sfx('boss')}
}
// keep a finished run in the records (best + top 5). Returns its place (0-based) or -1.
function gtRecord(c){
  const d=S.gt;if(!c||!(c.v>0))return -1;
  const r={v:c.v,t:c.t|0,s:c.s||1,d:today(),h:(c.h||[]).slice(0,4)},L=d.rec[c.m];
  L.push(r);L.sort((a,b)=>b.v-a.v||a.t-b.t);const k=L.indexOf(r);d.rec[c.m]=L.slice(0,GT_REC);
  if(c.v>d.best[c.m])d.best[c.m]=c.v;
  return k<GT_REC?k:-1;
}
// end the run: 'defeat', 'leave' or 'quiet' (another mode or the campaign took over)
function gtEnd(why){
  if(!B||!B.gt)return;const g=B.gt,d=S.gt,c=d.cur||{m:g.m,v:0,t:0,s:g.s,h:B.units.map(u=>u.c)};
  c.t=Math.round(B.t);d.cur=null;const place=gtRecord(c);
  save();
  if(why==='quiet')return;
  B=campB;campB=null;if(B){buildField();renderStagebar();renderTeamList()}else startBattle();
  sfx(c.v>0?'win':'lose');
  const M=GT_MODES[g.m],quiet=!$('#modal').hidden||tab!=='battle',unit=g.m==='e'?'wave':'boss';
  const what=g.m==='e'?(c.v?`Reached wave ${c.v}`:`Fell on wave ${g.w}`):`${c.v} ${c.v===1?'boss':'bosses'} defeated`;
  if(quiet){toast(`${M.n}: ${what}${place===0&&c.v?' · new best!':''}`,c.v?'gold':'bad',3200);return}
  openModal(`<div class="eyebrow" style="color:${M.c}">The Gauntlet · ${M.n}</div><h2 style="margin:4px 0 6px">${what}</h2>
   ${place===0&&c.v?`<p class="gtnew">New best run!</p>`:place>0?`<p class="mute">Your #${place+1} run.</p>`:''}
   <div class="stats4" style="margin:10px 0"><div class="stat"><div class="v">${g.m==='e'?(c.v||'-'):c.v}</div><div class="k">${g.m==='e'?'Last wave cleared':'Bosses defeated'}</div></div><div class="stat"><div class="v">${g.n}</div><div class="k">Cleared this run</div></div><div class="stat"><div class="v">${fmtT(c.t)}</div><div class="k">Time</div></div><div class="stat"><div class="v">${d.best[g.m]}</div><div class="k">${g.m==='e'?'Best wave':'Best run'}</div></div></div>
   <p style="display:flex;flex-wrap:wrap;gap:10px">${g.rw.gold||g.rw.gems?rwHTML(g.rw):'<span class="mute">No rewards this time.</span>'}</p>
   ${g.ms.length?`<p class="mute" style="font-size:12.5px;margin-top:6px">Milestones: ${g.ms.map(x=>`${unit} ${x.v} ${rwHTML(x.rw)}`).join(' · ')}</p>`:''}
   ${d.gm>=GT_GEMCAP?`<p class="mute" style="font-size:12px;margin-top:6px">Today's ${GT_GEMCAP} Gauntlet gems are all earned. Gold and records still count.</p>`:''}
   <div class="acts"><button class="btn gold" id="gtAgain">Run again</button><button class="btn" id="gtBack">Back to the campaign</button></div>`,'r6');
  $('#gtAgain').addEventListener('click',()=>{closeModal();openGauntlet(g.m)});$('#gtBack').addEventListener('click',closeModal);
}
function gtLeave(){if(B&&B.gt)gtEnd('leave')}
function gtButton(){const b=$('#gtBtn');if(!b||!S.gt)return;gtState();const n=b.querySelector('.dgn');const txt=!S.st.gtSeen?'NEW':'';if(n){n.textContent=txt;n.hidden=!txt}}
function gtStagebar(){
  const g=B.gt,SG=STAGES[B.st-1],M=GT_MODES[g.m],d=S.gt;
  $('#sbEy').textContent=`The Gauntlet · ${M.n} · best ${d.best[g.m]}`;
  $('#sbName').textContent=g.m==='e'?`Wave ${g.w}${g.w%5===0?' · Boss':''}`:`Boss ${(g.w-1)%10+1} of 10${g.w>10?` · Round ${Math.floor((g.w-1)/10)+1}`:''}`;
  $('#sbChips').innerHTML=`<span class="mchip el">${elIc(SG.el)}${ELEM[SG.el].n} · weak to ${elIc(weakTo(SG.el))}${ELEM[weakTo(SG.el)].n}</span><span class="mchip mod" title="${esc(MODS[SG.mod].tip)}">${esc(MODS[SG.mod].n)}</span><span class="mchip">Enemies Lv ${B.trialL}</span><span class="mchip thr">${g.n} cleared · ${rwHTML({gold:g.rw.gold})}</span>${gtRecChip(B)}<button class="btn sm" id="gtLeave">Leave</button>`;
  $('#pips').innerHTML=g.m==='b'?Array.from({length:10},(_,i)=>`<i class="${i<(g.w-1)%10?'done':i===(g.w-1)%10?'cur':''}"></i>`).join(''):Array.from({length:5},(_,i)=>`<i class="${i<(g.w-1)%5?'done':i===(g.w-1)%5?'cur':''}"></i>`).join('');
  $('#gtLeave').addEventListener('click',gtLeave);
}

/* ---- v5.8 Measure Up: how far your team should get (recpower.js has the model) ---- */
function gtPredHTML(m,team){try{
  const e=m==='e',reach=gtReach(m,team),M=GT_MS[m][S.gt.ms[m]],tp=teamPow(team);
  const tgt=M?M.v:Math.max(reach+1,(S.gt.best[m]||0)+1);// past every milestone: aim for a new best
  const rec=recGt(m,tgt,team),s=recState(tp,rec);
  const what=e?(reach?`about wave ${reach}`:'wave 1 will be tough'):(reach?`about ${reach} ${reach===1?'boss':'bosses'}`:'the first boss will be tough');
  return `<div class="recline gtpred ${s}" title="An estimate from simulated runs with health carrying over. The right elements, a pet and Rally can push further."><span class="recdot"></span><div style="min-width:0"><b>Your team: ${what}</b><div class="mute" style="font-size:12px">Power ${recFmt(tp)} · ${M?'next milestone':'a new best'}, ${e?'wave':'boss'} ${tgt}: about ${recFmt(rec)}</div></div><span class="recw">${REC_WORD[s]}</span></div>`;
}catch(err){logErr(err,'gauntlet rec');return ''}}
// the battle bar: Endless shows the coming boss wave (wave 4 of 5) and the boss wave; Boss Rush every boss
function gtRecChip(B){try{const g=B.gt,u=B.units||teamUnits(),tip='Power to get this far in one run';
  if(g.m==='b')return recChip('Boss',recGt('b',g.w,u),u,tip);
  if(g.w%5===0)return recChip('Boss',recGt('e',g.w,u),u,tip);
  if(g.w%5===4)return recChip('Boss next',recGt('e',g.w+1,u),u,tip);
  return ''}catch(err){logErr(err,'gauntlet chip');return ''}}

/* ---- window ---- */
function gtRecRows(m){const L=S.gt.rec[m];if(!L.length)return '<p class="mute" style="font-size:12.5px">No runs yet.</p>';
  return L.map((r,i)=>`<div class="gtrec${i===0?' top':''}"><b class="gtpl">${i+1}</b><span class="gtv num">${m==='e'?'Wave '+r.v:r.v+(r.v===1?' boss':' bosses')}</span><span class="gth">${r.h.map(c=>`<img src="${heroURI(c,0,0,0)}" alt="${esc(CH[c].n)}" title="${esc(CH[c].n)}">`).join('')}</span><span class="mute num gtt">${fmtT(r.t)}${m==='e'&&r.s>1?` · from ${r.s}`:''}</span><span class="mute num gtd">${esc(r.d.slice(5).replace('-','/'))}</span></div>`).join('')}
function gtMsRow(m){const L=GT_MS[m],got=S.gt.ms[m],nx=L[got];
  return `<div class="gtms">${L.map((x,i)=>`<span class="gtm${i<got?' got':i===got?' next':''}" title="${esc(m==='e'?'Wave ':'Boss ')}${x.v}: ${esc(Object.keys(x.rw).map(k=>x.rw[k]+' '+iname(k)).join(', '))}">${x.v}</span>`).join('')}</div>
   <p class="mute" style="font-size:12px;margin-top:4px">${nx?`Next: ${m==='e'?'wave':'boss'} ${nx.v} ${rwHTML(nx.rw)}`:'Every milestone reached.'}</p>`}
function openGauntlet(focus){
  const d=gtState(),team=teamUnits(),busy=gtBusy();if(!S.st.gtSeen){S.st.gtSeen=1;mark();gtButton()}
  const starts=gtStarts(),st=gtStartNow();
  const card=m=>{const M=GT_MODES[m],e=m==='e';
    return `<div class="gtcard${focus===m?' on':''}" style="--gc:${M.c}"><div class="gthd"><b>${M.n}</b><span class="gtbest num">Best ${e?'wave':''} ${d.best[m]}${e?'':' bosses'}</span></div>
     <p class="mute" style="font-size:12.5px">${esc(M.tip)}</p>
     ${team.length?gtPredHTML(m,team):''}
     ${e?`<div class="gtst"><span class="mute" style="font-size:12px">Start at wave</span>${starts.map(w=>`<button class="dgt${w===st?' on':''}" data-gts="${w}" aria-pressed="${w===st}">${w}</button>`).join('')}</div>${starts.length<2?`<p class="mute" style="font-size:11.5px">Reach wave 19 to start further in.</p>`:''}`:''}
     <p style="display:flex;flex-wrap:wrap;gap:8px;font-size:12.5px"><span class="mute">Each ${e?'wave':'boss'}:</span>${rwHTML(gtWaveRw(m,e?st:1))}${e?'<span class="mute">(more on boss waves and later waves)</span>':'<span class="mute">(more gold each boss)</span>'}</p>
     <div class="ph" style="margin-top:6px"><h3 style="font-size:13px">Milestones</h3></div>${gtMsRow(m)}
     <button class="btn ${m==='b'?'':'gold'} gtgo" data-gtgo="${m}" ${team.length&&!busy?'':'disabled'}>${!team.length?'Add heroes to your team first':busy?'Finish the fight you are in first':`Start ${M.n}`}</button></div>`};
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow" style="color:#ffb35c">The Gauntlet${S.st.gtRuns?'':' · new mode'}</div><h2 style="margin:2px 0">How far can your team go?</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <p class="mute" style="font-size:12.5px">Your current team fights on and on. Health carries over: living heroes heal a little after each fight, fallen heroes stand up after a boss. Rewards are paid as you go, and your best runs are kept here.</p>
   <div class="gtcards">${card('e')}${card('b')}</div>
   <div class="gtgm"><span>Gems today</span><div class="prog g" style="flex:1"><i style="width:${d.gm/GT_GEMCAP*100}%"></i></div><b class="num">${d.gm}/${GT_GEMCAP}</b></div>
   <div class="gtrecs"><div><div class="ph"><h3>Best Endless runs</h3></div>${gtRecRows('e')}</div><div><div class="ph"><h3>Best Boss Rush runs</h3></div>${gtRecRows('b')}</div></div>`,'r6','wide');
  $('#mClose').addEventListener('click',closeModal);
  $$('#sheet [data-gtgo]').forEach(b=>b.addEventListener('click',()=>startGauntlet(b.dataset.gtgo)));
  $$('#sheet [data-gts]').forEach(b=>b.addEventListener('click',()=>{S.gt.start=+b.dataset.gts;save();openGauntlet('e')}));
}
