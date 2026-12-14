const p=require('/tmp/pp/node_modules/puppeteer-core');const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--lang=es-ES'],protocolTimeout:300000});const pg=await b.newPage();await pg.setViewport({width:400,height:860,deviceScaleFactor:2});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));const DB={};const calls=[];
await pg.setRequestInterception(true);pg.on('request',r=>{if(r.url().includes('script.google.com')){const q=JSON.parse(r.postData()||'{}');calls.push(q.a+':'+(q.col||''));let res={ok:true};
  if(q.a==='put'){DB[q.col+'/'+q.doc]={doc:q.doc,data:q.data};res={ok:true,doc:DB[q.col+'/'+q.doc]}}else if(q.a==='get'){res={ok:true,doc:DB[q.col+'/'+q.doc]||null}}else if(q.a==='list'){res={ok:true,docs:[]}}
  r.respond({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(res)})}else r.continue()});
await pg.goto('file:///tmp/ghdbg.html');
await pg.evaluate(async()=>{localStorage.clear();__dbg.st();await __dbg.ng('facil',{seed:111});document.querySelector('#bPlay')?.click()});await W(300);
// abandonar: nueva partida sin acabar (guardNew confirm?) -> simulamos: limpiar guardado y empezar otra
await pg.evaluate(async()=>{localStorage.removeItem('murdoku-save-v1');await __dbg.ng('medio',{seed:222});document.querySelector('#bPlay')?.click();const G=__dbg.g(),S=__dbg.s();G.pos.forEach((c,i)=>S.place[i]=c);__dbg.draw();__dbg.acc();document.querySelector(`#mbox .acc button[data-p="${G.murderer}"]`).click()});await W(800);
await pg.evaluate(async()=>{document.querySelector('#modal').classList.remove('open');await __dbg.ng('dificil',{seed:333});document.querySelector('#bPlay')?.click()});await W(300);
await pg.evaluate(()=>{__dbg.st();document.querySelector('[data-go="book"]').click()});await W(600);
await pg.evaluate(()=>{document.querySelectorAll('[data-fav]')[1].click()});await W(1500);
await pg.screenshot({path:'/home/claude/shot/nb1.png',fullPage:true});
const st1=await pg.evaluate(()=>JSON.parse(localStorage.getItem('murdoku-cuaderno')).map(x=>x.st+':'+x.code+':'+!!x.fav));
// simular borrado de datos y recuperación
const rec=await pg.evaluate(()=>__dbg.cf().code());
await pg.evaluate(()=>{localStorage.clear();window.__favPulled=0;__dbg.nb()});await W(800);
await pg.evaluate((rec)=>{document.querySelector('#bRec').click();document.querySelector('#recIn').value=rec;document.querySelector('#rGo').click()},rec);await W(1500);
await pg.screenshot({path:'/home/claude/shot/nb2.png'});
const st2=await pg.evaluate(async()=>[localStorage.getItem('murdoku-player'),JSON.stringify(await __dbg.cf().load()),localStorage.getItem('murdoku-cuaderno'),document.querySelector('#recErr')?.textContent]);console.log(JSON.stringify(Object.keys(DB)));
console.log(st1,rec,st2,calls,errs);await b.close()})();
