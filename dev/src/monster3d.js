/* ===================== 3D MONSTERS (v5.2 "Monsters in 3D") =====================
   Real low-poly 3D models for every campaign, dungeon, Rift, Gauntlet and World Boss monster, built in code
   (nothing is downloaded apart from three.js), in the same cel-shaded style as the heroes (hero3d.js).
   - One builder per body type, chosen by the enemy's `kind` (the same 19 kinds the 2D art draws):
     slime, beasts (wolf, hound), stone and steel (golem, mech), armoured and undead walkers (knight, skeleton,
     mummy, king), flyers (bat, bird, imp, sprite), serpent, spider, mantis, ghost, eye and treant.
     An unknown kind gets a simple blob, so a future enemy never breaks the 3D battle.
   - Coloured by `hue` like the 2D art. Elite monsters glow red and grow horns, Shiny ones turn gold and sparkle,
     bosses wear a crown (Final and World bosses get a violet aura instead).
   - Idle motion per body type (squash, breathe, flap, slither, sway), an attack per type (bite, pounce, slam,
     slash, dive, strike, or a cast for ghosts, eyes, sprites and kings), a hit flash and a victory hop.
   - Kept small: a monster is about 20 to 90 meshes, with ink outlines only on the main shapes.
   makeMonster3D(T3,e) returns {fig, ht, wd, update(t,dt,dead), pose(name,now), stateName(), flash(v), meshes(), info},
   the same shape as makeHero3D, so battle3d.js can place it like a hero. It only reads e (kind, hue, boss, elite, shiny). */
