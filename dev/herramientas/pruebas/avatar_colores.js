// Editor de avatar: colores de las gafas y de la camiseta, y las opciones de avatar_mas.js (31-12-2026).
// Uso: NODE_PATH=$(npm root -g) node avatar_colores.js [murdoku.html anterior]   (Playwright, Pixel 7; capturas en /tmp/shots)
// Con la página anterior comprueba que un avatar guardado sin los colores nuevos sale idéntico.
const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const REPO=path.resolve(__dirname,'../../..'),W=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
const FILES={'/claude':REPO+'/dev/murdoku.html','/github':REPO+'/index.html','/old':process.argv[2]};
// avatar guardado con la versión anterior: sin innerColor ni pastaColor
const AV={face:'ovalo',skin:'#f1c7a5',hair:'raya',hairColor:'#3b2418',facial:'none',outfit:'peto',outfitColor:'#3f6fa8',accent:'#8e2f3c',hat:'none',hatColor:'#2b2a2a',acc:['pasta'],bg:'#c9e3d2'};
const SHIRT='#3f9a5c',GLASS='#3f6fa8';
(async()=>{fs.mkdirSync('/tmp/shots',{recursive:true});
 const srv=http.createServer((q,r)=>{const f=FILES[q.url.split('?')[0]];if(!f){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(fs.readFileSync(f))}).listen(0);
 const base='http://localhost:'+srv.address().port,br=await chromium.launch(),errs=[];
 const open=async(url,{lang='es',theme='clasico',dark,av=AV}={})=>{const ctx=await br.newContext({...devices['Pixel 7'],colorScheme:dark?'dark':'light'}),pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(url+' '+theme+' '+e.message));await ctx.route(u=>u.hostname!=='localhost',r=>r.abort());
  await pg.addInitScript(([l,t,a])=>{if(sessionStorage.getItem('ini'))return;sessionStorage.setItem('ini',1);const s=(k,v)=>localStorage.setItem(k,JSON.stringify(v));s('murdoku-idioma',l);s('murdoku-theme',t);s('murdoku-tutorial',1);s('murdoku-alias','Daniel');s('murdoku-custom-av',a);s('murdoku-avatar',4)},[lang,theme,av]);
  await pg.goto(base+url);await pg.waitForSelector('#bAv svg');return{ctx,pg}};
 const editor=async pg=>{await pg.click('#bAv');await pg.click('#avEd');await pg.waitForSelector('.avopts')};
 const tab=(pg,k)=>pg.click(`.avtabs [data-t="${k}"]`),has=async(pg,k)=>!!(await pg.$(`.avtabs [data-t="${k}"]`)),prev=pg=>pg.$eval('.aved .prev',x=>x.innerHTML),pick=(pg,v)=>pg.click(`.avopts [data-v="${v}"]`);
 const flujo=async url=>{const{pg,ctx}=await open(url),m=s=>url+': '+s;await editor(pg);
  ok(m('salen las dos pestañas'),await has(pg,'innerColor')&&await has(pg,'pastaColor'));
  const p0=await prev(pg);ok(m('por defecto, los colores de siempre'),p0.includes('#ead4aa')&&p0.includes('#c8202a'));
  await tab(pg,'innerColor');await pick(pg,SHIRT);let p=await prev(pg);ok(m('camiseta cambiada'),p.includes(SHIRT)&&!p.includes('#ead4aa'));
  if(url==='/claude')await pg.screenshot({path:'/tmp/shots/col-1-camiseta.png'});
  await tab(pg,'pastaColor');await pick(pg,GLASS);p=await prev(pg);ok(m('gafas cambiadas'),!p.includes('#c8202a')&&p.split(`stroke="${GLASS}"`).length>3);
  if(url==='/claude')await pg.screenshot({path:'/tmp/shots/col-2-gafas.png'});
  await tab(pg,'acc');await pick(pg,'pasta');ok(m('sin gafas de pasta no sale su color'),!(await has(pg,'pastaColor')));
  await pick(pg,'pasta');ok(m('al volver a ponerlas conserva el color'),await has(pg,'pastaColor')&&(await prev(pg)).includes(`stroke="${GLASS}"`));
  if(url==='/claude')await pg.screenshot({path:'/tmp/shots/col-3-complementos.png'});
  await tab(pg,'outfit');await pick(pg,'suit');ok(m('sin peto no sale el color de camiseta'),!(await has(pg,'innerColor')));await pick(pg,'peto');
  await pg.click('#aeOk');await pg.reload();await pg.waitForSelector('#bAv svg');const c=await pg.$eval('#bAv',x=>x.innerHTML),s=await pg.evaluate(()=>JSON.parse(localStorage.getItem('murdoku-custom-av')));
  ok(m('guardado y conservado al recargar'),c.includes(SHIRT)&&c.includes(GLASS)&&s.innerColor===SHIRT&&s.pastaColor===GLASS);
  // al azar, con una pestaña que puede desaparecer
  await editor(pg);await tab(pg,'innerColor');let bien=true;for(let k=0;k<40;k++){await pg.click('#aeRnd');const on=await pg.$$eval('.avtabs .on',x=>x.length),n=await pg.$$eval('.avopts button',x=>x.length);if(on!==1||!n)bien=false;if(await has(pg,'innerColor'))await tab(pg,'innerColor')}ok(m('al azar 40 veces: siempre hay una pestaña activa'),bien);await ctx.close()};
 // gorro navideño de cualquier color y límite de complementos (15; al pasarse se quita el más antiguo)
 const gorro=async url=>{const{pg,ctx}=await open(url),m=s=>url+': '+s,cols=[];await editor(pg);await tab(pg,'hat');await pick(pg,'gorronavidad');await tab(pg,'hatColor');
  for(const c of['#c8202a','#1f7a3d','#3f6fa8','#c9578a']){await pick(pg,c);if((await prev(pg)).includes(`fill="${c}"`))cols.push(c);if(url==='/claude')await pg.screenshot({path:`/tmp/shots/gorro-${cols.length}.png`})}ok(m('gorro navideño en 4 colores'),cols.length===4);
  await tab(pg,'acc');const ids=await pg.$$eval('.avopts button:not(.on)',x=>x.map(b=>b.dataset.v));for(const v of ids.slice(0,14))await pick(pg,v);const on=()=>pg.$$eval('.avopts .on',x=>x.map(b=>b.dataset.v));let a=await on();ok(m('15 complementos a la vez'),a.length===15&&a.includes('pasta'));
  const antes=await pg.$eval(`.avopts [data-v="${ids[14]}"] svg`,x=>x.innerHTML);await pick(pg,ids[14]);a=await on();ok(m('al pasar de 15 se quita el primero y la muestra coincide'),a.length===15&&!a.includes('pasta')&&a.includes(ids[14])&&(await prev(pg)).includes(antes));await ctx.close()};
 const estilo=async(theme,lang,dark)=>{const{pg,ctx}=await open('/claude',{theme,lang,dark,av:{...AV,innerColor:SHIRT,pastaColor:GLASS}});await editor(pg);await tab(pg,'pastaColor');await W(500);
  const l=await pg.$$eval('.avtabs button',x=>x.map(b=>b.textContent));await pg.screenshot({path:`/tmp/shots/col-${theme}${dark?'-oscuro':''}-${lang}.png`});await ctx.close();return[lang,l[7],l[8],l[11],l[12]].join(' | ')};
 const igual=async()=>{if(!FILES['/old'])return;const avs=[AV,{...AV,acc:['glasses','pasta','pipe'],outfit:'suit'},{...AV,hair:'larga',acc:[]}];
  const r=await Promise.all(avs.map(av=>Promise.all(['/old','/claude'].map(async u=>{const{pg,ctx}=await open(u,{av}),h=await pg.$eval('#bAv',x=>x.innerHTML);await ctx.close();return h}))));ok('avatares guardados antes: idénticos',r.every(([a,b])=>a===b&&a.length>500));
  // sospechosos de muchos casos, en todos los estilos: el dibujo no cambia
  const S=await Promise.all(['/old','/claude'].map(async u=>{const{pg,ctx}=await open(u),h=await pg.evaluate(()=>{const out=[];AVSEQ=0;for(let s=1;s<=12;s++)for(const[d,sc]of[['facil'],['dificil'],['diario','puerto'],['diario','aldea']]){const G=generate(d,s*4021+3,sc,{v:3});for(const m of['clasico','noir','cozy','cyber','retro','pixel','acuarela','western']){window.MTHEME=m;for(const p of G.people||G.P||[])if(p&&p.av)out.push(avatarSVG(p))}}return out});await ctx.close();return h}));
  ok('sospechosos idénticos: '+S[0].length,S[0].length>500&&S[0].every((x,i)=>x===S[1][i])&&S[0].length===S[1].length)};
 const opciones=async(lang,url='/claude')=>{const{pg,ctx}=await open(url,{lang}),n={};await editor(pg);for(const k of['outfit','hair','facial','hat','acc']){await tab(pg,k);
   const b=await pg.$$eval('.avopts button',x=>x.map(e=>[e.dataset.v,e.querySelector('small').textContent,e.querySelector('svg').innerHTML.replace(/(inv|dsk|am|fl|cq|ow)\d+/g,'')]));
   ok(`${lang} ${k}: ${b.length} opciones con nombre y dibujo propios`,b.every(x=>x[1]&&!/^av\.|undefined|NaN/.test(x[1]+x[2]))&&new Set(b.map(x=>x[1])).size===b.length&&new Set(b.map(x=>x[2])).size>=b.length-(k==='acc'?1:0));
   const w=await pg.$$eval('.avopts button',x=>x.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.trim()));if(w.length)console.log('  se salen:',lang,w.join(', '));
   if(lang==='es'){await pg.$eval('.avopts',(e,k)=>{e.scrollTop=e.scrollHeight*(k==='acc'?.5:.52)},k);await W(150);await pg.screenshot({path:`/tmp/shots/mas-${k}.png`})}
   if(lang==='es'&&k!=='hair'&&k!=='hat')for(const v of b.map(x=>x[0]).filter((_,i)=>i%6===5))await pick(pg,v)}
  await pg.click('#aeOk');await pg.reload();await pg.waitForSelector('#bAv svg');const s=await pg.evaluate(()=>JSON.parse(localStorage.getItem('murdoku-custom-av')));if(lang==='es')ok('opciones nuevas guardadas',s.acc.length===10&&AVN(s));await ctx.close()};
 const AVN=s=>s.outfit!=='peto'&&s.facial!=='none';
 const [,,,,, ...tx]=await Promise.all([flujo('/claude'),flujo('/github'),igual(),gorro('/claude'),gorro('/github'),estilo('cozy','en',true),estilo('pixel','pt'),estilo('cyber','it'),estilo('noir','es'),opciones('es'),opciones('en'),opciones('pt'),opciones('it')]);
 console.log(tx.filter(Boolean).join('\n'));ok('sin errores de página '+errs.join(' / '),!errs.length);srv.close();await br.close()})().catch(e=>{console.error(e);process.exit(1)});
