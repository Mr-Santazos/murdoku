// Script v4 sobre una hoja que viene de la v3: columna «nombre» en jugadores y casos borrados que se quedan.
// Uso: node script_v4.js /ruta/al/Codigo_v3.gs
const fs=require('fs'),vm=require('vm'),make=require('/tmp/pp/gas.js');
const v3=make(process.argv[2]);
const v4ctx={...v3.ctx};vm.createContext(v4ctx);vm.runInContext(fs.readFileSync('/home/claude/murdoku/dev/gh/Codigo.gs','utf8'),v4ctx);
const p3=b=>JSON.parse(v3.ctx.doPost({postData:{contents:JSON.stringify(b)}})),p4=b=>JSON.parse(v4ctx.doPost({postData:{contents:JSON.stringify(b)}}));
const h=n=>n.toString(16).padStart(2,'0'),id=c=>c.repeat(24),key=c=>c.repeat(48);
const ana={id:id('a'),key:key('a')},bru={id:id('b'),key:key('b')},car={id:id('c'),key:key('c')};
const caso={t:'La cena',au:'Ana',lv:1,N:5,out:false,n:6,d:1,m:{},c:{title:'La cena',ppl:[]}};
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
// con la v3
p3({a:'put',...ana,col:'casos',doc:'COM-AAAA',data:caso});p3({a:'put',...bru,col:'favoritos',doc:bru.id,data:{favs:[{code:'COM-AAAA'}]},public:false});
p3({a:'put',...car,col:'ranking',doc:car.id,data:{alias:'Carla'}});
ok('v3: cabecera de jugadores sin nombre',JSON.stringify(v3.sheets.jugadores.rows[0])==='["id","clave","creado","visto","bloqueado"]');
// cambia a la v4
ok('v4: ping da versión 4',p4({a:'ping'}).v===4);
p4({a:'get',...ana,nombre:'Ana la detective',col:'casos',doc:'COM-AAAA'});
const J=()=>v3.sheets.jugadores.rows;
ok('v4: cabecera con «nombre»',J()[0][5]==='nombre');
ok('v4: nombre de Ana guardado al leer',J().find(r=>r[0]===ana.id)[5]==='Ana la detective');
p4({a:'put',...ana,nombre:'Ana B.',col:'ranking',doc:ana.id,data:{alias:'Ana B.'}});
ok('v4: se queda el último nombre',J().find(r=>r[0]===ana.id)[5]==='Ana B.');
p4({a:'get',...ana,nombre:'<b>x</b>',col:'casos',doc:'COM-AAAA'});ok('v4: sin < ni >',J().find(r=>r[0]===ana.id)[5]==='bx/b');
p4({a:'get',...ana,nombre:'Ana B.',col:'casos',doc:'COM-AAAA'});
p4({a:'put',id:id('d'),key:key('d'),nombre:'Dora',col:'ranking',doc:id('d'),data:{alias:'Dora'}});ok('v4: jugador nuevo con nombre',J().find(r=>r[0]===id('d'))[5]==='Dora');
p4({a:'get',id:id('e'),key:'f'.repeat(48),nombre:'Intruso',col:'casos',doc:'COM-AAAA'});ok('v4: con clave mala no cambia nada',!J().some(r=>r[5]==='Intruso'));
// borrar un caso
const r=p4({a:'del',...ana,col:'casos',doc:'COM-AAAA'});ok('v4: del responde kept',r.ok&&r.kept);
ok('v4: la fila sigue en datos marcada',v3.sheets.datos.rows.some(f=>f[0]==='casos'&&f[1]==='COM-AAAA'&&f[3]==='borrado'));
ok('v4: «casos publicados» con fecha de borrado',v3.sheets['casos publicados'].rows[0][11]==='borrado por su autor'&&!!v3.sheets['casos publicados'].rows.find(f=>f[0]==='COM-AAAA')[11]);
ok('v4: fuera de la comunidad',!p4({a:'comunidad',...car}).casos.some(c=>c.code==='COM-AAAA'));
ok('v4: fuera de list',!p4({a:'list',...ana,col:'casos'}).docs.length);
let g=p4({a:'get',...bru,col:'casos',doc:'COM-AAAA'});ok('v4: Bruno (favorito) lo recibe marcado',!!g.doc&&g.borrado===true);
g=p4({a:'get',...car,col:'casos',doc:'COM-AAAA'});ok('v4: Carla (sin favorito) no',!g.doc&&g.borrado===true);
g=p4({a:'get',col:'casos',doc:'COM-AAAA'});ok('v4: sin identificar no',!g.doc);
g=p4({a:'get',...ana,col:'casos',doc:'COM-AAAA'});ok('v4: su autora sí',!!g.doc);
ok('v4: otra persona no puede quedarse el código',p4({a:'put',...car,col:'casos',doc:'COM-AAAA',data:caso}).error==='ajeno');
// volver a publicar
ok('v4: Ana lo vuelve a publicar',p4({a:'put',...ana,col:'casos',doc:'COM-AAAA',data:caso}).ok);
ok('v4: vuelve a la comunidad',p4({a:'comunidad',...car}).casos.some(c=>c.code==='COM-AAAA'));
g=p4({a:'get',...car,col:'casos',doc:'COM-AAAA'});ok('v4: Carla lo abre sin marca',!!g.doc&&!g.borrado);
ok('v4: fecha de borrado limpia',v3.sheets['casos publicados'].rows.find(f=>f[0]==='COM-AAAA')[11]==='');
// otros documentos se siguen borrando de verdad
p4({a:'put',...ana,col:'notas',doc:'x1',data:{a:1}});p4({a:'del',...ana,col:'notas',doc:'x1'});ok('v4: otras colecciones se borran',!v3.sheets.datos.rows.some(f=>f[0]==='notas'));
v4ctx.rehacerVistas();ok('v4: rehacerVistas sin errores',true);
console.log('jugadores:',JSON.stringify(J().map(r=>[r[0].slice(0,3),r[5]])));
