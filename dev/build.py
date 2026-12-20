"""Build both versions of Hollowgate from dev/src.

  python3 dev/build.py

Writes:
  dev/out/hollowgate_v3.html  the Claude artifact version (publish this to the live Claude link)
  dev/out/bundle.js           the game script on its own, for `node --check`
  dev/out/claude/index.html   the Claude version as one complete document (publish this with the artifacts server's publish_files)
  index.html + site.webmanifest at the repo root: the website (GitHub Pages serves the repo root)
  dev/dist/crazygames/index.html: the CrazyGames version
      (the owner drags this index.html into the CrazyGames Developer Portal, which refuses zip files; it must never link to other websites)

The icons (favicon.svg, icon-*.png, apple-touch-icon.png) are committed at the repo root.
Regenerate them with dev/tests/icons.js only if the logo changes.
"""
import json, os

DEV = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(DEV)
SRC = os.path.join(DEV, 'src')
OUT = os.path.join(DEV, 'out')
os.makedirs(OUT, exist_ok=True)

FILES = ['errors.js', 'data.js', 'art.js', 'core.js', 'gear.js', 'sfx.js', 'music.js', 'td.js', 'platform.js', 'event.js', 'dungeon.js', 'rift.js', 'exp.js', 'arena.js', 'pets.js', 'pettrick.js', 'season.js', 'gauntlet.js', 'profile.js', 'train.js', 'recpower.js', 'bestiary.js', 'ui1.js', 'tdui.js', 'ui2.js', 'share.js', 'view3d.js', 'hero3d.js', 'monster3d.js', 'pet3d.js', 'petden.js', 'proj3d.js', 'battle3d.js', 'td3d.js']
shell = open(os.path.join(SRC, 'shell.html')).read()
code = '\n'.join(open(os.path.join(SRC, f)).read() for f in FILES)
assert '</script' not in code, 'a source file contains </script, which would end the inline script early'


def game_js(platform):
    assert platform in ('claude', 'web', 'crazygames')
    return (f"const PLATFORM='{platform}',ON_SITE={'false' if platform == 'claude' else 'true'},"
            f"ON_CG={'true' if platform == 'crazygames' else 'false'};\n" + code)


# ---- Claude artifact version -------------------------------------------------
# The Artifact tool wraps this in its own <!doctype html><head>…<body> skeleton,
# so the file starts with <title> and <style> and has no html/head/body tags.
art = shell.replace('<!--SCRIPT-->', '<script>\n' + game_js('claude') + '\n</script>')
open(os.path.join(OUT, 'hollowgate_v3.html'), 'w').write(art)
open(os.path.join(OUT, 'bundle.js'), 'w').write(game_js('claude'))
# The same Claude version as one complete document (what the artifacts server's publish_files expects):
# the skeleton the old Artifact tool used to add around it, so the page looks and behaves exactly as before.
SKELETON_HEAD = ('<!DOCTYPE html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover">'
                 '<style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
                 'html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}'
                 'img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n')
os.makedirs(os.path.join(OUT, 'claude'), exist_ok=True)
open(os.path.join(OUT, 'claude', 'index.html'), 'w').write(SKELETON_HEAD + art + '\n</body></html>\n')

# ---- Website version ---------------------------------------------------------
split = shell.index('<header class="hud">')
head_part, body_part = shell[:split], shell[split:]
head_part = '\n'.join(l for l in head_part.splitlines()
                      if not l.startswith('<title>') and 'claude:viewport-fit-sides' not in l)

DESC = ('Summon heroes, build your team and fight through the Hollowgate. '
        'A free fantasy hero collector with tower defense, a weekly World Boss and the Trial Tower, played in your browser.')

head = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Hollowgate</title>
<meta name="description" content="{DESC}">
<meta name="theme-color" content="#0f1126">
<meta property="og:type" content="website">
<meta property="og:title" content="Hollowgate">
<meta property="og:description" content="{DESC}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<meta name="apple-mobile-web-app-title" content="Hollowgate">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<style>
/* same base the Claude page gets, so the layout matches */
:root{{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}
img{{max-width:100%}}
[hidden]{{display:none!important}}
</style>
{head_part}
</head>
<body>
'''
# ask the browser to keep this site's storage (the saves) instead of clearing it under storage pressure
persist = '<script>try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){})}catch(e){}</script>'
site = head + body_part.replace('<!--SCRIPT-->', '<script>\n' + game_js('web') + '\n</script>\n' + persist) + '\n</body>\n</html>\n'
open(os.path.join(ROOT, 'index.html'), 'w').write(site)

manifest = {
    'name': 'Hollowgate', 'short_name': 'Hollowgate', 'description': DESC,
    'start_url': './', 'scope': './', 'display': 'standalone', 'orientation': 'any',
    'background_color': '#0a0b16', 'theme_color': '#0f1126',
    'icons': [
        {'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
        {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
        {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
    ],
}
open(os.path.join(ROOT, 'site.webmanifest'), 'w').write(json.dumps(manifest, indent=2) + '\n')
print(f'built: dev/out/hollowgate_v3.html {len(art)//1024} KB, index.html {len(site)//1024} KB')

# ---- CrazyGames version --------------------------------------------------------
# One self-contained index.html. The CrazyGames SDK loads first; the game script waits for SDK.init()
# (at most 8 s) so saves can come from the player's CrazyGames account. Outside CrazyGames it just runs.
CGDIR = os.path.join(DEV, 'dist', 'crazygames')
os.makedirs(CGDIR, exist_ok=True)
cg_js = game_js('crazygames')
assert '<!--' not in cg_js
loader = """<script>
(function(){
  var started=false;
  function start(){if(started)return;started=true;var s=document.createElement('script');s.textContent=document.getElementById('hgGame').textContent;document.body.appendChild(s)}
  var sdk=window.CrazyGames&&window.CrazyGames.SDK;
  if(!sdk||typeof sdk.init!=='function'){start();return}
  var t=setTimeout(start,8000);
  Promise.resolve().then(function(){return sdk.init()}).then(function(){
    clearTimeout(t);var env='';try{env=sdk.environment}catch(e){}
    window.__cg={sdk:sdk,env:env};if(env==='crazygames'||env==='local'){try{sdk.game.loadingStart()}catch(e){}}
    start();
  },function(){clearTimeout(t);start()});
})();
</script>"""
cg_head = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Hollowgate</title>
<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>
<style>
:root{{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}
img{{max-width:100%}}
[hidden]{{display:none!important}}
/* CrazyGames asks for no text selection, so long-presses don't open the magnifier or menus */
body{{-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;-webkit-touch-callout:none}}
textarea,input,.siteaddr{{-webkit-user-select:text;user-select:text}}
</style>
{head_part}
</head>
<body>
'''
cg = cg_head + body_part.replace('<!--SCRIPT-->', '<script type="text/plain" id="hgGame">\n' + cg_js + '\n</script>\n' + loader) + '\n</body>\n</html>\n'
open(os.path.join(CGDIR, 'index.html'), 'w').write(cg)
print(f'built: dev/dist/crazygames/index.html {len(cg)//1024} KB')
