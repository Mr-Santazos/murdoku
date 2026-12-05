/* ---------- dibujo del tablero ---------- */
const CS=60,PAD=26;
// estilos del plano por tema
const BT={pixel:{ink:'#181425',frame:'#181425',frameLine:'#feae34',wall:'#181425',wallLine:null,overlay:null,grain:0,sat:1,pill:'pixel',door:'#feae34',mark:'#e43b44',font:"'Press Start 2P',monospace",floor:3},retro:{ink:'#1a0b2e',frame:'#07030f',frameLine:'#ff4fd8',wall:'#0d0618',wallLine:'#ffb347',overlay:['#7b3fbf',.18],grain:0,sat:1,pill:'arcade',door:'#ffd23f',mark:'#ff2e63',font:"'Press Start 2P',monospace",floor:2},cyber:{ink:'#1a2030',frame:'#0b0f18',frameLine:'#4fd8ef',wall:'#141a26',wallLine:'#4fd8ef',overlay:['#6b7a96',.18],grain:0,sat:1,pill:'neon',door:'#4fd8ef',mark:'#ff2a6d',font:'Rajdhani,Arial Narrow,sans-serif',floor:1},clasico:{ink:'#3a2416',frame:'#3a2416',frameLine:'#c9a14a',wall:'#2e1c10',wallLine:'#c9a14a',overlay:['#e7cf9f',.24],grain:.5,sat:1,pill:'cart',door:'#c9a14a',mark:'#8e1f26',font:'Playfair Display,Georgia,serif'},
  noir:{ink:'#121315',frame:'#0b0c0e',frameLine:'#c0392b',wall:'#0b0c0e',wallLine:null,overlay:['#8796a8',.18],grain:.3,sat:.85,pill:'tape',door:'#6b7380',mark:'#e0402f',font:'Special Elite,Courier New,monospace'},
  cozy:{ink:'#2b2028',frame:'#2b2028',frameLine:null,wall:'#2b2028',wallLine:null,overlay:null,grain:0,sat:1,pill:'round',door:'#f3cfe0',mark:'#e01b3c',font:'Nunito Sans,Arial,sans-serif'}};
