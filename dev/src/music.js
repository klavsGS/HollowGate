/* ===================== MUSIC (v3.9) =====================
   Background music made live with Web Audio, so there are no files to download (works on the website, the Claude link
   and CrazyGames). Four themes, chosen by what you are doing, with a short crossfade between them:
   - home   (menus):          A minor, 84 bpm, warm pads, a plucked arpeggio and a soft bass
   - battle (campaign fights): D minor, 116 bpm, driving bass, arpeggio, kick/snare/hats
   - boss   (bosses, World Boss, Rift Lord): E minor, 132 bpm, square lead, busier drums
   - rift   (Hollow Rift):    C# minor, 96 bpm, bells through an echo, sparse hats
   A look-ahead scheduler queues notes ~0.6 s ahead on the shared sound context (sfxCtx). It is silent when Music is off,
   the page is hidden or CrazyGames mutes the game. Settings: S.set.music (default on), S.set.mvol (default 0.35). */
const MUS={ctx:null,out:null,bus:null,track:'',want:'home',next:0,step:0,timer:0,fade:0,ok:true};
const MUS_TRACKS={
 home:  {bpm:84, bars:2,prog:[[57,60,64],[53,57,60],[55,60,64],[55,59,62]],bass:[1,0,0,0,1,0,0,0],arp:[0,1,2,1,0,1,2,1],arpOct:12,arpType:'sine',arpVol:.045,pad:.032,kick:[],snare:[],hat:[]},
 battle:{bpm:116,bars:1,prog:[[50,53,57],[46,50,53],[48,52,55],[45,49,52]],bass:[1,0,1,1,0,1,1,0],arp:[0,2,1,2,0,2,1,2],arpOct:12,arpType:'triangle',arpVol:.05,pad:.022,kick:[1,0,0,0,1,0,0,0],snare:[0,0,1,0,0,0,1,0],hat:[0,1,0,1,0,1,0,1]},
 boss:  {bpm:132,bars:1,prog:[[52,55,59],[48,52,55],[50,54,57],[47,51,54]],bass:[1,1,1,1,1,1,1,1],arp:[0,1,2,1,2,1,0,2],arpOct:12,arpType:'square',arpVol:.026,pad:.02,kick:[1,0,1,0,1,0,1,0],snare:[0,0,1,0,0,0,1,1],hat:[1,1,1,1,1,1,1,1]},
 rift:  {bpm:96, bars:2,prog:[[49,52,56],[45,49,52],[52,56,59],[47,51,54]],bass:[1,0,0,0,0,0,1,0],arp:[0,-1,2,-1,1,-1,2,-1],arpOct:24,arpType:'bell',arpVol:.05,pad:.03,kick:[],snare:[],hat:[0,0,1,0,0,0,1,0]}};
const musHz=m=>440*Math.pow(2,(m-69)/12);
function musSetup(){
  if(MUS.out||!MUS.ok)return !!MUS.out;
  const c=sfxCtx();if(!c){MUS.ok=false;return false}
  try{MUS.ctx=c;MUS.out=c.createGain();MUS.out.gain.value=0;
    MUS.bus=c.createGain();MUS.bus.gain.value=1;
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;
    const dl=c.createDelay(1);dl.delayTime.value=.3;const fb=c.createGain();fb.gain.value=.28;const wet=c.createGain();wet.gain.value=.22;
    MUS.bus.connect(lp);lp.connect(MUS.out);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(MUS.out);
    MUS.out.connect(c.destination);return true}catch(e){MUS.ok=false;MUS.out=null;return false}}
