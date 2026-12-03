import json
PAL='181425 262b44 3a4466 5a6988 8b9bb4 c0cbdc ffffff 3e2731 733e39 b86f50 e4a672 ead4aa d77643 be4a2f a22633 e43b44 f77622 feae34 fee761 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 68386c b55088 f6757a e8b796 c28569 ff0044'.split()
I={h:i for i,h in enumerate(PAL)}
ramps=['181425 262b44 3a4466 5a6988 8b9bb4 c0cbdc ffffff','3e2731 733e39 b86f50 e4a672 ead4aa','c28569 e8b796 ead4aa','a22633 e43b44 f6757a e8b796','be4a2f d77643 f77622 feae34 fee761','193c3e 265c42 3e8948 63c74d','124e89 0099db 2ce8f5 ffffff','3e2731 68386c b55088 f6757a','a22633 ff0044 f6757a']
up={};dn={}
for r in ramps:
  r=[I[h] for h in r.split()]
  for a,b in zip(r,r[1:]):
    up.setdefault(a,b);dn.setdefault(b,a)
G=json.load(open('grids.json'));R=20;O={}
for k,g in G.items():
  h=g[:]
  for i,v in enumerate(g):
    if v<=0: continue
    x,y=i%R,i//R
    u=g[i-R] if y>0 else -1; d=g[i+R] if y<R-1 else -1
    if u in (0,-1) and v in up and y>0: h[i]=up[v]
    elif d in (0,-1) and v in dn: h[i]=dn[v]
  O[k]=h
json.dump(O,open('grids2.json','w'))