const bt=()=>BT[window.MTHEME]||BT.clasico;
function patDef(id,f,[a,b]){const w=`<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${a}"/>`;
  switch(f){
  case'checker':return w+`<rect width="30" height="30" fill="${b}"/><rect x="30" y="30" width="30" height="30" fill="${b}"/></pattern>`;
  case'diamond':return`<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${b}"/><path d="M30 0L60 30L30 60L0 30Z" fill="${a}"/></pattern>`;
  case'planks':return w+`<path d="M0 15h60M0 30h60M0 45h60M20 0v15M50 15v15M10 30v15M40 45v15" stroke="${b}" stroke-width="2"/></pattern>`;
  case'deck':return w+`<path d="M15 0v60M30 0v60M45 0v60M0 0v60M7 20h8M22 44h8M37 12h8M52 36h8" stroke="${b}" stroke-width="2"/></pattern>`;
  case'tiles':return w+`<path d="M30 0v60M0 30h60" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>${[[0,0],[60,0],[0,60],[60,60],[30,30]].map(([x,y])=>`<path d="M${x} ${y-5}l5 5-5 5-5-5z" fill="${b}"/>`).join('')}</pattern>`;
  case'carpet':return w+`<path d="M30 20l10 10-10 10-10-10z" fill="none" stroke="${b}" stroke-width="2"/><circle cx="30" cy="30" r="2.5" fill="${b}"/>${[[0,0],[60,0],[0,60],[60,60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="${b}"/>`).join('')}</pattern>`;
  case'metal':return w+`<rect x="2" y="2" width="56" height="56" fill="none" stroke="${b}" stroke-width="2"/>${[[7,7],[53,7],[7,53],[53,53]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="${b}"/>`).join('')}</pattern>`;
  case'stairs':return w+`${[6,18,30,42,54].map(y=>`<path d="M0 ${y}h60" stroke="${b}" stroke-width="5"/>`).join('')}</pattern>`;
  case'hierba':return w+`${[[8,10],[30,6],[48,16],[16,30],[40,34],[6,48],[26,50],[50,52]].map(([x,y])=>`<path d="M${x} ${y+4}l2-5 2 5M${x+3} ${y+4}l3-4" stroke="${b}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('')}</pattern>`;
  case'tierra':return w+`${[[10,12,3],[42,8,2],[26,32,2.5],[50,42,3],[12,48,2],[36,54,1.5]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r+1}" ry="${r}" fill="${b}"/>`).join('')}<path d="M4 26q10-4 18 0M34 22q8 3 16 0" stroke="${b}" stroke-width="1.4" fill="none"/></pattern>`;
  case'adoquin':return`<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${b}"/>${[[1,1,28,13],[31,1,28,13],[1,16,13,13],[16,16,28,13],[46,16,13,13],[1,31,28,13],[31,31,28,13],[1,46,13,13],[16,46,28,13],[46,46,13,13]].map(([x,y,ww,hh])=>`<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="3" fill="${a}"/>`).join('')}</pattern>`;
  case'asfalto':return w+`${[[8,10],[24,40],[44,18],[52,48],[14,52],[36,6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4" fill="${b}"/>`).join('')}<path d="M0 59h60" stroke="${b}" stroke-width="2"/></pattern>`;
  case'agua':return w+`<path d="M4 16q6-6 12 0t12 0M32 44q6-6 12 0t12 0" stroke="${b}" stroke-width="2.5" fill="none" stroke-linecap="round"/></pattern>`;
  case'grava':return w+`${[[6,8],[18,14],[32,6],[46,12],[54,26],[12,26],[26,28],[40,34],[8,42],[22,48],[36,52],[50,46]].map(([x,y],k)=>`<circle cx="${x}" cy="${y}" r="${1.6+k%3*.6}" fill="${b}"/>`).join('')}</pattern>`;
  case'losas':return w+`<path d="M0 0h60v60H0z" fill="none" stroke="${b}" stroke-width="3"/><path d="M30 0v60M0 30h30" stroke="${b}" stroke-width="2"/></pattern>`;
  case'lona':return w+`<path d="M0 0h15v60H0zM30 0h15v60H30z" fill="${b}" opacity=".85"/></pattern>`;
  default:return w+`${[[9,12],[38,8],[22,40],[50,44],[14,52],[44,26]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6" fill="${b}"/>`).join('')}</pattern>`}}
const BACK={bosqueBg:['#355f3b','#2c5232'],aldeaBg:['#7fae62','#729f56'],ciudadBg:['#5d6068','#53565e'],puertoBg:['#4f98b5','#76bcd2'],cementerioBg:['#46603f','#3e563a'],feriaBg:['#8cb86a','#7fa95e'],snow:['#eef3f7','#d3dee8'],water:['#5fa9c0','#86c8da'],lawn:['#6fa35a','#659a51'],sky:['#bfe3f5','#d6eefa'],sand:['#f0dca8','#e2c98a'],cobble:['#a9a39c','#8d8780'],moor:['#7d6a7e','#6a5a6c'],forest:['#3f6e45','#355f3b'],roofs:['#7f8fa3','#6c7b8e']};
const bpx=(b,id,k)=>b.fx?backPat(id,k).replace(/#[0-9a-fA-F]{6}\b/g,b.bgfx||b.fx):b.floor===3?backPat(id,k).replace(/#[0-9a-fA-F]{6}\b/g,pxNear):b.floor===2?backPat(id,k).replace(/#[0-9a-fA-F]{6}\b/g,retroHex):b.floor?backPat(id,k).replace(/#[0-9a-fA-F]{6}\b/g,cyberHex):backPat(id,k);
const OUT_CAT=[['lawn','Césped'],['aldeaBg','Prado'],['bosqueBg','Bosque'],['forest','Arboleda'],['cementerioBg','Musgo'],['moor','Páramo'],['sand','Arena'],['water','Agua'],['puertoBg','Mar'],['snow','Nieve'],['cobble','Adoquín'],['ciudadBg','Asfalto'],['roofs','Tejados'],['sky','Cielo']];
const outTileOk=k=>typeof k==='string'&&(!!BACK[k]||/^t:p[0-9a-z]{4,16}$/.test(k));
function backPat(id,k){const[a,b]=BACK[k];const w=`<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${a}"/>`;
  if(k==='snow')return w+`${[[8,10],[40,6],[24,30],[52,38],[12,48],[36,52]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="${b}"/>`).join('')}</pattern>`;
  if(k==='water')return w+`<path d="M4 16q6-6 12 0t12 0M32 44q6-6 12 0t12 0" stroke="${b}" stroke-width="2.5" fill="none" stroke-linecap="round"/></pattern>`;
  if(k==='sky')return w+`<path d="M0 20h60M0 50h60" stroke="${b}" stroke-width="3"/></pattern>`;
  if(k==='sand')return w+`${[[10,12],[42,8],[26,34],[50,46],[14,50]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="${b}"/>`).join('')}</pattern>`;
  if(k==='cobble')return w+`${[[2,2,26,18],[30,2,28,18],[2,22,16,16],[20,22,22,16],[44,22,14,16],[2,40,28,18],[32,40,26,18]].map(([x,y,ww,hh])=>`<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="4" fill="#b8b2ab" stroke="${b}" stroke-width="2"/>`).join('')}</pattern>`;
  if(k==='moor')return w+`<path d="M8 14l3-6 3 6M38 30l3-6 3 6M18 48l3-6 3 6" stroke="#a88aa8" stroke-width="2" fill="none"/></pattern>`;
  if(k==='forest')return w+`<circle cx="15" cy="15" r="3" fill="${b}"/><circle cx="45" cy="40" r="4" fill="${b}"/></pattern>`;
  if(k==='bosqueBg')return w+`<circle cx="15" cy="15" r="3" fill="${b}"/><circle cx="45" cy="40" r="4" fill="${b}"/><circle cx="30" cy="52" r="2" fill="${b}"/></pattern>`;
  if(k==='aldeaBg'||k==='feriaBg'||k==='cementerioBg')return w+`${[[8,10],[40,14],[22,36],[50,44],[10,52]].map(([x,y])=>`<path d="M${x} ${y+4}l2-5 2 5" stroke="${b}" stroke-width="1.6" fill="none"/>`).join('')}</pattern>`;
  if(k==='ciudadBg')return w+`<path d="M0 30h60" stroke="#e8e5ea" stroke-width="2" stroke-dasharray="10 10" opacity=".55"/></pattern>`;
  if(k==='puertoBg')return w+`<path d="M4 16q6-6 12 0t12 0M32 44q6-6 12 0t12 0" stroke="${b}" stroke-width="2.5" fill="none" stroke-linecap="round"/></pattern>`;
  if(k==='roofs')return w+`<path d="M15 0v60M30 0v60M45 0v60" stroke="${b}" stroke-width="2"/></pattern>`;
  return w+`<rect width="30" height="60" fill="${b}"/></pattern>`}
// decoración de fuera del mapa que añade la versión 2 del generador
const V2DECO={bosqueBg:['abeto','setas','helechos','abeto'],aldeaBg:['olivo','girasoles','colmenas','tractor','calabazas','carretilla'],ciudadBg:['cocheX','furgoneta','moto','cabina','hidrante','buzon','bicicleta','cocheX'],cementerioBg:['rosal','olivo','rosal'],feriaBg:['columpio','carruaje','bicicleta','olivo']};
const DECO={
nube:`<path d="M12 40c-6 0-8-10 0-11 0-8 10-11 14-5 4-7 16-6 17 2 8-1 10 10 3 14z" fill="#fff" stroke="#9fc9df" stroke-width="2"/>`,
lapida:`<path d="M20 50V24a10 10 0 0 1 20 0v26z" fill="#b8b2ab" stroke="${INK}" stroke-width="2"/><path d="M30 26v12M25 31h10" stroke="#7d7a86" stroke-width="2.5"/><rect x="16" y="48" width="28" height="5" fill="#8d8780" stroke="${INK}" stroke-width="1.5"/>`,
farola:`<circle cx="30" cy="30" r="16" fill="#f6d98b" opacity=".35"/><circle cx="30" cy="30" r="7" fill="#f6d98b" stroke="${INK}" stroke-width="2"/><circle cx="30" cy="30" r="2.5" fill="${INK}"/>`,
brezo:`${[[16,22],[38,18],[26,40],[46,42]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#9a6aa0" stroke="${INK}" stroke-width="1.5"/><circle cx="${x-2}" cy="${y-2}" r="2" fill="#c9a0d0"/>`).join('')}`,
roca:`<path d="M10 46l6-18 14-8 14 6 6 20z" fill="#9a97a6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M22 30l8 6" stroke="#7d7a86" stroke-width="2"/>`,
arbol:`<circle cx="32" cy="34" r="20" fill="#2a4a2e" opacity=".5"/><circle cx="30" cy="30" r="19" fill="#4f8a3c" stroke="${INK}" stroke-width="2"/><circle cx="24" cy="24" r="7" fill="#6fb35a"/>`,
chimeneaT:`<rect x="18" y="16" width="24" height="28" fill="#b5654f" stroke="${INK}" stroke-width="2"/><path d="M18 26h24M18 36h24M30 16v10M24 26v10M36 26v10" stroke="#8f4a3a" stroke-width="1.5"/>${[22,30,38].map(x=>`<rect x="${x-3}" y="9" width="6" height="8" rx="1" fill="#d97a4a" stroke="${INK}" stroke-width="1.5"/>`).join('')}`,
pozo:`<circle cx="30" cy="30" r="19" fill="#b8b2ab" stroke="${INK}" stroke-width="2.5"/><circle cx="30" cy="30" r="12" fill="#2f4f6a" stroke="${INK}" stroke-width="2"/><path d="M10 30h40" stroke="#6b3e26" stroke-width="4"/>`,
pino:`<path d="M30 6l13 19h-6l10 17H13l10-17h-6z" fill="#3f7a55" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M30 6l5 8h-10zM24 26l6 4 6-4" fill="#fff" stroke="#fff" stroke-width="1"/><rect x="27" y="42" width="6" height="9" fill="#6e4426" stroke="${INK}" stroke-width="2"/>`,
montículo:`<path d="M8 44c6-12 16-16 22-16s16 4 22 16z" fill="#fff" stroke="#c4d2de" stroke-width="2"/>`,
humo:`<circle cx="44" cy="40" r="9" fill="#c9c6cf" stroke="#8d8794" stroke-width="2"/><circle cx="30" cy="28" r="11" fill="#dcd9e0" stroke="#8d8794" stroke-width="2"/><circle cx="14" cy="14" r="8" fill="#eeecf1" stroke="#8d8794" stroke-width="2"/>`,
nenufar:`<path d="M30 30m-11 0a11 11 0 1 0 22 0a11 11 0 1 0-22 0" fill="#5fa046" stroke="${INK}" stroke-width="2"/><path d="M30 30l11-3" stroke="#5fa9c0" stroke-width="4"/><circle cx="26" cy="27" r="4" fill="#f3b6c8" stroke="${INK}" stroke-width="1.5"/>`,
juncos:`<path d="M22 52c0-14 2-24 4-34M30 52c0-16 0-26 0-38M38 52c0-14-2-22-5-32" stroke="#4f8a3c" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="30" cy="16" rx="3" ry="7" fill="#8a5a3c"/>`,
rueda:`<circle cx="30" cy="30" r="25" fill="#b3122a" stroke="${INK}" stroke-width="2.5"/>${[0,1,2,3,4,5].map(k=>{const a=k*Math.PI/3;return`<path d="M30 30L${(30+22*Math.cos(a)).toFixed(1)} ${(30+22*Math.sin(a)).toFixed(1)}" stroke="#fbf3dc" stroke-width="3"/>`}).join('')}<circle cx="30" cy="30" r="6" fill="#fbf3dc" stroke="${INK}" stroke-width="2"/>`,
seto:`<circle cx="20" cy="34" r="12" fill="#4f8a3c" stroke="${INK}" stroke-width="2"/><circle cx="38" cy="30" r="13" fill="#5fa046" stroke="${INK}" stroke-width="2"/><circle cx="30" cy="22" r="10" fill="#6fb35a" stroke="${INK}" stroke-width="2"/>`,
tejado:`<rect x="6" y="6" width="48" height="48" fill="#c9633a" stroke="${INK}" stroke-width="2"/><path d="M6 30h48" stroke="${INK}" stroke-width="2"/>${[12,18,24].map(y=>`<path d="M6 ${y}h48M6 ${y+24}h48" stroke="#a84a2a" stroke-width="1.5"/>`).join('')}<rect x="38" y="10" width="8" height="10" fill="#8f4a3a" stroke="${INK}" stroke-width="1.5"/>`,
edificio:`<rect x="3" y="3" width="54" height="54" fill="#9aa0aa" stroke="${INK}" stroke-width="2"/><rect x="10" y="10" width="40" height="40" fill="#b8bcc4" stroke="#7d828c" stroke-width="1.5"/><rect x="16" y="16" width="10" height="8" fill="#7d828c"/><circle cx="40" cy="38" r="5" fill="#7d828c"/>`,
coche:`<rect x="14" y="6" width="32" height="48" rx="8" fill="#c9475c" stroke="${INK}" stroke-width="2"/><rect x="18" y="14" width="24" height="9" rx="2" fill="#c8d6ef" stroke="${INK}" stroke-width="1.5"/><rect x="18" y="38" width="24" height="8" rx="2" fill="#c8d6ef" stroke="${INK}" stroke-width="1.5"/>`,
barquito:`<path d="M10 34h40l-6 10H16z" fill="#fbf8f4" stroke="${INK}" stroke-width="2"/><path d="M30 34V10l14 20z" fill="#e8dcc6" stroke="${INK}" stroke-width="2"/><path d="M30 14l-11 16h11" fill="#d64545" stroke="${INK}" stroke-width="2"/>`,
gaviota:`<path d="M14 30q8-8 16 0q8-8 16 0" stroke="#fbf8f4" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M14 30q8-8 16 0q8-8 16 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/>`,
cipresD:`<path d="M30 4c10 12 12 30 8 46-2 6-14 6-16 0-4-16-2-34 8-46z" fill="#2f5a3a" stroke="${INK}" stroke-width="2"/>`,
banderines:`<path d="M0 14q30 14 60 0" stroke="${INK}" stroke-width="1.5" fill="none"/>${[6,18,30,42,54].map((x,k)=>`<path d="M${x-5} ${16+Math.round(6*Math.sin(x/60*Math.PI))}h10l-5 9z" fill="${['#d64545','#f6d98b','#3f6fa8','#5fa046','#e57ab8'][k]}" stroke="${INK}" stroke-width="1.2"/>`).join('')}`,
globo:`<path d="M30 40v14" stroke="${INK}" stroke-width="1.5"/><ellipse cx="30" cy="26" rx="11" ry="14" fill="#e57ab8" stroke="${INK}" stroke-width="2"/><path d="M25 20q2-4 6-5" stroke="#fff" stroke-width="2" fill="none"/>`,
flores:`${[[18,20,'#f3b6c8'],[40,18,'#f6d98b'],[28,38,'#e57ab8'],[46,42,'#fff'],[14,46,'#f6d98b']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="${INK}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="1.6" fill="#d9921a"/>`).join('')}`};
function pawn(p,color,ring,sel){if(window.MTHEME==='pixel')return pawnPx(p,color,ring,sel);return`${sel?`<ellipse cx="30" cy="52" rx="20" ry="7" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 4"/>`:''}${ring?`<ellipse cx="30" cy="52" rx="19" ry="6.5" fill="none" stroke="#e01b3c" stroke-width="4"/>`:''}<ellipse cx="30" cy="52" rx="14" ry="4.5" fill="rgba(43,32,40,.35)"/><path d="M30 9a9 9 0 0 1 6 15.7C42 27 45 34 45 41.5C45 47 42 50 38 51H22C18 50 15 47 15 41.5C15 34 18 27 24 24.7A9 9 0 0 1 30 9Z" fill="${color}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="27" cy="15" r="2.5" fill="#fff" opacity=".45"/>${p?`<text x="30" y="45" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-weight="800" font-size="15" fill="#fff" stroke="#1b1820" stroke-width="3.4" paint-order="stroke">${p}</text>`:''}`}
function evMarker(n){return`<path d="M12 50L22 12h16l10 38z" fill="#f2c230" stroke="#2b2028" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 44h32" stroke="#2b2028" stroke-width="2"/><text x="30" y="37" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="17" fill="#2b2028">${n}</text>`}
function corpse(color){if(window.MTHEME==='pixel')return corpsePx(color);return`<path d="M14 40c-6 2-6 9 1 11 5 2 9-1 14 1s12 3 16-1c4-5-1-10-7-9-6 0-8-4-14-3-4 0-6 0-10 1z" fill="#b3122a" opacity=".9"/><g transform="rotate(-80 30 34)"><path d="M30 9a9 9 0 0 1 6 15.7C42 27 45 34 45 41.5C45 47 42 50 38 51H22C18 50 15 47 15 41.5C15 34 18 27 24 24.7A9 9 0 0 1 30 9Z" fill="${color}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></g>`}
const WICON={
hoja:`<path d="M15 45L40 14l6 5-25 30z" fill="#d9dde4" stroke="${INK}" stroke-width="2"/><path d="M12 44l9 9" stroke="#6b3e26" stroke-width="7" stroke-linecap="round"/><path d="M10 40l12 12" stroke="#c9a14a" stroke-width="3"/>`,
pistola:`<path d="M9 21h36v9H25l-3 19h-10l3-19h-6z" fill="#3b3440" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="30" cy="30" r="3.5" fill="#9a97a6"/>`,
frasco:`<path d="M25 9h10v8l9 11v21a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V28l9-11z" fill="#8fd0a0" stroke="${INK}" stroke-width="2"/><path d="M25 37l10 8M35 37l-10 8" stroke="${INK}" stroke-width="2.5"/>`,
cuerda:`${[17,11,5].map(r=>`<circle cx="30" cy="28" r="${r}" fill="none" stroke="#c9a36b" stroke-width="4"/>`).join('')}<path d="M44 34c6 6 2 14-6 18" stroke="#c9a36b" stroke-width="4" fill="none"/>`,
vela:`<ellipse cx="30" cy="50" rx="13" ry="4" fill="#c9a14a" stroke="${INK}" stroke-width="2"/><path d="M30 50V30" stroke="#c9a14a" stroke-width="5"/><rect x="25" y="16" width="10" height="16" fill="#fbf8f2" stroke="${INK}" stroke-width="2"/><path d="M30 6c-4 5 0 9 0 9s4-4 0-9z" fill="#f29a38"/>`,
llave:`<path d="M16 46L38 24" stroke="#9a97a6" stroke-width="8" stroke-linecap="round"/><circle cx="41" cy="20" r="9" fill="#9a97a6" stroke="${INK}" stroke-width="2"/><rect x="38" y="10" width="7" height="9" fill="#fffaf2"/>`,
palo:`<path d="M14 48L44 14" stroke="#55505c" stroke-width="6" stroke-linecap="round"/><path d="M44 14l5 7" stroke="#55505c" stroke-width="5" stroke-linecap="round"/>`,
dardo:`<path d="M12 48L44 16" stroke="#6b3e26" stroke-width="3"/><path d="M44 16l6-6-2 8z" fill="#9a97a6" stroke="${INK}" stroke-width="1.5"/><path d="M12 48l-2-8 6 2zM12 48l8 2-2-6z" fill="#e7a3ae" stroke="${INK}" stroke-width="1.5"/>`,
libro:`<rect x="14" y="12" width="32" height="38" rx="2" fill="#7a2e3a" stroke="${INK}" stroke-width="2"/><path d="M30 20v18M23 27h14" stroke="#c9a14a" stroke-width="3"/><path d="M14 46h32" stroke="#fbf3dc" stroke-width="3"/>`};
function weaponToken(icon,sel){return`${sel?`<circle cx="30" cy="30" r="26" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 4"/>`:''}<rect x="9" y="11" width="42" height="42" rx="8" fill="rgba(43,32,40,.3)"/><rect x="9" y="8" width="42" height="42" rx="8" fill="#f3e6c4" stroke="${INK}" stroke-width="2.5"/><g transform="translate(11 10) scale(.64)">${WICON[icon]||WICON.hoja}</g>`}
function weaponCard(G){return`<div class="pol" style="--r:-1.2deg"><div class="ph"><svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="#f3e6c4"/><g transform="translate(6 6) scale(.8)">${WICON[G.weapon.icon]||WICON.hoja}</g></svg></div><span>Arma</span><i class="seal" style="--c:#7a1f24">⚔</i></div>`}
function hash(a,b){let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296}
const PILLS={};
const FLATOB=new Set(['alfombra','agua','pasadera','barca','boya','juncos']);
// baldosas de suelo pintadas por los autores (creador de casos): id -> cadena comprimida de 12×12, como las de px.js
const TILES={};
function tilePat(id,tid,b){const g=pxDecode(TILES[tid]),tf=b.floor===3?null:b.fx?b.fx:b.floor===2?retroHex:b.floor?cyberHex:null,cols=PXPAL.map(c=>tf?tf(c):c);
  const n={};g.forEach(v=>{if(v>=0)n[v]=(n[v]||0)+1});const base=Object.keys(n).sort((x,y)=>n[y]-n[x])[0]|0;
  return`<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${cols[base]}"/><g shape-rendering="crispEdges">${pxGrid(g,cols,12,5)}</g></pattern>`}
function boardSVG(G,place,opt={}){const b=bt();
  const N=G.N,PD=opt.big?42:PAD,S=N*CS,T=S+PD*2,R=G.room,M=G.mask,who=Array(N*N).fill(-1),uid='b'+G.seed;place.forEach((i,p)=>{if(i>=0)who[i]=p});
  const bad=opt.bad||new Set(),xy=i=>[(i%N)*CS,Math.floor(i/N)*CS],sc=G.scen&&SCEN[G.scen]&&SCEN[G.scen].bg?SCEN[G.scen]:null;
  const rk=r=>r.tile&&TILES[r.tile]?'t_'+r.tile:r.th,ths=[...new Set(G.rooms.map(rk))];
  let s=`<svg viewBox="0 0 ${T} ${T}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Plano"${opt.minw?` style="min-width:${opt.minw}px"`:''}><defs>${ths.map(th=>th.startsWith('t_')?tilePat(uid+th,th.slice(2),b):b.floor===3?patPx(uid+th,THEMES[th].f,pxPair(THEMES[th].c)):patDef(uid+th,THEMES[th].f,b.fx?THEMES[th].c.map(b.fx):b.floor===2?THEMES[th].c.map(retroHex):b.floor?THEMES[th].c.map(cyberHex):THEMES[th].c)).join('')}${b.floor===3?patPx(uid+'stairs','stairs',pxPair(['#d9c6b0','#a8744a'])):patDef(uid+'stairs','stairs',['#d9c6b0','#a8744a'])}${sc?bpx(b,uid+'bg',{island:'water',churchyard:'lawn',street:'cobble',snowabbey:'snow'}[sc.bg]||sc.bg)+bpx(b,uid+'sand','sand')+bpx(b,uid+'court',sc.bg==='snowabbey'?'snow':'cobble'):''}<pattern id="${uid}grain" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="3" cy="5" r=".8" fill="#6b4e16" opacity=".18"/><circle cx="15" cy="2" r=".6" fill="#6b4e16" opacity=".14"/><circle cx="10" cy="16" r=".9" fill="#6b4e16" opacity=".16"/><circle cx="21" cy="20" r=".7" fill="#6b4e16" opacity=".14"/><circle cx="19" cy="10" r=".5" fill="#fff" opacity=".25"/></pattern>${b.defs?b.defs(uid):''}<filter id="${uid}sat"><feColorMatrix type="saturate" values="${b.sat}"/></filter><filter id="${uid}sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="0" flood-color="${INK}" flood-opacity=".3"/></filter></defs><rect width="${T}" height="${T}" rx="${window.MTHEME==='cozy'?14:b.floor===3?0:6}" fill="${b.frame}"/>${b.floor===3?`<rect x="3" y="3" width="${T-6}" height="${T-6}" fill="none" stroke="#3a4466" stroke-width="3" shape-rendering="crispEdges"/>`:b.frameLine?`<rect x="1.5" y="1.5" width="${T-3}" height="${T-3}" rx="5" fill="none" stroke="${b.frameLine}" stroke-opacity=".55" stroke-width="1.2"/>`:''}<g transform="translate(${PD} ${PD})"><g${b.gf?` filter="url(#${uid}${b.gf})"`:b.sat<1?` filter="url(#${uid}sat)"`:''}>`;
  if(sc)s+=`<rect x="-4" y="-4" width="${S+8}" height="${S+8}" rx="6" fill="url(#${uid}bg)"/>`;
  if(G.outT){const used=[...new Set(G.outT.filter((k,i)=>k&&!G.mask[i]&&outTileOk(k)))];const pid=k=>uid+'o_'+k.replace(/[^a-z0-9]/gi,'');
    s+=`<defs>${used.map(k=>k.startsWith('t:')?(TILES[k.slice(2)]?tilePat(pid(k),k.slice(2),b):''):bpx(b,pid(k),k)).join('')}</defs>`;
    G.outT.forEach((k,i)=>{if(k&&!G.mask[i]&&outTileOk(k)&&(!k.startsWith('t:')||TILES[k.slice(2)])){const x=(i%N)*CS,y=Math.floor(i/N)*CS;s+=`<rect x="${x}" y="${y}" width="${CS+.5}" height="${CS+.5}" fill="url(#${pid(k)})"/>`}})}
  for(const h of G.hulls||[])s+=`<path d="${h}" fill="#fbf8f4" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="${h}" fill="none" stroke="#b3122a" stroke-width="2" transform="translate(0 3)" opacity=".7"/>`;
  for(let i=0;i<N*N;i++){if(!M[i])continue;const[x,y]=xy(i);s+=`<rect x="${x}" y="${y}" width="${CS}" height="${CS}" fill="url(#${uid}${G.ov[i]||rk(G.rooms[R[i]])})"/>`}
  // líneas finas entre casillas jugables
  let g='';for(let i=0;i<N*N;i++){if(!M[i])continue;const[x,y]=xy(i),c=i%N,r=Math.floor(i/N);if(c<N-1&&M[i+1]&&R[i]===R[i+1])g+=`M${x+CS} ${y}v${CS}`;if(r<N-1&&M[i+N]&&R[i]===R[i+N])g+=`M${x} ${y+CS}h${CS}`}
  s+=`<path d="${g}" stroke="${INK}" stroke-opacity=".28" stroke-width="1.2"/>`;
  // decoración exterior
  if(sc){
    // patios interiores: casillas fuera de juego que no conectan con el borde
    const outside=new Set(),st=[];for(let i=0;i<N*N;i++){const r=Math.floor(i/N),c=i%N;if(!M[i]&&(r===0||c===0||r===N-1||c===N-1)){outside.add(i);st.push(i)}}
    while(st.length){const x=st.pop();for(const j of nbs(N,x))if(!M[j]&&!outside.has(j)){outside.add(j);st.push(j)}}
    const near8=i=>{const r=Math.floor(i/N),c=i%N;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=c+dc;if(rr>=0&&cc>=0&&rr<N&&cc<N&&M[rr*N+cc])return true}return false};
    const church=new Set(['altarT','crucero','nave','portico']);
    for(let i=0;i<N*N;i++){if(M[i]||(G.outT&&G.outT[i])||(G.outO&&G.outO[i]!=null))continue;const[x,y]=xy(i),h=hash(G.seed,i),r=Math.floor(i/N),c=i%N,court=!outside.has(i);let d=null;
      if(court){s+=`<rect x="${x}" y="${y}" width="${CS}" height="${CS}" fill="url(#${uid}court)"/>`;
        const cn=nbs(N,i).filter(j=>!M[j]).length;d=cn===4?(sc.bg==='snowabbey'||sc.bg==='roofs'?'pozo':'fuente'):sc.bg==='street'?null:h<.4?(sc.bg==='snowabbey'?'pino':'seto'):null}
      else if(sc.out){const bg=sc.bg;d=bg==='bosqueBg'?(h<.42?'pino':h<.8?'arbol':null):bg==='aldeaBg'?(h<.28?'tejado':h<.45?'seto':h<.58?'flores':h<.68?'arbol':null):bg==='ciudadBg'?(near8(i)?(h<.22?'farola':h<.34?'coche':null):(h<.75?'edificio':h<.9?'coche':null)):bg==='puertoBg'?(h<.12?'barquito':h<.24?'gaviota':null):bg==='cementerioBg'?(h<.3?'lapida':h<.5?'cipresD':h<.6?'seto':null):(h<.22?'globo':h<.4?'banderines':h<.55?'arbol':null)}
      else if(sc.bg==='island'){if(near8(i)){s+=`<rect x="${x}" y="${y}" width="${CS}" height="${CS}" fill="url(#${uid}sand)"/>`;d=h<.18?'palmera':h<.3?'sombrilla':null}else d=h<.12?'nenufar':null}
      else if(G.scen==='tren'){if(r<=1&&c<=1&&M[r*N+c+1])d='humo';else d=h<.34?'pino':h<.5?'montículo':null}
      else if(sc.bg==='water')d=h<.16?'nenufar':h<.3?'juncos':null;
      else if(sc.bg==='sky')d=h<.35?'nube':null;
      else if(sc.bg==='churchyard')d=nbs(N,i).some(j=>M[j]&&church.has(G.rooms[R[j]].th))||h<.15?(h<.7?'lapida':null):h<.45?'seto':h<.6?'flores':null;
      else if(sc.bg==='street')d=h<.18?'farola':null;
      else if(sc.bg==='moor')d=h<.35?'brezo':h<.5?'roca':null;
      else if(sc.bg==='snowabbey')d=h<.3?'pino':h<.42?'montículo':null;
      else if(sc.bg==='forest')d=h<.65?'arbol':null;
      else if(sc.bg==='roofs')d=h<.3?'chimeneaT':null;
      else d=h<.45?'seto':h<.65?'flores':null;
      if(!court&&sc.out&&G.opts&&G.opts.v===2&&V2DECO[sc.bg]){const h2=hash(G.seed,i+977),L=V2DECO[sc.bg],city=sc.bg==='ciudadBg';if(h2<.3&&(!city||near8(i)))d=L[Math.floor(h2/.3*L.length)%L.length]}
      if(d)s+=`<g transform="translate(${x} ${y})" filter="url(#${uid}sh)"${sc.out?' opacity=".82"':''}>${sc.out&&(d==='pino'||d==='arbol')?OB[d][4]:d==='fuente'?OB.fuente[4]:d==='palmera'?OB.palmera[4]:d==='sombrilla'?OB.sombrilla[4]:DECO[d]||(OB[d]&&OB[d][4])||''}</g>`}}
  if(G.outO)G.outO.forEach((o,i)=>{if(o&&!M[i]&&OB[o]&&!OB[o][3]){const[x,y]=xy(i);s+=`<g transform="translate(${x} ${y})" filter="url(#${uid}sh)">${OB[o][4]}</g>`}});
  for(let i=0;i<N*N;i++){const o=G.obj[i];if(!o)continue;const[x,y]=xy(i);s+=`<g transform="translate(${x} ${y})"${FLATOB.has(o)?'':` filter="url(#${uid}sh)"`}>${OB[o][4]}</g>`}
  // muros: entre salas y en el borde de la zona jugable
  let w='';const out=j=>j<0||!M[j];
  for(let i=0;i<N*N;i++){if(!M[i])continue;const[x,y]=xy(i),c=i%N,r=Math.floor(i/N);
    const up=r?i-N:-1,dn=r<N-1?i+N:-1,lf=c?i-1:-1,rt=c<N-1?i+1:-1;
    if(out(rt)||R[rt]!==R[i])w+=`M${x+CS} ${y}V${y+CS}`;if(out(dn)||R[dn]!==R[i])w+=`M${x} ${y+CS}H${x+CS}`;
    if(out(lf))w+=`M${x} ${y}V${y+CS}`;if(out(up))w+=`M${x} ${y}H${x+CS}`}
  s+='</g>';
  if(b.overlay)s+=`<rect x="-4" y="-4" width="${S+8}" height="${S+8}" fill="${b.overlay[0]}" opacity="${b.overlay[1]}" style="mix-blend-mode:multiply"/>`;
  if(b.grain)s+=`<rect x="-4" y="-4" width="${S+8}" height="${S+8}" fill="url(#${uid}grain)" opacity="${b.grain}"/>`;
  if(b.post)s+=b.post(uid,S);
  if(sc&&sc.out){let wi='',wo='',ww='';for(let i=0;i<N*N;i++){if(!M[i])continue;const[x,y]=xy(i),c=i%N,r=Math.floor(i/N),up=r?i-N:-1,dn=r<N-1?i+N:-1,lf=c?i-1:-1,rt=c<N-1?i+1:-1;
      const ind=j=>THEMES[G.rooms[R[i]].th].indoor||(j>=0&&M[j]&&THEMES[G.rooms[R[j]].th].indoor);
      if(out(rt))wo+=`M${x+CS} ${y}V${y+CS}`;if(!out(rt)&&R[rt]!==R[i])ind(rt)?ww+=`M${x+CS} ${y}V${y+CS}`:wi+=`M${x+CS} ${y}V${y+CS}`;if(out(dn))wo+=`M${x} ${y+CS}H${x+CS}`;if(!out(dn)&&R[dn]!==R[i])ind(dn)?ww+=`M${x} ${y+CS}H${x+CS}`:wi+=`M${x} ${y+CS}H${x+CS}`;
      if(THEMES[G.rooms[R[i]].th].indoor){if(out(rt))ww+=`M${x+CS} ${y}V${y+CS}`;if(out(dn))ww+=`M${x} ${y+CS}H${x+CS}`;if(out(lf))ww+=`M${x} ${y}V${y+CS}`;if(out(up))ww+=`M${x} ${y}H${x+CS}`}
      if(out(lf))wo+=`M${x} ${y}V${y+CS}`;if(out(up))wo+=`M${x} ${y}H${x+CS}`}
    s+=`<path d="${wo}" stroke="${b.wall}" stroke-width="5" stroke-linecap="round" stroke-opacity=".75"/><path d="${wi}" stroke="${b.wall}" stroke-width="5" stroke-linecap="round" stroke-opacity=".22"/><path d="${wi}" stroke="${b.zone||'#fffaf0'}" stroke-width="2.4" stroke-dasharray="7 6" stroke-linecap="round" stroke-opacity=".9"/><path d="${ww}" stroke="${b.wall}" stroke-width="7" stroke-linecap="square"/>${b.wallLine?`<path d="${ww}" stroke="${b.wallLine}" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="square"/>`:''}`}
  else s+=`<path d="${w}" stroke="${b.wall}" stroke-width="7" stroke-linecap="square"/>${b.wallLine?`<path d="${w}" stroke="${b.wallLine}" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="square"/>`:''}`;
  for(const[side,k]of G.doors){const m=k*CS+CS/2,h=`rx="${b.floor===3?0:5}" fill="${b.door}" stroke="${INK}" stroke-width="2.5"`;
    s+=side===0?`<rect x="${m-13}" y="-12" width="26" height="11" ${h}/>`:side===1?`<rect x="${S+1}" y="${m-13}" width="11" height="26" ${h}/>`:side===2?`<rect x="${m-13}" y="${S+1}" width="26" height="11" ${h}/>`:`<rect x="-12" y="${m-13}" width="11" height="26" ${h}/>`}
  G.rooms.forEach((rm,k)=>{let best=null;for(let r=0;r<N;r++){let run=0;for(let c=0;c<=N;c++){if(c<N&&R[r*N+c]===k&&!G.ov[r*N+c])run++;else{if(run&&(!best||run>best.len||(run===best.len&&r>best.r)))best={r,len:run,c0:c-run};run=0}}}
    if(!best)return;const t=rm.n[2].toUpperCase(),wd=t.length*(b.pill==='round'?8:8.6)+22,cx=Math.min(S-wd/2+6,Math.max(wd/2-6,(best.c0+best.len/2)*CS)),cy=(best.r+1)*CS-1;
    if(b.pill==='cart')s+=`<rect x="${cx-wd/2}" y="${cy-10.5}" width="${wd}" height="21" rx="3" fill="#f6ecd4" stroke="${INK}" stroke-width="2"/><rect x="${cx-wd/2+3}" y="${cy-7.5}" width="${wd-6}" height="15" rx="1.5" fill="none" stroke="#b08d3c" stroke-width="1"/><text x="${cx}" y="${cy+4.6}" text-anchor="middle" font-family="${b.font}" font-weight="700" font-size="12.5" letter-spacing=".6" fill="${INK}">${t}</text>`;
    else if(b.pill==='arcade'){const ta=t.normalize('NFD').replace(/[\u0300-\u036f]/g,''),w2=ta.length*9+16;s+=`<rect x="${cx-w2/2}" y="${cy-10}" width="${w2}" height="20" fill="#07030f" fill-opacity=".9" stroke="#ff4fd8" stroke-width="1.5"/><text x="${cx}" y="${cy+4.2}" text-anchor="middle" font-family="${b.font}" font-size="8.5" fill="#ffd23f">${ta}</text>`}
    else if(b.pill==='pixel'){const w2=t.length*8.4+18;s+=`<g shape-rendering="crispEdges"><rect x="${cx-w2/2-2}" y="${cy-11}" width="${w2+4}" height="22" fill="#181425"/><rect x="${cx-w2/2}" y="${cy-9}" width="${w2}" height="18" fill="#3a4466"/><rect x="${cx-w2/2}" y="${cy-9}" width="${w2}" height="2" fill="#5a6988"/><rect x="${cx-w2/2}" y="${cy+7}" width="${w2}" height="2" fill="#262b44"/></g><text x="${cx}" y="${cy+4}" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="8" fill="#ead4aa">${t}</text>`}
    else if(PILLS[b.pill])s+=PILLS[b.pill](t,cx,cy,k,b);
    else if(b.pill==='neon')s+=`<rect x="${cx-wd/2}" y="${cy-10.5}" width="${wd}" height="21" rx="2" fill="#141a26" fill-opacity=".92" stroke="#4fd8ef" stroke-width="1"/><path d="M${cx-wd/2+4} ${cy+7.5}h10" stroke="#4fd8ef" stroke-width="2"/><text x="${cx}" y="${cy+4.8}" text-anchor="middle" font-family="${b.font}" font-weight="700" font-size="13.5" letter-spacing="1.2" fill="#dfeaf7">${t}</text>`;
    else if(b.pill==='tape'){const x0=cx-wd/2,x1=cx+wd/2;s+=`<path d="M${x0} ${cy-10}l3 2-2 2 2 2-3 2 2 2-2 2 3 2H${x1}l-3-2 2-2-2-2 3-2-2-2 2-2-3-2z" fill="#efe3b8" opacity=".95" transform="rotate(${(k%3)-1} ${cx} ${cy})"/><text x="${cx}" y="${cy+4.5}" text-anchor="middle" font-family="${b.font}" font-size="13" fill="#141414" transform="rotate(${(k%3)-1} ${cx} ${cy})">${t}</text>`}
    else s+=`<rect x="${cx-wd/2}" y="${cy-10}" width="${wd}" height="20" rx="10" fill="#fffaf2" stroke="${INK}" stroke-width="2"/><text x="${cx}" y="${cy+5}" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="600" font-size="14" fill="${INK}">${t}</text>`});
  if(G.evidence&&opt.hit!==undefined)G.evidence.forEach(e=>{const[x,y]=xy(e.cell);s+=`<g transform="translate(${x+25} ${y}) scale(.6)">${evMarker(e.n)}</g>`});
  if(opt.notes)for(const[i,ps]of opt.notes){if(who[i]>=0||!ps.length)continue;const[x,y]=xy(i);ps.slice(0,6).forEach((p,k)=>{const pp=G.people[p]||{ini:'⚔',color:'#b3122a'};s+=`<text x="${x+11+(k%3)*19}" y="${y+22+Math.floor(k/3)*22}" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-weight="900" font-size="19" fill="${pp.color}" stroke="#fff" stroke-width="4" paint-order="stroke">${p===N?'⚔':pp.ini||'†'}</text>`})}
  if(opt.marks&&b.floor===3)opt.marks.forEach(i=>{if(who[i]<0){const[x,y]=xy(i);s+=pxX(x,y,b.mark)}});
  else if(opt.marks)opt.marks.forEach(i=>{if(who[i]<0){const[x,y]=xy(i);s+=`<path d="M${x+18} ${y+18}l24 24M${x+42} ${y+18}l-24 24" stroke="${b.markHalo||'#fffaf2'}" stroke-width="11" stroke-linecap="round"/><path d="M${x+18} ${y+18}l24 24M${x+42} ${y+18}l-24 24" stroke="${b.mark}" stroke-width="6" stroke-linecap="round"/>`}});
  for(let i=0;i<N*N;i++){const p=who[i];if(p<0)continue;const[x,y]=xy(i);if(p===N){s+=`<g transform="translate(${x} ${y})">${weaponToken(G.weapon.icon,opt.sel===N)}</g>`;continue}s+=`<g transform="translate(${x} ${y})">${p===0||(opt.dead&&opt.dead.includes(p))?corpse(G.people[p].color):pawn(G.people[p].ini,G.people[p].color,bad.has(p),opt.sel===p)}</g>`}
  if(opt.cell>=0){const[x,y]=xy(opt.cell);s+=b.floor===3?`<g shape-rendering="crispEdges"><rect x="${x+3}" y="${y+3}" width="${CS-6}" height="${CS-6}" fill="rgba(255,255,255,.22)" stroke="#181425" stroke-width="6"/><rect x="${x+3}" y="${y+3}" width="${CS-6}" height="${CS-6}" fill="none" stroke="#fee761" stroke-width="3" stroke-dasharray="6 6"/></g>`:`<rect x="${x+3}" y="${y+3}" width="${CS-6}" height="${CS-6}" rx="7" fill="rgba(255,255,255,.28)" stroke="${INK}" stroke-width="6"/><rect x="${x+3}" y="${y+3}" width="${CS-6}" height="${CS-6}" rx="7" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 5"/>`}
  if(opt.hit)for(let i=0;i<N*N;i++){if(!M[i])continue;const[x,y]=xy(i);s+=`<rect class="hit" data-i="${i}" x="${x}" y="${y}" width="${CS}" height="${CS}" fill="transparent"/>`}
  s+='</g>';
  {const big=!!opt.big,fs=b.floor===3?(big?14:9):big?21:11,bc=(PD-12)/2,col=big?(b.frameLine||'#f3e7cc'):(b.frameLine||'#f3e7cc'),op=big?1:.78,fw=big?700:400;
    for(let k=0;k<N;k++){const m=PD+k*CS+CS/2;
      s+=`<text x="${m}" y="${bc+fs*.36}" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-size="${fs}" font-weight="${fw}" fill="${col}" fill-opacity="${op}">${'ABCDEFGHIJKL'[k]}</text>`;
      s+=`<text x="${bc}" y="${m+fs*.36}" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-size="${fs}" font-weight="${fw}" fill="${col}" fill-opacity="${op}">${k+1}</text>`}}
  if(b.floor===3)s=s.split('font-weight="900" font-size="19"').join('font-size="13"');
  return (s+'</svg>').split(INK).join(b.ink).split('font-family="Playfair Display,Georgia,serif"').join(`font-family="${b.font}"`);
}
let AVSEQ=0;
/* estilo cyberpunk: viste a cualquier personaje a la moda de la ciudad, sin tocar los rasgos que usan las pistas físicas */
function retroize(av,name){let x=7;for(const ch of String(name))x=(x*33+ch.charCodeAt(0))>>>0;const R=n=>{x=(x*1103515245+12345)>>>0;return(x>>>8)%n};
  const COL=['#ff4fd8','#35d0e0','#7b3fbf','#ffb347','#2b1a4a','#ff2e63','#1f6feb','#3a1f5c'],ACC=['#ffd23f','#ff4fd8','#35d0e0','#ffffff','#ff2e63'];
  const o=av.o||{acc:[],tie:'tie'},keep=new Set(['pipe','monocle','pearls','glasses','pasta','sunglasses','stethoscope','mustache','sash']);
  const fem=['gown','dress','vicdress','fur'].includes(o.body)||(!av.o&&['long','bun','bob'].includes(av.st)&&R(3)>0);
  const body=o.body==='habit'||o.body==='clergy'?'cardigan':fem?['dress','cardigan','varsity','chaleco'][R(4)]:['varsity','chaleco','vaquera','cardigan','turtleneck','leather'][R(6)];
  const hat=o.hat==='feather'||o.hat==='tiara'?o.hat:o.hat?['cap','beret','cap'][R(3)]:null;
  const acc=(o.acc||[]).filter(a=>keep.has(a));const ex=R(5);if(ex===0)acc.push('walkman');else if(ex===1&&!hat)acc.push('cinta');else if(ex===2&&!acc.some(a=>/glasses|pasta|monocle/.test(a)))acc.push('aviador');
  return{...av,cy:1,shirt:COL[R(COL.length)],o:{...o,body,col:COL[R(COL.length)],hat,hatCol:COL[R(COL.length)],hcAll:true,tie:'tie',tieCol:ACC[R(ACC.length)],acc,facial:o.facial}}}
