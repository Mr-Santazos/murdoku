// Favoritos de la comunidad que su autor borra (GitHub, Apps Script real en node con gas.js).
// Ana publica dos casos; Bruno guarda uno en favoritos y abre el otro sin guardarlo; Ana borra los dos.
// Bruno puede seguir jugando el favorito (con aviso), el otro ya no; al quitarlo de favoritos se avisa.
const p=require('/tmp/pp/node_modules/puppeteer-core'),W=ms=>new Promise(r=>setTimeout(r,ms));
const S=require('/tmp/pp/gas.js')(process.env.GS||'/home/claude/murdoku/dev/gh/Codigo.gs'),PF=process.argv[2]||'f';
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--lang=es-ES','--allow-file-access-from-files']});
const errs=[];
async function player(name){const ctx=await b.createBrowserContext();const pg=await ctx.newPage();
  await pg.setViewport({width:400,height:860,deviceScaleFactor:2,isMobile:true});
  pg.on('pageerror',e=>errs.push(name+': '+e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_|favicon/.test(m.text()))errs.push(name+': '+m.text())});
  await pg.exposeFunction('__gas',body=>JSON.stringify(S.post(body)));
  await pg.evaluateOnNewDocument(()=>{const f=window.fetch;window.fetch=async(u,o)=>{if(String(u).includes('script.google')){const t=await window.__gas(o.body);return{json:async()=>JSON.parse(t)}}return f(u,o)}});
  await pg.goto('file:///tmp/dbg_gh.html');await W(500);await pg.evaluate(n=>{localStorage.clear();localStorage.setItem('murdoku-alias',JSON.stringify(n))},name);await pg.reload();await W(700);return pg}
const shot=pg=>async(n,full)=>{await pg.screenshot({path:`/tmp/shots/${PF}${n}.png`,fullPage:!!full});console.log('shot',n)};
const click=async(pg,s)=>{await pg.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.scrollIntoView({block:'center'});e.click()},s);await W(400)};
const winGame=async pg=>{await click(pg,'#bPlay');await pg.evaluate(()=>__dbg.win());await W(500);const m=await pg.evaluate(()=>__dbg.g().murderer);await click(pg,`#mbox .acc [data-p="${m}"]`);await W(500)};
const A=await player('Ana');
async function pub(seed,title){await click(A,'[data-go="creador"]');await click(A,'#edGen');await click(A,'[data-k="medio"]');await A.evaluate(s=>{document.querySelector('#egS').value=s},seed);await click(A,'#egGo');await W(1500);
  await A.evaluate(t=>{__dbg.ed().title=t},title);await click(A,'[data-et="probar"]');await click(A,'#edPlay');await winGame(A);await click(A,'#eBack');await W(300);
  await click(A,'#cpGo');await A.evaluate(()=>{document.querySelector('#cpAu').value='Ana'});await click(A,'#cpOk');await W(800);const c=await A.evaluate(()=>__dbg.ed().pub.code);await click(A,'#cpX');await click(A,'#edExit');await A.evaluate(()=>start());await W(300);return c}
