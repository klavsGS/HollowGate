// Makes the three CrazyGames cover images (1920x1080, 800x1200, 800x800) from the game's own hero art.
// Usage (from the repo root): node dev/tests/covers.js dev/tests/fonts dev/dist/covers   (Cinzel font, SIL Open Font License)
// Cover rules: title text only (no "New"/"Play"), no borders, no icons or store logos.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [fontDir,outDir]=process.argv.slice(2);fs.mkdirSync(outDir,{recursive:true});
const font=f=>fs.readFileSync(path.join(fontDir,f)).toString('base64');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(800);
 await p.evaluate(async f=>{const ff=new FontFace('CoverTitle',`url(data:font/woff2;base64,${f})`,{weight:'800'});await ff.load();document.fonts.add(ff)},font('cinzel-latin-800-normal.woff2'));
 const sizes=[['cover-landscape-1920x1080.png',1920,1080],['cover-portrait-800x1200.png',800,1200],['cover-square-800x800.png',800,800],['video-start-portrait-1080x1620.png',1080,1620]];// the last one is the first frame of the portrait preview video
 for(const [name,W,H] of sizes){
  const b64=await p.evaluate(async ({W,H})=>{
   const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
   const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
   // night sky with an aurora, the game's own look
   let bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1b1d52');bg.addColorStop(.6,'#0f1130');bg.addColorStop(1,'#07081a');g.fillStyle=bg;g.fillRect(0,0,W,H);
   const glow=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.fillRect(0,0,W,H)};
   glow(W*.5,H*.62,Math.max(W,H)*.55,'#8b7bff55');glow(W*.18,H*.3,Math.max(W,H)*.35,'#8affc133');glow(W*.85,H*.35,Math.max(W,H)*.35,'#ff4d8d2a');
   let s=7;const rnd=()=>(s=(s*9301+49297)%233280)/233280;g.fillStyle='#fff';for(let i=0;i<W*H/9000;i++){g.globalAlpha=.2+rnd()*.6;g.beginPath();g.arc(rnd()*W,rnd()*H*.75,rnd()*1.8+.3,0,7);g.fill()}g.globalAlpha=1;
   // heroes: Primordial Ymira in front, flanked by other legends
   const land=W/H>1.3,sq=Math.abs(W-H)<5;
   const cast=land?[[42,.14,.62,.50],[79,.3,.66,.56],[81,.7,.66,.56],[82,.86,.62,.50],[80,.5,.70,.68]]:sq?[[79,.2,.74,.52],[81,.8,.74,.52],[80,.5,.78,.66]]:[[79,.2,.56,.42],[81,.8,.56,.42],[80,.5,.66,.62]];
   for(const [ci,cx,cy,hgt] of cast){const img=await load(heroURI(ci,0,0,0));const h=H*hgt,w=h*120/150;
     g.save();g.shadowColor='#000c';g.shadowBlur=30;g.drawImage(img,W*cx-w/2,H*cy-h/2,w,h);g.restore()}
   // ground fade so the heroes sit in the scene
   const fl=g.createLinearGradient(0,H*.8,0,H);fl.addColorStop(0,'#07081a00');fl.addColorStop(1,'#07081aee');g.fillStyle=fl;g.fillRect(0,H*.8,W,H*.2);
   // title (the only text allowed on a cover)
   const fs=Math.round(W*(land?.099:sq?.1475:.1525)),ty=land?H*.2:sq?H*.17:H*.14;
   g.textAlign='center';g.textBaseline='middle';g.font=`800 ${fs}px CoverTitle, Georgia, serif`;
   let fw=g.measureText('HOLLOWGATE').width,size=fs;while(fw>W*.9){size-=4;g.font=`800 ${size}px CoverTitle, Georgia, serif`;fw=g.measureText('HOLLOWGATE').width}
   g.save();g.shadowColor='#8b7bff';g.shadowBlur=size*.35;const tg=g.createLinearGradient(0,ty-size/2,0,ty+size/2);tg.addColorStop(0,'#fff6d6');tg.addColorStop(.5,'#ffd76a');tg.addColorStop(1,'#c8841a');
   g.fillStyle=tg;g.fillText('HOLLOWGATE',W/2,ty);g.restore();g.lineWidth=Math.max(2,size/40);g.strokeStyle='#3a2408';g.strokeText('HOLLOWGATE',W/2,ty);
   const bl=await new Promise(r=>cv.toBlob(r,'image/png'));const u=new Uint8Array(await bl.arrayBuffer());let out='';for(let i=0;i<u.length;i+=32768)out+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(out)},{W,H});
  fs.writeFileSync(path.join(outDir,name),Buffer.from(b64,'base64'));console.log('wrote',name)}
 await b.close()})();
