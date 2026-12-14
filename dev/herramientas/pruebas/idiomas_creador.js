// Idiomas, entrega 2 (14-12-2026): recorre el creador de casos (menú, generar, pestañas, mecánicas, añadir declaración,
// probar), el pintor de piezas y la comunidad en los cuatro idiomas. Busca textos rotos (${...}, undefined, NaN…),
// palabras de la interfaz que se quedaron en español y errores de JavaScript. Capturas en /tmp/shots/cre-<idioma>-*.png.
// Uso: NODE_PATH=$(npm root -g) node idiomas_creador.js [claude|github] [oscuro]
const {chromium,devices}=require('playwright');
const REPO=require('path').resolve(__dirname,'../../..');const W=ms=>new Promise(r=>setTimeout(r,ms));
const ver=process.argv[2]||'claude',dark=process.argv[3]==='oscuro',fs=require('fs');
const SRC=REPO+(ver==='github'?'/index.html':'/dev/murdoku.html'),DBG='/tmp/cre-'+ver+'.html';
{const h=fs.readFileSync(SRC,'utf8'),F='function draw(){';if(!h.includes(F))throw'sin draw';fs.writeFileSync(DBG,h.replace(F,'window.__ev=s=>eval(s);'+F))}
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
const BAD=/\$\{|undefined|NaN|\[object|=>|function ?\(/;
// palabras de la interfaz del creador que no deberían verse traducidas al español (la narración del caso es la entrega 3)
const ES=/\b(Volver|Quitar|Añadir|Cancelar|Plano|Personas|Historia|Mecánicas|Declaraciones|Probar|casilla|casillas|sospechosos?|declaraci[oó]n(es)?|habitaci[oó]n|Coloca|Toca|Elige|Todavía|Generar|piezas?|Comunidad|dificultad|Jugar|resuelto|pisable|listo|Nueva|asesino|partidas|Propuesta)\b/;
(async()=>{const br=await chromium.launch();const errs=[];
 for(const L of ['es','en','pt','it']){
  const ctx=await br.newContext({...devices['Pixel 7'],locale:'es-ES',colorScheme:dark?'dark':'light'});const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(L+': '+e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|net::|Failed to fetch/.test(m.text()))errs.push(L+' consola: '+m.text())});
  await pg.addInitScript(([l,dk])=>{if(!sessionStorage.getItem('ini')){localStorage.clear();sessionStorage.setItem('ini',1);
    localStorage.setItem('murdoku-alias',JSON.stringify('Ana'));localStorage.setItem('murdoku-tutorial','1');localStorage.setItem('murdoku-idioma',JSON.stringify(l));if(dk)localStorage.setItem('murdoku-theme','pastel')}},[L,dark]);
  await pg.goto('file://'+DBG);await W(1200);
  const E=(c,a)=>pg.evaluate(([c,a])=>window.__ev('(a=>{'+c+'})')(a),[c,a===undefined?null:a]);
  const txt=async sel=>pg.evaluate(s=>{const e=document.querySelector(s);if(!e)return'';const c=e.cloneNode(true);
    // fuera: narración, nombres de zonas/objetos y textos generados del caso (entrega 3), y diagnósticos técnicos
    c.querySelectorAll('script,style,.diag,.story,.clues,.cl,.narr,.decl,.dl,.ppl,.mmf,.edst,.cltxt,.edcl q,li>span:first-child,.cmt h3,#cpT,textarea,input,select,option,svg').forEach(x=>x.remove());return c.innerText},sel);
  const look=async(name,sel='body',shot,full)=>{const s=await txt(sel);const b=s.match(BAD),e=L!=='es'&&s.match(ES);
    ok(`${L} ${name}${b?' — roto: «'+s.slice(Math.max(0,b.index-40),b.index+40).replace(/\n/g,' ')+'»':''}${e?' — en español: «'+s.slice(Math.max(0,e.index-40),e.index+40).replace(/\n/g,' ')+'»':''}`,!b&&!e&&s.trim().length>0);
    if(shot)await pg.screenshot({path:`/tmp/shots/cre-${L}${dark?'-osc':''}-${shot}.png`,fullPage:!!full})};
  const click=async s=>{await pg.click(s);await W(400)};
  const shut=()=>E(`const m=document.querySelector('#modal');if(m)m.classList.remove('open')`);
  await click('[data-go="creador"]');await look('menú del creador','#app','1-menu');
  await click('#edGen');await look('generar','#mbox','2-generar');
  await click('[data-k="bosque"]');await pg.evaluate(()=>{document.querySelector('#egS').value='04242'});await click('#egGo');await W(1800);
  await look('plano','#app','3-plano',true);
  for(const tool of ['obj','ppl']){const b=await pg.$(`[data-tool="${tool}"]`);if(b){await b.click();await W(300);await look('herramienta '+tool,'#app')}}
  for(const tab of ['gente','historia','decl']){await click(`[data-et="${tab}"]`);await W(300);await look('pestaña '+tab,'#app',tab==='gente'?'4-personas':tab==='decl'?'6-declaraciones':'5-historia',true)}
  const add=await pg.$('#edAdd');if(add){await add.click();await W(400);await look('añadir declaración','#mbox','7-anadir');await shut()}
  await click('[data-et="mec"]');await W(300);await look('mecánicas (sin activar)','#app');
  // activa todas las mecánicas una a una (la página se vuelve a pintar tras cada una)
  const keys=await pg.$$eval('[data-mk]',bs=>bs.map(b=>b.dataset.mk));
  for(const k of keys){const b=await pg.$(`[data-mk="${k}"]`);if(!b)continue;await b.click();await W(500);
    const m=await pg.$('#modal.open');if(m){await look('aviso de '+k,'#mbox');await shut()}}
  await look('mecánicas (activadas: '+keys.join(', ')+')','#app','8-mecanicas',true);
  // botones de cada mecánica que abren hojas (proponer mentira, añadir indicio, añadir coartada…)
  for(const sel of ['#emLs','#emEa','#emAa','#emKa']){const b=await pg.$(sel);if(b){await b.click();await W(1500);const m=await pg.$('#modal.open');await look('botón '+sel,m?'#mbox':'#app');if(m)await shut()}}
  await click('[data-et="probar"]');await W(600);await look('pestaña probar','#app','9-probar',true);
  // un aviso de error del caso: quita a la víctima del plano
  await E(`ED.pos[0]=-1;edCheck&&edCheck();edPane&&edPane()`).catch(()=>{});await W(800);await look('caso con errores','#app');
  // piezas
  await E(`return pzHome()`).catch(e=>errs.push(L+' pzHome: '+e.message));await W(600);await look('piezas','#app','10-piezas');
  const pn=await pg.$('[data-pz]');if(pn){await pn.click();await W(600);await look('pintor de piezas','#app','11-pintor')}
  // comunidad
  await E(`start();sheetStack=[]`);await W(300);await click('[data-go="comunidad"]');await W(3000);await look('comunidad','#app','12-comunidad');
  await E(`return comPubSheet(ED)`).catch(e=>errs.push(L+' comPubSheet: '+e.message));await W(800);const pm=await pg.$('#modal.open');if(pm){await look('publicar','#mbox','13-publicar');await shut()}
  await ctx.close()}
 await br.close();console.log('errores:',errs.length?errs:'ninguno');if(errs.length)process.exitCode=1})();
