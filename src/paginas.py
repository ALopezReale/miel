"""Genera íconos, miniaturas y páginas de los links compartidos (e/ v/ m/). Uso: python3 src/paginas.py"""
import asyncio, base64, html, os, shutil
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SITE='https://alopezreale.github.io/miel/'
E=lambda s: html.escape(str(s),quote=True)
def page(kind,i,d):
    url=f'{SITE}{kind}/{i}/'; img=url+'og.jpg'; eda=kind=='e'
    read=''.join(f'<a class="r" href="{E(u)}" target="_blank" rel="noopener"><small>{E(k)}</small>{E(t)}</a>' for k,t,u in d.get('read',[]))
    return f'''<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(d['title'])}</title>
<meta name="description" content="{E(d['desc'])}">
<meta name="theme-color" content="#0e0e10">
<link rel="icon" href="../../icons/icon-192.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Miel">
<meta property="og:locale" content="es_AR">
<meta property="og:title" content="{E(d['title'])}">
<meta property="og:description" content="{E(d['desc'])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:image:secure_url" content="{img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{E(d['title'])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{img}">
<link rel="stylesheet" href="../../icons/link.css">
</head>
<body><main><img src="og.jpg" alt="" width="1200" height="630"><h1 id="h">{E(d['h'])}</h1><p id="s">{E(d['desc'])}</p>{read}<a class="b" href="../../{'#plan=ernesto' if eda else ''}">{'Empezar este plan' if eda else 'Armar mi plan'}</a></main>
<script>try{{var q=new URLSearchParams(location.hash.slice(1)),n=(q.get('n')||'').slice(0,20),r=parseInt(q.get('r'))||0,d=parseInt(q.get('d'))||0;if(n)document.getElementById('h').textContent=n+(d?' completó su día '+d:' sigue leyendo');if(r>1)document.getElementById('s').textContent='🔥 '+r+' días de racha. '+document.getElementById('s').textContent}}catch(e){{}}</script>
</body>
</html>
'''
CSS='''body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0e0e10;color:#f3f3f4;font:17px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:18px;box-sizing:border-box}main{max-width:520px;width:100%}img{width:100%;height:auto;border-radius:18px;display:block}h1{margin:20px 0 6px;font-size:28px;line-height:1.15;letter-spacing:-.02em}p{color:#a9a9b1;margin:0 0 16px}.r{display:block;color:#f3f3f4;text-decoration:none;background:#1a1a1d;border:1px solid #313137;border-radius:14px;padding:11px 14px;margin-top:8px;font-weight:600}.r small{display:block;color:#ff7a45;font-weight:700}.b{display:block;text-align:center;background:#e4572e;color:#fff;text-decoration:none;font-weight:700;padding:16px;border-radius:14px;margin-top:18px}'''
async def main():
    os.makedirs(R+'/icons',exist_ok=True); open(R+'/icons/link.css','w').write(CSS)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=shutil.which('google-chrome') or None); g=await b.new_page(); g.on('pageerror',lambda e:print('ERROR',e))
        await g.goto('file://'+R+'/miel.html'); await g.add_script_tag(path=R+'/src/og.js')
        ids=[('e',i) for i in range(1,366)]+[('v',i) for i in range(101)]+[('m',i) for i in await g.evaluate('ACHIEVEMENTS.map(a=>a.id)')]
        tot=0
        for k,i in ids:
            d=await g.evaluate("([k,i])=>{const d=ogData(k,i);d.jpg=ogImage(d.img).toDataURL('image/jpeg',.8).split(',')[1];delete d.img;return d}",[k,i])
            D=f'{R}/{k}/{i}'; os.makedirs(D,exist_ok=True); j=base64.b64decode(d.pop('jpg')); tot+=len(j); open(D+'/og.jpg','wb').write(j); open(D+'/index.html','w',encoding='utf-8').write(page(k,i,d))
        j=await g.evaluate("ogImage(ogData('app').img).toDataURL('image/jpeg',.86).split(',')[1]"); open(R+'/icons/og.jpg','wb').write(base64.b64decode(j))
        async def ico(n,s,pad=0,round_=True,mono=False):
            j=await g.evaluate("""([s,pad,rd,mono])=>{const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),a=ACCENTS[0];if(mono){logoAt(x,0,0,s,{c:'#0000'});}else{if(!rd){x.fillStyle=a.c;x.fillRect(0,0,s,s)}logoAt(x,pad*s,pad*s,s*(1-2*pad),a)}return c.toDataURL('image/png').split(',')[1]}""",[s,pad,round_,mono]); open(f'{R}/icons/{n}','wb').write(base64.b64decode(j))
        await ico('icon-192.png',192); await ico('icon-512.png',512); await ico('maskable-512.png',512,.12,False); await ico('apple-touch-icon.png',180,.04,False); await ico('badge.png',96,0,True,True)
        print(len(ids),'páginas',tot//1024//1024,'MB, promedio',tot//len(ids)//1024,'KB'); await b.close()
asyncio.run(main())
