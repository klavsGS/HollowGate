/* ===================== 3D BATTLE VIEW (3D phase 3, v4.6 "Battle in 3D") =====================
   An optional way to watch fights: your heroes fight as their real 3D models (makeHero3D), and enemies
   are real low-poly 3D monsters (makeMonster3D in monster3d.js, v5.2). If a monster model ever fails to build,
   that enemy falls back to a 3D cut-out figure (its painted art on a card with depth, a shadow and motion).
   - Off by default. Settings > "3D battle view", or the 3D button on the battlefield. Stored as S.set.b3d.
   - three.js loads only when it's switched on. If it can't load, or WebGL is missing, the battle stays 2D
     and says so once. If it runs slowly it renders at half rate, and if it is still too slow it turns itself off.
   - One WebGL canvas sits behind the field's plates and bars. Every figure is placed exactly where the 2D
     sprite would be (an orthographic camera in field pixels), so health bars, damage numbers, effects,
     taps and layouts on phones all keep working unchanged. The 2D sprites are only hidden (visibility).
   - It reads the battle and never writes to it, and touches no save data apart from the setting.
   - Rendering pauses when the battle tab isn't showing, the page is hidden, or a window or cutscene is open.
   Variables use var (not let) because boot() in ui2.js runs before this file's top-level code. */
var b3,b3Busy,b3Fail,b3Told;
var B3_SLOW=34;// ms per render, averaged: above this it drops to half rate; far above for long, it turns off

function b3Field(){return document.getElementById('field')}
function b3Can(){return !!S.set.b3d&&!b3Fail}
/* called after the field (or the enemies) is rebuilt, and when the setting changes */
function b3dSync(){
  try{
    const f=b3Field();if(!f)return;
    if(!S.set.b3d||b3Fail){if(b3)b3dStop();f.classList.remove('b3d');b3dBtn();return}
    if(!b3){if(!b3Busy){b3Busy=1;setTimeout(b3dStart,0)}b3dBtn();return}
    b3dBuild();
  }catch(e){logErr(e,'3D battle sync')}
}
function b3dStart(){
  if(!S.set.b3d||b3Fail||b3){b3Busy=0;return}
  if(!hasWebGL()){b3Busy=0;b3dGiveUp('nogl',"This device can't show 3D, so battles stay in 2D.");return}
  loadThree().then(T3=>{b3Busy=0;if(!S.set.b3d||b3Fail||b3)return;
    try{b3dInit(T3);b3dBuild()}catch(e){logErr(e,'3D battle init');b3dStop();b3dGiveUp('init',"3D battles didn't work on this device, so they stay in 2D.")}
  }).catch(()=>{b3Busy=0;if(S.set.b3d)b3dGiveUp('load',"3D couldn't load on this network, so battles stay in 2D. Your progress is fine.")});
}
function b3dGiveUp(why,msg){b3Fail=why;const f=b3Field();if(f)f.classList.remove('b3d');b3dBtn();if(!b3Told){b3Told=1;try{toast(msg,'info')}catch(e){}}}
/* turn the 3D view on or off (Settings and the battlefield button) */
function setB3d(on){
  S.set.b3d=!!on;save();
  if(on&&b3Fail&&b3Fail!=='nogl'){b3Fail='';b3Told=0}// try again: the network may be back
  b3dSync();
}
function b3dBtn(){const b=document.getElementById('b3Btn');if(!b)return;const on=!!S.set.b3d&&!b3Fail;b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('on',on);
  b.title=on?'Battle in 3D is on. Tap for the 2D view.':'Watch battles in 3D'}

