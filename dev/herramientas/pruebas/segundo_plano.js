// El tiempo se para en segundo plano (24-12-2026): cronómetro normal, contrarreloj, partida guardada, resultado final, varios idiomas y GitHub.
// Uso: sh dev/construir.sh; NODE_PATH=$(npm root -g) node segundo_plano.js (Playwright, Pixel 7, reloj simulado). Capturas en /tmp/shots/sp-*.png
// SOLO=2 prueba solo esa combinación (0-4), para lanzarlas en paralelo. VIEJO=/ruta/a/otra.html prueba esa versión en lugar de las dos actuales.
const {chromium,devices}=require('playwright');const fs=require('fs');
const REPO=require('path').resolve(__dirname,'../../..');
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
fs.mkdirSync('/tmp/shots',{recursive:true});
const all=process.env.VIEJO?[[process.env.VIEJO,'/tmp/dbgs_old.html','es']]:[[REPO+'/dev/murdoku.html','/tmp/dbgs.html','es'],[REPO+'/index.html','/tmp/dbgs_gh.html','es'],[REPO+'/index.html','/tmp/dbgs_gh.html','en'],[REPO+'/dev/murdoku.html','/tmp/dbgs.html','pt'],[REPO+'/dev/murdoku.html','/tmp/dbgs.html','it']];
const SOLO=process.env.SOLO,files=(SOLO?[all[+SOLO]]:all).map(([a,b,l])=>[a,SOLO?b.replace('.html',SOLO+'-'+process.pid+'.html'):b,l]);
for(const [src,dst] of files){let h=fs.readFileSync(src,'utf8');const F='function draw(){';if(!h.includes(F))throw 'sin draw';
  h=h.replace(F,"window.__dbg={g:()=>G,s:()=>S,win:()=>{S.place=G.pos.slice();check()},st:()=>loadStats(),ev:s=>eval(s)};"+F);fs.writeFileSync(dst,h)}
const sec=s=>s.split(':').reduce((a,x)=>a*60+ +x,0);
// por http y no file://: con file:// Chrome pierde a veces el localStorage al recargar
const srv=require('http').createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');const f=files.find(x=>x[1]==='/tmp'+q.url);if(f)r.end(fs.readFileSync(f[1]));else{r.statusCode=404;r.end()}});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const br=await chromium.launch();const errs=[];
 for(const [i,[,file,lang]] of files.entries()){console.log('— '+file+' · '+lang);
  const ctx=await br.newContext({...devices['Pixel 7'],locale:lang==='es'?'es-ES':lang});const pg=await ctx.newPage();pg.setDefaultTimeout(8000);pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(lg=>{let hid=false;Object.defineProperty(document,'visibilityState',{get:()=>hid?'hidden':'visible'});Object.defineProperty(document,'hidden',{get:()=>hid});
   window.__vis=h=>{hid=h;document.dispatchEvent(new Event('visibilitychange'))};
   localStorage.setItem('murdoku-tutorial','1');localStorage.setItem('murdoku-idioma',JSON.stringify(lg))},lang);
  await pg.clock.install({time:new Date(2026,11,18,18,0)});await pg.goto(`http://127.0.0.1:${srv.address().port}${file.slice(4)}`);await pg.clock.runFor(1500);
  const wait=s=>pg.clock.runFor(s*1000),jump=s=>pg.clock.fastForward(s*1000),vis=h=>pg.evaluate(h=>__vis(h),h);
  const time=async()=>sec(await pg.textContent('#time')),near=(a,b)=>Math.abs(a-b)<=1;
  const open=async(d,o)=>{await pg.evaluate(([d,o])=>{__dbg.ev(`newGame(${JSON.stringify(d)},'',${JSON.stringify(o)})`)},[d,o]);
   for(let k=0;k<100&&!(await pg.$('#bPlay'));k++){await pg.clock.runFor(200);await new Promise(r=>setTimeout(r,50))}await pg.click('#bPlay')};
  const saved=()=>pg.evaluate(()=>JSON.parse(localStorage.getItem('murdoku-save-v1')).S.el);
  await open('facil',{seed:4242});await wait(20);const a=await time();ok('juega 20 s: '+a,near(a,20));
  if(!i)await pg.screenshot({path:'/tmp/shots/sp-1-antes.png'});
  // con los temporizadores vivos (escritorio) y congelados (Android)
  await vis(true);await wait(300);ok('oculto 5 min con temporizadores: guardado '+await saved(),near(await saved(),20));await vis(false);const b=await time();ok('al volver: '+b,near(b,20));
  await vis(true);await jump(600);await vis(false);const c=await time();ok('oculto 10 min congelado: '+c,near(c,20));
  if(!i)await pg.screenshot({path:'/tmp/shots/sp-2-despues.png'});
  await wait(10);const d=await time();ok('sigue contando al volver: '+d,near(d,30));
  // el navegador cierra la pestaña estando oculta: al continuar, el mismo tiempo
  await vis(true);await jump(900);await pg.reload();await pg.clock.runFor(1500);await pg.evaluate(()=>__dbg.ev('resume()'));const e=await time();ok('recargada y continuada: '+e,near(e,30));
  await vis(true);await jump(300);await vis(false);await wait(5);
  await pg.evaluate(()=>__dbg.win());await pg.clock.runFor(600);const m=await pg.evaluate(()=>__dbg.g().murderer);await pg.click(`#mbox .acc [data-p="${m}"]`);await pg.clock.runFor(1500);
  const t=await pg.evaluate(()=>__dbg.st().solved.at(-1).t);ok('tiempo del resultado: '+t,t>=34&&t<=37);
  if(!i)await pg.screenshot({path:'/tmp/shots/sp-3-resultado.png'});
  // contrarreloj: nadie muere mientras está oculto, y después sí
  await pg.evaluate(()=>document.querySelector('#modal').classList.remove('open'));
  await open('medio',{seed:4242,reloj:true});await wait(10);const kiv=await pg.evaluate(()=>__dbg.g().kiv);const dead=()=>pg.evaluate(()=>__dbg.s().dead.length);
  await vis(true);await jump(kiv*3);await vis(false);await wait(2);ok(`contrarreloj (muerte cada ${kiv} s), oculto ${kiv*3} s: muertos `+await dead(),await dead()===0);
  if(!i)await pg.screenshot({path:'/tmp/shots/sp-4-contrarreloj.png'});
  await wait(kiv-10);ok('jugando ese tiempo sí muere uno: '+await dead(),await dead()===1);
  await ctx.close()}
 ok('sin errores de página '+errs.join(' | '),!errs.length);await br.close();srv.close();if(SOLO)files.forEach(f=>fs.rmSync(f[1]))})().catch(e=>{console.error(e);process.exit(1)});
