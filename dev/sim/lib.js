// Headless Hollowgate simulation context (v5.5 method): the game's own battle code in a vm context, Math.random seeded.
const fs=require('fs'),vm=require('vm'),path=require('path');
const SRC=process.env.HG_SRC||path.join(__dirname,'..','src');
function load(){
  const stub=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':stub,apply:()=>stub,construct:()=>stub,set:()=>true});
  const ctx={console,Math:Object.create(Math),document:stub,window:{},localStorage:{getItem:()=>null,setItem(){}},navigator:{},setTimeout,clearTimeout,performance:{now:()=>0},requestAnimationFrame(){},ON_SITE:true,ON_CG:false,PLATFORM:'web'};
  ctx.window=ctx;ctx.addEventListener=()=>{};vm.createContext(ctx);
  let code='';for(const f of ['errors.js','data.js','core.js','gear.js','dungeon.js','gauntlet.js','rift.js'])code+=fs.readFileSync(path.join(SRC,f),'utf8')+'\n;\n';
  code+=`;var S={maxAsc:0,units:[],gear:[],team:[],pet:null,set:{}};this.H={newBattle,step,eHP,eDMG,power,CH,gtLE,gtLB,gtSpawn,gtHeal,newGauntlet,newRiftBattle,riftL,dgL,STAGES,RIFT_ROWS,set S(v){S=v},get S(){return S}};`;
  vm.runInContext(code,ctx);
  let s=1;ctx.Math.random=()=>(s=(s*16807)%2147483647)/2147483647;
  ctx.seed=v=>{s=(v>>>0)%2147483646+1};
  return ctx;
}
// 4-hero team of rarity r: vanguard, striker, mage/ranger, support where available (variant v shifts the picks); grades B, level 1
function team(H,r,v){
  const pool=H.CH.map((c,i)=>Object.assign({i},c)).filter(c=>c.r===r&&!c.td&&!c.ev);
  const want=[['vanguard'],['striker','ranger'],['mage','ranger','striker'],['support','mage','vanguard']];const out=[];
  for(const roles of want){let c=null;for(const ro of roles){const L=pool.filter(x=>x.role===ro&&!out.includes(x.i));if(L.length){c=L[(v||0)%L.length];break}}
    if(!c){const L=pool.filter(x=>!out.includes(x.i));if(L.length)c=L[(v||0)%L.length]}if(c)out.push(c.i)}
  return out.map((c,k)=>({id:k+1,c,g:[4,4,4,4,4],m:null,t:null,lv:1,xp:0,evo:0,lock:0,aw:0}));
}
const scale=(B,k)=>{for(const a of B.al){a.d*=k;a.max*=k;a.hp=a.max}};
function fight(H,B,cap){B.noev=true;let n=0;const lim=(cap||2000)/.05;while(B.phase==='fight'&&n<lim){H.step(B,.05);n++}return B.phase==='clear'}
module.exports={load,team,scale,fight};
