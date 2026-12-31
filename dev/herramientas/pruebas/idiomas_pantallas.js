// Idiomas, entrega 2a (14-12-2026): recorre las pantallas de la interfaz en los cuatro idiomas y busca textos rotos
// (${...}, undefined, NaN, funciones sin llamar) y errores de JavaScript. También deja capturas en /tmp/shots/pant-<idioma>-*.png.
// Uso: NODE_PATH=$(npm root -g) node idiomas_pantallas.js [claude|github] [idioma]  (con idioma solo recorre ese: se pueden lanzar los cuatro a la vez)
const {chromium,devices}=require('playwright');
const REPO=require('path').resolve(__dirname,'../../..');const W=ms=>new Promise(r=>setTimeout(r,ms));
const ver=process.argv[2]||'claude',fs=require('fs');
// copia con una puerta para evaluar código dentro del bloque de la interfaz (G, S, newGame… no son globales)
const SRC=REPO+(ver==='github'?'/index.html':'/dev/murdoku.html'),DBG='/tmp/pant-'+ver+'.html';
{const h=fs.readFileSync(SRC,'utf8'),F='function draw(){';if(!h.includes(F))throw'sin draw';fs.writeFileSync(DBG,h.replace(F,'window.__ev=s=>eval(s);'+F))}
const FILE='file://'+DBG;
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
const BAD=/\$\{|undefined|NaN|\[object|=>|function ?\(/;
// palabras españolas que no deberían verse en la interfaz traducida (la narración del caso es la entrega 3, así que se excluye)
const ES=/\b(Volver|Caso del día|Comprobar|Deshacer|Pista|Cuaderno|Cerrar|Copiar|Nuevo caso|Reglas|Difícil|Sospechosos|puntos|resueltos|Abriendo)\b/;
(async()=>{const br=await chromium.launch();const errs=[];
 for(const L of process.argv[3]?[process.argv[3]]:['es','en','pt','it']){
  const ctx=await br.newContext({...devices['Pixel 7'],locale:'es-ES'});const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(L+': '+e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|net::/.test(m.text()))errs.push(L+' consola: '+m.text())});
  await pg.addInitScript(l=>{if(!sessionStorage.getItem('ini')){localStorage.clear();sessionStorage.setItem('ini',1);
    localStorage.setItem('murdoku-alias',JSON.stringify('Ana'));localStorage.setItem('murdoku-tutorial','1');localStorage.setItem('murdoku-idioma',JSON.stringify(l))}},L);
  await pg.goto(FILE);await W(1200);
  const E=(c,a)=>pg.evaluate(([c,a])=>window.__ev('(a=>{'+c+'})')(a),[c,a===undefined?null:a]);
  const txt=async sel=>pg.evaluate(s=>{const e=document.querySelector(s);if(!e)return'';const c=e.cloneNode(true);c.querySelectorAll('script,style,.diag,.story,.clues,.cl,.narr,.decl,.dl,.ppl,.mmf').forEach(x=>x.remove());return c.innerText},sel);
  const look=async(name,sel='body',shot)=>{const s=await txt(sel);const b=s.match(BAD),e=L!=='es'&&s.match(ES);
    ok(`${L} ${name}${b?' — roto: «'+s.slice(Math.max(0,b.index-40),b.index+40).replace(/\n/g,' ')+'»':''}${e?' — en español: «'+s.slice(Math.max(0,e.index-30),e.index+30).replace(/\n/g,' ')+'»':''}`,!b&&!e&&s.trim().length>0);
    if(shot)await pg.screenshot({path:`/tmp/shots/pant-${L}-${shot}.png`})};
  await look('portada','#app','1-portada');
  for(const[v,a]of[['new'],['lv','facil'],['special'],['code'],['daily'],['style'],['rules'],['stats'],['opts'],['lang'],['report']]){
   await E(`const[v,a0]=a;a=a0;sheetStack=[];go(v,a)`,[v,a]);await W(350);await look('hoja '+v+(a?' '+a:''),'#mbox',v==='new'?'2-nuevo':v==='rules'?'3-reglas':v==='stats'?'4-estadisticas':null);
   await E(`const m=document.querySelector('#modal');if(m)m.classList.remove('open')`)}
  await E(`return avatarEditor()`);await W(400);await look('avatar','#mbox','5-avatar');await E(`return document.querySelector('#modal').classList.remove('open')`);
  const via=async(v,a,sel)=>{await E(`const[v,a0]=a;a=a0;start();sheetStack=[];go(v,a)`,[v,a]);await W(300);await pg.click('#mbox '+sel);await W(2200)};
  await via('daily',undefined,'[data-rank]');await W(3000);await look('ranking','#app','5b-ranking');
  // partida normal
  await via('lv','facil','[data-lv]');await look('partida antes de empezar','#app','6-partida');
  await E(`return startPlay()`);await W(300);await look('partida','#app');
  await E(`return hintMenu()`);await W(300);await look('menú de pista','body','7-pista');await E(`return closePop&&closePop()`);
  await E(`const i=G.pos.findIndex((c,k)=>k>0&&c>=0);cellMenu(G.pos[1])`);await W(300);await look('menú de casilla','body','8-casilla');await E(`return closePop()`);
  await E(`return check()`);await W(300);await look('comprobar incompleto','#app');
  await E(`for(let p=1;p<G.pos.length;p++)if(G.pos[p]>=0)S.place[p]=G.pos[p];draw();check()`);await W(500);await look('acusación','#mbox','9-acusacion');
  await E(`const b=[...document.querySelectorAll('#mbox .acc button')].find(b=>+b.dataset.p!==G.murderer);if(b)b.click()`);
  await E(`return document.querySelector(\`#mbox .acc button[data-p="\${G.murderer}"]\`).click()`);await W(600);await look('caso cerrado','#mbox','10-cerrado');
  await E(`document.querySelector('#modal').classList.remove('open');notebookScreen()`);await W(500);await look('cuaderno','#app','11-cuaderno');
  await E(`const d=document.querySelector('#nbw details');if(d)d.open=true`);await look('filtros del cuaderno','#app');
  await E(`return recoveryBox&&recoveryBox()`);await W(300);await look('código de recuperación','#mbox');await E(`return document.querySelector('#modal').classList.remove('open')`);
  // caso del día y contrarreloj
  await E(`return localStorage.setItem('murdoku-mods-n',JSON.stringify({reloj:true}))`);await via('lv','medio','[data-lv]');await E(`return localStorage.setItem('murdoku-mods-n','{}')`);await E(`return startPlay()`);await W(200);
  await E(`S.t0-=G.kiv*1000+500;tick()`);await W(300);await look('contrarreloj','#app','12-contrarreloj');
  await E(`S.t0-=G.kiv*1000*20;tick()`);await W(500);await look('el asesino escapa','#mbox');await E(`return document.querySelector('#modal').classList.remove('open')`);
  // capítulos: primera noche
  await via('new',undefined,'[data-chap]');await W(800);await E(`return startPlay()`);await W(200);await look('capítulos','#app');
  await E(`for(let p=1;p<G.pos.length;p++)if(G.pos[p]>=0)S.place[p]=G.pos[p];draw();check()`);await W(400);
  await E(`return document.querySelector(\`#mbox .acc button[data-p="\${G.murderer}"]\`).click()`);await W(700);await look('fin de la noche','#mbox','13-noche');
  await E(`return document.querySelector('#modal').classList.remove('open')`);
  // errores de código
  await E(`sheetStack=[];go('code')`);await W(300);
  const e1=await E(`return [parseCode('ABC').err,parseCode('HOM-ZZ-1947-00001').err,parseCode('HOM-ME-1000-00001').err]`);ok(L+' errores de código: '+e1.join(' | '),e1.every(x=>x&&!BAD.test(x)));
  // tutorial
  await E(`document.querySelector('#modal').classList.remove('open');start()`);await W(300);
  await E(`sheetStack=[];go('new')`);await W(300);await pg.click('#mbox [data-tut]');await W(1000);await look('tutorial','#tut','14-tutorial');
  for(let i=0;i<4;i++){const n=await pg.$('#tut button.pri, #tut [data-next]');if(!n)break;await n.click();await W(300)}
  await look('tutorial paso 5','#tut');
  await ctx.close()}
 await br.close();console.log('errores:',errs.length?errs:'ninguno');if(errs.length)process.exitCode=1})();
