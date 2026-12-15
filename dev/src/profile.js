/* ===================== PROFILE CARD AND TITLES (v4.9) =====================
   A profile window (the Profile strip at the top of the Quests tab): your name, an equipped title, a showcase hero,
   your best numbers, every title with its progress, and a picture card to share.
   Save: S.prof = {nm, t, hero, seen:[], ok}  (profDefaults() + fixProf() in fix())
     nm   player name, '' shows PF_DEFNAME. Letters, digits, spaces and - _ . ' only, 16 at most.
     t    equipped title id ('new' = Newcomer, always unlocked)
     hero showcased unit id, 0 = your strongest hero automatically
     seen title ids already announced (so each new title toasts once)
     ok   1 once the titles a save already had were marked seen quietly (no flood of toasts for old players)
   PT is append-only and stored by id: never rename or remove an id.
   Titles are cosmetic and unlock from numbers the game already keeps, so they never take anything away. */
const PF_DEFNAME='Gatekeeper',PF_MAX=16;
const PT_TIER=[{n:'Common',c:'#a9b1cc'},{n:'Rare',c:'#4aa8ff'},{n:'Epic',c:'#c58bff'},{n:'Legendary',c:'#ffc23d'}];
// k: a value from profVal(); t: target; c: PT_TIER index. Append only.
const PT=[
 {id:'new',  n:'Newcomer',           d:'Start your adventure',                     k:'',         t:0,     c:0},
 {id:'sum1', n:'Summoner',           d:'Summon 100 heroes',                         k:'summons',  t:100,   c:0},
 {id:'stg5', n:'Wayfarer',           d:'Reach Stage 5',                             k:'maxStage', t:5,     c:0},
 {id:'idx',  n:'Collector',          d:'Discover 40 heroes',                        k:'index',    t:40,    c:1},
 {id:'boss', n:'Bossbreaker',        d:'Defeat 250 bosses',                         k:'bosses',   t:250,   c:1},
 {id:'fr',   n:'Good Friend',        d:'Add 3 friends',                             k:'friends',  t:3,     c:0},
 {id:'pet',  n:'Beastfriend',        d:'Own 5 kinds of pets',                       k:'petKinds', t:5,     c:1},
 {id:'td',   n:'Defender',           d:'Clear 500 Defense waves',                   k:'tdWaves',  t:500,   c:1},
 {id:'arena',n:'Gladiator',          d:'Reach Gold rank in the Arena',              k:'arTop',    t:2,     c:1},
 {id:'sum2', n:'Gatecaller',         d:'Summon 2,000 heroes',                       k:'summons',  t:2000,  c:2},
 {id:'stg11',n:'Throne Breaker',     d:'Defeat the final boss of Stage 10',         k:'kingKills',t:1,     c:2},
 {id:'asc1', n:'Ascendant',          d:'Unlock Ascension 1',                        k:'maxAsc',   t:1,     c:2},
 {id:'kill', n:'Slayer of Thousands',d:'Defeat 25,000 enemies',                     k:'kills',    t:25000, c:2},
 {id:'tower',n:'Tower Climber',      d:'Reach Trial Tower floor 50',                k:'trialBest',t:50,    c:2},
 {id:'gt',   n:'Unbroken',           d:'Reach wave 30 in Endless Waves',            k:'gtE',      t:30,    c:2},
 {id:'gtb',  n:'Boss Rusher',        d:'Defeat 10 bosses in one Boss Rush',         k:'gtB',      t:10,    c:2},
 {id:'rift', n:'Riftwalker',         d:'Beat the Rift Lord on tier 5',              k:'riftTop',  t:5,     c:2},
 {id:'dg',   n:'Delver',             d:'Clear a tier 10 Daily Dungeon',             k:'dgTop',    t:10,    c:2},
 {id:'ss',   n:'Season Finisher',    d:'Reach tier 30 of a Season Pass',            k:'ssDone',   t:1,     c:2},
 {id:'ach',  n:'Achiever',           d:'Claim 40 achievements',                     k:'achN',     t:40,    c:2},
 {id:'time', n:'Veteran',            d:'Play for 50 hours',                         k:'play',     t:180000,c:2},
 {id:'mon',  n:'Monarch',            d:'Roll a Monarch trait',                      k:'monarch',  t:1,     c:3},
 {id:'pull', n:'Fortune\'s Favourite',d:'Pull a Transcendent hero or rarer',        k:'rarest',   t:8,     c:3},
 {id:'asc5', n:'Star-Touched',       d:'Unlock Ascension 5',                        k:'maxAsc',   t:5,     c:3},
 {id:'arena2',n:'Champion',          d:'Reach Champion rank in the Arena',          k:'arTop',    t:6,     c:3},
 {id:'idx2', n:'Archivist',          d:'Discover 90 heroes',                        k:'index',    t:90,    c:3},
 {id:'sum3', n:'Lord of the Gate',   d:'Summon 20,000 heroes',                      k:'summons',  t:20000, c:3}];
