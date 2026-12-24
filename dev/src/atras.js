/* ---------- botón «atrás» de Android (y del navegador) ----------
   Va dentro del bloque de ui.js, el último. Cada paso atrás posible tiene su propia entrada en el historial, así que
   «atrás» vuelve a la pantalla anterior y solo sale del juego desde la portada sin nada abierto.
   Las pantallas no tienen que avisar: se mira qué hay a la vista (atScreen, atDepth) después de cada cambio.
   Chrome se salta las entradas añadidas sin que el jugador haya tocado nada desde el último «atrás»; por eso no se
   repone una entrada al volver (dos «atrás» seguidos saldrían del juego), sino que se ponen todas al ir entrando. */
let atPath=[];      // pantallas abiertas desde la portada: {s: nombre, from: ventanas del menú por las que se llegó}
let atSheet=[];     // ventanas del menú que se acaban de cerrar (lo apunta closeSheet)
let atN=0;          // entrada del historial en la que estamos (0 = la portada)
let atTap=false;    // ¿ha tocado algo desde el último movimiento del historial?
let atBusy=0;       // temporizador mientras el historial retrocede por orden nuestra
let atWait=false;   // «atrás» pulsado mientras se preparaba un caso
const AT_LEAF=['game','pz','comx'],AT_VIEW=['stats','creador','comunidad','book']; // pantallas a las que no se vuelve; vistas de go() que son pantallas
// cómo volver a abrir cada pantalla
const AT_OPEN={stats:()=>statsScreen(),book:()=>notebookScreen(),rank:()=>rankingScreen('day'),com:()=>comHome(),cre:()=>creadorHome(),pzhome:()=>pzHome(),ed:()=>ED?edScreen():creadorHome()};
const atScreen=()=>{const h=s=>$('#app '+s);return h('.hmenu')?'home':h('#bNew')?'game':h('#edExit')?'ed':h('#edHome')?'cre':h('#pzX')?'pz':h('#pzBack')?'pzhome':h('#cmBack')?'com':h('#coHome')||h('#coBook')?'comx':h('#nbw')?'book':h('#rkBody')?'rank':h('#bBack')?'stats':'load'};
const atTrunk=()=>{const L=atPath.slice();while(L.length&&AT_LEAF.includes(L[L.length-1].s))L.pop();return L};
function atSettle(){const s=atScreen();
  if(s==='home')atPath=[];
  else if(s!=='load'&&!(atPath.length&&atPath[atPath.length-1].s===s)){const L=atTrunk(),k=L.findIndex(x=>x.s===s);
    if(k>=0)atPath=L.slice(0,k+1);
    else{const f=L.length||AT_LEAF.includes(s)?[]:atSheet.slice();if(f.length&&AT_VIEW.includes(f[f.length-1][0]))f.pop();atPath=L.concat([{s,from:f}])}}
  atSheet=[];
  if(atWait&&s!=='load'){atWait=false;atBack();atSettle()}}
// cuántas veces se puede ir atrás desde lo que hay a la vista
function atDepth(){const s=atScreen(),L=s==='load'?atTrunk().concat([{from:[]}]):atPath,m=$('#modal');
  return L.reduce((a,x)=>a+1+x.from.length,0)+(m.classList.contains('open')?m.classList.contains('sheet')?Math.max(1,sheetStack.length):1:0)+($('#pop').classList.contains('open')?$('#pop .pb')?2:1:0)}
// un paso atrás: lo mismo que el botón de volver, cerrar o cancelar que se ve; si no, a la pantalla de la que se venía
function atBack(){const m=$('#modal'),hit=q=>{const b=$(q);if(b)b.click();return!!b};
  if($('#pop').classList.contains('open')){hit('#pop .pb')||closePop();return}
  if(m.classList.contains('open')){hit('#mbox #cNo')||hit('#mbox [data-back]')||hit('#mbox [data-close]')||['hC','mClose','aeC','avC','rX','colX','cpX','eBack'].some(k=>hit('#mbox #'+k))||m.click();return}
  const s=atScreen();if(s==='home')return;if(s==='load'){atWait=true;return}
  const x=atPath[atPath.length-1],L=atTrunk(),prev=AT_LEAF.includes(s)?L[L.length-1]:L[L.length-2];
  if(hit('#app #coBook'))return; // el caso borrado de favoritos vuelve solo al cuaderno
  hit('#app :is(#bNew,#edExit,#edHome,#pzX,#pzBack,#cmBack,#coHome,#bBack)');
  if(m.classList.contains('open'))return; // pregunta antes de salir (piezas sin guardar)
  if(prev){if(atScreen()!==prev.s)AT_OPEN[prev.s]()}
  else if(x&&x.from.length&&atScreen()==='home'){sheetStack=x.from.slice();const[v,a]=sheetStack[sheetStack.length-1];go(v,a,false)}}
// pone o quita entradas del historial para que haya tantas como pasos atrás
function atSync(){if(atBusy)return;const d=atDepth();
  try{if(d>atN){if(atTap)while(atN<d)history.pushState({mk:++atN},'')}
    else if(d<atN){atBusy=setTimeout(()=>{atBusy=0;atN=atHere()},800);history.go(d-atN)}}catch(e){}}
const atHere=()=>{const s=history.state;return s&&s.mk>0?s.mk:0};
addEventListener('popstate',()=>{const n=atHere(),k=atN-n;atN=n;atTap=false;
  if(atBusy){clearTimeout(atBusy);atBusy=0}
  else for(let i=0;i<k;i++){atBack();atSettle()}
  atSync()});
{const seen=()=>{atSettle();atSync()},ob=new MutationObserver(seen);
 ob.observe($('#app'),{childList:true});ob.observe($('#mbox'),{childList:true});
 for(const q of['#modal','#pop'])ob.observe($(q),{attributes:true,attributeFilter:['class'],childList:q==='#pop'});
 for(const ev of['pointerup','keydown','click'])addEventListener(ev,e=>{if(e.isTrusted)atTap=true;setTimeout(seen,0)},true);
 try{history.scrollRestoration='manual'}catch(e){}atN=atHere()}
