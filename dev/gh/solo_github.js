// Murdoku · partes que solo lleva la versión de GitHub (index.html).
// build_gh.py lee este fichero por secciones: cada una empieza con una línea «//@@ nombre: …»
// y llega hasta la siguiente. Se colocan en ui.js buscando el código (nombres de variables
// y funciones), nunca textos que se puedan traducir.
//@@ servidor: sustituye a la función rkEnv de ui.js (ranking de Claude) por el ranking y la nube de la hoja de Google. __SHEETS_URL__ se rellena con U de build_gh.py
/* === RANKING EN GOOGLE SHEETS ===
   Pega aquí la URL de tu aplicación web de Apps Script (termina en /exec). */
const SHEETS_URL='__SHEETS_URL__';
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
//@@ why: sustituye a la llamada entera «const WHY=i18nPack('why',{…});» de ui.js (avisos del ranking y frase tras guardar sin nombre), en todos los idiomas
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
//@@ cloudFavs: sustituye a la línea «let cloudFavs=» de ui.js: favoritos en la hoja
let cloudFavs={save:list=>nube.put('favoritos',{favs:list},{doc:rkIds().id,public:false}),load:()=>nube.get('favoritos',rkIds().id).then(d=>(d&&d.data&&d.data.favs)||[]),code:()=>{const{id,key}=rkIds();return(id+key).match(/.{1,6}/g).join('-')},restore:c=>{const h=String(c||'').toLowerCase().replace(/[^0-9a-f]/g,'');if(h.length!==72)return false;store.set('murdoku-player',h.slice(0,24));store.set('murdoku-key',h.slice(24));return true}};
//@@ onSolved: sustituye a la línea «let onSolved=» de ui.js: guarda cada partida en la hoja
let onSolved=e=>{if(!/^https:/.test(SHEETS_URL))return;const go=()=>nube.log('partidas',{...e,nombre:detName()||'Detective'}).catch(()=>{});go()};
//@@ homeExtras: sustituye a la línea «let homeExtras=» de ui.js: botón de instalar la app
let homeExtras=()=>{const app=document.getElementById('app');if(!app||matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
  app.insertAdjacentHTML('beforeend',`<div class="instrow"><button class="hm" id="bInstall"><b>Instalar Murdoku</b><span>Como una app en tu pantalla de inicio, con su icono y sin barra del navegador</span></button></div>`);
  document.getElementById('bInstall').onclick=async()=>{const ev=window.__instEv;
    if(ev){ev.prompt();try{const r=await ev.userChoice;if(r.outcome==='accepted'){window.__instEv=null;const b=document.getElementById('bInstall');if(b)b.closest('.instrow').remove()}}catch(e){}return}
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    sheetStack=[];sheet('Instalar Murdoku',`<div class="story">${ios?'<p>En iPhone o iPad, abre esta página en <b>Safari</b>, pulsa el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba) y elige <b>Añadir a pantalla de inicio</b>.</p>':'<p>Tu navegador no ha ofrecido la instalación automática. Abre el menú del navegador (los tres puntos) y elige <b>Instalar app</b> o <b>Añadir a pantalla de inicio</b>.</p><p>En Brave y Chrome para Android funciona así; en el ordenador, busca el icono de instalar a la derecha de la barra de direcciones.</p>'}</div>`)}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__instEv=e});
addEventListener('appinstalled',()=>{window.__instEv=null;const b=document.getElementById('bInstall');if(b)b.closest('.instrow').remove()});
//@@ repSend: sustituye a la línea «let repSend=» de reportes.js: fallos y sugerencias a la pestaña «reportes» de la hoja (Apps Script v5; con la v4 van a «e_reportes»)
let repSend=async r=>{const d={tipo:r.tipo,msg:r.msg,estilo:r.st,idioma:r.lg,nav:r.nav};if(!/^https:/.test(SHEETS_URL))return{ok:false,why:'nodb'};const why=e=>{const m=String(e&&e.message||'');return m==='demasiadas'?'muchos':m==='clave'||m==='bloqueado'?'blocked':'error'};try{await rkApi('reporte',d);return{ok:true}}catch(e){if(String(e&&e.message)!=='accion')return{ok:false,why:why(e)};try{await nube.log('reportes',d);return{ok:true}}catch(e2){return{ok:false,why:why(e2)}}}};
//@@ sw: se añade al final de ui.js: registro del service worker
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
//@@ cabecera: HTML que sustituye al <title> de la cabecera de dev/murdoku.html
<title>Murdoku: ¿quién lo mató?</title>
<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#1d2e25">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="description" content="Puzles de asesinato resueltos por deducción.">
//@@ css: CSS que se añade antes del primer </style>
.instrow{margin:22px 0 8px}.instrow .hm{border-style:dashed}
