// Comprueba que la versión 1 del generador no cambia: compara muchos casos entre una copia anterior y la actual.
// Uso: git show <commit>:dev/murdoku.html > /tmp/old.html && node herramientas/pruebas/version1_igual.js /tmp/old.html
const fs=require('fs'),vm=require('vm');
const load=f=>{const s=fs.readFileSync(f,'utf8');const eng=s.match(/<script id="eng">([\s\S]*?)<\/script>/)[1];const ctx={Math,console,Array,Object,Set,Map,JSON,String,Number,Uint8Array,Infinity,Error};vm.createContext(ctx);vm.runInContext(eng+';this.generate=generate;this.SCEN=SCEN;',ctx);return ctx};
const A=load(process.argv[2]||'/tmp/old.html'),B=load(require('path').join(__dirname,'../../murdoku.html'));
const key=G=>JSON.stringify([G.mask,G.room,G.rooms,G.obj,G.pos,G.clues.map(c=>{const o={...c};delete o._ok;return o})]);
const cases=[];const M=['weapon','liar','wit','ev','alibi','hora'];
for(const d of ['facil','medio','dificil'])for(let s=1;s<=8;s++)cases.push([d,s*4021+3,undefined,s%3?{}:{[M[s%6]]:true}]);
for(const sc of ['bosque','aldea','ciudad','puerto','cementerio','feria'])for(let s=1;s<=4;s++)cases.push(['diario',s*5003,sc,s%2?{}:{[M[s%6]]:true}]);
for(const sc of Object.keys(A.SCEN).filter(k=>!A.SCEN[k].out&&!A.SCEN[k].chap))cases.push(['agatha',777,sc,{}]);
// también los mismos casos con la versión 2 del generador
const n1=cases.length;cases.slice().forEach(c=>cases.push([c[0],c[1],c[2],{...c[3],v:2}]));
let bad=0;for(const c of cases){let a,b;try{a=key(A.generate(...JSON.parse(JSON.stringify(c))))}catch(e){a='E'+e.message}try{b=key(B.generate(...JSON.parse(JSON.stringify(c))))}catch(e){b='E'+e.message}if(a!==b){bad++;console.log('DIFF',c)}}
console.log('comparados',n1,'de la v1 y',cases.length-n1,'de la v2; distintos',bad);
