// Botón «atrás» de Android (24-12-2026): cada pulsación vuelve a la pantalla anterior y solo sale desde la portada.
// Uso: sh dev/construir.sh; NODE_PATH=$(npm root -g) node atras.js (Playwright, Pixel 7; claude.ai, GitHub y dentro de un marco, en los cuatro idiomas).
// history.back() no aplica la regla de Chrome de saltarse entradas sin toque: por eso se comprueba también que nunca se añade una entrada sin toque previo.
const {chromium,devices}=require('playwright');const fs=require('fs'),http=require('http');
const REPO=require('path').resolve(__dirname,'../../..');const W=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
fs.mkdirSync('/tmp/shots',{recursive:true});
const F='function draw(){',dbg=f=>{const h=fs.readFileSync(REPO+'/'+f,'utf8');if(!h.includes(F))throw 'sin draw';return h.replace(F,'window.__ev=s=>eval(s);'+F)};
const PG={'/claude':dbg('dev/murdoku.html'),'/github':dbg('index.html'),'/fuera':'<h1>fuera</h1>','/marco':'<body style="margin:0"><iframe src="/claude" sandbox="allow-scripts allow-same-origin" style="border:0;width:100%;height:100vh"></iframe>'};
// sin argumentos, las cinco combinaciones; con uno (0 a 4), solo esa: se pueden lanzar a la vez
const TODOS=[['claude','es'],['github','en'],['claude','pt-BR'],['github','it'],['marco','es']],K=process.argv[2],CASOS=K?[TODOS[+K]]:TODOS,PORT=8123+(+K||0);
const srv=http.createServer((q,r)=>{const b=PG[q.url.split('?')[0]];r.writeHead(b?200:404,{'content-type':'text/html; charset=utf-8'});r.end(b||'')});
(async()=>{await new Promise(r=>srv.listen(PORT,r));const U='http://localhost:'+PORT,br=await chromium.launch(),errs=[];
 for(const [v,lang] of CASOS){
  const ctx=await br.newContext({...devices['Pixel 7'],locale:lang});const pg=await ctx.newPage();
  await pg.route(u=>u.hostname!=='localhost',r=>r.abort());
  pg.on('pageerror',e=>errs.push(v+': '+e.message));
  await pg.addInitScript(()=>{if(!localStorage.getItem('murdoku-tutorial'))localStorage.setItem('murdoku-tutorial','1');
   window.__sin=0;let t=false;for(const e of['pointerup','keydown'])addEventListener(e,()=>{t=true},true);addEventListener('popstate',()=>{t=false},true);
   const p=history.pushState.bind(history);history.pushState=(...a)=>{if(!t)window.__sin++;p(...a)}});
  await pg.goto(U+'/fuera');await pg.goto(U+'/'+v);await W(1200);
  const f=v==='marco'?pg.frames()[1]:pg,ev=s=>f.evaluate(s=>window.__ev(s),s);
  const T=v+' '+lang+': ',tap=async q=>{await f.locator(q).first().tap();await W(350)},back=async()=>{await pg.evaluate(()=>{history.back()});await W(450)};
  // dónde estamos: pantalla + ventana + menú, y si el historial cuadra con los pasos atrás posibles
  const at=async()=>{const r=await ev("[atScreen(),$('#modal').classList.contains('open')?(sheetStack.length?sheetStack.map(x=>x[0]).join('>'):'ventana'):'',$('#pop').classList.contains('open')?($('#pop .pb')?'pop2':'pop'):'',atN,atDepth()].join('|')");const a=r.split('|');return{w:a.slice(0,3).filter(Boolean).join('/'),n:+a[3],d:+a[4]}};
  const is=async(m,w,cuadra=true)=>{const a=await at();ok(T+m+' → '+a.w+(cuadra?'':' (historial '+a.n+'/'+a.d+')'),a.w===w&&(!cuadra||a.n===a.d))};
  const espera=async s=>{for(let i=0;i<60&&(await at()).w.split('/')[0]!==s;i++)await W(200)};
  await is('portada','home');
  // ventanas de Opciones
  await tap('.hmenu [data-go="opts"]');await tap('#mbox [data-go="style"]');await is('Opciones › Estilo','home/opts>style');
  await back();await is('atrás','home/opts');await back();await is('atrás otra vez sin tocar nada','home');
  await tap('.hmenu [data-go="opts"]');await tap('#mbox [data-go="stats"]');await is('Estadísticas','stats');
  await back();await is('atrás vuelve a Opciones','home/opts');await tap('#mbox [data-close]');await is('cerrar con ✕','home');
  // cambiar de idioma y de estilo no descuadra
  await tap('.hmenu [data-go="opts"]');await tap('#mbox [data-go="style"]');await tap('#mbox [data-theme="pixel"]');await is('cambiar de estilo','home/opts>style');await back();await back();await is('atrás dos veces','home');
  // partida: menú de casilla, lista de sospechosos, pista
  await tap('.hmenu [data-go="new"]');await tap('#mbox [data-go="lv"]');await is('Nuevo caso › nivel','home/new>lv');await tap('#mbox [data-lv]');await espera('game');await is('partida','game');
  await tap('#bPlay');const cel=await ev("G.cells.find(i=>canStand(G.obj[i])&&S.place.indexOf(i)<0)");
  await f.locator(`#board [data-i="${cel}"]`).first().tap({force:true});await W(300);await is('menú de casilla','game/pop');await tap('#pop [data-a="place"]');await is('lista de sospechosos','game/pop2');
  await back();await is('atrás','game/pop');await back();await is('atrás','game');
  await tap('#bHint');await is('pistas','game/ventana');await back();await is('atrás cierra las pistas','game');
  await back();await is('atrás sale a la portada','home');ok(T+'la partida queda guardada',await ev('!!getSave()'));
  // continuar, resolver
  await tap('#bCont');await ev('S.place=G.pos.slice();check()');await W(300);await is('acusación','game/ventana',false);await f.locator('#mbox h2').tap();await W(300);await is('acusación tras tocar','game/ventana');await back();await is('atrás cierra la acusación','game');
  await ev('check()');await W(200);await tap(`#mbox .acc [data-p="${await ev('G.murderer')}"]`);await is('caso cerrado','game/ventana');await back();await is('atrás deja ver el plano','game');ok(T+'botón para volver a ver el desenlace',await ev("!!$('#bWin')"));await back();await is('atrás','home');
  // cuaderno → volver a jugar → atrás al cuaderno
  await tap('.hmenu [data-go="book"]');await is('cuaderno','book');await tap('#bCol');await back();await is('colección, atrás','book');await tap('.nbc [data-play]');await espera('game');await is('repetir un caso del cuaderno','game');await back();await is('atrás vuelve al cuaderno','book');await back();await is('atrás','home');
  // caso del día → ranking
  await tap('.hmenu [data-go="daily"]');await tap('#mbox [data-rank]');await is('ranking','rank');await back();await is('atrás vuelve al caso del día','home/daily');await back();await is('atrás','home');
  // comunidad → creador
  await tap('.hmenu [data-go="comunidad"]');await is('comunidad','com');await tap('#cmNew');await is('comunidad › creador','cre');await back();await is('atrás vuelve a la comunidad','com');await back();await is('atrás','home');
  // creador: editor, pintor con cambios sin guardar
  await tap('.hmenu [data-go="creador"]');await ev('edOpen(edBlank(6,false))');await W(200);await tap('[data-et="hist"], [data-et]:nth-child(3)');await is('editor','ed');
  await tap('[data-et="plano"]');await ev('edPaintObj(null)');await W(300);await f.locator('#app h1').tap();await W(200);await is('pintor','pz');await ev('PZ.dirty=true');
  await back();await is('atrás con cambios pregunta','pz/ventana',false);await tap('#mbox #cNo');await is('cancelar sigue en el pintor','pz');await back();await tap('#mbox #cYes');await is('descartar vuelve al editor','ed');
  await back();await is('atrás guarda y vuelve al creador','cre');await back();await is('atrás','home');
  // tutorial
  await tap('.hmenu [data-go="opts"]');await tap('#mbox [data-go="rules"]');await tap('#mbox [data-tut]');await is('tutorial','game');await back();await is('atrás sale del tutorial','home');
  // botones de la pantalla: el historial se recoge
  await tap('.hmenu [data-go="opts"]');await tap('#mbox [data-go="stats"]');await tap('#bBack');await is('botón Volver','home');
  // recargar con una partida abierta
  if(v!=='marco'){await tap('.hmenu [data-go="opts"]');await tap('#mbox [data-go="style"]');await pg.reload();await W(1500);await is('recargar con ventanas abiertas','home')}
  ok(T+'ninguna entrada añadida sin toque: '+await f.evaluate(()=>window.__sin),!(await f.evaluate(()=>window.__sin)));
  await back();await W(300);ok(T+'desde la portada, atrás sale: '+pg.url(),/fuera/.test(pg.url()));
  await ctx.close()}
 ok('sin errores de consola '+errs.join(' | '),!errs.length);await br.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
