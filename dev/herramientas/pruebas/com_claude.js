// Entrega 3 (claude.ai): base de datos falsa compartida (como window.claude.use('db')) con dos usuarios; solo «dueno» escribe moderacion.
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
await click(A,'[data-go="creador"]');await click(A,'#edGen');await click(A,'[data-k="dificil"]');await A.evaluate(()=>{document.querySelector('#egS').value='01234'});await click(A,'#egGo');await W(2500);
await A.evaluate(()=>{__dbg.ed().title='El faro'});await click(A,'[data-et="probar"]');await click(A,'#edPlay');await winGame(A);await click(A,'#eBack');await click(A,'#cpGo');await click(A,'#cpOk');await W(800);
const code=await A.evaluate(()=>__dbg.ed().pub&&__dbg.ed().pub.code);console.log('publicado',code,Object.keys(mem));
const B=await player('bruno','Bruno');await click(B,'[data-go="comunidad"]');await W(900);console.log('tarjetas B',await B.evaluate(()=>document.querySelectorAll('.cmc').length));
await click(B,`[data-cplay="${code}"]`);await W(900);await winGame(B);await click(B,'#cwR [data-star="3"]');await W(500);console.log('valoraciones',JSON.stringify(mem['valoraciones/bruno']),'jugadas',JSON.stringify(mem['jugadas/bruno']));
await click(B,'#mAgain');await W(900);await B.screenshot({path:'/tmp/shots/k1-lista.png',fullPage:true});
// Bruno intenta moderar: no puede
await click(B,'#cmMod');await B.evaluate(c=>{document.querySelector('#cmMi').value=c},code);await click(B,'#cmMg');await W(500);console.log('Bruno modera:',await B.evaluate(()=>document.querySelector('#cmMe').textContent));await B.screenshot({path:'/tmp/shots/k2-mod.png'});
// el dueño retira
const O=await player('dueno','Dueño');await click(O,'[data-go="comunidad"]');await W(900);await click(O,'#cmMod');await O.evaluate(c=>{document.querySelector('#cmMi').value=c},code);await click(O,'#cmMg');await W(900);
console.log('dueño modera:',await O.evaluate(()=>document.querySelector('#cmMe').textContent),JSON.stringify(mem['moderacion/lista']));await O.screenshot({path:'/tmp/shots/k3-mod-dueno.png'});
await click(B,'#mbox [data-close]');await B.evaluate(()=>comHome());await W(900);console.log('tarjetas B tras retirar',await B.evaluate(()=>document.querySelectorAll('.cmc').length));
// Ana no puede volver a publicar ese código
await A.evaluate(()=>{closeSheet();edPane()});await W(300);await click(A,'#cpUp');await W(800);console.log('Ana actualiza:',await A.evaluate(()=>document.querySelector('#status').textContent));
// entrega 4: un caso con arma y mentiroso (desde el código AM-ME-1947-04242), publicado y jugado por Bruno
await A.evaluate(()=>creadorHome());await W(400);await click(A,'#edGen');await A.evaluate(()=>{document.querySelector('#egC').value='AM-ME-1947-04242'});await click(A,'#egCgo');await W(3000);
console.log('desde código: mech',await A.evaluate(()=>JSON.stringify(__dbg.ed().mech)),'estado',await A.evaluate(()=>__dbg.chk().state));
await A.evaluate(()=>{__dbg.ed().title='La mentira del candelabro'});await click(A,'[data-et="probar"]');await click(A,'#edPlay');await winGame(A);await click(A,'#eBack');await click(A,'#cpGo');await click(A,'#cpOk');await W(800);
const code2=await A.evaluate(()=>__dbg.ed().pub&&__dbg.ed().pub.code);console.log('publicado con mecánicas',code2,'mc',JSON.stringify(mem['casos/ana'].c[code2].m.mc));
await B.evaluate(()=>__dbg.ev('closeSheet();comHome()'));await W(900);await B.screenshot({path:'/tmp/shots/k4-lista-mec.png',fullPage:true});
await click(B,`[data-cc="${code2}"] h3`);await W(300);await B.screenshot({path:'/tmp/shots/k5-ficha-mec.png'});await click(B,'#ciPlay');await W(900);
console.log('partida B: arma',await B.evaluate(()=>!!__dbg.g().weapon),'mentiroso',await B.evaluate(()=>!!__dbg.g().opts.liar),'casillas',await B.evaluate(()=>__dbg.s().place.length));
await B.screenshot({path:'/tmp/shots/k6-intro-mec.png'});await winGame(B);await click(B,'#mMenu');
await B.evaluate(()=>{__dbg.nb()});await W(300);await B.evaluate(()=>{const s=document.querySelector('[data-nbq="mec"]');s.value='M';s.dispatchEvent(new Event('change',{bubbles:true}))});await W(400);
console.log('cuaderno filtro M:',await B.evaluate(()=>[...document.querySelectorAll('.nbc h3')].map(x=>x.textContent).join(' | ')));
await B.evaluate(()=>{const s=document.querySelector('[data-nbq="mec"]');s.value='none';s.dispatchEvent(new Event('change',{bubbles:true}))});await W(400);
console.log('cuaderno sin mecánicas:',await B.evaluate(()=>[...document.querySelectorAll('.nbc h3')].map(x=>x.textContent).join(' | ')));
// casos manipulados: se rechazan
console.log('manipulados:',await B.evaluate(e=>{const r=[],t=f=>{const c=JSON.parse(JSON.stringify(e.c));f(c);r.push(__dbg.cc(c)?'acepta':'rechaza '+__dbg.why())};
  t(c=>{});t(c=>{delete c.mech.liar});t(c=>{c.mech.weapon.name='la bomba'});t(c=>{c.mech.weapon.cell=(c.mech.weapon.cell+1)%(c.N*c.N)});t(c=>{c.clues.forEach(x=>delete x.lie)});t(c=>{delete c.mech});return r.join(' · ')},mem['casos/ana'].c[code2]));
