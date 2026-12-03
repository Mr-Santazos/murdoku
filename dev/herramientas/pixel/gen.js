const p=require(process.env.PUPPETEER||'/home/claude/thumb/node_modules/puppeteer-core');const fs=require('fs');
const PAL='181425 262b44 3a4466 5a6988 8b9bb4 c0cbdc ffffff 3e2731 733e39 b86f50 e4a672 ead4aa d77643 be4a2f a22633 e43b44 f77622 feae34 fee761 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 68386c b55088 f6757a e8b796 c28569 ff0044'.split(' ');
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],protocolTimeout:600000});const pg=await b.newPage();
await pg.goto('file:///tmp/dbg2.html');
const out=await pg.evaluate(async(PAL,RES,ALL)=>{
 const pal=PAL.map(h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]);
 const near=(r,g,b)=>{let bi=0,bd=1e9;pal.forEach((c,i)=>{const rm=(r+c[0])/2,dr=r-c[0],dg=g-c[1],db=b-c[2];const d=(2+rm/256)*dr*dr+4*dg*dg+(2+(255-rm)/256)*db*db;if(d<bd){bd=d;bi=i}});return bi};
 const one=async(mk)=>{const S=RES*4;const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="${S}" height="${S}">${mk}</svg>`;
  const img=new Image();await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
  const cv=document.createElement('canvas');cv.width=S;cv.height=S;const x=cv.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,S,S).data;
  const grid=[];for(let gy=0;gy<RES;gy++)for(let gx=0;gx<RES;gx++){const cnt={};let op=0;for(let yy=0;yy<4;yy++)for(let xx=0;xx<4;xx++){const k=((gy*4+yy)*S+gx*4+xx)*4;if(d[k+3]<128)continue;op++;const i=near(d[k],d[k+1],d[k+2]);cnt[i]=(cnt[i]||0)+1}
    if(op<7){grid.push(-1);continue}let bi=-1,bc=-1;for(const i in cnt)if(cnt[i]>bc){bc=cnt[i];bi=+i}grid.push(bi)}
  // contorno
  const g2=grid.slice();for(let y=0;y<RES;y++)for(let xx=0;xx<RES;xx++){const k=y*RES+xx;if(grid[k]>=0)continue;const nb=[[0,1],[0,-1],[1,0],[-1,0]].some(([dx,dy])=>{const X=xx+dx,Y=y+dy;return X>=0&&Y>=0&&X<RES&&Y<RES&&grid[Y*RES+X]>=0&&grid[Y*RES+X]!==0});if(nb)g2[k]=0}
  return g2};
 const res={};const src={...Object.fromEntries(Object.entries(ORIG.OB).map(([k,v])=>['OB.'+k,v])),...Object.fromEntries(Object.entries(ORIG.DECO).map(([k,v])=>['DECO.'+k,v])),...Object.fromEntries(Object.entries(ORIG.WICON).map(([k,v])=>['WICON.'+k,v]))};
 for(const k in src){if(!ALL&&PXS[k])continue;try{res[k]=await one(src[k])}catch(e){res[k]=null}}return res},PAL,20,!!process.env.TODOS);
fs.writeFileSync('grids.json',JSON.stringify(out));console.log(Object.keys(out).length,Object.values(out).filter(v=>!v).length);await b.close()})();
