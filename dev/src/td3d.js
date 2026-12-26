/* ===================== 3D TOWER DEFENSE MAP (3D phase 4, v5.4 "Defense in 3D") =====================
   An optional way to see a Tower Defense match: the map becomes a low-poly 3D diorama seen from above at an angle.
   - The ground, a raised road with kerbs, the spawn portal, the crystal base and themed scenery (trees, snowy pines,
     tombs, obsidian spikes, floating void crystals...) are built in code for each of the 5 maps.
   - Placed heroes stand on stone pedestals as their real 3D models (makeHero3D), turn to their target and attack;
     Goldie bankers are a little 3D treasure chest; enemies are the real 3D monsters (makeMonster3D) walking the road,
     turning at corners, flashing when hit and falling when beaten.
   - Off by default. The "3D map" button on the match bar, or Settings. Stored as S.set.td3d.
   - The camera is an orthographic camera tilted down by TD3_A, and the ground is stretched by 1/sin(TD3_A) in depth,
     so every point on the ground lands on exactly the same pixel as in the 2D map. The 2D canvas stays on top
     (transparent), so taps, placement checks, range circles, health bars, damage numbers and effects are unchanged.
   - three.js loads only when this is switched on. No WebGL or no network: the map stays 2D and says so once.
     Slow devices render at half rate, and if it is still far too slow it switches itself off.
   - It only reads the match. It never writes to it, and touches no save data apart from the setting.
   - Caps keep it light: at most TD3_MAXH hero models and TD3_MAXM monster models at once (extra ones are drawn as
     the usual 2D art), and at most 2 new models are built per frame. Monster models are pooled and reused. */
var td3,td3Busy,td3Fail,td3Told;
var TD3_A=50*Math.PI/180,TD3_SIN=Math.sin(TD3_A),TD3_COS=Math.cos(TD3_A),TD3_MAXH=18,TD3_MAXM=28,TD3_MAXP=32,TD3_SLOW=34;
var TD3_THEME={
  moss:{g:['#3d6a33','#577f3a','#4a7436'],props:['tree','tree','pine','rock','bush','shroom'],sky:0xcfe8c0},
  frost:{g:['#aebfd6','#c3d3e6','#9aaec8'],props:['snowpine','snowpine','ice','rock','snowpine'],sky:0xe6f2ff},
  crypt:{g:['#22403d','#2c4d47','#1b3532'],props:['tomb','tomb','pillar','tcrystal','rock'],sky:0x9fe0d8},
  throne:{g:['#1d1722','#28202e','#161119'],props:['spike','spike','pcrystal','brazier','rock'],sky:0xd8b0ff},
  void:{g:['#171030','#221844','#100a22'],props:['vcrystal','vcrystal','rock','vcrystal','orb'],sky:0xb89cff}};

function td3Can(){return !!S.set.td3d&&!td3Fail}
function td3Btn(){const b=document.getElementById('td3B');if(!b)return;const on=td3Can();b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('on',on);
  b.title=on?'The 3D map is on. Tap for the 2D map.':'See this map in 3D'}
function setTd3d(on){
  S.set.td3d=!!on;save();
  if(on&&td3Fail&&td3Fail!=='nogl'){td3Fail='';td3Told=0}// try again: the network may be back
  if(!on)td3Stop();
  td3Btn();
}
function td3GiveUp(why,msg){td3Fail=why;td3Stop();td3Btn();if(!td3Told){td3Told=1;try{toast(msg,'info')}catch(e){}}}
function td3Start(){
  if(!td3Can()||td3){td3Busy=0;return}
  if(!hasWebGL()){td3Busy=0;td3GiveUp('nogl',"This device can't show 3D, so the map stays in 2D.");return}
  loadThree().then(T3=>{td3Busy=0;if(!td3Can()||td3)return;
    try{td3Init(T3)}catch(e){logErr(e,'3D map init');td3Stop();td3GiveUp('init',"The 3D map didn't work on this device, so it stays in 2D.")}
  }).catch(()=>{td3Busy=0;if(S.set.td3d)td3GiveUp('load',"3D couldn't load on this network, so the map stays in 2D. Your progress is fine.")});
}
function td3Init(T3){
  const dpr=window.devicePixelRatio||1;
  const renderer=new T3.WebGLRenderer({antialias:dpr<1.5,alpha:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(dpr,1.5));
  const canvas=renderer.domElement;canvas.className='td3c';canvas.setAttribute('aria-hidden','true');
  const scene=new T3.Scene();
  const cam=new T3.OrthographicCamera(0,TDW,0,-TDH,1,12000);
  cam.position.set(0,5000*TD3_SIN,5000*TD3_COS);cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
  const hemi=new T3.HemisphereLight(0xffffff,0x3a3a60,.62);scene.add(hemi);
  const key=new T3.DirectionalLight(0xfff2e2,.72);key.position.set(-.5,1,.55);scene.add(key);
  const fill=new T3.DirectionalLight(0xb8c8ff,.2);fill.position.set(.8,.4,.6);scene.add(fill);
  td3={T3,renderer,canvas,scene,cam,hemi,W:0,H:0,map:null,mapKey:'',T:null,tw:new Map(),en:new Map(),dying:[],pool:new Map(),poolN:0,
    t:0,frames:0,rendered:0,ms:0,avg:0,skip:0,slow:0,meshes:0,mapMeshes:0,built:0,props:[],twSig:'',lastHp:0,mk:0};
  td3.p3=p3New(T3,scene,{max:TD3_MAXP});// v5.9: 3D shots (proj3d.js)
  td3.p3m=p3New(T3,scene,{max:TDMS_MAX3});// v7.3: monsters' shots, their own small pool so the heroes' shots and caps are untouched
  td3Btn();
}
function td3Dispose(obj){const keep=new Set(Object.values(HG3).filter(x=>x&&x.isTexture));
  obj.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map&&!keep.has(m.map))m.map.dispose();m.dispose()})})}
