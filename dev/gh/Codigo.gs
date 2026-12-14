/**
 * MURDOKU · Servidor de datos en Google Sheets (versión 6: genérica + casos de la comunidad + fallos y sugerencias + idiomas)
 * ------------------------------------------------------------------
 * Pega este código en Extensiones > Apps Script de tu hoja y publícalo como
 * aplicación web (lee INSTRUCCIONES.txt). Está pensado para NO tener que
 * tocarlo cuando el juego crezca: guarda cualquier tipo de dato en
 * "colecciones" con nombre libre (ranking, casos, valoraciones, partidas...).
 *
 * Pestañas que crea solo:
 *   jugadores        una fila por dispositivo (id público + clave secreta) y el último nombre
 *                    de detective que ha usado. Pon "si" en "bloqueado" para impedir que alguien escriba.
 *   datos            todos los documentos: colección, id, dueño, público, contenido (JSON).
 *                    Para borrar algo (un caso inapropiado, por ejemplo), borra su fila.
 *   eventos          registro de sucesos (caso resuelto, valoración, etc.), solo se añaden filas.
 *   resultados       vista legible del caso del día (una fila por resultado enviado).
 *   e_<colección>    vista legible de cada tipo de evento, con una columna por campo
 *                    (las columnas nuevas aparecen solas cuando el juego envía campos nuevos).
 *   casos publicados   los casos de la comunidad: código, título, autor, valoración, partidas...
 *                      MODERACIÓN: escribe "si" en la columna "retirado" para retirar un caso.
 *                      "borrado por su autor": fecha en que el autor lo despublicó (el caso se queda en
 *                      "datos" con publico = "borrado"; solo lo ven su autor y quien lo tenga en favoritos).
 *   piezas publicadas  los muebles y suelos pintados por los autores. "si" en "retirada" la retira.
 *                      "idioma": en qué idioma se creó el caso (es, en, pt, it).
 *   palabras           (opcional) palabras prohibidas además de las de serie, una por fila en la columna A
 *                      (valen para todos los idiomas).
 *   reportes           los fallos y sugerencias que mandan los jugadores desde Opciones: fecha, id, detective,
 *                      tipo, mensaje y datos del dispositivo. Solo los ves tú: el juego no puede leerlos.
 *                      La columna "estado" es para ti (por ejemplo "visto" o "hecho").
 *
 * Protocolo: el juego hace POST con un JSON {a: acción, id, key, ...}.
 *   ping                                   -> versión y límites
 *   get    {col, doc}                      -> un documento
 *   list   {col, owner?, mine?, after?, limit?, offset?}  -> documentos
 *   put    {col, doc?, data, public?, merge?}             -> crea o modifica (solo su dueño)
 *   del    {col, doc}                      -> borra (solo su dueño); los casos no se borran, se marcan como borrados
 *   log    {col, ref?, data}               -> añade un evento
 *   events {col, ref?, owner?, after?, limit?, offset?}   -> eventos
 *   comunidad                              -> resumen de los casos publicados (sin los retirados)
 *   reporte {tipo, msg, estilo?, idioma?, nav?}  -> añade un fallo o sugerencia a la pestaña "reportes"
 * Los documentos privados (public:false) solo los ve su dueño.
 */

const VERSION = 6;
const LIM = {
  json: 45000,          // caracteres por documento o evento (una celda admite 50.000)
  list: 500,            // máximo de resultados por consulta
  escriturasMin: 30,    // escrituras por jugador cada 10 minutos
  docsPorJugador: 300,  // documentos por jugador y colección
  eventosDia: 300,      // eventos por jugador y día
  reporteTxt: 1000,     // caracteres por fallo o sugerencia
  reportesDia: 10       // fallos y sugerencias por jugador y día
};
const H = {
  jugadores: ['id', 'clave', 'creado', 'visto', 'bloqueado', 'nombre'],
  datos: ['col', 'doc', 'dueño', 'publico', 'json', 'creado', 'actualizado'],
  eventos: ['col', 'ref', 'jugador', 'json', 'fecha'],
  resultados: ['fecha del caso', 'detective', 'tiempo (s)', 'pistas', 'acusaciones fallidas', 'puntos (s)', 'enviado'],
  'casos publicados': ['código', 'título', 'autor', 'dificultad', 'tamaño', 'valoración', 'votos', 'partidas', 'publicado', 'actualizado', 'retirado', 'borrado por su autor', 'idioma'],
  'piezas publicadas': ['id', 'tipo', 'nombre', 'autor', 'subida', 'retirada'],
  palabras: ['palabra'],
  reportes: ['fecha', 'id', 'detective', 'tipo', 'mensaje', 'estilo', 'idioma', 'navegador', 'estado']
};
const TIPOS_REPORTE = { fallo: 'Fallo', idea: 'Sugerencia', otro: 'Otra cosa' };
const NIVELES = ['Fácil', 'Media', 'Difícil', 'Muy difícil'];
const COD_CASO = /^COM-[2-9A-HJKMNP-Z]{4}$/;


