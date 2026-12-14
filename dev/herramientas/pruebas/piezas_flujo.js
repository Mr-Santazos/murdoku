// Entrega 2 del creador: pinta un mueble y una baldosa (galería falsa en memoria, como window.claude.use('db')),
// los usa en un caso, escribe declaraciones guiadas con frase propia, completa automáticamente, añade ambiente y lo juega.
// Usa /tmp/dbg.html (copia de dev/murdoku.html con window.__dbg). Capturas en /tmp/shots.
const p=require('/tmp/pp/node_modules/puppeteer-core');const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--lang=es-ES']});const pg=await b.newPage();
await pg.setViewport({width:400,height:860,deviceScaleFactor:2,isMobile:true,hasTouch:false});
const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
// galería falsa: un documento por autor en la colección piezas, con una pieza de otro autor ya subida
await pg.evaluateOnNewDocument(()=>{const mem=JSON.parse(sessionStorage.getItem('fakedb')||'{}');const save=()=>sessionStorage.setItem('fakedb',JSON.stringify(mem));
  const doc=p=>({get:async()=>({exists:!!mem[p],data:()=>mem[p]}),set:async d=>{mem[p]=d;save()},update:async d=>{mem[p]={...mem[p],...d};save()}});
  const db={doc,collection:c=>({limit:()=>({get:async()=>({docs:Object.keys(mem).filter(k=>k.startsWith(c+'/')).map(k=>({id:k.split('/')[1],exists:true,data:()=>mem[k]}))})})})};
  window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'yo-autor',me:async()=>({name:'Yo'}),profiles:async()=>({})}:null};window.__mem=mem});
await pg.goto('file:///tmp/dbg.html');await W(500);await pg.evaluate(()=>{localStorage.clear();sessionStorage.clear()});
// pieza de otro autor en la galería (un farolillo pisable no; un cofre)
await pg.evaluate(()=>{const R=20,g=Array(400).fill(-1);for(let y=6;y<17;y++)for(let x=3;x<17;x++)g[y*R+x]=(y===6||y===16||x===3||x===16)?0:y<10?13:9;for(let x=3;x<17;x++)g[10*R+x]=18;g[11*R+9]=g[11*R+10]=18;
  const enc=a=>{let s='',i=0;while(i<a.length){const v=a[i];let j=i;while(j<a.length&&a[j]===v)j++;s+=(j-i>1?j-i:'')+(v<0?'.':'abcdefghijklmnopqrstuvwxyzABCDEF'[v]);i=j}return s};
  const d={k:'m',n:'cofre del tesoro',a:'un',st:0,px:enc(g),au:'Marta',d:Date.now()-86400000};
  const s=[d.k,d.n,d.a,'',0,d.px].join('|');let h1=0x811c9dc5,h2=0x9e3779b9;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,16777619);h2=Math.imul(h2^c,2246822519)^(h2>>>13)}
  d.id='p'+(h1>>>0).toString(36)+(h2>>>0).toString(36);sessionStorage.setItem('fakedb',JSON.stringify({'piezas/otra-autora':{pz:{[d.id]:d}}}))});
const seed=await pg.evaluate(()=>sessionStorage.getItem('fakedb'));await pg.evaluateOnNewDocument(sd=>{if(!sessionStorage.getItem('fakedb'))sessionStorage.setItem('fakedb',sd)},seed);await pg.reload();await W(900);console.log('db al empezar',await pg.evaluate(()=>(sessionStorage.getItem('fakedb')||'(vacía)').slice(0,60)));
const shot=async n=>{await pg.screenshot({path:`/tmp/shots/${n}.png`});console.log('shot',n)};
const full=async n=>{await pg.screenshot({path:`/tmp/shots/${n}.png`,fullPage:true});console.log('full',n)};
const click=async s=>{await pg.evaluate(s=>{const e=document.querySelector(s);e.scrollIntoView({block:'center'});e.click()},s);await W(350)};
await click('[data-go="creador"]');await shot('40-creador');
await click('#edPz');await W(800);await full('41-pintor-home');
// --- mueble: tetera ---
await click('#pzNm');
// unos trazos con el ratón (lápiz) para probar el lienzo
const cv=await pg.$('#pzC');const bb=await cv.boundingBox();const at=(x,y)=>[bb.x+(x+.5)*bb.width/20,bb.y+(y+.5)*bb.height/20];
await pg.mouse.move(...at(2,18));await pg.mouse.down();for(let x=3;x<=17;x++)await pg.mouse.move(...at(x,18));await pg.mouse.up();
await pg.evaluate(()=>{const P=__dbg.pz(),R=20,g=P.g;const put=(x,y,v)=>{if(x>=0&&y>=0&&x<R&&y<R)g[y*R+x]=v};
  for(let y=0;y<R;y++)for(let x=0;x<R;x++){const dx=x-9.5,dy=y-11.5;if(dx*dx/42+dy*dy/26<1)put(x,y,dx<-2&&dy<-1?6:dy>2?13:15)}
  for(let x=7;x<13;x++)put(x,6,0),put(x,5,15);put(9,4,0);put(10,4,0);put(9,3,17);put(10,3,17);
  for(let k=0;k<4;k++)put(16+k,10-k,0),put(16+k,11-k,15);for(let y=9;y<15;y++)put(2,y,0),put(3,y,0);put(4,9,0);put(4,14,0);
  for(let y=0;y<R;y++)for(let x=0;x<R;x++){if(g[y*R+x]>=0&&g[y*R+x]!==0){const n=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const X=x+a,Y=y+b;return X<0||Y<0||X>=R||Y>=R||g[Y*R+X]<0});if(n)g[y*R+x]=0}}
  for(let x=4;x<16;x++)g[18*R+x]=-1;for(let x=5;x<15;x++)g[17*R+x]=1;__dbg.pzDraw()});
