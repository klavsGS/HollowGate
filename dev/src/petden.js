/* ===================== PET DEN IN 3D (v6.3 "Pet Den") =====================
   The Pets window (pets.js) shows the companion turning as its 3D model (makePet3D, pet3d.js), and hatching a Rare or
   better egg reveals the new pet in 3D (it spins in, lands and cheers).
   - Uses the shared viewer slot `v3` (view3d.js), so opening another 3D view, the window closing or the canvas leaving
     the page stops it (stop3D). One renderer per window; `setPet` swaps the model.
   - Tap the pet to make it hop, "Cheer" for a cheer. Drag (or the arrow keys) to turn it.
   - 2D art when WebGL is missing, three.js is blocked, the player prefers reduced motion (hatch only) or the
     "3D pets" setting (S.set.p3d) is off. The 2D picture is in the page first, so a failure never leaves a hole.
   - Small canvas, pixel ratio capped at 1.5, nothing runs after the window closes. Display only: no save data apart
     from the setting. */
function pet3dOn(){try{return S.set.p3d!==false&&typeof loadThree==='function'&&typeof makePet3D==='function'&&hasWebGL()}catch(e){return false}}
// fill a den element (already holding the 2D <img>) with the 3D pet; o.intro = the hatch reveal
function petDenStart(el,p,o){o=o||{};
  if(!el||!p)return;
  if(!pet3dOn()){el.dataset.mode='2d';return}
  el.dataset.mode='loading';
  loadThree().then(T3=>{if(!document.body.contains(el)||el.dataset.mode!=='loading')return;
    try{buildPetDen(T3,el,el._p||p,o);el.dataset.mode='3d'}catch(e){logErr(e,'pet den 3D');el.dataset.mode='2d';try{stop3D()}catch(_){}}
  }).catch(()=>{if(document.body.contains(el)&&el.dataset.mode==='loading')el.dataset.mode='2d'});
}
function buildPetDen(T3,wrap,p,o){
  stop3D();o=o||{};
  const SH=hg3Shared(T3);
  const W=Math.max(60,wrap.clientWidth),H=Math.max(60,wrap.clientHeight);
  const renderer=new T3.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(W,H,false);renderer.setClearColor(0x000000,0);
  const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.className='pd3';
  const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(30,W/H,.1,40);
  cam.position.set(0,1.3,5.2);cam.lookAt(0,.8,0);
  scene.add(new T3.HemisphereLight(0xffffff,0x3a3a60,.55));
  const key=new T3.DirectionalLight(0xfff2e2,.62);key.position.set(2.6,4.2,5);scene.add(key);
  const fill=new T3.DirectionalLight(0xb8c8ff,.18);fill.position.set(-4,1.5,2.5);scene.add(fill);
  const back=new T3.DirectionalLight(0xffb3d9,.35);back.position.set(-1.5,3,-5);scene.add(back);
  const root=new T3.Group();scene.add(root);
  const shadow=new T3.Mesh(new T3.PlaneGeometry(2.2,2.2),new T3.MeshBasicMaterial({map:SH.shadow,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.004;root.add(shadow);
  const holder=new T3.Group();root.add(holder);
  wrap.querySelectorAll('canvas').forEach(c=>c.remove());wrap.appendChild(canvas);
  let pet=null,rotY=-.45,vel=0,drag=false,lastX=0,downX=0,downT=0,idle=0,last=performance.now(),t=0,base=1;
  // the hatch reveal: grows from nothing while it spins in, lands, then cheers
  let intro=o.intro?0:1,cheered=!o.intro;
  const freeFig=f=>{try{f.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material)(Array.isArray(x.material)?x.material:[x.material]).forEach(m=>m.dispose())})}catch(e){}};
  const V=v3={renderer,scene,canvas,cam,raf:0,frames:0,ms:0,meshes:0,pet:1,k:'',hops:0,cheers:0,
    pose(n){if(!pet||intro<1)return false;if(pet.stateName()!=='idle')return false;pet.pose(n,t);if(n==='hop')V.hops++;if(n==='cheer')V.cheers++;return true},
    poseName:()=>pet?pet.stateName():'',
    setPet(q){if(!q)return;if(pet){holder.remove(pet.fig);freeFig(pet.fig);pet=null}
      pet=makePet3D(T3,q);base=Math.min(1.8,1.7/Math.max(pet.ht,pet.wd*.9,.5));holder.scale.setScalar(base*(intro<1?.001:1));holder.add(pet.fig);
      V.meshes=pet.meshes()+1;V.k=q.k;V.scale=+base.toFixed(3);V.known=pet.info.known;rotY=-.45;vel=0;idle=0;wrap.dataset.k=q.k;
      canvas.setAttribute('aria-label','3D model of '+q.n+'. Drag or use the arrow keys to turn it. Tap it to make it hop.')}};
  V.setPet(p);
  canvas.addEventListener('pointerdown',e=>{drag=true;lastX=downX=e.clientX;downT=performance.now();vel=0;idle=0;try{canvas.setPointerCapture(e.pointerId)}catch(_){}canvas.style.cursor='grabbing'});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX;lastX=e.clientX;rotY+=dx*.014;vel=dx*.014;idle=0});
  canvas.addEventListener('pointerup',e=>{if(drag&&Math.abs(e.clientX-downX)<6&&performance.now()-downT<350){if(V.pose('hop'))try{sfx('click')}catch(_){}}drag=false;canvas.style.cursor=''});
  canvas.addEventListener('pointercancel',()=>{drag=false;canvas.style.cursor=''});
  canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){rotY-=.25;idle=0;e.preventDefault()}if(e.key==='ArrowRight'){rotY+=.25;idle=0;e.preventDefault()}if(e.key===' '||e.key==='Enter'){V.pose('hop');e.preventDefault()}});
  if(window.ResizeObserver){V.ro=new ResizeObserver(()=>{const w2=wrap.clientWidth,h2=wrap.clientHeight;if(w2>30&&h2>30){renderer.setSize(w2,h2,false);cam.aspect=w2/h2;cam.updateProjectionMatrix()}});V.ro.observe(wrap)}
  const tick=now=>{
    if(v3!==V)return;
    if(!document.body.contains(canvas)){stop3D();return}
    const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
    if(intro<1){intro=Math.min(1,intro+dt/.9);const e=1-Math.pow(1-intro,3),over=1+Math.sin(Math.min(1,intro*1.15)*Math.PI)*.12;
      holder.scale.setScalar(base*Math.max(.001,e*over));holder.position.y=(1-e)*1.1;rotY=-.45-(1-e)*Math.PI*3;V.intro=intro}
    else{holder.position.y=0;if(!cheered&&pet){cheered=true;V.pose('cheer')}
      if(!drag){rotY+=vel;vel*=.92;idle+=dt;if(idle>1.6)rotY+=dt*.5}}
    root.rotation.y=rotY;V.rot=rotY;
    if(pet)pet.update(t,dt);
    const s0=performance.now();renderer.render(scene,cam);V.ms+=performance.now()-s0;V.frames++;
    V.raf=requestAnimationFrame(tick)};
  V.raf=requestAnimationFrame(tick);
  return V;
}
/* ---- Any pet in the den (v6.6 "Den Visits") ----
   Tapping an owned pet's picture in the collection shows it in the den without making it the companion. The den keeps its
   renderer and only swaps the model (v3.setPet), so tapping through the collection never opens a new WebGL context.
   petViewK (pets.js) is session-only: re-opening the window from elsewhere shows the companion again. */
