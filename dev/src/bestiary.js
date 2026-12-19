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
  if(S.bx[id]==null)bxSee(e);S.bx[id]=Math.min(1e12,(S.bx[id]|0)+1);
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
  const tile=x=>{const m=bxMet(x),k=S.bx?S.bx[x.id]:null;
    return `<button class="bx-t${m?'':' unk'}${x.boss?' bs':''}" data-bx="${x.id}" ${m?'':'disabled'} aria-pressed="${x.id===id}" aria-label="${m?esc(x.n):'Not met yet'}"><img alt="" src="${monsterURI(x.kind,x.hue,x.boss||0,0,0,0)}"><span>${m?esc(x.n):'???'}</span>${m&&k>0?`<small>${fmt(k)}</small>`:''}</button>`};
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow" id="bxCount">Monsters met: ${met} of ${BX.length}</div><h2 style="margin:2px 0">Bestiary</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <div class="bx-top"><div><div class="v3wrap bxv" id="v3wrap"></div><p class="mute v3tip" id="v3tip"></p></div><div class="bx-info" id="bxInfo"></div></div>
   <div class="bx-list">${groups.map(G=>`<div class="bx-g"><h3>${G.el?elIc(G.el)+' ':''}${esc(G.n)} <span class="mute">${G.list.filter(bxMet).length}/${G.list.length}</span></h3><div class="bx-grid">${G.list.map(tile).join('')}</div></div>`).join('')}</div>`,null,'wide');
  $('#mClose').addEventListener('click',()=>{try{stop3D()}catch(e){}closeModal()});
  $$('#sheet [data-bx]').forEach(b=>b.addEventListener('click',()=>bxPick(b.dataset.bx)));
  bxStart();
}
function bxInfoHTML(x){const k=S.bx?S.bx[x.id]:null,tr=bxTrick(x),reg=x.role==='en';
  return `<div class="eyebrow">${BX_ROLE[x.role]}${x.boss===2&&x.role==='boss'?' · Final Boss':''}</div><h3 class="bx-n">${esc(x.n)}</h3>
   <div class="bx-chips">${elChip(x.el)}<span class="chip">${esc(BX_TYPE[bxTypeOf(x)]||'Fights up close')}</span></div>
   ${tr?`<p class="bx-tr"><b>Trick:</b> ${esc(tr)}</p>`:''}
   <div class="bx-w"><b>Where:</b><ul>${bxWhere(x).map(w=>`<li>${esc(w)}</li>`).join('')}</ul></div>
   <p class="mute bx-k">${x.role==='wb'?'Fought in the World Boss.':k>0?`You have defeated ${fmt(k)}.`:'Met, not yet defeated since the Bestiary opened.'}</p>
   ${reg?`<div class="seg bx-var" role="group" aria-label="Look"><button data-v="" aria-pressed="${!bxVar}">Normal</button><button data-v="elite" aria-pressed="${bxVar==='elite'}">Elite</button><button data-v="shiny" aria-pressed="${bxVar==='shiny'}">Shiny</button></div>`:''}
   <div class="acts bx-acts"><button class="btn sm" id="bxAtk">Attack</button><button class="btn sm" id="bxMode"></button></div>`}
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
  bxModeBtn()}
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
