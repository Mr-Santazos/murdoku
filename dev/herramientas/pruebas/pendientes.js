// Pestaña «Pendientes» del cuaderno (18-12-2026): casos del día de esta semana sin resolver, jugables y con puntos en el ranking.
// Uso: sh dev/construir.sh; NODE_PATH=$(npm root -g) node pendientes.js (Playwright, Pixel 7). Crea /tmp/dbgp.html y /tmp/dbgp_gh.html. Capturas en /tmp/shots/pend-*.png
const {chromium,devices}=require('playwright');const fs=require('fs');
const REPO=require('path').resolve(__dirname,'../../..');const W=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
fs.mkdirSync('/tmp/shots',{recursive:true});
// copias con window.__dbg (como copia_depuracion.sh, sin fuentes locales)
for(const [src,dst] of [['dev/murdoku.html','/tmp/dbgp.html'],['index.html','/tmp/dbgp_gh.html']]){let h=fs.readFileSync(REPO+'/'+src,'utf8');const F='function draw(){';if(!h.includes(F))throw 'sin draw';
  h=h.replace(F,"window.__dbg={g:()=>G,s:()=>S,win:()=>{S.place=G.pos.slice();check()},st:()=>loadStats(),ev:s=>eval(s)};"+F);fs.writeFileSync(dst,h)}