// entrega 5: un caso con testigo y pistas físicas (desde el código TP-ME-1947-04242), publicado y jugado por Bruno
await A.evaluate(()=>creadorHome());await W(400);await click(A,'#edGen');await A.evaluate(()=>{document.querySelector('#egC').value='TP-ME-1947-04242'});await click(A,'#egCgo');await W(3000);
console.log('desde código TP: testigo',await A.evaluate(()=>!!__dbg.ed().mech.wit),'indicios',await A.evaluate(()=>__dbg.ed().mech.ev.length),'estado',await A.evaluate(()=>__dbg.chk().state));
await A.evaluate(()=>{__dbg.ed().title='Lo que vio el mayordomo'});await click(A,'[data-et="probar"]');await click(A,'#edPlay');await winGame(A);await click(A,'#eBack');await click(A,'#cpGo');await click(A,'#cpOk');await W(800);
const code3=await A.evaluate(()=>__dbg.ed().pub&&__dbg.ed().pub.code);console.log('publicado',code3,'mc',JSON.stringify(mem['casos/ana'].c[code3].m.mc));
await B.evaluate(()=>__dbg.ev('closeSheet();comHome()'));await W(900);await B.screenshot({path:'/tmp/shots/k7-lista-tp.png',fullPage:true});
await click(B,`[data-cc="${code3}"] h3`);await W(300);await B.screenshot({path:'/tmp/shots/k8-ficha-tp.png'});await click(B,'#ciPlay');await W(900);
console.log('partida B: testigo',await B.evaluate(()=>__dbg.g().witness&&__dbg.g().witness.name),'indicios',await B.evaluate(()=>(__dbg.g().evidence||[]).length),'objeto testigo',await B.evaluate(()=>__dbg.g().obj.filter(o=>o==='testigo').length));
await winGame(B);await click(B,'#mMenu');
await B.evaluate(()=>{__dbg.nb()});await W(300);await B.evaluate(()=>{const s=document.querySelector('[data-nbq="mec"]');s.value='T';s.dispatchEvent(new Event('change',{bubbles:true}))});await W(400);
console.log('cuaderno filtro T:',await B.evaluate(()=>[...document.querySelectorAll('.nbc h3')].map(x=>x.textContent).join(' | ')));
await B.evaluate(()=>{const s=document.querySelector('[data-nbq="mec"]');s.value='P';s.dispatchEvent(new Event('change',{bubbles:true}))});await W(400);
console.log('cuaderno filtro P:',await B.evaluate(()=>[...document.querySelectorAll('.nbc h3')].map(x=>x.textContent).join(' | ')));
console.log('manipulados TP:',await B.evaluate(e=>{const r=[],t=f=>{const c=JSON.parse(JSON.stringify(e.c));f(c);r.push(__dbg.cc(c)?'acepta':'rechaza '+__dbg.why())};
  t(c=>{});t(c=>{delete c.mech.wit});t(c=>{c.mech.wit.cell=c.pos[0]});t(c=>{c.mech.ev[0].trait='bomba'});t(c=>{c.mech.ev[0].p=(c.mech.ev[0].p%(c.N-1))+1});t(c=>{c.mech.ev[0].k=c.mech.ev[0].k==='adj'?'room':'adj';c.mech.ev[0].cell=c.pos[c.mech.ev[0].p]});
  t(c=>{c.clues.push({t:'ev',p:1,e:0,k:'room',n:9})});t(c=>{c.clues.find(x=>x.t==='wit').neg=!c.clues.find(x=>x.t==='wit').neg});t(c=>{c.clues.find(x=>x.t==='wit').k='<b>'});t(c=>{delete c.mech});return r.join(' · ')},mem['casos/ana'].c[code3]));