function b3dInit(T3){
  const f=b3Field();
  const dpr=window.devicePixelRatio||1;
  const renderer=new T3.WebGLRenderer({antialias:dpr<1.5,alpha:true,powerPreference:'low-power'});
  const fa=f.clientWidth*f.clientHeight;renderer.setPixelRatio(Math.min(dpr,fa<260000?1.6:1.25));// small (phone) fields can afford a sharper image
  const canvas=renderer.domElement;canvas.className='b3dc';canvas.setAttribute('aria-hidden','true');
  f.insertBefore(canvas,f.firstChild);
  const scene=new T3.Scene();
  const cam=new T3.OrthographicCamera(0,100,0,-100,-4000,4000);cam.position.set(0,0,2000);
  scene.add(new T3.HemisphereLight(0xffffff,0x3a3a60,.5));
  const key=new T3.DirectionalLight(0xfff2e2,.62);key.position.set(.45,.8,1);scene.add(key);
  const fill=new T3.DirectionalLight(0xb8c8ff,.16);fill.position.set(-1,.3,.6);scene.add(fill);
  const back=new T3.DirectionalLight(0xb48cff,.35);back.position.set(-.3,.7,-1);scene.add(back);
  b3={T3,renderer,canvas,scene,cam,W:0,H:0,al:[],en:[],byId:{},heroes:new Map(),ghosts:new Map(),tex:new Map(),mons:new Map(),
    t:0,frames:0,rendered:0,ms:0,avg:0,skip:0,slow:0,layT:0,resize:1,phase:'',meshes:0};
  b3.p3=p3New(T3,scene,{max:P3_MAX});// v5.9: 3D arrows, orbs, sparks and bolts (proj3d.js)
  if(window.ResizeObserver){b3.ro=new ResizeObserver(()=>{if(b3)b3.resize=1});b3.ro.observe(f)}
  f.classList.add('b3d');b3dBtn();
}
function b3dStop(){
  const v=b3;b3=undefined;const f=b3Field();if(f)f.classList.remove('b3d');
  const pf=document.getElementById('petf');if(pf)pf.classList.remove('p3');
  if(!v)return;
  try{p3Dispose(v.p3)}catch(e){}
  if(v.ro)try{v.ro.disconnect()}catch(e){}
  try{v.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});v.tex.forEach(t=>t.dispose())}catch(e){}
  try{v.renderer.dispose();v.renderer.forceContextLoss()}catch(e){}
  if(v.canvas&&v.canvas.parentNode)v.canvas.remove();
  b3dBtn();
}
function b3Dispose(obj){const keep=new Set(Object.values(HG3).filter(x=>x&&x.isTexture));
  obj.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map&&!keep.has(m.map)&&!(b3&&[...b3.tex.values()].includes(m.map)))m.map.dispose();m.dispose()})})}

