/* ===================== BESTIARY (v6.2) =====================
   A window listing every monster in Hollowgate, grouped by where it lives, each shown turning as its real
   3D model (makeMonster3D, the one the 3D battle uses) with its name, element, kind of fighter, boss trick and
   where it appears. Monsters you have not met yet are dark silhouettes ("???").
   - BX is built from the game's own tables (STAGES, WB_BOSSES, DG), so a new stage, world boss or dungeon shows
     up by itself. Entry ids are stored in saves: never rename or reuse one; new entries get new ids.
   - Met: anything recorded in S.bx, plus everything the save's progress proves (stages reached, Ascensions,
     the World Boss week fought, dungeons cleared, Defense maps played). So old saves fill in at once.
   - Save: S.bx = {id: defeats} (0 = met, not yet defeated). Added in defaults(), repaired by fixBx() in fix():
     unknown ids are kept (a later version may add them), only bad values are dropped.
   - bxSee(e) runs when a monster is made (mkEnemy, tdSpawn), bxKill(e) when one falls. Both ignore Arena ghosts
     and anything not in the Bestiary, never throw, and do nothing where S is missing (the node simulations).
   - 3D: one renderer per open window; picking another monster swaps the model. three.js loads only when the
     window opens; no WebGL or a blocked CDN shows the 2D art. Rendering stops when the window closes. */
const BX=(()=>{const L=[];
  STAGES.forEach((s,i)=>{
    s.en.forEach((e,j)=>L.push({id:'s'+(i+1)+'e'+j,n:e[0],kind:e[1],hue:s.hue+j*14,el:s.el,g:'s'+i,si:i,role:'en'}));
    L.push({id:'s'+(i+1)+'b',n:s.boss[0],kind:s.boss[1],hue:s.hue,el:s.el,g:'s'+i,si:i,role:'boss',boss:i===STAGES.length-1?2:1,mech:s.boss[2]})});
  L.push({id:'m1',n:'Repair Drone',kind:'sprite',hue:STAGES[7].hue+20,el:STAGES[7].el,g:'s7',si:7,role:'minion',of:'s8b'});
  WB_BOSSES.forEach((w,i)=>L.push({id:'wb'+i,n:w.n,kind:w.kind,hue:w.hue,el:w.el,g:'wb',role:'wb',boss:2,tip:w.tip,wi:i}));
  L.push({id:'m2',n:'Spiderling',kind:'spider',hue:WB_BOSSES[1].hue+30,el:WB_BOSSES[1].el,g:'wb',role:'minion',of:'wb1'});
  DG.forEach((d,i)=>{const s=STAGES[d.si];L.push({id:'dg'+i,n:d.n+' Guardian',kind:s.boss[1],hue:s.hue+20,el:s.el,g:'dg',si:d.si,role:'guard',boss:1,mech:s.boss[2],di:i})});
  return L})();
const BXM=Object.fromEntries(BX.map(x=>[x.id,x]));
const BX_NAME=(()=>{const m={};for(const x of BX)if(!m[x.n])m[x.n]=x.id;return m})();
const BX_ROLE={en:'Monster',boss:'Boss',minion:'Summoned helper',wb:'World Boss',guard:'Dungeon guardian'};
const BX_TYPE={melee:'Fights up close',caster:'Casts from afar'};
function bxDefaults(){return {}}
function fixBx(s){const o=s.bx&&typeof s.bx==='object'&&!Array.isArray(s.bx)?s.bx:{},out={};let n=0;
  for(const k in o){if(n>=400)break;if(!/^[a-z0-9]{1,12}$/.test(k))continue;const v=+o[k];if(!Number.isFinite(v)||v<0)continue;out[k]=Math.min(1e12,Math.floor(v));n++}
  s.bx=out}
// which Bestiary entry an enemy is (null for Arena ghosts and anything else)
function bxId(e){if(!e||e.gh||e.hc!=null)return null;let n=String(e.name||'');
  for(const p of ['Shiny ','Elite ','Rift Lord ','Rift '])if(n.startsWith(p)){n=n.slice(p.length);break}
  return BX_NAME[n]||null}