function pixelize(av,name){let x=11;for(const ch of String(name))x=(x*37+ch.charCodeAt(0))>>>0;const R=n=>{x=(x*1103515245+12345)>>>0;return(x>>>8)%n};
  const COL=['#a22633','#124e89','#3e8948','#733e39','#68386c','#be4a2f','#262b44','#b86f50','#0099db'],ACC=['#feae34','#e43b44','#2ce8f5','#ead4aa','#63c74d'];
  const o=av.o||{acc:[],tie:'tie'},keep=new Set(['pipe','monocle','pearls','glasses','pasta','sunglasses','stethoscope','mustache','sash']);
  const fem=['gown','dress','vicdress','fur'].includes(o.body)||(!av.o&&['long','bun','bob'].includes(av.st)&&R(3)>0);
  const body=o.body==='habit'||o.body==='clergy'?'cardigan':fem?['dress','casaca','peto','chaleco'][R(4)]:['casaca','peto','chaleco','shirt','leather','vaquera'][R(6)];
  const hat=o.hat==='feather'||o.hat==='tiara'?o.hat:o.hat?['tricornio','bandana','pith','beret'][R(4)]:null;
  const acc=(o.acc||[]).filter(a=>keep.has(a)),eyes=acc.some(a=>/glasses|pasta|monocle/.test(a));const ex=R(7);
  if(ex===0)acc.push('aro');else if(ex===1&&!eyes)acc.push('parche');else if(ex===2)acc.push('loro');else if(ex===3&&!hat)acc.push('gafasprot');else if(ex===4)acc.push('mapa');
  return{...av,cy:1,shirt:COL[R(COL.length)],o:{...o,body,col:COL[R(COL.length)],hat,hatCol:COL[R(COL.length)],hcAll:true,tie:'tie',tieCol:ACC[R(ACC.length)],acc,facial:o.facial}}}
