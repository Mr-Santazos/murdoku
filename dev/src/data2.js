/* ===== muebles nuevos ===== */
Object.assign(OB,{
sangre:['mancha de sangre','una mancha de sangre','ninguna mancha de sangre',1,`<path d="M14 36c-4 3-2 10 5 10 4 0 6-2 10-1 5 1 9 4 14 0 4-3 2-9-3-10-4-1-5-4-10-5-6-1-12 3-16 6z" fill="#8e1626" opacity=".82"/><circle cx="44" cy="22" r="2.6" fill="#8e1626" opacity=".8"/><circle cx="12" cy="26" r="1.8" fill="#8e1626" opacity=".75"/><path d="M22 38c3-2 7-2 9 0" stroke="#c23a4a" stroke-width="2" fill="none" opacity=".6"/>`],
testigo:['testigo','un testigo','ningún testigo',0,`<ellipse cx="30" cy="52" rx="15" ry="4" fill="rgba(0,0,0,.25)"/><path d="M30 10a8.5 8.5 0 0 1 5.7 14.8C41 27 44 33 44 40.5C44 46 41 50 37 51H23C19 50 16 46 16 40.5C16 33 19 27 24.3 24.8A8.5 8.5 0 0 1 30 10Z" fill="#e9e4da" ${O}/><path d="M19 39q11-9 22 0q-11 9-22 0z" fill="#fff" ${O}/><circle cx="30" cy="39" r="4" fill="#3f6fa8" stroke="${INK}" stroke-width="1.5"/><circle cx="30" cy="39" r="1.6" fill="${INK}"/>`],
asiento:['asiento','un asiento','ningún asiento',1,`<rect x="14" y="8" width="32" height="44" rx="6" fill="#3f6fa8" ${O}/><rect x="14" y="8" width="32" height="13" rx="5" fill="#2f4f7f" ${O}/><rect x="9" y="22" width="7" height="26" rx="3" fill="#c9ccd5" ${O}/><rect x="44" y="22" width="7" height="26" rx="3" fill="#c9ccd5" ${O}/><rect x="22" y="10" width="16" height="6" rx="2" fill="#fbf8f2"/>`],
carrito:['carrito','un carrito','ningún carrito',0,`<rect x="12" y="9" width="36" height="42" rx="3" fill="#c9ccd5" ${O}/><path d="M12 24h36M12 38h36" stroke="${INK}" stroke-width="2"/><circle cx="21" cy="16" r="3.5" fill="#b3122a" ${O}/><rect x="30" y="12" width="6" height="9" fill="#3f9a5c" ${O}/><circle cx="24" cy="31" r="3.5" fill="#f3efe6" ${O}/>`],
mandos:['cuadro de mandos','un cuadro de mandos','ningún cuadro de mandos',0,`<rect x="4" y="9" width="52" height="42" rx="6" fill="#3b3440" ${O}/>${[[16,23],[30,21],[44,23]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.5" fill="#eef1f2" ${O}/><path d="M${x} ${y}l3-4" stroke="#b3122a" stroke-width="2"/>`).join('')}<rect x="14" y="36" width="5" height="10" rx="2" fill="#d9b43a" ${O}/><rect x="27" y="35" width="6" height="11" rx="2" fill="#b3122a" ${O}/><rect x="41" y="36" width="5" height="10" rx="2" fill="#d9b43a" ${O}/>`],
altar:['altar','un altar','ningún altar',0,`<rect x="6" y="14" width="48" height="32" rx="2" fill="#fbf8f2" ${O}/><rect x="6" y="14" width="48" height="8" fill="#c9a14a" ${O}/><path d="M30 26v15M24 31h12" stroke="#c9a14a" stroke-width="3.5"/><rect x="11" y="30" width="4" height="11" fill="#f6d98b" ${O}/><rect x="45" y="30" width="4" height="11" fill="#f6d98b" ${O}/>`],
bancoig:['banco','un banco','ningún banco',1,`<rect x="3" y="16" width="54" height="10" rx="2" fill="#6e4426" ${O}/><rect x="3" y="26" width="54" height="18" rx="2" fill="#a8744a" ${O}/><path d="M3 35h54" stroke="#8a5a3c" stroke-width="1.5"/>`],
pulpito:['púlpito','un púlpito','ningún púlpito',0,`<rect x="26" y="38" width="8" height="16" fill="#6e4426" ${O}/><path d="M18 8h24l10 14-10 16H18L8 22z" fill="#8a5a3c" ${O}/><path d="M22 16h16l6 6-6 8H22l-6-8z" fill="#a8744a" ${O}/>`],
atril:['atril','un atril','ningún atril',0,`<path d="M30 40v12M22 54h16" stroke="${INK}" stroke-width="3"/><path d="M13 20l17-9 17 9-17 22z" fill="#8a5a3c" ${O}/><path d="M18 21l12-5v18zM42 21l-12-5v18z" fill="#fbf3dc" ${O}/>`],
organo:['órgano','un órgano','ningún órgano',0,`<rect x="5" y="5" width="50" height="50" rx="3" fill="#7a4a2c" ${O}/>${[0,1,2,3,4,5,6].map(k=>`<rect x="${9+k*6.3}" y="${9+Math.abs(3-k)*4}" width="4.5" height="${30-Math.abs(3-k)*4}" rx="2" fill="#d9d4cf" ${O}/>`).join('')}<rect x="9" y="43" width="42" height="8" fill="#fbf8f2" ${O}/>`],
sombrilla:['sombrilla','una sombrilla','ninguna sombrilla',0,`<circle cx="30" cy="30" r="25" fill="#fbf8f2" ${O}/>${[0,2,4,6].map(k=>{const a1=k*Math.PI/4,a2=(k+1)*Math.PI/4;return`<path d="M30 30L${(30+24*Math.cos(a1)).toFixed(1)} ${(30+24*Math.sin(a1)).toFixed(1)}A24 24 0 0 1 ${(30+24*Math.cos(a2)).toFixed(1)} ${(30+24*Math.sin(a2)).toFixed(1)}Z" fill="#d64545"/>`}).join('')}<circle cx="30" cy="30" r="25" fill="none" ${O}/><circle cx="30" cy="30" r="3" fill="${INK}"/>`],
palmera:['palmera','una palmera','ninguna palmera',0,`${[0,1,2,3,4,5].map(k=>`<ellipse cx="30" cy="14" rx="6" ry="16" fill="${k%2?'#4f8a3c':'#6fb35a'}" ${O} transform="rotate(${k*60} 30 30)"/>`).join('')}<circle cx="30" cy="30" r="6" fill="#8a5a3c" ${O}/>`],
mesalab:['mesa de laboratorio','una mesa de laboratorio','ninguna mesa de laboratorio',0,`<rect x="4" y="11" width="52" height="38" rx="2" fill="#e8e3da" ${O}/><circle cx="16" cy="30" r="7" fill="#8fd0a0" ${O}/><path d="M14 18h4v7h-4z" fill="#c9ccd5" ${O}/><rect x="27" y="17" width="6" height="22" rx="3" fill="#a9d4ea" ${O}/><circle cx="45" cy="30" r="6" fill="#3b3440" ${O}/><path d="M45 24c-3-4 2-6 0-10 4 3 4 7 0 10z" fill="#f29a38"/>`],
tocador:['tocador','un tocador','ningún tocador',0,`<rect x="8" y="24" width="44" height="26" rx="2" fill="#e7a3ae" ${O}/><ellipse cx="30" cy="16" rx="15" ry="12" fill="#c8d6ef" ${O}/><path d="M22 12q5-5 10 0" stroke="#fff" stroke-width="2" fill="none"/><circle cx="17" cy="36" r="3.5" fill="#f6d98b" ${O}/><rect x="36" y="31" width="6" height="11" rx="1" fill="#9a4fb0" ${O}/>`],
butaca:['butaca','una butaca','ninguna butaca',1,`<rect x="13" y="8" width="34" height="16" rx="6" fill="#8e2f3c" ${O}/><rect x="10" y="20" width="9" height="29" rx="3" fill="#6e1f2a" ${O}/><rect x="41" y="20" width="9" height="29" rx="3" fill="#6e1f2a" ${O}/><rect x="18" y="24" width="24" height="23" rx="4" fill="#b8404f" ${O}/>`],
mesajuego:['mesa de juego','una mesa de juego','ninguna mesa de juego',0,`<rect x="5" y="5" width="50" height="50" rx="4" fill="#6e4426" ${O}/><rect x="10" y="10" width="40" height="40" fill="#2f8a55" ${O}/><rect x="16" y="16" width="10" height="14" rx="1.5" fill="#fff" ${O} transform="rotate(-12 21 23)"/><rect x="34" y="30" width="10" height="14" rx="1.5" fill="#fff" ${O} transform="rotate(14 39 37)"/><path d="M20 22l2 3-2 3-2-3z" fill="#d64545"/><circle cx="39" cy="37" r="2" fill="${INK}"/>`],
mostrador:['mostrador','un mostrador','ningún mostrador',0,`<rect x="3" y="13" width="54" height="34" rx="2" fill="#7a4a2c" ${O}/><rect x="3" y="13" width="54" height="9" fill="#a8744a" ${O}/><rect x="36" y="26" width="15" height="13" rx="2" fill="#c9a14a" ${O}/><path d="M39 30h9" stroke="${INK}" stroke-width="1.5"/><circle cx="14" cy="33" r="4.5" fill="#c9a14a" ${O}/>`],
lingotes:['lingotes','unos lingotes','ningún lingote',0,`<path d="M8 47l4-10h15l4 10z" fill="#e8c25a" ${O}/><path d="M29 47l4-10h15l4 10z" fill="#e8c25a" ${O}/><path d="M18 37l4-10h15l4 10z" fill="#f2d478" ${O}/>`],
pupitre:['pupitre','un pupitre','ningún pupitre',0,`<rect x="8" y="13" width="44" height="32" rx="2" fill="#8a5a3c" ${O}/><rect x="13" y="17" width="23" height="22" fill="#f3e6c4" ${O}/><path d="M16 23h16M16 27h16M16 31h12" stroke="#7a6a50" stroke-width="1.5"/><rect x="16" y="18" width="4" height="4" fill="#b3122a"/><circle cx="44" cy="24" r="4" fill="${INK}"/><path d="M44 22l7-11" stroke="#f3efe6" stroke-width="2"/>`]});
// cómo se dice "estaba encima de" cada mueble pisable
const ONP={silla:['ocupaba una silla','no ocupaba ninguna silla'],sillon:['estaba en un sillón','no estaba en ningún sillón'],alfombra:['estaba sobre una alfombra','no pisaba ninguna alfombra'],cama:['estaba en una cama','no estaba en ninguna cama'],hamaca:['estaba en una hamaca','no estaba en ninguna hamaca'],asiento:['ocupaba un asiento','no ocupaba ningún asiento'],bancoig:['estaba sentado en un banco','no estaba en ningún banco'],butaca:['estaba en una butaca','no estaba en ninguna butaca']};

/* ===== salas nuevas ===== */
const TH=(n,f,c,b,s,must,dense)=>({n,f,c,b,s,must,dense});
Object.assign(THEMES,{
cabina:TH(['la','cabina de mando','Cabina'],'metal',['#9a97a6','#7d7a86'],{mandos:1},{asiento:2},['mandos']),
pasaje:TH(['la','cabina de pasajeros','Pasaje'],'carpet',['#2f5d7c','#c9a14a'],{carrito:1,maletas:1,planta:1},{asiento:8},null,.6),
galera:TH(['la','cocina de a bordo','Cocina'],'tiles',['#e6e9ec','#c9d0d6'],{carrito:1,encimera:1,nevera:1},{}),
aseoA:TH(['el','aseo','Aseo'],'tiles',['#f3d3e0','#e3a6c0'],{lavabo:1,inodoro:1},{}),
ala:TH(['el','ala','Ala'],'metal',['#c9ccd5','#a9a4b0'],{motor:1,cajas:1,barril:1},{},['motor']),
bodega:TH(['la','bodega de equipajes','Bodega'],'planks',['#9b7556','#7f5c40'],{maletas:2,cajas:2,baul:1},{}),
recepcion:TH(['la','recepción','Recepción'],'checker',['#f4f0ea','#d7c0a8'],{mostrador:1,planta:2,reloj:1},{sillon:2,alfombra:1},['mostrador']),
terrazaP:TH(['la','terraza','Terraza'],'deck',['#e2c08e','#c9a36b'],{sombrilla:2,palmera:1,planta:1},{hamaca:4}),
baile:TH(['el','salón de baile','Salón de baile'],'planks',['#c99a6a','#a8744a'],{piano:1,radio:1,planta:2},{silla:3,alfombra:1}),
caseta:TH(['la','caseta de baño','Caseta'],'deck',['#d4b07c','#b8945f'],{salvavidas:1,cuerda:1,sombrilla:1},{hamaca:2}),
habit:TH(['la','habitación','Habitación'],'carpet',['#2f5d7c','#c9a14a'],{armario:1,mesita:1,lavabo:1},{cama:1,sillon:1}),
altarT:TH(['el','presbiterio','Presbiterio'],'checker',['#f4f0ea','#c9b8a0'],{altar:1,organo:1,planta:2},{},['altar']),
crucero:TH(['el','crucero','Crucero'],'checker',['#f4f0ea','#c9b8a0'],{pulpito:1,atril:1,planta:1},{bancoig:3}),
nave:TH(['la','nave','Nave'],'checker',['#f4f0ea','#c9b8a0'],{pulpito:1,planta:1},{bancoig:8},['pulpito'],.6),
portico:TH(['el','pórtico','Pórtico'],'tiles',['#d9d4cf','#b5b0ac'],{fuente:1,planta:2},{}),
sacristia:TH(['la','sacristía','Sacristía'],'planks',['#a06e5a','#7f5444'],{armario:1,cajafuerte:1,mesa:1},{silla:1}),
pasadizo:TH(['el','pasadizo','Pasadizo'],'tiles',['#d9d4cf','#b5b0ac'],{planta:1},{}),
estudioV:TH(['el','estudio del vicario','Estudio'],'diamond',['#9ea9e0','#bfc8f0'],{escritorio:1,estanteria:2,planta:1},{sillon:1,alfombra:1},['escritorio']),
recibidor:TH(['el','recibidor','Recibidor'],'checker',['#f4f0ea','#8d8794'],{reloj:1,planta:2,armario:1},{alfombra:2}),
juego:TH(['el','salón de juego','Salón de juego'],'carpet',['#2f5a3c','#c9a14a'],{mesajuego:3,chimenea:1,planta:1},{silla:6,sillon:1},['mesajuego']),
juego2:TH(['el','saloncito','Saloncito'],'carpet',['#5a2a35','#c9a14a'],{mesajuego:1,planta:1,radio:1},{silla:3,sillon:1},['mesajuego']),
fumar:TH(['la','sala de fumar','Fumar'],'planks',['#7f5444','#5f3c30'],{estanteria:1,globo:1,radio:1},{sillon:3}),
balcon:TH(['el','balcón','Balcón'],'tiles',['#d9d4cf','#b5b0ac'],{planta:3},{silla:1}),
galeria:TH(['la','galería de retratos','Galería'],'planks',['#a06e5a','#7f5444'],{armadura:2,reloj:1,planta:1},{alfombra:2}),
capilla:TH(['la','capilla','Capilla'],'checker',['#f4f0ea','#c9b8a0'],{altar:1,atril:1},{bancoig:3},['altar']),
empenos:TH(['la','casa de empeños','Empeños'],'planks',['#9b7556','#7f5c40'],{mostrador:1,estanteria:2,reloj:1},{silla:1},['mostrador']),
trastienda:TH(['la','trastienda','Trastienda'],'planks',['#9b7556','#7f5c40'],{cajas:2,baul:1,estanteria:1},{silla:1}),
sotano:TH(['el','sótano','Sótano'],'concrete',['#a9a4a0','#8f8a86'],{barril:2,cajas:2},{}),
tunel:TH(['el','túnel','Túnel'],'concrete',['#8a7a6a','#6f6050'],{},{}),
vivienda:TH(['la','vivienda del prestamista','Vivienda'],'planks',['#c9848f','#a8646f'],{armario:1,mesita:1,chimenea:1},{cama:1,sillon:1}),
vestbanco:TH(['el','vestíbulo del banco','Banco'],'checker',['#f4f0ea','#8d8794'],{planta:2,reloj:1},{silla:2,alfombra:1}),
cajaB:TH(['la','sala de caja','Caja'],'checker',['#f4f0ea','#c9b8a0'],{mostrador:1,escritorio:1},{silla:2},['mostrador']),
director:TH(['el','despacho del director','Director'],'diamond',['#9ea9e0','#bfc8f0'],{escritorio:1,estanteria:1,cajafuerte:1},{sillon:1,alfombra:1},['escritorio']),
camara:TH(['la','cámara acorazada','Cámara'],'metal',['#9a97a6','#7d7a86'],{cajafuerte:2,lingotes:2},{},['lingotes']),
archivo:TH(['el','archivo','Archivo'],'planks',['#a06e5a','#7f5444'],{estanteria:3},{silla:1}),
iglesiaR:TH(['la','iglesia','Iglesia'],'checker',['#e8e0d0','#b5a890'],{altar:1,pulpito:1,atril:1},{bancoig:5},['altar']),
capitular:TH(['la','sala capitular','Sala capitular'],'tiles',['#d9d4cf','#b5b0ac'],{atril:1,mesa:1},{bancoig:3}),
campanario:TH(['el','campanario','Campanario'],'concrete',['#c9c3bd','#a9a4a0'],{cuerda:2,cajas:1},{}),
scriptorium:TH(['el','scriptorium','Scriptorium'],'planks',['#c99a6a','#a8744a'],{pupitre:4,estanteria:1},{silla:3},['pupitre']),
claustro:TH(['el','claustro','Claustro'],'tiles',['#d9d4cf','#b5b0ac'],{planta:2},{bancoig:2}),
hospital:TH(['el','hospital','Hospital'],'tiles',['#e6e9ec','#c9d0d6'],{mesalab:1,estanteria:1,planta:2},{cama:2},['mesalab']),
cocinaR:TH(['la','cocina','Cocina'],'tiles',['#e8dcc6','#c9b08a'],{chimenea:1,mesa:1,barril:2},{silla:1},['chimenea']),
bibliotecaR:TH(['la','biblioteca','Biblioteca'],'planks',['#7f5444','#5f3c30'],{estanteria:5,atril:1},{},['estanteria']),
refectorio:TH(['el','refectorio','Refectorio'],'planks',['#a06e5a','#7f5444'],{mesa:3,pulpito:1},{bancoig:4}),
celdas:TH(['el','dormitorio de los monjes','Dormitorio'],'planks',['#c9b08a','#a8906a'],{mesita:1,baul:1},{cama:4}),
establo:TH(['el','establo','Establo'],'concrete',['#c9b08a','#a8906a'],{barril:2,cajas:1},{}),
cuartoAm:TH(['el','cuarto amarillo','Cuarto amarillo'],'tiles',['#f3d85a','#e2be3a'],{armario:1,mesita:1,tocador:1},{cama:1,sillon:1},['tocador']),
laboratorio:TH(['el','laboratorio','Laboratorio'],'tiles',['#e6e9ec','#c9d0d6'],{mesalab:2,estanteria:1,cajafuerte:1},{silla:2},['mesalab']),
vestP:TH(['el','vestíbulo del pabellón','Vestíbulo'],'checker',['#f4f0ea','#8d8794'],{reloj:1,planta:1},{alfombra:1}),
desvan:TH(['el','desván','Desván'],'planks',['#dcb98f','#bf986b'],{baul:1,cajas:2},{cama:1}),
guarda:TH(['la','casa del guarda','Guarda'],'planks',['#c9848f','#a8646f'],{chimenea:1,mesa:1},{cama:1,silla:1}),
camerino:TH(['el','camerino','Camerino'],'carpet',['#7a2e3a','#c9a14a'],{tocador:1,armario:1,maniqui:1},{sillon:1},['tocador']),
tramoya:TH(['la','tramoya','Tramoya'],'planks',['#9b7556','#7f5c40'],{cuerda:2,cajas:2,baul:1},{}),
escenario:TH(['el','escenario','Escenario'],'planks',['#b07a54','#8f5f3e'],{piano:1,maniqui:1,armadura:1,atril:1},{silla:2}),
foso:TH(['el','foso de la orquesta','Foso'],'planks',['#7f5444','#5f3c30'],{atril:3,piano:1},{silla:3}),
platea:TH(['la','platea','Platea'],'carpet',['#8e2f3c','#c9a14a'],{},{butaca:14},null,.7),
palco:TH(['el','palco','Palco'],'carpet',['#8e2f3c','#c9a14a'],{planta:1},{butaca:3}),
pasillo:TH(['el','pasillo','Pasillo'],'carpet',['#5a2a35','#c9a14a'],{planta:2,reloj:1},{alfombra:2}),
foyer:TH(['el','foyer','Foyer'],'checker',['#f4f0ea','#c9b8a0'],{planta:2,armadura:1,reloj:1},{sillon:2,alfombra:1}),
escalinata:TH(['la','gran escalera','Escalera'],'stairs',['#e8dcc6','#c9b08a'],{planta:2,armadura:2},{alfombra:1}),
escaleraM:TH(['la','escalera','Escalera'],'stairs',['#d9c6b0','#a8744a'],{},{}),
porteria:TH(['la','portería','Portería'],'tiles',['#e8dcc6','#c9b08a'],{mesa:1,estanteria:1,reloj:1},{silla:1}),
taller:TH(['el','taller','Taller'],'concrete',['#cfcbc8','#a9a4a0'],{banco:1,cajas:1,maniqui:1},{silla:1}),
tienda:TH(['la','tienda','Tienda'],'planks',['#9b7556','#7f5c40'],{mostrador:1,estanteria:2},{},['mostrador']),
buhardilla:TH(['la','buhardilla','Buhardilla'],'planks',['#dcb98f','#bf986b'],{baul:1,cajas:2},{cama:1}),
alcoba:TH(['la','alcoba de madame','Alcoba'],'carpet',['#7a2e3a','#c9a14a'],{armario:1,tocador:1,chimenea:1,cajafuerte:1},{cama:1,sillon:1},['chimenea'])});

/* ===== reparto ===== */
const CASTS={
ac:AC_NAMES,
vic:[['Lord Ashby','Ashby','m'],['Mrs. Brompton','Brompton','f'],['El doctor Carlisle','Carlisle','m'],['Miss Denholm','Denholm','f'],['Mr. Ellington','Ellington','m'],['Lady Fenwick','Fenwick','f'],['Mr. Grimsby','Grimsby','m'],['Mrs. Hathaway','Hathaway','f'],['Miss Ivers','Ivers','f'],['Mr. Jarrow','Jarrow','m'],['Mrs. Kettering','Kettering','f'],['El capitán Lowell','Lowell','m'],['Miss Merriweather','Merriweather','f'],['Mr. Norcross','Norcross','m'],['Mrs. Oakley','Oakley','f'],['El reverendo Pryce','Pryce','m'],['Miss Radcliffe','Radcliffe','f'],['Mr. Stokes','Stokes','m'],['Mrs. Tilney','Tilney','f'],['Mr. Vickers','Vickers','m'],['Lady Wexford','Wexford','f']],
fr:[['Madame Arnaud','Arnaud','f'],['Monsieur Bertin','Bertin','m'],['Mademoiselle Clément','Clément','f'],['El profesor Dufresne','Dufresne','m'],['Madame Esnault','Esnault','f'],['Monsieur Fournier','Fournier','m'],['Mademoiselle Girard','Girard','f'],['Monsieur Hébert','Hébert','m'],['Madame Isoré','Isoré','f'],['El vizconde Jouvet','Jouvet','m'],['Monsieur Lacroix','Lacroix','m'],['Madame Moreau','Moreau','f'],['Monsieur Noiret','Noiret','m'],['Mademoiselle Olivier','Olivier','f'],['El doctor Perrin','Perrin','m'],['Monsieur Renard','Renard','m'],['Madame Sorel','Sorel','f'],['Monsieur Thibault','Thibault','m'],['Mademoiselle Vernet','Vernet','f']],
monk:[['Fray Anselmo','Anselmo','m'],['Fray Bernardo','Bernardo','m'],['Fray Casiano','Casiano','m'],['Fray Dámaso','Dámaso','m'],['Fray Eusebio','Eusebio','m'],['Fray Fulgencio','Fulgencio','m'],['Fray Gregorio','Gregorio','m'],['Fray Hilario','Hilario','m'],['Fray Isidoro','Isidoro','m'],['Fray Lorenzo','Lorenzo','m'],['Fray Matías','Matías','m'],['Fray Nicodemo','Nicodemo','m'],['Fray Odón','Odón','m'],['Fray Pacomio','Pacomio','m'],['Fray Rufino','Rufino','m'],['Fray Silvestre','Silvestre','m']]};

/* ===== armas ===== */
const WEAPONS={casa:[['el candelabro','vela'],['el abrecartas','hoja'],['la llave inglesa','llave'],['el veneno','frasco'],['la cuerda','cuerda'],['el revólver','pistola']],
tren:[['el puñal','hoja'],['la navaja de afeitar','hoja'],['el revólver','pistola']],barco:[['el revólver','pistola'],['el puñal','hoja'],['el chal de seda','cuerda']],
mansion:[['la daga','hoja'],['el atizador','palo'],['el veneno','frasco']],avion:[['el dardo envenenado','dardo'],['la cerbatana','palo']],
isla:[['el cordón','cuerda'],['el remo','palo'],['el frasco de somníferos','frasco']],vicaria:[['el revólver','pistola'],['el candelabro','vela']],
bridge:[['el estilete','hoja'],['el abrecartas','hoja']],baskerville:[['el bastón','palo'],['el revólver','pistola']],
pelirrojos:[['la palanca','palo'],['el revólver','pistola']],rosa:[['el veneno','frasco'],['el libro envenenado','libro'],['el candelabro','vela']],
cuarto:[['el atizador','palo'],['el revólver','pistola']],opera:[['la soga','cuerda'],['el estilete','hoja']],morgue:[['la navaja de afeitar','hoja'],['el atizador','palo']]};

/* ===== escenarios especiales nuevos ===== */
const DEF_EDGE=['estaba junto a una pared exterior','no tocaba ninguna pared exterior'];
const tplRules=(what)=>`Una pared exterior es cualquier casilla en el borde de ${what}.`;
Object.assign(SCEN.tren,{author:'Agatha Christie',cast:'ac',dress:'tren'});
Object.assign(SCEN.barco,{author:'Agatha Christie',cast:'ac',dress:'barco'});
Object.assign(SCEN.mansion,{author:'Agatha Christie',cast:'ac',dress:'mansion'});
Object.assign(SCEN,{
avion:{author:'Agatha Christie',title:'Muerte en las nubes',short:'el avión',bg:'sky',cast:'ac',dress:'tren',edge:['estaba junto a una ventanilla','no estaba junto a ninguna ventanilla'],edgeRule:'«Ventanilla» es cualquier casilla en el borde del avión.',victim:['la prestamista Odette Marchal','Marchal','f'],
  story:(v,ppl)=>`Vuelo de mediodía entre París y Londres. Sobrevolando el canal de la Mancha, un auxiliar descubre ${v}. Nadie ha entrado ni salido del avión: a bordo viajaban ${ppl}.`},
isla:{author:'Agatha Christie',title:'Maldad bajo el sol',short:'el hotel',bg:'island',cast:'ac',dress:'barco',edge:DEF_EDGE,edgeRule:tplRules('el hotel'),victim:['la actriz Vivian Hale','Hale','f'],
  tpl:['...AAABB...','..AAAABBB..','.CCCDDDBBE.','.CCCDDDEEE.','FFCCDDDEEEG','FFHHHIIIEGG','FFHHHIIIJGG','.KHHHIIIJJ.','.KKKLLLJJJ.','..KKLLLMM..','...KLLLM...'],
  legend:{A:'habit',B:'habit',C:'salon',D:'recepcion',E:'barb',F:'terrazaP',G:'terrazaP',H:'comedor',I:'baile',J:'habit',K:'cocina',L:'terrazaP',M:'caseta'},flip:'hv',
  story:(v,ppl)=>`Un hotel de lujo en una pequeña isla de la costa de Devon. Al atardecer, con la marea alta cubriendo la calzada, encuentran ${v}. Nadie ha podido salir de la isla: ${ppl}.`},
vicaria:{author:'Agatha Christie',title:'Asesinato en la vicaría',short:'la vicaría',bg:'churchyard',cast:'vic',dress:'mansion',edge:DEF_EDGE,edgeRule:tplRules('la vicaría o de la iglesia'),victim:['el coronel Ambrose Lytton','Lytton','m'],
  tpl:['EEEFFF.AAA.','EEEFFF.AAA.','EEEFFFBBBBB','GGGHHHBBBBB','GGGHHH.CCCS','GGGHHH.CCCS','IIIJJJPCCCS','IIIJJJPCCC.','IIIJJJ.CCC.','.KKKK..DDD.','.KKKK..DDD.'],
  legend:{A:'altarT',B:'crucero',C:'nave',D:'portico',S:'sacristia',P:'pasadizo',E:'estudioV',F:'salon',G:'comedor',H:'cocina',I:'recibidor',J:'dormitorio',K:'invernadero'},flip:'h',
  story:(v,ppl)=>`Una tarde cualquiera en un apacible pueblo inglés, el vicario regresa a casa y encuentra en su estudio ${v}. Esa tarde pasaron por la vicaría y la iglesia ${ppl}.`},
bridge:{author:'Agatha Christie',title:'Cartas sobre la mesa',short:'el piso',bg:'street',cast:'ac',dress:'gala',edge:DEF_EDGE,edgeRule:tplRules('el piso'),victim:['el anfitrión Lucien Vardas','Vardas','m'],
  tpl:['AAAAABBBB..','AAAAABBBBCC','AAAAABBBBCC','DDDEEEFFFCC','DDDEEEFFFGG','DDDEEEFFFGG','HHHIIIJJJGG','HHHIIIJJJKK','.HHIIIJJJKK','.LLLLMMMMKK','.LLLLMMMM..'],
  legend:{A:'juego',B:'juego2',C:'balcon',D:'biblioteca',E:'comedor',F:'fumar',G:'cocina',H:'recibidor',I:'dormitorio',J:'bano',K:'despensa',L:'vestibulo',M:'estudio'},flip:'hv',
  story:(v,ppl)=>`Una velada de bridge en un elegante piso de Londres. Mientras las partidas siguen, alguien se acerca a la chimenea y encuentra ${v}. Esa noche estaban invitados ${ppl}.`},
baskerville:{author:'Arthur Conan Doyle',title:'El sabueso de los Baskerville',short:'la mansión',bg:'moor',cast:'vic',dress:'victorian',edge:DEF_EDGE,edgeRule:tplRules('la mansión'),victim:['sir Reginald Thornbury','Thornbury','m'],
  tpl:['AAAABBBCCCC','AAAABBBCCCC','DDDDDEEEEFF','DDDDDEEEEFF','GGG.HHH.III','GGG.HHH.III','GGG.HHH.III','JJJ.KKK.LLL','JJJ.KKK.LLL','JJJ.KKK.LLL','JJJ.KKK.LLL'],
  legend:{A:'biblioteca',B:'vestibulo',C:'comedor',D:'galeria',E:'salon',F:'estudio',G:'cocina',H:'billar',I:'invernadero',J:'dormitorio',K:'capilla',L:'invitados'},flip:'h',
  story:(v,ppl)=>`La niebla cubre el páramo de Dartmoor y a lo lejos se oye un aullido. Al amanecer, en la vieja mansión familiar, encuentran ${v}. Nadie se atrevió a cruzar el páramo de noche: en la casa estaban ${ppl}.`},
pelirrojos:{author:'Arthur Conan Doyle',title:'La liga de los pelirrojos',short:'la casa de empeños y el banco',bg:'street',cast:'vic',dress:'victorian',edge:DEF_EDGE,edgeRule:tplRules('los edificios o del túnel'),victim:['el prestamista Silas Crowe','Crowe','m'],
  tpl:['AAAA...EEEE','AAAA...EEEE','BBBB...EEEE','BBBB...FFFF','CCCC...FFFF','CCCCT..GGGG','DDDDTT.GGGG','DDDD.TTHHHH','DDDD..THHHH','IIII...HHHH','IIII...JJJJ'],
  legend:{A:'empenos',B:'trastienda',C:'vivienda',D:'sotano',T:'tunel',E:'vestbanco',F:'director',G:'cajaB',H:'camara',I:'archivo',J:'archivo'},flip:'h',
  story:(v,ppl)=>`En una tranquila plaza de Londres, una casa de empeños comparte pared con la sucursal de un banco. El lunes al amanecer encuentran ${v}, y alguien ha excavado un túnel bajo la calle. Bajo sospecha: ${ppl}.`},
abadia:{author:'Umberto Eco',title:'La Abadía del Crimen',short:'la abadía',bg:'snowabbey',cast:'monk',dress:'monk',reloj:true,kiv:300,night:60,edge:['estaba junto a un muro exterior','no tocaba ningún muro exterior'],edgeRule:'Un muro exterior es cualquier casilla en el borde de la abadía.',victim:['fray Venancio','Venancio','m'],
  tpl:['AAAA...BBBB','AAAA...BBBB','AAAACCCBBBB','..DDCCCEE..','..DDCCCEE..','FFFFCCCGGGG','FFFF...GGGG','FFFF.HHGGGG','IIII.HH.JJJ','IIII.HH.JJJ','IIIIKKKKJJJ'],
  legend:{A:'iglesiaR',B:'celdas',C:'claustro',D:'capitular',E:'campanario',F:'scriptorium',G:'bibliotecaR',H:'hospital',I:'cocinaR',J:'establo',K:'refectorio'},flip:'h',
  story:(v,ppl)=>`Año del Señor de 1327. Fray Guillermo y su novicio Adso llegan a una abadía benedictina para investigar una muerte. A la hora de vísperas encuentran ${v} junto a los manuscritos. El abad os da siete días, pero el asesino no piensa esperar: cada vez que cae la noche, otro monje muere. En la abadía estaban ${ppl}.`},
rosa:{author:'Umberto Eco',title:'El nombre de la rosa',short:'la abadía',bg:'snowabbey',cast:'monk',dress:'monk',edge:['estaba junto a un muro exterior','no tocaba ningún muro exterior'],edgeRule:'Un muro exterior es cualquier casilla en el borde de la abadía o junto al patio del claustro.',victim:['fray Teobaldo','Teobaldo','m'],
  tpl:['...AAAAA...','.BBAAAAACC.','.BBAAAAACC.','DDDEEEEEFFF','DDDE...EFFF','DDDE...EFFF','GGGE...EHHH','GGGEEEEEHHH','GGGIIIJJHHH','.KKIIIJJHH.','..KKIIJJH..'],
  legend:{A:'iglesiaR',B:'capitular',C:'campanario',D:'scriptorium',E:'claustro',F:'hospital',G:'cocinaR',H:'bibliotecaR',I:'refectorio',J:'celdas',K:'establo'},flip:'h',
  story:(v,ppl)=>`Invierno de 1327. En una abadía del norte de Italia, famosa por su biblioteca laberíntica, encuentran ${v}, el bibliotecario. La nieve ha cerrado los caminos y solo los monjes estaban en la abadía: ${ppl}.`},
cuarto:{author:'Gaston Leroux',title:'El misterio del cuarto amarillo',short:'el castillo',bg:'forest',cast:'fr',dress:'victorian',edge:DEF_EDGE,edgeRule:tplRules('los edificios'),victim:['la científica Hélène Varenne','Varenne','f'],
  tpl:['AAABBBC....','AAABBBC....','DDDEEEC....','DDDEEEFF...','GGGHHHFF...','....IIIJJJJ','....IIIJJJJ','.....KKLLLL','.....KKLLLL','.....MMNNN.','.....MMNNN.'],
  legend:{A:'salon',B:'biblioteca',C:'galeria',D:'comedor',E:'cocina',F:'vestibulo',G:'dormitorio',H:'estudio',I:'vestP',J:'laboratorio',K:'desvan',L:'cuartoAm',M:'despensa',N:'guarda'},flip:'hv',
  story:(v,ppl)=>`Medianoche en un castillo rodeado de bosque. Unos gritos llegan desde el pabellón del laboratorio, junto al cuarto amarillo, cerrado por dentro. Allí encuentran ${v}. Esa noche estaban en la finca ${ppl}.`},
opera:{author:'Gaston Leroux',title:'El fantasma de la Ópera',short:'la Ópera',bg:'street',cast:'fr',dress:'galaV',edge:DEF_EDGE,edgeRule:tplRules('el teatro'),victim:['el empresario Gustave Ravel','Ravel','m'],
  tpl:['BBBCCCCDDDD','BBBCCCCDDDD','EEEEEEEEEEE','EEEEEEEEEEE','FF.GGGGG.HH','FF.IIIII.HH','FF.IIIII.HH','JJ.IIIII.KK','JJLLLLLLLKK','.MMMMNNNNN.','..MMMNNNN..'],
  legend:{B:'camerino',C:'tramoya',D:'camerino',E:'escenario',F:'palco',G:'foso',H:'palco',I:'platea',J:'palco',K:'palco',L:'pasillo',M:'foyer',N:'escalinata'},flip:'h',
  story:(v,ppl)=>`Noche de estreno en la Ópera de París. Tras la caída del telón, entre rumores sobre un fantasma, encuentran ${v}. Las puertas se cerraron con todos dentro: ${ppl}.`},
blackwood:{title:'Tres noches en Blackwood Hall',short:'Blackwood Hall',bg:'lawn',cast:'ac',dress:'mansion',chap:true,edge:DEF_EDGE,edgeRule:tplRules('la casa'),victim:['lord Edmund Blackwood','Blackwood','m'],
  tpl:['AAABBCC','AAABBCC','DDDBBCC','DDDEEEE','FFGEEEE','FFGGGHH','FFGGGHH'],legend:{A:'biblioteca',B:'vestibulo',C:'comedor',D:'salon',E:'estudio',F:'cocina',G:'dormitorio',H:'bano'},flip:'hv',
  story:(v,ppl)=>`Han encontrado ${v}. En la casa estaban ${ppl}.`},
ninguno:{author:'Agatha Christie',title:'Y no quedó ninguno',short:'la casa de la isla',bg:'island',cast:'ac',dress:'mansion',reloj:true,edge:DEF_EDGE,edgeRule:tplRules('la casa'),victim:['el joven Anthony Marlowe','Marlowe','m'],
  tpl:['..AAA.BBB..','.AAAA.BBBB.','CCCDDDDDEEE','CCCDDDDDEEE','CCCDDDDDEEE','FFFGGHHHIII','FFFGGHHHIII','FFFGGHHHIII','.JJJKKKLLL.','.JJJKKKLLL.','..JJMMMLL..'],
  legend:{A:'dormitorio',B:'invitados',C:'biblioteca',D:'salon',E:'comedor',F:'estudio',G:'vestibulo',H:'cocina',I:'despensa',J:'terrazaP',K:'recibidor',L:'bano',M:'terrazaP'},flip:'hv',
  story:(v,ppl)=>`Diez desconocidos aceptan una invitación a una casa en una isla frente a la costa de Devon. Durante la cena, un gramófono los acusa de viejos crímenes y poco después encuentran ${v}. La lancha no volverá hasta que amaine el temporal, y el asesino no ha terminado: ${ppl}.`},
morgue:{author:'Edgar Allan Poe',title:'Los crímenes de la calle Morgue',short:'el edificio',bg:'roofs',cast:'fr',dress:'victorian',edge:DEF_EDGE,edgeRule:'Una pared exterior es cualquier casilla en el borde del edificio o junto al patio.',victim:['madame Léonie Duclos','Duclos','f'],
  tpl:['AAAABBBCCCC','AAAABBBCCCC','DDDDBBBEEEE','DDDDFFFEEEE','GGGG...HHHH','GGGG...HHHH','IIII...JJJJ','IIIIKKKJJJJ','LLLLKKKMMMM','LLLLNNNMMMM','....NNN....'],
  legend:{A:'alcoba',B:'escaleraM',C:'salon',D:'comedor',E:'buhardilla',F:'bano',G:'cocina',H:'taller',I:'dormitorio',J:'buhardilla',K:'escaleraM',L:'tienda',M:'porteria',N:'vestibulo'},flip:'hv',
  story:(v,ppl)=>`París, calle Morgue, de madrugada. Unos gritos espantosos despiertan a los vecinos, que suben al cuarto piso y encuentran ${v}. Ninguno de ellos ha salido del edificio: ${ppl}.`}});
const AUTHORS=[['Agatha Christie',['tren','barco','mansion','avion','isla','vicaria','bridge','ninguno']],['Arthur Conan Doyle',['baskerville','pelirrojos']],['Umberto Eco',['rosa','abadia']],['Gaston Leroux',['cuarto','opera']],['Edgar Allan Poe',['morgue']]];

/* plantillas: letras = salas; '.' = fuera */
function layoutTpl(sc){
  const S=SCEN[sc],N=S.tpl.length,fh=/h/.test(S.flip)&&ri(2),fv=/v/.test(S.flip)&&ri(2),mask=Array(N*N).fill(false),room=Array(N*N).fill(-1),ids={},list=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const ch=S.tpl[fv?N-1-r:r][fh?N-1-c:c];if(ch==='.')continue;const i=r*N+c;mask[i]=true;
    if(!(ch in ids)){ids[ch]=list.length;list.push(S.legend[ch])}room[i]=ids[ch]}
  return{mask,room,rooms:numberRooms(list),ov:{}}}
// avión en diagonal: fuselaje y alas
function layoutPlane(N){
  const mask=Array(N*N).fill(false),room=Array(N*N).fill(-1),flip=ri(2),kinds=[],ids={};
  const put=(r,c,k)=>{if(r<0||c<0||r>=N||c>=N)return;const cc=flip?N-1-c:c,i=r*N+cc;mask[i]=true;if(!(k in ids)){ids[k]=kinds.length;kinds.push(k)}room[i]=ids[k]};
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const d=r-c,s=r+c;
    if(Math.abs(d)<=1){put(r,c,s<=3?'cabina':s<=7?'pasaje|1':s<=9?'galera':s<=13?'pasaje|2':s<=16?'aseoA':'bodega')}
    else if(s>=9&&s<=11&&Math.abs(d)<=8)put(r,c,d<0?'ala|der':'ala|izq');
    else if(s>=18&&Math.abs(d)<=3)put(r,c,'bodega')}
  const rooms=kinds.map(k=>{const[t,x]=k.split('|');if(t==='ala')return{th:'ala',n:['el',x==='izq'?'ala izquierda':'ala derecha',x==='izq'?'Ala izquierda':'Ala derecha']};if(t==='pasaje')return{th:'pasaje',n:['la',x==='1'?'cabina delantera':'cabina trasera',x==='1'?'Cabina delantera':'Cabina trasera']};return named(t)});
  return{mask,room,rooms,ov:{}}}
