const p=require('/tmp/pp/node_modules/puppeteer-core');const W=ms=>new Promise(r=>setTimeout(r,ms));
const FONTS=`@font-face{font-family:'Press Start 2P';src:url(file:///home/claude/thumb/node_modules/@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff2)}@font-face{font-family:'Press Start 2P';src:url(file:///home/claude/thumb/node_modules/@fontsource/press-start-2p/files/press-start-2p-latin-ext-400-normal.woff2);unicode-range:U+0100-024F}@font-face{font-family:'Pixelify Sans';src:url(file:///home/claude/px/node_modules/@fontsource/pixelify-sans/files/pixelify-sans-latin-400-normal.woff2)}@font-face{font-family:'Pixelify Sans';font-weight:700;src:url(file:///home/claude/px/node_modules/@fontsource/pixelify-sans/files/pixelify-sans-latin-700-normal.woff2)}`;
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--lang=es-ES','--allow-file-access-from-files'],protocolTimeout:300000});const pg=await b.newPage();await pg.setViewport({width:400,height:860,deviceScaleFactor:2});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file:///tmp/dbg2.html');await pg.addStyleTag({content:FONTS});
const sc=process.argv[2]||'';
await pg.evaluate(async sc=>{localStorage.clear();applyTheme('pixel');start();await __dbg.ng(sc?'agatha':'medio',{seed:4242},sc);document.querySelector('#bPlay')?.click();const G=__dbg.g(),S=__dbg.s();[0,1,2,3].forEach(i=>S.place[i]=G.pos[i]);
 const free=G.cells.filter(i=>!G.pos.includes(i)&&!G.obj[i]);S.marks.add(free[0]);S.marks.add(free[1]);S.notes.set(free[2],[4,5]);S.cell=free[3];__dbg.draw()},sc);await W(1500);
const el=await pg.$('#board');await el.scrollIntoView();await W(300);await el.screenshot({path:'/home/claude/shot/pxb'+(sc||'')+'.png'});
const pcs=await pg.$$('.pc');if(pcs[2]){await pcs[2].scrollIntoView();await W(500);await pcs[2].screenshot({path:'/home/claude/shot/pxpc.png'})}
await pg.evaluate(()=>window.scrollTo(0,0));await W(200);await pg.screenshot({path:'/home/claude/shot/pxtop.png'});
console.log(errs);await b.close()})();
