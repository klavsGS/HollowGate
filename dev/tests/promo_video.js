// Records the CrazyGames preview videos from real gameplay of the CrazyGames build.
//   node dev/tests/promo_video.js            (from the repo root; writes dev/dist/videos/*.mp4)
// CrazyGames video rules: 15-20 s, under 50 MB, no sound, not sped up, start on the static cover image,
// no black screens or bars, no mouse cursor, no "Play now"-style text, no app or social icons.
// Landscape 1920x1080 and portrait 1080x1620 (2:3). Uses the game's own fonts from dev/tests/fonts.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const {execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'..','..'),DIST=path.join(ROOT,'dev','dist'),OUT=path.join(DIST,'videos'),TMP=path.join(ROOT,'dev','out','video_frames');
fs.mkdirSync(OUT,{recursive:true});
const FONTS=path.join(__dirname,'fonts');const f64=f=>fs.readFileSync(path.join(FONTS,f)).toString('base64');
const fontCSS=[['Chakra Petch',400,'chakra-petch-latin-400-normal'],['Chakra Petch',500,'chakra-petch-latin-500-normal'],['Chakra Petch',600,'chakra-petch-latin-600-normal'],['Chakra Petch',700,'chakra-petch-latin-700-normal'],
  ['Cinzel',600,'cinzel-latin-600-normal'],['Cinzel',700,'cinzel-latin-700-normal'],['Cinzel',800,'cinzel-latin-800-normal']]
  .map(([fam,w,f])=>`@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${f64(f+'.woff2')}) format('woff2')}`).join('\n');
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(path.join(DIST,'crazygames','index.html')))});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function record(page,W,H,ms,dir){// CDP screencast: real-time frames with timestamps
  const cdp=await page.context().newCDPSession(page);const frames=[];
  cdp.on('Page.screencastFrame',async f=>{frames.push({t:f.metadata.timestamp,d:f.data});try{await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId})}catch(e){}});
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:W,maxHeight:H});
  const t0=Date.now()/1000;await sleep(ms);const t1=Date.now()/1000;
  await cdp.send('Page.stopScreencast');await cdp.detach();
  fs.mkdirSync(dir,{recursive:true});const list=[];
  frames.forEach((f,i)=>{const fn=path.join(dir,String(i).padStart(5,'0')+'.jpg');fs.writeFileSync(fn,Buffer.from(f.d,'base64'));list.push({fn,t:f.t})});
  // durations from timestamps; the last frame holds until the end of the clip
  const total=ms/1000;const start=list.length?list[0].t:t0;
  return list.map((x,i)=>({fn:x.fn,dur:Math.max(0.001,(i+1<list.length?list[i+1].t:start+total)-x.t)}));
}