// entrega 6: un caso con contrarreloj, coartadas y una hora antes (desde el código RCH-ME-1947-04242), publicado y jugado por Bruno
await A.evaluate(()=>creadorHome());await W(400);await click(A,'#edGen');await A.evaluate(()=>{document.querySelector('#egC').value='RCH-ME-1947-04242'});await click(A,'#egCgo');await W(3500);
console.log('desde código RCH:',await A.evaluate(()=>JSON.stringify(__dbg.ed().mech)),'estado',await A.evaluate(()=>__dbg.chk().state));
await A.evaluate(()=>{__dbg.ed().title='La última hora'});await click(A,'[data-et="probar"]');await click(A,'#edPlay');await winGame(A);await click(A,'#eBack');await click(A,'#cpGo');await click(A,'#cpOk');await W(800);
const code4=await A.evaluate(()=>__dbg.ed().pub&&__dbg.ed().pub.code);console.log('publicado',code4,'mc',JSON.stringify(mem['casos/ana'].c[code4].m.mc));
await B.evaluate(()=>__dbg.ev('closeSheet();comHome()'));await W(900);await B.screenshot({path:'/tmp/shots/k9-lista-rch.png',fullPage:true});
await click(B,`[data-cc="${code4}"] h3`);await W(300);await B.screenshot({path:'/tmp/shots/k10-ficha-rch.png'});await click(B,'#ciPlay');await W(900);
console.log('partida B: opts',await B.evaluate(()=>JSON.stringify(__dbg.g().opts)),'kill',await B.evaluate(()=>JSON.stringify([__dbg.g().kill,__dbg.g().kd,__dbg.g().kiv])),'igual que el autor',await B.evaluate(k=>JSON.stringify(__dbg.g().kill)===JSON.stringify(k),mem['casos/ana'].c[code4].c.mech.reloj.kill));
await click(B,'#bPlay');await B.evaluate(()=>{const S=__dbg.s(),G=__dbg.g();S.t0-=G.kiv*1000+500;__dbg.ev('tick()')});await W(700);console.log('muertos B',await B.evaluate(()=>JSON.stringify(__dbg.s().dead)));
await B.evaluate(()=>__dbg.win());await W(500);{const m=await B.evaluate(()=>__dbg.g().murderer);await click(B,`#mbox .acc [data-p="${m}"]`)};await W(500);await B.screenshot({path:'/tmp/shots/k11-ganado-rch.png'});await click(B,'#mMenu');
for(const k of ['R','C','H']){await B.evaluate(()=>{__dbg.nb()});await W(300);await B.evaluate(k=>{const s=document.querySelector('[data-nbq="mec"]');s.value=k;s.dispatchEvent(new Event('change',{bubbles:true}))},k);await W(400);
  console.log('cuaderno filtro',k+':',await B.evaluate(()=>[...document.querySelectorAll('.nbc h3')].map(x=>x.textContent).join(' | ')))}
console.log('manipulados RCH:',await B.evaluate(e=>{const r=[],t=f=>{const c=JSON.parse(JSON.stringify(e.c));f(c);r.push(__dbg.cc(c)?'acepta':'rechaza '+__dbg.why())};
  t(c=>{});t(c=>{delete c.mech});t(c=>{delete c.mech.alibi});t(c=>{c.mech.reloj.kill.pop()});t(c=>{c.mech.reloj.kill.push(c.mech.reloj.kill[0])});t(c=>{c.mech.reloj.kd=[99]});t(c=>{c.mech.reloj.kiv='x'});
  t(c=>{const a=c.mech.hora.at,p=a.findIndex((x,q)=>q>0&&x>=0);a[p]=-5});
  t(c=>{const a=c.mech.hora.at,p=a.findIndex((x,q)=>q>0&&x>=0),N=c.N,R0=c.room[c.pos[p]];const nb=new Set([R0]);for(let i=0;i<N*N;i++)if(c.mask[i]&&c.room[i]===R0)[i-N,i+N,i%N?i-1:-1,i%N<N-1?i+1:-1].forEach(j=>{if(j>=0&&j<N*N&&c.mask[j])nb.add(c.room[j])});const far=c.room.findIndex((x,i)=>c.mask[i]&&!nb.has(x));if(far>=0)a[p]=far});
  t(c=>{c.clues.push({t:'was',p:1,R:0})});t(c=>{const x=c.clues.find(x=>x.alibi);x.neg=true});t(c=>{c.clues.push({t:'same',p:1,q:2,neg:false,alibi:1})});return r.join(' · ')},mem['casos/ana'].c[code4]));
console.log('ERR',errs);await b.close()})();
