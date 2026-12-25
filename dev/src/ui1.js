/* ===================== UI: state + save ===================== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='hollowgate-v3';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const dayShift=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return ymd(new Date(y,m-1,d+n))};
function defaults(){return {v:3,created:Date.now(),savedAt:0,lastSeen:Date.now(),gold:500,gems:2000,items:{ticket:5,dice:3,orb:1,tome:5},units:[],team:[],uid:1,pity:0,
  stage:1,wave:1,reach:{0:1},asc:0,maxAsc:0,threat:{},mode:'progress',speed:1,banner:'std',
  seen:{},seenEvo:{},charm:0,charmBought:0,storage:250,boosts:{},
  st:{kills:0,elites:0,shinies:0,bosses:0,waves:0,summons:0,gemsFound:0,goldFound:0,sold:0,dice:0,levels:0,evolves:0,best:-1,monarch:0,kingKills:0,bestLv:1,play:0,shares:0,saveFiles:0,backupAt:0},
  daily:{day:'',p:{},claimed:[],bonus:false},login:{last:'',streak:0},ach:{},
  shop:{block:-1,offers:[],rr:0,day:'',bought:{},pouch:0},
  set:{gearAuto:-1,gearSellR:1,gearKeepF:true,gearKeepUp:true,cut:true,cut3d:true,p3d:true,b3d:false,td3d:false,dmg:true,autoSell:-1,autoStop:5,sfx:true,bsfx:true,vol:.5,music:true,mvol:.35,vfx:true,arT:'tier:4',arS:'all',arG:10,abT:'tier:4',arM:'prismatic',trG:true,trL:0,hs:'power'},welcomed:false,
  wb:{day:'',used:0,week:-1,best:0},bp:0,trial:{floor:1,best:0,auto:false},
  td:{tokens:300,loadout:[],wins:[0,0,0,0,0],hw:[0,0,0,0,0],mw:[0,0,0,0,0],best:[0,0,0,0,0],pity:0,pulls:0,map:0,speed:1,auto:true,autoUp:false,stars:[0,0,0,0,0],bankT:'none',bankPt:'',sel:{diff:0,mods:[]},daily:{day:'',done:0,count:0}},
  codes:{},patch:'',dev:null,fid:'',friends:[],gear:[],gearId:1,ev:evDefaults(),dg:dgDefaults(),rift:riftDefaults(),exp:expDefaults(),presets:[],ar:arDefaults(),pet:petDefaults(),ss:ssDefaults(),gt:gtDefaults(),prof:profDefaults(),bx:bxDefaults(),bxb:bxbDefaults(),bxs:bxsDefaults()}}
function merge(d,p){for(const k in p){const v=p[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k]))d[k]=merge(d[k],v);else d[k]=v}return d}
/* ---------- friend codes (v2.8) ----------
   A player's friend code is their save-line id (S.created) written in Crockford base32 (no I, L, O or U), plus a check letter.
   It works offline and across every version of the game: codes are only checked for format, never looked up.
   Saves keep S.fid (own code, 10 chars) and S.friends (codes entered, each rewarded once). */
const FID_AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ',FRIEND_MAX=10,FRIEND_RW={gems:150,ticket:1};
function fidCheck(b){let t=0;for(let i=0;i<b.length;i++)t+=FID_AB.indexOf(b[i])*(2*i+1);return FID_AB[t%32]}
function makeFid(created){let n=+created,b='';
  if(isFinite(n)&&n>1e11&&n<32**9){for(let i=0;i<9;i++){b=FID_AB[n%32]+b;n=Math.floor(n/32)}}
  else for(let i=0;i<9;i++)b+=FID_AB[Math.floor(Math.random()*32)];
  return b+fidCheck(b)}
function normFid(t){let c=String(t||'').toUpperCase().replace(/[^0-9A-Z]/g,'');if(c.length===12&&c.startsWith('HG'))c=c.slice(2);c=c.replace(/O/g,'0').replace(/[IL]/g,'1');
  return c.length===10&&/^[0-9A-HJKMNP-TV-Z]{10}$/.test(c)&&fidCheck(c.slice(0,9))===c[9]?c:''}
const showFid=c=>'HG-'+c.slice(0,5)+'-'+c.slice(5);
function fix(s){
  if(!normFid(s.fid)||normFid(s.fid)!==s.fid)s.fid=makeFid(s.created);
  s.friends=Array.isArray(s.friends)?[...new Set(s.friends.map(normFid).filter(c=>c&&c!==s.fid))]:[];
  if(s.dev&&(typeof s.dev!=='object'||!isFinite(s.dev.gold)||!isFinite(s.dev.gems)))s.dev=null;
  s.units=(s.units||[]).filter(u=>u&&CH[u.c]&&Array.isArray(u.g)&&u.g.length===5);
  for(const u of s.units){if(!TRM[u.t])u.t=rollTrait();if(u.m&&!MUT[u.m])u.m=null;if(u.pm!==undefined&&!(typeof u.pm==='string'&&(u.pm===''||MUT[u.pm])))delete u.pm;u.lv=Math.max(1,u.lv|0);u.xp=+u.xp||0;u.evo=u.evo?1:0;u.lock=u.lock?1:0;u.aw=Math.max(0,Math.min(AW_MAX,u.aw|0))}
  s.team=(s.team||[]).filter(id=>s.units.some(u=>u.id===id)).slice(0,4);
  fixGear(s);
  fixEv(s);
  fixDg(s);fixRift(s);fixExp(s);fixPresets(s);fixArena(s);fixPet(s);fixSeason(s);fixGt(s);fixProf(s);fixBx(s);fixBxb(s);fixBxs(s);
  if(!['progress','loop','wave'].includes(s.mode))s.mode='progress';
  if(s.st&&typeof s.st==='object')for(const k of ['saveFiles','backupAt']){const v=+s.st[k];s.st[k]=Number.isFinite(v)&&v>=0?Math.floor(v):0}// v5.1 backup records
  s.stage=Math.min(10,Math.max(1,s.stage|0));s.wave=Math.min(10,Math.max(1,s.wave|0));
  if(![1,2,4].includes(s.speed))s.speed=1;
  s.reach=s.reach||{0:1};if(!s.reach[s.asc])s.reach[s.asc]=1;
  s.td.loadout=(s.td.loadout||[]).filter(id=>s.units.some(u=>u.id===id)).slice(0,5);
  for(const k of ['wins','hw','mw','best','stars']){const a=Array.isArray(s.td[k])?s.td[k]:[];s.td[k]=[0,1,2,3,4].map(i=>+a[i]||0)}
  if(![1,2,3].includes(s.td.speed))s.td.speed=1;
  s.td.sel=s.td.sel||{diff:0,mods:[]};s.td.sel.diff=Math.max(0,Math.min(2,s.td.sel.diff|0));s.td.sel.mods=(s.td.sel.mods||[]).filter(k=>TD_MODS.some(m=>m.k===k));
  s.wb=s.wb&&typeof s.wb==='object'?s.wb:{};s.wb.used=Math.max(0,s.wb.used|0);s.wb.best=isFinite(+s.wb.best)?Math.max(0,+s.wb.best):0;s.wb.week=s.wb.week|0;if(typeof s.wb.day!=='string')s.wb.day='';
  s.trial=s.trial&&typeof s.trial==='object'?s.trial:{};s.trial.best=Math.max(0,Math.min(TRIAL_MAX,s.trial.best|0));s.trial.floor=Math.max(1,Math.min(TRIAL_MAX,s.trial.floor|0||s.trial.best+1));s.trial.auto=!!s.trial.auto;
  s.bp=Math.max(0,Math.min(BPATH.length,s.bp|0));
  if(!Array.isArray(s.dismissed))s.dismissed=[];s.forceAt=+s.forceAt||0;
  if(!BTR[s.td.bankT])s.td.bankT='none';if(s.td.bankPt&&!BTR[s.td.bankPt])s.td.bankPt='';
  if(typeof s.set.vol!=='number'||!isFinite(s.set.vol))s.set.vol=.5;
  if(typeof s.set.mvol!=='number'||!isFinite(s.set.mvol))s.set.mvol=.35;s.set.mvol=Math.max(0,Math.min(1,s.set.mvol));s.set.music=s.set.music!==false;s.set.cut3d=s.set.cut3d!==false;s.set.p3d=s.set.p3d!==false;s.set.b3d=s.set.b3d===true;s.set.td3d=s.set.td3d===true;s.set.trG=s.set.trG!==false;if(![0,10,50,200].includes(s.set.trL))s.set.trL=0;if(!['power','rarity','level','grade','awaken','name','newest'].includes(s.set.hs))s.set.hs='power';
  if(!isFinite(s.gold)||s.gold<0)s.gold=0;if(!isFinite(s.gems)||s.gems<0)s.gems=0;if(!isFinite(s.td.tokens)||s.td.tokens<0)s.td.tokens=0;
  return s;
}
let hadLocal=false;
/* ---------- save safety: progress-aware sync + backups (v2.0.1) ---------- */
const KEY_BEST=KEY+'-best',KEY_PREV=KEY+'-prev';
function prog(s){if(!s)return 0;const st=s.st||{};return (+st.play||0)+60*(+st.summons||0)+30*((s.units||[]).length)}
function lsRaw(k){const d=CG_KEYS.has(k)&&CG.data();if(d){try{const v=d.getItem(k);if(v!=null)return v}catch(e){}}try{return localStorage.getItem(k)}catch(e){return null}}
function lsObj(k){try{const j=lsRaw(k);return j?JSON.parse(j):null}catch(e){return null}}
function lsPut(k,str){let ok=false;const d=CG_KEYS.has(k)&&CG.data();if(d){try{d.setItem(k,str);ok=true}catch(e){}}try{localStorage.setItem(k,str);ok=true}catch(e){}return ok}
let bestMeta=null,loadedSavedAt=0;   // loadedSavedAt: when this device's save was last written before this visit   // {created,prog,savedAt} of the local best backup
function noteBest(o){bestMeta=o?{created:o.created,prog:prog(o),savedAt:o.savedAt||0}:null}
function keepBest(s,json,force){   // keep the biggest save this browser has ever seen (same save line always refreshes it)
  if(!s||!(s.units&&s.units.length||prog(s)>120)&&!force)return;
  if(force||!bestMeta||bestMeta.created===s.created||prog(s)>=bestMeta.prog||((s.forceAt||0)>bestMeta.savedAt)){if(lsPut(KEY_BEST,json||JSON.stringify(s)))noteBest(s)}
}
function load(){
  let s=defaults();const raw=lsRaw(KEY);
  if(raw){try{const o=JSON.parse(raw);if(o.created==null)o.created=1;s=merge(s,o);hadLocal=true}catch(e){lsPut(KEY+'-corrupt',raw)}}
  noteBest(lsObj(KEY_BEST));
  if(hadLocal){keepBest(s,raw);loadedSavedAt=+s.savedAt||0}   // snapshot whatever real save is on this device before anything else runs
  return fix(s);
}
let S=load(),dirty=false,lastLocal=0,bestT=0;
function save(){S.savedAt=Date.now();S.lastSeen=S.savedAt;const json=JSON.stringify(S);lsPut(KEY,json);
  if(Date.now()-bestT>60000){bestT=Date.now();keepBest(S,json)}
  dirty=false;lastLocal=S.savedAt;cloud.dirty=true;renderSaveSt()}
const mark=()=>{dirty=true};

