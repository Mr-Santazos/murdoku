// Idiomas, entrega 3 (14-12-2026): historias, resolución narrada, capítulos y caso de amor en los cuatro idiomas.
// 1) Comprueba que cada paquete traducido tiene las mismas claves y el mismo número de frases que el español (las
//    frases se eligen por posición: mismo código = mismo caso y misma historia en cualquier idioma).
// 2) Juega muchos casos (niveles, especiales, diario con sus seis entornos, amor) y saca historia y resolución.
// 3) Juega las tres noches de Blackwood Hall hasta el epílogo. Deja los textos en /tmp/hist-<idioma>.txt.
// Uso: NODE_PATH=$(npm root -g) node idiomas_historias.js [semillas por tipo, 3 por defecto]
const {chromium}=require('playwright');const fs=require('fs');
const REPO=require('path').resolve(__dirname,'../../..'),K=+process.argv[2]||3;
const DBG='/tmp/hist-dbg.html';{const h=fs.readFileSync(REPO+'/dev/murdoku.html','utf8'),F='function draw(){';fs.writeFileSync(DBG,h.replace(F,'window.__ev=s=>eval(s);'+F))}
const BAD=/\$\{|undefined|NaN|\[object|=>|\bnull\b|\{o\|a\}|\{\w*\|\w*\}/;
const ES={en:/(?<![\p{L}-])(estaba|había|junto|sobre|una|habitación|casilla|víctima|el|la|los|las|del|al|y|muerto|muerta|encontrado|noche|mientras|nadie)(?![\p{L}])/u,
 pt:/(?<![\p{L}-])(estaba|había|habitación|casilla|víctima|el|los|las|del|al|y|muerto encontrado|mientras|nadie|noche)(?![\p{L}])/u,
 it:/(?<![\p{L}-])(estaba|había|junto|sobre|habitación|casilla|víctima|el|los|las|y|muerto encontrado|mientras|nadie|noche)(?![\p{L}])/u};
const NAMES=/\b(Adso|Lord|Lady|Madame|Monsieur|Mademoiselle|Sir|El|La|Las|Los|De|Del)\b[^,.:;]*/g;
(async()=>{const br=await chromium.launch();const errs=[];const pg=await br.newPage({viewport:{width:412,height:915}});pg.on('pageerror',e=>errs.push(e.stack.slice(0,400)));
 await pg.goto('file://'+DBG);await pg.waitForTimeout(800);let fail=0;
 // 1) paridad de los paquetes
 const par=await pg.evaluate(()=>window.__ev(`(()=>{const E={ACT_ON,ACT_NEAR,ACT_ANY,ACT_MONK,LINKS,ENDS2,VICT,CLOSE,MOTIVES,AMOR,QUOTES},out=[];
   const vics=Object.values(SCEN).flatMap(s=>s.victims?s.victims.map(v=>v[0]):s.victim?[s.victim[0]]:[]),jobs=Object.values(SCEN).flatMap(s=>(s.jobs||[]).flat());
   const same=(a,b,w)=>{if(typeof a==='string'){if(typeof b!=='string')out.push(w+' no es texto');return}if(Array.isArray(a)){if(!Array.isArray(b)||a.length!==b.length)out.push(w+': '+(b&&b.length)+' en vez de '+a.length)}else for(const k in a){if(!b||!(k in b))out.push(w+'.'+k+' falta');else same(a[k],b[k],w+'.'+k)}if(b&&typeof b==='object'&&!Array.isArray(a)&&w.includes('.'))for(const k in b)if(!(k in a))out.push(w+'.'+k+' sobra')};
   for(const l of ['en','pt','it']){const P=GTR[l].nr;same(E,P,l);
     Object.keys(SCEN).filter(k=>k!=='creador').forEach(k=>{const s=SCEN[k];if(!P.title[k])out.push(l+' título '+k);if(!P.short[k])out.push(l+' short '+k);if(s.out){if(!P.intro[k]||P.intro[k].length!==s.intro.length)out.push(l+' intro '+k);if(!P.close[k]||P.close[k].length!==s.close.length)out.push(l+' close '+k);if(!P.en[k])out.push(l+' en '+k)}else if(!P.story[k])out.push(l+' story '+k)});
     vics.forEach(v=>{if(!P.vic[v])out.push(l+' víctima '+v)});jobs.forEach(j=>{if(!P.jobs[j])out.push(l+' oficio '+j)})}
   for(const k in E){const a=E[k];if(Array.isArray(a)){if(new Set(a).size!==a.length)out.push('es repetidas '+k)}}
   return out})()`));
 console.log(par.length?'✗ paquetes: '+par.join(' | '):'✓ paquetes: mismas claves y mismo número de frases en en/pt/it');fail+=par.length;
 // 2) casos
 const jobs=[],M=[{},{weapon:true},{liar:true},{wit:true},{ev:true},{alibi:true},{weapon:true,wit:true,ev:true}];
 for(const d of ['facil','medio','dificil'])for(let s=1;s<=K;s++)jobs.push([d,s*977+11,null,{...M[s%M.length],v:2}]);
 const SC=await pg.evaluate(()=>[AUTHORS.flatMap(a=>a[1]).filter(k=>k!=='blackwood'),ENV]);
 SC[0].forEach((k,i)=>{for(let s=0;s<Math.max(1,K-1);s++)jobs.push(['agatha',i*331+7+s*97,k,M[(i+s)%M.length]])});
 SC[1].forEach((k,i)=>{for(let s=0;s<K;s++)jobs.push(['diario',i*613+5+s*101,k,{...M[(i+s+1)%M.length],v:2}])});
 jobs.push(['diario',4242,'aldea',{v:3,dani:true,lucia:true,amor:true}],['medio',777,'mansion',{v:3,dani:true,lucia:true,amor:true}]);
 const out={es:[],en:[],pt:[],it:[]};
 for(const j of jobs){const o=await pg.evaluate(j=>window.__ev(`((j)=>{const[d,seed,sc,o]=j;let g;try{g=generate(d,seed,sc||undefined,{...o})}catch(e){return{err:e.message}}if(!g)return{err:'sin caso'};
     G=g;G.opts={...(G.opts||{}),...(o.amor?{amor:true}:{})};const N=G.N;const r={};
     for(const l of ['es','en','pt','it']){langSet(l,false);S={place:Array(N+(G.weapon?1:0)).fill(-1),marks:new Set(),notes:new Map(),struck:new Set(),hist:[],cell:-1,hints:0,dd:0,wrong:0,t0:Date.now(),done:false,flag:-1,dead:[],paused:true};
       try{layout();const tx=e=>e?e.innerText:'';r[l]=['# '+[d,seed,sc,JSON.stringify(o)].join(' ')+' · '+document.querySelector('.top h1').innerText,tx(document.querySelector('.story')),
         ...[...document.querySelectorAll('.pc small')].map(e=>'· '+e.innerText),...(G.scen?[...new DOMParser().parseFromString(narrative(),'text/html').querySelectorAll('p')].map(p=>p.textContent):[]),'· móvil: '+motiveOf(G)]}catch(e){r[l]=['ERROR '+e.message+' '+e.stack.split('\\n')[1]]}}
     langSet('es',false);return{r}})`)(j),j);
   if(o.err){console.log('✗ caso',JSON.stringify(j),o.err);fail++;continue}for(const l in o.r)out[l].push(...o.r[l],'')}
 // 3) capítulos
 for(const l of ['es','en','pt','it']){await pg.evaluate(l=>window.__ev(`langSet('${l}',false)`),l);
   await pg.evaluate(()=>window.__ev(`newGame('medio','blackwood',{chap:true,seed:4321})`));await pg.waitForTimeout(2500);
   const T=out[l];T.push('# capítulos');
   for(let k=1;k<=3;k++){await pg.waitForFunction(()=>window.__ev('!!(G&&G.chapter&&document.querySelector(".story"))'),null,{timeout:60000});
     T.push(await pg.evaluate(()=>document.querySelector('.top h1').innerText+' · '+document.querySelector('.story').innerText),...await pg.evaluate(()=>[...document.querySelectorAll('.quote')].map(e=>'· '+e.innerText)));
     await pg.evaluate(()=>window.__ev(`S.paused=false;S.t0=Date.now();S.done=true;chapterWin(G.murderer)`));await pg.waitForTimeout(300);
     T.push(...await pg.evaluate(()=>[...document.querySelectorAll('#mbox p,#mbox li')].map(e=>e.innerText)));
     if(k<3){await pg.click('#mNext');await pg.waitForTimeout(2500)}}
   const acc=await pg.$('#mbox .acc button');if(acc){await acc.click();await pg.waitForTimeout(300);T.push(...await pg.evaluate(()=>[...document.querySelectorAll('#mbox p')].map(e=>e.innerText)))}
   await pg.evaluate(()=>document.querySelector('#modal').classList.remove('open'))}
 await pg.evaluate(()=>window.__ev(`langSet('es',false)`));
 for(const l in out)fs.writeFileSync('/tmp/hist-'+l+'.txt',out[l].join('\n'));
 for(const l of ['en','pt','it']){const L=out[l].filter(s=>s&&!s.startsWith('#'));const b=L.filter(s=>BAD.test(s)||/^ERROR/.test(s)),e=L.filter(s=>ES[l].test(s.replace(NAMES,'')));
   console.log((b.length||e.length?'✗ ':'✓ ')+l+': '+L.length+' párrafos; rotos '+b.length+', con español '+e.length);b.slice(0,8).forEach(x=>console.log('   roto: '+x.slice(0,300)));e.slice(0,10).forEach(x=>console.log('   ¿español?: '+x.slice(0,300)));fail+=b.length}
 const eb=out.es.filter(s=>BAD.test(s)||/^ERROR/.test(s));console.log((eb.length?'✗':'✓')+' es: rotos '+eb.length);eb.slice(0,5).forEach(x=>console.log('   '+x.slice(0,300)));fail+=eb.length;
 console.log('casos',jobs.length,'· errores:',errs.length?errs.slice(0,5):'ninguno');if(fail||errs.length)process.exitCode=1;await br.close()})();
