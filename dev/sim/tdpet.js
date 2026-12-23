// v7.2: how well tdPlan's reach predicts simulated Defense matches played WITH a companion (its passive and its trick).
// usage: node dev/sim/tdpet.js <map> <spec> <pet> <lv> [kmin]  ->  JSON lines {mi,spec,pet,lv,k,w,pred,pred0}
// Same placement AI and k sweep as dev/sim/td.js (Standard difficulty, no Goldie); pred is the hint's reach counting the
// companion, pred0 without it. Summarise with: node dev/sim/tdpet.js --sum <jsonl...>
const fs=require('fs');const {load,team,play}=require('./td.js');
if(process.argv[2]==='--sum'){
  const rows=[];for(const f of process.argv.slice(3))for(const l of fs.readFileSync(f,'utf8').split('\n'))if(l.trim())rows.push(JSON.parse(l));
  const q=(a,p)=>{a=a.map(Math.abs).sort((x,y)=>x-y);return a[Math.floor(p*(a.length-1))]};
  const S=(k)=>{const e=rows.filter(o=>!(o.w<6&&o[k]<6)).map(o=>o[k]-o.w);return `n ${e.length} median |err| ${q(e,.5)} p90 ${q(e,.9)} over-predict share ${(e.filter(x=>x>0).length/e.length).toFixed(2)} mean ${(e.reduce((a,b)=>a+b,0)/e.length).toFixed(2)}`};
  console.log('with the companion counted:   ',S('pred'));console.log('without it (as before v7.2):  ',S('pred0'));process.exit(0)}
// play() in td.js builds the match without a pet: wrap tdNew so the companion joins (opt.pet), like tdStartMatch
const X=load(),H=X.H;{const vm=require('vm'),path=require('path'),SRC=process.env.HG_SRC||path.join(__dirname,'..','src');
  vm.runInContext(['pets.js','pettrick.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n;\n'),X)}
const [ms,spec,pk,lvs,kmin]=process.argv.slice(2),mi=+ms,lv=+lvs,u=team(H,spec),m=H.TD_MAPS[mi];
const tdNew0=H.tdNew;H.tdNew=(a,b,o)=>tdNew0(a,b,Object.assign({},o,{pet:{k:pk,lv}}));
const pet=X.tdPetNew({k:pk,lv});const cap=m.endless?50:0,goal=m.endless?50:m.waves;
const P=H.tdPlan(u,mi,0,['nobank'],50,pet),P0=H.tdPlan(u,mi,0,['nobank'],50);
const reach=(P,k)=>{let r=0;for(const x of P.rows){if(k*x.r>=1)r=x.w;else break}return r};
for(let k=+(kmin||0.01);k<1e7;k*=1.15){const w=play(X,H,mi,0,u,k,1000+mi*31,cap,['nobank']);console.log(JSON.stringify({mi,spec,pet:pk,lv,k,w,pred:reach(P,k),pred0:reach(P0,k)}));if(w>=goal)break}