/* ---------- cloud save (per-player, private) ---------- */
const cloud={ref:null,bestRef:null,best:null,bestT:0,state:'connecting',last:0,busy:false,dirty:false};
function parseSave(json){try{const o=JSON.parse(json);if(o.created==null)o.created=1;return fix(merge(defaults(),o))}catch(e){return null}}
function pickCloud(local,cs){   // true = use the cloud save
  if(!hadLocal)return true;
  const ls=loadedSavedAt;   // not S.savedAt: startup saves stamp the current time on it
  if(cs.created===local.created)return (cs.savedAt||0)>ls+3000;                       // same save on two devices: the newer copy wins
  if((local.forceAt||0)>(cs.savedAt||0))return false;                                   // local was reset/imported on purpose later
  if((cs.forceAt||0)>ls)return true;
  return prog(cs)>prog(local);                                                          // different saves: the bigger one wins
}
async function cloudInit(){
  let bestCand=null;
  try{
    if(!window.claude||typeof window.claude.use!=='function'){cloud.state='off';renderSaveSt();transferTip();return offerRestore(null)}
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    if(!db||!user){cloud.state='off';renderSaveSt();transferTip();return offerRestore(null)}
    const id=await user.id();
    if(!id){cloud.state='off';renderSaveSt();transferTip();return offerRestore(null)}
    cloud.ref=db.doc('data/users/'+id+'/hollowgate');cloud.bestRef=db.doc('data/users/'+id+'/hollowgate-best');
    const snap=await cloud.ref.get();
    try{const bs=await cloud.bestRef.get();if(bs.exists){const d=bs.data();if(d&&typeof d.json==='string'){cloud.best={created:d.created,prog:+d.prog||0,savedAt:+d.savedAt||0};bestCand=d.json}}}catch(e){}
    if(snap.exists){
      const d=snap.data(),cs=d&&typeof d.json==='string'?parseSave(d.json):null;
      if(cs){
        if(!bestCand||prog(cs)>(cloud.best?cloud.best.prog:0))bestCand=d.json;
        if(pickCloud(S,cs)){
          const old=S,forced=hadLocal&&cs.created!==old.created&&(cs.forceAt||0)>loadedSavedAt;
          if(hadLocal)lsPut(KEY_PREV,JSON.stringify(old));S=cs;
          if(forced)S.dismissed=[...(S.dismissed||[]),old.created].slice(-10);   // the player reset or imported on another device: don't offer the old save back
          keepBest(S,null);afterLoad();toast('Loaded your cloud save','good')}
      }
    }
    cloud.state='on';cloud.dirty=true;await cloudSave(true);
  }catch(e){cloud.state='off'}
  renderSaveSt();offerRestore(bestCand);transferTip();
}
async function cloudSave(forceBest){
  if(!cloud.ref||cloud.busy||cloud.state==='ro')return;
  cloud.busy=true;
  try{const json=JSON.stringify(S);await cloud.ref.set({savedAt:S.savedAt,json});cloud.last=Date.now();cloud.state='on';cloud.dirty=false;
    const b=cloud.best,p=prog(S),real=S.units.length>0||p>120;
    if(cloud.bestRef&&real&&(forceBest||Date.now()-cloud.bestT>120000)&&(!b||b.created===S.created||p>=b.prog||(S.forceAt||0)>b.savedAt)){
      cloud.bestT=Date.now();await cloud.bestRef.set({savedAt:S.savedAt,created:S.created,prog:p,units:S.units.length,json});cloud.best={created:S.created,prog:p,savedAt:S.savedAt}}
  }
  catch(e){cloud.state=(e&&e.code==='invalid_argument')?'ro':'err'}
  cloud.busy=false;renderSaveSt();
}
/* offer any backup that is a different, bigger save than the one in play */
function restoreCands(cloudJson){
  const out=[],seen=new Set();
  const add=(label,obj)=>{if(!obj||!obj.units||!(obj.units.length>0||prog(obj)>120))return;const k=obj.created+':'+obj.savedAt;if(seen.has(k))return;seen.add(k);out.push({label,s:obj})};
  add('Backup in this browser',lsObj(KEY_BEST));add('Previous save in this browser',lsObj(KEY_PREV));
  if(cloudJson){const o=parseSave(cloudJson);if(o)add('Cloud backup',o)}
  return out;
}
function saveLine(s){const st=s.st||{};return `${(s.units||[]).length} heroes · ${fmt(st.summons||0)} summons · ${fmtT(st.play||0)} played · saved ${s.savedAt?new Date(s.savedAt).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}):'never'}`}
let restoreCloudJson=null;
function offerRestore(cloudJson){
  if(cloudJson)restoreCloudJson=cloudJson;
  const dis=S.dismissed||[];
  const c=restoreCands(cloudJson).filter(x=>x.s.created!==S.created&&prog(x.s)>prog(S)+300&&prog(x.s)>prog(S)*1.2&&!((S.forceAt||0)>(x.s.savedAt||0))&&!dis.includes(x.s.created)).sort((a,b)=>prog(b.s)-prog(a.s))[0];
  if(!c)return;
  openModal(`<div class="eyebrow" style="color:var(--gold)">Save found</div><h2 style="margin:4px 0 8px">Restore your bigger save?</h2>
   <p class="mute" style="font-size:13px">We found a save with more progress than the one you're playing now. It may be from before your progress went missing.</p>
   <div class="req" style="margin-top:10px"><div><b>Found · ${esc(c.label)}</b><span class="ok" style="text-align:right">${esc(saveLine(c.s))}</span></div><div><b>Current</b><span class="mute" style="text-align:right">${esc(saveLine(S))}</span></div></div>
   <div class="acts"><button class="btn gold" id="rsGo">Restore this save</button><button class="btn" id="rsNo">Keep my current save</button></div>
   <p class="mute" style="font-size:12px;margin-top:6px">You can also restore backups later from Settings.</p>`,'r5');
  $('#rsGo').addEventListener('click',()=>{doRestore(c.s);closeModal()});
  $('#rsNo').addEventListener('click',()=>{S.dismissed=[...dis,c.s.created].slice(-10);save();closeModal()});
}
/* ---------- moving a save between devices (v2.5.1) ---------- */
const b64u={enc:buf=>{const a=new Uint8Array(buf);let s='';for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  dec:str=>{str=str.replace(/-/g,'+').replace(/_/g,'/');while(str.length%4)str+='=';const s=atob(str),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}};
async function makeCode(){
  save();const json=JSON.stringify(S);
  if(typeof CompressionStream==='function'){try{const buf=await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();return 'HG2-'+b64u.enc(buf)}catch(e){}}
  return btoa(unescape(encodeURIComponent(json)));
}
async function readCode(code){
  code=(code||'').replace(/\s+/g,'');if(!code)throw new Error('empty');let json;
  if(code.startsWith('HG2-')){if(typeof DecompressionStream!=='function')throw new Error('old');json=await new Response(new Blob([b64u.dec(code.slice(4))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}
  else json=decodeURIComponent(escape(atob(code)));
  const o=JSON.parse(json);if(!o||!Array.isArray(o.units))throw new Error('bad');if(o.created==null)o.created=1;return o;
}
function applyImport(o){
  lsPut(KEY_PREV,JSON.stringify(S));const n=fix(merge(defaults(),JSON.parse(JSON.stringify(o))));n.forceAt=Date.now();n.dismissed=[];n.welcomed=true;
  S=n;save();keepBest(S,null,true);if(cloud.ref)cloudSave(true);afterLoad();
}
function openTransfer(mode){
  const local=cloud.state!=='on';try{localStorage.setItem(KEY+'-movetip','1')}catch(e){}const mb=$('#moveBar');if(mb)mb.remove();
  openModal(`<div class="ph"><h2>Move your save</h2><button class="btn sm" id="mClose">Close</button></div>
   <p class="mute" style="font-size:13px">${local?'<b style="color:var(--gold)">This device keeps its own save.</b> Progress made here does not appear on other computers or phones by itself.':'Cloud save is on, so this save follows you wherever you are signed in. A save code is a handy backup too.'} To carry on somewhere else, copy your save code here and load it on the other device. Do it each time you switch, for example when you leave school and when you get home.</p>
   <div class="mvgrid">
    <div class="mvbox"><h3>1. Take this save with you</h3><p class="mute">${esc(saveLine(S))}</p><p class="mute mvlast" id="mvLast">${esc(backupLine())}</p><div class="acts mvacts"><button class="btn gold" id="mvCopy">Copy my save code</button><span id="mvFileSlot" style="display:contents">${canSaveFile()?mvFileBtn():''}</span></div><textarea id="mvOut" readonly hidden aria-label="Your save code"></textarea><p class="mute mvtip" id="mvOutN">Paste the code somewhere you can reach from the other device, like an email or a message to yourself, or a note.</p></div>
    <div class="mvbox"><h3>2. Load a save from another device</h3><textarea id="mvIn" placeholder="Paste a save code here" aria-label="Save code to load"></textarea><div class="acts" style="margin-top:6px"><button class="btn pri" id="mvCheck">Check code</button><label class="btn" style="cursor:pointer">Load from a file<input type="file" id="mvFile" accept=".txt,text/plain" hidden></label></div><div id="mvPrev"></div></div>
   </div>`,'r5','wide');
  $('#mClose').addEventListener('click',closeModal);
  $('#mvCopy').addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Making code…';let code;try{code=await makeCode()}catch(err){b.disabled=false;b.textContent='Copy my save code';return}
    const ta=$('#mvOut');if(!ta)return;ta.value=code;ta.hidden=false;b.disabled=false;
    try{await navigator.clipboard.writeText(code);markBackup();b.textContent='Copied!';$('#mvOutN').textContent=`Copied ${fmt(code.length)} characters. Paste it into an email, a message to yourself or a note, then load it on the other device.`}
    catch(err){ta.focus();ta.select();b.textContent='Copy my save code';$('#mvOutN').textContent='Your browser blocked automatic copying, so the code is selected above. Copy it yourself (Ctrl+C, or long-press then Copy).'}});
  mvFileWire();
  const preview=async raw=>{const box=$('#mvPrev');let o;try{o=await readCode(raw)}catch(err){box.innerHTML=`<p class="mvbad">${err.message==='empty'?'Paste a save code first.':err.message==='old'?'This browser is too old to read that code. Try another browser.':"That doesn't look like a complete save code. Make sure you copied all of it."}</p>`;return}
    const older=(o.savedAt||0)<(S.savedAt||0)-60000&&o.created===S.created,smaller=prog(o)<prog(S);
    box.innerHTML=`<div class="req" style="margin-top:8px"><div><b>In the code</b><span class="ok" style="text-align:right">${esc(saveLine(o))}</span></div><div><b>On this device now</b><span class="mute" style="text-align:right">${esc(saveLine(S))}</span></div></div>
     ${older||smaller?`<p class="mvbad">${older?'This code is older than the save on this device.':'This code has less progress than the save on this device.'} Only load it if you are sure.</p>`:''}
     <div class="acts"><button class="btn gold" id="mvGo">Load this save</button></div><p class="mute mvtip">The save on this device is kept as a backup in Settings, so you can switch back.</p>`;
    $('#mvGo').addEventListener('click',()=>{applyImport(o);closeModal();toast(`Save loaded: ${S.units.length} heroes`,'good',4000);sfx('lvl')})};
  $('#mvCheck').addEventListener('click',()=>preview($('#mvIn').value));
  $('#mvFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#mvIn').value=String(r.result||'');preview(r.result)};r.readAsText(f)});
  if(mode==='load')setTimeout(()=>{const t=$('#mvIn');if(t)t.focus()},50);
}
/* v5.1: save the save code as a .txt file (pairs with "Load from a file"). The Claude link uses the downloads capability. */
// when the save code was last copied or saved as a file on this save (S.st.backupAt, ms; 0 = never)
function backupLine(now){const t=+((S.st||{}).backupAt)||0;if(!t)return 'Last backup: never. A save code or file keeps your heroes safe if this device loses its save.';
  const d=Math.floor(((now||Date.now())-t)/86400000);return 'Last backup: '+(d<=0?'today':d===1?'yesterday':d+' days ago')+(d>=7?'. Time for a fresh one.':'.')}
function markBackup(){S.st.backupAt=Date.now();dirty=true;const l=$('#mvLast');if(l)l.textContent=backupLine()}
function mvFileBtn(){return '<button class="btn" id="mvSaveF">Save as a file</button>'}
function mvFileName(){const d=new Date(),z=n=>String(n).padStart(2,'0');return `hollowgate-save-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}.txt`}
function mvFileWire(){
  const wire=()=>{const b=$('#mvSaveF');if(!b)return;b.addEventListener('click',async()=>{if(b.disabled)return;b.disabled=true;b.textContent='Making file…';
    let r;try{const code=await makeCode();r=await saveFile(mvFileName(),code,'text/plain')}catch(e){logErr(e,'save file code');r={ok:false,code:'failed',hide:false}}
    if(!$('#mvSaveF'))return;b.disabled=false;b.textContent='Save as a file';
    const n=$('#mvOutN');if(n)n.textContent=r.ok?(PLATFORM==='claude'?'Save file saved. On the other device, use "Load from a file".':'Save file saved to your downloads. On the other device, use "Load from a file".'):saveFileMsg(r,'Save file','Saving files is not available here. Use Copy my save code instead.');
    if(r.ok){S.st.saveFiles=(+S.st.saveFiles||0)+1;markBackup()}
    if(r.hide)b.remove()})};
  if($('#mvSaveF')){wire();return}
  if(PLATFORM!=='claude')return;
  dlInit().then(n=>{const slot=$('#mvFileSlot');if(!n||!slot||$('#mvSaveF'))return;slot.innerHTML=mvFileBtn();wire()}).catch(e=>logErr(e,'save file wire'));
}
/* once per device: explain that progress stays here when there is no cloud save (inline notice, never blocks play) */
function selectText(el){try{const r=document.createRange();r.selectNodeContents(el);const g=getSelection();g.removeAllRanges();g.addRange(r)}catch(e){}}
const SITE_URL='https://klavsgs.github.io/HollowGate/',SITE_SHOW='klavsgs.github.io/HollowGate';
function webTip(){
  if(ON_SITE)return false;
  try{if(localStorage.getItem(KEY+'-webtip'))return false}catch(e){return false}
  if($('#webBar'))return true;
  const v=$('#v-battle');if(!v)return false;
  const bar=document.createElement('div');bar.className='movebar webbar';bar.id='webBar';
  bar.innerHTML=`<div style="min-width:0"><b>Hollowgate is now a website!</b> <span class="mute">Play at <span class="siteaddr">${SITE_SHOW}</span>, no Claude account needed. To bring your heroes, copy your save code here, then tap <b>I have a save code</b> on the website.</span></div><div class="acts" style="margin:0"><a class="btn sm gold" id="wbOpen" href="${SITE_URL}" target="_blank" rel="noopener">Open the website</a><button class="btn sm" id="wbCode">Copy my save code</button><button class="btn sm" id="wbNo">Hide</button></div>`;
  v.insertBefore(bar,v.firstChild);
  const seen=()=>{try{localStorage.setItem(KEY+'-webtip','1')}catch(e){}bar.remove()};
  $('#wbCode').addEventListener('click',()=>openTransfer());$('#wbNo').addEventListener('click',seen);
  return true;
}
function transferTip(){
  if(webTip())return;
  try{if(localStorage.getItem(KEY+'-movetip'))return}catch(e){return}
  if(cloud.state==='on'||$('#moveBar'))return;
  const bar=document.createElement('div');bar.className='movebar';bar.id='moveBar';
  bar.innerHTML=`<div style="min-width:0"><b>Your progress is saved on this device only.</b> <span class="mute">Playing somewhere else too, like at school and at home? Copy your save code before you leave and load it on the other device.</span></div><div class="acts" style="margin:0"><button class="btn sm gold" id="mbGo">Move my save</button><button class="btn sm" id="mbNo">Got it</button></div>`;
  const v=$('#v-battle');if(!v)return;v.insertBefore(bar,v.firstChild);
  const seen=()=>{try{localStorage.setItem(KEY+'-movetip','1')}catch(e){}bar.remove()};
  $('#mbGo').addEventListener('click',()=>{seen();openTransfer()});$('#mbNo').addEventListener('click',seen);
}
$('#mvSave').addEventListener('click',()=>openTransfer());

function doRestore(obj){
  lsPut(KEY_PREV,JSON.stringify(S));
  const n=fix(merge(defaults(),JSON.parse(JSON.stringify(obj))));n.dismissed=[];S=n;save();keepBest(S,null,true);afterLoad();
  if(cloud.ref)cloudSave(true);toast(`Save restored: ${S.units.length} heroes`,'good',4000);
}
function renderSaveSt(){
  const mv=$('#mvSave');if(mv){mv.hidden=false;mv.textContent=cloud.state==='on'?'Move save':'Move save to another device'}
  const el=$('#saveSt');if(!el)return;
  const c=cloud.state==='on'?' · cloud save on':cloud.state==='connecting'?'':cloud.state==='ro'?' · cloud save is read-only here':' · saved in this browser';
  el.textContent=(lastLocal?'Autosaved '+new Date(lastLocal).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):'Autosave on')+c;
}