const NOW=new Date(2026,11,18,18,0); // viernes 18-12-2026: pendientes lun 14, mié 16, jue 17 (el martes 15 está resuelto)
const SK='murdoku-stats-v1',LANG_K='murdoku-idioma';
(async()=>{const br=await chromium.launch();const errs=[];const mem={};
 async function page(file,{uid,lang='es',theme,dark}={}){const ctx=await br.newContext({...devices['Pixel 7'],locale:lang==='es'?'es-ES':lang,colorScheme:dark?'dark':'light',deviceScaleFactor:2});const pg=await ctx.newPage();
  await pg.clock.setFixedTime(NOW);
  pg.on('pageerror',e=>errs.push(file+': '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|net::|Failed to load/.test(m.text()))errs.push(file+' consola: '+m.text())});
  if(uid){await pg.exposeFunction('__db',(op,p,d)=>{if(op==='get')return JSON.stringify(mem[p]??null);if(op==='set'){mem[p]=JSON.parse(d);return JSON.stringify('ok')}
    if(op==='list')return JSON.stringify(Object.entries(mem).filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>[k.split('/')[1],v]))});
   await pg.addInitScript(uid=>{const doc=p=>({get:async()=>{const v=JSON.parse(await window.__db('get',p));return{exists:v!==null,data:()=>v}},set:async d=>{await window.__db('set',p,JSON.stringify(d))},update:async d=>{const v=JSON.parse(await window.__db('get',p))||{};await window.__db('set',p,JSON.stringify({...v,...d}))}});
    const db={doc,collection:c=>({limit:()=>({get:async()=>{const r=JSON.parse(await window.__db('list',c));return{docs:r.map(([id,v])=>({id,exists:true,data:()=>v}))}}})})};
    window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>uid,me:async()=>({name:uid}),profiles:async()=>({})}:null}},uid)}
  await pg.addInitScript(([th,lg,SK,LANG_K])=>{if(!sessionStorage.getItem('ini')){localStorage.clear();sessionStorage.setItem('ini',1);localStorage.setItem('murdoku-alias',JSON.stringify('Ana'));if(th)localStorage.setItem('murdoku-theme',JSON.stringify(th));localStorage.setItem('murdoku-tutorial','1');if(lg!=='es')localStorage.setItem(LANG_K,JSON.stringify(lg));
    localStorage.setItem(SK,JSON.stringify({started:{},solved:[],daily:{'2026-12-15':{t:400,h:1,r:{t:400,h:1,dd:0,w:0}}}}))}},[theme,lang,SK,LANG_K]);
  return{pg,ctx}}
 // ----- claude.ai -----
 const file='file:///tmp/dbgp.html';
 // en el ranking ya hay otra persona con el lunes, el jueves y hoy
 mem['ranking/luis']={alias:'Luis',av:1,days:{'2026-12-14':{t:200,h:0,dd:0,w:0},'2026-12-17':{t:250,h:0,dd:0,w:0},'2026-12-18':{t:180,h:0,dd:0,w:0}}};
 {const{pg,ctx}=await page(file,{uid:'ana'});await pg.goto(file);await W(1500);
  ok('pendientes = lun, mié, jue',JSON.stringify(await pg.evaluate(()=>__dbg.ev('dailyPend()')))==='["2026-12-14","2026-12-16","2026-12-17"]');
  await pg.click('[data-go="daily"]');await W(500);const bt=await pg.textContent('#mbox [data-dpend]');ok('botón en el caso del día: '+bt,/3 casos pendientes/.test(bt));
  await pg.screenshot({path:'/tmp/shots/pend-1-caso-del-dia.png'});
  await pg.click('#mbox [data-dpend]');await W(600);
  const cards=await pg.$$eval('.nbc.pend h3',e=>e.map(x=>x.textContent));ok('tres fichas: '+cards.join(' | '),cards.length===3);
  const tab=await pg.textContent('.nbtabs .tab.on');ok('pestaña activa: '+tab,tab==='Pendientes · 3');ok('sin filtros en Pendientes',!(await pg.$('.nbfilt')));
  const small=await pg.$$eval('.nbc.pend small',e=>e.map(x=>x.textContent));ok('fechas, de la más reciente: '+small.join(' | '),/jueves 17/i.test(small[0])&&/lunes 14/i.test(small[2]));
  await pg.screenshot({path:'/tmp/shots/pend-2-cuaderno.png',fullPage:true});
  // jugar el del lunes
  await pg.click('.nbc.pend:last-child [data-pend]');await W(2500);
  const g=await pg.evaluate(()=>{const G=__dbg.g();const di=__dbg.ev("dailyInfo(keyDate('2026-12-14'))");return{key:G.daily&&G.daily.key,seed:G.seed,dseed:di.seed,th:window.MTHEME,dth:di.theme,scen:G.scen,dsc:di.scen,code:G.code}});
  ok('caso del lunes: '+g.code,g.key==='2026-12-14'&&g.seed===g.dseed&&g.th===g.dth&&g.scen===g.dsc);
  await pg.evaluate(()=>{const b=document.querySelector('#bPlay');if(b)b.click()});await W(400);
  await pg.screenshot({path:'/tmp/shots/pend-3-partida.png'});
  // a medias: el cuaderno ofrece continuar
  await pg.evaluate(()=>__dbg.ev('saveGame();notebookScreen()'));await W(500);
  ok('continuar en su ficha',!!(await pg.$('.nbc.pend [data-cont]')));
  await pg.click('.nbc.pend [data-cont]');await W(1200);ok('continúa el mismo',(await pg.evaluate(()=>__dbg.g().daily.key))==='2026-12-14');
  await pg.evaluate(()=>{__dbg.s().t0-=150000;__dbg.win()});await W(600);const m=await pg.evaluate(()=>__dbg.g().murderer);await pg.click(`#mbox .acc [data-p="${m}"]`);await W(2500);
  const win=await pg.textContent('#rkWin');ok('ranking del día: '+win.slice(0,100),/puesto 1 de 2 de ese día/.test(win)&&/ranking de la semana/.test(win));
  ok('guardado con fecha del lunes',!!(mem['ranking/ana']&&mem['ranking/ana'].days['2026-12-14']));
  await pg.evaluate(()=>{const r=document.querySelector('#rkWin');if(r)r.scrollIntoView({block:'center'})});await W(200);
  await pg.screenshot({path:'/tmp/shots/pend-4-resuelto.png'});
  const st=await pg.evaluate(()=>__dbg.st());ok('estadística del lunes',!!st.daily['2026-12-14']);
  await pg.click('#bRk');await W(1500);ok('abre la semana: '+(await pg.textContent('.tabs .tab.on')),/semana/i.test(await pg.textContent('.tabs .tab.on')));
  // el martes estaba resuelto y sin enviar: aparece el aviso de la semana
  const me=await pg.textContent('#rkMe');ok('aviso de resultados sin enviar: '+me,/1 resultado de esta semana/.test(me));
  await pg.screenshot({path:'/tmp/shots/pend-5-ranking-semana.png',fullPage:true});
  await pg.click('#bSend');await W(1500);ok('martes enviado',!!mem['ranking/ana'].days['2026-12-15']&&!(await pg.$('#bSend')));
  await pg.evaluate(()=>__dbg.ev("nbF='pend';notebookScreen()"));await W(400);ok('quedan dos',(await pg.$$('.nbc.pend')).length===2);
  await ctx.close()}
 // ----- idiomas y estilos -----
 for(const [lg,th,dk] of [['en','noir'],['pt','cozy',true],['it','pixel']]){const{pg,ctx}=await page(file,{uid:'x'+lg,lang:lg,theme:th,dark:dk});await pg.goto(file);await W(1500);
  await pg.click('[data-go="daily"]');await W(400);const bt=await pg.textContent('#mbox [data-dpend]');await pg.click('#mbox [data-dpend]');await W(600);
  const tx=await pg.textContent('#nbw');ok(lg+': '+bt+' / '+(await pg.textContent('.nbtabs .tab.on')),!/Pendiente|Jugarlo| esta semana|Estás/.test(tx));
  await pg.screenshot({path:`/tmp/shots/pend-6-${lg}-${th}${dk?'-oscuro':''}.png`,fullPage:true});await ctx.close()}
 // al día
 {const{pg,ctx}=await page(file,{uid:'z'});await pg.goto(file);await W(1200);await pg.evaluate(([k])=>{const d={};['2026-12-14','2026-12-15','2026-12-16','2026-12-17'].forEach(x=>d[x]={t:300,h:0});localStorage.setItem(k,JSON.stringify({started:{},solved:[],daily:d}))},[SK]);
  await pg.evaluate(()=>__dbg.ev("start()"));await W(300);await pg.click('[data-go="daily"]');await W(400);ok('sin botón si está al día',!(await pg.$('#mbox [data-dpend]')));
  await pg.evaluate(()=>__dbg.ev("closeSheet();nbF='pend';notebookScreen()"));await W(300);ok('mensaje al día',/Estás al día/.test(await pg.textContent('.nb')));await ctx.close()}
 // ----- GitHub: se ve y se juega -----
 {const f2='file:///tmp/dbgp_gh.html';const{pg,ctx}=await page(f2,{});await pg.goto(f2);await W(1500);
  await pg.evaluate(()=>__dbg.ev("nbF='pend';notebookScreen()"));await W(400);ok('github: tres fichas',(await pg.$$('.nbc.pend')).length===3);
  await pg.click('.nbc.pend [data-pend]');await W(2500);ok('github: juega el del jueves',(await pg.evaluate(()=>__dbg.g().daily.key))==='2026-12-17');
  await pg.screenshot({path:'/tmp/shots/pend-7-github.png'});await ctx.close()}
 ok('sin errores de página '+errs.slice(0,5).join(' || '),!errs.length);
 await br.close()})();
