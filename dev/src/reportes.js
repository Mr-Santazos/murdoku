/* ---------- fallos y sugerencias (Opciones › Fallos y sugerencias) ----------
   El jugador escribe un texto corto y se envía con su id, su nombre de detective, el tipo, la fecha y algunos datos
   del dispositivo (estilo, idioma y navegador) para poder reproducir los fallos.
   - claude.ai: un documento por jugador, reportes/<id> = {n:nombre, r:[{tp,m,at,st,lg,nav}]} (los 30 últimos).
     Reglas (declararlas ANTES de publicar): {path:"reportes",read:"admin",write:"self"},{path:"reportes/{self}",read:"view",write:"interact"}:
     cada uno escribe el suyo y solo el dueño del juego los lee todos (Comunidad › Moderación › Fallos y sugerencias).
   - GitHub: la versión de GitHub sustituye la línea «let repSend=» (gh/solo_github.js) por la acción «reporte» del Apps Script v5,
     que los guarda en la pestaña «reportes» de la hoja.
   TODOS los textos están en REP_TXT, juntos, para traducirlos. */
const REP_TXT={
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
  date:t=>new Date(t).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
};
const REP_K='murdoku-reporte',REP_MAX=1000;
// datos que acompañan al mensaje
const repInfo=()=>({st:store.get(THEME_K,'clasico'),lg:langNow(),nav:String(navigator.userAgent||'').slice(0,160)});
let repSend=r=>repSendDb(r); // la versión de GitHub sustituye esta línea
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
