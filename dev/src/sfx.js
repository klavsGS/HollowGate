/* ===================== SOUND (WebAudio synth, no files) ===================== */
const SFX={ctx:null,master:null,last:{},noiseBuf:null};
function sfxCtx(){
  if(SFX.ctx)return SFX.ctx;
  try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
    SFX.ctx=new C();SFX.master=SFX.ctx.createGain();SFX.master.gain.value=.5;
    const comp=SFX.ctx.createDynamicsCompressor();SFX.master.connect(comp);comp.connect(SFX.ctx.destination);
    const n=SFX.ctx.sampleRate*.5,b=SFX.ctx.createBuffer(1,n,SFX.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;SFX.noiseBuf=b;
  }catch(e){SFX.ctx=null}
  return SFX.ctx;
}
function _tone(f,dur,type,vol,f2,delay){
  const c=SFX.ctx,t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(SFX.master);o.start(t);o.stop(t+dur+.02);
}
function _noise(dur,vol,freq,delay,q,type){
  const c=SFX.ctx,t=c.currentTime+(delay||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  s.buffer=SFX.noiseBuf;f.type=type||'bandpass';f.frequency.value=freq||1200;f.Q.value=q||1;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(SFX.master);s.start(t,Math.random()*.3);s.stop(t+dur+.02);
}
const _arp=(notes,step,type,vol,dur)=>notes.forEach((f,i)=>_tone(f,dur||.18,type||'triangle',vol||.12,0,i*step));
const SOUNDS={
  click:()=>_tone(700,.04,'triangle',.05),
  hit:()=>_noise(.05,.11,1600+Math.random()*900,0,1.4),
  crit:()=>{_noise(.09,.2,3200,0,.8);_tone(1100,.08,'square',.04,1700)},
  ehit:()=>_noise(.07,.1,500,0,1),
  slash:()=>_noise(.12,.12,4200,0,.6,'highpass'),
  cast:()=>{_tone(440,.28,'triangle',.08,990);_tone(660,.28,'sine',.05,1320,.04)},
  heal:()=>_arp([660,880,1100],.05,'sine',.07,.22),
  kill:()=>{_tone(240,.14,'square',.05,90);_noise(.12,.08,900,0,.7)},
  boss:()=>{_tone(70,.9,'sawtooth',.1,45);_noise(.8,.08,200,0,.5,'lowpass')},
  bar:()=>{_tone(180,.35,'square',.08,520);_arp([523,659,784],.06,'square',.05,.15)},
  clear:()=>_arp([523,659,784,1046],.07,'triangle',.08,.2),
  win:()=>{_arp([523,659,784,1046,1318],.09,'triangle',.1,.3);_tone(1046,.6,'sine',.05,0,.45)},
  lose:()=>_arp([392,330,262,196],.12,'triangle',.09,.3),
  coin:()=>{_tone(1320,.06,'square',.04);_tone(1760,.14,'square',.04,0,.06)},
  lvl:()=>_arp([523,784,1046],.06,'square',.05,.12),
  flip:()=>_noise(.07,.1,5000,0,.9,'highpass'),
  rare:r=>{const base=[0,0,0,0,523,587,659,698,784,880,988][r]||523;_arp([base,base*1.25,base*1.5,base*2],.08,'triangle',.1,.35);if(r>=6)_tone(base*2,1.2,'sine',.06,base*3,.3)},
  place:()=>{_tone(180,.1,'square',.06,90);_noise(.08,.1,700)},
  upgrade:()=>_arp([440,660,880],.045,'square',.05,.1),
  sell:()=>{_tone(880,.06,'triangle',.05,440);_tone(660,.1,'triangle',.04,330,.05)},
  wave:()=>{_tone(220,.25,'sawtooth',.05,330);_tone(330,.3,'sawtooth',.04,495,.12)},
  leak:()=>_tone(160,.2,'square',.07,80),
  awaken:()=>{_arp([392,523,659,784,1046,1318],.07,'triangle',.1,.4);_noise(.6,.06,6000,.2,.5,'highpass')},
  stomp:()=>{_tone(55,.5,'sine',.18,35);_noise(.4,.12,180,0,.6,'lowpass')}
};
const SFX_GAP={hit:70,ehit:110,crit:90,slash:90,cast:120,kill:80,flip:60,click:40,coin:60,heal:150,place:60,upgrade:60,leak:120};
const BATTLE_SFX=new Set(['hit','ehit','crit','slash','cast','kill','heal']);
function sfx(k,arg){
  if(!S.set.sfx||document.hidden||CG.muted)return;
  if(BATTLE_SFX.has(k)&&!S.set.bsfx)return;
  const c=sfxCtx();if(!c)return;
  if(c.state==='suspended'){c.resume().catch(()=>{});if(c.state==='suspended')return}
  const now=performance.now(),gap=SFX_GAP[k]||0;if(gap&&SFX.last[k]&&now-SFX.last[k]<gap)return;SFX.last[k]=now;
  SFX.master.gain.value=Math.max(0,Math.min(1,S.set.vol));
  try{SOUNDS[k]&&SOUNDS[k](arg)}catch(e){}
}
document.addEventListener('pointerdown',()=>{if(S.set.sfx){const c=sfxCtx();if(c&&c.state==='suspended')c.resume().catch(()=>{})}},{passive:true});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.disabled)sfx('click')},true);
