// Idiomas, entrega 1 (14-12-2026; ajustada en la 2a): sistema de traducción y selector en Opciones › Idioma, en claude.ai y en GitHub.
// Uso: NODE_PATH=$(npm root -g) node idiomas.js (Playwright, Pixel 7). Capturas en /tmp/shots/idiomas-*.png.
const {chromium,devices}=require('playwright');
const REPO=require('path').resolve(__dirname,'../../..');const W=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
(async()=>{const br=await chromium.launch();const errs=[];
 async function page(file,{locale='es-ES',theme,dark,lang}={}){
  const ctx=await br.newContext({...devices['Pixel 7'],locale,colorScheme:dark?'dark':'light',deviceScaleFactor:2});const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(file+': '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|net::/.test(m.text()))errs.push(file+' consola: '+m.text())});
  await pg.addInitScript(([t,l])=>{if(!sessionStorage.getItem('ini')){localStorage.clear();sessionStorage.setItem('ini',1);
    localStorage.setItem('murdoku-alias',JSON.stringify('Ana'));localStorage.setItem('murdoku-tutorial','1');
    if(t)localStorage.setItem('murdoku-theme',JSON.stringify(t));if(l)localStorage.setItem('murdoku-idioma',JSON.stringify(l))}},[theme,lang]);
  await pg.goto(file);await W(1000);return{pg,ctx}}
 const opts=async pg=>{await pg.click('.hmenu [data-go="opts"]');await W(400)};
 const title=pg=>pg.textContent('#mbox .shh h2');
 for(const[name,file,theme]of[['claude','file://'+REPO+'/dev/murdoku.html','clasico'],['github','file://'+REPO+'/index.html','acuarela']]){
  // navegador en alemán (idioma que no está): español. Desde la entrega 4 los cuatro idiomas están completos y se detectan
  {const{pg,ctx}=await page(file,{locale:'de-DE',theme});ok(name+': navegador en alemán → español',await pg.evaluate(()=>langNow()==='es'));await ctx.close()}
  for(const[loc,l]of[['pt-BR','pt'],['it-IT','it']]){const{pg,ctx}=await page(file,{locale:loc,theme});ok(name+': navegador '+loc+' → '+l,await pg.evaluate(l=>langNow()===l,l));await ctx.close()}
  {const{pg,ctx}=await page(file,{locale:'en-US',theme,lang:'es'});
   ok(name+': idioma elegido (español) manda sobre el del navegador',await pg.evaluate(()=>langNow()==='es'&&document.documentElement.lang==='es'));
   ok(name+': sin idioma elegido, navegador en inglés → inglés',await pg.evaluate(()=>langDetect()==='en'));
   ok(name+': sin aviso de traducción en curso',await pg.evaluate(()=>LANGS.every(x=>x[2]===1)));
   await opts(pg);ok(name+': Opciones en español',await title(pg)==='Opciones');
   await pg.click('#mbox [data-go="lang"]');await W(400);ok(name+': hoja Idioma',await title(pg)==='Idioma'&&(await pg.$$('#mbox [data-lang]')).length===4);
   ok(name+': los cuatro se pueden elegir',await pg.evaluate(()=>[...document.querySelectorAll('#mbox [data-lang]')].every(b=>!b.disabled)));
   await pg.screenshot({path:`/tmp/shots/idiomas-${name}-1-selector.png`});
   await pg.click('#mbox [data-lang="en"]');await W(500);
   ok(name+': elegir inglés vuelve a Opciones traducidas',await title(pg)==='Options'&&(await pg.textContent('#mbox')).includes('Language ›'));
   ok(name+': html lang=en y guardado',await pg.evaluate(()=>document.documentElement.lang==='en'&&localStorage.getItem('murdoku-idioma')==='"en"'));
   await pg.screenshot({path:`/tmp/shots/idiomas-${name}-2-options.png`});
   await pg.click('#mbox [data-go="report"]');await W(400);ok(name+': fallos y sugerencias en inglés',await title(pg)==='Bugs and suggestions'&&(await pg.textContent('#rpS'))==='Send');
   await pg.click('#rpS');await W(300);ok(name+': aviso en inglés',(await pg.textContent('#rpE')).includes('write a little more'));
   await pg.screenshot({path:`/tmp/shots/idiomas-${name}-3-report.png`});
   await pg.click('#mbox [data-back]');await W(300);ok(name+': ‹ Back',await title(pg)==='Options');
   // ranking: los avisos de cada versión
   ok(name+': avisos del ranking de su versión',await pg.evaluate(n=>{const e=I18N.why.en.nodb,s=I18N.why.es.nodb;return n==='github'?/Google/.test(e)&&/Google/.test(s)&&!/Claude/.test(JSON.stringify(I18N.why)):/Claude/.test(e)&&/Claude/.test(s)},name));
   // recargar: se mantiene
   await pg.reload();await W(1500);ok(name+': tras recargar sigue en inglés',await pg.evaluate(()=>langNow()==='en'));
   // lo que no está traducido sale en español
   ok(name+': lo no traducido cae al español',await pg.evaluate(()=>t('no.existe')==='no.existe'&&i18nPack('prueba',{es:{a:'uno'}}).a==='uno'&&i18nGet('tut','title')==='Practice case'));
   await ctx.close()}
  // portugués e italiano, y vuelta al español
  {const{pg,ctx}=await page(file,{theme,lang:'pt'});
   await opts(pg);ok(name+': portugués',await title(pg)==='Opções');
   await pg.click('#mbox [data-go="lang"]');await W(300);await pg.click('#mbox [data-lang="it"]');await W(400);ok(name+': italiano',await title(pg)==='Opzioni');
   await pg.click('#mbox [data-go="report"]');await W(300);ok(name+': fallos en italiano',await title(pg)==='Errori e suggerimenti');
   await pg.click('#mbox [data-back]');await W(300);await pg.click('#mbox [data-go="lang"]');await W(300);
   await pg.screenshot({path:`/tmp/shots/idiomas-${name}-4-italiano.png`});
   await pg.click('#mbox [data-lang="es"]');await W(400);ok(name+': vuelta al español',await title(pg)==='Opciones'&&await pg.evaluate(()=>document.documentElement.lang==='es'));
   // el tutorial sigue funcionando
   await pg.click('#mbox [data-close]');await W(200);await opts(pg);await pg.click('#mbox [data-go="rules"]');await W(300);await pg.click('#mbox [data-tut]');await W(800);
   ok(name+': tutorial',!!(await pg.$('#tut')));await ctx.close()}
 }
 // Pastel en modo oscuro
 {const{pg,ctx}=await page('file://'+REPO+'/dev/murdoku.html',{theme:'cozy',dark:true,lang:'pt'});await opts(pg);await pg.click('#mbox [data-go="lang"]');await W(400);
  await pg.screenshot({path:'/tmp/shots/idiomas-pastel-oscuro.png'});await ctx.close()}
 await br.close();console.log('errores:',errs.length?errs:'ninguno');if(errs.length)process.exitCode=1})();
