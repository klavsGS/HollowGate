// v3.9 Music (music.js): generated background themes. Defaults and repair, theme by context, Settings controls,
// silence when off or hidden, real audio out, and a game that still runs with no Web Audio at all.
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
(async()=>{await new Promise(r=>srv.listen(8785,'127.0.0.1',r));const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 let ctx=await b.newContext({viewport:{width:1200,height:850}});let p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts|cdnjs/,r=>r.abort());
 await p.goto('http://127.0.0.1:8785/');await p.waitForTimeout(1200);
 await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;S.set.cut=false;closeModal();const u=mkUnit(3,S.uid++);S.units.push(u);S.team=[u.id];startBattle();showTab('battle');save()});
 const sv=await p.evaluate(()=>{const o=JSON.parse(JSON.stringify(S));delete o.set.music;delete o.set.mvol;const a=fix(merge(defaults(),o));const bad=JSON.parse(JSON.stringify(S));bad.set.mvol='loud';bad.set.music=0;const c=fix(merge(defaults(),bad));const big=JSON.parse(JSON.stringify(S));big.set.mvol=7;const d=fix(merge(defaults(),big));
   return a.set.music===true&&a.set.mvol===.35&&c.set.mvol===.35&&d.set.mvol===1});
 check(sv,'music is on by default at 35%; bad volumes are repaired');
 await p.mouse.click(5,5);await p.waitForTimeout(1300);
 const tr=async()=>{await p.waitForTimeout(700);return p.evaluate(()=>MUS.track)};
 const t1=await tr();await p.evaluate(()=>showTab('summon'));const t2=await tr();await p.evaluate(()=>showTab('defense'));const t3=await tr();
 await p.evaluate(()=>{showTab('battle');B.en.forEach(e=>{e.boss=1})});const t4=await tr();
 await p.evaluate(()=>{S.rift.keys=2;riftStart(1);const run=S.rift.run;run.map[0]='fff';riftEnter(0,1)});const t5=await tr();
 await p.evaluate(()=>{riftLeaveFight();riftAbandon();closeModal();showTab('heroes')});const t6=await tr();
 check(t1==='battle'&&t2==='home'&&t3==='battle'&&t4==='boss'&&t5==='rift'&&t6==='home',`the theme follows what you are doing (${[t1,t2,t3,t4,t5,t6].join(', ')})`);
 const peak=()=>p.evaluate(async()=>{if(!MUS.out)return 0;const c=MUS.ctx,an=c.createAnalyser();an.fftSize=2048;MUS.out.connect(an);const d=new Float32Array(2048);let mx=0;for(let i=0;i<25;i++){await new Promise(r=>setTimeout(r,100));an.getFloatTimeDomainData(d);for(const v of d)mx=Math.max(mx,Math.abs(v))}MUS.out.disconnect(an);return mx});
 const on=await peak();check(on>.005&&on<.9,`music plays (peak ${on.toFixed(3)}, no clipping)`);
 await p.evaluate(()=>openSettings());await p.waitForTimeout(150);
 await p.uncheck('#setMus');await p.waitForTimeout(900);const off=await peak();const st1=await p.evaluate(()=>({m:S.set.music,t:MUS.track}));
 check(!st1.m&&st1.t===''&&off<.002,`turning Music off in Settings silences it (peak ${off.toFixed(4)})`);
 await p.check('#setMus');await p.fill('#setMvol','80');await p.dispatchEvent('#setMvol','input');await p.dispatchEvent('#setMvol','change');await p.waitForTimeout(900);
 const st2=await p.evaluate(()=>({m:S.set.music,v:S.set.mvol,label:document.querySelector('#mvolV').textContent,saved:JSON.parse(localStorage.getItem('hollowgate-v3')).set.mvol}));
 check(st2.m&&st2.v===.8&&st2.label==='80%'&&st2.saved===.8,'the Music volume slider changes and saves the volume');
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(700);
 const hid=await p.evaluate(()=>MUS.track===''&&MUS.out.gain.value<.05);check(hid,'music goes quiet when the game is in the background');
 await ctx.close();
 // no Web Audio at all
 ctx=await b.newContext();p=await ctx.newPage();const errs2=[];p.on('pageerror',e=>errs2.push(e.message));await p.addInitScript(()=>{delete window.AudioContext;delete window.webkitAudioContext});await p.route(/fonts|cdnjs/,r=>r.abort());
 await p.goto('http://127.0.0.1:8785/');await p.waitForTimeout(1200);await p.mouse.click(5,5);await p.waitForTimeout(800);
 const na=await p.evaluate(()=>({ok:MUS.ok,out:MUS.out,tabs:typeof S==='object'}));check(na.ok===false&&na.out===null&&na.tabs&&!errs2.length,'with no Web Audio the game runs normally and music stays off');
 await ctx.close();
 await b.close();srv.close();
 if(fails.length)console.log('FAIL music: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