function cyberize(av,name){let x=0;for(const ch of String(name))x=(x*31+ch.charCodeAt(0))>>>0;const R=n=>{x=(x*1103515245+12345)>>>0;return(x>>>8)%n};
  const DARK=['#1f2233','#2a2140','#1b2a33','#2e1d2b','#222831','#33283f'],NEON=['#00e5ff','#ff2a6d','#f9f002','#39ff14','#9d4dff','#ff8a00'];
  const o=av.o||{acc:[],tie:'tie'},keep=new Set(['pipe','monocle','pearls','glasses','pasta','sunglasses','stethoscope','mustache','sash']);
  const fem=['gown','dress','vicdress','fur'].includes(o.body)||(!av.o&&['long','bun','bob'].includes(av.st)&&R(3)>0);
  const body=o.body==='habit'||o.body==='clergy'?'hoodie':fem?(['dress','leather','techjacket'][R(3)]):['techjacket','hoodie','leather','turtleneck','trench'][R(5)];
  const hat=o.hat==='feather'||o.hat==='tiara'?o.hat:o.hat?['cap','beret','hood','cap'][R(4)]:null;
  const acc=(o.acc||[]).filter(a=>keep.has(a));const extra=R(4);if(extra===0)acc.push('implante');else if(extra===1&&!acc.length)acc.push('earrings');
  const hair=R(5)===0&&!['#d8d4d0','#f5f2ec'].includes(av.hair)?NEON[R(NEON.length)]:av.hair;
  const col=DARK[R(DARK.length)];
  return{...av,cy:1,hair,shirt:col,o:{...o,body,col,hat,hatCol:'#14161f',hcAll:true,tie:'tie',tieCol:NEON[R(NEON.length)],acc,facial:o.facial}}}