/* Reglas especiales por colección. Las colecciones que no aparecen aquí
   funcionan con las reglas genéricas, así que no hace falta añadir nada nuevo. */
const REGLAS = {
  // Ranking del caso del día: un documento por jugador, solo cuenta el primer resultado de cada día.
  ranking: {
    put(ctx, prev, data) {
      if (ctx.doc !== ctx.id) throw 'doc';
      const old = prev ? prev.data : {};
      const out = Object.assign({}, old);
      if (data.alias !== undefined) out.alias = String(data.alias).slice(0, 24);
      if (data.av !== undefined) out.av = Math.max(0, Math.min(99, Number(data.av) | 0));
      if (data.avc !== undefined) out.avc = data.avc;
      Object.keys(data).forEach(k => { if (!['alias', 'av', 'avc', 'days'].includes(k)) out[k] = data[k]; });
      const dias = Object.assign({}, old.days || {}), nuevos = [];
      Object.keys(data.days || {}).forEach(k => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || dias[k]) return;
        const r = data.days[k] || {};
        const t = Number(r.t) | 0, h = Number(r.h) | 0, dd = Number(r.dd) | 0, w = Number(r.w) | 0;
        if (t < 5 || t > 86400 || h < 0 || h > 50 || dd < 0 || dd > 50 || w < 0 || w > 50) return;
        dias[k] = Object.assign({}, r, { t, h, dd, w, at: Date.now() });
        nuevos.push([k, t, h + dd, w]);
      });
      const keep = {}; Object.keys(dias).sort().slice(-60).forEach(k => keep[k] = dias[k]);
      out.days = keep;
      ctx.despues = () => {
        if (!nuevos.length) return;
        const sh = hoja_('resultados');
        nuevos.forEach(([k, t, p, w]) => sh.appendRow([k, out.alias || 'Detective', t, p, w, t + 60 * p + 120 * w, new Date()]));
      };
      return { data: out, public: true };
    }
  },
  // Casos de la comunidad: doc = código COM-XXXX. Se revisan las palabras y no se puede volver a publicar un código retirado.
  casos: {
    put(ctx, prev, data) {
      if (!COD_CASO.test(ctx.doc)) throw 'doc';
      if (retirados_().has(ctx.doc)) throw 'retirado';
      if (!data || typeof data !== 'object' || !data.c || typeof data.c !== 'object') throw 'datos';
      if (malas_(textosCaso_(data), data.lg)) throw 'palabras';
      ctx.despues = () => vistaCaso_(ctx.doc, data, prev ? prev.created : Date.now());
      return { data, public: true };
    }
  },
  // Piezas pintadas: doc = huella de la pieza.
  piezas: {
    put(ctx, prev, data) {
      if (retirados_().has(ctx.doc)) throw 'retirado';
      if (malas_([data && data.n, data && data.s1])) throw 'palabras';
      ctx.despues = () => vistaPieza_(ctx.doc, data);
      return { data, public: true };
    }
  },
  // Valoraciones: doc = código.jugador, de 1 a 5 estrellas; nadie valora sus propios casos.
  valoraciones: {
    put(ctx, prev, data) {
      const p = ctx.doc.split('.');
      if (p.length !== 2 || !COD_CASO.test(p[0]) || p[1] !== ctx.id) throw 'doc';
      const caso = docDe_('casos', p[0]);
      if (!caso || retirados_().has(p[0])) throw 'retirado';
      if (caso.owner === ctx.id) throw 'propio';
      const e = Number(data && data.e) | 0;
      if (e < 1 || e > 5) throw 'datos';
      ctx.despues = () => statsCaso_(p[0]);
      return { data: { e }, public: true };
    }
  },
  // Partidas resueltas: doc = código.jugador (cada jugador cuenta una vez por caso).
  jugadas: {
    put(ctx, prev, data) {
      const p = ctx.doc.split('.');
      if (p.length !== 2 || !COD_CASO.test(p[0]) || p[1] !== ctx.id) throw 'doc';
      const t = Math.max(0, Math.min(864000, Number(data && data.t) | 0)), h = Math.max(0, Math.min(99, Number(data && data.h) | 0));
      ctx.despues = () => statsCaso_(p[0]);
      return { data: prev ? prev.data : { t, h }, public: true };
    }
  }
};

