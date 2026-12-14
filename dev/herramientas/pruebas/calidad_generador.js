const p=require('/tmp/pp/node_modules/puppeteer-core');
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--lang=es-ES'],protocolTimeout:900000});const pg=await b.newPage();
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file:///tmp/dbg2.html');
const r=await pg.evaluate(()=>{const out=[];const names={};
 for(const [d,o] of [['facil',{}],['medio',{}],['dificil',{}],['medio',{hora:true,wit:true}],['dificil',{weapon:true}]]){const raw=[],fin=[],ts=[];let obvN=0;
  for(let k=0;k<15;k++){const sd=1000+k*31;const G0=generate0(d,sd,undefined,o);raw.push(murderScore(G0));const t=Date.now();const G=generate(d,sd,undefined,o);ts.push(Date.now()-t);fin.push(murderScore(G));
   G.people.slice(1).forEach(x=>names[x.name]=(names[x.name]||0)+1);
   const by={};G.clues.forEach(c=>{if(c.neg||c.p==null)return;(by[c.p]=by[c.p]||[]).push(c)});for(const p in by){const L=by[p];if(L.some(a=>a.t==='on'&&L.some(b=>b.t==='rhas'&&b.o===a.o))||L.some(a=>a.t==='room')&&L.some(b=>b.t==='rhas'))obvN++}}
  out.push(d+JSON.stringify(o)+' raw:'+raw.join(',')+' fin:'+fin.join(',')+' ms:'+Math.max(...ts)+'/'+Math.round(ts.reduce((a,b)=>a+b)/ts.length)+' obv:'+obvN)}
 out.push(Object.keys(names).length+' nombres distintos');return out.join('\n')});
console.log(r,errs);await b.close()})();
