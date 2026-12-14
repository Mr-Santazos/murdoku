// Entrega 3 (GitHub): dos jugadores contra el Apps Script real ejecutado en node (gas.js).
// Ana publica dos casos (uno con una baldosa pintada), Bruno los explora, juega, valora, guarda en cuaderno y favoritos;
// moderación desde la hoja y filtro de palabras. Uso: node com_gh.js [ruta del .gs] [prefijo de capturas]
const p=require('/tmp/pp/node_modules/puppeteer-core'),W=ms=>new Promise(r=>setTimeout(r,ms));
const GS=process.argv[2]||'/home/claude/murdoku/dev/gh/Codigo.gs',PF=process.argv[3]||'g';
const S=require('/tmp/pp/gas.js')(GS);
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--lang=es-ES','--allow-file-access-from-files']});
const errs=[];
async function player(name){const ctx=await b.createBrowserContext();const pg=await ctx.newPage();
  await pg.setViewport({width:400,height:860,deviceScaleFactor:2,isMobile:true});
  pg.on('pageerror',e=>errs.push(name+': '+e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_|favicon/.test(m.text()))errs.push(name+': '+m.text())});
  await pg.exposeFunction('__gas',body=>JSON.stringify(S.post(body)));
  await pg.evaluateOnNewDocument(()=>{const f=window.fetch;window.fetch=async(u,o)=>{if(String(u).includes('script.google')){const t=await window.__gas(o.body);return{json:async()=>JSON.parse(t)}}return f(u,o)}});
  await pg.goto('file:///tmp/dbg_gh.html');await W(500);await pg.evaluate(n=>{localStorage.clear();localStorage.setItem('murdoku-alias',JSON.stringify(n))},name);await pg.reload();await W(700);return pg}
const shotF=pg=>async(n,full)=>{await pg.screenshot({path:`/tmp/shots/${PF}${n}.png`,fullPage:!!full});console.log('shot',n)};
const click=async(pg,s)=>{await pg.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.scrollIntoView({block:'center'});e.click()},s);await W(400)};
const winGame=async pg=>{await click(pg,'#bPlay');await pg.evaluate(()=>__dbg.win());await W(500);const m=await pg.evaluate(()=>__dbg.g().murderer);await click(pg,`#mbox .acc [data-p="${m}"]`);await W(500)};

// ---------- Ana publica ----------
const A=await player('Ana'),sa=shotF(A);
await click(A,'[data-go="creador"]');await click(A,'#edGen');await click(A,'[data-k="medio"]');await A.evaluate(()=>{document.querySelector('#egS').value='04242'});await click(A,'#egGo');await W(1500);
await A.evaluate(()=>{const c=__dbg.ed();c.title='La cena del notario'});
await click(A,'[data-et="probar"]');await sa('01-probar-sin-resolver',true);
await click(A,'#edPlay');await winGame(A);await click(A,'#eBack');await W(300);await sa('02-probar-resuelto',true);
await click(A,'#cpGo');await sa('03-publicar-hoja');
// palabra prohibida en el autor
await A.evaluate(()=>{document.querySelector('#cpAu').value='Ana la Put4'});await click(A,'#cpOk');await W(300);console.log('error palabra:',await A.evaluate(()=>document.querySelector('#cpErr').textContent));await sa('04-palabra');
await A.evaluate(()=>{document.querySelector('#cpAu').value='Ana'});await click(A,'#cpOk');await W(800);await sa('05-publicado');
const code1=await A.evaluate(()=>__dbg.ed().pub.code);console.log('código 1',code1);
await click(A,'#cpX');await sa('06-probar-publicado',true);
// segundo caso, exterior, con una baldosa pintada (no cambia la lógica) y título propio
await click(A,'#edExit');await click(A,'#edGen');await click(A,'[data-k="feria"]');await A.evaluate(()=>{document.querySelector('#egS').value='00777'});await click(A,'#egGo');await W(1800);
const tile=await A.evaluate(()=>{const R=12,g=Array(R*R).fill(0).map((_,i)=>((i%R)+Math.floor(i/R))%4<2?20:22);const d={k:'s',n:'tablero de feria',px:pzEnc(g),au:'Ana',d:Date.now()};d.id=pzHash(d);pzKeep(d,true);const c=__dbg.ed();c.rooms[0].tile=d.id;c.title='Noche de feria';edSave();return d.id});
await click(A,'[data-et="probar"]');await click(A,'#edPlay');await winGame(A);await click(A,'#eBack');await click(A,'#cpGo');await click(A,'#cpOk');await W(800);
const code2=await A.evaluate(()=>__dbg.ed().pub.code);console.log('código 2',code2,'baldosa',tile);
// cambiar el título después de publicar pide actualizar
await A.evaluate(()=>{__dbg.ed().title='Noche de feria (versión 2)';edPane()});await sa('07-cambiado',true);
await click(A,'#edExit');await sa('08-creador-lista',true);

