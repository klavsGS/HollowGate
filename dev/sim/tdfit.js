// v6.0: fit the Defense need from dev/sim/td.js output.  usage: node dev/sim/tdfit.js <jsonl files...>
// For every run (loadout, map, difficulty) and wave w: k(w) = the smallest damage multiplier whose match got through w;
// c(w) = k(w) x tdPlan's damage at wave w / tdWaveHP(w)  (the need per HP of the AI's team). Fits the role factors REC_TDR
// (spread of log c across loadouts as small as possible, waves 8+), then prints the median c per map and wave, the
// difficulty factors and the prediction error of the fitted tables.
const fs=require('fs');const {load,team}=require('./td.js');const X=load(),H=X.H;
const runs={};for(const f of process.argv.slice(2))for(const l of fs.readFileSync(f,'utf8').split('\n')){if(!l.trim())continue;const o=JSON.parse(l);const key=[o.mi,o.diff,o.spec,o.mods].join('|');(runs[key]=runs[key]||[]).push(o)}
const R0=[];for(const key in runs){const L=runs[key].sort((a,b)=>a.k-b.k),o=L[0],m=H.TD_MAPS[o.mi],n=m.endless?50:m.waves;
  R0.push({mi:o.mi,diff:o.diff,spec:o.spec,u:team(H,o.spec),n,L,h:Array.from({length:n},(_,i)=>H.tdWaveHP(o.mi,i+1,o.diff,[]))})}
function cs(){const out=[];for(const r of R0){const P=H.tdPlan(r.u,r.mi,r.diff,[],50);for(let w=1;w<=r.n;w++){const x=r.L.find(z=>z.w>=w);if(!x)continue;const have=P.rows[w-1].have;if(have>0)out.push({mi:r.mi,diff:r.diff,spec:r.spec,w,c:x.k*have/r.h[w-1]})}}return out}
function score(){const G={};for(const p of cs()){if(p.w<8)continue;(G[p.mi+'|'+p.diff+'|'+p.w]=G[p.mi+'|'+p.diff+'|'+p.w]||[]).push(Math.log(p.c))}
  let s=0,n=0;for(const g in G){const a=G[g];if(a.length<5)continue;const mu=a.reduce((x,y)=>x+y,0)/a.length;for(const x of a){s+=(x-mu)**2;n++}}return Math.sqrt(s/n)}
let R={striker:1,ranger:1,mage:1,vanguard:1,support:1};H.REC_TDR=R;let best=score();console.error('start spread',best.toFixed(4));
if(!process.env.NOROLE)for(let it=0;it<3;it++)for(const k of ['ranger','mage','vanguard','support'])for(const f of [1.6,1.2,1/1.2,1/1.6]){const T=Object.assign({},R);T[k]*=f;H.REC_TDR=T;const s=score();if(s<best){best=s;R=T}}
H.REC_TDR=R;console.error('roles',JSON.stringify(R),'spread',best.toFixed(4));
const all=cs(),med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]};const tab=[];
for(let mi=0;mi<5;mi++){const n=H.TD_MAPS[mi].endless?50:H.TD_MAPS[mi].waves,row=[];for(let w=1;w<=n;w++){const a=all.filter(x=>x.mi===mi&&x.w===w).map(x=>x.c);row.push(a.length?med(a):row[row.length-1]||0)}tab.push(row)}
const dif=[0,1,2].map(d=>med(all.filter(x=>x.diff===d&&x.w>=8).map(x=>x.c/tab[x.mi][x.w-1])));
console.log(JSON.stringify({R,tab:tab.map(r=>r.map(x=>+x.toPrecision(3))),dif}));
