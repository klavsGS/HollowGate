/* ===================== 3D PROJECTILES (v5.9 "Sharp Shots") =====================
   Real 3D shots for the optional 3D battle view (battle3d.js) and the 3D Defense map (td3d.js):
   - arrow (rangers): a shaft, a metal head and two element-coloured fletchings, flying in a small arc, nose first;
   - orb (mages): a glowing core in the hero's element colour with a soft halo and a fading trail;
   - spark (supports): a spinning star with a bright core;
   - bolt (strikers and vanguards on the Defense map; chain casts in battle): a long bright shard;
   - meteor (meteor casts in battle): a burning rock falling from above;
   - hex (v7.0, the Hollow King's casts): a dark heart in a coloured halo with a trail;
   - wisp (v7.0, ghosts): a soft glowing wisp that weaves on its way;
   - glob (v7.3, flying monsters on the Defense map): a squashed blob of spit in the monster's element colour with a short trail;
   and a small flash where each one lands. Since v7.0 monsters that cast from afar shoot these at your team too (battle3d.js).
   Light and capped: every shot is a handful of meshes taken from a pool and reused (geometry shared, one material
   per pooled piece so it can take any colour), at most P3_MAX in flight per scene (extra shots fall back to the
   usual 2D effect), at most P3_KEEP spare ones kept per kind. It is display only: it reads where things are and
   never touches the fight or the save. Anything that goes wrong is logged and the 2D effect is used instead.
   Variables use var (not let) because boot() in ui2.js runs before this file's top-level code. */
var P3_MAX=24,P3_KEEP=10;

