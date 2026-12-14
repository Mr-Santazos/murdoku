#!/bin/sh
# Crea /tmp/dbg.html y /tmp/dbg_gh.html (copias de depuración con window.__dbg y fuentes locales de @fontsource en /tmp/pp/node_modules).
# Preparación: mkdir /tmp/pp; cd /tmp/pp; npm i puppeteer-core@23 @fontsource/playfair-display @fontsource/eb-garamond @fontsource/im-fell-english @fontsource/cinzel-decorative
# crea /tmp/dbg.html (claude.ai) y /tmp/dbg_gh.html (GitHub) con window.__dbg
cd /home/claude/murdoku/dev && python3 build.py >/dev/null && python3 build_gh.py >/dev/null
for f in murdoku.html:/tmp/dbg.html gh/index.html:/tmp/dbg_gh.html; do src=${f%%:*}; dst=${f##*:}
python3 - "$src" "$dst" <<'PY'
import sys
h=open(sys.argv[1]).read()
F="function draw(){"
assert F in h
h=h.replace(F,"window.__dbg={g:()=>G,s:()=>S,draw:()=>draw(),ng:(d,o,sc)=>newGame(d,sc||'',o),win:()=>{S.place=G.pos.slice();check()},ed:()=>ED,chk:()=>edChk,pz:()=>PZ,pzDraw:()=>pzDraw(),theme:t=>applyTheme(t),acc:()=>accuse(),cf:()=>cloudFavs,nb:()=>notebookScreen(),st:()=>loadStats(),com:()=>COM,why:()=>comWhy,cc:r=>comCase(r),ev:s=>eval(s)};"+F,1)
fp='/tmp/pp/node_modules/@fontsource/'
css="".join(f"@font-face{{font-family:'{n}';font-weight:{w};font-style:{s};src:url(file://{fp}{d}/files/{d}-latin-{w}-{s}.woff2)}}" for n,d,w,s in [('Playfair Display','playfair-display',700,'normal'),('Playfair Display','playfair-display',900,'normal'),('EB Garamond','eb-garamond',400,'normal'),('EB Garamond','eb-garamond',600,'normal'),('EB Garamond','eb-garamond',700,'normal'),('EB Garamond','eb-garamond',400,'italic'),('IM Fell English','im-fell-english',400,'normal'),('IM Fell English','im-fell-english',400,'italic'),('Cinzel Decorative','cinzel-decorative',700,'normal')])
h=h.replace('<style>','<style>'+css,1)
# navegador en español: desde que los cuatro idiomas están completos el juego sigue el idioma del navegador, y estas pruebas buscan textos en español
h=h.replace('<style>',"<script>try{Object.defineProperty(navigator,'languages',{get:()=>['es-ES']});Object.defineProperty(navigator,'language',{get:()=>'es-ES'})}catch(e){}</script><style>",1)
open(sys.argv[2],'w').write(h)
PY
done
rm -f c[0-9].js gh/c[0-9].js gh/index.html
