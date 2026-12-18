// usage: node run.js gt-e|gt-b|rift <rarity> <variant>  -> JSON lines on stdout
const {load,team,scale,fight}=require('./lib.js');const X=load(),H=X.H;
const [mode,rs,vs]=process.argv.slice(2),r=+rs,v=+vs;
const u=team(H,r,v);const tp=u.reduce((a,x)=>a+H.power(x),0);
const out=o=>console.log(JSON.stringify(Object.assign({mode,r,v,tp,ids:u.map(x=>x.c)},o)));
function gtRun(m,k,sd,cap){X.seed(sd);const B=H.newGauntlet(u,m,1);scale(B,k);let w=0;
  while(w<cap){if(!fight(H,B,900))break;w=B.gt.w;const boss=m==='b'||B.gt.w%5===0;B.gt.w++;H.gtHeal(B,boss);H.gtSpawn(B);B.phase='fight'}return w}
if(mode==='gt-e'||mode==='gt-b'){const m=mode==='gt-e'?'e':'b',cap=m==='e'?150:40;
  // sweep k in 1.15x steps from a weak team until the run hits the cap
  for(let k=0.02;k<1e9;k*=1.15){const reach=[11,22,33].map(sd=>gtRun(m,k,sd+r*7+v*3,cap)).sort((a,b)=>a-b);out({k,reach});if(reach[0]>=cap)break}
}else if(mode==='rift'){
  const win=(t,k)=>{let n=0;for(let i=0;i<3;i++){X.seed(100+t*13+i*7+r);const B=H.newRiftBattle(u,{t,relics:[],hp:{},omen:null},H.RIFT_ROWS,1,'b');scale(B,k);if(fight(H,B,900))n++;if(n>=2||(i===1&&n===0))break}return n>=2};
  let prev=Math.log(1e-4);
  for(let t=1;t<=30;t++){let a=prev-Math.log(4),b=a+Math.log(8);while(!win(t,Math.exp(b))&&b<200){a=b;b+=Math.log(8)}if(b>=200){out({t,k:null});continue}
    while(win(t,Math.exp(a))&&a>-30){b=a;a-=Math.log(8)}
    for(let it=0;it<14;it++){const m=(a+b)/2;if(win(t,Math.exp(m)))b=m;else a=m}out({t,k:Math.exp(b)});prev=b}
}
