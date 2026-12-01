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