function td3Stop(){
  const v=td3;td3=undefined;
  if(!v)return;
  try{p3Dispose(v.p3)}catch(e){}
  try{p3Dispose(v.p3m)}catch(e){}
  try{v.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())})}catch(e){}
  try{v.pool.forEach(list=>list.forEach(F=>td3Dispose(F.g)))}catch(e){}
  try{v.renderer.dispose();v.renderer.forceContextLoss()}catch(e){}
  if(v.canvas&&v.canvas.parentNode)v.canvas.remove();
  td3Btn();
}
/* td-space (x right, y down, on the ground) to world: the ground is the XZ plane, stretched in depth */
function td3W(x,y,h){return [x,h||0,y/TD3_SIN]}

/* ---------- the map ---------- */
function td3Rng(seed){let s=(seed|0)%2147483647;if(s<=0)s+=2147483646;return ()=>(s=s*16807%2147483647)/2147483647}
function td3Map(){
  const v=td3,T3=v.T3,m=T.m,th=TD3_THEME[m.key]||TD3_THEME.moss;
  if(v.map){v.scene.remove(v.map.root);td3Dispose(v.map.root);v.meshes-=v.mapMeshes}
  const root=new T3.Group(),flatG=new T3.Group();flatG.scale.set(1,1,1/TD3_SIN);root.add(flatG);
  let meshes=0;const lam=(c,o)=>new T3.MeshLambertMaterial(Object.assign({color:new T3.Color(c),flatShading:true},o||{}));
  const add=(p,geo,mat,x,y,z)=>{const me=new T3.Mesh(geo,mat);me.position.set(x||0,y||0,z||0);p.add(me);meshes++;return me};
  const R=td3Rng(m.key.length*7919+(m.n.charCodeAt(0)*131)+17);
  // ground: a low-poly sheet with soft colour patches (td space inside flatG: x, height, y)
  const gw=TDW+120,gh=TDH+120,gx=24,gy=16;
  const geo=new T3.PlaneGeometry(gw,gh,gx,gy);geo.rotateX(-Math.PI/2);geo.translate(TDW/2,0,TDH/2);
  const pos=geo.attributes.position,cols=[],c0=new T3.Color(th.g[0]),c1=new T3.Color(th.g[1]),c2=new T3.Color(th.g[2]),tmp=new T3.Color();
  for(let i=0;i<pos.count;i++){pos.setY(i,(R()-.5)*5-1);const x=pos.getX(i),z=pos.getZ(i);
    const n=.5+.5*Math.sin(x*.011+R()*.6)*Math.cos(z*.014+1.3);tmp.copy(c0).lerp(n>.5?c1:c2,Math.abs(n-.5)*1.6+R()*.15);cols.push(tmp.r,tmp.g,tmp.b)}
  geo.setAttribute('color',new T3.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
  add(flatG,geo,new T3.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,0,0);
  // the road: a kerb and a raised road on top, a slab per segment and a round joint at each corner
  const P=tdPath(m),edge=lam(m.edge),road=lam(m.road),stone=lam(new T3.Color(m.road).multiplyScalar(.78).getStyle());
  const slab=(s,w,h,mat,y)=>{const len=Math.hypot(s.x2-s.x1,s.y2-s.y1);if(len<.5)return;const me=add(flatG,new T3.BoxGeometry(len,h,w),mat,(s.x1+s.x2)/2,y+h/2,(s.y1+s.y2)/2);me.rotation.y=-Math.atan2(s.y2-s.y1,s.x2-s.x1)};
  const joint=(x,y,r,h,mat,y0)=>add(flatG,new T3.CylinderGeometry(r,r,h,18),mat,x,y0+h/2,y);
  for(const s of P.segs){slab(s,TD_PW+12,5,edge,0);slab(s,TD_PW,8,road,0)}
  P.pts.forEach(p=>{joint(p[0],p[1],(TD_PW+12)/2,5,edge,0);joint(p[0],p[1],TD_PW/2,8,road,0)});
  // paving stones along the road
  for(const s of P.segs){const len=Math.hypot(s.x2-s.x1,s.y2-s.y1),n=Math.floor(len/38);for(let i=1;i<n;i++){if(R()<.45)continue;const f=i/n,off=(R()-.5)*TD_PW*.5;
    const ux=(s.x2-s.x1)/len,uy=(s.y2-s.y1)/len;const st=add(flatG,new T3.BoxGeometry(9+R()*6,2,7+R()*5),stone,s.x1+(s.x2-s.x1)*f-uy*off,8.6,s.y1+(s.y2-s.y1)*f+ux*off);st.rotation.y=R()*.6}}
  // spawn portal (standing) and the crystal base
  const sp=tdPos(P,58),[bx,by]=P.end;
  const portal=new T3.Group();portal.position.set(...td3W(sp[0],sp[1]));root.add(portal);
  add(portal,new T3.CylinderGeometry(26,30,6,20),lam('#2a1f3a'),0,3,0);
  const ringM=new T3.MeshBasicMaterial({color:0xb07cff});
  const ring=add(portal,new T3.TorusGeometry(22,4.2,8,28),ringM,0,30,0);
  const swirl=add(portal,new T3.CircleGeometry(19,24),new T3.MeshBasicMaterial({color:0x3a1060,transparent:true,opacity:.9,side:T3.DoubleSide}),0,30,0);
  const SH=hg3Shared(T3);
  const pglow=new T3.Sprite(new T3.SpriteMaterial({map:SH.soft,color:0xb07cff,transparent:true,opacity:.55,depthWrite:false,blending:T3.AdditiveBlending}));pglow.scale.set(80,80,1);pglow.position.set(0,30,0);portal.add(pglow);meshes++;
  const base=new T3.Group();base.position.set(...td3W(bx,by+16));root.add(base);
  add(base,new T3.CylinderGeometry(24,30,10,8),lam('#3a3f5a'),0,5,0);
  add(base,new T3.CylinderGeometry(16,22,8,8),lam('#525a7e'),0,14,0);
  const crysM=new T3.MeshLambertMaterial({color:0x8fd8ff,emissive:0x1a4aa0,flatShading:true});
  const crys=add(base,new T3.OctahedronGeometry(16,0),crysM,0,48,0);crys.scale.set(1,1.75,1);
  const bglow=new T3.Sprite(new T3.SpriteMaterial({map:SH.soft,color:0x7ad8ff,transparent:true,opacity:.5,depthWrite:false,blending:T3.AdditiveBlending}));bglow.scale.set(90,90,1);bglow.position.set(0,46,0);base.add(bglow);meshes++;
  // scenery, kept clear of the road, the portal and the base
  const props=[],kinds=th.props;
  for(let gy2=30;gy2<TDH-10;gy2+=50)for(let gx2=30;gx2<TDW-10;gx2+=54){
    if(R()>.34)continue;const x=gx2+(R()-.5)*34,y=gy2+(R()-.5)*30;
    if(P.segs.some(s=>segDist(x,y,s)<TD_PW/2+26))continue;
    if(Math.hypot(x-bx,y-by)<80||Math.hypot(x-sp[0],y-sp[1])<64||y<26||y>TDH-14||x<16||x>TDW-16)continue;
    if(props.length>=28)break;
    const k=kinds[Math.floor(R()*kinds.length)],g=td3Prop(T3,k,R,lam);g.position.set(...td3W(x,y));g.rotation.y=(R()-.5)*1.2;root.add(g);
    let n=0;g.traverse(o=>{if(o.isMesh||o.isSprite)n++});meshes+=n;props.push({g,x,y,k,ph:R()*6})}
  v.scene.add(root);v.hemi.color.setHex(th.sky);
  v.map={root,portal,ring,swirl,pglow,base,crys,crysM,bglow,props,key:m.key};v.props=props;v.mapMeshes=meshes;v.meshes+=meshes;v.mapKey=m.key+'|'+T.mi;v.twSig='';
}
/* one piece of scenery, in real world units (about 20 to 60 tall), feet at the origin */
function td3Prop(T3,k,R,lam){
  const g=new T3.Group(),add=(geo,mat,x,y,z)=>{const me=new T3.Mesh(geo,mat);me.position.set(x||0,y||0,z||0);g.add(me);return me};
  const s=.8+R()*.5;g.scale.setScalar(s);
  if(k==='tree'){add(new T3.CylinderGeometry(3,4,16,6),lam('#6b4a2a'),0,8,0);add(new T3.IcosahedronGeometry(15,0),lam(R()<.5?'#3f8a3a':'#4f9a3e'),0,28,0);add(new T3.IcosahedronGeometry(9,0),lam('#5aa848'),6,36,3)}
  else if(k==='pine'||k==='snowpine'){add(new T3.CylinderGeometry(2.5,3.5,10,6),lam('#5a3e24'),0,5,0);const c=k==='pine'?'#2f6e3a':'#2e5a4a';
    add(new T3.ConeGeometry(14,22,7),lam(c),0,18,0);add(new T3.ConeGeometry(10,18,7),lam(c),0,30,0);
    if(k==='snowpine'){add(new T3.ConeGeometry(7.5,9,7),lam('#f4f8ff'),0,39,0);add(new T3.ConeGeometry(14.5,5,7),lam('#f4f8ff'),0,24,0)}}
  else if(k==='rock'){const r=add(new T3.DodecahedronGeometry(9,0),lam(R()<.5?'#7a7f8c':'#646a78'),0,5,0);r.scale.set(1.2,.7,1);add(new T3.DodecahedronGeometry(5,0),lam('#8a90a0'),9,3,4)}
  else if(k==='bush'){add(new T3.IcosahedronGeometry(8,0),lam('#3e7d34'),0,6,0);add(new T3.IcosahedronGeometry(6,0),lam('#4f9440'),7,5,2)}
  else if(k==='shroom'){add(new T3.CylinderGeometry(2,2.6,8,6),lam('#efe6d2'),0,4,0);add(new T3.SphereGeometry(7,8,5,0,Math.PI*2,0,Math.PI/2),lam('#d9473f'),0,8,0)}
  else if(k==='ice'||k==='tcrystal'||k==='pcrystal'||k==='vcrystal'){
    const col=k==='ice'?0xbfe8ff:k==='tcrystal'?0x5af0d0:k==='pcrystal'?0xc07cff:0x9a7cff,em=k==='ice'?0x2a5070:k==='tcrystal'?0x0a5a4a:0x3a1070;
    const mat=new T3.MeshLambertMaterial({color:col,emissive:em,flatShading:true});
    const up=k==='vcrystal'?10:0;
    for(let i=0;i<3;i++){const c=add(new T3.OctahedronGeometry(6+R()*4,0),mat,(i-1)*7,up+12+R()*6,(R()-.5)*6);c.scale.set(.6,1.9,.6);c.rotation.z=(i-1)*.35}
    if(k!=='ice'){const sp=new T3.Sprite(new T3.SpriteMaterial({map:hg3Shared(T3).soft,color:col,transparent:true,opacity:.35,depthWrite:false,blending:T3.AdditiveBlending}));sp.scale.set(40,40,1);sp.position.set(0,up+16,0);g.add(sp)}
    if(k==='vcrystal')g.userData.float=1}
  else if(k==='tomb'){add(new T3.BoxGeometry(14,18,4),lam('#8a92a0'),0,9,0);add(new T3.CylinderGeometry(7,7,4,10,1,false,0,Math.PI),lam('#8a92a0'),0,18,0).rotation.x=Math.PI/2;add(new T3.BoxGeometry(18,2,8),lam('#5a6270'),0,1,2)}
  else if(k==='pillar'){add(new T3.CylinderGeometry(6,7,26+R()*12,8),lam('#7c8696'),0,15,0);add(new T3.BoxGeometry(16,3,16),lam('#5a6270'),0,1.5,0)}
  else if(k==='spike'){for(let i=0;i<3;i++){const c=add(new T3.ConeGeometry(5+R()*3,20+R()*16,5),lam('#241628'),(i-1)*8,12,(R()-.5)*6);c.rotation.z=(i-1)*.25}}
  else if(k==='brazier'){add(new T3.CylinderGeometry(3,4,14,6),lam('#3a2a2a'),0,7,0);add(new T3.CylinderGeometry(9,6,6,8),lam('#4a3434'),0,17,0);
    const f=add(new T3.ConeGeometry(6,14,6),new T3.MeshBasicMaterial({color:0xff9a3a}),0,27,0);f.userData.flame=1;
    const sp=new T3.Sprite(new T3.SpriteMaterial({map:hg3Shared(T3).soft,color:0xff8a3a,transparent:true,opacity:.6,depthWrite:false,blending:T3.AdditiveBlending}));sp.scale.set(44,44,1);sp.position.set(0,26,0);g.add(sp)}
  else if(k==='orb'){const o=add(new T3.IcosahedronGeometry(6,1),new T3.MeshBasicMaterial({color:0xd8c8ff}),0,26,0);o.userData.orb=1;
    const sp=new T3.Sprite(new T3.SpriteMaterial({map:hg3Shared(T3).soft,color:0xb89cff,transparent:true,opacity:.5,depthWrite:false,blending:T3.AdditiveBlending}));sp.scale.set(34,34,1);sp.position.set(0,26,0);g.add(sp);g.userData.float=1}
  return g;
}

/* ---------- figures ---------- */
function td3Shadow(T3,w){const m=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:hg3Shared(T3).shadow,transparent:true,depthWrite:false,opacity:.8}));m.rotation.x=-Math.PI/2;m.scale.set(w,w*.75,1);m.position.y=.6;return m}
function td3Chest(T3,golden){
  const g=new T3.Group(),lam=c=>new T3.MeshLambertMaterial({color:new T3.Color(c),flatShading:true}),add=(geo,mat,x,y,z)=>{const me=new T3.Mesh(geo,mat);me.position.set(x||0,y||0,z||0);g.add(me);return me};
  add(new T3.BoxGeometry(22,13,14),lam('#8a5a2a'),0,6.5,0);
  add(new T3.BoxGeometry(23,6,15),lam('#9a6a32'),0,16,0);add(new T3.BoxGeometry(19,2.5,12),lam('#a8743a'),0,20,0);
  const gold=lam(golden?'#ffe27a':'#f6c85a');
  add(new T3.BoxGeometry(23,2.4,15),gold,0,3,0);add(new T3.BoxGeometry(4,8,15.4),gold,0,9,0);
  for(let i=0;i<5;i++){const c=add(new T3.CylinderGeometry(3.4,3.4,1.4,10),gold,12+(i%2)*1.2,1+i*1.5,7);c.rotation.z=.05*i}
  const gem=add(new T3.OctahedronGeometry(3,0),new T3.MeshBasicMaterial({color:golden?0xfff6c0:0x7ad8ff}),0,24,0);
  return {fig:g,ht:26,wd:26,gem,meshes:()=>11,update:(t)=>{gem.position.y=24+Math.sin(t*2.4)*2;gem.rotation.y=t*1.6},pose:()=>{},stateName:()=>'idle'};
}
function td3Tower(tw){
  const v=td3,T3=v.T3,sl=T.slots[tw.si];if(!sl)return null;
  const g=new T3.Group(),spin=new T3.Group();g.add(spin);
  const lam=c=>new T3.MeshLambertMaterial({color:new T3.Color(c),flatShading:true});
  const ped=new T3.Mesh(new T3.CylinderGeometry(18,21,6,16),lam('#4a4f66'));ped.position.y=3;g.add(ped);
  const rc=sl.kind==='bank'?'#ffd24a':RAR[sl.r].c;
  const rim=new T3.Mesh(new T3.TorusGeometry(19,1.8,6,24),new T3.MeshBasicMaterial({color:new T3.Color(rc)}));rim.rotation.x=Math.PI/2;rim.position.y=6.2;g.add(rim);
  let h;
  if(sl.kind==='bank')h=td3Chest(T3,sl.golden);
  else h=makeHero3D(T3,CH[sl.cid],!!sl.evo,sl.cid);
  spin.add(h.fig);spin.position.y=6;
  const F0={};let ht=h.ht,wd=h.wd;if(!ht){const box=new T3.Box3().setFromObject(h.fig),sz=new T3.Vector3();box.getSize(sz);ht=Math.max(2.2,sz.y);wd=Math.max(1.2,sz.x,sz.z)}
  const sc=sl.kind==='bank'?1.6:Math.min(62/(ht*TD3_COS),74/wd);F0.ht=ht;F0.wd=wd;h.fig.scale.setScalar(sc);
  let glow=null;if(sl.golden){glow=new T3.Sprite(new T3.SpriteMaterial({map:hg3Shared(T3).soft,color:0xffd24a,transparent:true,opacity:.45,depthWrite:false,blending:T3.AdditiveBlending}));glow.scale.set(70,40,1);glow.position.y=8;g.add(glow)}
  g.position.set(...td3W(tw.x,tw.y+12));
  const n=(h.meshes?h.meshes():0)+2+(glow?1:0);v.meshes+=n;
  const F={tw,g,spin,h,n,yaw:0,want:0,kick:0,glow,bank:sl.kind==='bank',sc,ht:F0.ht,wd:F0.wd};
  v.scene.add(g);return F;
}
function td3MonKey(e){return [e.kind,e.hue,e.boss||0,e.elite?1:0,e.shiny?1:0].join('|')}
function td3Mon(e){
  const v=td3,T3=v.T3,k=td3MonKey(e);
  const list=v.pool.get(k);let F=list&&list.pop();
  if(F){v.poolN--;F.e=e}
  else{
    const h=makeMonster3D(T3,e);const g=new T3.Group(),spin=new T3.Group();g.add(spin);spin.add(h.fig);
    const sh=td3Shadow(T3,1);g.add(sh);
    F={key:k,e,g,spin,h,sh,n:h.meshes()+1,yaw:0,flash:0,dead:0};v.meshes+=F.n;v.built++;
  }
  const sz=40*(e.size||1),s=Math.min(sz*.92/(F.h.ht*TD3_COS),sz*1.15/F.h.wd);
  F.s=s;F.sz=sz;F.h.fig.scale.setScalar(s);F.sh.scale.set(sz*.75*(e.flying?.7:1),sz*.55*(e.flying?.7:1),1);
  F.px=e.x;F.py=e.y;F.dead=0;F.flash=0;F.yaw=Math.PI/2;F.h.pose('idle',v.t);F.g.visible=true;F.spin.scale.setScalar(1);
  v.scene.add(F.g);return F;
}
function td3Free(F){
  const v=td3;v.scene.remove(F.g);
  if(v.poolN>=30){td3Dispose(F.g);v.meshes-=F.n;return}
  let list=v.pool.get(F.key);if(!list)v.pool.set(F.key,list=[]);list.push(F);v.poolN++;F.e=null;
}