/* ------------------------------------------------------------------ */

function doGet() { return json_({ ok: true, info: 'Servidor de Murdoku funcionando', v: VERSION }); }

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'json' }); }
  const a = b.a || b.action;
  RET_ = null;
  if (a === 'ping') return json_({ ok: true, v: VERSION, lim: LIM });
  const lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (err) { return json_({ ok: false, error: 'ocupado' }); }
  try {
    const ctx = auth_(b, ['put', 'del', 'log', 'reporte'].includes(a));
    let r;
    if (a === 'get') r = get_(ctx, b);
    else if (a === 'list') r = list_(ctx, b);
    else if (a === 'put') r = put_(ctx, b);
    else if (a === 'del') r = del_(ctx, b);
    else if (a === 'log') r = log_(ctx, b);
    else if (a === 'events') r = events_(ctx, b);
    else if (a === 'comunidad') r = comunidad_(ctx);
    else if (a === 'reporte') r = reporte_(ctx, b);
    else throw 'accion';
    if (ctx.despues) ctx.despues();
    return json_(Object.assign({ ok: true }, r));
  } catch (err) {
    return json_({ ok: false, error: typeof err === 'string' ? err : String(err && err.message || err) });
  } finally { lock.releaseLock(); }
}

/* ---------- jugadores ---------- */
function auth_(b, escritura) {
  const id = String(b.id || ''), key = String(b.key || '');
  const ctx = { id: null };
  if (!/^[0-9a-f]{24}$/.test(id) || !/^[0-9a-f]{48}$/.test(key)) { if (escritura) throw 'id'; return ctx; }
  const sh = hoja_('jugadores'), v = sh.getDataRange().getValues();
  const nombre = String(b.nombre || '').replace(/[<>]/g, '').trim().slice(0, 24);
  if (!v[0][5]) sh.getRange(1, 6).setValue('nombre').setFontWeight('bold'); // hojas de la versión 3
  let n = -1;
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === id) { n = i; break; }
  if (n < 0) {
    if (!escritura) return ctx;
    sh.appendRow([id, key, new Date(), new Date(), '', nombre]);
  } else {
    if (String(v[n][1]) !== key) { if (escritura) throw 'clave'; return ctx; }
    if (escritura && /^(s|si|sí|x|1|true)$/i.test(String(v[n][4]).trim())) throw 'bloqueado';
    if (escritura) sh.getRange(n + 1, 4).setValue(new Date());
    if (nombre && String(v[n][5] || '') !== nombre) sh.getRange(n + 1, 6).setValue(nombre); // el último nombre que ha usado
  }
  ctx.id = id;
  if (escritura) limite_('w' + id, LIM.escriturasMin, 600);
  return ctx;
}
function limite_(k, max, seg) {
  const c = CacheService.getScriptCache(), n = Number(c.get(k) || 0) + 1;
  if (n > max) throw 'demasiadas';
  c.put(k, String(n), seg);
}

/* ---------- documentos ---------- */
function filasDatos_() { const sh = hoja_('datos'); return { sh, v: sh.getDataRange().getValues() }; }
function aDoc_(f) {
  const d = { col: String(f[0]), doc: String(f[1]), owner: String(f[2]), public: f[3] === true || /^(true|si|sí)$/i.test(String(f[3])),
    data: parse_(f[4], null), created: +new Date(f[5]) || 0, updated: +new Date(f[6]) || 0 };
  if (String(f[3]) === 'borrado') d.borrado = true;
  return d;
}
function visible_(ctx, d) { return d.public || (ctx.id && d.owner === ctx.id); }
function nombreCol_(c) { c = String(c || ''); if (!/^[a-z0-9_-]{1,32}$/.test(c)) throw 'col'; return c; }
function nombreDoc_(d) { d = String(d || ''); if (!/^[A-Za-z0-9_.:-]{1,64}$/.test(d)) throw 'doc'; return d; }

