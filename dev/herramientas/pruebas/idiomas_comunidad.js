// Idiomas, entrega 4 (14-12-2026): idioma de los casos creados y de la comunidad.
// Un caso se crea en el idioma del jugador (c.lg) y se juega siempre en ese idioma (GLANG), aunque quien lo juegue tenga otro;
// el creador traduce los tipos de sala y guarda lo escrito tal cual; la lista muestra y filtra por idioma; filtro de palabras por idioma.
// Uso: NODE_PATH=$(npm root -g) node idiomas_comunidad.js  (capturas en /tmp/shots/com-lg-*.png)
const {chromium,devices}=require('playwright');const fs=require('fs');
const REPO=require('path').resolve(__dirname,'../../..');
const DBG='/tmp/comlg-dbg.html';{const h=fs.readFileSync(REPO+'/dev/murdoku.html','utf8'),F='function draw(){';fs.writeFileSync(DBG,h.replace(F,'window.__ev=s=>eval(s);'+F))}
const ok=(m,c,x)=>{console.log((c?'✓ ':'✗ ')+m+(c||x===undefined?'':' → '+JSON.stringify(x).slice(0,300)));if(!c)process.exitCode=1};
(async()=>{const br=await chromium.launch();const ctx=await br.newContext({...devices['Pixel 7']});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+DBG);await pg.waitForTimeout(800);const ev=s=>pg.evaluate(s=>window.__ev(s),s);
 // filtro de palabras
 ok('«porra» se admite en español',await ev(`!comBad('La porra del guardia','es')`));
 ok('«porra» no en portugués',await ev(`!!comBad('Que porra','pt')`));
 ok('«cazzo» no en italiano',await ev(`!!comBad('che cazzo','it')`));
 ok('lista común en todos',await ev(`['es','en','pt','it'].every(l=>comBad('shit happens',l))`));
 // piezas pintadas: el nombre del autor con el artículo del idioma
 ok('pieza pintada en portugués e italiano',await ev(`(()=>{OB.u_ptest=['chávenas','unas chávenas','ninguna chávena',0,1];OB.u_ptest2=['tamburo','un tamburo','ningún tamburo',0,0];langSet('pt',false);const a=obA('u_ptest')+'|'+obNo('u_ptest');langSet('it',false);const b=obA('u_ptest2')+'|'+obNo('u_ptest2');langSet('en',false);const c=obA('u_ptest2');langSet('es',false);return a==='umas chávenas|nenhuma chávena'&&b==='un tamburo|nessun tamburo'&&c==='a tamburo'})()`));
 // creador en portugués
 await ev(`langSet('pt',false)`);
 const a=await ev(`(()=>{const c0=edBlank(5,false),c=edFromGame(generate('facil',1234),'facil');edOpen(c);const r=c.rooms[0];const show=rmShow(r);
   const th1=THEMES[r.th].n[1],kept=rmStore(r.th,...thN(r.th));const own=rmStore(r.th,'a','sala de jogos','Jogos');r.n=own;
   return{th1,lg:c.lg,lg0:c0.lg,GLANG,vic:c0.vic.name,show,kept,own,inn:rmIn(r),def:rmDef(c.rooms[1]||r)}})()`);
 ok('caso nuevo en portugués',a.lg==='pt'&&a.lg0==='pt'&&a.GLANG==='pt',a);
 ok('víctima por defecto traducida',!/^(el|la) /.test(a.vic),a.vic);
 ok('tipo de sala en portugués en el creador',a.show[0]!=='el'&&a.show[0]!=='la'||!/ó/.test(a.show[1]),a.show);
 ok('sin tocar se guarda el nombre español (se traduce solo)',a.kept[1]===a.th1,a.kept);
 ok('nombre propio con artículo portugués',a.inn==='na sala de jogos',a.inn);
 await ev(`edTab='historia';edScreen()`);await pg.waitForTimeout(300);
 ok('selector de idioma del caso',await ev(`document.querySelector('#ehL').value==='pt'`));
 await pg.screenshot({path:'/tmp/shots/com-lg-creador-pt.png',fullPage:false});
 // publicar y jugar desde inglés
 const b=await ev(`(()=>{const c=ED;c.title='O crime da sala';const e=comEntry(c,'Ana');const cc=comCase(e.c);const s=comSum({...e,code:'COM-2345'});return{why:comWhy,e:{lg:e.lg,m:e.m.lg,c:e.c.lg},cc:cc&&cc.lg,s:s&&s.lg}})()`);
 ok('el caso publicado lleva su idioma',b.e.lg==='pt'&&b.e.m==='pt'&&b.e.c==='pt'&&b.cc==='pt'&&b.s==='pt',b);
 ok('los casos antiguos sin idioma son en español',await ev(`comSum({code:'COM-2346',t:'x',au:'y',m:{}}).lg==='es'&&comCase({...comEntry(ED,'Ana').c,lg:undefined}).lg==='es'`));
 await ev(`langSet('en',false)`);
 const c=await ev(`(()=>{const e=comEntry(ED,'Ana');e.code='COM-2345';const cc=comCase(e.c);comPlay(e,cc);return{lang:LANG,GLANG,g:G.lang,ui:document.querySelector('#bNew').textContent}})()`);
 await pg.waitForTimeout(500);
 ok('jugado en portugués con la interfaz en inglés',c.lang==='en'&&c.GLANG==='pt'&&c.g==='pt',c);
 const st=await ev(`[...document.querySelectorAll('.pc li')].map(x=>x.textContent).join(' | ')+' || '+document.querySelector('.story').innerText`);
 ok('declaraciones e historia en portugués',/estava|Encontraram|havia/.test(st)&&!/\bwas\b|They have found/.test(st),st);
 await ev(`startPlay()`);await pg.waitForTimeout(300);await pg.screenshot({path:'/tmp/shots/com-lg-jugar-en-pt.png'});
 await ev(`start()`);ok('al volver a la portada, idioma del jugador',await ev(`GLANG===null&&CL()==='en'`));
 // lista: etiqueta y filtro
 await ev(`COM={list:[comSum({code:'COM-2345',lg:'pt',t:'O crime da sala',au:'Ana',m:{N:5,r:'0'.repeat(25),th:['salon'],lg:'pt'},N:5,lv:2}),comSum({code:'COM-2346',t:'El crimen viejo',au:'Luis',m:{N:5,r:'0'.repeat(25),th:['salon']},N:5,lv:2}),comSum({code:'COM-2347',t:'The Hall',au:'Tom',m:{N:5,r:'0'.repeat(25),th:['salon'],lg:'en'},N:5,lv:2})],ret:[],at:Date.now(),full:{}};comLoad=async()=>COM;comHome()`);
 await pg.waitForTimeout(500);
 ok('etiquetas de idioma',await ev(`[...document.querySelectorAll('.cmc .lgb')].map(x=>x.textContent).sort().join()==='EN,ES,PT'`));
 await pg.screenshot({path:'/tmp/shots/com-lg-lista.png'});
 await pg.selectOption('#cmLg','pt');await pg.waitForTimeout(200);
 ok('filtro por idioma',await ev(`[...document.querySelectorAll('.cmc h3')].map(x=>x.textContent).join()==='O crime da sala'`));
 await ev(`langSet('es',false)`);
 console.log('errores:',errs.length?errs:'ninguno');if(errs.length)process.exitCode=1;await br.close()})();
