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
// v6.6: the probe runs once per page and frees its context (it used to open a new WebGL context on every call; browsers
// keep only about 16 and drop the oldest, which can be the live 3D view)
function hasWebGL(){if(hasWebGL.v!==undefined)return hasWebGL.v;let ok=false;try{const c=document.createElement('canvas');const g=window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl'));ok=!!g;
  try{const x=g&&g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(_){}}catch(e){ok=false}return hasWebGL.v=ok}

function stop3D(){
  if(!v3)return;const v=v3;v3=null;
  cancelAnimationFrame(v.raf);if(v.ro)try{v.ro.disconnect()}catch(e){}
  try{v.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}})}catch(e){}
  try{v.renderer.dispose();v.renderer.forceContextLoss()}catch(e){}
  if(v.canvas&&v.canvas.parentNode)v.canvas.remove();
}
// for tests: how the current viewer is doing
function v3Stats(){if(!v3)return null;return {frames:v3.frames,avgMs:v3.frames?+(v3.ms/v3.frames).toFixed(2):0,meshes:v3.meshes,rot:+(v3.rot||0).toFixed(3),w:v3.canvas.width,h:v3.canvas.height,running:!!v3.raf,cut:!!v3.cut,intro:+(v3.intro==null?1:v3.intro).toFixed(3),pose:v3.poseName?v3.poseName():''}}

function open3D(u,mode){
  if(!u)return;const c=CH[u.c];stop3D();
  const nm=esc(uname(u));
  openModal(`<div class="ph"><div style="min-width:0"><div class="rt r${c.r}">${RAR[c.r].n}${u.evo?' · Evolved':''}</div><h2 style="margin:2px 0">${nm}</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <div class="v3wrap" id="v3wrap"><div class="v3msg">Building ${nm} in 3D…</div></div>
   <p class="mute v3tip" id="v3tip"></p>
   <div class="acts v3poses" id="v3Poses" style="justify-content:center"><button class="btn sm" id="v3Atk">Attack</button><button class="btn sm" id="v3Win">Victory</button></div>
   <div class="acts" style="justify-content:center"><button class="btn" id="v3Mode"></button><button class="btn" id="v3Back">Back to hero</button></div>`,'r'+c.r);
  $('#mClose').addEventListener('click',()=>{stop3D();closeModal()});
  $('#v3Back').addEventListener('click',()=>{stop3D();openUnit(u.id)});
  const wrap=$('#v3wrap'),tip=$('#v3tip'),btn=$('#v3Mode'),poses=$('#v3Poses');
  $('#v3Atk').addEventListener('click',()=>{if(v3&&v3.pose)v3.pose('attack')});$('#v3Win').addEventListener('click',()=>{if(v3&&v3.pose)v3.pose('victory')});
  const show2D=why=>{stop3D();wrap.innerHTML=`<img alt="${nm}" src="${heroURI(u.c,u.evo?1:0,1,1)}">`;wrap.dataset.mode='2d';
    tip.textContent=why||'The 2D art. Tap "Show in 3D" to spin the 3D model.';btn.textContent='Show in 3D';btn.onclick=()=>show3D();poses.hidden=true};
  const show3D=()=>{
    wrap.dataset.mode='loading';wrap.innerHTML=`<div class="v3msg">Building ${nm} in 3D…</div>`;btn.textContent='Show 2D art';btn.onclick=()=>show2D();
    tip.textContent='Drag to turn the hero around. Tap them to attack.';poses.hidden=true;
    if(!hasWebGL()){show2D("This device can't show 3D, so here is the 2D art.");return}
    loadThree().then(T3=>{
      if(!document.body.contains(wrap)||wrap.dataset.mode!=='loading')return;// closed or switched while loading
      try{build3D(T3,u,wrap);wrap.dataset.mode='3d';poses.hidden=false}catch(e){console.warn('3D viewer:',e);show2D("3D didn't work on this device, so here is the 2D art.")}
    }).catch(()=>{if(document.body.contains(wrap)&&wrap.dataset.mode==='loading')show2D("3D couldn't load on this network, so here is the 2D art. Your hero is fine.")});
  };
  if(mode==='2d')show2D();else show3D();
}

/* the model itself is built in hero3d.js (makeHero3D + build3D) */