function get_(ctx, b) {
  const col = nombreCol_(b.col), doc = nombreDoc_(b.doc), { v } = filasDatos_();
  if ((col === 'casos' || col === 'piezas') && retirados_().has(doc)) return { doc: null, retirado: true };
  for (let i = 1; i < v.length; i++) if (v[i][0] === col && String(v[i][1]) === doc) {
    const d = aDoc_(v[i]);
    if (d.borrado) return { doc: visible_(ctx, d) || enFavoritos_(ctx, doc, v) ? d : null, borrado: true };
    return { doc: visible_(ctx, d) ? d : null };
  }
  return { doc: null };
}
// un caso borrado por su autor solo lo puede abrir quien lo tenga en sus favoritos (guardados en la nube)
function enFavoritos_(ctx, code, v) {
  if (!ctx.id) return false;
  for (let i = 1; i < v.length; i++) if (v[i][0] === 'favoritos' && String(v[i][1]) === ctx.id && String(v[i][2]) === ctx.id) {
    const f = parse_(v[i][4], {}) || {};
    return Array.isArray(f.favs) && f.favs.some(x => x && x.code === code);
  }
  return false;
}
function list_(ctx, b) {
  const col = nombreCol_(b.col), { v } = filasDatos_();
  const after = Number(b.after) || 0, owner = b.mine ? ctx.id : (b.owner ? String(b.owner) : null);
  let out = [];
  for (let i = 1; i < v.length; i++) {
    if (v[i][0] !== col) continue;
    const d = aDoc_(v[i]);
    if (!visible_(ctx, d) || d.borrado || (owner && d.owner !== owner) || d.updated <= after) continue;
    if ((col === 'casos' || col === 'piezas') && retirados_().has(d.doc)) continue;
    out.push(d);
  }
  out.sort((x, y) => y.updated - x.updated);
  const off = Math.max(0, Number(b.offset) | 0), lim = Math.min(LIM.list, Math.max(1, Number(b.limit) || LIM.list));
  return { docs: out.slice(off, off + lim), total: out.length };
}
function put_(ctx, b) {
  const col = nombreCol_(b.col), doc = b.doc ? nombreDoc_(b.doc) : Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  ctx.doc = doc;
  const { sh, v } = filasDatos_();
  let n = -1, propios = 0;
  for (let i = 1; i < v.length; i++) {
    if (v[i][0] !== col) continue;
    if (String(v[i][1]) === doc) n = i;
    if (String(v[i][2]) === ctx.id) propios++;
  }
  const prev = n >= 0 ? aDoc_(v[n]) : null;
  if (prev && prev.owner !== ctx.id) throw 'ajeno';
  if (!prev && propios >= LIM.docsPorJugador) throw 'limite';
  let data = b.data === undefined ? {} : b.data, pub = b.public !== false;
  if (b.merge && prev && prev.data && typeof prev.data === 'object' && typeof data === 'object' && !Array.isArray(data)) data = Object.assign({}, prev.data, data);
  if (REGLAS[col] && REGLAS[col].put) { const r = REGLAS[col].put(ctx, prev, b.data || {}); data = r.data; if (r.public !== undefined) pub = r.public; }
  const s = JSON.stringify(data);
  if (s.length > LIM.json) throw 'grande';
  const ahora = new Date();
  const fila = [col, doc, ctx.id, pub, s, prev ? new Date(prev.created) : ahora, ahora];
  if (n >= 0) sh.getRange(n + 1, 1, 1, fila.length).setValues([fila]); else sh.appendRow(fila);
  return { doc: aDoc_(fila) };
}
function del_(ctx, b) {
  const col = nombreCol_(b.col), doc = nombreDoc_(b.doc), { sh, v } = filasDatos_();
  for (let i = 1; i < v.length; i++) if (v[i][0] === col && String(v[i][1]) === doc) {
    if (String(v[i][2]) !== ctx.id) throw 'ajeno';
    if (col === 'casos') { // los casos no se borran: se quedan para quien los tenga en favoritos y su autor puede volver a publicarlos
      sh.getRange(i + 1, 4).setValue('borrado'); sh.getRange(i + 1, 7).setValue(new Date());
      ctx.despues = () => { const { sh: vs, n } = fila_('casos publicados', doc); if (n > 0) { cabBorrado_(vs); vs.getRange(n, 12).setValue(new Date()); } };
      return { deleted: true, kept: true };
    }
    sh.deleteRow(i + 1); return { deleted: true };
  }
  return { deleted: false };
}