/* ---------- helpers ---------- */
function fmt(n){n=Math.floor(n||0);const a=Math.abs(n);if(a<1e5)return n.toLocaleString('en-US');if(a<1e6)return Math.floor(n/1e3)+'k';if(a<1e9)return (n/1e6).toFixed(a<1e7?2:1)+'M';if(a<1e12)return (n/1e9).toFixed(2)+'B';return (n/1e12).toFixed(2)+'T'}
const fmtT=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}h ${String(m).padStart(2,'0')}m`:m?`${m}m ${String(x).padStart(2,'0')}s`:`${x}s`};
const ic=(k,cls)=>`<img class="ic ${cls||''}" src="${itemURI(k)}" alt="">`;
const iname=k=>k==='flake'?'Snowflakes':k==='gear'?'Gear':k==='gold'?'Gold':k==='gems'?'Gems':k==='tokens'?'Tokens':k==='charm'?'Lucky Charm':ITEMS[k]?ITEMS[k].n:k;
const have=k=>k==='gold'?S.gold:k==='gems'?S.gems:k==='tokens'?S.td.tokens:(S.items[k]||0);
function spend(k,n){if(have(k)<n)return false;if(k==='gold')S.gold-=n;else if(k==='gems')S.gems-=n;else if(k==='tokens')S.td.tokens-=n;else S.items[k]-=n;if(S.dev)devFill();mark();return true}
function grant(rw){for(const k in rw){const n=rw[k];if(!n)continue;if(k==='gold')S.gold+=n;else if(k==='gems')S.gems+=n;else if(k==='tokens')S.td.tokens+=n;else if(k==='charm')S.charm+=n;else if(k==='riftkey'){if(S.rift)S.rift.keys=Math.min(9,S.rift.keys+n)}else S.items[k]=(S.items[k]||0)+n}mark()}
const rwHTML=rw=>Object.keys(rw).map(k=>`<span style="display:inline-flex;align-items:center;gap:3px">${ic(k,'s')}${fmt(rw[k])}</span>`).join(' ');
const getU=id=>S.units.find(u=>u.id===id);
const teamUnits=()=>S.team.map(getU).filter(Boolean);
const idxCount=()=>Object.keys(S.seen).length;
const idxMiles=()=>[.25,.5,.75,1].filter(p=>idxCount()>=Math.ceil(CH.length*p)).length;
const boostOn=k=>(S.boosts[k]||0)>Date.now();
const luck=()=>(1+S.charm*.05+idxMiles()*.1)*(boostOn('luck')?2:1);
const threatOf=st=>S.threat[st]||0;
const reach=a=>S.reach[a==null?S.asc:a]||1;
const gcls=i=>i>=13?'gSSS':i>=12?'gSS':i>=9?'gS':i>=6?'gA':i>=3?'gB':'gC';
const gchip=i=>`<span class="gr ${gcls(i)}">${GRADES[i]}</span>`;
const mutPill=m=>m?`<span class="mut" style="background:${MUT[m].col}" title="${MUT[m].tip}">${MUT[m].n}</span>`:'';
const traitPill=k=>{const t=TRM[k];return t?`<span class="trt${t.t===6?' mon':''}" style="--tc:${TIERS[t.t].c}" title="${TIERS[t.t].n} trait: ${trDesc(t)}">${t.n}</span>`:''};
const uname=u=>u.evo?CH[u.c].evo:CH[u.c].n;
const elIc=(k,cls)=>`<img class="eli ${cls||''}" src="${elemURI(k)}" alt="${ELEM[k].n}" title="${ELEM[k].n}">`;
const elChip=k=>`<span class="elc" style="--ec:${ELEM[k].c}">${elIc(k)}${ELEM[k].n}</span>`;
const weakTo=k=>EKEYS.find(x=>BEATS[x]===k);
const elDesc=k=>{const strong=BEATS[k],weak=weakTo(k);return k==='light'||k==='shadow'?`Light and Shadow are each strong against the other: +30% damage dealt to ${ELEM[strong].n} enemies, but ${ELEM[strong].n} enemies also hit this hero 15% harder.`:`+30% damage to ${ELEM[strong].n} enemies, -15% to ${ELEM[weak].n} enemies. Takes 15% more damage from ${ELEM[weak].n} and 10% less from ${ELEM[strong].n}.`};
let _ebN=-1,_eb={};
function elemMastery(){const out={};for(const k of EKEYS){const all=CH.filter(c=>c.el===k),seen=all.filter(c=>S.seen[c.id]).length,p=seen/all.length;out[k]={seen,total:all.length,tier:p>=1?2:p>=.5?1:0}}return out}
function elemBonus(k){try{if(!S||!S.seen)return null}catch(e){return null}const n=idxCount();if(n!==_ebN){_ebN=n;const m=elemMastery();_eb={};for(const e of EKEYS)_eb[e]=m[e].tier===2?{d:.12,h:.06}:m[e].tier===1?{d:.05,h:0}:null}return _eb[k]}
function synChips(units){const sy=synergy(units);return sy.list.length?sy.list.map(x=>`<span class="synchip" title="${esc(x.txt)}">${ELEM[x.k]?elIc(x.k):x.k==='prism'?'<span class="pz"></span>':'<span class="ecl"></span>'}${esc(x.txt)}</span>`).join(''):'<span class="mute" style="font-size:12px">No synergy yet. Pair 2 or more heroes of one element, or field 4 different elements.</span>'}
const short=n=>n.split(',')[0];
const ICON={key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  battle:'<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/>',
  summon:'<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  heroes:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  shop:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  bag:'<path d="M5 9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6"/><path d="M5 13h14"/><path d="M11 13v2h2v-2"/>',
  quests:'<path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M10 8h6M10 12h5"/>',
  defense:'<path d="M4 21V8l3-1.5V3h2.5v2.5h5V3H17v3.5L20 8v13z"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/><path d="M8 11h.01M16 11h.01"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.9-1"/>',
  sword:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/>'};
const svgi=(k,s)=>`<svg class="ui" viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:''}>${ICON[k]}</svg>`;
// v6.8: the text after any leading icons goes in one <span>, so a bold word stays in the sentence (the toast is a flex row)
function toastBody(html){const m=/^((?:\s*<img\b[^>]*>)*)\s*([\s\S]*)$/.exec(String(html));if(!m||!m[2]||/^<span>[\s\S]*<\/span>$/.test(m[2])||!/</.test(m[2]))return String(html);return m[1]+'<span>'+m[2]+'</span>'}
function toast(html,kind,ms){const box=$('#toasts'),el=document.createElement('div');el.className='tst '+(kind||'');el.innerHTML=toastBody(html);box.appendChild(el);while(box.children.length>5)box.firstChild.remove();setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),320)},ms||3200)}
function track(k,n){if(!n)return;S.st[k]=(S.st[k]||0)+n;ensureDaily();S.daily.p[k]=(S.daily.p[k]||0)+n;mark();badgeDirty=true;if(SS_PLAY[k])ssPlay(k,n)}
function ensureDaily(){const t=today();if(S.daily.day!==t){S.daily={day:t,p:{},claimed:[],bonus:false};mark()}}
function dailyQuests(){ensureDaily();const R=seeded(+S.daily.day.replace(/-/g,''));const pool=DQ.slice(),out=[];while(out.length<4)out.push(pool.splice(Math.floor(R()*pool.length),1)[0]);return out}
function sellVal(u){const r=CH[u.c].r;return {gold:Math.round(RAR[r].sell*(1+(u.lv-1)*.04)*(u.evo?3:1)*(u.m?1.5:1)),gems:Math.round(RAR[r].sg*(u.evo?2:1))}}
function canEvolve(u){
  const rec=recipe(u.c),mats=rec.mats.map(m=>({k:m.k,n:m.n,have:have(m.k)}));
  const lvOk=u.lv>=rec.lv,goldOk=S.gold>=rec.gold,matsOk=mats.every(m=>m.have>=m.n);
  return {ok:!u.evo&&lvOk&&goldOk&&matsOk,rec,mats,lvOk,goldOk,matsOk};
}
let badgeDirty=true;

/* ===================== HUD + TABS ===================== */
const TABS=[['battle','Battle'],['defense','Defense'],['summon','Summon'],['heroes','Heroes'],['shop','Shop'],['bag','Bag'],['quests','Quests']];
let tab='battle';
function buildTabs(){
  $('#tabs').innerHTML=TABS.map(([k,n])=>`<button role="tab" id="t-${k}" data-tab="${k}" aria-selected="${k===tab}">${svgi(k)}<span>${n}</span></button>`).join('');
  $$('#tabs [data-tab]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
}
function showTab(t,opt){
  try{if(t!=='defense')tdPause()}catch(e){logErr(e,'tdPause')}
  tab=t;
  for(const [k] of TABS){const v=$('#v-'+k),b=$('#t-'+k);if(v)v.hidden=k!==t;if(b)b.setAttribute('aria-selected',k===t)}
  try{
    if(t==='battle'){renderStagebar();if(B){buildField()}renderTeamList();renderFeed()}
    if(t==='summon')renderSummon();
    if(t==='heroes'){if(opt&&opt.view)hv=opt.view;renderHeroes()}
    if(t==='shop')renderShop();
    if(t==='bag')renderBag();
    if(t==='quests')renderQuests();
    if(t==='defense')renderDefense();
  }catch(e){logErr(e,'tab '+t);tabTrouble(t)}
  try{window.scrollTo(0,0)}catch(e){}
}
// v2.9.1: shown on a screen that failed to draw, so the button never seems to do nothing
function tabTrouble(t){const v=$('#v-'+t);if(!v)return;const old=v.querySelector('.errbox');if(old)old.remove();
  v.insertAdjacentHTML('afterbegin',`<div class="panel sec errbox"><b>This screen hit a problem.</b> <span class="mute">Your progress is safe. Try again, and if it keeps happening, send the Problem report to the developer.</span><div class="acts" style="margin-top:8px"><button class="btn sm gold" data-errretry>Try again</button><button class="btn sm" data-errrep>Problem report</button></div></div>`);
  const b=v.querySelector('[data-errretry]');if(b)b.addEventListener('click',()=>showTab(t));const r=v.querySelector('[data-errrep]');if(r)r.addEventListener('click',openProblems)}
const HUDK=['gold','gems','ticket','dice','orb'];const hudLast={};
function buildHUD(){
  $('#curs').innerHTML=HUDK.map(k=>`<span class="cur ${k}" title="${iname(k)}">${ic(k,'s')}<b class="num" id="h-${k}">0</b></span>`).join('');
}
function hudTick(){
  for(const k of HUDK){const v=have(k);if(hudLast[k]!==v){const el=$('#h-'+k);if(el){el.textContent=fmt(v);if(hudLast[k]!=null&&v>hudLast[k]){const p=el.parentNode;p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump')}}hudLast[k]=v}}
}
function renderBoosts(){
  const now=Date.now(),on=['luck','fortune','wisdom'].filter(boostOn);
  $('#boosts').innerHTML=on.map(k=>`<span class="boost" title="${ITEMS[k].n}: ${ITEMS[k].d}">${ic(k,'s')}${fmtT((S.boosts[k]-now)/1000)}</span>`).join('');
}
function badgeCount(){
  let n=0;ensureDaily();
  if(S.login.last!==today())n++;
  for(const q of dailyQuests())if((S.daily.p[q.k]||0)>=q.t&&!S.daily.claimed.includes(q.k))n++;
  if(!S.daily.bonus&&S.daily.claimed.length>=4)n++;
  for(const a of ACH)if(!S.ach[a.id]&&achVal(a.k)>=a.t)n++;
  const bp=BPATH[S.bp];if(bp&&achVal(bp.k)>=bp.t)n++;
  if(evGiftReady())n++;
  try{n+=expReady()}catch(e){}
  try{n+=ssReady()}catch(e){}
  return n;
}
function renderBadge(){const n=badgeCount(),t=$('#t-quests');if(!t)return;let b=t.querySelector('.badge');if(n){if(!b){b=document.createElement('span');b.className='badge';t.appendChild(b)}b.textContent=n}else if(b)b.remove()}

/* ===================== BATTLE ===================== */
let B=null,ER=[],AR=[],runs=0,fails=0,feed=[],feedDirty=true,teamDirty=true;
const sess={t:0,kills:0,gold:0,gems:0,waves:0};
function startBattle(){
  if(B&&B.wb)wbEnd(true);
  if(B&&B.rift){try{riftSnap();save()}catch(e){logErr(e,'rift snap')}}
  if(B&&B.gt){try{gtEnd('quiet')}catch(e){logErr(e,'gauntlet end')}}
  if(B&&(B.trial||B.dg||B.rift||B.ar||B.gt)){B=campB;campB=null}
  const team=teamUnits();
  if(team.length===4&&synergy(team).list.some(x=>ELEM[x.k]&&x.n>=4)&&!S.st.syn4){S.st.syn4=1;badgeDirty=true}
  if(team.length&&synergy(team).list.some(x=>ELEM[x.k])&&!S.st.synAny){S.st.synAny=1;badgeDirty=true}
  if(!team.length){B=null;buildField();renderStagebar();renderTeamList();return}
  B=newBattle(team,{st:S.stage,w:S.wave,asc:S.asc,threat:threatOf(S.stage),fortune:boostOn('fortune'),wisdom:boostOn('wisdom')});
  B._k={n:0,elite:0,shiny:0,boss:0};
  buildField();renderStagebar();renderTeamList();announceWave();
}
function restartKeep(){if(B){startBattle()}else startBattle()}
function buildField(){
  const st=STAGES[(B?B.st:S.stage)-1];$$('#field .bintro').forEach(e=>e.remove());
  $('#field').style.backgroundImage=`url("${sceneURI(st.key,true)}")`;winterTheme();
  const lanes=$('#lanes');
  if(!B){
    lanes.innerHTML=`<div class="bempty" style="grid-column:1/-1"><h3>No heroes yet</h3><p class="mute">Summon a few heroes. They join your team automatically and fight on their own. You start with enough gems and tickets for three x10 summons.</p><button class="btn gold" id="goSum">Go to Summon</button></div>`;
    $('#goSum').addEventListener('click',()=>showTab('summon'));
    $('#bossbar').hidden=true;ER=[];AR=[];petField();b3dSync();return;
  }
  lanes.innerHTML='<div class="side al" id="allies"></div><div class="side en" id="enemies"></div>';
  $('#allies').innerHTML=B.al.map(allyHTML).join('');
  AR=B.al.map(a=>refs('a'+a.i));
  buildEnemies();petField();b3dSync();
}
function allyHTML(a){const u=getU(a.uid),c=CH[a.cid];return `<div class="ftr ally r${c.r}" id="a${a.i}" style="--d:${(-a.i*.65).toFixed(2)}s"><div class="fx"></div><div class="spr"><img src="${heroURI(a.cid,a.evo,0,1)}" alt=""></div><div class="plate"><span class="lvc">${u?u.lv:1}</span>${elIc(c.el)}<span class="nm">${esc(short(a.evo?c.evo:c.n))}</span></div><div class="bar hp"><i></i><i class="sh" style="transform:scaleX(0)"></i></div><div class="bar cd"><i style="transform:scaleX(0)"></i></div></div>`}
function enemyHTML(e,i){const gh=e.hc!=null&&CH[e.hc],cls=['ftr','enemy',e.boss?'boss':'',e.boss===2?'fin':'',e.elite?'elite':'',e.shiny?'shiny':'',gh?'ghost r'+CH[e.hc].r:''].join(' ');return `<div class="${cls}" id="e${i}" style="--d:${(-i*.45).toFixed(2)}s"><div class="fx"></div><div class="spr">${gh?`<div class="ghf"><img src="${heroURI(e.hc,0,0,1)}" alt=""></div>`:`<img src="${monsterURI(e.kind,e.hue,e.boss,e.elite,e.shiny,1)}" alt="">`}</div><div class="plate"><span class="lvc">${e.lvl}</span>${e.el?elIc(e.el):''}<span class="nm">${esc(e.name)}</span></div><div class="bar hp"><i></i><i class="sh" style="transform:scaleX(0)"></i></div></div>`}
function refs(id){const r=document.getElementById(id);if(!r)return null;return {root:r,fx:r.querySelector('.fx'),spr:r.querySelector('.spr'),hp:r.querySelector('.bar.hp>i'),sh:r.querySelector('.bar.hp>i.sh'),cd:r.querySelector('.bar.cd>i'),lv:r.querySelector('.lvc'),p:-1,s:-1,c:-1,cls:''}}
function buildEnemies(){
  const el=$('#enemies');if(!el||!B)return;
  el.innerHTML=B.en.map(enemyHTML).join('');ER=B.en.map((e,i)=>refs('e'+i));if(b3)try{b3dBuildEnemies()}catch(e){logErr(e,'3D battle enemies')}
  renderBossbar(true);
}
function renderBossbar(force){
  const bb=$('#bossbar');if(!B){bb.hidden=true;return}
  const b=B.en.find(e=>e.boss&&e.alive);
  if(!b){bb.hidden=true;bb._b=null;return}
  if(b.wb){
    if(force||bb._b!==b){bb._b=b;bb.hidden=false;bb.innerHTML=`<div class="row"><b>${esc(b.name)}</b><span class="num"><span class="lvc" style="border-color:#a84a5a;color:#ffc0c8">Bar <span id="wbBar"></span></span> <span id="bbhp"></span></span></div><div class="bar"><i id="bbbar"></i><i class="sh" id="bbsh" style="transform:scaleX(0)"></i></div><div class="wbrow"><span>Damage <b class="num" id="wbD"></b></span><span id="wbT"></span><span class="num wbclock" id="wbTime"></span></div><div class="prog y wbp"><i id="wbP"></i></div>`}
    const k=wbTier(B.wbDmg),lo=k?WB_TIERS[k-1]:0,hi=WB_TIERS[k]||WB_TIERS[WB_TIERS.length-1];
    $('#bbbar').style.transform=`scaleX(${Math.max(0,b.hp/b.max)})`;$('#bbsh').style.transform=`scaleX(${Math.min(1,b.shield/b.max*2)})`;
    $('#bbhp').textContent=fmt(b.hp)+' / '+fmt(b.max);$('#wbBar').textContent=b.bar;$('#wbD').textContent=fmt(B.wbDmg);
    $('#wbT').textContent=k>=WB_TIERS.length?'Max tier!':`Tier ${k} · next at ${fmt(hi)}`;$('#wbP').style.width=(k>=WB_TIERS.length?100:Math.min(100,(B.wbDmg-lo)/(hi-lo)*100))+'%';
    $('#wbTime').textContent=Math.max(0,WB_TIME-B.t).toFixed(1)+'s';
    return;
  }
  if(force||bb._b!==b){bb._b=b;bb.hidden=false;bb.innerHTML=`<div class="row"><b>${esc(b.name)}</b><span class="num"><span class="lvc" style="border-color:#a84a5a;color:#ffc0c8">Lv ${b.lvl}</span> <span id="bbhp"></span></span></div><div class="bar"><i id="bbbar"></i><i class="sh" id="bbsh" style="transform:scaleX(0)"></i></div><div class="mech">${MECH[b.mech]}</div>`}
  const p=Math.max(0,b.hp/b.max);$('#bbbar').style.transform=`scaleX(${p})`;$('#bbsh').style.transform=`scaleX(${Math.min(1,b.shield/b.max*2)})`;$('#bbhp').textContent=fmt(b.hp)+' / '+fmt(b.max);
}
function updateField(){
  if(!B)return;
  B.en.forEach((e,i)=>{const r=ER[i];if(!r)return;
    const p=Math.max(0,e.hp/e.max);if(p!==r.p){r.hp.style.transform=`scaleX(${p})`;r.p=p}
    const s=Math.min(1,e.shield/e.max*2);if(s!==r.s){r.sh.style.transform=`scaleX(${s})`;r.s=s}
    const cls=(!e.alive?'dead ':'')+(e.alive&&e.stun>B.t?'stun ':'')+(e.alive&&e.poison?'psn ':'')+(e.alive&&e.mark&&e.mark.until>B.t?'marked ':'')+(e.alive&&e.immune>B.t?'immune':'');
    if(cls!==r.cls){['dead','stun','psn','marked','immune'].forEach(c=>r.root.classList.toggle(c,cls.includes(c)));r.cls=cls}
  });
  B.al.forEach((a,i)=>{const r=AR[i];if(!r)return;
    const p=Math.max(0,a.hp/a.max);if(p!==r.p){r.hp.style.transform=`scaleX(${p})`;r.p=p}
    const s=Math.min(1,a.shield/a.max);if(s!==r.s){r.sh.style.transform=`scaleX(${s})`;r.s=s}
    const c=a.alive?Math.max(0,1-Math.max(0,a.cdT)/(a.ab.cd*(B.mod==='nullz'?1.3:1))):0;if(Math.abs(c-r.c)>.01){r.cd.style.transform=`scaleX(${c})`;r.c=c}
    const cls=(!a.alive?'dead ':'')+(a.alive&&a.stun>B.t?'stun':'');
    if(cls!==r.cls){r.root.classList.toggle('dead',!a.alive);r.root.classList.toggle('stun',cls.includes('stun'));r.cls=cls}
  });
  renderBossbar(false);
}
function pop(side,i,txt,cls,html){
  const r=(side==='e'?ER:AR)[i];if(!r)return;
  if(r.fx.childElementCount>4)r.fx.firstChild.remove();
  const s=document.createElement('span');s.className='pop '+cls;if(html)s.innerHTML=html;else s.textContent=txt;
  s.style.marginLeft=Math.round(rnd(-24,24))+'px';s.style.animationDuration=(.85/Math.min(2,Math.sqrt(S.speed))).toFixed(2)+'s';
  s.addEventListener('animationend',()=>s.remove());r.fx.appendChild(s);
}
const KF={lr:[{transform:'translateX(0)'},{transform:'translateX(16px) rotate(4deg)'},{transform:'translateX(0)'}],ll:[{transform:'translateX(0)'},{transform:'translateX(-16px) rotate(-4deg)'},{transform:'translateX(0)'}],
  hit:[{filter:'brightness(2.6)',transform:'translateX(0)'},{filter:'brightness(1)',transform:'translateX(4px)'},{filter:'brightness(1)',transform:'translateX(0)'}],
  cast:[{filter:'drop-shadow(0 0 0 #fff)',transform:'scale(1)'},{filter:'drop-shadow(0 0 14px #fff6c0)',transform:'scale(1.08)'},{filter:'drop-shadow(0 0 0 #fff)',transform:'scale(1)'}],
  /* v3.4: an attack per role, a hit reaction for heroes (knocked back, squashed, red flash) */
  a_striker:[{transform:'translateX(0) rotate(0)'},{transform:'translateX(-4px) rotate(-3deg)',offset:.25},{transform:'translateX(22px) rotate(7deg)',offset:.55},{transform:'translateX(0) rotate(0)'}],
  a_vanguard:[{transform:'translate(0,0) scale(1)'},{transform:'translate(0,-6px) scale(1.06)',offset:.4},{transform:'translate(12px,0) scale(1.02,.97)',offset:.65},{transform:'translate(0,0) scale(1)'}],
  a_ranger:[{transform:'translateX(0) rotate(0)'},{transform:'translateX(-7px) rotate(-2deg)',offset:.3},{transform:'translateX(2px) rotate(0)',offset:.6},{transform:'translateX(0) rotate(0)'}],
  a_mage:[{transform:'translateY(0) scale(1)'},{transform:'translateY(-7px) scale(1.04)',offset:.45},{transform:'translateY(0) scale(1)'}],
  a_support:[{transform:'translateY(0) scale(1)'},{transform:'translateY(-5px) scale(1.02)',offset:.4},{transform:'translateY(0) scale(1)'}],
  ahit:[{filter:'brightness(2.4) saturate(.5)',transform:'translateX(0) scale(1,1)'},{filter:'brightness(1.05) sepia(.5) saturate(2.6) hue-rotate(-25deg)',transform:'translateX(-7px) scale(1.04,.95)',offset:.35},{filter:'brightness(1) sepia(0) saturate(1) hue-rotate(0deg)',transform:'translateX(0) scale(1,1)'}]};
const ATK_MS={striker:300,vanguard:340,ranger:260,mage:320,support:280};
function castKF(col){return [{filter:`drop-shadow(0 0 0 ${col}) brightness(1)`,transform:'translateY(0) scale(1)'},{filter:`drop-shadow(0 0 16px ${col}) brightness(1.25)`,transform:'translateY(-10px) scale(1.1)',offset:.4},{filter:`drop-shadow(0 0 0 ${col}) brightness(1)`,transform:'translateY(0) scale(1)'}]}
function anim(r,k,ms){if(b3)b3dAnim(r,k);if(!r||!r.spr||!r.spr.animate)return;const now=performance.now();if(r._t&&now-r._t<ms*.6/S.speed)return;r._t=now;try{r.spr.animate(Array.isArray(k)?k:KF[k]||KF.lr,{duration:ms/Math.min(2.5,S.speed),easing:'ease-out'})}catch(e){logErr(e,'anim')}}
function flashField(col){const f=$('#fflash');f.style.background=col;f.animate([{opacity:.55},{opacity:0}],{duration:600,easing:'ease-out'})}
/* ---------- battle VFX ---------- */
function fxPos(r){if(!r||!r.spr||!r.root.isConnected)return null;const fr=$('#field').getBoundingClientRect(),b=r.spr.getBoundingClientRect();return [b.left-fr.left+b.width/2,b.top-fr.top+b.height*.48]}
function vfx(cls,x,y,col,ms){if(!S.set.vfx)return null;const L=$('#vfx');if(!L||L.childElementCount>48)return null;const el=document.createElement('i');el.className='vx '+cls;el.style.left=x.toFixed(0)+'px';el.style.top=y.toFixed(0)+'px';if(col)el.style.setProperty('--c',col);const d=Math.round((ms||400)/Math.min(2,Math.sqrt(S.speed)));el.style.animationDuration=d+'ms';L.appendChild(el);setTimeout(()=>el.remove(),d+40);return el}
function shot(fromR,toR,role,col,crit){
  if(!S.set.vfx||!fromR||!toR)return;const now=performance.now();if(fromR._pj&&now-fromR._pj<130/S.speed&&!crit)return;fromR._pj=now;
  const a=fxPos(fromR),b=fxPos(toR);if(!a||!b)return;
  const kind=role==='ranger'?'arrow':role==='mage'?'orb':role==='support'?'spark':'';
  const dur=kind?Math.round(230/Math.min(2,S.speed)):0;
  if(kind&&!(b3&&b3dShot(fromR,toR,kind,col,crit,dur))){const el=vfx('pj '+kind,a[0],a[1],col,dur+60);if(el&&el.animate){const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,dist=Math.hypot(b[0]-a[0],b[1]-a[1]);el.animate([{transform:`translate(-50%,-50%) rotate(${ang}deg) translateX(0)`},{transform:`translate(-50%,-50%) rotate(${ang}deg) translateX(${dist}px)`}],{duration:dur,easing:'ease-in',fill:'forwards'})}}
  const hitAt=()=>{vfx(kind?'imp':'slash',b[0]+rnd(-10,10),b[1]+rnd(-12,12),col,kind?320:300);if(crit){vfx('critb',b[0],b[1],'#ffd24a',480)}};
  if(dur)setTimeout(hitAt,dur);else hitAt();
}
/* v7.0 "Return Fire": monsters that cast from afar shoot at your team, and whole-team boss moves send a volley.
   The 3D battle flies them as 3D shots (b3dEShot/b3dVolley); otherwise (or over the 3D cap) a 2D shot flies. Display only. */
const ESHOT_2D={hex:'hex',wisp:'wisp',bolt:'beam',spark:'spark',orb:'orb',meteor:'orb'};
function eShot2D(src,i,kind,col,delay){
  const a=fxPos(ER[src]),b=fxPos(AR[i]),cls=ESHOT_2D[kind];if(!a||!b||!cls)return null;
  const dur=Math.round((kind==='bolt'?160:kind==='wisp'?320:270)/Math.min(2,S.speed));
  const el=vfx('pj e '+cls,a[0],a[1],col,dur+60+(delay||0));if(!el)return null;
  if(el.animate){const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,dist=Math.hypot(b[0]-a[0],b[1]-a[1]);
    el.style.opacity=0;el.animate([{transform:`translate(-50%,-50%) rotate(${ang}deg) translateX(0)`,opacity:1},{transform:`translate(-50%,-50%) rotate(${ang}deg) translateX(${dist}px)`,opacity:1}],{duration:dur,delay:delay||0,easing:'ease-in',fill:'forwards'})}
  return el;
}
function eShot(src,i){
  try{const e=B.en[src];if(!e||!S.set.vfx)return;
    if(b3&&typeof b3dCanShoot==='function'&&b3dCanShoot()){const sk=b3.p3?b3.p3.skipped:0;if(b3dEShot(src,i)||!b3.p3||b3.p3.skipped===sk)return}// 3D has it; only a shot over the 3D cap falls back to 2D
    if(e.hc!=null)return;// Arena ghosts keep the claw mark in 2D
    const kind=typeof B3_ESHOT!=='undefined'&&B3_ESHOT[e.kind];if(!kind)return;
    const r=ER[src],now=performance.now();if(!r||r._ej&&now-r._ej<130/S.speed)return;r._ej=now;
    if(eShot2D(src,i,kind,b3EShotCol(e,kind)))eShot.n=(eShot.n||0)+1;
  }catch(err){logErr(err,'monster shot')}
}
function eVolley(src){
  try{const e=B.en[src];if(!e||!S.set.vfx||typeof B3_VOLLEY==='undefined')return;const kind=B3_VOLLEY[e.mech];if(!kind)return;
    if(b3&&typeof b3dCanShoot==='function'&&b3dCanShoot()){if(b3dVolley(src))return}
    let n=0;B.al.forEach((a,i)=>{if(eShot2D(src,i,kind,b3EShotCol(e,kind),n*45))n++});if(n)eVolley.n=(eVolley.n||0)+1;
  }catch(err){logErr(err,'boss volley')}
}
function shake(px){const f=$('#field');if(!f||!f.animate||!S.set.vfx)return;f.animate([{transform:'translate(0,0)'},{transform:`translate(${px}px,${-px/2}px)`},{transform:`translate(${-px}px,${px/3}px)`},{transform:`translate(${px/2}px,0)`},{transform:'translate(0,0)'}],{duration:300,easing:'ease-out'})}
function castFx(x){
  const a=B.al[x.i];if(!a)return;const col=ELEM[a.el].c,p=fxPos(AR[x.i]);if(p)vfx('ring',p[0],p[1],col,650);
  const t=x.t;
  if(['heal','revive','shield','haste','warcry'].includes(t)){sfx(t==='heal'||t==='revive'?'heal':'cast');const c2=t==='heal'||t==='revive'?'#6dff9a':t==='shield'?'#7ad8ff':'#ffd24a';B.al.forEach((z,i)=>{if(!z.alive)return;const q=fxPos(AR[i]);if(q)vfx('aura',q[0],q[1],c2,700)});return}
  sfx('cast');
  if(b3)b3dCast(x,col);// v5.9: 3D bolts and meteors
  if(['cleave','quake','meteor','chain','barrage'].includes(t)){B.en.forEach((e,i)=>{if(!e.alive)return;const q=fxPos(ER[i]);if(!q)return;if(t==='meteor')vfx('meteor',q[0],q[1],col,520);else if(t==='chain')vfx('bolt',q[0],q[1],col,420);else vfx('burst',q[0],q[1],col,520)});if(t==='quake'||t==='cleave')shake(t==='quake'?9:5)}
}
function bossIntro(b){
  const f=$('#field');if(!f||tab!=='battle')return ftoast(b.boss===2?'Final Boss':'Boss Wave',esc(b.name),2000);
  const old=f.querySelector('.bintro');if(old)old.remove();
  const el=document.createElement('div');el.className='bintro'+(b.boss===2?' fin':'');
  el.innerHTML=`<div class="bi-band"></div><img src="${monsterURI(b.kind,b.hue,b.boss,0,0,0)}" alt=""><div class="bi-t"><small>${b.boss===2?'Final Boss':'Boss'} · Lv ${b.lvl}${b.el?` · ${ELEM[b.el].n}`:''}</small><b>${esc(b.name)}</b>${b.mech&&MECH[b.mech]?`<span>${esc(MECH[b.mech])}</span>`:''}</div>`;
  f.appendChild(el);setTimeout(()=>el.remove(),2600);
}
function ftoast(t,sub,ms){const el=$('#ftoast');el.innerHTML=esc(t)+(sub?`<small>${sub}</small>`:'');el.classList.add('on');clearTimeout(ftoast.t);ftoast.t=setTimeout(()=>el.classList.remove('on'),ms||1500)}
function drainEvents(){
  const vis=tab==='battle'&&!document.hidden,dmg=S.set.dmg;
  for(const x of B.ev){
    if(x.k==='spawn'){if(vis||true)buildEnemies();continue}
    if(!vis)continue;
    switch(x.k){
      case'hit':if(x.to==='e'){if(dmg)pop('e',x.i,fmt(x.v),x.crit?'c':'');anim(ER[x.i],'hit',220);const al=x.src>=0&&B.al[x.src];if(al){shot(AR[x.src],ER[x.i],al.role,ELEM[al.el].c,x.crit);sfx(x.crit?'crit':al.role==='striker'||al.role==='vanguard'?'slash':'hit')}}else{if(dmg)pop('a',x.i,fmt(x.v),'a');anim(AR[x.i],'ahit',260);if(x.src>=0)eShot(x.src,x.i);sfx('ehit');const p=fxPos(AR[x.i]);if(p)vfx('claw',p[0],p[1],'#ff5a6a',350)}break;
      case'kill':{const p=fxPos(ER[x.i]);if(p){vfx('puff',p[0],p[1],'#fff',500);vfx('imp big',p[0],p[1],'#ffd24a',450)}sfx('kill');break}
      case'atk':{const al=B.al[x.i],ro=al&&KF['a_'+al.role]?al.role:'';anim(AR[x.i],ro?'a_'+ro:'lr',ro?ATK_MS[ro]:260);break}
      case'eatk':anim(ER[x.i],'ll',260);break;
      case'heal':if(dmg)pop('a',x.i,'+'+fmt(x.v),'h');break;
      case'cast':{pop('a',x.i,x.nm,'t');const ca=B.al[x.i];if(AR[x.i])AR[x.i]._t=0;anim(AR[x.i],ca&&ELEM[ca.el]?castKF(ELEM[ca.el].c):'cast',460);castFx(x);break}
      case'miss':pop(x.to==='e'?'e':'a',x.i,x.to==='e'?'Miss':'Dodge','m');break;
      case'immune':pop('e',x.i,'Immune','m');break;
      case'revive':pop('a',x.i,'Revived','l');break;
      case'stunA':pop('a',x.i,'Stunned','m');break;
      case'bolt':pop('a',x.i,'Lightning','t');flashField('#dff4ff');break;
      case'mech':pop('e',x.i,x.txt,'t');eVolley(x.i);if(x.fx==='nova'){flashField('#ff8a3a');shake(6)}if(x.fx==='freeze')flashField('#9fe6ff');if(x.fx==='storm')flashField('#ffffff');if(x.fx==='quake'){shake(10);sfx('stomp')}if(x.fx==='bar'){flashField('#ffe9a0');sfx('bar');ftoast('Bar broken!','The boss grows stronger',1200)}break;
      case'pet':if(typeof petTrickFx==='function')petTrickFx(x);break;
      case'drop':if(x.item!=='gold')pop('e',x.i,'','d',`${ic(x.item,'s')}+${fmt(x.n)}`);break;
    }
  }
  B.ev.length=0;
}
function feedAdd(k,n){
  const now=Date.now(),lastE=feed[0];
  if(lastE&&lastE.k===k&&now-lastE.t<4000){lastE.n+=n;lastE.t=now}else feed.unshift({k,n,t:now});
  if(feed.length>9)feed.length=9;feedDirty=true;
}
function renderFeed(){
  if(!feedDirty||tab!=='battle')return;feedDirty=false;
  const el=$('#feed');if(!el)return;
  el.innerHTML=feed.length?feed.map(f=>{const rare=ITEMS[f.k]&&ITEMS[f.k].r>=3;return `<div class="${rare?'rare':''}">${ic(f.k,'s')}<span>+${fmt(f.n)} ${esc(iname(f.k))}</span><span class="t">${fmtT((Date.now()-f.t)/1000)} ago</span></div>`}).join(''):'<p class="mute" style="font-size:12.5px">Gold drops from most kills. Gems, dice, orbs, tomes, tickets and boss relics are chance drops.</p>';
}
function flush(){
  const k=B.kills,o=B._k;
  if(k.n>o.n){const d=k.n-o.n;track('kills',d);sess.kills+=d}
  if(k.elite>o.elite)track('elites',k.elite-o.elite);
  if(k.shiny>o.shiny)track('shinies',k.shiny-o.shiny);
  if(k.boss>o.boss)track('bosses',k.boss-o.boss);
  B._k={n:k.n,elite:k.elite,shiny:k.shiny,boss:k.boss};
  for(const l of B.loot){
    if(l.k==='gold'){S.gold+=l.n;track('goldFound',l.n);sess.gold+=l.n}
    else if(l.k==='gems'){S.gems+=l.n;track('gemsFound',l.n);sess.gems+=l.n}
    else if(l.k==='gear'){const g=gearFromLoot(l);if(g.salvaged){feedAdd('gold',g.gold);mark();continue}if(g.r>=3)toast(`${gearIc(g,'s')} <span><b>${esc(gearName(g))}</b> dropped (${GEAR_RAR[g.r].n} ${GEAR_SLOTS[g.s].n})</span>`,'gold');badgeDirty=true}
    else{S.items[l.k]=(S.items[l.k]||0)+l.n;if(ITEMS[l.k].r>=3)toast(`${ic(l.k)} <span><b>${esc(ITEMS[l.k].n)}</b> dropped${l.n>1?` x${l.n}`:''}</span>`,'gold')}
    feedAdd(l.k,l.n);mark();
  }
  B.loot.length=0;
  if(B.xp>0){giveTeamXp(B.xp);B.xp=0}
}
function giveTeamXp(x){
  const team=teamUnits();if(!team.length)return;
  const avg=team.reduce((a,u)=>a+u.lv,0)/team.length;let gained=0;
  for(const u of team){
    const g=addXp(u,x*(u.lv<avg-6?2:1));
    if(g){gained+=g;S.st.bestLv=Math.max(S.st.bestLv,u.lv);
      const a=B&&B.al.find(z=>z.uid===u.id);
      if(a){refreshAlly(a,u);const r=AR[a.i];if(r&&r.lv)r.lv.textContent=u.lv;if(tab==='battle'){pop('a',a.i,'Level up','l');sfx('lvl')}}}
  }
  if(gained){track('levels',gained);teamDirty=true}
  mark();
}
function refreshAlly(a,u){gearAlly(a,u);traitAlly(a,u);const s=stats(u),r=a.hp/a.max;a.d=s.d;a.max=s.h*(1+(B.au.fort+(B.rally||0))/100);a.hp=a.alive?Math.min(a.max,r*a.max):0;a.cr=s.cr;a.cdm=s.cdm;a.sp=s.sp}
function announceWave(){
  if(!B)return;
  const b=B.en.find(e=>e.boss);
  if(b){bossIntro(b);sfx('boss')}
  const sh=B.en.find(e=>e.shiny);
  if(sh)toast(`<span><b style="color:var(--gold)">A shiny ${esc(sh.name.replace('Shiny ',''))} appeared!</b> Shinies drop gems and a rare item.${typeof bxShinyNew==='function'&&bxShinyNew(sh)?' Defeat it for a new Bestiary stamp!':''}</span>`,'gold',4000);
}
// v5.3 Rally: each defeat in a row on the same campaign wave (Progress mode) gives the team +8% damage and HP
// for the next try, up to +40%. Session only (no save field); it ends when the wave is cleared or the battle restarts.
const RALLY_STEP=8,RALLY_MAX=40;
function rallyPct(){return S&&S.mode==='progress'&&fails>0?Math.min(RALLY_MAX,fails*RALLY_STEP):0}
function setRally(v){
  if(!B||B.wb||B.trial||B.dg||B.rift||B.ar||B.gt)return;
  v=v||0;if((B.rally||0)===v)return;B.rally=v;
  for(const a of B.al){const u=S.units.find(x=>x.id===a.uid);if(!u)continue;try{refreshAlly(a,u)}catch(e){logErr(e,'rally')}}
}
function onClear(){
  const st=B.st,w=B.w;track('waves',1);sess.waves++;fails=0;evWave(w);
  if(B.rally){setRally(0);S.st.rallyWins=(S.st.rallyWins||0)+1}
  let msg=`Wave ${w} cleared`,sub='';
  if(w===10){
    msg=`${STAGES[st-1].n} cleared`;
    if(st===10)S.st.kingKills++;
    if(S.mode==='progress'){
      if(st===10){
        const firstAsc=S.asc===S.maxAsc;if(firstAsc)S.maxAsc=S.asc+1;
        S.reach[S.asc]=10;S.mode='loop';S.wave=1;runs=1;
        B.phase='rest';B.rest=2;B.next='wave';save();renderStagebar();victoryModal(firstAsc);return;
      }
      S.stage=st+1;S.wave=1;S.reach[S.asc]=Math.max(reach(),S.stage);
      sub=`Next: Stage ${S.stage}, ${STAGES[S.stage-1].n}`;
    }else if(S.mode==='loop'){
      S.wave=1;runs++;const t=Math.min(15,threatOf(st)+1);S.threat[st]=t;
      sub=`Loop ${runs} done. Threat ${t}: enemies +${t*3} levels, better loot`;
    }
  }else if(S.mode!=='wave')S.wave=w+1;
  ftoast(msg,sub,sub?2400:1200);if(w===10)sfx('clear');
  B.phase='rest';B.rest=w===10?2.2:.9;B.next='wave';save();renderStagebar();
}
function onDefeat(){
  fails++;
  let sub='Your team regroups at full health.';
  if(S.mode==='loop'&&threatOf(B.st)>0){S.threat[B.st]--;sub=`Threat drops to ${S.threat[B.st]}.`}
  const rl=rallyPct();if(rl)sub+=` Rally: +${rl}% damage and HP for the next try.`;
  if(B.w===10&&!B.trial){try{const tm=B.units||teamUnits(),rc=recCamp(B.st,B.asc,B.threat,tm),hv=teamPow(tm);if(recState(hv,rc)!=='ok')sub+=` Recommended power for this boss: about ${fmt(rc)} (your team: ${fmt(hv)}).`}catch(e){logErr(e,'rec power')}}
  if(fails>=3)sub+=' Try levelling up, evolving, or looping an earlier stage.';
  ftoast('Defeated',sub,2600);sfx('lose');
  B.phase='rest';B.rest=2.4;B.next='retry';renderStagebar();
}
function nextWaveUI(){
  if(B&&B.gt){gtNext();return}
  const stChanged=B.st!==S.stage||B.asc!==S.asc;
  B.st=S.stage;B.w=S.wave;B.asc=S.asc;B.threat=threatOf(S.stage);B.mod=STAGES[S.stage-1].mod;
  if(B.next==='retry')setRally(rallyPct());else if(stChanged||S.mode!=='progress')setRally(0);
  nextWave(B,B.next==='retry');
  if(stChanged)$('#field').style.backgroundImage=`url("${sceneURI(STAGES[S.stage-1].key,true)}")`;
  renderStagebar();announceWave();
}
function renderStagebar(){
  if(B&&B.wb){$('#sbEy').textContent='World Boss · '+(WB_TRIES-wbState().used)+' tries left today';$('#sbName').textContent=B.wb.n;
    $('#sbChips').innerHTML=`${elChip(B.wb.el)}<span class="mchip">Weak to ${ELEM[weakTo(B.wb.el)].n}</span><span class="mute" style="font-size:12px">${esc(B.wb.tip)}</span><span class="mchip thr">Enrages over time</span>`;$('#pips').innerHTML='';
    $$('#modeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));$$('#speedSeg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===S.speed));return}
  dgButton();
  riftButton();
  arButton();
  petButton();
  gtButton();
  if(B&&B.gt){gtStagebar();$$('#modeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));$$('#speedSeg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===S.speed));return}
  if(B&&B.rift){const SG=STAGES[B.st-1],run=S.rift.run,k=B.rift.k;$('#sbEy').textContent=`Hollow Rift · tier ${run?run.t:'?'} · ${run?run.relics.length:0} relics`;$('#sbName').textContent=k==='b'?`${RIFT_ROOM[k].n} · the top of the rift`:`${RIFT_ROOM[k].n} · room ${B.rift.r+1} of ${RIFT_ROWS}`;
    $('#sbChips').innerHTML=`<span class="mchip el">${elIc(SG.el)}${ELEM[SG.el].n} · weak to ${elIc(weakTo(SG.el))}${ELEM[weakTo(SG.el)].n}</span><span class="mchip mod" title="${esc(MODS[SG.mod].tip)}">${esc(MODS[SG.mod].n)}</span><span class="mchip">Enemies Lv ${B.trialL}</span>${riftRecChip(B)}<button class="btn sm" id="rfMapBtn">Rift map</button><button class="btn sm" id="rfLeave">Leave</button>`;$('#pips').innerHTML='';
    $('#rfLeave').addEventListener('click',riftLeaveFight);$('#rfMapBtn').addEventListener('click',()=>openRift());
    $$('#modeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));$$('#speedSeg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===S.speed));return}
  if(B&&B.ar){const a=arState(),rk=arRank(a.pts),D=AR_DIFF[B.ar.d];$('#sbEy').textContent=`Arena · ${AR_TRIES-a.used} of ${AR_TRIES} fights left today`;$('#sbName').textContent=`vs ${B.ar.n}`;
    let gp='';try{gp=ptPill(arGhostPlate({s:B.ar.o,d:B.ar.d,h:B.ar.h||[]}).t,'arsbt')}catch(e){logErr(e,'arena plate')}
    $('#sbChips').innerHTML=`${gp}<span class="mchip" style="color:${D.c}">${D.n} opponent</span><span class="mchip" style="color:${AR_RANKS[rk].c}">${AR_RANKS[rk].n} · ${fmt(a.pts)} pts</span><span class="mute" style="font-size:12px">Ghost heroes use their role's skill every 8 seconds.</span><button class="btn sm" id="arLeave">Leave</button>`;$('#pips').innerHTML='';
    $('#arLeave').addEventListener('click',arLeave);
    $$('#modeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));$$('#speedSeg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===S.speed));return}
  if(B&&B.dg){const SG=STAGES[B.st-1],D=DG[B.dg.i];$('#sbEy').textContent=`Daily Dungeon · ${DG_TRIES-dgState().used} of ${DG_TRIES} tries left`;$('#sbName').textContent=`${D.n} · Tier ${B.dg.t}`;
    $('#sbChips').innerHTML=`<span class="mchip el">${elIc(D.el)}${ELEM[D.el].n} · weak to ${elIc(weakTo(D.el))}${ELEM[weakTo(D.el)].n}</span><span class="mchip mod" title="${esc(MODS[SG.mod].tip)}">${esc(MODS[SG.mod].n)}</span><span class="mchip">Enemies Lv ${B.trialL}</span><span class="mchip thr">Drops: ${esc(D.drop)}</span><button class="btn sm" id="dgLeave">Leave</button>`;$('#pips').innerHTML='';
    $('#dgLeave').addEventListener('click',dgLeave);
    $$('#modeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));$$('#speedSeg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===S.speed));return}
  if(B&&B.trial){const SG=STAGES[B.st-1];$('#sbEy').textContent=`Trial Tower · best ${S.trial.best}/${TRIAL_MAX}`;$('#sbName').textContent=`Floor ${B.trial}`+(B.trial%10===0?' · Boss':'');
    $('#sbChips').innerHTML=`<span class="mchip el">${elIc(SG.el)}${ELEM[SG.el].n} · weak to ${elIc(weakTo(SG.el))}${ELEM[weakTo(SG.el)].n}</span><span class="mchip mod" title="${esc(MODS[SG.mod].tip)}">${esc(MODS[SG.mod].n)}</span><span class="mute" style="font-size:12px">${esc(MODS[SG.mod].tip)}</span><span class="mchip">Enemies Lv ${B.trialL}</span>${recChip('Power',recTrial(B.trial,B.units||teamUnits()),B.units||teamUnits())}<button class="btn sm" id="trLeave">Leave</button>`;$('#pips').innerHTML='';
    $('#trLeave').addEventListener('click',()=>{if(!B||!B.trial)return;B=campB;campB=null;if(B){buildField();renderStagebar();renderTeamList()}else startBattle()});
    $$('#modeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));$$('#speedSeg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===S.speed));return}
  const st=B?B.st:S.stage,w=B?B.w:S.wave,SG=STAGES[st-1],th=threatOf(st),L=enemyLevel(st,w,S.asc,th);
  $('#sbEy').textContent=`Stage ${st} of 10`+(S.asc?` · Ascension ${S.asc}`:'')+(S.mode==='loop'&&runs?` · Loop ${runs}`:'');
  $('#sbName').textContent=SG.n;
  const M=MODS[SG.mod];
  $('#sbChips').innerHTML=`<span class="mchip el" title="Enemies here are ${ELEM[SG.el].n}. ${ELEM[weakTo(SG.el)].n} heroes deal +30% damage to them.">${elIc(SG.el)}${ELEM[SG.el].n} · weak to ${elIc(weakTo(SG.el))}${ELEM[weakTo(SG.el)].n}</span><span class="mchip mod" title="${esc(M.tip)}">${esc(M.n)}</span><span class="mute" style="font-size:12px">${esc(M.tip)}</span><span class="mchip">Enemies Lv ${L}</span>${th?`<span class="mchip thr" title="Each loop clear raises threat. A defeat lowers it.">Threat ${th}</span>`:''}${S.asc?`<span class="mchip asc">Ascension ${S.asc}</span>`:''}${S.maxAsc?`<span class="mchip asc" title="All heroes get +15% damage and HP for each Ascension you have unlocked.">Blessing +${Math.round(ascBless()*100)}%</span>`:''}${w>=9&&!(B&&B.trial)?recChip(w===10?'Boss':'Boss next',recCamp(st,S.asc,th,teamUnits()),teamUnits()):''}${B&&B.rally?`<span class="mchip rally" title="After a defeat your team rallies: +${RALLY_STEP}% damage and HP per defeat in a row on this wave, up to +${RALLY_MAX}%. Ends when the wave is cleared.">Rally +${B.rally}%</span>`:''}`;
  $('#pips').innerHTML=Array.from({length:10},(_,i)=>`<i class="${i+1<w?'done':i+1===w?'cur':''}"></i>`).join('');
  $$('#modeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));
  $$('#speedSeg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===S.speed));
}
function renderTeamList(){
  teamDirty=false;const el=$('#tlist');if(!el)return;
  const t=teamUnits();
  el.innerHTML=t.length?t.map(u=>{const c=CH[u.c],need=u.lv>=maxLv(u)?0:xpNeed(u.lv);return `<button class="trow r${c.r}" data-id="${u.id}"><img src="${heroURI(u.c,u.evo,1,0)}" alt=""><div style="min-width:0"><div class="n">${elIc(c.el)}${esc(uname(u))}${u.aw?` <span class="awm">${'★'.repeat(u.aw)}</span>`:''}</div><div class="s"><span>Lv ${u.lv}${u.lv>=maxLv(u)?' (max)':''}</span><span>${svgi('sword',12)} ${fmt(power(u))}</span></div><div class="prog g" style="height:5px;margin-top:3px"><i style="width:${need?Math.round(u.xp/need*100):100}%"></i></div></div></button>`}).join('')+`<div class="synrow">${synChips(t)}</div>`:'<p class="mute" style="font-size:12.5px">No heroes on your team.</p>';
  $$('#tlist [data-id]').forEach(b=>b.addEventListener('click',()=>openUnit(+b.dataset.id)));
}
function renderSess(){
  const m=Math.max(1/60,sess.t/60);
  $('#sessT').textContent=fmtT(sess.t);
  $('#sess').innerHTML=[['Kills',fmt(sess.kills)],['Waves',fmt(sess.waves)],['Gold / min',fmt(sess.gold/m)],['Gems / min',(sess.gems/m).toFixed(1)]].map(([k,v])=>`<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');
}
function victoryModal(firstAsc){
  const nextA=S.asc+1;
  openModal(`<div class="rt r8">Final boss defeated</div><h2 style="margin:4px 0 8px">The Hollow King falls</h2><p class="mute">The gate goes quiet for now. ${firstAsc?`<b style="color:var(--gold)">Ascension ${nextA}</b> is unlocked: every enemy gains 50 levels, and loot is 50% richer.`:''} Claim your achievement rewards in Quests.</p>
  <div class="acts">${S.maxAsc>=nextA?`<button class="btn gold" id="ascGo">Ascend to Ascension ${nextA}</button>`:''}<button class="btn" id="ascStay">Keep looping the Throne</button></div>`,'r8');
  const g=$('#ascGo');if(g)g.addEventListener('click',()=>{S.asc=nextA;S.reach[nextA]=S.reach[nextA]||1;S.stage=1;S.wave=1;S.mode='progress';runs=0;closeModal();save();startBattle()});
  $('#ascStay').addEventListener('click',()=>{closeModal();});
}
function openMap(asc){
  if(asc==null)asc=S.asc;
  const rch=reach(asc),tm=teamUnits(),tp=teamPow(tm);
  const ascSeg=S.maxAsc>0?`<div class="seg" style="margin-bottom:12px">${Array.from({length:S.maxAsc+1},(_,a)=>`<button data-asc="${a}" aria-pressed="${a===asc}">${a?'Ascension '+a:'Normal'}</button>`).join('')}</div>`:'';
  const tiles=STAGES.map((sg,i)=>{
    const n=i+1,locked=n>rch,cleared=n<rch||(n===10&&S.st.kingKills>0&&rch>=10),cur=S.stage===n&&S.asc===asc;
    const lo=enemyLevel(n,1,asc,threatOf(n)),hi=enemyLevel(n,10,asc,threatOf(n));
    return `<button class="stile${locked?' lock':''}${cur?' cur':''}" data-st="${n}" ${locked?'disabled':''} style="background-image:url(&quot;${sceneURI(sg.key,false)}&quot;)"><span class="st">${locked?'LOCKED':cur?'HERE':cleared?'CLEARED':'NEW'}</span><span class="rel" title="${esc(sg.relic)}">${ic('relic'+n,'s')}${have('relic'+n)}</span><div class="b"><div class="eyebrow" style="color:#c8ccf0">Stage ${n} · Lv ${lo}–${hi}${threatOf(n)?` · Threat ${threatOf(n)}`:''}</div><h4>${esc(sg.n)}</h4><div class="s">${esc(MODS[sg.mod].n)} · Boss: ${esc(sg.boss[0])}</div>${!locked&&tm.length?(()=>{const rc=recCamp(n,asc,threatOf(n),tm);return `<div class="s rec ${recState(tp,rc)}">Boss power ~${fmt(rc)} · team ${fmt(tp)}</div>`})():''}</div></button>`}).join('');
  openModal(`<div class="ph"><h2>Stages</h2><div class="tbtns"><button class="btn sm" id="mapBx" title="Every monster you have met, in 3D">${typeof bxMapLabel==='function'?bxMapLabel():'Bestiary'}</button><button class="btn sm" id="mClose">Close</button></div></div>${ascSeg}<p class="mute" style="font-size:12.5px;margin-bottom:12px">Pick a cleared stage to loop it as long as you like. Each loop raises threat, so enemies gain levels and drop better loot. Each boss drops its own relic for evolutions.</p><div class="mapgrid">${tiles}</div>`,null,'wide');
  $('#mClose').addEventListener('click',closeModal);
  $('#mapBx').addEventListener('click',()=>{try{openBestiary()}catch(e){logErr(e,'open bestiary')}});
  $$('#sheet [data-asc]').forEach(b=>b.addEventListener('click',()=>openMap(+b.dataset.asc)));
  $$('#sheet [data-st]').forEach(b=>b.addEventListener('click',()=>{
    const n=+b.dataset.st;S.asc=asc;S.stage=n;S.wave=1;S.mode=n<rch||(n===10&&S.st.kingKills>0)?'loop':'progress';runs=0;fails=0;closeModal();save();startBattle();
    toast(`${S.mode==='loop'?'Looping':'Fighting'} <b>${esc(STAGES[n-1].n)}</b>`,'good');
  }));
}
$('#mapBtn').addEventListener('click',()=>{if(gtBlock())return;if(B&&B.ar)return toast('Finish or leave the Arena fight first.','bad');if(B&&B.wb)return toast('Finish the World Boss fight first.','bad');if(B&&B.trial)return toast('Finish or leave the Trial Tower fight first.','bad');if(B&&B.dg)return toast('Finish or leave the dungeon first.','bad');if(B&&B.rift)return toast('Finish or leave the Rift fight first.','bad');openMap()});
$('#teamBtn').addEventListener('click',()=>showTab('heroes',{view:'roster'}));
$('#teamPreB').addEventListener('click',()=>openPresets());$('#teamTrB').addEventListener('click',()=>openTrain());
$$('#modeSeg button').forEach(b=>b.addEventListener('click',()=>{
  const m=b.dataset.m;
  if(m==='progress'&&S.stage<reach()&&S.wave===1){}
  S.mode=m;runs=0;save();renderStagebar();
  toast(m==='progress'?'Advance: clear waves and move on':m==='loop'?'Loop: replay this stage, threat rises each clear':'Farm wave: repeat this wave','good',2200);
}));
$$('#speedSeg button').forEach(b=>b.addEventListener('click',()=>{S.speed=+b.dataset.s;save();renderStagebar()}));

/* ===================== WORLD BOSS ===================== */
let campB=null;
function wbState(){const t=today(),w=wbWeek();if(S.wb.day!==t){S.wb.day=t;S.wb.used=0;mark()}if(S.wb.week!==w){S.wb.week=w;S.wb.best=0;mark()}return S.wb}
function openWB(){
  const W=wbBoss(),st=wbState(),left=WB_TRIES-st.used,team=teamUnits(),k=wbTier(st.best),resetAt=((wbWeek()+1)*7-3)*864e5;
  const ladder=WB_TIERS.map((t,i)=>`<div class="wbt${st.best>=t?' got':''}"><b>Tier ${i+1}</b><span class="num">${fmt(t)}</span><span class="rw">${rwHTML(wbReward(i+1))}</span></div>`).join('');
  openModal(`<div class="wbhead"><div class="wbart"><img src="${monsterURI(W.kind,W.hue,2,0,0,1)}" alt=""></div><div style="min-width:0"><div class="eyebrow" style="color:var(--gold)">World Boss · this week</div><h2 style="margin:2px 0 6px">${esc(W.n)}</h2><div style="display:flex;gap:6px;flex-wrap:wrap">${elChip(W.el)}<span class="mchip">Weak to ${elIc(weakTo(W.el))}${ELEM[weakTo(W.el)].n}</span></div><p class="mute" style="margin-top:6px;font-size:13px">${esc(W.tip)}</p></div></div>
   <div class="stats4" style="margin:12px 0"><div class="stat"><div class="v">${left}/${WB_TRIES}</div><div class="k">Tries today</div></div><div class="stat"><div class="v">${fmt(st.best)}</div><div class="k">Best this week</div></div><div class="stat"><div class="v">${k}</div><div class="k">Best tier</div></div><div class="stat"><div class="v" style="font-size:15px">${(()=>{const t=(resetAt-Date.now())/1000;return t>=86400?`${Math.floor(t/86400)}d ${Math.floor(t%86400/3600)}h`:fmtT(t)})()}</div><div class="k">New boss in</div></div></div>
   <p class="mute" style="font-size:12.5px">Your team gets ${WB_TIME} seconds. The boss never dies: every health bar you break makes it stronger, and it enrages as time passes. Rewards depend on the damage of that run. A try is used when the fight starts, and tries reset each day.</p>
   <div class="ph" style="margin-top:10px"><h3>Reward tiers</h3><span class="mute" style="font-size:12px">Each run pays the highest tier it reaches</span></div><div class="wbladder">${ladder}</div>
   <div class="acts"><button class="btn gold" id="wbGo" ${left>0&&team.length?'':'disabled'}>${team.length?`Fight (${left} left today)`:'Add heroes to your team first'}</button><button class="btn" id="mClose">Close</button></div>`,'r5','wide');
  $('#mClose').addEventListener('click',closeModal);$('#wbGo').addEventListener('click',startWB);
}
function startWB(){
  const team=teamUnits();if(!team.length||dgBusy())return;const st=wbState();if(st.used>=WB_TRIES)return;
  st.used++;track('wbRuns',1);save();closeModal();if(tab!=='battle')showTab('battle');
  campB=B;B=newWB(team);B._k={n:0,elite:0,shiny:0,boss:0};buildField();renderStagebar();renderTeamList();sfx('boss');bossIntro(B.en[0]);
}
function wbEnd(quiet){
  if(!B||!B.wb)return;
  const dmg=Math.floor(B.wbDmg),k=wbTier(dmg),rw=wbReward(k),st=wbState(),pb=dmg>st.best,W=B.wb,bars=(B.en[0]&&B.en[0].bar)||1,early=B.t<WB_TIME-.05;
  if(pb)st.best=dmg;S.st.wbBest=Math.max(S.st.wbBest||0,dmg);grant(rw);if(evAdd(25))feedAdd('flake',25);badgeDirty=true;const wg=wbGear(k);
  B=campB;campB=null;
  if(!quiet){if(B){buildField();renderStagebar();renderTeamList()}else startBattle()}
  save();sfx(k>=1?'win':'lose');
  const html=`<div class="eyebrow" style="color:var(--gold)">World Boss · ${esc(W.n)}</div><h2 style="margin:4px 0 6px">${fmt(dmg)} damage</h2><p class="mute">${early?'Your team fell before time ran out.':'Time is up.'} You broke ${bars-1} health bar${bars===2?'':'s'} and reached <b style="color:var(--gold)">tier ${k}</b>.${pb?' New best this week!':''}</p><div class="ph" style="margin-top:10px"><h3>Rewards</h3></div><p style="display:flex;flex-wrap:wrap;gap:10px">${Object.keys(rw).length&&k?rwHTML(rw):'<span class="mute">Reach tier 1 (1,000 damage) to earn rewards.</span>'}</p>${wg.length?`<div class="glist">${wg.map(g=>g.salvaged?`<p class="mute" style="font-size:12.5px">Your gear bag was full, so a ${GEAR_RAR[g.r].n} ${GEAR_SLOTS[g.s].n.toLowerCase()} was sold for ${fmt(g.gold)} gold.</p>`:gearCard(g)).join('')}</div>`:k>=1?'<p class="mute" style="font-size:12px">Reach tier 2 for a piece of gear.</p>':''}<div class="acts"><button class="btn gold" id="wbOk">Continue</button><button class="btn" id="wbAgain" ${WB_TRIES-st.used>0?'':'disabled'}>Fight again (${WB_TRIES-st.used} left)</button></div>`;
  if(quiet||!$('#modal').hidden||tab!=='battle'){toast(`World Boss: ${fmt(dmg)} damage, tier ${k}. Rewards added.`,'gold',4200);return}
  openModal(html,'r5');$('#wbOk').addEventListener('click',closeModal);$('#wbAgain').addEventListener('click',()=>{closeModal();startWB()});
}
$('#wbBtn').addEventListener('click',()=>{if(gtBlock())return;if(B&&B.ar)return toast('Finish or leave the Arena fight first.','bad');if(B&&B.wb)return toast('A World Boss fight is already running.','bad');if(B&&B.trial)return toast('Finish or leave the Trial Tower fight first.','bad');if(B&&B.dg)return toast('Finish or leave the dungeon first.','bad');if(B&&B.rift)return toast('Finish or leave the Rift fight first.','bad');openWB()});

/* ===================== TRIAL TOWER ===================== */
function trialPreview(f){
  const si=trialStage(f),S_=STAGES[si],boss=f%10===0;
  return `<div class="trprev" style="background-image:url(&quot;${sceneURI(S_.key,false)}&quot;)"><div class="trmons">${boss?`<img src="${monsterURI(S_.boss[1],S_.hue,1,0,0,0)}" alt="" class="big"><img src="${monsterURI(S_.en[0][1],S_.hue+14,0,1,0,0)}" alt="">`:Array.from({length:3+(f%5===0?1:0)},(_,i)=>`<img src="${monsterURI(S_.en[(i+f)%3][1],S_.hue+i*14,0,i===3,0,0)}" alt="">`).join('')}</div></div>
   <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${elChip(S_.el)}<span class="mchip">Weak to ${elIc(weakTo(S_.el))}${ELEM[weakTo(S_.el)].n}</span><span class="mchip mod" title="${esc(MODS[S_.mod].tip)}">${esc(MODS[S_.mod].n)}</span><span class="mchip">Enemies Lv ${trialL(f)}</span>${boss?`<span class="mchip thr">Boss: ${esc(S_.boss[0])}</span>`:''}</div>
   <p class="mute" style="font-size:12.5px;margin-top:6px">${esc(MODS[S_.mod].tip)}${boss?' '+esc(MECH[S_.boss[2]]):''}</p>`;
}
function openTrial(){
  const t=S.trial,f=t.floor,done=t.best>=TRIAL_MAX,team=teamUnits(),rw=trialReward(f);
  const ms=[];for(let x=f;x<=TRIAL_MAX&&ms.length<4;x++)if(x%5===0)ms.push(x);
  openModal(`<div class="ph"><div><div class="eyebrow" style="color:var(--gold)">Trial Tower</div><h2 style="margin:2px 0">${done?'Summit reached':'Floor '+f}</h2></div><span class="mute num">Best ${t.best}/${TRIAL_MAX}</span></div>
   ${done?'<p class="mute">You have cleared every floor. Legendary.</p>':trialPreview(f)+(team.length?recLine(recTrial(f,team),team):'')+`<div class="ph" style="margin-top:10px"><h3>First clear reward</h3></div><p style="display:flex;flex-wrap:wrap;gap:10px">${rwHTML(rw)}</p>
   <p class="mute" style="font-size:12px;margin-top:6px">Every floor pays once. Floors ending in 5 add Awakening Shards and dice, and every 10th floor is a boss with a ticket, a Trait Orb and 2 shards. Coming up: ${ms.map(x=>`floor ${x}${x%10===0?` (boss: ${esc(STAGES[trialStage(x)].boss[0])})`:''}`).join(', ')}.</p>`}
   <label class="q" style="cursor:pointer;margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px"><div><div class="t">Auto-climb</div><div class="rw mute" style="font-size:12px">Go straight to the next floor after a win</div></div><input type="checkbox" id="trAuto" ${t.auto?'checked':''}></label>
   <div class="acts">${done?'':`<button class="btn gold" id="trGo" ${team.length?'':'disabled'}>${team.length?`Challenge floor ${f}`:'Add heroes to your team first'}</button>`}<button class="btn" id="mClose">Close</button></div>`,'r6','wide');
  $('#mClose').addEventListener('click',closeModal);$('#trAuto').addEventListener('change',e=>{S.trial.auto=e.target.checked;save()});
  const g=$('#trGo');if(g)g.addEventListener('click',()=>startTrial(false));
}
function startTrial(auto){
  const team=teamUnits(),f=S.trial.floor;if(!team.length||S.trial.best>=TRIAL_MAX)return;
  if(B&&(B.wb||B.dg||B.rift||B.ar||B.gt))return;if(!auto){closeModal();if(tab!=='battle')showTab('battle')}
  if(!(B&&B.trial))campB=B;
  B=newTrial(team,f);B._k={n:0,elite:0,shiny:0,boss:0};buildField();renderStagebar();renderTeamList();
  if(f%10===0){sfx('boss');bossIntro(B.en[0])}else ftoast('Trial Tower',`Floor ${f}`,1400);
}
function trialEnd(won){
  const f=B.trial;
  if(won){
    const first=f>=S.trial.floor&&f>S.trial.best,rw=trialReward(f);
    let tg=null;
    if(first){grant(rw);{const fl=evAdd(10);if(fl)feedAdd('flake',fl)}S.trial.best=f;S.trial.floor=Math.min(TRIAL_MAX,f+1);S.st.trialBest=Math.max(S.st.trialBest||0,f);badgeDirty=true;
      try{tg=trialGear(f)}catch(e){logErr(e,'trial gear')}}
    const tgH=tg?(tg.salvaged?` <span style="display:inline-flex;align-items:center;gap:3px">${gearIc(tg.g,'s')} sold +${fmt(tg.gold)} gold</span>`:` <span style="display:inline-flex;align-items:center;gap:3px">${gearIc(tg,'s')} ${esc(gearName(tg))}</span>`):'';
    save();sfx('win');
    if(S.trial.auto&&S.trial.best<TRIAL_MAX){toast(`Floor ${f} cleared ${first?rwHTML(rw)+tgH:''}`,'gold',2600);B.phase='hold';setTimeout(()=>{if(B&&B.trial===f)startTrial(true)},900);return}
    B=campB;campB=null;if(B){buildField();renderStagebar();renderTeamList()}else startBattle();
    if(!$('#modal').hidden||tab!=='battle'){toast(`Trial Tower floor ${f} cleared ${first?rwHTML(rw)+tgH:''}`,'gold',3200);return}
    openModal(`<div class="eyebrow" style="color:var(--gold)">Trial Tower</div><h2 style="margin:4px 0 6px">Floor ${f} cleared</h2>${first?`<p class="mute">First clear reward:</p><p style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px">${rwHTML(rw)}</p>${tg?(tg.salvaged?`<p class="mute" style="font-size:13px">Gear dropped, but your bag was full or auto-sell took it: +${fmt(tg.gold)} gold.</p>`:`<div style="margin-top:8px">${gearCard(tg)}</div>`):''}`:''}<div class="acts">${S.trial.best<TRIAL_MAX?`<button class="btn gold" id="trNext">Floor ${S.trial.floor}</button>`:''}<button class="btn" id="trBack">Back to the campaign</button></div>`,'r6');
    const n=$('#trNext');if(n)n.addEventListener('click',()=>startTrial(false));$('#trBack').addEventListener('click',closeModal);
  }else{
    sfx('lose');B=campB;campB=null;if(B){buildField();renderStagebar();renderTeamList()}else startBattle();
    if(!$('#modal').hidden||tab!=='battle'){toast(`Defeated on Trial Tower floor ${f}`,'bad');return}
    openModal(`<div class="eyebrow" style="color:var(--bad)">Trial Tower</div><h2 style="margin:4px 0 6px">Defeated on floor ${f}</h2><p class="mute">Try a team with the right element (these enemies are ${ELEM[STAGES[trialStage(f)].el].n}, weak to ${ELEM[weakTo(STAGES[trialStage(f)].el)].n}), level up, awaken or evolve your heroes, then come back. There is no limit on tries.</p><div class="acts"><button class="btn gold" id="trRetry">Try again</button><button class="btn" id="trBack">Back to the campaign</button></div>`);
    $('#trRetry').addEventListener('click',()=>startTrial(false));$('#trBack').addEventListener('click',closeModal);
  }
}
$('#trBtn').addEventListener('click',()=>{if(gtBlock())return;if(B&&B.ar)return toast('Finish or leave the Arena fight first.','bad');if(B&&B.wb)return toast('Finish the World Boss fight first.','bad');if(B&&B.dg)return toast('Finish or leave the dungeon first.','bad');if(B&&B.rift)return toast('Finish or leave the Rift fight first.','bad');openTrial()});
$('#dgBtn').addEventListener('click',()=>{if(gtBlock())return;if(B&&B.ar)return toast('Finish or leave the Arena fight first.','bad');if(B&&B.rift)return toast('Finish or leave the Rift fight first.','bad');if(B&&B.wb)return toast('Finish the World Boss fight first.','bad');if(B&&B.trial)return toast('Finish or leave the Trial Tower fight first.','bad');openDungeon()});
$('#ptBtn').addEventListener('click',()=>openPets());
$('#gtBtn').addEventListener('click',()=>{if(B&&B.gt)return toast('A Gauntlet run is going. Keep fighting, or press Leave.','bad');if(B&&(B.wb||B.trial||B.dg||B.rift||B.ar))return toast('Finish or leave the fight you are in first.','bad');openGauntlet()});
$('#b3Btn').addEventListener('click',()=>{setB3d(!S.set.b3d);if(S.set.b3d)toast(b3Fail?'3D is not available on this device':'Battle in 3D. Tap 3D again for the 2D view.','info')});
$('#arBtn').addEventListener('click',()=>{if(gtBlock())return;if(B&&B.ar)return toast('An Arena fight is running. Win it, or press Leave.','bad');if(B&&B.wb)return toast('Finish the World Boss fight first.','bad');if(B&&B.trial)return toast('Finish or leave the Trial Tower fight first.','bad');if(B&&B.dg)return toast('Finish or leave the dungeon first.','bad');if(B&&B.rift)return toast('Finish or leave the Rift fight first.','bad');openArena()});
$('#rfBtn').addEventListener('click',()=>{if(gtBlock())return;if(B&&B.ar)return toast('Finish or leave the Arena fight first.','bad');if(B&&B.wb)return toast('Finish the World Boss fight first.','bad');if(B&&B.trial)return toast('Finish or leave the Trial Tower fight first.','bad');if(B&&B.dg)return toast('Finish or leave the dungeon first.','bad');if(B&&B.rift)return toast('A Rift fight is running. Win it, or press Leave.','bad');openRift()});

/* ===================== SUMMON ===================== */
const COST1=100,COST10=900;
// v2.9.1 bulk summons: x50 and x100 cost the same per hero as x10
const summonCost=n=>n===1?COST1:Math.round(n/10)*COST10;
let summonAt=0;
let summoning=false,autoOn=false,autoNext=0;
function featured(){const blk=Math.floor(Date.now()/(4*3600e3)),R=seeded(blk*31+7),L=byRarity(4),M=byRarity(5);return {4:L[Math.floor(R()*L.length)],5:M[Math.floor(R()*M.length)],ends:(blk+1)*4*3600e3}}
function spotlight(){const blk=Math.floor(Date.now()/864e5);return {el:EKEYS[(blk*5+2)%6],ends:(blk+1)*864e5}}
// v4.3 New Heroes banner: rarity -> the batch heroes of that rarity (normal summon heroes only)
function newPool(){return NEW_BATCH.ids.filter(i=>CH[i]&&!CH[i].td&&!CH[i].ev)}
function newFeat(){const f={};for(const i of newPool())(f[CH[i].r]=f[CH[i].r]||[]).push(i);return f}
function newBanHTML(){const ids=newPool(),got=ids.filter(i=>S.seen[i]).length,rs=[...new Set(ids.map(i=>CH[i].r))].sort((a,b)=>a-b),top=ids.slice().sort((a,b)=>CH[b].r-CH[a].r||a-b);
  const arts=[top[1],top[0],top[2]].filter(x=>x!=null);
  return `<div class="arts">${arts.map(i=>`<img src="${heroURI(i,0,0,1)}" alt="">`).join('')}</div><span class="timer num newct">${got} / ${ids.length} found</span><div class="cap"><div class="eyebrow" style="color:#9aff6a">&#10022; New Heroes banner</div><h2>${esc(NEW_BATCH.n)}</h2><p>The ${ids.length} newest heroes. When you pull a ${rs.map(r=>RAR[r].n).join(', ').replace(/, ([^,]*)$/,' or $1')}, there is a 50% chance it is one of them. Rarity odds and pity stay the same.</p><div class="newrow">${ids.map(i=>{const c=CH[i],sn=!!S.seen[i];return `<button class="newh r${c.r}${sn?'':' lockd'}" data-nh="${i}" aria-label="${sn?esc(c.n):'Undiscovered '+RAR[c.r].n+' hero'}"><img src="${heroURI(i,0,1,0)}" alt=""><span>${sn?esc(short(c.n)):'???'}</span><i>${RAR[c.r].n}</i></button>`}).join('')}</div></div>`}
function spotPick(u,el){if(!el)return u;const pool=byRarity(CH[u.c].r).filter(i=>CH[i].el===el);if(pool.length&&Math.random()<.6)u.c=pool[Math.floor(Math.random()*pool.length)];return u}
function renderSummon(){
  if(S.banner==='win'&&!winterOn())S.banner='std';
  const f=featured(),fb=S.banner==='feat',sp=spotlight(),eb=S.banner==='el',wo=winterOn(),wb=S.banner==='win',nb=S.banner==='new';
  $('#bantabs').classList.toggle('four',!wo);$('#bantabs').classList.toggle('five',wo);$('#banner').classList.toggle('newban',nb);
  $('#bantabs').innerHTML=`<button class="bantab" data-b="std" aria-pressed="${!fb&&!eb&&!wb}"><b>Standard</b><span>Every hero, every rarity</span></button><button class="bantab" data-b="feat" aria-pressed="${fb}"><b>Rate Up</b><span>${esc(short(CH[f[4]].n))} & ${esc(short(CH[f[5]].n))}</span></button><button class="bantab" data-b="el" aria-pressed="${eb}"><b>Spotlight</b><span>${elIc(sp.el)}${ELEM[sp.el].n} heroes, today</span></button><button class="bantab newtab" data-b="new" aria-pressed="${nb}"><b>New Heroes</b><span>${esc(NEW_BATCH.n)}</span></button>${wo?`<button class="bantab wintab" data-b="win" aria-pressed="${wb}"><b>${ic('flake','s')} Winter</b><span>Holly & Borealis</span></button>`:''}`;
  if(wb){$$('#bantabs [data-b]').forEach(b=>b.addEventListener('click',()=>{S.banner=b.dataset.b;save();renderSummon()}));
    $('#banner').innerHTML=`<div class="arts">${[WIN_HOLLY,WIN_BOREALIS].map(i=>`<img src="${heroURI(i,0,0,1)}" alt="">`).join('')}</div><span class="timer num" id="banT"></span><div class="cap"><div class="eyebrow" style="color:#bfe8ff">${ic('flake','s')} Winter Festival banner</div><h2>${esc(short(CH[WIN_BOREALIS].n))} & ${esc(short(CH[WIN_HOLLY].n))}</h2><p>Two limited winter heroes. When you pull a Mythic, there is a 50% chance it is Borealis, and a Legendary has a 50% chance to be Holly Frostbell. Rarity odds and pity stay the same. Only until 6 January.</p></div>`;
    renderSummonNums();
    const opts=RAR.map((r,i)=>`<option value="${i}">${r.n} or better</option>`).slice(3).join('');$('#autoStop').innerHTML=opts;$('#autoStop').value=S.set.autoStop;
    $('#autoSell').innerHTML=`<option value="-1">Off</option>`+RAR.slice(0,4).map((r,i)=>`<option value="${i}">${i?r.n+' and below':'Common only'}</option>`).join('');$('#autoSell').value=S.set.autoSell;
    if(!$('#results').firstChild)$('#results').innerHTML=`<div class="empty"><h3>Ready to summon</h3><p>Tap Summon x1 or x10.</p></div>`;
    return;
  }
  if(nb){$$('#bantabs [data-b]').forEach(b=>b.addEventListener('click',()=>{S.banner=b.dataset.b;save();renderSummon()}));
    $('#banner').innerHTML=newBanHTML();
    $$('#banner [data-nh]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.nh;if(S.seen[i])openInfo(i);else toast(`Pull a ${RAR[CH[i].r].n} on this banner for a 50% chance at a new hero.`,'gold')}));
    renderSummonNums();
    const opts=RAR.map((r,i)=>`<option value="${i}">${r.n} or better</option>`).slice(3).join('');$('#autoStop').innerHTML=opts;$('#autoStop').value=S.set.autoStop;
    $('#autoSell').innerHTML=`<option value="-1">Off</option>`+RAR.slice(0,4).map((r,i)=>`<option value="${i}">${i?r.n+' and below':'Common only'}</option>`).join('');$('#autoSell').value=S.set.autoSell;
    if(!$('#results').firstChild)$('#results').innerHTML=`<div class="empty"><h3>Ready to summon</h3><p>Tap Summon x1 or x10. Mythic and rarer pulls have a 50% chance to be one of the new heroes.</p></div>`;
    return;
  }
  if(eb){const tops=CH.filter(c=>!c.td&&!c.ev&&c.el===sp.el).sort((a,b)=>b.r-a.r).slice(0,3).map(c=>c.id),cnt=CH.filter(c=>!c.td&&!c.ev&&c.el===sp.el).length;
    $$('#bantabs [data-b]').forEach(b=>b.addEventListener('click',()=>{S.banner=b.dataset.b;save();renderSummon()}));
    $('#banner').innerHTML=`<div class="arts">${[tops[1],tops[0],tops[2]].filter(x=>x!=null).map(i=>`<img src="${heroURI(i,0,0,1)}" alt="">`).join('')}</div><span class="timer num" id="banT"></span><div class="cap"><div class="eyebrow" style="color:${ELEM[sp.el].c}">${elIc(sp.el)} Element Spotlight</div><h2>${ELEM[sp.el].n} heroes</h2><p>${cnt} ${ELEM[sp.el].n} heroes. When the rarity you roll has one, each pull has a 60% chance to be a ${ELEM[sp.el].n} hero. Rarity odds and pity stay the same. A new element every day.</p></div>`;
    renderSummonNums();
    const opts=RAR.map((r,i)=>`<option value="${i}">${r.n} or better</option>`).slice(3).join('');$('#autoStop').innerHTML=opts;$('#autoStop').value=S.set.autoStop;
    $('#autoSell').innerHTML=`<option value="-1">Off</option>`+RAR.slice(0,4).map((r,i)=>`<option value="${i}">${i?r.n+' and below':'Common only'}</option>`).join('');$('#autoSell').value=S.set.autoSell;
    if(!$('#results').firstChild)$('#results').innerHTML=`<div class="empty"><h3>Ready to summon</h3><p>Tap Summon x1 or x10.</p></div>`;
    return;
  }
  $$('#bantabs [data-b]').forEach(b=>b.addEventListener('click',()=>{S.banner=b.dataset.b;save();renderSummon()}));
  const arts=fb?[f[4],f[5]]:[CH.findIndex(c=>c.r===6),CH.findIndex(c=>c.r===8),CH.findIndex(c=>c.r===5)];
  $('#banner').innerHTML=`<div class="arts">${arts.map(i=>`<img src="${heroURI(i,0,0,1)}" alt="">`).join('')}</div>${fb?`<span class="timer num" id="banT"></span>`:''}<div class="cap"><div class="eyebrow" style="color:var(--gold)">${fb?'Rate Up banner':'Standard banner'}</div><h2>${fb?esc(short(CH[f[5]].n))+' & '+esc(short(CH[f[4]].n)):'Hollowgate Summon'}</h2><p>${fb?'When you pull a Legendary or a Mythic, there is a 50% chance it is the featured hero.':`${CH.filter(c=>!c.td).length} heroes across ${RAR.length} rarities, from Common to ${RAR[RAR.length-1].n}. Every summon rolls five stats, a trait, and sometimes a mutation.`}</p></div>`;
  renderSummonNums();
  const opts=RAR.map((r,i)=>`<option value="${i}">${r.n} or better</option>`).slice(3).join('');
  $('#autoStop').innerHTML=opts;$('#autoStop').value=S.set.autoStop;
  $('#autoSell').innerHTML=`<option value="-1">Off</option>`+RAR.slice(0,4).map((r,i)=>`<option value="${i}">${i?r.n+' and below':'Common only'}</option>`).join('');
  $('#autoSell').value=S.set.autoSell;
  if(!$('#results').firstChild)$('#results').innerHTML=`<div class="empty"><h3>Ready to summon</h3><p>Tap Summon x1 or x10. Cards flip on their own, or tap one to flip it. Legendary and rarer pulls get a cutscene.</p></div>`;
}
function renderSummonNums(){
  const L=luck();
  $('#luckV').textContent='x'+L.toFixed(2);
  const src=[];if(S.charm)src.push(`Charms +${S.charm*5}%`);if(idxMiles())src.push(`Index +${idxMiles()*10}%`);if(boostOn('luck'))src.push('Luck Potion x2');
  $('#luckSrc').textContent=src.join(' · ')||'Raise it with Lucky Charms, Index milestones and Luck Potions';
  $('#pityTxt').textContent=`${S.pity} / 90`;$('#pityBar').style.width=Math.min(100,S.pity/90*100)+'%';
  $('#c1').innerHTML=`${ic('gems','s')}${COST1}`;$('#c10').innerHTML=`${ic('gems','s')}${COST10}`;
  $('#sum1').disabled=S.gems<COST1||summoning;$('#sum10').disabled=S.gems<COST10||summoning;
  for(const n of [50,100]){const c=$('#c'+n),b=$('#sum'+n);if(c)c.innerHTML=`${ic('gems','s')}${fmt(summonCost(n))}`;if(b)b.disabled=S.gems<summonCost(n)||summoning}
  const t=have('ticket');
  $('#tickrow').innerHTML=`<button class="btn sm" id="tk1" ${t<1||summoning?'disabled':''}>${ic('ticket','s')} Use 1 ticket</button><button class="btn sm" id="tk10" ${t<10||summoning?'disabled':''}>${ic('ticket','s')} Use 10 tickets</button><span class="mute" style="font-size:12px;align-self:center">You have ${t}</span>`;
  $('#tk1').addEventListener('click',()=>summon(1,{ticket:1}));$('#tk10').addEventListener('click',()=>summon(10,{ticket:1}));
  $('#autoBtn').textContent=autoOn?'Stop':'Start';$('#autoBtn').classList.toggle('on',autoOn);
  const w=rarityWeights(L,0,0),tot=w.reduce((a,b)=>a+b,0);
  $('#rates').innerHTML=RAR.map((r,i)=>{const p=w[i]/tot;return `<div class="r${i}"><i></i><span class="${i===8?'rainbow':''}">${r.n}</span><span class="p">${p>=.01?(p*100).toFixed(2):(p*100).toFixed(3)}%</span><span class="o">1 in ${fmt(Math.round(1/p))}</span></div>`}).join('')+`<p class="mute" style="font-size:11.5px;margin-top:6px">Luck multiplies Epic and rarer odds. A x10 always includes a Rare or better. Mutation chance: ${(MUT_CHANCE*Math.sqrt(L)*100).toFixed(1)}%. Monarch trait: 1 in 10,000.</p>`;
  const bt=$('#banT');if(bt)bt.textContent=S.banner==='win'?'Ends in '+fmtDays((winterEnds()-Date.now())/1000):'Rotates in '+fmtT(((S.banner==='el'?spotlight():featured()).ends-Date.now())/1000);
}
$('#sum1').addEventListener('click',()=>summon(1));
$('#sum10').addEventListener('click',()=>summon(10));
$('#sum50').addEventListener('click',()=>summon(50));
$('#sum100').addEventListener('click',()=>summon(100));
$('#autoBtn').addEventListener('click',()=>{autoOn?stopAuto():startAuto()});
$('#autoStop').addEventListener('change',e=>{S.set.autoStop=+e.target.value;save()});
$('#autoSell').addEventListener('change',e=>{S.set.autoSell=+e.target.value;save()});
function startAuto(){if(S.gems<COST10){toast('You need 900 gems for an auto x10.','bad');return}autoOn=true;autoNext=0;renderSummonNums();toast('Auto summon started','good')}
function stopAuto(msg){if(!autoOn)return;autoOn=false;if(tab==='summon')renderSummonNums();if(msg)toast(msg,'gold',4200)}
function autoTick(now){if(!autoOn||summoning||now<autoNext||!$('#cut').hidden)return;autoNext=now+1100;if(S.gems<COST10){stopAuto('Auto summon stopped: out of gems.');return}summon(10,{auto:1})}
async function summon(n,o){
  o=o||{};if(summoning)return;
  const cost=summonCost(n);
  if(o.ticket){if(have('ticket')<n){toast('Not enough tickets.','bad');return}}
  else if(S.gems<cost){toast('Not enough gems. Battles, quests and the daily login all give gems.','bad');stopAuto();return}
  const space=S.storage-S.units.length;
  if(space<n&&S.set.autoSell<0){stopAuto();openStorage(true);return}
  summoning=true;summonAt=Date.now();
  const release=()=>{summoning=false;try{renderSummonNums()}catch(e){}};
  let wait=null;
  try{wait=summonRun(n,o,cost,space)}catch(e){logErr(e,'summon x'+n)}
  if(wait){try{await wait}catch(e){logErr(e,'summon x'+n)}}
  release();
}
// returns a promise only when a cutscene plays, so a summon without one finishes in the same moment (as before v2.9.1)
function summonRun(n,o,cost,space){
  if(o.ticket)S.items.ticket-=n;else S.gems-=cost;
  const L=luck(),feat=S.banner==='feat'?featured():S.banner==='win'&&winterOn()?{4:WIN_HOLLY,5:WIN_BOREALIS}:S.banner==='new'?newFeat():null,spEl=S.banner==='el'?spotlight().el:null,res=[];
  for(let i=0;i<n;i++){const u=spotPick(rollUnit(S.uid++,L,S.pity,0,feat),spEl);S.pity=CH[u.c].r>=4?0:S.pity+1;res.push(u)}
  // every block of 10 has at least one Rare or better (x10, x50 and x100 alike)
  for(let b=0;b+10<=n;b+=10)if(!res.slice(b,b+10).some(u=>CH[u.c].r>=2))res[b+9]=spotPick(rollUnit(res[b+9].id,L,0,2,feat),spEl);
  track('summons',n);
  const news=[];let idxGems=0;
  for(const u of res){const nw=!S.seen[u.c];news.push(nw);if(nw){S.seen[u.c]=1;idxGems+=RAR[CH[u.c].r].idx}}
  const best=Math.max(...res.map(u=>CH[u.c].r));S.st.best=Math.max(S.st.best,best);
  const mons=res.filter(u=>u.t==='monarch');if(mons.length)S.st.monarch+=mons.length;
  const sold=new Set();let soldG=0,soldGem=0;
  const sellOk=u=>!u.m&&u.t!=='monarch'&&TRM[u.t].t<4;
  if(S.set.autoSell>=0)for(const u of res)if(CH[u.c].r<=S.set.autoSell&&sellOk(u)){sold.add(u.id)}
  let keep=res.filter(u=>!sold.has(u.id));
  if(keep.length>space){const extra=keep.slice().sort((a,b)=>CH[a.c].r-CH[b.c].r).slice(0,keep.length-Math.max(0,space));for(const u of extra)sold.add(u.id);keep=res.filter(u=>!sold.has(u.id))}
  for(const u of res)if(sold.has(u.id)){const v=sellVal(u);soldG+=v.gold;soldGem+=v.gems}
  S.units.push(...keep);
  let teamChanged=false;for(const u of keep){if(S.team.length<4){S.team.push(u.id);teamChanged=true}}
  if(sold.size){S.gold+=soldG;S.gems+=soldGem;track('sold',sold.size)}
  if(idxGems)S.gems+=idxGems;
  save();
  if(teamChanged)startBattle();
  lastPull=res;if(best>=8)CG.happy();
  renderResults(res,news,sold,{auto:o.auto,idxGems,soldG,soldGem});
  renderSummonNums();
  const cutFor=mons[0]?{u:mons[0],k:'m'}:best>=4?{u:res.find(u=>CH[u.c].r===best),k:'r'}:null;
  const after=()=>{flipResults(o.auto);
    if(autoOn&&(best>=S.set.autoStop||mons.length))stopAuto(`Auto summon stopped: you pulled ${mons.length?'the Monarch trait':'a '+RAR[best].n+' hero'}!`);
    badgeDirty=true};
  if(cutFor&&S.set.cut&&(!o.auto||best>=S.set.autoStop||mons.length))return playCut(cutFor.k,cutFor.u).then(after);
  after();return null;
}
function renderResults(res,news,sold,o){
  if(res.length>10){const ord=res.map((u,i)=>i).sort((a,b)=>CH[res[b].c].r-CH[res[a].c].r);res=ord.map(i=>res[i]);news=ord.map(i=>news[i])}
  const best=Math.max(...res.map(u=>CH[u.c].r)),nNew=news.filter(Boolean).length;
  const bits=[`<span>Best: <b class="rt r${best}" style="font-size:12px">${RAR[best].n}</b></span>`];
  if(res.length>10){const cnt={};for(const u of res){const r=CH[u.c].r;cnt[r]=(cnt[r]||0)+1}bits.push(`<span class="rcount">${Object.keys(cnt).map(Number).sort((a,b)=>b-a).map(r=>`<span class="r${r}"><b class="rt">${RAR[r].n}</b> ${cnt[r]}</span>`).join('')}</span>`)}
  if(nNew)bits.push(`<span>${nNew} new to your Index <span class="mute">(+${o.idxGems} gems)</span></span>`);
  if(sold.size)bits.push(`<span class="mute">Auto-sold ${sold.size} (+${fmt(o.soldG)} gold${o.soldGem?`, +${o.soldGem} gems`:''})</span>`);
  const bestU=res.find(u=>CH[u.c].r===best);if(best>=4)bits.push(`<button class="btn sm gold" id="shBest">Share this pull</button>`);
  if(best>=4&&S.units.some(x=>x.id===bestU.id))bits.push(`<button class="btn sm" id="v3Best">See in 3D</button>`);
  $('#results').innerHTML=`<div class="rsum">${bits.join('')}</div><div class="rgrid">${res.map((u,i)=>{const c=CH[u.c];return `<div class="rc r${c.r}${o.auto?' on':''}" data-i="${i}"><div class="rin"><div class="back"><svg width="42" height="42" viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,3 58,18 58,46 32,61 6,46 6,18" fill="none" stroke="currentColor" stroke-width="2.5"/><text x="32" y="42" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="28" fill="currentColor">?</text></svg></div><div class="front">${cardHTML(u,{isNew:news[i],sold:sold.has(u.id)})}</div></div></div>`}).join('')}</div><div class="acts"><button class="btn sm" id="revAll">Reveal all</button><button class="btn sm" id="toHeroes">View heroes</button></div>`;
  $$('#results .rc').forEach(c=>c.addEventListener('click',()=>flipOne(+c.dataset.i)));
  $('#revAll').addEventListener('click',()=>flipResults(true));
  if($('#shBest'))$('#shBest').addEventListener('click',()=>shareHero(bestU));
  if($('#v3Best'))$('#v3Best').addEventListener('click',()=>open3D(bestU));
  $('#toHeroes').addEventListener('click',()=>showTab('heroes',{view:'roster'}));
  // back first so the reveal plays after any cutscene
  const rcs=$$('#results .rc'),hs=rcs.map(c=>c.querySelector('.front').offsetHeight);rcs.forEach((c,i)=>{c.querySelector('.rin').style.minHeight=hs[i]+'px'});// read all, then write (one layout)
}
let flipTimers=[],lastPull=null;
function flipOne(i){const c=$$('#results .rc')[i];if(c&&!c.classList.contains('on')){c.classList.add('on');sfx('flip');const m=c.className.match(/\br([4-9]|10)\b/);if(m){c.classList.add('hot');sfx('rare',+m[1])}}}
function flipResults(now){flipTimers.forEach(clearTimeout);flipTimers=[];const cs=$$('#results .rc');cs.forEach((c,i)=>{if(now)flipOne(i);else flipTimers.push(setTimeout(()=>flipOne(i),250+i*(cs.length>10?40:cs.length>1?260:0)))})}
