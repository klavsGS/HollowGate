/* ===================== HERO MODELS v2 (v3.5 "Heroes Reborn") =====================
   Every hero's 3D model, rebuilt from scratch:
   - anime cel shading: a 3-tone toon ramp, a rim light in the hero's rarity colour and ink outlines
   - a painted face (eyes, brows, mouth, blush) drawn to a texture, with blinking
   - hairstyles made of tapered, curved locks that sway, with an anime "angel ring" shine
   - smooth bodies (lathe-turned torso, capsule limbs, elbows and knees), outfits per hero
   - detailed weapons (bevelled blades, bows, staves with crystals, shields...)
   - cloth capes that ripple, wings with layered feathers, tails, sigils and per-hero effects
   - Idle / Attack / Victory poses, by role
   Built in code from CH[i].art, the same parameters as the 2D portrait, so nothing is downloaded
   apart from three.js, and it works on the website, the Claude link and CrazyGames.
   makeHero3D() returns {fig, update(t,dt), pose(name), meshes} for any scene. */

const HG3={};// shared per three.js instance: toon ramp, soft sprite textures
function hg3Shared(T3){
  if(HG3.T===T3)return HG3;
  HG3.T=T3;
  const d=new Uint8Array([92,92,92,255, 120,120,120,255, 205,205,205,255, 255,255,255,255]);
  const g=new T3.DataTexture(d,4,1,T3.RGBAFormat);g.minFilter=g.magFilter=T3.NearestFilter;g.generateMipmaps=false;g.needsUpdate=true;HG3.ramp=g;
  const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);return t};
  HG3.soft=cv(64,64,(x,w)=>{const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64)});
  HG3.star=cv(64,64,(x)=>{x.translate(32,32);x.fillStyle='#fff';for(let i=0;i<2;i++){x.beginPath();x.moveTo(0,-30);x.quadraticCurveTo(3,-3,30,0);x.quadraticCurveTo(3,3,0,30);x.quadraticCurveTo(-3,3,-30,0);x.quadraticCurveTo(-3,-3,0,-30);x.fill();x.rotate(Math.PI/4);x.scale(.55,.55)}
    const gr=x.createRadialGradient(0,0,0,0,0,10);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(-12,-12,24,24)});
  HG3.ring=cv(64,64,(x)=>{x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=4;x.beginPath();x.arc(32,32,24,0,Math.PI*2);x.stroke();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(24,24,5,0,Math.PI*2);x.fill()});
  HG3.leaf=cv(64,64,(x)=>{x.fillStyle='#fff';x.beginPath();x.moveTo(8,56);x.quadraticCurveTo(10,10,56,8);x.quadraticCurveTo(54,54,8,56);x.fill()});
  HG3.shadow=cv(64,64,(x)=>{const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(.6,'rgba(0,0,0,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64)});
  HG3.rune=cv(256,64,(x)=>{x.strokeStyle='#fff';x.lineWidth=3;x.lineCap='round';for(let i=0;i<8;i++){const cx=16+i*32;x.beginPath();const k=i%4;
    if(k===0){x.moveTo(cx,10);x.lineTo(cx,54);x.moveTo(cx-10,22);x.lineTo(cx+10,42)}else if(k===1){x.arc(cx,32,14,0,Math.PI*1.6);x.moveTo(cx,18);x.lineTo(cx,46)}else if(k===2){x.moveTo(cx-12,50);x.lineTo(cx,12);x.lineTo(cx+12,50);x.moveTo(cx-7,36);x.lineTo(cx+7,36)}else{x.moveTo(cx-12,14);x.lineTo(cx+12,50);x.moveTo(cx+12,14);x.lineTo(cx-12,50);x.moveTo(cx-12,32);x.lineTo(cx+12,32)}x.stroke()}});
  HG3.rune.wrapS=T3.RepeatWrapping;
  return HG3;
}

/* tapered, optionally flattened tube along a curve: hair locks, horns, tails, bow limbs.
   ref is the "outward" direction used to orient the flat side. */
function hg3Strand(T3,pts,r0,r1,o){
  o=o||{};const segs=o.segs||10,rs=o.rs||6,flat=o.flat==null?1:o.flat,pw=o.pw==null?1.3:o.pw;
  const curve=new T3.CatmullRomCurve3(pts,false,'centripetal');
  const ref=(o.ref||new T3.Vector3(0,0,1)).clone().normalize();
  const pos=[],nor=[],uv=[],idx=[];
  const T=new T3.Vector3(),N=new T3.Vector3(),B=new T3.Vector3(),P=new T3.Vector3(),n=new T3.Vector3();
  for(let i=0;i<=segs;i++){const t=i/segs;curve.getPointAt(t,P);curve.getTangentAt(t,T);
    B.crossVectors(T,ref);if(B.lengthSq()<1e-6)B.set(1,0,0);B.normalize();N.crossVectors(B,T).normalize();
    const rad=Math.max(.002,r0+(r1-r0)*Math.pow(t,pw))*(o.bulge?1+Math.sin(t*Math.PI)*o.bulge:1);
    for(let j=0;j<=rs;j++){const a=j/rs*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
      // wide along B, thin along N (flat < 1)
      pos.push(P.x+rad*(B.x*ca+N.x*sa*flat),P.y+rad*(B.y*ca+N.y*sa*flat),P.z+rad*(B.z*ca+N.z*sa*flat));
      n.set(B.x*ca*flat+N.x*sa,B.y*ca*flat+N.y*sa,B.z*ca*flat+N.z*sa).normalize();nor.push(n.x,n.y,n.z);uv.push(j/rs,t)}}
  for(let i=0;i<segs;i++)for(let j=0;j<rs;j++){const a=i*(rs+1)+j,b=a+rs+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T3.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setIndex(idx);
  return g;
}

/* the painted face: eyes, brows, mouth and blush, as in the 2D portrait. open=false draws closed eyes (blink). */
function hg3Face(E,open,sk){
  const W=512,H=352,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const EC=E.ec||'#38c',ey=E.ey||'normal',mo=E.mo||'smile',INKC='#1d1626';
  const sharp=ey==='sharp',glow=ey==='glow',cool=ey==='cool';
  const eyeY=178,gap=74;
  const blush=(cx)=>{const g=x.createRadialGradient(cx,236,0,cx,236,34);g.addColorStop(0,'rgba(255,120,150,.42)');g.addColorStop(1,'rgba(255,120,150,0)');x.fillStyle=g;x.fillRect(cx-40,200,80,72)};
  if(!has0(E.hd,'mask')&&!has0(E.hd,'plaguemask')){blush(256-gap-14);blush(256+gap+14)}
  const brow=(cx,flip)=>{x.strokeStyle=dk(E.hc||'#553',.25);x.lineWidth=7;x.lineCap='round';x.beginPath();
    if(sharp){x.moveTo(cx-28*flip,eyeY-56);x.quadraticCurveTo(cx,eyeY-70,cx+30*flip,eyeY-78)}else{x.moveTo(cx-26*flip,eyeY-62);x.quadraticCurveTo(cx,eyeY-76,cx+28*flip,eyeY-66)}x.stroke()};
  const closed=(cx,flip)=>{x.strokeStyle=INKC;x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(cx-34,eyeY+4);x.quadraticCurveTo(cx,eyeY+22,cx+34,eyeY+4);x.stroke();
    x.lineWidth=5;x.beginPath();x.moveTo(cx+30*flip,eyeY+8);x.lineTo(cx+44*flip,eyeY-2);x.stroke()};
  const happy=(cx)=>{x.strokeStyle=INKC;x.lineWidth=10;x.lineCap='round';x.beginPath();x.moveTo(cx-34,eyeY+10);x.quadraticCurveTo(cx,eyeY-34,cx+34,eyeY+10);x.stroke()};
  const eye=(cx,flip,sc)=>{sc=sc||1;const rx=40*sc,ry=(sharp?36:50)*sc;
    x.save();
    if(glow){x.shadowColor=EC;x.shadowBlur=26;const g=x.createRadialGradient(cx,eyeY+6,2,cx,eyeY,ry);g.addColorStop(0,'#ffffff');g.addColorStop(.42,lt(EC,.25));g.addColorStop(1,dk(EC,.35));x.fillStyle=g;x.beginPath();x.ellipse(cx,eyeY,rx,ry,0,0,Math.PI*2);x.fill();x.shadowBlur=0}
    else{x.fillStyle='#ffffff';x.beginPath();x.ellipse(cx,eyeY,rx,ry,0,0,Math.PI*2);x.fill();
      x.save();x.beginPath();x.ellipse(cx,eyeY,rx,ry,0,0,Math.PI*2);x.clip();
      const ix=(sharp?29:33)*sc,iy=(sharp?38:44)*sc,g=x.createLinearGradient(0,eyeY-iy,0,eyeY+iy);g.addColorStop(0,dk(EC,.55));g.addColorStop(.55,EC);g.addColorStop(1,lt(EC,.5));
      x.fillStyle=g;x.beginPath();x.ellipse(cx,eyeY+7*sc,ix,iy,0,0,Math.PI*2);x.fill();x.strokeStyle=dk(EC,.7);x.lineWidth=4;x.stroke();
      x.fillStyle=dk(EC,.82);x.beginPath();x.ellipse(cx,eyeY+11*sc,(sharp?9:15)*sc,(sharp?20:24)*sc,0,0,Math.PI*2);x.fill();
      x.restore()}
    x.fillStyle='#ffffff';x.beginPath();x.ellipse(cx+13*sc,eyeY-17*sc,(glow?10:14)*sc,(glow?10:16)*sc,-.4,0,Math.PI*2);x.fill();
    x.globalAlpha=.85;x.beginPath();x.arc(cx-12*sc,eyeY+20*sc,7*sc,0,Math.PI*2);x.fill();x.globalAlpha=1;
    if(cool){x.fillStyle=sk;x.beginPath();x.moveTo(cx-rx-6,eyeY-ry-8);x.lineTo(cx+rx+6,eyeY-ry-8);x.lineTo(cx+rx+6,eyeY-14);x.quadraticCurveTo(cx,eyeY-24,cx-rx-6,eyeY-14);x.closePath();x.fill()}
    // upper lash with a flick at the outer corner
    const top=cool?eyeY-18:eyeY-ry+10;x.fillStyle=INKC;x.beginPath();
    if(sharp){x.moveTo(cx-46*flip,eyeY-14);x.quadraticCurveTo(cx,eyeY-58,cx+50*flip,eyeY-44);x.lineTo(cx+54*flip,eyeY-30);x.quadraticCurveTo(cx,eyeY-42,cx-44*flip,eyeY-4)}
    else{x.moveTo(cx-48*flip,top);x.quadraticCurveTo(cx,top-36,cx+50*flip,top-2);x.lineTo(cx+54*flip,top+12);x.quadraticCurveTo(cx,top-22,cx-46*flip,top+12)}
    x.closePath();x.fill();
    x.beginPath();x.moveTo(cx+46*flip,(sharp?eyeY-38:top));x.lineTo(cx+66*flip,(sharp?eyeY-52:top-12));x.lineTo(cx+54*flip,(sharp?eyeY-28:top+10));x.closePath();x.fill();
    x.globalAlpha=.5;x.strokeStyle=INKC;x.lineWidth=4;x.beginPath();x.moveTo(cx-24,eyeY+ry-2);x.quadraticCurveTo(cx,eyeY+ry+7,cx+24,eyeY+ry-4);x.stroke();x.globalAlpha=1;
    x.restore()};
  const hideEyes=has0(E.hd,'visor')||has0(E.hd,'plaguemask');
  if(!hideEyes){
    if(ey==='cyclops'){if(open)eye(256,1,1.45);else closed(256,1)}
    else if(ey==='happy'){happy(256-gap);happy(256+gap)}
    else for(const f of [-1,1]){const cx=256+f*gap;if(open)eye(cx,f);else closed(cx,f)}
    if(ey!=='cyclops'){brow(256-gap,-1);brow(256+gap,1)}
  }
  // nose: a soft shade
  x.fillStyle='rgba(160,80,70,.28)';x.beginPath();x.ellipse(256,236,5,4,0,0,Math.PI*2);x.fill();
  if(!has0(E.hd,'mask')&&!has0(E.hd,'plaguemask')){
    const my=276;x.strokeStyle='#6a2232';x.lineWidth=6;x.lineCap='round';x.lineJoin='round';
    if(mo==='smile'||mo==='fang'){x.beginPath();x.moveTo(234,my-4);x.quadraticCurveTo(256,my+14,278,my-4);x.stroke();
      if(mo==='fang'){x.fillStyle='#ffffff';x.beginPath();x.moveTo(266,my+2);x.lineTo(272,my+14);x.lineTo(276,my);x.closePath();x.fill()}}
    else if(mo==='grin'){x.fillStyle='#7a2236';x.beginPath();x.moveTo(230,my-8);x.quadraticCurveTo(256,my-2,282,my-8);x.quadraticCurveTo(278,my+26,256,my+26);x.quadraticCurveTo(234,my+26,230,my-8);x.fill();
      x.fillStyle='#ffffff';x.beginPath();x.moveTo(234,my-6);x.quadraticCurveTo(256,my,278,my-6);x.lineTo(276,my+2);x.quadraticCurveTo(256,my+6,236,my+2);x.fill();
      x.fillStyle='#ff8aa0';x.beginPath();x.ellipse(256,my+19,13,6,0,0,Math.PI*2);x.fill()}
    else if(mo==='smirk'){x.beginPath();x.moveTo(240,my+4);x.quadraticCurveTo(262,my+10,280,my-8);x.stroke()}
    else if(mo==='neutral'||mo==='tusks'){x.beginPath();x.moveTo(242,my+2);x.lineTo(270,my+2);x.stroke()}
  }
  return cv;
}
function has0(a,k){return !!a&&a.includes(k)}

function makeHero3D(T3,c,evo,seedN){
  const SH=hg3Shared(T3);
  const r=c.r,base=c.art,E=evo?Object.assign({},base,c.evoArt||{}):base;
  const hd=(E.hd||[]).slice(),bk=(E.bk||[]).slice(),fx=(E.fx||[]).slice(),w=(E.w||[]).slice();
  let Mc=E.m||'#556',Ac=E.a||'#fc6';
  if(evo){Ac=mix(Ac,'#ffd66b',.35);Mc=mix(Mc,dk(Ac,.2),.12);if(!fx.includes('sparkle'))fx.push('sparkle');
    if(!['wings','batwings','dragonwings','flamewings','ninetails','gate'].some(k=>bk.includes(k)))bk.push('energywings');
    if(!['crown','helm','wingedhelm','witch','halo','hood','visor'].some(k=>hd.includes(k)))hd.push('crest')}
  const SK=E.sk||'#f4cfa8',HC=E.hc||'#553',EC=E.ec||'#38c',RC=RAR[r].c,EL=(ELEM[c.el]||{c:'#fff'}).c,METAL='#c9d2ea',GOLD='#f6c85a',DARK='#2a2236',WOOD='#7a4a24';
  const role=c.role||'striker';
  let seed=(seedN+1)*7919;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const has=(a,k)=>a.includes(k);
  const V3=(x,y,z)=>new T3.Vector3(x,y,z);

  /* ---- materials ---- */
  const rimCol=new T3.Color(lt(RC,.15));
  const rimHook=sh=>{sh.uniforms.rimC={value:rimCol};
    sh.fragmentShader='uniform vec3 rimC;\n'+sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n{float rimF=1.0-max(dot(normal,normalize(vViewPosition)),0.0);gl_FragColor.rgb+=rimC*smoothstep(0.62,1.0,rimF)*0.38;}')};
  const mats={};
  const toon=(col,o)=>{const k='t'+col+JSON.stringify(o||0);if(mats[k])return mats[k];
    const m=new T3.MeshToonMaterial(Object.assign({color:new T3.Color(col),gradientMap:SH.ramp},o||{}));m.onBeforeCompile=rimHook;return mats[k]=m};
  const glow=(col,op,map)=>new T3.MeshBasicMaterial({color:new T3.Color(col),transparent:true,opacity:op==null?.85:op,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide,map:map||null});
  const inkMats={};
  const inkMat=(col,th)=>{const k=col+'|'+th;return inkMats[k]||(inkMats[k]=new T3.ShaderMaterial({uniforms:{c:{value:new T3.Color(col)},th:{value:th}},
    vertexShader:'uniform float th;void main(){vec3 p=position+normalize(normal)*th;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',
    fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.0);}',side:T3.BackSide}))};
  let meshes=0;
  const INKC='#1d1626';
  const add=(parent,geo,mat,x,y,z,o)=>{const m=new T3.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);
    if(o){if(o.s!=null)Array.isArray(o.s)?m.scale.set(o.s[0],o.s[1],o.s[2]):m.scale.setScalar(o.s);if(o.r)m.rotation.set(o.r[0]||0,o.r[1]||0,o.r[2]||0);
      if(o.ink){const col=o.inkc||INKC;const ol=new T3.Mesh(geo,inkMat(col,o.ink===true?.018:o.ink));m.add(ol);meshes++}}
    parent.add(m);meshes++;return m};
  const G=(p,x,y,z)=>{const g=new T3.Group();if(p)p.add(g);g.position.set(x||0,y||0,z||0);return g};
  const sph=(rad,ws,hs,ps,pl,ts,tl)=>new T3.SphereGeometry(rad,ws||20,hs||14,ps,pl,ts,tl);
  const cyl=(rt,rb,h,s,open,ts,tl)=>new T3.CylinderGeometry(rt,rb,h,s||16,1,!!open,ts,tl);
  const cone=(rad,h,s)=>new T3.ConeGeometry(rad,h,s||10);
  const box=(x,y,z)=>new T3.BoxGeometry(x,y,z);
  const tor=(R,t,rs,ts,arc)=>new T3.TorusGeometry(R,t,rs||8,ts||24,arc);
  const lathe=(pts,seg,ps,pl)=>new T3.LatheGeometry(pts.map(p=>new T3.Vector2(p[0],p[1])),seg||22,ps,pl);
  const capsule=(r0,r1,len,seg)=>{// along -y from 0 to -len, rounded ends
    const prof=[],n=5;for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;prof.push([Math.sin(a)*r1,-len-Math.cos(a)*r1*.9])}
    for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;prof.push([Math.cos(a)*r0,Math.sin(a)*r0*.9])}
    return lathe(prof,seg||12)};
  const extrude=(shape,depth,bev)=>{const g=new T3.ExtrudeGeometry(shape,{depth:depth,bevelEnabled:bev!==0,bevelThickness:bev||.015,bevelSize:bev||.015,bevelSegments:2,curveSegments:10,steps:1});g.translate(0,0,-depth/2);g.computeVertexNormals();return g};
  const strand=(pts,r0,r1,o)=>hg3Strand(T3,pts,r0,r1,o);

  const fig=new T3.Group();
  const anim={sway:[],wave:[],spin:[],pulse:[],bob:[]};

  /* ================= LEGS ================= */
  const robeLong=E.o==='robe',dress=E.o==='dress',plate=E.o==='plate';
  const PLATE=mix(Mc,METAL,.32);
  const legCol=plate?dk(PLATE,.1):E.o==='gi'?dk(Mc,.2):dk(Mc,.38),bootCol=plate?dk(PLATE,.3):dk(Mc,.6);
  const legs=[];
  for(const sx of [-1,1]){const hip=G(fig,sx*.17,.86,0);
    add(hip,capsule(.15,.13,.4,12),toon(legCol),0,0,0,{ink:.016});
    const knee=G(hip,0,-.42,0);
    add(knee,capsule(.13,.12,.3,12),toon(legCol),0,0,0,{ink:.016});
    // boot: shaft + toe
    const boot=G(knee,0,-.3,0);
    add(boot,lathe([[0,-.1],[.15,-.1],[.155,0],[.145,.12],[.15,.16],[0,.16]],14),toon(bootCol),0,-.04,0,{ink:.016});
    add(boot,sph(.14,14,10),toon(bootCol),0,-.07,.09,{s:[1,.62,1.35],ink:.016});
    add(boot,tor(.15,.02,6,18),toon(plate?GOLD:dk(Ac,.1)),0,.1,0,{r:[Math.PI/2,0,0]});
    legs.push({hip,knee})}
  // pelvis
  add(fig,lathe([[0,-.17],[.24,-.15],[.33,-.05],[.34,.04],[0,.04]],20),toon(legCol),0,.92,0,{s:[1,1,.8],ink:.016});

  /* ================= TORSO ================= */
  const body=G(fig,0,.95,0);
  const torsoCol=plate?PLATE:E.o==='gi'?lt(Mc,.12):Mc;
  const torsoPts=[[0,0],[.33,0],[.35,.07],[.33,.2],[.36,.35],[.42,.5],[.41,.58],[.32,.66],[.16,.71],[0,.72]];
  add(body,lathe(torsoPts,24),toon(torsoCol),0,0,0,{s:[1,1,.78],ink:.018});
  const trim=(y,rad,col,t,sz)=>add(body,tor(rad,t||.025,6,28),toon(col),0,y,0,{r:[Math.PI/2,0,0],s:[1,sz||.78,1]});
  // belt + buckle (most outfits)
  if(E.o!=='dress'){trim(.04,.345,dk(Ac,.15),.045);add(body,box(.14,.12,.05),toon(GOLD),0,.04,.29,{ink:.012})}
  // skirts / robes / coats
  const hemWave=(geo,yCut,amp,n)=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<yCut){const a=Math.atan2(p.getZ(i),p.getX(i));p.setY(i,y+Math.sin(a*n)*amp*Math.min(1,(yCut-y)/.15))}}geo.computeVertexNormals();return geo};
  if(E.o==='tunic'){add(body,hemWave(lathe([[.35,.02],[.4,-.1],[.47,-.36],[.48,-.4]],24),-.3,.025,8),toon(Mc,{side:T3.DoubleSide}),0,0,0,{s:[1,1,.82]});trim(-.39,.47,Ac,.03,.82);
    add(body,cone(.12,.2,3),toon(Ac),0,.6,.25,{r:[Math.PI,0,0],s:[1,1,.3]})}
  if(E.o==='gi'){add(body,box(.09,.5,.03),toon(dk(Mc,.15)),.06,.38,.3,{r:[0,0,.42]});add(body,box(.09,.5,.03),toon(lt(Mc,.3)),-.06,.38,.31,{r:[0,0,-.42]});
    add(body,hemWave(lathe([[.35,.02],[.42,-.12],[.47,-.32]],24),-.25,.02,6),toon(lt(Mc,.12),{side:T3.DoubleSide}),0,0,0,{s:[1,1,.82]});
    for(const sx of [-1,1])add(body,box(.07,.28,.03),toon(dk(Ac,.15)),.1+sx*.04,-.12,.29,{r:[0,0,sx*.25]})}
  if(robeLong){const g=hemWave(lathe([[.35,.03],[.42,-.2],[.56,-.55],[.7,-.82],[.74,-.9]],28),-.7,.03,9);add(body,g,toon(Mc,{side:T3.DoubleSide}),0,0,0,{s:[1,1,.85],ink:.016});
    trim(-.88,.73,Ac,.035,.85);add(body,box(.16,1.0,.02),toon(Ac),0,-.38,.47,{r:[-.42,0,0]});
    add(body,box(.18,.7,.02),toon(Ac),0,.3,.31,{r:[.02,0,0]})}
  if(dress){const g=hemWave(lathe([[.33,.03],[.4,-.08],[.6,-.4],[.78,-.62],[.8,-.66]],30),-.52,.04,12);add(body,g,toon(Mc,{side:T3.DoubleSide}),0,0,0,{s:[1,1,.9],ink:.016});
    const g2=hemWave(lathe([[.5,-.36],[.7,-.58],[.86,-.72]],30),-.62,.035,14);add(body,g2,toon(lt(Ac,.35),{side:T3.DoubleSide}),0,0,0,{s:[1,1,.9]});
    trim(.04,.34,Ac,.05);add(body,sph(.11,12,8),toon(Ac),0,.06,-.3,{s:[1.6,1,.6],ink:.012});
    add(body,cone(.16,.26,3),toon(lt(Mc,.25)),0,.58,.25,{r:[Math.PI,0,0],s:[1,1,.25]})}
  if(E.o==='coat'){const g=hemWave(lathe([[.38,.62],[.42,.3],[.44,0],[.52,-.35],[.6,-.68]],26,Math.PI*.62,Math.PI*1.76),-.5,.025,7);
    add(body,g,toon(dk(Mc,.12),{side:T3.DoubleSide}),0,0,0,{s:[1,1,.86],ink:.016});
    add(body,lathe([[.3,.62],[.4,.68],[.44,.8]],20,Math.PI*.7,Math.PI*1.6),toon(dk(Mc,.2),{side:T3.DoubleSide}),0,0,0,{s:[1,1,.8]});// collar
    for(let i=0;i<3;i++)add(body,sph(.03,8,6),toon(GOLD),.0,.15+i*.14,.3);
    for(const sx of [-1,1])add(body,box(.08,.5,.02),toon(Ac),sx*.12,.32,.3,{r:[0,0,-sx*.18]})}
  if(E.o==='armor'||plate){
    add(body,lathe([[.3,.18],[.37,.25],[.445,.42],[.445,.53],[.37,.63],[.2,.69]],22,Math.PI*.15,Math.PI*.7),toon(plate?lt(PLATE,.12):mix(METAL,Mc,.45),{side:T3.DoubleSide}),0,0,.02,{s:[1,1,.82]});
    add(body,box(.04,.4,.03),toon(Ac),0,.42,.36,{r:[.2,0,0]});
    for(let i=0;i<4;i++){const a=-.9+i*.6;add(body,box(.2,.24,.04),toon(plate?dk(PLATE,.08):dk(Mc,.15)),Math.sin(a)*.4,-.14,Math.cos(a)*.33,{r:[.2,a,0],ink:.012})}
    trim(.68,.19,plate?GOLD:Ac,.05)}
  // neck
  add(fig,cyl(.12,.14,.26,12),toon(SK),0,1.74,0);

  /* ================= ARMS ================= */
  const sleeveCol=plate?PLATE:E.o==='coat'?dk(Mc,.12):E.o==='gi'?lt(Mc,.12):Mc;
  const arms=[];
  for(const sx of [-1,1]){
    const sh=G(fig,sx*.42,1.52,0);
    add(sh,sph(.16,14,10),toon(sleeveCol),0,0,0,{ink:.016});
    if(E.o==='armor'||plate){add(sh,sph(.24,16,10,0,Math.PI*2,0,Math.PI*.55),toon(plate?lt(PLATE,.1):Ac,{side:T3.DoubleSide}),sx*.03,.04,0,{s:[1,.8,1],ink:.016});add(sh,tor(.23,.022,6,20),toon(plate?GOLD:lt(Ac,.3)),sx*.03,-.03,0,{r:[Math.PI/2,0,0]})}
    if(dress)add(sh,sph(.2,14,10),toon(lt(Mc,.1)),sx*.02,0,0,{s:[1,.85,1],ink:.016});
    const up=G(sh);add(up,capsule(.13,.115,.32,12),toon(sleeveCol),0,0,0,{ink:.016});
    const el=G(up,0,-.34,0);
    const wide=robeLong||E.o==='coat';
    add(el,capsule(.11,.1,.28,12),toon(sleeveCol),0,0,0,{ink:.016});
    if(wide)add(el,lathe([[.1,0],[.16,-.2],[.22,-.32]],14),toon(sleeveCol,{side:T3.DoubleSide}),0,0,0);
    add(el,tor(.11,.025,6,16),toon(plate?GOLD:Ac),0,-.25,0,{r:[Math.PI/2,0,0]});
    const hand=G(el,0,-.36,.02);
    add(hand,sph(.1,12,10),toon(plate?PLATE:SK),0,0,0,{s:[1,1.08,.9],ink:.014});
    add(hand,sph(.04,8,6),toon(plate?PLATE:SK),-sx*.07,.03,.05,{s:[1,1.5,1]});
    // the grip undoes the resting elbow bend, so weapons stand upright beside the hero and follow every pose
    const grip=G(hand,sx*.05,0,.03);grip.rotation.x=.95;
    arms.push({sh,up,el,hand,grip,sx})}
  const Lh=arms[0].grip,Rh=arms[1].grip;// arms[1] is the right side of the screen (the hero's left hand)

  /* ================= WEAPONS ================= */
  const metal=toon(METAL),wood=toon(WOOD),gold=toon(GOLD),acc=toon(Ac);
  const gem=(p,col,rad,x,y,z)=>{const m=add(p,new T3.OctahedronGeometry(rad,0),toon(col,{emissive:new T3.Color(col),emissiveIntensity:.45}),x,y,z);add(m,sph(rad*2.4,10,8),glow(col,.18),0,0,0);anim.spin.push({o:m,s:1.2});return m};
  const bladeShape=(len,wd,curve,tipL)=>{const s=new T3.Shape();const t=tipL||wd*1.6;s.moveTo(-wd/2,0);s.lineTo(-wd/2+curve*.3,len-t);s.quadraticCurveTo(-wd/2+curve,len-t*.4,curve*1.2,len);s.lineTo(wd/2+curve,len-t);s.lineTo(wd/2,0);s.closePath();return s};
  const sword=(p,len,wd,o)=>{o=o||{};const g=G(p);
    add(g,cyl(.035,.04,.26,8),toon(o.grip||'#3a2a2a'),0,0,0);for(let i=0;i<3;i++)add(g,tor(.042,.01,4,10),toon(dk(Ac,.2)),0,-.08+i*.08,0,{r:[Math.PI/2,0,0]});
    add(g,sph(.05,10,8),gold,0,-.16,0);
    if(o.tsuba)add(g,cyl(.11,.11,.025,16),toon(GOLD),0,.14,0);
    else{add(g,box(wd*2.6,.06,.08),gold,0,.14,0,{ink:.01});add(g,sph(.045,8,6),gold,wd*1.3,.14,0);add(g,sph(.045,8,6),gold,-wd*1.3,.14,0)}
    const bm=toon(o.col||'#e4ebff',o.col?{emissive:new T3.Color(o.col),emissiveIntensity:.3}:undefined);
    add(g,extrude(bladeShape(len,wd,o.curve||0),.018,.012),bm,0,.17,0,{ink:.01});
    if(o.fuller)add(g,box(wd*.25,len*.7,.045),toon(dk(METAL,.25)),0,.17+len*.4,0);
    return g};
  const shaft=(p,len,col)=>{const g=G(p);add(g,cyl(.035,.04,len,8),toon(col||WOOD),0,len/2-.3,0,{ink:.01});return g};
  const floatOrb=(p,col,rad,x,y,z)=>{const o=G(p,x||0,y==null?.36:y,z==null?.12:z);add(o,sph(rad,18,14),toon(col,{emissive:new T3.Color(col),emissiveIntensity:.6}),0,0,0);
    add(o,sph(rad*1.9,14,10),glow(col,.2),0,0,0);const ring=add(o,tor(rad*1.6,.012,4,30),glow(lt(col,.3),.7),0,0,0,{r:[1.2,0,.3]});anim.spin.push({o:ring,s:1.5,ax:'z'});anim.bob.push({o,a:.04,s:2.2,y:o.position.y});return o};
  const weaponOf=(k,p)=>{let g;
    switch(k){
      case 'sword':g=sword(p,1.05,.13);break;
      case 'greatsword':g=sword(p,1.5,.21,{fuller:1});break;
      case 'katana':g=sword(p,1.25,.085,{curve:.09,tsuba:1,col:'#eef6ff',grip:'#26202e'});break;
      case 'dagger':g=sword(p,.55,.1);break;
      case 'axe':{g=shaft(p,1.15);const s=new T3.Shape();s.moveTo(0,-.14);s.quadraticCurveTo(.2,-.2,.34,-.26);s.quadraticCurveTo(.26,0,.34,.26);s.quadraticCurveTo(.2,.2,0,.14);s.closePath();
        add(g,extrude(s,.03,.012),metal,.03,.6,0,{ink:.01});add(g,cone(.05,.16,4),metal,-.1,.6,0,{r:[0,0,Math.PI/2]});break}
      case 'hammer':g=shaft(p,1.15);add(g,cyl(.15,.15,.42,14),metal,0,.66,0,{r:[0,0,Math.PI/2],ink:.012});for(const sx of [-1,1])add(g,tor(.155,.025,6,16),gold,sx*.16,.66,0,{r:[0,Math.PI/2,0]});add(g,cone(.05,.14,6),metal,0,.86,0);break;
      case 'pickaxe':g=shaft(p,1.05);add(g,strand([V3(-.38,.5,0),V3(-.18,.64,0),V3(0,.68,0),V3(.18,.64,0),V3(.38,.5,0)],.05,.012,{segs:12,rs:6,pw:1}),metal,0,0,0);break;
      case 'wrench':g=shaft(p,.8,METAL);add(g,tor(.11,.04,6,12,Math.PI*1.5),metal,0,.46,0,{r:[0,0,-.8]});break;
      case 'spear':{g=shaft(p,1.75);const s=new T3.Shape();s.moveTo(0,0);s.quadraticCurveTo(.1,.12,0,.38);s.quadraticCurveTo(-.1,.12,0,0);add(g,extrude(s,.02,.012),metal,0,1.42,0,{ink:.01});
        add(g,box(.2,.04,.05),gold,0,1.42,0);add(g,cone(.06,.2,6),acc,0,1.3,0,{r:[Math.PI,0,0]});break}
      case 'trident':{g=shaft(p,1.75);add(g,box(.34,.05,.05),gold,0,1.42,0,{ink:.01});add(g,cone(.045,.3,6),metal,0,1.6,0,{ink:.008});
        for(const sx of [-1,1]){add(g,cyl(.022,.022,.12,6),metal,sx*.16,1.5,0);add(g,cone(.035,.2,6),metal,sx*.16,1.65,0,{ink:.008})}gem(g,Ac,.06,0,1.36,.03);break}
      case 'scythe':{g=shaft(p,1.65,'#3a2e3e');const s=new T3.Shape();s.moveTo(0,0);s.quadraticCurveTo(-.4,.2,-.82,-.12);s.quadraticCurveTo(-.42,.04,0,-.1);s.closePath();
        add(g,extrude(s,.02,.012),toon(METAL,{emissive:new T3.Color(EC),emissiveIntensity:.22}),0,1.3,0,{ink:.01});add(g,tor(.06,.02,6,12),gold,0,1.28,0,{r:[Math.PI/2,0,0]});break}
      case 'staff':{g=shaft(p,1.6);for(let i=0;i<3;i++)add(g,strand([V3(0,1.12,0),V3(Math.cos(i*2.1)*.12,1.28,Math.sin(i*2.1)*.12),V3(Math.cos(i*2.1)*.08,1.44,Math.sin(i*2.1)*.08)],.03,.008,{segs:8,rs:5}),gold,0,0,0);
        gem(g,Ac,.11,0,1.34,0);break}
      case 'wand':g=G(p);add(g,cyl(.022,.03,.52,8),toon(lt(Ac,.4)),0,.2,0,{ink:.008});gem(g,lt(Ac,.3),.07,0,.5,0);break;
      case 'orb':g=G(p);floatOrb(g,Ac,.17);break;
      case 'light':g=G(p);floatOrb(g,'#fff0a8',.17);break;
      case 'water':g=G(p);floatOrb(g,'#4ab8ff',.17);break;
      case 'book':{g=G(p,0,.2,.16);const bo=G(g);for(const sx of [-1,1]){add(bo,box(.24,.32,.03),acc,sx*.12,0,0,{r:[0,sx*-.35,0],ink:.01});add(bo,box(.22,.29,.035),toon('#f4ecd8'),sx*.11,0,.02,{r:[0,sx*-.35,0]})}
        const rg=add(bo,new T3.PlaneGeometry(.5,.12),glow(lt(Ac,.3),.7,SH.rune),0,.24,.02);anim.bob.push({o:bo,a:.04,s:2,y:0});anim.pulse.push({m:rg.material,b:.5,a:.3,s:3});break}
      case 'bow':{g=G(p);const limb=strand([V3(0,-.62,0),V3(.16,-.4,0),V3(.08,0,0),V3(.16,.4,0),V3(0,.62,0)],.035,.02,{segs:16,rs:6,pw:1,bulge:.4}),lm=toon(WOOD);
        add(g,limb,lm,0,.1,0,{ink:.01});add(g,cyl(.045,.045,.16,8),toon(dk(Ac,.2)),.08,.1,0);add(g,cyl(.006,.006,1.24,4),toon('#eeeeee'),-.01,.1,0);g.rotation.y=Math.PI/2;break}
      case 'shield':{g=G(p,0,.05,.14);const s=new T3.Shape();s.moveTo(-.34,.34);s.lineTo(.34,.34);s.quadraticCurveTo(.36,-.1,0,-.46);s.quadraticCurveTo(-.36,-.1,-.34,.34);
        add(g,extrude(s,.06,.025),acc,0,0,0,{ink:.012});const s2=new T3.Shape();s2.moveTo(-.12,.2);s2.lineTo(.12,.2);s2.lineTo(.06,0);s2.lineTo(.12,-.2);s2.lineTo(0,-.12);s2.lineTo(-.12,-.2);s2.lineTo(-.06,0);s2.closePath();
        add(g,extrude(s2,.02,.008),gold,0,0,.05);break}
      case 'pistol':g=G(p);add(g,box(.08,.18,.09),wood,0,-.02,0,{r:[.3,0,0]});add(g,cyl(.045,.045,.42,10),metal,0,.08,.2,{r:[Math.PI/2,0,0],ink:.008});add(g,tor(.05,.012,4,10),gold,0,.08,.38);break;
      case 'cannon':g=G(p);add(g,cyl(.17,.21,.95,16),toon('#4a4a5a'),0,.25,0,{r:[.9,0,0],ink:.012});for(let i=0;i<3;i++)add(g,tor(.2,.025,6,16),gold,0,.25+Math.cos(.9)*(i-1)*.3,Math.sin(.9)*(i-1)*.3,{r:[.9+Math.PI/2,0,0]});break;
      case 'lantern':{g=G(p,0,-.18,.05);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;add(g,cyl(.012,.012,.3,4),toon(DARK),Math.cos(a)*.11,0,Math.sin(a)*.11)}
        add(g,cone(.16,.12,4),toon(DARK),0,.2,0,{r:[0,Math.PI/4,0]});add(g,cyl(.16,.16,.03,4),toon(DARK),0,-.15,0,{r:[0,Math.PI/4,0]});
        add(g,sph(.08,10,8),glow('#ffd76a',.95),0,0,0);const gl=add(g,sph(.32,12,10),glow('#ffd76a',.16),0,0,0);anim.pulse.push({m:gl.material,b:.16,a:.08,s:4});break}
      case 'lute':g=G(p);add(g,sph(.26,16,12),wood,0,.04,.18,{s:[1,1.25,.42],ink:.01});add(g,cyl(.1,.1,.02,16),toon(dk(WOOD,.5)),0,.08,.3,{r:[Math.PI/2,0,0]});add(g,box(.07,.62,.05),toon(dk(WOOD,.3)),0,.5,.18);break;
      case 'fan':{g=G(p);const s=new T3.Shape();s.moveTo(0,0);s.absarc(0,0,.46,Math.PI*.1,Math.PI*.9,false);s.lineTo(0,0);add(g,new T3.ShapeGeometry(s,12),toon(Ac,{side:T3.DoubleSide}),0,.08,.1);
        for(let i=0;i<7;i++){const a=Math.PI*(.1+i*.8/6);add(g,box(.012,.46,.012),toon(DARK),Math.cos(a)*.23,.08+Math.sin(a)*.23,.11,{r:[0,0,a-Math.PI/2]})}break}
      case 'coinbag':g=G(p);add(g,sph(.22,12,10),toon('#a06a3a'),0,-.12,.08,{ink:.012});add(g,cyl(.08,.12,.08,10),toon('#8a5a2a'),0,.08,.08);for(let i=0;i<3;i++)add(g,cyl(.06,.06,.02,12),gold,.14+i*.03,.12+i*.04,.14,{r:[1.2,0,.4]});break;
      default:g=sword(p,.9,.11);
    }
    const HOLD={sword:1.2,katana:1.2,dagger:1.3,axe:1.1,hammer:1.0,wrench:1.2,pickaxe:1.0,greatsword:.55,wand:.9,fan:.3,pistol:0};
    if(g&&HOLD[k]!=null)g.rotation.x+=HOLD[k];
    return g};
  const wl=w.length?w:['sword'];
  const offHand=['shield','book','lantern','orb','light','water','coinbag'];
  let mainK=wl[0],offK=wl[1]||null;
  if(offK&&offHand.includes(mainK)&&!offHand.includes(offK)){const t=mainK;mainK=offK;offK=t}
  let mainW=null,offW=null;
  if(mainK==='dual'){mainW=weaponOf('dagger',Lh);offW=weaponOf('dagger',Rh)}else{mainW=weaponOf(mainK,Lh);if(offK)offW=weaponOf(offK==='dual'?'dagger':offK,Rh)}
  const ranged=['bow','pistol','cannon'].includes(mainK),caster=['staff','wand','orb','light','water','book'].includes(mainK)||role==='mage'||role==='support';

  /* ================= HEAD ================= */
  const head=G(fig,0,2.3,0);
  const skull=G(head);skull.scale.set(1,.95,.97);
  const HR=.7;
  add(skull,sph(HR,28,20),toon(SK),0,0,0,{ink:.02});
  for(const sx of [-1,1])add(skull,sph(.11,10,8),toon(SK),sx*.68,-.06,-.02,{s:[.55,1,.85]});// ears
  // the painted face, with a blink texture
  const faceOpen=new T3.CanvasTexture(hg3Face(E,true,SK)),faceShut=new T3.CanvasTexture(hg3Face(E,false,SK));
  [faceOpen,faceShut].forEach(t=>{t.anisotropy=2});
  const faceMat=new T3.MeshBasicMaterial({map:faceOpen,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const FW=Math.PI*2/3,FT0=Math.PI*.32,FTL=Math.PI*.46;
  add(skull,sph(HR*1.008,40,24,Math.PI/2-FW/2,FW,FT0,FTL),faceMat,0,0,0);
  if(E.mo==='tusks')for(const sx of [-1,1])add(skull,cone(.035,.13,6),toon('#fff6e0'),sx*.11,-.42,.56,{r:[.2,0,0]});

  /* ================= HAIR ================= */
  const hairM=toon(HC),hairHi=lt(HC,.45);
  const hs=E.hs||'messy';
  const helmed=has(hd,'helm')||has(hd,'wingedhelm'),hooded=has(hd,'hood');
  const hair=G(head);
  const sp=(th,ph,rr)=>{th*=Math.PI;ph*=Math.PI/180;return V3(rr*Math.sin(th)*Math.sin(ph),rr*Math.cos(th)*.95,rr*Math.sin(th)*Math.cos(ph)*.97)};
  const lock=(pts,w0,w1,o)=>{o=o||{};const root=pts[0];const ref=o.ref||root.clone().normalize();
    const m=add(o.parent||hair,strand(pts,w0,w1,{flat:o.flat==null?.42:o.flat,ref,segs:o.segs||10,rs:6,pw:o.pw}),o.mat||hairM,0,0,0,{ink:o.ink==null?.014:o.ink,inkc:dk(HC,.6)});return m};
  const swayG=(x,y,z,amp,spd)=>{const g=G(hair,x,y,z);anim.sway.push({o:g,a:amp||.08,s:spd||1.6,ph:rnd()*6});return g};
  if(hs!=='none'&&!helmed){
    const capTh=hs==='mohawk'?.42:.56;
    if(hs!=='mohawk')add(hair,sph(HR*1.07,28,16,0,Math.PI*2,0,Math.PI*capTh),hairM,0,.02,-.04,{r:[-.32,0,0],ink:.016,inkc:dk(HC,.6)});
    else add(hair,sph(HR*1.02,24,12,0,Math.PI*2,0,Math.PI*.5),toon(dk(HC,.35)),0,.02,-.04,{r:[-.3,0,0]});
    // the back of the head, down to the nape (the cap alone left it bare)
    if(hs!=='mohawk')add(hair,sph(HR*1.05,26,14,Math.PI*1.5-1.95,3.9,Math.PI*.3,hs==='spiky'||hs==='slick'?Math.PI*.42:Math.PI*.5),hairM,0,0,-.02,{s:[1,.97,1],ink:.014,inkc:dk(HC,.6)});
    // anime "angel ring" shine
    if(hs!=='mohawk'&&!hooded){const cf=G(hair,0,.02,-.04);cf.rotation.x=-.32;const ty=HR*1.07*Math.cos(Math.PI*.3),tr=HR*1.07*Math.sin(Math.PI*.3)+.012;
      add(cf,tor(tr,.02,4,40,Math.PI*.9),new T3.MeshBasicMaterial({color:new T3.Color(hairHi),transparent:true,opacity:.55}),0,ty,0,{r:[Math.PI/2,0,Math.PI*.05]})}
    // bangs across the forehead
    if(!['slick','mohawk'].includes(hs)&&!hooded){
      const n=hs==='bob'?7:hs==='spiky'||hs==='wild'?6:5;
      for(let i=0;i<n;i++){const ph=-56+i*(112/(n-1))+(rnd()-.5)*6,len=hs==='bob'?.47:.42+rnd()*.08;
        const P=[sp(.1,ph*.6,HR*1.06),sp(.22,ph*.85,HR*1.16),sp(.34,ph,HR*1.11),sp(len,ph*(1.05)+(i<n/2?-5:5),HR*1.05)];
        lock(P,hs==='spiky'||hs==='wild'?.15:.17,.012)}}
    if(hs==='slick')for(let i=0;i<6;i++){const ph=-60+i*24;lock([sp(.24,ph,HR*1.05),sp(.1,ph*.7,HR*1.16),sp(.25,180-ph*.6,HR*1.14),sp(.48,180-ph*.8,HR*1.05)],.17,.03)}
    // side locks framing the face
    const sides=(len,wd)=>{for(const sx of [-1,1]){const g=swayG(0,0,0,.05);lock([sp(.26,sx*70,HR*1.06),sp(.42,sx*80,HR*1.12),sp(.6,sx*82,HR*1.1),sp(len,sx*78,HR*1.04)],wd,.02,{parent:g})}};
    if(['long','bob','pony','twin','bun','messy'].includes(hs))sides(hs==='long'?.86:hs==='bob'?.72:.64,.16);
    if(hs==='long'){for(let i=0;i<7;i++){const ph=120+i*20,g=swayG(0,0,0,.06);
        const b=sp(.4,ph,HR*1.1);lock([sp(.24,ph,HR*1.04),b,V3(b.x*1.05,-.5,b.z*1.1-.05),V3(b.x*.95,-1.0-rnd()*.15,b.z*1.05-.12),V3(b.x*.8,-1.45-rnd()*.15,b.z*.9-.16)],.2,.03,{parent:g,segs:14,pw:1.1})}}
    if(hs==='bob')for(let i=0;i<6;i++){const ph=115+i*26;lock([sp(.3,ph,HR*1.05),sp(.5,ph,HR*1.14),sp(.68,ph,HR*1.1),sp(.74,ph,HR*.98)],.21,.04)}
    if(hs==='messy'||hs==='spiky'||hs==='wild'){const n=hs==='wild'?14:hs==='spiky'?9:8;
      for(let i=0;i<n;i++){const ph=(hs==='spiky'?-120:-160)+i*((hs==='spiky'?240:320)/(n-1))+(rnd()-.5)*10,th=hs==='spiky'?.12+rnd()*.12:.28+rnd()*.2;
        const L=hs==='wild'?.75+rnd()*.35:hs==='spiky'?.5+rnd()*.22:.3+rnd()*.15;const r0=sp(th,ph,HR*1.04),dir=r0.clone().normalize();
        const tip=r0.clone().add(dir.clone().multiplyScalar(L)).add(V3(0,hs==='spiky'?L*.45:-L*.25,-.08));
        const mid=r0.clone().lerp(tip,.5).add(dir.clone().multiplyScalar(.08));
        const g=hs==='wild'?swayG(0,0,0,.04):null;
        lock([r0,mid,tip],hs==='spiky'?.15:.14,.008,{parent:g||hair,segs:8})}}
    if(hs==='mohawk')for(let i=0;i<7;i++){const a=-.75+i*.3,root=V3(0,HR*Math.cos(a)*.95,HR*Math.sin(-a)*.97),out=root.clone().normalize();
      lock([root,root.clone().add(out.clone().multiplyScalar(.22)),root.clone().add(out.clone().multiplyScalar(.5)).add(V3(0,.06,-.18))],.13,.01,{flat:.4,ref:V3(1,0,0),segs:8})}
    if(hs==='pony'){const g=swayG(0,.32,-.6,.1,1.4);add(hair,tor(.09,.035,6,14),toon(Ac),0,.32,-.66,{r:[.3,0,0]});
      lock([V3(0,0,0),V3(0,.05,-.25),V3(0,-.35,-.42),V3(0,-.85,-.38),V3(0,-1.2,-.3)],.17,.02,{parent:g,ref:V3(0,0,-1),flat:.5,segs:14})}
    if(hs==='twin')for(const sx of [-1,1]){const g=swayG(sx*.62,.32,-.18,.1,1.5);add(hair,sph(.08,8,6),toon(Ac),sx*.64,.32,-.18,{ink:.01});
      lock([V3(0,0,0),V3(sx*.28,.06,-.05),V3(sx*.42,-.4,-.1),V3(sx*.38,-.95,-.08),V3(sx*.3,-1.35,-.05)],.18,.02,{parent:g,ref:V3(sx,0,0),flat:.5,segs:14})}
    if(hs==='bun'){add(hair,sph(.3,16,12),hairM,0,.62,-.32,{ink:.014,inkc:dk(HC,.6)});add(hair,tor(.27,.03,6,20),toon(Ac),0,.55,-.27,{r:[1.1,0,0]});
      for(const sx of [-1,1])lock([sp(.3,sx*120,HR*1.04),sp(.5,sx*125,HR*1.1),sp(.66,sx*120,HR*1.0)],.12,.02)}
  }
  if(helmed&&hs!=='none')for(const sx of [-1,1])lock([sp(.45,sx*72,HR*1.04),sp(.6,sx*78,HR*1.1),sp(.72,sx*74,HR*1.02)],.14,.02);

  /* ================= HEADGEAR ================= */
  const crownM=toon(GOLD,{emissive:new T3.Color(GOLD),emissiveIntensity:.12});
  const top=HR*1.08;
  for(const k of hd){switch(k){
    case 'hood':{add(head,sph(HR*1.22,26,16,0,Math.PI*2,0,Math.PI*.62),toon(dk(Mc,.12),{side:T3.DoubleSide}),0,.04,-.1,{r:[-.62,0,0],ink:.016});
      add(head,tor(HR*1.02,.06,8,30,Math.PI*1.2),toon(Ac),0,.02,.08,{r:[-.3,0,Math.PI*-.1-Math.PI*0],s:[1,1.1,1]});
      add(fig,lathe([[.28,1.86],[.5,1.66],[.58,1.46]],22),toon(dk(Mc,.12),{side:T3.DoubleSide}),0,0,-.02,{s:[1,1,.85]});break}
    case 'helm':case 'wingedhelm':case 'visor':{
      if(k!=='visor'){add(head,sph(HR*1.14,26,16,0,Math.PI*2,0,Math.PI*.55),metal,0,.04,-.03,{r:[-.25,0,0],ink:.016});
        add(head,tor(HR*1.1,.04,6,30),gold,0,.04+HR*.12,.06,{r:[Math.PI/2-.25,0,0]});add(head,box(.07,.42,.06),gold,0,.42,.6,{r:[.45,0,0]});
        const pl=G(head,0,.78,-.1);for(let i=0;i<5;i++)add(pl,strand([V3(0,0,0),V3(0,.25,-.15-i*.05),V3(0,.3,-.5-i*.08),V3(0,.05,-.75-i*.06)],.06,.01,{ref:V3(1,0,0),flat:.5,segs:8}),toon(Ac),(i-2)*.03,0,0);anim.sway.push({o:pl,a:.05,s:1.3,ph:0});
        if(k==='wingedhelm')for(const sx of [-1,1]){const s=new T3.Shape();s.moveTo(0,0);s.quadraticCurveTo(.25,.5,.65,.62);s.quadraticCurveTo(.48,.42,.58,.3);s.quadraticCurveTo(.36,.2,.4,.04);s.closePath();
          add(head,new T3.ShapeGeometry(s,8),toon('#ffffff',{side:T3.DoubleSide}),sx*.72,.2,-.1,{s:[sx,1,1],r:[0,sx*.6,0]})}}
      else{add(head,tor(HR*1.04,.05,6,32,Math.PI*1.2),toon(DARK),0,.05,0,{r:[Math.PI/2,0,Math.PI*.4],s:[1,1,1]});const vb=add(head,cyl(HR*1.05,HR*1.05,.16,32,true,-Math.PI*.42,Math.PI*.84),glow(EC,.75),0,.06,0,{r:[0,Math.PI,0]});anim.pulse.push({m:vb.material,b:.7,a:.2,s:3})}
      break}
    case 'crown':{const s=new T3.Shape();const n=5;s.moveTo(-1,0);for(let i=0;i<=n*2;i++){const x=-1+i/(n*2)*2;s.lineTo(x,i%2?.55:1)}s.lineTo(1,0);s.closePath();
      const cg=G(head,0,.7,-.06);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;add(cg,extrude((()=>{const q=new T3.Shape();q.moveTo(-.12,0);q.lineTo(-.12,.12);q.lineTo(-.06,.12);q.lineTo(0,.26);q.lineTo(.06,.12);q.lineTo(.12,.12);q.lineTo(.12,0);q.closePath();return q})(),.02,.006),crownM,Math.sin(a)*.38,0,Math.cos(a)*.38,{r:[0,a,0]})}
      add(cg,cyl(.4,.4,.06,24,true),toon(GOLD,{side:T3.DoubleSide}),0,.03,0);gem(cg,'#ff4a7a',.05,0,.12,.4);break}
    case 'circlet':add(head,tor(HR*1.02,.022,6,36),gold,0,.24,0,{r:[Math.PI/2-.3,0,0]});gem(head,Ac,.06,0,.42,.62);break;
    case 'halo':{const h=add(head,tor(.46,.04,8,36),new T3.MeshBasicMaterial({color:new T3.Color('#ffe27a')}),0,1.02,-.12,{r:[Math.PI/2-.25,0,0]});add(h,tor(.46,.11,6,36),glow('#ffe27a',.25),0,0,0);anim.bob.push({o:h,a:.03,s:1.6,y:1.02});break}
    case 'horns':case 'dragonhorns':{const L=k==='dragonhorns'?1:.6;const hc=k==='dragonhorns'?'#ece2c8':'#3a2e3e';
      for(const sx of [-1,1]){const b=sp(.18,sx*40,HR*1.02);add(head,strand([b,b.clone().add(V3(sx*.15,.22*L,-.05)),b.clone().add(V3(sx*.35*L,.42*L,-.22*L)),b.clone().add(V3(sx*.42*L,.48*L,-.55*L))],.11,.01,{segs:12,rs:8,ref:V3(0,0,1),flat:1,pw:1}),toon(hc),0,0,0,{ink:.012})}break}
    case 'catears':case 'foxears':for(const sx of [-1,1]){const s=new T3.Shape();s.moveTo(-.17,0);s.quadraticCurveTo(-.05,.25,0,k==='foxears'?.46:.36);s.quadraticCurveTo(.08,.2,.17,0);s.closePath();
      const e=add(head,extrude(s,.06,.02),hairM,sx*.4,.5,-.04,{r:[-.1,0,-sx*.35],ink:.012,inkc:dk(HC,.6)});const s2=new T3.Shape();s2.moveTo(-.09,.03);s2.quadraticCurveTo(-.02,.18,0,k==='foxears'?.32:.24);s2.quadraticCurveTo(.04,.15,.09,.03);s2.closePath();add(e,new T3.ShapeGeometry(s2,6),toon('#ffc0cf'),0,0,.06)}break;
    case 'bunnyears':for(const sx of [-1,1]){const g=G(head,sx*.22,.6,-.1);anim.sway.push({o:g,a:.06,s:1.8,ph:sx});add(g,strand([V3(0,0,0),V3(sx*.04,.4,0),V3(sx*.08,.8,-.05),V3(sx*.06,1.0,-.1)],.1,.05,{flat:.4,ref:V3(0,0,1),segs:10,bulge:.3}),toon(lt(HC,.25)),0,0,0,{ink:.012})}break;
    case 'witch':{const wh=G(head,0,top*.72,-.04);wh.rotation.set(-.12,0,.1);add(wh,cyl(1.0,1.0,.03,32),toon(dk(Mc,.3)),0,0,0,{ink:.012});
      add(wh,strand([V3(0,0,0),V3(0,.5,0),V3(.08,.95,-.05),V3(.35,1.15,-.2)],.48,.02,{segs:14,rs:16,flat:1,pw:.9,ref:V3(0,0,1)}),toon(dk(Mc,.25)),0,0,0,{ink:.014});
      add(wh,cyl(.47,.48,.1,24,true),toon(Ac,{side:T3.DoubleSide}),0,.07,0);break}
    case 'tophat':add(head,cyl(.38,.38,.6,20),toon(DARK),0,top+.26,-.04,{ink:.012});add(head,cyl(.6,.6,.04,24),toon(DARK),0,top-.02,0,{ink:.012});add(head,cyl(.39,.39,.1,20),acc,0,top+.06,-.04);break;
    case 'cap':add(head,sph(HR*1.1,22,12,0,Math.PI*2,0,Math.PI*.44),acc,0,.06,0,{ink:.012});add(head,cyl(.42,.42,.03,20,false,-Math.PI/2,Math.PI),acc,0,.34,.42,{r:[.15,0,0]});break;
    case 'santa':{const sg=G(head,0,top*.78,-.04);add(sg,strand([V3(0,0,0),V3(0,.45,0),V3(.25,.8,-.1),V3(.62,.75,-.18)],.62,.04,{segs:14,rs:16,flat:1,pw:.9}),toon('#d6283a'),0,0,0,{ink:.014});
      add(sg,tor(.66,.12,10,32),toon('#f8f6ff'),0,0,0,{r:[Math.PI/2-.2,0,0]});add(sg,sph(.15,12,10),toon('#ffffff'),.64,.72,-.18,{ink:.01});break}
    case 'beret':add(head,sph(.62,18,10),acc,.1,top*.82,-.05,{s:[1.08,.36,1.08],r:[0,0,-.25],ink:.012});break;
    case 'tricorn':{const tg=G(head,0,top*.8,0);for(let i=0;i<3;i++){const a=i/3*Math.PI*2+Math.PI;add(tg,cyl(.36,.36,.06,12,false,0,Math.PI),toon(DARK),Math.sin(a)*.36,.12,Math.cos(a)*.36,{r:[Math.PI/2-.5,a,0]})}
      add(tg,cyl(.42,.5,.36,20),toon(DARK),0,.12,0,{ink:.012});add(tg,tor(.5,.022,4,20),gold,0,.0,0,{r:[Math.PI/2,0,0]});break}
    case 'bandana':{add(head,tor(HR*1.04,.07,8,32),acc,0,.2,0,{r:[Math.PI/2-.2,0,0]});const g=G(head,.15,.14,-.7);anim.sway.push({o:g,a:.12,s:2.2,ph:0});
      for(const sx of [-1,1])add(g,strand([V3(0,0,0),V3(sx*.1,-.15,-.1),V3(sx*.15,-.42,-.12)],.07,.04,{flat:.3,ref:V3(0,0,-1),segs:6}),acc,0,0,0);break}
    case 'flower':for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(head,sph(.08,10,8),toon('#ff8ab8'),.48+Math.cos(a)*.08,.48+Math.sin(a)*.08,.32,{s:[1,1,.5]})}add(head,sph(.06,8,6),toon('#ffd24a'),.48,.48,.37);break;
    case 'goggles':for(const sx of [-1,1]){add(head,tor(.13,.04,8,18),toon('#a06a3a'),sx*.2,.42,.56,{r:[-.6,0,0]});add(head,new T3.CircleGeometry(.12,16),glow('#8ad7ff',.6),sx*.2,.42,.57,{r:[-.6,0,0]})}add(head,tor(HR*1.04,.035,6,32),toon('#5a3a1a'),0,.36,0,{r:[Math.PI/2-.5,0,0]});break;
    case 'mask':add(skull,sph(HR*1.03,24,14,Math.PI/2-1.2,2.4,Math.PI*.6,Math.PI*.3),toon(dk(Mc,.2),{side:T3.DoubleSide}),0,0,.02,{r:[0,0,0]});break;
    case 'plaguemask':add(skull,strand([V3(0,-.1,.6),V3(0,-.2,.95),V3(0,-.35,1.25)],.2,.02,{segs:10,rs:10,flat:1}),toon('#f0e8d8'),0,0,0,{ink:.012});for(const sx of [-1,1]){add(skull,new T3.CircleGeometry(.11,16),glow('#ff5d73',.85),sx*.25,.02,.69);add(skull,tor(.11,.02,6,16),toon(DARK),sx*.25,.02,.69)}break;
    case 'beard':{const bg=G(head,0,-.4,.3);for(let i=0;i<7;i++){const x=(i-3)*.09;lock([V3(x,.1,0),V3(x*1.1,-.08,.08),V3(x*.8,-.32,.06)],.12,.02,{parent:bg,ref:V3(0,0,1),flat:.5,segs:6})}
      add(bg,sph(.32,14,10),hairM,0,.02,-.04,{s:[1.15,.8,.7]});break}
    case 'crest':gem(head,GOLD,.1,0,.9,.18);break;
  }}

  /* ================= BACK ================= */
  const back=G(fig,0,1.42,-.3);
  const wingShape=(kind)=>{const s=new T3.Shape();
    if(kind==='batwings'){s.moveTo(0,0);s.lineTo(1.25,.95);s.quadraticCurveTo(1.15,.55,1.1,.35);s.quadraticCurveTo(.95,.45,.82,.5);s.quadraticCurveTo(.8,.2,.72,.05);s.quadraticCurveTo(.58,.2,.46,.22);s.quadraticCurveTo(.42,0,.36,-.2);s.lineTo(0,-.1)}
    else{s.moveTo(0,0);s.quadraticCurveTo(.5,1.0,1.35,1.05);s.quadraticCurveTo(1.18,.72,1.3,.55);s.quadraticCurveTo(1.0,.38,1.15,.2);s.quadraticCurveTo(.85,.05,.95,-.18);s.quadraticCurveTo(.5,-.25,.1,-.18)}
    s.closePath();return new T3.ShapeGeometry(s,10)};
  const wingSets={wings:['#ffffff',0],batwings:[dk(Mc,.4),0],dragonwings:[dk(Mc,.1),0],flamewings:['#ff7a3d',1],energywings:[lt(Ac,.3),1]};
  const wingsG=[];
  for(const k of Object.keys(wingSets))if(has(bk,k)){const [col,gl]=wingSets[k];
    for(const sx of [-1,1]){const p=G(back,sx*.14,.05,-.02);p.rotation.y=sx*-.5;
      const sc=k==='dragonwings'?1.3:1;
      if(gl){for(let l=0;l<3;l++){const m=add(p,wingShape('wings'),glow(l?lt(col,.2*l):col,.5-l*.12),0,0,-l*.02,{s:[sx*sc*(1-l*.18),1-l*.15,1]});anim.pulse.push({m:m.material,b:.45-l*.1,a:.15,s:3+l})}}
      else if(k==='wings'){for(let l=0;l<3;l++)add(p,wingShape('wings'),toon(l===0?'#ffffff':l===1?'#f0f3ff':'#dfe6ff',{side:T3.DoubleSide}),0,-l*.04,-l*.03,{s:[sx*(1-l*.22),1-l*.2,1]})}
      else{add(p,wingShape(k==='batwings'?'batwings':'wings'),toon(col,{side:T3.DoubleSide}),0,0,0,{s:[sx*sc,1,1]});
        for(let f=0;f<3;f++){const a=.35+f*.32;add(p,strand([V3(0,0,0),V3(sx*Math.cos(a)*.6*sc,Math.sin(a)*.55,0),V3(sx*Math.cos(a)*1.2*sc,Math.sin(a)*1.0-.1,0)],.03,.012,{segs:8,rs:5}),toon(dk(col,.35)),0,0,.01)}}
      wingsG.push({p,sx})}}
  let cape=null;
  if(has(bk,'cape')||has(bk,'starcape')){
    const geo=new T3.PlaneGeometry(1.05,1.55,8,14);geo.translate(0,-.78,0);
    const pa=geo.attributes.position;const basePos=Float32Array.from(pa.array);
    let cm;if(has(bk,'starcape')){const cv=document.createElement('canvas');cv.width=128;cv.height=192;const x=cv.getContext('2d');const gr=x.createLinearGradient(0,0,0,192);gr.addColorStop(0,'#1a1d4a');gr.addColorStop(1,'#3a2a7a');x.fillStyle=gr;x.fillRect(0,0,128,192);
      for(let i=0;i<70;i++){x.fillStyle=`rgba(255,255,255,${.4+rnd()*.6})`;const s=rnd()<.15?2.4:1.1;x.beginPath();x.arc(rnd()*128,rnd()*192,s,0,Math.PI*2);x.fill()}
      cm=new T3.MeshToonMaterial({map:new T3.CanvasTexture(cv),gradientMap:SH.ramp,side:T3.DoubleSide});cm.onBeforeCompile=rimHook}
    else cm=toon(dk(Mc,.28),{side:T3.DoubleSide});
    cape=add(back,geo,cm,0,.22,-.06);
    add(back,tor(.12,.035,6,14),gold,-.32,.3,.12,{});add(back,tor(.12,.035,6,14),gold,.32,.3,.12,{});
    anim.wave.push({geo,base:basePos,amp:.09})}
  if(has(bk,'scarf')){add(fig,tor(.2,.08,8,20),acc,0,1.74,0,{r:[Math.PI/2,0,0],ink:.012});const g=G(fig,.12,1.72,-.18);anim.sway.push({o:g,a:.18,s:2,ph:.5});
    add(g,strand([V3(0,0,0),V3(.1,-.1,-.25),V3(.18,-.35,-.42),V3(.25,-.55,-.5)],.09,.07,{flat:.25,ref:V3(0,1,0),segs:10}),acc,0,0,0)}
  if(has(bk,'quiver')){const q=G(back,.22,-.05,-.05);q.rotation.z=-.45;add(q,cyl(.12,.1,.75,12),toon('#8a5a2a'),0,0,0,{ink:.012});add(q,tor(.12,.02,6,14),gold,0,.36,0,{r:[Math.PI/2,0,0]});
    for(let i=0;i<4;i++){add(q,cyl(.01,.01,.3,4),wood,(i-1.5)*.05,.48,0);add(q,cone(.035,.12,3),toon('#ff6a6a'),(i-1.5)*.05,.6,0)}}
  const tailM=has(bk,'foxtail')||has(bk,'ninetails')?toon(HC):toon(dk(Mc,.2));
  const tails=[];
  const tailAt=(ang,len,thick)=>{const g=G(fig,0,.82,-.3);g.rotation.y=ang;anim.sway.push({o:g,a:.16,s:1.6,ph:ang*2,ax:'y'});
    add(g,strand([V3(0,0,0),V3(0,-.05,-.3),V3(0,.15,-.6*len),V3(0,.5,-.8*len),V3(0,.75,-.7*len)],thick,thick*.25,{segs:14,rs:10,flat:1,pw:1,bulge:.5,ref:V3(1,0,0)}),tailM,0,0,0,{ink:.012});
    if(has(bk,'foxtail')||has(bk,'ninetails'))add(g,sph(thick*.8,10,8),toon('#ffffff'),0,.74,-.7*len);tails.push(g)};
  if(has(bk,'tail'))tailAt(0,1,.1);
  if(has(bk,'foxtail'))tailAt(0,1.1,.2);
  if(has(bk,'ninetails'))for(let i=0;i<9;i++)tailAt((i-4)*.3,1,.14);
  if(has(bk,'serpent')){add(fig,hg3Strand(T3,Array.from({length:14},(_,i)=>{const a=i*.62;return V3(Math.cos(a)*.62,.4+i*.12,Math.sin(a)*.55)}),.08,.03,{segs:40,rs:8,flat:1,pw:1}),toon('#4a9a5a'),0,0,0,{ink:.012});add(fig,sph(.1,10,8),toon('#4a9a5a'),Math.cos(13*.62)*.62,.4+13*.12,Math.sin(13*.62)*.55)}
  const ringK=['clock','gears','gate','eyes','void','chains'].find(k=>has(bk,k));
  if(ringK){const sg=G(fig,0,2.25,-1.0);const col=ringK==='void'?'#7a5cff':ringK==='gate'?Ac:ringK==='eyes'?'#ff5d73':GOLD;
    add(sg,tor(1.1,.04,4,48),glow(col,.8));add(sg,tor(.88,.02,4,48),glow(col,.45));
    if(ringK==='clock'){for(let i=0;i<12;i++){const a=i/12*Math.PI*2;add(sg,box(.05,i%3?.1:.18,.02),glow(col,.85),Math.sin(a)*.98,Math.cos(a)*.98,0,{r:[0,0,-a]})}
      const h1=G(sg);add(h1,box(.04,.6,.02),glow(col,.9),0,.3,0);anim.spin.push({o:h1,s:-.5,ax:'z'});const h2=G(sg);add(h2,box(.05,.4,.02),glow(col,.9),0,.2,0);anim.spin.push({o:h2,s:-.08,ax:'z'})}
    else if(ringK==='gears'){const gs=new T3.Shape();const n=12;for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2,rr=i%2?.52:.62;i?gs.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):gs.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}gs.closePath();
      const hole=new T3.Path();hole.absarc(0,0,.25,0,Math.PI*2,true);gs.holes.push(hole);
      const g1=add(sg,extrude(gs,.05,0),toon(GOLD),-.35,.15,0,{s:.9});anim.spin.push({o:g1,s:.4,ax:'z'});const g2=add(sg,extrude(gs,.05,0),toon(dk(GOLD,.2)),.55,-.35,0,{s:.55});anim.spin.push({o:g2,s:-.66,ax:'z'})}
    else if(ringK==='gate'||ringK==='void'){const cv=document.createElement('canvas');cv.width=128;cv.height=128;const x=cv.getContext('2d');x.translate(64,64);for(let i=0;i<220;i++){const a=i*.25,d=i*.27;x.fillStyle=`rgba(255,255,255,${.9-i/240})`;x.beginPath();x.arc(Math.cos(a)*d,Math.sin(a)*d,2.4-i/120,0,Math.PI*2);x.fill()}
      const sw=add(sg,new T3.CircleGeometry(.86,40),glow(col,.55,new T3.CanvasTexture(cv)));anim.spin.push({o:sw,s:ringK==='void'?-.9:.7,ax:'z'})}
    else if(ringK==='eyes'){for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const e=G(sg,Math.cos(a)*1.0,Math.sin(a)*1.0,.05);add(e,sph(.1,10,8),toon('#ffffff'),0,0,0,{s:[1,1,.5],ink:.01});add(e,sph(.05,8,6),toon('#ff3a5a'),0,0,.04,{s:[1,1,.5]})}}
    else if(ringK==='chains'){for(let i=0;i<14;i++){const a=i/14*Math.PI*2;add(sg,tor(.07,.02,6,12),toon('#8a8aa0'),Math.cos(a)*1.0,Math.sin(a)*1.0,0,{r:[0,i%2?Math.PI/2:0,a]})}}
    anim.spin.push({o:sg,s:.18,ax:'z'})}
  if(has(bk,'clouds'))for(let i=0;i<5;i++)add(fig,sph(.32,12,8),toon('#f4f6ff'),(i-2)*.4,.22+(i%2)*.1,-.62,{s:[1,.6,.8]});

  /* ================= POSES ================= */
  const st={name:'idle',t0:0,dur:0,fx:null};
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const set=(o,ax,v)=>{o.rotation[ax]=v};
  const lerp=(a,b,t)=>a+(b-a)*t;
  // rest pose angles
  const REST={shZ:.2,shX:0,elX:-.25};
  const burst=[];// short-lived meshes (arrows, flashes, rings)
  const spawnBurst=(mesh,life,upd)=>{fig.add(mesh);burst.push({mesh,life,t:0,upd})};
  function pose(name,now){st.name=name;st.t0=now;st.dur=name==='attack'?(ranged?1.0:caster?1.2:.9):name==='victory'?1.8:0;st.fired=false}
  function update(t,dt){
    // breathing + idle motion
    const br=Math.sin(t*2.2);
    body.scale.set(1+br*.012,1+br*.006,1+br*.012);head.position.y=2.3+br*.012;
    head.rotation.z=Math.sin(t*1.1)*.035;head.rotation.x=Math.sin(t*.9)*.03;head.rotation.y=Math.sin(t*.45)*.08;
    fig.position.y=0;fig.position.z=0;fig.rotation.y=0;body.rotation.y=0;
    let L={shZ:REST.shZ,shX:Math.sin(t*2.2)*.06,elX:REST.elX},R={shZ:REST.shZ,shX:-Math.sin(t*2.2)*.06,elX:REST.elX};
    // hold weapons a little forward
    L.shX-=.25;L.elX=-.7;L.shZ=.34;
    if(offW){R.shX-=.25;R.elX=-.7;R.shZ=.3}
    const k=st.dur?(t-st.t0)/st.dur:1;
    if(st.name!=='idle'&&k>=1){st.name='idle';st.dur=0}
    if(st.name==='attack'&&k<1){
      if(ranged){// raise, aim, fire, recoil
        const a=k<.35?ease(k/.35):k<.6?1:1-ease((k-.6)/.4);
        L.shX=lerp(L.shX,-1.45,a);L.shZ=lerp(L.shZ,.05,a);L.elX=lerp(L.elX,0,a);
        if(mainK==='bow'){R.shX=lerp(R.shX,-1.4,a);R.elX=lerp(R.elX,-1.6*(k<.5?a:.3),a);R.shZ=lerp(R.shZ,-.3,a)}
        body.rotation.y=-a*.25;
        if(k>.45&&!st.fired){st.fired=true;
          if(mainK==='bow'){const ar=new T3.Group();add(ar,cyl(.012,.012,.7,4),wood,0,0,0,{r:[Math.PI/2,0,0]});add(ar,cone(.04,.12,4),metal,0,0,.4,{r:[Math.PI/2,0,0]});ar.position.set(-.45,1.6,.6);spawnBurst(ar,.6,(m,u)=>{m.position.z=.6+u*5})}
          else{const fl=new T3.Mesh(new T3.SphereGeometry(.18,10,8),glow('#ffcf6a',.9));fl.position.set(-.45,1.55,.95);spawnBurst(fl,.25,(m,u)=>{m.scale.setScalar(1+u*2);m.material.opacity=.9*(1-u)})}}
      }else if(caster){// lift, gather, cast a ring
        const a=k<.4?ease(k/.4):k<.7?1:1-ease((k-.7)/.3);
        L.shX=lerp(L.shX,-2.4,a);L.shZ=lerp(L.shZ,.35,a);L.elX=lerp(L.elX,-.2,a);R.shX=lerp(R.shX,-1.2,a);R.shZ=lerp(R.shZ,.6,a);
        fig.position.y=a*.12;
        if(k>.4&&!st.fired){st.fired=true;const rg=new T3.Mesh(new T3.TorusGeometry(.5,.05,6,40),glow(lt(Ac,.2),.9));rg.rotation.x=Math.PI/2;rg.position.y=.1;spawnBurst(rg,.8,(m,u)=>{m.scale.setScalar(1+u*3.2);m.material.opacity=.9*(1-u)});
          const orb=new T3.Mesh(new T3.SphereGeometry(.22,14,10),glow(lt(Ac,.2),.85));orb.position.set(-.3,2.9,.3);spawnBurst(orb,.6,(m,u)=>{m.scale.setScalar(1+u*1.6);m.material.opacity=.85*(1-u)})}
      }else{// melee: wind up, swing, follow through
        const a=k<.35?ease(k/.35):0,b=k>=.35&&k<.55?ease((k-.35)/.2):k>=.55?1:0,c=k>.7?ease((k-.7)/.3):0;
        L.shX=L.shX+(-2.6-L.shX)*a;L.elX=L.elX+(-.3-L.elX)*a;L.shZ=L.shZ+(.5-L.shZ)*a;
        if(b>0){L.shX=lerp(-2.6,.6,b);L.elX=lerp(-.3,-.1,b);L.shZ=lerp(.5,.1,b)}
        if(c>0){L.shX=lerp(.6,-.25,c);L.elX=lerp(-.1,-.7,c);L.shZ=lerp(.1,REST.shZ,c)}
        if(offK==='shield'||role==='vanguard'){R.shX=lerp(R.shX,-1.3,Math.min(1,a+b));R.elX=lerp(R.elX,-1.3,Math.min(1,a+b))}
        body.rotation.y=a*.35-b*.6+c*.25*(b>0?1:0);fig.position.z=b*.25*(1-c);
        if(b>.5&&!st.fired){st.fired=true;const s=new T3.Mesh(new T3.TorusGeometry(.9,.06,4,30,Math.PI*.8),glow(lt(Ac,.25),.9));s.position.set(-.1,1.5,.5);s.rotation.set(0,0,-.4);spawnBurst(s,.35,(m,u)=>{m.material.opacity=.9*(1-u);m.rotation.z=-.4-u*1.8;m.scale.setScalar(1+u*.3)})}
      }
    }
    if(st.name==='victory'&&k<1){const j=k<.5?Math.sin(k/.5*Math.PI):0,a=k<.2?ease(k/.2):k>.85?1-ease((k-.85)/.15):1;
      fig.position.y=j*.5;fig.rotation.y=k<.5?ease(k/.5)*Math.PI*2:0;
      L.shX=lerp(L.shX,-2.9,a);L.shZ=lerp(L.shZ,.15,a);L.elX=lerp(L.elX,-.1,a);R.shX=lerp(R.shX,-.4,a);R.shZ=lerp(R.shZ,1.1,a);R.elX=lerp(R.elX,-1.2,a);
      if(k>.45&&!st.fired){st.fired=true;for(let i=0;i<14;i++){const sp2=new T3.Mesh(new T3.PlaneGeometry(.16,.16),new T3.MeshBasicMaterial({map:SH.star,color:new T3.Color(i%2?GOLD:lt(RC,.2)),transparent:true,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide}));
        const a2=i/14*Math.PI*2;sp2.position.set(0,1.6,0);spawnBurst(sp2,1.0,(m,u)=>{m.position.set(Math.cos(a2)*u*1.6,1.6+Math.sin(u*Math.PI)*1.2,Math.sin(a2)*u*1.6);m.material.opacity=1-u;m.rotation.z=u*6})}}}
    for(const [i,A] of [[0,L],[1,R]]){const am=arms[i];am.sh.rotation.set(A.shX,0,am.sx*A.shZ);am.el.rotation.set(A.elX,0,0)}
    // legs: a small step when lunging/jumping
    legs.forEach((lg,i)=>{lg.hip.rotation.x=(st.name==='victory'?-.3:0)*(i?1:-1)*.5;lg.knee.rotation.x=st.name==='victory'?.25:0});
    // hair, tails, scarves
    for(const s of anim.sway){const v=Math.sin(t*s.s+s.ph)*s.a;if(s.ax==='y')s.o.rotation.y=v;else{s.o.rotation.x=v;s.o.rotation.z=v*.5}}
    for(const s of anim.spin){s.o.rotation[s.ax||'y']+=dt*s.s}
    for(const s of anim.bob)s.o.position.y=s.y+Math.sin(t*s.s)*s.a;
    for(const s of anim.pulse)s.m.opacity=s.b+Math.sin(t*s.s)*s.a;
    for(const wg of wingsG)wg.p.rotation.y=wg.sx*(-.5-Math.sin(t*2.6)*.18);
    for(const wv of anim.wave){const p=wv.geo.attributes.position,b=wv.base;for(let i=0;i<p.count;i++){const y=b[i*3+1],x=b[i*3];const d=-y/1.55;
        p.setZ(i,b[i*3+2]-d*.35-Math.sin(t*2.4+y*3+x*1.5)*wv.amp*d-(st.name==='attack'?.15*d:0));p.setX(i,x*(1+d*.25))}
      p.needsUpdate=true;wv.geo.computeVertexNormals()}
    for(let i=burst.length-1;i>=0;i--){const b=burst[i];b.t+=dt;const u=Math.min(1,b.t/b.life);b.upd(b.mesh,u);if(u>=1){fig.remove(b.mesh);b.mesh.traverse(o=>{if(o.geometry)o.geometry.dispose()});burst.splice(i,1)}}
  }
  // blinking
  let blinkAt=1.6+rnd()*2;
  const blink=t=>{if(t>blinkAt){const k=t-blinkAt;faceMat.map=k<.12?faceShut:faceOpen;if(k>=.12)blinkAt=t+2.2+rnd()*2.8}};
  return {fig,meshes:()=>meshes,update:(t,dt)=>{update(t,dt);blink(t)},pose,stateName:()=>st.name,
    info:{r,RC,EL,fx,evo,Ac,Mc,mainK,role,ranged,caster}};
}

