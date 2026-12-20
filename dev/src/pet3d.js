/* ===================== 3D PETS (v6.1 "Side by Side") =====================
   The companion (pets.js) as a small low-poly 3D model, built in code in the same cel-shaded style as the heroes
   and monsters (hero3d.js, monster3d.js). Nothing is downloaded apart from three.js.
   - One builder per species (`sp` in PETS): pup, bun, moth, newt, bird, cat, turtle, sprite, owl, dragon, fox,
     and since v6.4 hog, otter, beetle, whale, ray,
     matching the 2D art (ears, tails, wings, gills, shells, crystals), coloured by the pet's own c/c2 colours.
     A pet's own touches: the Ember Pup's flame tuft, Coinbeak's coin, Sparkfinch's spark, the Shade Lynx's ear tufts,
     Frostkit's snowflake. An unknown species gets a plain round critter, so a future pet never breaks a 3D view.
   - Epic pets get a few orbiting sparkles, Legendary ones a golden aura and stars, like the 2D card.
   - Idle motion: breathing, blinking, ear and tail wags, wing flaps, floating for fliers. Poses: 'hop' (a little jump)
     and 'cheer' (two jumps and a spin).
   - Small: about 25 to 55 meshes, ink outlines only on the main shapes.
   makePet3D(T3,p) returns {fig, ht, wd, update(t,dt), pose(name,now), stateName(), meshes(), info}. It only reads p.
   Used by battle3d.js (the companion beside the team) and td3d.js (the companion by the base on the 3D map). */
