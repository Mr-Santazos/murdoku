// Favoritos de la comunidad que su autor borra (claude.ai, base de datos falsa como com_claude.js).
const p=require('/tmp/pp/node_modules/puppeteer-core'),W=ms=>new Promise(r=>setTimeout(r,ms));const mem={};
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--lang=es-ES','--allow-file-access-from-files']});const errs=[];
async function player(uid,name){const ctx=await b.createBrowserContext();const pg=await ctx.newPage();await pg.setViewport({width:400,height:860,deviceScaleFactor:2,isMobile:true});
  pg.on('pageerror',e=>errs.push(name+': '+e.stack));
  await pg.exposeFunction('__db',(op,path,data)=>{if(op==='get')return JSON.stringify(mem[path]??null);if(op==='set'){if(path.startsWith('moderacion')&&uid!=='dueno')return'"DENY"';if(!path.startsWith('moderacion')&&path.split('/')[1]!==uid)return'"DENY"';mem[path]=JSON.parse(data);return'null'}
    if(op==='list')return JSON.stringify(Object.keys(mem).filter(k=>k.startsWith(path+'/')).map(k=>[k.split('/')[1],mem[k]]))});
  await pg.evaluateOnNewDocument(uid=>{const doc=p=>({get:async()=>{const v=JSON.parse(await window.__db('get',p));return{exists:v!==null,data:()=>v}},set:async d=>{const r=JSON.parse(await window.__db('set',p,JSON.stringify(d)));if(r==='DENY'){const e=new Error('permiso');e.code='permission_denied';throw e}},update:async d=>{}});
    const db={doc,collection:c=>({limit:()=>({get:async()=>({docs:JSON.parse(await window.__db('list',c)).map(([id,v])=>({id,exists:true,data:()=>v}))})})})};
    window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>uid,me:async()=>({name:uid}),profiles:async()=>({})}:null}},uid);
  await pg.goto('file:///tmp/dbg.html');await W(400);await pg.evaluate(n=>{localStorage.clear();localStorage.setItem('murdoku-alias',JSON.stringify(n))},name);await pg.reload();await W(800);return pg}
const click=async(pg,s)=>{await pg.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.scrollIntoView({block:'center'});e.click()},s);await W(450)};
const winGame=async pg=>{await click(pg,'#bPlay');await pg.evaluate(()=>__dbg.win());await W(500);const m=await pg.evaluate(()=>__dbg.g().murderer);await click(pg,`#mbox .acc [data-p="${m}"]`);await W(500)};
const A=await player('ana','Ana');
await click(A,'[data-go="creador"]');await click(A,'#edGen');await click(A,'[data-k="medio"]');await A.evaluate(()=>{document.querySelector('#egS').value='04242'});await click(A,'#egGo');await W(2000);
await A.evaluate(()=>{__dbg.ed().title='La cena del notario'});await click(A,'[data-et="probar"]');await click(A,'#edPlay');await winGame(A);await click(A,'#eBack');await click(A,'#cpGo');await click(A,'#cpOk');await W(800);
const code=await A.evaluate(()=>__dbg.ed().pub.code);console.log('publicado',code);
const B=await player('bruno','Bruno');await click(B,'[data-go="comunidad"]');await W(900);
await click(B,`.cmc[data-cc="${code}"] h3`);await click(B,'#ciFav');await click(B,'#mbox [data-close]');await W(900);
console.log('copia del favorito',await B.evaluate(c=>!!(JSON.parse(localStorage.getItem('murdoku-comunidad')).fav||{})[c],code));
await A.evaluate(c=>__dbg.ev(`comDel('${c}')`),code);await W(300);console.log('en la base',JSON.stringify(mem['casos/ana']));
await B.evaluate(()=>start());await W(31000);await click(B,'[data-go="book"]');await W(1500);
console.log('aviso cuaderno:',await B.evaluate(()=>(document.querySelector('.nbm.comgone')||{}).textContent));
await click(B,`[data-play="${code}"]`);await W(900);console.log('aviso al abrir:',await B.evaluate(()=>(document.querySelector('.comgone')||{}).textContent));
await click(B,'#coPlay');await W(600);console.log('partida:',await B.evaluate(()=>document.querySelector('h1').textContent));
await B.evaluate(()=>__dbg.win());await W(500);const m=await B.evaluate(()=>__dbg.g().murderer);await click(B,`#mbox .acc [data-p="${m}"]`);await W(500);console.log('ganado:',await B.evaluate(()=>document.querySelector('#mbox h2').textContent));
console.log('ERR',JSON.stringify(errs));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
