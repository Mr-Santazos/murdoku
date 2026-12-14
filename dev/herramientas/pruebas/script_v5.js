// Script v5 (fallos y sugerencias) sobre una hoja que viene de la v4. Uso: cp gas.js /tmp/pp/gas.js; cp <Codigo.gs de la v4> /tmp/Codigo_v4.gs; node script_v5.js (desde la raíz del repositorio)
const make=require('/tmp/pp/gas.js'),fs=require('fs'),vm=require('vm');
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
// hoja que viene de la v4
const v4=make('/tmp/Codigo_v4.gs');const ana={id:'a'.repeat(24),key:'a'.repeat(48)},bru={id:'b'.repeat(24),key:'b'.repeat(48)};
v4.post({a:'put',...ana,nombre:'Ana',col:'ranking',doc:ana.id,data:{alias:'Ana'}});
ok('v4 no conoce reporte',v4.post({a:'reporte',...ana,tipo:'fallo',msg:'hola hola'}).error==='accion');
v4.post({a:'log',...ana,col:'reportes',data:{tipo:'idea',msg:'por la v4'}});
ok('v4: va a e_reportes',v4.sheets.e_reportes.rows.length===2);
const c5={...v4.ctx};vm.createContext(c5);vm.runInContext(fs.readFileSync('dev/gh/Codigo.gs','utf8'),c5);
const p=b=>JSON.parse(c5.doPost({postData:{contents:JSON.stringify(b)}}));
ok('ping v5',p({a:'ping'}).v===5);
let r=p({a:'reporte',...ana,nombre:'Ana B.',tipo:'fallo',msg:'  Al tocar la casilla C3 no pasa nada  ',estilo:'pixel',idioma:'es',nav:'Mozilla/5.0 (Linux; Android 14)'});
ok('reporte ok',r.ok&&r.at);
const R=()=>v4.sheets.reportes.rows;
ok('cabecera',JSON.stringify(R()[0])===JSON.stringify(['fecha','id','detective','tipo','mensaje','estilo','idioma','navegador','estado']));
ok('fila',R()[1][1]===ana.id&&R()[1][2]==='Ana B.'&&R()[1][3]==='Fallo'&&R()[1][4]==='Al tocar la casilla C3 no pasa nada'&&R()[1][5]==='pixel'&&R()[1][8]==='');
p({a:'reporte',...ana,tipo:'idea',msg:'=IMPORTXML("http://x")'});ok('sin fórmula + nombre de jugadores',R()[2][4]==="'=IMPORTXML(\"http://x\")"&&R()[2][2]==='Ana B.'&&R()[2][3]==='Sugerencia');
p({a:'reporte',...ana,tipo:'raro',msg:'x'.repeat(5000)});ok('tipo desconocido y recorte',R()[3][3]==='Otra cosa'&&R()[3][4].length===1000);
ok('corto rechazado',p({a:'reporte',...ana,tipo:'fallo',msg:' a '}).error==='datos');
ok('clave mala',p({a:'reporte',id:ana.id,key:'c'.repeat(48),tipo:'fallo',msg:'hola hola'}).error==='clave');
ok('sin id',p({a:'reporte',tipo:'fallo',msg:'hola hola'}).error==='id');
r=p({a:'reporte',...bru,tipo:'fallo',msg:'soy nuevo'});ok('jugador nuevo sin nombre = Detective',R()[R().length-1][2]==='Detective');
let n=0;for(let i=0;i<12;i++)if(p({a:'reporte',...bru,tipo:'fallo',msg:'otro '+i}).error==='demasiadas')n++;
ok('límite diario (10)',n===3);
ok('no se puede leer reportes ajenos por events',p({a:'events',...bru,col:'reportes'}).events.length===0&&p({a:'events',col:'reportes'}).events.length===0);
ok('el autor sí ve los suyos de la v4',p({a:'events',...ana,col:'reportes'}).events.length===1);
ok('list de datos no los tiene',!v4.sheets.datos.rows.some(f=>f[0]==='reportes'));
ok('ranking sigue',p({a:'get',...ana,col:'ranking',doc:ana.id}).doc.data.alias==='Ana');
