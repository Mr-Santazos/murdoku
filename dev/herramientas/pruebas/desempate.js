// Desempate del ranking diario (19-12-2026): con los mismos puntos, va detrás quien resolvió el caso más tarde (ese día o, si era un pendiente, otro día de la semana).
// Uso: sh dev/construir.sh; NODE_PATH=$(npm root -g) node desempate.js (Playwright, Pixel 7). Capturas en /tmp/shots/desempate-*.png
const {chromium,devices}=require('playwright');const fs=require('fs');
const REPO=require('path').resolve(__dirname,'../../..');const W=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
fs.mkdirSync('/tmp/shots',{recursive:true});
for(const [src,dst] of [['dev/murdoku.html','/tmp/dbgd.html'],['index.html','/tmp/dbgd_gh.html']]){let h=fs.readFileSync(REPO+'/'+src,'utf8');const F='function draw(){';if(!h.includes(F))throw 'sin draw';
  h=h.replace(F,"window.__dbg={g:()=>G,s:()=>S,win:()=>{S.place=G.pos.slice();check()},st:()=>loadStats(),ev:s=>eval(s)};"+F);fs.writeFileSync(dst,h)}
const NOW=new Date(2026,11,18,18,0); // viernes 18-12-2026, 18:00
const T=(d,h,m=0)=>new Date(2026,11,d,h,m).getTime();
const SK='murdoku-stats-v1',LANG_K='murdoku-idioma';
(async()=>{const br=await chromium.launch();const errs=[];const mem={};
 // hoy (18): todos con 5:00 sin pistas salvo Rosa; Luis sin «fin» (resultado antiguo), Marta con un «fin» imposible (anterior al día) que se ignora
 mem['ranking/luis']={alias:'Luis',av:1,days:{'2026-12-14':{t:200,h:0,dd:0,w:0,at:T(14,11),fin:T(14,11)},'2026-12-18':{t:300,h:0,dd:0,w:0,at:T(18,10)}}};
 mem['ranking/marta']={alias:'Marta',av:2,days:{'2026-12-18':{t:300,h:0,dd:0,w:0,at:T(18,12),fin:T(10,9)}}};
 mem['ranking/pedro']={alias:'Pedro',av:3,days:{'2026-12-18':{t:300,h:0,dd:0,w:0,at:T(18,17,30),fin:T(18,9)}}}; // lo resolvió a las 9 y lo envió a las 17:30
 mem['ranking/rosa']={alias:'Rosa',av:0,days:{'2026-12-18':{t:240,h:1,dd:0,w:0,at:T(18,16)}}}; // 4:00 + 1 pista = 5:00 de puntos
 async function page(file,{uid,lang='es'}={}){const ctx=await br.newContext({...devices['Pixel 7'],locale:lang==='es'?'es-ES':lang,deviceScaleFactor:2});const pg=await ctx.newPage();
  await pg.clock.setFixedTime(NOW);
  pg.on('pageerror',e=>errs.push(file+': '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|net::|Failed to load/.test(m.text()))errs.push(file+' consola: '+m.text())});
  if(uid){await pg.exposeFunction('__db',(op,p,d)=>{if(op==='get')return JSON.stringify(mem[p]??null);if(op==='set'){mem[p]=JSON.parse(d);return JSON.stringify('ok')}
    if(op==='list')return JSON.stringify(Object.entries(mem).filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>[k.split('/')[1],v]))});
   await pg.addInitScript(uid=>{const doc=p=>({get:async()=>{const v=JSON.parse(await window.__db('get',p));return{exists:v!==null,data:()=>v}},set:async d=>{await window.__db('set',p,JSON.stringify(d))},update:async d=>{const v=JSON.parse(await window.__db('get',p))||{};await window.__db('set',p,JSON.stringify({...v,...d}))}});
    const db={doc,collection:c=>({limit:()=>({get:async()=>{const r=JSON.parse(await window.__db('list',c));return{docs:r.map(([id,v])=>({id,exists:true,data:()=>v}))}}})})};
    window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>uid,me:async()=>({name:uid}),profiles:async()=>({})}:null}},uid)}
  await pg.addInitScript(([lg,SK,LANG_K])=>{if(!sessionStorage.getItem('ini')){localStorage.clear();sessionStorage.setItem('ini',1);localStorage.setItem('murdoku-alias',JSON.stringify('Ana'));localStorage.setItem('murdoku-tutorial','1');if(lg!=='es')localStorage.setItem(LANG_K,JSON.stringify(lg));
    localStorage.setItem(SK,JSON.stringify({started:{},solved:[],daily:{}}))}},[lang,SK,LANG_K]);
  return{pg,ctx}}
 const names=(pg,sc='#app')=>pg.$$eval(sc+' table.rk tbody tr td:nth-child(2)',e=>e.map(x=>x.textContent.trim()));
 const file='file:///tmp/dbgd.html';
 {const{pg,ctx}=await page(file,{uid:'ana'});await pg.goto(file);await W(1500);
  await pg.evaluate(()=>__dbg.ev('rankingScreen()'));await W(1500);
  let n=await names(pg);ok('hoy, empate a 5:00: '+n.join(', '),n.join()==='Pedro,Luis,Marta,Rosa');
  // Ana juega el de hoy ahora (18:00) y hace también 5:00: queda la última
  await pg.evaluate(()=>__dbg.ev('playDaily()'));await W(2500);await pg.evaluate(()=>{const b=document.querySelector('#bPlay');if(b)b.click()});await W(300);
  await pg.evaluate(()=>{__dbg.s().t0=Date.now()-300000;__dbg.s().hints=0;__dbg.win()});await W(600);let m=await pg.evaluate(()=>__dbg.g().murderer);await pg.click(`#mbox .acc [data-p="${m}"]`);await W(2500);
  let win=await pg.textContent('#rkWin');ok('Ana, 5:00 a las 18:00: '+win.slice(0,40),/puesto 5 de 5/.test(win));
  ok('guarda cuándo lo resolvió',mem['ranking/ana'].days['2026-12-18'].fin===NOW.getTime());
  await pg.evaluate(()=>{const r=document.querySelector('#rkWin');if(r)r.scrollIntoView({block:'center'})});await W(200);await pg.screenshot({path:'/tmp/shots/desempate-1-resuelto.png'});
  await pg.click('#bRk');await W(1500);n=await names(pg);ok('ranking de hoy: '+n.join(', '),n.join()==='Pedro,Luis,Marta,Rosa,Ana');
  await pg.screenshot({path:'/tmp/shots/desempate-2-hoy.png',fullPage:true});
  // pendiente del lunes jugado hoy con el mismo tiempo que Luis: detrás de Luis
  await pg.evaluate(()=>__dbg.ev("playDaily('2026-12-14')"));await W(2500);await pg.evaluate(()=>{const b=document.querySelector('#bPlay');if(b)b.click()});await W(300);
  await pg.evaluate(()=>{__dbg.s().t0=Date.now()-200000;__dbg.s().hints=0;__dbg.win()});await W(600);m=await pg.evaluate(()=>__dbg.g().murderer);await pg.click(`#mbox .acc [data-p="${m}"]`);await W(2500);
  win=await pg.textContent('#rkWin');ok('lunes jugado el viernes: '+win.slice(0,50),/puesto 2 de 2 de ese día/.test(win));
  const tb=await names(pg,'#rkWin');ok('tabla del lunes: '+tb.join(', '),tb.join()==='Luis,Ana');
  await pg.evaluate(()=>{const r=document.querySelector('#rkWin');if(r)r.scrollIntoView({block:'center'})});await W(200);await pg.screenshot({path:'/tmp/shots/desempate-3-pendiente.png'});
  await ctx.close()}
 // resultado sin enviar: se envía más tarde pero cuenta la hora en que se resolvió
 {const ord=await (async()=>{const{pg,ctx}=await page(file,{uid:'eva'});await pg.goto(file);await W(1200);
   const r=await pg.evaluate(()=>{const all=[{id:'a',days:{'2026-12-18':{t:300,at:Date.parse('2026-12-18T17:00:00'),fin:Date.parse('2026-12-18T08:00:00')}}},{id:'b',days:{'2026-12-18':{t:300,at:Date.parse('2026-12-18T09:00:00')}}},{id:'c',days:{'2026-12-18':{t:299,at:Date.parse('2026-12-18T23:00:00')}}}];return __dbg.ev('rkRows')(all,'day','2026-12-18').map(x=>x.id).join()});await ctx.close();return r})();
  ok('enviado tarde, resuelto temprano: '+ord,ord==='c,a,b')}
 // inglés y GitHub: mismo orden
 {const{pg,ctx}=await page(file,{uid:'tom',lang:'en'});await pg.goto(file);await W(1200);await pg.evaluate(()=>__dbg.ev('rankingScreen()'));await W(1500);
  const n=await names(pg);ok('inglés: '+n.join(', '),n.join()==='Pedro,Luis,Marta,Rosa,Ana');await pg.screenshot({path:'/tmp/shots/desempate-4-en.png',fullPage:true});await ctx.close()}
 {const f2='file:///tmp/dbgd_gh.html';const{pg,ctx}=await page(f2,{});await pg.goto(f2);await W(1200);
  const r=await pg.evaluate(()=>{const all=[{id:'x',days:{'2026-12-18':{t:300,at:2e12}}},{id:'y',days:{'2026-12-18':{t:300,at:1.9e12}}}];return __dbg.ev('rkRows')(all,'day','2026-12-18').map(x=>x.id).join()});
  ok('github: '+r,r==='y,x');await ctx.close()}
 ok('sin errores de página '+errs.slice(0,5).join(' || '),!errs.length);
 await br.close()})();
