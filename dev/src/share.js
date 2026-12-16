/* ===================== SHARE YOUR PULL =====================
   Draws a 1080x1350 picture card of a hero (good for TikTok, Instagram, Discord, WhatsApp)
   and offers Share (phones), Save picture, and Copy message.
   On CrazyGames the card never links to other websites (their rules); it uses the CrazyGames invite link instead. */
const SHARE_W=1080,SHARE_H=1350;
function shareURL(){if(ON_CG)return CG.link();return SITE_URL}
function shareShow(){if(ON_CG)return 'Play Hollowgate on CrazyGames';return 'Play free: '+SITE_SHOW}
function shareText(u){const c=CH[u.c],r=RAR[c.r].n,a=/^[AEIOU]/.test(r)?'an':'a',url=shareURL();
  return `I just pulled ${uname(u)}, ${a} ${r} hero, in Hollowgate!`+(url?` Play free: ${url}`:'')}
function loadImg(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function fitFont(g,t,max,size,weight,fam){let s=size;g.font=`${weight} ${s}px ${fam}`;while(g.measureText(t).width>max&&s>18){s-=2;g.font=`${weight} ${s}px ${fam}`}return s}
async function shareCard(u){
  const c=CH[u.c],rr=RAR[c.r],col=rr.c;
  try{if(document.fonts&&document.fonts.load)await Promise.race([Promise.all([document.fonts.load("800 80px Cinzel"),document.fonts.load("700 40px 'Chakra Petch'")]),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  const cv=document.createElement('canvas');cv.width=SHARE_W;cv.height=SHARE_H;const g=cv.getContext('2d');
  const DISP="Cinzel, Georgia, 'Times New Roman', serif",UI="'Chakra Petch', 'Segoe UI', system-ui, sans-serif";
  // night sky + rarity glow
  let bg=g.createLinearGradient(0,0,0,SHARE_H);bg.addColorStop(0,'#14163a');bg.addColorStop(.55,'#0d0f26');bg.addColorStop(1,'#07081a');g.fillStyle=bg;g.fillRect(0,0,SHARE_W,SHARE_H);
  const glow=g.createRadialGradient(540,640,40,540,640,620);glow.addColorStop(0,col+'66');glow.addColorStop(1,col+'00');g.fillStyle=glow;g.fillRect(0,0,SHARE_W,SHARE_H);
  if(c.r>=8){const rb=g.createLinearGradient(0,0,SHARE_W,SHARE_H);['#ff6b6b','#ffd93d','#6bff95','#5ad7ff','#b38bff'].forEach((h,i)=>rb.addColorStop(i/4,h+'22'));g.fillStyle=rb;g.fillRect(0,0,SHARE_W,SHARE_H)}
  // stars
  let seed=u.id*9301+49297;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;g.fillStyle='#ffffff';
  for(let i=0;i<90;i++){g.globalAlpha=.15+rnd()*.5;g.beginPath();g.arc(rnd()*SHARE_W,rnd()*SHARE_H,rnd()*2.2+.4,0,7);g.fill()}g.globalAlpha=1;
  // title
  g.textAlign='center';g.textBaseline='alphabetic';
  const tg=g.createLinearGradient(0,60,0,130);tg.addColorStop(0,'#ffffff');tg.addColorStop(1,'#c9c3ff');g.fillStyle=tg;g.font=`800 76px ${DISP}`;g.fillText('HOLLOWGATE',540,120);
  g.fillStyle='#f6c85a';g.font=`700 30px ${UI}`;g.fillText('NEW HERO PULLED',540,170);
  // card frame with the hero art
  const fw=660,fh=24+Math.round((fw-24)*150/120),fx=(SHARE_W-fw)/2,fy=216;// frame matches the 120x150 art so nothing is cropped
  g.save();g.shadowColor=col;g.shadowBlur=60;rrect(g,fx,fy,fw,fh,36);const fr=g.createLinearGradient(fx,fy,fx+fw,fy+fh);fr.addColorStop(0,'#ffffff');fr.addColorStop(.35,col);fr.addColorStop(1,'#1a1540');g.fillStyle=fr;g.fill();g.restore();
  rrect(g,fx+12,fy+12,fw-24,fh-24,26);g.fillStyle='#0a0b16';g.fill();
  try{const img=await loadImg(heroURI(u.c,u.evo?1:0,1,0));g.save();rrect(g,fx+12,fy+12,fw-24,fh-24,26);g.clip();
    const aw=fw-24,ah=aw*150/120,ax=fx+12,ay=fy+12+(fh-24-ah)/2;g.drawImage(img,ax,ay,aw,ah);g.restore()}catch(e){}
  // rarity, name, details
  g.fillStyle=col;g.font=`800 44px ${DISP}`;g.fillText(rr.n.toUpperCase().split('').join(String.fromCharCode(8202)),540,1110);
  const nm=uname(u);g.fillStyle='#eef0ff';fitFont(g,nm,960,64,700,DISP);g.fillText(nm,540,1180);
  const el=ELEM[c.el],tr=TRM[u.t],aw=u.aw||0;
  const bits=[el?el.n:'',ROLES[c.role].n,'Power '+fmt(power(u)),tr?tr.n+' trait':''].filter(Boolean);
  g.fillStyle='#c9cdf2';fitFont(g,bits.join('  ·  '),980,30,600,UI);g.fillText(bits.join('  ·  '),540,1230);
  if(aw){g.fillStyle='#ffd24a';g.font=`700 34px ${UI}`;g.fillText('★'.repeat(aw),540,1272)}
  // footer
  g.fillStyle='#f6c85a';g.font=`700 32px ${UI}`;g.fillText(shareShow(),540,SHARE_H-34);
  return new Promise(ok=>{try{cv.toBlob(b=>ok(b),'image/png')}catch(e){ok(null)}});
}
let shareObjURL='';
async function shareHero(u){
  if(!u)return;const c=CH[u.c];
  openModal(`<div class="ph"><h2>Share your pull</h2><button class="btn sm" id="mClose">Close</button></div><div class="sharewrap"><div class="shareimg" id="shImg"><span class="mute">Drawing your card…</span></div></div>`,'r'+c.r);
  $('#mClose').addEventListener('click',closeModal);
  const blob=await shareCard(u);if(!$('#shImg'))return;
  if(shareObjURL){try{URL.revokeObjectURL(shareObjURL)}catch(e){}shareObjURL=''}
  const name='hollowgate-'+uname(u).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.png';
  const file=blob&&typeof File==='function'?new File([blob],name,{type:'image/png'}):null;
  let canShare=false;try{canShare=!!(file&&navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
  const canSave=!!blob&&canSaveFile();// the Claude link saves through the downloads capability (v5.1)
  if(blob)shareObjURL=URL.createObjectURL(blob);
  $('#sheet').innerHTML=`<div class="ph"><h2>Share your pull</h2><button class="btn sm" id="mClose">Close</button></div>
   <div class="sharewrap"><div class="shareimg">${blob?`<img id="shPic" src="${shareObjURL}" alt="${esc(uname(u))} hero card">`:`<img id="shPic" src="${heroURI(u.c,u.evo?1:0,1,0)}" alt="">`}</div>
   <div class="shareside"><p class="mute" style="font-size:13px">Show your friends what you pulled. <span id="shHint">${canSave?'':'Press and hold the picture (or right-click it) to save it.'}</span></p>
   <div class="acts">${canShare?'<button class="btn gold" id="shGo">Share</button>':''}<span id="shSaveSlot" style="display:contents">${canSave?shareSaveBtn(canShare):''}</span><button class="btn" id="shCopy">Copy message</button></div>
   <p class="note" id="shNote"></p></div></div>`;
  $('#mClose').addEventListener('click',closeModal);
  const done=()=>{if(!S.st.shares)badgeDirty=true;S.st.shares=(S.st.shares||0)+1;dirty=true};
  const note=t=>{const n=$('#shNote');if(n)n.textContent=t};
  if($('#shGo'))$('#shGo').addEventListener('click',async()=>{try{await navigator.share({files:[file],title:'Hollowgate',text:shareText(u)});done()}catch(e){if(e&&e.name!=='AbortError')note('Sharing did not work here. Try Save picture or Copy message.')}});
  shareSaveWire(blob,name,done,note,canShare);
  $('#shCopy').addEventListener('click',()=>{const t=shareText(u);const ok=()=>{done();note('Message copied. Paste it with your picture.')};try{navigator.clipboard.writeText(t).then(ok,()=>note(t))}catch(e){note(t)}});
}

/* v5.1: the Save picture button for both share cards. On the Claude link it appears once the downloads
   capability answers (or never, if it is not there), and hides itself if the view cannot save files. */
function shareSaveBtn(canShare){return `<button class="btn ${canShare?'':'gold'}" id="shSave">Save picture</button>`}
function shareSaveWire(blob,name,done,note,canShare){
  const hold='Press and hold the picture (or right-click it) to save it.';
  const wire=()=>{const b=$('#shSave');if(!b)return;b.addEventListener('click',async()=>{if(b.disabled)return;b.disabled=true;
    let r;try{r=await saveFile(name,blob,'image/png')}catch(e){logErr(e,'share save');r={ok:false,code:'failed',hide:false}}
    b.disabled=false;if(r.ok)done();note(saveFileMsg(r,'Picture',hold));
    if(r.hide){b.remove();const h=$('#shHint');if(h&&r.code!=='host_unavailable')h.textContent=hold}})};
  if($('#shSave')){wire();return}
  if(!blob||PLATFORM!=='claude')return;
  dlInit().then(n=>{const slot=$('#shSaveSlot');if(!n||!slot||$('#shSave'))return;slot.innerHTML=shareSaveBtn(canShare);const h=$('#shHint');if(h)h.textContent='';wire()}).catch(e=>logErr(e,'share save wire'));
}