async function makeVideo(kind){
  const land=kind==='landscape';const W=land?1920:1080,H=land?1080:1620;
  const vp=land?{width:1280,height:720,deviceScaleFactor:1.5}:{width:360,height:540,deviceScaleFactor:3};
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:vp.width,height:vp.height},deviceScaleFactor:vp.deviceScaleFactor,hasTouch:!land,isMobile:!land});
  const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.route(/fonts\.googleapis\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:fontCSS}));
  await page.route(/sdk\.crazygames\.com/,r=>r.abort());
  await page.addInitScript(()=>{try{localStorage.setItem('hollowgate-v3-movetip','1')}catch(e){}});
  await page.goto('http://127.0.0.1:8781/');await page.waitForFunction(()=>typeof S!=='undefined');await page.evaluate(()=>document.fonts.ready);await sleep(600);
  await page.click('#wGo');
  // a mid-game player with a strong team (all real game content)
  await page.evaluate(()=>{closeModal();S.set.cut=true;S.set.vfx=true;S.set.dmg=true;S.gems=250000;S.items.ticket=40;S.st.play=36000;
    const pick=[80,79,70,69,82,81,42,43];const us=pick.map(c=>{const u=mkUnit(c,S.uid++);u.lv=60;u.evo=0;u.aw=2;return u});S.units.push(...us);for(const c of [36,38,41,39,60,78])S.units.push(mkUnit(c,S.uid++));
    S.team=[us[0].id,us[1].id,us[3].id,us[4].id];for(const k in S.seen)S.seen[k]=1;S.stage=4;S.reach[0]=7;S.speed=2;save();startBattle();renderStagebar()});
  await sleep(500);
  const clips=[];const dir=n=>path.join(TMP,kind,n);fs.rmSync(path.join(TMP,kind),{recursive:true,force:true});
  // 1. a Primordial summon cutscene
  await page.evaluate(()=>showTab('summon'));await sleep(400);
  await page.evaluate(()=>{window.__u=mkUnit(80,S.uid++);playCut(10,window.__u)});
  await sleep(3800);clips.push(...await record(page,W,H,5800,dir('cut')));// the build-up is mostly dark, so join for the reveal
  // 2. the ten-pull results flipping over
  await page.evaluate(()=>{$('#cut').hidden=true;$('#cut').classList.remove('on');const res=[window.__u];for(const c of [69,41,38,36,60,78,39,70,43])res.push(mkUnit(c,S.uid++));S.units.push(...res);renderResults(res,res.map(()=>false),new Set(),{idxGems:0});flipResults(false);
    const r=document.querySelector('#results');if(r)r.scrollIntoView({block:'start'})});
  await sleep(500);clips.push(...await record(page,W,H,3000,dir('res')));
  // 3. an auto battle with effects
  await page.evaluate(()=>{showTab('battle');scrollTo(0,0);const f=document.querySelector('.field');if(f)f.scrollIntoView({block:'center'})});await sleep(900);
  clips.push(...await record(page,W,H,3800,dir('battle')));
  // 4. tower defense
  await page.evaluate(()=>{showTab('defense');S.td.loadout=tdBestLoadout();tdStartMatch(0,{diff:1});T.cash=99999;const P=tdPath(T.m);let n=0;const cands=[];
    for(const sg of P.segs){const len=Math.hypot(sg.x2-sg.x1,sg.y2-sg.y1)||1,nx=-(sg.y2-sg.y1)/len,ny=(sg.x2-sg.x1)/len;for(let d=50;d<len;d+=120)for(const sd of [1,-1])cands.push([sg.x1+(sg.x2-sg.x1)*d/len+nx*sd*54,sg.y1+(sg.y2-sg.y1)*d/len+ny*sd*54])}
    const step=Math.max(1,Math.floor(cands.length/11));for(const [x,y] of cands.filter((_,i)=>i%step===0)){if(n>=11)break;for(let k=0;k<T.slots.length;k++){if(typeof tdPlace(T,(n+k)%T.slots.length,x,y)!=='string'){n++;break}}}
    for(const tw of T.towers){tdUpgrade(T,tw);tdUpgrade(T,tw)}T.speed=2;T.wave=8;tdStartWave(T);const c=document.querySelector('.tdwrap');if(c)c.scrollIntoView({block:'center'})});
  await sleep(700);clips.push(...await record(page,W,H,4400,dir('td')));
  await b.close();
  if(errs.length)console.log(kind,'page errors:',errs);
  // assemble: 1 s static cover, then the clips, re-timed to a steady 30 fps (real speed, not fast-forwarded)
  const cover=path.join(DIST,'covers',land?'cover-landscape-1920x1080.png':'video-start-portrait-1080x1620.png');
  const lines=[];for(const c of clips){lines.push(`file '${c.fn}'`,`duration ${c.dur.toFixed(4)}`)}lines.push(`file '${clips[clips.length-1].fn}'`);
  const listF=path.join(TMP,kind+'_list.txt');fs.writeFileSync(listF,lines.join('\n'));
  const out=path.join(OUT,`hollowgate-preview-${kind}-${W}x${H}.mp4`);
  const prep=`scale=${W}:${H}:flags=lanczos,fps=30,format=yuv420p,setsar=1`;
  execFileSync('ffmpeg',['-y','-v','error','-loop','1','-t','1','-framerate','30','-i',cover,'-f','concat','-safe','0','-i',listF,
    '-filter_complex',`[0:v]${prep}[a];[1:v]${prep}[b];[a][b]concat=n=2:v=1:a=0[v]`,'-map','[v]','-c:v','libx264','-preset','veryfast','-crf','20','-movflags','+faststart','-an',out]);
  const secs=+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',out]).toString().trim();
  console.log(`${path.basename(out)}: ${secs.toFixed(1)} s, ${(fs.statSync(out).size/1048576).toFixed(1)} MB, frames captured ${clips.length}`);
}
(async()=>{await new Promise(r=>srv.listen(8781,'127.0.0.1',r));
  for(const k of process.argv.slice(2).length?process.argv.slice(2):['landscape','portrait'])await makeVideo(k);
  srv.close()})().catch(e=>{console.log('FAIL',e.stack||e.message);srv.close();process.exit(1)});