/* ---------- the viewer scene ---------- */
/* o (optional): {intro:seconds} spins the hero in (v4.2 summon reveal): two and a half turns,
   rising and growing from 55%, then a Victory pose. Without it the viewer behaves exactly as before. */
function build3D(T3,u,wrap,o){
  o=o||{};const c=CH[u.c],r=c.r,evo=!!u.evo,intro=o.intro>0?o.intro:0;
  const SH=hg3Shared(T3);
  let seed=(u.c+1)*104729;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const W=Math.max(200,wrap.clientWidth),H=Math.max(200,wrap.clientHeight);
  const renderer=new T3.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(W,H,false);
  const canvas=renderer.domElement;canvas.setAttribute('aria-label','3D model of '+uname(u)+'. Drag or use the arrow keys to turn it. Tap the hero to attack.');canvas.tabIndex=0;canvas.setAttribute('role','img');
  const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(28,W/H,.1,60);
  cam.position.set(0,1.95,9.4);cam.lookAt(0,1.5,0);
  const hero=makeHero3D(T3,c,evo,u.c);
  const RC=hero.info.RC,EL=hero.info.EL,fx=hero.info.fx;
  // lights: soft sky, a warm key from the front right, a cool fill and a back light in the rarity colour
  scene.add(new T3.HemisphereLight(0xffffff,0x3a3a60,.46));
  const key=new T3.DirectionalLight(0xfff2e2,.6);key.position.set(2.6,4.2,5);scene.add(key);
  const fill=new T3.DirectionalLight(0xb8c8ff,.14);fill.position.set(-4,1.5,2.5);scene.add(fill);
  const back=new T3.DirectionalLight(new T3.Color(RC),.5);back.position.set(-1.5,3,-5);scene.add(back);
  const root=new T3.Group();scene.add(root);root.add(hero.fig);
  let extra=0;const add=(p,m)=>{p.add(m);extra++;return m};
  const glowM=(col,op,map)=>new T3.MeshBasicMaterial({color:new T3.Color(col),transparent:true,opacity:op,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide,map:map||null});
  /* stage: shadow, element disc, rarity rings, light column */
  const stage=new T3.Group();root.add(stage);
  const flat=(geo,mat,y)=>{const m=new T3.Mesh(geo,mat);m.rotation.x=-Math.PI/2;m.position.y=y;add(stage,m);return m};
  flat(new T3.PlaneGeometry(2.2,2.2),new T3.MeshBasicMaterial({map:SH.shadow,transparent:true,depthWrite:false}),.004);
  flat(new T3.CircleGeometry(1.25,40),glowM(EL,.16),.006);
  const ring=flat(new T3.RingGeometry(1.12,1.24,56),glowM(RC,.45+Math.min(r,10)*.04),.01);
  let ring2=null;if(r>=5)ring2=flat(new T3.RingGeometry(1.36,1.4,6+Math.min(r,10)),glowM(lt(RC,.3),.55),.012);
  let beam=null;
  if(r>=3){const cv=document.createElement('canvas');cv.width=4;cv.height=64;const g=cv.getContext('2d'),gr=g.createLinearGradient(0,64,0,0);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,4,64);
    const bm=glowM(RC,.14+Math.min(r,9)*.022,new T3.CanvasTexture(cv));bm.side=T3.BackSide;beam=add(stage,new T3.Mesh(new T3.CylinderGeometry(1.1,1.2,3.4,28,1,true),bm));beam.position.y=1.7}
  /* backdrop effects behind the hero */
  const behind=new T3.Group();behind.position.set(0,2.0,-1.4);root.add(behind);const spinners=[];
  const has=k=>fx.includes(k);
  const tex=(w,h,draw)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);return new T3.CanvasTexture(cv)};
  if(has('sunrays')){const m=add(behind,new T3.Mesh(new T3.PlaneGeometry(4.4,4.4),glowM('#ffd86a',.35,tex(128,128,(x)=>{x.translate(64,64);for(let i=0;i<16;i++){x.rotate(Math.PI/8);const g=x.createLinearGradient(0,0,0,-64);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(-5,0);x.lineTo(0,-64);x.lineTo(5,0);x.fill()}}))));spinners.push([m,.12])}
  if(has('moon')||has('eclipse')){const m=add(behind,new T3.Mesh(new T3.PlaneGeometry(1.5,1.5),new T3.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(128,128,(x)=>{
      if(has('eclipse')){const g=x.createRadialGradient(64,64,30,64,64,64);g.addColorStop(0,'rgba(255,220,140,1)');g.addColorStop(.5,'rgba(255,160,60,.5)');g.addColorStop(1,'rgba(255,160,60,0)');x.fillStyle=g;x.fillRect(0,0,128,128);x.fillStyle='#120c1c';x.beginPath();x.arc(64,64,34,0,Math.PI*2);x.fill()}
      else{x.fillStyle='#fff6d8';x.shadowColor='#fff6d8';x.shadowBlur=16;x.beginPath();x.arc(64,64,40,0,Math.PI*2);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(84,52,36,0,Math.PI*2);x.fill()}})})));m.position.set(.9,.9,-.1)}
  if(has('rainbow')){const m=add(behind,new T3.Mesh(new T3.RingGeometry(1.6,2.0,48,1,0,Math.PI),new T3.MeshBasicMaterial({transparent:true,opacity:.55,depthWrite:false,side:T3.DoubleSide,map:tex(64,4,(x)=>{const g=x.createLinearGradient(0,0,64,0);['#ff4a4a','#ffa64a','#ffe94a','#6aff6a','#4ab8ff','#8a6aff'].forEach((c2,i)=>g.addColorStop(i/5,c2));x.fillStyle=g;x.fillRect(0,0,64,4)})})));m.position.y=-.6}
  if(has('runes')){const tx=SH.rune.clone();tx.needsUpdate=true;tx.repeat.set(3,1);const m=add(root,new T3.Mesh(new T3.CylinderGeometry(1.4,1.4,.32,48,1,true),glowM(lt(RC,.25),.7,tx)));m.position.y=1.1;spinners.push([m,.35,'y'])}
  if(has('void')){const cv=document.createElement('canvas');cv.width=128;cv.height=128;const x=cv.getContext('2d');x.translate(64,64);for(let i=0;i<260;i++){const a=i*.24,d=i*.23;x.fillStyle=`rgba(255,255,255,${.85-i/300})`;x.beginPath();x.arc(Math.cos(a)*d,Math.sin(a)*d,2.6-i/110,0,Math.PI*2);x.fill()}
    const m=add(behind,new T3.Mesh(new T3.CircleGeometry(1.6,48),glowM('#8a5aff',.4,new T3.CanvasTexture(cv))));spinners.push([m,-.5])}
  if(has('wind')){for(let i=0;i<3;i++){const m=add(root,new T3.Mesh(new T3.TorusGeometry(1.1+i*.18,.01,4,40,Math.PI*.55),glowM('#d8fff4',.28)));m.position.y=.6+i*.7;m.rotation.x=Math.PI/2;spinners.push([m,1.2+i*.4,'z'])}}
  const orbiters=new T3.Group();orbiters.position.y=1.5;root.add(orbiters);
  if(has('orbs')||has('foxfire')){const col=has('foxfire')?'#6affd8':lt(hero.info.Ac,.25);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const o=add(orbiters,new T3.Mesh(new T3.SphereGeometry(.08,10,8),glowM(col,.95)));o.position.set(Math.cos(a)*1.15,Math.sin(i*1.7)*.5,Math.sin(a)*1.15);const h=add(o,new T3.Mesh(new T3.SphereGeometry(.2,10,8),glowM(col,.2)))}}
  /* particles: element, effects and rarity */
  const P=(cfg)=>{const n=cfg.n,pos=new Float32Array(n*3),sp=new Float32Array(n);for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,d=cfg.r0+rnd()*(cfg.r1-cfg.r0);pos[i*3]=Math.cos(a)*d;pos[i*3+1]=rnd()*3.4;pos[i*3+2]=Math.sin(a)*d;sp[i]=.5+rnd()*.8}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(pos,3));
    const m=new T3.PointsMaterial({color:new T3.Color(cfg.col),size:cfg.size,map:cfg.map,transparent:true,opacity:cfg.op||.9,depthWrite:false,blending:cfg.normal?T3.NormalBlending:T3.AdditiveBlending,sizeAttenuation:true});
    const pts=new T3.Points(g,m);add(root,pts);return {pts,sp,cfg}};
  const sys=[];
  const fxCfg={flames:['#ff8a3d',1,'soft',.16],embers:['#ffb04a',1,'soft',.1],snow:['#eef8ff',-1,'soft',.12],leaves:['#7ad35a',-1,'leaf',.16,1],petals:['#ffa8d0',-1,'leaf',.15,1],
    bubbles:['#9adfff',1,'ring',.16],lightning:['#ffe24a',1,'star',.14],sparkle:['#fff4c0',0,'star',.16],stars:['#ffffff',0,'star',.13],feathers:['#ffffff',-1,'leaf',.18,1],steam:['#dfe6f0',1,'soft',.4],void:['#8a5aff',1,'soft',.2],glitch:['#ff2a6a',0,'soft',.1],orbs:[lt(hero.info.Ac,.2),1,'soft',.1],foxfire:['#6affd8',1,'soft',.18],runes:[lt(RC,.2),1,'star',.1],wind:['#d8fff4',0,'soft',.08],sunrays:['#ffe08a',1,'soft',.12],moon:['#e8f0ff',0,'star',.1],eclipse:['#ffb04a',1,'soft',.12],rainbow:['#ffffff',0,'star',.12]};
  const used=fx.filter(k=>fxCfg[k]).slice(0,3);if(!used.length)used.push('__el');
  for(const k of used){const f=k==='__el'?[EL,1,'soft',.1]:fxCfg[k];sys.push(P({n:k==='__el'?22:26+Math.min(r,10)*2,r0:.7,r1:1.6,col:f[0],dir:f[1],map:SH[f[2]],size:f[3],normal:!!f[4],op:f[4]?.95:.85}))}
  if(r>=5)sys.push(P({n:24+(r-5)*6,r0:1.1,r1:1.3,col:r===10?'#8affc1':lt(RC,.25),dir:1,map:SH.star,size:.12}));
  // lightning bolts now and then
  let bolt=null,boltT=0;
  if(has('lightning')){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(8*3),3));bolt=new T3.Line(g,new T3.LineBasicMaterial({color:0xfff6a0,transparent:true,opacity:0}));add(root,bolt)}
  /* mount, input, animation */
  wrap.innerHTML='';wrap.appendChild(canvas);
  let rotY=-.35,vel=0,drag=false,lastX=0,downX=0,downT=0,idle=0,last=performance.now(),t=0;
  canvas.addEventListener('pointerdown',e=>{drag=true;lastX=downX=e.clientX;downT=performance.now();vel=0;idle=0;try{canvas.setPointerCapture(e.pointerId)}catch(_){}canvas.style.cursor='grabbing'});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX;lastX=e.clientX;rotY+=dx*.012;vel=dx*.012;idle=0});
  const up=e=>{if(drag&&e&&Math.abs(e.clientX-downX)<6&&performance.now()-downT<350&&hero.stateName()==='idle')hero.pose('attack',t);drag=false;canvas.style.cursor=''};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',()=>{drag=false;canvas.style.cursor=''});
  canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){rotY-=.25;idle=0;e.preventDefault()}if(e.key==='ArrowRight'){rotY+=.25;idle=0;e.preventDefault()}if(e.key===' '||e.key==='Enter'){hero.pose('attack',t);e.preventDefault()}});
  const V=v3={renderer,scene,canvas,raf:0,frames:0,ms:0,meshes:hero.meshes()+extra,pose:n=>hero.pose(n,t),poseName:()=>hero.stateName(),cut:!!o.cut,intro:intro?0:1};
  let introDone=!intro;
  if(window.ResizeObserver){V.ro=new ResizeObserver(()=>{const w2=wrap.clientWidth,h2=wrap.clientHeight;if(w2>50&&h2>50){renderer.setSize(w2,h2,false);cam.aspect=w2/h2;cam.updateProjectionMatrix()}});V.ro.observe(wrap)}
  const tick=now=>{
    if(v3!==V)return;
    if(!document.body.contains(canvas)){stop3D();return}
    const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
    if(!introDone){// spin-in: ease out from 2.5 turns behind the resting angle, growing and rising into place
      const k=Math.min(1,t/intro),e=1-Math.pow(1-k,3);V.intro=k;
      rotY=-.35-(1-e)*Math.PI*5;root.scale.setScalar(.55+.45*e);root.position.y=(1-e)*-.7;
      if(drag||k>=1){introDone=true;V.intro=1;root.scale.setScalar(1);root.position.y=0;if(!drag){rotY=-.35;try{hero.pose('victory',t)}catch(e2){}}}}
    else if(!drag){rotY+=vel;vel*=.92;idle+=dt;if(idle>2.5&&hero.stateName()==='idle')rotY+=dt*.3}
    root.rotation.y=rotY;V.rot=rotY;
    hero.update(t,dt);
    for(const s of sys){const a=s.pts.geometry.attributes.position.array,d=s.cfg.dir;for(let i=0;i<s.sp.length;i++){const j=i*3;
        if(d===0){a[j+1]+=Math.sin(t*2+i)*dt*.05}else{a[j+1]+=d*s.sp[i]*dt*.55;if(d<0){a[j]+=Math.sin(t+i)*dt*.12}if(a[j+1]>3.5)a[j+1]=0;if(a[j+1]<0)a[j+1]=3.5}}
      s.pts.geometry.attributes.position.needsUpdate=true;if(s.cfg.dir===0)s.pts.material.opacity=.55+Math.sin(t*3)*.35;else s.pts.rotation.y+=dt*.08}
    for(const [m,s,ax] of spinners)m.rotation[ax||'z']+=dt*s;
    orbiters.rotation.y+=dt*.7;
    ring.material.opacity=.42+Math.sin(t*2)*.12+Math.min(r,10)*.03;if(ring2)ring2.rotation.z-=dt*.2;
    if(beam)beam.rotation.y+=dt*.2;
    if(bolt){boltT-=dt;if(boltT<=0){const a=bolt.geometry.attributes.position.array;let x=(rnd()-.5)*2.2,y=3.4;for(let i=0;i<8;i++){a[i*3]=x;a[i*3+1]=y;a[i*3+2]=-.6;x+=(rnd()-.5)*.4;y-=.42}bolt.geometry.attributes.position.needsUpdate=true;bolt.material.opacity=1;boltT=1.2+rnd()*2.4}else bolt.material.opacity=Math.max(0,bolt.material.opacity-dt*6)}
    if(r===9){const gl=Math.random()<.04;hero.fig.position.x=gl?(Math.random()-.5)*.12:0}
    const s0=performance.now();renderer.render(scene,cam);V.ms+=performance.now()-s0;V.frames++;
    V.raf=requestAnimationFrame(tick)};
  V.raf=requestAnimationFrame(tick);
}

