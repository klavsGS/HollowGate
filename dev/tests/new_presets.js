// v3.7: saved teams (3 presets) and hero name search on the Heroes tab.
const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const errs=[],fails=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fails.push(msg)};
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('site/index.html'))});
(async()=>{await new Promise(r=>srv.listen(8784,'127.0.0.1',r));const b=await chromium.launch();
 for(const dev of [null,'iPhone 13']){
 const ctx=await b.newContext(dev?devices[dev]:{viewport:{width:1280,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts|cdnjs/,r=>r.abort());
 await p.goto('http://127.0.0.1:8784/');await p.waitForTimeout(1200);const tag=s=>`[${dev||'desktop'}] ${s}`;
 await p.evaluate(()=>{S.welcomed=true;S.patch=PATCH;S.set.cut=false;closeModal();for(let i=0;i<10;i++){const ci=CH.findIndex((c,j)=>!c.td&&!S.units.some(u=>u.c===j));const u=mkUnit(ci,S.uid++);S.units.push(u)}S.team=S.units.slice(0,4).map(u=>u.id);save();showTab('heroes')});
 const sv=await p.evaluate(()=>{const o=JSON.parse(JSON.stringify(S));delete o.presets;const a=fix(merge(defaults(),o));const bad=JSON.parse(JSON.stringify(S));bad.presets=[{n:'',ids:[S.units[0].id,S.units[0].id,99999]},5,{n:'x'.repeat(50),ids:'no'},{n:'extra'}];const c=fix(merge(defaults(),bad));
   return {def:a.presets.length===3&&a.presets.every(x=>x.ids.length===0),bad:c.presets.length===3&&c.presets[0].n==='Team 1'&&c.presets[0].ids.length===1&&c.presets[1].ids.length===0&&c.presets[2].n.length===24}});
 check(sv.def&&sv.bad,tag('saved teams: older saves get 3 empty slots, broken ones are repaired'));
 await p.click('#teamPre');await p.waitForTimeout(150);
 await p.click('[data-prsave="1"]');await p.waitForTimeout(100);
 const s1=await p.evaluate(()=>S.presets[1].ids.join()===S.team.join());check(s1,tag('Save current team stores the team in that slot'));
 await p.evaluate(()=>{S.team=S.units.slice(5,9).map(u=>u.id);save();openPresets()});
 const was=await p.evaluate(()=>S.presets[1].ids.slice());await p.click('[data-pruse="1"]');await p.waitForTimeout(100);
 const s2=await p.evaluate(was=>S.team.join()===was.join(),was);check(s2,tag('Use this team switches to the saved team'));
 await p.fill('[data-prn="1"]','Rift squad');await p.dispatchEvent('[data-prn="1"]','change');const nm=await p.evaluate(()=>S.presets[1].n);check(nm==='Rift squad',tag('saved teams can be renamed'));
 const blk=await p.evaluate(()=>{S.rift.keys=2;riftStart(1);const run=S.rift.run;run.map[0]='fff';riftEnter(0,1);const t=S.team.join();openPresets();document.querySelector('[data-pruse="0"]')&&!document.querySelector('[data-pruse="0"]').disabled&&document.querySelector('[data-pruse="0"]').click();const same=S.team.join()===t;riftLeaveFight();riftAbandon();closeModal();return same});
 check(blk,tag('switching teams waits until a special fight is over'));
 check(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=0,tag('Saved teams fit the screen'));
 await p.evaluate(()=>{closeModal();showTab('heroes')});
 const name=await p.evaluate(()=>{const u=S.units[3];return uname(u).split(/[ ,]/)[0]});
 await p.fill('#fName',name.slice(0,4));await p.waitForTimeout(400);
 const sr=await p.evaluate(q=>{const ids=[...new Set([...document.querySelectorAll('#hgrid [data-id]')].map(el=>+el.dataset.id))];const f=document.querySelector('#fName');return {n:ids.length,all:ids.every(id=>uname(getU(id)).toLowerCase().includes(q.toLowerCase())),want:S.units.filter(u=>uname(u).toLowerCase().includes(q.toLowerCase())).length,focus:document.activeElement===f,val:f.value}},name.slice(0,4));
 check(sr.n>=1&&sr.n===sr.want&&sr.all&&sr.focus&&sr.val===name.slice(0,4),tag(`name search filters the roster and keeps typing focus (${sr.n} match "${name.slice(0,4)}")`));
 await p.fill('#fName','zzzzqqq');await p.waitForTimeout(400);check(await p.evaluate(()=>!!document.querySelector('#hgrid .empty')),tag('no matches shows the empty state'));
 await p.fill('#fName','');await p.waitForTimeout(400);check(await p.evaluate(()=>document.querySelectorAll('#hgrid [data-id]').length>=10),tag('clearing the search shows everyone again'));
 await ctx.close()}
 await b.close();srv.close();
 if(fails.length)console.log('FAIL presets: '+fails.length+' checks failed');
 console.log('errors:',errs.length?errs:'none');
})().catch(e=>{console.log('FAIL',e.message);srv.close();process.exit(1)});
