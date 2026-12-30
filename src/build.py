import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import re
r=lambda f:open(f,encoding='utf-8').read()
js='\n'.join(r(f) for f in ['data.js','eda.js','engine.js','juice.js','core.js','views.js','actions.js'])
js=js.replace("/*__WV__*/{ W: [], V: [] }",r('wv.json'))
assert '</script' not in js.lower(), 'cierre de script'
fav="data:image/svg+xml,"+re.sub(r'[#<>"]',lambda m:{'#':'%23','<':'%3C','>':'%3E','"':"'"}[m[0]],'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#e4572e"/><rect x="19" y="11" width="26" height="7" rx="3" fill="#fff"/><path d="M21 22h22c5 3 6.5 6.5 6.5 11v11a9 9 0 01-9 9h-17a9 9 0 01-9-9V33c0-4.5 1.5-8 6.5-11z" fill="none" stroke="#fff" stroke-width="4.5"/><path d="M19 38c4-3 8 3 13 0s9-1 13 0v6a4.5 4.500 0 01-4.500 4.500h-17A4.500 4.500 0 0119 44z" fill="#fff"/></svg>')
html=f'''<!doctype html>
<html lang="es-AR" data-look="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Miel · Plan de lectura bíblica</title>
<meta name="claude:search" content="Generador de planes de lectura bíblica en español con seguimiento diario. Se elige qué leer, en qué días y en cuánto tiempo, y después se marca cada lectura, con racha, frasco que se llena, medallas y mensajes de WhatsApp para rendir cuentas. Aplicación oscura con naranja, pensada para celular.">
<meta name="description" content="Armá tu plan de lectura bíblica y seguilo día por día. Funciona sin conexión.">
<meta name="theme-color" content="#0e0e10">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Miel">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="{fav}">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Miel">
<meta property="og:locale" content="es_AR">
<meta property="og:title" content="Miel · Tu plan de lectura bíblica">
<meta property="og:description" content="Armá tu plan, marcá cada lectura y llená el frasco. “Dulces más que miel, y que la que destila del panal.” Salmo 19:10">
<meta property="og:url" content="https://alopezreale.github.io/miel/">
<meta property="og:image" content="https://alopezreale.github.io/miel/icons/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<style>
{r('style.css')}
</style>
</head>
<body>
<div id="app"><div class="empty">Cargando…</div></div>
<div id="print"></div>
<noscript>Esta aplicación necesita JavaScript.</noscript>
<script id="seed" type="application/json">null</script>
<script>
'use strict';
const SRC = '<!doctype html>\\n' + document.documentElement.outerHTML;
{js}
</script>
</body>
</html>
'''
open('../index.html','w',encoding='utf-8').write(html); print(len(html.encode())//1024,'KB')
# Versión suelta para usar sin GitHub (sin manifest ni service worker)
open('../miel.html','w',encoding='utf-8').write(html.replace('<link rel="manifest" href="manifest.webmanifest">\n','').replace('<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n',''))