/* ---- figures ---- */
function b3Shadow(T3,w){const SH=hg3Shared(T3);const m=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:SH.shadow,transparent:true,depthWrite:false,opacity:.85}));m.scale.set(w,w*.22,1);m.renderOrder=-1;return m}
/* a hero model (an ally, or an Arena ghost) in a pivot group with its feet at the origin */
function b3Hero(cid,evo,side){
  const T3=b3.T3,h=makeHero3D(T3,CH[cid],!!evo,cid);
  const g=new T3.Group(),tilt=new T3.Group();g.add(tilt);tilt.add(h.fig);
  tilt.rotation.x=.16;h.fig.rotation.y=0;
  const box=new T3.Box3().setFromObject(h.fig),sz=new T3.Vector3();box.getSize(sz);
  const sh=b3Shadow(T3,1);g.add(sh);
  b3.meshes+=h.meshes()+1;
  return {kind:'hero',h,g,tilt,sh,ht:Math.max(2.2,sz.y),wd:Math.max(1.2,sz.x,sz.z),side,yaw:side==='a'?.62:-.62,dead:0,kick:0,lunge:0,flash:0,x:0,y:0,s:1,on:false}
}
/* an enemy as a real 3D monster (v5.2), in a pivot group with its feet at the origin */
function b3Mon(e){
  const T3=b3.T3,h=makeMonster3D(T3,e);if(B3_ESHOT[h.info.kind])h.shotBy=b3dCanShoot;// v7.0: its casts fly as real shots
  const g=new T3.Group(),tilt=new T3.Group();g.add(tilt);tilt.add(h.fig);tilt.rotation.x=.16;
  const sh=b3Shadow(T3,1);g.add(sh);
  b3.meshes+=h.meshes()+1;
  const side=['wolf','hound','spider','serpent','mantis'].includes(h.info.kind)?-.95:-.62;
  return {kind:'mon',h,g,tilt,sh,ht:h.ht,wd:h.wd,side:'e',yaw:side,dead:0,kick:0,lunge:0,flash:0,x:0,y:0,s:1,boss:e.boss,on:false}
}
/* an enemy: its painted art on a card with depth (a darker copy behind it), a shadow, and its own motion */
function b3Tex(e){
  const T3=b3.T3,gh=e.hc!=null&&CH[e.hc];
  const k=gh?'h'+e.hc:'m'+[e.kind,e.hue,e.boss,e.elite?1:0,e.shiny?1:0].join('|');
  let t=b3.tex.get(k);if(t)return t;
  const cv=document.createElement('canvas');cv.width=256;cv.height=248;
  t=new T3.CanvasTexture(cv);t.minFilter=T3.LinearFilter;t.generateMipmaps=false;
  const img=new Image();img.onload=()=>{try{cv.getContext('2d').drawImage(img,0,0,256,248);t.needsUpdate=true}catch(err){logErr(err,'3D battle art')}};
  img.src=monsterURI(e.kind,e.hue,e.boss,e.elite,e.shiny,0);
  if(b3.tex.size>60){const first=b3.tex.keys().next().value;const old=b3.tex.get(first);b3.tex.delete(first);if(!b3.en.some(x=>x.mat&&x.mat.map===old))old.dispose()}
  b3.tex.set(k,t);return t;
}
function b3Card(e){
  const T3=b3.T3,tex=b3Tex(e);
  const g=new T3.Group(),tilt=new T3.Group();g.add(tilt);
  const hh=248/256,geo=new T3.PlaneGeometry(1,hh);geo.translate(0,hh*.45,0);// feet (95% down the art) at the pivot
  const mat=new T3.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.04,side:T3.DoubleSide});
  const front=new T3.Mesh(geo,mat);tilt.add(front);
  const bmat=new T3.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.04,color:0x1a1426,side:T3.DoubleSide});
  const backs=[];for(let i=1;i<=3;i++){const b=new T3.Mesh(geo,bmat);b.position.set(-.006*i,-.003*i,-.018*i);tilt.add(b);backs.push(b)}
  const sh=b3Shadow(T3,1);g.add(sh);
  b3.meshes+=5;
  return {kind:'card',g,tilt,front,mat,bmat,sh,dead:0,kick:0,lunge:0,flash:0,x:0,y:0,s:1,ph:Math.random()*6,boss:e.boss,on:false}
}
function b3dBuild(){
  if(!b3||!B){if(b3){b3.al.forEach(F=>b3.scene.remove(F.g));b3.en.forEach(F=>b3.scene.remove(F.g));b3.al=[];b3.en=[];b3.byId={}}return}
  const T3=b3.T3;
  // allies: models are kept between battles (same team = no rebuild)
  const want=new Map();B.al.forEach(a=>want.set(a.cid+'|'+(a.evo?1:0)+'|'+a.i,a));
  b3.al.forEach(F=>b3.scene.remove(F.g));
  for(const [k,F] of b3.heroes)if(!want.has(k)){b3.meshes-=F.h.meshes()+1;b3Dispose(F.g);b3.heroes.delete(k)}
  b3.al=B.al.map(a=>{const k=a.cid+'|'+(a.evo?1:0)+'|'+a.i;let F=b3.heroes.get(k);if(!F){F=b3Hero(a.cid,a.evo,'a');b3.heroes.set(k,F)}F.dead=a.alive?0:1;F.on=false;b3.scene.add(F.g);return F});
  b3dBuildEnemies();
  b3.layT=0;
}
function b3dBuildEnemies(){
  if(!b3||!B)return;
  b3.en.forEach(F=>{b3.scene.remove(F.g);if(F.kind==='card'){b3.meshes-=5;b3Dispose(F.g)}});
  const want=new Set(B.en.filter(e=>e.hc!=null&&CH[e.hc]).map((e,i)=>e.hc+'|'+i));
  for(const [k,F] of b3.ghosts)if(!want.has(k)){b3.meshes-=F.h.meshes()+1;b3Dispose(F.g);b3.ghosts.delete(k)}
  // monsters are kept while the same monster stands in the same place (a restarted stage needs no rebuild)
  const mkey=(e,i)=>[e.kind,e.hue,e.boss||0,e.elite?1:0,e.shiny?1:0,i].join('|');
  const wantM=new Set(B.en.map((e,i)=>e.hc!=null&&CH[e.hc]?'':mkey(e,i)));
  for(const [k,F] of b3.mons)if(!wantM.has(k)){b3.meshes-=F.h.meshes()+1;b3Dispose(F.g);b3.mons.delete(k)}
  let gi=0;
  b3.en=B.en.map((e,i)=>{let F;
    if(e.hc!=null&&CH[e.hc]){const k=e.hc+'|'+(gi++);F=b3.ghosts.get(k);if(!F){F=b3Hero(e.hc,0,'e');b3.ghosts.set(k,F)}}
    else{const k=mkey(e,i);F=b3.mons.get(k);
      if(!F&&!b3.noMon){try{F=b3Mon(e);b3.mons.set(k,F)}catch(err){logErr(err,'3D monster '+e.kind);F=null}}
      if(F)F.h.pose('idle',b3.t);else F=b3Card(e)}
    F.dead=e.alive?0:1;F.on=false;b3.scene.add(F.g);return F});
  b3.byId={};b3.al.forEach((F,i)=>b3.byId['a'+i]=F);b3.en.forEach((F,i)=>b3.byId['e'+i]=F);
  b3.layT=0;
}
/* the 2D field's moves turned into 3D ones (called from anim() in ui1.js) */
function b3dAnim(r,k){
  if(!b3||!r||!r.root)return;const F=b3.byId[r.root.id];if(!F)return;
  if(b3.pet&&F.side==='a'&&F.kind==='hero'&&k!=='hit'&&k!=='ahit'&&Math.random()<.4)b3PetPose('hop');
  if(k==='hit'){F.flash=1;F.kick=1}
  else if(k==='ahit'){F.flash=1;F.kick=1}
  else if(F.kind==='mon'){if(F.h.stateName()!=='attack')F.h.pose('attack',b3.t);F.lunge=.6}
  else if(k==='ll'){F.lunge=1;if(F.kind==='hero'&&F.h.stateName()!=='attack')F.h.pose('attack',b3.t)}
  else if(F.kind==='hero'){if(F.h.stateName()!=='attack')F.h.pose('attack',b3.t)}// an attack can cut a victory pose short
  else F.lunge=1;
}

