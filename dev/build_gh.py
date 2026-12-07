import re
U='https://script.google.com/macros/s/AKfycbzUrsRz_80tQTuQQXI5EmYGG4Ga_oOcqf3tlBxv3bBT7PFQDUYH-31Lky-sry2vz2aCAQ/exec'
u=open('src/ui.js').read()
# creador.js va dentro del bloque principal de ui.js, justo antes del start() final
k=u.index('\nstart();\n}\n');u=u[:k+1]+''.join(open('src/'+f).read() for f in ['creador.js','piezas.js','declaraciones.js','mecanicas.js','comunidad.js'])+u[k:]
g=open('gh/ui_gh.js').read()
# take the server block from the previous gh build
i=g.index("/* === RANKING EN GOOGLE SHEETS ===");j=g.index("// nombres de cuenta de quienes")
server=g[i:j]
i=u.index("async function rkEnv(){");j=u.index("// nombres de cuenta de quienes")
u=u[:i]+server+u[j:]
reps=[("nodb:'El ranking solo funciona con la sesión de Claude iniciada.'","nodb:'El ranking todavía no está conectado a la hoja de Google.'"),
("nowrite:'Tu cuenta puede ver el ranking pero no aparecer en él: solo pueden gua","nowrite:'Este dispositivo no puede escribir en el ranking (clave incorrecta). Si borraste los datos del navegador, pide que borren tu fila de la hoja.',nowrite0:'"),
(" Apareces con el nombre de tu cuenta de Claude; puedes elegir otro en la pantalla de inicio."," Apareces como «Detective»; elige tu nombre en la pantalla de inicio."),
("let cloudFavs=null; // la versión con servidor guarda los favoritos en la hoja","let cloudFavs={save:list=>nube.put('favoritos',{favs:list},{doc:rkIds().id,public:false}),load:()=>nube.get('favoritos',rkIds().id).then(d=>(d&&d.data&&d.data.favs)||[]),code:()=>{const{id,key}=rkIds();return(id+key).match(/.{1,6}/g).join('-')},restore:c=>{const h=String(c||'').toLowerCase().replace(/[^0-9a-f]/g,'');if(h.length!==72)return false;store.set('murdoku-player',h.slice(0,24));store.set('murdoku-key',h.slice(24));return true}};"),
("let onSolved=()=>{}; // la versión con servidor la sustituye para guardar cada partida","let onSolved=e=>{if(!/^https:/.test(SHEETS_URL))return;const go=()=>nube.log('partidas',{...e,nombre:detName()||'Detective'}).catch(()=>{});go()};"),
]
for a,b in reps:
    assert a in u,a[:50];u=u.replace(a,b,1)
k=u.index("  if(!detName())rkEnv().then(env=>");e=u.index("\n",k);u=u[:k]+u[e:]
inst=r"""let homeExtras=()=>{const app=document.getElementById('app');if(!app||matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
  app.insertAdjacentHTML('beforeend',`<div class="instrow"><button class="hm" id="bInstall"><b>Instalar Murdoku</b><span>Como una app en tu pantalla de inicio, con su icono y sin barra del navegador</span></button></div>`);
  document.getElementById('bInstall').onclick=async()=>{const ev=window.__instEv;
    if(ev){ev.prompt();try{const r=await ev.userChoice;if(r.outcome==='accepted'){window.__instEv=null;const b=document.getElementById('bInstall');if(b)b.closest('.instrow').remove()}}catch(e){}return}
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    sheetStack=[];sheet('Instalar Murdoku',`<div class="story">${ios?'<p>En iPhone o iPad, abre esta página en <b>Safari</b>, pulsa el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba) y elige <b>Añadir a pantalla de inicio</b>.</p>':'<p>Tu navegador no ha ofrecido la instalación automática. Abre el menú del navegador (los tres puntos) y elige <b>Instalar app</b> o <b>Añadir a pantalla de inicio</b>.</p><p>En Brave y Chrome para Android funciona así; en el ordenador, busca el icono de instalar a la derecha de la barra de direcciones.</p>'}</div>`)}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__instEv=e});
addEventListener('appinstalled',()=>{window.__instEv=null;const b=document.getElementById('bInstall');if(b)b.closest('.instrow').remove()});"""
a2="let homeExtras=()=>{}; // la versión instalable añade aquí el botón de instalar"
assert a2 in u;u=u.replace(a2,inst,1)

u+="\nif('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));\n"
assert 'Claude' not in u
assert "const SHEETS_URL='"+U+"'" in u
open('gh/ui_gh.js','w').write(u)
h=open('murdoku.html').read()
head=h[:h.index('<script id="eng">')]
head=head.replace('</style>','.instrow{margin:22px 0 8px}.instrow .hm{border-style:dashed}\n</style>',1).replace('<link rel="artifact-thumbnail" href="thumb.png">','').replace('<title>Murdoku: casos generados</title>','<title>Murdoku: ¿quién lo mató?</title>\n<link rel="manifest" href="manifest.json">\n<meta name="theme-color" content="#1d2e25">\n<link rel="icon" type="image/png" href="icon-192.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<meta name="description" content="Puzles de asesinato resueltos por deducción.">')
src=lambda f:open('src/'+f).read()
out=head+'<script id="eng">\nconst range=n=>[...Array(n).keys()];\n'+src('ob_old.js')+src('ob_new.js')+src('engine.js')+src('data2.js')+src('diario.js')+'\n</script>\n<script>\n'+src('px.js')+src('render.js')+src('estilos.js')+'\n</script>\n<script>\n'+u+'\n</script>\n</body>\n</html>\n'
open('gh/index.html','w').write(out)
for k,m in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',out,re.S)):open(f'gh/c{k}.js','w').write(m)
print('ok')