/* ---------- eventos ---------- */
function log_(ctx, b) {
  const col = nombreCol_(b.col), ref = b.ref ? nombreDoc_(b.ref) : '';
  const data = b.data === undefined ? {} : b.data, s = JSON.stringify(data);
  if (s.length > LIM.json) throw 'grande';
  limite_('e' + ctx.id + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd'), LIM.eventosDia, 21600);
  const ahora = new Date();
  hoja_('eventos').appendRow([col, ref, ctx.id, s, ahora]);
  vista_(col, ref, ctx.id, data, ahora);
  return { at: +ahora };
}
function events_(ctx, b) {
  const col = nombreCol_(b.col), ref = b.ref ? String(b.ref) : null;
  const owner = col === 'reportes' ? (ctx.id || '-') : b.mine ? ctx.id : (b.owner ? String(b.owner) : null); // los reportes no los lee nadie más
  const after = Number(b.after) || 0, v = hoja_('eventos').getDataRange().getValues();
  const out = [];
  for (let i = v.length - 1; i >= 1; i--) {
    if (v[i][0] !== col || (ref && String(v[i][1]) !== ref) || (owner && String(v[i][2]) !== owner)) continue;
    const at = +new Date(v[i][4]) || 0; if (at <= after) continue;
    out.push({ col, ref: String(v[i][1]), owner: String(v[i][2]), data: parse_(v[i][3], null), at });
  }
  const off = Math.max(0, Number(b.offset) | 0), lim = Math.min(LIM.list, Math.max(1, Number(b.limit) || LIM.list));
  return { events: out.slice(off, off + lim), total: out.length };
}
// Vista legible: una pestaña por tipo de evento, con una columna por campo (se añaden solas).
function vista_(col, ref, owner, data, fecha) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet(), nom = 'e_' + col;
    let sh = ss.getSheetByName(nom);
    if (!sh) { sh = ss.insertSheet(nom); sh.appendRow(['fecha', 'jugador', 'ref']); sh.setFrozenRows(1); sh.getRange('B:C').setNumberFormat('@'); }
    const cab = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    const obj = data && typeof data === 'object' && !Array.isArray(data) ? data : { valor: data };
    const fila = [fecha, owner, ref];
    Object.keys(obj).forEach(k => {
      let c = cab.indexOf(k);
      if (c < 0) { cab.push(k); c = cab.length - 1; sh.getRange(1, c + 1).setValue(k).setFontWeight('bold'); }
      const val = obj[k]; fila[c] = val !== null && typeof val === 'object' ? JSON.stringify(val) : val;
    });
    for (let i = 0; i < cab.length; i++) if (fila[i] === undefined) fila[i] = '';
    sh.appendRow(fila);
  } catch (e) { /* la vista es solo para consultar; si falla no se pierde nada */ }
}