// relleno: cambia el color del cuerpo de abajo con el cubo
await click('[data-pt="fill"]');await click('[data-pc="27"]');{const b2=await (await pg.$('#pzC')).boundingBox();await pg.mouse.click(b2.x+9.5*b2.width/20,b2.y+14.5*b2.height/20)}await W(200);
await pg.evaluate(()=>{const i=document.querySelector('#pzN');i.value='tetera';i.dispatchEvent(new Event('input',{bubbles:true}))});await W(200);
await shot('42-pintor-mueble');await full('42b-pintor-mueble-entero');
await click('#pzOk');await W(900);await full('43-tras-guardar');
console.log('galería falsa:',await pg.evaluate(()=>Object.keys(JSON.parse(sessionStorage.getItem('fakedb'))).join(', ')));
// --- baldosa ---
await click('#pzNs');await click('#pzFrom');await shot('44-partir-de');
await pg.evaluate(()=>{const b=[...document.querySelectorAll('#mbox [data-fr]')].find(x=>x.dataset.fr==='t:bano'||x.dataset.fr.startsWith('t:'));b.click()});await W(400);
await pg.evaluate(()=>{const P=__dbg.pz();for(let y=0;y<12;y++)for(let x=0;x<12;x++){if((x+y)%6===0)P.g[y*12+x]=20;if(x===0||y===0)P.g[y*12+x]=21}__dbg.pzDraw();const i=document.querySelector('#pzN');i.value='Mármol verde';i.dispatchEvent(new Event('input',{bubbles:true}))});
await W(200);await full('45-pintor-baldosa');await click('#pzOk');await W(900);await full('46-pintor-home-2');
await click('#pzBack');
// --- caso ---
await click('#edGen');await click('[data-k="medio"]');await pg.evaluate(()=>{document.querySelector('#egS').value='00777'});await click('#egGo');await W(1800);
// baldosa en la primera sala
await click('#edRed');await W(300);await pg.evaluate(()=>{const b=[...document.querySelectorAll('#erTl [data-tl]')].find(x=>x.dataset.tl);b.scrollIntoView({block:'center'});b.click()});await W(300);await shot('47-sala-baldosa');await click('#erOk');
// tetera y cofre en casillas libres
await click('[data-tool="obj"]');await shot('48-muebles-panel');await click('#edOall');await W(600);await shot('49-catalogo');
await pg.evaluate(()=>{[...document.querySelectorAll('#eoL [data-ob]')].find(x=>x.dataset.ob.startsWith('u_')&&x.textContent.includes('tetera')).click()});await W(300);
const free=await pg.evaluate(()=>{const c=__dbg.ed();return c.obj.map((o,i)=>i).filter(i=>c.mask[i]&&!c.obj[i]&&!c.pos.includes(i))});
const tapCell=async j=>{await pg.evaluate(j=>document.querySelector(`#edBoard [data-c="${j}"]`).scrollIntoView({block:'center'}),j);await W(150);const xy=await pg.evaluate(j=>{const q=document.querySelector(`#edBoard [data-c="${j}"]`).getBoundingClientRect();return[q.x+q.width/2,q.y+q.height/2]},j);await pg.mouse.click(xy[0],xy[1]);await W(500)};
await tapCell(free[3]);
await click('#edOall');await W(400);await pg.evaluate(()=>{[...document.querySelectorAll('#eoL [data-ob]')].find(x=>x.textContent.includes('cofre')).click()});await W(300);await tapCell(free[free.length-4]);
await pg.evaluate(()=>document.querySelector('#edBoard').scrollIntoView({block:'start'}));await W(200);await shot('50-plano-con-piezas');
// --- declaraciones ---
await click('[data-et="decl"]');await W(400);
await click('#edClr');await pg.evaluate(()=>{const b=[...document.querySelectorAll('#mbox button')].find(x=>x.textContent==='Borrar');b.click()});await W(500);
await full('51-decl-vacia');
// declaración guiada: junto a la tetera, con frase propia
await click('#edWrite');await W(300);
await pg.evaluate(()=>{const c=__dbg.ed(),k=c.obj.findIndex(o=>o&&o.startsWith('u_')&&OB[o][0]==='tetera'),N=c.N;const nb=[k-N,k+N,k%N?k-1:-1,k%N<N-1?k+1:-1];window.__near=[...Array(N).keys()].slice(1).find(p=>nb.includes(c.pos[p]))});
const near=await pg.evaluate(()=>window.__near);console.log('junto a la tetera:',near);
const pp=near!=null?near:2;await pg.evaluate(p=>document.querySelector(`#ecP [data-p="${p}"]`).click(),pp);await W(250);
await pg.evaluate(()=>{const s=document.querySelector('#ecT');s.value='adj';s.dispatchEvent(new Event('change'))});await W(250);
await pg.evaluate(()=>{const s=document.querySelector('#ecQ select[data-k="o"]');const o=[...s.options].find(x=>x.textContent.toLowerCase().includes('tetera'));s.value=o.value;s.dispatchEvent(new Event('change'))});await W(250);
await pg.evaluate(()=>{const t=document.querySelector('#ecTx');t.value='Me pasé la noche al lado de esa dichosa tetera, esperando a que alguien me sirviera.';t.dispatchEvent(new Event('input'))});
await shot('52-guiada');await pg.evaluate(()=>document.querySelector('#mbox').scrollTop=9999);await W(200);await shot('52b-guiada-abajo');
await click('#ecOk');await W(500);
// otra: en qué habitación estaba (falsa a propósito para ver el aviso), y luego la buena
await click('#edWrite');await W(300);await pg.evaluate(()=>{const c=__dbg.ed();const s=document.querySelector('#ecQ select[data-k="R"]');const R=c.room[c.pos[1]];s.value=String((R+1)%c.rooms.length);s.dispatchEvent(new Event('change'))});await W(250);await shot('53-guiada-falsa');
await pg.evaluate(()=>{const s=document.querySelector('#ecQ select[data-k="R"]'),c=__dbg.ed();s.value=String(c.room[c.pos[1]]);s.dispatchEvent(new Event('change'))});await W(250);await click('#ecOk');await W(500);
await full('54-decl-a-mano');console.log('estado',await pg.evaluate(()=>__dbg.chk().state));
await click('#edFill');await W(4000);console.log('tras completar',await pg.evaluate(()=>__dbg.chk().state),await pg.evaluate(()=>document.querySelector('#status').textContent));
await full('55-completado');
// ambiente
await click('#edAmb');await pg.evaluate(()=>{document.querySelector('#eaP [data-p="3"]').click();document.querySelector('#eaT').value='Esta casa siempre me ha dado escalofríos, y esta noche más que nunca.'});await shot('56-ambiente');await click('#eaOk');await W(400);
await full('57-decl-final');
// --- jugar ---
await click('[data-et="probar"]');await W(300);await click('#edPlay');await W(700);
await pg.evaluate(()=>{const b=document.querySelector('[data-play]');if(b)b.click()});await W(500);await full('58-partida');
await pg.evaluate(()=>__dbg.win());await W(800);await pg.evaluate(()=>document.querySelector(`#mbox [data-p="${__dbg.g().murderer}"]`).click());await W(900);await shot('59-ganado');
await pg.evaluate(()=>document.querySelector('#eBack').click());await W(400);
// estilos: la tetera en pixel y en noir
for(const t of['pixel','noir','cyber']){await pg.evaluate(t=>__dbg.theme(t),t);await click('[data-et="plano"]');await W(300);await pg.evaluate(()=>document.querySelector('#edBoard').scrollIntoView({block:'start'}));await W(200);await shot('60-estilo-'+t)}
console.log('ERR',errs);await b.close()})();