/* place every figure where its 2D sprite is: field pixels, y up */
function b3Layout(){
  const f=b3Field(),fr=f.getBoundingClientRect();
  const put=(F,r)=>{if(!r||!r.spr||!r.root.isConnected){F.on=false;return}
    const b=r.spr.getBoundingClientRect();if(b.width<2){F.on=false;return}
    const cx=b.left-fr.left+b.width/2,by=b.top-fr.top+b.height*(F.kind==='card'?.95:.97);
    F.x=cx;F.y=-by;F.on=true;
    // v6.7: shadows live inside the figure's group, which is already scaled by F.s, so they are sized in model units
    // (before they were scaled twice and spread as a faint dark wash over the whole field)
    if(F.kind==='hero'){F.s=Math.min(b.height*.9/F.ht,b.width*1.25/F.wd);F.sh.scale.set(1.7,.36,1)}
    else if(F.kind==='mon'){F.s=Math.min(b.height*.9/F.ht,b.width*1.2/F.wd);const w=Math.max(F.s*F.wd*.9,b.width*.5)/F.s;F.sh.scale.set(w,w*.22,1)}
    else{F.s=b.width*1.04;F.sh.scale.set(.7/1.04,.15/1.04,1)}
    if(!(F.s>0&&isFinite(F.s))){F.on=false;return}// v6.8: a model with no size yet (zero width or height) is hidden, never a NaN scale
    F.z=by*.4;// lower on the screen = nearer
  };
  b3.al.forEach((F,i)=>put(F,AR[i]));b3.en.forEach((F,i)=>put(F,ER[i]));
  b3PetSync();const F=b3.pet;
  if(F){const img=document.querySelector('#petf img'),b=img&&img.isConnected?img.getBoundingClientRect():null;
    if(!b||b.width<2){F.on=false}else{F.on=true;F.x=b.left-fr.left+b.width/2;F.y=-(b.top-fr.top+b.height*.94);
      F.s=Math.min(b.height*.86/F.ht,b.width*1.1/F.wd);if(!(F.s>0&&isFinite(F.s)))F.on=false;else{F.sh.scale.set(b.width*.8/F.s,b.width*.18/F.s,1);if(F.glow)F.glow.scale.set(b.width*1.1/F.s,b.width*.36/F.s,1);F.z=(b.top-fr.top+b.height)*.4+30}}}
}
/* ---- v6.1: the companion as a small 3D model (pet3d.js), standing where the 2D pet is. The 2D picture is hidden
   (class p3 on #petf; its level label and the tap to open Pets stay). Display only. ---- */