/* ---------- fallos y sugerencias (versión 5) ---------- */
// Van a su propia pestaña, «reportes», y no a «datos» ni a «eventos»: así ningún jugador puede leer los de otro.
function reporte_(ctx, b) {
  const txt = (v, n) => String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
  const msg = txt(b.msg, LIM.reporteTxt);
  if (msg.length < 3) throw 'datos';
  limite_('r' + ctx.id + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd'), LIM.reportesDia, 21600);
  const celda = s => /^[=+\-@]/.test(s) ? "'" + s : s; // que la hoja no lo tome por una fórmula
  const v = hoja_('jugadores').getDataRange().getValues();
  let nombre = txt(b.nombre, 24).replace(/[<>]/g, '');
  if (!nombre) for (let i = 1; i < v.length; i++) if (String(v[i][0]) === ctx.id) { nombre = String(v[i][5] || ''); break; }
  const ahora = new Date();
  hoja_('reportes').appendRow([ahora, ctx.id, celda(nombre || 'Detective'), TIPOS_REPORTE[b.tipo] || TIPOS_REPORTE.otro, celda(msg),
    celda(txt(b.estilo, 20)), celda(txt(b.idioma, 8)), celda(txt(b.nav, 160)), '']);
  return { at: +ahora };
}

/* ---------- casos de la comunidad y moderación ---------- */
// lista de lo retirado (casos y piezas), leída una vez por petición de las dos pestañas de moderación
let RET_ = null;
const SI_ = /^(s|si|sí|x|1|true|retirado|retirada)$/i;
function retirados_() {
  if (RET_) return RET_;
  RET_ = new Set();
  [['casos publicados', 10], ['piezas publicadas', 5]].forEach(([n, c]) => {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n);
    if (!sh) return;
    sh.getDataRange().getValues().slice(1).forEach(f => { if (SI_.test(String(f[c]).trim())) RET_.add(String(f[0]).trim()); });
  });
  return RET_;
}
function docDe_(col, doc) {
  const v = hoja_('datos').getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (v[i][0] === col && String(v[i][1]) === doc) return aDoc_(v[i]);
  return null;
}
// resumen de los casos publicados, con su valoración media y el número de jugadores que lo han resuelto
function comunidad_(ctx) {
  if (!SpreadsheetApp.getActiveSpreadsheet().getSheetByName('piezas publicadas')) rehacerVistas();
  const v = hoja_('datos').getDataRange().getValues(), ret = retirados_(), casos = [], V = {}, P = {};
  for (let i = 1; i < v.length; i++) {
    const col = v[i][0];
    if (col === 'valoraciones' || col === 'jugadas') {
      const code = String(v[i][1]).split('.')[0];
      if (col === 'jugadas') P[code] = (P[code] || 0) + 1;
      else { const e = Number((parse_(v[i][4], {}) || {}).e) | 0; if (e >= 1 && e <= 5) (V[code] = V[code] || []).push(e); }
    } else if (col === 'casos') {
      const d = aDoc_(v[i]);
      if (!d.public || ret.has(d.doc) || !d.data) continue;
      const e = d.data;
      casos.push({ code: d.doc, lg: e.lg, t: e.t, au: e.au, lv: e.lv, N: e.N, out: e.out, n: e.n, d: e.d || d.created, m: e.m, mio: !!ctx.id && d.owner === ctx.id });
    }
  }
  casos.forEach(c => { const x = V[c.code] || []; c.votos = x.length; c.media = x.length ? x.reduce((a, b) => a + b, 0) / x.length : 0; c.partidas = P[c.code] || 0; });
  return { casos, fuera: Array.from(ret) };
}
// pestañas legibles de moderación: una fila por caso y por pieza; se conserva lo escrito en "retirado"
function fila_(nombre, id) {
  const sh = hoja_(nombre), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === id) return { sh, n: i + 1, f: v[i] };
  return { sh, n: -1, f: null };
}
function vistaCaso_(code, e, creado) {
  const { sh, n, f } = fila_('casos publicados', code);
  const fila = [code, String(e.t || ''), String(e.au || ''), NIVELES[(Number(e.lv) || 2) - 1] || '', (e.N || '?') + '×' + (e.N || '?') + (e.out ? ' exterior' : ' interior'),
    f ? f[5] : '', f ? f[6] : 0, f ? f[7] : 0, f ? f[8] : new Date(creado), new Date(), f ? f[10] : '', '', IDIOMAS[e.lg] ? e.lg : 'es'];
  cabBorrado_(sh);
  if (n > 0) sh.getRange(n, 1, 1, fila.length).setValues([fila]); else sh.appendRow(fila);
}
// las hojas de la versión 3 no tienen la columna "borrado por su autor": se añade al usarla
function cabBorrado_(sh) {
  if (!sh.getRange(1, 12, 1, 1).getValues()[0][0]) sh.getRange(1, 12).setValue('borrado por su autor').setFontWeight('bold');
  if (!sh.getRange(1, 13, 1, 1).getValues()[0][0]) sh.getRange(1, 13).setValue('idioma').setFontWeight('bold'); // hojas de la versión 5 o anteriores
}
function vistaPieza_(id, d) {
  const { sh, n } = fila_('piezas publicadas', id);
  if (n < 0) sh.appendRow([id, d && d.k === 's' ? 'suelo' : 'mueble', String(d && d.n || ''), String(d && d.au || ''), new Date(), '']);
}
function statsCaso_(code) {
  const v = hoja_('datos').getDataRange().getValues(), x = [];
  let p = 0;
  for (let i = 1; i < v.length; i++) {
    if (String(v[i][1]).split('.')[0] !== code) continue;
    if (v[i][0] === 'jugadas') p++;
    if (v[i][0] === 'valoraciones') { const e = Number((parse_(v[i][4], {}) || {}).e) | 0; if (e >= 1 && e <= 5) x.push(e); }
  }
  const { sh, n } = fila_('casos publicados', code);
  if (n > 0) sh.getRange(n, 6, 1, 3).setValues([[x.length ? Math.round(10 * x.reduce((a, b) => a + b, 0) / x.length) / 10 : '', x.length, p]]);
}
// Crea de nuevo las pestañas "casos publicados" y "piezas publicadas" a partir de los datos (se puede ejecutar a mano).
function rehacerVistas() {
  hoja_('casos publicados'); hoja_('piezas publicadas');
  const v = hoja_('datos').getDataRange().getValues();
  for (let i = 1; i < v.length; i++) {
    const d = aDoc_(v[i]);
    if (d.col === 'casos' && d.data) {
      vistaCaso_(d.doc, d.data, d.created); statsCaso_(d.doc);
      if (d.borrado) { const { sh, n } = fila_('casos publicados', d.doc); if (n > 0) sh.getRange(n, 12).setValue(new Date(d.updated)); }
    }
    if (d.col === 'piezas' && d.data) vistaPieza_(d.doc, d.data);
  }
}
// filtro básico de palabras: la lista de serie (la misma que el juego) más la pestaña "palabras"
const MALAS = ['puta', 'putas', 'puto', 'putos', 'putada', 'putero', 'mierd*', 'conyo', 'joder', 'jodid*', 'gilipoll*', 'cabron', 'cabrona', 'cabrones', 'maricon*', 'marica', 'polla', 'pollas', 'zorra', 'zorras',
  'follar', 'follando', 'follada', 'folla', 'cojon*', 'subnormal*', 'mongolo', 'mongola', 'nazi', 'nazis', 'hitler', 'negrata*', 'sudaca*', 'porno*', 'mamada*', 'pajiller*', 'hijoput*', 'hijodeput*', 'malparid*',
  'violador*', 'violar', 'pederast*', 'pedofil*', 'pene', 'tetas', 'fuck*', 'shit*', 'bitch*', 'cunt*', 'nigg*', 'whore*', 'porn*'];