/* ---------- your team on one 3D stage (Heroes tab > Team in 3D) ---------- */
function openTeam3D(){
  const team=teamUnits();if(!team.length){toast('Add heroes to your team first.');return}
  stop3D();
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow">Your team</div><h2 style="margin:2px 0">Team in 3D</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <div class="v3wrap v3team" id="v3wrap"><div class="v3msg">Building your team in 3D…</div></div>
   <p class="mute v3tip" id="v3tip">Drag to turn the stage. Tap a hero to make them attack.</p>
   <div class="acts" style="justify-content:center"><button class="btn sm" id="v3Atk">All attack</button><button class="btn sm" id="v3Win">Victory</button></div>`,null,'wide');
  $('#mClose').addEventListener('click',()=>{stop3D();closeModal()});
  $('#v3Atk').addEventListener('click',()=>{if(v3&&v3.pose)v3.pose('attack')});$('#v3Win').addEventListener('click',()=>{if(v3&&v3.pose)v3.pose('victory')});
  const wrap=$('#v3wrap');wrap.dataset.mode='loading';
  const fail=m=>{wrap.dataset.mode='2d';wrap.innerHTML=`<div class="v3row">${team.map(u=>`<img alt="${esc(uname(u))}" src="${heroURI(u.c,u.evo?1:0,1,1)}">`).join('')}</div>`;$('#v3tip').textContent=m};
  if(!hasWebGL()){fail("This device can't show 3D, so here is your team in 2D.");return}
  loadThree().then(T3=>{if(!document.body.contains(wrap)||wrap.dataset.mode!=='loading')return;try{buildTeam3D(T3,team,wrap);wrap.dataset.mode='3d'}catch(e){console.warn('3D team:',e);fail("3D didn't work on this device, so here is your team in 2D.")}})
    .catch(()=>{if(document.body.contains(wrap)&&wrap.dataset.mode==='loading')fail("3D couldn't load on this network, so here is your team in 2D. Your heroes are fine.")});
}
function buildTeam3D(T3,team,wrap){
  const SH=hg3Shared(T3);
  const W=Math.max(240,wrap.clientWidth),H=Math.max(160,wrap.clientHeight);
  const renderer=new T3.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(W,H,false);
  const canvas=renderer.domElement;canvas.setAttribute('aria-label','Your team in 3D. Drag to turn the stage. Tap a hero to make them attack.');canvas.tabIndex=0;canvas.setAttribute('role','img');
  const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(30,W/H,.1,80);
  const n=team.length,spread=n>1?2.05:0;
  cam.position.set(0,2.3,6.6+n*1.25);cam.lookAt(0,1.55,0);
  scene.add(new T3.HemisphereLight(0xffffff,0x3a3a60,.46));
  const key=new T3.DirectionalLight(0xfff2e2,.6);key.position.set(2.6,4.2,5);scene.add(key);
  const fill=new T3.DirectionalLight(0xb8c8ff,.14);fill.position.set(-4,1.5,2.5);scene.add(fill);
  const back=new T3.DirectionalLight(0xb48cff,.4);back.position.set(-1.5,3,-5);scene.add(back);
  const root=new T3.Group();scene.add(root);
  const glowM=(col,op,map)=>new T3.MeshBasicMaterial({color:new T3.Color(col),transparent:true,opacity:op,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide,map:map||null});
  const floor=new T3.Mesh(new T3.CircleGeometry(1.6+n*.85,56),glowM('#6a5cff',.08));floor.rotation.x=-Math.PI/2;floor.position.y=.002;root.add(floor);
  let meshes=1;const heroes=[],rings=[];
  team.forEach((u,i)=>{const c=CH[u.c],h=makeHero3D(T3,c,!!u.evo,u.c);const x=(i-(n-1)/2)*spread,z=-Math.abs(i-(n-1)/2)*.45;
    const g=new T3.Group();g.position.set(x,0,z);g.rotation.y=-x*.08;g.add(h.fig);root.add(g);
    const sh=new T3.Mesh(new T3.PlaneGeometry(2,2),new T3.MeshBasicMaterial({map:SH.shadow,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.004;g.add(sh);
    const rg=new T3.Mesh(new T3.RingGeometry(.95,1.05,48),glowM(RAR[c.r].c,.5));rg.rotation.x=-Math.PI/2;rg.position.y=.01;g.add(rg);rings.push(rg);
    meshes+=h.meshes()+2;heroes.push({h,g})});
  // drifting sparkles
  const N=60,pos=new Float32Array(N*3);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<N;i++){pos[i*3]=(rnd()-.5)*(4+n*2);pos[i*3+1]=rnd()*4;pos[i*3+2]=(rnd()-.5)*3}
  const pg=new T3.BufferGeometry();pg.setAttribute('position',new T3.BufferAttribute(pos,3));
  const pts=new T3.Points(pg,new T3.PointsMaterial({color:0xd8ccff,size:.12,map:SH.star,transparent:true,opacity:.8,depthWrite:false,blending:T3.AdditiveBlending}));root.add(pts);meshes++;
  wrap.innerHTML='';wrap.appendChild(canvas);
  let rotY=0,vel=0,drag=false,lastX=0,downX=0,downT=0,last=performance.now(),t=0;
  const tapHero=clientX=>{const rc=canvas.getBoundingClientRect();let best=null,bd=1e9;const v=new T3.Vector3();
    for(const H of heroes){H.g.getWorldPosition(v);v.y=1.5;v.project(cam);const sx=(v.x*.5+.5)*rc.width+rc.left,d=Math.abs(sx-clientX);if(d<bd){bd=d;best=H}}
    if(best&&best.h.stateName()==='idle')best.h.pose('attack',t)};
  canvas.addEventListener('pointerdown',e=>{drag=true;lastX=downX=e.clientX;downT=performance.now();vel=0;try{canvas.setPointerCapture(e.pointerId)}catch(_){}canvas.style.cursor='grabbing'});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX;lastX=e.clientX;rotY=Math.max(-1.1,Math.min(1.1,rotY+dx*.008));vel=dx*.008});
  canvas.addEventListener('pointerup',e=>{if(drag&&Math.abs(e.clientX-downX)<6&&performance.now()-downT<350)tapHero(e.clientX);drag=false;canvas.style.cursor=''});
  canvas.addEventListener('pointercancel',()=>{drag=false;canvas.style.cursor=''});
  canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){rotY=Math.max(-1.1,rotY-.2);e.preventDefault()}if(e.key==='ArrowRight'){rotY=Math.min(1.1,rotY+.2);e.preventDefault()}});
  const V=v3={renderer,scene,canvas,raf:0,frames:0,ms:0,meshes,team:n,
    pose:name=>heroes.forEach((H,i)=>setTimeout(()=>{if(v3===V)H.h.pose(name,t)},i*(name==='attack'?160:90)))};
  if(window.ResizeObserver){V.ro=new ResizeObserver(()=>{const w2=wrap.clientWidth,h2=wrap.clientHeight;if(w2>50&&h2>50){renderer.setSize(w2,h2,false);cam.aspect=w2/h2;cam.updateProjectionMatrix()}});V.ro.observe(wrap)}
  const tick=now=>{
    if(v3!==V)return;
    if(!document.body.contains(canvas)){stop3D();return}
    const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
    if(!drag){rotY=Math.max(-1.1,Math.min(1.1,rotY+vel));vel*=.9;rotY*=.995}
    root.rotation.y=rotY;V.rot=rotY;
    for(const H of heroes)H.h.update(t,dt);
    rings.forEach((rg,i)=>rg.material.opacity=.42+Math.sin(t*2+i)*.12);
    const a=pg.attributes.position.array;for(let i=1;i<a.length;i+=3){a[i]+=dt*.25;if(a[i]>4)a[i]=0}pg.attributes.position.needsUpdate=true;
    const s0=performance.now();renderer.render(scene,cam);V.ms+=performance.now()-s0;V.frames++;
    V.raf=requestAnimationFrame(tick)};
  V.raf=requestAnimationFrame(tick);
}