function b3PetSync(){
  const A=typeof petActive==='function'?petActive():null,el=document.getElementById('petf');
  const key=A&&el&&!b3.noPet?A.p.k:'';
  if(b3.pet&&b3.pet.key!==key){b3.scene.remove(b3.pet.g);b3.meshes-=b3.pet.n;b3Dispose(b3.pet.g);b3.pet=null}
  if(!b3.pet&&key){try{const T3=b3.T3,h=makePet3D(T3,A.p);const g=new T3.Group(),tilt=new T3.Group();g.add(tilt);tilt.add(h.fig);tilt.rotation.x=.16;
      const sh=b3Shadow(T3,1);g.add(sh);
      // v6.7: a glow ring at its feet that brightens toward the next trick (Rare, Epic and Legendary pets)
      const tk=typeof PET_TRICK!=='undefined'?PET_TRICK[A.p.k]:null;let glow=null;
      if(tk){glow=new T3.Mesh(new T3.RingGeometry(.3,.5,40),new T3.MeshBasicMaterial({color:new T3.Color(tk.c),transparent:true,opacity:0,depthWrite:false}));glow.renderOrder=-1;glow.visible=false;g.add(glow)}
      const n=h.meshes()+1+(glow?1:0);b3.meshes+=n;
      b3.pet={key,h,g,tilt,sh,glow,n,ht:h.ht,wd:h.wd,x:0,y:0,z:0,s:1,on:false,hops:0};b3.scene.add(g)}
    catch(e){logErr(e,'3D pet');b3.noPet=1}}
  if(el)el.classList.toggle('p3',!!b3.pet);
}
/* the companion cheers a cleared wave and now and then hops when a hero attacks */
function b3PetPose(name){const F=b3&&b3.pet;if(!F||!F.on)return;
  // v6.4: a cheer never restarts one in progress and rests 2.6 s, so a fast team's companion still hops between waves
  if(name==='cheer'){if(F.h.stateName()==='cheer'||b3.t-(F.lastCheer||-9)<2.6)return;F.lastCheer=b3.t}
  if(name==='hop'){if(F.h.stateName()!=='idle'||b3.t-(F.lastHop||-9)<1.2)return;F.lastHop=b3.t;F.hops++}F.h.pose(name,b3.t)}
function b3Resize(){
  const f=b3Field(),w=Math.max(1,f.clientWidth),h=Math.max(1,f.clientHeight);
  if(w===b3.W&&h===b3.H)return;b3.W=w;b3.H=h;
  b3.renderer.setSize(w,h,false);b3.canvas.style.width=w+'px';b3.canvas.style.height=h+'px';
  const c=b3.cam;c.left=0;c.right=w;c.top=0;c.bottom=-h;c.updateProjectionMatrix();
}
function b3Paused(){return tab!=='battle'||document.hidden||!B||!$('#modal').hidden||!$('#cut').hidden}