/* ---------- each frame (tdFrame in tdui.js) ---------- */
function td3Active(){return !!(td3&&td3.map&&td3.T===T&&td3.canvas.isConnected)}
function td3Has(o){if(!td3Active())return false;if(o.si!=null){const F=td3.tw.get(o.id);return !!(F&&F.tw===o&&!F.bad)}return td3.en.has(o)}
function td3Frame(real){
  if(!S.set.td3d||td3Fail)return;
  if(!td3){if(!td3Busy&&T){td3Busy=1;setTimeout(td3Start,0)}return}
  try{
    const wrap=document.getElementById('tdwrap'),cv=document.getElementById('tdc');
    if(!wrap||!cv||!T)return;
    if(td3.canvas.parentNode!==wrap){wrap.insertBefore(td3.canvas,wrap.firstChild);td3.W=0}
    const v=td3;
    // a new match (or a new map): rebuild the map, drop the old figures
    if(v.T!==T||!v.map||v.mapKey!==T.m.key+'|'+T.mi){
      v.tw.forEach(F=>{v.scene.remove(F.g);td3Dispose(F.g);v.meshes-=F.n});v.tw.clear();
      v.en.forEach(F=>td3Free(F));v.en.clear();v.dying.forEach(F=>td3Free(F));v.dying=[];
      if(!v.map||v.mapKey!==T.m.key+'|'+T.mi)td3Map();v.T=T;v.lastHp=T.hp;p3Clear(v.p3);p3Clear(v.p3m);
    }
    const w=Math.max(1,cv.clientWidth),hh=Math.max(1,cv.clientHeight);
    if(w!==v.W||hh!==v.H){v.W=w;v.H=hh;v.renderer.setSize(w,hh,false);v.canvas.style.width=w+'px';v.canvas.style.height=hh+'px'}
    if(document.hidden)return;
    const live=!T.paused,dt=live?Math.min(.05,real)*(T.speed||1):0;v.t+=dt;v.frames++;const t=v.t;
    // towers
    const ids=new Set();
    for(const tw of T.towers){ids.add(tw.id);let F=v.tw.get(tw.id);
      if(!F&&v.tw.size<TD3_MAXH&&v.mk<2){try{F=td3Tower(tw);if(F){v.tw.set(tw.id,F);v.mk++}}catch(e){logErr(e,'3D map tower');v.tw.set(tw.id,{tw,g:new v.T3.Group(),n:0,bad:1});}}
      if(!F||F.bad)continue;
      const stun=tw.stun>T.t;
      F.yaw+=(F.want-F.yaw)*Math.min(1,dt*8);F.spin.rotation.y=F.yaw;F.kick=Math.max(0,F.kick-dt*4);
      F.spin.position.y=6+Math.sin(F.kick*Math.PI)*3;
      if(!stun)F.h.update(t,dt);
      if(F.glow)F.glow.material.opacity=.3+.2*Math.sin(t*3+tw.id);
    }
    for(const [id,F] of v.tw)if(!ids.has(id)){v.scene.remove(F.g);td3Dispose(F.g);v.meshes-=F.n;v.tw.delete(id)}
    // v6.1: the companion by the base (a spot clear of the road and the units)
    td3PetSync();
    // scenery under a placed unit (or the companion) steps aside
    const PF=v.pet&&v.pet.on?v.pet:null,sig=T.towers.map(x=>x.id).join(',')+(PF?'|'+PF.x+','+PF.y:'');
    if(sig!==v.twSig){v.twSig=sig;for(const p of v.props)p.g.visible=!T.towers.some(tw=>Math.hypot(tw.x-p.x,tw.y-p.y)<34)&&!(PF&&Math.hypot(PF.x-p.x,PF.y-p.y)<32)}
    // enemies
    const seen=new Set();
    for(const e of T.en){if(!e.alive||e.x<-60)continue;let F=v.en.get(e);
      if(!F){if(v.en.size>=TD3_MAXM||v.mk>=2||v.noMon)continue;try{F=td3Mon(e);v.en.set(e,F);v.mk++}catch(err){logErr(err,'3D map monster '+e.kind);v.noMon=1;continue}}
      seen.add(e);
      const dx=e.x-F.px,dy=e.y-F.py;if(dx*dx+dy*dy>.0004){F.want=Math.atan2(dx,dy/TD3_SIN)}F.px=e.x;F.py=e.y;
      if(F.want!=null){let d=F.want-F.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));F.yaw+=d*Math.min(1,dt*9)}
      F.spin.rotation.y=F.yaw;
      F.flash=Math.max(0,F.flash-dt*6);F.h.flash(F.flash);
      const fly=e.flying?20/TD3_COS:0;
      F.g.position.set(...td3W(e.x,e.y+F.sz*.36,fly+Math.sin(t*8+e.id)*(e.flying?2:0)));
      F.sh.position.y=.6-fly;
      if(!(e.stun>T.t))F.h.update(t,dt,0);
    }
    for(const [e,F] of v.en)if(!seen.has(e)){v.en.delete(e);if(!e.alive&&!(e.d>=tdPath(T.m).total)){F.dead=0;v.dying.push(F)}else td3Free(F)}
    for(let i=v.dying.length-1;i>=0;i--){const F=v.dying[i];F.dead=Math.min(1,F.dead+dt*3.2);F.h.update(t,dt,F.dead);F.spin.scale.setScalar(1-F.dead*.5);F.g.position.y-=dt*12;
      if(F.dead>=1){v.dying.splice(i,1);td3Free(F)}}
    v.mk=0;
    // the map's own motion
    const M=v.map;M.ring.rotation.z=t*1.2;M.swirl.rotation.z=-t*2;M.pglow.material.opacity=.45+.15*Math.sin(t*3);
    M.crys.rotation.y=t*.9;M.crys.position.y=48+Math.sin(t*1.8)*3;
    if(T.hp<v.lastHp)M.hit=1;v.lastHp=T.hp;M.hit=Math.max(0,(M.hit||0)-dt*2.5);
    M.crysM.emissive.setRGB(.1+M.hit*.8,.29*(1-M.hit),.63*(1-M.hit));M.bglow.material.color.setRGB(.48+M.hit*.5,.85*(1-M.hit*.6),1-M.hit*.6);
    for(const p of v.props){if(!p.g.visible)continue;if(p.g.userData.float)p.g.position.y=Math.sin(t*1.4+p.ph)*3;
      if(p.k==='brazier'||p.k==='orb')p.g.children.forEach(c=>{if(c.userData&&c.userData.flame)c.scale.set(1,1+Math.sin(t*9+p.ph)*.18,1);if(c.isSprite)c.material.opacity=.45+.15*Math.sin(t*7+p.ph)})}
    td3PetTick(t,dt);
    p3Update(v.p3,dt);// shots in flight (match time: they wait while paused)
    p3Update(v.p3m,dt);
    // render: half rate when slow, off when far too slow for long
    if(v.avg>TD3_SLOW&&(v.skip=(v.skip+1)%2))return;
    const s0=performance.now();v.renderer.render(v.scene,v.cam);const ms=performance.now()-s0;
    v.rendered++;v.ms+=ms;v.avg=v.avg?v.avg*.95+ms*.05:ms;
    if(v.rendered>40&&v.avg>TD3_SLOW*2.5){if(++v.slow>60){S.set.td3d=false;save();td3Stop();try{toast('The 3D map was running slowly on this device, so it is back in 2D. You can switch it on again in Settings.','info')}catch(e){}}}else v.slow=0;
  }catch(e){logErr(e,'3D map frame');td3GiveUp('frame',"The 3D map hit a problem, so it is back in 2D. Your progress is fine.")}
}
/* ---------- v6.1: the companion stands by the crystal base ----------
   Display: since v6.9 the companion helps in Defense (td.js tdPetNew); here it keeps watch and cheers its tricks (tdPetFx). It turns to the
   nearest monster, hops when the base is hit and cheers when a wave is cleared. Built once per match and pet. */
