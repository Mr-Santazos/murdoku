// Idiomas, entrega 3a (14-12-2026): genera muchos casos (niveles, especiales, diario, mecánicas) y redacta todas sus
// declaraciones en los cuatro idiomas. Busca textos rotos, palabras españolas en los otros idiomas y nombres sin traducir
// (objetos, salas, armas, testigos, pistas, bordes). Deja todas las frases en /tmp/decl-<idioma>.txt para leerlas.
// Uso: NODE_PATH=$(npm root -g) node idiomas_declaraciones.js [número de semillas por tipo, 6 por defecto]
const {chromium}=require('playwright');const fs=require('fs');
const REPO=require('path').resolve(__dirname,'../../..'),K=+process.argv[2]||6;
const DBG='/tmp/decl-dbg.html';{const h=fs.readFileSync(REPO+'/dev/murdoku.html','utf8'),F='function draw(){';fs.writeFileSync(DBG,h.replace(F,'window.__ev=s=>eval(s);'+F))}
const BAD=/\$\{|undefined|NaN|\[object|=>|null/;
const ES={en:/\b(estaba|había|junto|sobre|ningún|ninguna|una|habitación|casilla|fila|columna|vio|cadáver|dueño|coartada|mitad|esquina|víctima|el|la|los|las|del|al|y)\b/,
 pt:/\b(estaba|había|ningún|ninguna|una|habitación|casilla|fila|columna|vio|cadáver|dueño|coartada|mitad|esquina|víctima|el|los|las|del|al|y)\b/,
 it:/\b(estaba|había|junto|sobre|ningún|ninguna|habitación|casilla|fila|columna|vio|cadáver|dueño|coartada|mitad|esquina|víctima|el|los|las|y)\b/};
(async()=>{const br=await chromium.launch();const errs=[];let pg;
 const open=async()=>{if(pg)await pg.close();pg=await br.newPage();pg.on('pageerror',e=>errs.push(e.message));await pg.goto('file://'+DBG);await pg.waitForTimeout(800)};await open();
 const jobs=[],M=[{},{weapon:true},{liar:true},{wit:true},{ev:true},{alibi:true,hora:true},{weapon:true,wit:true,ev:true}];
 for(const d of ['facil','medio','dificil'])for(let s=1;s<=K;s++)jobs.push([d,s*977+11,null,{...M[s%M.length],...(s%2?{v:2}:{})}]);
 const SC=await pg.evaluate(()=>[AUTHORS.flatMap(a=>a[1]),ENV]);
 SC[0].forEach((k,i)=>jobs.push(['agatha',i*331+7,k,k==='blackwood'?{}:M[i%M.length]]));
 SC[1].forEach((k,i)=>jobs.push(['diario',i*613+5,k,{...M[(i+1)%M.length],v:2}]));
 const r={out:{es:[],en:[],pt:[],it:[]},bad:[],n:jobs.length};
 for(const j of jobs){const t0=Date.now();if(process.env.V)console.log('empieza',JSON.stringify(j));const o=await Promise.race([new Promise(r=>setTimeout(()=>r({err:'más de 20 s generando '+JSON.stringify(j)}),20000)),pg.evaluate(j=>window.__ev(`((j)=>{const[d,seed,sc,o]=j;const out={};let g;try{g=generate(d,seed,sc||undefined,{...o})}catch(e){return{err:'gen '+d+' '+sc+' '+e.message}}
     G=g;G.opts=G.opts||{};const cl=[...G.clues,...(G.reserve||[]),...(G.extras||[])];
     for(const l of ['es','en','pt','it']){langSet(l,false);out[l]=cl.map(c=>{try{return txt(c)}catch(e){return'ERROR '+e.message+' '+JSON.stringify(c)}});
       out[l].push('· '+rulesHTML().replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').slice(0,400));
       out[l].push('· salas: '+G.rooms.map(rm=>rmDef(rm)+' ['+rmShort(rm)+']').join(', ')+' · objetos: '+[...new Set(G.obj.filter(Boolean))].map(o=>obNm(o)+'/'+obA(o)+'/'+obNo(o)).join(', '))}
     langSet('es',false);return{out}})`)(j),j)]);if(o.err&&o.err.startsWith('más de'))await open();
   if(o.err)r.bad.push(o.err);else for(const l in o.out)r.out[l].push(...o.out[l]);
   if(process.env.V||Date.now()-t0>8000)console.log('caso',j[0],j[2]||'',Date.now()-t0,'ms')}
 for(const l in r.out)fs.writeFileSync('/tmp/decl-'+l+'.txt',[...new Set(r.out[l])].join('\n'));
 let fail=0;for(const l of ['en','pt','it']){const L=[...new Set(r.out[l])];const b=L.filter(s=>BAD.test(s)||/^ERROR/.test(s)),e=L.filter(s=>!s.startsWith('·')&&ES[l].test(s.replace(/\b(Adso|Lord|Lady|Mr|Mrs|Miss|Madame|Monsieur|Mademoiselle|Fray|El|La)\b[^,.:]*/g,'')));
   console.log((b.length||e.length?'✗ ':'✓ ')+l+': '+L.length+' frases distintas; rotas '+b.length+', con español '+e.length);b.slice(0,8).forEach(x=>console.log('   roto: '+x));e.slice(0,12).forEach(x=>console.log('   ¿español?: '+x));fail+=b.length}
 console.log('casos',r.n,'fallos de generación',r.bad.length,r.bad.slice(0,3));console.log('errores:',errs.length?errs:'ninguno');if(fail||errs.length||r.bad.length)process.exitCode=1;await br.close()})();