function musVoice(t,f,dur,type,vol,att,rel,cut){
  const c=MUS.ctx,g=c.createGain(),o=c.createOscillator();
  o.type=type==='bell'?'sine':type;o.frequency.setValueAtTime(f,t);
  let node=o;if(cut){const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=cut;o.connect(lp);node=lp}
  node.connect(g);g.connect(MUS.bus);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.setTargetAtTime(0,t+Math.max(att,dur-rel),rel/3);
  o.start(t);o.stop(t+dur+rel+.05);
  if(type==='bell'){const o2=c.createOscillator(),g2=c.createGain();o2.type='sine';o2.frequency.value=f*2.76;o2.connect(g2);g2.connect(MUS.bus);g2.gain.setValueAtTime(vol*.35,t);g2.gain.setTargetAtTime(0,t,.12);o2.start(t);o2.stop(t+.8)}}
function musDrum(t,k){const c=MUS.ctx;
  if(k==='kick'){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(MUS.bus);o.start(t);o.stop(t+.25);return}
  if(!SFX.noiseBuf)return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=SFX.noiseBuf;
  if(k==='snare'){f.type='bandpass';f.frequency.value=1800;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.14)}
  else{f.type='highpass';f.frequency.value=7200;g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.045)}
  s.connect(f);f.connect(g);g.connect(MUS.bus);s.start(t);s.stop(t+.2)}
function musStep(T,step,t){
  const e=60/T.bpm/2,bar=Math.floor(step/8),i=step%8,ch=T.prog[Math.floor(bar/T.bars)%T.prog.length];
  if(i===0&&bar%T.bars===0)for(const m of ch)musVoice(t,musHz(m),e*8*T.bars,'triangle',T.pad,.6,1.2,1400);
  if(T.bass[i])musVoice(t,musHz(ch[0]-12),e*(T.bpm>110?.9:2.2),'triangle',.11,.01,.12,900);
  const a=T.arp[i];if(a>=0)musVoice(t,musHz(ch[a]+T.arpOct),e*.9,T.arpType,T.arpVol,.005,.18);
  if(T.kick[i])musDrum(t,'kick');if(T.snare[i])musDrum(t,'snare');if(T.hat[i])musDrum(t,'hat')}
function musWant(){
  if(tab==='battle'&&typeof B!=='undefined'&&B){if(B.rift)return B.rift.k==='b'?'boss':'rift';if(B.wb||(B.en||[]).some(e=>e.alive&&e.boss))return 'boss';return 'battle'}
  if(tab==='defense')return 'battle';return 'home'}
function musOn(){return !!(S.set.music&&!document.hidden&&!(typeof CG!=='undefined'&&CG.muted))}
function musTick(){
  try{
    if(!musOn()){if(MUS.out&&MUS.ctx){MUS.out.gain.setTargetAtTime(0,MUS.ctx.currentTime,.15)}MUS.track='';return}
    if(!musSetup())return;const c=MUS.ctx;if(c.state!=='running')return;
    const want=musWant(),vol=Math.max(0,Math.min(1,S.set.mvol))*.7;
    if(!MUS.track||want!==MUS.track){// crossfade: dip, then start the new theme on a fresh bar
      MUS.out.gain.cancelScheduledValues(c.currentTime);MUS.out.gain.setTargetAtTime(0,c.currentTime,.12);
      MUS.track=want;MUS.step=0;MUS.next=c.currentTime+.45;MUS.out.gain.setTargetAtTime(vol,MUS.next,.6)}
    else MUS.out.gain.setTargetAtTime(vol,c.currentTime,.3);
    const T=MUS_TRACKS[MUS.track],e=60/T.bpm/2;
    if(MUS.next<c.currentTime)MUS.next=c.currentTime+.05;
    while(MUS.next<c.currentTime+.6){musStep(T,MUS.step,MUS.next);MUS.next+=e;MUS.step++}
  }catch(e){logErr(e,'music')}}
function musStart(){if(MUS.timer)return;MUS.timer=setInterval(musTick,120)}
document.addEventListener('pointerdown',()=>{if(S.set.music){const c=sfxCtx();if(c&&c.state==='suspended')c.resume().catch(()=>{})}},{passive:true});
document.addEventListener('visibilitychange',musTick);
