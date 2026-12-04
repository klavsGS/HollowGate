/* ===================== PROBLEM REPORTS (v2.9.1) =====================
   Loaded first. Catches errors so one bad tick or one bad screen can't freeze the game, and keeps the last few
   (with device details) so a player can copy them from Settings > Problem report and send them to the owner.
   Safe to call before anything else exists: every lookup is guarded. */
const ERR_KEY='hollowgate-v3-errors',ERRS=[];let errToastShown=false;
const errSafe=f=>{try{return f()}catch(_){return '?'}};
function logErr(e,where){
  try{
    const msg=String((e&&(e.message||(e.reason&&e.reason.message)))||e||'unknown error').slice(0,300);
    const stack=String((e&&e.stack)||'').split('\n').slice(0,5).map(s=>s.trim()).filter(Boolean).join(' | ').slice(0,600);
    const r={t:new Date().toISOString(),where:String(where||''),msg,stack,v:errSafe(()=>PATCH),p:errSafe(()=>PLATFORM),tab:errSafe(()=>tab)};
    const last=ERRS[ERRS.length-1];
    if(last&&last.msg===r.msg&&last.where===r.where){last.n=(last.n||1)+1;last.t=r.t}else ERRS.push(r);
    while(ERRS.length>12)ERRS.shift();
    try{localStorage.setItem(ERR_KEY,JSON.stringify(ERRS))}catch(_){}
    try{console.warn('[Hollowgate]',where,e)}catch(_){}
    if(!errToastShown&&typeof toast==='function'&&document.getElementById('toasts')){
      errToastShown=true;toast('Something went wrong, but the game kept going. If it keeps happening, send the Problem report from Settings to the developer.','bad',7000)}
  }catch(_){}
}
try{const old=JSON.parse(localStorage.getItem(ERR_KEY)||'[]');if(Array.isArray(old))ERRS.push(...old.filter(x=>x&&x.msg).slice(-12))}catch(_){}
window.addEventListener('error',e=>logErr(e.error||{message:e.message,stack:(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno},'page'));
window.addEventListener('unhandledrejection',e=>logErr(e.reason||{message:'a promise failed'},'promise'));
// plain-text report: device, version, a little about the save, then the errors (newest last)
function errReport(){
  const n=navigator,lines=[
    `Hollowgate ${errSafe(()=>PATCH)} (${errSafe(()=>PLATFORM)})`,
    `Device: ${n.userAgent}`,
    `Touch points: ${n.maxTouchPoints||0} · screen ${screen.width}x${screen.height} · window ${innerWidth}x${innerHeight} · zoom ${devicePixelRatio}`,
    `Save: ${errSafe(()=>S.units.length)} heroes · ${errSafe(()=>S.gear.length)} gear · stage ${errSafe(()=>S.stage)} · ascension ${errSafe(()=>S.asc)} · tab ${errSafe(()=>tab)}`,
    `Time: ${new Date().toISOString()}`,''];
  if(!ERRS.length)lines.push('No problems recorded on this device.');
  for(const r of ERRS)lines.push(`[${r.t}] ${r.where}${r.n>1?` (x${r.n})`:''} v${r.v} tab=${r.tab}: ${r.msg}`+(r.stack?`\n    ${r.stack}`:''));
  return lines.join('\n');
}
