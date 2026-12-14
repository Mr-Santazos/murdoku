// Script v6 (idiomas) sobre una hoja que viene de la v5. Uso: cp gas.js /tmp/pp/gas.js; git show <commit con la v5>:dev/gh/Codigo.gs > /tmp/Codigo_v5.gs; node dev/herramientas/pruebas/script_v6.js (desde la raíz del repositorio)
const make=require('/tmp/pp/gas.js'),fs=require('fs'),vm=require('vm');
const ok=(m,c)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
const ana={id:'a'.repeat(24),key:'a'.repeat(48)};
const caso=(t,lg,story)=>({v:1,t,au:'Ana',lv:2,N:5,out:false,n:4,d:Date.now(),m:{N:5,r:'0'.repeat(25),th:['salon'],...(lg?{lg}:{})},...(lg?{lg}:{}),c:{title:t,story:story||'',place:'',vic:{name:'X'},ppl:[],rooms:[],clues:[]},pz:{}});
// hoja que viene de la v5, con un caso publicado antes de los idiomas
const v5=make('/tmp/Codigo_v5.gs');
ok('v5: caso sin idioma',!v5.post({a:'put',...ana,col:'casos',doc:'COM-2222',data:caso('Caso viejo'),public:true}).error);
const c6={...v5.ctx};vm.createContext(c6);vm.runInContext(fs.readFileSync('dev/gh/Codigo.gs','utf8'),c6);
const p=b=>JSON.parse(c6.doPost({postData:{contents:JSON.stringify(b)}}));
ok('ping v6',p({a:'ping'}).v===6);
ok('caso en portugués',!p({a:'put',...ana,col:'casos',doc:'COM-3333',data:caso('O crime da praia','pt'),public:true}).error);
ok('palabra portuguesa en caso portugués: rechazada',p({a:'put',...ana,col:'casos',doc:'COM-4444',data:caso('Que caralho','pt'),public:true}).error==='palabras');
ok('«porra» en caso español: se admite (es una palabra normal)',!p({a:'put',...ana,col:'casos',doc:'COM-5555',data:caso('La porra del guardia','es'),public:true}).error);
ok('«porra» en caso portugués: rechazada',p({a:'put',...ana,col:'casos',doc:'COM-6666',data:caso('Que porra','pt'),public:true}).error==='palabras');
ok('palabra italiana en la historia de un caso italiano: rechazada',p({a:'put',...ana,col:'casos',doc:'COM-7777',data:caso('Il caso','it','che stronzata'),public:true}).error==='palabras');
ok('lista común en cualquier idioma',p({a:'put',...ana,col:'casos',doc:'COM-8888',data:caso('fuck','it'),public:true}).error==='palabras');
const H=v5.sheets['casos publicados'].rows;
ok('cabecera con idioma',H[0][12]==='idioma');
ok('columna idioma',H.find(f=>f[0]==='COM-3333')[12]==='pt'&&H.find(f=>f[0]==='COM-5555')[12]==='es');
const r=p({a:'comunidad',...ana});const by=k=>r.casos.find(x=>x.code===k);
ok('comunidad devuelve el idioma',by('COM-3333').lg==='pt'&&by('COM-3333').m.lg==='pt'&&!by('COM-2222').lg);
