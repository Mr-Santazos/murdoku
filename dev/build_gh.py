import re
# Construye la versión de GitHub (gh/index.html) desde src/ y gh/solo_github.js.
# Lo propio de GitHub (ranking y nube en la hoja de Google, favoritos en la nube, botón de instalar,
# service worker, cabecera de la PWA) está en gh/solo_github.js y se coloca en ui.js buscando
# código (nombres de funciones y variables), nunca textos, para que traducir ui.js no lo rompa.
U='https://script.google.com/macros/s/AKfycbzUrsRz_80tQTuQQXI5EmYGG4Ga_oOcqf3tlBxv3bBT7PFQDUYH-31Lky-sry2vz2aCAQ/exec'

# secciones de gh/solo_github.js: «//@@ nombre: …» hasta la siguiente
P={}
for m in re.finditer(r'^//@@ (\w+):[^\n]*\n(.*?)(?=^//@@ |\Z)',open('gh/solo_github.js').read(),re.S|re.M):
    P[m.group(1)]=m.group(2)[:-1] if m.group(2).endswith('\n') else m.group(2)
for k in ['servidor','why','cloudFavs','onSolved','homeExtras','repSend','sw','cabecera','css']:
    assert k in P,'falta la sección '+k+' en gh/solo_github.js'

def sub1(pat,rep,s,flags=0):
    """Sustituye la única coincidencia de pat; falla si no hay exactamente una."""
    r,n=re.subn(pat,lambda m:rep(m) if callable(rep) else rep,s,flags=flags)
    assert n==1,f'{n} coincidencias de {pat!r} (tiene que haber una)'
    return r

def fin_funcion(s,i):
    """Posición justo después de la llave que cierra la función que empieza en i."""
    k=s.index('{',i);d=0;q=None
    while True:
        c=s[k]
        if q:
            if c=='\\':k+=1
            elif c==q:q=None
        elif c in '\'"`':q=c
        elif c=='{':d+=1
        elif c=='}':
            d-=1
            if d==0:return k+1
        k+=1

u=open('src/ui.js').read()
# creador.js va dentro del bloque principal de ui.js, justo antes del start() final
k=u.index('\nstart();\n}\n');u=u[:k+1]+''.join(open('src/'+f).read() for f in ['creador.js','piezas.js','declaraciones.js','mecanicas.js','comunidad.js','tutorial.js','reportes.js','atras.js'])+u[k:]

# ranking: la función rkEnv (Claude) se cambia por el bloque de la hoja de Google
assert u.count('async function rkEnv(')==1
i=u.index('async function rkEnv(');j=fin_funcion(u,i)
assert u[j]=='\n'
u=u[:i]+P['servidor'].replace('__SHEETS_URL__',U)+u[j:]

# avisos del ranking (WHY, con la frase tras guardar sin nombre): la llamada entera const WHY=i18nPack('why',{…}); en todos los idiomas
assert u.count("const WHY=i18nPack('why',")==1
i=u.index("const WHY=i18nPack('why',");j=fin_funcion(u,i)
assert u[j:j+2]==');'
u=u[:i]+P['why'].rstrip('\n')+u[j+2:]
assert u.count("const WHY=")==1

# ganchos que la versión de GitHub rellena
for name in ['cloudFavs','onSolved','homeExtras','repSend']:
    u=sub1(r'^let '+name+r'=[^\n]*$',P[name],u,re.M)
# sin nombre de cuenta de Claude en el botón de nombre
u=sub1(r'^[ \t]*if\(!detName\(\)\)rkEnv\(\)\.then\([^\n]*$','',u,re.M)

u+='\n'+P['sw']+'\n'
assert 'Claude' not in u
assert all('Claude' not in open('src/'+f).read() for f in ['i18n.js','textos.js','generador_tr.js'])
assert "const SHEETS_URL='"+U+"'" in u
open('gh/ui_gh.js','w').write(u)  # copia construida, solo para consultarla

h=open('murdoku.html').read()
head=h[:h.index('<script id="eng">')]
head=head.replace('</style>',P['css']+'\n</style>',1).replace('<link rel="artifact-thumbnail" href="thumb.png">','')
head=sub1(r'<title>[^<]*</title>',lambda m:P['cabecera'],head)
src=lambda f:open('src/'+f).read()
out=head+'<script id="eng">\nconst range=n=>[...Array(n).keys()];\n'+src('ob_old.js')+src('ob_new.js')+src('engine.js')+src('data2.js')+src('diario.js')+'\n</script>\n<script>\n'+src('px.js')+src('avatar_mas.js')+src('render.js')+src('estilos.js')+'\n</script>\n<script>\n'+src('i18n.js')+src('textos.js')+src('generador_tr.js')+u+'\n</script>\n</body>\n</html>\n'
open('gh/index.html','w').write(out)
for k,m in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',out,re.S)):open(f'gh/c{k}.js','w').write(m)
print('ok')
