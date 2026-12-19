// v6.0: how well tdPlan's reach predicts the simulated matches (every run and k of dev/sim/td.js output).
const fs=require('fs');const {load,team}=require('./td.js');const X=load(),H=X.H;
const rows=[];for(const f of process.argv.slice(2))for(const l of fs.readFileSync(f,'utf8').split('\n'))if(l.trim())rows.push(JSON.parse(l));
const cache={},err=[],byMap={};
for(const o of rows){const key=o.mi+'|'+o.diff+'|'+o.spec;if(!cache[key])cache[key]=H.tdPlan(team(H,o.spec),o.mi,o.diff,[],50);const P=cache[key];
  // with damage x k the ratio is k x r
  let pred=0;for(const x of P.rows){if(o.k*x.r>=1)pred=x.w;else break}
  const n=P.waves;if(o.w<6&&pred<6)continue;const e=pred-o.w;err.push(e);(byMap[o.mi]=byMap[o.mi]||[]).push(e)}
const q=(a,p)=>{a=a.map(Math.abs).sort((x,y)=>x-y);return a[Math.floor(p*(a.length-1))]};
console.log('all n',err.length,'median |err|',q(err,.5),'p75',q(err,.75),'p90',q(err,.9),'over-predict share',(err.filter(e=>e>0).length/err.length).toFixed(2));
for(const m in byMap)console.log('map',m,'median',q(byMap[m],.5),'p90',q(byMap[m],.9),'over',(byMap[m].filter(e=>e>0).length/byMap[m].length).toFixed(2));