const c1=await pub('04242','La cena del notario'),c2=await pub('01234','El último tren');console.log('códigos',c1,c2);
const B=await player('Bruno'),sb=shot(B);
await click(B,'[data-go="comunidad"]');await W(800);
await click(B,`.cmc[data-cc="${c1}"] h3`);await click(B,'#ciFav');await click(B,'#mbox [data-close]');await W(800);
console.log('copia del favorito',await B.evaluate(c=>!!(JSON.parse(localStorage.getItem('murdoku-comunidad')).fav||{})[c],c1));
await click(B,`[data-cplay="${c2}"]`);await W(900);await winGame(B);await click(B,'#mMenu');await W(300);
// Ana borra los dos
for(const c of [c1,c2])await A.evaluate(c=>__dbg.ev(`comDel('${c}')`),c);await W(300);
console.log('en la hoja',await B.evaluate(async c=>JSON.stringify(await __dbg.ev(`nube.get('casos','${c}')`)),c1));
// Bruno: el que no era favorito ya no se puede jugar
await B.evaluate(c=>{__dbg.ev(`comOpen('${c}')`)},c2);await W(1500);console.log('no favorito:',await B.evaluate(()=>document.querySelector('#app').textContent.slice(0,200)));
// cuaderno con aviso
await B.evaluate(()=>start());await W(31000);await click(B,'[data-go="book"]');await W(1500);await sb('01-cuaderno',true);
console.log('aviso cuaderno:',await B.evaluate(()=>(document.querySelector('.nbm.comgone')||{}).textContent));
await click(B,`[data-play="${c1}"]`);await W(900);await sb('02-aviso');console.log('DBG',await B.evaluate(()=>document.querySelector('#app').textContent.slice(0,300)));console.log('aviso al abrir:',await B.evaluate(()=>document.querySelector('.comgone').textContent));
await click(B,'#coPlay');await W(600);await sb('03-partida');console.log('partida:',await B.evaluate(()=>document.querySelector('h1').textContent));
await B.evaluate(()=>__dbg.win());await W(500);const m=await B.evaluate(()=>__dbg.g().murderer);await click(B,`#mbox .acc [data-p="${m}"]`);await W(500);
await click(B,'#mFav');await W(300);await sb('04-ganado-quitar');console.log('primer toque:',await B.evaluate(()=>[document.querySelector('#mFav').textContent,!!document.querySelector('#mGone')]),'sigue fav',await B.evaluate(c=>__dbg.ev(`comFav('${c}')`),c1));
await click(B,'#mMenu');
// otro móvil de Bruno: recupera sus favoritos con el código de recuperación (con el script v4 el caso borrado sigue en la hoja)
{const rec=await B.evaluate(()=>__dbg.ev('cloudFavs.code()'));const B2=await player('Bruno');
  await B2.evaluate(r=>__dbg.ev(`cloudFavs.restore('${r}')`),rec);await B2.evaluate(()=>__dbg.ev('favPull()'));await W(500);
  await B2.evaluate(()=>__dbg.ev('notebookScreen()'));await W(2500);
  console.log('otro móvil, copia:',await B2.evaluate(c=>JSON.stringify((JSON.parse(localStorage.getItem('murdoku-comunidad')||'{}').fav||{})[c]?'sí':'no'),c1));
  await B2.evaluate(c=>{__dbg.ev(`comOpen('${c}')`)},c1);await W(1500);console.log('otro móvil abre:',await B2.evaluate(()=>(document.querySelector('.comgone')||document.querySelector('.story')||{}).textContent));
  await B2.screenshot({path:`/tmp/shots/${PF}06-otro-movil.png`});}
console.log('nombres en jugadores:',JSON.stringify(S.sheets.jugadores.rows.map(r=>r[5])));
await click(B,'[data-go="book"]');await W(400);
await click(B,`.nbc [data-fav]`);await W(300);await sb('05-confirmar');console.log('confirmación:',await B.evaluate(()=>document.querySelector('#mbox').textContent.slice(0,160)));
await click(B,'#cNo');await W(300);console.log('tras mantener, fav',await B.evaluate(()=>document.querySelectorAll('.star.on').length));
await click(B,`.nbc .star.on`);await click(B,'#cYes');await W(400);console.log('tras quitar, fav',await B.evaluate(()=>document.querySelectorAll('.star.on').length),'copia',await B.evaluate(c=>!!(JSON.parse(localStorage.getItem('murdoku-comunidad')).fav||{})[c],c1));
await B.evaluate(c=>{__dbg.ev(`comOpen('${c}')`)},c1);await W(900);await W(600);console.log('tras quitar:',await B.evaluate(()=>document.querySelector('#app').textContent.slice(0,200)));
console.log('ERR',JSON.stringify(errs));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