const PTM=Object.fromEntries(PT.map(x=>[x.id,x]));
function profDefaults(){return {nm:'',t:'new',hero:0,seen:[],ok:0}}
function profName(t){return String(t==null?'':t).replace(/[^A-Za-z0-9 _.'\-]/g,'').replace(/\s+/g,' ').trim().slice(0,PF_MAX).trim()}
function fixProf(s){
  const d=s.prof&&typeof s.prof==='object'&&!Array.isArray(s.prof)?s.prof:profDefaults();
  d.nm=profName(d.nm);if(!PTM[d.t])d.t='new';
  d.hero=Math.max(0,Math.floor(+d.hero)||0);
  d.seen=Array.isArray(d.seen)?[...new Set(d.seen.filter(k=>typeof k==='string'&&PTM[k]))]:[];
  d.ok=d.ok?1:0;s.prof=d;
}
function profState(){if(!S.prof||typeof S.prof!=='object')S.prof=profDefaults();return S.prof}
function profVal(k){try{switch(k){
  case '':return 0;
  case 'rarest':return S.st.best>=0?S.st.best:-1;
  case 'arTop':return S.ar?arRank(S.ar.top):0;
  case 'gtE':return Math.max(S.st.gtE||0,S.gt&&S.gt.best?S.gt.best.e:0);
  case 'gtB':return Math.max(S.st.gtB||0,S.gt&&S.gt.best?S.gt.best.b:0);
  case 'achN':return Object.keys(S.ach||{}).length;
  case 'tdWaves':return S.st.tdWaves||0;
  default:return achVal(k)}}catch(e){logErr(e,'profile value '+k);return 0}}
const ptHas=x=>!x.k||profVal(x.k)>=x.t;
const ptUnlocked=()=>PT.filter(ptHas);
function profTitlesN(){return ptUnlocked().length}
function profTitle(){const P=profState(),x=PTM[P.t];return x&&ptHas(x)?x:PTM.new}
function profNameShow(){return profState().nm||PF_DEFNAME}
// the hero on show: the chosen one, else your strongest hero
function profHero(){const P=profState();if(P.hero){const u=S.units.find(x=>x.id===P.hero);if(u)return u}
  let b=null,bp=-1;for(const u of S.units){const p=power(u);if(p>bp){bp=p;b=u}}return b}
function ptPill(x,cls){return `<span class="pftl ${cls||''}" style="--tc:${PT_TIER[x.c].c}" title="${esc(PT_TIER[x.c].n)} title: ${esc(x.d)}">${esc(x.n)}</span>`}
// announce new titles once (called when the Quests badge refreshes)
function profCheck(){try{const P=profState(),have=ptUnlocked().map(x=>x.id);
  if(!P.ok){P.seen=have;P.ok=1;dirty=true;return}
  const nw=have.filter(k=>!P.seen.includes(k));if(!nw.length)return;
  P.seen.push(...nw);dirty=true;
  toast(nw.length>1?`${nw.length} new titles unlocked! Equip one on your Profile.`:`New title unlocked: <b>${esc(PTM[nw[0]].n)}</b>. Equip it on your Profile.`,'gold');
}catch(e){logErr(e,'profile check')}}
function profStats(){const st=S.st,ms=achVal('maxStage'),tp=teamUnits().reduce((a,u)=>a+power(u),0),ar=S.ar?AR_RANKS[arRank(S.ar.top)]:null;
  return [['Team power',fmt(tp)],['Heroes found',`${idxCount()}/${CH.length}`],['Achievements',`${Object.keys(S.ach).length}/${ACH.length}`],
   ['Furthest',S.maxAsc?`Ascension ${S.maxAsc}`:ms>10?'Stage 10 cleared':`Stage ${Math.max(1,ms)}`],['Rarest pull',st.best>=0?RAR[st.best].n:'None yet'],
   ['Arena best',ar?ar.n:'Bronze'],['Trial Tower',`Floor ${fmt(S.trial.best)}`],['Gauntlet best',`Wave ${fmt(profVal('gtE'))}`],
   ['Summons',fmt(st.summons)],['Time played',fmtT(st.play)]]}
function profStrip(){try{const u=profHero(),x=profTitle();
  return `<div class="panel sec pfstrip" id="pfP">${u?`<img class="pfav" src="${heroURI(u.c,u.evo?1:0,1,0)}" alt="" style="--pc:${RAR[CH[u.c].r].c}">`:'<span class="pfav pfnone">?</span>'}
   <div class="pfsm"><b class="pfnm">${esc(profNameShow())}</b>${ptPill(x)}<span class="mute num" style="font-size:12px">Titles ${profTitlesN()}/${PT.length}</span></div>
   <button class="btn sm gold" id="pfOpen">Profile</button></div>`}catch(e){logErr(e,'profile strip');return ''}}
function bindProfStrip(){const b=$('#pfOpen');if(b)b.addEventListener('click',()=>openProfile())}
function openProfile(){try{
  const P=profState(),u=profHero(),x=profTitle(),col=u?RAR[CH[u.c].r].c:'#8b7bff',have=ptUnlocked().length;
  const opts=[...S.units].sort((a,b)=>power(b)-power(a)).slice(0,40);
  if(P.hero&&u&&!opts.includes(u))opts.unshift(u);
  const tl=PT.map(t=>{const ok=ptHas(t),on=ok&&x.id===t.id,v=t.k?Math.min(profVal(t.k),t.t):0;
    const pv=t.k==='rarest'?(ok?'':'Not yet'):t.k==='play'?`${fmtT(Math.max(0,v))} / ${fmtT(t.t)}`:`${fmt(Math.max(0,v))}/${fmt(t.t)}`;
    return `<button class="pftb${ok?' ok':''}${on?' on':''}" data-pt="${t.id}" style="--tc:${PT_TIER[t.c].c}" ${ok?'':'disabled'} aria-pressed="${on}"><b>${esc(t.n)}</b><span>${esc(t.d)}</span><em>${on?'Equipped':ok?'Tap to equip':pv}</em></button>`}).join('');
  openModal(`<div class="ph"><div style="min-width:0"><div class="eyebrow" style="color:var(--gold)">Profile</div><h2 style="margin:2px 0">Your profile</h2></div><button class="btn sm" id="mClose">Close</button></div>
   <div class="pfcard" style="--pc:${col}">
    <div class="pfart">${u?`<img src="${heroURI(u.c,u.evo?1:0,1,1)}" alt="${esc(uname(u))}">`:'<span class="mute">No heroes yet</span>'}</div>
    <div class="pfmain">
     <div class="pfnmrow"><b class="pfbig" id="pfNm">${esc(profNameShow())}</b><button class="btn sm" id="pfRen">Rename</button></div>
     <div class="pfren" id="pfRenRow" hidden><input type="text" id="pfIn" maxlength="${PF_MAX}" value="${esc(P.nm)}" placeholder="${PF_DEFNAME}" aria-label="Your name" autocomplete="off" spellcheck="false"><button class="btn sm gold" id="pfSave">Save</button></div>
     <div>${ptPill(x,'big')}</div>
     ${u?`<div class="mute" style="font-size:12.5px">Showcase: <b style="color:${col}">${esc(uname(u))}</b> · ${RAR[CH[u.c].r].n} · Power ${fmt(power(u))}</div>`:''}
     <div class="pfstats">${profStats().map(([k,v])=>`<div><span class="mute">${k}</span><b class="num">${v}</b></div>`).join('')}</div>
    </div></div>
   <div class="pfbar"><label class="mute" style="font-size:12.5px" for="pfHero">Showcase hero</label><select id="pfHero" aria-label="Showcase hero"><option value="0"${P.hero?'':' selected'}>Strongest hero (automatic)</option>${opts.map(o=>`<option value="${o.id}"${P.hero===o.id?' selected':''}>${esc(uname(o))} · ${RAR[CH[o.c].r].n} · ${fmt(power(o))}</option>`).join('')}</select><span class="sp"></span><button class="btn gold" id="pfShare" ${u?'':'disabled'}>Share profile card</button></div>
   <p class="note" id="pfN"></p>
   <div class="ph" style="margin-top:10px"><h3>Titles</h3><span class="mute num" style="font-size:12px">${have}/${PT.length} unlocked</span></div>
   <p class="mute" style="font-size:12.5px;margin:0 0 8px">Titles unlock from what you have already done. Equip one to show it on your profile and your card.</p>
   <div class="pftitles">${tl}</div>`,null,'pfsheet');
  const P2=profState();P2.seen=[...new Set([...P2.seen,...ptUnlocked().map(t=>t.id)])];P2.ok=1;
  $('#mClose').addEventListener('click',closeModal);
  $('#pfRen').addEventListener('click',()=>{const r=$('#pfRenRow');r.hidden=!r.hidden;if(!r.hidden){const i=$('#pfIn');i.focus();i.select()}});
  const ren=()=>{const v=profName($('#pfIn').value);P2.nm=v;save();sfx('coin');openProfile();const n=$('#pfN');if(n)n.textContent=v?`Name saved: ${v}`:`Name cleared. You show as ${PF_DEFNAME}.`;renderQuestsIf()};
  $('#pfSave').addEventListener('click',ren);$('#pfIn').addEventListener('keydown',e=>{if(e.key==='Enter')ren()});
  $('#pfHero').addEventListener('change',e=>{P2.hero=Math.max(0,+e.target.value||0);save();openProfile();renderQuestsIf()});
  $$('#sheet [data-pt]').forEach(b=>b.addEventListener('click',()=>{const t=PTM[b.dataset.pt];if(!t||!ptHas(t))return;P2.t=t.id;save();sfx('coin');toast(`Title equipped: <b>${esc(t.n)}</b>`,'good');openProfile();renderQuestsIf()}));
  $('#pfShare').addEventListener('click',()=>shareProfile());
}catch(e){logErr(e,'profile open');try{openModal(`<div class="ph"><h2>Profile</h2><button class="btn sm" id="mClose">Close</button></div><p class="mute">The profile could not open. Your progress is safe.</p>`);$('#mClose').addEventListener('click',closeModal)}catch(e2){}}}
function renderQuestsIf(){try{if(tab==='quests')renderQuests()}catch(e){logErr(e,'profile quests')}}
function profShareText(){const x=profTitle(),url=shareURL();
  return `My Hollowgate profile: ${profNameShow()}, ${x.n}. Team power ${fmt(teamUnits().reduce((a,u)=>a+power(u),0))}, ${idxCount()} heroes found.`+(url?` Play free: ${url}`:'')}
// 1080x1350 picture card, drawn like the hero share card (share.js helpers)
async function profCard(){
  const u=profHero(),x=profTitle(),col=u?RAR[CH[u.c].r].c:'#8b7bff',tc=PT_TIER[x.c].c;
  try{if(document.fonts&&document.fonts.load)await Promise.race([Promise.all([document.fonts.load("800 80px Cinzel"),document.fonts.load("700 40px 'Chakra Petch'")]),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  const W=SHARE_W,H=SHARE_H,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const DISP="Cinzel, Georgia, 'Times New Roman', serif",UI="'Chakra Petch', 'Segoe UI', system-ui, sans-serif";
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#161a40');bg.addColorStop(.6,'#0d0f26');bg.addColorStop(1,'#07081a');g.fillStyle=bg;g.fillRect(0,0,W,H);
  const glow=g.createRadialGradient(540,520,30,540,520,560);glow.addColorStop(0,col+'55');glow.addColorStop(1,col+'00');g.fillStyle=glow;g.fillRect(0,0,W,H);
  let seed=(S.created%100000)+77;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;g.fillStyle='#ffffff';
  for(let i=0;i<80;i++){g.globalAlpha=.12+rnd()*.45;g.beginPath();g.arc(rnd()*W,rnd()*H,rnd()*2+.4,0,7);g.fill()}g.globalAlpha=1;
  g.textAlign='center';g.textBaseline='alphabetic';
  const tg=g.createLinearGradient(0,50,0,120);tg.addColorStop(0,'#ffffff');tg.addColorStop(1,'#c9c3ff');g.fillStyle=tg;g.font=`800 70px ${DISP}`;g.fillText('HOLLOWGATE',540,108);
  g.fillStyle='#f6c85a';g.font=`700 28px ${UI}`;g.fillText('PLAYER PROFILE',540,152);
  const fw=540,fh=24+Math.round((fw-24)*150/120),fx=(W-fw)/2,fy=184;
  g.save();g.shadowColor=col;g.shadowBlur=50;rrect(g,fx,fy,fw,fh,32);const fr=g.createLinearGradient(fx,fy,fx+fw,fy+fh);fr.addColorStop(0,'#ffffff');fr.addColorStop(.35,col);fr.addColorStop(1,'#1a1540');g.fillStyle=fr;g.fill();g.restore();
  rrect(g,fx+12,fy+12,fw-24,fh-24,22);g.fillStyle='#0a0b16';g.fill();
  if(u)try{const img=await loadImg(heroURI(u.c,u.evo?1:0,1,0));g.save();rrect(g,fx+12,fy+12,fw-24,fh-24,22);g.clip();g.drawImage(img,fx+12,fy+12,fw-24,(fw-24)*150/120);g.restore()}catch(e){}
  let y=fy+fh+74;
  const nm=profNameShow();g.fillStyle='#eef0ff';fitFont(g,nm,960,66,700,DISP);g.fillText(nm,540,y);
  y+=50;const tt=x.n.toUpperCase();fitFont(g,tt,900,32,700,UI);const tw=g.measureText(tt).width+56;
  rrect(g,540-tw/2,y-34,tw,48,24);g.fillStyle=tc+'2a';g.fill();g.lineWidth=2;g.strokeStyle=tc;g.stroke();g.fillStyle=tc;g.fillText(tt,540,y);
  const st=profStats(),pick=['Team power','Heroes found','Furthest','Rarest pull','Arena best','Achievements'].map(k=>st.find(s=>s[0]===k));
  y+=40;const bw=316,bh=96,gx=18;
  pick.forEach(([k,v],i)=>{const cx=(W-(bw*3+gx*2))/2+(i%3)*(bw+gx),cy=y+Math.floor(i/3)*(bh+14);
    rrect(g,cx,cy,bw,bh,16);g.fillStyle='rgba(27,31,65,.92)';g.fill();g.lineWidth=2;g.strokeStyle='#2b3062';g.stroke();
    g.fillStyle='#9399c8';g.font=`600 22px ${UI}`;g.fillText(k.toUpperCase(),cx+bw/2,cy+34);
    g.fillStyle='#eef0ff';fitFont(g,String(v),bw-24,34,700,UI);g.fillText(String(v),cx+bw/2,cy+76)});
  g.fillStyle='#f6c85a';g.font=`700 30px ${UI}`;g.fillText(shareShow(),540,H-30);
  return new Promise(ok=>{try{cv.toBlob(b=>ok(b),'image/png')}catch(e){ok(null)}});
}
let profObjURL='';
async function shareProfile(){try{
  openModal(`<div class="ph"><h2>Share your profile</h2><button class="btn sm" id="mClose">Close</button></div><div class="sharewrap"><div class="shareimg" id="shImg"><span class="mute">Drawing your card…</span></div></div>`);
  $('#mClose').addEventListener('click',closeModal);
  const blob=await profCard();if(!$('#shImg'))return;
  if(profObjURL){try{URL.revokeObjectURL(profObjURL)}catch(e){}profObjURL=''}
  const name='hollowgate-profile-'+(profNameShow().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'player')+'.png';
  const file=blob&&typeof File==='function'?new File([blob],name,{type:'image/png'}):null;
  let canShare=false;try{canShare=!!(file&&navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
  const canSave=!!blob&&PLATFORM!=='claude';// downloads are blocked inside the Claude page
  if(blob)profObjURL=URL.createObjectURL(blob);
  $('#sheet').innerHTML=`<div class="ph"><h2>Share your profile</h2><button class="btn sm" id="mClose">Close</button></div>
   <div class="sharewrap"><div class="shareimg">${blob?`<img id="pfPic" src="${profObjURL}" alt="Profile card">`:'<span class="mute">The picture could not be drawn on this device.</span>'}</div>
   <div class="shareside"><p class="mute" style="font-size:13px">Show your friends how far you have come. ${canSave||!blob?'':'Press and hold the picture (or right-click it) to save it.'}</p>
   <div class="acts">${canShare?'<button class="btn gold" id="shGo">Share</button>':''}${canSave?`<button class="btn ${canShare?'':'gold'}" id="shSave">Save picture</button>`:''}<button class="btn" id="shCopy">Copy message</button><button class="btn" id="pfBack">Back to profile</button></div>
   <p class="note" id="shNote"></p></div></div>`;
  $('#mClose').addEventListener('click',closeModal);$('#pfBack').addEventListener('click',()=>openProfile());
  const done=()=>{if(!S.st.shares)badgeDirty=true;S.st.shares=(S.st.shares||0)+1;dirty=true};
  const note=t=>{const n=$('#shNote');if(n)n.textContent=t};
  if($('#shGo'))$('#shGo').addEventListener('click',async()=>{try{await navigator.share({files:[file],title:'Hollowgate',text:profShareText()});done()}catch(e){if(e&&e.name!=='AbortError')note('Sharing did not work here. Try Save picture or Copy message.')}});
  if($('#shSave'))$('#shSave').addEventListener('click',()=>{try{const a=document.createElement('a');a.href=profObjURL;a.download=name;document.body.appendChild(a);a.click();a.remove();done();note('Picture saved to your downloads.')}catch(e){note('Press and hold the picture (or right-click it) to save it.')}});
  $('#shCopy').addEventListener('click',()=>{const t=profShareText();const ok=()=>{done();note('Message copied. Paste it with your picture.')};try{navigator.clipboard.writeText(t).then(ok,()=>note(t))}catch(e){note(t)}});
}catch(e){logErr(e,'profile share')}}
