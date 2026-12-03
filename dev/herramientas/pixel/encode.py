# Genera dev/src/px.js a partir de grids2.json (salida de gen.js + shade.py)
import json,os
here=os.path.dirname(os.path.abspath(__file__))
G=json.load(open(os.path.join(here,'grids2.json')));CH='abcdefghijklmnopqrstuvwxyzABCDEF'
def enc(g):
  s=[];i=0
  while i<len(g):
    v=g[i];j=i
    while j<len(g) and g[j]==v: j+=1
    c='.' if v<0 else CH[v];n=j-i
    s.append((str(n) if n>1 else '')+c);i=j
  return ''.join(s)
out={k:enc(v) for k,v in G.items()}
PAL='181425 262b44 3a4466 5a6988 8b9bb4 c0cbdc ffffff 3e2731 733e39 b86f50 e4a672 ead4aa d77643 be4a2f a22633 e43b44 f77622 feae34 fee761 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 68386c b55088 f6757a e8b796 c28569 ff0044'
js="const PXPAL='"+PAL+"'.split(' ').map(h=>'#'+h);\n"
js+='const PXS='+json.dumps(out,separators=(',',':'))+';\n'
js+='function pxDecode(s){const o=[];s.replace(/(\\d*)([.a-zA-F])/g,(m,n,c)=>{const v=c===\'.\'?-1:\'abcdefghijklmnopqrstuvwxyzABCDEF\'.indexOf(c);for(let k=0;k<(+n||1);k++)o.push(v)});return o}\nfunction pxSvg(g,R=20,u=60/R,ox=0,oy=0){const by={};for(let y=0;y<R;y++){let x=0;while(x<R){const v=g[y*R+x];let e=x;while(e<R&&g[y*R+e]===v)e++;if(v>=0)(by[v]=by[v]||[]).push(`M${+(ox+x*u).toFixed(2)} ${+(oy+y*u).toFixed(2)}h${+((e-x)*u).toFixed(2)}v${+u.toFixed(2)}h-${+((e-x)*u).toFixed(2)}z`);x=e}}\n  return`<g shape-rendering="crispEdges">${Object.keys(by).map(v=>`<path d="${by[v].join(\'\')}" fill="${PXPAL[v]}"/>`).join(\'\')}</g>`}\n'
open(os.path.join(here,'..','..','src','px.js'),'w').write(js)
print('px.js',len(js))