function p3New(T3,scene,opts){
  const o=opts||{};
  return {T3,scene,max:o.max||P3_MAX,live:[],free:{},byKind:{},geo:null,made:0,shot:0,skipped:0,landed:0,peak:0,meshes:0}
}
function p3Geo(P){
  if(P.geo)return P.geo;const T3=P.T3;
  const shaft=new T3.CylinderGeometry(.05,.05,1,5);shaft.rotateZ(Math.PI/2);
  const head=new T3.ConeGeometry(.11,.28,5);head.rotateZ(-Math.PI/2);head.translate(.62,0,0);
  const fl=new T3.PlaneGeometry(.26,.12);fl.translate(-.42,0,0);
  const core=new T3.IcosahedronGeometry(.5,1);
  const shard=new T3.OctahedronGeometry(.5,0);shard.scale(1.6,.32,.32);
  const rock=new T3.DodecahedronGeometry(.5,0);
  P.geo={shaft,head,fl,core,shard,rock};return P.geo;
}
/* one pooled shot of a kind, unit sized (about 1 long), pointing along +x */
function p3Make(P,kind){
  const T3=P.T3,G=p3Geo(P),SH=hg3Shared(T3),g=new T3.Group(),body=new T3.Group();g.add(body);
  const basic=(c,o)=>new T3.MeshBasicMaterial(Object.assign({color:c},o||{}));
  const glow=(map,op)=>{const s=new T3.Sprite(new T3.SpriteMaterial({map,color:0xffffff,transparent:true,opacity:op,depthWrite:false,blending:T3.AdditiveBlending}));return s};
  const F={kind,g,body,tint:[],glow:null,trail:[],n:0};
  const mesh=(geo,mat,p)=>{const m=new T3.Mesh(geo,mat);(p||body).add(m);F.n++;return m};
  if(kind==='arrow'){
    mesh(G.shaft,basic(0x8a6a44));
    F.tint.push(mesh(G.head,basic(0xe8eef8)).material);
    const fm=basic(0xffffff,{side:T3.DoubleSide});F.tint.push(fm);
    mesh(G.fl,fm);const f2=mesh(G.fl,fm);f2.rotation.x=Math.PI/2;
    F.glow=glow(SH.soft,.45);F.glow.scale.set(.5,.5,1);F.glow.position.x=.62;body.add(F.glow);F.n++;
  }else if(kind==='orb'||kind==='spark'||kind==='meteor'||kind==='bolt'||kind==='imp'||kind==='hex'||kind==='wisp'||kind==='glob'){
    if(kind==='orb'){F.tint.push(mesh(G.core,basic(0xffffff)).material);body.children[0].scale.setScalar(.62)}
    if(kind==='spark'){const c=mesh(G.shard,basic(0xffffff));c.scale.set(.32,1,1);F.core=c}
    if(kind==='bolt'){F.tint.push(mesh(G.shard,basic(0xffffff)).material)}
    if(kind==='hex'){const c=mesh(G.core,basic(0x1a1024));c.scale.setScalar(.5);F.dark=c.material}
    if(kind==='wisp'){const c=glow(SH.soft,.95);c.scale.setScalar(.55);body.add(c);F.n++;F.heart=c}
    if(kind==='glob'){const c=mesh(G.core,basic(0xffffff));c.scale.set(.62,.46,.5);F.tint.push(c.material)}
    if(kind==='meteor'){const r=mesh(G.rock,new T3.MeshLambertMaterial({color:0x5a3a2a,emissive:0x8a2a08}));r.scale.setScalar(.8);F.rock=r}
    F.glow=glow(kind==='spark'?SH.star:SH.soft,kind==='imp'?.9:.75);
    F.glow.scale.setScalar(kind==='imp'?1:kind==='spark'?1.5:kind==='meteor'?2:kind==='bolt'?1.4:kind==='hex'?1.5:kind==='wisp'?1.3:kind==='glob'?1.2:1.6);body.add(F.glow);F.n++;
    if(kind==='orb'||kind==='meteor'||kind==='hex'||kind==='wisp'||kind==='glob')for(let i=0;i<(kind==='glob'?2:3);i++){const s=glow(SH.soft,.5-i*.13);s.scale.setScalar((kind==='meteor'?1.5:kind==='wisp'?1.2:1.1)-i*.22);g.add(s);F.trail.push(s);F.n++}
  }
  P.made++;P.meshes+=F.n;return F;
}
function p3Take(P,kind){const l=P.free[kind];const F=l&&l.length?l.pop():p3Make(P,kind);F.g.visible=true;P.scene.add(F.g);return F}
function p3Put(P,F){P.scene.remove(F.g);const l=P.free[F.kind]||(P.free[F.kind]=[]);if(l.length<P3_KEEP)l.push(F);else{p3Free(F);P.meshes-=F.n}}
function p3Free(F){F.g.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())})}
/* fire one: from a to b (world points [x,y,z]), size = length in world units, dur in the caller's time units.
   o: {col, arc (height of the arc), wob (height of a weave, v7.0), spin, crit, imp (flash on landing, default true), land (callback),
   mon (v7.3: a monster's shot on the Defense map, counted against its own smaller cap)}.
   Returns false if it couldn't (the cap): the caller then shows its 2D effect. */