var PET3D_SP=['pup','bun','moth','newt','bird','cat','turtle','sprite','owl','dragon','fox','hog','otter','beetle','whale','ray'];
function makePet3D(T3,p){
  const SH=hg3Shared(T3);p=p||{};
  const sp=String(p.sp||''),k=String(p.k||''),r=Math.max(0,Math.min(3,+p.r||0));
  const C=p.c||'#a9b1cc',C2=p.c2||'#ffffff',DC=dk(C,.28),LC=lt(C,.18),INKC='#1d1626',RC=(typeof PET_RAR!=='undefined'&&PET_RAR[r]?PET_RAR[r].c:'#ffc23d');
  let meshes=0;const mc={};
  const toon=(col,o)=>{const kk=col+JSON.stringify(o||0);return mc[kk]||(mc[kk]=new T3.MeshToonMaterial(Object.assign({color:new T3.Color(col),gradientMap:SH.ramp},o||{})))};
  const flat=col=>mc['b'+col]||(mc['b'+col]=new T3.MeshBasicMaterial({color:new T3.Color(col)}));
  const glow=(col,op)=>new T3.MeshBasicMaterial({color:new T3.Color(col),transparent:true,opacity:op==null?.8:op,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide});
  const ink=new T3.ShaderMaterial({uniforms:{c:{value:new T3.Color(INKC)},th:{value:.022}},
    vertexShader:'uniform float th;void main(){vec3 p=position+normalize(normal)*th;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',
    fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.0);}',side:T3.BackSide});
  const add=(parent,geo,mat,x,y,z,o)=>{const m=new T3.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);
    if(o){if(o.s!=null)Array.isArray(o.s)?m.scale.set(o.s[0],o.s[1],o.s[2]):m.scale.setScalar(o.s);if(o.r)m.rotation.set(o.r[0]||0,o.r[1]||0,o.r[2]||0);
      if(o.ink){m.add(new T3.Mesh(geo,ink));meshes++}}
    parent.add(m);meshes++;return m};
  const G=(pa,x,y,z)=>{const g=new T3.Group();if(pa)pa.add(g);g.position.set(x||0,y||0,z||0);return g};
  const sph=(rad,w,h,a,b,c,d)=>new T3.SphereGeometry(rad,w||14,h||10,a,b,c,d);
  const cyl=(rt,rb,h,s)=>new T3.CylinderGeometry(rt,rb,h,s||12);
  const cone=(rad,h,s)=>new T3.ConeGeometry(rad,h,s||8);
  const tor=(R,t,rs,ts,arc)=>new T3.TorusGeometry(R,t,rs||5,ts||12,arc);
  const V=(x,y,z)=>new T3.Vector3(x,y,z);
  const strand=(pts,r0,r1,o)=>hg3Strand(T3,pts,r0,r1,Object.assign({segs:8,rs:6},o||{}));
  const sprite=(pa,col,op,s,x,y,z,map)=>{const m=new T3.Sprite(new T3.SpriteMaterial({map:map||SH.soft,color:new T3.Color(col),transparent:true,opacity:op,depthWrite:false,blending:T3.AdditiveBlending}));m.scale.setScalar(s);m.position.set(x,y,z);pa.add(m);meshes++;return m};

  const fig=new T3.Group(),rig=G(fig);
  const P={ears:[],wings:[],tails:[],eyes:[],pulse:[],spin:[],bob:[],flame:null};
  let float=0,known=true;
  /* ---- shared parts ---- */
  let body,head;
  const stdBody=(o)=>{o=o||{};body=G(rig,0,o.y||.4,0);
    add(body,sph(.36),toon(C),0,0,0,{s:o.s||[1,.84,.92],ink:true});
    if(!o.nobelly)add(body,sph(.24,12,8),toon(C2),0,-.06,.28,{s:[.85,.8,.42]});return body};
  const stdHead=(o)=>{o=o||{};head=G(rig,0,o.y||.96,o.z||.04);add(head,sph(o.r||.36),toon(o.col||C),0,0,0,{s:o.s||[1,.94,.95],ink:true});return head};
  const face=(o)=>{o=o||{};const h=head,R=o.r||.36,sz=o.eye||1,ey=o.ey==null?.02:o.ey,ex=(o.ex||.13);
    for(const sx of [-1,1]){const e=G(h,sx*ex,ey,R*.86);add(e,sph(.058*sz,10,8),flat(INKC),0,0,0,{s:[1,1.25,.55]});add(e,sph(.02*sz,6,5),flat('#ffffff'),.018*sz,.03*sz,.03);P.eyes.push(e)}
    if(!o.noblush)for(const sx of [-1,1])add(h,sph(.045,8,6),flat('#ff8aac'),sx*(ex+.09),ey-.1,R*.8,{s:[1.4,.7,.3]});
    if(!o.nosmile)add(h,tor(.038,.011,4,8,Math.PI),flat(INKC),0,ey-.1,R*.93,{r:[0,0,Math.PI]});
    if(o.nose)add(h,sph(.03,8,6),flat(o.nose),0,ey-.055,R*.95,{s:[1.3,.9,.8]})};
  const feet=(o)=>{o=o||{};for(const sx of [-1,1])add(rig,sph(.09,10,8),toon(o.col||DC),sx*(o.x||.17),.05,o.z==null?.12:o.z,{s:[1,.6,1.3],ink:true})};
  const tail=(pts,r0,r1,col,o)=>{const pv=G(body||rig,pts[0].x,pts[0].y,pts[0].z);const rel=pts.map(q=>V(q.x-pts[0].x,q.y-pts[0].y,q.z-pts[0].z));
    add(pv,strand(rel,r0,r1,Object.assign({ref:V(1,0,0)},o||{})),toon(col||C),0,0,0,{ink:true});P.tails.push({p:pv,a:.35,s:4.5});return pv};
  const ear=(sx,x,y,z,geo,col,inner,rz,o)=>{const pv=G(head,sx*x,y,z);const m=add(pv,geo,toon(col),0,(o&&o.oy)||0,0,{s:o&&o.s,ink:true});pv.rotation.z=-sx*(rz||0);
    if(inner)add(pv,inner.geo,toon(inner.col),0,((o&&o.oy)||0)+(inner.dy||0),inner.dz||.04,{s:inner.s});P.ears.push({p:pv,sx,rz:-sx*(rz||0)});return pv};
  const wing=(pa,sx,x,y,z,geo,col,o)=>{const pv=G(pa,sx*x,y,z);add(pv,geo,toon(col,{side:T3.DoubleSide}),sx*((o&&o.ox)||0),(o&&o.oy)||0,0,{s:o&&o.s,r:o&&o.r?[o.r[0],sx*o.r[1],sx*o.r[2]]:null,ink:!(o&&o.noink)});P.wings.push({p:pv,sx,a:(o&&o.a)||.5,s:(o&&o.sp)||8,y0:(o&&o.y0)||0});return pv};

  /* ================= SPECIES ================= */
  const B={
    pup(){stdBody();stdHead();face({nose:INKC});feet();
      for(const sx of [-1,1])ear(sx,.41,.06,.02,sph(.1,10,8),DC,null,.4,{s:[1.1,2.1,.6],oy:-.1});
      tail([V(0,.02,-.28),V(-.06,.18,-.42),V(-.03,.38,-.4)],.06,.03,C);
      const fl=G(head,0,.34,0);add(fl,cone(.1,.24,7),toon('#ff8a2a'),0,.1,0,{ink:true});add(fl,cone(.055,.15,6),flat('#ffe27a'),0,.06,.06);P.flame=fl},
    bun(){stdBody();stdHead();face();feet();
      add(head,sph(.025,6,5),flat('#ff7aa0'),0,-.04,.34);
      for(const sx of [-1,1])ear(sx,.13,.26,-.02,sph(.09,10,8),C,{geo:sph(.05,8,6),col:C2,s:[1,3.1,.3],dy:.02,dz:.05},.14,{s:[1,3,.55],oy:.24});
      add(body,sph(.11,10,8),toon('#ffffff'),0,-.04,-.33,{ink:true});
      add(head,sph(.05,8,6),toon('#ff9ad0'),-.24,.28,.12);add(head,sph(.04,8,6),toon('#4aa83a'),-.17,.3,.12,{s:[1.6,.6,.8]})},
    moth(){float=.18;body=G(rig,0,.38,0);add(body,sph(.27),toon(C2),0,0,0,{s:[.85,1.15,.8],ink:true});
      for(const y of [-.05,-.17])add(body,tor(.205-(y<-.1?.04:0),.018,4,14),toon(DC),0,y,0,{r:[Math.PI/2,0,0]});
      stdHead({r:.31,y:.9});face({r:.31,ex:.11});
      for(const sx of [-1,1]){const w=wing(body,sx,.18,.1,-.1,sph(.34,12,8),C,{s:[1,.82,.12],ox:.3,r:[0,.3,.35],a:.45,sp:7});add(w,sph(.08,8,6),flat(C2),sx*.36,.04,.05);add(w,sph(.035,6,5),flat(DC),sx*.36,.04,.08);
        wing(body,sx,.12,-.14,-.08,sph(.2,10,8),DC,{s:[1,.75,.12],ox:.2,r:[0,.3,-.35],a:.35,sp:7});
        add(head,strand([V(sx*.08,.22,.1),V(sx*.16,.38,.16),V(sx*.24,.44,.12)],.016,.012),toon(INKC));add(head,sph(.045,8,6),toon(C2),sx*.24,.44,.12,{ink:true})}
      sprite(rig,C,.35,1.5,0,.6,-.1)},
    newt(){body=G(rig,0,.28,0);add(body,sph(.36),toon(C),0,0,0,{s:[1.15,.66,1.05],ink:true});add(body,sph(.24,12,8),toon(C2),0,-.05,.16,{s:[1.1,.55,.7]});
      stdHead({y:.72,z:.12,s:[1.25,.86,.95]});face({ex:.16,ey:.04});
      for(const sx of [-1,1])for(let i=0;i<3;i++){const g=ear(sx,.47,.06-i*.08,0,cone(.04,.18,5),'#ff8ab8',null,0);g.rotation.z=-sx*(1.2+(i-1)*.45);P.ears[P.ears.length-1].rz=g.rotation.z}
      feet({x:.24,z:.18});feet({x:.24,z:-.16});
      tail([V(0,-.02,-.3),V(-.12,-.08,-.55),V(-.34,-.1,-.62),V(-.46,-.06,-.48)],.11,.02,C);
      for(const [x,y,z] of [[-.16,.12,.3],[.2,.08,.28]])add(body,sph(.03,6,5),flat(C2),x,y,z)},
    bird(){const bk=k==='magpie'?'#ffd24a':'#ff9a2a';float=.04;
      stdBody({y:.42,s:[1.05,1,.95]});stdHead({r:.32,y:.92});face({r:.32,ex:.12,nosmile:1});
      add(head,cone(.07,.16,6),toon(bk),0,-.07,.33,{r:[Math.PI/2,0,0],ink:true});
      for(let i=-1;i<=1;i++)add(head,cone(.04,.18,5),toon(DC),i*.06,.34,-.02-Math.abs(i)*.03,{r:[-.3,0,-i*.4]});
      for(const sx of [-1,1])wing(body,sx,.33,.02,0,sph(.14,10,8),DC,{s:[.5,1,1.1],r:[0,0,.25],a:.25,sp:5});
      add(body,cone(.12,.22,4),toon(DC),0,-.08,-.36,{r:[-1.9,0,0],ink:true});
      for(const sx of [-1,1]){add(rig,cyl(.016,.016,.12,5),toon(bk),sx*.12,.08,.08);add(rig,sph(.04,6,5),toon(bk),sx*.12,.02,.12,{s:[1.3,.4,1.5]})}
      if(k==='magpie'){const cn=G(rig,.42,.95,.05);add(cn,cyl(.1,.1,.03,14),toon('#ffd24a',{emissive:new T3.Color('#604000')}),0,0,0,{r:[Math.PI/2,0,0],ink:true});add(cn,cyl(.05,.05,.034,4),flat('#a8761a'),0,0,0,{r:[Math.PI/2,0,0]});P.spin.push({o:cn,ax:'y',s:2.2});P.bob.push({o:cn,y:.95,a:.05,s:2.6})}
      else{const s=sprite(rig,'#ffe24a',.9,.24,.4,1.15,.05,SH.star);P.pulse.push({m:s.material,b:.6,a:.4,s:7})}},
    cat(){const lx=k==='lynx';stdBody();stdHead();face({nose:'#ff7aa0'});feet();
      for(const sx of [-1,1]){const e=ear(sx,.2,.24,0,cone(.11,.24,4),C,{geo:cone(.06,.15,4),col:C2,dy:-.02,dz:.04},.3,{oy:.08});
        if(lx)add(e,cone(.018,.12,4),toon(INKC),0,.25,0)}
      tail([V(0,.0,-.3),V(-.18,.08,-.42),V(-.26,.32,-.38),V(-.18,.46,-.3)],.06,.035,C);
      if(lx)for(const x of [-.07,0,.07])add(head,cyl(.012,.012,.08,4),toon(DC),x,.26,.24,{r:[.5,0,x*3]});
      else{const s=sprite(rig,'#ffffff',.85,.26,.42,1.2,0,SH.star);P.pulse.push({m:s.material,b:.6,a:.35,s:3})}},
    turtle(){body=G(rig,0,.16,0);
      add(body,sph(.44,16,8,0,Math.PI*2,0,Math.PI/2),toon(C,{side:T3.DoubleSide}),0,0,-.04,{s:[1,.78,1.05],ink:true});
      add(body,cyl(.45,.45,.05,18),toon(C2),0,0,-.04);
      add(body,cyl(.15,.17,.06,6),toon(LC),0,.33,-.04);
      for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(body,cyl(.09,.1,.05,6),toon(LC),Math.sin(a)*.26,.24,Math.cos(a)*.28-.04,{r:[Math.cos(a)*.6,0,-Math.sin(a)*.6]})}
      for(const [x,z] of [[-.28,.22],[.28,.22],[-.28,-.28],[.28,-.28]])add(rig,sph(.09,8,6),toon(C2),x,.07,z,{s:[1,.7,1.2],ink:true});
      add(body,cone(.06,.14,4),toon(C2),0,-.02,-.5,{r:[-Math.PI/2,0,0]});
      stdHead({r:.27,y:.5,z:.42,col:C2});face({r:.27,ex:.1});
      add(head,strand([V(0,.24,0),V(.03,.36,.02),V(-.02,.44,.04)],.018,.012),toon('#6a9a4a'));
      for(const sx of [-1,1])add(head,sph(.05,8,6),toon('#7fd36a'),sx*.06,.44,.04,{s:[1.6,.5,.9],r:[0,0,sx*.4]})},
    sprite(){float=.2;body=G(rig,0,.36,0);
      const cr=add(body,new T3.OctahedronGeometry(.26,0),toon('#bff2ff',{emissive:new T3.Color('#1a6a90')}),0,0,0,{s:[1,1.35,1],ink:true});P.spin.push({o:cr,ax:'y',s:1.4});
      stdHead({r:.3,y:.92});face({r:.3,ex:.11});
      const top=add(head,new T3.OctahedronGeometry(.1,0),toon('#ffffff',{emissive:new T3.Color('#3aa0d0')}),0,.4,0,{s:[1,1.5,1],ink:true});P.spin.push({o:top,ax:'y',s:-2});
      for(const sx of [-1,1])wing(body,sx,.16,.14,-.1,sph(.26,10,8),'#ffffff',{s:[1,.5,.1],ox:.24,r:[0,.3,.45],a:.4,sp:11,noink:1});
      P.wings.forEach(w=>w.p.children.forEach(m=>{if(m.material){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.55}}));
      const h=sprite(rig,C,.5,1.7,0,.62,-.1);P.pulse.push({m:h.material,b:.42,a:.12,s:2.4})},
    owl(){stdBody({y:.42,s:[1.12,1.02,.95]});stdHead({r:.38,y:.98});
      for(const sx of [-1,1])add(head,cyl(.13,.13,.03,14),toon(C2),sx*.14,.03,.3,{r:[Math.PI/2,0,0]});
      face({r:.38,ex:.14,ey:.03,eye:1.2,nosmile:1,noblush:1});
      add(head,cone(.05,.12,4),toon('#ffb53a'),0,-.1,.36,{r:[Math.PI/2+.4,0,0],ink:true});
      for(const sx of [-1,1])ear(sx,.22,.3,0,cone(.07,.2,4),DC,null,.35);
      const ru=add(head,new T3.OctahedronGeometry(.045,0),glow('#8affe0',.95),0,.26,.28);P.pulse.push({m:ru.material,b:.75,a:.25,s:3});
      for(const sx of [-1,1])wing(body,sx,.37,.02,0,sph(.14,10,8),DC,{s:[.45,1.1,1],r:[0,0,.12],a:.2,sp:4});
      for(const sx of [-1,1])for(let i=-1;i<=1;i++)add(body,tor(.035,.01,3,6,Math.PI),flat(DC),sx*.08+i*.05,-.04+Math.abs(i)*.0,.31,{r:[0,0,Math.PI]});
      feet({col:'#ffb53a'})},
    dragon(){stdBody();stdHead();face();feet();
      for(const sx of [-1,1])add(head,strand([V(sx*.15,.26,-.02),V(sx*.22,.42,-.06),V(sx*.2,.56,-.14)],.05,.008),toon(C2),0,0,0,{ink:true});
      for(const y of [-.02,-.1,-.18])add(body,cyl(.15-Math.abs(y)*.3,.15-Math.abs(y)*.3,.012,10),toon(dk(C2,.25)),0,y,.29,{r:[Math.PI/2,0,0]});
      const shape=new T3.Shape(),pts=[[0,0],[.25,.3],[.6,.42],[.5,.18],[.68,.12],[.42,-.02],[.5,-.16],[.18,-.08]];shape.moveTo(0,0);pts.slice(1).forEach(q=>shape.lineTo(q[0],q[1]));
      const wgR=new T3.ExtrudeGeometry(shape,{depth:.03,bevelEnabled:false});wgR.translate(0,0,-.015);
      const sl=new T3.Shape();sl.moveTo(0,0);pts.slice(1).forEach(q=>sl.lineTo(-q[0],q[1]));const wgL=new T3.ExtrudeGeometry(sl,{depth:.03,bevelEnabled:false});wgL.translate(0,0,-.015);
      wing(body,-1,.2,.12,-.18,wgL,DC,{r:[0,-.5,0],a:.5,sp:6});wing(body,1,.2,.12,-.18,wgR,DC,{r:[0,-.5,0],a:.5,sp:6});
      const tl=tail([V(0,-.06,-.28),V(-.18,-.14,-.46),V(-.38,-.1,-.52),V(-.5,.0,-.44)],.09,.03,C);
      add(tl,cone(.07,.14,4),toon(C2),-.5,.1,-.16,{r:[0,0,.6],ink:true})},
    fox(){stdBody();stdHead();feet();
      add(head,sph(.2,12,8),toon('#ffffff'),0,-.1,.2,{s:[1.1,.7,.8]});
      face({nose:INKC,ey:.05});
      for(const sx of [-1,1])ear(sx,.2,.24,-.02,cone(.12,.32,4),C,{geo:cone(.07,.2,4),col:'#fff4fb',dy:-.03,dz:.04},.28,{oy:.12});
      const tl=tail([V(0,.02,-.28),V(-.22,.08,-.5),V(-.34,.36,-.56),V(-.24,.6,-.48)],.1,.07,C,{bulge:.6});
      add(tl,sph(.1,10,8),toon('#ffffff'),-.24,.6,-.2,{s:[1,1.2,1],ink:true});},
    /* ---- v6.4 "Wild Friends" ---- */
    hog(){stdBody();stdHead({col:C2,r:.33,y:.9,z:.1});face({r:.33,ex:.12,nose:INKC});feet();
      const back=G(rig,0,.62,-.08);// a dome of spines over the back and the top of the head
      add(back,sph(.44,12,8,0,Math.PI*2,0,Math.PI*.62),toon(DC),0,0,-.02,{s:[1,1,.95],r:[-.55,0,0],ink:true});
      const sg=G(back,0,0,-.02);sg.rotation.x=-.55;
      for(let i=0;i<14;i++){const a=i/14*Math.PI*2,row=i%2,el=row?.5:1.08;if(!row&&Math.sin(a)>.55)continue;
        const d=V(Math.sin(el)*Math.cos(a),Math.cos(el),Math.sin(el)*Math.sin(a)),m=add(sg,cone(.075,.3,5),toon(row?LC:DC),d.x*.52,d.y*.52,d.z*.5);m.quaternion.setFromUnitVectors(V(0,1,0),d)}
      const be=G(back,.24,.34,.08);add(be,sph(.07,10,8),toon('#d83a5a'),0,0,0,{ink:true});add(be,sph(.04,6,5),toon('#4aa83a'),.02,.07,0,{s:[1.6,.5,.9]});P.bob.push({o:be,y:.34,a:.015,s:3})},
    otter(){stdBody({s:[.95,1.02,.9]});stdHead({r:.34,y:.92});
      add(head,sph(.17,12,8),toon(C2),0,-.08,.22,{s:[1.15,.75,.75]});face({r:.34,ex:.12,ey:.05,nose:INKC});
      for(const sx of [-1,1])ear(sx,.25,.2,-.02,sph(.075,8,6),DC,null,.2,{s:[1,1,.6]});
      for(const sx of [-1,1])for(const dy of [-.04,.02])add(head,cyl(.004,.004,.16,3),flat(INKC),sx*.17,-.08+dy,.27,{r:[0,0,Math.PI/2+sx*dy*3]});
      const sh=G(rig,0,.46,.3);add(sh,sph(.1,10,6,0,Math.PI*2,0,Math.PI/2),toon('#ffd8e8',{side:T3.DoubleSide}),0,0,0,{s:[1.2,.6,1],r:[.9,0,0],ink:true});
      for(const sx of [-1,1])add(sh,sph(.065,8,6),toon(DC),sx*.12,-.02,-.02,{ink:true});P.bob.push({o:sh,y:.46,a:.02,s:2.6});
      feet();tail([V(0,-.12,-.3),V(-.06,-.22,-.5),V(-.1,-.3,-.66)],.1,.06,DC,{bulge:.3})},
    beetle(){body=G(rig,0,.34,-.04);
      add(body,sph(.4,14,10),toon(dk(C,.45)),0,-.04,0,{s:[1,.62,1.1]});
      for(const sx of [-1,1]){const w=wing(body,sx,.005,.02,0,sph(.4,12,8,0,Math.PI,0,Math.PI*.55),C,{s:[1,.85,1.12],r:[0,Math.PI/2,0],a:.08,sp:3});
        for(const [x,z,rr] of [[.18,.12,.08],[.2,-.14,.065]])add(w,sph(rr,8,6),flat(C2),sx*x,.27,z,{s:[1,.45,1]})}
      add(body,new T3.BoxGeometry(.014,.02,.8),flat(INKC),0,.32,0);
      for(const sx of [-1,1])for(const z of [.2,0,-.2]){add(rig,cyl(.022,.016,.24,5),toon(INKC),sx*.38,.16,z-.04,{r:[0,0,sx*1.1]})}
      stdHead({r:.27,y:.42,z:.5,col:dk(C,.45)});face({r:.27,ex:.1,ey:0});
      const hn=add(head,cone(.08,.32,6),toon(C2),0,.26,.1,{r:[.45,0,0],ink:true});
      for(const sx of [-1,1]){add(head,strand([V(sx*.08,.2,0),V(sx*.2,.36,.06),V(sx*.28,.44,0)],.014,.01),toon(INKC));add(head,sph(.035,6,5),toon(C2),sx*.28,.44,0)}},
    whale(){float=.24;body=G(rig,0,.42,0);
      add(body,sph(.48,16,12),toon(C),0,0,0,{s:[1.08,.78,1.2],ink:true});
      add(body,sph(.4,14,8),toon(C2),0,-.12,.12,{s:[1.05,.6,1.15]});
      head=G(body,0,.04,.3);face({r:.34,ex:.19,ey:0});
      for(const sx of [-1,1])wing(body,sx,.46,-.14,.12,sph(.16,10,8),DC,{s:[1,.28,.55],ox:.08,r:[0,.3,.35],a:.3,sp:3});
      const tl=tail([V(0,.04,-.5),V(0,.14,-.72),V(0,.3,-.82)],.13,.07,C);
      add(tl,sph(.16,10,8),toon(DC),0,.27,-.32,{s:[1.9,.26,.7],ink:true});
      const mo=G(body,0,.52,.02);add(mo,tor(.1,.035,5,14,Math.PI*1.35),toon('#fff2a8',{emissive:new T3.Color('#6a5a10')}),0,0,0,{r:[0,0,-.6],ink:true});
      P.bob.push({o:mo,y:.52,a:.04,s:2});const g=sprite(mo,'#fff2a8',.55,.42,0,0,0);P.pulse.push({m:g.material,b:.45,a:.15,s:2.2})},
    ray(){float=.14;body=G(rig,0,.36,0);body.rotation.x=.5;// tilted forward so its back and face show
      add(body,sph(.24,14,10),toon(C),0,0,0,{s:[1.15,.48,1.35],ink:true});
      add(body,sph(.2,12,8),toon(C2),0,-.04,.02,{s:[1.1,.3,1.25]});
      for(const sx of [-1,1]){const sh=new T3.Shape();sh.moveTo(0,.22);sh.quadraticCurveTo(sx*.4,.12,sx*.66,-.08);sh.quadraticCurveTo(sx*.3,-.12,0,-.26);sh.lineTo(0,.22);
        const g=new T3.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false,curveSegments:6});g.rotateX(Math.PI/2);g.translate(0,.025,0);
        const w=wing(body,sx,.1,0,.02,g,C,{a:.38,sp:4});add(w,sph(.05,6,5),flat(C2),sx*.34,.04,-.02,{s:[2.2,.3,.8]})}
      head=G(body,0,.07,.08);face({r:.3,ex:.1,ey:0});
      for(const sx of [-1,1])add(body,cone(.04,.16,5),toon(DC),sx*.15,.02,.32,{r:[Math.PI/2,0,sx*-.3],ink:true});
      const tl=tail([V(0,0,-.3),V(.02,-.04,-.58),V(-.04,-.02,-.86)],.04,.012,DC);
      const sp=sprite(tl,'#ffe24a',.95,.22,-.04,-.02,-.58,SH.star);P.pulse.push({m:sp.material,b:.7,a:.3,s:8})}
  };
  function blob(){known=false;stdBody();stdHead();face();feet()}
  (B[sp]||blob)();

  /* ---- rarity sparkle ---- */
  fig.updateMatrixWorld(true);
  const bb=new T3.Box3().setFromObject(fig),sz=new T3.Vector3();bb.getSize(sz);
  const top=bb.max.y,ht=Math.max(.6,bb.max.y-Math.min(0,bb.min.y));
  if(r>=3){const a=sprite(fig,RC,.32,Math.max(sz.x,sz.y)*1.6,0,top*.5,-.3);P.pulse.push({m:a.material,b:.3,a:.1,s:1.8});
    const ring=G(fig,0,top*.55,0);for(let i=0;i<4;i++){const q=i/4*Math.PI*2;const s=sprite(ring,RC,.95,.16,Math.cos(q)*sz.x*.7,(i%2?.2:-.15)*sz.y,Math.sin(q)*sz.x*.7,SH.star);s.userData.ph=i}P.spin.push({o:ring,ax:'y',s:1.1})}
  else if(r===2){const ring=G(fig,0,top*.55,0);for(let i=0;i<3;i++){const q=i/3*Math.PI*2;sprite(ring,RC,.8,.12,Math.cos(q)*sz.x*.65,(i-1)*.12,Math.sin(q)*sz.x*.65)}P.spin.push({o:ring,ax:'y',s:.9})}

  /* ================= MOTION ================= */
  const st={name:'idle',t0:0,dur:0};
  function pose(name,now){if(name!=='hop'&&name!=='cheer')name='idle';st.name=name;st.t0=now||0;st.dur=name==='hop'?.5:name==='cheer'?1.3:0}
  function update(t,dt){
    const k=st.dur?(t-st.t0)/st.dur:1;if(st.name!=='idle'&&(k>=1||k<0)){st.name='idle';st.dur=0}
    const br=Math.sin(t*2.6);
    let y=float?float+Math.sin(t*2.2)*.05:0,sy=1+br*.025,sxz=1-br*.012,spin=0;
    if(st.name==='hop'){const u=Math.min(1,k/.85);y+=Math.sin(u*Math.PI)*.32;const sq=k<.12?k/.12:k>.85?(1-k)/.15:0;sy-=sq*.12;sxz+=sq*.08}
    else if(st.name==='cheer'){const n=k<.5?k/.5:(k-.5)/.5;y+=Math.sin(n*Math.PI)*(k<.5?.3:.42);if(k>=.5)spin=(k-.5)/.5*Math.PI*2}
    rig.position.y=y;rig.scale.set(sxz,sy,sxz);rig.rotation.y=spin;
    if(head)head.rotation.set(Math.sin(t*1.3)*.05,Math.sin(t*.6)*.18,Math.sin(t*.9)*.05);
    const bl=(t%3.7)<.13;for(const e of P.eyes)e.scale.y=bl?.15:1;
    for(const E of P.ears)E.p.rotation.z=E.rz+Math.max(0,Math.sin(t*2.3+E.sx))*.12*E.sx*-1;
    for(const T of P.tails)T.p.rotation.y=Math.sin(t*T.s)*T.a;
    const excited=st.name!=='idle';
    for(const W of P.wings){const f=Math.sin(t*W.s*(excited?1.6:1))*W.a;W.p.rotation.y=W.sx*f*.6;W.p.rotation.z=W.sx*f*.4}
    for(const s of P.spin)s.o.rotation[s.ax]+=(dt||0)*s.s;
    for(const s of P.bob)s.o.position.y=s.y+Math.sin(t*s.s)*s.a;
    for(const s of P.pulse)s.m.opacity=Math.max(0,s.b+Math.sin(t*s.s)*s.a);
    if(P.flame)P.flame.scale.set(1,1+Math.sin(t*9)*.14,1);
  }
  update(0,0);
  return {fig,ht,wd:Math.max(.6,sz.x,sz.z*.8),update,pose,stateName:()=>st.name,meshes:()=>meshes,info:{sp,k,r,known,float}};
}