function td3PetSpot(){
  const P=tdPath(T.m),[bx,by]=P.end,sp=tdPos(P,58),near=TD_PW/2+18;
  for(const rad of [54,70,88,108])for(const deg of [60,120,30,150,90,0,180,330,210,270,300,240]){
    const a=deg*Math.PI/180,x=bx+Math.cos(a)*rad,y=by+16+Math.sin(a)*rad*.8;
    if(x<24||x>TDW-24||y<40||y>TDH-18)continue;
    if(P.segs.some(s=>segDist(x,y,s)<near))continue;
    if(T.towers.some(tw=>Math.hypot(tw.x-x,tw.y-y)<36)||Math.hypot(x-sp[0],y-sp[1])<60)continue;
    return [Math.round(x),Math.round(y)]}
  return null;
}
function td3PetSync(){
  const v=td3,A=typeof petActive==='function'?petActive():null,key=A&&!v.noPet?A.p.k:'';
  if(v.pet&&v.pet.key!==key){v.scene.remove(v.pet.g);td3Dispose(v.pet.g);v.meshes-=v.pet.n;v.pet=null;v.petSig=''}
  if(!v.pet&&key){try{const T3=v.T3,h=makePet3D(T3,A.p),g=new T3.Group(),spin=new T3.Group();g.add(spin);spin.add(h.fig);
      const sc=Math.min(34/(h.ht*TD3_COS),44/h.wd);h.fig.scale.setScalar(sc);const sh=td3Shadow(T3,26);g.add(sh);
      const n=h.meshes()+1;v.meshes+=n;v.pet={key,h,g,spin,sh,n,sc,yaw:0,want:0,x:0,y:0,on:false,hops:0,cheers:0};v.petSig='';v.scene.add(g)}
    catch(e){logErr(e,'3D map pet');v.noPet=1}}
  const F=v.pet;if(!F)return;
  const sig=key+'|'+v.mapKey+'|'+T.towers.map(x=>x.id+':'+Math.round(x.x)+','+Math.round(x.y)).join(',');
  if(sig!==v.petSig){v.petSig=sig;const s=td3PetSpot();F.on=!!s;F.g.visible=F.on;if(s){F.x=s[0];F.y=s[1];F.g.position.set(...td3W(s[0],s[1]))}}
}
function td3PetTick(t,dt){
  const v=td3,F=v.pet;if(!F||!F.on)return;
  let best=null,bd=Infinity;for(const e of T.en){if(!e.alive||e.x<-30)continue;const d=Math.hypot(e.x-F.x,e.y-F.y);if(d<bd){bd=d;best=e}}
  F.want=best?Math.atan2(best.x-F.x,(best.y-F.y)/TD3_SIN):0;
  let d=F.want-F.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));F.yaw+=d*Math.min(1,dt*6);F.spin.rotation.y=F.yaw;
  if(v.petPhase==='wave'&&(T.phase==='between'||T.phase==='won')){F.h.pose('cheer',t);F.cheers++}
  v.petPhase=T.phase;
  if(v.petHp!=null&&T.hp<v.petHp&&F.h.stateName()==='idle'){F.h.pose('hop',t);F.hops++}
  v.petHp=T.hp;
  F.h.update(t,dt);
}
/* match events (from tdDrain): attacks turn and kick the tower and fire a 3D shot, hits flash the monster.
   Returns true when a shot flies in 3D, so tdDrain skips the 2D shot line. */
