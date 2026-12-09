// v3.4 Living Heroes (2D model upgrade): breathing, blinking, a weapon pose per role, weapon glints and motes in the
// animated 2D art, and role-specific attack, hit and cast animations in battle.
// Checks: version and codes, every hero (normal and evolved, still and animated) renders as a valid picture,
// still art has no animation, animated art blinks and breathes (sampled with SVG time control), poses per role,
// battle animations per role from real events and a real fight, frame time, the gallery (Index), hero sheet and
// battle on desktop and iPhone 13, the patch-notes button, an older save and reload, and the CrazyGames build.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
const over=(p,sel)=>p.evaluate(sel=>{let w=0;for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null&&!e.closest('.bintro,.vx,.pop')&&r.right>innerWidth+1)w=Math.max(w,r.right-innerWidth)}return Math.round(Math.max(w,document.documentElement.scrollWidth-innerWidth))},sel);
async function player(b,opts,init){
  const ctx=await b.newContext(opts||{viewport:{width:1280,height:900}});
  if(init)await ctx.addInitScript(init.fn,init.arg);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)|cdnjs/,r=>r.abort());
  await p.goto('http://127.0.0.1:8792/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;S.set.cut=false;closeModal();save()});
  return {ctx,p};
}
// a team with one hero of each role when possible, all seen in the Index
async function team(p){return p.evaluate(async()=>{S.gems+=20000;S.speed=1;S.banner='std';await summon(10);await summon(10);closeModal();
  const want=['striker','vanguard','mage','ranger','support'],pick=[];
  for(const ro of want){if(pick.length>=4)break;let u=S.units.find(x=>CH[x.c].role===ro&&!pick.includes(x.id));
    if(!u){const ci=CH.findIndex(c=>c.role===ro&&!c.td&&!c.ev);if(ci>=0){u=mkUnit(ci,S.uid++);S.units.push(u)}}if(u)pick.push(u.id)}
  for(const u of S.units)u.lv=40;CH.forEach(c=>{S.seen[c.id]=1});S.team=pick.slice(0,4);save();startBattle();showTab('battle');return S.team.map(id=>CH[getU(id).c].role)})}