function bxMaxReach(){let m=1;try{for(const k in S.reach){const v=+S.reach[k];if(v>m)m=v}}catch(e){}return m}
// met because the save's progress says so (old saves, and anything met before v6.2)
function bxProof(x){try{
  const r=bxMaxReach(),asc=(S.maxAsc|0)>0,king=(S.st&&S.st.kingKills)>0;
  const stageMet=si=>asc||r>=si+1||(S.td&&TD_MAPS.some((m,i)=>m.st===si+1&&((S.td.best[i]|0)>0||(S.td.wins[i]|0)>0)));
  const bossMet=si=>asc||r>si+1||(si===STAGES.length-1&&king);
  if(x.role==='en')return stageMet(x.si);
  if(x.role==='boss')return bossMet(x.si);
  if(x.role==='minion')return x.of?bxMet(BXM[x.of]):false;
  if(x.role==='wb')return S.wb&&(+S.wb.best>0)&&(S.wb.week|0)>=0&&(S.wb.week%WB_BOSSES.length)===x.wi;
  if(x.role==='guard'){const D=DG[x.di];return !!(S.dg&&S.dg.best&&(S.dg.best[D.el]|0)>0)}
}catch(e){}return false}
function bxMet(x){if(!x)return false;try{if(S.bx&&S.bx[x.id]!=null)return true}catch(e){}return bxProof(x)}
function bxCount(){return BX.filter(bxMet).length}
let bxFresh=[],bxFreshT=0;
function bxSee(e){try{
  if(typeof S==='undefined'||!S||!S.bx)return;const id=bxId(e);if(!id||S.bx[id]!=null)return;
  const x=BXM[id],old=bxProof(x);S.bx[id]=0;
  if(!old&&S.welcomed&&typeof toast==='function'){bxFresh.push(x.n);if(!bxFreshT)bxFreshT=setTimeout(()=>{bxFreshT=0;const l=bxFresh.splice(0);
    if(l.length)try{toast(`New in the Bestiary: <b>${esc(l.slice(0,3).join(', '))}</b>${l.length>3?` and ${l.length-3} more`:''}`)}catch(e2){}},400)}
}catch(err){if(typeof logErr==='function')logErr(err,'bxSee')}}
function bxKill(e){try{
  if(typeof S==='undefined'||!S||!S.bx)return;const id=bxId(e);if(!id)return;
  if(S.bx[id]==null)bxSee(e);const first=(S.bx[id]|0)===0,x=BXM[id];
  if(first&&x&&!bxBeatProof(x)&&!bxClaimed(x))bxBountyToast(x);
  S.bx[id]=Math.min(1e12,(S.bx[id]|0)+1);
  if(e.shiny&&x&&x.role==='en'&&!bxStamped(x))bxShinyStamp(x);
}catch(err){if(typeof logErr==='function')logErr(err,'bxKill')}}
function bxGroups(){const g=[];STAGES.forEach((s,i)=>g.push({k:'s'+i,n:`Stage ${i+1} · ${s.n}`,el:s.el}));g.push({k:'wb',n:'World Boss',el:null});g.push({k:'dg',n:'Daily Dungeons',el:null});
  return g.map(G=>Object.assign(G,{list:BX.filter(x=>x.g===G.k)}))}
// where a monster turns up, in words
function bxWhere(x){const out=[];
  if(x.role==='en'||x.role==='boss'){const s=STAGES[x.si];out.push(`Stage ${x.si+1}, ${s.n}${x.role==='boss'?' (wave 10)':''}`);
    TD_MAPS.forEach(m=>{if(m.st===x.si+1)out.push(`Defense: ${m.n}${x.role==='boss'?' (boss waves)':''}`)});
    DG.forEach(d=>{if(d.si===x.si&&x.role==='en')out.push(`Daily Dungeon: ${d.n}`)});
    out.push('the Trial Tower, the Gauntlet and the Hollow Rift')}
  else if(x.role==='minion')out.push(x.of==='wb1'?`Hatched by ${BXM.wb1.n} (World Boss)`:`Built by ${BXM[x.of].n} on Stage ${x.si+1}`);
  else if(x.role==='wb')out.push('The World Boss, one week in every '+WB_BOSSES.length);
  else if(x.role==='guard'){const D=DG[x.di];out.push(`Daily Dungeon: ${D.n} (${DG_WEEK.map((w,i)=>w===x.di?DG_DAYN[i]:'').filter(Boolean).concat('Sun').join(' and ')})`)}
  return out}
function bxTrick(x){return x.tip||(x.mech&&MECH[x.mech])||''}

