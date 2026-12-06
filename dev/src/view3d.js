/* ===================== 3D HERO VIEWER (3D phase 1, v2.6) =====================
   Shows any hero as a low-poly 3D chibi, built in code from the same art parameters as the
   2D portrait (CH[i].art: skin, hair style and colour, eyes, mouth, outfit colours, headgear,
   weapons, back items, effects, element, rarity).
   - three.js r128 loads from cdnjs only when a player opens the viewer (never at startup).
   - If it can't load (school networks may block CDNs), or WebGL isn't available, the viewer
     shows the 2D art instead. "Show 2D art" is always one tap away.
   - Low-poly (about 60 to 150 meshes), pixel ratio capped at 1.5, rendering stops the moment
     the window closes, and requestAnimationFrame pauses by itself in hidden tabs.
   - Touches no save data at all. */
const THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
let threeP=null,v3=null;
function loadThree(){
  if(window.THREE&&window.THREE.WebGLRenderer)return Promise.resolve(window.THREE);
  if(threeP)return threeP;
  threeP=new Promise((ok,no)=>{
    const s=document.createElement('script');s.src=THREE_URL;s.async=true;
    const t=setTimeout(()=>no(new Error('timeout')),12000);
    s.onload=()=>{clearTimeout(t);window.THREE&&window.THREE.WebGLRenderer?ok(window.THREE):no(new Error('no THREE'))};
    s.onerror=()=>{clearTimeout(t);s.remove();no(new Error('blocked'))};
    document.head.appendChild(s)}).catch(e=>{threeP=null;throw e});// a later open tries again
  return threeP;
}
function hasWebGL(){try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl')))}catch(e){return false}}

function stop3D(){
  if(!v3)return;const v=v3;v3=null;
  cancelAnimationFrame(v.raf);if(v.ro)try{v.ro.disconnect()}catch(e){}
  try{v.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}})}catch(e){}
  try{v.renderer.dispose();v.renderer.forceContextLoss()}catch(e){}
  if(v.canvas&&v.canvas.parentNode)v.canvas.remove();
}
// for tests: how the current viewer is doing
function v3Stats(){if(!v3)return null;return {frames:v3.frames,avgMs:v3.frames?+(v3.ms/v3.frames).toFixed(2):0,meshes:v3.meshes,rot:+(v3.rot||0).toFixed(3),w:v3.canvas.width,h:v3.canvas.height,running:!!v3.raf}}

function open3D(u,mode){
  if(!u)return;const c=CH[u.c];stop3D();
  const nm=esc(uname(u));
  openModal(`<div class="ph"><div style="min-width:0"><div class="rt r${c.r}">${RAR[c.r].n}${u.evo?' · Evolved':''}</div><h2 style="margin:2px 0">${nm}</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <div class="v3wrap" id="v3wrap"><div class="v3msg">Building ${nm} in 3D…</div></div>
   <p class="mute v3tip" id="v3tip"></p>
   <div class="acts" style="justify-content:center"><button class="btn" id="v3Mode"></button><button class="btn" id="v3Back">Back to hero</button></div>`,'r'+c.r);
  $('#mClose').addEventListener('click',()=>{stop3D();closeModal()});
  $('#v3Back').addEventListener('click',()=>{stop3D();openUnit(u.id)});
  const wrap=$('#v3wrap'),tip=$('#v3tip'),btn=$('#v3Mode');
  const show2D=why=>{stop3D();wrap.innerHTML=`<img alt="${nm}" src="${heroURI(u.c,u.evo?1:0,1,1)}">`;wrap.dataset.mode='2d';
    tip.textContent=why||'The 2D art. Tap "Show in 3D" to spin the 3D model.';btn.textContent='Show in 3D';btn.onclick=()=>show3D()};
  const show3D=()=>{
    wrap.dataset.mode='loading';wrap.innerHTML=`<div class="v3msg">Building ${nm} in 3D…</div>`;btn.textContent='Show 2D art';btn.onclick=()=>show2D();
    tip.textContent='Drag to turn the hero around.';
    if(!hasWebGL()){show2D("This device can't show 3D, so here is the 2D art.");return}
    loadThree().then(T3=>{
      if(!document.body.contains(wrap)||wrap.dataset.mode!=='loading')return;// closed or switched while loading
      try{build3D(T3,u,wrap);wrap.dataset.mode='3d'}catch(e){console.warn('3D viewer:',e);show2D("3D didn't work on this device, so here is the 2D art.")}
    }).catch(()=>{if(document.body.contains(wrap)&&wrap.dataset.mode==='loading')show2D("3D couldn't load on this network, so here is the 2D art. Your hero is fine.")});
  };
  if(mode==='2d')show2D();else show3D();
}