function td3Ev(x){
  if(!td3Active())return false;
  try{
    if(x.k==='shot'||x.k==='cast'){const tw=T.towers.find(t=>t.id===x.tw),F=tw&&td3.tw.get(tw.id);if(!F||F.bad)return false;
      if(x.x!=null)F.want=Math.atan2(x.x-tw.x,(x.y-tw.y)/TD3_SIN);F.kick=1;if(!F.bank&&F.h.stateName()!=='attack')F.h.pose('attack',td3.t);
      if(x.k==='shot'&&x.x!=null)return td3Shot(tw,F,x)}
    else if(x.k==='hit'){let best=null,bd=9;for(const [e,F] of td3.en){const d=Math.abs(e.x-x.x)+Math.abs(e.y-x.y);if(d<bd){bd=d;best=F}}if(best)best.flash=1}
    else if(x.k==='bstun'){for(const [e,F] of td3.en)if(e.boss&&Math.hypot(e.x-x.x,e.y-x.y)<4)F.h.pose('attack',td3.t)}
  }catch(e){logErr(e,'3D map event')}
}
/* v5.9: a tower's shot as a real 3D arrow, orb, spark or bolt, from the hero's chest to the monster's middle */
function td3Shot(tw,F,x){
  const sl=T.slots[tw.si];if(!sl||sl.kind!=='hero')return false;
  const c=CH[sl.cid],kind=p3Kind(sl.role||(c&&c.role),'bolt'),col=c&&ELEM[c.el]?ELEM[c.el].c:RAR[sl.r].c;
  let best=null,bd=9;for(const [e,M] of td3.en){const d=Math.abs(e.x-x.x)+Math.abs(e.y-x.y);if(d<bd){bd=d;best=e}}
  const sz=best?40*(best.size||1):40,fly=best&&best.flying?20/TD3_COS:0;
  const a=td3W(tw.x,tw.y+12,6+(F.ht||2)*(F.sc||20)*.55),b=td3W(x.x,x.y+sz*.36,fly+sz*.42);
  const dist=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const size=kind==='arrow'?40:kind==='bolt'?32:kind==='orb'?(x.sp?24:19):20;
  return p3Fire(td3.p3,kind,a,b,size,Math.max(.07,Math.min(.22,dist/900)),{col,arc:kind==='arrow'?dist*.14:dist*.05,crit:false});
}
/* v7.3 "Crossfire": a monster's harmless shot at a unit (tdMsFire in tdui.js), from the monster's middle to the unit's chest, as a
   real 3D shot. Casters raise their cast pose (and leave out the model's own little orb). The unit flinches when it lands.
   They fly from their own small pool (td3.p3m, at most TDMS_MAX3 in flight), so the heroes' shots and their cap are untouched.
   Returns false when the monster has no 3D figure or the pool is full: the caller then flies it in 2D. */