// palabras de cada idioma (las mismas que el juego): se suman a la lista común cuando el caso está en ese idioma
const IDIOMAS = { es: 1, en: 1, pt: 1, it: 1 };
const MALAS_IDIOMA = {
  pt: ['porra', 'caralh*', 'buceta*', 'merda*', 'putaria', 'foder', 'fodase', 'foda', 'fodas', 'fodid*', 'viado*', 'arrombad*', 'cacete', 'piroca*', 'xoxota*', 'punheta*', 'vagabunda*', 'escrot*', 'cuzao*', 'boquete*', 'vadia*', 'retardad*'],
  it: ['cazz*', 'fottut*', 'fottere', 'fottiti', 'fanculo', 'vaffanculo', 'merda*', 'stronz*', 'puttan*', 'troia', 'troie', 'minchi*', 'coglion*', 'figa', 'fighe', 'frocio', 'froci', 'ricchion*', 'bocchin*', 'pompin*', 'scopare', 'scopata', 'scopate', 'porcodio', 'diocane', 'negro', 'negri', 'terron*', 'zoccol*', 'mignott*']
};
function pliega_(s) {
  return String(s || '').toLowerCase().replace(/ñ/g, 'ny').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[0134578@$]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', '$': 's' })[c]).replace(/(.)\1+/g, '$1');
}
function malas_(textos, idioma) {
  const extra = [], sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('palabras');
  if (sh) sh.getDataRange().getValues().slice(1).forEach(f => { const w = String(f[0] || '').trim(); if (w) extra.push(w); });
  const L = MALAS.concat(MALAS_IDIOMA[idioma] || [], extra).map(w => w.endsWith('*') ? [pliega_(w.slice(0, -1)), 1] : [pliega_(w), 0]).filter(x => x[0]);
  return textos.some(t => pliega_(t).split(/[^a-z]+/).some(p => p && L.some(([w, pre]) => pre ? p.startsWith(w) : p === w)));
}
function textosCaso_(e) {
  const c = e.c || {}, L = [e.t, e.au, c.title, c.story, c.place, c.vic && c.vic.name];
  (c.ppl || []).forEach(x => { if (x) L.push(x.name, x.job); });
  (c.rooms || []).forEach(r => { if (r && r.n) L.push(r.n[1], r.n[2]); });
  (c.clues || []).forEach(x => { if (x && x.tx) L.push(x.tx); });
  (c.amb || []).forEach(a => { if (a) L.push(a.tx); });
  Object.keys(e.pz || {}).forEach(k => { const d = e.pz[k]; if (d) L.push(d.n, d.s1); });
  return L.filter(x => x !== undefined && x !== null).map(String);
}