/* ---------- the model ---------- */
function build3D(T3,u,wrap){
  const c=CH[u.c],r=c.r,evo=!!u.evo,base=c.art,E=evo?Object.assign({},base,c.evoArt||{}):base;
  const hd=(E.hd||[]).slice(),bk=(E.bk||[]).slice(),fx=(E.fx||[]).slice(),w=(E.w||[]).slice();
  let Mc=E.m||'#556',Ac=E.a||'#fc6';
  if(evo){Ac=mix(Ac,'#ffd66b',.35);Mc=mix(Mc,dk(Ac,.2),.12);if(!fx.includes('sparkle'))fx.push('sparkle');
    if(!['wings','batwings','dragonwings','flamewings','ninetails','gate'].some(k=>bk.includes(k)))bk.push('energywings');
    if(!['crown','helm','wingedhelm','witch','halo','hood','visor'].some(k=>hd.includes(k)))hd.push('crest')}
  const SK=E.sk||'#f4cfa8',HC=E.hc||'#553',EC=E.ec||'#38c',RC=RAR[r].c,EL=(ELEM[c.el]||{c:'#fff'}).c,METAL='#c9d2ea',GOLD='#f6c85a',DARK='#1d1626',WOOD='#7a4a24';
  let seed=(u.c+1)*7919;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const has=(a,k)=>a.includes(k);

  const W=Math.max(200,wrap.clientWidth),H=Math.max(200,wrap.clientHeight);
  const renderer=new T3.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(W,H,false);
  const canvas=renderer.domElement;canvas.setAttribute('aria-label','3D model of '+uname(u)+'. Drag or use the arrow keys to turn it.');canvas.tabIndex=0;canvas.setAttribute('role','img');
  const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(30,W/H,.1,60);
  cam.position.set(0,1.75,8.2);cam.lookAt(0,1.38,0);
  // lights add up to about 1 so colours match the 2D art instead of washing out to white
  scene.add(new T3.HemisphereLight(0xffffff,0x4a4a70,.52));
  const key=new T3.DirectionalLight(0xfff4e8,.5);key.position.set(2.5,4,4);scene.add(key);
  const rim=new T3.DirectionalLight(new T3.Color(RC),.45);rim.position.set(-3,2.5,-3.5);scene.add(rim);

  /* helpers */
  const mats={};
  const toon=(col,o)=>{const k=col+JSON.stringify(o||0);return mats[k]||(mats[k]=new T3.MeshToonMaterial(Object.assign({color:new T3.Color(col)},o||{})))};
  const glow=(col,op)=>new T3.MeshBasicMaterial({color:new T3.Color(col),transparent:true,opacity:op==null?.85:op,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide});
  const inkM=new T3.MeshBasicMaterial({color:DARK,side:T3.BackSide});
  let meshes=0;
  const add=(parent,geo,mat,x,y,z,o)=>{const m=new T3.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);
    if(o){if(o.s)Array.isArray(o.s)?m.scale.set(o.s[0],o.s[1],o.s[2]):m.scale.setScalar(o.s);if(o.r)m.rotation.set(o.r[0]||0,o.r[1]||0,o.r[2]||0);
      if(o.ink){const ol=new T3.Mesh(geo,inkM);ol.scale.setScalar(o.ink);m.add(ol);meshes++}}
    parent.add(m);meshes++;return m};
  const G=()=>new T3.Group();
  const sph=(rad,ws,hs,ps,pl,ts,tl)=>new T3.SphereGeometry(rad,ws||14,hs||10,ps,pl,ts,tl);
  const cyl=(rt,rb,h,s,open)=>new T3.CylinderGeometry(rt,rb,h,s||12,1,!!open);
  const cone=(rad,h,s)=>new T3.ConeGeometry(rad,h,s||8);
  const box=(x,y,z)=>new T3.BoxGeometry(x,y,z);
  const tor=(R,t,rs,ts,arc)=>new T3.TorusGeometry(R,t,rs||6,ts||18,arc);

  const root=G(),fig=G();scene.add(root);root.add(fig);
  /* ---- rarity + element stage ---- */
  const stage=G();root.add(stage);
  add(stage,new T3.CircleGeometry(1.15,32),glow(EL,.22),0,.005,0,{r:[-Math.PI/2,0,0]});
  const ring=add(stage,new T3.RingGeometry(1.05,1.2,48),glow(RC,.35+Math.min(r,10)*.05),0,.01,0,{r:[-Math.PI/2,0,0]});
  if(r>=5)add(stage,new T3.RingGeometry(1.32,1.38,48),glow(lt(RC,.3),.5),0,.012,0,{r:[-Math.PI/2,0,0]});
  // a soft light column behind rare heroes, from Epic up
  let beam=null;
  if(r>=3){const cv=document.createElement('canvas');cv.width=4;cv.height=64;const g=cv.getContext('2d'),gr=g.createLinearGradient(0,64,0,0);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,4,64);
    const tx=new T3.CanvasTexture(cv),bm=glow(RC,.16+Math.min(r,9)*.025);bm.map=tx;bm.side=T3.BackSide;// back half only, so it never covers the face
    beam=add(stage,cyl(1.05,1.15,3.2,24,true),bm,0,1.6,0)}
  // Primordial: two drifting aurora ribbons
  const auroras=[];
  if(r===10){const cv=document.createElement('canvas');cv.width=128;cv.height=32;const g=cv.getContext('2d');
    for(let x=0;x<128;x++){const t=x/128,h=t<.5?150+t*2*110:260-(t-.5)*2*110;const gr=g.createLinearGradient(0,32,0,0);gr.addColorStop(0,`hsla(${h},100%,70%,0)`);gr.addColorStop(.35,`hsla(${h},100%,70%,.9)`);gr.addColorStop(1,`hsla(${h},100%,70%,0)`);g.fillStyle=gr;g.fillRect(x,0,1,32)}
    const tx=new T3.CanvasTexture(cv);tx.wrapS=T3.RepeatWrapping;
    for(let i=0;i<2;i++){const m=glow('#ffffff',.55-i*.15);m.map=tx;const a=add(stage,cyl(1.55+i*.35,1.55+i*.35,.9-i*.2,40,true),m,0,2.3+i*.5,0,{r:[.18*(i?-1:1),0,.12]});auroras.push(a)}}
  if(r===9)add(stage,new T3.RingGeometry(1.45,1.5,6),glow('#ff2a6a',.6),0,.015,0,{r:[-Math.PI/2,0,0]});

  /* ---- legs and body ---- */
  const robe=has(['robe','dress'],E.o),boots=dk(Mc,.55);
  for(const sx of [-1,1]){add(fig,cyl(.15,.14,.6,10),toon(robe?boots:dk(Mc,.3)),sx*.2,.42,0);add(fig,sph(.19,10,8),toon(boots),sx*.2,.13,.06,{s:[1,.7,1.35],ink:1.08})}
  const body=G();body.position.y=1.15;fig.add(body);
  add(body,cyl(.4,.5,.8,14),toon(Mc),0,0,0,{ink:1.05});
  if(robe)add(body,cyl(.48,.9,1.05,16),toon(Mc),0,-.72,0,{ink:1.04});
  if(E.o==='coat')add(body,cyl(.5,.72,.75,14,true),new T3.MeshToonMaterial({color:new T3.Color(dk(Mc,.18)),side:T3.DoubleSide}),0,-.55,0);
  if(E.o==='tunic'||E.o==='gi')add(body,cyl(.5,.6,.32,14),toon(Mc),0,-.5,0);
  if(E.o==='gi')add(body,box(.12,.6,.05),toon(lt(Mc,.3)),.1,.08,.44,{r:[0,0,.5]});
  add(body,tor(.47,.06,6,20),toon(Ac),0,-.34,0,{r:[Math.PI/2,0,0]});// belt
  add(body,box(.14,.12,.06),toon(GOLD),0,-.34,.48);// buckle
  if(E.o==='armor'||E.o==='plate'){add(body,box(.6,.42,.12),toon(METAL),0,.08,.42,{ink:1.05});for(const sx of [-1,1])add(body,sph(.24,12,8,0,Math.PI*2,0,Math.PI/2),toon(E.o==='plate'?METAL:Ac),sx*.5,.34,0,{ink:1.06})}
  if(E.o==='robe'||E.o==='dress')add(body,box(.1,1.5,.04),toon(Ac),0,-.45,.62,{r:[-.32,0,0]});
  add(fig,cyl(.14,.16,.2,10),toon(SK),0,1.62,0);// neck

  /* ---- arms + weapons ---- */
  const arms=[];
  for(const sx of [-1,1]){const a=G();a.position.set(sx*.52,1.48,0);a.rotation.z=sx*.28;fig.add(a);
    add(a,cyl(.12,.11,.58,8),toon(Mc),0,-.29,0,{ink:1.1});add(a,sph(.13,10,8),toon(SK),0,-.62,0,{ink:1.1});arms.push(a)}
  const hand=a=>{const g=G();g.position.set(0,-.62,.05);arms[a].add(g);return g};
  const R=hand(1),L=hand(0);// arms[1] is the right side of the screen (the hero's left hand)
  const metal=toon(METAL),wood=toon(WOOD),gold=toon(GOLD),acc=toon(Ac);
  const blade=(p,len,wd,col)=>{const g=G();p.add(g);add(g,cyl(.04,.04,.22,6),wood,0,0,0);add(g,box(wd*2.4,.06,.1),gold,0,.13,0);add(g,box(wd,len,.03),toon(col||METAL,{emissive:new T3.Color(col||'#000'),emissiveIntensity:col?.25:0}),0,.16+len/2,0,{ink:1.06});add(g,cone(wd*.7,.14,4),toon(col||METAL),0,.23+len,0,{s:[1,1,.3]});return g};
  const shaft=(p,len)=>{const g=G();p.add(g);add(g,cyl(.04,.04,len,6),wood,0,len/2-.35,0);return g};
  const floatOrb=(p,col,rad)=>{const o=add(p,sph(rad||.17,14,10),toon(col,{emissive:new T3.Color(col),emissiveIntensity:.55}),.05,.32,.15);add(o,sph((rad||.17)*1.7,12,8),glow(col,.25),0,0,0);return o};
  const weapon=(k,p,left)=>{let g;
    switch(k){
      case 'sword':g=blade(p,.85,.09);break;
      case 'greatsword':g=blade(p,1.3,.16);break;
      case 'katana':g=blade(p,1.05,.06,'#e8f4ff');g.rotation.z=-.12;break;
      case 'dagger':g=blade(p,.4,.07);break;
      case 'axe':g=shaft(p,1.1);add(g,box(.36,.3,.05),metal,.14,.55,0,{ink:1.06});break;
      case 'hammer':g=shaft(p,1.1);add(g,box(.42,.26,.26),metal,0,.6,0,{ink:1.06});break;
      case 'pickaxe':g=shaft(p,1.0);add(g,tor(.32,.04,4,10,Math.PI),metal,0,.48,0);break;
      case 'wrench':g=shaft(p,.75);g.children[0].material=metal;add(g,tor(.11,.04,6,12,Math.PI*1.5),metal,0,.38,0);break;
      case 'spear':g=shaft(p,1.7);add(g,cone(.08,.32,6),metal,0,1.09,0,{ink:1.08});add(g,box(.16,.05,.05),acc,0,.88,0);break;
      case 'scythe':g=shaft(p,1.6);add(g,tor(.42,.045,4,14,Math.PI*.75),toon(METAL,{emissive:new T3.Color(EC),emissiveIntensity:.2}),-.38,1.05,0,{r:[0,0,.2]});break;
      case 'staff':g=shaft(p,1.55);add(g,tor(.12,.03,6,12),gold,0,1.12,0);floatOrb(g,Ac,.13).position.set(0,1.12,0);break;
      case 'wand':g=G();p.add(g);add(g,cyl(.025,.03,.5,6),toon(lt(Ac,.4)),0,.18,0);floatOrb(g,lt(Ac,.3),.08).position.set(0,.46,0);break;
      case 'orb':g=G();p.add(g);floatOrb(g,Ac,.18);break;
      case 'light':g=G();p.add(g);floatOrb(g,'#fff0a8',.18);break;
      case 'water':g=G();p.add(g);floatOrb(g,'#4ab8ff',.18);break;
      case 'book':g=G();p.add(g);add(g,box(.32,.4,.1),acc,0,.05,.12,{ink:1.06});add(g,box(.28,.36,.11),toon('#f4ecd8'),.02,.05,.12);break;
      case 'bow':g=G();p.add(g);add(g,tor(.6,.035,4,16,Math.PI),wood,0,.1,0,{r:[0,0,-Math.PI/2]});add(g,cyl(.008,.008,1.2,4),toon('#eeeeee'),-.02,.1,0);break;
      case 'shield':g=G();p.add(g);add(g,cyl(.4,.4,.08,16),acc,0,.05,.16,{r:[Math.PI/2,0,0],ink:1.05});add(g,tor(.4,.04,6,20),metal,0,.05,.2);add(g,sph(.08,8,6),gold,0,.05,.22);break;
      case 'pistol':g=G();p.add(g);add(g,box(.08,.16,.08),wood,0,0,0);add(g,cyl(.04,.04,.36,8),metal,0,.06,.16,{r:[Math.PI/2,0,0]});break;
      case 'cannon':g=G();p.add(g);add(g,cyl(.16,.2,.9,12),toon('#4a4a5a'),0,.25,0,{r:[.9,0,0],ink:1.05});break;
      case 'lantern':g=G();p.add(g);add(g,box(.22,.28,.22),toon(DARK),0,-.12,.05);add(g,sph(.1,8,6),glow('#ffd76a',.95),0,-.12,.05);add(g,sph(.3,10,8),glow('#ffd76a',.18),0,-.12,.05);break;
      case 'lute':g=G();p.add(g);add(g,sph(.26,12,8),wood,0,.05,.18,{s:[1,1.2,.45],ink:1.06});add(g,box(.07,.6,.05),toon(dk(WOOD,.3)),0,.5,.18);break;
      case 'fan':g=G();p.add(g);add(g,new T3.CircleGeometry(.42,12,0,Math.PI),new T3.MeshToonMaterial({color:new T3.Color(Ac),side:T3.DoubleSide}),0,.1,.1);break;
      case 'coinbag':g=G();p.add(g);add(g,sph(.22,10,8),toon('#a06a3a'),0,-.1,.08,{ink:1.06});add(g,cyl(.1,.1,.03,10),gold,.12,.18,.12,{r:[1.2,0,0]});break;
      case 'dual':weapon('dagger',p);weapon('dagger',left===R?L:R);return;
      default:g=blade(p,.85,.09);
    }
    return g};
  const wl=w.length?w:['sword'];
  const offHand=['shield','book','lantern','orb','light','water','coinbag'];
  // first weapon in the main hand; a second one, or a shield/book, in the other hand
  let mainK=wl[0],offK=wl[1]||null;
  if(!offK&&offHand.includes(mainK)&&wl.length===1){/* a single off-hand item stays in the main hand */}
  else if(offK&&offHand.includes(mainK)&&!offHand.includes(offK)){const t=mainK;mainK=offK;offK=t}
  weapon(mainK,L,L);if(offK)weapon(offK,R,R);

  /* ---- head ---- */
  const head=G();head.position.y=2.2;fig.add(head);
  add(head,sph(.68,18,14),toon(SK),0,0,0,{s:[1,.94,.96],ink:1.04});
  for(const sx of [-1,1])add(head,sph(.1,8,6),toon(SK),sx*.66,-.05,0,{s:[.6,1,1]});// ears
  // eyes
  const eyes=G();eyes.position.set(0,-.02,.56);head.add(eyes);
  const eyeAt=(x,sz)=>{const e=G();e.position.x=x;eyes.add(e);
    add(e,sph(.135*sz,12,10),toon('#ffffff'),0,0,0,{s:[1,1.25,.45]});
    add(e,sph(.1*sz,12,10),toon(EC,{emissive:new T3.Color(EC),emissiveIntensity:.25}),0,-.01,.04,{s:[1,1.25,.45]});
    add(e,sph(.05*sz,8,6),toon(DARK),0,-.01,.075,{s:[1,1.2,.4]});
    add(e,sph(.03*sz,6,4),new T3.MeshBasicMaterial({color:0xffffff}),.035*sz,.05*sz,.09);return e};
  const eyeList=[];
  if(E.ey==='cyclops')eyeList.push(eyeAt(0,1.5));
  else if(E.ey==='happy'){for(const sx of [-1,1])add(eyes,tor(.08,.022,4,10,Math.PI),toon(DARK),sx*.23,-.03,.03)}
  else for(const sx of [-1,1])eyeList.push(eyeAt(sx*.24,1));
  if(E.ey==='sharp'||E.ey==='blood'||E.ey==='void')eyeList.forEach(e=>e.scale.y=.72);
  if(E.ey==='cool')add(eyes,box(.7,.13,.06),toon(DARK),0,0,.06);
  for(const sx of [-1,1])add(head,sph(.08,8,6),new T3.MeshBasicMaterial({color:0xff8aa0,transparent:true,opacity:.45}),sx*.38,-.22,.52,{s:[1.3,.7,.4]});// blush
  // mouth
  const mo=E.mo||'smile',mouthY=-.32;
  if(mo==='smile'||mo==='grin'||mo==='fang')add(head,tor(mo==='grin'?.09:.07,.018,4,10,Math.PI),toon('#7a2a3a'),0,mouthY+.06,.6,{r:[0,0,Math.PI]});
  else if(mo==='smirk')add(head,tor(.06,.016,4,8,Math.PI*.7),toon('#7a2a3a'),.05,mouthY+.05,.6,{r:[0,0,Math.PI*1.1]});
  else if(mo==='neutral')add(head,box(.1,.02,.02),toon('#7a2a3a'),0,mouthY,.61);
  if(mo==='fang')add(head,cone(.02,.05,4),toon('#ffffff'),.04,mouthY-.02,.61,{r:[Math.PI,0,0]});
  if(mo==='tusks')for(const sx of [-1,1])add(head,cone(.035,.13,5),toon('#fff6e0'),sx*.1,mouthY,.58);

  /* ---- hair ---- */
  const hairM=toon(HC),hs=E.hs||'messy';
  const capped=!has(hd,'helm')&&!has(hd,'wingedhelm')&&!has(hd,'hood');
  if(hs!=='none'&&hs!=='mohawk'&&capped){
    add(head,sph(.72,18,12,0,Math.PI*2,0,Math.PI*.52),hairM,0,.04,-.05,{r:[-.42,0,0],s:[1,hs==='slick'?.95:1,1],ink:1.03});
    for(let i=-2;i<=2;i++)add(head,cone(.14,.3,5),hairM,i*.17,.42,.5-Math.abs(i)*.06,{r:[2.4,0,i*.25]});// fringe
  }
  const tail=(x,y,z,len,rad,rz,rx)=>add(head,cyl(rad,rad*.45,len,8),hairM,x,y,z,{r:[rx||0,0,rz||0],ink:1.05});
  if(hs==='spiky'||hs==='wild'){const n=hs==='wild'?11:7;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;add(head,cone(.16,.5,5),hairM,Math.cos(a)*.42,.5,Math.sin(a)*.42-.1,{r:[Math.sin(a)*.9,0,-Math.cos(a)*.9],ink:1.06})}}
  if(hs==='long')add(head,sph(.7,14,10),hairM,0,-.45,-.28,{s:[1,1.35,.55],ink:1.03});
  if(hs==='bob')for(const sx of [-1,1])add(head,sph(.32,10,8),hairM,sx*.56,-.2,-.05,{s:[.6,1.1,1]});
  if(hs==='twin')for(const sx of [-1,1])tail(sx*.78,-.35,-.1,.95,.16,sx*.22);
  if(hs==='pony')tail(0,-.15,-.78,.9,.15,0,.55);
  if(hs==='bun')add(head,sph(.27,12,8),hairM,0,.72,-.25,{ink:1.06});
  if(hs==='mohawk')for(let i=0;i<5;i++)add(head,cone(.12,.42,5),hairM,0,.6-Math.abs(i-2)*.05,.35-i*.2,{r:[-.25*(i-2),0,0],ink:1.06});
  if(hs==='messy')for(let i=0;i<6;i++){const a=rnd()*Math.PI*2;add(head,sph(.15,8,6),hairM,Math.cos(a)*.45,.48+rnd()*.12,Math.sin(a)*.4-.12)}
  if(hs==='slick')add(head,cone(.18,.4,5),hairM,0,.4,-.55,{r:[-1.9,0,0]});

  /* ---- headgear ---- */
  for(const k of hd){switch(k){
    case 'hood':add(head,sph(.8,18,12,0,Math.PI*2,0,Math.PI*.6),toon(Mc,{side:T3.DoubleSide}),0,.02,-.1,{r:[-.6,0,0],ink:1.03});break;
    case 'helm':case 'wingedhelm':case 'visor':add(head,sph(.76,18,12,0,Math.PI*2,0,Math.PI*.5),metal,0,.04,-.03,{r:[-.3,0,0],ink:1.03});add(head,box(.14,.3,.1),acc,0,.62,.4,{r:[.5,0,0]});
      if(k==='wingedhelm')for(const sx of [-1,1])add(head,cone(.12,.55,4),toon('#ffffff'),sx*.72,.35,-.1,{r:[0,0,-sx*1.1],s:[1,1,.3]});
      if(k==='visor')add(head,box(.9,.12,.08),glow(EC,.7),0,.05,.62);break;
    case 'crown':add(head,cyl(.36,.4,.18,10,true),new T3.MeshToonMaterial({color:new T3.Color(GOLD),side:T3.DoubleSide}),0,.7,-.05);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(head,cone(.06,.2,4),gold,Math.cos(a)*.37,.88,Math.sin(a)*.37-.05)}add(head,sph(.06,8,6),toon('#ff4d8d'),0,.72,.36);break;
    case 'circlet':add(head,tor(.66,.025,4,24),gold,0,.22,0,{r:[Math.PI/2-.25,0,0]});add(head,sph(.06,8,6),toon(Ac,{emissive:new T3.Color(Ac),emissiveIntensity:.5}),0,.36,.62);break;
    case 'halo':add(head,tor(.42,.04,6,24),glow('#ffe27a',.95),0,1.0,-.1,{r:[Math.PI/2-.2,0,0]});break;
    case 'horns':case 'dragonhorns':for(const sx of [-1,1])add(head,cone(.11,k==='dragonhorns'?.75:.45,6),toon(k==='dragonhorns'?'#e8dcc0':'#3a2e3e'),sx*.42,.62,-.05,{r:[-.3,0,-sx*.5],ink:1.08});break;
    case 'catears':case 'foxears':for(const sx of [-1,1])add(head,cone(.18,k==='foxears'?.42:.32,4),hairM,sx*.42,.6,-.05,{r:[0,.78,-sx*.35],ink:1.06});break;
    case 'bunnyears':for(const sx of [-1,1])add(head,sph(.12,8,6),toon(lt(HC,.2)),sx*.22,1.0,-.1,{s:[.8,3.2,.5],r:[0,0,-sx*.12],ink:1.06});break;
    case 'witch':add(head,cone(.5,1.15,12),toon(dk(Mc,.25)),0,1.05,-.05,{r:[-.12,0,.12],ink:1.03});add(head,cyl(1,1,.04,20),toon(dk(Mc,.3)),0,.5,0,{r:[-.12,0,0]});break;
    case 'tophat':add(head,cyl(.38,.38,.6,14),toon(DARK),0,.92,-.04,{ink:1.04});add(head,cyl(.6,.6,.04,18),toon(DARK),0,.62,0);add(head,cyl(.39,.39,.1,14),acc,0,.7,-.04);break;
    case 'cap':add(head,sph(.72,14,10,0,Math.PI*2,0,Math.PI*.45),acc,0,.08,0,{ink:1.03});add(head,box(.6,.04,.4),acc,0,.38,.62,{r:[.15,0,0]});break;
    case 'santa':add(head,cone(.6,1.05,14),toon('#d6283a'),.14,.95,-.06,{r:[-.12,0,-.6],ink:1.03});add(head,tor(.66,.12,8,24),toon('#f8f6ff'),0,.48,0,{r:[Math.PI/2-.2,0,0]});add(head,sph(.15,10,8),toon('#ffffff'),.72,1.2,-.12,{ink:1.06});break;
    case 'beret':add(head,sph(.6,14,8),acc,.1,.55,-.05,{s:[1.05,.35,1.05],r:[0,0,-.25],ink:1.04});break;
    case 'tricorn':add(head,cyl(.85,.85,.06,3),toon(DARK),0,.55,0,{ink:1.03});add(head,cyl(.4,.5,.4,10),toon(DARK),0,.75,0);add(head,tor(.85,.025,4,3),gold,0,.58,0,{r:[Math.PI/2,0,0]});break;
    case 'bandana':add(head,tor(.68,.07,6,24),acc,0,.18,0,{r:[Math.PI/2-.2,0,0]});add(head,box(.12,.35,.04),acc,.2,.05,-.68,{r:[0,0,.4]});break;
    case 'flower':for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(head,sph(.08,8,6),toon('#ff8ab8'),.5+Math.cos(a)*.09,.45+Math.sin(a)*.09,.3)}add(head,sph(.06,8,6),toon('#ffd24a'),.5,.45,.34);break;
    case 'goggles':for(const sx of [-1,1]){add(head,tor(.13,.04,6,14),toon('#a06a3a'),sx*.2,.38,.55,{r:[-.5,0,0]});add(head,new T3.CircleGeometry(.12,14),glow('#8ad7ff',.6),sx*.2,.38,.56,{r:[-.5,0,0]})}break;
    case 'mask':add(head,sph(.7,14,10,0,Math.PI*2,Math.PI*.55,Math.PI*.3),toon(dk(Mc,.2),{side:T3.DoubleSide}),0,0,.02);break;
    case 'plaguemask':add(head,cone(.16,.7,8),toon('#f0e8d8'),0,-.15,.85,{r:[Math.PI/2+.25,0,0],ink:1.06});for(const sx of [-1,1])add(head,new T3.CircleGeometry(.1,12),glow('#ff5d73',.8),sx*.24,0,.66);break;
    case 'beard':add(head,sph(.42,12,8),hairM,0,-.45,.25,{s:[1,.8,.7],ink:1.05});break;
    case 'crest':add(head,cone(.14,.55,4),toon(GOLD,{emissive:new T3.Color(GOLD),emissiveIntensity:.3}),0,.85,.15,{s:[.35,1,1.2],ink:1.06});break;
  }}

  /* ---- back items ---- */
  const wingsG=[];
  const wing=(kind)=>{const s=new T3.Shape();
    if(kind==='batwings'){s.moveTo(0,0);s.lineTo(1.2,.9);s.lineTo(1.05,.35);s.lineTo(.8,.5);s.lineTo(.7,.05);s.lineTo(.45,.2);s.lineTo(.35,-.2);s.lineTo(0,-.1)}
    else{s.moveTo(0,0);s.quadraticCurveTo(.6,1.2,1.3,1.0);s.quadraticCurveTo(1.15,.6,1.25,.45);s.quadraticCurveTo(1.0,.2,1.1,0);s.quadraticCurveTo(.8,-.1,.85,-.3);s.quadraticCurveTo(.4,-.3,0,-.15)}
    return new T3.ShapeGeometry(s,6)};
  const wingCol={wings:['#ffffff',0],batwings:[dk(Mc,.4),0],dragonwings:[dk(Mc,.1),0],flamewings:['#ff7a3d',1],energywings:[lt(Ac,.3),1]};
  for(const k of Object.keys(wingCol))if(has(bk,k)){const [col,gl]=wingCol[k];const geo=wing(k);
    for(const sx of [-1,1]){const p=G();p.position.set(sx*.18,1.45,-.42);fig.add(p);
      add(p,geo,gl?glow(col,.6):new T3.MeshToonMaterial({color:new T3.Color(col),side:T3.DoubleSide}),0,0,0,{s:[sx*(k==='dragonwings'?1.25:1),1,1]});
      p.rotation.y=sx*-.45;wingsG.push({p,sx})}}
  if(has(bk,'cape')||has(bk,'starcape')){const col=has(bk,'starcape')?'#1a1d4a':dk(Mc,.25);
    add(fig,new T3.CylinderGeometry(.5,.82,1.35,14,1,true,Math.PI*.5,Math.PI),new T3.MeshToonMaterial({color:new T3.Color(col),side:T3.DoubleSide}),0,.95,-.1);// back half only
    if(has(bk,'starcape'))for(let i=0;i<10;i++)add(fig,sph(.025,4,3),glow('#ffffff',.9),(rnd()-.5)*1.1,.4+rnd()*1.1,-.55-rnd()*.2)}
  if(has(bk,'scarf')){add(fig,tor(.26,.09,6,16),acc,0,1.66,0,{r:[Math.PI/2,0,0],ink:1.05});add(fig,box(.16,.55,.06),acc,.25,1.4,-.25,{r:[.3,0,.2]})}
  if(has(bk,'quiver')){const q=add(fig,cyl(.12,.1,.75,8),toon('#8a5a2a'),.25,1.35,-.48,{r:[0,0,-.5],ink:1.06});for(let i=0;i<3;i++)add(q,cone(.05,.14,4),toon('#e8e8e8'),(i-1)*.06,.44,0)}
  const tails=[];
  if(has(bk,'tail')||has(bk,'foxtail')){const t=add(fig,cone(.16,.9,8),hairM,0,.75,-.5,{r:[-2.2,0,0],ink:1.06});tails.push(t)}
  if(has(bk,'ninetails'))for(let i=0;i<9;i++){const a=(i-4)*.32;const t=add(fig,cone(.13,.95,7),hairM,Math.sin(a)*.3,.85,-.5,{r:[-2.2+Math.abs(a)*.2,0,a],ink:1.06});tails.push(t)}
  if(has(bk,'serpent'))add(fig,tor(.75,.07,6,28,Math.PI*1.6),toon('#4a9a5a'),0,1.0,0,{r:[Math.PI/2,0,0],ink:1.06});
  const backRing=['clock','gears','gate','eyes','void','chains'].find(k=>has(bk,k));
  let sigil=null;
  if(backRing){sigil=G();sigil.position.set(0,2.0,-.95);fig.add(sigil);const col=backRing==='void'?'#7a5cff':backRing==='gate'?Ac:backRing==='eyes'?'#ff5d73':GOLD;
    add(sigil,tor(1.05,.04,4,40),glow(col,.75));add(sigil,tor(.85,.02,4,40),glow(col,.45));
    const n=backRing==='gears'?12:8;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;add(sigil,box(.1,.1,.02),glow(col,.8),Math.cos(a)*.95,Math.sin(a)*.95,0,{r:[0,0,a+Math.PI/4]})}}
  if(has(bk,'clouds'))for(let i=0;i<5;i++)add(fig,sph(.3,8,6),toon('#f4f6ff'),(i-2)*.38,.25+(i%2)*.1,-.6,{s:[1,.6,.8]});

  /* ---- particles: element, effects and rarity ---- */
  const pcol=has(fx,'flames')||has(fx,'embers')?'#ff8a3d':has(fx,'snow')?'#e8f6ff':has(fx,'leaves')?'#7ad35a':has(fx,'petals')?'#ffa8d0':has(fx,'lightning')?'#ffe24a':has(fx,'bubbles')?'#8ad7ff':evo?'#ffd66b':EL;
  const N=24+Math.min(r,10)*5,pos=new Float32Array(N*3),spd=new Float32Array(N);
  for(let i=0;i<N;i++){const a=rnd()*Math.PI*2,d=.6+rnd()*.9;pos[i*3]=Math.cos(a)*d;pos[i*3+1]=rnd()*3.2;pos[i*3+2]=Math.sin(a)*d;spd[i]=.25+rnd()*.5}
  const pg=new T3.BufferGeometry();pg.setAttribute('position',new T3.BufferAttribute(pos,3));
  const pm=new T3.PointsMaterial({color:new T3.Color(pcol),size:r>=5?.09:.07,transparent:true,opacity:.85,depthWrite:false,blending:T3.AdditiveBlending});
  const pts=new T3.Points(pg,pm);root.add(pts);meshes++;
  let rp=null;// rising rarity sparks, Mythic and up
  if(r>=5){const n=30+(r-5)*8,p2=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,d=1.05+rnd()*.25;p2[i*3]=Math.cos(a)*d;p2[i*3+1]=rnd()*3;p2[i*3+2]=Math.sin(a)*d}
    const g2=new T3.BufferGeometry();g2.setAttribute('position',new T3.BufferAttribute(p2,3));
    rp=new T3.Points(g2,new T3.PointsMaterial({color:new T3.Color(r===10?'#8affc1':lt(RC,.2)),size:.06,transparent:true,opacity:.9,depthWrite:false,blending:T3.AdditiveBlending}));root.add(rp);meshes++}

  /* ---- mount, input, animation ---- */
  wrap.innerHTML='';wrap.appendChild(canvas);
  let rotY=-.35,vel=0,drag=false,lastX=0,idle=0,blinkAt=1.5+rnd()*2,last=performance.now(),t=0;
  canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;vel=0;idle=0;try{canvas.setPointerCapture(e.pointerId)}catch(_){}canvas.style.cursor='grabbing'});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX;lastX=e.clientX;rotY+=dx*.012;vel=dx*.012;idle=0});
  const up=()=>{drag=false;canvas.style.cursor=''};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){rotY-=.25;idle=0;e.preventDefault()}if(e.key==='ArrowRight'){rotY+=.25;idle=0;e.preventDefault()}});
  const V=v3={renderer,scene,canvas,raf:0,frames:0,ms:0,meshes};
  if(window.ResizeObserver){V.ro=new ResizeObserver(()=>{const w2=wrap.clientWidth,h2=wrap.clientHeight;if(w2>50&&h2>50){renderer.setSize(w2,h2,false);cam.aspect=w2/h2;cam.updateProjectionMatrix()}});V.ro.observe(wrap)}
  const tick=now=>{
    if(v3!==V)return;
    if(!document.body.contains(canvas)){stop3D();return}// the window was closed another way
    const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
    if(!drag){rotY+=vel;vel*=.92;idle+=dt;if(idle>2.5)rotY+=dt*.35}
    root.rotation.y=rotY;V.rot=rotY;
    fig.position.y=Math.sin(t*2.2)*.045;body.scale.set(1+Math.sin(t*2.2)*.012,1,1);
    head.rotation.z=Math.sin(t*1.1)*.04;head.rotation.x=Math.sin(t*.9)*.03;
    arms[0].rotation.x=Math.sin(t*2.2)*.08;arms[1].rotation.x=-Math.sin(t*2.2)*.08;
    for(const wg of wingsG)wg.p.rotation.y=wg.sx*(-.45-Math.sin(t*3)*.18);
    tails.forEach((tl,i)=>tl.rotation.y=Math.sin(t*2+i*.6)*.25);
    if(t>blinkAt){const k=t-blinkAt,s=k<.07?1-k/.07*.9:k<.14?.1+(k-.07)/.07*.9:1;eyeList.forEach(e=>e.scale.y=(E.ey==='sharp'||E.ey==='blood'||E.ey==='void'?.72:1)*s);if(k>=.14)blinkAt=t+2.2+rnd()*2.5}
    const pa=pg.attributes.position.array;for(let i=0;i<N;i++){pa[i*3+1]+=spd[i]*dt*.6;if(pa[i*3+1]>3.3)pa[i*3+1]=0}pg.attributes.position.needsUpdate=true;
    if(rp){const a=rp.geometry.attributes.position.array;for(let i=1;i<a.length;i+=3){a[i]+=dt*.9;if(a[i]>3.2)a[i]=0}rp.geometry.attributes.position.needsUpdate=true;rp.rotation.y-=dt*.3}
    ring.material.opacity=.45+Math.sin(t*2)*.12+Math.min(r,10)*.03;
    if(beam)beam.rotation.y+=dt*.2;
    auroras.forEach((a,i)=>{a.rotation.y+=dt*(i?-.25:.18);a.material.map.offset.x+=dt*(.05+i*.03)});
    if(sigil)sigil.rotation.z+=dt*.25;
    if(r===9){const gl=Math.random()<.04;fig.position.x=gl?(Math.random()-.5)*.12:0}
    const s0=performance.now();renderer.render(scene,cam);V.ms+=performance.now()-s0;V.frames++;
    V.raf=requestAnimationFrame(tick)};
  V.raf=requestAnimationFrame(tick);
}
