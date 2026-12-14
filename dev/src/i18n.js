/* ---------- idiomas (i18n) ----------
   Va al principio del tercer <script>, ANTES del bloque de ui.js y fuera de él: todo lo de aquí es global y lo ven
   ui.js, el creador, la comunidad, el tutorial, los reportes y también render.js (en tiempo de dibujo).
   No está en el primer <script> (motor), así que no toca la generación: ningún código ni caso del día cambia.

   Cómo se usa
   - Textos sueltos de la interfaz: t('clave') busca en el paquete 'ui' (src/textos.js); t('paquete.clave') en otro.
     Un valor puede ser una función (plurales, datos): t('opts.statsN',3). Si es una cadena, t('x',{n:3}) cambia {n}.
   - Textos agrupados de un módulo: const REP_TXT=i18nPack('rep',{es:{…},en:{…},pt:{…},it:{…}}). Se lee igual que
     un objeto (REP_TXT.title) y devuelve siempre el idioma actual, así que no hay que reconstruir nada al cambiarlo.
   - Lo que falta en un idioma sale en español (y en t(), si tampoco está en español, la propia clave). Con
     ?i18n=faltan en la URL se avisa en la consola de cada clave que cae al español, para ir completando.
   - Fechas y números: langLoc() da la configuración regional ('es-ES', 'en-GB', 'pt-BR', 'it-IT').

   Decisiones de Daniel (14-12-2026): no se traducen los nombres de las personas ni los códigos de expediente; el juego
   sigue llamándose Murdoku; las listas del generador se traducirán sin cambiar el orden de sus elementos (un código da el
   mismo caso en cualquier idioma, solo cambia el texto); los casos de la comunidad se ven en el idioma en que se crearon;
   habrá un filtro de palabras por idioma. */
const LANG_K='murdoku-idioma';
// [código, nombre en su idioma, completo]. completo=1: la traducción está terminada. Solo los completos se eligen
// solos por el idioma del navegador; los demás se pueden elegir a mano en Opciones › Idioma (con el aviso de que
// parte del juego sigue en español). Al terminar de traducir uno, poner su tercer campo a 1.
const LANGS=[['es','Español',1],['en','English',0],['pt','Português',0],['it','Italiano',0]];
const LANG_LOC={es:'es-ES',en:'en-GB',pt:'pt-BR',it:'it-IT'};
const I18N={}; // paquetes de textos por nombre: I18N.ui={es:{…},en:{…},…}
let LANG='es';
const langOk=l=>LANGS.some(x=>x[0]===l);
// idioma del navegador, solo entre los completos; si no hay ninguno, español
function langDetect(){const ls=[].concat(navigator.languages||[],navigator.language||'');
  for(const x of ls){const b=String(x).slice(0,2).toLowerCase(),e=LANGS.find(y=>y[0]===b);if(e&&e[2])return b}return 'es'}
function langSaved(){try{const l=JSON.parse(localStorage.getItem(LANG_K));return langOk(l)?l:null}catch(e){return null}}
const langNow=()=>LANG,langLoc=()=>LANG_LOC[LANG]||'es-ES';
function langSet(l,keep=true){if(!langOk(l))return;LANG=l;document.documentElement.lang=l;
  if(keep)try{localStorage.setItem(LANG_K,JSON.stringify(l))}catch(e){}}
langSet(langSaved()||langDetect(),false);
const I18N_DBG=/[?&]i18n=faltan\b/.test(location.search),i18nMiss=new Set();
function i18nWarn(p,k){if(!I18N_DBG||LANG==='es')return;const id=LANG+':'+p+'.'+k;if(i18nMiss.has(id))return;i18nMiss.add(id);console.warn('i18n: falta',id)}
// busca la clave k del paquete p en el idioma actual; si no está, en español
function i18nGet(p,k){const P=I18N[p]||{},c=P[LANG];if(c&&Object.prototype.hasOwnProperty.call(c,k))return c[k];i18nWarn(p,k);return(P.es||{})[k]}
function i18nPack(name,langs){const P=I18N[name]||(I18N[name]={});for(const l in langs)P[l]=Object.assign(P[l]||{},langs[l]);
  return new Proxy({},{get:(_,k)=>typeof k==='string'?i18nGet(name,k):undefined,has:(_,k)=>k in(P.es||{})})}
function t(key,...a){const i=key.indexOf('.'),p=i>0&&I18N[key.slice(0,i)]?key.slice(0,i):'ui',k=p==='ui'&&!key.startsWith('ui.')?key:key.slice(i+1);
  let v=i18nGet(p,k);if(v===undefined)return key;
  if(typeof v==='function')return v(...a);
  if(a[0]&&typeof a[0]==='object')v=String(v).replace(/\{(\w+)\}/g,(m,x)=>x in a[0]?a[0][x]:m);
  return v}