function petDenPet(A){const P=S.pet,k=petViewK&&P.own[petViewK]&&PETM[petViewK]&&petViewK!==P.act?petViewK:'';
  return k?{p:PETM[k],lv:P.own[k],view:1}:(A?{p:A.p,lv:A.lv,view:0}:null)}
function petInfoHTML(V,A){const R=PET_RAR[V.p.r];
  return `<div class="eyebrow" style="color:${R.c}">${V.view?'Visiting':'Companion'} · ${R.n}</div><b class="petnm">${esc(V.p.n)}</b> <span class="mute num">Lv ${V.lv}/${PET_MAX}</span><div class="petbn">${esc(petDesc(V.p.k,V.lv))}</div>${petTrickLine(V.p.k,V.lv)}`
   +(V.view?`<div class="mute" style="font-size:12px">${A?`Visiting the den. ${esc(A.p.n)} is still your companion.`:'Visiting the den. Not your companion.'}</div>`:`<div class="mute" style="font-size:12px">For the whole team in every battle, and at half strength in Defense. Tap a pet below to visit.</div>`)
   +`<div class="petdb"><button class="btn sm" id="petCheer">Cheer</button><button class="btn sm" id="petMode"></button>${V.view?`<button class="btn sm gold" id="petVAct">Make companion</button>${A?`<button class="btn sm" id="petVBack">Back to ${esc(A.p.n)}</button>`:''}`:''}</div>`}
