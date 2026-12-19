// v6.0 Tower Defense simulation (the v5.6 placement-AI method, kept as a tool).
// usage: node dev/sim/td.js <map> <diff> <team spec> [kmin]   ->  JSON lines on stdout
//   team spec: rarities joined by '-', e.g. 3-3-3-3-3 (one hero per role where it can) or 7-7-3-1-0 (mixed); a trailing
//   ':v' picks other heroes of the same rarity (variant).
// For one 5-hero loadout (grades B, level 1) the heroes' damage is scaled by k in 1.15x steps; every match is played by a
// simple placement AI (every 0.5 s: place the unit with the best covered-road x damage per cash at its best free spot, or
// upgrade the best value unit; no Goldie). Prints {k, waves} for every k until the match is won (or the endless cap).
const fs=require('fs'),vm=require('vm'),path=require('path');
const SRC=process.env.HG_SRC||path.join(__dirname,'..','src');
function load(){
  const stub=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':stub,apply:()=>stub,construct:()=>stub,set:()=>true});
  const ctx={console,Math:Object.create(Math),document:stub,window:{},localStorage:{getItem:()=>null,setItem(){}},navigator:{},setTimeout,clearTimeout,performance:{now:()=>0},requestAnimationFrame(){},ON_SITE:true,ON_CG:false,PLATFORM:'web'};
  ctx.window=ctx;ctx.addEventListener=()=>{};vm.createContext(ctx);
  let code='';for(const f of ['errors.js','data.js','core.js','gear.js','td.js','recpower.js'])code+=fs.readFileSync(path.join(SRC,f),'utf8')+'\n;\n';
  code+=`;var S={maxAsc:0,units:[],gear:[],team:[],pet:null,set:{}};this.H={CH,TD_MAPS,TD_ROLE,TD_DIFF,tdNew,tdStep,tdPlace,tdCount,tdCanPlace,tdPath,tdPos,tdAutoUpgrade,tdHP,tdLvl,tdLevel,power,
    tdPlan,tdFieldDps,tdCashTo,tdWaveHP,tdNeedRaw,REC_TDC,REC_TDD,get REC_TDR(){return REC_TDR},set REC_TDR(v){REC_TDR=v},TD_COST,set S(v){S=v},get S(){return S}};`;
  vm.runInContext(code,ctx);
  let s=1;ctx.Math.random=()=>(s=(s*16807)%2147483647)/2147483647;ctx.seed=v=>{s=(v>>>0)%2147483646+1};
  return ctx;
}
const ROLES=['striker','ranger','mage','vanguard','support'];
// a loadout from a spec: one hero per role (in ROLES order) of the given rarity where possible, else any hero of it
function team(H,spec){
  const [rs,vs]=String(spec).split(':'),v=+(vs||0),R=rs.split('-').map(Number),out=[];
  R.forEach((r,j)=>{const pool=H.CH.map((c,i)=>Object.assign({i},c)).filter(c=>c.r===r&&!c.ev&&!out.includes(c.i));
    let L=pool.filter(c=>c.role===ROLES[j%5]);if(!L.length)L=pool;if(L.length)out.push(L[(v+j)%L.length].i)});
  return out.map((c,k)=>({id:k+1,c,g:[4,4,4,4,4],m:null,t:null,lv:1,xp:0,evo:0,lock:0,aw:0}));
}
const SPOTS={};
function spots(H,mi){if(SPOTS[mi])return SPOTS[mi];const m=H.TD_MAPS[mi],P=H.tdPath(m),T0={m,towers:[]},pts=[],out=[];for(let d=0;d<=P.total;d+=10)pts.push(H.tdPos(P,d));
  for(let x=30;x<=930;x+=20)for(let y=30;y<=570;y+=20)if(!H.tdCanPlace(T0,x,y)){const c={};for(const R of [88,100,130,140,185])c[R]=pts.filter(q=>Math.hypot(q[0]-x,q[1]-y)<=R*1.05).length;out.push({x,y,c})}
  return SPOTS[mi]=out}
function play(X,H,mi,diff,units,k,seed,cap,mods){X.seed(seed);const SP=spots(H,mi);
  const T0=H.tdNew(mi,units,{diff,mods:mods||['nobank']});for(const sl of T0.slots)if(sl.kind==='hero')sl.base.d*=k;T0.phase='between';T0.betweenT=1;let acc=0,n=0;
  const ai=()=>{for(let g=0;g<6;g++){let best=null;
    T0.slots.forEach((sl,si)=>{if(sl.kind!=='hero'||H.tdCount(T0,si)>=sl.limit||sl.cost>T0.cash)return;const R=H.TD_ROLE[sl.role].range;let bs=null;
      for(const q of SP){if(T0.towers.some(t=>Math.hypot(t.x-q.x,t.y-q.y)<36))continue;if(!bs||q.c[R]>bs.c[R])bs=q}
      if(bs){const v=bs.c[R]*sl.base.d/sl.base.sp/sl.cost;if(!best||v>best.v)best={si,q:bs,v}}});
    if(best){H.tdPlace(T0,best.si,best.q.x,best.q.y);continue}if(!H.tdAutoUpgrade(T0))return}};
  while((T0.phase==='wave'||T0.phase==='between')&&n<400000&&!(cap&&T0.wavesDone>=cap)){H.tdStep(T0,.1);n++;acc+=.1;if(acc>=.5){acc=0;ai();T0.ev.length=0}}
  return T0.wavesDone}
module.exports={load,team,play,spots};
if(require.main===module){
  const X=load(),H=X.H;const [ms,ds,spec,kmin,mstr]=process.argv.slice(2),mi=+ms,diff=+ds,u=team(H,spec),m=H.TD_MAPS[mi];
  const cap=m.endless?50:0,goal=m.endless?50:m.waves,mods=mstr?mstr.split(',').concat('nobank'):['nobank'];
  for(let k=+(kmin||0.01);k<1e7;k*=1.15){const w=play(X,H,mi,diff,u,k,1000+mi*31+diff*7,cap,mods);console.log(JSON.stringify({mi,diff,spec,mods:mstr||'',k,w,ids:u.map(x=>x.c)}));if(w>=goal)break}
}