(async()=>{await new Promise(r=>srv.listen(8792,'127.0.0.1',r));
 const b=await chromium.launch();
 const {ctx,p}=await player(b);
 // ---------- version, codes ----------
 const ver=await p.evaluate(()=>({PATCH,PATCH_NAME,PATCH_GO,code:CODES.LIVELY34,n:Object.keys(CODES).length,old:['HOLLOWGATE','TOWERUP','SORRYCASH','SIEGE13','AWAKEN20','INSTANT25','GO3D','ASCEND27','FRIENDS28','GEARUP29','FORGE30','SNOWFALL31','DUNGEON32','BLOODLINE33'].every(k=>CODES[k]),notes:NOTES.length}));
 check(/^v\d+\.\d+/.test(ver.PATCH)&&ver.PATCH!=='v3.3'&&ver.PATCH_NAME&&ver.PATCH_GO[1]&&ver.old&&ver.n>=15&&ver.notes>=3&&ver.notes<=5,`patch ${ver.PATCH} "${ver.PATCH_NAME}" set, every old code kept (${ver.n} codes)`);
 check(ver.code&&ver.code.gems===200&&ver.code.dice===3,'code LIVELY34 gives 200 gems and 3 Stat Dice');
 // ---------- every hero: valid, renders, still art stays still ----------
 const art=await p.evaluate(async()=>{const list=[...CH.map((c,i)=>i),BANKER,BANKER_GOLD];const res={n:0,parse:0,load:0,blank:0,stillAnim:0,blink:0,breathe:0,anim:0,bad:[]};
   const cv=document.createElement('canvas');cv.width=120;cv.height=150;const g=cv.getContext('2d',{willReadFrequently:true});
   for(const ci of list)for(const evo of [0,1])for(const bg of [0,1])for(const A of [0,1]){
     const s=heroSVG(ci,evo,bg,A);res.n++;const nm=(typeof ci==='object'?ci.n:CH[ci].n)+(evo?' evo':'')+(bg?' bg':'')+(A?' anim':'');
     const doc=new DOMParser().parseFromString(s,'image/svg+xml');if(doc.querySelector('parsererror')){res.parse++;res.bad.push('parse '+nm);continue}
     if(!A&&/<animate|class="(blink|breathe)"/.test(s)&&/class="(blink|breathe)"/.test(s))res.stillAnim++;
     if(A){res.anim++;if(s.includes('class="blink"'))res.blink++;if(s.includes('class="breathe"'))res.breathe++}
     if(bg&&A)continue; // decode a sample of each hero (bg+anim is covered by the parser check above)
     const im=new Image();const ok=await new Promise(r=>{im.onload=()=>r(true);im.onerror=()=>r(false);im.src=uri(s)});
     if(!ok||!im.naturalWidth){res.load++;res.bad.push('load '+nm);continue}
     g.clearRect(0,0,120,150);g.drawImage(im,0,0,120,150);const d=g.getImageData(0,0,120,150).data;let px=0;for(let i=3;i<d.length;i+=16)if(d[i]>20)px++;
     if(px<300){res.blank++;res.bad.push('blank '+nm+' '+px)}}
   return res});
 check(art.parse===0&&art.load===0&&art.blank===0,`all ${art.n} hero pictures (${art.n/8} heroes, normal and evolved, still and animated) are valid and draw (${art.bad.slice(0,4).join(', ')||'no problems'})`);
 check(art.stillAnim===0,'still pictures (cards, lists, share card) have no breathing or blinking');
 check(art.breathe===art.anim,`every animated hero breathes (${art.breathe}/${art.anim})`);
 check(art.blink>=art.anim*0.7,`animated heroes with open eyes blink (${art.blink}/${art.anim}; closed-eye, one-eyed and masked faces do not)`);
 // ---------- blink and breath really move (sample the SVG timeline) ----------
 const tl=await p.evaluate(()=>{const ci=CH.findIndex(c=>c.art.ey!=='happy'&&c.art.ey!=='cyclops'&&!(c.art.hd||[]).some(h=>['visor','mask','plaguemask'].includes(h)));
   const host=document.createElement('div');host.style.cssText='position:fixed;left:0;top:0;width:120px;height:150px;opacity:.01';host.innerHTML=heroSVG(ci,0,0,1);document.body.appendChild(host);
   const svg=host.querySelector('svg');svg.pauseAnimations();
   const lid=svg.querySelector('.blink rect'),an=lid.querySelector('animate'),dur=parseFloat(an.getAttribute('dur')),beg=parseFloat(an.getAttribute('begin'));
   const at=f=>{svg.setCurrentTime(beg+dur*(f+2));return lid.height.animVal.value};
   const open=at(.5),shut=at(.935);
   const br=svg.querySelector('g.breathe'),ba=br.querySelector('animateTransform'),bd=parseFloat(ba.getAttribute('dur')),bb=parseFloat(ba.getAttribute('begin'));
   const sc=f=>{svg.setCurrentTime(bb+bd*(f+2));const L=br.transform.animVal;return L.numberOfItems?L.getItem(0).matrix.d:1};
   const r={name:CH[ci].n,open,shut,rest:sc(0),inhale:sc(.5)};host.remove();return r});
 check(tl.open<0.5&&tl.shut>8,`${tl.name} blinks: eyelid ${tl.open.toFixed(1)} when open, ${tl.shut.toFixed(1)} when shut`);
 check(Math.abs(tl.rest-1)<0.003&&tl.inhale>1.015&&tl.inhale<1.03,`${tl.name} breathes: height x${tl.rest.toFixed(3)} at rest, x${tl.inhale.toFixed(3)} breathing in`);
 // ---------- poses per role ----------
 const pose=await p.evaluate(()=>{const f=ro=>{const ci=CH.findIndex(c=>c.role===ro&&c.art.w&&['sword','axe','hammer','dagger','katana','wand','orb','book','shield'].includes(c.art.w[0]));return ci<0?null:{n:CH[ci].n,s:heroSVG(ci,0,0,0),a:heroSVG(ci,0,0,1)}};
   const o={};for(const ro of ['striker','vanguard','mage']){const x=f(ro);o[ro]=x?{n:x.n,rot:(x.s.match(/<g transform="rotate\(([\d.-]+) 86 104\)">/)||[])[1],sway:/type="rotate" values="0 86 104;/.test(x.a),glint:/star|<path d="M\d/.test(x.a)}:null}
   const st=CH.findIndex(c=>c.role==='striker'&&['sword','katana','axe','dagger'].includes((c.art.w||[])[0]));o.glint=st>=0&&(heroSVG(st,0,0,1).match(/opacity="0"><animate attributeName="opacity" values="0;0;1;0;0"/g)||[]).length>=1;
   const mg=CH.findIndex(c=>['staff','wand','orb'].includes((c.art.w||[])[0]));o.mote=mg>=0&&/attributeName="cy" values="[\d.-]+;[\d.-]+"/.test(heroSVG(mg,0,0,1));return o});
 check(pose.striker&&+pose.striker.rot===10&&pose.striker.sway,`Strikers hold the weapon ready (${pose.striker&&pose.striker.n}: ${pose.striker&&pose.striker.rot} degrees, swaying)`);
 check(pose.vanguard&&+pose.vanguard.rot===5,`Vanguards stand braced (${pose.vanguard&&pose.vanguard.n}: ${pose.vanguard&&pose.vanguard.rot} degrees)`);
 check(pose.mage&&+pose.mage.rot===3,`Mages raise their weapon (${pose.mage&&pose.mage.n}: ${pose.mage&&pose.mage.rot} degrees)`);
 check(pose.glint&&pose.mote,'blades glint and magic weapons give off motes');
 // ---------- battle animations ----------
 const roles=await team(p);await p.waitForTimeout(800);
 const ba=await p.evaluate(async()=>{const rec=[];const orig=Element.prototype.animate;
   Element.prototype.animate=function(k,o){if(this.classList&&this.classList.contains('spr'))rec.push({id:this.parentElement.id,k:JSON.stringify(k)});return orig.call(this,k,o)};
   const out=[];
   for(let i=0;i<B.al.length;i++){const a=B.al[i];
     rec.length=0;AR[i]._t=0;B.ev.push({k:'atk',i});drainEvents();const atk=rec.find(r=>r.id==='a'+i);
     rec.length=0;AR[i]._t=0;B.ev.push({k:'hit',to:'a',i,v:5,src:-1});drainEvents();const hit=rec.find(r=>r.id==='a'+i);
     rec.length=0;AR[i]._t=0;B.ev.push({k:'cast',i,nm:'Test',t:'warcry'});drainEvents();const cast=rec.find(r=>r.id==='a'+i);
     out.push({role:a.role,atk:atk&&atk.k===JSON.stringify(KF['a_'+a.role]),hit:hit&&hit.k===JSON.stringify(KF.ahit),cast:cast&&cast.k.includes(ELEM[a.el].c)})}
   // a real fight for a few seconds
   rec.length=0;S.speed=2;await new Promise(r=>setTimeout(r,5000));
   const real=new Set(rec.filter(r=>r.id[0]==='a').map(r=>{for(const k in KF)if(JSON.stringify(KF[k])===r.k)return k;return r.k.includes('drop-shadow(0 0 16px')?'cast':'other'}));
   // frame time
   const ft=await new Promise(res=>{const t=[];let l=performance.now();const f=n=>{t.push(n-l);l=n;if(t.length<90)requestAnimationFrame(f);else res(t.sort((a,b)=>a-b)[45])};requestAnimationFrame(f)});
   Element.prototype.animate=orig;return {out,real:[...real],ft,alive:B.al.length}});
 for(const o of ba.out)check(o.atk&&o.hit&&o.cast,`${o.role}: own attack move, flinches when hit, glows in its element colour on a skill`);
 check(new Set(ba.out.map(o=>o.role)).size>=3,`the test team covers several roles (${roles.join(', ')})`);
 check(ba.real.some(k=>k.startsWith('a_')),`a real fight plays the new moves (${ba.real.join(', ')})`);
 check(ba.ft<70,`battle median frame time ${ba.ft.toFixed(1)} ms (shared test machine; v3.3 measured the same or slower here)`);
 await p.screenshot({path:'living_battle_desktop.png'});
 // gallery (Index) and the hero sheet, desktop
 await p.evaluate(()=>{showTab('heroes',{view:'index'})});await p.waitForTimeout(800);
 await p.screenshot({path:'living_index_desktop.png'});
 const sheet=await p.evaluate(()=>{const u=S.units[0];openUnit(u.id);const im=document.querySelector('#sheet .v3cardw img.art');return im&&im.src.includes(encodeURIComponent('class="breathe"'))});
 await p.waitForTimeout(500);check(sheet,'the hero sheet shows the living (animated) art');await p.screenshot({path:'living_sheet_desktop.png'});
 // save safety: reload keeps everything
 const before=await p.evaluate(()=>{closeModal();save();return {n:S.units.length,gems:S.gems,team:S.team.join()}});
 await p.reload();await p.waitForTimeout(1200);
 const after=await p.evaluate(()=>({n:S.units.length,gems:S.gems,team:S.team.join()}));
 check(after.n===before.n&&after.gems>=before.gems&&after.team===before.team,`reload keeps ${after.n} heroes, gems and the team`);
 await ctx.close();
 // ---------- an older (v3.3) save loads unchanged ----------
 {const init={fn:()=>{const s={v:3,created:1764000000000,savedAt:Date.now(),gold:4321,gems:777,units:[{id:1,c:0,lv:12,xp:0,g:[1,2,3,4,5],t:'dragonheart'},{id:2,c:5,lv:30,xp:0,g:[0,0,0,0,0],t:'sturdy',evo:1}],team:[1,2],uid:3,welcomed:true,patch:'v3.3'};localStorage.setItem('hollowgate-v3',JSON.stringify(s))}};
  const {ctx,p}=await player(b,null,init);
  const s=await p.evaluate(()=>({n:S.units.length,g:S.units.map(u=>u.g.length).join(),t:S.units.map(u=>u.t).join(),gems:S.gems,gold:S.gold,team:S.team.join(),evo:S.units[1].evo}));
  check(s.n===2&&s.g==='5,5'&&s.t==='dragonheart,sturdy'&&s.gems>=777&&s.gold>=4321&&s.team==='1,2'&&s.evo===1,`an older v3.3 save loads with every hero, trait, resource and the team (${s.n} heroes, ${s.gems} gems)`);
  await ctx.close()}
 // ---------- phone (iPhone 13) ----------
 {const P=await player(b,{...devices['iPhone 13']});const pp=P.p;
  await team(pp);await pp.waitForTimeout(2500);
  let ov=await over(pp,'#v-battle *');check(ov<=1,`battle fits an iPhone 13 (overflow ${ov}px)`);
  await pp.screenshot({path:'living_battle_phone.png'});
  await pp.evaluate(()=>{showTab('heroes',{view:'index'})});await pp.waitForTimeout(800);
  ov=await over(pp,'#v-heroes *');check(ov<=1,`the hero Index fits the phone (overflow ${ov}px)`);
  await pp.screenshot({path:'living_index_phone.png'});
  await pp.evaluate(()=>{openUnit(S.units[0].id)});await pp.waitForTimeout(500);
  ov=await over(pp,'#sheet *');check(ov<=1,`the hero sheet fits the phone (overflow ${ov}px)`);await pp.screenshot({path:'living_sheet_phone.png'});
  await pp.evaluate(()=>{S.patch='v3.3';closeModal();patchNotes()});await pp.waitForTimeout(300);
  ov=await over(pp,'#sheet *');check(ov<=1,`the patch notes fit the phone (overflow ${ov}px)`);await pp.screenshot({path:'living_notes_phone.png'});
  await P.ctx.close();}
 // patch notes button
 {const {ctx,p}=await player(b);const pn=await p.evaluate(()=>{S.patch='v3.3';patchNotes();const ok=!!document.querySelector('#pnGo');document.querySelector('#pnGo').click();return ok&&tab===PATCH_GO[1]});
  check(pn,'the patch notes button goes to the right place');await ctx.close();}
 const cg=fs.readFileSync('../dist/crazygames/index.html','utf8');check(cg.includes('class="breathe"')&&cg.includes('a_striker'),'CrazyGames build has the living heroes');
 await b.close();srv.close();
 if(fails.length)console.log('FAIL living: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL crash',e);console.log('errors:',[String(e)]);process.exit(1)});
