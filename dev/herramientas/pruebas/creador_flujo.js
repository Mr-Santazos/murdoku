// Recorrido del creador de casos con puppeteer-core (al final, entrega 4: arma y mentiroso): genera un caso del bosque, borra declaraciones hasta que haya varias soluciones,
// añade una, rompe la solución, regenera, lo prueba y lo gana, y abre el editor en estilo pixel. Capturas en /tmp/shots.
// Usa /tmp/dbg.html: copia de dev/murdoku.html con window.__dbg={g:()=>G,s:()=>S,win:()=>{S.place=G.pos.slice();check()},ed:()=>ED,chk:()=>edChk} antes de function draw(){
const p=require('/tmp/pp/node_modules/puppeteer-core');const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const pg=await b.newPage();
await pg.setViewport({width:400,height:860,deviceScaleFactor:2,isMobile:true});
const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.goto('file:///tmp/dbg.html');await W(600);await pg.evaluate(()=>localStorage.clear());await pg.reload();await W(600);
const shot=async n=>{await pg.screenshot({path:`/tmp/shots/${n}.png`});console.log('shot',n)};
const full=async n=>{await pg.screenshot({path:`/tmp/shots/${n}.png`,fullPage:true});console.log('full',n)};
const click=async s=>{await pg.click(s);await W(350)};
await click('[data-go="creador"]');await click('#edGen');await click('[data-k="bosque"]');
await pg.evaluate(()=>{document.querySelector('#egS').value='04242'});await shot('20-gen');
await click('#egGo');await W(1500);await full('21-bosque');
await click('[data-tool="obj"]');await shot('22-bosque-obj');
await click('[data-et="decl"]');await W(300);
// borrar declaraciones hasta que haya varias soluciones
for(let k=0;k<12;k++){const st=await pg.evaluate(()=>__dbg.chk().state);if(st==='multi')break;await pg.evaluate(()=>{const b=[...document.querySelectorAll('[data-del]')];b[0].click()});await W(400)}
console.log('estado',await pg.evaluate(()=>__dbg.chk().state));
await click('#edAltB');await full('23-multi');
await click('#edAdd');await shot('24-anadir');await pg.evaluate(()=>document.querySelector('#mbox [data-ad]').click());await W(500);
console.log('estado tras añadir',await pg.evaluate(()=>__dbg.chk().state));await shot('25-tras');
// mover a alguien para romper la solución
await click('[data-et="plano"]');await click('[data-tool="ppl"]');
const r=await pg.evaluate(()=>{const c=__dbg.ed(),N=c.N,vr=c.room[c.pos[0]],ok=j=>c.mask[j]&&(!c.obj[j]||OB[c.obj[j]][3])&&c.room[j]!==vr;
 for(let p=1;p<N;p++)for(let q=p+1;q<N;q++){const a=c.pos[p],b=c.pos[q];if(c.room[a]===vr||c.room[b]===vr)continue;const ta=Math.floor(a/N)*N+b%N,tb=Math.floor(b/N)*N+a%N;if(ok(ta)&&ok(tb))return[p,ta,q,tb]}});
console.log('mover',r);
const tapTo=async(p,j)=>{await pg.evaluate(p=>document.querySelector(`[data-w="${p}"]`).click(),p);await W(200);await pg.evaluate(j=>document.querySelector(`#edBoard [data-c="${j}"]`).scrollIntoView({block:'center'}),j);await W(150);
 const xy=await pg.evaluate(j=>{const q=document.querySelector(`#edBoard [data-c="${j}"]`).getBoundingClientRect();return[q.x+q.width/2,q.y+q.height/2]},j);await pg.mouse.click(xy[0],xy[1]);await W(700)};
