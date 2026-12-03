/**
 * MURDOKU · Servidor de datos en Google Sheets (versión 2, genérica)
 * ------------------------------------------------------------------
 * Pega este código en Extensiones > Apps Script de tu hoja y publícalo como
 * aplicación web (lee INSTRUCCIONES.txt). Está pensado para NO tener que
 * tocarlo cuando el juego crezca: guarda cualquier tipo de dato en
 * "colecciones" con nombre libre (ranking, casos, valoraciones, partidas...).
 *
 * Pestañas que crea solo:
 *   jugadores        una fila por dispositivo (id público + clave secreta).
 *                    Pon "si" en la columna "bloqueado" para impedir que alguien escriba.
 *   datos            todos los documentos: colección, id, dueño, público, contenido (JSON).
 *                    Para borrar algo (un caso inapropiado, por ejemplo), borra su fila.
 *   eventos          registro de sucesos (caso resuelto, valoración, etc.), solo se añaden filas.
 *   resultados       vista legible del caso del día (una fila por resultado enviado).
 *   e_<colección>    vista legible de cada tipo de evento, con una columna por campo
 *                    (las columnas nuevas aparecen solas cuando el juego envía campos nuevos).
 *
 * Protocolo: el juego hace POST con un JSON {a: acción, id, key, ...}.
 *   ping                                   -> versión y límites
 *   get    {col, doc}                      -> un documento
 *   list   {col, owner?, mine?, after?, limit?, offset?}  -> documentos
 *   put    {col, doc?, data, public?, merge?}             -> crea o modifica (solo su dueño)
 *   del    {col, doc}                      -> borra (solo su dueño)
 *   log    {col, ref?, data}               -> añade un evento
 *   events {col, ref?, owner?, after?, limit?, offset?}   -> eventos
 * Los documentos privados (public:false) solo los ve su dueño.
 */

const VERSION = 2;
const LIM = {
  json: 45000,          // caracteres por documento o evento (una celda admite 50.000)
  list: 500,            // máximo de resultados por consulta
  escriturasMin: 30,    // escrituras por jugador cada 10 minutos
  docsPorJugador: 300,  // documentos por jugador y colección
  eventosDia: 300       // eventos por jugador y día
};
const H = {
  jugadores: ['id', 'clave', 'creado', 'visto', 'bloqueado'],
  datos: ['col', 'doc', 'dueño', 'publico', 'json', 'creado', 'actualizado'],
  eventos: ['col', 'ref', 'jugador', 'json', 'fecha'],
  resultados: ['fecha del caso', 'detective', 'tiempo (s)', 'pistas', 'acusaciones fallidas', 'puntos (s)', 'enviado']
};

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
  }
};

/* ------------------------------------------------------------------ */

function doGet() { return json_({ ok: true, info: 'Servidor de Murdoku funcionando', v: VERSION }); }

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'json' }); }
  const a = b.a || b.action;
  if (a === 'ping') return json_({ ok: true, v: VERSION, lim: LIM });
  const lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (err) { return json_({ ok: false, error: 'ocupado' }); }
  try {
    const ctx = auth_(b, ['put', 'del', 'log'].includes(a));
    let r;
    if (a === 'get') r = get_(ctx, b);
    else if (a === 'list') r = list_(ctx, b);
    else if (a === 'put') r = put_(ctx, b);
    else if (a === 'del') r = del_(ctx, b);
    else if (a === 'log') r = log_(ctx, b);
    else if (a === 'events') r = events_(ctx, b);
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
  let n = -1;
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === id) { n = i; break; }
  if (n < 0) {
    if (!escritura) return ctx;
    sh.appendRow([id, key, new Date(), new Date(), '']);
  } else {
    if (String(v[n][1]) !== key) { if (escritura) throw 'clave'; return ctx; }
    if (escritura && /^(s|si|sí|x|1|true)$/i.test(String(v[n][4]).trim())) throw 'bloqueado';
    if (escritura) sh.getRange(n + 1, 4).setValue(new Date());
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
  return { col: String(f[0]), doc: String(f[1]), owner: String(f[2]), public: f[3] === true || /^(true|si|sí)$/i.test(String(f[3])),
    data: parse_(f[4], null), created: +new Date(f[5]) || 0, updated: +new Date(f[6]) || 0 };
}
function visible_(ctx, d) { return d.public || (ctx.id && d.owner === ctx.id); }
function nombreCol_(c) { c = String(c || ''); if (!/^[a-z0-9_-]{1,32}$/.test(c)) throw 'col'; return c; }
function nombreDoc_(d) { d = String(d || ''); if (!/^[A-Za-z0-9_.:-]{1,64}$/.test(d)) throw 'doc'; return d; }

function get_(ctx, b) {
  const col = nombreCol_(b.col), doc = nombreDoc_(b.doc), { v } = filasDatos_();
  for (let i = 1; i < v.length; i++) if (v[i][0] === col && String(v[i][1]) === doc) {
    const d = aDoc_(v[i]); return { doc: visible_(ctx, d) ? d : null };
  }
  return { doc: null };
}
function list_(ctx, b) {
  const col = nombreCol_(b.col), { v } = filasDatos_();
  const after = Number(b.after) || 0, owner = b.mine ? ctx.id : (b.owner ? String(b.owner) : null);
  let out = [];
  for (let i = 1; i < v.length; i++) {
    if (v[i][0] !== col) continue;
    const d = aDoc_(v[i]);
    if (!visible_(ctx, d) || (owner && d.owner !== owner) || d.updated <= after) continue;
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
  const col = nombreCol_(b.col), ref = b.ref ? String(b.ref) : null, owner = b.mine ? ctx.id : (b.owner ? String(b.owner) : null);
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

/* ---------- utilidades ---------- */
function hoja_(nombre) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nombre);
  if (!sh) {
    sh = ss.insertSheet(nombre);
    sh.appendRow(H[nombre]); sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, H[nombre].length).setFontWeight('bold');
    // texto plano en identificadores y JSON, para que Sheets no convierta '2026-11-30' en fecha
    const txt = { jugadores: 'A:B', datos: 'A:E', eventos: 'A:D' }[nombre];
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
