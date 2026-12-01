const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const svg=fs.readFileSync('app_icon.svg','utf8');
 for(const [n,s] of [['icon-512.png',512],['icon-192.png',192],['apple-touch-icon.png',180]]){
  const p=await b.newPage({viewport:{width:s,height:s}});
  await p.setContent(`<html><body style="margin:0">${svg.replace('width="512" height="512"',`width="${s}" height="${s}"`)}</body></html>`);
  await p.screenshot({path:'site/'+n,clip:{x:0,y:0,width:s,height:s}});await p.close()}
 await b.close();console.log('icons done')})();