await tapTo(r[0],r[1]);await tapTo(r[2],r[3]);console.log('estado tras mover',await pg.evaluate(()=>__dbg.chk().state));
await click('[data-et="decl"]');await full('26-roto');
// deshacer: volver a generar
await click('#edAuto');await W(3000);console.log('regenerado',await pg.evaluate(()=>__dbg.chk().state));
await click('[data-et="probar"]');await click('#edPlay');await click('#bPlay');await W(300);
await pg.evaluate(()=>__dbg.win());await W(500);const m=await pg.evaluate(()=>__dbg.g().murderer);await pg.click(`#mbox .acc [data-p="${m}"]`);await W(600);await shot('27-ganado');
await click('#eBack');await shot('28-vuelta');
// estilo pixel
await pg.evaluate(()=>{localStorage.setItem('murdoku-theme',JSON.stringify('pixel'))});await pg.reload();await W(800);
await click('[data-go="creador"]');await shot('29-home-pixel');await click('[data-eo]');await W(400);await shot('30-pixel');
// ---- entrega 4: arma y mentiroso ----
const st=()=>pg.evaluate(()=>__dbg.chk().state),busy=async()=>{for(let k=0;k<40&&await pg.evaluate(()=>__dbg.ev('edBusy'));k++)await W(300);await W(600)};
await pg.evaluate(()=>{localStorage.setItem('murdoku-theme',JSON.stringify('clasico'))});await pg.reload();await W(800);
await click('[data-go="creador"]');await click('#edGen');await click('[data-k="medio"]');await pg.evaluate(()=>{document.querySelector('#egS').value='04242'});await click('#egGo');await W(1800);
await click('[data-et="mec"]');await click('[data-mk="weapon"]');console.log('con arma',await st());await full('40-mec-arma');
// mover el arma: tocar una casilla no válida y luego otra válida
const wc=await pg.evaluate(()=>__dbg.ev('edWCells(ED)'));console.log('casillas válidas',wc);
await pg.evaluate(j=>document.querySelector(`#emB [data-c="${j}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true})),0);await W(300);console.log('casilla 0:',await pg.evaluate(()=>document.querySelector('#status').textContent));
await pg.evaluate(j=>document.querySelector(`#emB [data-c="${j}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true})),wc[wc.length-1]);await W(300);console.log('arma en',await pg.evaluate(()=>__dbg.ed().mech.weapon.cell));
await click('[data-mk="liar"]');console.log('con mentiroso',await st());
// la mentira a mano: la hoja empieza con una declaración falsa; probar a dejarla verdadera (no se puede guardar)
await click('#emLw');await shot('41-hoja-mentira');console.log('guardar desactivado si es verdad:',await pg.evaluate(()=>{document.querySelector('#ecL [data-l="0"]').click();return document.querySelector('#ecOk').disabled}));
await pg.evaluate(()=>document.querySelector('#ecL [data-l="1"]').click());await W(200);await click('#ecOk');console.log('tras escribir la mentira',await st());
await click('[data-et="decl"]');await click('#edAuto');await busy();console.log('regenerado',await st(),await pg.evaluate(()=>document.querySelector('#status').textContent));
console.log('declaraciones sobre el arma',await pg.evaluate(()=>{const c=__dbg.ed();return c.clues.filter(x=>x.p===c.N||x.q===c.N).length}),'mentiras',await pg.evaluate(()=>__dbg.ed().clues.filter(x=>x.lie).length));
await full('42-decl-mec');
// borrar declaraciones hasta que haya varias soluciones y completar (regla del mentiroso)
for(let k=0;k<10;k++){if(await st()==='multi')break;await pg.evaluate(()=>{const b=[...document.querySelectorAll('[data-del]')].filter(b=>!__dbg.ed().clues[+b.dataset.del].lie);b[0].click()});await W(400)}
console.log('tras borrar',await st());if(await pg.$('#edFill')){await click('#edFill');await busy();console.log('completado',await st(),await pg.evaluate(()=>document.querySelector('#status').textContent))}
// el arma en la herramienta Personas del plano
await click('[data-et="plano"]');await click('[data-tool="ppl"]');await shot('43-plano-arma');
await click('[data-et="probar"]');await click('#edPlay');await shot('44-intro-mec');await click('#bPlay');await W(300);
await pg.evaluate(()=>__dbg.win());await W(500);{const m=await pg.evaluate(()=>__dbg.g().murderer);await pg.click(`#mbox .acc [data-p="${m}"]`)};await W(600);await shot('45-ganado-mec');
await click('#eBack');
console.log('ERR',errs);await b.close()})();