// ---------- Bruno explora y juega ----------
const B=await player('Bruno'),sb=shotF(B);
await sb('10-portada');
await click(B,'[data-go="comunidad"]');await W(800);await sb('11-comunidad',true);
console.log('tarjetas',await B.evaluate(()=>document.querySelectorAll('.cmc').length));
await click(B,'#cmLv [data-v="1"]');console.log('fáciles',await B.evaluate(()=>document.querySelectorAll('.cmc').length));await click(B,'#cmLv [data-v="0"]');
await B.select('#cmMap','out');await W(300);console.log('exterior',await B.evaluate(()=>document.querySelectorAll('.cmc').length));await sb('12-filtro-exterior');await B.select('#cmMap','all');await W(200);
await click(B,`.cmc[data-cc="${code2}"] h3`);await sb('13-ficha');
await click(B,'#ciFav');await click(B,'#ciBook');await sb('14-ficha-guardada');await click(B,'#mbox [data-close]');
await click(B,`[data-cplay="${code2}"]`);await W(900);await sb('15-partida');
console.log('baldosa registrada en Bruno',await B.evaluate(t=>!!TILES[t],tile),'título',await B.evaluate(()=>document.querySelector('h1').textContent));
// recargar a medias: portada con «caso sin terminar» y continuar
await click(B,'#bPlay');await B.evaluate(()=>{const G=__dbg.g(),S=__dbg.s();S.place[1]=G.pos[1];__dbg.draw();saveGame()});await B.reload();await W(800);await sb('16-a-medias');
await click(B,'#bCont');await W(500);console.log('continuar',await B.evaluate(()=>document.querySelector('h1').textContent+' | '+(document.querySelector('.case')||{}).textContent));
await B.evaluate(()=>__dbg.win());await W(500);const m=await B.evaluate(()=>__dbg.g().murderer);await click(B,`#mbox .acc [data-p="${m}"]`);await W(500);await sb('17-ganado');
await click(B,'#cwR [data-star="4"]');await W(500);await sb('18-valorado');
await click(B,'#mAgain');await W(800);await sb('19-comunidad-tras',true);
// otro caso por código desde «Introducir código»
await click(B,'#cmBack');await click(B,'[data-go="new"]');await click(B,'#mbox [data-go="code"]');await B.evaluate(c=>{document.querySelector('#codeIn').value=c.toLowerCase().replace('-','')},code1);await click(B,'#mbox [data-code]');await W(900);
console.log('por código',await B.evaluate(()=>document.querySelector('h1').textContent));await winGame(B);await click(B,'#cwR [data-star="5"]');await W(400);await click(B,'#mMenu');
await click(B,'[data-go="book"]');await sb('20-cuaderno',true);
await click(B,'[data-nbf="fav"]');await sb('21-favoritos');
console.log('estadísticas',JSON.stringify(await B.evaluate(()=>__dbg.st().started)));
// ---------- moderación desde la hoja ----------
const rows=S.sheets['casos publicados'].rows;console.log('hoja casos',rows.map(r=>r.slice(0,8).join(' | ')).join('\n'));
if(rows.length>1){rows.find(r=>r[0]===code2)[10]='si';const pr=S.sheets['piezas publicadas'];if(pr)console.log('hoja piezas',pr.rows.map(r=>r.slice(0,4).join(' | ')).join('\n'))}
await click(B,'#bBack');await click(B,'[data-go="comunidad"]');await W(800);console.log('tras retirar, tarjetas',await B.evaluate(()=>document.querySelectorAll('.cmc').length));
await B.evaluate(c=>comOpen(c),code2);await W(900);await sb('22-retirado');
// Ana ve su caso en «Míos» y la valoración
await click(A,'#edHome');await click(A,'[data-go="comunidad"]');await W(800);await click(A,'#cmSt [data-v="mine"]');await sa('23-mios',true);
console.log('ERR',errs);await b.close()})();
