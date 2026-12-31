"""Los planes ya empezados no pueden cambiar al publicar una versión nueva.
Compara, con planes a medio leer guardados por versiones anteriores (estados-*.json), la app de esa versión contra la actual.
Uso: python3 src/pruebas/planes_viejos.py VIEJA.html [--guardar 1.1.4]   (VIEJA.html = git show TAG:index.html)"""
import asyncio, glob, json, os, shutil, sys
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(os.path.dirname(D)); OLD=os.path.abspath(sys.argv[1])
CREAR='''()=>{const out={};calSheet=()=>{};
 for(const t of TEMPLATES) for(const dated of [1,0]){ self.__hoy='2027-01-04'; S=blank(); S.created=S.seen=today(); S.base=null; S.name='Ana'; S.friends=[{id:'a',n:'Juan',p:'5491111111111',last:'2027-01-08'},{id:'b',n:'Eva',p:'5491122222222'}];
  if(t.c.mode==='genero'&&dated===0) S.msgs={cuentas:'Hola {amigo}, leí {lectura}\\n👉 {link}'};
  A.tpl({dataset:{id:t.id}}); ui.w.c.dated=dated; if(t.id==='anio')ui.w.c.days=[1,3,5]; if(t.id==='genero'&&dated===0){ui.w.c.daily={SAL:1,PRO:1};ui.w.c.matrix=autoMatrix([1,2,3,4,5],GENRES.map(g=>g.id))} A.wmake();
  for(let i=0;i<9;i++){self.__hoy=addDays('2027-01-04',i);rollover();if(i===4||i===6)continue;const p=plan(),k=currentIdx(p,today());if(k<0)continue;p.days[k].u.forEach((_,j)=>{if(!(i===8&&j>0))setUnit(p,k,j,true)})}
  out[t.id+(dated?'':'-ritmo')]=JSON.stringify(S)} return out}'''
MIRAR='''(txt)=>{const load=()=>{self.__hoy='2027-01-12';S=hydrate(JSON.parse(txt));rollover()},clean=(p)=>p&&JSON.stringify([p.cfg.mode,p.cfg.days,p.cfg.matrix,p.name,p.dated,p.tracks,p.wd,p.days,p.fin]),o={};
 load();o.igual=clean(plan())===clean(JSON.parse(txt).plans[0]);o.plan=clean(plan());o.nums=JSON.stringify([S.xp,S.jar,S.shields,S.ach,S.books,S.act,S.cv,streak(),levelOf(S.xp),planStats(plan(),today()),currentIdx(plan(),today())]);
 o.textos=plan().days.slice(0,60).map(d=>dayLabel(d)+'|'+dayLabel(d,1)+'|'+d.u.map(u=>uName(u)).join()).join('\\n');
 self.__hoy='2027-01-20';rollover();o.dia=JSON.stringify([streak(),S.shields,planStats(plan(),today()),currentIdx(plan(),today())]);
 for(const m of ['repartir','correr','saltear']) o['reacomodar '+m]=clean(replan(plan(),today(),m));
 o.ajustar=clean(replan(plan(),today(),'repartir',{days:plan().cfg.days,matrix:plan().cfg.matrix,end:addDays(lastDate(plan()),30)}));
 {const p=plan(),k=p.days.findIndex(d=>!dayClosed(d));p.days[k].u.forEach((_,j)=>setUnit(p,k,j,true));o.marcar=JSON.stringify([S.xp,S.jar,S.act,S.cv]);p.days[k].u.forEach((_,j)=>setUnit(p,k,j,false));o.desmarcar=JSON.stringify([S.xp,S.jar,S.cv])}
 return o}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=shutil.which('google-chrome') or None); bad=0
        async def pg(f): g=await b.new_page(); g.on('pageerror',lambda e:print('ERROR',e)); await g.add_init_script("window.__hoy='2027-01-04'"); await g.goto('file://'+f); await g.wait_for_timeout(400); return g
        v=await pg(OLD); n=await pg(R+'/miel.html')
        if '--guardar' in sys.argv: json.dump(await v.evaluate(CREAR),open(f'{D}/estados-{sys.argv[sys.argv.index("--guardar")+1]}.json','w'),ensure_ascii=False)
        tot=0
        for f in sorted(glob.glob(D+'/estados-*.json')):
            for k,t in json.load(open(f)).items():
                a=await v.evaluate(MIRAR,t); c=await n.evaluate(MIRAR,t); tot+=1; d=[x for x in a if a[x]!=c[x]]
                if d or not c['igual']: bad+=1; print('*** CAMBIÓ',os.path.basename(f),k,d,c['igual'])
        print(f'{tot} planes empezados,',bad,'con cambios'); await b.close(); sys.exit(1 if bad else 0)
asyncio.run(main())