/* ---------- utilidades ---------- */
function hoja_(nombre) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nombre);
  if (!sh) {
    sh = ss.insertSheet(nombre);
    sh.appendRow(H[nombre]); sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, H[nombre].length).setFontWeight('bold');
    // texto plano en identificadores y JSON, para que Sheets no convierta '2026-11-30' en fecha
    const txt = { jugadores: 'A:B', datos: 'A:E', eventos: 'A:D', 'casos publicados': 'A:C', 'piezas publicadas': 'A:D', palabras: 'A:A', reportes: 'B:B' }[nombre];
    if (txt) sh.getRange(txt).setNumberFormat('@');
  }
  return sh;
}
function parse_(s, def) { try { return s === '' || s === null || s === undefined ? def : JSON.parse(s); } catch (e) { return def; } }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ------------------------------------------------------------------
 * MIGRACIÓN DESDE LA VERSIÓN 1 (ejecutar una sola vez desde el editor)
 * Pasa al ranking nuevo los resultados guardados con el primer script
 * y deja la pestaña antigua renombrada como "jugadores_v1".
 * ------------------------------------------------------------------ */
function migrarDesdeV1() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const old = ss.getSheetByName('jugadores');
  if (!old) { Logger.log('No hay pestaña "jugadores": nada que migrar.'); return; }
  const v = old.getDataRange().getValues();
  if (String(v[0][5]) !== 'dias') { Logger.log('La pestaña "jugadores" ya es de la versión 2: nada que migrar.'); return; }
  const datos = hoja_('datos');
  const filasJug = [], vistos = {};
  let migrados = 0;
  for (let i = 1; i < v.length; i++) {
    const r = v[i], id = String(r[0] || ''), key = String(r[1] || '');
    if (!id || vistos[id]) continue;
    vistos[id] = true;
    filasJug.push([id, key, r[2] instanceof Date ? r[2] : new Date(), new Date(), '']);
    if (r[2] instanceof Date) continue; // fila creada ya por la versión 2: no trae resultados
    const viejo = { alias: String(r[2] || ''), av: Number(r[3]) || 0, avc: parse_(r[4], null), days: parse_(r[5], {}) };
    const dv = datos.getDataRange().getValues();
    let n = -1;
    for (let j = 1; j < dv.length; j++) if (dv[j][0] === 'ranking' && String(dv[j][1]) === id) { n = j; break; }
    const actual = n >= 0 ? parse_(dv[n][4], {}) : {};
    const dias = Object.assign({}, viejo.days, actual.days || {}); // si un día está en los dos, manda el nuevo
    const data = Object.assign({}, viejo, actual, { days: dias, alias: actual.alias || viejo.alias });
    if (data.avc === null) delete data.avc;
    const ahora = new Date();
    const fila = ['ranking', id, id, true, JSON.stringify(data), n >= 0 ? dv[n][5] : ahora, ahora];
    if (n >= 0) datos.getRange(n + 1, 1, 1, fila.length).setValues([fila]); else datos.appendRow(fila);
    migrados++;
  }
  old.setName('jugadores_v1');
  const nj = hoja_('jugadores');
  filasJug.forEach(f => nj.appendRow(f));
  Logger.log('Migrados ' + migrados + ' jugadores. La pestaña antigua ahora se llama "jugadores_v1" y se puede borrar.');
}