/* every game frame (frameBody in ui2.js) */
function b3dFrame(real){
  if(!b3)return;
  try{
    if(b3Paused())return;
    const sp=Math.min(2,S.speed||1),dt=Math.min(.05,real)*sp;b3.t+=dt;b3.frames++;
    if(b3.resize){b3.resize=0;b3Resize();b3.layT=0}
    b3.layT-=real;if(b3.layT<=0){b3.layT=.25;b3Layout()}
    // a cleared wave: victory pose
    if(B.phase!==b3.phase){if(B.phase==='rest'||B.phase==='clear')b3.al.forEach((F,i)=>{if(B.al[i]&&B.al[i].alive)setTimeout(()=>{if(b3&&F.h)F.h.pose('victory',b3.t)},i*90)});
      if((B.phase==='rest'&&B.next!=='retry')||B.phase==='clear')setTimeout(()=>b3PetPose('cheer'),260);b3.phase=B.phase}
    const t=b3.t;
    const tick=(F,u,side)=>{
      F.g.visible=F.on;if(!F.on)return;
      const want=u&&u.alive?0:1;F.dead+=(want-F.dead)*Math.min(1,dt*7);
      F.kick=Math.max(0,F.kick-dt*5);F.lunge=Math.max(0,F.lunge-dt*3.5);F.flash=Math.max(0,F.flash-dt*6);
      const dir=side==='a'?1:-1,stun=u&&u.alive&&u.stun>B.t;
      F.g.position.set(F.x+(Math.sin(F.lunge*Math.PI)*16*dir)-(F.kick*7*dir),F.y,F.z);
      if(F.kind==='hero'){
        F.g.scale.setScalar(F.s);
        F.tilt.rotation.y=F.yaw;F.tilt.rotation.z=-dir*F.dead*1.35;F.tilt.position.y=-F.dead*.25;
        F.tilt.scale.set(1+F.kick*.05,1-F.kick*.06,1);
        if(!(stun&&F.dead<.5))F.h.update(t,F.dead>.5?0:dt);
        F.sh.material.opacity=.85*(1-F.dead*.6);
      }else if(F.kind==='mon'){
        F.g.scale.setScalar(F.s*(1-F.dead*.22));
        F.tilt.rotation.y=F.yaw+Math.sin(t*.7)*.06*(1-F.dead);F.tilt.rotation.z=-dir*F.dead*1.3;F.tilt.position.y=-F.dead*.2;
        F.tilt.scale.set(1+F.kick*.05+(F.boss?Math.sin(t*1.6)*.01:0),1-F.kick*.06,1);
        F.h.flash(F.flash);
        if(!(stun&&F.dead<.5))F.h.update(t,dt,F.dead);
        F.sh.material.opacity=.8*(1-F.dead*.7);
      }else{
        const bob=F.dead>.5?0:Math.sin(t*2.4+F.ph)*.018;
        F.g.scale.setScalar(F.s);
        F.tilt.position.y=bob;
        F.tilt.rotation.y=-.32+Math.sin(t*.9+F.ph)*.16*(1-F.dead);
        F.tilt.rotation.x=-F.dead*1.25;
        F.tilt.rotation.z=F.kick*.12*-dir+(stun?Math.sin(t*14)*.04:0);
        F.tilt.scale.set(1+F.kick*.04+(F.boss?Math.sin(t*1.6)*.01:0),1-F.kick*.05,1);
        const fl=F.flash;F.mat.color.setRGB(1,1-fl*.45,1-fl*.45);
        F.mat.opacity=1-F.dead*.72;F.bmat.opacity=F.mat.opacity;
        F.sh.material.opacity=.8*(1-F.dead*.7);
      }
    };
    b3.al.forEach((F,i)=>tick(F,B.al[i],'a'));b3.en.forEach((F,i)=>tick(F,B.en[i],'e'));
    const PF=b3.pet;if(PF){PF.g.visible=PF.on;if(PF.on){PF.g.position.set(PF.x,PF.y,PF.z);PF.g.scale.setScalar(PF.s);PF.tilt.rotation.y=.5+Math.sin(t*.4)*.12;PF.h.update(t,dt);
      if(PF.glow){const c=typeof petCharge==='function'?petCharge(B):null;PF.glow.visible=!!c;
        if(c){const soon=B.phase==='fight'&&c.left<=2;PF.glow.material.opacity=.08+.5*c.p*c.p+(soon?.25+.2*Math.sin(t*12):0);PF.glowP=c.p}}}}
    p3Update(b3.p3,Math.min(.1,real));// shots keep the 2D timing (real time, like the 2D hit flashes)
    // half rate when slow; off when far too slow for long
    if(b3.avg>B3_SLOW&&(b3.skip=(b3.skip+1)%2))return;
    const s0=performance.now();b3.renderer.render(b3.scene,b3.cam);const ms=performance.now()-s0;
    b3.rendered++;b3.ms+=ms;b3.avg=b3.avg?b3.avg*.95+ms*.05:ms;
    if(b3.rendered>40&&b3.avg>B3_SLOW*2.5){if(++b3.slow>60){S.set.b3d=false;save();b3dStop();try{toast('3D battles were running slowly on this device, so they are back in 2D. You can switch them on again in Settings.','info')}catch(e){}}}else b3.slow=0;
  }catch(e){logErr(e,'3D battle frame');b3dStop();b3dGiveUp('frame',"3D battles hit a problem, so they are back in 2D. Your progress is fine.")}
}
/* ---- v5.9: 3D shots ----
   Field pixels with y up, like the figures. A shot flies from the shooter's chest to the target's, in front of both. */
