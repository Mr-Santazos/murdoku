// Recorrido del creador de casos con puppeteer-core (al final, entrega 4: arma y mentiroso; entrega 5: testigo y pistas físicas; entrega 6: coartadas, una hora antes y contrarreloj): genera un caso del bosque, borra declaraciones hasta que haya varias soluciones,
// añade una, rompe la solución, regenera, lo prueba y lo gana, y abre el editor en estilo pixel. Capturas en /tmp/shots.
// Usa /tmp/dbg.html: copia de dev/murdoku.html con window.__dbg={g:()=>G,s:()=>S,win:()=>{S.place=G.pos.slice();check()},ed:()=>ED,chk:()=>edChk} antes de function draw(){
const p=require('/tmp/pp/node_modules/puppeteer-core');const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--lang=es-ES']});const pg=await b.newPage();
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
// ---- entrega 5: testigo y pistas físicas ----
{const st=()=>pg.evaluate(()=>__dbg.chk().state),busy=async()=>{for(let k=0;k<40&&await pg.evaluate(()=>__dbg.ev('edBusy'));k++)await W(300);await W(600)},
  msg=()=>pg.evaluate(()=>document.querySelector('#status').textContent),tap=async(sel,j)=>{await pg.evaluate((s,j)=>document.querySelector(`${s} [data-c="${j}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true})),sel,j);await W(350)};
await pg.evaluate(()=>{localStorage.setItem('murdoku-theme',JSON.stringify('clasico'))});await pg.reload();await W(800);
// desde el código de un caso con testigo y pistas: se conservan
await click('[data-go="creador"]');await click('#edGen');await pg.evaluate(()=>{document.querySelector('#egC').value='TP-ME-1947-04242'});await click('#egCgo');await W(3000);
console.log('desde código TP: mech',await pg.evaluate(()=>JSON.stringify(__dbg.ed().mech)),'estado',await st(),'decl. testigo',await pg.evaluate(()=>__dbg.ed().clues.filter(x=>x.t==='wit').length),'indicios',await pg.evaluate(()=>__dbg.ed().clues.filter(x=>x.t==='ev').length),'aviso:',await msg());
await click('[data-et="mec"]');await full('50-mec-desde-codigo');await click('[data-et="decl"]');await full('51-decl-desde-codigo');
// un caso sin mecánicas: activar testigo y pistas a mano
await pg.evaluate(()=>creadorHome());await W(400);await click('#edGen');await click('[data-k="medio"]');await pg.evaluate(()=>{document.querySelector('#egS').value='04242'});await click('#egGo');await W(1800);
await click('[data-et="mec"]');await click('[data-mk="wit"]');console.log('con testigo',await st(),await pg.evaluate(()=>JSON.stringify({...__dbg.ed().mech.wit,av:0})));
const vic=await pg.evaluate(()=>{const c=__dbg.ed();return c.pos[0]});await tap('#emWB',vic);console.log('testigo en la casilla de la víctima:',await msg());
const wcs=await pg.evaluate(()=>__dbg.ev('edWitCells(ED)'));await tap('#emWB',wcs[0]);console.log('testigo en',await pg.evaluate(()=>__dbg.ed().mech.wit.cell),'=',wcs[0]);
await pg.evaluate(()=>document.querySelectorAll('#emWs [data-wn]')[1].click());await W(300);console.log('nombre',await pg.evaluate(()=>__dbg.ed().mech.wit.name));
await full('52-mec-testigo');
await click('#emWw');await shot('53-hoja-testigo');
console.log('falsa no se guarda:',await pg.evaluate(()=>{const n=document.querySelector('#ecWn');const on=n.querySelector('.tab.on').dataset.v;n.querySelector(`[data-v="${on==='1'?'0':'1'}"]`).click();return document.querySelector('#ecOk').disabled}));
await pg.evaluate(()=>{const n=document.querySelector('#ecWn');n.querySelector('.tab:not(.on)').click()});await W(200);
await pg.evaluate(()=>{const s=document.querySelector('#ecWk');s.value='near';s.dispatchEvent(new Event('change'))});await W(200);await shot('54-hoja-testigo-cerca');
await click('#ecOk');console.log('añadida:',await msg(),'estado',await st());
// pistas físicas
await click('[data-mk="ev"]');console.log('pistas sin indicios',await st(),await pg.evaluate(()=>__dbg.chk().iss.filter(x=>x[0]==='err').map(x=>x[1]).join(' | ')));
await click('#emEa');await shot('55-hoja-indicio');
if(!await pg.$('#mbox [data-et]')){await click('#eeG');console.log('rasgo propio:',await msg())}
await pg.evaluate(()=>document.querySelector('#mbox [data-et]').click());await W(500);console.log('indicio:',await msg(),JSON.stringify(await pg.evaluate(()=>__dbg.ed().mech.ev)));
await click('#emEa');if(!await pg.$('#mbox [data-et]')){await click('#eeG');console.log('rasgo propio:',await msg())}await pg.evaluate(()=>{const b=document.querySelector('#mbox [data-et]');if(b)b.click();else closeSheet()});await W(500);
// segundo indicio: en la misma sala
await pg.evaluate(()=>document.querySelector('[data-ekk="1"] [data-v="room"]')&&document.querySelector('[data-ekk="1"] [data-v="room"]').click());await W(400);
const ec=await pg.evaluate(()=>__dbg.ev('edEvCells(ED,edEvSel).filter(i=>i!==ED.mech.ev[edEvSel].cell)'));if(ec.length)await tap('#emEB',ec[ec.length-1]);
console.log('indicios',JSON.stringify(await pg.evaluate(()=>__dbg.ed().mech.ev)),'estado',await st());await full('56-mec-pistas');
// generar con todo
await click('[data-et="decl"]');await click('#edAuto');await busy();console.log('regenerado',await st(),await msg());
console.log('testigo',await pg.evaluate(()=>__dbg.ed().clues.filter(x=>x.t==='wit').length),'indicios',await pg.evaluate(()=>__dbg.ed().clues.filter(x=>x.t==='ev').length));await full('57-decl-testigo-pistas');
for(let k=0;k<12;k++){if(await st()==='multi')break;await pg.evaluate(()=>{const b=[...document.querySelectorAll('[data-del]')];b[0].click()});await W(400)}
console.log('tras borrar',await st());if(await pg.$('#edFill')){await click('#edFill');await busy();console.log('completado',await st(),await msg())}
await click('[data-et="plano"]');await click('[data-tool="ppl"]');
const wcell=await pg.evaluate(()=>__dbg.ed().mech.wit.cell);await pg.evaluate(j=>{const t=document.querySelector(`#edBoard [data-c="${j}"]`);const q=t.getBoundingClientRect();t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:q.x+q.width/2,clientY:q.y+q.height/2}))},wcell);await W(300);console.log('persona sobre el testigo:',await msg());
await shot('58-plano');
await click('[data-et="probar"]');await click('#edPlay');await full('59-intro');await click('#bPlay');await W(400);await full('60-partida');
await pg.evaluate(()=>__dbg.win());await W(500);{const m=await pg.evaluate(()=>__dbg.g().murderer);await pg.click(`#mbox .acc [data-p="${m}"]`)};await W(600);await shot('61-ganado');
await click('#eBack');
// romper un indicio cambiando el retrato de su dueño
console.log('retrato cambiado:',await pg.evaluate(()=>__dbg.ev("(()=>{const c=ED,e=c.mech.ev[0],x=c.ppl[e.p-1];for(let k=0;k<200;k++){x.av=edAv(x.g,x.name,c.dress);if(!edTraits(c).some(o=>o.t[0]===e.trait&&o.p===e.p))break}edRecheck(true);return edChk.iss.filter(x=>x[0]==='err').map(x=>x[1]).join(' | ')})()")));
}
// ---- entrega 6: coartadas, una hora antes y contrarreloj ----
{const st=()=>pg.evaluate(()=>__dbg.chk().state),busy=async()=>{for(let k=0;k<40&&await pg.evaluate(()=>__dbg.ev('edBusy'));k++)await W(300);await W(600)},
  msg=()=>pg.evaluate(()=>document.querySelector('#status').textContent),errs1=()=>pg.evaluate(()=>__dbg.chk().iss.filter(x=>x[0]==='err').map(x=>x[1]).join(' | ')),
  tapB=async j=>{await pg.evaluate(j=>{const t=document.querySelector(`#edBoard [data-c="${j}"]`);t.scrollIntoView({block:'center'});const q=t.getBoundingClientRect();t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:q.x+q.width/2,clientY:q.y+q.height/2}))},j);await W(400)};
await pg.evaluate(()=>{localStorage.setItem('murdoku-theme',JSON.stringify('clasico'))});await pg.reload();await W(800);
// desde el código de un caso con contrarreloj, coartadas y una hora antes: se conservan, y el orden de muertes es el de la partida
await click('[data-go="creador"]');await click('#edGen');await pg.evaluate(()=>{document.querySelector('#egC').value='RCH-ME-1947-04242'});await click('#egCgo');await W(3500);
console.log('desde código RCH: mech',await pg.evaluate(()=>JSON.stringify(__dbg.ed().mech)),'estado',await st(),'22:00',await pg.evaluate(()=>__dbg.ed().clues.filter(x=>x.t==='was').length),'coartadas',await pg.evaluate(()=>__dbg.ed().clues.filter(x=>x.alibi).length),'aviso:',await msg());
console.log('mismo orden que la partida:',await pg.evaluate(async()=>{const k=JSON.stringify(__dbg.ed().mech.reloj.kill);const r=__dbg.ev("parseCode('RCH-ME-1947-04242')");const g=await __dbg.ev('genAsync')([r.diff,r.seed,undefined,{alibi:true,hora:true}]);__dbg.ev('(g=>{const k=G;G=g;setupReloj();G=k})')(g);return JSON.stringify(g.kill)===k}));
await click('[data-et="mec"]');await full('70-mec-desde-codigo');
await click('[data-et="decl"]');await full('71-decl-desde-codigo');
await click('[data-et="plano"]');await pg.evaluate(()=>document.querySelector('#edHr [data-h="1"]').click());await W(400);await full('72-plano-22h-codigo');
// un caso sin mecánicas: activar las tres a mano
await pg.evaluate(()=>creadorHome());await W(400);await click('#edGen');await click('[data-k="medio"]');await pg.evaluate(()=>{document.querySelector('#egS').value='02222'});await click('#egGo');await W(1800);
await click('[data-et="mec"]');await click('[data-mk="reloj"]');await W(500);console.log('contrarreloj',await st(),JSON.stringify(await pg.evaluate(()=>__dbg.ed().mech.reloj)),JSON.stringify(await pg.evaluate(()=>__dbg.chk().steps)));
// orden: buscar uno que no se sostenga, y luego ordenarlo solo
const bad=await pg.evaluate(()=>__dbg.ev("(()=>{const c=ED,R=c.mech.reloj,k0=R.kill.slice();const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm(a.slice(0,i).concat(a.slice(i+1))).map(r=>[x].concat(r)));for(const o of perm(k0)){R.kill=o;R.kd=[];if(edRelojSteps(c).some(x=>x===false)){edRecheck(true);return o}}R.kill=k0;edRecheck(true);return null})()"));
console.log('orden que no se sostiene',JSON.stringify(bad),'estado',await st());await pg.evaluate(()=>edMec(document.querySelector('#edPane')));await W(300);
await full('75-mec-reloj-roto');
await click('[data-et="decl"]');await shot('76-decl-reloj-roto');
await click('[data-et="mec"]');await click('#emKa');await W(1500);console.log('ordenado:',await msg(),'estado',await st(),JSON.stringify(await pg.evaluate(()=>__dbg.ed().mech.reloj)));
await click('[data-mk="alibi"]');console.log('coartadas',await st(),await msg(),await errs1(),JSON.stringify(await pg.evaluate(()=>__dbg.ed().clues.filter(x=>x.alibi))));
await click('[data-mk="hora"]');console.log('una hora antes',await st(),await msg(),JSON.stringify(await pg.evaluate(()=>__dbg.ed().mech.hora)));
await full('73-mec-tres');
if(await pg.$('#emAa')){await click('#emAa');await shot('74-hoja-coartada');await pg.evaluate(()=>{const b=document.querySelector('#mbox [data-al]');if(b)b.click();else closeSheet()});await W(400);console.log('coartada añadida:',await msg(),await st())}
// subir/bajar y «deja escritas sus declaraciones»
await pg.evaluate(()=>document.querySelector('[data-kn="0"]').click());await W(500);console.log('tras bajar al primero',JSON.stringify(await pg.evaluate(()=>__dbg.ed().mech.reloj.kill)),await st());
await pg.evaluate(()=>document.querySelector('[data-ku="1"]').click());await W(500);
await pg.evaluate(()=>document.querySelector('[data-kd]').click());await W(500);console.log('kd',JSON.stringify(await pg.evaluate(()=>__dbg.ed().mech.reloj.kd)));await pg.evaluate(()=>document.querySelector('[data-kd]').click());await W(500);
await pg.evaluate(()=>{const s=document.querySelector('#emKiv');s.value='120';s.dispatchEvent(new Event('change'))});await W(200);
// el plano a las 22:00
await click('#emHp');await W(400);await shot('77-plano-22h');
const h=await pg.evaluate(()=>__dbg.ev("(()=>{const c=ED,p=edWho2,ok=edHoraCells(c,p),far=range(c.N*c.N).find(i=>c.mask[i]&&!ok.includes(i)&&!(c.obj[i]&&!canStand(c.obj[i]))&&!c.mech.hora.at.includes(i));return{p,ok,far}})()"));
await tapB(h.far);console.log('22:00 fuera de su alcance:',await msg());
await tapB(h.ok[0]);console.log('22:00 colocada:',JSON.stringify(await pg.evaluate(()=>__dbg.ed().mech.hora.at)),await st());await shot('78-plano-22h-puesta');
// mover a alguien a las 23:00 lejos de su casilla de las 22:00
await pg.evaluate(()=>document.querySelector('#edHr [data-h="0"]').click());await W(300);await click('[data-tool="ppl"]');
const mv=await pg.evaluate(()=>__dbg.ev("(()=>{const c=ED,N=c.N,rad=edRadj(c),at=c.mech.hora.at,m=edMurd(c),vr=c.room[c.pos[0]];for(let p=1;p<N;p++){if(p===m||!(at[p]>=0))continue;const R1=c.room[at[p]];for(let q=1;q<N;q++){if(q===p||q===m)continue;const a=c.pos[p],b=c.pos[q],ta=Math.floor(a/N)*N+b%N;if(c.mask[ta]&&!(c.obj[ta]&&!canStand(c.obj[ta]))&&c.room[ta]!==vr&&c.room[ta]!==R1&&!rad[R1].includes(c.room[ta]))return[p,ta]}}return null})()"));
if(mv){await pg.evaluate(p=>document.querySelector(`[data-w="${p}"]`).click(),mv[0]);await W(200);await tapB(mv[1]);console.log('al mover a las 23:00:',await msg(),await errs1())}
// generar con todo y comprobar
await pg.evaluate(()=>__dbg.ev("(()=>{if(edRandPos()){edDrawBoard();edRecheck(true)}})()"));await W(300);
await click('[data-et="decl"]');await click('#edAuto');await busy();console.log('regenerado',await st(),await msg(),'22:00',await pg.evaluate(()=>__dbg.ed().clues.filter(x=>x.t==='was').length),'coartadas',await pg.evaluate(()=>__dbg.ed().clues.filter(x=>x.alibi).length));
await full('79-decl-e6');
console.log('Probar:',await pg.evaluate(()=>{const c=__dbg.ed();return __dbg.ev('edMechTxt')(c)}));
await click('[data-et="probar"]');await full('80-probar');
if(await st()==='ok'){await click('#edPlay');await full('81-intro-e6');await click('#bPlay');await W(400);await full('82-partida-e6');
  // pasa el tiempo: una muerte
  await pg.evaluate(()=>{const S=__dbg.s(),G=__dbg.g();S.t0-=G.kiv*1000+500;__dbg.ev('tick()')});await W(700);await full('83-partida-muerte');console.log('muertos',JSON.stringify(await pg.evaluate(()=>__dbg.s().dead)),await msg());
  await pg.evaluate(()=>__dbg.win());await W(500);{const m=await pg.evaluate(()=>__dbg.g().murderer);await pg.click(`#mbox .acc [data-p="${m}"]`)};await W(600);await shot('84-ganado-e6');
  await click('#eAgain');await click('#bPlay');await W(300);
  // que maten a todos: el asesino escapa y se vuelve al editor
  await pg.evaluate(()=>{const S=__dbg.s(),G=__dbg.g();S.t0-=G.kiv*1000*(G.kill.length+1);__dbg.ev('tick()')});await W(700);await shot('85-perdido-e6');
  console.log('estadísticas sin tocar:',JSON.stringify(await pg.evaluate(()=>__dbg.st().lost||{})));
  await pg.evaluate(()=>document.querySelector('#mMenu').click());await W(500);console.log('de vuelta en',await pg.evaluate(()=>document.querySelector('.edtabs .tab.on')&&document.querySelector('.edtabs .tab.on').textContent))}
}
console.log('ERR',errs);await b.close()})();