function p3Fire(P,kind,a,b,size,dur,o){
  if(!P)return false;o=o||{};
  if(P.live.length>=P.max){P.skipped++;return false}
  try{
    const T3=P.T3,F=p3Take(P,kind),col=new T3.Color(o.col||'#ffffff');
    F.tint.forEach(m=>m.color.copy(col));
    if(F.glow)F.glow.material.color.copy(col).lerp(new T3.Color(0xffffff),kind==='imp'?.2:.35);
    F.trail.forEach(s=>s.material.color.copy(kind==='meteor'?new T3.Color(0xff8a3a):col));
    if(kind==='spark'&&F.core)F.core.material.color.copy(col).lerp(new T3.Color(0xffffff),.6);
    if(kind==='orb'){F.tint[0].color.lerp(new T3.Color(0xffffff),.5);F.glow.material.color.copy(col)}// a bright heart inside a coloured halo
    if(kind==='hex'&&F.dark){F.dark.color.copy(col).multiplyScalar(.2);F.glow.material.color.copy(col)}// a dark heart inside a coloured halo
    if(kind==='wisp'&&F.heart)F.heart.material.color.copy(col).lerp(new T3.Color(0xffffff),.7);
    const s=size*(o.crit?1.3:1);F.body.scale.setScalar(s);F.s=s;
    F.a=a.slice();F.b=b.slice();F.t=0;F.dur=Math.max(.001,dur);F.arc=o.arc||0;F.wob=o.wob||0;F.spin=o.spin||0;F.imp=o.imp!==false;F.land=o.land||null;F.col=o.col;F.crit=!!o.crit;F.mon=!!o.mon;F.done=0;
    p3Place(P,F,0);
    P.live.push(F);P.shot++;P.byKind[kind]=(P.byKind[kind]||0)+1;if(P.live.length>P.peak)P.peak=P.live.length;
    return true;
  }catch(e){logErr(e,'3D shot');return false}
}
function p3Pos(F,k){const a=F.a,b=F.b,h=F.arc*4*k*(1-k)+(F.wob?Math.sin(k*Math.PI*3)*F.wob*(1-k):0);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k+h,a[2]+(b[2]-a[2])*k]}
function p3Place(P,F,k){
  const T3=P.T3,p=p3Pos(F,k);F.g.position.set(p[0],p[1],p[2]);
  if(F.kind==='imp'){const q=Math.min(1,k);F.body.scale.setScalar(F.s*(.4+q*1.4));F.glow.material.opacity=.9*(1-q);return}
  // point along the flight (the arc's tangent)
  const q=p3Pos(F,Math.min(1,k+.02)),d=new T3.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
  if(d.lengthSq()>1e-9){d.normalize();F.body.quaternion.setFromUnitVectors(P3V||(P3V=new T3.Vector3(1,0,0)),d)}
  if(F.spin)F.body.rotateX(F.spin*k);
  if(F.kind==='spark'&&F.glow)F.glow.material.rotation=k*9;
  if(F.rock){F.rock.rotation.x=k*6;F.rock.rotation.y=k*4}
  if(F.heart)F.heart.material.opacity=.75+.25*Math.sin(k*20);
  // trailing halos sit behind the shot on its path
  F.trail.forEach((s,i)=>{const r=p3Pos(F,Math.max(0,k-(i+1)*.07));s.position.set(r[0]-p[0],r[1]-p[1],r[2]-p[2]);s.material.opacity=(.5-i*.13)*Math.min(1,k*6)});
}
var P3V;
/* advance every shot by dt (the caller's time units); landed ones flash and go back to the pool */
function p3Update(P,dt){
  if(!P||!P.live.length)return;
  for(let i=P.live.length-1;i>=0;i--){const F=P.live[i];
    try{
      F.t+=dt;const k=Math.min(1,F.t/F.dur);p3Place(P,F,k);
      if(k>=1){P.live.splice(i,1);p3Put(P,F);
        if(F.kind!=='imp'){P.landed++;if(F.imp){const sz=F.s*(F.kind==='meteor'?1.6:F.kind==='arrow'?.7:1.1)*(F.crit?1.4:1);p3Fire(P,'imp',F.b,F.b,sz,F.dur*.9+.06,{col:F.col})}if(F.land)try{F.land()}catch(e){logErr(e,'3D shot landing')}}}
    }catch(e){logErr(e,'3D shot move');P.live.splice(i,1);try{P.scene.remove(F.g)}catch(e2){}}
  }
}
/* everything gone (a new map, the view switched off): pooled pieces are disposed too */
function p3Clear(P){if(!P)return;P.live.forEach(F=>{P.scene.remove(F.g);p3Free(F)});P.live=[];Object.values(P.free).forEach(l=>l.forEach(p3Free));P.free={};P.meshes=0}
function p3Dispose(P){if(!P)return;p3Clear(P);if(P.geo)Object.values(P.geo).forEach(g=>g.dispose());P.geo=null}
/* the shot for a role: rangers shoot arrows, mages orbs, supports sparks; strikers and vanguards a bolt (or nothing) */
function p3Kind(role,melee){return role==='ranger'?'arrow':role==='mage'?'orb':role==='support'?'spark':melee}
function p3Stats(P){if(!P)return null;const free=Object.values(P.free).reduce((n,l)=>n+l.length,0);
  return {live:P.live.length,kinds:P.live.map(F=>F.kind),byKind:Object.assign({},P.byKind),made:P.made,shot:P.shot,skipped:P.skipped,landed:P.landed,peak:P.peak,free,meshes:P.meshes,max:P.max}}
