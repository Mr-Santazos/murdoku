// Fallos y sugerencias (14-12-2026): claude.ai con base de datos falsa y GitHub con el Apps Script v5 (y v4) ejecutado en node.
// Uso: cp gas.js /tmp/pp/gas.js; cp <Codigo.gs de la v4> /tmp/Codigo_v4.gs; NODE_PATH=$(npm root -g) node reportes.js (Playwright, Pixel 7). Capturas en /tmp/shots.
const {chromium,devices}=require('playwright');const make=require('/tmp/pp/gas.js');const fs=require('fs'),vm=require('vm');
const REPO=require('path').resolve(__dirname,'../../..');const W=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
(async()=>{const br=await chromium.launch();const errs=[];
 const mem={};
 async function page(file,{uid,name,theme,dark,shot2}={}){const ctx=await br.newContext({...devices['Pixel 7'],colorScheme:dark?'dark':'light',deviceScaleFactor:shot2?2:1});const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(file+': '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|net::/.test(m.text()))errs.push(file+' consola: '+m.text())});
  if(uid){await pg.exposeFunction('__db',(op,p,d)=>{if(op==='get')return JSON.stringify(mem[p]??null);if(op==='set'){if(!p.startsWith('reportes/'+uid))return JSON.stringify('DENY');mem[p]=JSON.parse(d);return JSON.stringify('ok')}
    if(op==='list'){if(uid!=='dueno')return JSON.stringify('DENY');return JSON.stringify(Object.entries(mem).filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>[k.split('/')[1],v]))}});
   await pg.addInitScript(uid=>{const doc=p=>({get:async()=>{const v=JSON.parse(await window.__db('get',p));return{exists:v!==null,data:()=>v}},set:async d=>{const r=JSON.parse(await window.__db('set',p,JSON.stringify(d)));if(r==='DENY'){const e=new Error('permiso');e.code='permission_denied';throw e}}});
    const db={doc,collection:c=>({limit:()=>({get:async()=>{const r=JSON.parse(await window.__db('list',c));if(r==='DENY'){const e=new Error('permiso');e.code='permission_denied';throw e}return{docs:r.map(([id,v])=>({id,exists:true,data:()=>v}))}}})})};
    window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>uid,me:async()=>({name:uid}),profiles:async()=>({})}:null}},uid)}
  await pg.addInitScript(([n,t])=>{if(!sessionStorage.getItem('ini')){localStorage.clear();sessionStorage.setItem('ini',1);if(n)localStorage.setItem('murdoku-alias',JSON.stringify(n));if(t)localStorage.setItem('murdoku-theme',JSON.stringify(t));localStorage.setItem('murdoku-tutorial','1')}},[name,theme]);
  return{pg,ctx}}
 const goRep=async pg=>{await pg.click('.hmenu [data-go="opts"]');await W(400);await pg.click('#mbox [data-go="report"]');await W(400)};
 const send=async pg=>{await pg.click('#rpS');await W(900)};
 // ---------- claude.ai ----------
 const file='file://'+REPO+'/dev/murdoku.html';
 {const{pg,ctx}=await page(file,{uid:'ana',name:'Ana la Sabueso',shot2:true});await pg.goto(file);await W(1200);
  const themeK=await pg.evaluate(()=>typeof THEME_K!=='undefined'?THEME_K:null);
  await pg.click('.hmenu [data-go="opts"]');await W(500);await pg.screenshot({path:'/tmp/shots/1-opciones.png'});
  await pg.click('#mbox [data-go="report"]');await W(400);
  await send(pg);ok('vacío: aviso',(await pg.textContent('#rpE')).includes('Escribe'));
  await pg.fill('#rpM','En el caso del día, al tocar el cadáver para descartar su fila, a veces no se tacha la declaración.');await W(200);
  await pg.screenshot({path:'/tmp/shots/2-formulario.png'});
  await send(pg);ok('enviado claude',!!(await pg.$('.rpok')));await pg.screenshot({path:'/tmp/shots/3-gracias.png'});
  const d=mem['reportes/ana'];ok('doc claude',d&&d.n==='Ana la Sabueso'&&d.r.length===1&&d.r[0].tp==='fallo'&&d.r[0].st==='clasico'&&d.r[0].lg==='es'&&/Android/.test(d.r[0].nav));
  await pg.click('#rpN');await W(300);await pg.click('[data-rk="idea"]');await pg.fill('#rpM','Me gustaría un modo con casos más largos.');await send(pg);ok('demasiado seguido',(await pg.textContent('#rpE')).includes('Espera'));
  await pg.evaluate(()=>window.__repAt=0);await send(pg);ok('segundo',mem['reportes/ana'].r.length===2&&mem['reportes/ana'].r[1].tp==='idea');
  // borrador conservado
  await pg.click('#rpN');await W(300);await pg.fill('#rpM','Texto a medias');await pg.click('#mbox [data-close]');await goRep(pg);ok('borrador conservado',(await pg.inputValue('#rpM'))==='Texto a medias');
  await pg.click('#mbox [data-back]');await W(300);ok('volver a Opciones',(await pg.textContent('#mbox h2'))==='Opciones');await ctx.close()}
 // usuario sin permiso de escritura
 {const{pg,ctx}=await page(file,{uid:'zz',name:''});await pg.addInitScript(()=>{const u=window.claude.use;window.claude.use=async n=>{const r=await u(n);if(n!=='db')return r;return{...r,doc:p=>({get:r.doc(p).get,set:async()=>{const e=new Error('x');e.code='permission_denied';throw e}})}}});
  await pg.goto(file);await W(1000);await goRep(pg);ok('sin nombre: aviso',(await pg.textContent('#mbox')).includes('«Detective»'));await pg.fill('#rpM','Hola, esto es una prueba');await send(pg);ok('sin permiso: mensaje',(await pg.textContent('#rpE')).includes('no puede'));await ctx.close()}
 // estilos: pastel oscuro y pixel, cyberpunk
 for(const [t,dk] of [['cozy',true],['pixel',false],['cyber',false],['noir',false]]){const{pg,ctx}=await page(file,{uid:'bru'+t,name:'Bruno',theme:t,dark:dk,shot2:true});await pg.goto(file);await W(1200);await goRep(pg);await pg.click('[data-rk="idea"]');await pg.fill('#rpM','Estaría bien poder elegir el tamaño del tablero en el caso del día.');await pg.screenshot({path:`/tmp/shots/4-${t}${dk?'-oscuro':''}.png`});await send(pg);ok('enviado '+t,!!(await pg.$('.rpok'))&&mem['reportes/bru'+t].r[0].st===t);await pg.screenshot({path:`/tmp/shots/5-${t}-gracias.png`});await ctx.close()}
 // dueño: lista en moderación
 mem['reportes/ana'].r[0].m='Línea 1\n<b>no es html</b>';
 {const{pg,ctx}=await page(file,{uid:'dueno',name:'Daniel',shot2:true});await pg.goto(file);await W(1000);await pg.evaluate(()=>{sheetStack=[];comModSheet()});await W(300);await pg.click('#cmRp');await W(800);
  const n=await pg.$$eval('.rpit',x=>x.length);ok('lista del dueño: '+n,n===6);ok('sin html',!(await pg.$('.rpit b b')));await pg.screenshot({path:'/tmp/shots/6-recibidos.png'});await pg.click('#rpB');await W(300);ok('vuelve a moderación',(await pg.textContent('#mbox h2'))==='Moderación');await ctx.close()}
 {const{pg,ctx}=await page(file,{uid:'bru',name:'B'});await pg.goto(file);await W(1000);await pg.evaluate(()=>{sheetStack=[];comModSheet()});await W(300);await pg.click('#cmRp');await W(800);ok('otro no puede leer',(await pg.textContent('#mbox')).includes('No se han podido'));await ctx.close()}
 // ---------- GitHub ----------
 const gfile='file://'+REPO+'/index.html';
 for(const ver of ['v5','v4']){const g=make(ver==='v5'?REPO+'/dev/gh/Codigo.gs':'/tmp/Codigo_v4.gs');
  const{pg,ctx}=await page(gfile,{name:'Lucía',theme:'acuarela',shot2:ver==='v5'});
  await ctx.route(/script\.google/,async rt=>{const req=rt.request();const body=req.method()==='POST'?req.postData():'{}';await rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify(g.post(body))})});
  await ctx.route(/sw\.js|manifest/,rt=>rt.abort());
  await pg.goto(gfile);await W(1200);await goRep(pg);await pg.click('[data-rk="otro"]');await pg.fill('#rpM','=SUMA(1;2) ¡Me encanta el juego!');if(ver==='v5')await pg.screenshot({path:'/tmp/shots/7-github.png'});await send(pg);
  ok('github '+ver+' enviado',!!(await pg.$('.rpok')));
  if(ver==='v5'){const R=g.sheets.reportes.rows;console.log(JSON.stringify(R[1]));ok('fila v5',R[1][2]==='Lucía'&&R[1][3]==='Otra cosa'&&R[1][4]==="'=SUMA(1;2) ¡Me encanta el juego!"&&R[1][5]==='acuarela');
   ok('jugadores con nombre',g.sheets.jugadores.rows[1][5]==='Lucía')}
  else{ok('v4 a e_reportes',g.sheets.e_reportes&&g.sheets.e_reportes.rows.length===2);console.log(JSON.stringify(g.sheets.e_reportes.rows))}
  await ctx.close()}
 console.log('errores:',errs.length?errs:'ninguno');await br.close()})();