function td3MonShot(e,tw,kind,col){
  if(!td3Active())return false;const v=td3,M=v.en.get(e),P=v.p3m;if(!M||!P)return false;
  const F=v.tw.get(tw.id),sz=M.sz||40,fly=e.flying?20/TD3_COS:0;
  const a=td3W(e.x,e.y+sz*.36,fly+sz*.5),b=td3W(tw.x,tw.y+12,F&&!F.bad?6+(F.ht||2)*(F.sc||20)*.5:30);
  const dist=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const size=kind==='glob'?17:kind==='bolt'?26:kind==='hex'?22:kind==='wisp'?20:16;
  const dur=Math.max(.2,Math.min(.55,dist/(kind==='bolt'?700:380)))*(kind==='wisp'?1.2:1);
  const ok=p3Fire(P,kind,a,b,size,dur,{col,mon:1,arc:kind==='glob'?dist*.3:kind==='bolt'?0:dist*.08,wob:kind==='wisp'?12:0,
    land:()=>{const G=td3&&td3.tw.get(tw.id);if(G&&!G.bad)G.kick=Math.max(G.kick,.35);else if(typeof tdFlinch==='function')tdFlinch(tw,tw.x-e.x,tw.y-e.y,col,kind)}});// v7.7: a unit drawn in 2D flinches in 2D
  if(ok&&kind!=='glob'){M.h.shotBy=()=>true;if(M.h.stateName()!=='attack')M.h.pose('attack',v.t)}
  return ok;
}
/* for tests */
function td3Stats(){if(!td3)return null;const v=td3;return {active:td3Active(),frames:v.frames,rendered:v.rendered,avgMs:v.rendered?+(v.ms/v.rendered).toFixed(2):0,meshes:v.meshes,
  map:v.map?v.map.key:'',props:v.props.length,propsShown:v.props.filter(p=>p.g.visible).length,towers:v.tw.size,en:v.en.size,dying:v.dying.length,pool:v.poolN,built:v.built,
  w:v.canvas.width,h:v.canvas.height,cw:v.W,ch:v.H,p3:p3Stats(v.p3),pm:p3Stats(v.p3m),poses:[...v.tw.values()].filter(F=>!F.bad).map(F=>F.h.stateName()),sizes:[...v.tw.values()].filter(F=>!F.bad).map(F=>[+(F.ht||0).toFixed(2),+(F.wd||0).toFixed(2),+(F.sc||0).toFixed(1)]),
  pet:v.pet?{k:v.pet.key,on:v.pet.on,x:v.pet.x,y:v.pet.y,meshes:v.pet.n,pose:v.pet.h.stateName(),hops:v.pet.hops,cheers:v.pet.cheers}:null}}