function b3Pt(r){const p=fxPos(r);if(!p||!r.root)return null;const F=b3.byId[r.root.id];return {x:p[0],y:-p[1],z:(F&&F.on?F.z:p[1]*.4),w:r.spr.getBoundingClientRect().width}}
function b3dCanShoot(){return !!(b3&&b3.p3&&!b3Paused()&&S.set.vfx)}
/* an ally's shot (from shot() in ui1.js): returns true if it flies in 3D, so the 2D one is skipped */
function b3dShot(fromR,toR,kind,col,crit,ms){
  if(!b3dCanShoot()||!kind)return false;
  try{const a=b3Pt(fromR),b=b3Pt(toR);if(!a||!b)return false;
    const z=Math.max(a.z,b.z)+90,dist=Math.hypot(b.x-a.x,b.y-a.y),w=Math.max(24,Math.min(90,a.w));
    const size=kind==='arrow'?w*.62:kind==='orb'?w*.34:kind==='spark'?w*.3:w*.5;
    const arc=kind==='arrow'?dist*.13:kind==='spark'?dist*.08:dist*.03;
    return p3Fire(b3.p3,kind,[a.x+w*.18,a.y,z],[b.x,b.y,z],size,(ms||230)/1000,{col,crit,arc,imp:false});
  }catch(e){logErr(e,'3D battle shot');return false}
}
/* v7.0 "Return Fire": the monsters that cast from afar (the Bestiary's casters, BX_CASTER) shoot at your team, and the bosses
   whose moves hit the whole team send a volley, one shot at every hero. Display only, like the heroes' shots. */
var B3_ESHOT={king:'hex',ghost:'wisp',eye:'bolt',sprite:'spark'};
var B3_VOLLEY={nova:'orb',inferno:'meteor',king:'hex',storm:'bolt',freeze:'bolt'};
function b3EShotCol(e,kind){const m=e&&e.mech;return m==='storm'?'#e6f3ff':m==='freeze'?'#9fe6ff':m==='inferno'?'#ff7a2a':(ELEM[e&&e.el]||{}).c||'#c79bff'}
function b3EShotSize(kind,w){return kind==='arrow'?w*.62:kind==='bolt'?w*.55:kind==='meteor'?w*.42:kind==='spark'?w*.3:kind==='wisp'?w*.38:w*.34}
/* an enemy's ranged hit on one of your heroes (3D only; the 2D view has its own, eShot in ui1.js): Arena ghosts shoot their
   role's shot, caster monsters their own (hex, wisp, bolt or spark). Returns true if a 3D shot flies. */
function b3dEShot(src,i){
  if(!b3dCanShoot())return false;
  const e=B.en[src];if(!e)return false;const c=e.hc!=null&&CH[e.hc];
  const kind=c?p3Kind(c.role,''):B3_ESHOT[e.kind];if(!kind)return false;
  const now=performance.now(),L=b3.eLast||(b3.eLast={});if(L[src]&&now-L[src]<130/(S.speed||1))return false;L[src]=now;
  try{const a=b3Pt(ER[src]),b=b3Pt(AR[i]);if(!a||!b)return false;
    const z=Math.max(a.z,b.z)+90,dist=Math.hypot(b.x-a.x,b.y-a.y),w=Math.max(24,Math.min(c?90:110,a.w));
    if(c)return p3Fire(b3.p3,kind,[a.x-w*.18,a.y,z],[b.x,b.y,z],kind==='arrow'?w*.62:w*.32,.2,{col:ELEM[c.el]?ELEM[c.el].c:'#fff',arc:kind==='arrow'?dist*.13:dist*.05});
    const dur=(kind==='bolt'?.16:kind==='wisp'?.34:kind==='hex'?.3:.24)/Math.min(2,Math.sqrt(S.speed||1));
    const ok=p3Fire(b3.p3,kind,[a.x-w*.2,a.y+w*.1,z],[b.x,b.y,z],b3EShotSize(kind,w),dur,{col:b3EShotCol(e,kind),arc:kind==='bolt'?0:dist*(kind==='wisp'?.05:.08),wob:kind==='wisp'?w*.35:0});
    if(ok){L[src+'>'+i]=now;b3.es=(b3.es||0)+1}return ok;
  }catch(e2){logErr(e2,'3D monster shot');return false}
}
/* a boss move that hits the whole team (Nova, Inferno, Hollow Nova, Chain Lightning, Freeze): one shot at every hero on the
   field, a little apart; a hero this boss just shot at is skipped. Returns how many flew. */