function avatarSVG(pp){if(pp.av&&!pp.av.cy&&(window.MTHEME==='cyber'||window.MTHEME==='retro'||window.MTHEME==='pixel'))pp={...pp,av:(window.MTHEME==='retro'?retroize:window.MTHEME==='pixel'?pixelize:cyberize)(pp.av,pp.name||pp.tag||'')};const uid=++AVSEQ,a=pp.av,h=a.hair,o=`stroke="${INK}" stroke-width="2"`,O2=`stroke="${INK}" stroke-width="1.6"`,E=a.o;
  const BACKS={long:`<path d="M30 50C28 24 38 15 50 15S72 24 70 50L75 84H25Z" fill="${h}" ${o}/>`,bob:`<path d="M30 60C26 30 36 19 50 19S74 30 70 60H61V38H39V60Z" fill="${h}" ${o}/>`,beard:`<path d="M32 48C30 24 40 17 50 17S70 24 68 48L70 64H30Z" fill="${h}" ${o}/>`};
  const cap=`<path d="M33 42C32 26 41 21 50 21S68 26 67 42C64 32 57 29 50 29S36 32 33 42Z" fill="${h}" ${o}/>`;
  Object.assign(BACKS,{larga:`<path d="M29 54C26 26 37 15 50 15S74 26 71 54L76 92H24Z" fill="${h}" ${o}/>`,afro:`<circle cx="50" cy="38" r="27" fill="${h}" ${o}/>`,
    trenzas:`<path d="M30 46C28 24 38 16 50 16S72 24 70 46Z" fill="${h}" ${o}/>${[30,64].map(x=>[0,1,2,3].map(j=>`<ellipse cx="${x+3}" cy="${56+j*9}" rx="5" ry="5.5" fill="${h}" ${O2}/>`).join('')).join('')}`,
    coleta:`<path d="M64 30c13-2 17 15 8 24" fill="none" stroke="${h}" stroke-width="8" stroke-linecap="round"/>`});
  BACKS.mullet=`<path d="M32 50C30 30 38 22 50 22S70 30 68 50L70 74H30Z" fill="${h}" ${o}/>`;
  const back=E&&E.hat==='hood'&&E.hcAll?'':BACKS[a.st]||'';
  const hatOn=E&&E.hat&&E.hat!=='hood';
  const front={mullet:`<path d="M33 40C32 24 41 19 50 19S68 24 67 40C64 30 58 27 50 27S36 30 33 40Z" fill="${h}" ${o}/>`,flequillo:`<path d="M32 44C31 24 40 18 50 18S69 24 68 44L64 40H36Z" fill="${h}" ${o}/><path d="M36 40h28" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>`,cresta:`<path d="M34 38C33 28 40 24 50 24S67 28 66 38C62 33 57 31 50 31S38 33 34 38Z" fill="${h}" opacity=".35"/><path d="M45.5 33C44 17 47 8 50 4C53 8 56 17 54.5 33Z" fill="${h}" ${o}/>`,
    asim:`<path d="M33 40C32 25 41 20 50 20S68 25 67 40L66 54C62 45 58 35 51 30C44 31 37 34 33 40Z" fill="${h}" ${o}/><path d="M33 40C33 33 36 29 40 27" fill="none" stroke="${h}" stroke-width="1" opacity=".5"/>`,long:cap,bob:cap,bun:cap+(hatOn?'':`<circle cx="50" cy="17" r="9" fill="${h}" ${o}/>`),short:`<path d="M34 38C33 26 41 21 50 21S67 26 66 38C63 31 57 29 50 29S37 31 34 38Z" fill="${h}" ${o}/>`,
    beard:cap+`<path d="M34 46C36 62 44 67 50 67S64 62 66 46C62 54 56 57 50 57S38 54 34 46Z" fill="${h}" ${o}/>`,raya:`<path d="M33 40C32 25 41 20 50 20S68 25 67 40C62 30 55 28 46 30C41 31 36 34 33 40Z" fill="${h}" ${o}/>`,engominado:`<path d="M33 38C33 24 41 20 50 20S67 24 67 38C64 30 58 27 50 27S36 30 33 38Z" fill="${h}" ${o}/><path d="M40 24q8-3 16 0" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>`,tupe:`<path d="M34 37C33 24 40 15 53 14C63 13 69 20 66 37C62 28 56 26 50 27S38 30 34 37Z" fill="${h}" ${o}/>`,rapado:`<path d="M34 38C33 26 41 22 50 22S67 26 66 38C63 31 57 29 50 29S37 31 34 38Z" fill="${h}" opacity=".55"/>`,calvo:'',larga:cap,afro:`<path d="M33 38C32 24 41 20 50 20S68 24 67 38C63 30 57 28 50 28S37 30 33 38Z" fill="${h}" ${o}/>`,trenzas:cap,coleta:cap,tonsure:cap+`<ellipse cx="50" cy="27" rx="11" ry="6" fill="${a.skin}"/>`,curly:hatOn?cap:[[37,30],[45,24],[55,24],[63,30],[42,20],[58,20],[50,17]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="${h}" ${o}/>`).join('')}[a.st];
  const SH='M16 102C18 80 33 73 50 73S82 80 84 102Z',base=c=>`<path d="${SH}" fill="${c}" ${o}/>`;
  let body=base(a.shirt);
  if(E){const c=E.col,tie=E.tie==='bow'?`<path d="M42 74l8 4-8 4zM58 74l-8 4 8 4z" fill="${E.tieCol}" ${O2}/><circle cx="50" cy="78" r="2.2" fill="${E.tieCol}" ${O2}/>`:`<path d="M48.3 77h3.4l2.6 13-4.3 4.5-4.3-4.5z" fill="${E.tieCol}" ${O2}/>`;
    const shirt=`<path d="M42.5 73.5L50 90L57.5 73.5Z" fill="#fbf8f2" ${O2}/>`,lap=`<path d="M42.5 74L47 89L39 101M57.5 74L53 89L61 101" fill="none" ${O2}/>`;
    body={varsity:`<path d="${SH}" fill="${c}" ${o}/><path d="M16 102C17 88 22 81 31 77L36 102Z" fill="#f4ecd8" ${O2}/><path d="M84 102C83 88 78 81 69 77L64 102Z" fill="#f4ecd8" ${O2}/><path d="M42 72.5l8 6 8-6" fill="#fbf8f2" ${O2}/><path d="M42 73q8 6 16 0" fill="none" stroke="${E.tieCol}" stroke-width="2.5"/><text x="40" y="96" font-family="Arial Black,sans-serif" font-size="12" fill="${E.tieCol}" stroke="#fbf8f2" stroke-width=".6">M</text><path d="M50 79v23" stroke="#fbf8f2" stroke-width="1.5" stroke-dasharray="2 3"/>`,
      chaleco:base('#c9d6df')+`<path d="M42.5 73.5L50 86L57.5 73.5Z" fill="#fbf8f2" ${O2}/><path d="M24 98C26 84 32 77 41 74L46 102H24ZM76 98C74 84 68 77 59 74L54 102H76Z" fill="${c}" ${O2}/>${[82,88,94].map(y=>`<path d="M28 ${y}h14M58 ${y}h14" stroke="rgba(0,0,0,.18)" stroke-width="1.3"/>`).join('')}`,
      vaquera:base('#4f78a8')+`<path d="M42.5 73.5L50 88L57.5 73.5Z" fill="${c}" ${O2}/><path d="M38 74l12 10 12-10" fill="none" ${O2}/><path d="M50 84v18" stroke="#e9c46a" stroke-width="1.4" stroke-dasharray="2 2"/><rect x="33" y="86" width="9" height="7" rx="1" fill="none" stroke="#e9c46a" stroke-width="1.2"/><rect x="58" y="86" width="9" height="7" rx="1" fill="none" stroke="#e9c46a" stroke-width="1.2"/>`,
      techjacket:base(c)+`<path d="M38 66h24l3 11-15 7-15-7z" fill="${c}" ${O2}/><path d="M36 77l14 7 14-7" fill="none" stroke="${E.tieCol}" stroke-width="2.4"/><path d="M50 84v18" stroke="${E.tieCol}" stroke-width="2"/><path d="M22 94l11-5M78 94l-11-5" stroke="${E.tieCol}" stroke-width="2"/><circle cx="60" cy="92" r="1.8" fill="${E.tieCol}"/>`,
      hoodie:base(c)+`<path d="M33 75c5-9 29-9 34 0l-3 7c-7-5-21-5-28 0z" fill="${c}" ${O2}/><path d="M33 75c5-9 29-9 34 0" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/><path d="M46 81v11M54 81v11" stroke="#e9f3ff" stroke-width="1.6" stroke-linecap="round"/><path d="M38 96h24" stroke="rgba(0,0,0,.2)" stroke-width="2"/>`,
      casaca:base(c)+shirt+`<path d="M42.5 74L46 102M57.5 74L54 102" fill="none" ${O2}/><path d="M16 102C17 92 20 86 24 83l4 19z" fill="rgba(0,0,0,.18)"/>${[84,92,100].map(y=>`<circle cx="44" cy="${y}" r="1.9" fill="#e8c25a" ${O2}/><circle cx="56" cy="${y}" r="1.9" fill="#e8c25a" ${O2}/>`).join('')}<path d="M42.5 73.5L36 79l6 3M57.5 73.5L64 79l-6 3" fill="${E.tieCol}" ${O2}/>`,
      peto:base('#ead4aa')+`<path d="M42 72.5l8 6 8-6" fill="#fbf8f2" ${O2}/><path d="M36 86h28v16H36z" fill="${c}" ${O2}/><path d="M39 75l2 11M61 75l-2 11" stroke="${c}" stroke-width="4.5"/><circle cx="41" cy="88.5" r="1.8" fill="#e8c25a" ${O2}/><circle cx="59" cy="88.5" r="1.8" fill="#e8c25a" ${O2}/><rect x="45" y="91" width="10" height="7" fill="none" ${O2}/>`,
      suit:base(c)+shirt+lap+tie,
      shirt:base(c)+`<path d="M42 72.5l8 7 8-7" fill="#fbf8f2" ${O2}/><path d="M50 80v22" ${O2}/>${[86,94].map(y=>`<circle cx="52.5" cy="${y}" r="1.4" fill="${INK}"/>`).join('')}`,
      trench:base(c)+`<path d="M50 74L36 104M50 74L64 104" stroke="${INK}" stroke-width="1.8"/><path d="M33 76l17 4 17-4-6 12-11-6-11 6z" fill="${c}" ${O2}/><path d="M33 76l17 4 17-4" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="2"/>`,
      inverness:`<defs><pattern id="inv${uid}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c}"/><path d="M0 4h8M4 0v8" stroke="rgba(0,0,0,.28)" stroke-width="1.6"/></pattern></defs><path d="${SH}" fill="url(#inv${uid})" ${o}/><path d="M18 94C22 78 34 72 50 72S78 78 82 94C72 100 28 100 18 94Z" fill="url(#inv${uid})" ${o}/><path d="M42 72l8 9 8-9" fill="#fbf8f2" ${O2}/>`,
      leather:base(c)+`<path d="M38 74l12 8 12-8 4 8-16 8-16-8z" fill="${c}" ${O2}/><path d="M38 74l12 8 12-8" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2"/><path d="M50 82v22" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`,
      turtleneck:base(c)+`<rect x="41" y="66" width="18" height="11" rx="5" fill="${c}" ${O2}/><path d="M42 70h16M42 73h16" stroke="rgba(0,0,0,.18)" stroke-width="1.2"/>`,
      labcoat:base('#f4f2ee')+`<path d="M42.5 73.5L50 92L57.5 73.5Z" fill="${c}" ${O2}/><path d="M42.5 74L46 96L38 104M57.5 74L54 96L62 104" fill="none" ${O2}/><rect x="60" y="88" width="9" height="7" rx="1" fill="none" ${O2}/><path d="M63 86v6" stroke="#3f6fa8" stroke-width="2"/>`,
      tux:base('#1f1b24')+shirt+`<path d="M42.5 74L47 89L39 101M57.5 74L53 89L61 101" fill="none" stroke="#55505c" stroke-width="2.5"/><path d="M42 74l8 4-8 4zM58 74l-8 4 8 4z" fill="#1f1b24" ${O2}/><circle cx="50" cy="78" r="2.2" fill="#1f1b24"/>`,
      gown:base(a.skin)+`<path d="M18 102C20 90 31 86 50 88S80 90 82 102Z" fill="${c}" ${o}/><path d="M36 88l-3-10M64 88l3-10" stroke="${c}" stroke-width="3"/>`,
      frock:base(c)+`<path d="M42.5 73.5L50 88L57.5 73.5Z" fill="#fbf8f2" ${O2}/><path d="M43 71h14l-2 6H45z" fill="#fbf8f2" ${O2}/><path d="M46 77h8l-1.5 9h-5z" fill="${E.tieCol}" ${O2}/><path d="M42.5 74L46 92L36 102M57.5 74L54 92L64 102" fill="none" ${O2}/>`,
      vicdress:base(c)+`<path d="M43 60h14v15H43z" fill="${c}" ${O2}/><path d="M42 74q8 5 16 0" fill="none" stroke="#fbf8f2" stroke-width="3"/><circle cx="50" cy="80" r="3" fill="#c9a14a" ${O2}/><path d="M30 86c6 4 12 5 20 5s14-1 20-5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`,
      habit:base(c)+`<path d="M28 82C33 72 67 72 72 82C63 89 37 89 28 82Z" fill="${c}" ${o}/><path d="M28 82C33 72 67 72 72 82" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="3"/><path d="M47 88c-2 6 0 10 2 14" stroke="#e8dcc0" stroke-width="2.5" fill="none"/>`,
      clergy:base('#2b2028')+`<path d="M43 71h14l-1 5H44z" fill="#2b2028" ${O2}/><rect x="47" y="72" width="6" height="4" fill="#fbf8f2"/>`,
      linen:base(c)+`<path d="M42.5 73.5L50 90L57.5 73.5Z" fill="${E.tieCol}" ${O2}/>`+lap+`<path d="M44 74q6 6 12 0" fill="none" stroke="#fbf8f2" stroke-width="2"/>`,
      overcoat:base(c)+shirt+tie+`<path d="M42.5 74L46 94L30 102M57.5 74L54 94L70 102" fill="none" stroke="${INK}" stroke-width="2"/><path d="M37 72c7 7 19 7 26 0l2 6c-9 7-21 7-30 0z" fill="${E.tieCol}" ${O2}/><path d="M57 79l6 16-6 2-3-15z" fill="${E.tieCol}" ${O2}/>`,
      fur:base(c)+`<path d="M40 73.5Q50 86 60 73.5Z" fill="${a.skin}" ${O2}/>`+[[30,84],[35,79],[41,77],[47,80],[53,80],[59,77],[65,79],[70,84]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.5" fill="${['#f3ead8','#8a6a4a'][E.tie==='bow'?0:1]}" ${O2}/>`).join(''),
      dress:base(c)+`<path d="M40 73.5Q50 87 60 73.5Z" fill="${a.skin}" ${O2}/><path d="M31 86c4-2 8-2 10 2M69 86c-4-2-8-2-10 2" fill="none" ${O2}/>`,
      cardigan:base(c)+`<path d="M41 73.5L50 92L59 73.5Z" fill="#fbf8f2" ${O2}/><path d="M50 92V102" ${O2}/>${[95,100].map(y=>`<circle cx="53" cy="${y}" r="1.6" fill="${INK}"/>`).join('')}<path d="M44 74l6 5 6-5" fill="none" ${O2}/>`,
      tweed:`<clipPath id="twc"><path d="${SH}"/></clipPath>`+base(c)+`<g clip-path="url(#twc)" stroke="rgba(255,255,255,.22)" stroke-width="1.5">${[20,28,36,44,56,64,72,80].map(x=>`<path d="M${x} 70v32"/>`).join('')}${[80,88,96].map(y=>`<path d="M14 ${y}h72"/>`).join('')}</g><path d="${SH}" fill="none" ${o}/><path d="M42.5 73.5L50 92L57.5 73.5Z" fill="#c9a36b" ${O2}/><path d="M45 74L50 86L55 74Z" fill="#fbf8f2" ${O2}/>`+tie+lap,
      uniform:base('#8a7f4f')+`<path d="M44 73.5L50 82L56 73.5Z" fill="#fbf8f2" ${O2}/><path d="M48.5 78h3l1.5 8-3 3-3-3z" fill="#5a4a2a"/><path d="M21 86l12-7 2 5-12 7zM79 86l-12-7-2 5 12 7z" fill="#c9a14a" ${O2}/>${[86,93,100].map(y=>`<circle cx="50" cy="${y}" r="1.8" fill="#c9a14a" ${O2}/>`).join('')}<rect x="34" y="84" width="4" height="5" fill="#b3122a"/><rect x="39" y="84" width="4" height="5" fill="#2f4f9f"/><circle cx="36" cy="92" r="2.4" fill="#c9a14a" ${O2}/><circle cx="41" cy="92" r="2.4" fill="#d9d4cf" ${O2}/>`}[E.body]||body}
  let neck='',face='',hat='';
  if(E){const A=E.acc;
    if(A.includes('pearls'))neck+=range(9).map(k=>{const t=k/8,x=41+18*t,y=75+9*Math.sin(Math.PI*t);return`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="#fbf8f2" stroke="${INK}" stroke-width=".8"/>`}).join('');
    if(A.includes('stethoscope'))neck+=`<path d="M40 74c-3 12 3 19 10 19s13-7 10-19" fill="none" stroke="#55505c" stroke-width="2.5"/><circle cx="50" cy="94" r="3.2" fill="#c9ccd5" ${O2}/>`;
    if(A.includes('sash'))neck+=`<path d="M30 80L72 100L68 103L26 84Z" fill="#b3122a" ${O2}/><path d="M55 92l2 4 4 .5-3 2.5 1 4-4-2-4 2 1-4-3-2.5 4-.5z" fill="#f6d98b" stroke="${INK}" stroke-width="1"/>`;
    const fh=h==='#d8d4d0'||h==='#f5f2ec'?'#a9a4a0':h;
    face+=({fino:`<path d="M43 54q7-3 14 0q-7 1.5-14 0z" fill="${fh}" ${O2}/>`,poblado:`<path d="M39 55c3-5 8-5 11-2 3-3 8-3 11 2-4 2-8 2-11 0-3 2-7 2-11 0z" fill="${fh}" ${O2}/>`,
      engominadoB:`<path d="M37 55c4-4 9-4 13-1 4-3 9-3 13 1-4 1-9 2-13 0-4 2-9 1-13 0z" fill="${fh}" ${O2}/><path d="M37 55c-5 0-7-5-3-7M63 55c5 0 7-5 3-7" fill="none" stroke="${fh}" stroke-width="2.2" stroke-linecap="round"/>`,
      perilla:`<path d="M45 59q5 3 10 0q-1 7-5 8q-4-1-5-8z" fill="${fh}" ${O2}/>`,corta:`<path d="M35 46C35 60 42 66 50 66S65 60 65 46C62 53 57 56 50 56S38 53 35 46Z" fill="${fh}" opacity=".9" ${O2}/>`,
      poblada:`<path d="M33 44C33 63 42 71 50 71S67 63 67 44C64 52 58 56 50 56S36 52 33 44Z" fill="${fh}" ${o}/><path d="M42 56q8-4 16 0q-8 3-16 0z" fill="${fh}" ${O2}/>`,
      patillas:`<path d="M33 36v15q2 3 4 0V36zM67 36v15q-2 3-4 0V36z" fill="${fh}" ${O2}/>`})[E.facial]||'';
    if(A.includes('pasta'))face+=`<rect x="35.5" y="40" width="12" height="9" rx="3" fill="rgba(255,255,255,.3)" stroke="#c8202a" stroke-width="3"/><rect x="52.5" y="40" width="12" height="9" rx="3" fill="rgba(255,255,255,.3)" stroke="#c8202a" stroke-width="3"/><path d="M47.5 43h5" stroke="#c8202a" stroke-width="2.5"/>`;
    if(A.includes('cinta'))face+=`<path d="M33 33q17-8 34 0v5q-17-8-34 0z" fill="${E.tieCol}" ${O2}/><path d="M33.5 34.5q16.5-7 33 0" fill="none" stroke="#fbf8f2" stroke-width="1.2"/>`;
    if(A.includes('aviador'))face+=`<path d="M36 39h11c1 0 1 7-5 8-5 0-7-4-6-8zM53 39h11c1 4-1 8-6 8-6-1-6-8-5-8z" fill="rgba(180,120,60,.55)" stroke="#c9a14a" stroke-width="1.6"/><path d="M47 40h6" stroke="#c9a14a" stroke-width="1.6"/>`;
    if(A.includes('walkman'))face+=`<path d="M32 42C32 22 68 22 68 42" fill="none" stroke="#5a5a62" stroke-width="2.2"/><ellipse cx="31" cy="45" rx="5" ry="6.5" fill="#f4a261" ${O2}/><ellipse cx="69" cy="45" rx="5" ry="6.5" fill="#f4a261" ${O2}/>`;
    if(A.includes('walkie'))face+=`<rect x="64" y="80" width="11" height="18" rx="2" fill="#3a3a40" ${O2}/><path d="M72 80V68" stroke="#3a3a40" stroke-width="2.4" stroke-linecap="round"/><rect x="66" y="83" width="7" height="5" fill="#9bd18a"/><circle cx="69.5" cy="93" r="1.6" fill="#e76f51"/>`;
    if(A.includes('respirador'))face+=`<path d="M39 51q11-5 22 0v8q-11 7-22 0z" fill="#2b2f3a" ${O2}/><circle cx="43.5" cy="56" r="2.6" fill="#5a6070" ${O2}/><circle cx="56.5" cy="56" r="2.6" fill="#5a6070" ${O2}/><path d="M47 54.5h6" stroke="#00e5ff" stroke-width="1.6"/>`;
    if(A.includes('visor'))face+=`<rect x="32.5" y="38" width="35" height="10" rx="5" fill="rgba(0,229,255,.62)" stroke="${INK}" stroke-width="1.6"/><rect x="35" y="40" width="30" height="2.2" rx="1.1" fill="#eaffff" opacity=".85"/>`;
    if(A.includes('ojocyber'))face+=`<circle cx="57" cy="43" r="4.6" fill="#ff2a6d" ${O2}/><circle cx="57" cy="43" r="1.7" fill="#fff"/><path d="M61.5 39.5l4-3M62 46l4 2" stroke="#ff2a6d" stroke-width="1.4"/>`;
    if(A.includes('implante'))face+=`<path d="M59 51h4l2.5 3h3.5M60 55h3.5l1.5 2" stroke="#00e5ff" stroke-width="1.5" fill="none"/><circle cx="69.2" cy="54" r="1.8" fill="#ff2a6d"/><circle cx="65.5" cy="57" r="1.2" fill="#00e5ff"/>`;
    if(A.includes('auriculares'))face+=`<path d="M31 44C31 21 69 21 69 44" fill="none" stroke="#2b2f3a" stroke-width="4.5"/><rect x="26.5" y="39" width="9" height="13" rx="3.5" fill="#2b2f3a" ${O2}/><rect x="64.5" y="39" width="9" height="13" rx="3.5" fill="#2b2f3a" ${O2}/><rect x="28.5" y="42.5" width="5" height="6" rx="1.5" fill="#00e5ff"/><rect x="66.5" y="42.5" width="5" height="6" rx="1.5" fill="#ff2a6d"/>`;
    if(A.includes('parche'))face+=`<path d="M33 35l34-6" stroke="${INK}" stroke-width="1.6"/><path d="M38 39.5q5-2 10 0q0 7-5 7.5q-5-.5-5-7.5z" fill="#1f1b24" ${O2}/>`;
    if(A.includes('aro'))face+=`<circle cx="33.5" cy="54" r="3.6" fill="none" stroke="#e8c25a" stroke-width="2.2"/><circle cx="66.5" cy="54" r="3.6" fill="none" stroke="#e8c25a" stroke-width="2.2"/>`;
    if(A.includes('gafasprot'))face+=`<path d="M31 32q19-6 38 0" fill="none" stroke="#5a4a3a" stroke-width="3.5"/><circle cx="42" cy="30" r="5.6" fill="rgba(254,174,52,.75)" stroke="#5a6070" stroke-width="2.6"/><circle cx="58" cy="30" r="5.6" fill="rgba(254,174,52,.75)" stroke="#5a6070" stroke-width="2.6"/><circle cx="40.5" cy="28.5" r="1.4" fill="#fff"/><circle cx="56.5" cy="28.5" r="1.4" fill="#fff"/>`;
    if(A.includes('loro'))face+=`<path d="M70 79q6-3 9 1l2 14q-6 4-12 0z" fill="#3e8948" ${O2}/><path d="M71 84q4 0 6 4l-1 6q-4 0-6-3z" fill="#124e89" ${O2}/><circle cx="73" cy="72" r="5.5" fill="#e43b44" ${O2}/><path d="M77.5 70.5q4 1 3.5 5q-2-1-4-1.5z" fill="#feae34" ${O2}/><circle cx="73.5" cy="71" r="1.2" fill="${INK}"/><path d="M71 93l-2 7M75 94l1 6" stroke="#e43b44" stroke-width="2"/>`;
    if(A.includes('mapa'))face+=`<path d="M17 86l20-3 2 17-20 2z" fill="#ead4aa" ${O2}/><path d="M21 96q4-6 8-2t6-5" fill="none" stroke="#b86f50" stroke-width="1.3" stroke-dasharray="2 1.6"/><path d="M33 87l3 3M36 87l-3 3" stroke="#e43b44" stroke-width="1.6"/>`;
    if(A.includes('earrings'))face+=`<circle cx="33.5" cy="52" r="2.4" fill="#e8c25a" ${O2}/><circle cx="66.5" cy="52" r="2.4" fill="#e8c25a" ${O2}/>`;
    if(A.includes('scarf'))neck+=`<path d="M37 72c7 7 19 7 26 0l2 6c-9 7-21 7-30 0z" fill="${E.tieCol}" ${O2}/><path d="M57 79l6 16-6 2-3-15z" fill="${E.tieCol}" ${O2}/>`;
    if(A.includes('badge'))neck+=`<path d="M63 86l6-3 6 3-1 7-5 3-5-3z" fill="#d9b43a" ${O2}/><circle cx="69" cy="90" r="1.6" fill="${INK}"/>`;
    if(A.includes('lupa'))face+=`<path d="M70 92l9 10" stroke="#6b3e26" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="86" r="9" fill="rgba(200,230,255,.55)" stroke="#c9a14a" stroke-width="3.5"/>`;
    if(A.includes('mustache'))face+=`<path d="M41 55c3-4 6-4 9-1.5 3-2.5 6-2.5 9 1.5-3 1.5-6 1.5-9-.5-3 2-6 2-9 .5z" fill="${h==='#d8d4d0'?'#a9a4a0':h}" ${O2}/>`;
    if(A.includes('pipe'))face+=`<path d="M53 58l9 2" stroke="${INK}" stroke-width="2.5"/><path d="M60 57h7l-1 8h-5z" fill="#6b3e26" ${O2}/>`;
    if(A.includes('glasses'))face+=`<circle cx="43" cy="43" r="5" fill="rgba(255,255,255,.35)" ${O2}/><circle cx="57" cy="43" r="5" fill="rgba(255,255,255,.35)" ${O2}/><path d="M48 43h4" ${O2}/>`;
    if(A.includes('sunglasses'))face+=`<circle cx="43" cy="43" r="5.5" fill="#2b2028" ${O2}/><circle cx="57" cy="43" r="5.5" fill="#2b2028" ${O2}/><path d="M48.5 43h3" ${O2}/><circle cx="41.5" cy="41.5" r="1.5" fill="#fff" opacity=".6"/><circle cx="55.5" cy="41.5" r="1.5" fill="#fff" opacity=".6"/>`;
    if(A.includes('monocle'))face+=`<circle cx="57" cy="43" r="5.5" fill="rgba(255,255,255,.35)" stroke="#c9a14a" stroke-width="2"/><path d="M62 45c4 8 3 18-3 27" fill="none" stroke="#c9a14a" stroke-width="1.4" stroke-dasharray="1.6 1.6"/>`;
    const hc=E.hatCol;
    const hcx=k=>E.hcAll?hc:k;
    hat={deerstalker:`<defs><pattern id="dsk${uid}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${hc}"/><path d="M0 4h8M4 0v8" stroke="rgba(0,0,0,.28)" stroke-width="1.6"/></pattern></defs><path d="M31 36C29 19 39 12 50 12S71 19 69 36Q50 45 31 36Z" fill="url(#dsk${uid})" ${o}/><path d="M29 35q21 9 42 0l3 5q-24 10-48 0z" fill="url(#dsk${uid})" ${o}/><path d="M44 12q6-5 12 0" fill="none" ${O2}/>`,
      cap:`<path d="M33 34C32 20 41 14 50 14S68 20 67 34Z" fill="${hc}" ${o}/><path d="M60 32q14 0 18 5-12 3-20-1z" fill="${hc}" ${o}/><circle cx="50" cy="14" r="2.5" fill="${hc}" ${O2}/>`,
      fedora:`<ellipse cx="50" cy="29" rx="24" ry="5" fill="${hcx('#4a423c')}" ${o}/><path d="M36 29C36 16 41 11 50 11S64 16 64 29Z" fill="${hcx('#4a423c')}" ${o}/><path d="M36.5 24h27v4.5h-27z" fill="#2b2028"/><path d="M45 13q5 3 10 0" fill="none" ${O2}/>`,
      homburg:`<path d="M24 29q26 9 52 0q-4 6-26 7t-26-7z" fill="${hcx('#2b2a3a')}" ${o}/><path d="M36 29C36 15 41 11 50 11S64 15 64 29L64 32.5Q50 35.5 36 32.5Z" fill="${hcx('#2b2a3a')}" ${o}/><path d="M36.5 24h27v4h-27z" fill="#55505c"/>`,
      panama:`<ellipse cx="50" cy="29" rx="25" ry="5" fill="${hcx('#efe3c4')}" ${o}/><path d="M36 29C36 16 41 12 50 12S64 16 64 29Z" fill="${hcx('#efe3c4')}" ${o}/><path d="M36.5 23.5h27v5h-27z" fill="#2b2028"/>`,
      pith:`<ellipse cx="50" cy="31" rx="27" ry="6" fill="#d9c79a" ${o}/><path d="M31 31C31 13 40 7 50 7S69 13 69 31Z" fill="${hcx('#e6d6ab')}" ${o}/><path d="M31.5 27h37v4h-37z" fill="#8a7f4f"/><path d="M50 8v19" stroke="#c4b285" stroke-width="2"/>`,
      sunhat:`<ellipse cx="50" cy="27" rx="35" ry="8" fill="#ead7a4" ${o}/><path d="M37 27C37 16 42 12 50 12S63 16 63 27Z" fill="#ead7a4" ${o}/><path d="M37.5 22h25v5h-25z" fill="${hc}"/><path d="M62 24l10 10-4 1z" fill="${hc}" ${O2}/>`,
      cloche:`<path d="M31 39C29 18 40 12 50 12S71 18 69 39C63 33 57 31 50 31S37 33 31 39Z" fill="${hc}" ${o}/><path d="M32 34C38 29 44 28 50 28S62 29 68 34" fill="none" stroke="#fbf8f2" stroke-width="3"/><circle cx="35" cy="30" r="4" fill="#f3b6c8" ${O2}/>`,
      feather:`<path d="M34 31C34 17 42 13 50 13S66 17 66 31Q50 27 34 31Z" fill="${hc}" ${o}/><path d="M60 20C70 4 82 2 88 4C80 8 72 14 62 22Z" fill="#fbf8f2" ${O2}/><path d="M38 25c0-8 22-10 24-1l-1 5H39z" fill="${hc}" ${o}/><path d="M40 27c6 4 14 4 20 0" fill="none" stroke="#2b2028" stroke-width="1.5" stroke-dasharray="1 2"/>`,
      flatcap:`<path d="M33 32C32 18 42 14 52 15S68 20 68 29L76 32C72 35 52 36 33 32Z" fill="${hcx('#8a6a44')}" ${o}/><path d="M36 22q14-6 30 3" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="2"/>`,
      tricornio:`<path d="M22 31q8-20 28-20t28 20q-6 5-12 1q-7 6-16 6t-16-6q-6 4-12-1z" fill="${hcx('#2b2028')}" ${o}/><path d="M22 31q6 5 12 1q7 6 16 6t16-6q6 4 12-1" fill="none" stroke="#e8c25a" stroke-width="2"/><path d="M47 20l3-3 3 3-3 3z" fill="#ead4aa" ${O2}/>`,
      bandana:`<path d="M33 36C32 21 41 15 50 15S68 21 67 36Q50 29 33 36Z" fill="${hc}" ${o}/><path d="M65 30l10 1-3 4 7 4-10 1-3-4z" fill="${hc}" ${O2}/>${[[41,24],[50,21],[59,24],[45,30],[55,30]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.5" fill="#fbf8f2"/>`).join('')}`,
      beret:`<ellipse cx="47" cy="25" rx="22" ry="9" fill="${hc}" ${o} transform="rotate(-12 45 24)"/><path d="M44 15v-4" stroke="${INK}" stroke-width="2.5"/>`,
      tophat:`<ellipse cx="50" cy="27" rx="22" ry="4.5" fill="${hcx('#2b2028')}" ${o}/><rect x="38" y="2" width="24" height="25" rx="2" fill="${hcx('#2b2028')}" ${o}/><rect x="38.5" y="19" width="23" height="4" fill="#5a2a35"/>`,
      bowler:`<ellipse cx="50" cy="29" rx="21" ry="4" fill="${hcx('#2b2a2a')}" ${o}/><path d="M36 29C36 15 42 12 50 12S64 15 64 29Z" fill="${hcx('#2b2a2a')}" ${o}/><path d="M36.5 25h27v3h-27z" fill="#55505c"/>`,
      bonnet:`<path d="M30 46C28 22 38 13 50 13S72 22 70 46C66 36 60 30 50 30S34 36 30 46Z" fill="${hc}" ${o}/><path d="M36 50q14 16 28 0" fill="none" stroke="${hc}" stroke-width="3"/><circle cx="64" cy="30" r="4" fill="#f3b6c8" ${O2}/>`,
      tiara:`<path d="M37 27l4-9 4 6 5-10 5 10 4-6 4 9z" fill="#e8c25a" ${O2}/><circle cx="50" cy="20" r="2" fill="#5b8fd6"/>`,
      hoodUp:`<path d="M27 64C23 30 35 13 50 13S77 30 73 64L66 66C67 40 61 27 50 27S33 40 34 66Z" fill="${hc}" ${o}/><path d="M34 62C33 40 40 31 50 31S67 40 66 62" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2.5"/>`,military:`<path d="M33 25C33 15 67 15 67 25L65 31H35Z" fill="#8a7f4f" ${o}/><path d="M35 27h30v4H35z" fill="#b3122a"/><path d="M35 31C41 37 59 37 65 31Z" fill="#2b2028" ${o}/><circle cx="50" cy="23" r="3" fill="#c9a14a" ${O2}/>`}[E.hat==='hood'&&E.hcAll?'hoodUp':E.hat]||''}
  return`<svg viewBox="0 0 100 100" aria-hidden="true"${window.MTHEME==='pixel'?' class="pxa"':''}><rect width="100" height="100" fill="${pp.bg}"/>${E&&E.hat==='hood'?`<path d="M22 86C20 64 33 54 50 54S80 64 78 86Z" fill="${E.col}" ${o}/><path d="M30 80C32 66 40 60 50 60S68 66 70 80" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="3"/>`:''}${back}<rect x="44" y="58" width="12" height="17" fill="${a.skin}" ${o}/>${body}${neck}${({redonda:`<ellipse cx="50" cy="46" rx="18" ry="18.5" fill="${a.skin}" ${o}/>`,alargada:`<ellipse cx="50" cy="45" rx="14" ry="22" fill="${a.skin}" ${o}/>`,cuadrada:`<path d="M34 36Q34 25 50 25Q66 25 66 36V52Q66 64 50 65Q34 64 34 52Z" fill="${a.skin}" ${o}/>`,corazon:`<path d="M33 38Q33 25 50 25Q67 25 67 38Q66 52 50 65Q34 52 33 38Z" fill="${a.skin}" ${o}/>`})[a.face]||`<ellipse cx="50" cy="45" rx="16" ry="20" fill="${a.skin}" ${o}/>`}${front}${face}${hat}${pp.ini?`<circle cx="84" cy="16" r="11" fill="#fff" ${o}/><text x="84" y="21" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-weight="800" font-size="14" fill="${INK}">${pp.ini}</text>`:''}</svg>`}
// retrato de época: fotografía sepia en óvalo sobre cartulina, con un sello del color del peón
const polaroid=(pp,k)=>{const seal=pp.ini||(pp.name==='La víctima'?'†':'');return`<div class="pol" style="--r:${k%2?1.5:-1.2}deg;--c:${pp.ini?pp.color:'#2b2028'}"><div class="ph">${avatarSVG({...pp,ini:null})}</div><span>${pp.tag}</span>${seal?`<i class="seal">${seal}</i>`:''}</div>`};
/* muebles y adornos con colores de época: menos saturados y con un punto sepia */
function antHex(h){let r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);const L=.3*r+.59*g+.11*b;
  r+=(L-r)*.35;g+=(L-g)*.35;b+=(L-b)*.35;
  const sr=r*.393+g*.769+b*.189,sg=r*.349+g*.686+b*.168,sb=r*.272+g*.534+b*.131;
  r=r*.74+Math.min(255,sr)*.26;g=g*.74+Math.min(255,sg)*.26;b=b*.74+Math.min(255,sb)*.26;
  return'#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('')}
const antique=s=>s.replace(/#[0-9a-fA-F]{6}\b/g,m=>m.toLowerCase()===INK?m:antHex(m));
function noirHex(h){let r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);const L=.3*r+.59*g+.11*b;
  r+=(L-r)*.32;g+=(L-g)*.32;b+=(L-b)*.3;r=r*.95+0x88*.05;g=g*.95+0x99*.05;b=b*.95+0xaa*.05;
  return'#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('')}
function hsl2hex(h,s,l){const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return'#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}
function hex2hsl(hx){let r=parseInt(hx.slice(1,3),16)/255,g=parseInt(hx.slice(3,5),16)/255,b=parseInt(hx.slice(5,7),16)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
const RETRO_H=[275,300,320,250,190,215];
function retroHex(hx){let[h,s,l]=hex2hsl(hx);const t=RETRO_H.reduce((a,b)=>Math.abs((((b-h+540)%360)-180))<Math.abs((((a-h+540)%360)-180))?b:a);let dh=((t-h+540)%360)-180;h=(h+dh*.8+360)%360;return hsl2hex(h,Math.min(1,s*.4+.35),.16+l*.3)}
function retroFurn(hx){let[h,s,l]=hex2hsl(hx);const t=[330,185,280,45,15].reduce((a,b)=>Math.abs((((b-h+540)%360)-180))<Math.abs((((a-h+540)%360)-180))?b:a);let dh=((t-h+540)%360)-180;h=(h+dh*.65+360)%360;return hsl2hex(h,Math.min(1,s*.5+.45),.3+l*.5)}
function cyberHex(hx){let[h,s,l]=hex2hsl(hx);const tgt=212;let dh=((tgt-h+540)%360)-180;h=(h+dh*.92+360)%360;return hsl2hex(h,Math.min(1,s*.12+.12),.16+l*.3)}
function cyberFurn(hx){let[h,s,l]=hex2hsl(hx);const tgt=200;let dh=((tgt-h+540)%360)-180;h=(h+dh*.62+360)%360;return hsl2hex(h,Math.min(1,s*.5+.12),.34+l*.46)}
const ORIG={OB:{},DECO:{...DECO},WICON:{...WICON}};for(const k in OB)ORIG.OB[k]=OB[k][4];
function setBoardTheme(t){if(t==='pixel'){for(const k in OB)OB[k][4]=PXS['OB.'+k]?pxSvg(pxDecode(PXS['OB.'+k])):ORIG.OB[k];for(const k in DECO)DECO[k]=PXS['DECO.'+k]?pxSvg(pxDecode(PXS['DECO.'+k])):ORIG.DECO[k];for(const k in WICON)WICON[k]=PXS['WICON.'+k]?pxSvg(pxDecode(PXS['WICON.'+k])):ORIG.WICON[k];return}
  const f=t==='retro'?s=>s.replace(/#[0-9a-fA-F]{6}\b/g,m=>m.toLowerCase()===INK?m:retroFurn(m)):t==='cyber'?s=>s.replace(/#[0-9a-fA-F]{6}\b/g,m=>m.toLowerCase()===INK?m:cyberFurn(m)):t==='noir'?s=>s.replace(/#[0-9a-fA-F]{6}\b/g,m=>m.toLowerCase()===INK?m:noirHex(m)):t==='cozy'?s=>s:antique;
  for(const k in OB)OB[k][4]=f(ORIG.OB[k]);for(const k in DECO)DECO[k]=f(ORIG.DECO[k]);for(const k in WICON)WICON[k]=f(ORIG.WICON[k])}

/* ===== estilo pixel 16 bits ===== */
const PXRGB=PXPAL.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
function pxIdx(r,g,b){let bi=0,bd=1e9;PXRGB.forEach((c,i)=>{const rm=(r+c[0])/2,dr=r-c[0],dg=g-c[1],db=b-c[2];const d=(2+rm/256)*dr*dr+4*dg*dg+(2+(255-rm)/256)*db*db;if(d<bd){bd=d;bi=i}});return bi}
const PXN={};function pxNear(h){h=h.toLowerCase();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];if(!PXN[h])PXN[h]=PXPAL[pxIdx(parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16))];return PXN[h]}
const PXRAMP=['181425 262b44 3a4466 5a6988 8b9bb4 c0cbdc ffffff','3e2731 733e39 b86f50 e4a672 ead4aa','c28569 e8b796','a22633 e43b44 f6757a','be4a2f d77643 f77622 feae34 fee761','193c3e 265c42 3e8948 63c74d','124e89 0099db 2ce8f5','68386c b55088'].map(r=>r.split(' ').map(h=>'#'+h));
function pxStep(h,d){for(const r of PXRAMP){const i=r.indexOf(h);if(i>=0)return r[Math.max(0,Math.min(r.length-1,i+d))]}return h}
function pxPair([a,b]){const A=pxNear(a);let B=pxNear(b);if(B===A)B=pxStep(A,(parseInt(a.slice(1,3),16)>parseInt(b.slice(1,3),16))?-1:1);if(B===A)B=pxStep(A,-1);return[A,B]}
// suelos: baldosas de 12×12 píxeles (5 unidades cada uno)
function patPx(id,f,[a,b]){const P=(x,y,w,h,c)=>`<rect x="${x*5}" y="${y*5}" width="${w*5}" height="${h*5}" fill="${c}"/>`,hi=pxStep(a,1),lo=pxStep(a,-1);let o=P(0,0,12,12,a);
  switch(f){
  case'checker':o+=P(0,0,6,6,b)+P(6,6,6,6,b)+P(0,0,6,1,pxStep(b,1))+P(6,6,6,1,pxStep(b,1))+P(6,0,6,1,hi)+P(0,6,6,1,hi);break;
  case'diamond':o=P(0,0,12,12,b);for(let k=0;k<6;k++)o+=P(6-k-1,k,2*k+2,1,a)+P(6-k-1,11-k,2*k+2,1,a);o+=P(5,1,2,1,hi);break;
  case'planks':for(const y of[0,4,8])o+=P(0,y+3,12,1,lo)+P(0,y,12,1,hi);o+=P(4,0,1,3,lo)+P(9,4,1,3,lo)+P(2,8,1,3,lo)+P(1,1,1,1,b)+P(7,5,1,1,b)+P(10,9,1,1,b);break;
  case'deck':for(const x of[0,3,6,9])o+=P(x+2,0,1,12,lo)+P(x,0,1,12,hi);o+=P(1,3,1,1,b)+P(4,9,1,1,b)+P(7,5,1,1,b)+P(10,1,1,1,b);break;
  case'tiles':o+=P(0,0,12,12,a)+P(0,0,12,1,'#ffffff')+P(0,6,12,1,'#ffffff')+P(0,0,1,12,'#ffffff')+P(6,0,1,12,'#ffffff')+P(5,5,3,3,b)+P(11,11,2,2,b)+P(11,0,1,1,b)+P(0,11,1,1,b)+P(2,2,1,1,hi)+P(8,8,1,1,hi);break;
  case'carpet':o+=P(5,3,2,1,b)+P(4,4,4,1,b)+P(3,5,6,2,b)+P(4,7,4,1,b)+P(5,8,2,1,b)+P(5,5,2,2,a)+P(0,0,2,2,b)+P(10,0,2,2,b)+P(0,10,2,2,b)+P(10,10,2,2,b)+P(0,0,12,1,hi);break;
  case'metal':o+=P(0,0,12,1,hi)+P(0,0,1,12,hi)+P(0,11,12,1,lo)+P(11,0,1,12,lo)+P(2,2,1,1,b)+P(9,2,1,1,b)+P(2,9,1,1,b)+P(9,9,1,1,b);break;
  case'stairs':for(const y of[0,3,6,9])o+=P(0,y,12,1,hi)+P(0,y+2,12,1,b);break;
  case'hierba':o+=P(1,2,1,2,b)+P(2,1,1,2,b)+P(7,1,1,2,b)+P(8,2,1,1,b)+P(4,6,1,2,b)+P(5,5,1,2,b)+P(10,7,1,2,b)+P(1,9,1,2,b)+P(7,10,1,1,hi)+P(3,4,1,1,hi);break;
  case'tierra':o+=P(2,2,2,1,b)+P(8,1,1,1,b)+P(5,6,3,1,b)+P(10,8,1,1,b)+P(1,9,2,1,b)+P(7,10,1,1,hi)+P(3,4,1,1,lo)+P(9,4,1,1,lo);break;
  case'adoquin':o=P(0,0,12,12,b)+P(0,0,5,3,a)+P(6,0,6,3,a)+P(0,4,3,3,a)+P(4,4,5,3,a)+P(10,4,2,3,a)+P(0,8,5,3,a)+P(6,8,6,3,a)+P(0,0,5,1,hi)+P(6,0,6,1,hi)+P(4,4,5,1,hi)+P(0,8,5,1,hi)+P(6,8,6,1,hi);break;
  case'asfalto':o+=P(2,3,1,1,b)+P(9,2,1,1,b)+P(5,8,1,1,b)+P(10,10,1,1,b)+P(0,11,12,1,lo);break;
  case'agua':o+=P(1,3,3,1,b)+P(4,2,2,1,b)+P(7,8,3,1,b)+P(10,7,2,1,b)+P(2,9,2,1,hi);break;
  case'grava':o+=P(1,1,1,1,b)+P(4,2,1,1,b)+P(8,1,1,1,b)+P(10,4,1,1,b)+P(2,5,1,1,b)+P(6,6,1,1,b)+P(9,8,1,1,b)+P(1,9,1,1,b)+P(5,10,1,1,b)+P(3,7,1,1,hi)+P(7,3,1,1,hi)+P(11,10,1,1,hi);break;
  case'losas':o+=P(0,0,12,1,b)+P(0,0,1,12,b)+P(6,0,1,12,b)+P(0,6,6,1,b)+P(1,1,5,1,hi)+P(7,1,5,1,hi);break;
  case'lona':o+=P(0,0,3,12,b)+P(6,0,3,12,b)+P(3,0,1,12,hi);break;
  default:o+=P(2,2,1,1,b)+P(8,1,1,1,b)+P(5,6,2,1,b)+P(10,8,1,1,b)+P(1,9,1,1,b)+P(7,10,1,1,hi)+P(3,4,1,1,hi)+P(9,4,1,1,lo)}
  return`<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse"><g shape-rendering="crispEdges">${o}</g></pattern>`}
function pxX(x,y,c){let o='';for(let k=0;k<6;k++)for(const[dx,dy]of[[k,k],[5-k,k]])o+=`<rect x="${x+15+dx*5-2.5}" y="${y+15+dy*5-2.5}" width="10" height="10" fill="#181425"/>`;
  for(let k=0;k<6;k++)for(const[dx,dy]of[[k,k],[5-k,k]])o+=`<rect x="${x+15+dx*5}" y="${y+15+dy*5}" width="5" height="5" fill="${c}"/>`;return`<g shape-rendering="crispEdges">${o}</g>`}
// peón pixel: máscara 20×20 generada por geometría, con contorno y luces
const PXPAWN=(()=>{const R=20,m=[];for(let y=0;y<R;y++)for(let x=0;x<R;x++){const cx=x+.5,cy=y+.5;let v=0;
    if((cx-10)**2+(cy-5)**2<=3.7**2)v=1;else if(cy>8&&cy<17.5){const hw=2.6+(cy-8)*.52;if(Math.abs(cx-10)<=Math.min(hw,7))v=1}m.push(v)}
  const g=m.map((v,i)=>{if(v)return 1;const x=i%R,y=(i/R)|0;return[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const X=x+dx,Y=y+dy;return X>=0&&Y>=0&&X<R&&Y<R&&m[Y*R+X]})?0:-1});
  return g.map((v,i)=>{if(v!==1)return v;const x=i%R,y=(i/R)|0,L=x?g[i-1]:-1,U=y?g[i-R]:-1,Rt=x<R-1?g[i+1]:-1,D=y<R-1?g[i+R]:-1;return(L===0||U===0)&&x<10?2:(Rt===0||D===0)?3:1})})();
function pxShade(hex,f){const c=hex.replace('#','');let[r,g,b]=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16));const t=f>0?255:0,k=Math.abs(f);return'#'+[r,g,b].map(v=>Math.round(v+(t-v)*k).toString(16).padStart(2,'0')).join('')}
function pxGrid(g,cols,R=20,u=3,ox=0,oy=0){const by={};for(let y=0;y<R;y++){let x=0;while(x<R){const v=g[y*R+x];let e=x;while(e<R&&g[y*R+e]===v)e++;if(v>=0&&cols[v])(by[v]=by[v]||[]).push(`M${ox+x*u} ${oy+y*u}h${(e-x)*u}v${u}h-${(e-x)*u}z`);x=e}}return Object.keys(by).map(v=>`<path d="${by[v].join('')}" fill="${cols[v]}"/>`).join('')}
function pawnPx(p,color,ring,sel){const c=/^#[0-9a-f]{6}$/i.test(color)?color:'#e43b44',cols=['#181425',c,pxShade(c,.38),pxShade(c,-.32)];
  const base=`<rect x="12" y="51" width="36" height="6" fill="#181425" opacity=".35"/>`+(ring?`<path d="M9 48h42v3h3v6h-3v3H9v-3H6v-6h3z" fill="none" stroke="#e43b44" stroke-width="3"/>`:'')+(sel?`<path d="M6 48h48v12H6z" fill="none" stroke="#fee761" stroke-width="3" stroke-dasharray="6 3"/>`:'');
  return`<g shape-rendering="crispEdges">${base}${pxGrid(PXPAWN,cols,20,3,0,-2)}</g>${p?`<text x="30" y="47" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="12" fill="#ffffff" stroke="#181425" stroke-width="3" paint-order="stroke">${p}</text>`:''}`}
