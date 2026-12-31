import re
h=open('murdoku.html').read();head=h[:h.index('<script id="eng">')]
src=lambda f:open('src/'+f).read()
# creador.js va dentro del bloque de ui.js (justo antes del start() final del bloque principal) para compartir sus variables
CREADOR=['creador.js','piezas.js','declaraciones.js','mecanicas.js','comunidad.js','tutorial.js','reportes.js','atras.js']  # el creador de casos, en este orden
def ui():
  u=src('ui.js');k=u.index('\nstart();\n}\n');return u[:k+1]+''.join(src(f) for f in CREADOR)+u[k:]
out=head+'<script id="eng">\nconst range=n=>[...Array(n).keys()];\n'+src('ob_old.js')+src('ob_new.js')+src('engine.js')+src('data2.js')+src('diario.js')+'\n</script>\n<script>\n'+src('px.js')+src('avatar_mas.js')+src('render.js')+src('estilos.js')+'\n</script>\n<script>\n'+src('i18n.js')+src('textos.js')+src('generador_tr.js')+ui()+'\n</script>\n</body>\n</html>\n'
open('murdoku.html','w').write(out)
for k,m in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',out,re.S)):open(f'c{k}.js','w').write(m)