const MON3D_KINDS=['slime','wolf','hound','golem','mech','knight','skeleton','mummy','king','bat','bird','imp','sprite','serpent','spider','mantis','ghost','eye','treant'];
function makeMonster3D(T3,e){
  const SH=hg3Shared(T3);
  const kind=String(e&&e.kind||''),boss=+(e&&e.boss)||0,elite=!!(e&&e.elite),shiny=!!(e&&e.shiny);
  let hue=(((+(e&&e.hue)||0)%360)+360)%360;if(shiny)hue=46;
  const SA=shiny?70:boss?54:46,LM=shiny?60:47;// a little lighter than the 2D art: the 3D lights are softer
  const M=hsl(hue,SA,LM),LC=hsl(hue,Math.min(100,SA+8),LM+18),DC=hsl(hue,SA,Math.max(8,LM-24)),GL=shiny?'#fff6c0':hsl((hue+170)%360,95,64),AC=hsl((hue+30)%360,70,55);
  const METAL='#c9d2ea',GOLD='#f6c85a',BONE='#ece4d0',INKC='#1d1626';
  let seed=Math.round(hue*31+kind.length*977+boss*13+(elite?7:0))+11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,lerp=(a,b,t)=>a+(b-a)*t,clamp=v=>Math.max(0,Math.min(1,v));

  /* ---- materials (a list, so a hit can flash them all) ---- */
  const mats=[],mcache={};let meshes=0;
  const toon=(col,o)=>{const k=col+JSON.stringify(o||0);if(mcache[k])return mcache[k];
    const m=new T3.MeshToonMaterial(Object.assign({color:new T3.Color(col),gradientMap:SH.ramp},o||{}));mats.push(m);return mcache[k]=m};
  const glow=(col,op)=>new T3.MeshBasicMaterial({color:new T3.Color(col),transparent:true,opacity:op==null?.9:op,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide});
  const flat=col=>{const k='b'+col;return mcache[k]||(mcache[k]=new T3.MeshBasicMaterial({color:new T3.Color(col)}))};
  const ink=new T3.ShaderMaterial({uniforms:{c:{value:new T3.Color(INKC)},th:{value:.03}},
    vertexShader:'uniform float th;void main(){vec3 p=position+normalize(normal)*th;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',
    fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.0);}',side:T3.BackSide});
  const add=(parent,geo,mat,x,y,z,o)=>{const m=new T3.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);
    if(o){if(o.s!=null)Array.isArray(o.s)?m.scale.set(o.s[0],o.s[1],o.s[2]):m.scale.setScalar(o.s);if(o.r)m.rotation.set(o.r[0]||0,o.r[1]||0,o.r[2]||0);
      if(o.ink){m.add(new T3.Mesh(geo,ink));meshes++}}
    parent.add(m);meshes++;return m};
  const G=(p,x,y,z)=>{const g=new T3.Group();if(p)p.add(g);g.position.set(x||0,y||0,z||0);return g};
  const sph=(r,w,h,a,b,c,d)=>new T3.SphereGeometry(r,w||16,h||12,a,b,c,d);
  const ico=(r,d)=>new T3.IcosahedronGeometry(r,d||0);
  const cyl=(rt,rb,h,s,open)=>new T3.CylinderGeometry(rt,rb,h,s||12,1,!!open);
  const cone=(r,h,s)=>new T3.ConeGeometry(r,h,s||8);
  const box=(x,y,z)=>new T3.BoxGeometry(x,y,z);
  const tor=(R,t,rs,ts,arc)=>new T3.TorusGeometry(R,t,rs||6,ts||20,arc);
  const lathe=(pts,seg)=>new T3.LatheGeometry(pts.map(p=>new T3.Vector2(p[0],p[1])),seg||16);
  const capsule=(r0,r1,len,seg)=>{const prof=[],n=4;for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;prof.push([Math.sin(a)*r1,-len-Math.cos(a)*r1*.9])}
    for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;prof.push([Math.cos(a)*r0,Math.sin(a)*r0*.9])}return lathe(prof,seg||10)};
  const V=(x,y,z)=>new T3.Vector3(x,y,z);
  const strand=(pts,r0,r1,o)=>hg3Strand(T3,pts,r0,r1,Object.assign({segs:8,rs:5},o||{}));
  const shapeGeo=(pts,depth)=>{const s=new T3.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);
    const g=new T3.ExtrudeGeometry(s,{depth:depth||.04,bevelEnabled:false,curveSegments:4});g.translate(0,0,-(depth||.04)/2);g.computeVertexNormals();return g};

  const fig=new T3.Group(),rig=G(fig);
  const P={arms:[],legs:[],wings:[],sway:[],spin:[],bob:[],pulse:[],segs:[],head:null,jaw:null,tail:null,lid:null};
  let float=0,type='melee',lunge=.45,squash=0,breathe=.02;
  /* a glowing eye with a dark pupil, looking forward (+z) */
  const eye=(p,x,y,z,r,o)=>{o=o||{};add(p,sph(r,10,8),flat(o.c||GL),x,y,z);if(!o.nopupil)add(p,sph(r*.45,8,6),flat('#120a14'),x,y,z+r*.72,{s:[o.slit?.5:1,o.slit?1.5:1,.6]});
    if(o.halo!==false){const h=add(p,sph(r*1.9,8,6),glow(o.c||GL,.22),x,y,z);P.pulse.push({m:h.material,b:.2,a:.08,s:2+rnd()})}};
  const horn=(p,x,y,z,r,h,col,rz,rx)=>add(p,cone(r,h,7),toon(col||'#efe6d2'),x,y,z,{r:[rx||0,0,rz||0],ink:true});
  const fang=(p,x,y,z,s)=>add(p,cone(.035*(s||1),.12*(s||1),4),flat('#fff8ec'),x,y,z,{r:[Math.PI,0,0]});
  /* a bat-like membrane wing on a pivot at (x,y,z); sx = -1 left, 1 right */
  const memWing=(p,x,y,z,sx,sc,col)=>{const pv=G(p,x,y,z),s=sc||1;
    const pts=[[0,0],[.35*s,.35*s],[.9*s,.55*s],[1.25*s,.3*s],[1.05*s,.05*s],[1.12*s,-.25*s],[.8*s,-.12*s],[.62*s,-.42*s],[.38*s,-.18*s],[.12*s,-.3*s]];
    const g=shapeGeo(pts.map(q=>[q[0]*sx,q[1]]),.03);add(pv,g,toon(col||DC,{side:T3.DoubleSide}),0,0,0,{ink:true});
    add(pv,cyl(.025,.02,1.1*s,5),toon(dk(col||DC,.35)),sx*.55*s,.22*s,0,{r:[0,0,sx*-1.1]});
    P.wings.push({p:pv,sx,a:.55,s:7+rnd()*2});return pv};

  /* ================= BODY TYPES ================= */
  function slime(){squash=.07;breathe=0;
    const body=add(rig,sph(1,22,16),toon(M,{transparent:true,opacity:.92}),0,.72,0,{s:[1.12,.78,1.02],ink:true});
    add(rig,sph(.55,12,10),toon(DC),0,.62,-.05,{s:[1,.8,1]});// the core
    add(rig,sph(.16,8,6),flat('#ffffff'),-.42,1.18,.55,{s:[1,.6,.6]});
    eye(rig,-.3,.92,.86,.15,{halo:false});eye(rig,.3,.92,.86,.15,{halo:false});
    add(rig,tor(.16,.03,4,12,Math.PI),flat(dk(DC,.4)),0,.66,.97,{r:[0,0,Math.PI]});
    for(let i=0;i<3;i++)add(rig,sph(.12+rnd()*.06,8,6),toon(LC),-.7+i*.7,.12,.55+rnd()*.2,{s:[1,.5,1]});
    P.head=body}
  function beast(){lunge=.55;const hound=kind==='hound',ice=hound&&hue>180&&hue<240,FL=ice?'#bff0ff':'#ff7a2a';
    const torso=G(rig,0,1.05,0);
    add(torso,sph(.62,16,12),toon(M),0,0,-.25,{s:[.85,.78,1.45],ink:true});
    add(torso,sph(.5,14,10),toon(LC),0,-.12,.3,{s:[.9,.9,.9]});// chest ruff
    for(let i=0;i<4;i++){const sx=i%2?1:-1,fz=i<2?.45:-.75;const leg=G(rig,sx*.34,.95,fz);
      add(leg,capsule(.15,.11,.75,8),toon(i<2?M:DC),0,0,0,{ink:true});add(leg,sph(.14,8,6),toon(DC),0,-.88,.06,{s:[1,.55,1.3]});P.legs.push({p:leg,ph:i*1.6})}
    const head=G(rig,0,1.45,.75);P.head=head;
    add(head,sph(.42,14,10),toon(M),0,0,0,{s:[1,.92,1.05],ink:true});
    add(head,sph(.25,10,8),toon(LC),0,-.1,.38,{s:[.9,.75,1.2]});
    add(head,sph(.07,6,5),flat('#120a14'),0,-.02,.66);
    const jaw=G(head,0,-.2,.2);P.jaw=jaw;add(jaw,box(.3,.08,.42),toon(DC),0,0,.15);fang(jaw,-.1,.08,.32);fang(jaw,.1,.08,.32);
    for(const sx of [-1,1]){horn(head,sx*.26,.42,-.05,.13,.36,M,-sx*.25);eye(head,sx*.18,.1,.34,.07,{slit:true})}
    const tail=G(rig,0,1.25,-1.1);P.tail=tail;add(tail,strand([V(0,0,0),V(0,.3,-.25),V(0,.55,-.35)],.13,.03),toon(hound?FL:M,hound?{emissive:new T3.Color(FL),emissiveIntensity:.5}:undefined));
    if(hound){for(let i=0;i<4;i++){const f=add(torso,cone(.14,.5,6),glow(FL,.85),(rnd()-.5)*.3,.5,.25-i*.3,{r:[-.25,0,0]});P.pulse.push({m:f.material,b:.75,a:.2,s:6+i});P.bob.push({o:f,y:f.position.y,a:.05,s:8+i})}}
    else add(torso,sph(.3,10,8),toon(DC),0,.32,.15,{s:[1.2,.6,1.5]})}
  function golem(){lunge=.35;const mech=kind==='mech',ST=mech?mix(M,METAL,.45):M,DK=mech?dk(ST,.35):DC;
    const torso=G(rig,0,1.35,0);
    if(mech){add(torso,cyl(.62,.5,1.05,6),toon(ST),0,0,0,{ink:true});add(torso,cyl(.3,.3,.12,12),glow(GL,.8),0,.08,.48,{r:[Math.PI/2,0,0]})}
    else{add(torso,ico(.72,1),toon(ST,{flatShading:true}),0,0,0,{s:[1.15,.95,.85],ink:true});
      for(let i=0;i<3;i++){const r=add(torso,box(.08,.42-i*.1,.02),glow(GL,.85),-.25+i*.25,.02,.58);P.pulse.push({m:r.material,b:.7,a:.25,s:2.2+i*.4})}
      add(torso,ico(.25),toon(hsl((hue+90)%360,40,38),{flatShading:true}),.45,.5,.2,{s:[1,.4,1]})}
    const head=G(rig,0,2.12,.05);P.head=head;
    if(mech){add(head,box(.62,.45,.55),toon(ST),0,0,0,{ink:true});const vb=add(head,box(.48,.1,.05),glow(GL,.95),0,.04,.29);P.pulse.push({m:vb.material,b:.8,a:.2,s:5});
      add(head,cyl(.02,.02,.4,4),toon(DK),.2,.38,0);add(head,sph(.06,6,5),glow('#ff4a4a',.9),.2,.6,0)}
    else{add(head,ico(.38),toon(ST,{flatShading:true}),0,0,0,{s:[1.1,.85,1],ink:true});eye(head,-.14,.02,.3,.07,{nopupil:true});eye(head,.14,.02,.3,.07,{nopupil:true})}
    for(const sx of [-1,1]){const sh=G(rig,sx*.82,1.75,0);P.arms.push({p:sh,rest:0,z:sx*.12});
      if(mech){add(sh,sph(.28,10,8),toon(DK),0,0,0,{ink:true});const gear=add(sh,tor(.26,.06,4,8),toon(GOLD),sx*.05,.12,0,{r:[0,Math.PI/2,0]});P.spin.push({o:gear,ax:'x',s:sx*3});
        add(sh,cyl(.14,.12,.8,8),toon(ST),0,-.5,0);const cl=G(sh,0,-.95,0);add(cl,box(.3,.24,.3),toon(DK),0,0,0,{ink:true});add(cl,cone(.06,.24,4),toon(METAL),-.08,-.2,0,{r:[Math.PI,0,0]});add(cl,cone(.06,.24,4),toon(METAL),.08,-.2,0,{r:[Math.PI,0,0]})}
      else{add(sh,ico(.3),toon(DK,{flatShading:true}),0,0,0,{ink:true});add(sh,ico(.27),toon(ST,{flatShading:true}),0,-.5,0,{s:[1,1.5,1],ink:true});add(sh,ico(.34),toon(DK,{flatShading:true}),0,-1.0,.05,{ink:true})}}
    for(const sx of [-1,1]){const lg=G(rig,sx*.34,.78,0);P.legs.push({p:lg,ph:sx});
      if(mech){add(lg,cyl(.14,.14,.55,8),toon(DK),0,-.25,0);add(lg,box(.36,.2,.5),toon(ST),0,-.66,.06,{ink:true})}
      else add(lg,box(.42,.72,.46),toon(DK,{flatShading:true}),0,-.38,0,{ink:true})}}
  /* walkers: two legs, a torso, two arms on shoulder pivots, a head */
  function walker(o){
    const legC=o.leg,bodyC=o.body,th=o.thin?.07:.14;
    for(const sx of [-1,1]){const hip=G(rig,sx*.2,1.0,0);P.legs.push({p:hip,ph:sx});add(hip,capsule(th,th*.9,.88,8),toon(legC),0,0,0,{ink:!o.thin});
      add(hip,sph(th*1.4,8,6),toon(o.foot||dk(legC,.3)),0,-.95,.06,{s:[1,.6,1.5]})}
    const torso=G(rig,0,1.0,0);
    if(o.robe){add(torso,lathe([[0,1.05],[.32,1.0],[.4,.75],[.48,.3],[.62,-.4],[.72,-.98],[0,-.98]],18),toon(bodyC),0,0,0,{ink:true})}
    else if(o.thin){add(torso,cyl(.05,.05,.95,5),toon(BONE),0,.5,0);for(let i=0;i<4;i++)add(torso,tor(.27-i*.03,.035,4,14),toon(BONE),0,.88-i*.13,0,{s:[1,.75,1],r:[Math.PI/2,0,0]});
      add(torso,sph(.2,8,6),toon(BONE),0,.02,0,{s:[1.3,.6,.9]});add(torso,box(.42,.36,.3),toon(bodyC),0,-.15,0)}
    else add(torso,lathe([[0,0],[.3,0],[.33,.25],[.42,.7],[.38,.9],[.2,1.0],[0,1.0]],16),toon(bodyC),0,0,0,{s:[1,1,.8],ink:true});
    const head=G(rig,0,2.18,0);P.head=head;
    const arms=[];for(const sx of [-1,1]){const sh=G(rig,sx*(o.thin?.36:.46),1.86,0);const rest=o.armRest||0;sh.rotation.x=rest;P.arms.push({p:sh,rest,z:sx*.12});
      add(sh,capsule(th*.95,th*.8,.82,8),toon(o.arm||bodyC),0,0,0,{ink:!o.thin});add(sh,sph(th*1.1,8,6),toon(o.hand||legC),0,-.92,0);arms.push(sh)}
    return {torso,head,arms}}
  function knight(){lunge=.5;const AR=mix(M,METAL,.4);
    const w=walker({leg:dk(AR,.2),body:AR,arm:AR,hand:dk(AR,.3)});
    for(const sx of [-1,1])add(rig,sph(.24,10,8),toon(lt(AR,.1)),sx*.48,1.92,0,{s:[1.1,.8,1],ink:true});
    add(w.torso,tor(.34,.04,4,16),toon(GOLD),0,.05,0,{r:[Math.PI/2,0,0],s:[1,.8,1]});
    add(w.torso,box(.5,.62,.04),toon(M),0,-.25,.3,{r:[.1,0,0]});// tabard
    add(w.head,cyl(.3,.32,.5,12),toon(AR),0,0,0,{ink:true});add(w.head,sph(.3,12,8,0,Math.PI*2,0,Math.PI/2),toon(AR),0,.25,0);
    const vz=add(w.head,box(.4,.06,.05),glow(GL,.95),0,.02,.3);P.pulse.push({m:vz.material,b:.85,a:.15,s:3});
    add(w.head,cone(.08,.5,6),toon(AC),0,.62,-.05,{r:[-.5,0,0]});
    const sw=G(w.arms[1],0,-.92,0);sw.rotation.x=-1.25;add(sw,box(.1,.3,.1),toon(dk(GOLD,.3)),0,0,0);add(sw,box(.4,.06,.08),toon(GOLD),0,-.15,0);
    add(sw,box(.1,1.1,.03),toon(METAL),0,-.75,0,{ink:true});
    const shd=G(w.arms[0],0,-.7,.2);add(shd,cyl(.42,.42,.08,14),toon(AR),0,0,0,{r:[Math.PI/2,0,0],ink:true});add(shd,cyl(.18,.18,.1,10),toon(GL),0,0,.03,{r:[Math.PI/2,0,0]})}
  function skeleton(){lunge=.5;
    const w=walker({thin:true,leg:BONE,body:DC,arm:BONE,hand:BONE,foot:BONE});
    add(w.head,sph(.3,12,10),toon(BONE),0,.05,0,{s:[1,1.05,1],ink:true});add(w.head,box(.32,.1,.26),toon(BONE),0,-.24,.05);
    for(const sx of [-1,1]){add(w.head,sph(.08,8,6),flat('#120a14'),sx*.11,.06,.26);eye(w.head,sx*.11,.06,.29,.04,{nopupil:true})}
    const sw=G(w.arms[1],0,-.92,0);sw.rotation.x=-1.25;add(sw,box(.08,.26,.08),toon('#5a3a22'),0,0,0);add(sw,box(.09,.9,.03),toon('#9a8a72'),0,-.6,0,{ink:true});
    add(rig,box(.5,.04,.02),toon(DC),0,1.82,-.12)}
  function mummy(){lunge=.4;const BW='#d8ccb0',BD='#a89a78';
    const w=walker({leg:BW,body:BW,arm:BW,hand:BW,armRest:-1.35});
    for(let i=0;i<5;i++)add(w.torso,tor(.36-i*.01,.03,4,16),toon(BD),0,.15+i*.18,0,{r:[Math.PI/2,0,(rnd()-.5)*.3],s:[1,.8,1]});
    for(const a of w.arms)for(let i=0;i<2;i++)add(a,tor(.14,.025,4,10),toon(BD),0,-.25-i*.3,0,{r:[Math.PI/2,0,.3]});
    add(w.head,sph(.32,12,10),toon(BW),0,0,0,{ink:true});for(let i=0;i<3;i++)add(w.head,tor(.31,.025,4,14),toon(BD),0,-.12+i*.12,0,{r:[Math.PI/2+.2*(i-1),0,0]});
    eye(w.head,-.11,.04,.28,.06,{nopupil:true});add(w.head,box(.12,.03,.03),flat(BD),.12,.04,.3)}
  function king(){type='caster';lunge=0;const ROBE=hsl(hue,50,24);
    const w=walker({leg:ROBE,body:ROBE,arm:ROBE,hand:'#2a2236',robe:true});
    add(w.torso,tor(.7,.04,4,20),toon(GOLD),0,-.94,0,{r:[Math.PI/2,0,0]});add(w.torso,box(.14,1.6,.03),toon(GOLD),0,0,.42,{r:[-.12,0,0]});
    const cape=add(rig,lathe([[.4,1.9],[.55,1.2],[.85,.05],[0,.05]],16),toon(M,{side:T3.DoubleSide}),0,0,-.12,{s:[1,1,.6]});cape.scale.z=.5;
    add(w.head,sph(.34,12,10),toon(dk(ROBE,.3)),0,0,0,{ink:true});add(w.head,cone(.36,.55,12),toon(ROBE),0,.18,-.06,{r:[-.25,0,0]});
    eye(w.head,-.11,0,.27,.06,{nopupil:true});eye(w.head,.11,0,.27,.06,{nopupil:true});
    if(!boss){const cr=G(w.head,0,.36,0);add(cr,cyl(.26,.24,.16,10,true),toon(GOLD,{side:T3.DoubleSide}),0,0,0);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(cr,cone(.05,.16,4),toon(GOLD),Math.sin(a)*.25,.14,Math.cos(a)*.25)}}
    const st=G(w.arms[1],0,-.9,0);st.rotation.x=-.25;add(st,cyl(.04,.04,2.0,6),toon('#5a3a22'),0,.15,.05);const orb=add(st,sph(.17,12,10),glow(GL,.9),0,1.22,.05);P.pulse.push({m:orb.material,b:.8,a:.15,s:3});
    add(st,tor(.19,.03,4,14),toon(GOLD),0,1.1,.05,{r:[Math.PI/2,0,0]})}
  function flyer(){float=kind==='imp'?.75:1.05;lunge=.6;const bat=kind==='bat',bird=kind==='bird',imp=kind==='imp',spr=kind==='sprite';
    const body=G(rig,0,.9,0);P.head=body;
    if(spr){add(body,sph(.34,14,10),toon(LC,{emissive:new T3.Color(GL),emissiveIntensity:.35}),0,0,0,{ink:true});add(body,sph(.62,10,8),glow(GL,.25),0,0,0);
      eye(body,-.12,.05,.29,.06,{halo:false});eye(body,.12,.05,.29,.06,{halo:false});
      add(body,cone(.1,.35,6),toon(M),0,.4,-.02,{r:[-.3,0,0]});
      for(const sx of [-1,1])for(const up of [1,-1]){const pv=G(body,sx*.2,.05*up,-.1);add(pv,sph(.42,10,6),glow(lt(GL,.3),.4),sx*.38,up*.18,0,{s:[1,.45,.08],r:[0,0,sx*up*.4]});P.wings.push({p:pv,sx,a:.6,s:14})}
      type='caster';lunge=0;
      const ring=G(rig,0,.9,0);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const s=new T3.Sprite(new T3.SpriteMaterial({map:SH.star,color:new T3.Color(GL),transparent:true,depthWrite:false,blending:T3.AdditiveBlending}));s.scale.setScalar(.18);s.position.set(Math.cos(a)*.7,Math.sin(a*2)*.2,Math.sin(a)*.7);ring.add(s);meshes++}
      P.spin.push({o:ring,ax:'y',s:1.4});return}
    if(bird){add(body,sph(.45,14,10),toon(M),0,0,0,{s:[1,1,1.25],ink:true});add(body,sph(.33,10,8),toon(LC),0,-.12,.22,{s:[1,1,.9]});
      const hd=G(body,0,.48,.32);add(hd,sph(.28,12,10),toon(M),0,0,0,{ink:true});add(hd,cone(.1,.32,6),toon(GOLD),0,-.05,.35,{r:[Math.PI/2,0,0]});
      for(const sx of [-1,1])eye(hd,sx*.15,.06,.2,.05);for(let i=0;i<3;i++)add(hd,box(.04,.3,.1),toon(AC),0,.28,-.12-i*.08,{r:[-.6-i*.25,0,0]});
      for(const sx of [-1,1]){const pv=G(body,sx*.35,.15,0);for(let i=0;i<4;i++)add(pv,box(.85-i*.12,.06,.22),toon(i%2?DC:M),sx*(.42-i*.02),-i*.05,-.1+i*.13,{r:[0,sx*(-.2+i*.18),0]});P.wings.push({p:pv,sx,a:.5,s:6})}
      for(let i=0;i<3;i++)add(body,box(.1,.04,.6),toon(DC),(i-1)*.1,-.1,-.65,{r:[.3,(i-1)*.3,0]});
      for(const sx of [-1,1])add(body,cyl(.03,.02,.35,4),toon(GOLD),sx*.14,-.5,.05);return}
    // bat and imp
    add(body,sph(imp?.36:.4,14,10),toon(imp?M:DC),0,0,0,{s:[1,1.08,.95],ink:true});
    if(imp){add(body,sph(.3,12,10),toon(M),0,.5,.06,{ink:true});for(const sx of [-1,1]){horn(body,sx*.16,.78,.02,.07,.26,'#efe6d2',-sx*.35);eye(body,sx*.11,.54,.29,.05,{slit:true})}
      add(body,tor(.1,.02,4,10,Math.PI),flat('#fff8ec'),0,.4,.3,{r:[0,0,Math.PI]});
      const tail=G(body,0,-.25,-.3);P.tail=tail;add(tail,strand([V(0,0,0),V(0,-.2,-.3),V(0,.1,-.55)],.05,.025),toon(M));add(tail,cone(.09,.18,3),toon(DC),0,.15,-.58,{r:[-.6,0,0]});
      for(const sx of [-1,1]){add(body,capsule(.06,.05,.3,6),toon(M),sx*.3,-.05,.05,{r:[0,0,sx*.4]});add(body,capsule(.07,.06,.35,6),toon(DC),sx*.14,-.3,0)}
      memWing(body,-.22,.15,-.18,-1,.7,DC);memWing(body,.22,.15,-.18,1,.7,DC)}
    else{for(const sx of [-1,1]){add(body,cone(.13,.35,4),toon(DC),sx*.22,.42,0,{r:[0,0,-sx*.3],ink:true});eye(body,sx*.15,.1,.34,.06);fang(body,sx*.06,-.12,.36,.9)}
      add(body,sph(.1,8,6),toon(dk(DC,.3)),0,.0,.38,{s:[1.2,.7,.6]});
      memWing(body,-.3,.1,-.05,-1,1.1,M);memWing(body,.3,.1,-.05,1,1.1,M);
      for(const sx of [-1,1])add(body,cyl(.03,.02,.25,4),toon(DC),sx*.12,-.45,0)}}
  function serpent(){lunge=.3;const n=9;let prev=null;
    for(let i=0;i<n;i++){const k=i/(n-1),r=lerp(.36,.2,k);
      const x=Math.sin(k*Math.PI*1.4)*.45*(1-k*.5),y=lerp(.32,2.0,Math.pow(k,1.2)),z=lerp(-.7,.25,k);
      const sg=G(rig,x,y,z);add(sg,sph(r,12,8),toon(i%2?M:lt(M,.08)),0,0,0,{ink:true});if(i%2===0)add(sg,sph(r*.75,8,6),toon(LC),0,-r*.15,r*.35,{s:[1,.8,.6]});
      if(i>1&&i<n-1&&i%2)add(sg,cone(.08,.3,4),toon(AC),0,r*.9,-.05,{r:[-.4,0,0]});
      P.segs.push({o:sg,x,y,z,k});prev=sg}
    const head=G(rig,0,2.15,.42);P.head=head;
    add(head,sph(.34,14,10),toon(M),0,0,0,{s:[1,.75,1.35],ink:true});add(head,sph(.22,10,8),toon(LC),0,-.12,.22,{s:[1,.5,1.2]});
    for(const sx of [-1,1]){eye(head,sx*.2,.1,.22,.07,{slit:true});add(head,cone(.14,.5,4),toon(AC),sx*.3,.0,-.25,{r:[-1.3,sx*.6,0]})}
    const jaw=G(head,0,-.15,.1);P.jaw=jaw;add(jaw,sph(.2,10,6),toon(DC),0,0,.2,{s:[1,.35,1.2]});fang(jaw,-.08,.08,.38);fang(jaw,.08,.08,.38);
    const tg=add(head,cyl(.012,.012,.3,3),flat('#ff4a6a'),0,-.1,.62,{r:[Math.PI/2,0,0]});P.bob.push({o:tg,y:-.1,a:.03,s:14})}
  function spider(){lunge=.4;
    add(rig,sph(.62,16,12),toon(M),0,.82,-.62,{s:[1,.9,1.15],ink:true});
    const mk=add(rig,sph(.18,8,6),glow(GL,.75),0,1.25,-.6,{s:[1,.4,1.4]});P.pulse.push({m:mk.material,b:.65,a:.2,s:2});
    const head=G(rig,0,.78,.1);P.head=head;add(head,sph(.38,14,10),toon(M),0,0,0,{s:[1,.85,1.1],ink:true});
    eye(head,-.12,.14,.34,.07,{nopupil:true,halo:false});eye(head,.12,.14,.34,.07,{nopupil:true,halo:false});
    for(const sx of [-1,1]){add(head,sph(.04,6,5),flat(GL),sx*.25,.2,.27);add(head,sph(.035,6,5),flat(GL),sx*.07,.26,.33);fang(head,sx*.1,-.16,.36,1.3)}
    for(let i=0;i<4;i++)for(const sx of [-1,1]){const lg=G(rig,sx*.3,.8,.25-i*.22);lg.rotation.y=sx*(-.7+i*.45);
      add(lg,strand([V(0,0,0),V(sx*.45,.4,0),V(sx*.95,-.05,0),V(sx*1.15,-.78,0)],.07,.03,{segs:6,rs:4}),toon(dk(DC,.2)));P.legs.push({p:lg,ph:i*1.3+(sx>0?.6:0),sp:1})}}
  function mantis(){lunge=.45;const B=M;
    add(rig,sph(.36,12,10),toon(DC),0,.75,-.55,{s:[.9,.8,1.6],ink:true});
    const th=G(rig,0,1.0,0);add(th,capsule(.18,.16,.0,10),toon(B),0,.55,0,{s:[1,3.2,1],ink:true});
    for(let i=0;i<2;i++)for(const sx of [-1,1])add(rig,strand([V(sx*.12,.95,-.2-i*.4),V(sx*.55,.75,-.25-i*.4),V(sx*.7,0,-.3-i*.45)],.04,.025,{segs:5,rs:4}),toon(DC));
    const head=G(rig,0,2.05,.12);P.head=head;add(head,cone(.3,.45,3),toon(B),0,0,0,{r:[Math.PI,0,0],s:[1.1,1,.6],ink:true});
    for(const sx of [-1,1]){eye(head,sx*.24,.1,.05,.11,{nopupil:true});add(head,cyl(.012,.008,.55,3),toon(DC),sx*.08,.38,-.05,{r:[-.5,0,sx*.4]})}
    for(const sx of [-1,1]){const sh=G(rig,sx*.2,1.6,.15);sh.rotation.x=-.9;P.arms.push({p:sh,rest:-.9,z:sx*.1});
      add(sh,capsule(.07,.06,.55,6),toon(B),0,0,0);const fa=G(sh,0,-.58,0);fa.rotation.x=2.4;
      add(fa,shapeGeo([[0,0],[.08,-.1],[.06,-.7],[-.02,-.9],[-.05,-.45]],.04),toon(LC),0,0,0,{ink:true})}}
  function ghost(){type='caster';lunge=0;float=.35;
    const g=lathe([[0,1.95],[.38,1.88],[.62,1.55],[.7,1.0],[.74,.4],[.82,0],[0,.0]],20);
    const p=g.attributes.position;for(let i=0;i<p.count;i++){if(p.getY(i)<.08){const a=Math.atan2(p.getZ(i),p.getX(i));p.setY(i,p.getY(i)+(Math.sin(a*7)+1)*.09)}}g.computeVertexNormals();
    const GH=lt(LC,.25),sheet=add(rig,g,toon(GH,{transparent:true,opacity:.9,emissive:new T3.Color(GL),emissiveIntensity:.18}),0,0,0);P.head=sheet;
    for(const sx of [-1,1]){const a=G(rig,sx*.62,1.2,0);add(a,capsule(.14,.09,.45,6),toon(GH,{transparent:true,opacity:.9,emissive:new T3.Color(GL),emissiveIntensity:.18}),0,0,0);a.rotation.z=sx*.7;P.arms.push({p:a,rest:0,z:sx*.7,cast:1})}
    for(const sx of [-1,1]){add(rig,sph(.13,10,8),flat('#1a1026'),sx*.22,1.42,.58,{s:[.8,1.2,.4]});eye(rig,sx*.22,1.38,.64,.05,{nopupil:true})}
    add(rig,sph(.1,8,6),flat('#1a1026'),0,1.12,.66,{s:[1,1.4,.4]});
    add(rig,sph(1.0,10,8),glow(GL,.12),0,1.0,0)}
  function eyeMon(){type='caster';lunge=0;float=.55;
    const ball=G(rig,0,1.2,0);P.head=ball;
    add(ball,sph(.72,20,14),toon('#fff6f0'),0,0,0,{ink:true});
    const ir=add(ball,sph(.73,20,10,0,Math.PI*2,0,.5),toon(GL,{emissive:new T3.Color(GL),emissiveIntensity:.3}),0,0,0,{r:[Math.PI/2,0,0]});
    add(ball,sph(.735,14,8,0,Math.PI*2,0,.22),flat('#0a0410'),0,0,0,{r:[Math.PI/2,0,0]});
    add(ball,sph(.08,6,5),flat('#ffffff'),.16,.2,.7);
    const lid=G(ball);P.lid=lid;add(lid,sph(.78,18,10,0,Math.PI*2,0,Math.PI*.42),toon(M,{side:T3.DoubleSide}),0,0,0,{r:[-.25,0,0],ink:true});
    add(ball,sph(.78,18,10,0,Math.PI*2,Math.PI*.62,Math.PI*.38),toon(M,{side:T3.DoubleSide}),0,0,0);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2,pv=G(rig,Math.cos(a)*.35,.65,Math.sin(a)*.3-.05);
      add(pv,strand([V(0,0,0),V(Math.cos(a)*.15,-.35,Math.sin(a)*.15),V(Math.cos(a)*.1,-.6,Math.sin(a)*.25)],.09,.02,{segs:6,rs:4}),toon(i%2?M:DC));P.sway.push({o:pv,a:.25,s:2+i*.2,ph:i})}}
  function treant(){lunge=.35;const BARK='#94683e',LEAF=hsl((hue%360),50,38);
    add(rig,lathe([[0,1.95],[.4,1.9],[.45,1.2],[.5,.4],[.7,.05],[0,.05]],10),toon(BARK,{flatShading:true}),0,0,0,{ink:true});
    for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4;add(rig,cone(.16,.6,5),toon(dk(BARK,.2)),Math.cos(a)*.62,.15,Math.sin(a)*.5,{r:[Math.sin(a)*1.1,0,-Math.cos(a)*1.1]})}
    const head=G(rig,0,2.15,0);P.head=head;
    add(head,ico(.7,1),toon(LEAF,{flatShading:true}),0,.3,-.05,{ink:true});add(head,ico(.5,1),toon(lt(LEAF,.12),{flatShading:true}),-.55,.05,0);add(head,ico(.48,1),toon(dk(LEAF,.1),{flatShading:true}),.55,.12,-.05);
    for(let i=0;i<3;i++)add(head,sph(.07,6,5),flat(i%2?'#ff8aa8':'#fff2a0'),-.4+i*.4,.75-i%2*.2,.45);
    add(rig,sph(.26,10,8),flat('#20130a'),0,1.45,.38,{s:[1.4,.6,.4]});eye(rig,-.14,1.5,.45,.06,{nopupil:true});eye(rig,.14,1.5,.45,.06,{nopupil:true});
    for(const sx of [-1,1]){const sh=G(rig,sx*.42,1.6,0);sh.rotation.z=sx*.5;P.arms.push({p:sh,rest:0,z:sx*.5});
      add(sh,strand([V(0,0,0),V(sx*.25,-.4,.05),V(sx*.2,-.95,.1)],.12,.05,{segs:6,rs:5}),toon(BARK,{flatShading:true}));
      for(let i=0;i<3;i++)add(sh,cone(.04,.28,4),toon(BARK),sx*(.15+i*.06),-1.0,.1,{r:[0,0,sx*(i-1)*.6+Math.PI]})}}
  function blob(){squash=.04;add(rig,sph(.8,16,12),toon(M),0,.8,0,{ink:true});eye(rig,-.25,.95,.65,.12);eye(rig,.25,.95,.65,.12);P.head=rig}

  const BUILD={slime,wolf:beast,hound:beast,golem,mech:golem,knight,skeleton,mummy,king,bat:flyer,bird:flyer,imp:flyer,sprite:flyer,serpent,spider,mantis,ghost,eye:eyeMon,treant};
  (BUILD[kind]||blob)();

  /* ---- size, before the extras ---- */
  rig.position.y=float;fig.updateMatrixWorld(true);
  const bb=new T3.Box3().setFromObject(fig),sz=new T3.Vector3();bb.getSize(sz);
  const top=bb.max.y,ht=bb.max.y-Math.min(0,bb.min.y),midX=(bb.max.x+bb.min.x)/2,midZ=(bb.max.z+bb.min.z)/2;
  /* ---- elite, shiny and boss looks ---- */
  const sprite=(col,op,s,x,y,z,map)=>{const m=new T3.Sprite(new T3.SpriteMaterial({map:map||SH.soft,color:new T3.Color(col),transparent:true,opacity:op,depthWrite:false,blending:T3.AdditiveBlending}));m.scale.setScalar(s);m.position.set(x,y,z);fig.add(m);meshes++;return m};
  if(elite){const a=sprite('#ff3a3a',.42,Math.max(sz.x,sz.y)*1.35,midX,top*.52,midZ-.5);P.pulse.push({m:a.material,b:.38,a:.12,s:2.8});
    for(const sx of [-1,1])add(rig,cone(.07,.3,5),toon('#ff5a3a'),midX+sx*Math.min(.35,sz.x*.25),top+.08-float,midZ,{r:[0,0,-sx*.35],ink:true})}
  if(boss===1&&kind!=='king'){const cr=G(rig,midX,top+.02-float,midZ);add(cr,cyl(.3,.27,.18,10,true),toon(GOLD,{side:T3.DoubleSide}),0,0,0,{ink:true});
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(cr,cone(.055,.2,4),toon(GOLD),Math.sin(a)*.29,.17,Math.cos(a)*.29)}add(cr,sph(.06,6,5),flat(GL),0,.05,.3)}
  if(boss){const c=boss===2?'#b07cff':GL;const a=sprite(c,.38,Math.max(sz.x,sz.y)*1.55,midX,top*.5,midZ-.6);P.pulse.push({m:a.material,b:.32,a:.12,s:1.6});
    const ring=add(fig,tor(Math.max(.8,sz.x*.55),.04,4,32),glow(c,.7),midX,.04,midZ,{r:[Math.PI/2,0,0]});P.pulse.push({m:ring.material,b:.6,a:.2,s:2.2})}
  if(shiny){const ring=G(fig,midX,top*.55,midZ);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const s=new T3.Sprite(new T3.SpriteMaterial({map:SH.star,color:new T3.Color('#fff6c0'),transparent:true,depthWrite:false,blending:T3.AdditiveBlending}));
      s.scale.setScalar(.22);s.position.set(Math.cos(a)*sz.x*.62,(i%3-1)*sz.y*.25,Math.sin(a)*sz.x*.62);ring.add(s);meshes++}P.spin.push({o:ring,ax:'y',s:1.2})}

  /* ================= MOTION ================= */
  const st={name:'idle',t0:0,dur:0,fired:false};
  const burst=[];const spawn=(mesh,life,upd)=>{fig.add(mesh);meshes++;burst.push({mesh,life,t:0,upd})};
  function pose(name,now){st.name=name;st.t0=now;st.dur=name==='attack'?(type==='caster'?1.1:.85):name==='victory'?1.2:0;st.fired=false}
  let lastT=0;
  function update(t,dt,dead){lastT=t;dead=dead||0;const live=1-dead;
    const k=st.dur?(t-st.t0)/st.dur:1;if(st.name!=='idle'&&k>=1){st.name='idle';st.dur=0}
    const atk=st.name==='attack'&&k<1,a=atk?(k<.35?ease(k/.35):k<.55?1:0):0,b=atk&&k>=.35?(k<.55?ease((k-.35)/.2):1):0,c=atk&&k>.65?ease((k-.65)/.35):0;
    const strike=b*(1-c);
    // idle: breathing, squash and floating
    const br=Math.sin(t*2.3);
    rig.position.set(0,float*live+(float?Math.sin(t*2)*.08*live:0),0);rig.rotation.set(0,0,0);
    if(squash){const s=Math.sin(t*3.2)*squash*live;rig.scale.set(1+s*.6,1-s,1+s*.6)}else rig.scale.set(1+br*breathe*live,1+br*breathe*.5*live,1+br*breathe*live);
    if(P.head&&P.head!==rig&&P.head.isGroup){P.head.rotation.set(Math.sin(t*1.1)*.04,Math.sin(t*.5)*.12,0)}
    if(P.jaw)P.jaw.rotation.x=.08+Math.max(0,Math.sin(t*1.7))*.06;
    if(P.tail)P.tail.rotation.y=Math.sin(t*4)*.35*live;
    for(const L of P.legs)L.p.rotation.x=Math.sin(t*(L.sp?5:2)+L.ph)*(L.sp?.06:.03)*live;
    for(const A of P.arms){A.p.rotation.x=A.rest+Math.sin(t*1.8+A.z*5)*.06;A.p.rotation.z=A.z}
    for(const W of P.wings){const f=Math.sin(t*W.s)*W.a*(live*.85+.15);W.p.rotation.y=W.sx*(-.25+f*.8);W.p.rotation.z=W.sx*f*.35}
    for(const s of P.segs){s.o.position.x=s.x+Math.sin(t*2.2-s.k*4)*.14*s.k*live;s.o.position.z=s.z+Math.cos(t*1.6-s.k*3)*.05*s.k}
    for(const s of P.sway){s.o.rotation.x=Math.sin(t*s.s+s.ph)*s.a;s.o.rotation.z=Math.cos(t*s.s*.8+s.ph)*s.a}
    for(const s of P.spin)s.o.rotation[s.ax]+=dt*s.s;
    for(const s of P.bob)s.o.position.y=s.y+Math.sin(t*s.s)*s.a;
    for(const s of P.pulse)s.m.opacity=Math.max(0,s.b+Math.sin(t*s.s)*s.a)*(1-dead*.7);
    if(P.lid){const bl=(t%4.2)<.14?1:0;P.lid.rotation.x=bl?.9:0}
    // attack
    if(atk){
      if(type==='caster'){rig.position.y+=a*.15*(1-c);
        for(const A of P.arms)A.p.rotation.x=lerp(A.rest,A.rest-1.4,a*(1-c));
        if(P.lid)P.lid.rotation.x=-.25*a;
        if(k>.4&&!st.fired){st.fired=true;const rg=new T3.Mesh(new T3.TorusGeometry(.5,.05,5,32),glow(GL,.9));rg.rotation.x=Math.PI/2;rg.position.set(0,.08,0);spawn(rg,.8,(m,u)=>{m.scale.setScalar(1+u*3);m.material.opacity=.9*(1-u)});
          // v7.0: in the 3D battle a real shot flies to its target (battle3d.js), so the short orb in front is left out
          if(!(api.shotBy&&api.shotBy())){const orb=new T3.Mesh(new T3.SphereGeometry(.2,10,8),glow(GL,.9));orb.position.set(0,top*.6,.6);spawn(orb,.6,(m,u)=>{m.position.z=.6+u*2.2;m.scale.setScalar(1+u);m.material.opacity=.9*(1-u)})}}
      }else{
        rig.position.z=strike*lunge-a*(1-b)*.12;
        if(float)rig.position.y-=strike*float*.45;
        if(P.legs.length>2||kind==='spider'||kind==='mantis')rig.rotation.x=-a*(1-b)*.22+strike*.12;
        if(P.segs.length){for(const s of P.segs)s.o.position.z+=strike*.5*s.k*s.k-a*(1-b)*.25*s.k}
        if(P.head&&P.head.isGroup&&P.head!==rig)P.head.rotation.x+=strike*.35-a*(1-b)*.2;
        if(P.jaw)P.jaw.rotation.x+=a*(1-b)*.5;
        for(const A of P.arms){A.p.rotation.x=a>0&&b===0?lerp(A.rest,A.rest-2.3,a):lerp(A.rest-2.3,A.rest+.4,b)*(1-c)+A.rest*c}
        if(squash)rig.scale.set(1+a*.15-strike*.1,1-a*.18+strike*.12,1+a*.15-strike*.1);
        if(b>.5&&!st.fired){st.fired=true;const s=new T3.Mesh(new T3.TorusGeometry(.7,.05,4,24,Math.PI*.8),glow(lt(GL,.2),.9));s.position.set(0,top*.55,.8);s.rotation.set(0,0,-.4);
          spawn(s,.35,(m,u)=>{m.material.opacity=.9*(1-u);m.rotation.z=-.4-u*1.8;m.scale.setScalar(1+u*.3)})}
      }
    }
    if(st.name==='victory'&&k<1){rig.position.y+=Math.sin(Math.min(1,k/.6)*Math.PI)*.45}
    for(let i=burst.length-1;i>=0;i--){const q=burst[i];q.t+=dt;const u=Math.min(1,q.t/q.life);q.upd(q.mesh,u);
      if(u>=1){fig.remove(q.mesh);meshes--;q.mesh.geometry.dispose();q.mesh.material.dispose();burst.splice(i,1)}}
  }
  let flashV=-1;const HIT=new T3.Color(1,.55,.55);
  function flash(v){v=v>0?Math.min(1,v):0;if(Math.abs(v-flashV)<.02&&(v>0||flashV===0))return;flashV=v;for(const m of mats){if(!m.userData.e0)m.userData.e0=m.emissive.clone();m.emissive.copy(m.userData.e0).lerp(HIT,v*.8)}}
  const api={fig,ht:Math.max(.8,ht),wd:Math.max(.8,sz.x,sz.z*.8),update,pose,stateName:()=>st.name,flash,meshes:()=>meshes,
    info:{kind,known:!!BUILD[kind],type,float,boss,elite,shiny,hue},shotBy:null};// shotBy: ()=>true when the caller flies a real shot for its casts
  return api;
}
