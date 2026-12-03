import json,sys
from PIL import Image,ImageDraw
PAL='181425 262b44 3a4466 5a6988 8b9bb4 c0cbdc ffffff 3e2731 733e39 b86f50 e4a672 ead4aa d77643 be4a2f a22633 e43b44 f77622 feae34 fee761 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 68386c b55088 f6757a e8b796 c28569 ff0044'.split()
pal=[tuple(int(h[i:i+2],16) for i in (0,2,4)) for h in PAL]
G=json.load(open(sys.argv[1]));R=int(sys.argv[2]) if len(sys.argv)>2 else 20;sc=6;cols=11
ks=list(G);rows=(len(ks)+cols-1)//cols
im=Image.new('RGB',(cols*(R*sc+8),rows*(R*sc+20)),(200,190,170));d=ImageDraw.Draw(im)
for n,k in enumerate(ks):
  ox=(n%cols)*(R*sc+8);oy=(n//cols)*(R*sc+20)
  for i,v in enumerate(G[k]):
    if v<0: continue
    x=i%R;y=i//R;d.rectangle([ox+x*sc,oy+y*sc,ox+x*sc+sc-1,oy+y*sc+sc-1],fill=pal[v])
  d.text((ox,oy+R*sc+2),k.split('.')[1][:16],fill=(0,0,0))
im.save(sys.argv[3] if len(sys.argv)>3 else 'sheet.png');print(im.size)
