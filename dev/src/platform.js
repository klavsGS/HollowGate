/* ===================== PLATFORM (Claude link / website / CrazyGames) =====================
   PLATFORM, ON_SITE and ON_CG are set by dev/build.py at the top of the script.
   On CrazyGames the loader in the page head awaits CrazyGames.SDK.init() before this script runs,
   and sets window.__cg = {sdk, env} when the SDK is usable ('crazygames' or 'local'). */
const CG={sdk:null,on:false,playing:null,muted:false,
  init(){
    if(!ON_CG)return;
    const c=window.__cg;if(!c||!c.sdk||!(c.env==='crazygames'||c.env==='local'))return;
    this.sdk=c.sdk;this.on=true;
    try{this.muted=!!(this.sdk.game.settings&&this.sdk.game.settings.muteAudio)}catch(e){}
    try{this.sdk.game.addSettingsChangeListener(s=>{if(s&&'muteAudio' in s)this.muted=!!s.muteAudio})}catch(e){}
  },
  // the site uses these to pause its own heavy work while someone is actually playing
  play(on){if(!this.on||this.playing===on)return;const first=this.playing===null;this.playing=on;if(first&&!on)return;try{on?this.sdk.game.gameplayStart():this.sdk.game.gameplayStop()}catch(e){}},
  happy(){if(!this.on)return;try{this.sdk.game.happytime()}catch(e){}},
  // CrazyGames' Data module keeps the save with the player's CrazyGames account (all devices) and falls back to the browser for guests
  data(){if(!this.on)return null;try{return this.sdk.data||null}catch(e){return null}},
  link(){if(!this.on)return '';try{return this.sdk.game.inviteLink({from:'share'})||''}catch(e){return ''}}
};
CG.init();
// keys mirrored into the CrazyGames Data module (backups stay in the browser to keep under its 1 MB limit)
const CG_KEYS=new Set(['hollowgate-v3','hollowgate-v3-best']);

/* ===================== FILE SAVES (v5.1) =====================
   One way to save a made file (share pictures, save-code files) everywhere:
   - website and CrazyGames: a normal download link.
   - Claude link: plain download links do nothing there, so it asks the platform's `downloads` capability
     (claude.use('downloads').save). The viewer confirms; it may be missing (null), declined or limited.
   dlNS: undefined = not asked yet, null = not available here, otherwise the platform namespace. */
let dlNS,dlP=null;
function dlInit(){
  if(PLATFORM!=='claude')return Promise.resolve(null);
  if(dlP)return dlP;
  dlP=(async()=>{try{
    if(!window.claude||typeof window.claude.use!=='function')return dlNS=null;
    const n=await window.claude.use('downloads');
    return dlNS=(n&&typeof n.save==='function')?n:null;
  }catch(e){logErr(e,'downloads');return dlNS=null}})();
  return dlP;
}
// true when a Save button can be offered right now (on the Claude link only once the capability answered)
function canSaveFile(){return PLATFORM!=='claude'||!!dlNS}
// errors that mean "this view cannot save files": hide the button after them
const DL_HIDE=new Set(['unavailable','host_unavailable','not_granted','capability_disabled','capability_removed','rejected_extension','extension_not_enabled']);
/* saveFile(name, data, mime) -> {ok, code, hide}. data: a Blob or a string. Call it straight from the click handler. */
async function saveFile(name,data,mime){
  if(PLATFORM==='claude'){
    const n=dlNS||await dlInit();
    if(!n)return {ok:false,code:'unavailable',hide:true};
    try{await n.save({filename:name,data});return {ok:true,code:'saved',hide:false}}
    catch(e){const c=(e&&typeof e.code==='string')?e.code:'unavailable';if(!['declined','rate_limited'].includes(c))logErr(e,'downloads.save '+c);return {ok:false,code:c,hide:DL_HIDE.has(c)||!['declined','rate_limited','too_large','bad_request'].includes(c)}}
  }
  try{
    const blob=data instanceof Blob?data:new Blob([data],{type:mime||'application/octet-stream'});
    const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>{try{URL.revokeObjectURL(u)}catch(e){}},30000);
    return {ok:true,code:'saved',hide:false};
  }catch(e){logErr(e,'save file');return {ok:false,code:'failed',hide:false}}
}
// a short player-facing line for a saveFile result; what = 'Picture' or 'Save file'
function saveFileMsg(r,what,fallback){
  if(r.ok)return PLATFORM==='claude'?`${what} saved.`:`${what} saved to your downloads.`;
  if(r.code==='declined')return 'Saving was cancelled.';
  if(r.code==='rate_limited')return 'A save is already waiting for an answer. Try again in a moment.';
  if(r.code==='host_unavailable')return 'This app cannot save files. Open the game in a web browser to save it.';
  return fallback||'Saving is not available here.';
}
if(PLATFORM==='claude')setTimeout(()=>{dlInit()},1200);// ask early so Save buttons are ready when a share window opens