function corpsePx(color){const c=/^#[0-9a-f]{6}$/i.test(color)?color:'#e43b44',cols=['#181425',c,pxShade(c,.38),pxShade(c,-.32)],R=20;
  const t=[];for(let y=0;y<R;y++)for(let x=0;x<R;x++)t.push(PXPAWN[(R-1-x)*R+y]);// girado 90°
  const blood=`<path d="M3 36h9v-3h12v3h9v3h6v6h3v6h-6v3H24v3H9v-3H3v-6H0v-6h3z" fill="#a22633"/><path d="M6 39h9v3H9v3H6z" fill="#e43b44"/>`;
  return`<g shape-rendering="crispEdges">${blood}${pxGrid(t,cols,20,3,6,0)}</g>`}
// avatares: se pixelan al aparecer en pantalla (32×32, paleta de 32 colores)
const PXAV=new Map();
async function pxAvatar(svg){if(svg.dataset.px)return;svg.dataset.px='1';const src=svg.outerHTML;let out=PXAV.get(src);
  if(!out){const R=32,S=R*4,c=svg.cloneNode(true);c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('width',S);c.setAttribute('height',S);c.removeAttribute('class');
    const img=new Image();try{await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(c.outerHTML)})}catch(e){return}
    const cv=document.createElement('canvas');cv.width=S;cv.height=S;const x=cv.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,S,S).data,g=[];
    for(let gy=0;gy<R;gy++)for(let gx=0;gx<R;gx++){const cnt={};let op=0;for(let yy=0;yy<4;yy++)for(let xx=0;xx<4;xx++){const k=((gy*4+yy)*S+gx*4+xx)*4;if(d[k+3]<128)continue;op++;const i=pxIdx(d[k],d[k+1],d[k+2]);cnt[i]=(cnt[i]||0)+1}
      let bi=-1,bc=0;if(op>=6){const dk=(cnt[0]||0)+(cnt[7]||0)+(cnt[1]||0);if(dk>=4)bi=(cnt[0]||0)>=(cnt[7]||0)?((cnt[0]||0)>=(cnt[1]||0)?0:1):7;else for(const i in cnt)if(cnt[i]>bc){bc=cnt[i];bi=+i}}g.push(bi)}
    const vb=(svg.getAttribute('viewBox')||'0 0 100 100').split(/\s+/).map(Number);out=`<g shape-rendering="crispEdges">${pxGrid(g,PXPAL,R,vb[2]/R,vb[0],vb[1])}</g>`;PXAV.set(src,out)}
  svg.innerHTML=out}
if(typeof MutationObserver!=='undefined'&&typeof document!=='undefined'){const pxScan=()=>{if(window.MTHEME==='pixel')document.querySelectorAll('svg.pxa:not([data-px])').forEach(pxAvatar)};
  new MutationObserver(()=>{if(window.MTHEME==='pixel')requestAnimationFrame(pxScan)}).observe(document.documentElement,{childList:true,subtree:true})}
