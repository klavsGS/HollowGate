"""Build both versions of Hollowgate from dev/src.

  python3 dev/build.py

Writes:
  dev/out/hollowgate_v3.html  the Claude artifact version (publish this to the live Claude link)
  dev/out/bundle.js           the game script on its own, for `node --check`
  index.html + site.webmanifest at the repo root: the website (GitHub Pages serves the repo root)

The icons (favicon.svg, icon-*.png, apple-touch-icon.png) are committed at the repo root.
Regenerate them with dev/tests/icons.js only if the logo changes.
"""
import json, os

DEV = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(DEV)
SRC = os.path.join(DEV, 'src')
OUT = os.path.join(DEV, 'out')
os.makedirs(OUT, exist_ok=True)

FILES = ['data.js', 'art.js', 'core.js', 'sfx.js', 'td.js', 'ui1.js', 'tdui.js', 'ui2.js']
shell = open(os.path.join(SRC, 'shell.html')).read()
code = '\n'.join(open(os.path.join(SRC, f)).read() for f in FILES)
assert '</script' not in code, 'a source file contains </script, which would end the inline script early'


def game_js(on_site):
    return f'const ON_SITE={"true" if on_site else "false"};\n' + code


# ---- Claude artifact version -------------------------------------------------
# The Artifact tool wraps this in its own <!doctype html><head>…<body> skeleton,
# so the file starts with <title> and <style> and has no html/head/body tags.
art = shell.replace('<!--SCRIPT-->', '<script>\n' + game_js(False) + '\n</script>')
open(os.path.join(OUT, 'hollowgate_v3.html'), 'w').write(art)
open(os.path.join(OUT, 'bundle.js'), 'w').write(game_js(False))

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
site = head + body_part.replace('<!--SCRIPT-->', '<script>\n' + game_js(True) + '\n</script>\n' + persist) + '\n</body>\n</html>\n'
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
