// Despublicar un caso propio (GitHub): sigue en «Tus casos», quien lo tenía en favoritos lo conserva y al volver a publicarlo recupera su código.
const p=require('/tmp/pp/node_modules/puppeteer-core'),W=ms=>new Promise(r=>setTimeout(r,ms));
const S=require('/tmp/pp/gas.js')('/home/claude/murdoku/dev/gh/Codigo.gs'),PF=process.argv[2]||'d';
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
  await click(A,'#cpGo');await A.evaluate(()=>{document.querySelector('#cpAu').value='Ana'});await click(A,'#cpOk');await W(800);const c=await A.evaluate(()=>__dbg.ed().pub.code);await click(A,'#cpX');return c}
const code=await pub('04242','La cena del notario');console.log('publicado',code);const sa=shot(A);
const B=await player('Bruno'),sb=shot(B);
await click(B,'[data-go="comunidad"]');await W(800);await click(B,`.cmc[data-cc="${code}"] h3`);await click(B,'#ciFav');await click(B,'#mbox [data-close]');await W(800);
// Ana despublica desde el creador
await click(A,'[data-et="probar"]');await W(300);await sa('01-publicado',true);
await click(A,'#cpDel');await W(300);await sa('02-confirmar');await click(A,'#cYes');await W(800);await sa('03-despublicado',true);
console.log('estado:',await A.evaluate(()=>document.querySelector('#status').textContent),'| botón:',await A.evaluate(()=>document.querySelector('#cpGo').textContent),'| unpub',await A.evaluate(()=>JSON.stringify(__dbg.ed().unpub)));
await click(A,'#edExit');await W(400);await sa('04-tus-casos',true);console.log('lista:',await A.evaluate(()=>document.querySelector('.edcase small').textContent));
// Bruno: ya no sale en la lista, pero lo conserva en favoritos
await B.evaluate(()=>__dbg.ev('COM=null;comHome()'));await W(1200);console.log('tarjetas de Bruno',await B.evaluate(()=>document.querySelectorAll('.cmc').length));
await B.evaluate(c=>{__dbg.ev(`comOpen('${c}')`)},code);await W(1200);console.log('Bruno abre:',await B.evaluate(()=>(document.querySelector('.comgone')||{}).textContent));
await B.evaluate(()=>start());await W(300);
// Ana vuelve a publicarlo: mismo código
await click(A,'[data-eo]');await W(800);await click(A,'[data-et="probar"]');await W(300);await click(A,'#cpGo');await W(300);await click(A,'#cpOk');await W(900);await sa('05-republicado');
console.log('vuelto a publicar con',await A.evaluate(()=>__dbg.ed().pub.code),'(antes',code+')');await click(A,'#cpX');
// duplicar no copia la publicación
await click(A,'#edExit');await W(400);await click(A,'[data-ec]');await W(400);console.log('copia:',await A.evaluate(()=>[...document.querySelectorAll('.edcase small')].map(x=>x.textContent).join(' || ')));
// Bruno lo abre sin aviso
await B.evaluate(c=>{__dbg.ev(`comOpen('${c}')`)},code);await W(1500);console.log('Bruno abre de nuevo:',await B.evaluate(()=>document.querySelector('h1').textContent),'aviso',await B.evaluate(()=>!!document.querySelector('.comgone')),'gone',await B.evaluate(c=>JSON.stringify((JSON.parse(localStorage.getItem('murdoku-comunidad')).fav[c]||{}).gone),code));
console.log('ERR',JSON.stringify(errs));await b.close()})().catch(e=>{console.error(e);process.exit(1)});