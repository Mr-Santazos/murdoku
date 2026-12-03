/* ===== caso diario: mapas exteriores, entornos y objetos =====
   Bosque (BO), Aldea (AL), Ciudad (CI), Puerto (PU), Cementerio (CE) y Feria (FE).
   Todo lo que se sortea aquí usa rnd (sembrado): el mismo código da el mismo caso. */

/* ---------- objetos ---------- */
const WAVES=(c='#3f8fb0')=>`<path d="M6 18q6-6 12 0t12 0M30 42q6-6 12 0t12 0M4 50q5-4 10 0" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`;
const WATER=`<rect width="60" height="60" fill="#5fa9c0"/>`;
Object.assign(OB,{
// bosque
arbol:['árbol','un árbol','ningún árbol',0,`<circle cx="33" cy="35" r="21" fill="#2a4a2e" opacity=".35"/><circle cx="30" cy="30" r="22" fill="#4f8a3c" ${O}/><circle cx="21" cy="24" r="9" fill="#6fb35a"/><circle cx="36" cy="36" r="7" fill="#3f7a32"/><circle cx="38" cy="20" r="5" fill="#6fb35a"/>`],
pino:['pino','un pino','ningún pino',0,`<path d="M30 3l15 18h-6l11 16h-7l9 13H8l9-13h-7l11-16h-6z" fill="#2f6b45" ${O}/><path d="M30 3l15 18h-6l11 16h-7l9 13H30z" fill="#255a3a"/><path d="M30 3l15 18h-6l11 16h-7l9 13H8l9-13h-7l11-16h-6z" fill="none" ${O}/><rect x="26" y="50" width="8" height="7" fill="#6e4426" ${O}/>`],
roca:['roca','una roca','ninguna roca',0,`<path d="M7 46l5-17 13-10 15 2 12 13 2 13-14 5H16z" fill="#a6a3ae" ${O}/><path d="M25 19l4 14 21 1M29 33l-13 13" stroke="#7d7a86" stroke-width="2" fill="none"/><path d="M14 30l9-8" stroke="#d3d0da" stroke-width="3" stroke-linecap="round"/>`],
tocon:['tocón','un tocón','ningún tocón',1,`<ellipse cx="30" cy="34" rx="20" ry="16" fill="#7a4a2c" ${O}/><ellipse cx="30" cy="30" rx="18" ry="14" fill="#d9b27a" ${O}/><ellipse cx="30" cy="30" rx="11" ry="8" fill="none" stroke="#a8744a" stroke-width="1.6"/><ellipse cx="30" cy="30" rx="5" ry="3.5" fill="none" stroke="#a8744a" stroke-width="1.6"/><path d="M12 38l-5 6M48 38l5 6" stroke="${INK}" stroke-width="2"/>`],
hoguera:['hoguera','una hoguera','ninguna hoguera',0,`${[0,1,2,3,4,5,6,7].map(k=>{const a=k*Math.PI/4;return`<circle cx="${(30+19*Math.cos(a)).toFixed(1)}" cy="${(30+19*Math.sin(a)).toFixed(1)}" r="5" fill="#9a97a6" ${O}/>`}).join('')}<path d="M18 38l24-14M18 24l24 14" stroke="#6e4426" stroke-width="6" stroke-linecap="round"/><path d="M30 14c8 8 10 14 6 21-2 4-10 4-12 0-4-7 0-11 3-14 0 4 2 6 3 7 2-4 2-9 0-14z" fill="#f29a38" ${O}/><path d="M30 27c3 3 3 6 1 8h-2c-2-2-1-5 1-8z" fill="#fbe37a"/>`],
tienda:['tienda de campaña','una tienda de campaña','ninguna tienda de campaña',0,`<path d="M6 50L30 8l24 42z" fill="#d97a3a" ${O}/><path d="M30 8v42" stroke="${INK}" stroke-width="2"/><path d="M30 8L54 50H30z" fill="#b85f28"/><path d="M6 50L30 8l24 42z" fill="none" ${O}/><path d="M24 50l6-13 6 13z" fill="#3b2a20" ${O}/>`],
lena:['pila de leña','una pila de leña','ninguna pila de leña',0,`${[[10,36],[24,36],[38,36],[17,24],[31,24],[24,12]].map(([x,y])=>`<rect x="${x}" y="${y}" width="14" height="13" rx="6" fill="#a8744a" ${O}/><circle cx="${x+7}" cy="${y+6.5}" r="4" fill="#e0c08a" stroke="#8a5a3c" stroke-width="1.2"/>`).join('')}`],
matorral:['matorral','un matorral','ningún matorral',0,`<circle cx="19" cy="35" r="12" fill="#4f8a3c" ${O}/><circle cx="40" cy="36" r="12" fill="#447a34" ${O}/><circle cx="30" cy="23" r="12" fill="#5fa046" ${O}/><circle cx="26" cy="20" r="2.2" fill="#d64545"/><circle cx="37" cy="30" r="2.2" fill="#d64545"/><circle cx="17" cy="34" r="2.2" fill="#d64545"/>`],
agua:['agua','el agua','el agua',0,WATER+WAVES()],
pasadera:['pasadera','una pasadera','ninguna pasadera',1,WATER+WAVES()+`<ellipse cx="30" cy="31" rx="20" ry="16" fill="#b8b2ab" ${O}/><ellipse cx="27" cy="27" rx="12" ry="8" fill="#d3cec8"/>`],
juncos:['cañaveral','un cañaveral','ningún cañaveral',0,WATER+`<path d="M18 54c0-16 3-28 6-40M30 54c0-18 0-30 0-44M42 54c0-16-3-26-7-38M24 54c-2-10-6-18-12-24M36 54c2-10 6-18 12-26" stroke="#4f8a3c" stroke-width="3.2" fill="none" stroke-linecap="round"/><ellipse cx="30" cy="12" rx="3.2" ry="7" fill="#8a5a3c" ${O}/><ellipse cx="24" cy="16" rx="3" ry="6" fill="#8a5a3c" ${O}/><ellipse cx="36" cy="18" rx="3" ry="6" fill="#8a5a3c" ${O}/>`],
// aldea
pozo:['pozo','un pozo','ningún pozo',0,`<circle cx="30" cy="31" r="22" fill="#b8b2ab" ${O}/>${[0,1,2,3,4,5,6,7,8,9].map(k=>{const a=k*Math.PI/5;return`<path d="M${(30+15*Math.cos(a)).toFixed(1)} ${(31+15*Math.sin(a)).toFixed(1)}L${(30+22*Math.cos(a)).toFixed(1)} ${(31+22*Math.sin(a)).toFixed(1)}" stroke="#8d8780" stroke-width="1.5"/>`}).join('')}<circle cx="30" cy="31" r="15" fill="#2f4f6a" ${O}/><path d="M6 31h48" stroke="#6b3e26" stroke-width="5" stroke-linecap="round"/><rect x="25" y="25" width="10" height="12" rx="2" fill="#a8744a" ${O}/>`],
yunque:['yunque','un yunque','ningún yunque',0,`<rect x="18" y="40" width="24" height="14" rx="2" fill="#6e4426" ${O}/><path d="M8 18h30c8 0 14 3 16 8H42l-4 4v10H22V30l-6-4c-5-1-8-4-8-8z" fill="#5a5560" ${O}/><path d="M12 21h26" stroke="#9a97a6" stroke-width="2.5"/><path d="M44 12l4-6M40 14l-6-4" stroke="#f29a38" stroke-width="2" stroke-linecap="round"/>`],
fragua:['fragua','una fragua','ninguna fragua',0,`<rect x="5" y="10" width="50" height="42" rx="4" fill="#8f4a3a" ${O}/><path d="M5 22h50M5 34h50M18 10v12M38 10v12M28 22v12M12 34v18M44 34v18" stroke="#6e3428" stroke-width="1.6"/><rect x="13" y="17" width="34" height="22" rx="3" fill="#2b2028" ${O}/><path d="M17 36c3-10 8-10 9-4 2-8 6-9 8-2 2-6 6-6 8 3z" fill="#f29a38"/><path d="M22 36c2-5 4-5 5-2 2-4 4-4 5 0z" fill="#fbe37a"/>`],
carro:['carro','un carro','ningún carro',0,`<rect x="9" y="12" width="42" height="34" rx="2" fill="#a8744a" ${O}/><path d="M9 21h42M9 30h42M9 39h42" stroke="#7a4a2c" stroke-width="1.6"/><rect x="2" y="18" width="8" height="22" rx="3" fill="#6e4426" ${O}/><rect x="50" y="18" width="8" height="22" rx="3" fill="#6e4426" ${O}/><path d="M30 46v12" stroke="#6e4426" stroke-width="4"/><circle cx="21" cy="25" r="5" fill="#d9b43a" ${O}/><circle cx="37" cy="33" r="5" fill="#3f9a5c" ${O}/>`],
valla:['valla','una valla','ninguna valla',0,`<path d="M4 22h52M4 40h52" stroke="#a8744a" stroke-width="6" stroke-linecap="round"/><path d="M4 22h52M4 40h52" stroke="${INK}" stroke-width="1" opacity=".4"/>${[10,30,50].map(x=>`<rect x="${x-4}" y="12" width="8" height="38" rx="2" fill="#c99a6a" ${O}/><path d="M${x-4} 16l4-5 4 5" fill="#c99a6a" ${O}/>`).join('')}`],
espantapajaros:['espantapájaros','un espantapájaros','ningún espantapájaros',0,`<path d="M30 8v48" stroke="#6e4426" stroke-width="4"/><path d="M8 26h44" stroke="#6e4426" stroke-width="4"/><path d="M18 22h24l-3 20H21z" fill="#3f6fa8" ${O}/><path d="M24 28h12M26 34h8" stroke="#d9b43a" stroke-width="2"/><circle cx="30" cy="15" r="7" fill="#e8d29a" ${O}/><path d="M19 13h22l-4-8H23z" fill="#8a5a3c" ${O}/><path d="M8 26l-3 4M52 26l3 4M8 26l-3-3M52 26l3-3" stroke="#e8c25a" stroke-width="2"/>`],
bancal:['bancal de hortalizas','un bancal de hortalizas','ningún bancal de hortalizas',0,`<rect x="5" y="6" width="50" height="48" rx="3" fill="#7a4a2c" ${O}/>${[14,30,46].map(y=>`<path d="M9 ${y}h42" stroke="#5a3420" stroke-width="5" stroke-linecap="round"/>${[14,26,38,48].map(x=>`<circle cx="${x}" cy="${y-1}" r="4.5" fill="${y===30?'#e8813a':'#5fa046'}" ${O}/>`).join('')}`).join('')}`],
paja:['bala de paja','una bala de paja','ninguna bala de paja',1,`<rect x="8" y="12" width="44" height="36" rx="5" fill="#e8c25a" ${O}/>${[18,26,34,42].map(x=>`<path d="M${x} 13v34" stroke="#c9a03a" stroke-width="1.6"/>`).join('')}<path d="M8 24h44M8 36h44" stroke="#8a5a3c" stroke-width="2.5"/>`],
sacos:['sacos de grano','unos sacos de grano','ningún saco de grano',0,`<path d="M8 50c-3-12 0-22 7-26l-2-6h10l-2 6c7 4 9 14 7 26z" fill="#dcc79d" ${O}/><path d="M30 52c-2-14 2-24 9-28l-2-6h10l-2 6c7 4 10 14 8 28z" fill="#cdb48a" ${O}/><path d="M14 38h10M36 40h12" stroke="#8a5a3c" stroke-width="2"/>`],
bancop:['banco de piedra','un banco de piedra','ningún banco de piedra',1,`<rect x="4" y="18" width="52" height="24" rx="4" fill="#c9c3bd" ${O}/><path d="M4 26h52" stroke="#a9a4a0" stroke-width="2"/><rect x="9" y="42" width="8" height="8" fill="#a9a4a0" ${O}/><rect x="43" y="42" width="8" height="8" fill="#a9a4a0" ${O}/>`],
// ciudad
farola:['farola','una farola','ninguna farola',0,`<circle cx="30" cy="30" r="22" fill="#f6d98b" opacity=".35"/><circle cx="30" cy="30" r="12" fill="#3b3440" ${O}/><circle cx="30" cy="30" r="7" fill="#fbe37a" ${O}/><path d="M30 8v8M30 44v8M8 30h8M44 30h8" stroke="#3b3440" stroke-width="3"/>`],
contenedor:['contenedor','un contenedor','ningún contenedor',0,`<rect x="6" y="12" width="48" height="38" rx="4" fill="#3f7a55" ${O}/><rect x="6" y="12" width="48" height="10" rx="3" fill="#2f6044" ${O}/><path d="M18 26v20M30 26v20M42 26v20" stroke="#2f6044" stroke-width="2.5"/><path d="M42 8l8 6M14 50l-4 6M50 50l4 6" stroke="${INK}" stroke-width="2.5"/>`],
bancopq:['banco del parque','un banco del parque','ningún banco del parque',1,`<rect x="3" y="14" width="54" height="9" rx="2" fill="#3f7a55" ${O}/><rect x="3" y="26" width="54" height="7" rx="2" fill="#a8744a" ${O}/><rect x="3" y="35" width="54" height="7" rx="2" fill="#a8744a" ${O}/><path d="M8 42v9M52 42v9" stroke="${INK}" stroke-width="3"/>`],
papelera:['papelera','una papelera','ninguna papelera',0,`<circle cx="30" cy="30" r="15" fill="#5a6a7a" ${O}/><circle cx="30" cy="30" r="10" fill="#2b2a30" ${O}/><path d="M24 27l5 3 4-5" stroke="#f3efe6" stroke-width="2.5" fill="none"/>`],
velador:['velador','un velador','ningún velador',0,`<circle cx="30" cy="30" r="20" fill="#f3efe6" ${O}/><circle cx="30" cy="30" r="15" fill="none" stroke="#c9a14a" stroke-width="1.5"/><path d="M21 24h10v8a5 5 0 0 1-10 0z" fill="#fbf8f4" ${O}/><path d="M31 26c4 0 4 5 0 5" stroke="${INK}" stroke-width="1.6" fill="none"/><path d="M23 26h6" stroke="#7a4a2c" stroke-width="3"/><rect x="33" y="31" width="9" height="7" rx="1" fill="#e7a3ae" ${O}/>`],
cafetera:['cafetera','una cafetera','ninguna cafetera',0,`<rect x="8" y="10" width="44" height="40" rx="4" fill="#c9ccd5" ${O}/><rect x="13" y="15" width="34" height="12" rx="2" fill="#3b3440" ${O}/><circle cx="20" cy="21" r="2.5" fill="#d64545"/><circle cx="28" cy="21" r="2.5" fill="#5fa046"/><path d="M18 30v8M30 30v8M42 30v8" stroke="${INK}" stroke-width="3"/><rect x="15" y="39" width="7" height="7" rx="1" fill="#fbf8f4" ${O}/><rect x="38" y="39" width="7" height="7" rx="1" fill="#fbf8f4" ${O}/>`],
quiosco:['quiosco de prensa','un quiosco de prensa','ningún quiosco de prensa',0,`<rect x="6" y="8" width="48" height="44" rx="3" fill="#3f6fa8" ${O}/><path d="M6 8h48l-6 10H12z" fill="#2f4f7f" ${O}/>${[[10,22,'#fbf8f4'],[20,22,'#f6d98b'],[30,22,'#e7a3ae'],[40,22,'#c8d6ef']].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="9" height="12" fill="${c}" ${O}/><path d="M${x+2} ${y+4}h5M${x+2} ${y+7}h5" stroke="${INK}" stroke-width="1"/>`).join('')}<rect x="12" y="38" width="36" height="10" rx="2" fill="#fbf3dc" ${O}/><path d="M16 43h28" stroke="#b3122a" stroke-width="2"/>`],
revistero:['revistero','un revistero','ningún revistero',0,`<rect x="12" y="8" width="36" height="46" rx="2" fill="#8a5a3c" ${O}/>${[12,24,36].map((y,k)=>`<rect x="15" y="${y}" width="30" height="10" fill="${['#f6d98b','#c8d6ef','#e7a3ae'][k]}" ${O}/><path d="M18 ${y+4}h20" stroke="${INK}" stroke-width="1.2"/>`).join('')}`],
buzones:['buzones','unos buzones','ningún buzón',0,`<rect x="5" y="12" width="50" height="38" rx="2" fill="#c9a14a" ${O}/>${[0,1,2].flatMap(r=>[0,1,2].map(c=>`<rect x="${9+c*15.5}" y="${16+r*11.5}" width="12" height="8" rx="1" fill="#e8c766" ${O}/><path d="M${11+c*15.5} ${19+r*11.5}h8" stroke="${INK}" stroke-width="1.2"/>`)).join('')}`],
felpudo:['felpudo','un felpudo','ningún felpudo',1,`<rect x="8" y="14" width="44" height="32" rx="3" fill="#a8744a" ${O}/><rect x="12" y="18" width="36" height="24" rx="2" fill="none" stroke="#7a4a2c" stroke-width="2" stroke-dasharray="3 2"/><path d="M20 30h20" stroke="#6e4426" stroke-width="3"/>`],
ascensor:['ascensor','un ascensor','ningún ascensor',0,`<rect x="7" y="5" width="46" height="50" rx="2" fill="#5a5560" ${O}/><rect x="12" y="12" width="17" height="40" fill="#9a97a6" ${O}/><rect x="31" y="12" width="17" height="40" fill="#9a97a6" ${O}/><path d="M12 22h36M12 32h36M12 42h36" stroke="#7d7a86" stroke-width="1.4"/><path d="M26 8l4-2 4 2z" fill="#f6d98b" ${O}/>`],
// puerto
noray:['noray','un noray','ningún noray',0,`<circle cx="30" cy="30" r="15" fill="#3b3440" ${O}/><circle cx="30" cy="30" r="9" fill="#5a5560" ${O}/><path d="M42 30c8 0 14 6 14 14M18 30c-8 0-14-6-14-14" stroke="#c9a36b" stroke-width="4" fill="none" stroke-linecap="round"/>`],
redes:['montón de redes','un montón de redes','ningún montón de redes',1,`<path d="M8 40c0-14 10-26 22-26s22 12 22 26c-6 8-38 8-44 0z" fill="#d9b43a" ${O}/><path d="M12 30l36 14M14 22l32 22M22 16l18 32M36 16l-14 30M46 26l-30 20M10 38l38-14" stroke="#8a6a2a" stroke-width="1.3"/><circle cx="18" cy="24" r="3.5" fill="#d64545" ${O}/><circle cx="42" cy="22" r="3.5" fill="#d64545" ${O}/>`],
ancla:['ancla','un ancla','ningún ancla',0,`<circle cx="30" cy="11" r="5" fill="none" stroke="${INK}" stroke-width="3"/><path d="M30 16v34M20 24h20M10 36c2 10 10 15 20 15s18-5 20-15" stroke="#5a5560" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 16v34M20 24h20M10 36c2 10 10 15 20 15s18-5 20-15" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/><path d="M6 38l4-5 5 5M45 38l5-5 4 5" stroke="#5a5560" stroke-width="4" fill="none"/>`],
cajaspez:['cajas de pescado','unas cajas de pescado','ninguna caja de pescado',0,`${[[5,8],[31,8],[18,31]].map(([x,y])=>`<rect x="${x}" y="${y}" width="24" height="20" rx="2" fill="#e8dcc6" ${O}/><path d="M${x+4} ${y+9}c4-5 10-5 14 0-4 5-10 5-14 0zM${x+18} ${y+9}l4-3v6z" fill="#8fb0c8" ${O}/>`).join('')}`],
balanza:['balanza','una balanza','ninguna balanza',0,`<rect x="10" y="38" width="40" height="14" rx="3" fill="#c9ccd5" ${O}/><path d="M30 38V14M14 14h32" stroke="${INK}" stroke-width="3"/><path d="M8 26h12l-6-12zM40 26h12l-6-12z" fill="#e8c25a" ${O}/><circle cx="30" cy="12" r="4" fill="#d9b43a" ${O}/>`],
barca:['barca','una barca','ninguna barca',1,WATER+WAVES()+`<path d="M8 30c0-10 10-16 22-16s22 6 22 16-10 16-22 16S8 40 8 30z" fill="#c9633a" ${O}/><path d="M13 30c0-7 8-11 17-11s17 4 17 11-8 11-17 11-17-4-17-11z" fill="#e8c28a" ${O}/><path d="M21 21v18M39 21v18" stroke="#a8744a" stroke-width="3"/>`],
boya:['boya','una boya','ninguna boya',0,WATER+WAVES()+`<circle cx="30" cy="30" r="13" fill="#d64545" ${O}/><path d="M17 30h26" stroke="#fbf8f4" stroke-width="5"/><circle cx="30" cy="30" r="4" fill="#fbe37a" ${O}/>`],
faro:['faro','un faro','ningún faro',0,`<path d="M30 30L2 14v32zM30 30L58 46V14z" fill="#fbe37a" opacity=".55"/><circle cx="30" cy="30" r="22" fill="#fbf8f4" ${O}/><path d="M30 8a22 22 0 0 1 22 22H30zM30 52A22 22 0 0 1 8 30h22z" fill="#d64545"/><circle cx="30" cy="30" r="22" fill="none" ${O}/><circle cx="30" cy="30" r="10" fill="#3b3440" ${O}/><circle cx="30" cy="30" r="5" fill="#fbe37a" ${O}/>`],
// cementerio
panteon:['panteón','un panteón','ningún panteón',0,`<rect x="6" y="10" width="48" height="44" rx="2" fill="#c9c3bd" ${O}/><path d="M6 10L30 3l24 7z" fill="#a9a4a0" ${O}/><path d="M12 18v30M48 18v30" stroke="#a9a4a0" stroke-width="4"/><rect x="21" y="24" width="18" height="30" fill="#5a5560" ${O}/><path d="M30 24v30" stroke="${INK}" stroke-width="1.5"/><path d="M30 12v8M26 15h8" stroke="#7d7a86" stroke-width="2.5"/>`],
tumba:['lápida','una lápida','ninguna lápida',0,`<rect x="10" y="38" width="40" height="16" rx="2" fill="#8d8780" ${O}/><path d="M17 42V20a13 13 0 0 1 26 0v22z" fill="#b8b2ab" ${O}/><path d="M30 18v14M24 23h12" stroke="#7d7a86" stroke-width="3"/><circle cx="18" cy="47" r="3.5" fill="#e57ab8" ${O}/><circle cx="42" cy="47" r="3.5" fill="#f6d98b" ${O}/>`],
losa:['losa','una losa','ninguna losa',1,`<rect x="10" y="5" width="40" height="50" rx="3" fill="#b8b2ab" ${O}/><rect x="15" y="10" width="30" height="40" rx="2" fill="none" stroke="#8d8780" stroke-width="1.6"/><path d="M30 16v14M24 21h12" stroke="#8d8780" stroke-width="2.5"/><path d="M22 38h16M24 43h12" stroke="#8d8780" stroke-width="1.5"/>`],
cruz:['cruz de piedra','una cruz de piedra','ninguna cruz de piedra',0,`<rect x="16" y="46" width="28" height="9" rx="2" fill="#8d8780" ${O}/><path d="M25 46V22H13v-9h12V4h10v9h12v9H35v24z" fill="#c9c3bd" ${O}/><path d="M30 8v34" stroke="#a9a4a0" stroke-width="1.5"/>`],
angel:['estatua de ángel','una estatua de ángel','ninguna estatua de ángel',0,`<rect x="16" y="46" width="28" height="9" rx="2" fill="#8d8780" ${O}/><path d="M24 22C12 18 6 26 4 38c8-4 14-6 20-6zM36 22c12-4 18 4 20 16-8-4-14-6-20-6z" fill="#dcd9e0" ${O}/><path d="M22 46l4-26h8l4 26z" fill="#e8e5ea" ${O}/><circle cx="30" cy="15" r="6" fill="#e8e5ea" ${O}/><ellipse cx="30" cy="8" rx="7" ry="2.2" fill="none" stroke="#d9b43a" stroke-width="1.8"/>`],
cipres:['ciprés','un ciprés','ningún ciprés',0,`<ellipse cx="32" cy="33" rx="13" ry="25" fill="#1f3a28" opacity=".35"/><path d="M30 3c10 12 13 30 9 46-2 6-16 6-18 0-4-16-1-34 9-46z" fill="#2f5a3a" ${O}/><path d="M30 8c-5 12-6 26-3 40M30 12c4 12 5 24 3 34" stroke="#244a2e" stroke-width="2" fill="none"/>`],
velas:['velas','unas velas','ninguna vela',0,`${[[16,26,22],[30,18,30],[44,28,20]].map(([x,y,h])=>`<rect x="${x-4}" y="${y}" width="8" height="${h}" rx="1.5" fill="#fbf3dc" ${O}/><path d="M${x} ${y-2}c-3-4 0-8 0-10 2 3 4 6 0 10z" fill="#f29a38" ${O}/>`).join('')}<rect x="6" y="48" width="48" height="6" rx="2" fill="#8a5a3c" ${O}/>`],
// feria
noria:['noria','una noria','ninguna noria',0,`<circle cx="30" cy="30" r="25" fill="none" stroke="#3b3440" stroke-width="3"/>${[0,1,2,3,4,5,6,7].map(k=>{const a=k*Math.PI/4,x=30+25*Math.cos(a),y=30+25*Math.sin(a);return`<path d="M30 30L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#7d7a86" stroke-width="2"/><rect x="${(x-5).toFixed(1)}" y="${(y-4).toFixed(1)}" width="10" height="8" rx="2" fill="${['#d64545','#f6d98b','#3f6fa8','#5fa046'][k%4]}" ${O}/>`}).join('')}<circle cx="30" cy="30" r="6" fill="#e8c25a" ${O}/>`],
puesto:['puesto de feria','un puesto de feria','ningún puesto de feria',0,`<rect x="6" y="20" width="48" height="32" rx="2" fill="#e8dcc6" ${O}/>${[0,1,2,3,4,5].map(k=>`<path d="M${6+k*8} 8h8v14a4 4 0 0 1-8 0z" fill="${k%2?'#fbf8f4':'#d64545'}" ${O}/>`).join('')}<circle cx="18" cy="38" r="5" fill="#e57ab8" ${O}/><path d="M18 43v7" stroke="${INK}" stroke-width="2"/><circle cx="34" cy="38" r="5" fill="#f6d98b" ${O}/><circle cx="44" cy="40" r="4" fill="#d64545" ${O}/>`],
diana:['tiro al blanco','un tiro al blanco','ningún tiro al blanco',0,`<rect x="5" y="8" width="50" height="44" rx="3" fill="#7a4a2c" ${O}/>${[[18,22],[42,22],[30,38]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#fbf8f4" ${O}/><circle cx="${x}" cy="${y}" r="5.5" fill="#d64545"/><circle cx="${x}" cy="${y}" r="2" fill="#fbf8f4"/>`).join('')}`],
caravana:['caravana','una caravana','ninguna caravana',0,`<rect x="6" y="8" width="46" height="40" rx="10" fill="#3fb3ad" ${O}/><path d="M6 20h46" stroke="#fbf8f4" stroke-width="4"/><rect x="13" y="25" width="12" height="10" rx="2" fill="#c8d6ef" ${O}/><rect x="32" y="25" width="10" height="20" rx="2" fill="#2f8a85" ${O}/><circle cx="18" cy="50" r="5" fill="#3b3440" ${O}/><circle cx="40" cy="50" r="5" fill="#3b3440" ${O}/><path d="M52 34h6" stroke="${INK}" stroke-width="3"/>`],
grada:['grada','una grada','ninguna grada',1,`<rect x="4" y="8" width="52" height="44" rx="2" fill="#a8744a" ${O}/><path d="M4 19h52M4 30h52M4 41h52" stroke="#6e4426" stroke-width="3"/><path d="M4 21h52M4 32h52M4 43h52" stroke="#c99a6a" stroke-width="1.5"/>`],
pedestal:['tambor de circo','un tambor de circo','ningún tambor de circo',0,`<circle cx="30" cy="30" r="21" fill="#d64545" ${O}/>${[0,1,2,3,4,5,6,7].map(k=>{const a=k*Math.PI/4;return`<path d="M30 30L${(30+21*Math.cos(a)).toFixed(1)} ${(30+21*Math.sin(a)).toFixed(1)}" stroke="#f6d98b" stroke-width="${k%2?3:1.2}"/>`}).join('')}<circle cx="30" cy="30" r="21" fill="none" ${O}/><circle cx="30" cy="30" r="13" fill="#3f6fa8" ${O}/><path d="M30 21l2.6 5.4 6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.8z" fill="#f6d98b"/>`],
taquilla:['taquilla','una taquilla','ninguna taquilla',0,`<rect x="10" y="14" width="40" height="40" rx="2" fill="#d64545" ${O}/><path d="M6 16L30 4l24 12z" fill="#f6d98b" ${O}/><rect x="17" y="22" width="26" height="16" rx="8" fill="#fbf3dc" ${O}/><path d="M22 46h16" stroke="#fbf8f4" stroke-width="3"/><path d="M24 30h12" stroke="${INK}" stroke-width="1.5"/>`],
banqueta:['banqueta','una banqueta','ninguna banqueta',1,`<circle cx="30" cy="30" r="15" fill="#c9633a" ${O}/><circle cx="30" cy="30" r="10" fill="#e8913a"/><path d="M17 42l-4 8M43 42l4 8M30 45v9" stroke="${INK}" stroke-width="2.5"/>`],
caballito:['caballito','un caballito','ningún caballito',1,`<circle cx="30" cy="30" r="25" fill="#f6d98b" opacity=".45"/><path d="M30 4v52" stroke="#c9a14a" stroke-width="3"/><path d="M14 40c0-10 6-14 14-14l8-8c4-2 8 0 8 4l-4 4c2 6 0 12-4 14H20z" fill="#fbf8f4" ${O}/><path d="M38 18l6-4" stroke="${INK}" stroke-width="2"/><path d="M22 30c2-4 6-5 10-4" stroke="#d64545" stroke-width="3" fill="none"/><path d="M18 40l-4 10M32 40l2 10" stroke="${INK}" stroke-width="3"/>`]});
Object.assign(ONP,{tocon:['estaba sentado en un tocón','no estaba en ningún tocón'],pasadera:['estaba sobre una pasadera del arroyo','no estaba sobre ninguna pasadera'],paja:['estaba sobre una bala de paja','no estaba sobre ninguna bala de paja'],bancop:['estaba en un banco de piedra','no estaba en ningún banco de piedra'],bancopq:['estaba en un banco del parque','no estaba en ningún banco del parque'],felpudo:['pisaba un felpudo','no pisaba ningún felpudo'],redes:['estaba sobre un montón de redes','no estaba sobre ningún montón de redes'],barca:['estaba en una barca','no estaba en ninguna barca'],losa:['estaba sobre una losa','no pisaba ninguna losa'],grada:['estaba en una grada','no estaba en ninguna grada'],banqueta:['estaba en una banqueta','no estaba en ninguna banqueta'],caballito:['estaba montado en un caballito','no estaba en ningún caballito']});
['agua','pasadera','redes','paja','sacos','cajaspez','lena','velas','buzones','juncos'].forEach(o=>NOCOUNT.add(o));
// objetos de los que no se dice «en la fila de X había…» ni «en una zona con…»
const OUT_NOLINE=new Set(['agua']);

/* ---------- zonas (salas al aire libre) ---------- */
// wet: zona de agua; las personas solo pueden estar sobre los objetos pisables de la lista
Object.assign(THEMES,{
claro:TH(['el','claro','Claro'],'hierba',['#8cc46a','#7ab35a'],{roca:1,matorral:2,arbol:1},{tocon:2},null,.28),
cabana:TH(['la','cabaña','Cabaña'],'planks',['#c99a6a','#a8744a'],{chimenea:1,mesa:1,estanteria:1,lena:1},{cama:1,silla:2},['chimenea']),
arroyo:{n:['el','arroyo','Arroyo'],f:'agua',c:['#5fa9c0','#86c8da'],b:{juncos:2},s:{},wet:['pasadera']},
pinar:TH(['el','pinar','Pinar'],'tierra',['#a8865a','#8f6f48'],{pino:4,roca:1},{tocon:1}),
campamento:TH(['el','campamento','Campamento'],'tierra',['#c9a874','#b08f5e'],{tienda:2,hoguera:1,lena:1},{tocon:2},['hoguera']),
plaza:TH(['la','plaza','Plaza'],'adoquin',['#c9c3bd','#a9a4a0'],{fuente:1,arbol:1},{bancop:2},['fuente']),
pozoZ:TH(['el','pozo','Pozo'],'tierra',['#c9a874','#b08f5e'],{pozo:1,carro:1,sacos:1},{paja:2},['pozo']),
herreria:TH(['la','herrería','Herrería'],'concrete',['#a9a4a0','#8f8a86'],{yunque:1,fragua:1,barril:1,lena:1},{silla:1},['yunque']),
huerto:TH(['el','huerto','Huerto'],'tierra',['#8a6a44','#74583a'],{bancal:3,espantapajaros:1,valla:1},{paja:1},['bancal']),
iglesiaA:TH(['la','iglesia','Iglesia'],'checker',['#e8e0d0','#b5a890'],{altar:1,pulpito:1},{bancoig:4},['altar']),
callejon:TH(['el','callejón','Callejón'],'asfalto',['#7d7a86','#6a6772'],{contenedor:2,cajas:1,farola:1},{},['contenedor']),
parque:TH(['el','parque','Parque'],'hierba',['#8cc46a','#7ab35a'],{arbol:2,fuente:1,papelera:1},{bancopq:2}),
cafeteria:TH(['la','cafetería','Cafetería'],'checker',['#f2e6d0','#c9a874'],{velador:3,cafetera:1},{silla:4},['velador']),
quioscoZ:TH(['el','quiosco','Quiosco'],'adoquin',['#c9c3bd','#a9a4a0'],{quiosco:1,revistero:1,farola:1},{bancopq:1},['quiosco']),
portal:TH(['el','portal','Portal'],'checker',['#f4f0ea','#8d8794'],{buzones:1,ascensor:1,planta:1},{felpudo:1,silla:1},['buzones']),
muelle:TH(['el','muelle','Muelle'],'deck',['#c9a36b','#a8865a'],{noray:2,ancla:1,cajas:1},{redes:2},['noray']),
lonja:TH(['la','lonja','Lonja'],'tiles',['#d9dde2','#b8c0c8'],{cajaspez:2,balanza:1,mostrador:1},{silla:1},['cajaspez']),
barcas:{n:['las','barcas','Barcas'],f:'agua',c:['#4f98b5','#76bcd2'],b:{boya:1},s:{},wet:['barca']},
faroZ:TH(['el','faro','Faro'],'grava',['#c9c3bd','#a9a4a0'],{faro:1,roca:2},{redes:1},['faro']),
panteones:TH(['los','panteones','Panteones'],'losas',['#b8b2ab','#9d978f'],{panteon:2,angel:1},{losa:1},['panteon']),
tumbas:TH(['las','tumbas','Tumbas'],'hierba',['#7fa86a','#6e975c'],{tumba:3,cruz:1},{losa:2},['tumba']),
capillaC:TH(['la','capilla','Capilla'],'checker',['#e8e0d0','#b5a890'],{altar:1,velas:1},{bancoig:3},['altar']),
cipreses:TH(['el','paseo de cipreses','Cipreses'],'grava',['#d4ccbf','#b8ad9c'],{cipres:3,angel:1},{bancop:2},['cipres']),
carpas:TH(['la','carpa del circo','Carpa'],'lona',['#e8dcc6','#d64545'],{pedestal:2,barril:1},{grada:3},['pedestal']),
noriaZ:TH(['la','noria','Noria'],'tierra',['#d2b07c','#b8955f'],{noria:1,taquilla:1},{caballito:2},['noria']),
puestos:TH(['los','puestos','Puestos'],'tierra',['#d2b07c','#b8955f'],{puesto:2,diana:1,barril:1},{banqueta:2},['puesto']),
caravanas:TH(['las','caravanas','Caravanas'],'hierba',['#9cc47a','#88b066'],{caravana:2,hoguera:1,cajas:1},{banqueta:1,silla:1},['caravana'])});

['cabana','herreria','iglesiaA','cafeteria','portal','lonja','capillaC','carpas'].forEach(k=>THEMES[k].indoor=true);
/* ---------- entornos ---------- */
const OUT_EDGE=w=>[`estaba en el linde ${w}`,`no estaba en el linde ${w}`];
const OUT_RULE=w=>`El linde es cualquier casilla en el borde ${w}: junto a una casilla de fuera del mapa.`;
const ENV=['bosque','aldea','ciudad','puerto','cementerio','feria'];
Object.assign(SCEN,{
bosque:{out:true,title:'Un crimen en el bosque',short:'el bosque',en:'en el bosque',bg:'bosqueBg',dress:'mansion',zones:['claro','cabana','pinar','campamento'],wet:['arroyo','rio'],
  edge:OUT_EDGE('del bosque'),edgeRule:OUT_RULE('del bosque'),
  victims:[['el guarda forestal Anselmo Roig','Roig','m'],['la micóloga Irene Sastre','Sastre','f'],['el cazador Teodoro Vela','Vela','m'],['la pintora Elvira Mas','Mas','f']],
  jobs:[['el leñador','la leñadora'],['el guarda','la guarda'],['el cazador','la cazadora'],['el carbonero','la carbonera'],['el setero','la setera'],['el excursionista','la excursionista'],['el pastor','la pastora'],['el ornitólogo','la ornitóloga']],
  intro:['La niebla aún no se había levantado del bosque cuando','Al caer la tarde, entre el olor a resina y a hoguera,','Tras una noche de tormenta, con el arroyo crecido,'],
  close:['Nadie ha salido del bosque desde entonces','Los caminos siguen cortados por los árboles caídos','El guarda ha cerrado la única pista forestal']},
aldea:{out:true,title:'Un crimen en la aldea',short:'la aldea',en:'en la aldea',bg:'aldeaBg',dress:'mansion',zones:['plaza','pozoZ','herreria','huerto','iglesiaA'],
  edge:OUT_EDGE('de la aldea'),edgeRule:OUT_RULE('de la aldea'),
  victims:[['el alcalde Fermín Otero','Otero','m'],['la maestra Rosario Peña','Peña','f'],['el boticario Julián Ferro','Ferro','m'],['la molinera Amparo Gil','Gil','f']],
  jobs:[['el herrero','la herrera'],['el panadero','la panadera'],['el hortelano','la hortelana'],['el sacristán','la sacristana'],['el cartero','la cartera'],['el tabernero','la tabernera'],['el molinero','la molinera'],['el pastor','la pastora']],
  intro:['Las campanas de la aldea acababan de dar las doce cuando','Era día de mercado y la aldea entera olía a pan recién hecho cuando','Con la última luz del día, mientras las vacas volvían del prado,'],
  close:['Nadie ha salido de la aldea: el único puente está vigilado','El autobús de línea no pasará hasta mañana','Los vecinos han cerrado las puertas a cal y canto']},
ciudad:{out:true,title:'Un crimen en la ciudad',short:'la manzana',en:'en la ciudad',bg:'ciudadBg',dress:'tren',zones:['callejon','parque','cafeteria','quioscoZ','portal'],
  edge:OUT_EDGE('de la manzana'),edgeRule:OUT_RULE('de la manzana'),
  victims:[['el prestamista Leandro Castells','Castells','m'],['la periodista Nuria Ballester','Ballester','f'],['el concejal Aurelio Sanz','Sanz','m'],['la joyera Carlota Ruiz','Ruiz','f']],
  jobs:[['el quiosquero','la quiosquera'],['el camarero','la camarera'],['el portero','la portera'],['el barrendero','la barrendera'],['el taxista','la taxista'],['el músico callejero','la música callejera'],['el repartidor','la repartidora'],['el sereno','la serena']],
  intro:['Bajo la lluvia, entre el ruido de los tranvías,','A primera hora, con las persianas de las tiendas aún bajadas,','Pasada la medianoche, cuando solo quedaban encendidas las farolas,'],
  close:['La policía ha cortado todas las calles de la manzana','Nadie ha salido de la manzana desde entonces','Un agente vigila cada esquina']},
puerto:{out:true,title:'Un crimen en el puerto',short:'el puerto',en:'en el puerto',bg:'puertoBg',dress:'barco',zones:['muelle','lonja','faroZ'],wet:['barcas','costa'],
  edge:OUT_EDGE('del puerto'),edgeRule:OUT_RULE('del puerto'),
  victims:[['el armador Bruno Larrañaga','Larrañaga','m'],['la capitana Marina Oyarzun','Oyarzun','f'],['el farero Ignacio Pazos','Pazos','m'],['la subastadora Lucía Varela','Varela','f']],
  jobs:[['el pescador','la pescadora'],['el estibador','la estibadora'],['el farero','la farera'],['el redero','la redera'],['el subastador','la subastadora'],['el marinero','la marinera'],['el aduanero','la aduanera'],['el patrón','la patrona']],
  intro:['Al amanecer, cuando los barcos volvían a puerto con la marea,','Entre la niebla y el olor a sal, con el faro girando sobre el muelle,','Con el temporal amarrando la flota al puerto,'],
  close:['Ningún barco ha zarpado desde entonces','La capitanía ha cerrado la bocana','El temporal impide salir a la mar']},
cementerio:{out:true,title:'Un crimen en el cementerio',short:'el cementerio',en:'en el cementerio',bg:'cementerioBg',dress:'victorian',zones:['panteones','tumbas','capillaC','cipreses'],
  edge:OUT_EDGE('del cementerio'),edgeRule:OUT_RULE('del cementerio'),
  victims:[['el sepulturero Gaspar Ribas','Ribas','m'],['la viuda Adela Montenegro','Montenegro','f'],['el notario Eusebio Llorente','Llorente','m'],['la marquesa Inés de Arce','Arce','f']],
  jobs:[['el sepulturero','la sepulturera'],['el capellán','la capellana'],['el jardinero','la jardinera'],['el cantero','la cantera'],['el heredero','la heredera'],['el florista','la florista'],['el vigilante','la vigilante'],['el médium','la médium']],
  intro:['Con la luna llena asomando entre los cipreses,','Después del entierro, cuando ya se había ido casi todo el mundo,','A la hora de cerrar las verjas, bajo una llovizna fría,'],
  close:['La verja del cementerio quedó cerrada con llave','El vigilante jura que nadie ha salido','Nadie se atreve a saltar el muro de noche']},
feria:{out:true,title:'Un crimen en la feria',short:'la feria',en:'en la feria',bg:'feriaBg',dress:'mansion',zones:['carpas','noriaZ','puestos','caravanas'],
  edge:OUT_EDGE('del recinto ferial'),edgeRule:OUT_RULE('del recinto ferial'),
  victims:[['el director del circo Ottavio Benetti','Benetti','m'],['la adivina Madame Zelda','Zelda','f'],['el feriante Rufino Coll','Coll','m'],['la equilibrista Paloma Riera','Riera','f']],
  jobs:[['el payaso','la payasa'],['el domador','la domadora'],['el malabarista','la malabarista'],['el tragafuegos','la tragafuegos'],['el feriante','la feriante'],['el mago','la maga'],['el taquillero','la taquillera'],['el acróbata','la acróbata']],
  intro:['Entre la música del tiovivo y las luces de colores,','Cuando la noria se detuvo por última vez aquella noche,','Al acabar la función, con el público ya en casa,'],
  close:['Los feriantes han cerrado el recinto','Nadie ha salido de la feria desde entonces','La caravana de la policía bloquea la única salida']}});
Object.assign(WIT_NAMES,{bosque:[['el guardabosques','m'],['la recolectora de piñas','f']],aldea:[['la vecina del balcón','f'],['el campanero','m']],ciudad:[['el limpiabotas','m'],['la vecina del primero','f']],puerto:[['el vigía','m'],['la mariscadora','f']],cementerio:[['el enterrador','m'],['la plañidera','f']],feria:[['el vendedor de algodón','m'],['la echadora de cartas','f']]});
Object.assign(WEAPONS,{bosque:[['el hacha','hoja'],['la escopeta','pistola'],['la cuerda','cuerda']],aldea:[['la hoz','hoja'],['el martillo','palo'],['el veneno','frasco']],ciudad:[['la navaja','hoja'],['el revólver','pistola'],['la cuerda','cuerda']],
  puerto:[['el arpón','hoja'],['el bichero','palo'],['el cabo','cuerda']],cementerio:[['la pala','palo'],['el veneno','frasco'],['el candelabro','vela']],feria:[['el cuchillo del lanzador','hoja'],['la maza de malabares','palo'],['la soga del trapecio','cuerda']]});

/* ---------- generador de mapas exteriores ---------- */
const OUT_SHAPES=['L','isla','valle','herradura','cruz'];
function outMask(N,shape){const m=Array(N*N).fill(true),cut=(r,c)=>{if(r>=0&&c>=0&&r<N&&c<N)m[r*N+c]=false};
  const fr=ri(2),fc=ri(2),R=r=>fr?N-1-r:r,C=c=>fc?N-1-c:c;
  if(shape==='L'){const h=2+ri(2),w=2+ri(2);for(let r=0;r<h;r++)for(let c=0;c<w;c++)cut(R(r),C(N-1-c))}
  else if(shape==='isla'){for(const[a,b]of[[0,0],[0,N-1],[N-1,0],[N-1,N-1]]){cut(a,b);cut(a,b?b-1:1);cut(a?a-1:1,b);if(ri(2))cut(a,b?b-2:2)}}
  else if(shape==='valle'){for(let r=0;r<2;r++)for(let c=0;c<3-r;c++){cut(R(r),C(c));cut(R(N-1-r),C(N-1-c))}}
  else if(shape==='herradura'){const a=2+ri(N-5);for(let r=0;r<3;r++)for(let c=a;c<a+2;c++)cut(R(r),C(c));cut(R(N-1),C(0));cut(R(N-1),C(N-1))}
  else{for(const[a,b]of[[0,0],[0,N-2],[N-2,0],[N-2,N-2]])for(let r=a;r<a+2;r++)for(let c=b;c<b+2;c++){const corner=(r===0||r===N-1)&&(c===0||c===N-1);if(corner||ri(4))cut(r,c)}}
  // mordiscos al contorno, sin dejar filas o columnas con menos de 2 casillas ni romper el mapa
  for(let k=0,n=1+ri(3);k<n;k++){const bd=range(N*N).filter(i=>m[i]&&nbs(N,i).some(j=>!m[j])||m[i]&&(i<N||i>=N*N-N||i%N===0||i%N===N-1));if(!bd.length)break;const i=pick(bd);m[i]=false;
    if(!outOk(N,m))m[i]=true}
  return m}
function outOk(N,m){for(let k=0;k<N;k++){let a=0,b=0;for(let j=0;j<N;j++){if(m[k*N+j])a++;if(m[j*N+k])b++}if(a<2||b<2)return false}
  const cells=range(N*N).filter(i=>m[i]),seen=new Set([cells[0]]),st=[cells[0]];while(st.length){const x=st.pop();for(const j of nbs(N,x))if(m[j]&&!seen.has(j)){seen.add(j);st.push(j)}}return seen.size===cells.length}
// río serpenteante de un borde al opuesto, o costa a lo largo de un lado
function outWater(N,m,kind){const out=new Set();
  if(kind==='rio'){const vert=ri(2),at=(a,b)=>vert?a*N+b:b*N+a;let c=1+ri(N-2);
    for(let a=0;a<N;a++){const opts=[c-1,c,c+1].filter(x=>x>=0&&x<N&&m[at(a,x)]);if(!opts.length)return null;let nc=a?pick(opts.concat([c,c].filter(x=>opts.includes(x)))):pick(opts);
      if(a&&nc!==c&&m[at(a,c)])out.add(at(a,c));out.add(at(a,nc));c=nc}}
  else{const side=ri(4);for(let k=0;k<N;k++)for(let d=0;d<N;d++){const r=side===0?d:side===1?N-1-d:k,c=side===2?d:side===3?N-1-d:k,i=r*N+c;if(m[i]){out.add(i);break}}
    // la costa no ocupa todo el lado: se deja algún tramo en tierra
    const arr=[...out],cut=ri(3);for(let k=0;k<cut;k++)out.delete(ri(2)?arr[k]:arr[arr.length-1-k]);
    // solo el tramo continuo más largo
    let best=[];const seen=new Set();for(const s0 of out){if(seen.has(s0))continue;const c=[s0],st=[s0];seen.add(s0);while(st.length){const x=st.pop();for(const j of nbs(N,x))if(out.has(j)&&!seen.has(j)){seen.add(j);c.push(j);st.push(j)}}if(c.length>best.length)best=c}
    out.clear();best.forEach(i=>out.add(i))}
  // ninguna fila ni columna puede quedar solo con agua
  for(let k=0;k<N;k++){let a=0,b=0;for(let j=0;j<N;j++){if(m[k*N+j]&&!out.has(k*N+j))a++;if(m[j*N+k]&&!out.has(j*N+k))b++}if(!a||!b)return null}
  return out}
// zonas que crecen desde semillas, por componentes (el agua puede partir el mapa en dos)
function outZones(N,cells,K){const set=new Set(cells),comp=[],seen=new Set();
  for(const s of cells){if(seen.has(s))continue;const c=[s],st=[s];seen.add(s);while(st.length){const x=st.pop();for(const j of nbs(N,x))if(set.has(j)&&!seen.has(j)){seen.add(j);c.push(j);st.push(j)}}comp.push(c)}
  if(comp.length>K)return null;
  for(let t=0;t<200;t++){const zone=Array(N*N).fill(-1);let id=0;const seeds=comp.map(()=>1);for(let k=comp.length;k<K;k++){const big=comp.map((c,j)=>[c.length/seeds[j],j]).sort((a,b)=>b[0]-a[0]||a[1]-b[1])[0][1];seeds[big]++}
    comp.forEach((c,j)=>{shuffle(c.slice()).slice(0,seeds[j]).forEach(s=>zone[s]=id++)});
    let left=cells.filter(i=>zone[i]<0).length;
    while(left){const fr=cells.filter(i=>zone[i]<0&&nbs(N,i).some(j=>zone[j]>=0&&set.has(j)));if(!fr.length)break;const i=pick(fr);zone[i]=zone[pick(nbs(N,i).filter(j=>zone[j]>=0&&set.has(j)))];left--}
    if(left)continue;const sz=range(K).map(k=>zone.filter(x=>x===k).length);if(Math.min(...sz)>=4&&Math.max(...sz)<=14)return zone}
  return null}
function layoutOut(sc){const S=SCEN[sc],N=7;
  for(let t=0;t<300;t++){const m=outMask(N,pick(OUT_SHAPES));if(!outOk(N,m))continue;
    let water=null;if(S.wet){water=outWater(N,m,S.wet[1]);if(!water||water.size<3)continue}
    const land=range(N*N).filter(i=>m[i]&&!(water&&water.has(i))),K=S.zones.length;
    const zone=outZones(N,land,K);if(!zone)continue;
    const kinds=shuffle(S.zones.slice()),room=Array(N*N).fill(-1);land.forEach(i=>room[i]=zone[i]);const rooms=kinds.map(k=>named(k));
    if(water){water.forEach(i=>room[i]=K);rooms.push(named(S.wet[0]))}
    return{mask:m,room,rooms,ov:{}}}
  throw new Error('sin mapa')}
// amueblado al aire libre: en las zonas de agua solo se pisa sobre pasaderas o barcas
function furnishOut(G,cfg){const{N,room,pos}=G,obj=Array(N*N).fill(null);
  G.rooms.forEach((rm,R)=>{const T=THEMES[rm.th],qb={...T.b},qs={...T.s},cells=shuffle(range(N*N).filter(i=>room[i]===R));
    const take=q=>{const ks=Object.keys(q).filter(k=>q[k]>0);if(!ks.length)return null;const k=pick(ks);q[k]--;return k};
    if(T.wet){for(const i of cells){if(pos.includes(i)){obj[i]=pick(T.wet);continue}const r=rnd();obj[i]=r<.24?pick(T.wet):r<.36?take(qb)||'agua':'agua'}return}
    for(const o of T.must||[]){const i=cells.find(j=>!pos.includes(j)&&!obj[j]);if(i!==undefined){obj[i]=o;qb[o]--}}
    for(const i of cells){if(obj[i])continue;if(pos.includes(i)){if(rnd()<.45)obj[i]=take(qs)}
      else{const r=rnd();if(r<cfg.blockP)obj[i]=take(qb);else if(r<cfg.blockP+(T.dense||.22))obj[i]=take(qs)}}});
  return obj}

/* ---------- duración del caso diario ---------- */
// Se prueban varias semillas derivadas y se elige el caso que se resuelve sin tanteo,
// con un número de rondas de deducción acotado y en el que el asesino se descubre al final.
CFG.diario={N:7,K:5,given:true,extras:3,blockP:.3,label:'Caso del día',W:{roomP:3,roomN:1.2,rowcol:.3,onP:3,onN:1,adjP:3,adjN:1.4,edge:1.8,same:2,diff:1.3,ns:.22,ew:.22,rhas:2.5,corner:1.2,line:1.4,diag:1.2,count:1.2}};
const DAILY_ROUNDS=[5,9];
function dailyRate(G){const[known,fx,trial,rounds]=deduce(G,G.clues);if(!fx.every(x=>x<Infinity)||known===Infinity)return{ok:0,score:-99,trial,rounds};
  const ms=murderScore(G),nc=G.clues.length;let sc=ms*2-trial*4;
  if(rounds<DAILY_ROUNDS[0])sc-=(DAILY_ROUNDS[0]-rounds)*2;if(rounds>DAILY_ROUNDS[1])sc-=(rounds-DAILY_ROUNDS[1])*2;
  if(nc>22)sc-=nc-22;if(ms<0)sc-=20;return{ok:1,score:sc,trial,rounds}}
function generateDaily(seed,scen,opts){let best=null,bs=-1e9;
  for(let k=0;k<24;k++){const G=generate0('diario',seed+k*7919,scen,opts);G.seed=seed;const r=dailyRate(G),miss=(opts.ev&&!G.evidence)||(opts.wit&&!G.witness)||(opts.weapon&&!G.weapon);if(miss)r.score-=50;
    if(r.score>bs){best=G;bs=r.score;best.rate=r}if(!miss&&r.ok&&!r.trial&&r.rounds>=DAILY_ROUNDS[0]&&r.rounds<=DAILY_ROUNDS[1]&&murderScore(G)>=2)break}
  return best}