function petCurHTML(A){const V=petDenPet(A);
  if(!V)return `<div id="petCurBox"><div class="petcur"><div class="mute">No companion yet. Hatch an egg to get your first pet.</div></div></div>`;
  const R=PET_RAR[V.p.r];
  return `<div id="petCurBox"><div class="petcur r${V.p.r}${V.view?' visit':''}" style="--pc:${R.c}"><div class="petden" id="petDen" data-mode="2d" title="Tap to make ${esc(V.p.n)} hop"><img src="${petURI(V.p.k)}" alt=""></div><div class="petinfo" id="petInfo" style="min-width:0;flex:1">${petInfoHTML(V,A)}</div></div></div>`}
// wire the den and its info buttons; `fresh` = the den element is new (start its 3D)
function petCurWire(A,fresh){
  const el=$('#petDen'),V=petDenPet(A);if(!el||!V)return;
  el._p=V.p;
  const va=$('#petVAct'),vb=$('#petVBack');
  if(va)va.addEventListener('click',()=>{const k=V.p.k;petViewK='';petSet(k);openPets(1)});
  if(vb)vb.addEventListener('click',()=>petView(''));
  try{petDenWire(V,fresh!==false)}catch(e){logErr(e,'pet den')}
}
// show pet k in the den ('' or the companion's key = back to the companion)
function petView(k){try{
  const P=S.pet,A=petActive();
  petViewK=k&&P.own[k]&&PETM[k]&&k!==P.act?k:'';
  const box=$('#petCurBox');if(!box)return;
  $$('#sheet .petc[data-pck]').forEach(c=>c.classList.toggle('viewing',!!petViewK&&c.dataset.pck===petViewK));
  const V=petDenPet(A),el=$('#petDen');
  if(!V)return;
  if(!el){box.outerHTML=petCurHTML(A);petCurWire(A,true)}
  else{const R=PET_RAR[V.p.r],pc=box.querySelector('.petcur');
    pc.className='petcur r'+V.p.r+(V.view?' visit':'');pc.style.setProperty('--pc',R.c);
    el.title='Tap to make '+V.p.n+' hop';const im=el.querySelector('img');if(im)im.src=petURI(V.p.k);
    $('#petInfo').innerHTML=petInfoHTML(V,A);
    petCurWire(A,false);
    if(el.dataset.mode==='3d'&&v3&&v3.pet&&el.contains(v3.canvas)){v3.setPet(V.p);v3.pose('hop');v3.visits=(v3.visits||0)+1}
    else if(el.dataset.mode==='2d'){el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop')}}
  try{sfx('click')}catch(_){}
  const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{box.scrollIntoView&&$('#petCurBox').scrollIntoView({block:'nearest',behavior:rm?'auto':'smooth'})}catch(_){}
}catch(e){logErr(e,'pet view')}}
// the den's buttons in the Pets window
function petDenWire(A,start){
  const el=$('#petDen');if(!el||!A)return;
  if(start===undefined)start=true;
  el._p=A.p;
  const ch=$('#petCheer'),md=$('#petMode');
  const sync=()=>{const on=S.set.p3d!==false;if(md){md.textContent=on?'Show 2D':'Show in 3D';md.setAttribute('aria-pressed',String(on))}if(ch)ch.hidden=!on||!pet3dOn()};
  if(ch)ch.addEventListener('click',()=>{if(v3&&v3.pet&&v3.pose('cheer'))try{sfx('coin')}catch(_){}});
  if(md)md.addEventListener('click',()=>{S.set.p3d=S.set.p3d===false;save();
    if(S.set.p3d===false){try{stop3D()}catch(_){}el.dataset.mode='2d'}else petDenStart(el,el._p||A.p);sync()});
  if(!el._w){el._w=1;el.addEventListener('click',()=>{if(el.dataset.mode==='2d'){el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop')}})}
  sync();if(start)petDenStart(el,el._p||A.p);
}
