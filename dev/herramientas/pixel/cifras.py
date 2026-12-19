# Redibuja el 2 y el 5 de Pixelify Sans (estilo pixel) y genera las @font-face de 'Murdoku Pixel' en face.css.
# Necesita: pip install fonttools brotli; npm i @fontsource/pixelify-sans en /tmp/pp. Pegar face.css tras <style> en dev/murdoku.html.
import sys,base64
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools import subset
G={'two':[".###.","#...#","....#","...#.","..#..",".#...","#####"],
   'five':["#####","#....","#....","####.","....#","#...#",".###."]}
P={400:(60,161,423,525,-12,88,530,631),600:(61,179,417,536,-11,113,511,636)}
out={}
for w,(L,l2,r2,R,B,b2,t2,T) in P.items():
    src=f'/tmp/pp/node_modules/@fontsource/pixelify-sans/files/pixelify-sans-latin-{w}-normal.woff2'
    f=TTFont(src); gs=f.getGlyphSet()
    xs=[L,l2]+[round(l2+(r2-l2)*i/3) for i in (1,2)]+[r2,R]
    ys=[B,b2]+[round(b2+(t2-b2)*i/5) for i in (1,2,3,4)]+[t2,T]
    for g,rows in G.items():
        pen=TTGlyphPen(gs)
        for r,row in enumerate(rows):
            y0,y1=ys[6-r],ys[7-r]
            c=0
            while c<5:
                if row[c]=='#':
                    e=c
                    while e<5 and row[e]=='#': e+=1
                    x0,x1=xs[c],xs[e]
                    pen.moveTo((x0,y0));pen.lineTo((x0,y1));pen.lineTo((x1,y1));pen.lineTo((x1,y0));pen.closePath()
                    c=e
                else: c+=1
        f['glyf'][g]=pen.glyph()
    # vertical joins between runs in adjacent rows overlap nothing (they share edges) – fine.
    f['name'].setName('Murdoku Pixel',1,3,1,0x409)
    o=subset.Options(); o.flavor='woff2'; o.layout_features=[]; o.name_IDs=['*']
    s=subset.Subsetter(o); s.populate(unicodes=[0x32,0x35]); s.subset(f)
    p=f'./mp{w}.woff2'; o2=subset.Options(); o2.flavor='woff2'
    subset.save_font(f,p,o2)
    out[w]=base64.b64encode(open(p,'rb').read()).decode()
    print(w,len(out[w]))
css=''.join("@font-face{font-family:'Murdoku Pixel';font-weight:%d;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:U+32,U+35}"%(w,b) for w,b in out.items())
open('./face.css','w').write(css)