function b3dVolley(src){
  if(!b3dCanShoot())return 0;const e=B.en[src],kind=e&&B3_VOLLEY[e.mech];if(!kind)return 0;
  let n=0;
  try{const a=b3Pt(ER[src]);if(!a)return 0;const now=performance.now(),L=b3.eLast||(b3.eLast={}),col=b3EShotCol(e,kind),w=Math.max(30,Math.min(120,a.w));
    B.al.forEach((al,i)=>{if(L[src+'>'+i]&&now-L[src+'>'+i]<150)return;const b=b3Pt(AR[i]);if(!b)return;
      const z=Math.max(a.z,b.z)+90,dist=Math.hypot(b.x-a.x,b.y-a.y);
      const dur=(kind==='bolt'?.16:kind==='meteor'?.42:.3)+n*.05;
      if(p3Fire(b3.p3,kind,[a.x-w*.2,a.y+w*.15,z],[b.x,b.y,z],b3EShotSize(kind,w)*(kind==='meteor'?.8:1),dur,{col,arc:kind==='meteor'?dist*.3:kind==='bolt'?dist*.02:dist*.1})){L[src+'>'+i]=now;n++}});
    if(n)b3.vol=(b3.vol||0)+1;
  }catch(e2){logErr(e2,'3D boss volley')}
  return n;
}
/* skills: Chain lightning throws a bolt at every enemy, Meteor drops a burning rock on each (the 2D bursts still show) */
function b3dCast(x,col){
  if(!b3dCanShoot()||!x||(x.t!=='chain'&&x.t!=='meteor'))return 0;
  let n=0;
  try{const a=b3Pt(AR[x.i]);if(!a)return 0;const H=b3.H||300;
    B.en.forEach((e,i)=>{if(!e.alive)return;const b=b3Pt(ER[i]);if(!b)return;const z=Math.max(a.z,b.z)+90;
      if(x.t==='chain'){const d=Math.hypot(b.x-a.x,b.y-a.y);if(p3Fire(b3.p3,'bolt',[a.x,a.y,z],[b.x,b.y,z],Math.max(22,b.w*.5),.16+n*.05,{col,arc:d*.06}))n++}
      else if(p3Fire(b3.p3,'meteor',[b.x-H*.22,b.y+H*.75,z+40],[b.x,b.y,z],Math.max(26,b.w*.42),.36+n*.04,{col}))n++});
  }catch(e){logErr(e,'3D cast shot')}
  return n;
}
/* for tests */
function b3Stats(){if(!b3)return null;return {frames:b3.frames,rendered:b3.rendered,avgMs:b3.rendered?+(b3.ms/b3.rendered).toFixed(2):0,meshes:b3.meshes,
  al:b3.al.length,en:b3.en.length,cards:b3.en.filter(F=>F.kind==='card').length,mons:b3.en.filter(F=>F.kind==='mon').length,monCached:b3.mons.size,ghosts:b3.en.filter(F=>F.kind==='hero').length,
  shown:b3.al.concat(b3.en).filter(F=>F.on).length,w:b3.canvas.width,h:b3.canvas.height,cw:b3.W,ch:b3.H,
  poses:b3.al.map(F=>F.h.stateName()),dead:b3.al.map(F=>+F.dead.toFixed(2)).concat(b3.en.map(F=>+F.dead.toFixed(2))),cached:b3.heroes.size,tex:b3.tex.size,p3:p3Stats(b3.p3),es:b3.es||0,vol:b3.vol||0,
  pet:b3.pet?{k:b3.pet.key,on:b3.pet.on,meshes:b3.pet.n,pose:b3.pet.h.stateName(),hops:b3.pet.hops,sp:b3.pet.h.info.sp,known:b3.pet.h.info.known,glow:b3.pet.glow?{on:b3.pet.glow.visible,op:+b3.pet.glow.material.opacity.toFixed(3),p:b3.pet.glowP||0}:null}:null}}