/* ---------- the window ---------- */
let bxSel=null,bxVar='';
function openBestiary(id){
  try{stop3D()}catch(e){}
  const groups=bxGroups(),met=bxCount();
  if(!id||!bxMet(BXM[id]))id=bxSel&&bxMet(BXM[bxSel])?bxSel:(BX.find(bxMet)||BX[0]).id;
  bxSel=id;bxVar='';
  const tile=x=>{const m=bxMet(x),k=S.bx?S.bx[x.id]:null,sh=m&&bxStamped(x);
    return `<button class="bx-t${m?'':' unk'}${x.boss?' bs':''}${m&&bxCanClaim(x)?' rdy':''}${sh?' shs':''}" data-bx="${x.id}" ${m?'':'disabled'} aria-pressed="${x.id===id}" aria-label="${m?esc(x.n)+(sh?', Shiny stamped':''):'Not met yet'}"><img alt="" src="${monsterURI(x.kind,x.hue,x.boss||0,0,sh?1:0,0)}"><span>${m?esc(x.n):'???'}</span>${m&&k>0?`<small>${fmt(k)}</small>`:''}</button>`};
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow" id="bxCount">Monsters met: ${met} of ${BX.length}</div><h2 style="margin:2px 0">Bestiary</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <div id="bxReady">${bxReadyLine()}</div>${bxShinyLine()}
   <div class="bx-top"><div><div class="v3wrap bxv" id="v3wrap"></div><p class="mute v3tip" id="v3tip"></p></div><div class="bx-info" id="bxInfo"></div></div>
   <div class="bx-list">${groups.map(G=>`<div class="bx-g"><h3>${G.el?elIc(G.el)+' ':''}${esc(G.n)} <span class="mute">${G.list.filter(bxMet).length}/${G.list.length}</span></h3><div class="bx-grid">${G.list.map(tile).join('')}</div></div>`).join('')}</div>`,null,'wide');
  $('#mClose').addEventListener('click',()=>{try{stop3D()}catch(e){}closeModal()});
  $$('#sheet [data-bx]').forEach(b=>b.addEventListener('click',()=>bxPick(b.dataset.bx)));
  bxReadyWire();
  bxStart();
}
function bxInfoHTML(x){const k=S.bx?S.bx[x.id]:null,tr=bxTrick(x),reg=x.role==='en';
  return `<div class="eyebrow">${BX_ROLE[x.role]}${x.boss===2&&x.role==='boss'?' · Final Boss':''}</div><h3 class="bx-n">${esc(x.n)}</h3>
   <div class="bx-chips">${elChip(x.el)}<span class="chip">${esc(BX_TYPE[bxTypeOf(x)]||'Fights up close')}</span></div>
   <p class="bx-lore">${esc(bxLore(x))}</p>
   ${bxBountyHTML(x)}
   ${bxShinyHTML(x)}
   ${tr?`<p class="bx-tr"><b>Trick:</b> ${esc(tr)}</p>`:''}
   ${(()=>{const d=bxDefShot(x);return d?`<p class="bx-tr bx-ds"><b>On the Defense map:</b> ${esc(d)}</p>`:''})()}
   <div class="bx-w"><b>Where:</b><ul>${bxWhere(x).map(w=>`<li>${esc(w)}</li>`).join('')}</ul></div>
   <p class="mute bx-k">${x.role==='wb'?'Fought in the World Boss.':k>0?`You have defeated ${fmt(k)}.`:'Met, not yet defeated since the Bestiary opened.'}</p>
   ${reg?`<div class="seg bx-var" role="group" aria-label="Look"><button data-v="" aria-pressed="${!bxVar}">Normal</button><button data-v="elite" aria-pressed="${bxVar==='elite'}">Elite</button><button data-v="shiny" aria-pressed="${bxVar==='shiny'}">Shiny</button></div>`:''}
   <div class="acts bx-acts"><button class="btn sm" id="bxAtk">Attack</button><button class="btn sm" id="bxMode"></button></div>`}
/* v7.7: what a monster fires at your units on the Defense map (v7.3 Crossfire), for the Bestiary page. Only monsters that walk a
   Defense map (stage monsters and bosses of a stage with a map). Casters fire their battle shot; any of them may come flying. */
const BX_SHOTN={hex:'a hex',wisp:'a wisp',bolt:'a beam',spark:'a spark'};
function bxDefShot(x){try{
  if(!x||(x.role!=='en'&&x.role!=='boss')||typeof TD_MAPS==='undefined'||!TD_MAPS.some(m=>m.st===x.si+1))return '';
  const k=typeof B3_ESHOT!=='undefined'&&B3_ESHOT[x.kind];
  return k?`fires ${BX_SHOTN[k]||'a shot'} at the nearest unit as it passes (harmless, just for show).`:'flying ones spit a harmless glob at the nearest unit as they pass.';
}catch(e){return ''}}
const BX_CASTER=new Set(['king','ghost','eye','sprite']);// the kinds makeMonster3D gives type 'caster'
function bxTypeOf(x){return BX_CASTER.has(x.kind)?'caster':'melee'}
function bxEnemy(x){return {kind:x.kind,hue:x.hue,boss:x.boss||0,elite:bxVar==='elite',shiny:bxVar==='shiny'}}
function bxPick(id){const x=BXM[id];if(!x||!bxMet(x))return;bxSel=id;bxVar='';
  $$('#sheet [data-bx]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bx===id)));
  bxShowInfo();const w=$('#v3wrap');if(v3&&v3.bx)v3.setMon(bxEnemy(x),x.n);else if(w&&w.dataset.mode==='2d')bx2D(w.dataset.why);else if(!w||w.dataset.mode!=='loading')bxStart()}
function bxShowInfo(){const x=BXM[bxSel],el=$('#bxInfo');if(!el||!x)return;el.innerHTML=bxInfoHTML(x);
  $$('#bxInfo [data-v]').forEach(b=>b.addEventListener('click',()=>{bxVar=b.dataset.v;$$('#bxInfo [data-v]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
    const w=$('#v3wrap');if(v3&&v3.bx)v3.setMon(bxEnemy(x),x.n);else if(w&&w.dataset.mode==='2d')bx2D(w.dataset.why)}));
  $('#bxAtk').addEventListener('click',()=>{if(v3&&v3.bx&&v3.pose)v3.pose('attack')});
  const cb=$('#bxClaim');if(cb)cb.addEventListener('click',()=>{if(bxClaim(x.id))bxAfterClaim()});
  bxModeBtn()}
// refresh the header line, the tile dots and the info panel after a claim (the 3D model is left alone)
function bxAfterClaim(){try{
  const r=$('#bxReady');if(r){r.innerHTML=bxReadyLine();bxReadyWire()}
  $$('#sheet [data-bx]').forEach(b=>{const x=BXM[b.dataset.bx];b.classList.toggle('rdy',!!x&&bxMet(x)&&bxCanClaim(x))});
  bxShowInfo();
  try{const mb=$('#mapBx');if(mb)mb.innerHTML=bxMapLabel()}catch(e){}
}catch(err){logErr(err,'bxAfterClaim')}}
function bxReadyWire(){const b=$('#bxAll');if(b)b.addEventListener('click',()=>{if(bxClaim())bxAfterClaim()})}
function bxMapLabel(){const n=bxReady().length;return 'Bestiary'+(n?` <span class="bxdot" aria-label="${n} bounties ready">${n>99?'99+':n}</span>`:'')}
function bxModeBtn(){const b=$('#bxMode'),w=$('#v3wrap');if(!b||!w)return;const d=w.dataset.mode==='2d';b.textContent=d?'Show in 3D':'Show 2D art';b.onclick=()=>d?bxStart(true):bx2D();$('#bxAtk').hidden=d}
function bx2D(why){try{stop3D()}catch(e){}const w=$('#v3wrap'),x=BXM[bxSel];if(!w||!x)return;const E=bxEnemy(x);
  w.dataset.mode='2d';w.dataset.why=why||'';w.innerHTML=`<img alt="${esc(x.n)}" src="${monsterURI(E.kind,E.hue,E.boss,E.elite,E.shiny,1)}">`;
  const tip=$('#v3tip');if(tip)tip.textContent=why||'The 2D art. Tap "Show in 3D" to turn the 3D model.';bxModeBtn()}
function bxStart(manual){const w=$('#v3wrap'),x=BXM[bxSel];if(!w||!x)return;bxShowInfo();
  w.dataset.mode='loading';w.innerHTML=`<div class="v3msg">Building ${esc(x.n)} in 3D…</div>`;bxModeBtn();
  const tip=$('#v3tip');if(tip)tip.textContent='Drag to turn it around. Tap it to attack.';
  if(!hasWebGL()){bx2D("This device can't show 3D, so here is the 2D art.");return}
  loadThree().then(T3=>{if(!document.body.contains(w)||w.dataset.mode!=='loading')return;
    try{buildBx3D(T3,w);w.dataset.mode='3d';v3.setMon(bxEnemy(BXM[bxSel]),BXM[bxSel].n);bxModeBtn()}catch(e){logErr(e,'bestiary 3D');bx2D("3D didn't work on this device, so here is the 2D art.")}
  }).catch(()=>{if(document.body.contains(w)&&w.dataset.mode==='loading')bx2D("3D couldn't load on this network, so here is the 2D art.")});
}
// one renderer; setMon swaps the monster
function buildBx3D(T3,wrap){
  stop3D();
  const SH=hg3Shared(T3);
  const W=Math.max(200,wrap.clientWidth),H=Math.max(200,wrap.clientHeight);
  const renderer=new T3.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(W,H,false);
  const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');
  const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(28,W/H,.1,60);
  cam.position.set(0,1.85,7.5);cam.lookAt(0,1.15,0);
  scene.add(new T3.HemisphereLight(0xffffff,0x3a3a60,.5));
  const key=new T3.DirectionalLight(0xfff2e2,.62);key.position.set(2.6,4.2,5);scene.add(key);
  const fill=new T3.DirectionalLight(0xb8c8ff,.16);fill.position.set(-4,1.5,2.5);scene.add(fill);
  const back=new T3.DirectionalLight(0xff8a9a,.4);back.position.set(-1.5,3,-5);scene.add(back);
  const root=new T3.Group();scene.add(root);
  const glowM=(col,op)=>new T3.MeshBasicMaterial({color:new T3.Color(col),transparent:true,opacity:op,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide});
  const shadow=new T3.Mesh(new T3.PlaneGeometry(2.6,2.6),new T3.MeshBasicMaterial({map:SH.shadow,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.004;root.add(shadow);
  const disc=new T3.Mesh(new T3.CircleGeometry(1.45,40),glowM('#ffffff',.14));disc.rotation.x=-Math.PI/2;disc.position.y=.006;root.add(disc);
  const ring=new T3.Mesh(new T3.RingGeometry(1.32,1.42,56),glowM('#ffffff',.45));ring.rotation.x=-Math.PI/2;ring.position.y=.01;root.add(ring);
  const holder=new T3.Group();root.add(holder);
  wrap.innerHTML='';wrap.appendChild(canvas);
  let mon=null,rotY=-.5,vel=0,drag=false,lastX=0,downX=0,downT=0,idle=0,last=performance.now(),t=0;
  const freeFig=f=>{try{f.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())})}catch(e){}};
  const V=v3={renderer,scene,canvas,cam,raf:0,frames:0,ms:0,meshes:0,bx:1,kind:'',name:'',scale:1,
    pose:n=>{if(mon&&mon.stateName()==='idle')mon.pose(n,t)},poseName:()=>mon?mon.stateName():'',
    setMon(e,name){if(mon){holder.remove(mon.fig);freeFig(mon.fig);mon=null}
      mon=makeMonster3D(T3,e);const s=Math.min(1.25,2.7/Math.max(mon.ht,mon.wd*.95,.8));holder.scale.setScalar(s);holder.add(mon.fig);
      const EL=ELEM[BXM[bxSel]?BXM[bxSel].el:'fire'],col=EL?EL.c:'#ffffff';disc.material.color.set(col);ring.material.color.set(e.boss?(e.boss===2?'#b07cff':'#f6c85a'):col);
      V.meshes=mon.meshes()+3;V.kind=e.kind;V.name=name;V.scale=+s.toFixed(3);V.known=mon.info.known;rotY=-.5;vel=0;idle=0;
      canvas.setAttribute('aria-label','3D model of '+name+'. Drag or use the arrow keys to turn it. Tap it to attack.')}};
  canvas.addEventListener('pointerdown',e=>{drag=true;lastX=downX=e.clientX;downT=performance.now();vel=0;idle=0;try{canvas.setPointerCapture(e.pointerId)}catch(_){}canvas.style.cursor='grabbing'});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX;lastX=e.clientX;rotY+=dx*.012;vel=dx*.012;idle=0});
  canvas.addEventListener('pointerup',e=>{if(drag&&Math.abs(e.clientX-downX)<6&&performance.now()-downT<350)V.pose('attack');drag=false;canvas.style.cursor=''});
  canvas.addEventListener('pointercancel',()=>{drag=false;canvas.style.cursor=''});
  canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){rotY-=.25;idle=0;e.preventDefault()}if(e.key==='ArrowRight'){rotY+=.25;idle=0;e.preventDefault()}if(e.key===' '||e.key==='Enter'){V.pose('attack');e.preventDefault()}});
  if(window.ResizeObserver){V.ro=new ResizeObserver(()=>{const w2=wrap.clientWidth,h2=wrap.clientHeight;if(w2>50&&h2>50){renderer.setSize(w2,h2,false);cam.aspect=w2/h2;cam.updateProjectionMatrix()}});V.ro.observe(wrap)}
  const tick=now=>{
    if(v3!==V)return;
    if(!document.body.contains(canvas)){stop3D();return}
    const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
    if(!drag){rotY+=vel;vel*=.92;idle+=dt;if(idle>1.5)rotY+=dt*.45}
    root.rotation.y=rotY;V.rot=rotY;
    if(mon)mon.update(t,dt,0);
    ring.material.opacity=.4+Math.sin(t*2)*.12;
    const s0=performance.now();renderer.render(scene,cam);V.ms+=performance.now()-s0;V.frames++;
    V.raf=requestAnimationFrame(tick)};
  V.raf=requestAnimationFrame(tick);
}

/* ---------- v7.1: lore and bounties ----------
   BX_LORE: one line of lore per Bestiary entry id (a new entry needs one; new_bounties.js checks every entry).
   Bounties: a modest one-time reward per monster, claimable once it has been defeated (or the save's progress proves
   it was: stage cleared, Ascension, dungeon cleared; World Bosses count once fought). Claimed ids live in
   S.bxb (an append-only list of BX ids; bxbDefaults() + fixBxb() in fix(); unknown ids are kept for later versions).
   Totals over all 52 entries: 855 gems and some gold. */
const BX_LORE={
 s1e0:'Bog imps steal shiny things and bury them in the mud. Nobody knows where they keep the map.',
 s1e1:'Fen crawlers spin their webs between reeds and wait for anything slow enough to step in.',
 s1e2:'Thorn sprites are born when moss grows over a fallen arrowhead, and they never forget it.',
 s1b:'The Mire Warden was planted to guard the Hollow road. Its roots have been growing ever since.',
 s2e0:'Cinder bats roost upside down above the lava, so they are always slightly toasted.',
 s2e1:'A lava slime is warm, friendly and will melt your boots. Two of those are true.',
 s2e2:'Ash ghouls are the last breath of a fire that did not want to go out.',
 s2b:'The Magma Hound guards the deepest forge. It only fetches things that are on fire.',
 s3e0:'Rime wolves hunt in silence. The first sign of them is your breath freezing.',
 s3e1:'Ice wraiths are cold drafts that learned to hold a grudge.',
 s3e2:'Snow golems were built by children of the Reach. Nobody told them to stop guarding.',
 s3b:'Glacier Jaw sleeps inside the ice for a hundred years and wakes up very hungry.',
 s4e0:'The drowned knights still salute their captain, even though the ship sank long ago.',
 s4e1:'Crypt eels glow faintly, which is the only warning you get.',
 s4e2:'Bone divers search the flooded halls for a treasure none of them can remember.',
 s4b:'The Tidewalker walks out of the sea once a year and calls the drowned to follow.',
 s5e0:'Sand stalkers swim under the dunes. A wobble in the sand is a wolf.',
 s5e1:'Dust mummies were wrapped by a careful queen. They are still very tidy.',
 s5e2:'Scorch mantises pray to the sun at noon, then fight everything else all afternoon.',
 s5b:'The Sunscar Titan holds a shard of the sun in its chest and a shield made of noon.',
 s6e0:'Gale harpies race the storm for fun and lose on purpose to keep it friendly.',
 s6e1:'Bolt golems are charged by lightning. Touching one makes your hair stand up for a week.',
 s6e2:'Cloud lancers ride the updrafts and never once land on purpose.',
 s6b:'The Thunder Roc nests at the top of the Spire, where every storm in the world begins.',
 s7e0:'A leech brute is mostly appetite with a little bit of slime around it.',
 s7e1:'Blood moths are drawn to warm light, and heroes count as warm light.',
 s7e2:'The marsh hags trade in secrets. They always want one more than you have.',
 s7b:'The Crimson Heron stands on one leg in the red water and never misses a catch.',
 s8e0:'Rust automatons still follow orders from a factory that closed centuries ago.',
 s8e1:'Gear wasps build their nests from screws. Their sting is a very small drill.',
 s8e2:'Spring knights bounce into battle. Their armour squeaks, so you can hear them coming.',
 s8b:'Overseer Mk. IX counts every gear in the Ruins and does not like losing count.',
 s9e0:'Rift shades are shadows that fell through the Gate and forgot whose they were.',
 s9e1:'Null hounds have no smell, no sound and no reflection. They do have teeth.',
 s9e2:'A Star Eater swallowed a star and has been looking for another one ever since.',
 s9b:'The Gate Revenant guards the Void Gate from both sides, and is never fully on either.',
 s10e0:'The Hollow Guard swore to serve the throne forever. Forever turned out to be long.',
 s10e1:'Husk courtiers still bow to the King and gossip about everyone else.',
 s10e2:'Dread knights were the King\'s champions. Their armour is all that is left of them.',
 s10b:'The Hollow King gave his heart to the Gate to rule forever. Now the Gate rules him.',
 m1:'Repair drones fix anything they touch, including things you just broke on purpose.',
 wb0:'Gorvax is a mountain that woke up. Villages on his back have not noticed yet.',
 wb1:'Nyxara weaves her webs between the stars. Every spiderling is one of her children.',
 wb2:'Pyrrhus sleeps on a hoard of melted crowns, and gets hotter the longer he fights.',
 wb3:'Leviath rises from the deep only when the tide is wrong, and then the tide obeys him.',
 m2:'Spiderlings are small, many and always hungry. Clear them out before they grow up.',
 dg0:'The Ember Forge Guardian keeps the fires lit and the best gear for itself.',
 dg1:'The Tide Sanctum Guardian hums with the sea, and every trait orb echoes its song.',
 dg2:'The Verdant Grove Guardian grew from the first seed of the Hollow.',
 dg3:'The Thunder Vault Guardian rolls its dice in the dark and always seems to win.',
 dg4:'The Sunlit Treasury Guardian counts the gold twice a day, at sunrise and at sunset.',
 dg5:'The Umbral Archive Guardian has read every book in the dark, some of them twice.'};
function bxLore(x){return (x&&BX_LORE[x.id])||'Little is known about this one yet.'}
function bxbDefaults(){return []}
function fixBxb(s){const a=Array.isArray(s.bxb)?s.bxb:[],out=[],seen=new Set();
  for(const k of a){if(out.length>=400)break;if(typeof k!=='string'||!/^[a-z0-9]{1,12}$/.test(k)||seen.has(k))continue;seen.add(k);out.push(k)}
  s.bxb=out}
// the reward, by role (modest: summons cost 100 gems)
function bxBounty(x){const n=(x.si|0)+1;
  if(x.role==='en')return {gems:10,gold:250*n};
  if(x.role==='minion')return {gems:10,gold:250*n};
  if(x.role==='boss')return {gems:x.boss===2?40:25,gold:1000*n};
  if(x.role==='wb')return {gems:30,gold:5000};
  if(x.role==='guard')return {gems:25,gold:3000};
  return {gems:10}}
// defeated by the save's progress alone (old saves and anything beaten before v7.1)
function bxBeatProof(x){try{
  const r=bxMaxReach(),asc=(S.maxAsc|0)>0,king=(S.st&&S.st.kingKills)>0;
  const stageWon=si=>(S.td&&TD_MAPS.some((m,i)=>m.st===si+1&&(S.td.wins[i]|0)>0));
  if(x.role==='en')return asc||r>x.si+1||stageWon(x.si);
  if(x.role==='boss')return asc||r>x.si+1||(x.boss===2&&king);
  if(x.role==='minion')return x.of?bxBeaten(BXM[x.of]):false;
  if(x.role==='wb')return bxMet(x);
  if(x.role==='guard'){const D=DG[x.di];return !!(S.dg&&S.dg.best&&(S.dg.best[D.el]|0)>0)}
}catch(e){}return false}
function bxBeaten(x){if(!x)return false;try{if(S.bx&&(S.bx[x.id]|0)>0)return true}catch(e){}return bxBeatProof(x)}
function bxClaimed(x){try{return !!(x&&Array.isArray(S.bxb)&&S.bxb.includes(x.id))}catch(e){return false}}
function bxCanClaim(x){return !!x&&bxBeaten(x)&&!bxClaimed(x)}
function bxReady(){try{return BX.filter(bxCanClaim)}catch(e){logErr(e,'bxReady');return []}}
function bxClaimedN(){try{return Array.isArray(S.bxb)?S.bxb.filter(k=>BXM[k]).length:0}catch(e){return 0}}
// claim one (id) or every ready bounty (no id); returns the total granted, or null
function bxClaim(id){try{
  const list=id?[BXM[id]].filter(bxCanClaim):bxReady();if(!list.length)return null;
  if(!Array.isArray(S.bxb))S.bxb=[];const tot={};
  for(const x of list){S.bxb.push(x.id);const rw=bxBounty(x);for(const k in rw)tot[k]=(tot[k]||0)+rw[k]}
  grant(tot);save();
  try{sfx('coin')}catch(e){}
  try{toast(`${list.length===1?'Bounty claimed: <b>'+esc(list[0].n)+'</b>':'Claimed <b>'+list.length+'</b> bounties'} · ${rwHTML(tot)}`,'good')}catch(e){}
  try{if(typeof checkAch==='function')checkAch()}catch(e){}
  return tot}catch(err){logErr(err,'bxClaim');return null}}
let bxBtyFresh=[],bxBtyT=0;
function bxBountyToast(x){if(typeof S==='undefined'||!S||!S.welcomed||typeof toast!=='function')return;bxBtyFresh.push(x.n);
  if(!bxBtyT)bxBtyT=setTimeout(()=>{bxBtyT=0;const l=bxBtyFresh.splice(0);
    if(l.length)try{toast(`Bounty ready: <b>${esc(l.slice(0,2).join(', '))}</b>${l.length>2?` and ${l.length-2} more`:''}. Claim it in the Bestiary.`)}catch(e){}},1200)}
function bxBountyHTML(x){const rw=bxBounty(x),c=bxClaimed(x),b=bxBeaten(x);
  return `<div class="bx-bty${c?' done':b?' rdy':''}"><div class="bx-btyt"><b>Bounty</b> <span class="bx-btyrw">${rwHTML(rw)}</span></div>${
    c?'<span class="chip">Claimed</span>':b?`<button class="btn sm gold" id="bxClaim">Claim</button>`:`<span class="mute">Defeat one to claim</span>`}</div>`}
function bxReadyLine(){const n=bxReady().length;
  return n?`<div class="bx-ready"><span>${n===1?'1 bounty ready':n+' bounties ready'}</span><button class="btn sm gold" id="bxAll">Claim all</button></div>`:''}

/* ---------- v7.4: Shiny hunts ----------
   The first Shiny of each stage monster (role 'en', the only ones that come as Shinies) that you defeat earns a gold
   stamp in the Bestiary and a small one-time reward, given at once (bxShinyRw: 20 gems + 500 gold per stage number;
   600 gems over all 30). Stamped ids live in S.bxs, an append-only list of BX ids (bxsDefaults() + fixBxs() in fix();
   unknown ids are kept for later versions). Old saves start with no stamps: nothing in a save says which monster a past
   Shiny was. No Math.random here, and nothing happens where S is missing (the node simulations). */
function bxsDefaults(){return []}
function fixBxs(s){const a=Array.isArray(s.bxs)?s.bxs:[],out=[],seen=new Set();
  for(const k of a){if(out.length>=400)break;if(typeof k!=='string'||!/^[a-z0-9]{1,12}$/.test(k)||seen.has(k))continue;seen.add(k);out.push(k)}
  s.bxs=out}
function bxShinyList(){return BX.filter(x=>x.role==='en')}
function bxShinyRw(x){return {gems:20,gold:500*((x&&x.si|0)+1)}}
function bxStamped(x){try{return !!(x&&Array.isArray(S.bxs)&&S.bxs.includes(x.id))}catch(e){return false}}
function bxStampN(){try{return Array.isArray(S.bxs)?S.bxs.filter(k=>BXM[k]&&BXM[k].role==='en').length:0}catch(e){return 0}}
// an enemy object's Bestiary entry, if it is a Shiny stage monster not stamped yet (for the "appeared" toasts)
function bxShinyNew(e){try{if(!e||!e.shiny||typeof S==='undefined'||!S)return false;const x=BXM[bxId(e)];return !!x&&x.role==='en'&&!bxStamped(x)}catch(err){return false}}
// stamp x (called from bxKill for a Shiny); returns the reward given, or null
function bxShinyStamp(x){try{
  if(typeof S==='undefined'||!S||!x||x.role!=='en'||bxStamped(x))return null;
  if(!Array.isArray(S.bxs))S.bxs=[];S.bxs.push(x.id);
  const rw=bxShinyRw(x);grant(rw);
  try{sfx('coin')}catch(e){}
  try{if(typeof toast==='function')toast(`<span><b style="color:var(--gold)">✦ Shiny stamp: ${esc(x.n)}</b> · ${rwHTML(rw)} · ${bxStampN()} of ${bxShinyList().length} in the Bestiary</span>`,'gold',4500)}catch(e){}
  try{if(typeof checkAch==='function')checkAch()}catch(e){}
  return rw}catch(err){if(typeof logErr==='function')logErr(err,'bxShinyStamp');return null}}
function bxShinyHTML(x){if(!x||x.role!=='en')return '';const st=bxStamped(x),rw=bxShinyRw(x);
  return `<div class="bx-bty bx-shn${st?' got':''}"><div class="bx-btyt"><b>✦ Shiny stamp</b> <span class="bx-btyrw">${rwHTML(rw)}</span></div>${
    st?'<span class="chip bx-stamp">Stamped</span>':'<span class="mute">Defeat a Shiny one (about 1 in 300 stage monsters)</span>'}</div>`}
function bxShinyLine(){const n=bxStampN(),t=bxShinyList().length;
  return `<p class="bx-shl"><b>✦ Shiny stamps ${n} of ${t}</b> <span class="mute">${n?'':'The first Shiny of each stage monster you defeat gives a stamp and a reward.'}</span></p>`}
