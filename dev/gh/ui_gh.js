{
const $=s=>document.querySelector(s);
let G,S,worker=null;
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const WI=()=>G.weapon?G.N:-1;
const nm=(p,c)=>p===WI()?(c?cap(G.weapon.name):G.weapon.name):c?G.people[p].name:G.people[p].low;
const roomTxt=R=>G.rooms[R].n[0]+' '+G.rooms[R].n[1];
const isOut=g=>!!(g&&g.scen&&SCEN[g.scen]&&SCEN[g.scen].out);
const HAB=()=>isOut(G)?'zona':'habitación';
const colL=k=>'ABCDEFGHIJKL'[k],cellTxt=i=>colL(i%G.N)+(Math.floor(i/G.N)+1);
const yE=n=>/^(i|hi)(?![aeiouáéó])/i.test(n)?'e':'y';
const PLUR={'mesa de billar':'mesas de billar','caja fuerte':'cajas fuertes','globo terráqueo':'globos terráqueos','mesita de noche':'mesitas de noche','reloj de pie':'relojes de pie','barra de bar':'barras de bar','cuadro de mandos':'cuadros de mandos','banco de trabajo':'bancos de trabajo','rollo de cuerda':'rollos de cuerda','mesa de macetas':'mesas de macetas','mesa de muestras':'mesas de muestras','mesa de juego':'mesas de juego','salvavidas':'salvavidas'};
function plural(w){if(PLUR[w])return PLUR[w];if(/í$/.test(w))return w+'es';if(/[aeiouáéó]$/.test(w))return w+'s';const nb=/[ns]$/.test(w)?w.replace(/[áéíóú](?=[^aeiouáéíóú]*$)/,m=>({á:'a',é:'e',í:'i',ó:'o',ú:'u'})[m]):w;return nb+'es'}
function txt(c){if(c.tx)return c.tx; // redacción propia del autor (creador de casos); la lógica sigue en los demás campos
  return txt0(c).replace(/\b(de|a) el /g,(m,w)=>w==='de'?'del ':'al ')}
function txt0(c){const n=c.p>=0?nm(c.p,true):'',ng=c.neg,sc=G.scen?SCEN[G.scen]:null;switch(c.t){
  case'room':return`${n} ${ng?'no ':''}estaba en ${roomTxt(c.R)}.`;
  case'row':return`${n} estaba en la fila ${c.v+1}.`;case'col':return`${n} estaba en la columna ${colL(c.v)}.`;
  case'on':return c.p===WI()?`${n} ${ng?'no estaba sobre '+OB[c.o][2]:'estaba sobre '+OB[c.o][1]}.`:`${n} ${(ONP[c.o]||['estaba sobre '+OB[c.o][1],'no estaba sobre '+OB[c.o][2]])[ng?1:0]}.`;
  case'adj':return`${n} ${ng?'no estaba junto a '+OB[c.o][2]:'estaba junto a '+OB[c.o][1]}.`;
  case'edge':{const e=sc?sc.edge:DEF_EDGE;return`${n} ${ng?e[1]:e[0]}.`}
  case'same':if(c.alibi)return`${n} ${yE(nm(c.q))} ${nm(c.q)} se dan coartada: aseguran que estuvieron juntos en la misma ${HAB()}.`;return`${n} ${yE(nm(c.q))} ${nm(c.q)} estaban en ${ng?(isOut(G)?'zonas distintas':'habitaciones distintas'):'la misma '+HAB()}.`;
  case'wit':{const W=cap(G.witness.name),x=nm(c.p),el=G.witness.g==='f'?'ella':'él';
    if(ng)return{room:`${W} asegura que ${x} no estaba en su misma ${HAB()}.`,near:`${W} asegura que ${x} estaba a más de dos casillas de distancia.`,row:`${W} asegura que ${x} no estaba en su misma fila.`,col:`${W} asegura que ${x} no estaba en su misma columna.`}[c.k];
    return{room:`${W} vio a ${x} en su misma ${HAB()}.`,near:`${W} vio a ${x} a dos casillas o menos de ${el} (contando también en diagonal).`,row:`${W} vio a ${x} en su misma fila.`,col:`${W} vio a ${x} en su misma columna.`,
      n:`${W} vio a ${x} más al norte que ${el}.`,s:`${W} vio a ${x} más al sur que ${el}.`,w:`${W} vio a ${x} más al oeste que ${el}.`,e:`${W} vio a ${x} más al este que ${el}.`}[c.k]}
  case'was':return`A las 22:00, ${nm(c.p)} estaba en ${roomTxt(c.R)}.`;
  case'ev':{const x=G.evidence.find(v=>v.n===c.n),fo=x.gen==='f'?'a':x.gen==='mp'?'os':'o';
    return`Indicio ${x.n}: ${x.label}, encontrad${fo} en ${cellTxt(c.e)}. ${ng?'Su dueño no estuvo':'Su dueño estuvo'} ${c.k==='room'?'en esa misma '+HAB():'en una de las casillas que lo rodean (también en diagonal)'}.`}
  case'north':return`${n} estaba más al norte que ${nm(c.q)}.`;case'west':return`${n} estaba más al oeste que ${nm(c.q)}.`;
  case'given':return`El cadáver apareció en la casilla ${cellTxt(c.cell)}.`;
  case'rhas':{const rw=G.scen==='tren'?'un vagón':isOut(G)?'una zona':G.scen&&!SCEN[G.scen].custom?'una sala':'una habitación',one=OB[c.o][1],fem=/^unas? /.test(one);
    if(c.k!=null)return`${n} estaba en ${rw} con ${c.k===1?(fem?'una sola ':'un solo ')+OB[c.o][0]:['','','dos','tres','cuatro','cinco'][c.k]+' '+plural(OB[c.o][0])}.`;
    return`${n} estaba en ${rw} ${ng?'sin '+OB[c.o][2]:'con '+one.replace(/^un /,'algún ').replace(/^una /,'alguna ').replace(/^unos /,'algunos ').replace(/^unas /,'algunas ')}.`}
  case'half':return`${n} estaba en la mitad ${{n:'norte',s:'sur',e:'este',w:'oeste'}[c.d]} del plano.`;
  case'corner':return`${n} ${ng?'no estaba en ninguna esquina de su':'estaba en una esquina de su'} ${G.scen==='tren'?'vagón':HAB()}.`;
  case'rowobj':return`En la fila de ${nm(c.p)} ${ng?'no había '+OB[c.o][2]:'había '+OB[c.o][1]}.`;
  case'colobj':return`En la columna de ${nm(c.p)} ${ng?'no había '+OB[c.o][2]:'había '+OB[c.o][1]}.`;
  case'diag':return`${n} estaba en diagonal junto a ${nm(c.q)}, tocándose por una esquina.`;
  case'count':{const w=['no había nadie','había una sola persona','había exactamente dos personas','había exactamente tres personas','había exactamente cuatro personas','había exactamente cinco personas','había exactamente seis personas'][c.k]||`había exactamente ${c.k} personas`;return`En ${roomTxt(c.R)} ${w}.`}}}
const standList=()=>{const o=[...new Set(G.obj.filter(x=>x&&OB[x][3]))].map(x=>OB[x][1]);return o.length?o.slice(0,-1).join(', ')+(o.length>1?' o ':'')+o[o.length-1]:'nada más'};
const rulesHTML=()=>`<ul><li>En cada fila y en cada columna hay exactamente una persona (sospechosos y víctima).</li>
<li>Las casillas se nombran por la letra de su columna y el número de su fila: B3 es la columna B, fila 3.</li>
${isOut(G)?`<li>Se puede estar en las casillas libres y sobre ${standList()}. Cualquier otro objeto bloquea la casilla, y el agua solo se cruza por pasaderas o en barca.</li><li>Las casillas de fuera del mapa no se usan. Las líneas discontinuas separan las zonas.</li>`:`<li>Se puede estar en una silla, un sillón, una butaca, un banco, un asiento, una hamaca, una cama o sobre una alfombra. Cualquier otro mueble bloquea la casilla.</li>
<li>Las casillas de fuera (jardín, nieve, río, cielo, calle…) no se usan.</li>`}
<li>«Junto a» es en una casilla contigua horizontal o vertical, aunque haya un muro de por medio.</li>
<li>Norte es arriba y oeste la izquierda; «más al norte» basta con que sea en una fila superior.</li>
<li>${G&&G.scen?SCEN[G.scen].edgeRule:'Una pared exterior es cualquier casilla en el borde de la casa.'}</li>
<li><b>El asesino es la única persona que estaba en la misma ${G?HAB():'habitación'} que la víctima.</b></li>
${G&&G.weapon?`<li><b>Arma del crimen:</b> ${G.weapon.name} estaba en la sala del cadáver, en una casilla libre y junto al asesino. Hay que colocarla también.</li>`:''}
${G&&G.opts.liar?'<li><b>Mentiroso:</b> exactamente una de las declaraciones es falsa. Las que añaden las pistas siempre son ciertas.</li>':''}
<li>«Esquina de su ${G?HAB():'habitación'}» es una casilla con ${isOut(G)?'límite de zona o del mapa':'muro'} en dos lados que se tocan. «En diagonal» es en una casilla vecina que toca solo por la esquina.</li>
<li>«Con alguna estantería» significa al menos una; «con una sola estantería» o «con dos estanterías» indica el número exacto.</li>
<li>La fila y la columna de alguien atraviesan todo el plano, muros incluidos. Si el plano tiene un número impar de filas o columnas, la del centro no pertenece a ninguna mitad.</li>
<li>Toca una declaración para tacharla.</li></ul>`;

/* ---------- estadísticas (en este navegador) ---------- */
let cloudFavs={save:list=>nube.put('favoritos',{favs:list},{doc:rkIds().id,public:false}),load:()=>nube.get('favoritos',rkIds().id).then(d=>(d&&d.data&&d.data.favs)||[]),code:()=>{const{id,key}=rkIds();return(id+key).match(/.{1,6}/g).join('-')},restore:c=>{const h=String(c||'').toLowerCase().replace(/[^0-9a-f]/g,'');if(h.length!==72)return false;store.set('murdoku-player',h.slice(0,24));store.set('murdoku-key',h.slice(24));return true}};
let onSolved=e=>{if(!/^https:/.test(SHEETS_URL))return;const go=()=>nube.log('partidas',{...e,nombre:detName()||'Detective'}).catch(()=>{});go()};
let homeExtras=()=>{const app=document.getElementById('app');if(!app||matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
  app.insertAdjacentHTML('beforeend',`<div class="instrow"><button class="hm" id="bInstall"><b>Instalar Murdoku</b><span>Como una app en tu pantalla de inicio, con su icono y sin barra del navegador</span></button></div>`);
  document.getElementById('bInstall').onclick=async()=>{const ev=window.__instEv;
    if(ev){ev.prompt();try{const r=await ev.userChoice;if(r.outcome==='accepted'){window.__instEv=null;const b=document.getElementById('bInstall');if(b)b.closest('.instrow').remove()}}catch(e){}return}
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    sheetStack=[];sheet('Instalar Murdoku',`<div class="story">${ios?'<p>En iPhone o iPad, abre esta página en <b>Safari</b>, pulsa el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba) y elige <b>Añadir a pantalla de inicio</b>.</p>':'<p>Tu navegador no ha ofrecido la instalación automática. Abre el menú del navegador (los tres puntos) y elige <b>Instalar app</b> o <b>Añadir a pantalla de inicio</b>.</p><p>En Brave y Chrome para Android funciona así; en el ordenador, busca el icono de instalar a la derecha de la barra de direcciones.</p>'}</div>`)}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__instEv=e});
addEventListener('appinstalled',()=>{window.__instEv=null;const b=document.getElementById('bInstall');if(b)b.closest('.instrow').remove()});
const SK='murdoku-stats-v1';
function loadStats(){const s=store.get(SK,null);if(s&&Array.isArray(s.solved)&&s.started){s.daily=s.daily||{};return s}return{started:{},solved:[],daily:{}}}
const saveStats=s=>store.set(SK,s);
const lvKey=g=>g.com?'comunidad':g.chapter?'capitulos':g.daily?'diario':g.diff==='agatha'?'agatha-'+g.scen:g.diff;
const LV=[['facil','Fácil'],['medio','Medio'],['dificil','Difícil'],['diario','Caso del día'],['capitulos','Caso por capítulos'],['comunidad','Casos de la comunidad']].concat(AUTHORS.flatMap(([a,ks])=>ks.map(k=>['agatha-'+k,SCEN[k].title,a])));
const lvName=k=>(LV.find(x=>x[0]===k)||[k,k])[1];
const fmt=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h} h ${m} min`:m?`${m} min ${String(x).padStart(2,'0')} s`:`${x} s`};
const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function summ(list,started){const n=list.length,tl=list.filter(x=>!x.relax),t=tl.reduce((a,b)=>a+b.t,0),h=list.reduce((a,b)=>a+b.h+(b.dd||0),0);
  return{n,started,t,avg:tl.length?t/tl.length:0,best:tl.length?Math.min(...tl.map(x=>x.t)):0,h,hAvg:n?h/n:0,clean:list.filter(x=>!x.h&&!x.dd).length,w:list.reduce((a,b)=>a+(b.w||0),0)}}
const pct=(a,b)=>b?Math.round(a*100/b)+' %':'—';
const dkey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function streaks(daily){const days=Object.keys(daily).sort();let best=0,run=0,prev=null;
  for(const k of days){const d=new Date(k+'T12:00');run=prev&&Math.round((d-prev)/864e5)===1?run+1:1;best=Math.max(best,run);prev=d}
  let cur=0;const t=new Date();if(!daily[dkey(t)])t.setDate(t.getDate()-1);while(daily[dkey(t)]){cur++;t.setDate(t.getDate()-1)}
  return{cur,best,n:days.length}}

/* ---------- caso del día ---------- */
const DOW=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
/* ---------- caso del día: entorno + estilo que rotan ----------
   Cada día se combina un entorno (bosque, aldea, ciudad, puerto, cementerio, feria) con un estilo:
   casi siempre uno de los exclusivos del diario y uno de cada seis días, uno de los normales.
   La secuencia se calcula día a día desde DAILY_EPOCH con su propio generador sembrado, así que es la misma
   para todo el mundo; una misma pareja no se repite antes de DAILY_GAP días, y dos días seguidos nunca
   comparten entorno ni estilo. */
const NORMAL_STYLES=['clasico','noir','cozy','cyber','retro','pixel'];
const DAILY_EPOCH=Date.UTC(2026,11,1),DAILY_GAP=28;
const ENV_TXT={bosque:'un crimen en el bosque',aldea:'un crimen en la aldea',ciudad:'un crimen en la ciudad',puerto:'un crimen en el puerto',cementerio:'un crimen en el cementerio',feria:'un crimen en la feria'};
const STYLE_TXT={acuarela:'pintado en acuarela',plano:'sobre un plano de arquitecto',grabado:'en blanco y negro de periódico',gotico:'en clave de terror gótico',western:'al estilo del lejano oeste',
  clasico:'en estilo clásico',noir:'en cine negro',cozy:'en tonos pastel',cyber:'en versión cyberpunk',retro:'con estética retro de los 80',pixel:'en pixel art de 16 bits'};
const DAILY_MECH={5:['wit','con testigo ocular'],6:['ev','con pistas físicas'],0:['weapon','con arma del crimen']};
const dayIndex=d=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-DAILY_EPOCH)/864e5);
const DAILY_SEQ=[];
function dailyPair(t){t=Math.abs(t);
  while(DAILY_SEQ.length<=t){const k=DAILY_SEQ.length,prev=DAILY_SEQ[k-1],prev2=DAILY_SEQ[k-2],r=mulberry(0x6d75726b+Math.imul(k,2654435761));
    const normal=k%6===5,styles=normal?NORMAL_STYLES:DAILY_STYLES,all=[];ENV.forEach(e=>styles.forEach(st=>all.push([e,st])));
    const last=x=>{for(let j=k-1;j>=0;j--)if(DAILY_SEQ[j][0]===x[0]&&DAILY_SEQ[j][1]===x[1])return j;return-1e9};
    const tests=[x=>(!prev||(x[0]!==prev[0]&&x[1]!==prev[1]))&&(!prev2||x[0]!==prev2[0])&&k-last(x)>=DAILY_GAP,x=>(!prev||(x[0]!==prev[0]&&x[1]!==prev[1]))&&k-last(x)>=DAILY_GAP,x=>!prev||x[0]!==prev[0],()=>true];
    let cand=[];for(const f of tests){cand=all.filter(f);if(cand.length)break}
    // entre las parejas válidas se prefieren las que llevan más tiempo sin salir
    cand=cand.map(x=>[x,last(x),r()]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).slice(0,4);
    DAILY_SEQ.push(cand[Math.floor(r()*cand.length)][0])}
  return DAILY_SEQ[t]}
/* versión del generador: desde el 6 de diciembre de 2026 los casos nuevos usan la 2 (zonas y objetos de exterior nuevos) */
/* versión 3, desde el 10 de diciembre de 2026: Daniel, el sospechoso secreto (sin pistas físicas que choquen con su retrato; casos con él a la fuerza) */
const GEN_V3=20261210,genV=(d=new Date())=>{const n=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();return n>=GEN_V3?3:n>=GEN_V2?2:1};
const GEN_V2=20261206;
/* personajes secretos (Daniel y Lucía): salen en el caso del día de sus cumpleaños (Daniel 17-2, Lucía 1-1) y los dos en el del aniversario del juego (3-12, que además es un caso de amor entre ellos: AMOR), desde la versión 3; los códigos DANIEL y LUCÍA abren un caso fijo con cada uno; los códigos con D o L tras el nivel los incluyen (eeCast, en engine.js) */
const EE_DAYS=[217,1203],EE_DAYS_L=[101,1203],AMOR_DAY=1203,EE_CODE='HOM-ME3D-1930-17022',EE_CODE_L='HOM-ME3L-1930-01011';
window.eeTraits=()=>{const L=[];try{(G&&G.evidence||[]).forEach(e=>L.push({t:e.trait,n:(G.people[e.p]||{}).name}));(ED&&ED.mech&&ED.mech.ev||[]).forEach(e=>L.push({t:e.trait,n:(ED.ppl[e.p-1]||{}).name}))}catch(e){}return L};
function dailyInfo(d=new Date()){
  const y=d.getFullYear(),m=d.getMonth()+1,day=d.getDate(),seed=y*10000+m*100+day,dow=d.getDay(),dseed=1+(Math.imul(seed,2246822519)>>>0)%99999;
  const[scen,theme]=dailyPair(dayIndex(d)),mech=DAILY_MECH[dow],opts={...(mech?{[mech[0]]:true}:{}),...(genV(d)>=2?{v:genV(d)}:{}),...(genV(d)>=3&&EE_DAYS.includes(m*100+day)?{dani:true}:{}),...(genV(d)>=3&&EE_DAYS_L.includes(m*100+day)?{lucia:true}:{}),...(genV(d)>=3&&m*100+day===AMOR_DAY?{amor:true}:{})};
  const teaser=`${opts.amor?ENV_TXT[scen].replace('un crimen','un crimen pasional'):ENV_TXT[scen]}, ${STYLE_TXT[theme]}`,what=cap(teaser)+(mech?` · ${mech[1]}`:'');
  return{seed:dseed,key:dkey(d),diff:'diario',scen,theme,opts,what,teaser,mech:mech?mech[1]:'',label:`${cap(DOW[dow])} ${day} de ${d.toLocaleDateString('es-ES',{month:'long'})}`}}

/* ---------- mecánicas elegibles para los especiales ---------- */
const MODS_K='murdoku-mods';
const MODS_N='murdoku-mods-n',modsN=()=>({...store.get(MODS_N,{})});
const LV_MECH={facil:['weapon','wit','ev','alibi','hora'],medio:['weapon','liar','reloj','wit','ev','alibi','hora'],dificil:['weapon','liar','reloj','wit','ev','alibi','hora']};
const mods=()=>({weapon:false,liar:false,narr:true,reloj:false,relax:false,...store.get(MODS_K,{})});


/* ---------- partida guardada (en este navegador) ---------- */
const SAVE_K='murdoku-save-v1';
const strip=c=>{const o={...c};delete o._ok;return o};
function saveGame(){if(!G||!S||S.done||G.test||G.tut)return;const g={...G,clues:G.clues.map(strip),reserve:G.reserve.map(strip)};delete g.free;
  store.set(SAVE_K,{v:1,G:g,at:Date.now(),S:{place:S.place,marks:[...S.marks],notes:[...S.notes],struck:G.clues.map((c,i)=>S.struck.has(c)?i:-1).filter(i=>i>=0),hints:S.hints,dd:S.dd,wrong:S.wrong,el:S.paused?0:Math.floor((Date.now()-S.t0)/1000),flag:S.flag,dead:S.dead||[],paused:!!S.paused}})}
function clearSave(){try{localStorage.removeItem(SAVE_K)}catch(e){}}
const getSave=()=>{const s=store.get(SAVE_K,null);return s&&s.G&&s.S?s:null};
function resume(){const sv=getSave();if(!sv){start();return}G=sv.G;eeTint(G.people);if(G.comc)comRestore(G);if(G.forceTheme&&window.MTHEME!==G.forceTheme)applyTheme(G.forceTheme,false);const s=sv.S;if(G.chapter&&!G.chapter.nights)delete G.chapter;
  S={place:s.place,marks:new Set(s.marks),notes:new Map(s.notes),struck:new Set(s.struck.map(i=>G.clues[i])),hist:[],cell:-1,hints:s.hints,dd:s.dd,wrong:s.wrong,t0:Date.now()-s.el*1000,done:false,flag:s.flag??-1,dead:s.dead||[],paused:!!s.paused};
  layout();tick();clearInterval(window.__mt);window.__mt=setInterval(tick,1000)}
const saveTitle=g=>g.com?'Comunidad · '+(g.ctitle||g.code):g.chapter?`Caso por capítulos · noche ${g.chapter.k} de ${g.chapter.n}`:g.daily?'Caso del día · '+g.daily.label:g.scen?SCEN[g.scen].title:g.daily?'Caso del día · '+g.daily.label:'Caso '+CFG[g.diff].label.toLowerCase()+(g.code?' · '+g.code:'');
addEventListener('pagehide',saveGame);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveGame()});
function confirmBox(title,text,yes,no,onYes){
  $('#mbox').innerHTML=`<h2>${title}</h2><p>${text}</p><div class="tools"><button class="btn pri" id="cYes">${yes}</button><button class="btn" id="cNo">${no}</button></div>`;
  $('#modal').classList.add('open');$('#cNo').onclick=()=>$('#modal').classList.remove('open');$('#cYes').onclick=()=>{$('#modal').classList.remove('open');onYes()}}
// antes de empezar otro caso, avisar si hay uno a medias
function guardNew(go){const sv=getSave();if(!sv){go();return}
  confirmBox('Tienes un caso a medias',`«${esc(saveTitle(sv.G))}» está sin terminar. Si empiezas otro, se perderá.`,'Empezar otro','Cancelar',()=>{clearSave();go()})}

/* ---------- ranking del caso del día (datos compartidos del enlace) ---------- */
const ALIAS_K='murdoku-alias';
const withTimeout=(p,ms=10000)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r({code:'timeout'}),ms))]);
let rkLast='';
/* === RANKING EN GOOGLE SHEETS ===
   Pega aquí la URL de tu aplicación web de Apps Script (termina en /exec). */
const SHEETS_URL='https://script.google.com/macros/s/AKfycbzUrsRz_80tQTuQQXI5EmYGG4Ga_oOcqf3tlBxv3bBT7PFQDUYH-31Lky-sry2vz2aCAQ/exec';
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
function rkIds(){let id=store.get('murdoku-player',''),key=store.get('murdoku-key','');
  if(!id){id=rid();store.set('murdoku-player',id)}if(!key){key=rid()+rid();store.set('murdoku-key',key)}return{id,key}}
async function rkApi(a,extra={}){const{id,key}=rkIds();
  const r=await withTimeout(fetch(SHEETS_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({a,id,key,...(detName()?{nombre:detName()}:{}),...extra})}),15000);
  const j=await r.json();if(!j.ok){const e=new Error(j.error||'error');e.code=j.error==='clave'||j.error==='bloqueado'?'invalid_argument':'error';throw e}return j}
/* Acceso genérico a la nube, para futuras funciones (casos de la comunidad, valoraciones...):
   nube.put('casos',{titulo,...}) · nube.list('casos') · nube.get('casos',id) · nube.del('casos',id)
   nube.log('resueltos',{t:123},idDelCaso) · nube.events('resueltos',{ref:idDelCaso}) */
const nube={ping:()=>rkApi('ping'),get:(col,doc)=>rkApi('get',{col,doc}).then(j=>j.doc),list:(col,o={})=>rkApi('list',{col,...o}).then(j=>j.docs),
  put:(col,data,o={})=>rkApi('put',{col,data,...o}).then(j=>j.doc),del:(col,doc)=>rkApi('del',{col,doc}),
  log:(col,data,ref)=>rkApi('log',{col,data,ref}),events:(col,o={})=>rkApi('events',{col,...o}).then(j=>j.events)};
function sheetsDb(){const{id}=rkIds();
  const list=async()=>(await nube.list('ranking')).map(d=>({...(d.data||{}),id:d.doc}));
  return{collection:()=>({limit:()=>({get:async()=>({docs:(await list()).map(r=>({id:r.id,exists:true,data:()=>r}))})})}),
    doc:p=>{const did=p.split('/')[1];return{
      get:async()=>{const d=await nube.get('ranking',did);return{exists:!!d,data:()=>d&&d.data}},
      set:async d=>nube.put('ranking',d,{doc:id,merge:true}),update:async d=>nube.put('ranking',d,{doc:id,merge:true})}}}}
async function rkEnv(){rkLast='';
  if(!/^https:\/\/script\.google(usercontent)?\.com\//.test(SHEETS_URL)){rkLast='falta la URL de Google Sheets';return{db:null,uid:null}}
  return{db:sheetsDb(),uid:rkIds().id,name:'',us:null}}
// nombres de cuenta de quienes no eligieron uno (se resuelven al mostrar, no se guardan)
async function rkNames(env,rows){const ids=rows.filter(r=>!r.alias).map(r=>r.id);if(!ids.length||!env.us)return;try{const ps=await withTimeout(env.us.profiles(ids),5000);rows.forEach(r=>{if(!r.alias&&ps&&ps[r.id]&&ps[r.id].name)r.alias=ps[r.id].name})}catch(e){}}
const score=r=>r.t+60*((r.h||0)+(r.dd||0))+120*(r.w||0);
function weekKeys(){const d=new Date(),dow=(d.getDay()+6)%7,out=[];d.setDate(d.getDate()-dow);for(let k=0;k<7;k++){out.push(dkey(d));d.setDate(d.getDate()+1)}return out}
async function rkLoad(db){const snap=await withTimeout(db.collection('ranking').limit(1000).get());return snap.docs.filter(d=>d.exists).map(d=>({id:d.id,...d.data()}))}
async function rkSubmit(entry){
  const env=await rkEnv();if(!env.db)return{ok:false,why:'nodb'};if(!env.uid)return{ok:false,why:'noid'};
  const alias=detName().slice(0,24);
  try{const ref=env.db.doc('ranking/'+env.uid);const cur=await withTimeout(ref.get());const days={...((cur.exists&&cur.data().days)||{})};
    const markSent=()=>{const st=loadStats();if(st.daily[entry.key]){st.daily[entry.key].sent=true;saveStats(st)}};
    if(days[entry.key]){markSent();return{ok:true,already:true}}
    days[entry.key]={t:entry.t,h:entry.h,dd:entry.dd,w:entry.w,at:Date.now()};
    const keep=Object.keys(days).sort().slice(-21),d2={};keep.forEach(k=>d2[k]=days[k]);
    await withTimeout(ref.set({alias,av:detAv(),avt:store.get(THEME_K,'clasico'),...(detAv()===4?{avc:getCustom()}:{}),days:d2}));markSent();return{ok:true}}
  catch(e){rkLast='escritura: '+(e&&(e.code+' '+(e.message||''))||e);return{ok:false,why:e&&e.code==='invalid_argument'?'nowrite':'error'}}}
async function rkSetProfile(){const env=await rkEnv();if(!env.db||!env.uid)return;const alias=detName(),av=detAv();
  try{const ref=env.db.doc('ranking/'+env.uid);const cur=await withTimeout(ref.get());if(cur.exists)await withTimeout(ref.update({alias,av,avt:store.get(THEME_K,'clasico'),...(av===4?{avc:getCustom()}:{})}))}catch(e){}}
// avisos del ranking. La versión de GitHub sustituye esta llamada entera por la sección «why» de gh/solo_github.js
const WHY=i18nPack('why',{
es:{nodb:'El ranking todavía no está conectado a la hoja de Google.',noid:'Con esta cuenta no se puede guardar en el ranking.',nowrite:'Este dispositivo no puede escribir en el ranking (clave incorrecta). Si borraste los datos del navegador, pide que borren tu fila de la hoja.',error:'No se ha podido conectar con el ranking. Inténtalo más tarde.',
  apareces:' Apareces como «Detective»; elige tu nombre en la pantalla de inicio.'},
en:{nodb:'The ranking isn’t connected to the Google sheet yet.',noid:'This account can’t save to the ranking.',nowrite:'This device can’t write to the ranking (wrong key). If you cleared your browser data, ask for your row in the sheet to be deleted.',error:'Couldn’t connect to the ranking. Please try again later.',
  apareces:' You appear as “Detective”; choose your name on the home screen.'},
pt:{nodb:'O ranking ainda não está conectado à planilha do Google.',noid:'Com esta conta não é possível salvar no ranking.',nowrite:'Este dispositivo não pode escrever no ranking (chave incorreta). Se você apagou os dados do navegador, peça para apagarem sua linha da planilha.',error:'Não foi possível conectar ao ranking. Tente mais tarde.',
  apareces:' Você aparece como “Detective”; escolha seu nome na tela inicial.'},
it:{nodb:'La classifica non è ancora collegata al foglio Google.',noid:'Con questo account non si può salvare in classifica.',nowrite:'Questo dispositivo non può scrivere in classifica (chiave errata). Se hai cancellato i dati del browser, chiedi che venga eliminata la tua riga dal foglio.',error:'Impossibile collegarsi alla classifica. Riprova più tardi.',
  apareces:' Compari come «Detective»; scegli il tuo nome nella schermata iniziale.'}
});
function rkTable(rows,mine,kind){if(!rows.length)return'<p class="rkempty">Todavía no hay nadie. ¡Sé el primero!</p>';
  return`<table class="rec rk"><thead><tr><th class="n">#</th><th>Detective</th>${kind==='day'?'<th class="n">Tiempo</th><th class="n">Pistas</th>':'<th class="n">Días</th>'}<th class="n">Puntos</th></tr></thead><tbody>${rows.map((r,k)=>`<tr class="${r.id===mine?'me':''}"><td class="n">${k+1}</td><td><span class="rkn"><span class="ra">${detAvatar(r.av===4?4:(r.av|0)%4,r.av===4?sanitizeCustom(r.avc):null,r.avt||'clasico')}</span>${esc(r.alias||'Detective')}</span></td>${kind==='day'?`<td class="n">${clock(r.t)}</td><td class="n">${(r.h||0)+(r.dd||0)}${r.w?` · ${r.w}✕`:''}</td>`:`<td class="n">${r.n}</td>`}<td class="n">${clock(r.sc)}</td></tr>`).join('')}</tbody></table>`}
function rkRows(all,kind){const today=dkey(new Date());
  if(kind==='day')return all.filter(r=>r.days&&r.days[today]).map(r=>{const d=r.days[today];return{id:r.id,alias:r.alias,av:r.av,avt:r.avt,avc:r.avc,...d,sc:score(d)}}).sort((a,b)=>a.sc-b.sc);
  const wk=weekKeys();return all.map(r=>{const ds=wk.filter(k=>r.days&&r.days[k]).map(k=>r.days[k]);return{id:r.id,alias:r.alias,av:r.av,avt:r.avt,avc:r.avc,n:ds.length,sc:ds.reduce((a,d)=>a+score(d),0)}}).filter(r=>r.n).sort((a,b)=>b.n-a.n||a.sc-b.sc)}
async function rankingScreen(tab='day'){
  S=null;G=null;clearInterval(window.__mt);{const own=store.get(THEME_K,'clasico');if(window.MTHEME!==own)applyTheme(own)}
  
  $('#app').innerHTML=`<div class="top"><div><h1>Ranking</h1><div class="case">Caso del día · ${esc(dailyInfo().label)}</div></div><div class="topr">${detChip(true)}<button class="btn" id="bBack">Volver</button></div></div>
  <div class="tabs"><button class="tab${tab==='day'?' on':''}" data-t="day">Hoy</button><button class="tab${tab==='week'?' on':''}" data-t="week">Esta semana</button></div>
  <p class="case">Puntos = tiempo + 1 minuto por pista + 2 minutos por acusación fallida. Solo cuenta el primer intento de cada día. ${tab==='week'?'En la semana gana quien resuelva más días; a igualdad, menos puntos.':''}</p>
  <div id="rkBody"><p class="loading">Consultando el ranking…</p></div><div id="rkMe"></div>`;
  $('#bBack').onclick=start;document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>rankingScreen(b.dataset.t));
  const env=await rkEnv();if(!env.db){$('#rkBody').innerHTML=`<p class="story">${WHY.nodb}</p><p class="diag">Detalle técnico: ${esc(rkLast)}</p>`;return}
  let all;try{all=await rkLoad(env.db)}catch(e){$('#rkBody').innerHTML=`<p class="story">${WHY.error}</p><p class="diag">Detalle técnico: lectura ${esc((e&&e.code)+' '+(e&&e.message||''))}</p>`;return}
  const rows0=rkRows(all,tab);await rkNames(env,rows0);$('#rkBody').innerHTML=rkTable(rows0,env.uid,tab);
  const st=loadStats(),di=dailyInfo(),loc=st.daily[di.key],mine=all.find(r=>r.id===env.uid);
  const pend=loc&&!(mine&&mine.days&&mine.days[di.key]);
  $('#rkMe').innerHTML=pend?`<div class="story rkform">${loc&&!(mine&&mine.days&&mine.days[di.key])?`<p>Tu resultado de hoy no está en el ranking.</p><button class="btn pri" id="bSend">Enviar mi resultado de hoy</button>`:''}<p id="rkMsg"></p></div>`:'';
  const bs=$('#bSend');if(bs)bs.onclick=async()=>{bs.disabled=true;const r=await rkSubmit({key:di.key,...(loc.r||{t:loc.t,h:loc.h,dd:0,w:0})});if(r.ok)rankingScreen(tab);else{$('#rkMsg').textContent=(WHY[r.why]||WHY.error)+' Detalle técnico: '+r.why+' · '+rkLast;bs.disabled=false}};
}
async function rkAfterWin(entry){
  const box=$('#rkWin');if(!box)return;
  const send=async()=>{box.innerHTML='<p>Enviando tu resultado al ranking…</p>';const r=await rkSubmit(entry);
    if(!r.ok){box.innerHTML=`<p>${WHY[r.why]||WHY.error}</p><p class="diag">Detalle técnico: ${esc(r.why+' · '+rkLast)}</p>`;return}
    const env=await rkEnv();let all=[];try{all=await rkLoad(env.db)}catch(e){}
    const rows=rkRows(all,'day'),pos=rows.findIndex(x=>x.id===env.uid);await rkNames(env,rows);
    box.innerHTML=`<p><b>${pos>=0?`Estás en el puesto ${pos+1} de ${rows.length} hoy.`:'Resultado guardado.'}</b>${detName()?'':WHY.apareces}</p>${rkTable(rows.slice(0,5),env.uid,'day')}<button class="btn" id="bRk">Ver ranking completo</button>`;
    $('#bRk').onclick=()=>{$('#modal').classList.remove('open');rankingScreen('day')}};
  send();
}
/* ---------- ficha del detective: nombre y avatar ---------- */
const AV_K='murdoku-avatar';
const DET_SETS={pixel:['Coleta, casaca y aros','Tricornio, parche y loro','Salacot y mapa del tesoro','Peto y gafas de soldador'],retro:['Mullet y gafas de aviador','Permanente, cinta y walkman','Flequillo, gorra y walkie-talkie','Melena, cazadora y gafas de sol'],cyber:['Cresta de neón y visor','Media melena e implante','Barba, capucha y respirador','Melena plateada y auriculares'],clasico:['Gorra de cazador y pipa','Gorra de cazador y lupa','Bombín y bigote engominado','Sombrero cloché y perlas'],
  noir:['Gabardina y fedora','Gabardina y boina','Inspector con placa','Inspectora con cazadora y gafas de sol'],
  cozy:['Detective con gorra y lupa','Detective de pelo largo y gafas rojas','Detective con barba','Detective veterana con chal']};
const detLabels=()=>DET_SETS[window.MTHEME]||DET_SETS.clasico;
function detAvatar(k,cust,t=window.MTHEME){if(k===4)return customAvatar(cust||getCustom(),1);if(t==='cyber')return detCyber(k);if(t==='retro')return detRetro(k);if(t==='pixel')return detPixel(k);return t==='noir'?detNoir(k):t==='cozy'?detCozy(k):detClassic(k)}
function detClassic(k){
  const o=`stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"`,o2=`stroke="${INK}" stroke-width="1.6"`,skin='#f1c7a5';
  const bg=['#2f4a3a','#6e2a2e','#2f3d5a','#4a2f4a'][k]||'#2f4a3a';
  const check=(id,c1,c2)=>`<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c1}"/><path d="M0 4h8M4 0v8" stroke="${c2}" stroke-width="1.6"/></pattern>`;
  const head=`<rect x="44" y="58" width="12" height="16" fill="${skin}" ${o}/><ellipse cx="50" cy="45" rx="15.5" ry="19.5" fill="${skin}" ${o}/>`;
  const SH='M14 104C16 80 32 72 50 72S84 80 86 104Z';
  let s='';
  if(k===0||k===1){const id='chk'+k;
    s+=`<defs>${check(id,'#9a7650','#6e5233')}</defs>`;
    if(k===1)s+=`<path d="M30 52C27 26 38 17 50 17S73 26 70 52L74 86H26Z" fill="#9a4a2a" ${o}/>`;
    s+=`<path d="${SH}" fill="url(#${id})" ${o}/><path d="M18 94C22 78 34 72 50 72S78 78 82 94C72 100 28 100 18 94Z" fill="url(#${id})" ${o}/><path d="M42 72l8 9 8-9" fill="#fbf8f2" ${o2}/>`+head;
    s+=`<path d="M31 36C29 19 39 12 50 12S71 19 69 36Z" fill="url(#${id})" ${o}/><path d="M29 35q21 9 42 0l3 5q-24 10-48 0z" fill="url(#${id})" ${o}/><path d="M44 12q6-5 12 0" fill="none" ${o2}/><circle cx="50" cy="11" r="2.5" fill="#6e5233" ${o2}/>`;
    if(k===0)s+=`<path d="M55 57q9 1 12 9" fill="none" stroke="#3b2a1e" stroke-width="3" stroke-linecap="round"/><path d="M63 64h9l-1.5 9h-6z" fill="#6b3e26" ${o2}/><path d="M66 60q-2-4 1-7" fill="none" stroke="#d9d4cf" stroke-width="1.5" opacity=".8"/>`;
    else s+=`<path d="M64 90L76 102" stroke="#6b3e26" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="84" r="10" fill="rgba(200,230,255,.55)" stroke="#c9a14a" stroke-width="3.5"/><path d="M55 80q3-3 7-2" stroke="#fff" stroke-width="2" fill="none"/>`}
  else if(k===2){
    s+=`<path d="${SH}" fill="#1f1b24" ${o}/><path d="M42.5 72.5L50 88L57.5 72.5Z" fill="#fbf8f2" ${o2}/><path d="M43 74l7 4-7 4zM57 74l-7 4 7 4z" fill="#7a1f24" ${o2}/><circle cx="50" cy="78" r="2" fill="#7a1f24"/><path d="M42.5 73L46 90L37 102M57.5 73L54 90L63 102" fill="none" stroke="#55505c" stroke-width="2.2"/>`;
    s+=`<rect x="44" y="58" width="12" height="16" fill="${skin}" ${o}/><ellipse cx="50" cy="44" rx="16.5" ry="20.5" fill="${skin}" ${o}/>`;
    s+=`<path d="M36 55c4-4 9-4 14-1 5-3 10-3 14 1-4 1-9 2-14 0-5 2-10 1-14 0z" fill="#2b2028" ${o2}/><path d="M36 55c-5 0-7-5-3-7M64 55c5 0 7-5 3-7" fill="none" stroke="#2b2028" stroke-width="2.2" stroke-linecap="round"/>`;
    s+=`<ellipse cx="50" cy="29" rx="23" ry="4.5" fill="#1f1b24" ${o}/><path d="M35 29C35 14 42 10 50 10S65 14 65 29Z" fill="#1f1b24" ${o}/><path d="M35.5 25h29v3.5h-29z" fill="#55505c"/>`}
  else{
    s+=`<path d="M31 60C27 32 37 22 50 22S73 32 69 60H61V40H39V60Z" fill="#2b2028" ${o}/><path d="${SH}" fill="#8e2f3c" ${o}/><path d="M40 72.5Q50 86 60 72.5Z" fill="${skin}" ${o2}/>`+head;
    s+=range(9).map(j=>{const t=j/8,x=41+18*t,y=74+9*Math.sin(Math.PI*t);return`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9" fill="#fbf8f2" stroke="${INK}" stroke-width=".8"/>`}).join('');
    s+=`<path d="M64 20C74 6 86 4 92 6C84 10 76 16 66 24Z" fill="#fbf8f2" ${o2}/><path d="M31 40C29 18 40 11 50 11S71 18 69 40C63 33 57 31 50 31S37 33 31 40Z" fill="#4a2f4a" ${o}/><path d="M32 34C38 29 44 28 50 28S62 29 68 34" fill="none" stroke="#c9a14a" stroke-width="3"/><circle cx="36" cy="30" r="4" fill="#c9a14a" ${o2}/>`}
  return`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(232,199,102,.35)" stroke-width="1.5"/>${s}</svg>`}
function detRetro(k){const C=[
  {bg:'#2b1a4a',face:'cuadrada',skin:'#f1c7a5',hair:'mullet',hairColor:'#c98f3b',facial:'none',outfit:'varsity',outfitColor:'#ff4fd8',accent:'#ffd23f',hat:'none',hatColor:'#2b2a2a',acc:['aviador']},
  {bg:'#1f6feb',face:'corazon',skin:'#e0a983',hair:'afro',hairColor:'#1a1412',facial:'none',outfit:'chaleco',outfitColor:'#35d0e0',accent:'#ff4fd8',hat:'none',hatColor:'#2b2a2a',acc:['cinta','walkman','earrings']},
  {bg:'#ff2e63',face:'redonda',skin:'#f5d3b8',hair:'flequillo',hairColor:'#3b2418',facial:'none',outfit:'vaquera',outfitColor:'#7b3fbf',accent:'#ffd23f',hat:'cap',hatColor:'#35d0e0',acc:['walkie']},
  {bg:'#7b3fbf',face:'ovalo',skin:'#c68a62',hair:'larga',hairColor:'#c9578a',facial:'none',outfit:'leather',outfitColor:'#1f1b24',accent:'#35d0e0',hat:'none',hatColor:'#2b2a2a',acc:['sunglasses','earrings']}][k];
  return customAvatar(C||CUST_DEF)}
function detPixel(k){const C=[
  {bg:'#3a4466',face:'alargada',skin:'#f1c7a5',hair:'coleta',hairColor:'#efd57e',facial:'none',outfit:'casaca',outfitColor:'#124e89',accent:'#feae34',hat:'none',hatColor:'#2b2a2a',acc:['aro']},
  {bg:'#193c3e',face:'corazon',skin:'#c68a62',hair:'larga',hairColor:'#1a1412',facial:'none',outfit:'casaca',outfitColor:'#a22633',accent:'#feae34',hat:'tricornio',hatColor:'#5a2a35',acc:['parche','loro','aro']},
  {bg:'#e4a672',face:'cuadrada',skin:'#e0a983',hair:'short',hairColor:'#6b3e26',facial:'corta',outfit:'shirt',outfitColor:'#c9a36b',accent:'#be4a2f',hat:'pith',hatColor:'#efe3c4',acc:['mapa']},
  {bg:'#68386c',face:'redonda',skin:'#f5d3b8',hair:'bun',hairColor:'#8a3324',facial:'none',outfit:'peto',outfitColor:'#0099db',accent:'#feae34',hat:'none',hatColor:'#2b2a2a',acc:['gafasprot','earrings']}][k];
  return customAvatar(C||CUST_DEF)}
function detCyber(k){const C=[
  {bg:'#0b1024',face:'ovalo',skin:'#e0a983',hair:'cresta',hairColor:'#00e5ff',facial:'none',outfit:'techjacket',outfitColor:'#1f1b24',accent:'#ff2a6d',hat:'none',hatColor:'#2b2a2a',acc:['visor']},
  {bg:'#1a0b2e',face:'corazon',skin:'#f1c7a5',hair:'bob',hairColor:'#1a1412',facial:'none',outfit:'leather',outfitColor:'#ff2a6d',accent:'#00e5ff',hat:'none',hatColor:'#2b2a2a',acc:['implante','earrings']},
  {bg:'#00343d',face:'cuadrada',skin:'#8d5a3b',hair:'rapado',hairColor:'#1a1412',facial:'poblada',outfit:'hoodie',outfitColor:'#2b2a3a',accent:'#39ff14',hat:'hood',hatColor:'#2b2a3a',acc:['respirador']},
  {bg:'#2a0f3d',face:'alargada',skin:'#f5d3b8',hair:'larga',hairColor:'#d8d4d0',facial:'none',outfit:'techjacket',outfitColor:'#3f6fa8',accent:'#f9f002',hat:'none',hatColor:'#2b2a2a',acc:['auriculares','ojocyber']}][k]||null;
  return C?customAvatar(C):customAvatar(CUST_DEF)}
function detNoir(k){
  const o=`stroke="#111" stroke-width="2.2" stroke-linejoin="round"`,o2=`stroke="#111" stroke-width="1.6"`,skin='#d9c2ad';
  const bg=['#1d2026','#2a1416','#16202a','#20161f'][k]||'#1d2026';
  const SH='M14 104C16 80 32 72 50 72S84 80 86 104Z',head=(rx=15.5,ry=19.5)=>`<rect x="44" y="58" width="12" height="16" fill="${skin}" ${o}/><ellipse cx="50" cy="45" rx="${rx}" ry="${ry}" fill="${skin}" ${o}/>`;
  const shade=`<path d="M0 0H100V100H0Z" fill="url(#nl${k})"/>`,defs=`<defs><linearGradient id="nl${k}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>`;
  const trench=`<path d="${SH}" fill="#a89878" ${o}/><path d="M50 74L36 104M50 74L64 104" stroke="#111" stroke-width="1.8"/><path d="M33 76l17 4 17-4-6 12-11-6-11 6z" fill="#b8a888" ${o2}/>`;
  const fedora=(c)=>`<ellipse cx="50" cy="30" rx="25" ry="5" fill="${c}" ${o}/><path d="M35 30C35 17 41 11 50 11S65 17 65 30Z" fill="${c}" ${o}/><path d="M35.5 25h29v4h-29z" fill="#7a1f1a"/><path d="M45 13q5 3 10 0" fill="none" ${o2}/>`;
  let s=defs;
  if(k===0)s+=trench+head()+`<path d="M38 55q12 8 24 0v4q-12 8-24 0z" fill="#8a7a6a" opacity=".5"/>`+fedora('#2a2a2e');
  else if(k===1)s+=`<path d="M31 58C27 32 38 22 50 22S73 32 69 58H61V40H39V58Z" fill="#1a1a1a" ${o}/>`+trench+head()+`<path d="M46 56q4 2 8 0" stroke="#b3241c" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="44" cy="25" rx="21" ry="8" fill="#7a1f1a" ${o} transform="rotate(-10 44 25)"/>`;
  else if(k===2)s+=`<path d="${SH}" fill="#2d3138" ${o}/><path d="M43 73L50 88L57 73Z" fill="#e8e4dc" ${o2}/><path d="M48.5 77h3l3 14-4.5 5-4.5-5z" fill="#7a1f1a" ${o2} transform="rotate(8 50 85)"/><path d="M43 74L47 90L38 102M57 74L53 90L62 102" fill="none" stroke="#111" stroke-width="2"/><path d="M64 88l6-3 6 3-1 7-5 3-5-3z" fill="#c9a84a" ${o2}/>`+head()+`<path d="M35 46q15 10 30 0q-1 12-15 14q-14-2-15-14z" fill="#3a3530" opacity=".35"/><path d="M34 38C33 26 41 21 50 21S67 26 66 38C63 31 57 29 50 29S37 31 34 38Z" fill="#2a2a2e" ${o}/>`;
  else s+=`<path d="M30 60C26 30 36 19 50 19S74 30 70 60H61V38H39V60Z" fill="#0f0f10" ${o}/><path d="${SH}" fill="#1c1c1e" ${o}/><path d="M38 74l12 8 12-8 4 8-16 8-16-8z" fill="#2c2c2e" ${o2}/><path d="M50 82v22" stroke="#555" stroke-width="2"/>`+head()+`<path d="M34 41h32v6c0 3-2 5-6 5h-5c-3 0-4-2-5-4-1 2-2 4-5 4h-5c-4 0-6-2-6-5z" fill="#0b0b0c" ${o2}/><path d="M37 44h8M55 44h8" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/><path d="M46 57q4 2 8 0" stroke="#b3241c" stroke-width="2.5" stroke-linecap="round"/><path d="M33 40C32 25 41 20 50 20S68 25 67 40C64 31 57 28 50 28S36 31 33 40Z" fill="#0f0f10" ${o}/>`;
  return`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${s}${shade}<circle cx="50" cy="50" r="46" fill="none" stroke="rgba(224,64,47,.45)" stroke-width="1.5"/></svg>`}
function detCozy(k){
  const o=`stroke="#2b2028" stroke-width="2.2" stroke-linejoin="round"`,o2=`stroke="#2b2028" stroke-width="1.6"`;
  const bg=['#f6c9a8','#c9e3d2','#d4dbf2','#f1e5b3'][k]||'#f6c9a8';
  const SH='M14 104C16 80 32 72 50 72S84 80 86 104Z',head=(skin)=>`<rect x="44" y="58" width="12" height="16" fill="${skin}" ${o}/><ellipse cx="50" cy="45" rx="16" ry="19" fill="${skin}" ${o}/>`;
  let s='';
  if(k===0)s+=`<path d="${SH}" fill="#5b8fd6" ${o}/><path d="M42 73l8 6 8-6" fill="none" ${o2}/>`+head('#f1c7a5')+`<path d="M33 38C33 24 41 19 50 19S67 24 67 38Z" fill="#e8813a" ${o}/><path d="M60 36q14 0 16 5-10 2-18-1z" fill="#e8813a" ${o}/><circle cx="50" cy="19" r="3" fill="#f6d98b" ${o2}/><path d="M70 92l9 10" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="86" r="9" fill="rgba(200,230,255,.6)" stroke="#d9b43a" stroke-width="3.5"/>`;
  else if(k===1)s+=`<path d="M29 54C26 26 37 15 50 15S74 26 71 54L76 92H24Z" fill="#3b2418" ${o}/><path d="${SH}" fill="#3f9a5c" ${o}/><path d="M40 73.5Q50 85 60 73.5Z" fill="#e8c4a2" ${o2}/>`+head('#e8c4a2')+`<path d="M34 40C33 25 41 20 50 20S67 25 66 40C62 31 57 29 50 29S38 31 34 40Z" fill="#3b2418" ${o}/><path d="M33 37q7-7 17-6" fill="none" stroke="#3b2418" stroke-width="5" stroke-linecap="round"/><rect x="35.5" y="42" width="12" height="9" rx="3" fill="rgba(255,255,255,.3)" stroke="#c8202a" stroke-width="3"/><rect x="52.5" y="42" width="12" height="9" rx="3" fill="rgba(255,255,255,.3)" stroke="#c8202a" stroke-width="3"/><path d="M47.5 45h5" stroke="#c8202a" stroke-width="2.5"/>`;
  else if(k===2)s+=`<path d="${SH}" fill="#5b6f8f" ${o}/><path d="M42 73l8 8 8-8" fill="#e8e2d6" ${o2}/>`+head('#f1c7a5')+`<path d="M34 44C34 62 42 70 50 70S66 62 66 44C63 52 58 56 50 56S37 52 34 44Z" fill="#3a2a20" ${o}/><path d="M42 56q8-4 16 0q-8 3-16 0z" fill="#3a2a20" ${o2}/><path d="M34 40C33 25 41 20 50 20S67 25 66 40C63 31 58 28 50 28S37 31 34 40Z" fill="#3a2a20" ${o}/>`;
  else s+=`<path d="${SH}" fill="#c9475c" ${o}/><path d="M24 92C30 76 40 72 50 74S70 76 76 92" fill="none" stroke="#f6d98b" stroke-width="7"/>`+head('#f5d3b8')+`<path d="M34 40C33 25 41 20 50 20S67 25 66 40C62 31 57 29 50 29S38 31 34 40Z" fill="#e8e4e0" ${o}/><circle cx="50" cy="17" r="8" fill="#e8e4e0" ${o}/><circle cx="43" cy="47" r="5.5" fill="rgba(255,255,255,.35)" ${o2}/><circle cx="57" cy="47" r="5.5" fill="rgba(255,255,255,.35)" ${o2}/><path d="M48.5 47h3" ${o2}/>`;
  return`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${s}</svg>`}

/* ---------- editor de avatar propio ---------- */
const CUSTOM_K='murdoku-custom-av';
const AVO={
  face:[['ovalo','Ovalada'],['redonda','Redonda'],['alargada','Alargada'],['cuadrada','Cuadrada'],['corazon','Corazón']],
  skin:['#f5d3b8','#f1c7a5','#e8c4a2','#e0a983','#c68a62','#a0673f','#8d5a3b','#5e3a22'],
  hair:[['calvo','Calvo'],['rapado','Rapado'],['short','Corto'],['raya','Con raya'],['engominado','Engominado'],['tupe','Tupé'],['curly','Rizado'],['afro','Afro'],['bob','Media melena'],['larga','Melena larga'],['coleta','Coleta'],['bun','Moño'],['trenzas','Trenzas'],['tonsure','Tonsura'],['cresta','Cresta'],['asim','Asimétrico'],['mullet','Mullet'],['flequillo','Flequillo']],
  hairColor:['#1a1412','#3b2418','#6b3e26','#8a3324','#c98f3b','#efd57e','#d8d4d0','#f5f2ec','#4a6fa5','#c9578a','#00e5ff','#ff2a6d','#39ff14','#9d4dff'],
  facial:[['none','Ninguno'],['fino','Bigote fino'],['poblado','Bigote poblado'],['engominadoB','Bigote engominado'],['perilla','Perilla'],['corta','Barba corta'],['poblada','Barba poblada'],['patillas','Patillas']],
  outfit:[['shirt','Camisa'],['suit','Traje y corbata'],['tux','Esmoquin'],['frock','Levita'],['trench','Gabardina'],['inverness','Capa de cazador'],['overcoat','Abrigo y bufanda'],['leather','Cazadora de cuero'],['turtleneck','Cuello alto'],['cardigan','Rebeca'],['tweed','Tweed y chaleco'],['dress','Vestido'],['gown','Vestido de noche'],['vicdress','Vestido victoriano'],['uniform','Uniforme'],['labcoat','Bata de laboratorio'],['habit','Hábito'],['clergy','Sotana'],['techjacket','Chaqueta tecno'],['hoodie','Sudadera'],['varsity','Chaqueta universitaria'],['chaleco','Chaleco acolchado'],['vaquera','Cazadora vaquera'],['casaca','Casaca de capitán'],['peto','Peto']],
  outfitColor:['#2b2a3a','#1f1b24','#5a2a35','#8e2f3c','#3f5a4a','#3f6fa8','#8a6a44','#c9a36b','#a89878','#e8e2d6','#6b4e8a','#d9b43a','#ff2a6d','#00a8c0','#2a0f3d','#e76f51','#2a9d8f','#e9c46a','#8d5524','#124e89','#a22633','#0099db'],
  accent:['#8e2f3c','#c0392b','#d9b43a','#3f6fa8','#3f9a5c','#2b2028','#e8e2d6','#c9578a','#00e5ff','#ff2a6d','#f9f002','#39ff14','#feae34'],
  hat:[['none','Ninguno'],['deerstalker','Gorra de cazador'],['bowler','Bombín'],['fedora','Fedora'],['homburg','Homburg'],['tophat','Chistera'],['flatcap','Gorra plana'],['beret','Boina'],['cloche','Cloché'],['feather','Tocado con pluma'],['sunhat','Pamela'],['panama','Panamá'],['pith','Salacot'],['military','Gorra militar'],['cap','Gorra deportiva'],['hood','Capucha'],['tiara','Tiara'],['tricornio','Tricornio'],['bandana','Pañuelo pirata']],
  hatColor:['#2b2a2a','#4a423c','#2b2a3a','#5a2a35','#3f5a4a','#8a6a44','#c9a36b','#efe3c4','#c0392b','#6b4e8a'],
  acc:[['glasses','Gafas redondas'],['pasta','Gafas de pasta'],['sunglasses','Gafas de sol'],['monocle','Monóculo'],['pipe','Pipa'],['lupa','Lupa'],['earrings','Pendientes'],['pearls','Collar de perlas'],['badge','Placa'],['scarf','Bufanda'],['stethoscope','Estetoscopio'],['sash','Banda'],['visor','Visor'],['implante','Implante'],['ojocyber','Ojo biónico'],['respirador','Respirador'],['auriculares','Auriculares'],['walkman','Walkman'],['walkie','Walkie-talkie'],['aviador','Gafas de aviador'],['cinta','Cinta del pelo'],['parche','Parche en el ojo'],['aro','Aros'],['loro','Loro al hombro'],['gafasprot','Gafas de soldador'],['mapa','Mapa del tesoro']],
  bg:['#2f4a3a','#6e2a2e','#2f3d5a','#4a2f4a','#1d2026','#f6c9a8','#c9e3d2','#d4dbf2','#f1e5b3','#bdb4ae','#0b1024','#1a0b2e','#00343d','#264653','#b5446e','#e9c46a','#6b8e23','#3a4466','#193c3e','#e4a672','#68386c']};
const AVTABS=[['face','Cara'],['skin','Piel'],['hair','Peinado'],['hairColor','Color de pelo'],['facial','Vello facial'],['outfit','Ropa'],['outfitColor','Color de ropa'],['accent','Detalles'],['hat','Sombrero'],['hatColor','Color del sombrero'],['acc','Complementos'],['bg','Fondo']];
const CUST_DEF={face:'ovalo',skin:'#f1c7a5',hair:'raya',hairColor:'#3b2418',facial:'none',outfit:'inverness',outfitColor:'#8a6a44',accent:'#8e2f3c',hat:'deerstalker',hatColor:'#8a6a44',acc:['pipe'],bg:'#2f4a3a'};
function sanitizeCustom(c){c=c&&typeof c==='object'?c:{};const out={};
  for(const[k]of AVTABS){const opts=AVO[k],ids=typeof opts[0]==='string'?opts:opts.map(x=>x[0]);
    if(k==='acc')out.acc=Array.isArray(c.acc)?c.acc.filter(x=>ids.includes(x)).slice(0,5):[];else out[k]=ids.includes(c[k])?c[k]:CUST_DEF[k]}
  return out}
const getCustom=()=>sanitizeCustom(store.get(CUSTOM_K,CUST_DEF));
// ord=1: los complementos se dibujan en el orden en que se eligieron (solo el avatar propio; los detectives de cada estilo siguen igual)
function customAvatar(c,ord){c=sanitizeCustom(c);return avatarSVG({bg:c.bg,av:{cy:1,st:c.hair,skin:c.skin,hair:c.hairColor,shirt:c.outfitColor,face:c.face,o:{body:c.outfit,col:c.outfitColor,hat:c.hat==='none'?null:c.hat,hatCol:c.hatColor,hcAll:true,tie:'tie',tieCol:c.accent,acc:c.acc,facial:c.facial,...(ord?{ord:1}:{})}}})}
function avatarEditor(){
  let cur=getCustom(),tab='hair';
  // keep=true: al elegir una opción se conservan los desplazamientos (lista de opciones, ventana, pestañas y página); antes se reconstruía todo y en el móvil la lista volvía arriba
  const draw=keep=>{const opts=AVO[tab],isCol=typeof opts[0]==='string',mb=$('#mbox'),o0=$('#mbox .avopts'),t0=$('#mbox .avtabs'),sv=keep&&o0?{o:o0.scrollTop,m:mb.scrollTop,t:t0?t0.scrollLeft:0,y:scrollY}:null;
    const body=isCol?opts.map(col=>`<button data-v="${col}" class="sw2${cur[tab]===col?' on':''}" aria-label="Color ${col}" style="background:${col}"></button>`).join('')
      :opts.map(([id,lab])=>{const on=tab==='acc'?cur.acc.includes(id):cur[tab]===id;const prev=tab==='acc'?{...cur,acc:on?cur.acc:[...cur.acc,id]}:{...cur,[tab]:id};if(tab==='hair'||tab==='face')prev.hat='none';
        return`<button data-v="${id}" class="${on?'on':''}">${customAvatar(prev,1)}<small>${lab}</small></button>`}).join('');
    $('#mbox').innerHTML=`<h2>Tu detective</h2><div class="aved"><div class="prev">${customAvatar(cur,1)}</div>
      <div class="avtabs" role="tablist">${AVTABS.map(([k,l])=>`<button data-t="${k}" class="${tab===k?'on':''}" role="tab" aria-selected="${tab===k}">${l}</button>`).join('')}</div>
      <div class="avopts${isCol?' cols':''}">${body}</div>${tab==='acc'?'<p class="note">Puedes combinar hasta cinco complementos. El último que elijas queda encima.</p>':''}</div>
      <div class="tools"><button class="btn pri" id="aeOk">Guardar</button><button class="btn" id="aeRnd">Al azar</button><button class="btn" id="aeC">Cancelar</button></div>`;
    if(sv){$('#mbox .avopts').scrollTop=sv.o;mb.scrollTop=sv.m;$('#mbox .avtabs').scrollLeft=sv.t;if(scrollY!==sv.y)scrollTo(scrollX,sv.y)}
    else{const tr=$('#mbox .avtabs'),tb=$('#mbox .avtabs .on');if(tr&&tb){const a=tr.getBoundingClientRect(),b=tb.getBoundingClientRect();tr.scrollLeft+=b.left-a.left-(a.width-b.width)/2}}
    $('#mbox .avtabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;draw()}};
    $('#mbox .avopts').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;
      if(tab==='acc'){cur.acc=cur.acc.includes(v)?cur.acc.filter(x=>x!==v):cur.acc.concat(v).slice(-5)}else cur[tab]=v;draw(true)};
    $('#aeRnd').onclick=()=>{const r=a=>a[Math.floor(Math.random()*a.length)],id=a=>typeof a[0]==='string'?r(a):r(a)[0];
      cur={face:id(AVO.face),skin:id(AVO.skin),hair:id(AVO.hair),hairColor:id(AVO.hairColor),facial:Math.random()<.5?'none':id(AVO.facial),outfit:id(AVO.outfit),outfitColor:id(AVO.outfitColor),accent:id(AVO.accent),hat:Math.random()<.35?'none':id(AVO.hat),hatColor:id(AVO.hatColor),acc:AVO.acc.map(x=>x[0]).filter(()=>Math.random()<.12).slice(0,3),bg:id(AVO.bg)};draw(true)};
    $('#aeC').onclick=()=>$('#modal').classList.remove('open');
    $('#aeOk').onclick=()=>{store.set(CUSTOM_K,sanitizeCustom(cur));store.set(AV_K,4);$('#modal').classList.remove('open');rkSetProfile();refreshChip()}};
  draw();$('#modal').classList.add('open');
}
const detName=()=>store.get(ALIAS_K,'');
const detAv=()=>{const v=store.get(AV_K,0);return v>=0&&v<=4?v:0};
function detChip(ro){const n=detName();if(ro)return`<div class="det ro"><span class="dav">${detAvatar(detAv())}</span><div class="dn"><small>Detective</small><span class="dname">${n?esc(n):'Sin nombre'}</span></div></div>`;return`<div class="det"><button class="dav" id="bAv" aria-label="Cambiar avatar">${detAvatar(detAv())}</button><div class="dn"><small>Detective</small><button class="dname" id="bName" aria-label="Cambiar nombre">${n?esc(n):'Elige tu nombre'}</button></div></div>`}
function bindDetChip(){
  $('#bAv').onclick=()=>{
    const hasC=!!store.get(CUSTOM_K,null);
    $('#mbox').innerHTML=`<h2>Elige tu detective</h2><div class="avpick">${[0,1,2,3].concat(hasC?[4]:[]).map(k=>`<button data-av="${k}" class="${detAv()===k?'on':''}">${detAvatar(k)}<span>${k===4?'Tu detective personalizado':detLabels()[k]}</span></button>`).join('')}</div><div class="tools"><button class="btn pri" id="avEd">${hasC?'Editar mi avatar':'Personalizar'}</button><button class="btn" id="avC">Cancelar</button></div>`;
    $('#avEd').onclick=avatarEditor;
    $('#modal').classList.add('open');$('#avC').onclick=()=>$('#modal').classList.remove('open');
    $('#mbox .avpick').onclick=e=>{const b=e.target.closest('[data-av]');if(!b)return;store.set(AV_K,+b.dataset.av);$('#modal').classList.remove('open');rkSetProfile();refreshChip()}};
  $('#bName').onclick=()=>{const box=$('.det .dn');box.innerHTML=`<small>Tu nombre de detective</small><form class="dedit"><input id="dIn" maxlength="24" value="${esc(detName())}" placeholder="Detective" aria-label="Nombre de detective"><button class="btn pri" type="submit">Guardar</button></form>`;
    const inp=$('#dIn');inp.focus();inp.select();
    box.querySelector('form').onsubmit=ev=>{ev.preventDefault();const v=inp.value.trim().slice(0,24);if(v){store.set(ALIAS_K,v);rkSetProfile()}refreshChip()}};
}
function refreshChip(){const c=document.querySelector('.det');if(!c)return;c.outerHTML=detChip();bindDetChip()}


/* ---------- gráfica de progresión semanal ---------- */
const PG_SER=[['facil','Fácil','#3f6fa8'],['medio','Medio','#c9a14a'],['dificil','Difícil','#a8323a'],['diario','Caso del día','#3f7a52'],['esp','Especiales','#7a5a9a']];
const pgSer=l=>l==='facil'||l==='medio'||l==='dificil'||l==='diario'?l:'esp';
function monday(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
function progressData(solved,maxW=16){
  if(!solved.length)return null;
  const now=monday(Date.now()),first=monday(Math.min(...solved.map(x=>x.d)));
  let n=Math.round((now-first)/6048e5)+1;n=Math.max(2,Math.min(maxW,n));
  const weeks=[...Array(n)].map((_,k)=>{const d=new Date(now);d.setDate(d.getDate()-7*(n-1-k));return d});
  const idx=t=>{const m=monday(t);return weeks.findIndex(w=>+w===+m)};
  const B=weeks.map(()=>Object.fromEntries(PG_SER.map(s=>[s[0],[]])));
  solved.forEach(x=>{const i=idx(x.d);if(i>=0)B[i][pgSer(x.l)].push(x)});
  return{weeks,B}}
function progressSVG(P,metric){
  const W=400,Hh=230,L=30,R=8,T=14,Bm=30,iw=W-L-R,ih=Hh-T-Bm,n=P.weeks.length,x=i=>L+(n===1?iw/2:i*iw/(n-1));
  const val=(arr0)=>{const arr=metric==='t'?arr0.filter(x=>!x.relax):arr0;return!arr.length?null:metric==='t'?arr.reduce((a,b)=>a+b.t,0)/arr.length/60:metric==='h'?arr.reduce((a,b)=>a+b.h+(b.dd||0),0)/arr.length:arr.length};
  let max=0;const bars=metric==='n';
  if(bars)P.B.forEach(b=>{max=Math.max(max,PG_SER.reduce((a,s)=>a+b[s[0]].length,0))});
  else P.B.forEach(b=>PG_SER.forEach(s=>{const v=val(b[s[0]]);if(v!=null)max=Math.max(max,v)}));
  if(!max)max=1;const step=max<=4?1:max<=10?2:max<=25?5:max<=60?10:Math.ceil(max/50)*10;max=Math.ceil(max/step)*step;
  const y=v=>T+ih-v/max*ih;let s=`<svg viewBox="0 0 ${W} ${Hh}" class="pgsvg" role="img" aria-label="Progresión semanal">`;
  for(let v=0;v<=max;v+=step)s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="pgg"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" class="pgt">${metric==='h'?String(v).replace('.',','):v}</text>`;
  const lab=d=>d.toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');
  const every=Math.ceil(n/4);P.weeks.forEach((d,i)=>{if((i%every===0&&n-1-i>=every/2)||i===n-1)s+=`<text x="${x(i)}" y="${Hh-10}" text-anchor="${i===n-1?'end':i===0?'start':'middle'}" class="pgt">${lab(d)}</text>`});
  if(bars){const bw=Math.min(28,iw/n*.6);P.B.forEach((b,i)=>{let acc=0;PG_SER.forEach(([k,,c])=>{const c2=b[k].length;if(!c2)return;s+=`<rect data-tip="${PG_SER.find(z=>z[0]===k)[1]} · semana del ${lab(P.weeks[i])}: ${c2} caso${c2===1?'':'s'}" x="${x(i)-bw/2}" y="${y(acc+c2)}" width="${bw}" height="${y(acc)-y(acc+c2)}" fill="${c}" rx="2"><title>${c2}</title></rect>`;acc+=c2});
      if(acc)s+=`<text x="${x(i)}" y="${y(acc)-5}" text-anchor="middle" class="pgt b">${acc}</text>`})}
  else PG_SER.forEach(([k,name,c])=>{const pts=P.B.map((b,i)=>[i,val(b[k])]).filter(p=>p[1]!=null);if(!pts.length)return;
    s+=`<polyline fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(([i,v])=>x(i)+','+y(v)).join(' ')}"/>`;
    pts.forEach(([i,v])=>{s+=`<circle data-tip="${name} · semana del ${lab(P.weeks[i])}: ${metric==='t'?fmt(v*60):v.toFixed(1).replace('.',',')}${metric==='h'?' pistas por caso':''} (${P.B[i][k].length} caso${P.B[i][k].length===1?'':'s'})" cx="${x(i)}" cy="${y(v)}" r="3.6" fill="${c}" stroke="#fff" stroke-width="1.2"><title>${name}: ${metric==='t'?fmt(v*60):v.toFixed(1).replace('.',',')}</title></circle>`})});
  return s+'</svg>'}
function progressBlock(st){const P=progressData(st.solved);if(!P)return'';
  const used=new Set(st.solved.map(x=>pgSer(x.l)));
  return`<h2 class="sec">Progresión por semanas</h2><div class="pg"><div class="tabs pgtabs"><button class="tab on" data-m="t">Tiempo medio (min)</button><button class="tab" data-m="n">Casos resueltos</button><button class="tab" data-m="h">Pistas por caso</button></div>
  <div class="pgc">${progressSVG(P,'t')}</div><div class="pgl">${PG_SER.filter(s=>used.has(s[0])).map(([,n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>
  <p class="case pgv" id="pgv">Cada punto es la media de esa semana (de lunes a domingo). Toca un punto para ver su valor.</p></div>`}
function bindProgress(st){const P=progressData(st.solved);if(!P)return;$('.pgc').onclick=e=>{const t=e.target.closest('[data-tip]');if(t)$('#pgv').textContent=t.dataset.tip};document.querySelectorAll('.pgtabs .tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.pgtabs .tab').forEach(x=>x.classList.toggle('on',x===b));$('.pgc').innerHTML=progressSVG(P,b.dataset.m)})}
function statsScreen(){
  S=null;G=null;clearInterval(window.__mt);
  const st=loadStats(),startedAll=Object.values(st.started).reduce((a,b)=>a+b,0),T=summ(st.solved,startedAll),D=streaks(st.daily);
  const kpi=(v,l,sub)=>`<div class="kpi"><b>${v}</b><span>${l}</span>${sub?`<small>${sub}</small>`:''}</div>`;
  const row=(l,v)=>`<div class="sr"><span>${l}</span><b>${v}</b></div>`;
  const card=([k,name])=>{const s=summ(st.solved.filter(x=>x.l===k),st.started[k]||0);
    if(!s.started)return`<div class="sdl empty"><span>${name}</span><small>sin jugar</small></div>`;
    return`<details class="sdl"><summary><span>${name}</span><small>${s.n} de ${s.started}${s.n?` · media ${fmt(s.avg)}`:''}</small></summary><div class="lvst">${row('Resueltos',`${s.n} de ${s.started}`)+row('Tiempo medio',s.n?fmt(s.avg):'—')+row('Mejor tiempo',s.n?fmt(s.best):'—')+row('Tiempo total',fmt(s.t))+row('Pistas',s.n?`${s.h} (${s.hAvg.toFixed(1).replace('.',',')} por caso)`:'0')+row('Sin pistas',pct(s.clean,s.n))+row('Acusaciones fallidas',s.w)}</div></details>`};
  const sec=(title,sub,body,open)=>`<details class="sd"${open?' open':''}><summary><b>${title}</b>${sub?`<small>${sub}</small>`:''}</summary><div class="sdb">${body}</div></details>`;
  const espN=AUTHORS.reduce((a,[,ks])=>a+ks.filter(k=>st.started['agatha-'+k]).length,0),espT=AUTHORS.reduce((a,x)=>a+x[1].length,0);
  const recent=st.solved.slice(-10).reverse();
  $('#app').innerHTML=`<div class="top"><div><h1>Estadísticas</h1><div class="case">Se guardan en este navegador</div></div><button class="btn" id="bBack">Volver</button></div>
  ${T.n||startedAll?`<div class="kpis cmp">${kpi(T.n,'casos resueltos',`de ${startedAll} empezados (${pct(T.n,startedAll)})`)}${kpi(T.n?fmt(T.avg):'—','tiempo medio')}${kpi(fmt(T.t),'tiempo total')}${kpi(T.h,'pistas usadas',T.n?`${T.hAvg.toFixed(1).replace('.',',')} por caso`:'')}${kpi(pct(T.clean,T.n),'casos sin pistas',`${T.clean} de ${T.n}`)}${kpi(T.w,'acusaciones fallidas')}</div>
  ${st.solved.length?sec('Progresión por semanas','Tiempo, casos y pistas',progressBlock(st).replace(/<h2 class="sec">[^<]*<\/h2>/,'')):''}
  ${sec('Caso del día',`racha actual: ${D.cur} · mejor: ${D.best}`,`<div class="kpis">${kpi(D.n,'días resueltos')}${kpi(D.cur,'racha actual',D.cur===1?'día':'días seguidos')}${kpi(D.best,'mejor racha',D.best===1?'día':'días seguidos')}</div>`)}
  ${sec('Niveles','Fácil, medio, difícil, caso del día, capítulos y comunidad',`<div class="sdls">${LV.slice(0,6).map(card).join('')}</div>`)}
  ${sec('Niveles especiales',`${espN} de ${espT} escenarios jugados`,AUTHORS.map(([a,ks])=>`<h3 class="sda">${a}</h3><div class="sdls">${ks.map(k=>card(['agatha-'+k,SCEN[k].title])).join('')}</div>`).join(''))}
  ${recent.length?sec('Últimos casos','Los diez más recientes',`<table class="rec"><thead><tr><th>Fecha</th><th>Nivel</th><th class="n">Tiempo</th><th class="n">Pistas</th></tr></thead><tbody>${recent.map(r=>`<tr><td>${new Date(r.d).toLocaleDateString('es-ES',{day:'numeric',month:'short'})} ${new Date(r.d).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</td><td>${esc(lvName(r.l))}</td><td class="n">${fmt(r.t)}</td><td class="n">${r.h+(r.dd||0)}</td></tr>`).join('')}</tbody></table>`):''}
  <div class="tools" style="margin-top:26px"><button class="btn" id="bReset">Borrar estadísticas</button></div><div id="rst"></div>`
  :`<div class="story"><p>Todavía no hay casos. Resuelve tu primer misterio y aquí verás tus tiempos, las pistas usadas y tu progreso en cada nivel.</p></div>`}`;
  $('#bBack').onclick=start;bindProgress(st);
  const r=$('#bReset');if(r)r.onclick=()=>{$('#rst').innerHTML=`<div class="story" style="margin-top:12px"><p>¿Seguro? Se borrarán todos los casos guardados y no se puede deshacer.</p><div class="tools"><button class="btn pri" id="rYes">Sí, borrar</button><button class="btn" id="rNo">Cancelar</button></div></div>`;
    $('#rYes').onclick=()=>{saveStats({started:{},solved:[],daily:{}});statsScreen()};$('#rNo').onclick=()=>{$('#rst').innerHTML=''}};
}

/* ---------- inicio ---------- */
function start(){{const own=store.get(THEME_K,'clasico');if(window.MTHEME&&window.MTHEME!==own)applyTheme(own)}
  S=null;G=null;clearInterval(window.__mt);closeSheet();tutEnd();
  const demo=generate('facil',20261129),st=loadStats(),di=dailyInfo(),done=st.daily[di.key],n=st.solved.length,sv=getSave(),nb=store.get(BOOK_K,[]).length;
  const contHTML=(()=>{if(!sv)return'';const tot=sv.S.place.length,put=sv.S.place.filter(i=>i>=0).length;
    return`<div class="lv cont"><small>Caso sin terminar</small><b>${esc(saveTitle(sv.G))}</b><span>${put} de ${tot} colocados · ${clock(sv.S.el)}${sv.S.hints+sv.S.dd?` · ${sv.S.hints+sv.S.dd} pista${sv.S.hints+sv.S.dd>1?'s':''}`:''}</span><div class="tools" id="contT"><button class="btn pri" id="bCont">Continuar</button><button class="btn" id="bDisc">Descartar</button></div></div>`})();
  $('#app').innerHTML=`<header class="hh"><div class="brand"><svg viewBox="0 0 64 64" aria-hidden="true"${window.MTHEME==='pixel'?' class="pxa"':''}><circle cx="26" cy="26" r="17" fill="rgba(200,230,255,.18)" stroke="#e8c766" stroke-width="5"/><circle cx="26" cy="26" r="11" fill="none" stroke="rgba(232,199,102,.4)" stroke-width="1.5"/><path d="M39 39l17 17" stroke="#e8c766" stroke-width="7" stroke-linecap="round"/><path d="M39 39l17 17" stroke="#6b4e16" stroke-width="2.5" stroke-linecap="round"/><path d="M18 20q4-5 10-5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/></svg><div><h1 class="logo">Murdoku<span class="lcur" aria-hidden="true">_</span><svg viewBox="${window.MTHEME==='pixel'?'4 6 62 54':'4 12 52 42'}" aria-hidden="true" class="lcorpse">${corpse(window.MTHEME==='clasico'?'#e8c766':window.MTHEME==='pixel'?'#c0cbdc':'#ece6df')}</svg></h1><p class="tag">Casos de asesinato resueltos por deducción</p></div></div>${detChip()}</header><div class="tape" aria-hidden="true">ESCENA DEL CRIMEN · NO PASAR · ESCENA DEL CRIMEN · NO PASAR · ESCENA DEL CRIMEN · NO PASAR · ESCENA DEL CRIMEN</div>
  <div class="hero"><div><p class="intro">Cada partida es un caso nuevo: una casa con sus habitaciones y muebles, un cadáver y varios sospechosos con sus declaraciones. Sitúa a todos en el plano y señala al asesino.</p>
  ${contHTML}
  ${!n&&!store.get(TUT_K,0)&&!sv?`<button class="hm tuthm" data-tut><b>${TUT_TXT.homeBtn}</b><span>${TUT_TXT.homeSub}</span></button>`:''}
  <nav class="hmenu" aria-label="Menú principal">
    <button class="hm big daily-hm" data-go="daily"><b>Caso del día${done?' <i class="ok">resuelto</i>':''}</b><span class="teaser">Hoy: ${esc(di.teaser)}${di.mech?` · ${esc(di.mech)}`:''}.</span><span>${esc(di.label)} · el mismo para todos, con ranking</span></button>
    <button class="hm" data-go="new"><b>Nuevo caso</b><span>Normal, por capítulos o especial</span></button>
    <div class="hm2"><button class="hm" data-go="comunidad"><b>Comunidad</b><span>Casos creados por otros detectives</span></button><button class="hm" data-go="creador"><b>Creador de casos</b><span>Diseña, comprueba y publica</span></button></div>
    <div class="hm2"><button class="hm nbk" data-go="book" aria-label="Cuaderno de detective"><i class="nbk-sp" aria-hidden="true"></i><span class="nbk-lb"><small>Cuaderno de</small><b>detective</b><span>${nb?`${nb} caso${nb>1?'s':''}`:'Vacío'}</span></span><i class="nbk-el" aria-hidden="true"></i></button><button class="hm hopt" data-go="opts"><b><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10.3 2h3.4l.5 2.6 1.6.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.6 2.6.5v3.4l-2.6.5-.7 1.6 1.5 2.2-2.4 2.4-2.2-1.5-1.6.7-.5 2.6h-3.4l-.5-2.6-1.6-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.6L2 13.7v-3.4l2.6-.5.7-1.6-1.5-2.2 2.4-2.4 2.2 1.5 1.6-.7zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/></svg>Opciones</b><span>Estilo, reglas, estadísticas e idioma</span></button></div>
  </nav></div>
  <div><div class="board frame">${boardSVG(demo,demo.pos,{big:true})}</div><p class="democap">Un caso resuelto: hay una sola persona en cada fila (1–6) y en cada columna (A–F). El asesino es quien está a solas con el cadáver en su habitación.</p></div></div>`;
  bindDetChip();

  homeExtras();
  const bc=$('#bCont');if(bc){bc.onclick=resume;$('#bDisc').onclick=()=>confirmBox('¿Descartar el caso?','Se perderá el progreso de este caso y no se puede deshacer.','Descartar','Cancelar',()=>{clearSave();start()})}
}
/* ---------- ventanas del menú de inicio ---------- */
const MECHS=[['weapon','Arma del crimen','Hay que situar también el arma, junto al asesino'],['liar','Un mentiroso','Una de las declaraciones es falsa'],['reloj','Contrarreloj','Cada cierto tiempo el asesino vuelve a matar'],['wit','Testigo ocular','Alguien que no es sospechoso vio cosas desde su sitio'],['ev','Pistas físicas','Indicios en el plano que delatan a un sospechoso por su aspecto'],['alibi','Coartadas','Sospechosos que se dan coartada unos a otros'],['hora','Una hora antes','Dónde estaban a las 22:00; desde entonces solo pudieron pasar a una sala contigua']];
const tgH=(k,l,d,lock,set)=>{const M=set?modsN():mods(),on=lock||M[k];return`<button class="tg${on?' on':''}${lock?' lock':''}" data-mod="${k}"${set?' data-set="n"':''} aria-pressed="${!!on}"${lock?' disabled':''}><b>${l}</b><span>${d}</span></button>`};
let sheetStack=[];
function sheet(title,body,back){$('#mbox').innerHTML=`<div class="shh">${back?`<button class="btn sm" data-back aria-label="${t('backAria')}">${t('back')}</button>`:''}<h2>${title}</h2><button class="btn sm x" data-close aria-label="${t('closeAria')}">✕</button></div>${body}`;$('#modal').classList.add('open','sheet');$('#mbox').scrollTop=0}
function closeSheet(){const m=$('#modal');if(m&&m.classList.contains('sheet')){m.classList.remove('open','sheet')}sheetStack=[]}
function go(view,arg,push=true){if(push)sheetStack.push([view,arg]);const back=sheetStack.length>1;
  if(view==='new')sheet('Nuevo caso',`<h3 class="sec">${TUT_TXT.menuSec}</h3><div class="menu"><button class="hm" data-tut><b>${TUT_TXT.menuBtn}</b><span>${TUT_TXT.menuSub}</span></button></div><h3 class="sec">Normal</h3><div class="menu">${['facil','medio','dificil'].map(k=>{const c=CFG[k];return`<button class="hm" data-go="lv" data-arg="${k}"><b>${c.label} ›</b><span>${c.N}×${c.N} · ${c.N-1} sospechosos · ${c.K} habitaciones${c.given?' · cadáver a la vista':' · hay que localizar el cadáver'}</span></button>`}).join('')}
    ${tgH('relax','Modo relajado','Sin cronómetro ni prisas (no se aplica al caso del día ni a la contrarreloj)')}</div>
    <h3 class="sec">Historias</h3><div class="menu"><button class="hm" data-chap><b>Caso por capítulos</b><span>Tres noches en Blackwood Hall: el culpable de cada noche aparece muerto a la mañana siguiente.</span></button>
    <button class="hm" data-go="code"><b>Introducir código ›</b><span>Abre un expediente concreto, como HOM-ME-1947-00014, con su estilo.</span></button>
    <button class="hm" data-go="comunidad"><b>Casos de la comunidad ›</b><span>Casos creados y publicados por otros detectives, con su valoración.</span></button>
    <button class="hm" data-go="creador"><b>Creador de casos ›</b><span>Dibuja el plano, elige a los sospechosos y deja que el juego escriba las declaraciones.</span></button>
    <button class="hm" data-go="special"><b>Especial ›</b><span>Escenarios de grandes novelas de misterio, 11×11, con mecánicas a elegir.</span></button></div>`,back);
  else if(view==='special')sheet('Especial',`<p>Elige un autor o deja que el azar decida el escenario.</p><div class="menu">${AUTHORS.map(([a,ks])=>`<button class="hm" data-go="author" data-arg="${esc(a)}"><b>${esc(a)} ›</b><span>${ks.map(k=>esc(SCEN[k].title)).join(' · ')}</span></button>`).join('')}
    <button class="hm az" data-go="scen" data-arg="azar"><b>Escenario al azar ›</b><span>Cualquiera de los ${AUTHORS.reduce((a,x)=>a+x[1].length,0)} escenarios</span></button></div>`,back);
  else if(view==='author'){const ks=(AUTHORS.find(x=>x[0]===arg)||[,[]])[1];sheet(esc(arg),`<div class="menu">${ks.map(k=>`<button class="hm${SCEN[k].reloj?' rl':''}" data-go="scen" data-arg="${k}"><b>${esc(SCEN[k].title)} ›</b><span>${SCEN[k].reloj?'Contrarreloj obligatoria · ':''}${esc(cap(SCEN[k].short||''))}</span></button>`).join('')}</div>`,back)}
  else if(view==='scen'){const sc=arg==='azar'?null:SCEN[arg];
    sheet(sc?esc(sc.title):'Escenario al azar',`${sc?`<p class="note">${esc(sc.author||'')}</p>`:'<p class="note">El escenario se sortea al empezar.</p>'}<h3 class="sec">Mecánicas</h3><div class="menu">${MECHS.map(([k,l,d])=>tgH(k,l,d,k==='reloj'&&sc&&sc.reloj)).join('')}${tgH('relax','Modo relajado','Sin cronómetro (no se aplica a la contrarreloj)')}</div>
    <div class="tools"><button class="btn pri big" data-start="${arg}">Comenzar ▶</button></div>`,back)}
  else if(view==='code')sheet('Expediente',`<p>Cada caso tiene un código de expediente: <b>mecánicas</b> (HOM si no hay ninguna) · <b>nivel</b> · <b>año</b>, que marca el estilo · <b>semilla</b>. Los casos de la comunidad tienen un código como <b>COM-7F3K</b>.</p>
    <input id="codeIn" class="codein" placeholder="HOM-ME-1947-00014" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="24"><p class="cerr" id="codeErr" role="alert"></p>
    <div class="tools"><button class="btn pri big" data-code>Abrir expediente ▶</button></div>`,back);
  else if(view==='lv'){const c=CFG[arg],M=modsN();
    sheet(c.label,`<p class="note">${c.N}×${c.N} · ${c.N-1} sospechosos · ${c.K} habitaciones${c.given?' · cadáver a la vista':' · hay que localizar el cadáver'}</p><h3 class="sec">Mecánicas <small>(opcionales)</small></h3><div class="menu">${MECHS.filter(([k])=>LV_MECH[arg].includes(k)).map(([k,l,d])=>tgH(k,l,d,false,'n')).join('')}${tgH('relax','Modo relajado','Sin cronómetro ni prisas (no se aplica a la contrarreloj)')}</div>
    <div class="tools"><button class="btn pri big" data-lv="${arg}">Comenzar ▶</button></div>`,back)}
  else if(view==='daily'){const st=loadStats(),di=dailyInfo(),done=st.daily[di.key];
    sheet('Caso del día',`<div class="lv daily"><small>El mismo para todos</small><b>${di.label}</b><span>${esc(di.what)}</span>${done?`<p class="done">Resuelto en ${clock(done.t)}${done.h?` con ${done.h} pista${done.h>1?'s':''}`:' sin pistas'}.</p>`:''}<div class="tools"><button class="btn pri" data-daily>${done?'Volver a jugar':'Jugar el caso de hoy'}</button><button class="btn" data-rank>Ranking</button></div><p class="note">Cada día, un lugar y un estilo distintos: bosque, aldea, ciudad, puerto, cementerio o feria, casi siempre con uno de los estilos que solo aparecen aquí. Se resuelve en 5–10 minutos. Los viernes hay testigo, los sábados pistas físicas y los domingos arma del crimen.</p></div>`,back)}
  else if(view==='opts'){const st=loadStats(),n=st.solved.length,lg=LANGS.find(x=>x[0]===langNow())||LANGS[0];
    sheet(t('opts.title'),`<div class="menu">
    <button class="hm" data-go="style"><b>${t('opts.style')} ›</b><span>${esc((THEMES_UI.find(x=>x[0]===store.get(THEME_K,'clasico'))||THEMES_UI[0])[1])}</span></button>
    <button class="hm" data-go="rules"><b>${t('opts.rules')} ›</b><span>${t('opts.rulesSub')}</span></button>
    <button class="hm" data-go="stats"><b>${t('opts.stats')} ›</b><span>${n?t('opts.statsN',n):t('opts.stats0')}</span></button>
    <button class="hm" data-go="lang"><b>${t('opts.lang')} ›</b><span>${lg[1]}</span></button>
    <button class="hm rpb" data-go="report"><b>${REP_TXT.optBtn} ›</b><span>${REP_TXT.optSub}</span></button></div>`,back)}
  else if(view==='report')repSheet(back);
  else if(view==='lang')sheet(t('lang.title'),`<div class="menu">${LANGS.map(([k,n,ok])=>{const on=langNow()===k,P=I18N.ui[k]||{};return`<button class="hm lg${on?' on':''}" data-lang="${k}" lang="${k}" aria-pressed="${on}"><b>${n}${on?' ✓':''}</b><span>${P['lang.self']}${ok?'':`<small class="lgwip">${P['lang.wip']}</small>`}</span></button>`}).join('')}</div><p class="note">${t('lang.note')}</p>`,back);
  else if(view==='style')sheet('Estilo del juego',`<div class="stg">${THEMES_UI.map(([k,n,d,c])=>`<button data-theme="${k}" class="${window.MTHEME===k?'on':''}" aria-pressed="${window.MTHEME===k}"><span class="sw">${c.map(x=>`<i style="background:${x}"></i>`).join('')}</span><b>${n}</b><span>${d}</span></button>`).join('')}</div>`,back);
  else if(view==='rules')sheet('Cómo se juega',`<div class="tools"><button class="btn pri" data-tut>${TUT_TXT.rulesBtn}</button></div><div class="story">${rulesHTML()}<p>Las mecánicas especiales (arma, mentiroso, contrarreloj, testigo, pistas físicas, coartadas y «una hora antes») se explican al empezar cada caso que las incluya.</p></div>
    <h3 class="sec">Controles en el plano</h3><div class="story"><ul>
    <li><b>Empezar:</b> al abrir un caso el reloj está parado y las declaraciones, ocultas. Lee la historia con calma y pulsa «Empezar la investigación». Si sales antes, el caso sigue sin empezar al volver.</li>
    <li><b>Tocar una casilla</b> abre su menú: colocar a un sospechoso (o el arma), añadir notas con las iniciales de quien podría estar allí, o marcarla como vacía con una X.</li>
    <li><b>Tocar un peón o el cadáver</b> permite quitarlo, cambiarlo por otra persona o <b>descartar su fila y su columna</b>: pone una X en todas las casillas libres y tacha sus declaraciones (en el cadáver, las pistas sobre su posición). Si ya las habías descartado, la opción pasa a <b>desmarcar su fila y columna</b>.</li>
    <li><b>Tocar una declaración</b> la tacha o la destacha, para llevar la cuenta de las que ya has usado.</li>
    <li><b>Ocultar marcas</b> (encima del plano) muestra el mapa limpio, solo con los peones; vuelve a pulsarlo para ver las X y las notas. También funciona con el caso ya resuelto.</li>
    <li><b>Deshacer</b> revierte el último cambio. <b>Comprobar</b>, con todos colocados, te dice cuántas piezas están mal sin decir cuáles; si el plano es correcto, pasas a la acusación.</li>
    <li><b>Pista:</b> elige entre una declaración nueva (siempre verdadera) o una deducción del detective, que señala a alguien mal colocado o una casilla vacía. Cada pista suma un minuto en el ranking.</li>
    <li>En los planos grandes, <b>pellizca con dos dedos</b> para ampliar y arrastra para moverte; «Ver plano entero» lo devuelve a su tamaño.</li>
    <li>Cuando hayas colocado a todos, señala al asesino. Al cerrar el caso, toca fuera de la ventana para volver al mapa y usa «Ver el cierre del caso» para abrirla de nuevo.</li></ul></div>
    <h3 class="sec">Casos, códigos y cuaderno</h3><div class="story"><ul>
    <li><b>Guardado automático:</b> puedes salir cuando quieras; el caso sin terminar aparece al principio de la portada para continuarlo.</li>
    <li><b>Caso del día:</b> el mismo para todo el mundo, con su propio entorno y estilo cada día. Solo cuenta para el ranking el primer intento.</li>
    <li><b>Nuevo caso:</b> al elegir la dificultad puedes activar mecánicas opcionales. El <b>modo relajado</b> quita el cronómetro.</li>
    <li><b>Código de expediente</b> (como HOM-ME-1947-04242): aparece en la cabecera del caso y al cerrarlo; tócalo para copiarlo. Con «Introducir código» se abre exactamente ese caso, con el estilo que marca su año.</li>
    <li><b>Comunidad:</b> casos creados por otros jugadores con el creador de casos. Cada uno tiene un código como COM-7F3K para compartirlo; al resolverlo puedes valorarlo con estrellas.</li>
    <li><b>Cuaderno:</b> guarda todos tus casos, resueltos o abiertos, con su código para volver a jugarlos. La <b>estrella</b> los marca como favoritos${cloudFavs?'; se guardan en la nube y el «código de recuperación» te permite recuperarlos en otro dispositivo':''}.</li>
    <li><b>Estilo:</b> cambia el aspecto de todo el juego; el tuyo se mantiene aunque el caso del día use otro.</li></ul></div>`,back);
  else if(view==='stats'){closeSheet();statsScreen()}
  else if(view==='creador'){closeSheet();creadorHome()}
  else if(view==='comunidad'){closeSheet();comHome()}
  else if(view==='book'){closeSheet();notebookScreen()}}
$('#app').addEventListener('click',e=>{if(e.target.closest('[data-tut]')){tutStart();return}const g=e.target.closest('[data-go]');if(g&&g.closest('.hmenu')){sheetStack=[];go(g.dataset.go,g.dataset.arg)}});
$('#mbox').addEventListener('click',e=>{
  if(!$('#modal').classList.contains('sheet'))return;
  if(e.target.closest('[data-close]')){closeSheet();return}
  if(e.target.closest('[data-back]')){sheetStack.pop();const[v,a]=sheetStack[sheetStack.length-1];go(v,a,false);return}
  const g=e.target.closest('[data-go]');if(g){go(g.dataset.go,g.dataset.arg);return}
  const t=e.target.closest('[data-mod]');if(t&&!t.disabled){const ns=t.dataset.set==='n',M=ns?modsN():mods();M[t.dataset.mod]=!M[t.dataset.mod];store.set(ns?MODS_N:MODS_K,M);t.classList.toggle('on',M[t.dataset.mod]);t.setAttribute('aria-pressed',M[t.dataset.mod]);return}
  const th=e.target.closest('[data-theme]');if(th){const stk=sheetStack.slice();applyTheme(th.dataset.theme);start();sheetStack=stk.length?stk:[['style']];go('style',undefined,false);return}
  const lg=e.target.closest('[data-lang]');if(lg&&!lg.disabled){const stk=sheetStack.slice(0,-1);langSet(lg.dataset.lang);start();sheetStack=stk.length?stk:[['opts']];const[v,a]=sheetStack[sheetStack.length-1];go(v,a,false);return}
  const M=mods(),lv=e.target.closest('[data-lv]');if(lv){const k=lv.dataset.lv,MN=modsN(),o={relax:M.relax};LV_MECH[k].forEach(m=>{if(MN[m])o[m]=true});closeSheet();guardNew(()=>newGame(k,undefined,o));return}
  if(e.target.closest('[data-code]')){if(/^\s*com/i.test($('#codeIn').value)){const v=comNorm($('#codeIn').value);if(!COM_RE.test(v)){$('#codeErr').textContent='Los casos de la comunidad tienen un código como COM-7F3K.';return}closeSheet();comOpen(v);return}const r=parseCode($('#codeIn').value);if(r.err){$('#codeErr').textContent=r.err;return}
    closeSheet();guardNew(()=>{applyTheme(r.theme,false);newGame(r.diff,r.sc,{...r.opts,seed:r.seed,code:r.code,relax:M.relax})});return}
  if(e.target.closest('[data-tut]')){closeSheet();tutStart();return}
  if(e.target.closest('[data-chap]')){closeSheet();guardNew(()=>newGame('medio','blackwood',{chap:true,relax:M.relax}));return}
  const s=e.target.closest('[data-start]');if(s){closeSheet();guardNew(()=>newGame('agatha',s.dataset.start,{weapon:M.weapon,liar:M.liar,reloj:M.reloj,relax:M.relax,wit:M.wit,ev:M.ev,alibi:M.alibi,hora:M.hora}));return}
  if(e.target.closest('[data-daily]')){const di=dailyInfo();closeSheet();guardNew(()=>{applyTheme(di.theme,false);newGame(di.diff,di.scen,di.opts,di)});return}
  if(e.target.closest('[data-rank]')){closeSheet();rankingScreen('day');return}});
$('#mbox').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='codeIn'){e.preventDefault();const b=$('#mbox [data-code]');if(b)b.click()}});
$('#modal').addEventListener('click',e=>{if(e.target.id!=='modal')return;const m=$('#modal');if(m.classList.contains('sheet')){closeSheet();return}
  if(S&&S.done&&$('#mbox #mAgain, #mbox #mNext')){m.classList.remove('open');let b=$('#bWin');if(!b){b=document.createElement('button');b.id='bWin';b.className='btn pri bwin';b.textContent='Ver el cierre del caso';const st=$('#status');if(st)st.before(b);else $('#app').append(b);b.onclick=()=>{$('#modal').classList.add('open');b.remove()}}}});

/* ---------- generación en segundo plano ---------- */
let wState=0;
function getWorker(){
  if(wState<0)return Promise.resolve(null);if(wState>0)return Promise.resolve(worker);
  return new Promise(res=>{try{const src=document.getElementById('eng').textContent+`;onmessage=e=>{if(e.data==='ping'){postMessage('pong');return}const G=generate(...e.data);G.clues.concat(G.reserve).forEach(c=>delete c._ok);delete G.free;postMessage(G)}`;
      worker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
      const t=setTimeout(()=>{wState=-1;res(null)},1500);
      worker.onmessage=e=>{if(e.data==='pong'){clearTimeout(t);wState=1;res(worker)}};worker.onerror=()=>{clearTimeout(t);wState=-1;res(null)};worker.postMessage('ping')}
    catch(err){wState=-1;res(null)}});
}
async function genAsync(args){
  const w=await getWorker();
  if(!w)return new Promise(res=>setTimeout(()=>res(generate(...args)),40));
  return new Promise(res=>{w.onmessage=e=>res(e.data);w.onerror=()=>{wState=-1;res(generate(...args))};w.postMessage(args)});
}
/* ---------- código de expediente: MECÁNICAS-NIVEL-AÑO-SEMILLA ---------- */
const MECH_CODE=[['weapon','A'],['liar','M'],['reloj','R'],['wit','T'],['ev','P'],['alibi','C'],['hora','H']];
const LV_CODE={bosque:'BO',aldea:'AL',ciudad:'CI',puerto:'PU',cementerio:'CE',feria:'FE',facil:'FA',medio:'ME',dificil:'DI',tren:'OE',barco:'NI',mansion:'RA',avion:'NU',isla:'MS',vicaria:'VI',bridge:'CM',ninguno:'NQ',baskerville:'SB',pelirrojos:'LP',cuarto:'CA',morgue:'RM',opera:'FO',rosa:'NR',abadia:'AC'};
const CODE_YEARS={grabado:[1750,1799],gotico:[1800,1849],western:[1850,1886],acuarela:[2000,2039],plano:[2040,2076],clasico:[1887,1939],noir:[1940,1959],cozy:[1960,1979],retro:[1980,1989],pixel:[1990,1999],cyber:[2077,2099]};
function caseCode(g,th){if(!g||g.chapter)return'';const lv=g.scen?LV_CODE[g.scen]:LV_CODE[g.diff];if(!lv)return'';
  const m=MECH_CODE.filter(([k])=>g.opts&&g.opts[k]).map(x=>x[1]).join('')||'HOM',[a,b]=CODE_YEARS[th]||CODE_YEARS.clasico;
  return`${m}-${lv}${g.opts&&g.opts.v>=2?g.opts.v:''}${g.opts&&g.opts.dani?'D':''}${g.opts&&g.opts.lucia?'L':''}${g.opts&&g.opts.amor?'A':''}-${a+(g.seed*7)%(b-a+1)}-${String(g.seed).padStart(5,'0')}`}
function parseCode(str){if(/^\s*daniel\s*$/i.test(String(str||'')))str=EE_CODE;else if(/^\s*luc[ií]a\s*$/i.test(String(str||'')))str=EE_CODE_L;const p=String(str||'').toUpperCase().replace(/\s+/g,'').replace(/[–—_.\/]/g,'-').split('-').filter(Boolean);
  if(p.length!==4)return{err:'El código tiene cuatro partes separadas por guiones, como HOM-ME-1947-00014.'};
  const[m,lv0,ys,ss]=p,vm=lv0.match(/^([A-Z]{2})([23]?)(D?)(L?)(A?)$/),vv=vm&&vm[2]?+vm[2]:1,dani=!!(vm&&vm[3]),lucia=!!(vm&&vm[4]),amor=!!(vm&&vm[5]),lv=vm?vm[1]:lv0,key=Object.keys(LV_CODE).find(k=>LV_CODE[k]===lv);if(!key)return{err:`No conozco el nivel «${lv}».`};
  const opts={};if(m!=='HOM'){for(const ch of m){const x=MECH_CODE.find(y=>y[1]===ch);if(!x||opts[x[0]])return{err:`Las mecánicas «${m}» no son válidas.`};opts[x[0]]=true}}
  const normal=!!CFG[key];if(normal){const bad=Object.keys(opts).find(k=>!LV_MECH[key].includes(k));if(bad)return{err:`Ese nivel no admite la mecánica «${MECH_CODE.find(y=>y[0]===bad)[1]}».`}}
  else if(SCEN[key].reloj)opts.reloj=true;
  const out=!normal&&SCEN[key].out;
  const y=+ys,th=Object.keys(CODE_YEARS).find(t=>y>=CODE_YEARS[t][0]&&y<=CODE_YEARS[t][1]);if(!/^\d{4}$/.test(ys)||!th)return{err:`El año ${ys} no corresponde a ningún estilo.`};
  const seed=+ss;if(!/^\d{1,5}$/.test(ss)||seed<1)return{err:'La semilla son cinco cifras, de 00001 a 99999.'};
  return{diff:normal?key:out?'diario':'agatha',sc:normal?undefined:key,opts:{...opts,...(vv>=2?{v:vv}:{}),...(dani?{dani:true}:{}),...(lucia?{lucia:true}:{}),...(amor?{amor:true}:{})},seed,theme:th,code:`${m}-${lv0}-${ys}-${String(seed).padStart(5,'0')}`}}
async function newGame(diff,sc,opts={},daily=null){
  if(sc==='azar'){const ks=Object.keys(SCEN).filter(k=>!SCEN[k].out);sc=ks[Math.floor(Math.random()*ks.length)]}
  
  $('#app').innerHTML=`<p class="loading">Abriendo el expediente${sc?' de «'+SCEN[sc].title+'»':''}…</p>`;
  const seed=daily?daily.seed:opts.seed||1+Math.floor(Math.random()*99999);if(!daily&&!opts.seed&&!opts.layout&&!opts.chap&&!opts.chapter)opts={...opts,v:genV()};
  G=await genAsync([diff,seed,sc||undefined,{weapon:!!opts.weapon,liar:!!opts.liar,wit:!!opts.wit,ev:!!opts.ev,alibi:!!opts.alibi,hora:!!opts.hora,...(opts.v>=2?{v:opts.v}:{}),...(opts.dani?{dani:true}:{}),...(opts.lucia?{lucia:true}:{}),...(opts.layout?{layout:opts.layout,people:opts.people,victim:opts.victim,doors:opts.doors,obj:opts.obj}:{}),...(opts.chap?{extras:4}:{})}]);G.daily=daily;eeTint(G.people);
  {const rel=!!(opts.reloj||(sc&&SCEN[sc]&&SCEN[sc].reloj));G.opts={...G.opts,reloj:rel,relax:!rel&&!daily&&!!opts.relax,...(opts.amor?{amor:true}:{})};delete G.opts.layout;delete G.opts.people;if(rel)setupReloj()}
  if(opts.chap||opts.chapter){G.chapter={...(opts.chapter||{k:1,n:3,ts:[],hs:[],nights:[],culprits:[],reserve:G.extras||[],newcomers:[]}),layout:{mask:G.mask,room:G.room,rooms:G.rooms,ov:G.ov},doors:G.doors};
    delete G.opts.obj;delete G.opts.extras;delete G.extras;const ex=[2,1,0][G.chapter.k-1]||0;if(ex&&G.reserve)G.clues.push(...G.reserve.splice(0,ex))}
  {const own=store.get(THEME_K,'clasico');G.theme=window.MTHEME;G.forceTheme=window.MTHEME!==own?window.MTHEME:null;G.code=opts.code||caseCode(G,G.theme)}
  bookOpen();
  const n=G.N+(G.weapon?1:0);
  S={place:Array(n).fill(-1),marks:new Set(),notes:new Map(),struck:new Set(),hist:[],cell:-1,hints:0,dd:0,wrong:0,t0:Date.now(),done:false,flag:-1,dead:[],paused:true};
  if(CFG[diff].given)S.place[0]=G.pos[0];
  if(!G.chapter||G.chapter.k===1){const st=loadStats(),k=lvKey(G);st.started[k]=(st.started[k]||0)+1;saveStats(st)}
  layout();clearInterval(window.__mt);window.__mt=setInterval(tick,1000);
}

/* ---------- contrarreloj: el asesino vuelve a matar ---------- */
const KILL_PEN=k=>10+5*k; // la 1.ª muerte resta 10, la 2.ª 15, la 3.ª 20…
const relojPts=()=>Math.max(0,100-(S.dead||[]).reduce((a,_,k)=>a+KILL_PEN(k),0));
function setupReloj(){
  let inn=range(G.N).filter(p=>p>0&&p!==G.murderer);let a=G.seed>>>0;const r=()=>{a=(a*1103515245+12345)>>>0;return a/4294967296};
  for(let i=inn.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[inn[i],inn[j]]=[inn[j],inn[i]]}
  const sp=c=>c.t==='wit'||c.t==='ev'||c.t==='was'||c.alibi||c.t==='given';
  const base=G.clues.filter(c=>!c.lie),setFor=D=>base.filter(c=>sp(c)||!D.includes(c.p)).concat(D.map(p=>({t:'given',p,cell:G.pos[p]})));
  const ord=[],kd=[];let pool=inn.slice();
  while(pool.length){if(pool.length===1){ord.push(pool[0]);break}
    const D=ord.filter(p=>!kd.includes(p));let ok=-1;
    for(let j=0;j<pool.length;j++){try{if(unique(G,setFor(D.concat([pool[j]])),30000)){ok=j;break}}catch(e){}}
    if(ok<0){ok=0;kd.push(pool[0])}ord.push(pool[ok]);pool.splice(ok,1)}
  inn=ord;G.kd=kd;
  const SCx=G.scen&&SCEN[G.scen];G.kill=inn;G.kiv=SCx&&SCx.kiv||Math.round(10*G.N+30);G.night=SCx&&SCx.night||0}
function applyDead(){(S.dead||[]).forEach(p=>{const c=G.pos[p];S.place.forEach((x,q)=>{if(x===c&&q!==p)S.place[q]=-1});S.place[p]=c;S.marks.delete(c);S.notes.delete(c)})}
function killNext(){
  const p=G.kill[S.dead.length],k=S.dead.length;S.dead.push(p);
  if(S.cell===G.pos[p])closePop();applyDead();
  const pp=G.people[p],R=G.room[G.pos[p]];
  draw();
  if(S.dead.length>=G.kill.length){lostReloj();return}
  say(`☠ ${pp.name} ha aparecido ${pp.g==='f'?'muerta':'muerto'} en ${roomTxt(R)}. −${KILL_PEN(k)} puntos.`,true);
  const c=$('#crono');if(c){c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')}}
function cronoHTML(s){const kiv=G.kiv,left=kiv-(s%kiv),alive=G.kill.length-S.dead.length+1,nt=G.night&&left<=G.night;
  return`<div class="cr1"><span class="crt">${nt?'Ha caído la noche… alguien morirá en':G.night?'Anochecerá en':'Próxima víctima en'} <b>${clock(nt||!G.night?left:left-G.night)}</b></span><span class="crp"><b>${relojPts()}</b> puntos</span></div>
  <div class="crbar"><i style="width:${Math.round((1-left/kiv)*100)}%"></i></div>
  <div class="cr2">Sospechosos con vida: ${alive} de ${G.kill.length+1}${S.dead.length?` · víctimas del asesino: ${S.dead.length}`:''}</div>`}
function relojTick(s){if(!G.opts.reloj||S.done)return;
  const due=Math.min(G.kill.length,Math.floor(s/G.kiv)),before=S.dead.length;while(!S.done&&S.dead.length<due)killNext();
  if(G.night){const bz=$('.bz'),nt=(G.kiv-(s%G.kiv))<=G.night;if(bz){bz.classList.toggle('night',nt&&!S.done);if(S.dead.length>before){bz.classList.remove('dawn');void bz.offsetWidth;bz.classList.add('dawn')}}const c=$('#crono');if(c)c.classList.toggle('nt',nt)}
  const c=$('#crono');if(c&&!S.done)c.innerHTML=cronoHTML(s)}
function lostReloj(){
  S.done=true;clearSave();clearInterval(window.__mt);
  // la prueba del creador no cuenta en el cuaderno ni en las estadísticas
  if(!G.test){bookMark('lost');const st=loadStats(),k=lvKey(G);st.lost=st.lost||{};st.lost[k]=(st.lost[k]||0)+1;saveStats(st);
  try{onSolved({nivel:k,codigo:G.code||'',dificultad:G.diff,escenario:G.scen||'',semilla:G.seed,t:Math.floor((Date.now()-S.t0)/1000),resultado:'perdido',muertes:S.dead.length,mecanicas:Object.keys(G.opts||{}).filter(x=>G.opts[x]).join(',')})}catch(e){}}
  const m=G.murderer;
  $('#mbox').innerHTML=`<h2>El asesino ha escapado</h2><div style="width:130px;margin:12px auto">${polaroid(G.people[m],1)}</div><p>No quedó nadie más a quien interrogar. Al amanecer, cuando por fin llegó ayuda, <b>${esc(G.people[m].name)}</b> ya había desaparecido. Era quien estaba a solas con ${esc(G.victim)} en ${esc(roomTxt(G.room[G.pos[0]]))}.</p>
  <div class="tools"><button class="btn pri" id="mAgain">${G.test||G.com?'Jugarlo otra vez':'Intentarlo con otro caso'}</button><button class="btn" id="mMenu">${G.test?'Volver al editor':G.com?'Casos de la comunidad':'Volver al inicio'}</button></div>`;
  $('#modal').classList.add('open');
  $('#mAgain').onclick=()=>{$('#modal').classList.remove('open');if(G.test)edPlay();else if(G.com)comOpen0(G.com);else newGame(G.diff,G.scen,G.opts)};
  $('#mMenu').onclick=()=>{$('#modal').classList.remove('open');if(G.test)edBack();else if(G.com)comHome();else start()}}
function startPlay(){if(!S||!S.paused)return;S.paused=false;S.t0=Date.now();const pb=$('#playbox');if(pb)pb.remove();say('');draw();tick();clearInterval(window.__mt);window.__mt=setInterval(tick,1000)}
function tick(){if(!S||S.done||S.paused)return;const s=Math.floor((Date.now()-S.t0)/1000),e=$('#time');if(e&&!G.opts.relax)e.textContent=clock(s);relojTick(s);if(!S.done&&s%5===0)saveGame()}
const isFixed=p=>(p===0&&CFG[G.diff].given)||!!(S&&S.dead&&S.dead.includes(p));
function outStory(dead){const sc=SCEN[G.scen],h=k=>(Math.imul(G.seed+k*7919,2654435761)>>>0)%1e6,ppl=G.people.slice(1).map(p=>p.job?`${p.low}, ${p.job}`:p.low);
  const list=ppl.slice(0,-1).join('; ')+' '+yE(ppl[ppl.length-1])+' '+ppl[ppl.length-1];
  const I=amorOn(G)?AMOR.intro:sc.intro,C=amorOn(G)?AMOR.close:sc.close;
  return`${I[h(1)%I.length]} encontraron ${dead}. ${C[h(2)%C.length]}. ${cap(sc.en)} estaban ${list}. Sitúa a cada cual en el mapa y descubre quién ${G.vg==='f'?'la':'lo'} mató.`}
function listNames(){const n=G.people.slice(1).map(p=>p.low);return n.slice(0,-1).join(', ')+' '+yE(n[n.length-1])+' '+n[n.length-1]}
function layout(){
  
  const cfg=CFG[G.diff],present=[...new Set(G.obj.filter(o=>o&&o!=='testigo'))],sc=G.scen?SCEN[G.scen]:null;
  const leg=f=>present.filter(f).map(o=>`<span><svg viewBox="0 0 60 60">${OB[o][4]}</svg>${OB[o][0]}</span>`).join('');
  const dead=(G.vg==='f'?'muerta ':'muerto ')+(/^(el|la) /.test(G.victim)?G.victim.replace(/^el /,'al ').replace(/^la /,'a la '):'a '+G.victim);
  const CH=G.chapter,ord=['Primera','Segunda','Tercera','Cuarta'];
  const story=CH&&CH.k>1?`${ord[CH.k-1]} noche. ${CH.k===2?'La tormenta no amaina y el puente sigue cortado.':'Es la última noche antes de que baje el río; mañana llegará la policía.'} Al amanecer, la puerta del cuarto donde habían encerrado a ${CH.prev} estaba entornada. Han encontrado ${dead}. Alguien temía lo que ${CH.prevG==='f'?'ella':'él'} pudiera contar. Por la tarde había llegado ${CH.newcomer}, empapad${CH.newG==='f'?'a':'o'} y sin saber nada. En la casa estaban ${listNames()}.`
    :CH?`Una tormenta ha cortado el único puente de Blackwood Hall y nadie podrá entrar ni salir en tres días. Esta noche, en plena cena, han encontrado ${dead}. En la casa estaban ${listNames()}. Algo te dice que no será el último crimen.`
    :sc&&sc.custom?sc.story(dead,listNames()):sc&&sc.out?outStory(dead):sc?sc.story(dead,listNames()):`Han encontrado ${dead}. En la casa estaban ${listNames()}. Sitúa a cada uno en el plano a partir de las declaraciones y descubre quién ${G.vg==='f'?'la':'lo'} mató.`;
  const badges=[G.daily?'Caso del día':'',G.weapon?`Arma: ${G.weapon.name}`:'',G.opts.liar?'Hay una declaración falsa':'',G.opts.reloj?'Contrarreloj':'',G.witness?'Testigo ocular':'',G.evidence?'Pistas físicas':'',G.opts.alibi?'Coartadas':'',G.opts.hora?'Una hora antes':'',G.chapter?`Capítulo ${G.chapter.k} de ${G.chapter.n}`:'',G.opts.relax&&!G.tut?'Modo relajado':'',G.tut?TUT_TXT.badge:''].filter(Boolean);
  const num=G.code?`<button class="ccode" id="bCode" title="Copiar el código">Exp. ${G.code}</button>`:'';
  $('#app').innerHTML=`<div class="top"><div><h1>${G.chapter?`Noche ${G.chapter.k} de ${G.chapter.n}`:G.daily&&sc?'Caso del día: '+sc.short:sc?sc.title:G.daily?'Caso del día':'Caso '+cfg.label.toLowerCase()}</h1><div class="case">${G.chapter?sc.title:sc&&sc.author?sc.author+(num?' · ':''):''}${G.chapter?'':G.daily?G.daily.label+' · '+num:num}${G.opts.relax?' · sin cronómetro':' · <span id="time">0:00</span>'}</div></div><button class="btn" id="bNew">Salir</button></div>
  <div class="story">${CH&&CH.k>1?recapHTML():''}<p>${esc(story)}</p>${CH&&CH.k>1?'<p><b>Manchas de sangre:</b> marcan dónde cayeron las víctimas de las noches anteriores. Se pueden pisar.</p>':''}${G.weapon?`<p>Falta el arma: <b>${esc(G.weapon.name)}</b>. Estaba en la sala del crimen, junto al asesino.</p>`:''}${G.opts.liar?'<p><b>Atención:</b> una de las declaraciones es falsa.</p>':''}${G.witness?`<p><b>Testigo:</b> ${esc(cap(G.witness.name))} estaba en ${cellTxt(G.witness.cell)} (la figura con el ojo). No cuenta como persona: no ocupa fila ni columna, pero nadie más pudo estar en su casilla.</p>`:''}${G.opts.hora?'<p><b>Una hora antes:</b> el crimen fue a las 23:00. Sabes dónde estaban algunos a las 22:00; en esa hora cada uno pudo quedarse en su habitación o pasar a una contigua (que comparta pared con ella).</p>':''}${G.evidence?'<p><b>Pistas físicas:</b> los indicios numerados del plano pertenecen cada uno a un único sospechoso. Descubre a quién por su retrato.</p>':''}${G.opts.reloj&&G.night?`<p><b>Día y noche:</b> en la abadía los días pasan, y cada amanecer trae un nuevo cadáver, y quien muere se lleva sus declaraciones. Cada muerte resta puntos; si mueren todos los inocentes, el asesino escapa.</p>`:''}${G.opts.reloj&&!G.night?`<p><b>Contrarreloj:</b> cada ${fmt(G.kiv)} el asesino vuelve a matar. Su cadáver aparece donde estaba y sus declaraciones se pierden con él: léelas mientras puedas. Cada muerte resta puntos. Si mueren todos los inocentes, escapa.</p>`:''}${badges.length?`<div class="badges">${badges.map(b=>`<span>${esc(b)}</span>`).join('')}</div>`:''}</div>
  ${S.paused?`<div class="playbox" id="playbox"><button class="btn pri play" id="bPlay">▶ Empezar la investigación</button><p>El reloj está parado y las declaraciones, ocultas. Lee la historia y las reglas, y estudia el plano con calma: fíjate en qué muebles se pueden pisar.</p></div>`:''}
  ${G.opts.reloj?'<div class="crono" id="crono" role="status" aria-live="polite"></div>':''}
  <div class="game"><div><button class="vclean" id="bClean" aria-pressed="false" title="Ver el mapa sin X ni notas">Ocultar marcas</button><div class="bz"><div class="board" id="board"></div><button class="zr" id="zr" hidden>Ver plano entero</button></div>
  <p class="tipb">Toca una casilla para colocar a alguien, apuntar una nota o marcarla como vacía.${G.N>8?'<span class="pinch"> Pellizca el plano con dos dedos para ampliarlo.</span>':''}</p>
  <div class="tools"><button class="btn" id="bReset" title="Quitar todos los peones, X, notas y tachones">Limpiar</button><button class="btn" id="bUndo">Deshacer</button><button class="btn" id="bHint">Pista</button><button class="btn pri" id="bCheck">Comprobar</button></div>
  <div class="status" id="status" role="status"></div>
  <details class="rules leg"><summary>Muebles: cuáles se pueden pisar</summary><div class="legend"><b>Se puede pisar</b>${leg(o=>OB[o][3])}</div><div class="legend"><b>Bloquean la casilla</b>${leg(o=>!OB[o][3])}</div></details></div>
  <div><details class="rules"><summary>Reglas</summary>${rulesHTML()}</details><h2>Personas y declaraciones</h2><div class="people" id="people"></div></div></div>`;
  {const bc=$('#bCode');if(bc)bc.onclick=()=>{const t=G.code;const ok=()=>say('Código copiado: '+t);try{navigator.clipboard.writeText(t).then(ok,()=>say('Código: '+t))}catch(e){say('Código: '+t)}}}
  $('#bNew').onclick=()=>{if(G.tut){tutQuit();return}if(G.test){clearInterval(window.__mt);S=null;edBack();return}const com=!!G.com;saveGame();clearInterval(window.__mt);S=null;if(com)comHome();else start();scrollTo(0,0)};
  $('#bClean').onclick=()=>{S.clean=!S.clean;const b=$('#bClean');b.textContent=S.clean?'Mostrar marcas':'Ocultar marcas';b.setAttribute('aria-pressed',S.clean);b.classList.toggle('on',S.clean);draw()};$('#bReset').onclick=resetBoard;$('#bUndo').onclick=undo;$('#bHint').onclick=()=>{if(S.paused){say('Pulsa «Empezar la investigación» para comenzar.',true);return}hintMenu()};$('#bCheck').onclick=()=>{if(S.paused){say('Pulsa «Empezar la investigación» para comenzar.',true);return}check()};
  const bp=$('#bPlay');if(bp)bp.onclick=startPlay;
  setupZoom();
  $('#board').onclick=e=>{const b=e.target.closest('[data-i]');if(b)tap(+b.dataset.i)};
  $('#people').onclick=e=>{if(e.target.closest('[data-play]')){startPlay();return}const li=e.target.closest('li[data-ci]');if(li){const c=G.clues[+li.dataset.ci];S.struck.has(c)?S.struck.delete(c):S.struck.add(c);li.classList.toggle('st');return}
};
  draw();
}

/* ---------- zoom con dos dedos y arrastre del plano ---------- */
let zoomBound=null;
function zoomApply(){const b=$('#board');if(!b||!S)return;const z=S.zoom||(S.zoom={s:1,x:0,y:0}),w=b.querySelector('.zw');
  const W=w?w.offsetWidth:0,H=w?w.offsetHeight:0;z.s=Math.min(4,Math.max(1,z.s));z.x=Math.min(0,Math.max(W-W*z.s,z.x));z.y=Math.min(0,Math.max(H-H*z.s,z.y));
  if(w)w.style.transform=z.s>1?`translate(${z.x}px,${z.y}px) scale(${z.s})`:'';b.style.touchAction=z.s>1?'none':'pan-y';const r=$('#zr');if(r)r.hidden=z.s<=1}
function setupZoom(){
  const b=$('#board');if(!b||zoomBound===b)return;zoomBound=b;const pts=new Map();let st=null,moved=false;
  const loc=e=>{const w=b.querySelector('.zw').getBoundingClientRect(),z=S.zoom;return{x:e.clientX-(w.left-z.x),y:e.clientY-(w.top-z.y)}};
  const begin=()=>{const z=S.zoom,a=[...pts.values()];
    if(a.length>=2){const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,mx=(a[0].x+a[1].x)/2,my=(a[0].y+a[1].y)/2;st={pinch:true,d,s:z.s,cx:(mx-z.x)/z.s,cy:(my-z.y)/z.s}}
    else if(a.length===1)st={pinch:false,px:a[0].x,py:a[0].y,x:z.x,y:z.y};else st=null};
  b.addEventListener('pointerdown',e=>{if(!S||S.done)return;pts.set(e.pointerId,loc(e));moved=false;begin()});
  b.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!st)return;pts.set(e.pointerId,loc(e));const z=S.zoom,a=[...pts.values()];
    if(st.pinch&&a.length>=2){const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),mx=(a[0].x+a[1].x)/2,my=(a[0].y+a[1].y)/2;
      z.s=Math.min(4,Math.max(1,st.s*d/st.d));z.x=mx-st.cx*z.s;z.y=my-st.cy*z.s;moved=true;zoomApply();e.preventDefault()}
    else if(!st.pinch&&z.s>1){const dx=a[0].x-st.px,dy=a[0].y-st.py;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;if(moved){z.x=st.x+dx;z.y=st.y+dy;zoomApply();e.preventDefault()}}});
  const end=e=>{pts.delete(e.pointerId);begin()};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')end(e)});
  b.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
  // ordenador: Ctrl + rueda
  b.addEventListener('wheel',e=>{if(!e.ctrlKey||!S)return;e.preventDefault();const z=S.zoom,p=loc(e),cx=(p.x-z.x)/z.s,cy=(p.y-z.y)/z.s;z.s=Math.min(4,Math.max(1,z.s*(e.deltaY<0?1.15:1/1.15)));z.x=p.x-cx*z.s;z.y=p.y-cy*z.s;zoomApply()},{passive:false});
  $('#zr').onclick=()=>{S.zoom={s:1,x:0,y:0};zoomApply()};
}
function draw(){
  const N=G.N,bad=new Set(),sl=$('#board').scrollLeft;
  for(let p=0;p<N;p++)for(let q=p+1;q<N;q++){const i=S.place[p],j=S.place[q];if(i>=0&&j>=0&&(Math.floor(i/N)===Math.floor(j/N)||i%N===j%N)){bad.add(p);bad.add(q)}}
  if(S.flag>=0)bad.add(S.flag);
  $('#board').innerHTML='<div class="zc"><div class="zw">'+boardSVG(G,S.place,{hit:true,marks:S.clean?new Set():S.marks,notes:S.clean?new Map():S.notes,bad,sel:S.cell>=0?-2:-1,cell:S.cell,minw:0,dead:S.dead})+'</div></div>';zoomApply();
  const who=p=>{const st=S.place[p]>=0?`en ${cellTxt(S.place[p])}`:'sin colocar';return st};
  const items=G.clues.map((c,ci)=>({c,ci}));
  const special=c=>c.t==='wit'||c.t==='ev'||c.t==='was'||c.alibi;
  const li=(cl)=>cl.map(({c,ci})=>`<li data-ci="${ci}" class="${S.struck.has(c)?'st':''}${c.fresh?' fr':''}">${esc(txt(c))}${c.fresh?' <i>nueva</i>':''}</li>`).join('');
  const list=p=>{if(S.paused)return'<li class="none hid">Declaración oculta hasta empezar.</li>';if(p>0&&S.dead&&S.dead.includes(p)&&p<G.people.length&&!(G.kd||[]).includes(p))return`<li class="none hid">Se llevó sus declaraciones a la tumba.</li>`;const cl=items.filter(x=>x.c.p===p&&!special(x.c));return cl.length?cl.map(({c,ci})=>`<li data-ci="${ci}" class="${S.struck.has(c)?'st':''}${c.fresh?' fr':''}">${esc(txt(c))}${c.fresh?' <i>nueva</i>':''}</li>`).join(''):'<li class="none">No hay declaraciones directas.</li>'};
  const facts=items.filter(x=>x.c.p===-1);
  let html=facts.length?`<div class="pc facts"><div class="fx">?</div><div><small>Hechos comprobados</small><ul>${list(-1)}</ul></div></div>`:'';
  if(S.paused)html=`<button class="btn pri play" data-play>▶ Empezar y ver las declaraciones</button>`+html.replace(/<ul>[\s\S]*?<\/ul>/g,'<ul><li class="none hid">Oculto hasta empezar.</li></ul>');
  const wl=S.paused?[]:items.filter(x=>x.c.t==='wit'),el=S.paused?[]:items.filter(x=>x.c.t==='ev').sort((a,b)=>a.c.n-b.c.n),al=S.paused?[]:items.filter(x=>x.c.alibi);
  if(G.witness&&wl.length)html+=`<div class="pc wit">${polaroid({name:G.witness.name,tag:'Testigo',color:'#6c7a89',bg:'#c9ccd5',av:G.witness.av},3)}<div><small>Testigo · ${cap(G.witness.name)}, desde ${cellTxt(G.witness.cell)}</small><ul>${li(wl)}</ul></div></div>`;
  if(el.length)html+=`<div class="pc evc"><div class="fx evx"><svg viewBox="0 0 60 60">${evMarker('?')}</svg></div><div><small>Pistas físicas · cada una es de un solo sospechoso: búscalo en las polaroids</small><ul>${li(el)}</ul></div></div>`;
  const hl=S.paused?[]:items.filter(x=>x.c.t==='was');if(hl.length)html+=`<div class="pc hrc"><div class="fx hr">22:00</div><div><small>Una hora antes · 22:00 (el crimen fue a las 23:00)</small><ul>${li(hl)}</ul></div></div>`;
  if(al.length)html+=`<div class="pc alc"><div class="fx">⇄</div><div><small>Coartadas</small><ul>${li(al)}</ul></div></div>`;
  html+=G.people.map((pp,p)=>{const dd=S.dead&&S.dead.includes(p),role=p===0?'Víctima':dd?(pp.g==='f'?'Asesinada':'Asesinado'):pp.g==='f'?'Sospechosa':'Sospechoso';
    return`<div class="pc${dd?' dead':''}" data-p="${p}">${polaroid(pp,p)}<div><small>${role}${pp.job?' · '+esc(pp.job.replace(/^(el|la) /,'')):''} · ${who(p)}</small>${quoteOf(p)}<ul>${list(p)}</ul></div></div>`}).join('');
  if(G.weapon)html+=`<div class="pc" data-p="${N}">${weaponCard(G)}<div><small>${esc(cap(G.weapon.name))} · ${who(N)}</small><ul>${list(N)}</ul></div></div>`;
  $('#people').innerHTML=html;
  saveGame();
}
function say(m,err){const s=$('#status');if(!s)return;s.textContent=m;s.className='status'+(err?' err':'')}
function snap(){S.hist.push({place:S.place.slice(),marks:[...S.marks],notes:[...S.notes].map(([k,v])=>[k,v.slice()]),struck:[...S.struck]});if(S.hist.length>300)S.hist.shift()}
function resetBoard(){if(S.done||S.paused)return;const any=S.place.some((c,p)=>c>=0&&!isFixed(p))||S.marks.size||S.notes.size||S.struck.size;if(!any){say('El plano ya está limpio.');return}
  snap();S.place=S.place.map((c,p)=>isFixed(p)?c:-1);S.marks=new Set();S.notes=new Map();S.struck=new Set();S.flag=-1;applyDead();closePop();say('Plano limpio. Si ha sido sin querer, pulsa Deshacer.')}
function undo(){if(S.done)return;const h=S.hist.pop();if(!h){say('No hay nada que deshacer.');return}S.place=h.place;S.marks=new Set(h.marks);S.notes=new Map(h.notes);if(h.struck)S.struck=new Set(h.struck);S.flag=-1;applyDead();say('');draw()}
/* ---------- menú de casilla ---------- */
function tap(i){
  if(S.done)return;if(S.paused){say('Pulsa «Empezar la investigación» para poder colocar a los sospechosos.',true);return}
  if(!canStand(G.obj[i])){say(`Ahí hay ${OB[G.obj[i]][1]}: nadie puede estar encima.`,true);return}
  S.cell=i;draw();cellMenu(i);
}
function closePop(){$('#pop').className='pop';$('#pop').innerHTML='';S.cell=-1;draw()}
function showPop(i,html){
  const p=$('#pop');p.innerHTML=`<div class="pbg"></div><div class="pbox" role="dialog" aria-label="Casilla ${cellTxt(i)}">${html}</div>`;p.className='pop open';
  const box=p.querySelector('.pbox'),hit=document.querySelector(`#board [data-i="${i}"]`);
  if(window.innerWidth>=640&&hit){const r=hit.getBoundingClientRect(),bw=300,bh=box.offsetHeight;
    let x=r.right+8,y=r.top;if(x+bw>window.innerWidth-8)x=r.left-bw-8;if(x<8)x=Math.max(8,r.left);y=Math.max(8,Math.min(y,window.innerHeight-bh-8));
    box.style.left=x+'px';box.style.top=y+'px';p.classList.add('anch')}
  p.querySelector('.pbg').onclick=closePop;
}
const mini=p=>p===G.N?`<span class="mi wp"><svg viewBox="0 0 60 60">${WICON[G.weapon.icon]||WICON.hoja}</svg></span>`:`<span class="mi">${avatarSVG(G.people[p])}</span>`;
const rcCells=i=>{const N=G.N,r=Math.floor(i/N),k=i%N;return G.cells.filter(j=>j!==i&&(Math.floor(j/N)===r||j%N===k)&&canStand(G.obj[j])&&S.place.indexOf(j)<0)};
const rcClues=who=>G.clues.filter(c=>c.p===who&&!c.q&&c.q!==0&&c.t!=='ev'&&(who===0||c.t!=='given')&&!isBin(c));
function cellMenu(i){
  if(S.clean){S.clean=false;const b=$('#bClean');if(b){b.textContent='Ocultar marcas';b.classList.remove('on');b.setAttribute('aria-pressed','false')}draw()}
  const who=S.place.indexOf(i),notes=S.notes.get(i)||[],R=G.room[i];
  const head=`<div class="ph"><b>${cellTxt(i)}</b><span>${esc(G.rooms[R].n[2])}${G.obj[i]?' · '+OB[G.obj[i]][0]:''}</span><button class="px" aria-label="Cerrar">✕</button></div>`;
  let opts='';
  if(who>=0&&isFixed(who))opts=`<p class="pinfo">${who===0?'Aquí está el cadáver.':`Aquí apareció ${G.people[who].g==='f'?'muerta':'muerto'} ${esc(nm(who))}.`}</p>`;
  const rcAll=who>=0&&rcCells(i).every(j=>S.marks.has(j)),rcAny=who>=0&&rcCells(i).some(j=>S.marks.has(j)),URC=`<button data-a="urc"><span class="ic">↺</span><span><b>Desmarcar su fila y columna</b><small>Quita las X de la fila ${Math.floor(i/G.N)+1} y la columna ${'ABCDEFGHIJKL'[i%G.N]}${who>0?' y destacha sus declaraciones':who===0?' y destacha las pistas sobre su posición':''}</small></span></button>`;
  if(who>=0&&isFixed(who)&&rcAny)opts+=URC;
  if(who>=0&&isFixed(who)&&!rcAll)opts+=`<button data-a="rc"><span class="ic x">✕</span><span><b>Descartar su fila y columna</b><small>Marca las casillas libres de la fila ${Math.floor(i/G.N)+1} y la columna ${'ABCDEFGHIJKL'[i%G.N]}${who===0?' y tacha las pistas sobre su posición':' y tacha sus declaraciones'}</small></span></button>`;
  else{
    if(who>=0)opts+=`<button data-a="rm">${mini(who)}<span><b>Quitar a ${esc(nm(who))}</b><small>Vuelve a la lista sin colocar</small></span></button>`;
    if(who>=0&&who<G.N&&rcAny)opts+=URC;
    if(who>=0&&who<G.N&&!rcAll)opts+=`<button data-a="rc"><span class="ic x">✕</span><span><b>Descartar su fila y columna</b><small>Marca las casillas libres de la fila ${Math.floor(i/G.N)+1} y la columna ${'ABCDEFGHIJKL'[i%G.N]}${who===0?' y tacha las pistas sobre su posición':' y tacha sus declaraciones'}</small></span></button>`;
    opts+=`<button data-a="place"><span class="ic">●</span><span><b>${who>=0?'Poner a otra persona':'Colocar'}</b><small>Elegir sospechoso${G.weapon?' o el arma':''}</small></span></button>`;
    if(who<0){opts+=`<button data-a="note"><span class="ic">✎</span><span><b>Añadir nota</b><small>${notes.length?'Ahora: '+notes.map(p=>p===G.N?'arma':(G.people[p].ini||'†')).join(', '):'Quién podría estar aquí'}</small></span></button>`;
      opts+=`<button data-a="mark"><span class="ic x">✕</span><span><b>${S.marks.has(i)?'Quitar la marca':'Marcar como vacía'}</b><small>${S.marks.has(i)?'Vuelve a estar en duda':'Aquí no hubo nadie'}</small></span></button>`;
      if(notes.length)opts+=`<button data-a="clr"><span class="ic">⌫</span><span><b>Borrar notas</b></span></button>`}}
  showPop(i,head+`<div class="pl">${opts}</div>`);
  const box=$('#pop .pbox');box.querySelector('.px').onclick=closePop;
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
    if(a==='rm'){snap();S.place[who]=-1;if(S.flag===who)S.flag=-1;closePop()}
    else if(a==='urc'){snap();let n=0;rcCells(i).forEach(j=>{if(S.marks.delete(j))n++});let m=0;rcClues(who).forEach(c=>{if(S.struck.delete(c))m++});
      closePop();say(`Desmarcadas ${n} casilla${n===1?'':'s'}${m?` y destachada${m===1?'':'s'} ${m} declaraci${m===1?'ón':'ones'}`:''} de ${nm(who)}.`)}
    else if(a==='rc'){snap();const N=G.N,r=Math.floor(i/N),k=i%N;let n=0;
      G.cells.forEach(j=>{if(j!==i&&(Math.floor(j/N)===r||j%N===k)&&canStand(G.obj[j])&&S.place.indexOf(j)<0&&!S.marks.has(j)){S.marks.add(j);n++}});
      let m=0;rcClues(who).forEach(c=>{if(!S.struck.has(c)){S.struck.add(c);m++}});
      closePop();say(`Marcadas ${n} casilla${n===1?'':'s'} y tachada${m===1?'':'s'} ${m} declaraci${m===1?'ón':'ones'} de ${nm(who)}.`)}
    else if(a==='mark'){snap();S.marks.has(i)?S.marks.delete(i):S.marks.add(i);closePop()}
    else if(a==='clr'){snap();S.notes.delete(i);closePop()}
    else pickList(i,a)});
}
function pickList(i,kind){
  const n=S.place.length,notes=S.notes.get(i)||[],ids=range(n).filter(p=>!isFixed(p)).sort((a,b)=>kind==='place'?(S.place[a]>=0)-(S.place[b]>=0):0);
  const st=p=>S.place[p]===i?'aquí':S.place[p]>=0?'en '+cellTxt(S.place[p]):'sin colocar';
  const rows=ids.map(p=>{const on=kind==='note'&&notes.includes(p);return`<button data-p="${p}" class="${on?'on':''}" ${kind==='place'&&S.place[p]===i?'disabled':''}>${mini(p)}<span><b>${esc(nm(p,true))}</b><small>${st(p)}</small></span>${kind==='note'?`<span class="ck">${on?'✓':''}</span>`:''}</button>`}).join('');
  const head=`<div class="ph"><button class="pb" aria-label="Volver">‹</button><b>${kind==='place'?'Colocar en':'Nota en'} ${cellTxt(i)}</b><button class="px" aria-label="Cerrar">✕</button></div>`;
  showPop(i,head+`<div class="pl pk">${rows}</div>${kind==='note'?'<div class="pf"><button class="btn pri" id="pOk">Listo</button></div>':''}`);
  const box=$('#pop .pbox');box.querySelector('.px').onclick=closePop;box.querySelector('.pb').onclick=()=>cellMenu(i);
  if(kind==='note'){snap();$('#pOk').onclick=closePop}
  box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=+b.dataset.p;
    if(kind==='place'){snap();const o=S.place.indexOf(i);if(o>=0)S.place[o]=-1;S.place[p]=i;S.marks.delete(i);S.notes.delete(i);if(S.flag===p)S.flag=-1;say('');closePop()}
    else{const a=S.notes.get(i)||[],k=a.indexOf(p);k>=0?a.splice(k,1):a.push(p);if(a.length)S.notes.set(i,a);else S.notes.delete(i);b.classList.toggle('on',k<0);b.querySelector('.ck').textContent=k<0?'✓':'';draw()}});
}
/* ---------- pistas ---------- */
function domains(){const N=G.N,n=N+(G.weapon?1:0),d=[];const shown=G.clues.filter(c=>!c.lie&&!isBin(c));
  for(let p=0;p<n;p++)d[p]=G.cells.filter(i=>canStand(G.obj[i])&&shown.every(c=>c.p!==p||unary(G,c,i)));return d}
function hintMenu(){
  if(S.done)return;const left=G.reserve.length;
  $('#mbox').innerHTML=`<h2>Pedir una pista</h2><div class="hm"><button id="h1" ${left?'':'disabled'}><b>Nueva declaración</b><span>${left?'Un sospechoso recuerda algo más. Siempre es verdad.':'No quedan más declaraciones.'}</span></button><button id="h2"><b>Deducción del detective</b><span>Señala a alguien mal colocado o una casilla donde no hubo nadie.</span></button></div><button class="btn" id="hC">Cancelar</button>`;
  $('#modal').classList.add('open');const close=()=>$('#modal').classList.remove('open');
  $('#hC').onclick=close;$('#h1').onclick=()=>{close();hintClue()};$('#h2').onclick=()=>{close();hintCell()};
}
function hintClue(){
  const d=domains(),N=G.N;let best=null,bs=-1;
  for(const c of G.reserve){let sc;if(isBin(c)||c.p<0)sc=.6;else{const k=d[c.p].filter(i=>unary(G,c,i)).length;sc=d[c.p].length-k}
    sc+=Math.random()*.3;if(c.p===0&&CFG[G.diff].given)sc=-1;if(sc>bs){bs=sc;best=c}}
  if(!best){say('No quedan más declaraciones.',true);return}
  G.reserve=G.reserve.filter(c=>c!==best);best.fresh=true;G.clues.push(best);S.hints++;
  say(`Nueva declaración: ${txt(best)}`);draw();
  const el=document.querySelector('li.fr:last-of-type');
}
function hintCell(){
  const N=G.N,n=S.place.length,wrong=range(n).filter(p=>S.place[p]>=0&&S.place[p]!==G.pos[p]);S.dd++;
  if(wrong.length){const p=wrong[Math.floor(Math.random()*wrong.length)];S.flag=p;say(`${nm(p,true)} no puede estar en ${cellTxt(S.place[p])}.`,true);draw();return}
  const d=domains(),occ=new Set(G.pos);
  const free=G.cells.filter(i=>canStand(G.obj[i])&&!occ.has(i)&&!S.marks.has(i)&&S.place.indexOf(i)<0);
  if(!free.length){S.dd--;say('Ya has descartado todas las casillas vacías.');return}
  const easy=free.filter(i=>d.every((dd,p)=>isFixed(p)||!dd.includes(i)));
  const pool=easy.length?easy:free,i=pool[Math.floor(Math.random()*pool.length)];
  snap();S.marks.add(i);say(`Nadie estuvo en ${cellTxt(i)}${easy.length?': no encaja con ninguna declaración':''}. La he marcado.`);draw();
}
function check(){
  if(S.done)return;const miss=S.place.filter(i=>i<0).length;if(miss){say(`Faltan ${miss} por colocar${G.weapon&&S.place[G.N]<0?' (incluida el arma)':''}.`,true);return}
  const wrong=range(S.place.length).filter(p=>S.place[p]!==G.pos[p]).length;
  if(wrong){say(wrong===1?'Hay 1 pieza mal colocada.':`Hay ${wrong} piezas mal colocadas.`,true);return}
  say('¡Plano correcto! Ahora, la acusación.');accuse();
}
/* ---------- resolución narrada ---------- */
const ACT_ON={cama:['daba vueltas en la cama sin poder dormir','dormía, o eso aseguraría después'],sillon:['dormitaba en un sillón con un libro abierto sobre las rodillas','descansaba en un sillón, demasiado quieto para estar tranquilo'],
  butaca:['seguía la función desde su butaca','no se había levantado de su butaca en toda la noche'],bancoig:['rezaba en un banco, con la cabeza entre las manos','esperaba en un banco, murmurando'],
  hamaca:['tomaba el aire tumbado en una hamaca','fingía dormir en una hamaca'],asiento:['repasaba unos papeles en su asiento','miraba las nubes desde su asiento'],silla:['escribía una carta que nunca enviaría','tamborileaba con los dedos sobre la mesa']};
const ACT_NEAR={piano:'tocaba distraídamente el piano',estanteria:'rebuscaba entre los libros de la estantería',chimenea:'se calentaba junto a la chimenea',mesajuego:'repasaba una y otra vez la misma mano de cartas',
  barra:'pedía otra copa en la barra',radio:'escuchaba un disco rayado en el tocadiscos',escritorio:'revolvía los cajones del escritorio',cajafuerte:'merodeaba demasiado cerca de la caja fuerte',
  organo:'ensayaba en el órgano una melodía triste',pupitre:'copiaba un manuscrito a la luz de una vela',atril:'leía en voz baja ante el atril',mesalab:'vigilaba un experimento a medio terminar',
  tocador:'se arreglaba frente al espejo del tocador',billar:'practicaba carambolas en la mesa de billar',maletas:'revisaba su equipaje por tercera vez',timon:'charlaba con el capitán junto al timón',
  altar:'rezaba ante el altar',fogon:'calentaba algo en los fogones',nevera:'buscaba algo de comer en la nevera',lingotes:'contemplaba los lingotes sin decir palabra',motor:'escuchaba el rugido de los motores',
  carrito:'se servía algo del carrito',mostrador:'esperaba junto al mostrador',reloj:'comprobaba la hora en el reloj de pie, una y otra vez',armadura:'examinaba una vieja armadura',
  globo:'hacía girar el globo terráqueo',mesa:'jugaba un solitario sobre la mesa',banera:'se lavaba las manos con demasiado cuidado',planta:'fingía interesarse por las plantas',
  caldera:'echaba carbón a la caldera',sacas:'hurgaba entre las sacas de correo',baul:'registraba un viejo baúl',maniqui:'ajustaba un vestido sobre un maniquí',salvavidas:'contemplaba el agua apoyado en la borda'};
Object.assign(ACT_ON,{tocon:['descansaba sentado en un tocón','afilaba una navaja sentado en un tocón'],pasadera:['cruzaba el arroyo saltando de piedra en piedra','se había quedado quieto sobre una pasadera, mirando el agua'],paja:['mordisqueaba una brizna sentado en una bala de paja'],bancop:['esperaba en un banco de piedra'],bancopq:['daba de comer a las palomas desde un banco'],felpudo:['buscaba las llaves en el felpudo'],redes:['remendaba unas redes'],barca:['achicaba agua de una barca','fumaba tumbado en una barca'],losa:['leía en voz baja el nombre de una losa'],grada:['miraba la pista vacía desde la grada'],banqueta:['se ataba los cordones en una banqueta'],caballito:['daba vueltas, solo, en un caballito del tiovivo']});
Object.assign(ACT_NEAR,{hoguera:'avivaba la hoguera',tienda:'recogía algo a toda prisa en su tienda de campaña',pozo:'sacaba agua del pozo',yunque:'golpeaba el hierro en el yunque',fragua:'atizaba la fragua',espantapajaros:'enderezaba el espantapájaros',velador:'removía un café ya frío',quiosco:'hojeaba el periódico de la tarde',contenedor:'rebuscaba en un contenedor',faro:'vigilaba la luz del faro',noray:'amarraba un cabo a un noray',balanza:'pesaba la última caja de pescado',panteon:'rezaba ante un panteón',tumba:'dejaba flores en una tumba',cipres:'se resguardaba bajo un ciprés',noria:'miraba la noria inmóvil',puesto:'cerraba su puesto de feria',caravana:'entraba y salía de su caravana',diana:'recogía los dardos del tiro al blanco'});
const ACT_ANY=['esperaba en silencio, con la mirada perdida','fumaba un cigarrillo tras otro','releía una carta arrugada','hacía como que no oía nada','apuntaba algo en una libreta','caminaba de un lado a otro'];
const ACT_MONK=['desgranaba las cuentas de un rosario','murmuraba una oración','repasaba un pergamino a la luz de una vela','meditaba en silencio','vigilaba la puerta con recelo','recitaba salmos de memoria'];
const LINKS=['Un detalle lo confirmaba:','Su propia declaración lo situaba allí:','Los hechos no dejaban dudas:','El detective lo había anotado:'];
const ENDS2=['Ninguno perdía de vista al otro.','Apenas cruzaron palabra.','Más tarde jurarían no haberse visto.','Se les oía discutir en voz baja.'];
const VICT=['repasaba unas cuentas que no cuadraban','esperaba a alguien','leía una carta que nunca debió recibir','guardaba un secreto que ya no podía callar'];
const CLOSE=['nadie se atrevió a respirar','se oyó caer una copa al suelo','el reloj dio la hora, como si lo supiera','la máscara cayó por fin'];
/* caso de amor (aniversario del juego, 3-12): introducción, cierre, víctima y móvil */
const AMOR={intro:['En plena fiesta de compromiso de Lucía y Daniel, entre brindis por los novios,','La víspera de la boda de Lucía y Daniel, con todo el mundo hablando de ella,','Cuando aún sonaba la serenata que Daniel le cantaba a Lucía bajo su ventana,','Después de que una carta de amor de Daniel a Lucía corriera de mano en mano,'],
  close:['Junto al cuerpo había una rosa roja, como las del ramo de Lucía','Todos sabían que la víctima no veía con buenos ojos el amor de Lucía y Daniel','La boda de Lucía y Daniel estaba a punto de suspenderse'],
  vict:['guardaba una carta que podía separar a Lucía y Daniel','iba a ser testigo en la boda de Lucía y Daniel','escondía en el bolsillo los anillos de Lucía y Daniel','ensayaba el brindis para la boda de Lucía y Daniel'],
  mot:['quería impedir la boda de Lucía y Daniel a cualquier precio','no supo contener los celos que le daba la felicidad de Lucía y Daniel','temía que la boda de Lucía y Daniel sacara a la luz un viejo secreto'],
  motD:['no iba a permitir que nadie se interpusiera entre él y Lucía','descubrió que la víctima quería separarle de Lucía'],motL:['no iba a permitir que nadie se interpusiera entre ella y Daniel','descubrió que la víctima quería separarla de Daniel']};
const amorOn=g=>!!(g&&g.opts&&g.opts.amor&&g.people&&['Daniel','Lucía'].every(n=>g.people.some((x,i)=>i&&x.name===n)));
const amorMot=g=>{const n=g.people[g.murderer]&&g.people[g.murderer].name;return n==='Daniel'?AMOR.motD:n==='Lucía'?AMOR.motL:AMOR.mot};
const MOTIVES=['no podía permitirse perder una herencia','llevaba años pagando un chantaje','tenía una deuda de juego imposible de saldar','no supo contener unos celos antiguos','arrastraba una vieja venganza','temía que saliera a la luz un secreto'];
function narrative(){
  const N=G.N,sc=SCEN[G.scen],mur=G.murderer,lie=G.clues.find(c=>c.lie),rnd2=k=>Math.abs(Math.imul(G.seed+k*7919,2654435761))%1e6;
  const used=new Set(),pk=(arr,k)=>{const s=rnd2(k)%arr.length;for(let j=0;j<arr.length;j++){const v=arr[(s+j)%arr.length];if(!used.has(v)){used.add(v);return v}}return arr[s]};
  const act=p=>{const i=G.pos[p],o=G.obj[i];if(o&&ACT_ON[o]&&ACT_ON[o].some(v=>!used.has(v)))return pk(ACT_ON[o],p);
    if(G.scen==='tren'&&edgeCell(G,i)&&rnd2(p)%3===0)return'miraba caer la nieve por la ventanilla';
    const near=nbs(N,i).map(j=>G.obj[j]).filter(o=>o&&ACT_NEAR[o]&&!used.has(ACT_NEAR[o]));if(near.length){const v=ACT_NEAR[near[rnd2(p+3)%near.length]];used.add(v);return v}return pk(SCEN[G.scen].dress==='monk'?ACT_MONK:ACT_ANY,p)};
  const vr=G.room[G.pos[0]],rooms=new Map();
  for(let p=1;p<N;p++){if(p===mur)continue;const R=G.room[G.pos[p]];if(!rooms.has(R))rooms.set(R,[]);rooms.get(R).push(p)}
  const order=[...rooms.entries()].sort((a,b)=>Math.min(...a[1].map(p=>G.pos[p]))-Math.min(...b[1].map(p=>G.pos[p])));
  const clueFor=ps=>G.clues.find(c=>!c.lie&&ps.includes(c.p)&&!c.neg&&c.t!=='given'&&!/north|west/.test(c.t))||G.clues.find(c=>!c.lie&&ps.includes(c.p));
  let k=0;const paras=order.map(([R,ps])=>{k++;const where=cap(roomTxt(R));
    let t=ps.length===1?`En ${roomTxt(R)}, ${nm(ps[0])} ${act(ps[0])}.`:`En ${roomTxt(R)}, ${nm(ps[0])} ${act(ps[0])}, mientras ${ps.slice(1).map(p=>`${nm(p)} ${act(p)}`).join(' y ')}. ${pk(ENDS2,k)}`;
    const c=clueFor(ps);if(c&&rnd2(k+11)%3!==0)t+=` ${pk(LINKS,k+5)} «${txt(c)}»`;return'<p>'+esc(t.replace(/\b(de|a) el /g,(m,w)=>w==='de'?'del ':'al '))+'</p>'});
  const vo=G.vg==='f'?'ella':'él';
  let end=`<p>${esc(`Y en ${roomTxt(vr)}, ${G.victim} ${pk(amorOn(G)?AMOR.vict:VICT,1)}. No estaba sol${G.vg==='f'?'a':'o'}: ${nm(mur)} estaba con ${vo}, y con nadie más.`)}</p>`;
  if(lie)end+=`<p>${esc(`Alguien había mentido. «${txt(lie)}», se dijo. La verdad era otra: ${nm(lie.p)} estaba en ${roomTxt(G.room[G.pos[lie.p]])}.`)}</p>`;
  if(G.weapon)end+=`<p>${esc(`${cap(G.weapon.name)} apareció a un paso, en ${cellTxt(G.pos[N])}, justo al alcance de ${nm(mur)}.`)}</p>`;
  end+=`<p>${esc(`${cap(nm(mur))} ${pk(amorOn(G)?amorMot(G):MOTIVES,2)}. Cuando el detective pronunció su nombre, ${pk(CLOSE,3)}.`)}</p>`;
  return`<div class="narr"><p><i>${esc(`El detective reunió a todos en ${sc.short}. «Cada uno de ustedes estaba en algún lugar», comenzó, «y cada lugar cuenta una historia».`)}</i></p>${paras.join('')}${end}</div>`}
function accuse(){
  $('#mbox').innerHTML=`<h2>¿Quién es el asesino?</h2><p>Es la única persona que estaba en la misma habitación que la víctima.</p><div class="acc">${G.people.slice(1).map((pp,k)=>S.dead&&S.dead.includes(k+1)?'':`<button data-p="${k+1}" aria-label="Acusar a ${esc(pp.name)}">${polaroid(pp,k)}</button>`).join('')}</div><button class="btn" id="mClose">Volver al plano</button>`;
  $('#modal').classList.add('open');$('#mClose').onclick=()=>$('#modal').classList.remove('open');
  $('#mbox .acc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=+b.dataset.p;
    if(p!==G.murderer){b.disabled=true;S.wrong++;return}
    S.done=true;if(!G.test&&!G.tut)clearSave(); // la prueba del creador y el tutorial no borran el caso que haya a medias
    if(G.tut){tutWin(p);return}
    if(G.test){edWin(p);return}
    if(G.chapter){chapterWin(p);return}
    if(G.com){comWin(p);return}
    const s=Math.floor((Date.now()-S.t0)/1000)+(G.chapter?G.chapter.t:0),hh=S.hints+S.dd+(G.chapter?G.chapter.h:0);
    const pts=G.opts.reloj?relojPts():null;const st=loadStats();st.solved.push({l:lvKey(G),t:s,h:S.hints,dd:S.dd,w:S.wrong,d:Date.now(),...(G.opts.relax?{relax:1}:{}),...(G.opts.reloj?{pts,dead:S.dead.length}:{})});addNotebook(s,pts);if(st.solved.length>3000)st.solved=st.solved.slice(-3000);try{onSolved({nivel:lvKey(G),dificultad:G.diff,escenario:G.scen||'',semilla:G.seed,diario:G.daily?G.daily.key:'',t:s,pistas:S.hints,declaraciones:S.dd,fallos:S.wrong,mecanicas:Object.keys(G.opts||{}).filter(k=>G.opts[k]).join(','),...(G.opts.reloj?{puntos:pts,muertes:S.dead.length}:{})})}catch(e){}
    let first=false;let rkE={t:s,h:S.hints,dd:S.dd,w:S.wrong};if(G.daily&&!st.daily[G.daily.key]){st.daily[G.daily.key]={t:s,h:hh,r:rkE};first=true}
    let rkPend=false;if(G.daily){const dd=st.daily[G.daily.key];if(!dd.r)dd.r=rkE;rkE=dd.r;rkPend=!dd.sent}saveStats(st);
    const share=G.daily?`Murdoku · Caso del día ${G.daily.label}\n${G.daily.what}\nResuelto en ${clock(s)} · ${hh} pista${hh===1?'':'s'}${S.wrong?` · ${S.wrong} acusación${S.wrong>1?'es':''} fallida${S.wrong>1?'s':''}`:''}`:'';
    const showNarr=!!G.scen;
    $('#mbox').innerHTML=`<h2>Caso cerrado</h2>${G.code?`<p class="wcode"><button class="ccode" id="mCode" title="Copiar el código">Exp. ${G.code}</button><span id="mCodeOk"></span></p>`:''}<div style="width:130px;margin:12px auto">${polaroid(G.people[p],1)}</div><p><b>${esc(G.people[p].name)}</b> estaba a solas con ${esc(G.victim)} en ${esc(roomTxt(G.room[G.pos[0]]))}. ${G.opts.relax?'Resuelto sin prisas':G.chapter?'Las tres noches te llevaron '+fmt(s):'Resuelto en '+fmt(s)}${hh?` con ${hh} pista${hh>1?'s':''}`:' sin pistas'}.</p>${G.chapter?`<p><b>Los tres culpables:</b> ${esc(G.chapter.culprits.concat([G.people[p].name]).join(', '))}.</p>`:''}${G.opts.reloj?`<p class="crres"><b>${pts} puntos</b> de 100 · ${S.dead.length?`el asesino se cobró ${S.dead.length} víctima${S.dead.length>1?'s':''} más`:'no volvió a matar'}.</p>`:''}
    ${showNarr?narrative():''}
    ${G.daily?`<div class="share"><b>${first?'Comparte tu resultado':'Ya habías resuelto el caso de hoy; esta partida no cuenta para la racha'}</b><pre id="shTxt">${esc(share)}</pre><button class="btn" id="bCopy">Copiar</button><span id="cpOk"></span></div>`:''}
    ${G.daily&&rkPend?'<div class="rkwin" id="rkWin"></div>':''}
    <div class="tools"><button class="btn pri" id="mAgain">${G.daily?'Volver al inicio':G.chapter?'Otras tres noches':'Otro caso igual'}</button>${G.daily?'':'<button class="btn" id="mMenu">Cambiar nivel</button>'}</div>`;
    const cp=$('#bCopy');if(cp)cp.onclick=()=>{try{navigator.clipboard.writeText(share).then(()=>{$('#cpOk').textContent=' Copiado.'},()=>{$('#cpOk').textContent=' Selecciona el texto y cópialo.'})}catch(e){$('#cpOk').textContent=' Selecciona el texto y cópialo.'}};
    $('#mAgain').onclick=()=>{$('#modal').classList.remove('open');if(G.daily)start();else if(G.chapter)newGame(G.diff,undefined,{chap:true,relax:G.opts.relax});else newGame(G.diff,G.scen,G.opts)};
    const mc=$('#mCode');if(mc)mc.onclick=()=>{const ok=t=>{$('#mCodeOk').textContent=t};try{navigator.clipboard.writeText(G.code).then(()=>ok(' Copiado.'),()=>ok(''))}catch(e){}};
    const mm=$('#mMenu');if(mm)mm.onclick=()=>{$('#modal').classList.remove('open');start()};
    if(G.daily&&rkPend)rkAfterWin({key:G.daily.key,...rkE})};
}


/* ---------- caso por capítulos: Tres noches en Blackwood Hall ---------- */
const QUOTES=['Desde lo de anoche no he pegado ojo.','Solo quiero que baje el río y llegue la policía.','Anoche oí pasos en el pasillo, pero no me atreví a salir.','No pienso quedarme a solas con nadie de esta casa.','Esto no tiene nada que ver conmigo, se lo aseguro.','Alguien está mintiendo, y no soy yo.','He cerrado mi puerta con llave las dos noches.','Esta casa nunca me gustó.'];
// frases de ambiente de los casos creados: no son pistas y se muestran aparte
function quoteOf(p){const am=(G.amb||[]).filter(a=>a.p===p).map(a=>`<p class="quote amb"><span class="ambt">Ambiente · no es pista</span>«${esc(a.tx)}»</p>`).join('');return am+quoteOf0(p)}
function quoteOf0(p){const CH=G.chapter;if(!CH||CH.k<2||p<1)return'';const pp=G.people[p];
  const q=CH.newcomers.includes(pp.tag)&&CH.newcomers[CH.newcomers.length-1]===pp.tag?'Acabo de llegar: apenas conozco la casa, y a nadie de aquí.':QUOTES[(Math.abs(Math.imul(G.seed+p*31,2654435761))>>>3)%QUOTES.length];
  return`<p class="quote">«${esc(q)}»</p>`}
function recapHTML(){const CH=G.chapter;
  return`<div class="recap"><small>Anteriormente en Blackwood Hall</small><div class="rcp">${CH.nights.map((n,k)=>{const m=n.people[n.murderer];
    return`<div class="rcn"><div class="rcpol">${polaroid({...m,tag:m.tag},k)}<i class="x"></i></div><span>Noche ${k+1}: ${esc(m.name)} mató a ${esc(n.victim)} en ${esc(n.place)}.</span></div>`}).join('')}</div></div>`}
function snapNight(p){const pl=roomTxt(G.room[G.pos[0]]);
  return{N:G.N,mask:G.mask,room:G.room,rooms:G.rooms,ov:G.ov,hulls:G.hulls,obj:G.obj,people:G.people,doors:G.doors,scen:G.scen,diff:G.diff,pos:G.pos,murderer:p,victim:G.victim,vg:G.vg,place:pl,mplace:roomTxt(G.room[G.pos[p]]),motive:motiveOf(G),seed:G.seed}}
function chapterWin(p){
  const s=Math.floor((Date.now()-S.t0)/1000),CH=G.chapter,pm=G.people[p];addNotebook(s,null);
  CH.ts.push(s);CH.hs.push(S.hints+S.dd);CH.nights.push(snapNight(p));CH.culprits.push(pm.name);
  if(CH.k>=CH.n){chapterFinal();return}
  const usedI=new Set(G.people.map(x=>x.ini).filter(Boolean)),usedC=new Set(G.people.map(x=>x.color));
  let ri=CH.reserve.findIndex(x=>!usedI.has(x.ini));if(ri<0)ri=0;const nc=CH.reserve.splice(ri,1)[0];
  const col=COLORS.find(c=>!usedC.has(c))||COLORS[0];const newc={...nc,color:col,bg:col};
  const vict={...pm,name:'La víctima',low:'la víctima',ini:undefined,color:'#ece6df'};
  const inn=G.people.slice(1).filter((_,k)=>k+1!==p).concat([newc]);for(let i=inn.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[inn[i],inn[j]]=[inn[j],inn[i]]}
  const obj=G.obj.slice();CH.nights.forEach(n=>{obj[n.pos[0]]='sangre'});
  const next={...CH,k:CH.k+1,prev:pm.low,prevG:pm.g,newcomer:newc.low,newG:newc.g,newcomers:CH.newcomers.concat([newc.tag])};
  const lines=CH.k===1?[`${pm.name} confesó a medias: ${motiveOf(G)}. Pero cuando le preguntaste si había actuado ${pm.g==='f'?'sola':'solo'}, bajó la mirada y no dijo nada más.`,
      `${pm.g==='f'?'La':'Lo'} encerrasteis en su cuarto hasta que llegue la policía. Antes de irte a dormir, oíste cómo susurraba a través de la puerta: «Si yo caigo, no caeré ${pm.g==='f'?'sola':'solo'}».`]
    :[`${pm.name} lo negó todo hasta el final. Solo admitió que ${motiveOf(G)}, y que alguien le había convencido de que era la única salida.`,
      `Otra puerta cerrada con llave. Otra noche sin dormir. Ya solo quedan ${inn.length} personas libres en Blackwood Hall… y una de ellas sigue sin dar la cara.`];
  $('#mbox').innerHTML=`<h2>Fin de la noche ${CH.k}</h2><div style="width:130px;margin:12px auto">${polaroid(pm,1)}</div><p><b>${esc(pm.name)}</b> estaba a solas con ${esc(G.victim)} en ${esc(roomTxt(G.room[G.pos[0]]))}.</p>${lines.map(l=>`<p>${esc(l)}</p>`).join('')}
  <div class="tools"><button class="btn pri" id="mNext">Noche ${CH.k+1} ▶</button><button class="btn" id="mMenu">Volver al inicio</button></div>`;
  $('#modal').classList.add('open');
  $('#mNext').onclick=()=>{$('#modal').classList.remove('open');newGame(G.diff,G.scen,{relax:G.opts.relax,chapter:next,layout:CH.layout,people:[vict].concat(inn),victim:[pm.low,pm.g],doors:CH.doors,obj})};
  $('#mMenu').onclick=()=>{$('#modal').classList.remove('open');start()}}
// quién movía los hilos: alguien presente las tres noches que nunca fue culpable ni víctima
function mastermind(CH){
  const tagsIn=n=>new Set(n.people.slice(1).map(x=>x.tag)),cul=new Set(CH.nights.map(n=>n.people[n.murderer].tag));
  let c=[...tagsIn(CH.nights[0])].filter(t=>CH.nights.every(n=>tagsIn(n).has(t))&&!cul.has(t));
  if(c.length<2)return null;
  const seed=CH.nights[0].seed>>>0,M=c[seed%c.length];
  const rn=(n,R)=>n.rooms[R].n[0]+' '+n.rooms[R].n[1],pos=(n,t)=>n.pos[n.people.findIndex(x=>x.tag===t)];
  const preds=n=>{const N=n.N,L=[],third=Math.ceil(N/3);
    n.rooms.forEach((_,R)=>L.push([`estaba en ${rn(n,R)}`,i=>n.room[i]===R]));
    L.push([`estaba en las filas 1 a ${third}`,i=>Math.floor(i/N)<third],[`estaba en las filas ${N-third+1} a ${N}`,i=>Math.floor(i/N)>=N-third]);
    L.push([`estaba en las columnas A a ${'ABCDEFGHIJK'[third-1]}`,i=>i%N<third],[`estaba en las columnas ${'ABCDEFGHIJK'[N-third]} a ${'ABCDEFGHIJK'[N-1]}`,i=>i%N>=N-third]);
    const occ=n.pos;L.push(['compartía habitación con alguien más',i=>occ.filter(j=>n.room[j]===n.room[i]).length>1],['estaba sin nadie más en su habitación',i=>occ.filter(j=>n.room[j]===n.room[i]).length===1]);
    [...new Set(n.obj.filter(o=>o&&o!=='sangre'&&o!=='testigo'))].forEach(o=>L.push([`estaba en una habitación con ${OB[o][1]}`,i=>n.obj.some((x,j)=>x===o&&n.room[j]===n.room[i])]));
    return L};
  let rem=c.slice();const facts=[];
  for(let round=0;round<2&&(round===0||rem.length>1);round++)CH.nights.forEach((n,k)=>{if(round&&rem.length<=1)return;
    const ok=preds(n).filter(([,f])=>f(pos(n,M)));let best=null,bs=1e9;
    ok.forEach(pr=>{const r=rem.filter(t=>pr[1](pos(n,t))).length;const sc=r+(Math.abs(Math.imul(seed+facts.length*7+pr[0].length,2654435761))%1000)/1e4;if(sc<bs){bs=sc;best=pr}});
    if(best){rem=rem.filter(t=>best[1](pos(n,t)));facts.push({k,txt:best[0]})}});
  if(rem.length!==1)return null;
  facts.sort((a,b)=>a.k-b.k);
  return{M,cands:c,facts}}
function chapterFinal(){
  const CH=G.chapter,MM=mastermind(CH),ns=CH.nights,P=t=>{for(const n of ns){const x=n.people.find(y=>y.tag===t);if(x)return x}};
  const stats=()=>{const tot=CH.ts.reduce((a,b)=>a+b,0),h=CH.hs.reduce((a,b)=>a+b,0);
    const st=loadStats();st.solved.push({l:'capitulos',t:tot,h,dd:0,w:S.wrong,d:Date.now(),...(G.opts.relax?{relax:1}:{})});saveStats(st);
    try{onSolved({nivel:'capitulos',dificultad:G.diff,escenario:G.scen||'',semilla:G.seed,t:tot,pistas:h,fallos:S.wrong,noches:CH.ts.join('/')})}catch(e){}
    return{tot,h}};
  const epilogue=(found)=>{const{tot,h}=stats();const[A,B,C]=ns.map(n=>n.people[n.murderer]),M=MM?P(MM.M):null,o=x=>x.g==='f'?'a':'o',lo=x=>x.g==='f'?'la':'lo';
    const b=store.get(BOOK_K,[]);if(b.length&&M){b[b.length-1].brain=M.name;b[b.length-1].found=!!found;store.set(BOOK_K,b)}
    const ps=[`Todo empezó con ${ns[0].victim}. ${A.name} ${lo(ns[0].people[0])} mató en ${ns[0].place} porque ${ns[0].motive}.`,
      M?`Pero ${A.low} no había actuado ${A.g==='f'?'sola':'solo'}. Desde la sombra, ${M.low} llevaba meses preparándolo todo, y necesitaba manos ajenas para no mancharse las suyas.`:`Pero ${A.low} no había actuado ${A.g==='f'?'sola':'solo'}, y lo sabía demasiada gente.`,
      `Encerrad${o(A)} en su cuarto, ${A.low} amenazó con contarlo todo. La segunda noche, ${B.low} ${lo(A)} silenció en ${ns[1].place}. Tenía sus motivos (${ns[1].motive})${M?`, y además le debía demasiado a ${M.low}`:''}.`,
      `La tercera noche, ${C.low} cerró el círculo en ${ns[2].place}. Con ${B.low} muert${o(B)}, ya nadie podría señalar ${M?`a ${M.low}`:'a nadie más'}. O eso creía.`,
      M?(found?`Pero tú uniste las tres noches. Cuando por fin bajó el río y la policía cruzó el puente, ${M.low} les esperaba en el vestíbulo, con el abrigo puesto y nada más que decir.`
        :`Faltaba una pieza. Cuando la policía cruzó el puente, ${M.low} se marchó con ellos como un testigo más, y Blackwood Hall guardó su último secreto.`):`Cuando por fin bajó el río y la policía cruzó el puente, encontró a tres culpables esperando en sus cuartos.`];
    $('#mbox').innerHTML=`<h2>Epílogo</h2>${M?`<div style="width:120px;margin:10px auto">${polaroid(M,2)}</div>`:''}${ps.map(x=>`<p>${esc(x)}</p>`).join('')}
    ${found?'<p class="badge-ok"><b>Insignia:</b> cerebro descubierto. Queda registrada en tu cuaderno.</p>':''}
    <h3 class="sec">Tus tres noches</h3>${G.opts.relax?'<p>Jugadas sin cronómetro.</p>':`<table class="tms"><tbody>${CH.ts.map((t,k)=>`<tr><td>Noche ${k+1} · ${esc(ns[k].people[ns[k].murderer].name)}</td><td>${fmt(t)}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>${fmt(tot)}</td></tr></tbody></table>`}
    <p>${h?`${h} pista${h>1?'s':''} en total`:'Sin pistas'}${S.wrong?` · ${S.wrong} acusación${S.wrong>1?'es':''} fallida${S.wrong>1?'s':''} la última noche`:''}.</p>
    <div class="tools"><button class="btn pri" id="mAgain">Otras tres noches</button><button class="btn" id="mMenu">Volver al inicio</button></div>`;
    $('#modal').classList.add('open');$('#mbox').scrollTop=0;
    $('#mAgain').onclick=()=>{$('#modal').classList.remove('open');newGame('medio','blackwood',{chap:true,relax:G.opts.relax})};
    $('#mMenu').onclick=()=>{$('#modal').classList.remove('open');start()}};
  const pm=ns[2].people[ns[2].murderer];
  if(!MM){epilogue(false);return}
  $('#mbox').innerHTML=`<h2>Una última pregunta</h2><p><b>${esc(pm.name)}</b> estaba a solas con ${esc(ns[2].victim)} en ${esc(ns[2].place)}. Tres noches, tres culpables… pero ninguno lo planeó ${pm.g==='f'?'sola':'solo'}.</p>
  <p>Repasa los planos de las tres noches. Esto es lo que encontraste sobre quien movía los hilos:</p><ul class="mmf">${MM.facts.map(f=>`<li><b>Noche ${f.k+1}:</b> ${esc(f.txt)}.</li>`).join('')}</ul>
  <div class="mmb">${ns.map((n,k)=>`<figure><figcaption>Noche ${k+1}</figcaption>${boardSVG(n,n.pos,{})}</figure>`).join('')}</div>
  <p><b>¿Quién movía los hilos?</b></p><div class="acc">${MM.cands.map((t,k)=>`<button data-t="${esc(t)}" aria-label="Señalar a ${esc(P(t).name)}">${polaroid(P(t),k)}</button>`).join('')}</div>`;
  $('#modal').classList.add('open');$('#mbox').scrollTop=0;
  $('#mbox .acc').onclick=e=>{const b=e.target.closest('[data-t]');if(b)epilogue(b.dataset.t===MM.M)}}
/* ---------- cuaderno del detective (en este navegador) ---------- */
const BOOK_K='murdoku-cuaderno';
const motiveOf=g=>{const L=amorOn(g)?amorMot(g):MOTIVES;return L[(Math.abs(Math.imul(g.seed+2*7919,2654435761))%1e6)%L.length]};
function addNotebook(t,pts){const b=store.get(BOOK_K,[]),m=G.murderer,pm=G.people[m],ix=G.bookId?b.findIndex(x=>x.id===G.bookId):-1,prev=ix>=0?b.splice(ix,1)[0]:{};
  b.push({...prev,id:G.bookId||prev.id||Date.now().toString(36),st:'closed',code:G.code||'',d:Date.now(),sc:G.com?'':G.scen||'',lv:lvKey(G),title:bookTitle(G),...(G.com?{com:1,mec:G.comMec||''}:{}),
    diff:G.com?'Comunidad':CFG[G.diff].label,who:{name:pm.name,tag:pm.tag,ini:pm.ini,color:pm.color,bg:pm.bg,g:pm.g,av:pm.av},victim:G.victim,place:roomTxt(G.room[G.pos[0]]),
    weapon:G.weapon?G.weapon.name:'',motive:motiveOf(G),t,relax:!!G.opts.relax,pts,h:S.hints+S.dd});
  store.set(BOOK_K,b.slice(-300))}
const bookTitle=g=>g.com?(g.ctitle||'Caso de la comunidad'):g.chapter?`Caso por capítulos · noche ${g.chapter.k}`:g.daily?'Caso del día · '+g.daily.label:g.scen?SCEN[g.scen].title:g.daily?'Caso del día · '+g.daily.label:'Caso '+CFG[g.diff].label.toLowerCase();
function bookOpen(){const b=store.get(BOOK_K,[]);let e=G.code?b.filter(x=>x.code===G.code).pop():null;
  // si el caso ya está en el cuaderno (abierto, resuelto o perdido) no se vuelve a añadir
  if(e){if(e.st==='saved')e.st='open';if(e.st==='open')e.d=Date.now();G.bookId=e.id;store.set(BOOK_K,b);return}
  if(!e){e={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),st:'open',code:G.code||'',sc:G.com?'':G.scen||'',lv:lvKey(G),title:bookTitle(G),diff:G.com?'Comunidad':CFG[G.diff].label,...(G.com?{com:1,mec:G.comMec||''}:{}),fav:!!b.find(x=>x.code&&x.code===G.code&&x.fav)};b.push(e)}
  e.d=Date.now();G.bookId=e.id;store.set(BOOK_K,b.slice(-300))}
function bookMark(st){const b=store.get(BOOK_K,[]),e=b.find(x=>x.id===G.bookId);if(e&&e.st!=='closed'){e.st=st;e.d=Date.now();store.set(BOOK_K,b)}}
function favList(){const seen=new Set();return store.get(BOOK_K,[]).filter(x=>x.fav&&x.code&&!seen.has(x.code)&&seen.add(x.code)).map(x=>({code:x.code,title:x.title,d:x.d}))}
let favT=null;function favSync(){comFavTidy();if(!cloudFavs)return;clearTimeout(favT);favT=setTimeout(()=>cloudFavs.save(favList()).then(()=>{const e=$('#favSt');if(e)e.firstChild.textContent='Favoritos guardados en la nube. '},()=>{const e=$('#favSt');if(e)e.firstChild.textContent='No se han podido guardar en la nube; se reintentará. '}),800)}
async function favPull(){if(!cloudFavs)return 0;let r;try{r=await cloudFavs.load()}catch(e){return-1}if(!Array.isArray(r))return 0;const b=store.get(BOOK_K,[]);let n=0;
  for(const f of r){if(!f||!f.code)continue;const has=b.filter(x=>x.code===f.code);if(has.length){if(!has.some(x=>x.fav)){has[has.length-1].fav=true;n++}}else{b.unshift({id:'f'+f.code,st:'saved',code:f.code,title:f.title||'Caso guardado',d:f.d||Date.now(),fav:true});n++}}
  if(n)store.set(BOOK_K,b);return n}
function playCode(code){if(/^COM-/i.test(code)){comOpen(code);return}const r=parseCode(code);if(r.err){say(r.err);return}const M=mods();guardNew(()=>{applyTheme(r.theme,false);newGame(r.diff,r.sc,{...r.opts,seed:r.seed,code:r.code,relax:M.relax})})}
let nbF='all',nbQ={tipo:'',dif:'',mec:'',est:''};
const DAILY_LVS=['BO','AL','CI','PU','CE','FE'];
function nbInfo(x){const c=(x.code||'').toUpperCase(),p=c.split('-').map((s,k)=>k===1&&/^[A-Z]{2}2$/.test(s)?s.slice(0,2):s),o={tipo:'normal',dif:'',mec:[],est:''};
  if(/^COM-/.test(c)){o.tipo='comunidad';o.known=typeof x.mec==='string';o.mec=o.known?x.mec.split(''):[]}else if(/^Caso por cap/i.test(x.title||''))o.tipo='capitulos';
  else if(/^Caso del d/i.test(x.title||'')||DAILY_LVS.includes(p[1]))o.tipo='diario';else if(x.sc)o.tipo='especial';
  if(p.length===4&&!/^COM/.test(c)){o.mec=p[0]==='HOM'?[]:p[0].split('');const y=+p[2];o.est=Object.keys(CODE_YEARS).find(t=>y>=CODE_YEARS[t][0]&&y<=CODE_YEARS[t][1])||'';
    o.dif={FA:'facil',ME:'medio',DI:'dificil'}[p[1]]||''}
  if(!o.dif&&o.tipo==='normal')o.dif={'Fácil':'facil','Medio':'medio','Difícil':'dificil'}[x.diff]||'';return o}
const nbStyleName=k=>(THEMES_UI.find(t=>t[0]===k)||[])[1]||({acuarela:'Acuarela',plano:'Plano de arquitecto',grabado:'Grabado de periódico',gotico:'Gótico',western:'Western'})[k]||k;
function nbMatch(x){const i=nbInfo(x);return(!nbQ.tipo||i.tipo===nbQ.tipo)&&(!nbQ.dif||i.dif===nbQ.dif)&&(!nbQ.mec||(nbQ.mec==='none'?(x.code&&!i.mec.length&&(i.tipo!=='comunidad'||i.known)):i.mec.includes(nbQ.mec)))&&(!nbQ.est||i.est===nbQ.est)}
function nbFilterHTML(b){const sel=(k,l,opts)=>`<label><span>${l}</span><select data-nbq="${k}"><option value="">${k==='mec'?'Cualquiera':'Todos'}</option>${opts.map(([v,t])=>`<option value="${v}"${nbQ[k]===v?' selected':''}>${t}</option>`).join('')}</select></label>`;
  const ests=[...new Set(b.map(x=>nbInfo(x).est).filter(Boolean))],act=Object.values(nbQ).filter(Boolean).length;
  return`<details class="nbfilt"${act?' open':''}><summary>Filtrar${act?` · ${act} activo${act>1?'s':''}`:''}</summary><div class="nbfg">
  ${sel('tipo','Tipo',[['normal','Normal'],['diario','Caso del día'],['especial','Especial'],['capitulos','Por capítulos'],['comunidad','Comunidad']])}
  ${sel('dif','Dificultad',[['facil','Fácil'],['medio','Medio'],['dificil','Difícil']])}
  ${sel('mec','Mecánica',[['none','Sin mecánicas'],...MECH_CODE.map(([k,l])=>[l,{weapon:'Arma',liar:'Mentiroso',reloj:'Contrarreloj',wit:'Testigo',ev:'Pistas físicas',alibi:'Coartadas',hora:'Una hora antes'}[k]])])}
  ${sel('est','Estilo',ests.map(k=>[k,nbStyleName(k)]))}
  ${act?'<button class="btn" data-nbclr>Quitar filtros</button>':''}</div></details>`}
function recoveryBox(){if(!cloudFavs)return;const c=cloudFavs.code();$('#mbox').innerHTML=`<h2>Código de recuperación</h2><p>Si se borran los datos de este navegador o cambias de dispositivo, pega este código para recuperar tus favoritos y tu puesto en el ranking. Guárdalo en un lugar seguro y no lo compartas.</p><pre class="reccode">${c}</pre><div class="tools"><button class="btn" id="rCopy">Copiar</button></div><h3 class="sec">Recuperar desde otro dispositivo</h3><input id="recIn" class="codein" placeholder="Pega aquí tu código" autocomplete="off" spellcheck="false"><p class="cerr" id="recErr"></p><div class="tools"><button class="btn pri" id="rGo">Recuperar</button><button class="btn" id="rX">Cerrar</button></div>`;
  $('#modal').classList.add('open');$('#rX').onclick=()=>$('#modal').classList.remove('open');$('#rCopy').onclick=()=>{try{navigator.clipboard.writeText(c)}catch(e){}$('#rCopy').textContent='Copiado'};
  $('#rGo').onclick=async()=>{const ok=cloudFavs.restore($('#recIn').value);if(!ok){$('#recErr').textContent='Ese código no es válido.';return}$('#recErr').textContent='Recuperando…';const n=await favPull();$('#modal').classList.remove('open');window.__favPulled=1;say(n<0?'No se ha podido conectar con la nube.':`Recuperado. ${n} favorito${n===1?'':'s'} nuevo${n===1?'':'s'}.`);notebookScreen()}}
function notebookScreen(){comFavTidy();
  S=null;G=null;clearInterval(window.__mt);
  if(cloudFavs&&!window.__favPulled){window.__favPulled=1;favPull().then(n=>{if(n>0)notebookScreen()})}
  {const bb=store.get(BOOK_K,[]);let ch=0;bb.forEach((x,i)=>{if(!x.id){x.id='n'+i.toString(36)+(x.d||0).toString(36);ch=1}});const ids=new Set();bb.forEach((x,i)=>{if(ids.has(x.id)){x.id+='d'+i;ch=1}ids.add(x.id)});{const rank=x=>({closed:3,lost:2}[x.st||'closed']||1),best={};bb.forEach(x=>{if(!x.code)return;const k=x.code,o=best[k];if(!o||rank(x)>rank(o)||(rank(x)===rank(o)&&(x.d||0)>(o.d||0)))best[k]=x});
    const fav={};bb.forEach(x=>{if(x.code&&x.fav)fav[x.code]=1});const nb=bb.filter(x=>!x.code||best[x.code]===x);nb.forEach(x=>{if(x.code&&fav[x.code])x.fav=true});if(nb.length!==bb.length){bb.length=0;bb.push(...nb);ch=1}}
    if(ch)store.set(BOOK_K,bb)}
  const b=store.get(BOOK_K,[]).slice().reverse(),done=new Set(b.filter(x=>(x.st||'closed')==='closed').map(x=>x.sc).filter(Boolean)),all=AUTHORS.flatMap(([a,ks])=>ks);
  $('#app').innerHTML=`<div class="top"><div><h1>Cuaderno del detective</h1><div class="case">${b.filter(x=>(x.st||'closed')==='closed').length} resueltos · ${b.filter(x=>x.st==='open'||x.st==='lost').length} sin resolver · ${b.filter(x=>x.fav).length} ★</div></div><button class="btn" id="bBack">Volver</button></div>
  <button class="btn nbcolbtn" id="bCol">Colección de escenarios · ${done.size} de ${all.length} ›</button>
  <div id="nbw"><div class="nbtabs">${[['all','Todos'],['closed','Resueltos'],['open','Abiertos'],['fav','★ Favoritos']].map(([k,l])=>`<button class="tab${k===nbF?' on':''}" data-nbf="${k}">${l}</button>`).join('')}${cloudFavs?`<span class="favnote" id="favSt">Tus favoritos se guardan en la nube. <button class="lnk" id="bRec">Código de recuperación</button></span>`:''}</div>
  ${nbFilterHTML(b)}
  <div class="nb">${(()=>{const sv=getSave(),cur=sv&&sv.G&&sv.G.bookId,L=b.filter(nbMatch).filter(x=>nbF==='all'||(nbF==='fav'?x.fav:nbF==='open'?(x.st==='open'||x.st==='lost'||x.st==='saved'):(x.st||'closed')==='closed'));
    if(!L.length)return`<div class="story"><p>${Object.values(nbQ).some(Boolean)?'Ningún caso coincide con los filtros.':nbF==='fav'?'Marca con la estrella los casos que quieras guardar.':nbF==='open'?'No tienes casos abiertos.':'Todavía no has cerrado ningún caso. Cada vez que atrapes a un culpable, su ficha quedará archivada aquí.'}</p></div>`;
    return L.map((x,k)=>{const st=x.st||'closed',closed=st==='closed',dt=new Date(x.d).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
      const tools=`${x.fav&&x.code&&comGone(x.code)?'<p class="nbm comgone">⚠ Su autor lo ha quitado de la comunidad. Lo conservas mientras esté en favoritos.</p>':''}<div class="nbtools">${x.code?`<button class="ccode" data-cp="${esc(x.code)}" title="Copiar el código">Exp. ${esc(x.code)}</button>`:''}<button class="star${x.fav?' on':''}" data-fav="${esc(x.id)}" ${x.code?'':'disabled'} aria-label="Favorito" title="${x.code?'Guardar en favoritos':'Este caso no tiene código'}">${x.fav?'★':'☆'}</button>${st!=='closed'&&cur===x.id?`<button class="btn" data-cont>Continuar</button>`:x.code?`<button class="btn" data-play="${esc(x.code)}">${closed?'Jugar de nuevo':'Reabrir'}</button>`:''}</div>`;
      if(!closed)return`<article class="nbc open"><div class="nbp"><div class="nbq">?</div><span class="stamp">${st==='lost'?'Huyó':st==='saved'?'Guardado':'Abierto'}</span></div><div class="nbt"><small>${dt}${x.diff?' · '+esc(x.sc?'Especial':x.diff):''}</small><h3>${esc(x.title)}</h3><p>${st==='lost'?'El asesino acabó con todos antes de que lo detuvieras.':st==='saved'?(x.com||/^COM-/.test(x.code)?'Caso de la comunidad guardado para jugarlo cuando quieras.':'Caso recuperado de tus favoritos.'):'Caso abierto · sin resolver.'}</p>${tools}</div></article>`;
      return`<article class="nbc"><div class="nbp">${polaroid({...x.who,tag:x.who.tag,av:x.who.av},k)}<span class="stamp">Culpable</span></div><div class="nbt"><small>${dt} · ${esc(x.sc?'Especial':x.diff)}</small><h3>${esc(x.title)}</h3>
    <p><b>${esc(x.who.name)}</b> mató ${/^el /i.test(x.victim)?'al '+esc(x.victim.slice(3)):'a '+esc(x.victim)} en ${esc(x.place)}${x.weapon?` con ${esc(x.weapon)}`:''}.</p><p class="mot">Móvil: ${esc(x.motive)}.</p>${x.brain?`<p class="nbm">Quien movía los hilos: <b>${esc(x.brain)}</b>${x.found?' · descubierto por ti':''}</p>`:''}
    <p class="nbm">${x.relax?'Sin cronómetro':fmt(x.t)}${x.h?` · ${x.h} pista${x.h>1?'s':''}`:' · sin pistas'}${x.pts!=null?` · ${x.pts} puntos`:''}</p>${tools}</div></article>`}).join('')})()}</div></div>`;
  $('#bCol').onclick=()=>{$('#mbox').innerHTML=`<h2>Colección de escenarios</h2><p class="note">${done.size} de ${all.length} resueltos. Los casos especiales se juegan desde «Nuevo caso › Especial».</p>${AUTHORS.map(([a,ks])=>`<h3 class="sec">${esc(a)}</h3><div class="nbcol">${ks.map(k=>`<span class="${done.has(k)?'on':''}">${done.has(k)?'✓ ':''}${esc(SCEN[k].title)}</span>`).join('')}</div>`).join('')}<div class="tools"><button class="btn" id="colX">Cerrar</button></div>`;$('#modal').classList.add('open');$('#colX').onclick=()=>$('#modal').classList.remove('open')};
  $('#nbw').onchange=e=>{const q=e.target.closest('[data-nbq]');if(q){nbQ[q.dataset.nbq]=q.value;notebookScreen()}};
  $('#nbw').onclick=e=>{const t=e.target;if(t.closest('[data-nbclr]')){nbQ={tipo:'',dif:'',mec:'',est:''};notebookScreen();return}
    const f=t.closest('[data-nbf]');if(f){nbF=f.dataset.nbf;notebookScreen();return}
    const cp=t.closest('[data-cp]');if(cp){const c=cp.dataset.cp;try{navigator.clipboard.writeText(c).then(()=>say('Código copiado: '+c),()=>say('Código: '+c))}catch(e){say('Código: '+c)}return}
    const fv=t.closest('[data-fav]');if(fv&&!fv.disabled){const bb=store.get(BOOK_K,[]),e=bb.find(x=>x.id===fv.dataset.fav);if(e){const on=!e.fav,go=()=>{const b2=store.get(BOOK_K,[]);b2.forEach(x=>{if(x.code===e.code)x.fav=on});store.set(BOOK_K,b2);favSync();notebookScreen()};if(on)go();else comUnfav(e.code,go)}return}
    const pl=t.closest('[data-play]');if(pl){playCode(pl.dataset.play);return}
    if(t.closest('[data-cont]')){resume();return}
    if(t.closest('#bRec'))recoveryBox()};
  $('#bBack').onclick=start;scrollTo(0,0)}
/* ---------- estilos visuales ---------- */
/* idiomas: LANGS, langNow, langSet y t() están en src/i18n.js (fuera de este bloque) */
const THEME_K='murdoku-theme',THEMES_UI=[['clasico','Clásico','Biblioteca victoriana: pergamino, oro y retratos en sepia',['#17241d','#e8c766','#f3e8cf']],['noir','Cine negro','Gabardinas, pósits, polaroids e hilo rojo',['#121418','#c0392b','#f2e27d']],['cozy','Pastel','Colores pastel, dibujos amables y letra redonda',['#f3e9ee','#e8813a','#5b8fd6']],['cyber','Cyberpunk','Neón, implantes y lluvia ácida en la ciudad',['#070a12','#00e5ff','#ff2a6d']],['retro','Retro 80','Recreativas, cartuchos, cintas VHS y sintetizadores',['#120626','#ff4fd8','#ffd23f']],['pixel','Pixel 16 bits','Aventura gráfica de los 90: sprites, paleta limitada y verbos',['#262b44','#feae34','#63c74d']],['acuarela','Acuarela','Papel de algodón, manchas de color suave y trazo a pincel',['#f6f0e6','#c0504d','#8fb8cf']]];
function applyTheme(t,keep=true){t=THEMES_UI.some(x=>x[0]===t)||(!keep&&DAILY_STYLES.includes(t))?t:'clasico';window.MTHEME=t;document.body.className='t-'+t;setBoardTheme(t);if(keep)store.set(THEME_K,t)}
applyTheme(store.get(THEME_K,'clasico'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S&&S.cell>=0)closePop()});
/* ===================== CREADOR DE CASOS =====================
   Editor de casos propios: plano (habitaciones o zonas, suelos, muebles, casillas fuera del mapa),
   víctima y sospechosos con su colocación (la solución), historia y título; declaraciones automáticas
   con el generador (generateCustom), comprobación en vivo con solve y dificultad con estimateDiff.
   Los casos se guardan en este navegador (clave murdoku-creador). */
CFG.creador={...CFG.medio,given:true,label:'Creado'};
const ED_K='murdoku-creador',ED_MIN=5,ED_MAX=9;
const ED_INT=[['','Ninguno'],['lawn','Jardín'],['snow','Nieve'],['water','Agua'],['street','Calle'],['island','Playa'],['moor','Páramo'],['forest','Bosque'],['roofs','Tejados'],['sky','Cielo']];
const ED_OUT=[['bosqueBg','Bosque','el bosque'],['aldeaBg','Aldea','la aldea'],['ciudadBg','Ciudad','la manzana'],['puertoBg','Puerto','el puerto'],['cementerioBg','Cementerio','el cementerio'],['feriaBg','Feria','la feria']];
const ED_DRESS=[['','De hoy en día'],['mansion','Campo inglés'],['tren','Años veinte'],['barco','Crucero'],['gala','Noche de gala'],['victorian','Época victoriana']];
const ED_KINDS=[['facil','Fácil · 6×6'],['medio','Medio · 7×7'],['dificil','Difícil · 8×8'],['bosque','Bosque · 7×7'],['aldea','Aldea · 7×7'],['ciudad','Ciudad · 7×7'],['puerto','Puerto · 7×7'],['cementerio','Cementerio · 7×7'],['feria','Feria · 7×7']];
const ED_LV=['Fácil','Media','Difícil','Muy difícil'];
const ED_OUTZ=['claro','cabana','arroyo','pinar','campamento','plaza','pozoZ','herreria','huerto','iglesiaA','callejon','parque','cafeteria','quioscoZ','portal','muelle','lonja','barcas','faroZ','panteones','tumbas','capillaC','cipreses','carpas','noriaZ','puestos','caravanas','granja','aparcamiento','umbria','paseoM','rosaleda','merendero'];
const ED_HOUSE=HOUSE.concat(['estudioM','billar','vestibulo','despensa','terraza']);
let ED=null,edTab='plano',edTool='rooms',edSel=0,edObj='silla',edErase=false,edWho=0,edChk=null,edBusy=false,edAltOn=false,edT=null,edPaint=null;
const edRand=()=>1+Math.floor(Math.random()*99999);
const edSeedRnd=()=>{rnd=mulberry(edRand()*7+Math.floor(Math.random()*1e4))};
const edLoad=()=>{const s=store.get(ED_K,null);return s&&Array.isArray(s.list)?s:{list:[]}};
function edSave(){if(!ED)return;ED.d=Date.now();ED.st=edChk?edChk.state:ED.st;const s=edLoad(),k=s.list.findIndex(x=>x.id===ED.id),c={...ED,clues:ED.clues.map(strip),reserve:ED.reserve.map(strip)};
  if(k>=0)s.list[k]=c;else s.list.unshift(c);s.list=s.list.slice(0,30);store.set(ED_K,s)}
const edTag=n=>String(n||'').trim().replace(/^(el|la|los|las|don|doña|fray|sor)\s+/i,'');
const edVTag=n=>{const w=edTag(n).split(/\s+/);return w[w.length-1]||'Víctima'};
const edIni=n=>(edTag(n)[0]||'?').toUpperCase();
const edLow=n=>String(n||'').trim().replace(/^(El|La|Los|Las|Don|Doña|Fray|Sor) /,m=>m.toLowerCase());
const edPlace=c=>c.place||(c.out?(ED_OUT.find(x=>x[0]===c.bg)||ED_OUT[0])[2]:'la casa');
function edAv(g,name,dress){const pk=a=>a[Math.floor(Math.random()*a.length)];const a={st:g==='f'?pk(['long','bun','bob']):pk(['short','beard','curly']),skin:pk(SKIN),hair:pk(HAIR),shirt:pk(SHIRT)};
  if(dress){SCEN.creador=SCEN.creador||{};const old=SCEN.creador.dress;SCEN.creador.dress=dress;edSeedRnd();a.o=dressFor('creador',name,g);SCEN.creador.dress=old}return a}
/* ---------- del caso guardado al objeto de partida ---------- */
function edScen(c){const out=!!c.out,place=edPlace(c);
  SCEN.creador={custom:true,title:c.title.trim()||'Caso sin título',author:c.test?'Prueba del creador':'',short:place,en:'en '+place,bg:out?c.bg:(c.bg||null),out,dress:c.dress||'',
    edge:out?OUT_EDGE('del mapa'):DEF_EDGE,edgeRule:out?OUT_RULE('del mapa'):'Una pared exterior es cualquier casilla en el borde del plano o junto a una casilla de fuera.',
    story:(dead,names)=>c.story.trim()||edStory(c,dead,names)};return SCEN.creador}
function edStory(c,dead,names){return`Han encontrado ${dead}. ${cap(c.out?'en '+edPlace(c):'en '+edPlace(c))} estaban ${names}. Sitúa a cada uno en el plano a partir de las declaraciones y descubre quién ${c.vic.g==='f'?'la':'lo'} mató.`}
function edPeople(c){return eeTint([{name:'La víctima',low:'la víctima',tag:cap(edVTag(c.vic.name)),g:c.vic.g,color:'#ece6df',bg:'#bdb4ae',av:c.vic.av}]
  .concat(c.ppl.map((x,k)=>({name:cap(x.name.trim()||'Sin nombre'),low:edLow(x.name)||'sin nombre',tag:cap(edTag(x.name)||'?'),g:x.g,ini:edIni(x.name),job:x.job.trim()||undefined,color:COLORS[k],bg:COLORS[k],av:x.av}))))}
function edGame(c){const N=c.N,g={N,mask:c.mask.map(Boolean),room:c.room.slice(),rooms:c.rooms.map(r=>({th:r.th,n:r.n.slice(),...(r.tile?{tile:r.tile}:{})})),ov:{},hulls:[],doors:[],outT:c.outT?c.outT.slice():null,outO:c.outO?c.outO.slice():null,obj:c.obj.slice(),diff:'creador',scen:'creador',seed:c.seed||1,opts:{},custom:true};
  g.cells=range(N*N).filter(i=>g.mask[i]);g.people=edPeople(c);g.victim=c.vic.name.trim()||'la víctima';g.vg=c.vic.g;g.pos=c.pos.slice();
  g.radj=g.rooms.map(()=>[]);for(const i of g.cells)for(const j of nbs(N,i))if(g.mask[j]&&g.room[j]!==g.room[i]&&g.radj[g.room[i]]&&!g.radj[g.room[i]].includes(g.room[j]))g.radj[g.room[i]].push(g.room[j]);
  const vr=g.pos[0]>=0?g.room[g.pos[0]]:-1,inV=range(N).filter(p=>p&&g.pos[p]>=0&&g.room[g.pos[p]]===vr);g.murderer=inV.length===1?inV[0]:-1;
  g.clues=c.clues.map(strip);g.reserve=c.reserve.map(strip);g.amb=(c.amb||[]).filter(a=>a.tx&&a.tx.trim()&&a.p<N).map(a=>({p:a.p,tx:a.tx.trim()}));
  const M=c.mech||{};if(M.weapon){g.weapon={name:M.weapon.name,icon:M.weapon.icon,cell:M.weapon.cell};g.pos.push(M.weapon.cell)}if(M.liar!=null)g.opts.liar=true;
  if(M.wit){g.witness={cell:M.wit.cell,name:String(M.wit.name||'').trim()||'el testigo',g:M.wit.g==='f'?'f':'m',av:M.wit.av};if(M.wit.cell>=0&&g.mask[M.wit.cell])g.obj[M.wit.cell]='testigo'}
  if(M.alibi)g.opts.alibi=true;if(M.hora)g.opts.hora=true;
  if(M.reloj){g.opts.reloj=true;g.kill=(M.reloj.kill||[]).slice();g.kd=(M.reloj.kd||[]).slice();g.kiv=M.reloj.kiv||edKivDef(N);g.night=0}
  if(M.ev&&M.ev.length)g.evidence=M.ev.map((e,k)=>{const t=edTrait(e.trait)||TRAITS[0];return{cell:e.cell,trait:t[0],label:t[1],gen:t[2],kind:e.k,p:e.p,n:k+1}});
  edScen(c);return g}
/* ---------- casos nuevos ---------- */
function edBlank(N,out){edSeedRnd();const th=out?'claro':'salon',ppl=NAME_POOL(N-1).map(([n,g])=>({name:n,g,job:'',av:null})),v=pick(VICTIMS);
  const c={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),v:1,est:store.get(THEME_K,'clasico'),title:'',story:'',place:'',N,out:!!out,bg:out?'bosqueBg':'',dress:'',
    mask:Array(N*N).fill(1),room:Array(N*N).fill(0),rooms:[{th,n:THEMES[th].n.slice()}],obj:Array(N*N).fill(null),
    vic:{name:v[0],g:v[2],av:null},ppl,pos:Array(N).fill(-1),clues:[],reserve:[],target:'medio',seed:edRand(),d:Date.now()};
  c.vic.av=edAv(c.vic.g,c.vic.name,'');c.ppl.forEach(x=>x.av=edAv(x.g,x.name,''));return c}
function edFromGame(g,kind){const N=g.N,sc=g.scen?SCEN[g.scen]:null,out=!!(sc&&sc.out);
  const c={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),v:1,est:store.get(THEME_K,'clasico'),title:sc?sc.title:'Un crimen en la casa',story:'',place:sc?sc.short:'',N,out,bg:out?sc.bg:'',dress:sc&&sc.dress||'',
    mask:g.mask.map(x=>x?1:0),room:g.room.slice(),rooms:g.rooms.map(r=>({th:r.th,n:r.n.slice()})),obj:g.obj.map(o=>o==='testigo'||o==='sangre'?null:o),
    vic:{name:g.victim,g:g.vg,av:g.people[0].av},ppl:g.people.slice(1).map(x=>({name:x.name,g:x.g,job:x.job||'',av:x.av})),pos:g.pos.slice(0,N),
    clues:g.clues.filter(x=>x.t!=='was'&&(g.witness||x.t!=='wit')).map(strip),reserve:(g.reserve||[]).filter(x=>x.t!=='was'&&x.t!=='ev'&&(g.witness||x.t!=='wit')).map(strip),target:CFG[kind]?kind:'medio',seed:g.seed,from:kind,d:Date.now()};
  if(!c.clues.some(x=>x.t==='given'))c.clues.unshift({t:'given',p:0,cell:c.pos[0]});
  // mecánicas que ya sabe hacer el creador: arma, mentiroso, testigo y pistas físicas
  const lie=c.clues.find(x=>x.lie),ev=(g.evidence||[]).slice().sort((a,b)=>a.n-b.n);
  if(g.weapon||lie||g.witness||ev.length)c.mech={...(g.weapon?{weapon:{name:g.weapon.name,icon:g.weapon.icon,cell:g.weapon.cell}}:{}),...(lie?{liar:lie.p}:{}),
    ...(g.witness?{wit:{cell:g.witness.cell,name:g.witness.name,g:g.witness.g,av:g.witness.av}}:{}),...(ev.length?{ev:ev.map(e=>({p:e.p,trait:e.trait,cell:e.cell,k:e.kind}))}:{})};
  if(ev.length)edEvSync(c);
  // entrega 6: coartadas (declaraciones same con alibi) y «una hora antes» (cada declaración de las 22:00 pasa a una casilla de esa sala, la más cercana a donde estaba a las 23:00)
  if(c.clues.some(x=>x.alibi)||(g.opts&&g.opts.alibi)){c.mech=c.mech||{};c.mech.alibi=1}else c.reserve=c.reserve.filter(x=>!x.alibi);
  {const was=g.clues.filter(x=>x.t==='was');if(was.length||(g.opts&&g.opts.hora)){c.mech=c.mech||{};const at=Array(N).fill(-1),d=(a,b)=>Math.abs(Math.floor(a/N)-Math.floor(b/N))+Math.abs(a%N-b%N);
    for(const x of was){const i=c.pos[x.p],cs=range(N*N).filter(j=>c.mask[j]&&c.room[j]===x.R&&!(c.obj[j]&&!canStand(c.obj[j]))&&!at.includes(j)).sort((a,b)=>d(a,i)-d(b,i)||a-b);if(cs.length)at[x.p]=cs[0]}
    c.mech.hora={at};edWasSync(c)}}
  if(!g.weapon){c.clues=c.clues.filter(x=>x.p!==N&&x.q!==N);c.reserve=c.reserve.filter(x=>x.p!==N&&x.q!==N)}return c}
/* ---------- comprobaciones ---------- */
function edIssues(c){const N=c.N,L=[],P=edPeople(c),nm2=p=>P[p].low;
  if(c.rooms.length<2)L.push(['err',`Pinta al menos dos ${c.out?'zonas':'habitaciones'}: el asesino tiene que estar a solas con la víctima y los demás, en otra parte.`]);
  const un=range(N).filter(p=>c.pos[p]<0);if(un.length)L.push(['err',un.length===N?'Coloca a la víctima y a los sospechosos en el plano (herramienta «Personas»).':`Falta colocar a ${un.map(nm2).join(', ')}.`]);
  for(let p=0;p<N;p++)for(let q=p+1;q<N;q++){const a=c.pos[p],b=c.pos[q];if(a<0||b<0)continue;
    if(Math.floor(a/N)===Math.floor(b/N))L.push(['err',`${cap(nm2(p))} y ${nm2(q)} están en la misma fila.`]);if(a%N===b%N)L.push(['err',`${cap(nm2(p))} y ${nm2(q)} están en la misma columna.`])}
  range(N).forEach(p=>{const i=c.pos[p];if(i>=0&&c.obj[i]&&!canStand(c.obj[i]))L.push(['err',`${cap(nm2(p))} está sobre ${OB[c.obj[i]][1]}, que no se puede pisar.`])});
  if(c.pos[0]>=0){const vr=c.room[c.pos[0]],k=range(N).filter(p=>p&&c.pos[p]>=0&&c.room[c.pos[p]]===vr).length;
    if(!k&&!un.length)L.push(['err','Nadie acompaña a la víctima: el asesino tiene que estar en su misma '+(c.out?'zona':'habitación')+'.']);
    if(k>1)L.push(['err',`Hay ${k} sospechosos en ${c.out?'la zona':'la habitación'} de la víctima; tiene que haber solo uno, el asesino.`])}
  if(!c.vic.name.trim())L.push(['err','La víctima no tiene nombre.']);if(c.ppl.some(x=>!x.name.trim()))L.push(['err','Hay sospechosos sin nombre.']);
  const ini={};P.slice(1).forEach(x=>{(ini[x.ini]=ini[x.ini]||[]).push(x.name)});Object.values(ini).forEach(v=>{if(v.length>1)L.push(['warn',`${v.join(' y ')} empiezan por la misma letra: sus peones serán iguales.`])});
  c.rooms.forEach((rm,R)=>{const cells=range(N*N).filter(i=>c.mask[i]&&c.room[i]===R);if(!cells.length)return;const seen=new Set([cells[0]]),st=[cells[0]];
    while(st.length){const x=st.pop();for(const j of nbs(N,x))if(c.mask[j]&&c.room[j]===R&&!seen.has(j)){seen.add(j);st.push(j)}}
    if(seen.size<cells.length)L.push(['warn',`${cap(rm.n[0]+' '+rm.n[1])} está partid${rm.n[0]==='la'||rm.n[0]==='las'?'a':'o'} en varios trozos; quien juegue lo verá como una sola ${c.out?'zona':'habitación'}.`])});
  edMechIssues(c,L,nm2);
  return L}
function edCheck(){const c=ED;edEvSync(c);edWasSync(c);edRelojTidy(c);const iss=edIssues(c),err=iss.filter(x=>x[0]==='err');const r={iss,state:'err',false:[]};
  if(err.length){edChk=r;return r}
  // r.false: las que no valen en la solución del autor (una normal que no se cumple, o la mentira si resulta ser verdad)
  const g=edGame(c),cl=g.clues;r.false=c.clues.map((x,k)=>holds(g,x,g.pos)===!x.lie?-1:k).filter(k=>k>=0);
  if(cl.filter(x=>x.t!=='given'&&!x.lie).length===0){r.state='nocl';edChk=r;return r}
  if(g.opts.liar&&!cl.some(x=>x.lie)){r.state='nolie';edChk=r;return r}
  const s=edSolveM(g,cl.map(strip),2,90000),same=a=>a.every((v,k)=>v===g.pos[k]);
  if(s.count>=2){r.state='multi';r.alt=s.sols.find(a=>!same(a))||null}
  else if(!s.complete){r.state='big'}
  else if(s.count===0)r.state='none';
  else{r.state=same(s.sols[0])?'ok':'other';r.alt=s.sols.find(a=>!same(a))||null}
  if(r.state==='ok'){r.est=estimateDiff(g,cl.filter(x=>!x.lie).map(strip));
    // contrarreloj: tras cada muerte tiene que seguir habiendo una sola solución
    if(edM(c).reloj){r.steps=edRelojSteps(c,g);if(r.steps.some(x=>x===false))r.state='reloj'}}
  edChk=r;return r}
const ED_ST={ok:['ok','✓ Solución única'],multi:['warn','⚠ Hay más de una solución'],none:['err','✕ Las declaraciones se contradicen'],other:['err','✕ La única solución no es la tuya'],
  nocl:['warn','Faltan las declaraciones'],nolie:['warn','Falta la mentira'],reloj:['warn','⚠ La contrarreloj no se sostiene'],big:['warn','⚠ Demasiadas posibilidades'],err:['err','✕ El caso no está completo']};
function edStatusHTML(){const r=edChk;if(!r)return'';const[k,t]=ED_ST[r.state];
  const sub=r.state==='err'?esc(r.iss.find(x=>x[0]==='err')[1]):r.state==='ok'?`Dificultad estimada: <b>${ED_LV[r.est.level-1]}</b>`:r.state==='nocl'?'Escríbelas o pulsa «Generar declaraciones»':r.state==='nolie'?'Escríbela en la pestaña «Mecánicas»':r.state==='reloj'?'Tras alguna muerte hay varias soluciones: cambia el orden en «Mecánicas»':r.state==='multi'?'Añade o cambia declaraciones':r.state==='big'?'Añade declaraciones para poder comprobarlo':'Revisa las declaraciones marcadas';
  return`<button class="edst ${k}" id="edSt"><b>${t}</b><span>${sub}</span></button>`}
function edRecheck(now){clearTimeout(edT);const go=()=>{edCheck();edSave();const s=$('#edStW');if(s)s.innerHTML=edStatusHTML();if(edTab==='decl'||edTab==='probar')edPane()};if(now)go();else edT=setTimeout(go,260)}
/* ---------- tablero del editor ---------- */
function edBoardHTML(c,place,mark,mcol,opt={}){G=edGame(c);const N=c.N,bad=new Set();
  if(!opt.h22)for(let p=0;p<N;p++)for(let q=p+1;q<N;q++){const a=place[p],b=place[q];if(a>=0&&b>=0&&(Math.floor(a/N)===Math.floor(b/N)||a%N===b%N)){bad.add(p);bad.add(q)}}
  if(!opt.h22)place.forEach((i,p)=>{if(i>=0&&c.obj[i]&&!canStand(c.obj[i]))bad.add(p)});
  let s=boardSVG(G,place,{bad});let o=`<g transform="translate(${PAD} ${PAD})"><defs><pattern id="edhat" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="rgba(20,16,20,.18)"/><path d="M0 0v12" stroke="rgba(255,255,255,.35)" stroke-width="2.5"/></pattern></defs>`;
  for(let i=0;i<N*N;i++){const x=(i%N)*CS,y=Math.floor(i/N)*CS;
    if(!c.mask[i])o+=`<rect x="${x+2}" y="${y+2}" width="${CS-4}" height="${CS-4}" fill="${(c.outT&&c.outT[i])||(c.outO&&c.outO[i])?'none':'url(#edhat)'}" stroke="rgba(255,255,255,.55)" stroke-dasharray="5 4" stroke-width="1.5"/>`;
    else if(edTab==='plano'&&edTool==='rooms'&&c.room[i]===edSel)o+=`<rect x="${x+2}" y="${y+2}" width="${CS-4}" height="${CS-4}" fill="rgba(255,214,64,.30)" stroke="#e0a800" stroke-width="3" stroke-dasharray="8 5"/>`;
    {const E=edM(c).ev||[],k=E.findIndex(e=>e.cell===i);if(k>=0)o+=`<g transform="translate(${x+25} ${y}) scale(.6)">${evMarker(k+1)}</g>`}
    // 22:00: el plano en penumbra (salvo donde hay alguien) y, en un círculo, dónde estaba a las 23:00 la persona elegida
    if(opt.h22&&c.mask[i]&&!place.includes(i))o+=`<rect x="${x}" y="${y}" width="${CS}" height="${CS}" fill="rgba(18,28,84,.30)"/>`;
    if(mark&&mark.has(i))o+=`<circle cx="${x+CS/2}" cy="${y+CS/2}" r="27" fill="none" stroke="${mcol||'#e8263c'}" stroke-width="4" stroke-dasharray="6 4"/>`;
    if(opt.h22&&opt.ghost===i)o+=`<circle cx="${x+CS/2}" cy="${y+CS/2}" r="21" fill="rgba(255,255,255,.55)" stroke="#fff" stroke-width="3" stroke-dasharray="4 3"/><text x="${x+CS/2}" y="${y+CS/2+5}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#18204f">23:00</text>`}
  for(let i=0;i<N*N;i++){const x=(i%N)*CS,y=Math.floor(i/N)*CS;o+=`<rect data-c="${i}" x="${x}" y="${y}" width="${CS}" height="${CS}" fill="transparent"/>`}
  return s.slice(0,s.lastIndexOf('</svg>'))+o+'</g></svg>'}
function edDrawBoard(){const b=$('#edBoard');if(b)b.innerHTML=edHour&&edM(ED).hora?edHoraBoardHTML(ED):edBoardHTML(ED,edSol(ED))}
/* ---------- cambios sobre el plano ---------- */
function edCleanRooms(){const c=ED;let R=c.rooms.length;
  while(R--){if(R===edSel&&c.rooms.length>1)continue;if(c.rooms.length>1&&!c.room.some((x,i)=>c.mask[i]&&x===R))edDropRoom(R)}
  if(edSel>=c.rooms.length)edSel=c.rooms.length-1}
function edDropRoom(R){const c=ED;c.rooms.splice(R,1);c.room=c.room.map(x=>x===R?-1:x>R?x-1:x);
  c.clues=c.clues.filter(x=>x.R!==R).map(x=>x.R!=null&&x.R>R?{...x,R:x.R-1}:x);c.reserve=c.reserve.filter(x=>x.R!==R).map(x=>x.R!=null&&x.R>R?{...x,R:x.R-1}:x);if(edSel>R)edSel--;
  // casillas huérfanas: a la sala de un vecino
  for(let t=0;t<c.N*c.N&&c.room.some((x,i)=>c.mask[i]&&x<0);t++)c.room.forEach((x,i)=>{if(c.mask[i]&&x<0){const n=nbs(c.N,i).find(j=>c.mask[j]&&c.room[j]>=0);if(n!==undefined)c.room[i]=c.room[n]}});
  c.room=c.room.map((x,i)=>c.mask[i]&&x<0?0:x)}
function edSetPos(p,i){const c=ED,o=c.pos.indexOf(i);if(o>=0&&o!==p)c.pos[o]=-1;c.pos[p]=i;const gc=c.clues.find(x=>x.t==='given');if(p===0&&gc)gc.cell=i}
let edOutK=null;
const ED_OUTOB=['arbol','pino','abeto','olivo','sauce','palmera','cipres','matorral','rosal','girasoles','helechos','setas','calabazas','cactus','roca','cocheX','furgoneta','moto','bicicleta','tractor','carruaje','carro','farola','poste','hidrante','cabina','buzon','columpio','fuente','pozo','abrevadero','carretilla','colmenas','valla','contenedor','espantapajaros','tienda','hoguera','lena','juncos','boya','tumba','cruz','angel','sombrilla'];
function edApply(i,first){const c=ED,N=c.N;if(edHour&&edM(c).hora)return edHoraApply(i,first);
  if(edTool==='rooms'){if(!c.mask[i]){if(first)say('Esa casilla está fuera del mapa: actívala con «Fuera del mapa».',true);return false}if(c.room[i]===edSel)return false;c.room[i]=edSel;return true}
  if(edTool==='mask'&&edOutK){if(c.mask[i]){if(first)say('Esa casilla es del mapa: para pintarla de exterior, sácala primero con «Forma del mapa».',true);return false}
    if(edOutK.startsWith('o:')){if(!c.outO)c.outO=Array(N*N).fill(null);const o=edOutK.slice(2),k=o==='-'?'':o;if(first&&c.outO[i]===k&&k)edPaint.del=true;const v=edPaint.del?'':k;if(c.outO[i]===v)return false;c.outO[i]=v;return true}
    if(!c.outT)c.outT=Array(N*N).fill(null);if(edOutK==='-'){if(!c.outT[i]&&!(c.outO&&c.outO[i]!=null))return false;c.outT[i]=null;if(c.outO)c.outO[i]=null;return true}const k=edOutK;if(c.outT[i]===k)return false;c.outT[i]=k;return true}
  if(edTool==='mask'){if(first)edPaint.to=!c.mask[i];const to=edPaint.to;if(!!c.mask[i]===to)return false;
    if(!to){if(c.mask.filter(Boolean).length<=1)return false;c.mask[i]=0;c.room[i]=-1;c.obj[i]=null;const p=c.pos.indexOf(i);if(p>=0)c.pos[p]=-1;const M=edM(c),W=M.weapon;if(W&&W.cell===i)W.cell=-1;if(M.wit&&M.wit.cell===i)M.wit.cell=-1;(M.ev||[]).forEach(e=>{if(e.cell===i)e.cell=-1});if(M.hora)M.hora.at=M.hora.at.map(x=>x===i?-1:x)}
    else{c.mask[i]=1;if(c.outT)c.outT[i]=null;if(c.outO)c.outO[i]=null;const n=nbs(N,i).find(j=>c.mask[j]&&c.room[j]>=0);c.room[i]=n!==undefined?c.room[n]:Math.min(edSel,c.rooms.length-1)}return true}
  if(!first)return false;
  if(!c.mask[i]){say('Esa casilla está fuera del mapa.',true);return false}
  if(edTool==='obj'){const p=c.pos.indexOf(i);
    if(edErase||c.obj[i]===edObj){if(!c.obj[i])return false;c.obj[i]=null;return true}
    if(p>=0&&!canStand(edObj)){say(`Ahí está ${edPeople(c)[p].low}: primero quítal${edPeople(c)[p].g==='f'?'a':'o'} o elige algo que se pueda pisar.`,true);return false}
    {const W=edM(c).weapon;if(W&&W.cell===i&&!canStand(edObj)){say(`Ahí está ${W.name}: primero quítala o elige algo que se pueda pisar.`,true);return false}}
    {const M=edM(c),k=(M.ev||[]).findIndex(e=>e.cell===i);if(M.wit&&M.wit.cell===i){say(`Ahí está ${M.wit.name||'el testigo'}: el testigo tiene que estar en una casilla sin muebles.`,true);return false}
      if(k>=0&&!canStand(edObj)){say(`Ahí está el indicio ${k+1}: elige algo que se pueda pisar o mueve el indicio.`,true);return false}}
    c.obj[i]=edObj;return true}
  if(edTool==='ppl'){const W=edM(c).weapon;{const M=edM(c),k=(M.ev||[]).findIndex(e=>e.cell===i);
      if(M.wit&&M.wit.cell===i){say(`Ahí está ${M.wit.name||'el testigo'}, el testigo: nadie más pudo estar en su casilla.`,true);return false}
      if(k>=0){say(`Ahí está el indicio ${k+1}: su casilla tiene que quedar libre.`,true);return false}}
    if(c.obj[i]&&!canStand(c.obj[i])){say(`Ahí hay ${OB[c.obj[i]][1]}: ${edWho===N?'el arma tiene que ir en una casilla que se pueda pisar':'nadie puede estar encima'}.`,true);return false}
    if(edWho===N&&W){if(W.cell===i){W.cell=-1;return true}const p=c.pos.indexOf(i);if(p>=0){say(`Ahí está ${edPeople(c)[p].low}: el arma tiene que ir en una casilla libre.`,true);return false}W.cell=i;return true}
    if(c.pos[edWho]===i){c.pos[edWho]=-1;return true}edSetPos(edWho,i);if(W&&W.cell===i){W.cell=-1;say(`Has puesto a ${edPeople(c)[edWho].low} donde estaba el arma: vuelve a colocarla.`)}
    {const P=edPeople(c),L=edM(c).hora?range(N).filter(q=>q>0&&edHoraFix(c,q,false)):[];if(L.length)say(`${cap(L.map(q=>P[q].low).join(' y '))} ya no ${L.length>1?'podían':'podía'} estar donde ${L.length>1?'estaban':'estaba'} a las 22:00 (en una hora solo se pasa a una ${edHab(c)} contigua): ${L.length>1?'los':'l'+(P[L[0]].g==='f'?'a':'o')} he quitado de esa hora. Vuelve a colocar${L.length>1?'los':'l'+(P[L[0]].g==='f'?'a':'o')} en el modo «22:00».`)}
    const nx=range(N).map(k=>(edWho+1+k)%N).find(p=>c.pos[p]<0);if(nx!==undefined)edWho=nx;else if(W&&W.cell<0)edWho=N;return true}
  return false}
function edBindBoard(){const b=$('#edBoard');if(!b)return;
  const cellAt=e=>{const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest&&el.closest('#edBoard [data-c]');return t?+t.dataset.c:-1};
  b.onpointerdown=e=>{const i=cellAt(e);if(i<0)return;say('');edPaint={last:i,ch:false};const ch=edApply(i,true);edPaint.ch=ch;if(ch)edDrawBoard();
    if(!edHour&&(edTool==='rooms'||edTool==='mask')){try{b.setPointerCapture(e.pointerId)}catch(x){}}else{edEnd()}};
  b.onpointermove=e=>{if(!edPaint||edHour||(edTool!=='rooms'&&edTool!=='mask'))return;const i=cellAt(e);if(i<0||i===edPaint.last)return;edPaint.last=i;if(edApply(i,false)){edPaint.ch=true;edDrawBoard()}e.preventDefault()};
  const edEnd=()=>{if(!edPaint)return;const ch=edPaint.ch;edPaint=null;if(ch){edCleanRooms();edDrawBoard();edPanel();edRecheck()}};
  b.onpointerup=edEnd;b.onpointercancel=edEnd}
/* ---------- pantallas ---------- */
/* estilo del caso: el creador lo elige y el caso se juega siempre con él ('' = el de cada jugador) */
const ED_STYLES=()=>[...THEMES_UI.map(t=>t[0]),...DAILY_STYLES.filter(k=>!THEMES_UI.some(t=>t[0]===k))];
const edStyleOk=k=>typeof k==='string'&&ED_STYLES().includes(k);
function edStyle(){const own=store.get(THEME_K,'clasico'),t=ED&&edStyleOk(ED.est)?ED.est:own;if(window.MTHEME!==t)applyTheme(t,t===own)}
function creadorHome(){S=null;G=null;clearInterval(window.__mt);ED=null;closeSheet();{const own=store.get(THEME_K,'clasico');if(window.MTHEME!==own)applyTheme(own)}const L=edLoad().list;
  $('#app').innerHTML=`<div class="top"><div><h1>Creador de casos</h1><div class="case">Diseña un caso, comprueba que tiene una sola solución y juégalo</div></div><button class="btn" id="edHome">Volver</button></div>
  <div class="menu edmenu"><button class="hm" id="edNew"><b>Caso en blanco ›</b><span>Elige el tamaño y dibuja el plano desde cero</span></button>
  <button class="hm" id="edGen"><b>Partir de un caso generado ›</b><span>El juego crea un caso con una semilla y tú lo retocas</span></button>
  <button class="hm" id="edPz"><b>Pintor de piezas ›</b><span>Muebles y suelos en píxeles, y la galería que comparten todos los autores</span></button>
  <button class="hm" id="edCom"><b>Casos de la comunidad ›</b><span>Juega y valora los casos que han publicado otros autores</span></button></div>
  <h2 class="sec">Tus casos</h2>${L.length?`<div class="edlist">${L.map(x=>`<article class="edcase"><div class="edth">${edThumb(x)}</div><div><h3>${esc(x.title.trim()||'Caso sin título')}</h3><small>${x.N}×${x.N} · ${x.out?'exterior':'interior'} · ${new Date(x.d).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}${x.st?' · '+(x.st==='ok'?'✓ listo':'en obras'):''}${x.pub?` · <b class="cpubb">publicado ${x.pub.code}</b>`:x.unpub?` · despublicado (${x.unpub.code})`:''}</small>
    <div class="nbtools"><button class="btn pri" data-eo="${x.id}">Abrir</button><button class="btn" data-ec="${x.id}">Duplicar</button><button class="btn" data-ex="${x.id}">Borrar</button></div></div></article>`).join('')}</div>`:'<div class="story"><p>Todavía no has creado ningún caso. Se guardan solos en este navegador mientras los editas.</p></div>'}`;
  $('#edHome').onclick=()=>{start();scrollTo(0,0)};
  $('#edNew').onclick=edNewSheet;$('#edGen').onclick=edGenSheet;$('#edPz').onclick=pzHome;$('#edCom').onclick=comHome;
  $('#app').querySelectorAll('[data-eo],[data-ec],[data-ex]').forEach(b=>b.onclick=()=>{const s=edLoad(),id=b.dataset.eo||b.dataset.ec||b.dataset.ex,x=s.list.find(y=>y.id===id);if(!x)return;
    if(b.dataset.eo)edOpen(JSON.parse(JSON.stringify(x)));
    else if(b.dataset.ec){const y=JSON.parse(JSON.stringify(x));y.id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);y.title=(y.title.trim()||'Caso sin título')+' (copia)';delete y.pub;delete y.unpub;s.list.unshift(y);store.set(ED_K,s);creadorHome()}
    else confirmBox('¿Borrar el caso?',`«${esc(x.title.trim()||'Caso sin título')}» se borrará de este navegador y no se puede deshacer.${x.pub?` Seguirá publicado como ${x.pub.code}; puedes retirarlo desde «Casos de la comunidad», filtro «Míos».`:''}`,'Borrar','Cancelar',()=>{const s2=edLoad();s2.list=s2.list.filter(y=>y.id!==id);store.set(ED_K,s2);creadorHome()})});
  scrollTo(0,0)}
function edThumb(c){try{const g=edGame(c);return withStyle(edStyleOk(c.est)?c.est:null,()=>boardSVG(g,c.pos,{}))}catch(e){return''}}
/* dibuja con otro estilo sin cambiar el de la pantalla */
function withStyle(t,fn){const cur=window.MTHEME;if(!t||t===cur)return fn();window.MTHEME=t;setBoardTheme(t);try{return fn()}finally{window.MTHEME=cur;setBoardTheme(cur)}}
function edNewSheet(){sheetStack=[];let N=7,out=false;
  const body=()=>`<p>Después podrás cambiarlo todo.</p><h3 class="sec">Tamaño del tablero</h3><div class="edseg" id="esN">${range(ED_MAX-ED_MIN+1).map(k=>k+ED_MIN).map(n=>`<button class="tab${n===N?' on':''}" data-n="${n}">${n}×${n}</button>`).join('')}</div>
    <p class="note">${N} filas y ${N} columnas: la víctima y ${N-1} sospechosos, uno por fila y columna.</p>
    <h3 class="sec">Tipo de mapa</h3><div class="edseg" id="esO"><button class="tab${out?'':' on'}" data-o="0">Interior</button><button class="tab${out?' on':''}" data-o="1">Exterior</button></div>
    <p class="note">${out?'Zonas al aire libre separadas por sendas; las cubiertas (cabaña, iglesia…) llevan muros.':'Habitaciones separadas por muros, como una casa.'}</p>
    <div class="tools"><button class="btn pri big" id="esGo">Crear el caso ▶</button></div>`;
  const draw=()=>{sheet('Caso en blanco',body());$('#esN').onclick=e=>{const b=e.target.closest('[data-n]');if(b){N=+b.dataset.n;draw()}};$('#esO').onclick=e=>{const b=e.target.closest('[data-o]');if(b){out=b.dataset.o==='1';draw()}};
    $('#esGo').onclick=()=>{closeSheet();edOpen(edBlank(N,out))}};draw()}
function edGenSheet(){sheetStack=[];let kind='medio',seed=edRand();
  const draw=()=>{sheet('Partir de un caso generado',`<p>Elige el tipo de caso y una semilla. Con la misma semilla sale siempre el mismo caso.</p>
    <h3 class="sec">Tipo</h3><div class="edseg wrap" id="egK">${ED_KINDS.map(([k,l])=>`<button class="tab${k===kind?' on':''}" data-k="${k}">${l}</button>`).join('')}</div>
    <h3 class="sec">Semilla</h3><div class="edrow"><input id="egS" class="codein" inputmode="numeric" maxlength="5" value="${String(seed).padStart(5,'0')}" aria-label="Semilla"><button class="btn" id="egR" aria-label="Otra semilla al azar">🎲</button></div><p class="cerr" id="egE" role="alert"></p>
    <div class="tools"><button class="btn pri big" id="egGo">Generar y editar ▶</button></div>
    <h3 class="sec">O parte del código de un caso</h3><p class="note">Pega el código de expediente de cualquier caso, también del caso del día, y lo tendrás en el creador para cambiarle lo que quieras: el estilo, los nombres, las declaraciones…</p><div class="edrow"><input id="egC" class="codein" maxlength="22" placeholder="HOM-AL2-1817-88731" aria-label="Código de expediente" autocapitalize="characters"><button class="btn" id="egCgo">Abrir ▶</button></div><p class="cerr" id="egCE" role="alert"></p>`);
    $('#egK').onclick=e=>{const b=e.target.closest('[data-k]');if(b){seed=+$('#egS').value||seed;kind=b.dataset.k;draw()}};
    $('#egCgo').onclick=async()=>{const v=$('#egC').value.trim(),E=$('#egCE');if(/^COM-/i.test(v)){E.textContent='Ese es el código de un caso de la comunidad: ábrelo desde «Casos de la comunidad».';return}
      const r=parseCode(v);if(r.err){E.textContent=r.err;return}const kind=r.diff==='diario'||r.diff==='agatha'?r.sc:r.diff;if(!kind||!(CFG[kind]||SCEN[kind])){E.textContent='Ese caso no se puede abrir en el creador.';return}
      const b=$('#egCgo');b.disabled=true;b.textContent='Generando…';const o=r.opts||{};
      const g=await genAsync([r.diff,r.seed,r.sc||undefined,{weapon:!!o.weapon,liar:!!o.liar,wit:!!o.wit,ev:!!o.ev,alibi:!!o.alibi,hora:!!o.hora,...(o.v>=2?{v:o.v}:{}),...(o.dani?{dani:true}:{}),...(o.lucia?{lucia:true}:{})}]);closeSheet();
      const c=edFromGame(g,kind);c.title=c.title+' · '+r.code;c.est=r.theme;c.fromCode=r.code;
      // contrarreloj: el mismo orden de muertes que en la partida (setupReloj sobre el caso generado)
      if(o.reloj){const keep=G;G=g;try{setupReloj();c.mech=c.mech||{};c.mech.reloj={kill:g.kill.slice(),kd:(g.kd||[]).slice(),kiv:g.kiv}}catch(x){}G=keep}
      edOpen(c)};
    $('#egR').onclick=()=>{seed=edRand();$('#egS').value=String(seed).padStart(5,'0')};
    $('#egGo').onclick=async()=>{const v=$('#egS').value.trim();if(!/^\d{1,5}$/.test(v)||+v<1){$('#egE').textContent='La semilla son cinco cifras, de 00001 a 99999.';return}
      seed=+v;$('#egGo').disabled=true;$('#egGo').textContent='Generando…';
      const g=CFG[kind]?await genAsync([kind,seed,undefined,genV()===2?{v:2}:{}]):await genAsync(['diario',seed,kind,genV()===2?{v:2}:{}]);closeSheet();
      const c=edFromGame(g,kind);c.title=c.title+' · '+String(seed).padStart(5,'0');edOpen(c)}};draw()}
function edOpen(c){ED=c;c.amb=c.amb||[];pzEnsure(c);edTab='plano';edTool='rooms';edSel=0;edWho=0;edAltOn=false;edChk=null;
  if(!c.ppl.every(x=>x.av))c.ppl.forEach(x=>{if(!x.av)x.av=edAv(x.g,x.name,c.dress)});
  edCheck();edSave();edScreen();scrollTo(0,0)}
function edBack(){if(!ED){creadorHome();return}G=null;S=null;edTab='probar';edScreen();scrollTo(0,0)}
const ED_TABS=[['plano','Plano'],['gente','Personas'],['historia','Historia'],['mec','Mecánicas'],['decl','Declaraciones'],['probar','Probar']];
function edScreen(){const c=ED;edStyle();
  $('#app').innerHTML=`<div class="top"><div><h1 class="edh1">${esc(c.title.trim()||'Caso sin título')}</h1><div class="case">Creador de casos · ${c.N}×${c.N} · ${c.out?'exterior':'interior'}</div></div><button class="btn" id="edExit">Salir</button></div>
  <nav class="edtabs" role="tablist">${ED_TABS.map(([k,l])=>`<button class="tab${k===edTab?' on':''}" data-et="${k}" role="tab" aria-selected="${k===edTab}">${l}</button>`).join('')}</nav><div class="edsticky" id="edStW">${edStatusHTML()}</div>
  <div id="edPane"></div><div class="status" id="status" role="status"></div>`;
  $('#edExit').onclick=()=>{edSave();creadorHome()};
  $('#app').querySelector('.edtabs').onclick=e=>{const b=e.target.closest('[data-et]');if(!b)return;edTab=b.dataset.et;$('#app').querySelectorAll('[data-et]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});say('');edPane()};
  $('#edStW').onclick=e=>{const to=edChk&&(edChk.state==='nolie'||edChk.state==='reloj')?'mec':'decl';if(e.target.closest('#edSt')&&edTab!==to){edTab=to;edScreen()}};
  edPane()}
function edPane(){const p=$('#edPane');if(!p)return;p.onclick=p.oninput=null;edScen(ED);
  if(edTab==='plano')edPlano(p);else if(edTab==='gente')edGente(p);else if(edTab==='historia')edHistoria(p);else if(edTab==='decl')edDecl(p);else if(edTab==='mec')edMec(p);else edProbar(p)}
/* ---- pestaña Plano ---- */
function edPlano(p){const c=ED,hh=!!edM(c).hora;if(!hh)edHour=0;
  // con «una hora antes», el plano tiene dos horas: 23:00 (la solución) y 22:00 (dónde estaban una hora antes)
  const hr=hh?`<div class="edseg edhour" id="edHr" role="tablist"><button class="tab${edHour?'':' on'}" data-h="0">23:00 · el crimen</button><button class="tab${edHour?' on':''}" data-h="1">22:00 · una hora antes</button></div>`:'';
  p.innerHTML=`${hr}${edHour?'':`<div class="edtools" role="toolbar">${[['rooms',c.out?'Zonas':'Habitaciones'],['obj','Muebles'],['mask','Fuera del mapa'],['ppl','Personas']].map(([k,l])=>`<button class="tab${k===edTool?' on':''}" data-tool="${k}">${l}</button>`).join('')}</div>`}
  <div class="board edboard${edHour?' h22':edTool==='rooms'||edTool==='mask'?' paint':''}" id="edBoard"></div><div id="edPanel" class="edpanel"></div>
  ${edHour?'':`<details class="rules edset"${c.clues.length?'':' open'}><summary>Tablero: tamaño, tipo y alrededores</summary>
   <div class="edrow"><span>Tamaño</span><button class="btn sm" id="edNm" ${c.N<=ED_MIN?'disabled':''} aria-label="Más pequeño">−</button><b>${c.N}×${c.N}</b><button class="btn sm" id="edNp" ${c.N>=ED_MAX?'disabled':''} aria-label="Más grande">+</button></div>
   <div class="edrow"><span>Tipo</span><div class="edseg" id="edOut"><button class="tab${c.out?'':' on'}" data-o="0">Interior</button><button class="tab${c.out?' on':''}" data-o="1">Exterior</button></div></div>
   <div class="edrow"><span>Alrededores</span><select id="edBg" class="edin">${(c.out?ED_OUT:ED_INT).map(([k,l])=>`<option value="${k}"${k===c.bg?' selected':''}>${l}</option>`).join('')}</select></div>
   <p class="note">Las casillas de fuera del mapa ${c.out?'se rellenan con el paisaje elegido.':'muestran los alrededores; con «Ninguno» quedan vacías.'} En interior, el borde del plano son paredes exteriores; en exterior, es el linde del mapa.</p></details>`}`;
  edDrawBoard();edBindBoard();edPanel();
  if(hh)$('#edHr').onclick=e=>{const b=e.target.closest('[data-h]');if(!b||+b.dataset.h===edHour)return;edHour=+b.dataset.h;if(edHour){const f=range(c.N).slice(1).find(q=>c.pos[q]>=0&&edM(c).hora.at[q]<0)||range(c.N).slice(1).find(q=>c.pos[q]>=0);if(f&&!(edWho2>=1&&edWho2<c.N&&c.pos[edWho2]>=0))edWho2=f}say('');edPlano(p)};
  if(edHour)return;
  p.querySelector('.edtools').onclick=e=>{const b=e.target.closest('[data-tool]');if(!b)return;edTool=b.dataset.tool;say('');edPlano(p)};
  const rs=d=>{const n=c.N+d;if(n<ED_MIN||n>ED_MAX)return;const go=()=>{edResize(n);edScreen()};if(c.clues.length>1)confirmBox('¿Cambiar el tamaño?','Se borrarán las declaraciones y habrá que volver a generarlas.','Cambiar','Cancelar',go);else go()};
  $('#edNm').onclick=()=>rs(-1);$('#edNp').onclick=()=>rs(1);
  $('#edOut').onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;const o=b.dataset.o==='1';if(o===c.out)return;c.out=o;c.bg=o?'bosqueBg':'';if(c.place&&/^(la casa|el bosque|la aldea|la manzana|el puerto|el cementerio|la feria)$/.test(c.place))c.place='';edRecheck(true);edScreen()};
  $('#edBg').onchange=e=>{c.bg=e.target.value;edSave();edDrawBoard()}}
function edPanel(){const c=ED,p=$('#edPanel');if(!p)return;if(edHour&&edM(c).hora){edHoraPanel(p);return}
  if(edTool==='rooms'){p.innerHTML=`<p class="tipb">Elige ${c.out?'una zona':'una habitación'} y pinta las casillas arrastrando el dedo por el plano. Vuelve a tocarla para cambiarle el nombre o el suelo.</p>
    <div class="edchips">${c.rooms.map((rm,R)=>{const n=c.room.filter((x,i)=>c.mask[i]&&x===R).length;return`<button class="edchip${R===edSel?' on':''}" data-r="${R}">${rm.tile&&TILES[rm.tile]?`<i class="tl">${pzIcon({k:'s',id:rm.tile})}</i>`:`<i style="background:linear-gradient(135deg,${THEMES[rm.th].c[0]} 50%,${THEMES[rm.th].c[1]} 50%)"></i>`}<b>${esc(rm.n[2])}</b><small>${n}</small></button>`}).join('')}<button class="edchip add" id="edRadd">+ Nueva</button></div>
    <div class="tools"><button class="btn" id="edRed">Editar ${esc(c.rooms[edSel].n[2])}</button>${c.rooms.length>1?`<button class="btn" id="edRdel">Borrar</button>`:''}</div>`;
    p.querySelector('.edchips').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const R=+b.dataset.r;if(R===edSel){edRoomSheet(R);return}edSel=R;edCleanRooms();edDrawBoard();edPanel()};
    $('#edRadd').onclick=()=>{const used=new Set(c.rooms.map(r=>r.th)),list=c.out?ED_OUTZ.filter(k=>!THEMES[k].wet):ED_HOUSE,th=list.find(k=>!used.has(k))||list[0];
      c.rooms.push({th,n:THEMES[th].n.slice()});edSel=c.rooms.length-1;edDrawBoard();edPanel();say(`Pinta ahora las casillas de ${THEMES[th].n[0]} ${THEMES[th].n[1]}.`)};
    $('#edRed').onclick=()=>edRoomSheet(edSel);
    const d=$('#edRdel');if(d)d.onclick=()=>confirmBox('¿Borrar '+esc(c.rooms[edSel].n[0]+' '+c.rooms[edSel].n[1])+'?','Sus casillas pasan a la sala vecina y se quitan las declaraciones que hablaban de ella.','Borrar','Cancelar',()=>{edDropRoom(edSel);edCleanRooms();edPlano($('#edPane'));edRecheck(true)})}
  else if(edTool==='obj'){const th=THEMES[c.rooms[edSel]?c.rooms[edSel].th:'salon'],sug=[...new Set((th.must||[]).concat(Object.keys(th.b||{}),Object.keys(th.s||{}),Object.keys(c.obj.reduce((a,o)=>(o&&(a[o]=1),a),{}))))].filter(o=>OB[o]&&o!=='testigo'&&o!=='sangre');
    const own=pzStore().mine.map(pzKey).filter(k=>OB[k]&&!sug.includes(k));const usedU=c.obj.filter((o,i,a)=>o&&o.startsWith('u_')&&a.indexOf(o)===i);for(const o of usedU){const j=sug.indexOf(o);if(j>=0)sug.splice(j,1)}sug.splice(0,0,...usedU);sug.push(...own.slice(0,6));
    if(!sug.includes(edObj))sug.unshift(edObj);
    p.innerHTML=`<p class="tipb">${edErase?'Toca un mueble del plano para quitarlo.':`Toca una casilla para poner <b>${esc(OB[edObj][1])}</b> (${OB[edObj][3]?'se puede pisar':'bloquea la casilla'}); tócala otra vez para quitarlo.`}</p>
    <div class="edobjs"><button class="edo${edErase?' on':''}" data-oe="1"><span class="ic">⌫</span><small>Goma</small></button>${sug.slice(0,20).map(o=>`<button class="edo${!edErase&&o===edObj?' on':''}" data-o="${o}" title="${esc(OB[o][0])}"><svg viewBox="0 0 60 60">${OB[o][4]}</svg><small>${esc(OB[o][0])}</small>${OB[o][3]?'<i class="st">pisable</i>':''}</button>`).join('')}<button class="edo more" id="edOall"><span class="ic">…</span><small>Todos</small></button><button class="edo more" id="edOpaint"><span class="ic">🎨</span><small>Pintar uno</small></button></div>`;
    p.querySelector('.edobjs').onclick=e=>{const b=e.target.closest('[data-o],[data-oe]');if(!b)return;if(b.dataset.oe){edErase=!edErase}else{edObj=b.dataset.o;edErase=false}edPanel()};
    $('#edOall').onclick=()=>edObjSheet();$('#edOpaint').onclick=()=>edPaintObj(null)}
  else if(edTool==='mask'){const own=[...new Set(pzStore().mine.filter(d=>d.k==='s').map(d=>d.id).concat((c.outT||[]).filter(k=>k&&k.startsWith('t:')).map(k=>k.slice(2))))].filter(id=>TILES[id]);
    const sw=k=>`<svg viewBox="0 0 60 60"><defs>${k.startsWith('t:')?tilePat('sw'+k.slice(2),k.slice(2),BT[window.MTHEME]||BT.clasico):bpx(BT[window.MTHEME]||BT.clasico,'sw'+k,k)}</defs><rect width="60" height="60" fill="url(#sw${k.startsWith('t:')?k.slice(2):k})"/></svg>`;
    const blk=o=>OB[o]&&!OB[o][3],usedO=[...new Set((c.outO||[]).filter(o=>o&&blk(o)))],ownO=pzStore().mine.filter(d=>d.k==='m'&&!d.st).map(pzKey).filter(blk);
    const sugO=[...new Set(usedO.concat(edOutK&&edOutK.startsWith('o:')&&blk(edOutK.slice(2))?[edOutK.slice(2)]:[],ED_OUTOB.filter(blk),ownO.slice(0,6)))];
    const curO=edOutK&&edOutK.startsWith('o:')&&edOutK!=='o:-'?edOutK.slice(2):null;
    const tip=!edOutK?'Toca o arrastra para sacar casillas del mapa o volver a meterlas. Sirven para dar forma al plano: una L, un patio, un río…':edOutK==='-'?'Toca las casillas de fuera del mapa para devolverlas al fondo general del caso, con su decoración automática.':edOutK==='o:-'?'Toca los objetos de fuera del mapa para quitarlos.':curO?`Toca casillas de fuera del mapa para poner <b>${esc(OB[curO][0])}</b>; tócalo otra vez para quitarlo.`:`Toca o arrastra sobre las casillas de fuera del mapa para pintarlas de <b>${esc((OUT_CAT.find(x=>x[0]===edOutK)||[0,'tu casilla'])[1])}</b>.`;
    p.innerHTML=`<p class="tipb">${tip}</p><h3 class="sec">Suelo</h3>
    <div class="edobjs"><button class="edo${!edOutK?' on':''}" data-ok=""><span class="ic">✂</span><small>Forma del mapa</small></button><button class="edo${edOutK==='-'?' on':''}" data-ok="-"><span class="ic">↺</span><small>Fondo general</small></button>${OUT_CAT.map(([k,l])=>`<button class="edo${edOutK===k?' on':''}" data-ok="${k}">${sw(k)}<small>${l}</small></button>`).join('')}${own.map(id=>`<button class="edo${edOutK==='t:'+id?' on':''}" data-ok="t:${id}">${sw('t:'+id)}<small>${esc((pzGet(id)||{}).n||'Mía')}</small></button>`).join('')}<button class="edo more" id="edOutPaint"><span class="ic">🎨</span><small>Pintar una</small></button></div>
    <h3 class="sec">Objetos</h3>
    <div class="edobjs"><button class="edo${edOutK==='o:-'?' on':''}" data-ok="o:-"><span class="ic">⌫</span><small>Goma</small></button>${sugO.map(o=>`<button class="edo${curO===o?' on':''}" data-ok="o:${o}" title="${esc(OB[o][0])}"><svg viewBox="0 0 60 60">${OB[o][4]}</svg><small>${esc(OB[o][0])}</small></button>`).join('')}<button class="edo more" id="edOutAll"><span class="ic">…</span><small>Todos</small></button><button class="edo more" id="edOutPaintO"><span class="ic">🎨</span><small>Pintar uno</small></button></div>`;
    p.querySelectorAll('.edobjs').forEach(x=>x.onclick=e=>{const b=e.target.closest('[data-ok]');if(!b)return;edOutK=b.dataset.ok||null;edPanel()});
    const back=k=>{if(k)edOutK=k;edTab='plano';edTool='mask';edScreen()};
    $('#edOutPaint').onclick=()=>pzPaint(pzNew('s'),d=>back(d&&d.k==='s'&&d.id?'t:'+d.id:null));
    $('#edOutPaintO').onclick=()=>pzPaint(pzNew('m'),d=>back(d&&d.k==='m'&&d.id&&!d.st&&OB[pzKey(d.id)]?'o:'+pzKey(d.id):null));
    $('#edOutAll').onclick=()=>edObjSheet(o=>{edOutK='o:'+o;edPanel()})}
  else{const P=edPeople(c);p.innerHTML=`<p class="tipb">Esta es la <b>solución</b> del caso. Elige a alguien y toca su casilla: una persona por fila y por columna, y el asesino a solas con la víctima en su ${c.out?'zona':'habitación'}.</p>
    <div class="edchips ppl">${P.map((x,k)=>`<button class="edchip${k===edWho?' on':''}" data-w="${k}"><span class="mi">${avatarSVG(x)}</span><b>${esc(k?x.tag:'Víctima')}</b><small>${c.pos[k]>=0?cellTxt(c.pos[k]):'—'}</small></button>`).join('')}${(W=>W?`<button class="edchip${edWho===c.N?' on':''}" data-w="${c.N}"><span class="mi wp"><svg viewBox="0 0 60 60">${WICON[W.icon]||WICON.hoja}</svg></span><b>Arma</b><small>${W.cell>=0?cellTxt(W.cell):'—'}</small></button>`:'')(edM(c).weapon)}</div>
    <div class="tools"><button class="btn" id="edRandP">Colocar al azar</button><button class="btn" id="edClrP">Quitar a todos</button></div>`;
    p.querySelector('.edchips').onclick=e=>{const b=e.target.closest('[data-w]');if(b){edWho=+b.dataset.w;edPanel()}};
    $('#edRandP').onclick=()=>{if(!edRandPos())say(c.rooms.length<2?`Primero pinta al menos dos ${c.out?'zonas':'habitaciones'}.`:'No he encontrado ninguna colocación válida: deja más casillas libres o cambia las '+(c.out?'zonas.':'habitaciones.'),true);else{edDrawBoard();edPanel();edRecheck(true)}};
    $('#edClrP').onclick=()=>{c.pos=c.pos.map(()=>-1);if(edM(c).weapon)c.mech.weapon.cell=-1;edWho=0;edDrawBoard();edPanel();edRecheck(true)}}}
function edRandPos(){const c=ED,g=edGame(c),M0=edM(c);g.blk=c.obj.map((o,i)=>(!!o&&!canStand(o))||(M0.wit&&M0.wit.cell===i)||(M0.ev||[]).some(e=>e.cell===i));edSeedRnd();
  for(let t=0;t<400;t++){const s=placeSolution(g);if(!s)return false;const vr=c.room[s[0]];if(s.filter(i=>c.room[i]===vr).length!==2)continue;
    if(t<300&&c.clues.some(x=>x.alibi&&c.room[s[x.p]]!==c.room[s[x.q]]))continue;
    const W=edM(c).weapon;if(W){const ws=edWCells(c,s);if(!ws.length)continue;W.cell=pick(ws)}if(M0.wit&&M0.wit.cell>=0&&c.room[M0.wit.cell]===vr)continue;c.pos=s;const gc=c.clues.find(x=>x.t==='given');if(gc)gc.cell=s[0];
    (M0.ev||[]).forEach((e,k)=>{const cs=edEvCells(c,k);if(!cs.includes(e.cell))e.cell=cs.length?pick(cs):-1});range(c.N).forEach(q=>{if(q)edHoraFix(c,q,true)});return true}return false}
function edResize(N){const c=ED,N0=c.N,m=[],r=[],o=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(y<N0&&x<N0){const j=y*N0+x;m[i]=c.mask[j];r[i]=c.room[j];o[i]=c.obj[j]}else{const j=Math.min(y,N0-1)*N0+Math.min(x,N0-1);m[i]=1;r[i]=c.mask[j]?c.room[j]:0;o[i]=null}}
  const rp=i=>{if(i<0)return-1;const y=Math.floor(i/N0),x=i%N0;return y<N&&x<N?y*N+x:-1};c.pos=c.pos.slice(0,N).map(rp);while(c.pos.length<N)c.pos.push(-1);
  {const M=edM(c);if(M.weapon)M.weapon.cell=rp(M.weapon.cell);if(M.liar!=null&&M.liar>=N)M.liar=1;if(M.wit)M.wit.cell=rp(M.wit.cell);if(M.ev){M.ev=M.ev.filter(e=>e.p<N);M.ev.forEach(e=>e.cell=rp(e.cell))}
    if(M.hora){const a=M.hora.at.slice(0,N).map(rp);while(a.length<N)a.push(-1);M.hora.at=a}if(M.reloj)M.reloj.kd=[]}
  if(N>N0){edSeedRnd();const used=new Set(c.ppl.map(x=>edIni(x.name)));const pool=shuffle(NAMES.filter(([n])=>!used.has(edIni(n))));for(let k=N0;k<N;k++){const x=pool.find(([n])=>!used.has(edIni(n)))||pick(NAMES);used.add(edIni(x[0]));c.ppl.push({name:x[0],g:x[1],job:'',av:edAv(x[1],x[0],c.dress)})}}
  else c.ppl=c.ppl.slice(0,N-1);
  Object.assign(c,{N,mask:m,room:r,obj:o,clues:[],reserve:[]});edWho=Math.min(edWho,N-1);edCleanRooms();edRecheck(true)}
function edRoomSheet(R){const c=ED,rm=c.rooms[R];sheetStack=[];
  const grp=(t,ks)=>`<h3 class="sec">${t}</h3><div class="edfl">${ks.map(k=>{const T=THEMES[k];return`<button class="${k===rm.th?'on':''}" data-th="${k}"><svg viewBox="0 0 60 60"><defs>${patDef('edsw'+k,T.f,T.c)}</defs><rect width="60" height="60" fill="url(#edsw${k})"/></svg><small>${esc(T.n[2])}</small></button>`}).join('')}</div>`;
  const others=Object.keys(THEMES).filter(k=>!ED_HOUSE.includes(k)&&!ED_OUTZ.includes(k));
  sheet(c.out?'Zona':'Habitación',`<div class="edrow"><span>Nombre</span><select id="erA" class="edin sm">${['el','la','los','las'].map(a=>`<option${a===rm.n[0]?' selected':''}>${a}</option>`).join('')}</select><input id="erN" class="edin" value="${esc(rm.n[1])}" maxlength="28" placeholder="biblioteca"></div>
    <div class="edrow"><span>Rótulo</span><input id="erL" class="edin" value="${esc(rm.n[2])}" maxlength="18" placeholder="Biblioteca"></div>
    <p class="note">El nombre sale en las declaraciones («estaba en ${esc(rm.n[0]+' '+rm.n[1])}»); el rótulo, en el plano.</p>
    <p>Tipo y suelo: al elegir uno cambian el suelo y, si no los has tocado, el nombre y el rótulo.${c.out?' Las zonas cubiertas (cabaña, iglesia…) se dibujan con muros.':''}</p>
    ${c.out?grp('Al aire libre',ED_OUTZ)+grp('Casa',ED_HOUSE):grp('Casa',ED_HOUSE)+grp('Al aire libre',ED_OUTZ)}${grp('Otros lugares',others)}
    <h3 class="sec">Suelo pintado</h3><p class="note">Opcional: una baldosa de la galería en lugar del suelo del tipo (el tipo sigue decidiendo los colores, los muros y si la zona es cubierta).</p><div class="edfl" id="erTl"></div>
    <div class="tools"><button class="btn sm" id="erTp">🎨 Pintar una baldosa</button></div>
    <div class="tools"><button class="btn pri" id="erOk">Hecho</button></div>`);
  const tiles=()=>{const t=pzStore(),ids=new Set(t.mine.concat((galCache||[]).map(d=>d.id)).concat(Object.keys(t.all)));const L=[...ids].map(id=>t.all[id]).filter(d=>d&&d.k==='s');
    $('#erTl').innerHTML=`<button class="${rm.tile?'':'on'}" data-tl=""><svg viewBox="0 0 60 60"><defs>${patDef('edtn',THEMES[rm.th].f,THEMES[rm.th].c)}</defs><rect width="60" height="60" fill="url(#edtn)"/></svg><small>El del tipo</small></button>${L.map(d=>`<button class="${rm.tile===d.id?'on':''}" data-tl="${d.id}">${pzIcon(d)}<small>${esc(d.n)}</small></button>`).join('')}`};
  tiles();galLoad().then(()=>{if($('#erTl'))tiles()});
  $('#erTl').onclick=e=>{const b=e.target.closest('[data-tl]');if(!b)return;if(b.dataset.tl)rm.tile=b.dataset.tl;else delete rm.tile;tiles();edDrawBoard()};
  $('#erTp').onclick=()=>{closeSheet();pzPaint(pzNew('s'),d=>{if(d&&d.k==='s')rm.tile=d.id;edScreen();edRoomSheet(R)})};
  const upd=()=>{rm.n=[$('#erA').value,$('#erN').value.trim()||THEMES[rm.th].n[1],$('#erL').value.trim()||cap($('#erN').value.trim())||THEMES[rm.th].n[2]]};
  $('#mbox').querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const old=THEMES[rm.th].n,k=b.dataset.th,touched=$('#erN').value.trim()!==old[1];rm.th=k;
    if(!touched){$('#erA').value=THEMES[k].n[0];$('#erN').value=THEMES[k].n[1];$('#erL').value=THEMES[k].n[2]}else if($('#erL').value.trim()===old[2])$('#erL').value=THEMES[k].n[2];
    $('#mbox').querySelectorAll('[data-th]').forEach(x=>x.classList.toggle('on',x===b));upd();edDrawBoard()});
  $('#erOk').onclick=()=>{upd();closeSheet();edPlano($('#edPane'));edRecheck(true)}}
function edObjSheet(pick){sheetStack=[];const all=Object.keys(OB).filter(o=>o!=='testigo'&&o!=='sangre'&&!o.startsWith('u_')).sort((a,b)=>OB[a][0].localeCompare(OB[b][0],'es'));
  const pzs=()=>{const t=pzStore(),ids=new Set(t.mine.concat((galCache||[]).map(d=>d.id)).concat(Object.keys(t.all)));return[...ids].map(id=>t.all[id]).filter(d=>d&&d.k==='m'&&OB[pzKey(d.id)]&&!(pick&&d.st))};
  const card=o=>`<button data-ob="${o}" class="${o===edObj?'on':''}"><svg viewBox="0 0 60 60">${OB[o][4]}</svg><small>${esc(OB[o][0])}</small></button>`;
  sheet(pick?'Objetos para fuera del mapa':'Muebles y objetos',`<input id="eoQ" class="edin" placeholder="Buscar: mesa, pozo, barca…" autocomplete="off"><div class="tools"><button class="btn sm" id="eoPaint">🎨 Pintar un mueble nuevo</button></div><div id="eoL">${''}</div>`);
  const draw=q=>{q=(q||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');const f=all.filter(o=>!q||OB[o][0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').includes(q));
    const nq=x=>x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''),gp=pzs().filter(d=>!q||nq(d.n).includes(q)),gcard=d=>card(pzKey(d.id)).replace('</small>',`</small><i class="st">${d.st?'pisable':'galería'}</i>`);
    $('#eoL').innerHTML=`<h3 class="sec">Pintados por los autores</h3>${gp.length?`<div class="edfl obj">${gp.map(gcard).join('')}</div>`:`<p class="note">${galBusy?'Abriendo la galería…':galErr?'La galería no está disponible ahora mismo.':'Nada.'}</p>`}${pick?'':`<h3 class="sec">Se puede estar encima</h3><div class="edfl obj">${f.filter(o=>OB[o][3]).map(card).join('')||'<p class="note">Nada.</p>'}</div>`}<h3 class="sec">Bloquean la casilla</h3><div class="edfl obj">${f.filter(o=>!OB[o][3]).map(card).join('')||'<p class="note">Nada.</p>'}</div>`};
  draw('');$('#eoQ').oninput=e=>draw(e.target.value);$('#eoPaint').onclick=()=>{closeSheet();if(pick)$('#edOutPaintO').click();else edPaintObj(null)};
  galLoad().then(()=>{if($('#eoQ'))draw($('#eoQ').value)});
  $('#eoL').onclick=e=>{const b=e.target.closest('[data-ob]');if(!b)return;closeSheet();if(pick){pick(b.dataset.ob);return}edObj=b.dataset.ob;edErase=false;edPanel()}}
/* ---- pestaña Personas ---- */
function edGente(p){const c=ED,P=edPeople(c);
  const row=(x,k)=>`<div class="edp" data-k="${k}"><button class="edav" data-av="${k}" title="Otro aspecto" aria-label="Otro aspecto">${avatarSVG(P[k])}<i>🎲</i></button><div class="edpf">
    <input class="edin" data-f="name" value="${esc(x.name)}" maxlength="34" placeholder="${k?'Nombre':'el señor Ortega'}" aria-label="Nombre">
    ${k?`<input class="edin" data-f="job" value="${esc(x.job||'')}" maxlength="30" placeholder="Oficio (opcional): la cocinera" aria-label="Oficio">`:''}
    <div class="edseg sm" data-g="${k}"><button class="tab${x.g==='m'?' on':''}" data-gv="m">${k?'Sospechoso':'Víctima (él)'}</button><button class="tab${x.g==='f'?' on':''}" data-gv="f">${k?'Sospechosa':'Víctima (ella)'}</button></div></div></div>`;
  p.innerHTML=`<h3 class="sec">Víctima</h3><p class="note">Escribe el nombre como saldrá en el texto, con artículo si lo lleva: «el señor Ortega», «la condesa Valdés».</p>${row(c.vic,0)}
  <h3 class="sec">Sospechosos · ${c.N-1}</h3><p class="note">El número depende del tamaño del tablero. El peón de cada uno lleva la inicial de su nombre.</p>${c.ppl.map((x,k)=>row(x,k+1)).join('')}
  <div class="tools"><button class="btn" id="edNames">Nombres al azar</button></div>
  <div class="edrow"><span>Vestuario</span><select id="edDress" class="edin">${ED_DRESS.map(([k,l])=>`<option value="${k}"${k===c.dress?' selected':''}>${l}</option>`).join('')}</select></div><p class="note">Cambia la ropa de todos los retratos.</p>`;
  const who=k=>k?c.ppl[k-1]:c.vic;
  p.oninput=e=>{const f=e.target.dataset.f;if(!f)return;const k=+e.target.closest('[data-k]').dataset.k;who(k)[f]=e.target.value;edRecheck()};
  p.onclick=e=>{const a=e.target.closest('[data-av]');if(a){const k=+a.dataset.av,x=who(k);x.av=edAv(x.g,x.name,c.dress);a.innerHTML=avatarSVG(edPeople(c)[k])+'<i>🎲</i>';edSave();return}
    const g=e.target.closest('[data-gv]');if(g){const k=+g.closest('[data-g]').dataset.g,x=who(k);if(x.g!==g.dataset.gv){x.g=g.dataset.gv;x.av=edAv(x.g,x.name,c.dress);edRecheck();edGente(p)}}};
  $('#edNames').onclick=()=>{edSeedRnd();NAME_POOL(c.N-1).forEach(([n,g],k)=>{c.ppl[k].name=n;c.ppl[k].g=g;c.ppl[k].av=edAv(g,n,c.dress)});edRecheck();edGente(p)};
  $('#edDress').onchange=e=>{c.dress=e.target.value;c.vic.av=edAv(c.vic.g,c.vic.name,c.dress);c.ppl.forEach(x=>x.av=edAv(x.g,x.name,c.dress));edSave();edGente(p)}}
/* ---- pestaña Historia ---- */
function edHistoria(p){const c=ED;
  p.innerHTML=`<h3 class="sec">Título</h3><input id="ehT" class="edin" value="${esc(c.title)}" maxlength="60" placeholder="El último invitado">
  <h3 class="sec">Historia</h3><p class="note">Se lee antes de empezar. Si la dejas vacía, el juego escribe una corta con la víctima y los sospechosos.</p>
  <textarea id="ehS" class="edin ta" rows="7" maxlength="900" placeholder="${esc(edStory(c,'muert'+(c.vic.g==='f'?'a ':'o ')+edVicTo(c),listNames2(c)))}">${esc(c.story)}</textarea>
  <div class="tools"><button class="btn" id="ehAuto">Empezar con un borrador</button></div>
  <h3 class="sec">Estilo</h3><p class="note">Quien juegue tu caso lo verá con este estilo, tenga el que tenga elegido.</p><div class="edseg wrap" id="ehE"><button class="tab${edStyleOk(c.est)?'':' on'}" data-est="">El de cada jugador</button>${ED_STYLES().map(k=>`<button class="tab${c.est===k?' on':''}" data-est="${k}">${esc(nbStyleName(k))}</button>`).join('')}</div>
  <h3 class="sec">Lugar del crimen</h3><input id="ehP" class="edin" value="${esc(c.place)}" maxlength="30" placeholder="${esc(edPlace({...c,place:''}))}"><p class="note">Para el cierre del caso: «El detective reunió a todos en ${esc(edPlace(c))}».</p>`;
  $('#ehT').oninput=e=>{c.title=e.target.value;const h=$('.edh1');if(h)h.textContent=c.title.trim()||'Caso sin título';edRecheck()};
  $('#ehE').onclick=e=>{const b=e.target.closest('[data-est]');if(!b)return;c.est=b.dataset.est;edSave();const y=scrollY;edScreen();scrollTo(0,y)};
  $('#ehS').oninput=e=>{c.story=e.target.value;edRecheck()};$('#ehP').oninput=e=>{c.place=e.target.value.trim();edRecheck()};
  $('#ehAuto').onclick=()=>{const t=$('#ehS');t.value=edStory(c,'muert'+(c.vic.g==='f'?'a ':'o ')+edVicTo(c),listNames2(c));c.story=t.value;t.focus();edRecheck()}}
const edVicTo=c=>{const v=c.vic.name.trim()||'la víctima';return/^(el|la) /i.test(v)?v.replace(/^el /i,'al ').replace(/^la /i,'a la '):'a '+v};
function listNames2(c){const n=edPeople(c).slice(1).map(p=>p.low);return n.slice(0,-1).join(', ')+' '+yE(n[n.length-1])+' '+n[n.length-1]}
/* ---- pestaña Declaraciones ---- */
/* (la pestaña Declaraciones está en declaraciones.js) */
async function edAuto(keepAll){const c=ED;if(edBusy)return;const iss=edIssues(c).filter(x=>x[0]==='err');if(iss.length){say(iss[0][1],true);return}
  const g0=edGame(c),lie=c.clues.find(x=>x.lie),fixed=c.clues.filter(x=>x.t!=='given'&&x.t!=='ev'&&!x.lie&&(keepAll===true||x.m||x.t==='was'||x.alibi)),bad=fixed.filter(x=>!holds(g0,x,g0.pos));
  if(bad.length||(lie&&holds(g0,lie,g0.pos))){say(bad.length?'Antes, corrige o borra las declaraciones marcadas en rojo: no se cumplen en tu solución.':'Antes, corrige la mentira: es verdad en tu solución.',true);return}
  const W=edM(c).weapon,same=a=>a.every((v,k)=>v===g0.pos[k]);
  // con mentiroso, si las verdaderas ya bastan, solo hace falta cubrir la regla del mentiroso con la reserva
  if(keepAll===true&&lie){const s=solve(g0,c.clues.filter(x=>!x.lie).map(strip),2,90000);if(s.complete&&s.count===1&&same(s.sol)){const n=edLiarFix(c);edAltOn=false;edRecheck(true);
    say(edChk.state==='ok'?(n?`Listo: ${n} declaración${n>1?'es':''} más para que, sea cual sea la falsa, solo quepa tu solución.`:'Ya tenía una sola solución.'):'No he encontrado bastantes declaraciones en la reserva: pulsa «Volver a generar» o escribe alguna.',edChk.state!=='ok');return}}
  edBusy=true;edPane();const seed=edRand();
  const opts={layout:{mask:c.mask.map(Boolean),room:c.room.slice(),rooms:c.rooms.map(r=>({th:r.th,n:r.n.slice(),...(r.tile?{tile:r.tile}:{})})),ov:{}},obj:c.obj.slice(),pos:c.pos.slice(),people:edPeople(c),victim:[c.vic.name.trim(),c.vic.g],target:c.target,N:c.N,pieces:pzForWorker(c),fixed:fixed.map(strip),...(W?{weapon:{name:W.name,icon:W.icon,cell:W.cell}}:{}),...(edM(c).wit?{wit:{...edM(c).wit}}:{}),...(edM(c).ev&&edM(c).ev.length?{ev:edM(c).ev.map(e=>({...e}))}:{}),...(edM(c).alibi&&!fixed.some(x=>x.alibi)&&edAlibiPairs(c).length?{alibi:true}:{})};
  let g=null;try{g=await genAsync(['creador',seed,undefined,opts])}catch(e){g=null}edBusy=false;
  if(!g||!g.clues){say('No he podido generar las declaraciones con este plano.',true);edPane();return}
  c.clues=g.clues.map(strip);c.reserve=(g.reserve||[]).map(strip);c.seed=seed;edEvSync(c);edWasSync(c);if(lie){c.clues.push(lie);edLiarFix(c)}edAltOn=false;edRecheck(true);
  if(edChk.state==='reloj'){edRelojAuto(c);edRecheck(true)}
  const nf=c.clues.length-1-fixed.length;say(edChk.state==='ok'?(fixed.length?`Listo: ${nf} declaraciones nuevas junto a las ${fixed.length} que ya había; dificultad ${ED_LV[edChk.est.level-1].toLowerCase()}.`:`Listo: ${c.clues.length-1} declaraciones, dificultad ${ED_LV[edChk.est.level-1].toLowerCase()}.`):'Generadas, pero el caso aún no tiene solución única: añade alguna declaración.',edChk.state!=='ok')}
function edAddSheet(){const c=ED,g=edGame(c);G=g;sheetStack=[];
  const NW=c.N+(g.weapon?1:0),have=new Set(c.clues.map(edKey)),cand=c.reserve.filter(x=>!x.lie&&x.t!=='ev'&&x.t!=='was'&&(!x.alibi||(edM(c).alibi&&c.clues.filter(y=>y.alibi).length<ED_ALMAX))&&(x.t!=='wit'||g.witness)&&!have.has(edKey(x))&&(x.p==null||x.p<NW)&&(x.q==null||x.q<NW)&&(x.R==null||x.R<c.rooms.length)&&holds(g,x,g.pos));
  const alt=edChk&&edChk.alt,kills=x=>alt?!holds(g,x,alt):false;
  const sorted=cand.map((x,k)=>({x,k})).sort((a,b)=>kills(b.x)-kills(a.x));
  sheet('Añadir declaración',`<p>Declaraciones verdaderas en tu solución que el generador dejó en reserva.${alt?' Las marcadas con ★ descartan la otra solución.':''}</p>
    <div class="hm edadd">${sorted.length?sorted.map(({x,k})=>`<button data-ad="${k}"><b>${kills(x)?'★ ':''}${esc(txt(x))}</b></button>`).join(''):'<p class="note">No quedan declaraciones en reserva: vuelve a generarlas.</p>'}</div>`);
  $('#mbox').querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>{const x=cand[+b.dataset.ad];c.clues.push(strip(x));closeSheet();edRecheck(true);say('Añadida: '+txt(x))})}
/* ---- pestaña Probar ---- */
function edProbar(p){const c=ED,r=edChk||edCheck(),ok=r.state==='ok';
  const it=(b,t)=>`<li class="${b?'y':'n'}">${b?'✓':'✕'} ${t}</li>`;
  p.innerHTML=`<div class="story edprobe"><ul class="edcheck">${it(r.state!=='err','Plano completo y solución válida')}${it(c.clues.length>1,'Declaraciones escritas')}${it(ok||r.state==='reloj','Una única solución, la tuya')}${edM(c).reloj?it(ok,'La contrarreloj se sostiene tras cada muerte'):''}${it(!!c.title.trim(),'Título')}${it(true,c.story.trim()?'Historia propia':'Historia automática (puedes escribir la tuya)')}</ul>
   ${ok?`<p>Dificultad estimada: <b>${ED_LV[r.est.level-1]}</b> · ${c.N-1} sospechosos · ${c.clues.length-1} declaraciones.</p>`:''}${edMechTxt(c)?`<p>Mecánicas: ${esc(edMechTxt(c))}.</p>`:''}</div>
  <div class="tools"><button class="btn pri big" id="edPlay" ${ok?'':'disabled'}>Probar el caso ▶</button></div>
  <p class="note">${ok?'Juégalo como lo verá cualquiera: con reloj, pistas y acusación final. La prueba no cuenta en tus estadísticas ni en el cuaderno.':r.state==='reloj'?'Para probarlo, el caso tiene que seguir teniendo una sola solución tras cada muerte de la contrarreloj. Cambia el orden en «Mecánicas».':'Para probarlo, el caso tiene que tener una única solución. Revisa la pestaña «Declaraciones».'}</p>
  <div class="board edprev">${edBoardHTML(c,edSol(c))}</div><p class="democap">Tu solución.</p><div id="edPub">${comPubHTML(c)}</div>`;
  $('#edPlay').onclick=edPlay;comPubBind()}
function edPlay(){const c=ED;edSave();c.test=true;const g=edGame(c);delete c.test;
  g.test=true;g.opts={...g.opts};g.theme=window.MTHEME;g.forceTheme=edStyleOk(c.est)?c.est:null;g.code='';g.reserve=g.reserve.filter(x=>holds(g,x,g.pos)&&!g.clues.some(y=>JSON.stringify(y)===JSON.stringify(x)));
  G=g;const N=G.N;S={place:Array(N+(G.weapon?1:0)).fill(-1),marks:new Set(),notes:new Map(),struck:new Set(),hist:[],cell:-1,hints:0,dd:0,wrong:0,t0:Date.now(),done:false,flag:-1,dead:[],paused:true};
  S.place[0]=G.pos[0];layout();clearInterval(window.__mt);window.__mt=setInterval(tick,1000);scrollTo(0,0)}
function edWin(p){const s=Math.floor((Date.now()-S.t0)/1000),h=S.hints+S.dd;if(ED){ED.tw=comSig(ED);edSave()}
  $('#mbox').innerHTML=`<h2>Caso resuelto</h2><div style="width:130px;margin:12px auto">${polaroid(G.people[p],1)}</div><p><b>${esc(G.people[p].name)}</b> estaba a solas con ${esc(G.victim)} en ${esc(roomTxt(G.room[G.pos[0]]))}.</p>
  <p>Lo has resuelto en <b>${clock(s)}</b>${h?` con ${h} pista${h>1?'s':''}`:' sin pistas'}${S.wrong?` y ${S.wrong} acusación${S.wrong>1?'es':''} fallida${S.wrong>1?'s':''}`:''}.${G.opts.reloj?` Contrarreloj: <b>${relojPts()} puntos</b> de 100${S.dead.length?`, con ${S.dead.length} muert${S.dead.length>1?'es':'e'} más`:', sin más muertes'}.`:''}</p>${narrative()}
  <div class="tools"><button class="btn pri" id="eBack">Volver al editor</button><button class="btn" id="eAgain">Jugarlo otra vez</button></div>`;
  $('#modal').classList.add('open');$('#mbox').scrollTop=0;
  $('#eBack').onclick=()=>{$('#modal').classList.remove('open');clearInterval(window.__mt);edBack()};
  $('#eAgain').onclick=()=>{$('#modal').classList.remove('open');edPlay()}}
// pintar un mueble desde el plano y dejarlo elegido
function edPaintObj(base){pzPaint(base||pzNew('m'),d=>{if(d&&d.k==='m'){edObj=pzKey(d.id);edErase=false}edTab='plano';edTool='obj';edScreen()})}
/* ===================== PIEZAS PINTADAS Y GALERÍA =====================
   Muebles de 20×20 y baldosas de suelo de 12×12 pintados por los autores con la paleta de px.js (PXPAL).
   Cada pieza: {id,k:'m'|'s',n:nombre,a:artículo (un|una|unos|unas),s1:singular (si es plural),st:se puede pisar,px:cadena comprimida,au:autor,d:fecha}.
   Los muebles se registran en OB con la clave u_<id> (regPiece en engine.js); las baldosas, en TILES (render.js) y una sala las usa con rooms[R].tile=id.
   Copia local: clave murdoku-piezas = {all:{id:pieza}, mine:[ids], pend:[ids sin subir]}.
   Galería compartida: en claude.ai, colección piezas con un documento por autor ({pz:{id:pieza}});
   en GitHub, la colección piezas de la hoja, un documento por pieza (id = huella del contenido, así cada pieza se guarda una sola vez). */
const PZ_K='murdoku-piezas',PZ_R={m:20,s:12};
const pzStore=()=>{const s=store.get(PZ_K,null);return s&&s.all?{all:s.all,mine:s.mine||[],pend:s.pend||[]}:{all:{},mine:[],pend:[]}};
const pzKey=id=>'u_'+id;
const pzPlural=d=>d.a==='unos'||d.a==='unas';
const pzOB=d=>{const pl=pzPlural(d),masc=d.a==='un'||d.a==='unos';return[d.n,d.a+' '+d.n,(masc?'ningún ':'ninguna ')+(pl?(d.s1||d.n):d.n),d.st?1:0,pl?1:0]};
// huella del contenido (FNV-1a de 32 bits, dos vueltas): la misma pieza da siempre el mismo id
function pzHash(d){const s=[d.k,d.n,d.a||'',d.s1||'',d.st?1:0,d.px].join('|');let h1=0x811c9dc5,h2=0x9e3779b9;
  for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,16777619);h2=Math.imul(h2^c,2246822519)^(h2>>>13)}
  return'p'+(h1>>>0).toString(36)+(h2>>>0).toString(36)}
function pzEnc(g){let s='',i=0;while(i<g.length){const v=g[i];let j=i;while(j<g.length&&g[j]===v)j++;const n=j-i;s+=(n>1?n:'')+(v<0?'.':'abcdefghijklmnopqrstuvwxyzABCDEF'[v]);i=j}return s}
// comprueba una pieza que llega de fuera (galería o caso ajeno) antes de usarla
function pzValid(d){if(!d||typeof d!=='object')return null;const k=d.k==='s'?'s':d.k==='m'?'m':null;if(!k)return null;
  const id=String(d.id||'');if(!/^p[0-9a-z]{4,16}$/.test(id))return null;const px=String(d.px||'');if(!/^[0-9.a-zA-F]{1,2000}$/.test(px))return null;
  let g;try{g=pxDecode(px)}catch(e){return null}const R=PZ_R[k];if(g.length!==R*R)return null;if(k==='s'&&g.some(v=>v<0))return null;
  const n=String(d.n||'').replace(/[<>]/g,'').trim().slice(0,28);if(!n)return null;
  const o={id,k,n,px,au:String(d.au||'').replace(/[<>]/g,'').slice(0,24),d:+d.d||0};
  if(k==='m'){o.a=['un','una','unos','unas'].includes(d.a)?d.a:'un';o.st=d.st?1:0;if(pzPlural(o))o.s1=String(d.s1||'').replace(/[<>]/g,'').trim().slice(0,28)||n}
  return o}
let pzThemeT=null;
function pzReg(d,noTheme){if(!d)return;if(d.k==='s'){TILES[d.id]=d.px;return}
  const k=pzKey(d.id),svg=pxSvg(pxDecode(d.px));regPiece(k,pzOB(d));PXS['OB.'+k]=d.px;ORIG.OB[k]=svg;OB[k][4]=svg;
  if(!noTheme){clearTimeout(pzThemeT);pzThemeT=setTimeout(()=>setBoardTheme(window.MTHEME||'clasico'),0)}}
function pzRegAll(){const s=pzStore();Object.values(s.all).forEach(d=>pzReg(d,true));setBoardTheme(window.MTHEME||'clasico')}
function pzKeep(d,mine){const s=pzStore();s.all[d.id]=d;if(mine&&!s.mine.includes(d.id))s.mine.unshift(d.id);store.set(PZ_K,s);pzReg(d)}
const pzGet=id=>pzStore().all[id]||null;
// piezas que usa un caso (para el worker y para comprobar que están todas)
function pzUsed(c){const ids=new Set();c.obj.forEach(o=>{if(o&&o.startsWith('u_'))ids.add(o.slice(2))});c.rooms.forEach(r=>{if(r.tile)ids.add(r.tile)});(c.outT||[]).forEach(k=>{if(k&&k.startsWith('t:'))ids.add(k.slice(2))});(c.outO||[]).forEach(o=>{if(o&&o.startsWith('u_'))ids.add(o.slice(2))});return[...ids]}
function pzForWorker(c){const o={};c.obj.forEach(k=>{if(k&&k.startsWith('u_')&&OB[k])o[k]=OB[k].slice(0,3).concat([OB[k][3],NOCOUNT.has(k)?1:0])});return o}
// pieza que falta (copia local borrada y sin conexión): se dibuja una caja con interrogación para no romper el caso
const PZ_MISSING='42.16a3.a16ia2.ah14eha2.ah14eha2.ah5e4h5eha2.ah4eh4eh4eha2.ah9eh4eha2.ah8eh5eha2.ah7eh6eha2.ah6eh7eha2.ah14eha2.ah6eh7eha2.ah14eha2.ah14eha3.a14ha5.14a42.';
function pzEnsure(c){const miss=pzUsed(c).filter(id=>!pzGet(id));
  miss.forEach(id=>{if(c.rooms.some(r=>r.tile===id))TILES[id]=TILES[id]||'144e';if(c.obj.includes(pzKey(id))&&!OB[pzKey(id)])pzReg({id,k:'m',n:'pieza perdida',a:'una',st:0,px:PZ_MISSING})});
  if(miss.length)galLoad(true).then(()=>{if(ED===c&&miss.some(id=>pzGet(id))){edRecheck(true);if($('#edBoard'))edDrawBoard()}}).catch(()=>{});return miss}

/* ---------- galería compartida ---------- */
let galCache=null,galAt=0,galBusy=null,galErr='';
const galGH=()=>typeof nube!=='undefined';
async function galEnv(){if(galGH())return/^https:/.test(SHEETS_URL)?{gh:true}:null;const env=await rkEnv();return env.db&&env.uid?env:null}
async function galLoad(force){if(galCache&&!force&&Date.now()-galAt<120000)return galCache;if(galBusy)return galBusy;
  galBusy=(async()=>{galErr='';const env=await galEnv();if(!env){galErr='sin conexión con la galería';return galCache||[]}
    let raw=[];
    if(env.gh)raw=(await nube.list('piezas',{limit:500})).map(d=>({...(d.data||{}),id:d.doc}));
    else{const snap=await withTimeout(env.db.collection('piezas').limit(1000).get());snap.docs.forEach(x=>{if(!x.exists)return;const pz=(x.data()||{}).pz||{};Object.keys(pz).forEach(id=>raw.push({...pz[id],id}))})}
    const out=[],s=pzStore(),ret=comRetired();
    for(const r of raw){const d=pzValid(r);if(!d||pzHash(d)!==d.id||ret.has(d.id))continue;out.push(d);if(!s.all[d.id])s.all[d.id]=d;pzReg(d,true)}
    store.set(PZ_K,s);setBoardTheme(window.MTHEME||'clasico');galCache=out.sort((a,b)=>(b.d||0)-(a.d||0));galAt=Date.now();return galCache})()
    .catch(e=>{galErr=String(e&&(e.code||e.message)||e);return galCache||[]}).finally(()=>{galBusy=null});
  return galBusy}
async function galSave(d){const env=await galEnv();if(!env)throw new Error('sin conexión');
  if(env.gh){try{await nube.put('piezas',d,{doc:d.id,public:true})}catch(e){if(String(e.message)!=='ajeno')throw e}}// «ajeno»: otro autor ya subió exactamente la misma pieza
  else{const ref=env.db.doc('piezas/'+env.uid),cur=await withTimeout(ref.get()),pz={...((cur.exists&&cur.data().pz)||{})};if(pz[d.id])return;pz[d.id]=d;await withTimeout(ref.set({pz}))}
  if(galCache&&!galCache.some(x=>x.id===d.id))galCache.unshift(d)}
// sube las que se quedaron sin subir (sin conexión, sin permiso…)
async function galFlush(){const s=pzStore();if(!s.pend.length)return 0;let n=0;
  for(const id of s.pend.slice()){const d=s.all[id];if(!d)continue;try{await galSave(d);n++;const t=pzStore();t.pend=t.pend.filter(x=>x!==id);store.set(PZ_K,t)}catch(e){galErr=String(e&&(e.code||e.message)||e);break}}return n}

/* ---------- pintor ---------- */
let PZ=null; // estado del pintor: {d,g,R,col,tool,mir,und,red,back}
function pzNew(k){const R=PZ_R[k];return k==='s'?{k,n:'',px:pzEnc(Array(R*R).fill(11))}:{k,n:'',a:'una',st:0,px:pzEnc(Array(R*R).fill(-1))}}
function pzPaint(base,back){const d=base?{...base}:pzNew('m');delete d.id;d.au='';const R=PZ_R[d.k];
  PZ={d,g:pxDecode(d.px),g0:pxDecode(d.px),R,col:d.k==='s'?3:0,tool:'pen',mir:false,und:[],red:[],back:back||creadorHome,dirty:false};pzScreen();scrollTo(0,0)}
const PZ_TOOLS=[['pen','✏️','Lápiz'],['era','⌫','Goma'],['fill','🪣','Relleno'],['pick','💧','Cuentagotas']];
function pzScreen(){const P=PZ,d=P.d,mu=d.k==='m';
  $('#app').innerHTML=`<div class="top"><div><h1>${mu?'Pintar un mueble':'Pintar una baldosa'}</h1><div class="case">${mu?'Lienzo de 20×20: lo que dejes sin pintar es transparente':'Baldosa de 12×12: se repite en cada casilla del suelo'}</div></div><button class="btn" id="pzX">Cancelar</button></div>
  <div class="pzwrap"><div class="pzcv"><canvas id="pzC" width="480" height="480" aria-label="Lienzo"></canvas></div>
   <div class="pztools" role="toolbar">${PZ_TOOLS.map(([k,i,l])=>`<button class="pzt${P.tool===k?' on':''}" data-pt="${k}" aria-pressed="${P.tool===k}"><span>${i}</span><small>${l}</small></button>`).join('')}
    <button class="pzt${P.mir?' on':''}" id="pzMir" aria-pressed="${P.mir}"><span>⇹</span><small>Espejo</small></button>
    <button class="pzt" id="pzFlip"><span>↔</span><small>Voltear</small></button>
    <button class="pzt" id="pzUndo"><span>↶</span><small>Deshacer</small></button>
    <button class="pzt" id="pzRedo"><span>↷</span><small>Rehacer</small></button></div>
   <div class="pzpal" id="pzPal">${PXPAL.map((c,k)=>`<button data-pc="${k}" style="background:${c}" class="${k===P.col?'on':''}" aria-label="Color ${k+1}"></button>`).join('')}</div>
   <div class="tools"><button class="btn sm" id="pzFrom">Partir de…</button><button class="btn sm" id="pzClr">Empezar de cero</button></div>
   <p class="note">${P.mir?'Espejo activado: lo que pintas a un lado se repite al otro.':'Con «Espejo», lo que pintas a un lado se repite al otro, para piezas simétricas.'}</p></div>
  <h3 class="sec">Así se verá</h3><div class="pzprev" id="pzPrev"></div>
  <h3 class="sec">${mu?'Nombre y comportamiento':'Nombre'}</h3><div id="pzF"></div>
  <div class="tools"><button class="btn pri big" id="pzOk">Guardar y compartir en la galería</button></div>
  <p class="note">Al guardarla, la pieza se sube a la galería y cualquier autor podrá usarla en sus casos. Una vez compartida ya no se puede cambiar, pero sí copiar para hacer otra versión.</p><div class="status" id="status" role="status"></div>`;
  pzFields();pzDraw();pzPrev();pzBind()}
function pzFields(){const d=PZ.d,f=$('#pzF');if(!f)return;
  if(d.k==='s'){f.innerHTML=`<input id="pzN" class="edin" maxlength="28" value="${esc(d.n)}" placeholder="Mármol verde, tarima clara…"><p class="note">Para encontrarla en la galería. Las baldosas no salen en las declaraciones.</p>`;$('#pzN').oninput=e=>{d.n=e.target.value;PZ.dirty=true};return}
  const pl=pzPlural(d),ob=pzOB({...d,n:d.n.trim()||'tetera',s1:(d.s1||'').trim()});
  f.innerHTML=`<div class="edrow"><span>Artículo</span><div class="edseg sm" id="pzA">${['un','una','unos','unas'].map(a=>`<button class="tab${a===d.a?' on':''}" data-a="${a}">${a}</button>`).join('')}</div></div>
   <div class="edrow"><span>Nombre</span><input id="pzN" class="edin" maxlength="28" value="${esc(d.n)}" placeholder="${pl?'cajas de té':'tetera'}"></div>
   ${pl?`<div class="edrow"><span>En singular</span><input id="pzS" class="edin" maxlength="28" value="${esc(d.s1||'')}" placeholder="caja de té"></div>`:''}
   <div class="edrow"><span>Encima</span><div class="edseg sm" id="pzSt"><button class="tab${d.st?' on':''}" data-st="1">Se puede estar encima</button><button class="tab${d.st?'':' on'}" data-st="0">Bloquea la casilla</button></div></div>
   <p class="note" id="pzEj">En las declaraciones: «Ana estaba junto a ${esc(ob[1])}» · «…en una habitación sin ${esc(ob[2])}»${d.st?` · «Ana estaba sobre ${esc(ob[1])}»`:''}.</p>`;
  $('#pzA').onclick=e=>{const b=e.target.closest('[data-a]');if(b){d.a=b.dataset.a;PZ.dirty=true;pzFields()}};
  $('#pzSt').onclick=e=>{const b=e.target.closest('[data-st]');if(b){d.st=+b.dataset.st;PZ.dirty=true;pzFields()}};
  const ej=()=>{const o=pzOB({...d,n:d.n.trim()||'tetera',s1:(d.s1||'').trim()});$('#pzEj').textContent=`En las declaraciones: «Ana estaba junto a ${o[1]}» · «…en una habitación sin ${o[2]}»${d.st?` · «Ana estaba sobre ${o[1]}»`:''}.`};
  $('#pzN').oninput=e=>{d.n=e.target.value;PZ.dirty=true;ej()};const s=$('#pzS');if(s)s.oninput=e=>{d.s1=e.target.value;PZ.dirty=true;ej()}}
function pzDraw(){const P=PZ,cv=$('#pzC');if(!cv)return;const x=cv.getContext('2d'),R=P.R,u=cv.width/R;x.clearRect(0,0,cv.width,cv.height);
  for(let i=0;i<R*R;i++){const cx=(i%R)*u,cy=Math.floor(i/R)*u,v=P.g[i];
    if(v<0){x.fillStyle=((i%R)+Math.floor(i/R))%2?'#d9d4cf':'#f1eeea';x.fillRect(cx,cy,u,u)}else{x.fillStyle=PXPAL[v];x.fillRect(cx,cy,u,u)}}
  x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;x.beginPath();for(let k=1;k<R;k++){x.moveTo(k*u+.5,0);x.lineTo(k*u+.5,cv.height);x.moveTo(0,k*u+.5);x.lineTo(cv.width,k*u+.5)}x.stroke();
  if(P.mir){x.strokeStyle='rgba(228,59,68,.8)';x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.moveTo(cv.width/2,0);x.lineTo(cv.width/2,cv.height);x.stroke();x.setLineDash([])}}
function pzPrev(){const P=PZ,el=$('#pzPrev');if(!el)return;const d=P.d,b=bt();
  if(d.k==='s'){TILES.__pre=pzEnc(P.g);el.innerHTML=`<svg viewBox="0 0 180 180"><defs>${tilePat('pzpre','__pre',b)}</defs><rect width="180" height="180" fill="url(#pzpre)"/><path d="M60 0v180M120 0v180M0 60h180M0 120h180" stroke="${INK}" stroke-opacity=".28" stroke-width="1.2"/></svg><small>Así queda el suelo de una sala de 3×3 casillas</small>`;return}
  const svg=pxSvg(P.g),floors=['salon','cocina','dormitorio','claro'];
  el.innerHTML=`<svg viewBox="0 0 240 60"><defs>${floors.map(th=>b.floor===3?patPx('pzf'+th,THEMES[th].f,pxPair(THEMES[th].c)):patDef('pzf'+th,THEMES[th].f,THEMES[th].c)).join('')}</defs>${floors.map((th,k)=>`<rect x="${k*60}" y="0" width="60" height="60" fill="url(#pzf${th})"/><g transform="translate(${k*60} 0)">${svg}</g>`).join('')}</svg><small>Sobre distintos suelos, al tamaño de una casilla</small>`}
function pzBind(){const P=PZ,cv=$('#pzC');
  const cell=e=>{const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*P.R),y=Math.floor((e.clientY-r.top)/r.height*P.R);return x<0||y<0||x>=P.R||y>=P.R?-1:y*P.R+x};
  const snap=()=>{P.und.push(P.g.slice());if(P.und.length>60)P.und.shift();P.red=[]};
  // en las baldosas no hay transparencia: la goma devuelve el píxel a como estaba al abrir el editor
  const set=(i,v)=>{const R=P.R,x=i%R,y=Math.floor(i/R),m=y*R+(R-1-x),o=j=>v<0&&P.d.k==='s'?(P.g0[j]>=0?P.g0[j]:11):v;P.g[i]=o(i);if(P.mir)P.g[m]=o(m)};
  const flood=(i,v)=>{const R=P.R,from=P.g[i];if(from===v)return;const st=[i];while(st.length){const j=st.pop();if(P.g[j]!==from)continue;P.g[j]=v;const x=j%R,y=Math.floor(j/R);if(x)st.push(j-1);if(x<R-1)st.push(j+1);if(y)st.push(j-R);if(y<R-1)st.push(j+R)}};
  // con espejo, también se rellena la zona simétrica (solo si es del mismo color que la original)
  const fill=(i,v)=>{const R=P.R,from=P.g[i],m=Math.floor(i/R)*R+(R-1-i%R);flood(i,v);if(P.mir&&P.g[m]===from)flood(m,v)};
  let down=false,last=-1;
  cv.onpointerdown=e=>{const i=cell(e);if(i<0)return;e.preventDefault();
    if(P.tool==='pick'){const v=P.g[i];if(v>=0){P.col=v;P.tool='pen';pzScreen()}return}
    snap();P.dirty=true;const v=P.tool==='era'?-1:P.col;if(P.tool==='fill'){fill(i,v);pzDraw();pzPrev();return}
    down=true;last=i;set(i,v);pzDraw();try{cv.setPointerCapture(e.pointerId)}catch(x){}};
  cv.onpointermove=e=>{if(!down)return;const i=cell(e);if(i<0||i===last)return;
    // une los puntos para que un trazo rápido no deje huecos
    const R=P.R,x0=last%R,y0=Math.floor(last/R),x1=i%R,y1=Math.floor(i/R),n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0)),v=P.tool==='era'?-1:P.col;
    for(let k=1;k<=n;k++)set(Math.round(y0+(y1-y0)*k/n)*R+Math.round(x0+(x1-x0)*k/n),v);last=i;pzDraw();e.preventDefault()};
  const up=()=>{if(down){down=false;pzPrev()}};cv.onpointerup=up;cv.onpointercancel=up;
  $('#app').querySelector('.pztools').onclick=e=>{const b=e.target.closest('[data-pt]');if(b){P.tool=b.dataset.pt;pzScreen()}};
  $('#pzMir').onclick=()=>{P.mir=!P.mir;pzScreen()};
  $('#pzFlip').onclick=()=>{snap();P.dirty=true;const R=P.R;P.g=P.g.map((v,i)=>P.g[Math.floor(i/R)*R+(R-1-i%R)]);pzDraw();pzPrev()};
  $('#pzUndo').onclick=()=>{if(!P.und.length)return;P.red.push(P.g.slice());P.g=P.und.pop();pzDraw();pzPrev()};
  $('#pzRedo').onclick=()=>{if(!P.red.length)return;P.und.push(P.g.slice());P.g=P.red.pop();pzDraw();pzPrev()};
  $('#pzPal').onclick=e=>{const b=e.target.closest('[data-pc]');if(!b)return;P.col=+b.dataset.pc;if(P.tool==='era'||P.tool==='pick')P.tool='pen';pzScreen()};
  $('#pzClr').onclick=()=>{snap();P.dirty=true;P.g=pxDecode(pzNew(P.d.k).px);pzDraw();pzPrev()};
  $('#pzFrom').onclick=pzFromSheet;
  $('#pzX').onclick=()=>{const go=()=>{const b=P.back;PZ=null;b()};if(P.dirty)confirmBox('¿Salir sin guardar?','Perderás lo que has pintado.','Salir','Seguir pintando',go);else go()};
  $('#pzOk').onclick=pzSave}
// pasa a la cuadrícula de 12×12 un suelo de patPx (rectángulos de 5 unidades)
function pzFromFloor(th){const T=THEMES[th],svg=patPx('x',T.f,pxPair(T.c)),g=Array(144).fill(0);
  svg.replace(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-fA-F]{6})"\/>/g,(m,x,y,w,h,c)=>{let v=PXPAL.indexOf(c.toLowerCase());if(v<0)v=PXPAL.indexOf(pxNear(c));
    for(let yy=y/5;yy<(+y+ +h)/5&&yy<12;yy++)for(let xx=x/5;xx<(+x+ +w)/5&&xx<12;xx++)g[yy*12+xx]=v});return g}
function pzFromSheet(){const P=PZ,mu=P.d.k==='m';sheetStack=[];
  const mine=Object.values(pzStore().all).filter(d=>d.k===P.d.k);
  const btn=(key,svg,lbl)=>`<button data-fr="${esc(key)}"><svg viewBox="0 0 60 60">${svg}</svg><small>${esc(lbl)}</small></button>`;
  let body='<p>La pieza elegida se copia en el lienzo para que la retoques.</p>';
  if(mine.length)body+=`<h3 class="sec">De la galería y tus piezas</h3><div class="edfl obj">${mine.map(d=>btn('g:'+d.id,mu?pxSvg(pxDecode(d.px)):`<defs>${tilePat('fr'+d.id,d.id,BT.pixel)}</defs><rect width="60" height="60" fill="url(#fr${d.id})"/>`,d.n)).join('')}</div>`;
  if(mu){const ks=Object.keys(PXS).filter(k=>k.startsWith('OB.')&&!k.startsWith('OB.u_')&&OB[k.slice(3)]&&k!=='OB.testigo'&&k!=='OB.sangre').sort((a,b)=>OB[a.slice(3)][0].localeCompare(OB[b.slice(3)][0],'es'));
    body+=`<h3 class="sec">Muebles del juego</h3><div class="edfl obj">${ks.map(k=>btn('o:'+k,pxSvg(pxDecode(PXS[k])),OB[k.slice(3)][0])).join('')}</div>`}
  else{const ks=[...new Set(Object.keys(THEMES).map(k=>THEMES[k].f+'|'+THEMES[k].c.join()))].map(x=>Object.keys(THEMES).find(k=>THEMES[k].f+'|'+THEMES[k].c.join()===x));
    body+=`<h3 class="sec">Suelos del juego</h3><div class="edfl">${ks.map(th=>btn('t:'+th,patPx('fs'+th,THEMES[th].f,pxPair(THEMES[th].c)).replace('<pattern','<defs><pattern').replace(/<\/pattern>$/,'</pattern></defs>')+`<rect width="60" height="60" fill="url(#fs${th})"/>`,THEMES[th].n[2])).join('')}</div>`}
  sheet('Partir de una pieza',body);
  $('#mbox').querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{const v=b.dataset.fr,t=v.slice(0,1),k=v.slice(2);P.und.push(P.g.slice());P.red=[];P.dirty=true;
    if(t==='g'){const d=pzGet(k);P.g=pxDecode(d.px);if(mu&&!P.d.n){P.d.a=d.a;P.d.st=d.st}}else if(t==='o'){P.g=pxDecode(PXS[k]);const o=OB[k.slice(3)];if(!P.d.n)P.d.st=o[3]?1:0}else P.g=pzFromFloor(k);
    closeSheet();pzScreen()})}
async function pzSave(){const P=PZ,d=P.d,mu=d.k==='m';d.n=d.n.trim().replace(/[<>]/g,'');if(d.s1)d.s1=d.s1.trim().replace(/[<>]/g,'');
  if(!d.n){say('Ponle un nombre a la pieza.',true);$('#pzN').focus();return}
  if(mu&&!P.g.some(v=>v>=0)){say('El lienzo está vacío: pinta algo antes de guardar.',true);return}
  if(mu&&OB[Object.keys(OB).find(k=>!k.startsWith('u_')&&OB[k][0].toLowerCase()===d.n.toLowerCase())])say('Ya hay un mueble del juego con ese nombre: en las declaraciones se confundirían. Mejor elige otro.',true);
  d.px=pzEnc(P.g);d.au=(typeof detName==='function'&&detName()||'').slice(0,24);d.d=Date.now();if(!mu){delete d.a;delete d.st;delete d.s1}else if(!pzPlural(d))delete d.s1;else d.s1=d.s1||d.n;
  d.id=pzHash(d);const v=pzValid(d);if(!v){say('No he podido guardar la pieza.',true);return}
  pzKeep(v,true);const b=$('#pzOk');b.disabled=true;b.textContent='Subiendo a la galería…';let ok=true;
  try{await galSave(v)}catch(e){ok=false;const s=pzStore();if(!s.pend.includes(v.id))s.pend.push(v.id);store.set(PZ_K,s);galErr=String(e&&(e.code||e.message)||e)}
  const back=P.back;PZ=null;back(v);say(ok?`«${v.n}» está en la galería.`:`«${v.n}» se ha guardado en este navegador; se subirá a la galería cuando haya conexión.`,!ok)}

/* ---------- pantalla de piezas (desde el creador) ---------- */
let pzTab='m';
function pzHome(){S=null;G=null;const s=pzStore();
  $('#app').innerHTML=`<div class="top"><div><h1>Pintor de piezas</h1><div class="case">Muebles y suelos en píxeles para tus casos</div></div><button class="btn" id="pzBack">Volver</button></div>
  <div class="menu edmenu"><button class="hm" id="pzNm"><b>Pintar un mueble ›</b><span>Lienzo de 20×20 con la paleta de 32 colores</span></button><button class="hm" id="pzNs"><b>Pintar una baldosa ›</b><span>Suelo de 12×12 que se repite por la sala</span></button></div>
  <div class="tabs"><button class="tab${pzTab==='m'?' on':''}" data-pz="m">Muebles</button><button class="tab${pzTab==='s'?' on':''}" data-pz="s">Suelos</button></div>
  <div id="pzL"><p class="loading">Abriendo la galería…</p></div><div class="status" id="status" role="status"></div>`;
  $('#pzBack').onclick=creadorHome;$('#pzNm').onclick=()=>pzPaint(pzNew('m'),pzHome);$('#pzNs').onclick=()=>pzPaint(pzNew('s'),pzHome);
  $('#app').querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-pz]');if(b){pzTab=b.dataset.pz;pzHome()}};
  const list=()=>{const t=pzStore(),gal=galCache||[],ids=new Set(gal.map(d=>d.id)),mine=t.mine.map(id=>t.all[id]).filter(d=>d&&d.k===pzTab),others=gal.filter(d=>d.k===pzTab&&!t.mine.includes(d.id));
    const card=d=>`<button data-pv="${d.id}">${pzIcon(d)}<small>${esc(d.n)}</small>${t.pend.includes(d.id)?'<i class="st pend">sin subir</i>':d.k==='m'&&d.st?'<i class="st">pisable</i>':''}</button>`;
    $('#pzL').innerHTML=`<h3 class="sec">Tus piezas · ${mine.length}</h3>${mine.length?`<div class="edfl obj">${mine.map(card).join('')}</div>`:'<p class="note">Todavía no has pintado ninguna.</p>'}
      ${t.pend.length?`<div class="edcard warn"><p>${t.pend.length===1?'Hay una pieza':'Hay '+t.pend.length+' piezas'} sin subir a la galería.</p><button class="btn sm" id="pzRetry">Subirlas ahora</button></div>`:''}
      <h3 class="sec">Galería de la comunidad · ${others.length}</h3>${others.length?`<div class="edfl obj">${others.map(card).join('')}</div>`:`<p class="note">${galErr?'No se ha podido abrir la galería ('+esc(galErr)+'). Tus piezas siguen en este navegador.':'Aún no hay piezas de otros autores.'}</p>`}`;
    $('#pzL').onclick=e=>{const b=e.target.closest('[data-pv]');if(b)pzInfo(b.dataset.pv,pzHome)};
    const r=$('#pzRetry');if(r)r.onclick=async()=>{r.disabled=true;r.textContent='Subiendo…';const n=await galFlush();say(n?`Subidas: ${n}.`:'No se ha podido conectar con la galería.',!n);list()}};
  list();galLoad(true).then(()=>{if($('#pzL'))list()});galFlush().then(n=>{if(n&&$('#pzL'))list()});scrollTo(0,0)}
function pzIcon(d){return d.k==='m'?`<svg viewBox="0 0 60 60">${OB[pzKey(d.id)]?OB[pzKey(d.id)][4]:pxSvg(pxDecode(d.px))}</svg>`:`<svg viewBox="0 0 60 60"><defs>${tilePat('ic'+d.id,d.id,bt())}</defs><rect width="60" height="60" fill="url(#ic${d.id})"/></svg>`}
function pzInfo(id,back){const d=pzGet(id);if(!d)return;sheetStack=[];const o=d.k==='m'?pzOB(d):null;
  sheet(esc(cap(d.n)),`<div class="pzinfo">${pzIcon(d).replace('<svg ','<svg class="big" ')}<div>${o?`<p><b>${esc(cap(o[1]))}</b> · ${o[3]?'se puede estar encima':'bloquea la casilla'}</p>`:'<p><b>Baldosa de suelo</b></p>'}
    <p class="note">${d.au?'Pintada por '+esc(d.au):'Autor anónimo'}${d.d?' · '+new Date(d.d).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'}):''}</p></div></div>
    <div class="tools"><button class="btn pri" id="pzCopy">Hacer una copia para retocarla</button></div>`);
  $('#pzCopy').onclick=()=>{closeSheet();pzPaint({...d,n:d.n},back)}}
pzRegAll();
/* ===================== DECLARACIONES (pestaña del creador) =====================
   Automáticas (generateCustom), escritas a mano de forma guiada (el autor elige el tipo en menús, el juego la redacta
   y el autor puede reescribirla con sus palabras en c.tx sin cambiar la lógica), «Completar automáticamente»
   (fixed = las que ya hay) y frases de ambiente (c.amb=[{p,tx}], no son pistas: el solucionador no las ve).
   Las escritas o retocadas a mano llevan m:1 y se conservan al volver a generar. */
const edAutoTxt=x=>txt({...x,tx:''});
const edKey=x=>[x.t,x.p,x.q,x.R,x.o,x.v,x.d,x.k,!!x.neg].join('|');
const edHab=c=>c.out?'zona':'habitación';
const edObjs=c=>[...new Set(c.obj.filter(o=>o&&o!=='testigo'&&o!=='sangre'&&OB[o]))].sort((a,b)=>OB[a][0].localeCompare(OB[b][0],'es'));
// lo que se puede decir del arma: lo mismo que usa el generador
const ED_WTYPES=['on','adj','edge','north','west'];
function edTypes(c,w){const H=edHab(c);if(w)return[['on','Estaba (o no) sobre un objeto','Dónde estaba'],['adj','Estaba (o no) junto a un objeto','Dónde estaba'],['edge',c.out?'Estaba (o no) en el linde del mapa':'Estaba (o no) junto a una pared exterior','Dónde estaba'],
  ['north','Estaba más al norte que una persona','Otra persona'],['west','Estaba más al oeste que una persona','Otra persona']];return[
  ['room',`Estaba (o no) en una ${H}`,'Dónde estaba'],['row','Estaba en una fila','Dónde estaba'],['col','Estaba en una columna','Dónde estaba'],
  ['half','Estaba en una mitad del plano','Dónde estaba'],['edge',c.out?'Estaba (o no) en el linde del mapa':'Estaba (o no) junto a una pared exterior','Dónde estaba'],['corner',`Estaba (o no) en una esquina de su ${H}`,'Dónde estaba'],
  ['on','Estaba (o no) sobre un objeto','Objetos'],['adj','Estaba (o no) junto a un objeto','Objetos'],['rhas',`Estaba en una ${H} con (o sin) un objeto`,'Objetos'],
  ['rowobj','En su fila había (o no) un objeto','Objetos'],['colobj','En su columna había (o no) un objeto','Objetos'],
  ['same',`Estaba en la misma ${H} que otra persona (o no)`,'Otra persona'],['north','Estaba más al norte que otra persona','Otra persona'],
  ['west','Estaba más al oeste que otra persona','Otra persona'],['diag','Estaba (o no) en diagonal junto a otra persona','Otra persona']]}
// valores iniciales: los que hacen verdadera la declaración en la solución del autor, para que solo tenga que retocar
function edDefaults(c,g,t,p){const N=c.N;if(p<0)return{t:'count',p:-1,R:0,k:range(N).filter(q=>g.room[c.pos[q]]===0).length,neg:false};
  const i=g.pos[p],r=Math.floor(i/N),k=i%N,R=g.room[i],objs=edObjs(c),oth=range(N).filter(q=>q!==p&&(p<N||q));
  const firstObj=(test,list=objs)=>{const a=list.find(test);return a?[a,false]:list.length?[list[0],true]:null};
  switch(t){
  case'room':return{t,p,R,neg:false};case'row':return{t,p,v:r};case'col':return{t,p,v:k};
  case'half':{const h=Math.floor(N/2);return{t,p,d:r<h?'n':r>N-1-h?'s':k<h?'w':k>N-1-h?'e':'n'}}
  case'edge':return{t,p,neg:!edgeCell(g,i)};case'corner':return{t,p,neg:!roomCorner(g,i)};
  case'on':{const f=firstObj(o=>g.obj[i]===o,objs.filter(o=>OB[o][3]));return f&&{t,p,o:f[0],neg:f[1]}}
  case'adj':{const f=firstObj(o=>nbs(N,i).some(j=>g.obj[j]===o));return f&&{t,p,o:f[0],neg:f[1]}}
  case'rhas':{const f=firstObj(o=>roomHas(g,R,o));return f&&{t,p,o:f[0],neg:f[1]}}
  case'rowobj':case'colobj':{const f=firstObj(o=>lineHas(g,i,o,t==='colobj'));return f&&{t,p,o:f[0],neg:f[1]}}
  case'same':{const q=oth.find(q=>q&&g.room[c.pos[q]]===R);return{t,p,q:q!=null?q:oth.find(q=>q)||oth[0],neg:q==null}}
  case'north':{const q=oth.find(q=>Math.floor(g.pos[q]/N)>r);return{t,p,q:q!=null?q:oth[0]}}
  case'west':{const q=oth.find(q=>g.pos[q]%N>k);return{t,p,q:q!=null?q:oth[0]}}
  case'diag':{const q=oth.find(q=>Math.abs(Math.floor(c.pos[q]/N)-r)===1&&Math.abs(c.pos[q]%N-k)===1);return{t,p,q:q!=null?q:oth[0],neg:q==null}}}
  return null}

/* ---- pestaña ---- */
function edDecl(p){const c=ED,r=edChk||edCheck();G=edGame(c);c.amb=c.amb||[];
  const P=G.people,fal=new Set(r.false),groups=[[-1,'Hechos comprobados']].concat(P.map((x,k)=>[k,k?x.name:'La víctima']),G.weapon?[[c.N,cap(G.weapon.name)+' · el arma']]:[]),busy=edBusy,liar=edM(c).liar;
  let head='';
  if(r.state==='err')head=`<div class="edcard err"><b>Antes de las declaraciones, termina el plano:</b><ul>${r.iss.filter(x=>x[0]==='err').map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul></div>`;
  else if(r.state==='ok'){const e=r.est;head=`<div class="edcard ok"><b>✓ El caso tiene una única solución, y es la tuya.</b><p>Dificultad estimada: <b>${ED_LV[e.level-1]}</b>. Un detective que deduce paso a paso lo resuelve en ${e.rounds} ronda${e.rounds===1?'':'s'} de deducción${e.trials?` y necesita probar ${e.trials} hipótesis`:' sin tantear'}${e.stuck?', pero alguna casilla solo sale probando a fondo':''}.</p></div>`}
  else if(r.state==='multi'||r.state==='other'){const alt=r.alt,diff=range(c.N).filter(k=>alt[k]!==c.pos[k]);
    head=`<div class="edcard ${r.state==='multi'?'warn':'err'}"><b>${r.state==='multi'?'⚠ Las declaraciones admiten más de una solución.':'✕ Las declaraciones solo admiten una solución, pero no es la tuya.'}</b><p>${r.state==='multi'?'Además de la tuya, esta otra colocación también las cumple todas':'Esta es la única colocación que las cumple'}:</p>
      <ul>${diff.map(k=>`<li>${esc(cap(P[k].low))}: ${cellTxt(alt[k])}${r.state==='multi'?` en vez de ${cellTxt(c.pos[k])}`:` (en tu solución, ${cellTxt(c.pos[k])})`}</li>`).join('')}</ul>
      <button class="btn sm" id="edAltB">${edAltOn?'Ocultar el plano':'Ver en el plano'}</button>${edAltOn?`<div class="board edalt">${edBoardHTML(c,alt,new Set(diff.map(k=>alt[k])))}</div>`:''}
      <p class="note">${r.state==='multi'?'Escribe una declaración que descarte la otra solución, pulsa «Completar automáticamente» o añade una de la reserva.':'Revisa las declaraciones marcadas en rojo: no se cumplen en tu solución.'}</p></div>`;G=edGame(c)}
  else if(r.state==='none')head=`<div class="edcard err"><b>✕ Ninguna colocación cumple todas las declaraciones a la vez.</b><p>${fal.size?'Las marcadas en rojo no se cumplen en tu solución: corrígelas, bórralas o vuelve a generarlas.':'Revisa las declaraciones.'}</p></div>`;
  else if(r.state==='nolie')head=`<div class="edcard warn"><b>Falta la mentira.</b><p>${esc(P[liar].name)} es el mentiroso: escribe la declaración falsa que dice, o deja que el juego te proponga una.</p><div class="tools"><button class="btn pri sm" id="edLieW">✎ Escribir la mentira</button><button class="btn sm" id="edLieM">Ir a «Mecánicas»</button></div></div>`;
  else if(r.state==='reloj'){const R=edM(c).reloj,k=(r.steps||[]).findIndex(x=>x===false),q=R.kill[k];head=`<div class="edcard warn"><b>⚠ El caso tiene una única solución, pero la contrarreloj no se sostiene.</b><p>Cuando muere ${esc(P[q]?P[q].low:'alguien')}${k?` (la muerte ${k+1})`:''} y se lleva sus declaraciones, las que quedan admiten más de una solución.</p><div class="tools"><button class="btn pri sm" id="edRlM">Cambiar el orden en «Mecánicas»</button></div></div>`}
  else if(r.state==='big')head=`<div class="edcard warn"><b>⚠ Hay demasiadas posibilidades para comprobarlo.</b><p>Escribe más declaraciones o pulsa «Completar automáticamente».</p></div>`;
  else head=`<div class="edcard warn"><b>Todavía no hay declaraciones.</b><p>Escríbelas tú, eligiendo en los menús qué dice cada sospechoso, o deja que el juego las genere a partir de tu plano y tu solución.</p></div>`;
  const warns=r.iss.filter(x=>x[0]==='warn'),nm0=c.clues.filter(x=>x.m).length,canComplete=r.state==='multi'||r.state==='big'||r.state==='nocl';
  const item=({x,ci})=>`<li class="${fal.has(ci)?'bad':''}"><span>${esc(txt(x))}</span>${fal.has(ci)?(x.lie?' <i>es verdad en tu solución: una mentira tiene que ser falsa</i>':' <i>no se cumple en tu solución</i>'):''}${x.lie?' <i class="edtag lie">mentira</i>':''}${x.m&&!x.lie?' <i class="edtag">a mano</i>':''}${x.tx?`<small class="edlog">Lo que comprueba el juego: ${esc(edAutoTxt(x))}</small>`:''}${x.t==='given'||x.t==='ev'||x.t==='was'?'':`<span class="edbt">${x.alibi?'':`<button class="edx" data-ed="${ci}" aria-label="Cambiar la declaración">✎</button>`}<button class="edx" data-del="${ci}" aria-label="Borrar la declaración">✕</button></span>`}</li>`;
  const ambOf=k=>c.amb.map((a,ai)=>({a,ai})).filter(({a})=>a.p===k).map(({a,ai})=>`<li class="amb"><span>«${esc(a.tx)}»</span> <i class="edtag amb">ambiente</i><span class="edbt"><button class="edx" data-am="${ai}" aria-label="Cambiar la frase">✎</button><button class="edx" data-amx="${ai}" aria-label="Borrar la frase">✕</button></span></li>`).join('');
  const sp=x=>x.t==='wit'||x.t==='ev'||x.t==='was'||x.alibi;
  let list=groups.map(([k,t])=>{const cl=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.p===k&&!sp(x)),am=k>=0?ambOf(k):'';if(!cl.length&&!am)return'';
    return`<div class="pc edpc">${k===c.N?weaponCard(G):k>=0?polaroid(P[k],k):'<div class="fx">?</div>'}<div><small>${esc(t)}</small><ul>${cl.map(item).join('')}${am}</ul></div></div>`}).join('');
  {const wl=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.t==='wit'),el=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.t==='ev').sort((a,b)=>a.x.n-b.x.n);
    if(wl.length&&G.witness)list+=`<div class="pc edpc wit">${polaroid(edWitP(G.witness),3)}<div><small>Testigo · ${esc(cap(G.witness.name))}${G.witness.cell>=0?', desde '+cellTxt(G.witness.cell):''}</small><ul>${wl.map(item).join('')}</ul></div></div>`;
    const hl=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.t==='was'),al=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.alibi);
    if(hl.length)list+=`<div class="pc edpc hrc"><div class="fx hr">22:00</div><div><small>Una hora antes · se cambian en el plano, modo 22:00</small><ul>${hl.map(item).join('')}</ul></div></div>`;
    if(al.length)list+=`<div class="pc edpc alc"><div class="fx">⇄</div><div><small>Coartadas · se añaden en «Mecánicas»</small><ul>${al.map(item).join('')}</ul></div></div>`;
    if(el.length&&G.evidence)list+=`<div class="pc edpc evc"><div class="fx evx"><svg viewBox="0 0 60 60">${evMarker('?')}</svg></div><div><small>Pistas físicas · se cambian en «Mecánicas»</small><ul>${el.map(item).join('')}</ul></div></div>`}
  p.innerHTML=`${head}${warns.length?`<div class="edcard note"><ul>${warns.map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul></div>`:''}
  <div class="tools"><button class="btn pri" id="edWrite" ${r.state==='err'?'disabled':''}>✎ Escribir una declaración</button>${canComplete&&c.clues.length>1?`<button class="btn pri" id="edFill" ${busy?'disabled':''}>${busy?'Completando…':'Completar automáticamente'}</button>`:''}</div>
  ${canComplete&&c.clues.length>1?'<p class="note">«Completar» añade las declaraciones que falten hasta que solo quepa tu solución, sin tocar las que ya hay.</p>':''}
  <h3 class="sec">Declaraciones · ${c.clues.filter(x=>x.t!=='given').length}</h3>${list||'<p class="note">Ninguna todavía.</p>'}
  ${r.state!=='err'&&c.clues.length>1?'<div class="tools"><button class="btn" id="edAdd">Añadir de la reserva ›</button></div>':''}
  <h3 class="sec">Declaraciones automáticas</h3><p class="note">El generador elige declaraciones que llevan a tu solución, y solo a ella.${nm0?` Se conservan las ${nm0} que has escrito o retocado a mano.`:''}</p>
  <div class="edseg" id="edTg">${[['facil','Fácil'],['medio','Media'],['dificil','Difícil']].map(([k,l])=>`<button class="tab${k===c.target?' on':''}" data-tg="${k}">${l}</button>`).join('')}</div>
  <div class="tools"><button class="btn" id="edAuto" ${r.state==='err'||busy?'disabled':''}>${busy?'Generando…':c.clues.length>1?'Volver a generar':'Generar declaraciones'}</button>${c.clues.length>1?'<button class="btn" id="edClr">Borrar todas</button>':''}</div>
  <h3 class="sec">Frases de ambiente</h3><p class="note">Texto libre que da color al caso («Odio las tormentas», «Nadie me cae bien en esta casa»). No son pistas: el juego no las usa para resolver y se muestran aparte, en cursiva. Procura que no contradigan las declaraciones.</p>
  <div class="tools"><button class="btn" id="edAmb">+ Frase de ambiente</button></div>`;
  $('#edTg').onclick=e=>{const b=e.target.closest('[data-tg]');if(!b)return;c.target=b.dataset.tg;edSave();$('#edTg').querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b))};
  $('#edAuto').onclick=()=>edAuto(false);$('#edWrite').onclick=()=>edClueSheet(null);$('#edAmb').onclick=()=>edAmbSheet(null);
  const fb=$('#edFill');if(fb)fb.onclick=()=>edAuto(true);
  const cl=$('#edClr');if(cl)cl.onclick=()=>confirmBox('¿Borrar todas las declaraciones?','Se quedará solo la casilla del cadáver, también sin las escritas a mano. Las frases de ambiente se conservan.','Borrar','Cancelar',()=>{c.clues=c.clues.filter(x=>x.t==='given');edRecheck(true)});
  const ab=$('#edAltB');if(ab)ab.onclick=()=>{edAltOn=!edAltOn;edDecl(p)};
  const ad=$('#edAdd');if(ad)ad.onclick=edAddSheet;
  const lw=$('#edLieW');if(lw)lw.onclick=()=>edClueSheet(null,{lie:true});const lm=$('#edLieM');if(lm)lm.onclick=()=>{edTab='mec';edScreen()};const rl=$('#edRlM');if(rl)rl.onclick=()=>{edTab='mec';edScreen()};
  p.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const k=+b.dataset.del,x=c.clues[k];c.clues.splice(k,1);const s=strip(x);delete s.m;delete s.tx;if(!x.lie&&!c.reserve.some(y=>edKey(y)===edKey(s)))c.reserve.unshift(s);edRecheck(true)});
  p.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>edClueSheet(+b.dataset.ed));
  p.querySelectorAll('[data-am]').forEach(b=>b.onclick=()=>edAmbSheet(+b.dataset.am));
  p.querySelectorAll('[data-amx]').forEach(b=>b.onclick=()=>{c.amb.splice(+b.dataset.amx,1);edSave();edDecl(p)})}

/* ---- declaración guiada ---- */
// o.lie: abrirla como la mentira del mentiroso (desde «Mecánicas»)
function edClueSheet(ci,o={}){const c=ED,N=c.N,edit=ci!=null&&c.clues[ci];G=edGame(c);const g=G,P=g.people,H=edHab(c),M=edM(c),hasW=!!(g.weapon&&g.weapon.cell>=0);sheetStack=[];
  let x=edit?strip(c.clues[ci]):edDefaults(c,g,'room',o.lie&&M.liar!=null?M.liar:1),tx=edit?(x.tx||''):'',lie=edit?!!x.lie:!!(o.lie&&M.liar!=null);delete x.tx;delete x.m;delete x.lie;
  if(lie&&!edit)x=edFalse(x,g)||x;
  // wm: declaración del testigo (t:'wit'; x.p es la persona a la que vio)
  const hasWit=!!(g.witness&&g.witness.cell>=0);let wm=edit?x.t==='wit':!!(o.wit&&hasWit);if(wm&&!edit){x=edWitDef(g,1,'room');lie=false}
  const objs=edObjs(c),vr=g.room[c.pos[0]],nmW=cap(hasW?g.weapon.name:'');
  const sel=(k,opts,val)=>`<select class="edin" data-k="${k}">${opts.map(([v,l])=>`<option value="${v}"${String(v)===String(val)?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
  const yn=(a,b)=>`<div class="edseg sm" data-k="neg"><button class="tab${x.neg?'':' on'}" data-v="0">${a}</button><button class="tab${x.neg?' on':''}" data-v="1">${b}</button></div>`;
  const roomsO=c.rooms.map((rm,R)=>[R,cap(rm.n[0]+' '+rm.n[1])]),objO=l=>l.map(o=>[o,cap(OB[o][0])]);
  const whoO=()=>range(N).filter(q=>q!==x.p&&(x.p<N||q)).map(q=>[q,q?P[q].name:'La víctima']).concat(hasW&&x.p<N&&(x.t==='north'||x.t==='west')?[[N,nmW+' (el arma)']]:[]);
  const params=()=>{switch(x.t){
    case'room':return`<div class="edrow"><span>${cap(H)}</span>${sel('R',roomsO,x.R)}</div>${yn('Estaba','No estaba')}`;
    case'row':return`<div class="edrow"><span>Fila</span>${sel('v',range(N).map(k=>[k,'Fila '+(k+1)]),x.v)}</div>`;
    case'col':return`<div class="edrow"><span>Columna</span>${sel('v',range(N).map(k=>[k,'Columna '+colL(k)]),x.v)}</div>`;
    case'half':return`<div class="edrow"><span>Mitad</span>${sel('d',[['n','Norte (arriba)'],['s','Sur (abajo)'],['w','Oeste (izquierda)'],['e','Este (derecha)']],x.d)}</div>`;
    case'edge':return yn(c.out?'En el linde':'Junto a la pared',c.out?'Lejos del linde':'Lejos de la pared');
    case'corner':return yn('En una esquina','En ninguna esquina');
    case'on':{const st=objs.filter(o=>OB[o][3]);return st.length?`<div class="edrow"><span>Objeto</span>${sel('o',objO(st),x.o)}</div>${yn('Estaba encima','No estaba encima')}`:'<p class="note">No hay en el plano ningún objeto sobre el que se pueda estar.</p>'}
    case'adj':case'rowobj':case'colobj':return`<div class="edrow"><span>Objeto</span>${sel('o',objO(objs),x.o)}</div>${yn(x.t==='adj'?'Estaba junto':'Había','No '+(x.t==='adj'?'estaba junto':'había'))}`;
    case'rhas':{const cnt=!x.neg&&!NOCOUNT.has(x.o);return`<div class="edrow"><span>Objeto</span>${sel('o',objO(objs),x.o)}</div>${yn('Con','Sin')}${cnt?`<div class="edrow"><span>Cuántos</span>${sel('k',[['','Al menos uno']].concat([1,2,3,4,5].map(k=>[k,'Exactamente '+k])),x.k==null?'':x.k)}</div>`:''}`}
    case'same':case'diag':return`<div class="edrow"><span>Con</span>${sel('q',whoO(),x.q)}</div>${x.t==='same'?yn('Misma '+H,H==='zona'?'Zonas distintas':'Habitaciones distintas'):yn('En diagonal','No en diagonal')}`;
    case'north':case'west':return`<div class="edrow"><span>Que</span>${sel('q',whoO(),x.q)}</div><p class="note">Para decir «más al ${x.t==='north'?'sur':'este'}», escribe la declaración de la otra persona${hasW&&x.p<N?' (o del arma)':''}.</p>`;
    case'count':return`<div class="edrow"><span>${cap(H)}</span>${sel('R',roomsO,x.R)}</div><div class="edrow"><span>Personas</span>${sel('k',range(N+1).map(k=>[k,k?k===1?'Una sola':'Exactamente '+k:'Nadie']),x.k)}</div>`}return''};
  const draw=()=>{const tr=holds(g,x,g.pos),ok=lie?!tr:tr,isLiar=!wm&&M.liar!=null&&x.p===M.liar,dup=c.clues.some((y,k)=>k!==ci&&edKey(y)===edKey(x)),alt=edChk&&edChk.alt,kills=!lie&&alt&&!holds(g,x,alt);
    const tells=!lie&&!wm&&x.p===g.murderer&&((x.t==='room'&&!x.neg&&x.R===vr)||(x.t==='same'&&x.q===0&&!x.neg));
    const T=edTypes(c,x.p===N),auto=edAutoTxt(x),oldLie=lie&&c.clues.find((y,k)=>y.lie&&k!==ci);
    sheet(lie?(edit?'Cambiar la mentira':'Escribir la mentira'):edit?'Cambiar la declaración':'Escribir una declaración',`<h3 class="sec">¿Quién lo dice?</h3><div class="edchips ppl" id="ecP">${range(N).slice(1).map(q=>`<button class="edchip${q===x.p&&!wm?' on':''}" data-p="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b>${q===M.liar?'<small>mentiroso</small>':''}</button>`).join('')}${hasW?`<button class="edchip${x.p===N?' on':''}" data-p="${N}"><span class="mi wp"><svg viewBox="0 0 60 60">${WICON[g.weapon.icon]||WICON.hoja}</svg></span><b>Arma</b></button>`:''}${hasWit?`<button class="edchip${wm?' on':''}" data-p="W"><span class="mi">${avatarSVG(edWitP(g.witness))}</span><b>Testigo</b></button>`:''}<button class="edchip${x.p<0?' on':''}" data-p="-1"><b>Hecho comprobado</b></button></div>
      ${x.p<0?'<p class="note">Un hecho comprobado no es de nadie: dice cuántas personas había en una '+H+'.</p>':x.p===N?`<p class="note">No es de nadie: dice dónde estaba ${esc(g.weapon.name)}, como las pistas sobre el arma de los casos del juego.</p>`:''}
      ${isLiar?`<div class="edseg" id="ecL"><button class="tab${lie?'':' on'}" data-l="0">Dice la verdad</button><button class="tab${lie?' on':''}" data-l="1">Es su mentira</button></div><p class="note">${esc(P[x.p].name)} es el mentiroso: tiene una sola declaración falsa; las demás son verdad.</p>`:''}
      ${wm?`<p class="note">${esc(cap(g.witness.name))} no es sospechos${g.witness.g==='f'?'a':'o'}: dice dónde vio a alguien desde su sitio, ${cellTxt(g.witness.cell)}.</p>
      <h3 class="sec">¿A quién vio?</h3><div class="edchips ppl" id="ecWq">${range(N).slice(1).map(q=>`<button class="edchip${q===x.p?' on':''}" data-q="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b></button>`).join('')}</div>
      <h3 class="sec">¿Qué dice?</h3><select class="edin" id="ecWk">${ED_WITK.map(([k,f])=>`<option value="${k}"${k===x.k?' selected':''}>${esc(f(H))}</option>`).join('')}</select>
      ${'nswe'.includes(x.k)?'':`<div class="edseg sm" id="ecWn"><button class="tab${x.neg?'':' on'}" data-v="0">Lo vio</button><button class="tab${x.neg?' on':''}" data-v="1">Asegura que no</button></div>`}`:x.p<0?'':`<h3 class="sec">¿Qué dice?</h3><select class="edin" id="ecT">${[...new Set(T.map(t=>t[2]))].map(gr=>`<optgroup label="${gr}">${T.filter(t=>t[2]===gr).map(([k,l])=>`<option value="${k}"${k===x.t?' selected':''}>${esc(l)}</option>`).join('')}</optgroup>`).join('')}</select>`}
      <div id="ecQ">${wm?'':params()}</div>
      <div class="edcard ${ok?dup?'warn':'ok':'err'}"><small>El juego lo redacta así:</small><p><b>${esc(auto)}</b></p>
        <p>${lie?(ok?'✓ Es falsa en tu solución: sirve como mentira.':'✕ Es verdad en tu solución: una mentira tiene que ser falsa.'):ok?'✓ Es verdad en tu solución.':'✕ No se cumple en tu solución: con ella el caso no tendría la solución que has puesto.'}${dup?' Ya está en la lista.':''}${ok&&kills?' ★ Descarta la otra solución que ahora admite el caso.':''}</p>${ok&&tells?'<p class="note">Ojo: esta declaración señala directamente al asesino.</p>':''}${oldLie?`<p class="note">Sustituirá a la mentira de ahora: «${esc(txt(oldLie))}».</p>`:''}</div>
      <h3 class="sec">Con tus palabras (opcional)</h3><textarea id="ecTx" class="edin ta short" rows="3" maxlength="200" placeholder="${esc(auto)}">${esc(tx)}</textarea>
      <p class="note">Puedes cambiar la redacción, pero no el sentido: el juego comprueba lo de arriba, no tu frase. Si lo dejas vacío, sale la frase del juego.</p>
      <div class="tools"><button class="btn pri" id="ecOk" ${ok&&!dup?'':'disabled'}>${edit?'Guardar':'Añadir'}</button>${edit?'<button class="btn" id="ecDel">Borrar</button>':''}<button class="btn" data-close>Cancelar</button></div>`);
    const mb=$('#mbox');
    $('#ecP').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;if(b.dataset.p==='W'){if(wm)return;wm=true;lie=false;x=edWitDef(g,x.p>=1&&x.p<N?x.p:1,'room');draw();return}
      const q=+b.dataset.p;if(q===x.p&&!wm)return;wm=false;
      const t=q<0?'count':q===N?(ED_WTYPES.includes(x.t)?x.t:'adj'):x.t==='count'?'room':x.t;x=edDefaults(c,g,t,q)||edDefaults(c,g,q===N?'edge':'room',q);
      if(lie&&q===M.liar)x=edFalse(x,g)||x;else lie=false;draw()};
    const lt=$('#ecL');if(lt)lt.onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const l=b.dataset.l==='1';if(l===lie)return;lie=l;x=(l?edFalse(x,g):edDefaults(c,g,x.t,x.p))||x;draw()};
    const ts=$('#ecT');if(ts)ts.onchange=e=>{let nx=edDefaults(c,g,e.target.value,x.p);if(!nx){say('No hay objetos en el plano para esa declaración.',true);draw();return}if(lie)nx=edFalse(nx,g)||nx;x=nx;draw()};
    mb.querySelectorAll('#ecQ select').forEach(s=>s.onchange=()=>{const k=s.dataset.k,v=s.value;if(k==='o')x.o=v;else if(k==='d')x.d=v;else if(k==='k'&&x.t==='rhas'){if(v==='')delete x.k;else x.k=+v}else x[k]=+v;
      if(x.t==='rhas'&&(x.neg||NOCOUNT.has(x.o)))delete x.k;draw()});
    const ng=mb.querySelector('#ecQ [data-k="neg"]');if(ng)ng.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;x.neg=b.dataset.v==='1';if(x.t==='rhas'&&x.neg)delete x.k;draw()};
    $('#ecTx').oninput=e=>{tx=e.target.value};
    const wq=$('#ecWq');if(wq)wq.onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const q=+b.dataset.q;if(q===x.p)return;x=edWitDef(g,q,x.k);draw()};
    const wk=$('#ecWk');if(wk)wk.onchange=()=>{const k=wk.value;x='nswe'.includes(k)?{t:'wit',p:x.p,k,neg:false}:edWitDef(g,x.p,k);draw()};
    const wn=$('#ecWn');if(wn)wn.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;x.neg=b.dataset.v==='1';draw()};
    $('#ecOk').onclick=()=>{const t2=tx.trim().replace(/\s+/g,' '),y={...x,m:1};if(t2&&t2!==auto)y.tx=t2;if(lie)y.lie=1;if(edit)c.clues[ci]=y;else c.clues.push(y);
      if(lie)c.clues=c.clues.filter(z=>z===y||!z.lie);closeSheet();edRecheck(true);if(edTab==='mec')edPane();say((lie?'Mentira: ':edit?'Cambiada: ':'Añadida: ')+txt(y))};
    const dl=$('#ecDel');if(dl)dl.onclick=()=>{c.clues.splice(ci,1);closeSheet();edRecheck(true);if(edTab==='mec')edPane()}};
  draw()}

/* ---- frases de ambiente ---- */
function edAmbSheet(ai){const c=ED,P=edPeople(c),a=ai!=null?{...c.amb[ai]}:{p:1,tx:''};sheetStack=[];
  sheet(ai!=null?'Cambiar la frase de ambiente':'Frase de ambiente',`<p>Algo que dice o piensa alguien, para dar ambiente. <b>No cuenta como pista</b>: se muestra aparte, en cursiva, y el juego no la usa para comprobar la solución.</p>
    <h3 class="sec">¿Quién?</h3><div class="edchips ppl" id="eaP">${P.map((x,k)=>`<button class="edchip${k===a.p?' on':''}" data-p="${k}"><span class="mi">${avatarSVG(x)}</span><b>${esc(k?x.tag:'Víctima')}</b></button>`).join('')}</div>
    <h3 class="sec">Frase</h3><textarea id="eaT" class="edin ta short" rows="3" maxlength="160" placeholder="Esta casa siempre me ha dado escalofríos.">${esc(a.tx)}</textarea>
    <p class="note">Mejor que no diga dónde estaba nadie: un jugador podría tomarla por una pista.</p>
    <div class="tools"><button class="btn pri" id="eaOk">${ai!=null?'Guardar':'Añadir'}</button><button class="btn" data-close>Cancelar</button></div>`);
  $('#eaP').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;a.p=+b.dataset.p;$('#eaP').querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('on',x===b))};
  $('#eaOk').onclick=()=>{a.tx=$('#eaT').value.trim().replace(/\s+/g,' ');if(!a.tx){say('Escribe la frase.',true);return}c.amb=c.amb||[];if(ai!=null)c.amb[ai]=a;else c.amb.push(a);closeSheet();edSave();edPane()}}
/* ===================== MECÁNICAS ESPECIALES (pestaña del creador) =====================
   Entrega 4: arma del crimen y mentiroso. Todo lo nuevo del caso va en c.mech (los casos sin c.mech siguen igual):
   c.mech={weapon:{name,icon,cell},liar:p}. El arma es la «persona» N (como en el juego: G.weapon y G.pos[N]);
   sus declaraciones llevan p:N (o q:N en «más al norte/oeste que el arma»). La mentira es una declaración del
   mentiroso con lie:1 que es falsa en la solución del autor; la comprobación sigue la regla del juego: exactamente
   una de las declaraciones (salvo la casilla del cadáver) es falsa. */
const ED_WEAPONS=(()=>{const seen=new Set(),L=[];Object.values(WEAPONS).forEach(a=>a.forEach(([n,i])=>{if(!seen.has(n)&&WICON[i]){seen.add(n);L.push([n,i])}}));
  return L.sort((a,b)=>edTag(a[0]).localeCompare(edTag(b[0]),'es'))})();
const edM=c=>c.mech||{};
// la solución completa: personas y, si hay arma, su casilla al final (como G.pos en una partida)
const edSol=c=>{const W=edM(c).weapon;return W?c.pos.concat([W.cell]):c.pos.slice()};
// texto corto de las mecánicas del caso: «arma (el candelabro), mentiroso (Ana)»
const edMechTxt=c=>{const M=edM(c),L=[];if(M.weapon)L.push(`arma (${M.weapon.name})`);if(M.liar!=null&&c.ppl[M.liar-1])L.push(`mentiroso (${edPeople(c)[M.liar].name})`);if(M.wit)L.push(`testigo (${String(M.wit.name||'').trim()||'sin nombre'})`);if(M.ev)L.push(M.ev.length===1?'pistas físicas (1 indicio)':`pistas físicas (${M.ev.length} indicios)`);
  if(M.alibi){const n=c.clues.filter(x=>x.alibi).length;L.push(n===1?'coartadas (1)':`coartadas (${n})`)}if(M.hora){const n=M.hora.at.filter((x,q)=>q>0&&x>=0).length;L.push(`una hora antes (${n} persona${n===1?'':'s'})`)}if(M.reloj)L.push(`contrarreloj (una muerte cada ${clock(M.reloj.kiv||edKivDef(c.N))})`);return L.join(', ')};
function edMechTidy(c){if(c.mech&&!c.mech.weapon&&c.mech.liar==null&&!c.mech.wit&&!c.mech.ev&&!c.mech.alibi&&!c.mech.hora&&!c.mech.reloj)delete c.mech}
const edMurd=c=>{if(c.pos[0]<0)return-1;const vr=c.room[c.pos[0]],m=range(c.N).filter(p=>p&&c.pos[p]>=0&&c.room[c.pos[p]]===vr);return m.length===1?m[0]:-1};
// casillas donde puede estar el arma: sala del cadáver, libres y pegadas al asesino (no en diagonal)
function edWCells(c,pos){pos=pos||c.pos;const m=edMurd({...c,pos});if(m<0)return[];const vr=c.room[pos[0]];
  return nbs(c.N,pos[m]).filter(j=>c.mask[j]&&c.room[j]===vr&&!pos.includes(j)&&canStand(c.obj[j]))}
function edMechIssues(c,L,nm2){const M=edM(c),N=c.N,W=M.weapon;
  if(W){const w=W.cell;
    if(!(w>=0))L.push(['err','Coloca el arma en el plano (pestaña «Mecánicas» o herramienta «Personas»).']);
    else{const p=c.pos.indexOf(w),m=edMurd(c);
      if(!c.mask[w])L.push(['err','El arma está fuera del mapa.']);
      else if(p>=0)L.push(['err',`El arma está en la misma casilla que ${nm2(p)}: tiene que ir en una casilla libre.`]);
      else if(c.obj[w]&&!canStand(c.obj[w]))L.push(['err',`El arma está sobre ${OB[c.obj[w]][1]}, que no se puede pisar.`]);
      else if(c.pos[0]>=0&&c.room[w]!==c.room[c.pos[0]])L.push(['err',`El arma tiene que estar en la misma ${c.out?'zona':'habitación'} que la víctima.`]);
      else if(m>0&&!nbs(N,c.pos[m]).includes(w))L.push(['err',`El arma tiene que estar junto al asesino (${nm2(m)}): en una casilla pegada a la suya por un lado, no en diagonal.`])}}
  else if(c.clues.some(x=>x.p===N||x.q===N))L.push(['err','Hay declaraciones sobre el arma, pero el arma está desactivada.']);
  const lies=c.clues.filter(x=>x.lie);
  if(M.liar!=null){if(!(M.liar>=1&&M.liar<N))L.push(['err','Elige quién es el mentiroso (pestaña «Mecánicas»).']);
    else if(lies.length>1)L.push(['err','Solo puede haber una mentira.']);
    else if(lies.length&&lies[0].p!==M.liar)L.push(['err',`La mentira tiene que ser una declaración de ${nm2(M.liar)}, el mentiroso.`])}
  else if(lies.length)L.push(['err','Hay una declaración marcada como mentira, pero el mentiroso está desactivado.']);
  edWitIssues(c,L,nm2);edE6Issues(c,L,nm2)}
// solucionador con la regla del mentiroso: se prueba cada declaración como la falsa (negada) y se suman las soluciones
function edSolveM(g,cl,limit,budget){if(!g.opts||!g.opts.liar){const r=solve(g,cl,limit,budget);r.sols=r.sols||[];return r}
  const out={count:0,complete:true,sols:[],sol:null};
  for(const k of cl){if(k.t==='given')continue;const r=solve(g,cl.filter(x=>x!==k).concat([negate(k)]),limit,Math.min(budget,60000));
    if(!r.complete)out.complete=false;out.count+=r.count;for(const a of r.sols||[])if(out.sols.length<limit)out.sols.push(a);if(out.count>=limit)break}
  out.sol=out.sols[0]||null;return out}
// la misma declaración, cambiada para que sea falsa en la solución (para escribir la mentira)
function edFalse(x,g){const N=g.N,cand=[],add=o=>{const y={...x,...o};if(y.t==='rhas'&&y.neg)delete y.k;cand.push(y)};
  if('neg' in x)add({neg:!x.neg});if(x.R!=null)for(let R=0;R<g.rooms.length;R++)add({R});if(x.v!=null)for(let v=0;v<N;v++)add({v});
  if(x.d)['n','s','w','e'].forEach(d=>add({d}));if(x.q!=null)for(let q=0;q<=N;q++)if(q!==x.p&&(q<N||g.weapon))add({q});
  if(x.o)edObjs({obj:g.obj}).forEach(o=>{if(x.t!=='on'||OB[o][3])add({o})});if(x.t==='rhas'&&x.k!=null)for(let k=1;k<=5;k++)add({k});
  return cand.find(y=>!holds(g,y,g.pos))||null}
// añade declaraciones de la reserva hasta que, sea cual sea la falsa, solo quepa la solución del autor
function edLiarFix(c){const g=edGame(c);if(!g.opts.liar||!c.clues.some(x=>x.lie))return 0;const set=c.clues.map(strip),have=new Set(set.map(edKey)),same=a=>a.every((v,k)=>v===g.pos[k]);
  let res=c.reserve.filter(x=>!x.lie&&x.t!=='was'&&(!x.alibi||edM(c).alibi)&&!have.has(edKey(x))&&holds(g,x,g.pos)),n=0,ok=false;
  for(let t=0;t<40;t++){const r=edSolveM(g,set,2,60000),alt=r.sols.find(a=>!same(a));if(!alt&&r.complete&&r.count===1){ok=true;break}
    const add=alt?res.find(x=>!holds(g,x,alt)):res[0];if(!add)break;res=res.filter(x=>x!==add);set.push(strip(add));n++}
  const ks=new Set(set.map(edKey));c.clues=set;c.reserve=c.reserve.filter(x=>!ks.has(edKey(x)));return ok?n:-1}
// propone una mentira para el mentiroso: como el generador (sala, objeto al lado, más al norte que otro) y, si puede, que deje el caso con solución única
function edLieSuggest(c){const g=edGame(c),N=c.N,p=edM(c).liar,i=g.pos[p],vr=g.room[g.pos[0]],m=edMurd(c),objs=edObjs(c),fp=[];
  for(let R=0;R<g.rooms.length;R++)if(g.room[i]!==R&&!(R===vr&&p!==m))fp.push({t:'room',p,R,neg:false});
  for(const o of objs)if(!nbs(N,i).some(j=>g.obj[j]===o))fp.push({t:'adj',p,o,neg:false});
  for(let q=1;q<N;q++)if(q!==p&&Math.floor(g.pos[q]/N)<Math.floor(i/N))fp.push({t:'north',p,q});
  if(!fp.length)return null;const L=fp.map(x=>({x,r:Math.random()})).sort((a,b)=>a.r-b.r).map(a=>a.x),base=c.clues.filter(x=>!x.lie).map(strip),same=a=>a.every((v,k)=>v===g.pos[k]);
  if(base.filter(x=>x.t!=='given').length)for(const x of L.slice(0,8)){const r=edSolveM(g,base.concat([{...x,lie:1}]),2,30000);if(r.complete&&r.count===1&&same(r.sols[0]))return{x,ok:true}}
  return{x:L[0],ok:false}}

/* ---- pestaña ---- */
function edMec(p){const c=ED,M=edM(c),N=c.N,P=edPeople(c),W=M.weapon;G=edGame(c);
  const nW=c.clues.filter(x=>x.p===N||x.q===N).length,lie=c.clues.find(x=>x.lie),cells=W?edWCells(c):[],m=edMurd(c);
  const tg=(k,on,l,d)=>`<button class="tg${on?' on':''}" data-mk="${k}" aria-pressed="${on}"><b>${l}</b><span>${d}</span></button>`;
  let h=`<p class="tipb">Las mecánicas especiales del juego, para tu caso. Quien lo juegue verá sus reglas al empezar, igual que en los casos del juego.</p>
  <div class="menu edmec">${tg('weapon',!!W,'Arma del crimen','Hay que situar también el arma: estaba en la sala del cadáver, en una casilla libre y junto al asesino.')}</div>`;
  if(W){h+=`<div class="edwp"><span class="mi wp"><svg viewBox="0 0 60 60">${WICON[W.icon]||WICON.hoja}</svg></span><select id="emWn" class="edin" aria-label="Arma">${ED_WEAPONS.map(([n,i])=>`<option value="${esc(n)}"${n===W.name?' selected':''}>${esc(cap(n))}</option>`).join('')}</select></div>
    <h3 class="sec">¿Dónde estaba?</h3><p class="tipb">${W.cell>=0?`${esc(cap(W.name))} está en <b>${cellTxt(W.cell)}</b>. `:''}${cells.length?'Toca una de las casillas marcadas: son las libres de la '+(c.out?'zona':'habitación')+' de la víctima pegadas al asesino.':m<0?'Primero coloca a la víctima y al asesino (pestaña «Plano», herramienta «Personas»).':'El asesino no tiene ninguna casilla libre a su lado en la '+(c.out?'zona':'habitación')+' de la víctima: mueve a alguien o quita algún mueble.'}</p>
    <div class="board edboard" id="emB">${edBoardHTML(c,edSol(c),new Set(cells),'#1f8a4c')}</div>
    <p class="note">${nW?`Hay ${nW} declaración${nW>1?'es':''} sobre el arma.`:'Todavía no hay declaraciones sobre el arma.'} Escríbelas en «Declaraciones» eligiendo «${esc(cap(W.name))}» como quien lo dice, o deja que el juego las genere.</p>`}
  h+=`<div class="menu edmec">${tg('liar',M.liar!=null,'Un mentiroso','Exactamente una de las declaraciones es falsa. Quien juega no sabe cuál; tú decides quién miente y qué dice.')}</div>`;
  if(M.liar!=null){h+=`<h3 class="sec">¿Quién miente?</h3><div class="edchips ppl" id="emL">${range(N).slice(1).map(q=>`<button class="edchip${q===M.liar?' on':''}" data-lp="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b>${q===m?'<small>asesino</small>':''}</button>`).join('')}</div>
    <h3 class="sec">Su mentira</h3>${lie?`<div class="edcard ${holds(G,lie,G.pos)?'err':'ok'}"><p><b>${esc(txt(lie))}</b></p>${lie.tx?`<small class="edlog">Lo que comprueba el juego: ${esc(edAutoTxt(lie))}</small>`:''}<p>${holds(G,lie,G.pos)?'✕ Es verdad en tu solución: una mentira tiene que ser falsa.':'✓ Es falsa en tu solución.'}</p></div>`:'<p class="note">Todavía no la has escrito.</p>'}
    <div class="tools"><button class="btn pri" id="emLw">${lie?'✎ Cambiar la mentira':'✎ Escribir la mentira'}</button><button class="btn" id="emLs">${lie?'Proponer otra':'Proponer una'}</button></div>
    <p class="note">Todas las demás declaraciones, también las otras de ${esc(P[M.liar].low)}, tienen que ser verdad. La comprobación en vivo resuelve el caso como quien juega: probando cada declaración como la falsa. Si con alguna sale otra solución, añade declaraciones o pulsa «Completar automáticamente» en «Declaraciones».</p>`}
  h+=edMecWitHTML(c)+edMecEvHTML(c)+edMecE6HTML(c);
  p.innerHTML=h;
  p.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const k=b.dataset.mk;c.mech=c.mech||{};if(edE6Toggle(k,c,p))return;
    if(k==='wit'){const nw=c.clues.filter(x=>x.t==='wit').length;if(c.mech.wit){const go=()=>{delete c.mech.wit;c.clues=c.clues.filter(x=>x.t!=='wit');c.reserve=c.reserve.filter(x=>x.t!=='wit');edMechTidy(c);edRecheck(true);edMec(p)};
        if(nw)confirmBox('¿Quitar al testigo?',`Se borrarán sus ${nw} declaraciones.`,'Quitar','Cancelar',go);else go();return}
      const nm=edWitNames(c)[0],cs=edWitCells(c);c.mech.wit={name:nm[0],g:nm[1],av:edAv(nm[1],nm[0],c.dress),cell:cs.length?pick(cs):-1};edRecheck(true);edMec(p);return}
    if(k==='ev'){if(c.mech.ev){const go=()=>{delete c.mech.ev;edMechTidy(c);edRecheck(true);edMec(p)};if(c.mech.ev.length)confirmBox('¿Quitar las pistas físicas?',`Se borrarán ${c.mech.ev.length>1?'los '+c.mech.ev.length+' indicios':'el indicio'} del plano.`,'Quitar','Cancelar',go);else go();return}
      c.mech.ev=[];edEvSel=0;edRecheck(true);edMec(p);return}
    if(k==='weapon'){if(c.mech.weapon){const go=()=>{delete c.mech.weapon;c.clues=c.clues.filter(x=>x.p!==N&&x.q!==N);c.reserve=c.reserve.filter(x=>x.p!==N&&x.q!==N);edMechTidy(c);edRecheck(true);edMec(p)};
        if(nW)confirmBox('¿Quitar el arma?',`Se borrarán las ${nW} declaraciones sobre ella.`,'Quitar','Cancelar',go);else go();return}
      const ws=WEAPONS[c.out?(c.bg||'').replace(/Bg$/,''):'casa']||WEAPONS.casa,w=ws[0];c.mech.weapon={name:w[0],icon:w[1],cell:edWCells(c)[0]??-1};edRecheck(true);edMec(p);return}
    if(c.mech.liar!=null){const go=()=>{delete c.mech.liar;c.clues=c.clues.filter(x=>!x.lie);edMechTidy(c);edRecheck(true);edMec(p)};if(lie)confirmBox('¿Quitar el mentiroso?','Se borrará su mentira.','Quitar','Cancelar',go);else go();return}
    c.mech.liar=range(N).slice(1).find(q=>q!==m)||1;edRecheck(true);edMec(p)});
  const wn=$('#emWn');if(wn)wn.onchange=()=>{const w=ED_WEAPONS.find(x=>x[0]===wn.value);if(w){W.name=w[0];W.icon=w[1];edRecheck(true);edMec(p)}};
  const eb=$('#emB');if(eb)eb.onclick=e=>{const t=e.target.closest('[data-c]');if(!t)return;const i=+t.dataset.c;
    if(!cells.includes(i)){say(i===W.cell?'':c.pos.includes(i)?'Esa casilla está ocupada: el arma tiene que ir en una casilla libre.':!c.mask[i]?'Esa casilla está fuera del mapa.':c.obj[i]&&!canStand(c.obj[i])?`Ahí hay ${OB[c.obj[i]][1]}.`:`El arma tiene que estar en la ${c.out?'zona':'habitación'} de la víctima, pegada al asesino.`,i!==W.cell);if(i!==W.cell)return}
    W.cell=i===W.cell?-1:i;edRecheck(true);edMec(p)};
  const el=$('#emL');if(el)el.onclick=e=>{const b=e.target.closest('[data-lp]');if(!b)return;const q=+b.dataset.lp;if(q===M.liar)return;
    const go=()=>{M.liar=q;c.clues=c.clues.filter(x=>!x.lie);edRecheck(true);edMec(p)};if(lie)confirmBox('¿Cambiar de mentiroso?',`Se borrará la mentira de ${esc(P[M.liar].low)}.`,'Cambiar','Cancelar',go);else go()};
  const lw=$('#emLw');if(lw)lw.onclick=()=>edClueSheet(lie?c.clues.indexOf(lie):null,{lie:true});
  edMecWitBind(p,c);edMecEvBind(p,c);edMecE6Bind(p,c);
  const ls=$('#emLs');if(ls)ls.onclick=()=>{if(edChk&&edChk.state==='err'){say(edChk.iss.find(x=>x[0]==='err')[1],true);return}ls.disabled=true;ls.textContent='Buscando…';
    setTimeout(()=>{const r=edLieSuggest(c);if(!r){say('No se me ocurre ninguna mentira para esta persona.',true);edMec(p);return}
      c.clues=c.clues.filter(x=>!x.lie);c.clues.push({...r.x,lie:1});let msg='Propuesta: «'+txt(r.x)+'».';
      if(!r.ok&&c.clues.some(x=>x.t!=='given'&&!x.lie)){const n=edLiarFix(c);msg+=n>0?` He añadido ${n} declaración${n>1?'es':''} de la reserva para que siga teniendo una sola solución.`:n<0?' Con ella el caso admite más de una solución: añade declaraciones o pulsa «Completar automáticamente».':''}
      edRecheck(true);edMec(p);say(msg)},30)}}

/* ===================== Entrega 5: testigo y pistas físicas =====================
   c.mech.wit={cell,name,g,av}: el testigo no es sospechoso; ocupa su casilla (en la partida, el objeto 'testigo') pero no
   fila ni columna, y no puede estar en la sala de la víctima. Sus declaraciones son t:'wit' con p = la persona que vio
   y k = room|near|row|col (con neg) o n|s|w|e (sin neg), las mismas frases que usa el generador.
   c.mech.ev=[{p,trait,cell,k:'adj'|'room'}]: indicios numerados (n = posición+1, máx. 3). Cada uno es de un sospechoso
   que se reconoce por un rasgo de su retrato que no tiene nadie más (TRAITS). Su declaración t:'ev' va en c.clues y se
   rehace sola desde c.mech.ev (edEvSync, en cada comprobación). */
const ED_EVMAX=3;
const ED_WITK=[['room',H=>`Lo vio (o no) en su misma ${H}`],['near',()=>'Lo vio (o no) a dos casillas o menos'],['row',()=>'Lo vio (o no) en su misma fila'],['col',()=>'Lo vio (o no) en su misma columna'],
  ['n',()=>'Lo vio más al norte'],['s',()=>'Lo vio más al sur'],['w',()=>'Lo vio más al oeste'],['e',()=>'Lo vio más al este']];
const edTrait=k=>TRAITS.find(t=>t[0]===k);
const edHasT=(t,a)=>{try{return!!(a&&t[3](a))}catch(e){return false}};
// rasgos que solo tiene un sospechoso: los que puede delatar un indicio
function edTraits(c){const P=edPeople(c);return TRAITS.map(t=>[t,range(c.N).filter(p=>p>0&&edHasT(t,P[p].av))]).filter(x=>x[1].length===1&&eeOk({people:P},x[0][0],x[1][0])).map(([t,[p]])=>({t,p}))}
const edWitP=W=>({name:cap(W.name||'el testigo'),tag:'Testigo',g:W.g,color:'#6c7a89',bg:'#c9ccd5',av:W.av});
function edWitNames(c){const k=c.out?(c.bg||'').replace(/Bg$/,''):'',seen=new Set();return(WIT_NAMES[k]||[]).concat(WIT_NAMES[c.dress]||[],WIT_NAMES.def).filter(([n])=>!seen.has(n)&&seen.add(n))}
const edCheb=(N,a,b)=>Math.max(Math.abs(Math.floor(a/N)-Math.floor(b/N)),Math.abs(a%N-b%N));
// casillas libres de personas, arma, testigo e indicios (salvo el indicio k)
function edBusyCells(c,skipEv){const M=edM(c),s=new Set(c.pos.filter(i=>i>=0));if(M.weapon&&M.weapon.cell>=0)s.add(M.weapon.cell);if(M.wit&&M.wit.cell>=0)s.add(M.wit.cell);
  (M.ev||[]).forEach((e,k)=>{if(k!==skipEv&&e.cell>=0)s.add(e.cell)});return s}
// dónde puede estar el testigo: en el mapa, sin muebles, libre y fuera de la sala de la víctima
function edWitCells(c){const M=edM(c),b=edBusyCells(c),vr=c.pos[0]>=0?c.room[c.pos[0]]:-1;if(M.wit&&M.wit.cell>=0)b.delete(M.wit.cell);
  return range(c.N*c.N).filter(i=>c.mask[i]&&!c.obj[i]&&!b.has(i)&&c.room[i]!==vr)}
// dónde puede estar el indicio k: libre, sin nada que bloquee y, según el tipo, alrededor de su dueño o en su sala
function edEvCells(c,k){const e=edM(c).ev[k],o=c.pos[e.p];if(!(o>=0))return[];const b=edBusyCells(c,k);
  return range(c.N*c.N).filter(i=>c.mask[i]&&!b.has(i)&&!(c.obj[i]&&!canStand(c.obj[i]))&&(e.k==='adj'?edCheb(c.N,i,o)<=1:c.room[i]===c.room[o]))}
// las declaraciones de los indicios salen de c.mech.ev (una por indicio colocado)
function edEvSync(c){const E=edM(c).ev||[];c.reserve=c.reserve.filter(x=>x.t!=='ev');
  c.clues=c.clues.filter(x=>x.t!=='ev').concat(E.map((e,k)=>e.cell>=0?{t:'ev',p:e.p,e:e.cell,k:e.k,n:k+1}:null).filter(Boolean))}
function edWitIssues(c,L,nm2){const M=edM(c),W=M.wit,N=c.N,H=edHab(c),err=t=>L.push(['err',t]);
  if(W){const w=W.cell;if(!String(W.name||'').trim())err('El testigo no tiene nombre (pestaña «Mecánicas»).');
    if(!(w>=0))err('Coloca al testigo en el plano (pestaña «Mecánicas»).');
    else if(!c.mask[w])err('El testigo está fuera del mapa.');
    else{const p=c.pos.indexOf(w);if(p>=0)err(`El testigo está en la misma casilla que ${nm2(p)}: nadie más pudo estar en su casilla.`);
      else if(M.weapon&&M.weapon.cell===w)err('El testigo está en la casilla del arma.');
      else if(c.obj[w])err(`El testigo está sobre ${OB[c.obj[w]][1]}: tiene que estar en una casilla sin muebles.`);
      else if(c.pos[0]>=0&&c.room[w]===c.room[c.pos[0]])err(`El testigo no puede estar en la ${H} de la víctima: habría visto el crimen.`)}}
  else if(c.clues.some(x=>x.t==='wit'))err('Hay declaraciones del testigo, pero el testigo está desactivado.');
  const E=M.ev||[],own=edTraits(c),P=edPeople(c);if(E.length>ED_EVMAX)err(`Como mucho, ${ED_EVMAX} indicios.`);
  if(M.ev&&!M.ev.length)err('Añade al menos un indicio (pestaña «Mecánicas») o desactiva las pistas físicas.');
  E.forEach((e,k)=>{const n=k+1,t=edTrait(e.trait);if(!t||!(e.p>=1&&e.p<N)||!['adj','room'].includes(e.k)){err(`El indicio ${n} está mal: bórralo y vuelve a crearlo.`);return}
    const u=own.find(x=>x.t[0]===e.trait);
    if(!u||u.p!==e.p){err(`El indicio ${n} (${t[1]}) ya no señala solo a ${nm2(e.p)}: ${edHasT(t,P[e.p].av)?'otro sospechoso tiene el mismo rasgo en su retrato':'su retrato ya no tiene ese rasgo'}. Cambia el retrato o el indicio.`);return}
    if(E.some((f,j)=>j<k&&f.trait===e.trait))err(`Los indicios ${E.findIndex(f=>f.trait===e.trait)+1} y ${n} son iguales.`);
    const i=e.cell,o=c.pos[e.p];if(!(i>=0)){err(`Coloca el indicio ${n} en el plano (pestaña «Mecánicas»).`);return}
    if(!c.mask[i])err(`El indicio ${n} está fuera del mapa.`);
    else if(c.pos.includes(i))err(`El indicio ${n} está en la casilla de ${nm2(c.pos.indexOf(i))}: tiene que quedar libre.`);
    else if(M.weapon&&M.weapon.cell===i)err(`El indicio ${n} está en la casilla del arma.`);
    else if(W&&W.cell===i)err(`El indicio ${n} está en la casilla del testigo.`);
    else if(c.obj[i]&&!canStand(c.obj[i]))err(`El indicio ${n} está sobre ${OB[c.obj[i]][1]}, que no se puede pisar.`);
    else if(E.some((f,j)=>j<k&&f.cell===i))err(`Los indicios ${E.findIndex(f=>f.cell===i)+1} y ${n} están en la misma casilla.`);
    else if(o>=0&&!(e.k==='adj'?edCheb(N,i,o)<=1:c.room[i]===c.room[o]))err(`El indicio ${n} tiene que estar ${e.k==='adj'?'en una de las casillas que rodean a':'en la misma '+H+' que'} ${nm2(e.p)}, su dueño.`)});
  if(c.clues.some(x=>x.lie&&(x.t==='wit'||x.t==='ev')))err('La mentira tiene que ser una declaración del mentiroso, no del testigo ni un indicio.')}
// valores que hacen verdadera una declaración del testigo
function edWitDef(g,p,k){const N=g.N,w=g.witness.cell,i=g.pos[p],r=Math.floor(i/N),q=i%N,wr=Math.floor(w/N),wc=w%N;
  if('nswe'.includes(k)){const ok={n:r<wr,s:r>wr,w:q<wc,e:q>wc};if(!ok[k])k=['n','s','w','e'].find(d=>ok[d])||'n';return{t:'wit',p,k,neg:false}}
  const x={t:'wit',p,k,neg:false};x.neg=!holds(g,x,g.pos);return x}
// da a un sospechoso un retrato con un rasgo que no tenga nadie más (como hace el generador), sin estropear los indicios que ya hay
function edGiveTrait(c){const E=edM(c).ev||[],okE=()=>{const o=edTraits(c);return E.every(e=>o.some(x=>x.t[0]===e.trait&&x.p===e.p))},
    free=()=>edTraits(c).filter(x=>!E.some(e=>e.trait===x.t[0])),before=new Set(free().map(x=>x.p)),tk=new Set(E.map(e=>e.p)),cand=range(c.N).filter(p=>p>0&&!tk.has(p)&&!before.has(p));
  for(let t=0;t<120&&cand.length;t++){const p=cand[Math.floor(Math.random()*cand.length)],x=c.ppl[p-1],old=x.av;x.av=edAv(x.g,x.name,c.dress);
    if(okE()&&free().some(o=>!before.has(o.p)))return p;x.av=old}return 0}

/* ---- secciones de la pestaña ---- */
let edEvSel=0;
function edMecWitHTML(c){const M=edM(c),W=M.wit,N=c.N,H=edHab(c),tg=(k,on,l,d)=>`<button class="tg${on?' on':''}" data-mk="${k}" aria-pressed="${on}"><b>${l}</b><span>${d}</span></button>`;
  let h=`<div class="menu edmec">${tg('wit',!!W,'Testigo ocular','Alguien que no es sospechoso vio cosas desde su sitio. No ocupa fila ni columna, pero nadie más pudo estar en su casilla.')}</div>`;
  if(!W)return h;const cells=edWitCells(c),nw=c.clues.filter(x=>x.t==='wit').length;
  h+=`<div class="edp" id="emWp"><button class="edav" id="emWa" title="Otro aspecto" aria-label="Otro aspecto">${avatarSVG(edWitP(W))}<i>🎲</i></button><div class="edpf">
    <input class="edin" id="emWname" value="${esc(W.name||'')}" maxlength="34" placeholder="la doncella" aria-label="Nombre del testigo">
    <div class="edseg sm" id="emWg"><button class="tab${W.g!=='f'?' on':''}" data-wg="m">Testigo (él)</button><button class="tab${W.g==='f'?' on':''}" data-wg="f">Testigo (ella)</button></div></div></div>
    <div class="edchips" id="emWs">${edWitNames(c).slice(0,8).map(([n,g])=>`<button class="edchip add" data-wn="${esc(n)}" data-wg2="${g}"><b>${esc(n)}</b></button>`).join('')}</div>
    <p class="note">Con artículo, como saldrá en el texto: «${esc(cap(W.name||'la doncella'))} vio a…».</p>
    <h3 class="sec">¿Dónde estaba?</h3><p class="tipb">${W.cell>=0?`${esc(cap(W.name||'El testigo'))} está en <b>${cellTxt(W.cell)}</b>. `:''}${cells.length?`Toca una de las casillas marcadas: libres, sin muebles y fuera de la ${H} de la víctima.`:`No queda ninguna casilla libre y sin muebles fuera de la ${H} de la víctima.`}</p>
    <div class="board edboard" id="emWB">${edBoardHTML(c,edSol(c),new Set(cells),'#1f8a4c')}</div>
    <p class="note">${nw?`${esc(cap(W.name||'El testigo'))} tiene ${nw} declaración${nw>1?'es':''}.`:'Todavía no ha dicho nada.'} Dice dónde vio a cada sospechoso respecto a su sitio: en su ${H}, cerca, en su fila o columna, más al norte…</p>
    <div class="tools"><button class="btn pri" id="emWw" ${W.cell>=0?'':'disabled'}>✎ Escribir lo que vio</button></div>`;
  return h}
function edMecWitBind(p,c){const M=edM(c),W=M.wit,re=()=>{edRecheck(true);edMec(p)};if(!W)return;
  const nmI=$('#emWname');nmI.oninput=()=>{W.name=nmI.value;edRecheck()};nmI.onchange=()=>{W.name=nmI.value.trim();re()};
  $('#emWa').onclick=()=>{W.av=edAv(W.g,W.name,c.dress);edSave();$('#emWa').innerHTML=avatarSVG(edWitP(W))+'<i>🎲</i>'};
  $('#emWg').onclick=e=>{const b=e.target.closest('[data-wg]');if(!b||b.dataset.wg===W.g)return;W.g=b.dataset.wg;W.av=edAv(W.g,W.name,c.dress);re()};
  $('#emWs').onclick=e=>{const b=e.target.closest('[data-wn]');if(!b)return;W.name=b.dataset.wn;if(W.g!==b.dataset.wg2){W.g=b.dataset.wg2;W.av=edAv(W.g,W.name,c.dress)}re()};
  $('#emWB').onclick=e=>{const t=e.target.closest('[data-c]');if(!t)return;const i=+t.dataset.c,ok=edWitCells(c).includes(i);
    if(i===W.cell){W.cell=-1;re();return}
    if(!ok){const H=edHab(c),b=edBusyCells(c);say(!c.mask[i]?'Esa casilla está fuera del mapa.':b.has(i)?'Esa casilla está ocupada.':c.obj[i]?`Ahí hay ${OB[c.obj[i]][1]}: el testigo tiene que estar en una casilla sin muebles.`:`El testigo no puede estar en la ${H} de la víctima.`,true);return}
    W.cell=i;re()};
  $('#emWw').onclick=()=>edClueSheet(null,{wit:true})}
function edMecEvHTML(c){const M=edM(c),E=M.ev,N=c.N,H=edHab(c),P=edPeople(c),tg=(k,on,l,d)=>`<button class="tg${on?' on':''}" data-mk="${k}" aria-pressed="${on}"><b>${l}</b><span>${d}</span></button>`;
  let h=`<div class="menu edmec">${tg('ev',!!E,'Pistas físicas','Indicios numerados en el plano. Cada uno es de un solo sospechoso, que se reconoce por su retrato: ceniza de pipa, una patilla de gafas, pelos de barba…')}</div>`;
  if(!E)return h;if(edEvSel>=E.length)edEvSel=Math.max(0,E.length-1);
  h+=E.map((e,k)=>{const t=edTrait(e.trait)||TRAITS[0],sel=k===edEvSel;return`<div class="edcard edev${sel?' on':''}" data-ek="${k}"><div class="edevh"><span class="mi"><svg viewBox="0 0 60 60">${evMarker(k+1)}</svg></span><b>Indicio ${k+1}: ${esc(t[1])}</b><button class="edx" data-ex="${k}" aria-label="Quitar el indicio">✕</button></div>
    <p class="edevw"><span class="mi">${avatarSVG(P[e.p])}</span>De ${esc(P[e.p].low)}${e.cell>=0?` · en ${cellTxt(e.cell)}`:' · <b>sin colocar</b>'}</p>
    <div class="edseg sm" data-ekk="${k}"><button class="tab${e.k==='adj'?' on':''}" data-v="adj">Su dueño, alrededor</button><button class="tab${e.k==='room'?' on':''}" data-v="room">Su dueño, en esa ${H}</button></div>
    ${sel?'':`<div class="tools"><button class="btn sm" data-es="${k}">Colocar en el plano</button></div>`}</div>`}).join('');
  if(E.length){const cells=edEvCells(c,edEvSel),e=E[edEvSel];
    h+=`<h3 class="sec">¿Dónde estaba el indicio ${edEvSel+1}?</h3><p class="tipb">${cells.length?`Toca una de las casillas marcadas: ${e.k==='adj'?'las de alrededor de':'las de la '+H+' de'} ${esc(P[e.p].low)}, libres.`:c.pos[e.p]<0?`Primero coloca a ${esc(P[e.p].low)} en el plano.`:`No queda ninguna casilla libre ${e.k==='adj'?'alrededor de':'en la '+H+' de'} ${esc(P[e.p].low)}.`}</p>
    <div class="board edboard" id="emEB">${edBoardHTML(c,edSol(c),new Set(cells),'#c9a000')}</div>`}
  h+=E.length<ED_EVMAX?`<div class="tools"><button class="btn pri" id="emEa">+ Añadir un indicio</button></div>`:'';
  h+=`<p class="note">Quien juegue verá cada indicio en el plano con su frase: «Indicio 1: ceniza de pipa, encontrada en B3. Su dueño estuvo en una de las casillas que lo rodean». No le dice de quién es: tiene que descubrirlo mirando los retratos. Las frases de los indicios salen solas en «Declaraciones».</p>`;
  return h}
function edMecEvBind(p,c){const M=edM(c),E=M.ev,re=()=>{edRecheck(true);edMec(p)};if(!E)return;
  p.querySelectorAll('[data-ex]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();E.splice(+b.dataset.ex,1);if(edEvSel>=E.length)edEvSel=Math.max(0,E.length-1);re()});
  p.querySelectorAll('[data-es]').forEach(b=>b.onclick=()=>{edEvSel=+b.dataset.es;edMec(p);const B=$('#emEB');if(B)B.scrollIntoView({block:'center',behavior:'smooth'})});
  p.querySelectorAll('[data-ekk]').forEach(s=>s.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const k=+s.dataset.ekk,x=E[k];if(x.k===b.dataset.v)return;x.k=b.dataset.v;edEvSel=k;
    if(x.cell>=0&&!edEvCells(c,k).includes(x.cell)){const cs=edEvCells(c,k);x.cell=cs.length?pick(cs):-1}re()});
  const eb=$('#emEB');if(eb)eb.onclick=e=>{const t=e.target.closest('[data-c]');if(!t)return;const i=+t.dataset.c,x=E[edEvSel];if(!x)return;
    if(i===x.cell){x.cell=-1;re();return}
    if(!edEvCells(c,edEvSel).includes(i)){const H=edHab(c),P=edPeople(c);say(!c.mask[i]?'Esa casilla está fuera del mapa.':edBusyCells(c,edEvSel).has(i)?'Esa casilla está ocupada: el indicio tiene que quedar libre.':c.obj[i]&&!canStand(c.obj[i])?`Ahí hay ${OB[c.obj[i]][1]}.`:`Tiene que estar ${x.k==='adj'?'alrededor de':'en la '+H+' de'} ${P[x.p].low}, su dueño.`,true);return}
    x.cell=i;re()};
  const ea=$('#emEa');if(ea)ea.onclick=()=>edEvAddSheet(p)}
function edEvAddSheet(p){const c=ED,M=edM(c),E=M.ev,P=edPeople(c);sheetStack=[];
  const draw=()=>{const used=new Set(E.map(e=>e.trait)),L=edTraits(c).filter(x=>!used.has(x.t[0])).sort((a,b)=>a.p-b.p);
    sheet('Añadir un indicio',`<p>Elige qué se encontró. Solo salen los rasgos que tiene <b>un único</b> sospechoso en su retrato, para que el indicio lo señale a él.</p>
      <div class="hm edadd">${L.length?L.map(({t,p:q})=>`<button data-et="${t[0]}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(cap(t[1]))}</b><small>De ${esc(P[q].low)}</small></button>`).join(''):'<p class="note">Ningún sospechoso tiene en su retrato un rasgo propio (pipa, monóculo, gafas, barba, moño…) que no comparta con otro.</p>'}</div>
      <div class="tools"><button class="btn" id="eeG">${L.length?'Otro sospechoso con rasgo propio':'Dar un rasgo propio a alguien'}</button><button class="btn" data-close>Cancelar</button></div>
      <p class="note">Cambia al azar el retrato de un sospechoso hasta que tenga algo que no tenga nadie más. También puedes cambiar los retratos en «Personas» (🎲) o elegir otro vestuario: con el de época salen pipas, monóculos, perlas y tocados.</p>`);
    $('#mbox').querySelectorAll('[data-et]').forEach(b=>b.onclick=()=>{const o=edTraits(c).find(x=>x.t[0]===b.dataset.et);if(!o)return;const x={p:o.p,trait:o.t[0],cell:-1,k:'adj'};E.push(x);edEvSel=E.length-1;
      let cs=edEvCells(c,edEvSel);if(!cs.length){x.k='room';cs=edEvCells(c,edEvSel)}if(cs.length)x.cell=pick(cs);closeSheet();edRecheck(true);edMec(p);say(`Indicio ${E.length}: ${o.t[1]}, de ${P[o.p].low}.${x.cell>=0?' Lo he puesto en '+cellTxt(x.cell)+'; tócalo en el plano para moverlo.':''}`)});
    $('#eeG').onclick=()=>{const q=edGiveTrait(c);if(q){edSave();draw();say(`He cambiado el retrato de ${edPeople(c)[q].low}.`)}else say('No lo he conseguido: prueba a cambiar algún retrato en «Personas».',true)}};
  draw()}

/* ===================== Entrega 6: coartadas, una hora antes y contrarreloj =====================
   c.mech.alibi=1: coartadas, como en el juego: declaraciones {t:'same',p,q,neg:false,alibi:1} en c.clues (dos inocentes que
   estaban en la misma habitación a la hora del crimen y se dan coartada); como mucho ED_ALMAX.
   c.mech.hora={at:[casilla de cada persona a las 22:00, -1 si no se dice]} (at[0], la víctima, siempre -1). Cada persona
   colocada da una declaración {t:'was',p,R} que se rehace sola (edWasSync); su sala de las 22:00 tiene que ser la de las
   23:00 o una contigua (la regla del juego). Se colocan en el plano, en el modo «22:00 · una hora antes» (edHour).
   c.mech.reloj={kill:[orden de las muertes: todos los inocentes],kd:[quienes dejan escritas sus declaraciones],kiv:segundos}.
   Se comprueba como setupReloj: tras cada muerte (menos la última) las declaraciones que quedan dan una sola solución. */
const ED_ALMAX=3;
let edHour=0,edWho2=1;
const edRadj=c=>{const N=c.N,a=c.rooms.map(()=>[]);for(let i=0;i<N*N;i++)if(c.mask[i]&&a[c.room[i]])for(const j of nbs(N,i))if(c.mask[j]&&c.room[j]!==c.room[i]&&!a[c.room[i]].includes(c.room[j]))a[c.room[i]].push(c.room[j]);return a};
const edRmTxt=(c,R)=>c.rooms[R]?c.rooms[R].n[0]+' '+c.rooms[R].n[1]:'?';
const edKivDef=N=>Math.round(10*N+30);
const edInn=c=>{const m=edMurd(c);return range(c.N).filter(p=>p>0&&p!==m)};
const edSp=x=>x.t==='wit'||x.t==='ev'||x.t==='was'||x.alibi||x.t==='given';
// declaraciones de «una hora antes»: una por persona colocada a las 22:00
function edWasSync(c){const H=edM(c).hora;c.reserve=c.reserve.filter(x=>x.t!=='was');
  c.clues=c.clues.filter(x=>x.t!=='was').concat(H?range(c.N).filter(p=>p>0&&H.at[p]>=0&&c.mask[H.at[p]]&&c.room[H.at[p]]>=0).map(p=>({t:'was',p,R:c.room[H.at[p]]})):[])}
// dónde pudo estar p a las 22:00: en el mapa, sin nada que bloquee, en su sala de las 23:00 o en una contigua, y sin nadie más a esa hora
function edHoraCells(c,p){const H=edM(c).hora,i=c.pos[p];if(!H||!(i>=0))return[];const R0=c.room[i],ok=new Set([R0].concat(edRadj(c)[R0]||[]));
  return range(c.N*c.N).filter(j=>c.mask[j]&&ok.has(c.room[j])&&!(c.obj[j]&&!canStand(c.obj[j]))&&!H.at.some((x,q)=>q>0&&q!==p&&x===j))}
// si p ya no puede estar donde estaba a las 22:00, se le quita (o se le busca otra casilla); devuelve true si se ha tocado
function edHoraFix(c,p,moveIt){const H=edM(c).hora;if(!H||!(H.at[p]>=0))return false;const cs=edHoraCells(c,p);if(cs.includes(H.at[p]))return false;
  if(moveIt&&cs.length){const R=c.room[H.at[p]],same=cs.filter(j=>c.room[j]===R);H.at[p]=pick(same.length?same:cs)}else H.at[p]=-1;return true}
// coloca al azar a n personas a las 22:00 (como el generador: dos de cada tres, en una sala contigua)
function edHoraRand(c,n){const H=edM(c).hora;if(!H)return 0;H.at=H.at.map(()=>-1);const L=shuffle(range(c.N).filter(p=>p>0&&c.pos[p]>=0));let k=0;
  for(const p of L){if(k>=n)break;const cs=edHoraCells(c,p);if(!cs.length)continue;const R0=c.room[c.pos[p]],oth=cs.filter(j=>c.room[j]!==R0),own=cs.filter(j=>c.room[j]===R0);
    H.at[p]=pick(oth.length&&(Math.random()>.35||!own.length)?oth:own);k++}return k}
function edRelojTidy(c){const R=edM(c).reloj;if(!R)return;if(!(R.kiv>=30&&R.kiv<=900))R.kiv=edKivDef(c.N);if(edMurd(c)<0)return;const inn=edInn(c);
  R.kill=(Array.isArray(R.kill)?R.kill:[]).filter((p,k,a)=>inn.includes(p)&&a.indexOf(p)===k);inn.forEach(p=>{if(!R.kill.includes(p))R.kill.push(p)});
  R.kd=(Array.isArray(R.kd)?R.kd:[]).filter((p,k,a)=>R.kill.includes(p)&&a.indexOf(p)===k)}
// las declaraciones que quedan cuando han muerto los de D (como setupReloj: los muertos dejan su casilla a la vista)
const edRelojSet=(g,base,D)=>base.filter(x=>edSp(x)||!D.includes(x.p)).concat(D.map(p=>({t:'given',p,cell:g.pos[p]})));
const edRelojBase=g=>g.clues.filter(x=>!x.lie).map(strip);
// tras cada muerte (la última no: con ella el asesino escapa), ¿siguen dando una sola solución?
function edRelojSteps(c,g){const R=edM(c).reloj;if(!R)return[];g=g||edGame(c);const base=edRelojBase(g),kd=R.kd||[];
  return R.kill.map((p,k)=>{if(k===R.kill.length-1)return null;try{return unique(g,edRelojSet(g,base,R.kill.slice(0,k+1).filter(q=>!kd.includes(q))),40000)}catch(e){return false}})}
// orden automático, como setupReloj pero partiendo del orden actual; si nadie puede morir sin romper el caso, el primero deja escritas sus declaraciones
function edRelojAuto(c){const R=edM(c).reloj;if(!R)return 0;edRelojTidy(c);const g=edGame(c),base=edRelojBase(g),ord=[],kd=[];let pool=R.kill.slice();
  while(pool.length){if(pool.length===1){ord.push(pool[0]);break}const D=ord.filter(p=>!kd.includes(p));let ok=-1;
    for(let j=0;j<pool.length;j++){try{if(unique(g,edRelojSet(g,base,D.concat([pool[j]])),40000)){ok=j;break}}catch(e){}}
    if(ok<0){ok=0;kd.push(pool[0])}ord.push(pool[ok]);pool.splice(ok,1)}
  R.kill=ord;R.kd=kd;return kd.length}
// parejas de inocentes que estaban en la misma sala (las coartadas posibles)
function edAlibiPairs(c){const L=[],m=edMurd(c);for(let p=1;p<c.N;p++)for(let q=p+1;q<c.N;q++)if(p!==m&&q!==m&&c.pos[p]>=0&&c.pos[q]>=0&&c.room[c.pos[p]]===c.room[c.pos[q]])L.push([p,q]);return L}
function edE6Issues(c,L,nm2){const M=edM(c),N=c.N,H=edHab(c),err=t=>L.push(['err',t]),al=c.clues.filter(x=>x.alibi);
  if(M.alibi){if(!al.length)err('Añade al menos una coartada (pestaña «Mecánicas») o desactiva las coartadas.');if(al.length>ED_ALMAX)err(`Como mucho, ${ED_ALMAX} coartadas.`)}
  else if(al.length)err('Hay coartadas, pero las coartadas están desactivadas.');
  al.forEach(x=>{if(x.t!=='same'||x.neg||!(x.p>=1&&x.p<N)||!(x.q>=1&&x.q<N)||x.p===x.q)err('Hay una coartada mal hecha: bórrala y vuelve a crearla.');else if(x.lie)err('Una coartada no puede ser la mentira.')});
  const Hh=M.hora;
  if(Hh){const at=Hh.at||[],rad=edRadj(c);if(!at.some((x,p)=>p>0&&x>=0))err('Coloca a alguien a las 22:00: pestaña «Plano», botón «22:00 · una hora antes».');
    at.forEach((j,p)=>{if(!(p>0&&j>=0))return;const who=nm2(p);
      if(!c.mask[j])err(`A las 22:00, ${who} está fuera del mapa.`);
      else if(c.obj[j]&&!canStand(c.obj[j]))err(`A las 22:00, ${who} está sobre ${OB[c.obj[j]][1]}, que no se puede pisar.`);
      else if(at.some((y,q)=>q>0&&q<p&&y===j))err(`A las 22:00, ${nm2(at.findIndex((y,q)=>q>0&&y===j))} y ${who} están en la misma casilla.`);
      else if(c.pos[p]<0)err(`${cap(who)} tiene casilla a las 22:00 pero no a las 23:00.`);
      else{const R0=c.room[c.pos[p]],R1=c.room[j];if(R1!==R0&&!(rad[R0]||[]).includes(R1))err(`A las 22:00, ${who} estaba en ${edRmTxt(c,R1)}, que no es su ${H} de las 23:00 ni una contigua: en una hora solo pudo pasar a una ${H} pegada a la suya.`)}})}
  else if(c.clues.some(x=>x.t==='was'))err('Hay declaraciones de las 22:00, pero «una hora antes» está desactivada.');
  const Rl=M.reloj;if(Rl&&edMurd(c)>0){const inn=edInn(c);if(Rl.kill.length!==inn.length||inn.some(p=>!Rl.kill.includes(p)))err('Ordena las muertes de la contrarreloj (pestaña «Mecánicas»).')}}

/* ---- el plano a las 22:00 ---- */
function edHoraBoardHTML(c){const H=edM(c).hora,at=range(c.N).map(p=>p&&H?H.at[p]:-1);if(!(edWho2>=1&&edWho2<c.N))edWho2=1;
  return edBoardHTML(c,at,new Set(edHoraCells(c,edWho2)),'#2a7fd4',{h22:true,ghost:c.pos[edWho2]})}
function edHoraApply(i,first){if(!first)return false;const c=ED,H=edM(c).hora,p=edWho2,P=edPeople(c);if(!H||!(p>=1&&p<c.N))return false;
  if(H.at[p]===i){H.at[p]=-1;return true}
  if(!c.mask[i]){say('Esa casilla está fuera del mapa.',true);return false}
  if(c.pos[p]<0){say(`Primero coloca a ${P[p].low} a las 23:00 (herramienta «Personas»).`,true);return false}
  if(!edHoraCells(c,p).includes(i)){const q=H.at.findIndex((x,k)=>k>0&&x===i);say(q>0?`A las 22:00 ahí estaba ${P[q].low}.`:c.obj[i]&&!canStand(c.obj[i])?`Ahí hay ${OB[c.obj[i]][1]}: nadie puede estar encima.`:`En una hora, ${P[p].low} solo pudo quedarse en ${edRmTxt(c,c.room[c.pos[p]])} o pasar a una ${edHab(c)} contigua.`,true);return false}
  H.at[p]=i;const nx=range(c.N-2).map(k=>1+(p+k)%(c.N-1)).find(q=>H.at[q]<0&&c.pos[q]>=0);if(nx)edWho2=nx;return true}
function edHoraPanel(p){const c=ED,H=edM(c).hora,P=edPeople(c),N=c.N,hab=edHab(c);G=edGame(c);if(!(edWho2>=1&&edWho2<N))edWho2=1;const n=H.at.filter((x,q)=>q>0&&x>=0).length;
  p.innerHTML=`<p class="tipb">Dónde estaba cada uno <b>a las 22:00</b>, una hora antes del crimen. Elige a alguien y toca una casilla marcada en azul: su ${hab} de las 23:00 o una contigua. El círculo «23:00» es donde estaba a la hora del crimen. Toca otra vez su casilla para quitarlo.</p>
  <div class="edchips ppl" id="edW2">${range(N).slice(1).map(q=>`<button class="edchip${q===edWho2?' on':''}" data-w2="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b><small>${H.at[q]>=0?cellTxt(H.at[q]):'—'}</small></button>`).join('')}</div>
  ${c.pos[edWho2]<0?`<p class="note">Primero coloca a ${esc(P[edWho2].low)} a las 23:00.</p>`:''}
  <div class="tools"><button class="btn" id="edHrR">Al azar (tres personas)</button><button class="btn" id="edHrC" ${n?'':'disabled'}>Quitar a todos</button></div>
  <p class="note">Solo cuenta la ${hab}: a las 22:00 no hace falta una persona por fila y columna. ${n?`Hay ${n} persona${n>1?'s':''} colocada${n>1?'s':''}: cada una da una declaración («A las 22:00, ${esc(P[H.at.findIndex((x,q)=>q>0&&x>=0)].low)} estaba en…»).`:'Cada persona que coloques dará una declaración: «A las 22:00, … estaba en…».'} Quien no esté colocado no dice nada de esa hora.</p>`;
  $('#edW2').onclick=e=>{const b=e.target.closest('[data-w2]');if(!b)return;edWho2=+b.dataset.w2;edDrawBoard();edHoraPanel(p)};
  $('#edHrR').onclick=()=>{const k=edHoraRand(c,3);if(!k)say('No he podido colocar a nadie: coloca antes a los sospechosos a las 23:00.',true);edDrawBoard();edHoraPanel(p);edRecheck(true)};
  $('#edHrC').onclick=()=>{H.at=H.at.map(()=>-1);edDrawBoard();edHoraPanel(p);edRecheck(true)}}

/* ---- secciones de la pestaña Mecánicas ---- */
function edMecE6HTML(c){const M=edM(c),N=c.N,H=edHab(c),P=edPeople(c),m=edMurd(c),tg=(k,on,l,d)=>`<button class="tg${on?' on':''}" data-mk="${k}" aria-pressed="${on}"><b>${l}</b><span>${d}</span></button>`;
  const chk=edChk,g=edGame(c);G=g;
  // coartadas
  let h=`<div class="menu edmec">${tg('alibi',!!M.alibi,'Coartadas',`Dos sospechosos aseguran que estuvieron juntos en la misma ${H} a la hora del crimen: se dan coartada el uno al otro.`)}</div>`;
  if(M.alibi){const al=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.alibi);
    h+=al.map(({x,ci})=>{const ok=holds(g,x,g.pos);return`<div class="edcard edal ${ok?'ok':'err'}"><div class="edalh"><span class="mi">${avatarSVG(P[x.p])}</span><span class="mi">${avatarSVG(P[x.q])}</span><b>${esc(P[x.p].tag)} y ${esc(P[x.q].tag)}</b><button class="edx" data-ax="${ci}" aria-label="Quitar la coartada">✕</button></div>
      <p>${ok?`✓ Estaban juntos en ${esc(edRmTxt(c,c.room[c.pos[x.p]]))}.`:`✕ En tu solución no están en la misma ${H}.`}</p></div>`}).join('')||'<p class="note">Todavía no hay ninguna coartada.</p>';
    h+=`${al.length<ED_ALMAX?'<div class="tools"><button class="btn pri" id="emAa">+ Añadir una coartada</button></div>':''}<p class="note">En la partida salen aparte, en el recuadro «Coartadas». Como el asesino estaba a solas con la víctima, una coartada siempre es de dos inocentes que compartían ${H}.</p>`}
  // una hora antes
  h+=`<div class="menu edmec">${tg('hora',!!M.hora,'Una hora antes',`Dónde estaban algunos a las 22:00. El crimen fue a las 23:00: en esa hora cada uno pudo quedarse en su ${H} o pasar a una contigua.`)}</div>`;
  if(M.hora){const at=M.hora.at;
    h+=`<div class="edcard edhr">${range(N).slice(1).map(q=>`<p class="edhrp"><span class="mi">${avatarSVG(P[q])}</span><span><b>${esc(P[q].tag)}</b> · ${at[q]>=0&&c.room[at[q]]>=0?`a las 22:00, en ${esc(edRmTxt(c,c.room[at[q]]))} (${cellTxt(at[q])})`:'<i>no se dice</i>'}</span></p>`).join('')}</div>
      <div class="tools"><button class="btn pri" id="emHp">🕙 Colocarlos en el plano (22:00)</button></div>
      <p class="note">El plano tiene un modo «22:00 · una hora antes» para poner a cada uno donde estaba a esa hora. Cada persona colocada da una declaración, «A las 22:00, … estaba en la biblioteca», que se escribe sola.</p>`}
  // contrarreloj
  h+=`<div class="menu edmec">${tg('reloj',!!M.reloj,'Contrarreloj','Cada cierto tiempo el asesino vuelve a matar, y quien muere se lleva sus declaraciones. Tú decides en qué orden mueren.')}</div>`;
  if(M.reloj){const R=M.reloj,ks=[60,90,120,150,180,210,240,300,360];if(!ks.includes(R.kiv))ks.push(R.kiv);ks.sort((a,b)=>a-b);
    h+=`<div class="edrow"><span>Una muerte cada</span><select id="emKiv" class="edin sm">${ks.map(s=>`<option value="${s}"${s===R.kiv?' selected':''}>${clock(s)}${s===edKivDef(N)?' (la del juego)':''}</option>`).join('')}</select></div>`;
    if(m<0)h+='<p class="note">Primero coloca a la víctima y al asesino en el plano.</p>';
    else{const st=chk&&(chk.state==='ok'||chk.state==='reloj')?chk.steps||[]:null;
      h+=`<h3 class="sec">Orden de las muertes</h3><div class="edkills">${R.kill.map((q,k)=>{const last=k===R.kill.length-1,s=st?st[k]:undefined,kd=(R.kd||[]).includes(q);
        const msg=last?'Es el último inocente: si muere, el asesino escapa.':s===true?'✓ Después, el caso sigue teniendo una sola solución.':s===false?'✕ Después, el caso admite más de una solución.':'Se comprobará cuando el caso tenga una sola solución.';
        return`<div class="edkill${s===false?' bad':s===true?' good':''}"><b class="n">${k+1}</b><span class="mi">${avatarSVG(P[q])}</span><div class="edkt"><b>${esc(P[q].name)}</b><small>${msg}</small>
          ${last?'':`<button class="edkd${kd?' on':''}" data-kd="${q}" aria-pressed="${kd}">${kd?'☑':'☐'} Deja escritas sus declaraciones</button>`}</div>
          <span class="edkb"><button class="edx" data-ku="${k}" aria-label="Antes" ${k?'':'disabled'}>↑</button><button class="edx" data-kn="${k}" aria-label="Después" ${last?'disabled':''}>↓</button></span></div>`}).join('')}</div>
        <div class="tools"><button class="btn" id="emKa">Ordenar automáticamente</button></div>
        <p class="note">El asesino no está en la lista: es quien queda. Al morir, cada uno aparece en su casilla y se lleva sus declaraciones; las del testigo, los indicios, las coartadas y las de las 22:00 se quedan. Si alguien no puede morir sin que el caso tenga varias soluciones, cámbialo de sitio o marca que deje escritas sus declaraciones.</p>`}}
  return h}
// activa o desactiva una mecánica de esta entrega; devuelve true si era suya
function edE6Toggle(k,c,p){const M=c.mech,N=c.N,re=()=>{edMechTidy(c);edRecheck(true);edMec(p)};
  if(k==='alibi'){if(M.alibi){const n=c.clues.filter(x=>x.alibi).length,go=()=>{delete M.alibi;c.clues=c.clues.filter(x=>!x.alibi);c.reserve=c.reserve.filter(x=>!x.alibi);re()};
      if(n)confirmBox('¿Quitar las coartadas?',`Se borrará${n>1?'n las '+n+' coartadas':' la coartada'}.`,'Quitar','Cancelar',go);else go();return true}
    M.alibi=1;const pr=edAlibiPairs(c);if(pr.length){const[a,b]=pick(pr);c.clues.push({t:'same',p:a,q:b,neg:false,alibi:1,m:1})}re();
    if(!pr.length)say(`Ningún par de inocentes comparte ${edHab(c)}: junta a dos en el plano para poder darles coartada.`,true);return true}
  if(k==='hora'){if(M.hora){const n=M.hora.at.filter((x,q)=>q>0&&x>=0).length,go=()=>{delete M.hora;edHour=0;re()};
      if(n)confirmBox('¿Quitar «una hora antes»?',`Se borrará${n>1?'n las '+n+' posiciones':' la posición'} de las 22:00 y sus declaraciones.`,'Quitar','Cancelar',go);else go();return true}
    M.hora={at:Array(N).fill(-1)};const n=edHoraRand(c,3);re();if(n)say(`He colocado a ${n} persona${n>1?'s':''} a las 22:00, al azar. Cámbialas en el plano.`);return true}
  if(k==='reloj'){if(M.reloj){delete M.reloj;re();return true}
    M.reloj={kill:edInn(c),kd:[],kiv:edKivDef(N)};if(edMurd(c)>0&&edChk&&edChk.state==='ok'){edRelojAuto(c)}re();return true}
  return false}
function edMecE6Bind(p,c){const M=edM(c),re=()=>{edRecheck(true);edMec(p)};
  p.querySelectorAll('[data-ax]').forEach(b=>b.onclick=()=>{c.clues.splice(+b.dataset.ax,1);re()});
  const aa=$('#emAa');if(aa)aa.onclick=()=>edAlibiSheet(p);
  const hp=$('#emHp');if(hp)hp.onclick=()=>{edTab='plano';edHour=1;const f=range(c.N).slice(1).find(q=>c.pos[q]>=0);if(f)edWho2=f;edScreen();scrollTo(0,0)};
  const R=M.reloj;if(!R)return;
  const kv=$('#emKiv');if(kv)kv.onchange=()=>{R.kiv=+kv.value;edSave()};
  p.querySelectorAll('[data-ku],[data-kn]').forEach(b=>b.onclick=()=>{const k=+(b.dataset.ku??b.dataset.kn),j=b.dataset.ku!=null?k-1:k+1;if(j<0||j>=R.kill.length)return;[R.kill[k],R.kill[j]]=[R.kill[j],R.kill[k]];re()});
  p.querySelectorAll('[data-kd]').forEach(b=>b.onclick=()=>{const q=+b.dataset.kd;R.kd=R.kd||[];if(R.kd.includes(q))R.kd=R.kd.filter(x=>x!==q);else R.kd.push(q);re()});
  const ka=$('#emKa');if(ka)ka.onclick=()=>{if(!edChk||(edChk.state!=='ok'&&edChk.state!=='reloj')){say('Antes, el caso tiene que tener una sola solución.',true);return}ka.disabled=true;ka.textContent='Probando…';
    setTimeout(()=>{const n=edRelojAuto(c);re();say(n?`Ordenado. Con ningún orden se sostiene del todo: ${n>1?n+' personas dejan':'una persona deja'} escritas sus declaraciones al morir.`:'Ordenado: tras cada muerte, el caso sigue teniendo una sola solución.')},30)}}
function edAlibiSheet(p){const c=ED,P=edPeople(c),have=new Set(c.clues.filter(x=>x.alibi).map(x=>Math.min(x.p,x.q)+'-'+Math.max(x.p,x.q)));sheetStack=[];
  const L=edAlibiPairs(c).filter(([a,b])=>!have.has(a+'-'+b));
  sheet('Añadir una coartada',`<p>Solo salen las parejas de inocentes que estaban en la misma ${edHab(c)} en tu solución.</p>
    <div class="hm edadd">${L.length?L.map(([a,b])=>`<button data-al="${a}-${b}"><span class="mi">${avatarSVG(P[a])}</span><b>${esc(P[a].tag)} y ${esc(P[b].tag)}</b><small>en ${esc(edRmTxt(c,c.room[c.pos[a]]))}</small></button>`).join(''):`<p class="note">No queda ninguna pareja: junta a dos inocentes en la misma ${edHab(c)} en el plano.</p>`}</div>
    <div class="tools"><button class="btn" data-close>Cancelar</button></div>`);
  $('#mbox').querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{const[a,q]=b.dataset.al.split('-').map(Number);c.clues.push({t:'same',p:a,q,neg:false,alibi:1,m:1});closeSheet();edRecheck(true);edMec(p);say(`Coartada: ${P[a].low} y ${P[q].low}.`)})}
/* ===================== CASOS DE LA COMUNIDAD (entrega 3 del creador) =====================
   Publicar un caso del creador con un código propio (COM-7F3K), explorar los casos publicados, jugarlos,
   valorarlos, guardarlos en el cuaderno y en favoritos, y moderación (casos y piezas retirados, filtro de palabras).
   · GitHub: colecciones de la hoja de Google. casos (doc = código, público), valoraciones y jugadas (doc = código.jugador).
     El Apps Script v3 añade la acción «comunidad» (resumen con valoraciones y partidas, sin los casos retirados) y la
     moderación desde la hoja; con un script anterior el resumen se calcula aquí y solo se puede retirar borrando filas.
   · claude.ai: colecciones del artefacto con un documento por jugador: casos/<id> = {c:{código:caso}},
     valoraciones/<id> = {v:{código:estrellas}}, jugadas/<id> = {j:{código:{t,h}}}; moderacion/lista = {r:{id:fecha}} (solo el dueño).
   Caso publicado: {v:1,code,t,au,lv,N,out,n,d,m (miniplano),c (el caso completo, formato del creador),pz:{id:pieza} (copia de sus piezas)}.
   Todo lo que llega de fuera pasa por comCase/pzValid antes de usarse. */
const COM_K='murdoku-comunidad',COM_AB='23456789ABCDEFGHJKMNPQRSTUVWXYZ',COM_RE=/^COM-[2-9A-HJKMNP-Z]{4}$/,COM_CACHE=15;
const comSt=()=>{const s=store.get(COM_K,null)||{};return{votes:s.votes||{},cases:s.cases||{},ret:s.ret||[],au:s.au||'',fav:s.fav||{}}};
function comSet(f){const s=comSt();f(s);const ks=Object.keys(s.cases).sort((a,b)=>(s.cases[b]._at||0)-(s.cases[a]._at||0));ks.slice(COM_CACHE).forEach(k=>delete s.cases[k]);store.set(COM_K,s)}
const comRetired=()=>new Set(comSt().ret);
const comCode=()=>'COM-'+Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>COM_AB[b%COM_AB.length]).join('');
const comNorm=s=>{s=String(s||'').toUpperCase().replace(/\s+/g,'').replace(/[–—_.\/]/g,'-');const m=s.match(/^COM-?([0-9A-Z]{4})$/);return m?'COM-'+m[1].replace(/O/g,'0').replace(/[IL]/g,'1'):s};
const comGH=()=>typeof nube!=='undefined';

/* ---------- filtro básico de palabras (el Apps Script v3 aplica la misma lista y la de la pestaña «palabras») ---------- */
// en minúsculas, sin tildes y con ñ = ny; «*» al final = cualquier palabra que empiece así
const COM_BAD=['puta','putas','puto','putos','putada','putero','mierd*','conyo','joder','jodid*','gilipoll*','cabron','cabrona','cabrones','maricon*','marica','polla','pollas','zorra','zorras','follar','follando','follada','folla','cojon*','subnormal*','mongolo','mongola','nazi','nazis','hitler','negrata*','sudaca*','porno*','mamada*','pajiller*','hijoput*','hijodeput*','malparid*','violador*','violar','pederast*','pedofil*','pene','tetas','fuck*','shit*','bitch*','cunt*','nigg*','whore*','porn*'];
const comFold=s=>String(s||'').toLowerCase().replace(/ñ/g,'ny').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[0134578@$]/g,c=>({0:'o',1:'i',3:'e',4:'a',5:'s',7:'t',8:'b','@':'a','$':'s'})[c]).replace(/(.)\1+/g,'$1');
const COM_BADF=COM_BAD.map(w=>w.endsWith('*')?[comFold(w.slice(0,-1)),1]:[comFold(w),0]);
function comBad(s){for(const t of comFold(s).split(/[^a-z]+/))if(t)for(const[w,pre]of COM_BADF)if(pre?t.startsWith(w):t===w)return t;return''}
// textos de un caso que se revisan antes de publicar: [qué es, texto]
function comTexts(c,au){const L=[['el título',c.title],['el nombre del autor',au],['el nombre de la víctima',c.vic.name],['el lugar del crimen',c.place],['la historia',c.story]];
  c.ppl.forEach(x=>{L.push(['el nombre de '+(x.name||'un sospechoso'),x.name],['el oficio de '+(x.name||'un sospechoso'),x.job])});if(c.mech&&c.mech.wit)L.push(['el nombre del testigo',c.mech.wit.name]);
  c.rooms.forEach(r=>L.push(['el nombre de una sala',r.n[1]],['el rótulo de una sala',r.n[2]]));
  c.clues.forEach(x=>{if(x.tx)L.push(['una declaración',x.tx])});(c.amb||[]).forEach(a=>L.push(['una frase de ambiente',a.tx]));
  pzUsed(c).map(pzGet).filter(Boolean).forEach(d=>L.push(['el nombre de la pieza «'+d.n+'»',d.n]));return L}
function comCheckWords(c,au){for(const[w,t]of comTexts(c,au)){const b=comBad(t);if(b)return w}return''}

/* ---------- validación de lo que llega de fuera ---------- */
const comInt=(v,a,b)=>{v=Number(v);return Number.isInteger(v)&&v>=a&&v<=b?v:null};
const comTxt=(s,n)=>String(s==null?'':s).replace(/[<>]/g,'').replace(/[\u0000-\u001f]/g,' ').slice(0,n);
// retratos: solo números, booleanos y textos sin comillas ni < >, con poca profundidad
function comAv(a,d=0){if(a==null)return null;if(typeof a==='number')return Number.isFinite(a)?a:0;if(typeof a==='boolean')return a;
  if(typeof a==='string')return/^[#\w .,%()-]{0,40}$/.test(a)?a:'';if(d>3)return null;if(Array.isArray(a))return a.slice(0,12).map(x=>comAv(x,d+1));
  if(typeof a==='object'){const o={};Object.keys(a).slice(0,30).forEach(k=>{if(/^\w{1,16}$/.test(k))o[k]=comAv(a[k],d+1)});return o}return null}
const COM_CT=new Set(['given','room','row','col','on','adj','edge','rhas','corner','half','rowobj','colobj','same','north','west','diag','count']);
const comOk=k=>typeof k==='string'&&(/^u_p[0-9a-z]{4,16}$/.test(k)||(!!OB[k]&&k!=='testigo'&&k!=='sangre'&&!k.startsWith('u_')));
function comClue(x,N,nR,w,liar,wit,alibi){if(x&&typeof x==='object'&&x.t==='wit'){ // declaración del testigo: p = a quién vio
    const p=comInt(x.p,1,N-1);if(!wit||p===null||!ED_WITK.some(k=>k[0]===x.k)||x.lie)return null;const o={t:'wit',p,k:x.k,neg:!!x.neg};if(o.neg&&'nswe'.includes(o.k))return null;
    if(x.m)o.m=1;if(x.tx){const t=comTxt(x.tx,220).trim();if(t)o.tx=t}return o}
  if(!x||typeof x!=='object'||!COM_CT.has(x.t))return null;const o={t:x.t};
  const f={p:[-1,w?N:N-1],q:[0,w?N:N-1],R:[0,nR-1],cell:[0,N*N-1],v:[0,N-1],k:[0,N*N]};
  for(const k in f)if(x[k]!=null){const v=comInt(x[k],f[k][0],f[k][1]);if(v===null)return null;o[k]=v}
  if(x.o!=null){if(!comOk(x.o))return null;o.o=x.o}if(x.d!=null){if(!['n','s','e','w'].includes(x.d))return null;o.d=x.d}
  if('neg' in x)o.neg=!!x.neg;if(x.m)o.m=1;if(x.tx){const t=comTxt(x.tx,220).trim();if(t)o.tx=t}
  if(o.p===N&&!['on','adj','edge','north','west'].includes(o.t))return null;if(o.q===N&&!['north','west'].includes(o.t))return null;
  if(x.alibi){if(!alibi||o.t!=='same'||o.neg||!(o.p>=1)||!(o.q>=1)||x.lie)return null;o.alibi=1}
  if(x.lie){if(!liar)return null;o.lie=1}return o}
// devuelve el caso listo para edGame, o null si no es válido o no tiene una única solución (la del autor)
let comWhy=0; // motivo del último rechazo (para depurar)
function comCase(r,light){const no=k=>{comWhy=k;return null};comWhy=0;try{if(!r||typeof r!=='object')return no(1);const N=comInt(r.N,ED_MIN,ED_MAX);if(N===null)return no(2);const NN=N*N,arr=(a,n)=>Array.isArray(a)&&a.length===n;
  if(!arr(r.mask,NN)||!arr(r.room,NN)||!arr(r.obj,NN)||!arr(r.pos,N)||!arr(r.ppl,N-1)||!Array.isArray(r.rooms)||r.rooms.length<2||r.rooms.length>30)return no(3);
  const out=!!r.out,rooms=r.rooms.map(x=>{if(!x||!THEMES[x.th]||!Array.isArray(x.n))return no(4);const o={th:x.th,n:[['el','la','los','las'].includes(x.n[0])?x.n[0]:'la',comTxt(x.n[1],28).trim()||THEMES[x.th].n[1],comTxt(x.n[2],18).trim()||THEMES[x.th].n[2]]};if(x.tile&&/^p[0-9a-z]{4,16}$/.test(x.tile))o.tile=x.tile;return o});
  if(rooms.some(x=>!x))return no(5);
  const mask=r.mask.map(v=>v?1:0),room=r.room.map((v,i)=>mask[i]?comInt(v,0,rooms.length-1):-1);if(room.some(v=>v===null))return no(6);
  if(r.obj.some((k,i)=>k&&mask[i]&&!comOk(k)))return no(7);const obj=r.obj.map((k,i)=>mask[i]&&k?k:null);
  const pos=r.pos.map(v=>comInt(v,0,NN-1));if(pos.some(v=>v===null||!mask[v]))return no(8);
  const pp=x=>({name:comTxt(x&&x.name,34),g:x&&x.g==='f'?'f':'m',av:comAv(x&&x.av)});
  const bgs=(out?ED_OUT:ED_INT).map(x=>x[0]),c={id:'com',v:1,title:comTxt(r.title,60),story:comTxt(r.story,900),place:comTxt(r.place,30).trim(),N,out,bg:bgs.includes(r.bg)?r.bg:out?'bosqueBg':'',
    dress:ED_DRESS.some(x=>x[0]===r.dress)?r.dress:'',...(edStyleOk(r.est)?{est:r.est}:{}),mask,room,rooms,obj,...(Array.isArray(r.outT)&&r.outT.length===NN?{outT:r.outT.map((k,i)=>!mask[i]&&outTileOk(k)?k:null)}:{}),...(Array.isArray(r.outO)&&r.outO.length===NN?{outO:r.outO.map((o,i)=>mask[i]?null:o===''?'':comOk(o)&&OB[o]&&!OB[o][3]?o:null)}:{}),vic:pp(r.vic),ppl:r.ppl.map(x=>({...pp(x),job:comTxt(x&&x.job,30)})),pos,clues:[],reserve:[],amb:[],seed:comInt(r.seed,1,2e9)||1,target:'medio'};
  [c.vic].concat(c.ppl).forEach(x=>{if(!x.av||typeof x.av!=='object'||Array.isArray(x.av))x.av=edAv(x.g,x.name,'')});
  // mecánicas (entrega 4): arma de la lista del juego y mentiroso; lo que no se reconozca se descarta
  const rm=r.mech&&typeof r.mech==='object'?r.mech:{},mech={};
  if(rm.weapon&&typeof rm.weapon==='object'){const w=ED_WEAPONS.find(x=>x[0]===rm.weapon.name),cell=comInt(rm.weapon.cell,0,NN-1);if(!w||cell===null)return no(13);mech.weapon={name:w[0],icon:w[1],cell}}
  if(rm.liar!=null){const l=comInt(rm.liar,1,N-1);if(l===null)return no(13);mech.liar=l}
  // entrega 5: testigo (nombre, sexo, retrato y casilla) e indicios (dueño, rasgo de la lista del juego, casilla y tipo); sus frases se rehacen aquí (edEvSync)
  if(rm.wit&&typeof rm.wit==='object'){const cell=comInt(rm.wit.cell,0,NN-1),name=comTxt(rm.wit.name,34).trim(),g=rm.wit.g==='f'?'f':'m';if(cell===null||!name)return no(15);
    let av=comAv(rm.wit.av);if(!av||typeof av!=='object'||Array.isArray(av))av=edAv(g,name,'');mech.wit={cell,name,g,av}}
  if(rm.ev!=null){if(!Array.isArray(rm.ev)||!rm.ev.length||rm.ev.length>ED_EVMAX)return no(16);
    mech.ev=rm.ev.map(e=>{const p=comInt(e&&e.p,1,N-1),cell=comInt(e&&e.cell,0,NN-1),t=e&&typeof e.trait==='string'&&edTrait(e.trait),k=e&&['adj','room'].includes(e.k)?e.k:null;return p===null||cell===null||!t||!k?null:{p,trait:t[0],cell,k}});
    if(mech.ev.some(x=>!x))return no(16)}
  // entrega 6: coartadas, «una hora antes» (casillas de las 22:00; sus frases se rehacen aquí con edWasSync) y contrarreloj (orden de muertes)
  if(rm.alibi)mech.alibi=1;
  if(rm.hora!=null){const at=rm.hora&&Array.isArray(rm.hora.at)&&rm.hora.at.length===N?rm.hora.at.map((v,p)=>p?comInt(v,-1,NN-1):-1):null;if(!at||at.some(v=>v===null))return no(17);mech.hora={at}}
  if(rm.reloj!=null){const R=rm.reloj&&typeof rm.reloj==='object'?rm.reloj:{},ok=a=>Array.isArray(a)&&a.length<N&&a.every(v=>comInt(v,1,N-1)!==null)&&new Set(a).size===a.length;
    if(!ok(R.kill)||!ok(R.kd||[])||(R.kd||[]).some(v=>!R.kill.includes(v)))return no(18);mech.reloj={kill:R.kill.map(Number),kd:(R.kd||[]).map(Number),kiv:comInt(R.kiv,30,900)||edKivDef(N)}}
  if(mech.weapon||mech.liar!=null||mech.wit||mech.ev||mech.alibi||mech.hora||mech.reloj)c.mech=mech;
  const cl=x=>comClue(x,N,rooms.length,!!mech.weapon,mech.liar!=null,!!mech.wit,!!mech.alibi),noEv=a=>(Array.isArray(a)?a:[]).filter(x=>!(x&&(x.t==='ev'||x.t==='was')));
  c.clues=noEv(r.clues).slice(0,90).map(cl);if(c.clues.some(x=>!x))return no(9);
  c.reserve=noEv(r.reserve).slice(0,90).map(cl).filter(Boolean);edEvSync(c);edWasSync(c);
  c.amb=(Array.isArray(r.amb)?r.amb:[]).slice(0,30).map(a=>({p:comInt(a&&a.p,0,N-1),tx:comTxt(a&&a.tx,220).trim()})).filter(a=>a.p!==null&&a.tx);
  if(edIssues(c).some(x=>x[0]==='err'))return no(10);
  c.reserve=c.reserve.filter(x=>!x.lie);if(mech.liar!=null&&c.clues.filter(x=>x.lie).length!==1)return no(14);
  if(light)return c;// miniaturas: solo saneado, sin resolver
  const g=edGame(c);if(!c.clues.every(x=>holds(g,x,g.pos)===!x.lie))return no(11);c.reserve=c.reserve.filter(x=>holds(g,x,g.pos));
  const s=edSolveM(g,c.clues.map(strip),2,90000);if(!s.complete||s.count!==1||!s.sols[0].every((v,k)=>v===g.pos[k]))return no(12);
  // contrarreloj: el orden tiene que ser de todos los inocentes y sostenerse tras cada muerte
  if(mech.reloj){const k0=JSON.stringify(mech.reloj.kill);edRelojTidy(c);if(JSON.stringify(c.mech.reloj.kill)!==k0||edRelojSteps(c,g).some(x=>x===false))return no(19)}
  return c}catch(e){comWhy='excepción: '+e.message;return null}}
// registra las piezas que trae el caso publicado (las retiradas se ven como una caja con interrogación)
function comPieces(pz){const ret=comRetired(),bad=[];Object.values(pz&&typeof pz==='object'?pz:{}).slice(0,60).forEach(r=>{const d=pzValid(r);if(!d||pzHash(d)!==d.id)return;
  if(ret.has(d.id)){bad.push(d.id);if(d.k==='s')TILES[d.id]='144e';else pzReg({...d,n:'pieza retirada',a:'una',s1:'',px:PZ_MISSING},true);return}
  if(!pzGet(d.id))pzReg(d,true)});return bad}
// miniplano del caso para la lista: salas por colores, sin personas
// letras de las mecánicas, como en los códigos de expediente (A arma, M mentiroso…); viajan en el miniplano (m.mc), que el Apps Script ya devuelve tal cual
const comMec=c=>{const M=c.mech||{};return(M.weapon?'A':'')+(M.liar!=null?'M':'')+(M.reloj?'R':'')+(M.wit?'T':'')+(M.ev&&M.ev.length?'P':'')+(M.alibi?'C':'')+(M.hora?'H':'')};
const COM_MECN={A:'Arma',M:'Mentiroso',R:'Contrarreloj',T:'Testigo',P:'Pistas físicas',C:'Coartadas',H:'Una hora antes'};
const comMecTags=mc=>String(mc||'').split('').filter(k=>COM_MECN[k]).map(k=>`<span class="mecb">${COM_MECN[k]}</span>`).join('');
const comMini=c=>({N:c.N,r:c.room.map((x,i)=>c.mask[i]?x.toString(36):'.').join(''),th:c.rooms.map(r=>r.th)});
function comMapSVG(m){try{const N=comInt(m&&m.N,ED_MIN,ED_MAX),r=String(m&&m.r||''),th=Array.isArray(m&&m.th)?m.th:[];if(N===null||r.length!==N*N||!/^[0-9a-z.]+$/.test(r))return'';
  const Z=10,cell=i=>r[i]==='.'?-1:parseInt(r[i],36);let o='',w='';
  for(let i=0;i<N*N;i++){const R=cell(i);if(R<0)continue;const x=i%N*Z,y=Math.floor(i/N)*Z,T=THEMES[th[R]];o+=`<rect x="${x}" y="${y}" width="${Z}" height="${Z}" fill="${T?T.c[0]:'#9a9088'}"/>`;
    const rt=i%N<N-1?cell(i+1):-2,bt=i<N*N-N?cell(i+N):-2,lt=i%N?cell(i-1):-2,tp=i>=N?cell(i-N):-2;
    if(rt!==R)w+=`M${x+Z} ${y}v${Z}`;if(bt!==R)w+=`M${x} ${y+Z}h${Z}`;if(lt<0)w+=`M${x} ${y}v${Z}`;if(tp<0)w+=`M${x} ${y}h${Z}`}
  return`<svg viewBox="-2 -2 ${N*Z+4} ${N*Z+4}" aria-hidden="true">${o}<path d="${w}" stroke="#2a211c" stroke-width="1.6" stroke-linecap="square" fill="none"/></svg>`}catch(e){return''}}
// resumen de un caso para la lista (lo que manda el servidor o lo que se calcula aquí)
function comSum(x){if(!x||!COM_RE.test(x.code))return null;const t=comTxt(x.t,60).trim()||'Caso sin título',au=comTxt(x.au,24).trim()||'Anónimo';if(comBad(t)||comBad(au))return null;
  return{code:x.code,t,au,lv:comInt(x.lv,1,4)||2,mc:x.m&&typeof x.m.mc==='string'&&/^[AMRTPCH]{1,7}$/.test(x.m.mc)?x.m.mc:'',N:comInt(x.N,ED_MIN,ED_MAX)||7,out:!!x.out,n:comInt(x.n,0,200)||0,d:+x.d||0,m:x.m,media:Number(x.media)||0,votos:comInt(x.votos,0,1e6)||0,partidas:comInt(x.partidas,0,1e6)||0,mio:!!x.mio}}
function comAgg(cases,votes,plays,me,ret){const V={},P={};
  votes.forEach(v=>{if(v.e>=1&&v.e<=5){(V[v.code]=V[v.code]||[]).push(+v.e)}});plays.forEach(p=>{P[p.code]=(P[p.code]||0)+1});
  return cases.filter(x=>x.e&&!ret.has(x.code)).map(x=>{const e=x.e,v=V[x.code]||[];return comSum({...e,code:x.code,media:v.length?v.reduce((a,b)=>a+b,0)/v.length:0,votos:v.length,partidas:P[x.code]||0,mio:x.owner===me})}).filter(Boolean)}

/* ---------- acceso a la nube (hoja de Google o datos del artefacto) ---------- */
let COM=null,comBusy=null; // COM = {list,ret,at,v3,full:{código:caso publicado}}
const COM_ERR={palabras:'Hay alguna palabra que no se admite. Cámbiala y vuelve a intentarlo.',retirado:'Este caso se ha retirado y ya no se puede jugar ni volver a publicar.',grande:'El caso es demasiado grande para publicarlo.',demasiadas:'Demasiados envíos seguidos: espera unos minutos.',
  invalid_argument:'Este dispositivo no puede escribir en la nube.',bloqueado:'Este dispositivo no puede escribir en la nube.',limite:'Has llegado al máximo de casos publicados.',propio:'No puedes valorar tus propios casos.',timeout:'La nube no responde. Inténtalo más tarde.',
  nocon:'No hay conexión con la nube de casos.',noowner:'Solo el creador del juego puede retirar casos.'};
const comMsg=e=>COM_ERR[String(e&&(e.message||e.code)||e)]||COM_ERR[e&&e.code]||'No se ha podido conectar con la nube. Inténtalo más tarde.';
const comFail=c=>{const e=new Error(c);e.code=c;return e};
async function comEnv(){const env=await galEnv();if(!env)throw comFail('nocon');return env}
const comAll=async(db,col)=>{const s=await withTimeout(db.collection(col).limit(1000).get());return s.docs.filter(d=>d.exists).map(d=>({id:d.id,data:d.data()||{}}))};
async function comLoad(force){if(COM&&!force&&Date.now()-COM.at<60000)return COM;if(comBusy)return comBusy;
  comBusy=(async()=>{const env=await comEnv();let r;
    if(env.gh){r=null;try{const j=await rkApi('comunidad');r={list:(j.casos||[]).map(comSum).filter(Boolean),ret:j.fuera||[],v3:true,full:{}}}catch(e){if(String(e.message)!=='accion')throw e}
      if(!r){const me=rkIds().id,[cs,vs,js]=await Promise.all([nube.list('casos',{limit:500}),nube.list('valoraciones',{limit:500}).catch(()=>[]),nube.list('jugadas',{limit:500}).catch(()=>[])]);
        const full={};cs.forEach(d=>{full[d.doc]={...(d.data||{}),code:d.doc,owner:d.owner}});
        r={list:comAgg(cs.map(d=>({code:d.doc,owner:d.owner,e:d.data})),vs.map(d=>({code:String(d.doc).split('.')[0],e:+(d.data&&d.data.e)})),js.map(d=>({code:String(d.doc).split('.')[0]})),me,new Set()),ret:[],v3:false,full}}}
    else{const[cs,vs,js,md]=await Promise.all([comAll(env.db,'casos'),comAll(env.db,'valoraciones').catch(()=>[]),comAll(env.db,'jugadas').catch(()=>[]),withTimeout(env.db.doc('moderacion/lista').get()).catch(()=>null)]);
      const ret=new Set(Object.keys((md&&md.exists&&(md.data()||{}).r)||{})),cases=[],votes=[],plays=[],full={};
      cs.forEach(d=>Object.entries(d.data.c||{}).forEach(([code,e])=>{if(COM_RE.test(code)&&e&&typeof e==='object'){cases.push({code,owner:d.id,e});full[code]={...e,code,owner:d.id}}}));
      vs.forEach(d=>Object.entries(d.data.v||{}).forEach(([code,e])=>votes.push({code,e:+e})));js.forEach(d=>Object.keys(d.data.j||{}).forEach(code=>plays.push({code})));
      r={list:comAgg(cases,votes,plays,env.uid,ret),ret:[...ret],v3:false,full}}
    r.at=Date.now();COM=r;comApplyRet(r.ret);return r})().finally(()=>{comBusy=null});return comBusy}
// lo retirado por moderación: fuera de la copia local y de la caché
function comApplyRet(ret){if(!Array.isArray(ret))return;const R=new Set(ret.filter(x=>typeof x==='string'));
  comSet(s=>{s.ret=[...R];Object.keys(s.cases).forEach(k=>{if(R.has(k))delete s.cases[k]});Object.keys(s.fav).forEach(k=>{if(R.has(k))delete s.fav[k]})});
  const p=pzStore();let ch=false;Object.keys(p.all).forEach(id=>{if(R.has(id)&&!p.mine.includes(id)){delete p.all[id];ch=true}});if(ch)store.set(PZ_K,p);
  if(galCache)galCache=galCache.filter(d=>!R.has(d.id))}
// caso publicado completo; {ret:true} si está retirado
async function comFetch(code){const env=await comEnv();
  if(env.gh){const j=await rkApi('get',{col:'casos',doc:code});if(j.retirado)return{ret:true};return j.doc&&j.doc.data?{...j.doc.data,code,owner:j.doc.owner,...(j.borrado?{borrado:true}:{})}:null}
  const r=await comLoad(true);if(r.ret.includes(code))return{ret:true};return r.full[code]||null}
async function comPut(entry,code,soft){const env=await comEnv();
  if(env.gh){for(let k=0;k<8;k++){const cd=code||comCode();try{await nube.put('casos',{...entry,code:cd},{doc:cd,public:true});return cd}catch(e){if(String(e.message)==='ajeno'&&(!code||soft)){code=null;continue}throw e}}throw comFail('error')}
  const r=await comLoad(true),used=new Set(Object.keys(r.full).concat(r.ret));if(code&&r.ret.includes(code)){if(!soft)throw comFail('retirado');code=null}
  let cd=code;if(!cd||(r.full[cd]&&r.full[cd].owner!==env.uid)){do cd=comCode();while(used.has(cd))}
  const ref=env.db.doc('casos/'+env.uid),cur=await withTimeout(ref.get()),c={...((cur.exists&&cur.data().c)||{})};
  if(!c[cd]&&Object.keys(c).length>=20)throw comFail('limite');c[cd]={...entry,code:cd};await withTimeout(ref.set({c}));return cd}
async function comDel(code){const env=await comEnv();if(env.gh){await nube.del('casos',code);return}
  const ref=env.db.doc('casos/'+env.uid),cur=await withTimeout(ref.get()),c={...((cur.exists&&cur.data().c)||{})};delete c[code];await withTimeout(ref.set({c}))}
async function comVoteSave(code,e){const env=await comEnv();if(env.gh){await nube.put('valoraciones',{e},{doc:code+'.'+rkIds().id,public:true});return}
  const ref=env.db.doc('valoraciones/'+env.uid),cur=await withTimeout(ref.get()),v={...((cur.exists&&cur.data().v)||{})};v[code]=e;await withTimeout(ref.set({v}))}
async function comPlayed(code,t,h){const env=await comEnv();if(env.gh){await nube.put('jugadas',{t,h},{doc:code+'.'+rkIds().id,public:true});return}
  const ref=env.db.doc('jugadas/'+env.uid),cur=await withTimeout(ref.get()),j={...((cur.exists&&cur.data().j)||{})};if(j[code])return;j[code]={t,h};await withTimeout(ref.set({j}))}
async function comRetire(id,on){const env=await comEnv();if(env.gh)throw comFail('error');const ref=env.db.doc('moderacion/lista');
  const cur=await withTimeout(ref.get()).catch(()=>null),r={...((cur&&cur.exists&&cur.data().r)||{})};if(on)r[id]=Date.now();else delete r[id];
  try{await withTimeout(ref.set({r}))}catch(e){throw comFail('noowner')}}

/* ---------- cuaderno y favoritos ---------- */
const comBook=code=>store.get(BOOK_K,[]).filter(x=>x.code===code);
const comSolved=code=>comBook(code).some(x=>(x.st||'closed')==='closed');
function comKeep(code,title,fav){const b=store.get(BOOK_K,[]),has=b.filter(x=>x.code===code);
  if(has.length){if(fav!==undefined)has.forEach(x=>x.fav=fav)}else{const L=COM&&COM.list.find(y=>y.code===code),mec=L?L.mc:G&&G.com===code?G.comMec:undefined;b.push({id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),st:'saved',com:1,code,title,diff:'Comunidad',d:Date.now(),fav:!!fav,...(mec!=null?{mec}:{})})}
  store.set(BOOK_K,b.slice(-300));favSync()}
const comFav=code=>comBook(code).some(x=>x.fav);
/* Favoritos de la comunidad: se guarda una copia completa de cada uno (comSt().fav, sin el límite de la caché) para poder
   jugarlo aunque su autor lo borre. Si el autor lo borra, la copia queda marcada (gone) y se conserva mientras siga en
   favoritos; al quitarlo de favoritos se avisa de que no se podrá volver a jugar. Lo retirado por moderación no se conserva. */
const comFavCodes=()=>new Set(store.get(BOOK_K,[]).filter(x=>x.fav&&COM_RE.test(x.code||'')).map(x=>x.code));
const comGone=code=>{const f=comSt().fav[code];return!!(f&&f.gone)};
const COM_GONE_TXT='Su autor ha quitado este caso de la comunidad. Lo conservas porque está en tus favoritos: si lo quitas de favoritos, no podrás volver a jugarlo.';
let comFavBusy=false,comFavAt=0;const comFavTried=new Set();
async function comFavTidy(){const F=comFavCodes();
  comSet(s=>{Object.keys(s.fav).forEach(k=>{if(!F.has(k))delete s.fav[k]});F.forEach(k=>{if(s.fav[k])return;const e=s.cases[k]||(COM&&COM.full&&COM.full[k]);if(e&&e.c&&!e.ret)s.fav[k]={...e,code:k}})});
  if(!F.size||comFavBusy)return;comFavBusy=true;
  try{const env=await comEnv(),miss=[...F].filter(k=>!comSt().fav[k]&&!comFavTried.has(k));miss.forEach(k=>comFavTried.add(k));
    const put=(k,e)=>{if(e&&e.c&&!e.ret)comSet(s=>{if(comFavCodes().has(k)&&!s.fav[k])s.fav[k]={...e,code:k,...(e.borrado?{gone:1}:{})}})};
    if(env.gh){for(const k of miss)put(k,await comFetch(k))}else if(miss.length){const r=await comLoad(true);miss.forEach(k=>put(k,r.full[k]))}
    // los que ya no salen en la lista de la comunidad (y no están retirados por moderación) los ha borrado su autor
    // (la lista se pide de nuevo como mucho cada 30 s; la marca solo se quita al abrir el caso y encontrarlo publicado)
    if(Date.now()-comFavAt<30000||!Object.keys(comSt().fav).some(k=>!comSt().fav[k].gone))return;comFavAt=Date.now();
    const r=await comLoad(true),L=new Set(r.list.map(x=>x.code)),R=new Set(r.ret);let ch=false;
    comSet(s=>{Object.entries(s.fav).forEach(([k,f])=>{if(R.has(k)){delete s.fav[k];ch=true}else if(!L.has(k)&&!f.gone){f.gone=1;ch=true}})});
    if(ch&&$('#app .nb')&&!$('#modal').classList.contains('open'))notebookScreen()}
  catch(e){}finally{comFavBusy=false}}
// antes de quitar de favoritos un caso que su autor ha borrado, avisar
function comUnfav(code,go){if(!comGone(code)){go();return}
  confirmBox('¿Quitar de favoritos?',esc(COM_GONE_TXT),'Quitar de favoritos','Mantenerlo',go)}

/* ---------- publicar desde el creador (pestaña Probar) ---------- */
// huella de la lógica del caso: si cambia después de resolverlo en «Probar», hay que volver a probarlo
function comSig(c){const s=JSON.stringify([c.N,c.mask,c.room,c.obj,c.pos,c.clues.map(x=>{const o={...x};delete o.tx;delete o.m;delete o._ok;return o})].concat(c.mech?[c.mech]:[]));let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)}
function comEntry(c,au){const r=edChk&&edChk.est?edChk.est.level:2,pz={};pzUsed(c).forEach(id=>{const d=pzGet(id);if(d)pz[id]={...d}});
  const cc={title:c.title.trim(),story:c.story.trim(),place:c.place,...(edStyleOk(c.est)?{est:c.est}:{}),N:c.N,out:c.out,bg:c.bg,dress:c.dress,mask:c.mask,room:c.room,rooms:c.rooms,obj:c.obj,vic:c.vic,ppl:c.ppl,pos:c.pos,...(c.outT&&c.outT.some(Boolean)?{outT:c.outT.map((k,i)=>c.mask[i]?null:k)}:{}),...(c.outO&&c.outO.some(o=>o!=null)?{outO:c.outO.map((o,i)=>c.mask[i]?null:o)}:{}),
    clues:c.clues.map(strip),reserve:c.reserve.map(strip).slice(0,60),amb:(c.amb||[]).filter(a=>a.tx&&a.tx.trim()),seed:c.seed,...(c.mech?{mech:c.mech}:{})};
  const e={v:1,t:cc.title,au,lv:r,N:c.N,out:!!c.out,n:c.clues.length-1,d:Date.now(),m:{...comMini(c),...(comMec(c)?{mc:comMec(c)}:{})},c:cc,pz};
  while(JSON.stringify(e).length>42000&&cc.reserve.length)cc.reserve=cc.reserve.slice(0,Math.floor(cc.reserve.length/2));return e}
function comPubHTML(c){const r=edChk||edCheck(),ok=r.state==='ok',tested=c.tw&&c.tw===comSig(c),P=c.pub;
  const it=(b,t)=>`<li class="${b?'y':'n'}">${b?'✓':'✕'} ${t}</li>`;
  if(P)return`<h3 class="sec">En la comunidad</h3><div class="story compub"><p>Publicado con el código <button class="ccode big" data-cpy="${P.code}">${P.code}</button> el ${new Date(P.d).toLocaleDateString('es-ES',{day:'numeric',month:'long'})}.</p>
    ${P.sig!==comSig(c)||P.tt!==c.title.trim()?`<p class="note">Has cambiado el caso desde que lo publicaste. ${tested&&ok?'Actualiza la publicación para que los demás jueguen la versión nueva.':'Para actualizarlo, pruébalo y resuélvelo otra vez.'}</p>`:''}
    <div class="tools"><button class="btn pri" id="cpUp" ${ok&&tested?'':'disabled'}>Actualizar la publicación</button><button class="btn" id="cpShare">Compartir el código</button><button class="btn" id="cpDel">Despublicar</button></div></div>`;
  return`<h3 class="sec">Publicar en la comunidad</h3><div class="story compub"><ul class="edcheck">${it(ok,'Una única solución, la tuya')}${it(!!c.title.trim(),'Título')}${it(tested,'Lo has resuelto tú en «Probar el caso»')}</ul>
    ${c.unpub?`<p class="note">Lo despublicaste: ahora solo lo ves tú. Si lo vuelves a publicar, recuperará su código, ${c.unpub.code}, y quien lo tenga guardado podrá volver a abrirlo.</p>`:''}
    <div class="tools"><button class="btn pri" id="cpGo" ${ok&&tested&&c.title.trim()?'':'disabled'}>${c.unpub?'Volver a publicar…':'Publicar…'}</button></div>
    <p class="note">Tendrá un código propio, como COM-7F3K, para compartirlo, y saldrá en «Casos de la comunidad» para que cualquiera lo juegue y lo valore.</p></div>`}
function comPubBind(){const c=ED;if(!c)return;
  const cp=$('#edPane [data-cpy]');if(cp)cp.onclick=()=>comCopy(cp.dataset.cpy);
  const go=$('#cpGo');if(go)go.onclick=()=>comPubSheet(c);
  const up=$('#cpUp');if(up)up.onclick=()=>comPublish(c,c.pub.au||comSt().au||detName()||'',up);
  const sh=$('#cpShare');if(sh)sh.onclick=()=>comShare(c.pub.code,c.title);
  const dl=$('#cpDel');if(dl)dl.onclick=()=>confirmBox('¿Despublicar el caso?',`Dejará de salir en la comunidad y nadie podrá abrir ${c.pub.code}, salvo quien ya lo tenga en favoritos. Tu caso sigue en «Tus casos» y, si lo vuelves a publicar, recuperará el mismo código.`,'Despublicar','Cancelar',async()=>{
    try{await comDel(c.pub.code);comApplyRet([]);c.unpub={code:c.pub.code,au:c.pub.au};delete c.pub;edSave();COM=null;edPane();say('Caso despublicado: ahora solo lo ves tú.')}catch(e){say(comMsg(e),true)}})}
function comPubSheet(c){sheetStack=[];const au=comSt().au||detName()||'';
  sheet('Publicar el caso',`<p>«<b>${esc(c.title.trim())}</b>» · ${c.N}×${c.N} · ${c.out?'exterior':'interior'} · dificultad ${ED_LV[(edChk.est||{level:2}).level-1].toLowerCase()}</p>
    <div class="edrow"><span>Autor</span><input id="cpAu" class="edin" maxlength="24" value="${esc(au)}" placeholder="Tu nombre de detective"></div>
    <p class="note">Así aparecerás en la lista. Se revisan las palabras de los títulos, los nombres y los textos.</p>
    <p class="note">Cualquiera podrá jugarlo. El creador del juego puede retirar los casos o las piezas que no respeten a los demás.</p>
    <p class="cerr" id="cpErr" role="alert"></p><div class="tools"><button class="btn pri big" id="cpOk">Publicar ▶</button></div>`);
  $('#cpOk').onclick=()=>comPublish(c,$('#cpAu').value.trim(),$('#cpOk'))}
async function comPublish(c,au,btn){const err=m=>{const e=$('#cpErr');if(e)e.textContent=m;else say(m,true)};
  au=comTxt(au,24).trim()||'Anónimo';const bad=comCheckWords(c,au);if(bad){err(`Revisa ${bad}: hay una palabra que no se admite.`);return}
  if(!edChk||edChk.state!=='ok'){err('El caso tiene que tener una única solución.');return}
  btn.disabled=true;const t0=btn.textContent;btn.textContent='Publicando…';
  try{const e=comEntry(c,au),code=await comPut(e,c.pub?c.pub.code:c.unpub&&c.unpub.code,!c.pub);c.pub={code,d:Date.now(),sig:comSig(c),tt:c.title.trim(),au};delete c.unpub;edSave();
    comSet(s=>{s.au=au;s.cases[code]={...e,code,_at:Date.now()}});COM=null;
    sheetStack=[];sheet('¡Publicado!',`<p class="cbig"><button class="ccode big" data-cpy="${code}">${code}</button></p><p>Este es el código de tu caso. Cualquiera puede abrirlo en «Casos de la comunidad» o en «Nuevo caso › Introducir código».</p><p id="cpMsg" class="note"></p>
      <div class="tools"><button class="btn pri" id="cpSh">Compartir</button><button class="btn" id="cpSee">Ver la comunidad</button><button class="btn" id="cpX">Volver al editor</button></div>`);
    $('#mbox [data-cpy]').onclick=()=>comCopy(code,'#cpMsg');$('#cpSh').onclick=()=>comShare(code,c.title,'#cpMsg');$('#cpSee').onclick=()=>{closeSheet();comHome()};$('#cpX').onclick=()=>{closeSheet();edPane()};edPane()}
  catch(e){err(comMsg(e));btn.disabled=false;btn.textContent=t0}}
function comCopy(code,where){const ok=t=>{const e=where&&$(where);if(e)e.textContent=t;else say(t)};try{navigator.clipboard.writeText(code).then(()=>ok('Código copiado: '+code),()=>ok('Código: '+code))}catch(e){ok('Código: '+code)}}
function comShare(code,title,where){const text=`Murdoku · «${title||'Caso de la comunidad'}». ¿Sabrás quién lo mató? Ábrelo con el código ${code}.`;
  if(navigator.share)navigator.share({title:'Murdoku',text}).catch(()=>{});else{try{navigator.clipboard.writeText(text)}catch(e){}const e=where&&$(where);if(e)e.textContent='Mensaje copiado para compartir.';else say('Mensaje copiado para compartir.')}}

/* ---------- explorar ---------- */
let comF={q:'',lv:0,st:'all',map:'all',sort:'new'};
const COM_LVC=['','fa','me','di','md'];
function comHome(){S=null;G=null;clearInterval(window.__mt);closeSheet();{const own=store.get(THEME_K,'clasico');if(window.MTHEME!==own)applyTheme(own)}
  const seg=(id,k,L)=>`<div class="edseg sm" id="${id}">${L.map(([v,l])=>`<button class="tab${comF[k]===v?' on':''}" data-v="${v}">${l}</button>`).join('')}</div>`;
  $('#app').innerHTML=`<div class="top"><div><h1>Casos de la comunidad</h1><div class="case" id="cmSub">Casos creados por otros detectives</div></div><button class="btn" id="cmBack">Volver</button></div>
  <div class="edrow cmcode"><input id="cmC" class="codein" placeholder="COM-7F3K" maxlength="9" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Código del caso"><button class="btn pri" id="cmCgo">Abrir</button></div><p class="cerr" id="cmCe" role="alert"></p>
  <div class="cmf"><input id="cmQ" class="edin" type="search" placeholder="Buscar por título o autor" value="${esc(comF.q)}" autocomplete="off">
   ${seg('cmLv','lv',[[0,'Todas'],[1,'Fácil'],[2,'Media'],[3,'Difícil'],[4,'Muy difícil']])}
   ${seg('cmSt','st',[['all','Todos'],['new','Sin resolver'],['done','Resueltos'],['fav','★ Favoritos'],['mine','Míos']])}
   <div class="edrow"><select id="cmMap" class="edin" aria-label="Tipo de mapa">${[['all','Interior y exterior'],['in','Solo interior'],['out','Solo exterior']].map(([v,l])=>`<option value="${v}"${comF.map===v?' selected':''}>${l}</option>`).join('')}</select>
   <select id="cmSort" class="edin" aria-label="Orden">${[['new','Más recientes'],['top','Mejor valorados'],['play','Más jugados'],['small','Más pequeños']].map(([v,l])=>`<option value="${v}"${comF.sort===v?' selected':''}>${l}</option>`).join('')}</select></div></div>
  <div id="cmL"><p class="loading">Consultando los casos publicados…</p></div>
  <div class="tools cmfoot"><button class="btn" id="cmNew">Crear y publicar un caso</button>${comGH()?'':'<button class="btn" id="cmMod">Moderación</button>'}</div><div class="status" id="status" role="status"></div>`;
  $('#cmBack').onclick=()=>{start();scrollTo(0,0)};$('#cmNew').onclick=creadorHome;const md=$('#cmMod');if(md)md.onclick=comModSheet;
  const openC=()=>{const v=comNorm($('#cmC').value);if(!COM_RE.test(v)){$('#cmCe').textContent='El código es COM- y cuatro letras o cifras, como COM-7F3K.';return}$('#cmCe').textContent='';comOpen(v)};
  $('#cmCgo').onclick=openC;$('#cmC').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();openC()}};
  $('#cmQ').oninput=e=>{comF.q=e.target.value;comList()};
  [['cmLv','lv'],['cmSt','st']].forEach(([id,k])=>{$('#'+id).onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;comF[k]=k==='lv'?+b.dataset.v:b.dataset.v;$('#'+id).querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b));comList()}});
  $('#cmMap').onchange=e=>{comF.map=e.target.value;comList()};$('#cmSort').onchange=e=>{comF.sort=e.target.value;comList()};
  $('#cmL').onclick=e=>{const pl=e.target.closest('[data-cplay]');if(pl){comOpen(pl.dataset.cplay);return}
    const fv=e.target.closest('[data-cfav]');if(fv){const k=fv.dataset.cfav,x=COM.list.find(y=>y.code===k);comKeep(k,x?x.t:'Caso de la comunidad',!comFav(k));comList();return}
    const cp=e.target.closest('[data-cpy]');if(cp){comCopy(cp.dataset.cpy);return}
    if(e.target.closest('#cmRe')){comHome();return}
    const a=e.target.closest('[data-cc]');if(a)comInfo(a.dataset.cc)};
  scrollTo(0,0);comLoad(true).then(comList,e=>{const l=$('#cmL');if(l)l.innerHTML=`<div class="story"><p>${esc(comMsg(e))}</p>${comGH()?'':'<p class="note">En esta versión hace falta haber iniciado sesión.</p>'}<div class="tools"><button class="btn" id="cmRe">Reintentar</button></div></div>`})}
function comStarsTxt(x){return x.votos?`★ ${x.media.toFixed(1).replace('.',',')} <small>(${x.votos})</small>`:'<small>sin valorar</small>'}
function comList(){const l=$('#cmL');if(!l||!COM)return;const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');const q=fold(comF.q.trim());
  let L=COM.list.filter(x=>(!q||fold(x.t+' '+x.au+' '+x.code).includes(q))&&(!comF.lv||x.lv===comF.lv)&&(comF.map==='all'||(comF.map==='out')===x.out));
  L=L.filter(x=>comF.st==='all'||(comF.st==='new'?!comSolved(x.code)&&!x.mio:comF.st==='done'?comSolved(x.code):comF.st==='fav'?comFav(x.code):x.mio));
  const sc=x=>x.votos?(x.media*x.votos+3*2)/(x.votos+2):0;// media ponderada: pocos votos pesan menos
  L.sort(comF.sort==='top'?(a,b)=>sc(b)-sc(a)||b.d-a.d:comF.sort==='play'?(a,b)=>b.partidas-a.partidas||b.d-a.d:comF.sort==='small'?(a,b)=>a.N-b.N||a.lv-b.lv||b.d-a.d:(a,b)=>b.d-a.d);
  const sub=$('#cmSub');if(sub)sub.textContent=`${COM.list.length} caso${COM.list.length===1?'':'s'} publicado${COM.list.length===1?'':'s'}`;
  if(!L.length){l.innerHTML=`<div class="story"><p>${COM.list.length?'Ningún caso cumple esos filtros.':'Todavía no hay casos publicados. ¡Crea el primero!'}</p></div>`;return}
  l.innerHTML=`<div class="cmlist">${L.slice(0,150).map(x=>{const solved=comSolved(x.code),fav=comFav(x.code);
    return`<article class="cmc" data-cc="${x.code}"><div class="cmap" data-th="${x.code}">${comMapSVG(x.m)}</div><div class="cmt"><h3>${esc(x.t)}</h3><small>por ${esc(x.au)}${x.mio?' (tú)':''} · ${new Date(x.d).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</small>
    <div class="cmeta"><span class="lvb ${COM_LVC[x.lv]}">${ED_LV[x.lv-1]}</span><span>${x.N}×${x.N} · ${x.out?'exterior':'interior'}</span>${comMecTags(x.mc)}<span>${comStarsTxt(x)}</span><span>▶ ${x.partidas} partida${x.partidas===1?'':'s'}</span>${solved?'<span class="ok">✓ resuelto</span>':''}</div>
    <div class="nbtools"><button class="btn pri" data-cplay="${x.code}">${solved?'Jugar de nuevo':'Jugar'}</button><button class="ccode" data-cpy="${x.code}" title="Copiar el código">${x.code}</button><button class="star${fav?' on':''}" data-cfav="${x.code}" aria-label="Favorito" title="Favorito">${fav?'★':'☆'}</button></div></div></article>`}).join('')}</div>`;comThumbs(l)}
/* miniatura de verdad (plano, suelos y muebles, sin peones) con el estilo del caso; si no tenemos el caso completo, se pide al verla */
const COM_THC={},COM_THQ=new Set();let comThObs=null,comThRun=0;
function comThEntry(code){return(COM&&COM.full&&COM.full[code])||comSt().cases[code]||COM_THC[code]||null}
function comThSVG(e){try{if(!e||!e.c)return'';comPieces(e.pz);const raw=e.c,used={obj:(Array.isArray(raw.obj)?raw.obj:[]).filter(k=>typeof k==='string'&&/^u_p[0-9a-z]{4,16}$/.test(k)),rooms:(Array.isArray(raw.rooms)?raw.rooms:[]).filter(r=>r&&typeof r.tile==='string'&&/^p[0-9a-z]{4,16}$/.test(r.tile)).map(r=>({tile:r.tile})),outO:(Array.isArray(raw.outO)?raw.outO:[]).filter(k=>typeof k==='string'&&/^u_p[0-9a-z]{4,16}$/.test(k)),outT:(Array.isArray(raw.outT)?raw.outT:[]).filter(k=>typeof k==='string'&&/^t:p[0-9a-z]{4,16}$/.test(k))};
  try{pzEnsure(used)}catch(x){}const c=comCase(raw,true);if(!c)return'';const g=edGame(c);g.seed='th'+String(e.code).replace(/[^A-Z0-9]/gi,'');return withStyle(edStyleOk(c.est)?c.est:null,()=>boardSVG(g,[],{}))}catch(x){return''}}
function comThumbs(root){if(!root)return;const els=[...root.querySelectorAll('[data-th]')];
  const have=els.filter(el=>comThEntry(el.dataset.th)),miss=els.filter(el=>!comThEntry(el.dataset.th));
  const st=el=>{const e=comThEntry(el.dataset.th);return(e&&e.c&&e.c.est)||''};
  // agrupadas por estilo para cambiar de estilo pocas veces
  have.sort((a,b)=>st(a)<st(b)?-1:st(a)>st(b)?1:0).forEach(el=>{const v=comThSVG(comThEntry(el.dataset.th));if(v)el.innerHTML=v;el.removeAttribute('data-th')});
  if(!miss.length)return;if(comThObs)comThObs.disconnect();
  if(!('IntersectionObserver'in window)){miss.slice(0,12).forEach(comThQueue);return}
  comThObs=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){comThObs.unobserve(x.target);comThQueue(x.target)}}),{rootMargin:'200px'});miss.forEach(el=>comThObs.observe(el))}
function comThQueue(el){if(!el.dataset.th)return;COM_THQ.add(el);comThPump()}
async function comThPump(){if(comThRun>=2)return;const el=[...COM_THQ][0];if(!el)return;COM_THQ.delete(el);comThRun++;
  try{const code=el.dataset.th;let e=comThEntry(code);if(!e){e=await comFetch(code);if(e&&!e.ret)COM_THC[code]=e}if(e&&!e.ret&&el.isConnected){const v=comThSVG(e);if(v)el.innerHTML=v;el.removeAttribute('data-th')}}catch(x){}
  finally{comThRun--;comThPump()}}
function comStars(n,id){return`<div class="cstars" id="${id}" role="group" aria-label="Valoración">${[1,2,3,4,5].map(k=>`<button data-star="${k}" class="${k<=n?'on':''}" aria-label="${k} estrella${k>1?'s':''}">${k<=n?'★':'☆'}</button>`).join('')}</div>`}
function comBindStars(id,code,msg){const w=$('#'+id);if(!w)return;w.onclick=async e=>{const b=e.target.closest('[data-star]');if(!b)return;const n=+b.dataset.star,m=$(msg);
  w.querySelectorAll('[data-star]').forEach(x=>{const on=+x.dataset.star<=n;x.classList.toggle('on',on);x.textContent=on?'★':'☆'});
  comSet(s=>{s.votes[code]=n});if(m)m.textContent='Guardando…';
  try{await comVoteSave(code,n);if(m)m.textContent=`Gracias: le has dado ${n} estrella${n>1?'s':''}.`;if(COM)COM.at=0}catch(err){if(m)m.textContent=comMsg(err)}}}
function comInfo(code){const x=COM&&COM.list.find(y=>y.code===code);if(!x){comOpen(code);return}sheetStack=[];
  const solved=comSolved(code),inBook=comBook(code).length>0,vote=comSt().votes[code]||0;
  const draw=()=>{sheet(esc(x.t),`<p class="note">por <b>${esc(x.au)}</b>${x.mio?' (tú)':''} · publicado el ${new Date(x.d).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})}</p>
    <div class="cmbig" data-th="${x.code}">${comMapSVG(x.m)}</div>
    <div class="cmeta"><span class="lvb ${COM_LVC[x.lv]}">${ED_LV[x.lv-1]}</span><span>${x.N}×${x.N} · ${x.out?'exterior':'interior'} · ${x.N-1} sospechosos · ${x.n} declaraciones</span>${comMecTags(x.mc)}<span>${comStarsTxt(x)}</span><span>▶ ${x.partidas} partida${x.partidas===1?'':'s'}</span>${solved?'<span class="ok">✓ resuelto</span>':''}</div>
    <div class="tools"><button class="btn pri big" id="ciPlay">${solved?'Jugar de nuevo ▶':'Jugar ▶'}</button></div>
    <div class="tools"><button class="btn" id="ciFav">${comFav(code)?'★ Quitar de favoritos':'☆ Añadir a favoritos'}</button><button class="btn" id="ciBook" ${comBook(code).length?'disabled':''}>${comBook(code).length?'En tu cuaderno':'Guardar en el cuaderno'}</button><button class="ccode" data-cpy="${code}">${code}</button><button class="btn" id="ciSh">Compartir</button></div>
    ${x.mio?`<h3 class="sec">Es tu caso</h3><p class="note">No puedes valorarlo tú. Para cambiarlo, ábrelo en el creador y actualiza la publicación.</p><div class="tools"><button class="btn" id="ciDel">Despublicarlo</button></div>`
      :`<h3 class="sec">Tu valoración</h3>${solved||vote?comStars(vote,'ciR')+`<p class="note" id="ciRm">${vote?'Puedes cambiarla cuando quieras.':'Toca las estrellas para valorarlo.'}</p>`:'<p class="note">Resuélvelo para poder valorarlo.</p>'}`}
    <p class="note" id="ciMsg"></p>`);
    $('#ciPlay').onclick=()=>{closeSheet();comOpen(code)};
    comThumbs($('#mbox'));
    $('#ciFav').onclick=()=>{comKeep(code,x.t,!comFav(code));draw();comList()};const bk=$('#ciBook');if(bk)bk.onclick=()=>{comKeep(code,x.t);draw()};
    $('#mbox [data-cpy]').onclick=()=>comCopy(code,'#ciMsg');$('#ciSh').onclick=()=>comShare(code,x.t,'#ciMsg');comBindStars('ciR',code,'#ciRm');
    const dl=$('#ciDel');if(dl)dl.onclick=()=>confirmBox('¿Despublicar el caso?',`Dejará de salir en la comunidad y nadie podrá abrir ${code}, salvo quien ya lo tenga en favoritos. Si lo tienes en «Tus casos» del creador, sigue ahí y, al volver a publicarlo, recuperará el mismo código.`,'Despublicar','Cancelar',async()=>{try{await comDel(code);COM.list=COM.list.filter(y=>y.code!==code);
      const s=edLoad();let ch=false;s.list.forEach(y=>{if(y.pub&&y.pub.code===code){y.unpub={code,au:y.pub.au};delete y.pub;ch=true}});if(ch)store.set(ED_K,s);comList();say('Caso despublicado.')}catch(e){say(comMsg(e),true)}})};draw()}
// moderación en la versión de claude.ai (en GitHub se hace desde la hoja de Google)
function comModSheet(){sheetStack=[];const draw=()=>{const R=(COM&&COM.ret)||[];
  sheet('Moderación',`<p>Solo el creador del juego puede retirar casos y piezas. Lo retirado deja de salir en la lista y en la galería, y no se puede volver a publicar con el mismo código.</p>
    <div class="edrow"><input id="cmMi" class="edin" placeholder="COM-7F3K o id de una pieza (p…)" autocomplete="off" spellcheck="false"><button class="btn pri" id="cmMg">Retirar</button></div><p class="cerr" id="cmMe" role="alert"></p><div class="menu"><button class="hm" id="cmRp"><b>${REP_TXT.listBtn}</b></button></div>
    <h3 class="sec">Retirados</h3>${R.length?`<div class="hm edadd">${R.map(id=>`<div class="edrow"><span class="ccode">${esc(id)}</span><button class="btn sm" data-un="${esc(id)}">Devolver</button></div>`).join('')}</div>`:'<p class="note">Nada.</p>'}`);
  const run=async(id,on)=>{$('#cmMe').textContent='Guardando…';try{await comRetire(id,on);await comLoad(true);draw();comList()}catch(e){$('#cmMe').textContent=comMsg(e)}};
  $('#cmMg').onclick=()=>{let v=$('#cmMi').value.trim();if(/^com/i.test(v))v=comNorm(v);if(!COM_RE.test(v)&&!/^p[0-9a-z]{4,16}$/.test(v)){$('#cmMe').textContent='Escribe un código COM-… o el id de una pieza.';return}run(v,true)};
  $('#mbox').querySelectorAll('[data-un]').forEach(b=>b.onclick=()=>run(b.dataset.un,false));$('#cmRp').onclick=repList};draw()}

/* ---------- jugar ---------- */
function comOpen(code){code=comNorm(code);if(!COM_RE.test(code)){say('Ese código no es de un caso de la comunidad.',true);return}guardNew(()=>comOpen0(code))}
async function comOpen0(code){S=null;G=null;clearInterval(window.__mt);closeSheet();{const own=store.get(THEME_K,'clasico');if(window.MTHEME!==own)applyTheme(own)}
  $('#app').innerHTML=`<p class="loading">Buscando el caso ${code}…</p>`;
  const fail=m=>{$('#app').innerHTML=`<div class="top"><div><h1>${code}</h1><div class="case">Caso de la comunidad</div></div></div><div class="story"><p>${esc(m)}</p></div><div class="tools"><button class="btn pri" id="coCom">Casos de la comunidad</button><button class="btn" id="coHome">Volver al inicio</button></div>`;
    $('#coCom').onclick=comHome;$('#coHome').onclick=start};
  let e=null,gone=false;const cached=comSt().cases[code],fv=comFavCodes().has(code)?comSt().fav[code]:null;
  try{e=await comFetch(code)}catch(err){if(!cached&&!fv){fail(comMsg(err));return}e=cached||fv;gone=!!(fv&&fv.gone)}
  if(e&&e.ret){comSet(s=>{delete s.cases[code];delete s.fav[code]});fail('Este caso se ha retirado de la comunidad.');return}
  // script v4: el caso borrado por su autor sigue en la hoja y solo se devuelve a quien lo tiene en favoritos
  if(e&&e.borrado){if(comFavCodes().has(code)){const x=e;gone=true;comSet(s=>{s.fav[code]={...x,code,gone:1}})}else e=null}
  if(!e&&fv){e=fv;gone=true;comSet(s=>{s.fav[code]={...fv,gone:1}})}
  if(!e){fail(`No hay ningún caso publicado con el código ${code}. Revisa que esté bien escrito.`);return}
  if(gone){const ok=await new Promise(r=>{$('#app').innerHTML=`<div class="top"><div><h1>${esc(comTxt(e.t,60)||code)}</h1><div class="case">${code} · Caso de la comunidad</div></div></div><div class="story"><p class="comgone">⚠ ${esc(COM_GONE_TXT)}</p></div><div class="tools"><button class="btn pri" id="coPlay">Jugarlo</button><button class="btn" id="coBook">Volver al cuaderno</button></div>`;
    $('#coPlay').onclick=()=>r(true);$('#coBook').onclick=()=>r(false)});if(!ok){notebookScreen();return}}
  else if(fv)comSet(s=>{s.fav[code]={...e,code}});
  // piezas: primero las que trae el caso; las que falten, de la galería; si aun así falta alguna, una caja con interrogación
  const raw=e.c&&typeof e.c==='object'?e.c:{},used={obj:(Array.isArray(raw.obj)?raw.obj:[]).filter(k=>typeof k==='string'&&/^u_p[0-9a-z]{4,16}$/.test(k)),rooms:(Array.isArray(raw.rooms)?raw.rooms:[]).filter(r=>r&&typeof r==='object'&&typeof r.tile==='string'&&/^p[0-9a-z]{4,16}$/.test(r.tile)).map(r=>({tile:r.tile})),outO:(Array.isArray(raw.outO)?raw.outO:[]).filter(k=>typeof k==='string'&&/^u_p[0-9a-z]{4,16}$/.test(k)),outT:(Array.isArray(raw.outT)?raw.outT:[]).filter(k=>typeof k==='string'&&/^t:p[0-9a-z]{4,16}$/.test(k))};
  comPieces(e.pz);if(pzUsed(used).some(id=>!pzGet(id)&&!OB[pzKey(id)]&&!TILES[id]))await galLoad(true).catch(()=>{});
  try{pzEnsure(used)}catch(x){}const c=comCase(raw);
  if(!c||comBad(c.title)){fail('Este caso está dañado o no tiene una única solución, así que no se puede jugar.');return}
  comSet(s=>{s.cases[code]={...e,_at:Date.now()}});comPlay(e,c)}
function comPlay(e,c){const M=mods(),au=comTxt(e.au,24).trim()||'Anónimo';const g=edGame(c);
  g.com=e.code;g.code=e.code;g.ctitle=c.title.trim()||'Caso sin título';g.cau=au;g.comc={c,pz:e.pz||{}};g.comMec=comMec(c);g.opts={...g.opts,relax:!!M.relax&&!g.opts.reloj};if(edStyleOk(c.est)){if(window.MTHEME!==c.est)applyTheme(c.est,false);g.forceTheme=c.est}else g.forceTheme=null;g.theme=window.MTHEME;
  g.reserve=g.reserve.filter(x=>!g.clues.some(y=>JSON.stringify(y)===JSON.stringify(x)));SCEN.creador.author='Caso de la comunidad · por '+au;
  G=g;bookOpen();{const st=loadStats();st.started.comunidad=(st.started.comunidad||0)+1;saveStats(st)}
  S={place:Array(G.N+(G.weapon?1:0)).fill(-1),marks:new Set(),notes:new Map(),struck:new Set(),hist:[],cell:-1,hints:0,dd:0,wrong:0,t0:Date.now(),done:false,flag:-1,dead:[],paused:true};
  S.place[0]=G.pos[0];layout();clearInterval(window.__mt);window.__mt=setInterval(tick,1000);scrollTo(0,0)}
// al continuar una partida guardada: vuelve a montar el escenario y las piezas
function comRestore(g){if(!g||!g.comc)return;comPieces(g.comc.pz);edScen(g.comc.c);SCEN.creador.author='Caso de la comunidad · por '+(g.cau||'Anónimo')}
function comWin(p){const s=Math.floor((Date.now()-S.t0)/1000),hh=S.hints+S.dd,code=G.com;
  const st=loadStats();st.solved.push({l:'comunidad',t:s,h:S.hints,dd:S.dd,w:S.wrong,d:Date.now(),...(G.opts.relax?{relax:1}:{})});if(st.solved.length>3000)st.solved=st.solved.slice(-3000);saveStats(st);
  const first=!comSolved(code);addNotebook(s,null);
  try{onSolved({nivel:'comunidad',codigo:code,dificultad:'comunidad',escenario:'',semilla:G.seed,t:s,pistas:S.hints,declaraciones:S.dd,fallos:S.wrong,mecanicas:''})}catch(e){}
  if(first)comPlayed(code,s,hh).catch(()=>{});
  const mine=COM&&COM.list.find(x=>x.code===code&&x.mio),vote=comSt().votes[code]||0;
  $('#mbox').innerHTML=`<h2>Caso cerrado</h2><p class="wcode"><button class="ccode" id="mCode" title="Copiar el código">${code}</button><span id="mCodeOk"></span></p><div style="width:130px;margin:12px auto">${polaroid(G.people[p],1)}</div>
  <p><b>${esc(G.people[p].name)}</b> estaba a solas con ${esc(G.victim)} en ${esc(roomTxt(G.room[G.pos[0]]))}. ${G.opts.relax?'Resuelto sin prisas':'Resuelto en '+fmt(s)}${hh?` con ${hh} pista${hh>1?'s':''}`:' sin pistas'}.${G.opts.reloj?` Contrarreloj: <b>${relojPts()} puntos</b> de 100.`:''}</p>${narrative()}
  ${mine?'':`<div class="comwin"><b>¿Qué te ha parecido «${esc(G.ctitle)}», de ${esc(G.cau)}?</b>${comStars(vote,'cwR')}<p class="note" id="cwRm">${vote?'Ya lo habías valorado; puedes cambiarlo.':'Valóralo de 1 a 5 estrellas.'}</p></div>`}
  <div class="tools"><button class="btn pri" id="mAgain">Más casos de la comunidad</button><button class="btn" id="mFav">${comFav(code)?'★ En favoritos':'☆ Añadir a favoritos'}</button><button class="btn" id="mMenu">Volver al inicio</button></div>`;
  $('#modal').classList.add('open');$('#mbox').scrollTop=0;comBindStars('cwR',code,'#cwRm');
  $('#mCode').onclick=()=>comCopy(code,'#mCodeOk');
  $('#mFav').onclick=()=>{const on=!comFav(code),b=$('#mFav');if(!on&&comGone(code)&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Quitar igualmente';b.insertAdjacentHTML('afterend',`<p class="note comgone" id="mGone">⚠ ${esc(COM_GONE_TXT)}</p>`);return}
    const g=$('#mGone');if(g)g.remove();delete b.dataset.sure;comKeep(code,G.ctitle,on);b.textContent=on?'★ En favoritos':'☆ Añadir a favoritos'};
  $('#mAgain').onclick=()=>{$('#modal').classList.remove('open');comHome()};$('#mMenu').onclick=()=>{$('#modal').classList.remove('open');start()}}
/* ---------- tutorial guiado ----------
   Un caso de práctica fijo (no usa el generador: no cambia ningún código ni el caso del día) que se juega como un caso del creador
   (edGame) con G.tut=true. Un recuadro va explicando cada paso y espera a que el jugador lo haga.
   TODOS los textos del tutorial están en TUT_TXT, juntos, para traducirlos. Las declaraciones las redacta el juego (txt), así que
   salen en el idioma del juego sin tocar nada aquí. */
const TUT_TXT=i18nPack('tut',{es:{ // de momento solo en español (entrega 2 de los idiomas)
  // el caso
  title:'Caso de práctica',
  place:'la casa de campo',
  story:'Este es un caso de práctica para aprender a jugar. Han encontrado muerto al señor Ferrer en la cocina de su casa de campo. Esa noche estaban en la casa Adela, Bruno, Celia y Duarte. Sitúa a cada uno en el plano a partir de sus declaraciones y descubre quién lo mató.',
  victim:'el señor Ferrer',
  people:[['Adela','ama de llaves'],['Bruno','chófer'],['Celia','sobrina'],['Duarte','notario']],
  rooms:[['el','salón','Salón'],['la','cocina','Cocina'],['la','biblioteca','Biblioteca']],
  badge:'Tutorial',
  // el recuadro de ayuda
  step:(k,n)=>`Tutorial · paso ${k} de ${n}`,
  next:'Siguiente ›',
  quit:'Salir',
  hide:'Ocultar',
  show:'Ver el paso',
  // cada paso: lo que se dice y, si hace falta, el aviso cuando algo no va bien
  steps:{
    hola:'Bienvenido al caso de práctica. Te guiaré paso a paso: aprenderás las reglas y todas las ayudas del plano. Aquí no hay reloj y no cuenta para tus estadísticas. Puedes salir cuando quieras.',
    plano:'Este es el plano de la casa: columnas de la <b>A</b> a la <b>E</b> y filas del <b>1</b> al <b>5</b>. Cada casilla se nombra por su columna y su fila: <b>A4</b> es la columna A, fila 4. Las paredes gruesas separan las habitaciones: el salón, la cocina y la biblioteca.',
    regla:'La regla de oro: <b>en cada fila y en cada columna hay exactamente una persona</b>, contando a la víctima. Y <b>el asesino es la única persona que estaba en la misma habitación que la víctima</b>.',
    muebles:'Algunos muebles se pueden pisar (sillas, sillones, alfombras, camas…) y los demás bloquean la casilla: ahí no pudo estar nadie. Abre «Muebles: cuáles se pueden pisar», debajo del plano, para ver los de este caso.',
    empezar:'Al abrir un caso, el reloj está parado y las declaraciones están ocultas: puedes leer la historia y estudiar el plano con calma. Cuando estés listo, pulsa «Empezar la investigación».',
    decl:'Debajo del plano están las personas y lo que declararon. Lo que dicen es verdad (salvo en los casos con mentiroso). La ficha de la víctima dice dónde apareció el cadáver: en <b>E2</b>, y ya está en el plano. Si alguien no tiene declaraciones, se averigua por descarte.',
    rcV:'En la fila 2 y en la columna E ya está la víctima, así que nadie más pudo estar ahí. Toca el cadáver (E2) y elige <b>«Descartar su fila y columna»</b>.',
    xs:'Cada <b>X</b> marca una casilla donde no hubo nadie. Además, se ha tachado el hecho del cadáver, porque ya lo has usado.',
    adela:'Adela dice que estaba en un sillón, y en la casa solo hay uno: el de <b>A4</b>. Toca la casilla A4, elige <b>«Colocar»</b> y después a Adela.',
    adelaMal:'Adela no está en el sillón. Tócala en el plano y quítala, o ponla en A4.',
    tachar:'Ya has usado lo que dijo Adela. <b>Toca su declaración</b> para tacharla: así llevas la cuenta de lo que te falta. Si la vuelves a tocar, se destacha.',
    rcA:'Ahora toca el peón de Adela y elige <b>«Descartar su fila y columna»</b>: pone las X de su fila y su columna y tacha sus declaraciones de una vez.',
    pista:'Si te atascas, pide ayuda: pulsa <b>«Pista»</b>. «Nueva declaración» hace que alguien recuerde algo más (siempre es verdad) y «Deducción del detective» señala a alguien mal colocado o una casilla vacía. En los casos normales, cada pista suma un minuto en el ranking.',
    asesino:'Mira la cocina, donde está el cadáver: el asesino tuvo que estar allí, a solas con la víctima. Los fogones y la nevera bloquean y E2 es de la víctima, así que solo queda la silla de <b>D1</b>. Adela estaba en el salón, Bruno también y Celia en la biblioteca: <b>solo pudo ser Duarte</b>. Colócalo en D1.',
    asesinoMal:'En D1 solo pudo estar Duarte: Adela y Bruno estaban en el salón y Celia en la biblioteca.',
    notas:'Celia estaba en la biblioteca. La fila 4 es de Adela y las columnas D y E ya están ocupadas, así que solo le quedan <b>C3</b> y <b>C5</b>. Cuando dudes, apunta notas: toca C3, elige <b>«Añadir nota»</b>, marca a Celia y pulsa «Listo». Haz lo mismo en C5.',
    x:'Bruno estaba en el salón y más al norte que Celia. Si Celia hubiera estado en C3 (fila 3), Bruno tendría que estar en la fila 1 o en la 2, y las dos están ocupadas. Así que en C3 no hubo nadie: tócala y elige <b>«Marcar como vacía»</b>.',
    celia:'Entonces Celia estaba en <b>C5</b>. Colócala ahí: la nota desaparece sola.',
    celiaMal:'Celia no puede estar ahí: solo le queda C5.',
    bruno:'Solo falta Bruno: en el salón, más al norte que Celia y en la única fila y la única columna que quedan libres. Colócalo tú.',
    brunoMal:'Ahí no: Bruno estaba en el salón, en una fila y una columna libres, y más al norte que Celia.',
    ocultar:'<b>«Ocultar marcas»</b> (encima del plano) enseña el mapa limpio, solo con los peones. Púlsalo y vuelve a pulsarlo para recuperar las X y las notas.',
    botones:'<b>«Deshacer»</b> revierte el último cambio y <b>«Limpiar»</b> vacía el plano (también se puede deshacer). En los planos grandes, <b>pellizca con dos dedos</b> para ampliar y arrastra para moverte. Las reglas completas están siempre en «Reglas», junto a las declaraciones.',
    comprobar:'Con todos colocados, pulsa <b>«Comprobar»</b>. Te dice cuántas piezas están mal, sin decir cuáles; si todo está bien, pasas a la acusación.',
    acusar:'Señala al asesino: la persona que estaba a solas con la víctima en la cocina. Si cerraste la ventana, pulsa «Comprobar» otra vez.'},
  // al terminar
  winTitle:'¡Caso resuelto!',
  win:(m,v)=>`<b>${m}</b> estaba a solas con ${v} en la cocina. Ya sabes jugar.`,
  more:'Algunas cosas más que conviene saber:',
  tips:['<b>Caso sin terminar:</b> si sales de un caso, se guarda y puedes continuarlo desde la portada.',
    '<b>Modo relajado:</b> en «Nuevo caso» puedes jugar sin cronómetro.',
    '<b>Código de expediente:</b> cada caso tiene uno (por ejemplo HOM-ME-1947-00014). Tócalo para copiarlo y compartirlo; con «Introducir código» se abre el mismo caso.',
    '<b>Cuaderno de detective:</b> guarda todos tus casos con su código. La estrella los marca como favoritos.',
    '<b>Caso del día:</b> el mismo para todos, con ranking.',
    '<b>Mecánicas especiales</b> (arma, mentiroso, testigo, pistas físicas…): se explican al empezar cada caso que las tenga.'],
  playEasy:'Jugar un caso fácil',
  home:'Volver al inicio',
  // portada, «Nuevo caso» y «Reglas»
  homeBtn:'¿Primera vez? Aprende a jugar ›',
  homeSub:'Tutorial guiado con un caso de práctica, en unos minutos',
  menuBtn:'Tutorial guiado ›',
  menuSub:'Aprende a jugar paso a paso con un caso de práctica',
  menuSec:'Aprender',
  rulesBtn:'▶ Jugar el tutorial guiado'}});

const TUT_K='murdoku-tutorial';
// el caso: 5×5, salón (0), cocina (1) y biblioteca (2). Solución: víctima E2, Adela A4, Bruno B3, Celia C5 y Duarte (el asesino) D1
function tutCase(){const T=TUT_TXT,o=Array(25).fill(null);
  Object.assign(o,{0:'piano',2:'estanteria',3:'silla',4:'fogon',6:'radio',8:'nevera',11:'alfombra',15:'sillon',17:'globo',19:'estanteria',20:'planta',23:'mesa'});
  const av=[{st:'short',skin:'#f5d3b8',hair:'#d8d4d0',shirt:'#2b2028'},{st:'bun',skin:'#e0a983',hair:'#55505c',shirt:'#e7a3ae'},{st:'beard',skin:'#c68a62',hair:'#2b2028',shirt:'#6a8fc7'},{st:'long',skin:'#f1c7a5',hair:'#c98f3b',shirt:'#9fc58a'},{st:'curly',skin:'#8d5a3b',hair:'#2b2028',shirt:'#f6d98b'}];
  return{id:'tutorial',v:1,title:T.title,story:T.story,place:T.place,N:5,out:false,bg:null,dress:'',mask:Array(25).fill(1),
    room:[0,0,0,1,1, 0,0,0,1,1, 0,0,2,2,2, 0,0,2,2,2, 0,0,2,2,2],
    rooms:[{th:'salon',n:T.rooms[0].slice()},{th:'cocina',n:T.rooms[1].slice()},{th:'biblioteca',n:T.rooms[2].slice()}],
    obj:o,vic:{name:T.victim,g:'m',av:av[0]},ppl:T.people.map(([n,j],k)=>({name:n,g:k%2?'m':'f',job:j,av:av[k+1]})),
    pos:[9,15,11,22,3],
    clues:[{t:'given',p:0,cell:9},{t:'on',p:1,o:'sillon',neg:false},{t:'room',p:2,R:0,neg:false},{t:'north',p:2,q:3,neg:false},{t:'room',p:3,R:2,neg:false}],
    reserve:[{t:'room',p:4,R:2,neg:true}],seed:1}}

// los pasos: hl = qué se resalta, cells = casillas que se resaltan, done = ya está hecho (pasa solo), bad = aviso si algo no cuadra
const TUT_STEPS=[
  {k:'hola'},
  {k:'plano',hl:['#board']},
  {k:'regla',hl:['#board']},
  {k:'muebles',hl:['.rules.leg>summary'],done:()=>{const d=$('.rules.leg');return!!(d&&d.open)}},
  {k:'empezar',hl:['#bPlay'],done:()=>!S.paused},
  {k:'decl',hl:['#people .pc[data-p="0"]']},
  {k:'rcV',cells:[9],done:()=>[5,7,14,24].every(i=>S.marks.has(i))},
  {k:'xs',cells:[5,7,14,24]},
  {k:'adela',hl:['#people .pc[data-p="1"]'],cells:[15],done:()=>S.place[1]===15,bad:()=>S.place[1]>=0&&S.place[1]!==15?'adelaMal':''},
  {k:'tachar',hl:['#people li[data-ci="1"]'],done:()=>S.struck.has(G.clues[1])},
  {k:'rcA',cells:[15],done:()=>[10,16,18].every(i=>S.marks.has(i)||S.place.includes(i))},
  {k:'pista',hl:['#bHint'],done:()=>S.hints+S.dd>0},
  {k:'asesino',cells:[3],done:()=>S.place[4]===3,bad:()=>{const w=S.place.indexOf(3);return w>0&&w!==4?'asesinoMal':''}},
  {k:'notas',cells:[12,22],done:()=>S.place[3]===22||[12,22].every(i=>(S.notes.get(i)||[]).includes(3))},
  {k:'x',cells:[12],done:()=>S.place[3]===22||S.marks.has(12)},
  {k:'celia',cells:[22],done:()=>S.place[3]===22,bad:()=>S.place[3]>=0&&S.place[3]!==22?'celiaMal':''},
  {k:'bruno',done:()=>S.place[2]===11,bad:()=>S.place[2]>=0&&S.place[2]!==11?'brunoMal':''},
  {k:'ocultar',hl:['#bClean'],done:()=>TUT.saw&&!S.clean},
  {k:'botones',hl:['#bUndo','#bReset']},
  {k:'comprobar',hl:['#bCheck'],done:()=>!!$('#modal.open #mbox .acc')||S.done},
  {k:'acusar',hl:['#bCheck']}];
let TUT=null; // {i: paso actual, saw: ha visto el plano sin marcas, min: recuadro plegado}

function tutStart(){closeSheet();tutEnd();
  const c=tutCase(),g=edGame(c);g.tut=true;g.test=false;g.opts={relax:true};g.theme=window.MTHEME;g.forceTheme=null;g.code='';
  G=g;S={place:Array(G.N).fill(-1),marks:new Set(),notes:new Map(),struck:new Set(),hist:[],cell:-1,hints:0,dd:0,wrong:0,t0:Date.now(),done:false,flag:-1,dead:[],paused:true};
  S.place[0]=G.pos[0];layout();clearInterval(window.__mt);window.__mt=setInterval(tick,1000);scrollTo(0,0);
  const d=document.createElement('div');d.id='tut';d.className='tut';d.setAttribute('role','status');d.setAttribute('aria-live','polite');document.body.append(d);
  d.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const a=b.dataset.t;
    if(a==='next')tutGo(TUT.i+1);else if(a==='quit')tutQuit();else if(a==='min'){TUT.min=!TUT.min;tutShow()}};
  TUT={i:-1,saw:false,min:false,timer:setInterval(tutTick,250)};tutGo(0)}
function tutGo(i){if(!TUT)return;TUT.i=i;TUT.min=false;const st=TUT_STEPS[i];if(!st)return;
  if(st.done&&st.done()){tutGo(i+1);return}
  tutShow();setTimeout(()=>tutScroll(st),60)}
function tutShow(){const d=$('#tut');if(!d||!TUT)return;const st=TUT_STEPS[TUT.i],T=TUT_TXT,b=st.bad?st.bad():'';
  d.classList.toggle('min',TUT.min);
  d.innerHTML=`<div class="tuth"><small>${T.step(TUT.i+1,TUT_STEPS.length)}</small><button class="btn sm" data-t="min">${TUT.min?T.show:T.hide}</button><button class="btn sm" data-t="quit">${T.quit}</button></div>`+
    (TUT.min?'':`<p>${T.steps[st.k]}</p>${b?`<p class="tutw">${T.steps[b]}</p>`:''}${st.done?'':`<div class="tutb"><button class="btn pri sm" data-t="next">${T.next}</button></div>`}`);
  TUT.bad=b;
  // resaltado: una regla de estilo que sobrevive a los redibujos del plano
  let css=$('#tutcss');if(!css){css=document.createElement('style');css.id='tutcss';document.head.append(css)}
  css.textContent=(st.hl||[]).map(s=>s+'{outline:3px solid #f0a500!important;outline-offset:3px;border-radius:8px;animation:tutp 1.1s ease-in-out infinite alternate}').join('')+
    (st.cells||[]).map(i=>`#board rect[data-i="${i}"]{fill:rgba(255,190,0,.38)!important;stroke:#f0a500;stroke-width:5;animation:tutc 1.1s ease-in-out infinite alternate}`).join('');
  tutPlace()}
// el recuadro va abajo; con el menú de una casilla abierto, arriba; con una ventana abierta, se esconde
function tutPlace(){const d=$('#tut');if(!d)return;const pop=$('#pop.open'),mod=$('#modal.open');
  d.classList.toggle('top',!!pop);d.hidden=!!mod;document.body.style.paddingBottom=!pop&&!mod?d.offsetHeight+16+'px':''}
function tutScroll(st){const el=st.cells?document.querySelector(`#board rect[data-i="${st.cells[0]}"]`):st.hl?document.querySelector(st.hl[0]):null;if(!el)return;
  const r=el.getBoundingClientRect(),d=$('#tut'),av=innerHeight-(d&&!d.hidden?d.offsetHeight+16:0);
  if(r.top>=8&&r.bottom<=av-8)return;scrollTo({top:Math.max(0,scrollY+r.top-Math.max(8,(av-r.height)*.4)),behavior:'smooth'})}
function tutTick(){if(!TUT)return;if(!G||!G.tut||!S){tutEnd();return}
  const st=TUT_STEPS[TUT.i];if(S.clean)TUT.saw=true;
  if(st&&st.done&&st.done()){tutGo(TUT.i+1);return}
  if(st&&st.bad&&st.bad()!==TUT.bad)tutShow();else tutPlace()}
function tutEnd(){if(TUT)clearInterval(TUT.timer);TUT=null;const d=$('#tut');if(d)d.remove();const c=$('#tutcss');if(c)c.remove();document.body.style.paddingBottom=''}
function tutQuit(){tutEnd();clearInterval(window.__mt);S=null;G=null;start();scrollTo(0,0)}
function tutWin(p){tutEnd();store.set(TUT_K,1);const T=TUT_TXT;
  $('#mbox').innerHTML=`<h2>${T.winTitle}</h2><div style="width:130px;margin:12px auto">${polaroid(G.people[p],1)}</div><p>${T.win(esc(G.people[p].name),esc(G.victim))}</p>
  <p>${T.more}</p><ul class="tutl">${T.tips.map(t=>`<li>${t}</li>`).join('')}</ul>
  <div class="tools"><button class="btn pri" id="mAgain">${T.playEasy}</button><button class="btn" id="mMenu">${T.home}</button></div>`;
  $('#modal').classList.add('open');$('#mbox').scrollTop=0;
  $('#mAgain').onclick=()=>{$('#modal').classList.remove('open');clearInterval(window.__mt);guardNew(()=>newGame('facil',undefined,{relax:mods().relax}))};
  $('#mMenu').onclick=()=>{$('#modal').classList.remove('open');clearInterval(window.__mt);S=null;G=null;start();scrollTo(0,0)}}
/* ---------- fallos y sugerencias (Opciones › Fallos y sugerencias) ----------
   El jugador escribe un texto corto y se envía con su id, su nombre de detective, el tipo, la fecha y algunos datos
   del dispositivo (estilo, idioma y navegador) para poder reproducir los fallos.
   - claude.ai: un documento por jugador, reportes/<id> = {n:nombre, r:[{tp,m,at,st,lg,nav}]} (los 30 últimos).
     Reglas (declararlas ANTES de publicar): {path:"reportes",read:"admin",write:"self"},{path:"reportes/{self}",read:"view",write:"interact"}:
     cada uno escribe el suyo y solo el dueño del juego los lee todos (Comunidad › Moderación › Fallos y sugerencias).
   - GitHub: la versión de GitHub sustituye la línea «let repSend=» (gh/solo_github.js) por la acción «reporte» del Apps Script v5,
     que los guarda en la pestaña «reportes» de la hoja.
   TODOS los textos están en REP_TXT (paquete 'rep' de i18n.js), en los cuatro idiomas. Lo que falte en uno sale en español. */
const REP_TXT=i18nPack('rep',{
es:{
  optBtn:'Fallos y sugerencias',
  optSub:'Cuéntanos qué falla o qué echas en falta',
  title:'Fallos y sugerencias',
  intro:'¿Algo no funciona como debería o se te ocurre una mejora? Escríbelo aquí y le llegará al creador del juego.',
  kinds:[['fallo','🐞 Un fallo'],['idea','💡 Una sugerencia'],['otro','✉️ Otra cosa']],
  place:{fallo:'Qué pasó, dónde estabas y qué esperabas que pasara. Por ejemplo: «En el caso del día, al tocar una casilla…»',idea:'Qué te gustaría que tuviera el juego o qué cambiarías.',otro:'Lo que quieras contar.'},
  count:(n,m)=>`${n} / ${m}`,
  who:n=>`Se envía con tu nombre de detective (${n?`«${n}»`:'todavía no has elegido uno: saldrás como «Detective»'}), un identificador anónimo de este dispositivo, el estilo, el idioma y el navegador que usas, para poder reproducir los fallos.`,
  send:'Enviar',
  sending:'Enviando…',
  short:'Escribe un poco más, por favor.',
  wait:'Acabas de enviar uno. Espera unos segundos antes de mandar otro.',
  thanks:'¡Gracias! Lo hemos recibido.',
  thanksSub:'Cada mensaje se lee. Si quieres contar algo más, puedes enviar otro.',
  another:'Escribir otro',
  close:'Volver a Opciones',
  err:{nodb:'No hay conexión con el servidor. Inténtalo más tarde: tu texto se queda guardado aquí.',noid:'Con esta cuenta no se pueden enviar mensajes.',nowrite:'Tu cuenta no puede enviar mensajes a este juego.',blocked:'Este dispositivo no puede enviar mensajes.',muchos:'Has enviado muchos mensajes hoy. Inténtalo mañana: tu texto se queda guardado aquí.',error:'No se ha podido enviar. Inténtalo más tarde: tu texto se queda guardado aquí.'},
  // lista para el creador del juego (solo claude.ai, desde Moderación)
  listBtn:'Fallos y sugerencias recibidos ›',
  listTitle:'Fallos y sugerencias',
  listBack:'‹ Moderación',
  anon:'Detective',
  listEmpty:'Todavía no ha llegado ninguno.',
  listErr:'No se han podido leer. Solo el creador del juego puede verlos.',
  loading:'Cargando…',
  kindName:{fallo:'Fallo',idea:'Sugerencia',otro:'Otra cosa'},
  date:t=>new Date(t).toLocaleString(langLoc(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
},
en:{
  optBtn:'Bugs and suggestions',
  optSub:'Tell us what’s broken or what you miss',
  title:'Bugs and suggestions',
  intro:'Is something not working as it should, or do you have an idea for an improvement? Write it here and it will reach the game’s creator.',
  kinds:[['fallo','🐞 A bug'],['idea','💡 A suggestion'],['otro','✉️ Something else']],
  place:{fallo:'What happened, where you were and what you expected to happen. For example: “In the daily case, when I tap a square…”',idea:'What you’d like the game to have or what you would change.',otro:'Whatever you want to tell us.'},
  who:n=>`It’s sent with your detective name (${n?`“${n}”`:'you haven’t chosen one yet: you’ll appear as “Detective”'}), an anonymous identifier for this device, and the style, language and browser you use, so that bugs can be reproduced.`,
  send:'Send',
  sending:'Sending…',
  short:'Please write a little more.',
  wait:'You’ve just sent one. Wait a few seconds before sending another.',
  thanks:'Thank you! We’ve received it.',
  thanksSub:'Every message gets read. If you want to tell us more, you can send another.',
  another:'Write another',
  close:'Back to Options',
  err:{nodb:'No connection to the server. Try again later: your text stays saved here.',noid:'This account can’t send messages.',nowrite:'Your account can’t send messages to this game.',blocked:'This device can’t send messages.',muchos:'You’ve sent a lot of messages today. Try again tomorrow: your text stays saved here.',error:'It couldn’t be sent. Try again later: your text stays saved here.'},
  listBtn:'Bugs and suggestions received ›',
  listTitle:'Bugs and suggestions',
  listBack:'‹ Moderation',
  listEmpty:'None have arrived yet.',
  listErr:'They couldn’t be read. Only the game’s creator can see them.',
  loading:'Loading…',
  kindName:{fallo:'Bug',idea:'Suggestion',otro:'Something else'}
},
pt:{
  optBtn:'Erros e sugestões',
  optSub:'Conte para nós o que não funciona ou o que está faltando',
  title:'Erros e sugestões',
  intro:'Alguma coisa não funciona como deveria ou você tem uma ideia para melhorar? Escreva aqui e a mensagem vai chegar ao criador do jogo.',
  kinds:[['fallo','🐞 Um erro'],['idea','💡 Uma sugestão'],['otro','✉️ Outra coisa']],
  place:{fallo:'O que aconteceu, onde você estava e o que esperava que acontecesse. Por exemplo: “No caso do dia, ao tocar em uma casa…”',idea:'O que você gostaria que o jogo tivesse ou o que mudaria.',otro:'O que você quiser contar.'},
  who:n=>`É enviado com o seu nome de detetive (${n?`“${n}”`:'você ainda não escolheu um: vai aparecer como “Detective”'}), um identificador anônimo deste dispositivo, o estilo, o idioma e o navegador que você usa, para que seja possível reproduzir os erros.`,
  send:'Enviar',
  sending:'Enviando…',
  short:'Escreva um pouco mais, por favor.',
  wait:'Você acabou de enviar uma. Espere alguns segundos antes de mandar outra.',
  thanks:'Obrigado! Recebemos sua mensagem.',
  thanksSub:'Todas as mensagens são lidas. Se quiser contar mais alguma coisa, pode enviar outra.',
  another:'Escrever outra',
  close:'Voltar para Opções',
  err:{nodb:'Sem conexão com o servidor. Tente mais tarde: seu texto fica salvo aqui.',noid:'Com esta conta não é possível enviar mensagens.',nowrite:'Sua conta não pode enviar mensagens para este jogo.',blocked:'Este dispositivo não pode enviar mensagens.',muchos:'Você enviou muitas mensagens hoje. Tente amanhã: seu texto fica salvo aqui.',error:'Não foi possível enviar. Tente mais tarde: seu texto fica salvo aqui.'},
  listBtn:'Erros e sugestões recebidos ›',
  listTitle:'Erros e sugestões',
  listBack:'‹ Moderação',
  listEmpty:'Ainda não chegou nenhum.',
  listErr:'Não foi possível carregar. Só o criador do jogo pode ver.',
  loading:'Carregando…',
  kindName:{fallo:'Erro',idea:'Sugestão',otro:'Outra coisa'}
},
it:{
  optBtn:'Errori e suggerimenti',
  optSub:'Raccontaci cosa non va o cosa ti manca',
  title:'Errori e suggerimenti',
  intro:'Qualcosa non funziona come dovrebbe o ti viene in mente un miglioramento? Scrivilo qui e arriverà al creatore del gioco.',
  kinds:[['fallo','🐞 Un errore'],['idea','💡 Un suggerimento'],['otro','✉️ Altro']],
  place:{fallo:'Cosa è successo, dove ti trovavi e cosa ti aspettavi. Per esempio: «Nel caso del giorno, toccando una casella…»',idea:'Cosa ti piacerebbe che avesse il gioco o cosa cambieresti.',otro:'Quello che vuoi raccontare.'},
  who:n=>`Viene inviato con il tuo nome da detective (${n?`«${n}»`:'non ne hai ancora scelto uno: comparirai come «Detective»'}), un identificativo anonimo di questo dispositivo, lo stile, la lingua e il browser che usi, per poter riprodurre gli errori.`,
  send:'Invia',
  sending:'Invio in corso…',
  short:'Scrivi ancora un po’, per favore.',
  wait:'Ne hai appena inviato uno. Aspetta qualche secondo prima di mandarne un altro.',
  thanks:'Grazie! Lo abbiamo ricevuto.',
  thanksSub:'Ogni messaggio viene letto. Se vuoi raccontare altro, puoi inviarne un altro.',
  another:'Scrivine un altro',
  close:'Torna alle Opzioni',
  err:{nodb:'Nessuna connessione al server. Riprova più tardi: il tuo testo resta salvato qui.',noid:'Con questo account non si possono inviare messaggi.',nowrite:'Il tuo account non può inviare messaggi a questo gioco.',blocked:'Questo dispositivo non può inviare messaggi.',muchos:'Oggi hai inviato molti messaggi. Riprova domani: il tuo testo resta salvato qui.',error:'Impossibile inviare. Riprova più tardi: il tuo testo resta salvato qui.'},
  listBtn:'Errori e suggerimenti ricevuti ›',
  listTitle:'Errori e suggerimenti',
  listBack:'‹ Moderazione',
  listEmpty:'Non ne è ancora arrivato nessuno.',
  listErr:'Impossibile leggerli. Solo il creatore del gioco può vederli.',
  loading:'Caricamento…',
  kindName:{fallo:'Errore',idea:'Suggerimento',otro:'Altro'}
}});
const REP_K='murdoku-reporte',REP_MAX=1000;
// datos que acompañan al mensaje
const repInfo=()=>({st:store.get(THEME_K,'clasico'),lg:langNow(),nav:String(navigator.userAgent||'').slice(0,160)});
let repSend=async r=>{const d={tipo:r.tipo,msg:r.msg,estilo:r.st,idioma:r.lg,nav:r.nav};if(!/^https:/.test(SHEETS_URL))return{ok:false,why:'nodb'};const why=e=>{const m=String(e&&e.message||'');return m==='demasiadas'?'muchos':m==='clave'||m==='bloqueado'?'blocked':'error'};try{await rkApi('reporte',d);return{ok:true}}catch(e){if(String(e&&e.message)!=='accion')return{ok:false,why:why(e)};try{await nube.log('reportes',d);return{ok:true}}catch(e2){return{ok:false,why:why(e2)}}}};
async function repSendDb(r){const env=await rkEnv();if(!env.db)return{ok:false,why:'nodb'};if(!env.uid)return{ok:false,why:'noid'};
  try{const ref=env.db.doc('reportes/'+env.uid);const cur=await withTimeout(ref.get());const old=(cur.exists&&Array.isArray(cur.data().r)&&cur.data().r)||[];
    await withTimeout(ref.set({n:r.nombre,r:old.concat([{tp:r.tipo,m:r.msg,at:Date.now(),st:r.st,lg:r.lg,nav:r.nav}]).slice(-30)}));return{ok:true}}
  catch(e){rkLast='reporte: '+(e&&(e.code+' '+(e.message||''))||e);return{ok:false,why:e&&(e.code==='invalid_argument'||e.code==='permission_denied')?'nowrite':'error'}}}
function repSheet(back){const d=store.get(REP_K,{tp:'fallo',m:''});d.tp=REP_TXT.place[d.tp]?d.tp:'fallo';const T=REP_TXT;
  sheet(T.title,`<p>${T.intro}</p><div class="edchips rpk" role="radiogroup">${T.kinds.map(([k,n])=>`<button class="edchip${d.tp===k?' on':''}" data-rk="${k}" role="radio" aria-checked="${d.tp===k}"><b>${n}</b></button>`).join('')}</div>
    <textarea id="rpM" class="edin ta" rows="6" maxlength="${REP_MAX}" placeholder="${esc(T.place[d.tp])}">${esc(d.m||'')}</textarea><p class="note rpc" id="rpC"></p>
    <p class="note">${esc(T.who(detName()))}</p><p class="cerr" id="rpE" role="alert"></p>
    <div class="tools"><button class="btn pri big" id="rpS">${T.send}</button></div>`,back);
  const ta=$('#rpM'),save=()=>store.set(REP_K,d),cnt=()=>{$('#rpC').textContent=T.count(ta.value.length,REP_MAX)};cnt();
  ta.oninput=()=>{d.m=ta.value;save();cnt();$('#rpE').textContent=''};
  $('#mbox').querySelector('.rpk').onclick=e=>{const b=e.target.closest('[data-rk]');if(!b)return;d.tp=b.dataset.rk;save();
    $('#mbox').querySelectorAll('[data-rk]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});ta.placeholder=T.place[d.tp]};
  $('#rpS').onclick=async()=>{const msg=ta.value.trim(),bt=$('#rpS');if(msg.length<3){$('#rpE').textContent=T.short;return}
    if(Date.now()-(window.__repAt||0)<20000){$('#rpE').textContent=T.wait;return}
    bt.disabled=true;bt.textContent=T.sending;$('#rpE').textContent='';
    let r;try{r=await repSend({tipo:d.tp,msg:msg.slice(0,REP_MAX),nombre:detName().slice(0,24),...repInfo()})}catch(e){r={ok:false,why:e&&e.why||'error'}}
    if(!$('#rpS'))return; // se cerró la ventana mientras tanto
    if(!r.ok){bt.disabled=false;bt.textContent=T.send;$('#rpE').textContent=T.err[r.why]||T.err.error;return}
    window.__repAt=Date.now();store.set(REP_K,{tp:d.tp,m:''});
    const box=$('#mbox');[...box.children].slice(1).forEach(x=>x.remove());
    box.insertAdjacentHTML('beforeend',`<div class="rpok" role="status"><b>${T.thanks}</b><p>${T.thanksSub}</p></div><div class="tools"><button class="btn pri" id="rpN">${T.another}</button>${back?`<button class="btn" data-back>${T.close}</button>`:''}</div>`);
    $('#rpN').onclick=()=>{sheetStack.pop();go('report')}}}
// lista de lo recibido (claude.ai, para el dueño del juego)
async function repList(){const T=REP_TXT;sheet(T.listTitle,`<p class="loading">${T.loading}</p><div class="tools"><button class="btn" id="rpB">${T.listBack}</button></div>`);$('#rpB').onclick=comModSheet;
  let rows=[];try{const env=await rkEnv();if(!env.db)throw 0;const s=await withTimeout(env.db.collection('reportes').limit(1000).get());
    s.docs.filter(x=>x.exists).forEach(x=>{const v=x.data()||{};(Array.isArray(v.r)?v.r:[]).forEach(e=>rows.push({...e,id:x.id,n:v.n}))})}
  catch(e){if($('#mbox .loading'))$('#mbox .loading').outerHTML=`<p class="cerr">${T.listErr}</p>`;return}
  rows.sort((a,b)=>(b.at||0)-(a.at||0));const box=$('#mbox .loading');if(!box)return;
  box.outerHTML=rows.length?`<div class="rplist">${rows.map(e=>`<div class="rpit"><div class="rph"><b>${esc(T.kindName[e.tp]||T.kindName.otro)}</b> · ${esc(e.n||T.anon)} · <span>${esc(T.date(e.at||0))}</span></div><p>${esc(String(e.m||''))}</p><small>${esc([e.st,e.lg,e.id].filter(Boolean).join(' · '))}<br>${esc(e.nav||'')}</small></div>`).join('')}</div>`:`<p class="note">${T.listEmpty}</p>`}

start();
}

/* coloca los cuadros de diálogo donde está mirando el jugador (en escritorio el marco puede ser más alto que la pantalla) */
{let lastY=null;document.addEventListener('pointerdown',e=>{lastY=e.pageY},true);document.addEventListener('keydown',()=>{lastY=null},true);
 const tallF=vh=>vh>Math.max(screen.availHeight||0,900)+40;const m=document.getElementById('modal');let wasOpen=false;const unAnch=()=>{m.classList.remove('anch');m.style.height='';const bx=m.querySelector('.mbox');if(bx)bx.style.marginTop=''};
 new MutationObserver(()=>{const op=m.classList.contains('open');if(op===wasOpen)return;wasOpen=op;if(!op){unAnch();return}
   const vh=innerHeight,docH=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);
   if(docH<=vh*1.05&&vh<=Math.max(screen.availHeight||0,900)+40){unAnch();return}
   const box=m.querySelector('.mbox');if(!m.classList.contains('anch'))m.classList.add('anch');m.style.height=docH+'px';
   // marco más alto que la pantalla (escritorio): junto al toque; si no (móvil), centrado en lo que se ve
   const bh=box.offsetHeight,anchor=tallF(vh)&&lastY!=null?lastY:scrollY+vh/2;
   const top=Math.max(12,Math.min(docH-bh-12,anchor-bh/2));box.style.marginTop=top+'px';
   requestAnimationFrame(()=>box.scrollIntoView({block:'nearest'}))}).observe(m,{attributes:true,attributeFilter:['class']});
 new MutationObserver(()=>{if(m.classList.contains('anch')){const box=m.querySelector('.mbox');const docH=parseFloat(m.style.height)||0,bh=box.offsetHeight,vh=innerHeight;let t=parseFloat(box.style.marginTop)||0;
   if(!tallF(vh))t=Math.max(12,Math.min(docH-bh-12,scrollY+vh/2-bh/2));else if(t+bh>docH-12)t=Math.max(12,docH-bh-12);box.style.marginTop=t+'px'}}).observe(document.getElementById('mbox'),{childList:true});
}

if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
