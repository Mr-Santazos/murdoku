/* ===================== CASOS DE LA COMUNIDAD (entrega 3 del creador) =====================
   Publicar un caso del creador con un código propio (COM-7F3K), explorar los casos publicados, jugarlos,
   valorarlos, guardarlos en el cuaderno y en favoritos, y moderación (casos y piezas retirados, filtro de palabras).
   · GitHub: colecciones de la hoja de Google. casos (doc = código, público), valoraciones y jugadas (doc = código.jugador).
     El Apps Script v3 añade la acción «comunidad» (resumen con valoraciones y partidas, sin los casos retirados) y la
     moderación desde la hoja; con un script anterior el resumen se calcula aquí y solo se puede retirar borrando filas.
   · claude.ai: colecciones del artefacto con un documento por jugador: casos/<id> = {c:{código:caso}},
     valoraciones/<id> = {v:{código:estrellas}}, jugadas/<id> = {j:{código:{t,h}}}; moderacion/lista = {r:{id:fecha}} (solo el dueño).
   Caso publicado: {v:1,code,t,au,lv,N,out,n,d,m (miniplano),c (el caso completo, formato del creador),pz:{id:pieza} (copia de sus piezas)}.
   Todo lo que llega de fuera pasa por comCase/pzValid antes de usarse. */
const COM_K='murdoku-comunidad',COM_AB='23456789ABCDEFGHJKMNPQRSTUVWXYZ',COM_RE=/^COM-[2-9A-HJKMNP-Z]{4}$/,COM_CACHE=15;
const comSt=()=>{const s=store.get(COM_K,null)||{};return{votes:s.votes||{},cases:s.cases||{},ret:s.ret||[],au:s.au||'',fav:s.fav||{}}};
function comSet(f){const s=comSt();f(s);const ks=Object.keys(s.cases).sort((a,b)=>(s.cases[b]._at||0)-(s.cases[a]._at||0));ks.slice(COM_CACHE).forEach(k=>delete s.cases[k]);store.set(COM_K,s)}
const comRetired=()=>new Set(comSt().ret);
const comCode=()=>'COM-'+Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>COM_AB[b%COM_AB.length]).join('');
const comNorm=s=>{s=String(s||'').toUpperCase().replace(/\s+/g,'').replace(/[–—_.\/]/g,'-');const m=s.match(/^COM-?([0-9A-Z]{4})$/);return m?'COM-'+m[1].replace(/O/g,'0').replace(/[IL]/g,'1'):s};
const comGH=()=>typeof nube!=='undefined';

/* ---------- filtro básico de palabras (el Apps Script v3 aplica la misma lista y la de la pestaña «palabras») ---------- */
// en minúsculas, sin tildes y con ñ = ny; «*» al final = cualquier palabra que empiece así
const COM_BAD=['puta','putas','puto','putos','putada','putero','mierd*','conyo','joder','jodid*','gilipoll*','cabron','cabrona','cabrones','maricon*','marica','polla','pollas','zorra','zorras','follar','follando','follada','folla','cojon*','subnormal*','mongolo','mongola','nazi','nazis','hitler','negrata*','sudaca*','porno*','mamada*','pajiller*','hijoput*','hijodeput*','malparid*','violador*','violar','pederast*','pedofil*','pene','tetas','fuck*','shit*','bitch*','cunt*','nigg*','whore*','porn*'];
const comFold=s=>String(s||'').toLowerCase().replace(/ñ/g,'ny').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[0134578@$]/g,c=>({0:'o',1:'i',3:'e',4:'a',5:'s',7:'t',8:'b','@':'a','$':'s'})[c]).replace(/(.)\1+/g,'$1');
const COM_BADF=COM_BAD.map(w=>w.endsWith('*')?[comFold(w.slice(0,-1)),1]:[comFold(w),0]);
function comBad(s){for(const t of comFold(s).split(/[^a-z]+/))if(t)for(const[w,pre]of COM_BADF)if(pre?t.startsWith(w):t===w)return t;return''}
// textos de un caso que se revisan antes de publicar: [qué es, texto]
function comTexts(c,au){const L=[['el título',c.title],['el nombre del autor',au],['el nombre de la víctima',c.vic.name],['el lugar del crimen',c.place],['la historia',c.story]];
  c.ppl.forEach(x=>{L.push(['el nombre de '+(x.name||'un sospechoso'),x.name],['el oficio de '+(x.name||'un sospechoso'),x.job])});if(c.mech&&c.mech.wit)L.push(['el nombre del testigo',c.mech.wit.name]);
  c.rooms.forEach(r=>L.push(['el nombre de una sala',r.n[1]],['el rótulo de una sala',r.n[2]]));
  c.clues.forEach(x=>{if(x.tx)L.push(['una declaración',x.tx])});(c.amb||[]).forEach(a=>L.push(['una frase de ambiente',a.tx]));
  pzUsed(c).map(pzGet).filter(Boolean).forEach(d=>L.push(['el nombre de la pieza «'+d.n+'»',d.n]));return L}
function comCheckWords(c,au){for(const[w,t]of comTexts(c,au)){const b=comBad(t);if(b)return w}return''}

/* ---------- validación de lo que llega de fuera ---------- */
const comInt=(v,a,b)=>{v=Number(v);return Number.isInteger(v)&&v>=a&&v<=b?v:null};
const comTxt=(s,n)=>String(s==null?'':s).replace(/[<>]/g,'').replace(/[\u0000-\u001f]/g,' ').slice(0,n);
// retratos: solo números, booleanos y textos sin comillas ni < >, con poca profundidad
function comAv(a,d=0){if(a==null)return null;if(typeof a==='number')return Number.isFinite(a)?a:0;if(typeof a==='boolean')return a;
  if(typeof a==='string')return/^[#\w .,%()-]{0,40}$/.test(a)?a:'';if(d>3)return null;if(Array.isArray(a))return a.slice(0,12).map(x=>comAv(x,d+1));
  if(typeof a==='object'){const o={};Object.keys(a).slice(0,30).forEach(k=>{if(/^\w{1,16}$/.test(k))o[k]=comAv(a[k],d+1)});return o}return null}
const COM_CT=new Set(['given','room','row','col','on','adj','edge','rhas','corner','half','rowobj','colobj','same','north','west','diag','count']);
const comOk=k=>typeof k==='string'&&(/^u_p[0-9a-z]{4,16}$/.test(k)||(!!OB[k]&&k!=='testigo'&&k!=='sangre'&&!k.startsWith('u_')));
function comClue(x,N,nR,w,liar,wit,alibi){if(x&&typeof x==='object'&&x.t==='wit'){ // declaración del testigo: p = a quién vio
    const p=comInt(x.p,1,N-1);if(!wit||p===null||!ED_WITK.some(k=>k[0]===x.k)||x.lie)return null;const o={t:'wit',p,k:x.k,neg:!!x.neg};if(o.neg&&'nswe'.includes(o.k))return null;
    if(x.m)o.m=1;if(x.tx){const t=comTxt(x.tx,220).trim();if(t)o.tx=t}return o}
  if(!x||typeof x!=='object'||!COM_CT.has(x.t))return null;const o={t:x.t};
  const f={p:[-1,w?N:N-1],q:[0,w?N:N-1],R:[0,nR-1],cell:[0,N*N-1],v:[0,N-1],k:[0,N*N]};
  for(const k in f)if(x[k]!=null){const v=comInt(x[k],f[k][0],f[k][1]);if(v===null)return null;o[k]=v}
  if(x.o!=null){if(!comOk(x.o))return null;o.o=x.o}if(x.d!=null){if(!['n','s','e','w'].includes(x.d))return null;o.d=x.d}
  if('neg' in x)o.neg=!!x.neg;if(x.m)o.m=1;if(x.tx){const t=comTxt(x.tx,220).trim();if(t)o.tx=t}
  if(o.p===N&&!['on','adj','edge','north','west'].includes(o.t))return null;if(o.q===N&&!['north','west'].includes(o.t))return null;
  if(x.alibi){if(!alibi||o.t!=='same'||o.neg||!(o.p>=1)||!(o.q>=1)||x.lie)return null;o.alibi=1}
  if(x.lie){if(!liar)return null;o.lie=1}return o}
// devuelve el caso listo para edGame, o null si no es válido o no tiene una única solución (la del autor)
let comWhy=0; // motivo del último rechazo (para depurar)
function comCase(r,light){const no=k=>{comWhy=k;return null};comWhy=0;try{if(!r||typeof r!=='object')return no(1);const N=comInt(r.N,ED_MIN,ED_MAX);if(N===null)return no(2);const NN=N*N,arr=(a,n)=>Array.isArray(a)&&a.length===n;
  if(!arr(r.mask,NN)||!arr(r.room,NN)||!arr(r.obj,NN)||!arr(r.pos,N)||!arr(r.ppl,N-1)||!Array.isArray(r.rooms)||r.rooms.length<2||r.rooms.length>30)return no(3);
  const out=!!r.out,rooms=r.rooms.map(x=>{if(!x||!THEMES[x.th]||!Array.isArray(x.n))return no(4);const o={th:x.th,n:[['el','la','los','las'].includes(x.n[0])?x.n[0]:'la',comTxt(x.n[1],28).trim()||THEMES[x.th].n[1],comTxt(x.n[2],18).trim()||THEMES[x.th].n[2]]};if(x.tile&&/^p[0-9a-z]{4,16}$/.test(x.tile))o.tile=x.tile;return o});
  if(rooms.some(x=>!x))return no(5);
  const mask=r.mask.map(v=>v?1:0),room=r.room.map((v,i)=>mask[i]?comInt(v,0,rooms.length-1):-1);if(room.some(v=>v===null))return no(6);
  if(r.obj.some((k,i)=>k&&mask[i]&&!comOk(k)))return no(7);const obj=r.obj.map((k,i)=>mask[i]&&k?k:null);
  const pos=r.pos.map(v=>comInt(v,0,NN-1));if(pos.some(v=>v===null||!mask[v]))return no(8);
  const pp=x=>({name:comTxt(x&&x.name,34),g:x&&x.g==='f'?'f':'m',av:comAv(x&&x.av)});
  const bgs=(out?ED_OUT:ED_INT).map(x=>x[0]),c={id:'com',v:1,title:comTxt(r.title,60),story:comTxt(r.story,900),place:comTxt(r.place,30).trim(),N,out,bg:bgs.includes(r.bg)?r.bg:out?'bosqueBg':'',
    dress:ED_DRESS.some(x=>x[0]===r.dress)?r.dress:'',...(edStyleOk(r.est)?{est:r.est}:{}),mask,room,rooms,obj,...(Array.isArray(r.outT)&&r.outT.length===NN?{outT:r.outT.map((k,i)=>!mask[i]&&outTileOk(k)?k:null)}:{}),...(Array.isArray(r.outO)&&r.outO.length===NN?{outO:r.outO.map((o,i)=>mask[i]?null:o===''?'':comOk(o)&&OB[o]&&!OB[o][3]?o:null)}:{}),vic:pp(r.vic),ppl:r.ppl.map(x=>({...pp(x),job:comTxt(x&&x.job,30)})),pos,clues:[],reserve:[],amb:[],seed:comInt(r.seed,1,2e9)||1,target:'medio'};
  [c.vic].concat(c.ppl).forEach(x=>{if(!x.av||typeof x.av!=='object'||Array.isArray(x.av))x.av=edAv(x.g,x.name,'')});
  // mecánicas (entrega 4): arma de la lista del juego y mentiroso; lo que no se reconozca se descarta
  const rm=r.mech&&typeof r.mech==='object'?r.mech:{},mech={};
  if(rm.weapon&&typeof rm.weapon==='object'){const w=ED_WEAPONS.find(x=>x[0]===rm.weapon.name),cell=comInt(rm.weapon.cell,0,NN-1);if(!w||cell===null)return no(13);mech.weapon={name:w[0],icon:w[1],cell}}
  if(rm.liar!=null){const l=comInt(rm.liar,1,N-1);if(l===null)return no(13);mech.liar=l}
  // entrega 5: testigo (nombre, sexo, retrato y casilla) e indicios (dueño, rasgo de la lista del juego, casilla y tipo); sus frases se rehacen aquí (edEvSync)
  if(rm.wit&&typeof rm.wit==='object'){const cell=comInt(rm.wit.cell,0,NN-1),name=comTxt(rm.wit.name,34).trim(),g=rm.wit.g==='f'?'f':'m';if(cell===null||!name)return no(15);
    let av=comAv(rm.wit.av);if(!av||typeof av!=='object'||Array.isArray(av))av=edAv(g,name,'');mech.wit={cell,name,g,av}}
  if(rm.ev!=null){if(!Array.isArray(rm.ev)||!rm.ev.length||rm.ev.length>ED_EVMAX)return no(16);
    mech.ev=rm.ev.map(e=>{const p=comInt(e&&e.p,1,N-1),cell=comInt(e&&e.cell,0,NN-1),t=e&&typeof e.trait==='string'&&edTrait(e.trait),k=e&&['adj','room'].includes(e.k)?e.k:null;return p===null||cell===null||!t||!k?null:{p,trait:t[0],cell,k}});
    if(mech.ev.some(x=>!x))return no(16)}
  // entrega 6: coartadas, «una hora antes» (casillas de las 22:00; sus frases se rehacen aquí con edWasSync) y contrarreloj (orden de muertes)
  if(rm.alibi)mech.alibi=1;
  if(rm.hora!=null){const at=rm.hora&&Array.isArray(rm.hora.at)&&rm.hora.at.length===N?rm.hora.at.map((v,p)=>p?comInt(v,-1,NN-1):-1):null;if(!at||at.some(v=>v===null))return no(17);mech.hora={at}}
  if(rm.reloj!=null){const R=rm.reloj&&typeof rm.reloj==='object'?rm.reloj:{},ok=a=>Array.isArray(a)&&a.length<N&&a.every(v=>comInt(v,1,N-1)!==null)&&new Set(a).size===a.length;
    if(!ok(R.kill)||!ok(R.kd||[])||(R.kd||[]).some(v=>!R.kill.includes(v)))return no(18);mech.reloj={kill:R.kill.map(Number),kd:(R.kd||[]).map(Number),kiv:comInt(R.kiv,30,900)||edKivDef(N)}}
  if(mech.weapon||mech.liar!=null||mech.wit||mech.ev||mech.alibi||mech.hora||mech.reloj)c.mech=mech;
  const cl=x=>comClue(x,N,rooms.length,!!mech.weapon,mech.liar!=null,!!mech.wit,!!mech.alibi),noEv=a=>(Array.isArray(a)?a:[]).filter(x=>!(x&&(x.t==='ev'||x.t==='was')));
  c.clues=noEv(r.clues).slice(0,90).map(cl);if(c.clues.some(x=>!x))return no(9);
  c.reserve=noEv(r.reserve).slice(0,90).map(cl).filter(Boolean);edEvSync(c);edWasSync(c);
  c.amb=(Array.isArray(r.amb)?r.amb:[]).slice(0,30).map(a=>({p:comInt(a&&a.p,0,N-1),tx:comTxt(a&&a.tx,220).trim()})).filter(a=>a.p!==null&&a.tx);
  if(edIssues(c).some(x=>x[0]==='err'))return no(10);
  c.reserve=c.reserve.filter(x=>!x.lie);if(mech.liar!=null&&c.clues.filter(x=>x.lie).length!==1)return no(14);
  if(light)return c;// miniaturas: solo saneado, sin resolver
  const g=edGame(c);if(!c.clues.every(x=>holds(g,x,g.pos)===!x.lie))return no(11);c.reserve=c.reserve.filter(x=>holds(g,x,g.pos));
  const s=edSolveM(g,c.clues.map(strip),2,90000);if(!s.complete||s.count!==1||!s.sols[0].every((v,k)=>v===g.pos[k]))return no(12);
  // contrarreloj: el orden tiene que ser de todos los inocentes y sostenerse tras cada muerte
  if(mech.reloj){const k0=JSON.stringify(mech.reloj.kill);edRelojTidy(c);if(JSON.stringify(c.mech.reloj.kill)!==k0||edRelojSteps(c,g).some(x=>x===false))return no(19)}
  return c}catch(e){comWhy='excepción: '+e.message;return null}}
// registra las piezas que trae el caso publicado (las retiradas se ven como una caja con interrogación)
function comPieces(pz){const ret=comRetired(),bad=[];Object.values(pz&&typeof pz==='object'?pz:{}).slice(0,60).forEach(r=>{const d=pzValid(r);if(!d||pzHash(d)!==d.id)return;
  if(ret.has(d.id)){bad.push(d.id);if(d.k==='s')TILES[d.id]='144e';else pzReg({...d,n:'pieza retirada',a:'una',s1:'',px:PZ_MISSING},true);return}
  if(!pzGet(d.id))pzReg(d,true)});return bad}
// miniplano del caso para la lista: salas por colores, sin personas
// letras de las mecánicas, como en los códigos de expediente (A arma, M mentiroso…); viajan en el miniplano (m.mc), que el Apps Script ya devuelve tal cual
const comMec=c=>{const M=c.mech||{};return(M.weapon?'A':'')+(M.liar!=null?'M':'')+(M.reloj?'R':'')+(M.wit?'T':'')+(M.ev&&M.ev.length?'P':'')+(M.alibi?'C':'')+(M.hora?'H':'')};
const COM_MECN={A:'Arma',M:'Mentiroso',R:'Contrarreloj',T:'Testigo',P:'Pistas físicas',C:'Coartadas',H:'Una hora antes'};
const comMecTags=mc=>String(mc||'').split('').filter(k=>COM_MECN[k]).map(k=>`<span class="mecb">${COM_MECN[k]}</span>`).join('');
const comMini=c=>({N:c.N,r:c.room.map((x,i)=>c.mask[i]?x.toString(36):'.').join(''),th:c.rooms.map(r=>r.th)});
function comMapSVG(m){try{const N=comInt(m&&m.N,ED_MIN,ED_MAX),r=String(m&&m.r||''),th=Array.isArray(m&&m.th)?m.th:[];if(N===null||r.length!==N*N||!/^[0-9a-z.]+$/.test(r))return'';
  const Z=10,cell=i=>r[i]==='.'?-1:parseInt(r[i],36);let o='',w='';
  for(let i=0;i<N*N;i++){const R=cell(i);if(R<0)continue;const x=i%N*Z,y=Math.floor(i/N)*Z,T=THEMES[th[R]];o+=`<rect x="${x}" y="${y}" width="${Z}" height="${Z}" fill="${T?T.c[0]:'#9a9088'}"/>`;
    const rt=i%N<N-1?cell(i+1):-2,bt=i<N*N-N?cell(i+N):-2,lt=i%N?cell(i-1):-2,tp=i>=N?cell(i-N):-2;
    if(rt!==R)w+=`M${x+Z} ${y}v${Z}`;if(bt!==R)w+=`M${x} ${y+Z}h${Z}`;if(lt<0)w+=`M${x} ${y}v${Z}`;if(tp<0)w+=`M${x} ${y}h${Z}`}
  return`<svg viewBox="-2 -2 ${N*Z+4} ${N*Z+4}" aria-hidden="true">${o}<path d="${w}" stroke="#2a211c" stroke-width="1.6" stroke-linecap="square" fill="none"/></svg>`}catch(e){return''}}
// resumen de un caso para la lista (lo que manda el servidor o lo que se calcula aquí)
function comSum(x){if(!x||!COM_RE.test(x.code))return null;const t=comTxt(x.t,60).trim()||'Caso sin título',au=comTxt(x.au,24).trim()||'Anónimo';if(comBad(t)||comBad(au))return null;
  return{code:x.code,t,au,lv:comInt(x.lv,1,4)||2,mc:x.m&&typeof x.m.mc==='string'&&/^[AMRTPCH]{1,7}$/.test(x.m.mc)?x.m.mc:'',N:comInt(x.N,ED_MIN,ED_MAX)||7,out:!!x.out,n:comInt(x.n,0,200)||0,d:+x.d||0,m:x.m,media:Number(x.media)||0,votos:comInt(x.votos,0,1e6)||0,partidas:comInt(x.partidas,0,1e6)||0,mio:!!x.mio}}
function comAgg(cases,votes,plays,me,ret){const V={},P={};
  votes.forEach(v=>{if(v.e>=1&&v.e<=5){(V[v.code]=V[v.code]||[]).push(+v.e)}});plays.forEach(p=>{P[p.code]=(P[p.code]||0)+1});
  return cases.filter(x=>x.e&&!ret.has(x.code)).map(x=>{const e=x.e,v=V[x.code]||[];return comSum({...e,code:x.code,media:v.length?v.reduce((a,b)=>a+b,0)/v.length:0,votos:v.length,partidas:P[x.code]||0,mio:x.owner===me})}).filter(Boolean)}

/* ---------- acceso a la nube (hoja de Google o datos del artefacto) ---------- */
let COM=null,comBusy=null; // COM = {list,ret,at,v3,full:{código:caso publicado}}
const COM_ERR={palabras:'Hay alguna palabra que no se admite. Cámbiala y vuelve a intentarlo.',retirado:'Este caso se ha retirado y ya no se puede jugar ni volver a publicar.',grande:'El caso es demasiado grande para publicarlo.',demasiadas:'Demasiados envíos seguidos: espera unos minutos.',
  invalid_argument:'Este dispositivo no puede escribir en la nube.',bloqueado:'Este dispositivo no puede escribir en la nube.',limite:'Has llegado al máximo de casos publicados.',propio:'No puedes valorar tus propios casos.',timeout:'La nube no responde. Inténtalo más tarde.',
  nocon:'No hay conexión con la nube de casos.',noowner:'Solo el creador del juego puede retirar casos.'};
const comMsg=e=>COM_ERR[String(e&&(e.message||e.code)||e)]||COM_ERR[e&&e.code]||'No se ha podido conectar con la nube. Inténtalo más tarde.';
const comFail=c=>{const e=new Error(c);e.code=c;return e};
async function comEnv(){const env=await galEnv();if(!env)throw comFail('nocon');return env}
const comAll=async(db,col)=>{const s=await withTimeout(db.collection(col).limit(1000).get());return s.docs.filter(d=>d.exists).map(d=>({id:d.id,data:d.data()||{}}))};
async function comLoad(force){if(COM&&!force&&Date.now()-COM.at<60000)return COM;if(comBusy)return comBusy;
  comBusy=(async()=>{const env=await comEnv();let r;
    if(env.gh){r=null;try{const j=await rkApi('comunidad');r={list:(j.casos||[]).map(comSum).filter(Boolean),ret:j.fuera||[],v3:true,full:{}}}catch(e){if(String(e.message)!=='accion')throw e}
      if(!r){const me=rkIds().id,[cs,vs,js]=await Promise.all([nube.list('casos',{limit:500}),nube.list('valoraciones',{limit:500}).catch(()=>[]),nube.list('jugadas',{limit:500}).catch(()=>[])]);
        const full={};cs.forEach(d=>{full[d.doc]={...(d.data||{}),code:d.doc,owner:d.owner}});
        r={list:comAgg(cs.map(d=>({code:d.doc,owner:d.owner,e:d.data})),vs.map(d=>({code:String(d.doc).split('.')[0],e:+(d.data&&d.data.e)})),js.map(d=>({code:String(d.doc).split('.')[0]})),me,new Set()),ret:[],v3:false,full}}}
    else{const[cs,vs,js,md]=await Promise.all([comAll(env.db,'casos'),comAll(env.db,'valoraciones').catch(()=>[]),comAll(env.db,'jugadas').catch(()=>[]),withTimeout(env.db.doc('moderacion/lista').get()).catch(()=>null)]);
      const ret=new Set(Object.keys((md&&md.exists&&(md.data()||{}).r)||{})),cases=[],votes=[],plays=[],full={};
      cs.forEach(d=>Object.entries(d.data.c||{}).forEach(([code,e])=>{if(COM_RE.test(code)&&e&&typeof e==='object'){cases.push({code,owner:d.id,e});full[code]={...e,code,owner:d.id}}}));
      vs.forEach(d=>Object.entries(d.data.v||{}).forEach(([code,e])=>votes.push({code,e:+e})));js.forEach(d=>Object.keys(d.data.j||{}).forEach(code=>plays.push({code})));
      r={list:comAgg(cases,votes,plays,env.uid,ret),ret:[...ret],v3:false,full}}
    r.at=Date.now();COM=r;comApplyRet(r.ret);return r})().finally(()=>{comBusy=null});return comBusy}
// lo retirado por moderación: fuera de la copia local y de la caché
function comApplyRet(ret){if(!Array.isArray(ret))return;const R=new Set(ret.filter(x=>typeof x==='string'));
  comSet(s=>{s.ret=[...R];Object.keys(s.cases).forEach(k=>{if(R.has(k))delete s.cases[k]});Object.keys(s.fav).forEach(k=>{if(R.has(k))delete s.fav[k]})});
  const p=pzStore();let ch=false;Object.keys(p.all).forEach(id=>{if(R.has(id)&&!p.mine.includes(id)){delete p.all[id];ch=true}});if(ch)store.set(PZ_K,p);
  if(galCache)galCache=galCache.filter(d=>!R.has(d.id))}
// caso publicado completo; {ret:true} si está retirado
async function comFetch(code){const env=await comEnv();
  if(env.gh){const j=await rkApi('get',{col:'casos',doc:code});if(j.retirado)return{ret:true};return j.doc&&j.doc.data?{...j.doc.data,code,owner:j.doc.owner,...(j.borrado?{borrado:true}:{})}:null}
  const r=await comLoad(true);if(r.ret.includes(code))return{ret:true};return r.full[code]||null}
async function comPut(entry,code,soft){const env=await comEnv();
  if(env.gh){for(let k=0;k<8;k++){const cd=code||comCode();try{await nube.put('casos',{...entry,code:cd},{doc:cd,public:true});return cd}catch(e){if(String(e.message)==='ajeno'&&(!code||soft)){code=null;continue}throw e}}throw comFail('error')}
  const r=await comLoad(true),used=new Set(Object.keys(r.full).concat(r.ret));if(code&&r.ret.includes(code)){if(!soft)throw comFail('retirado');code=null}
  let cd=code;if(!cd||(r.full[cd]&&r.full[cd].owner!==env.uid)){do cd=comCode();while(used.has(cd))}
  const ref=env.db.doc('casos/'+env.uid),cur=await withTimeout(ref.get()),c={...((cur.exists&&cur.data().c)||{})};
  if(!c[cd]&&Object.keys(c).length>=20)throw comFail('limite');c[cd]={...entry,code:cd};await withTimeout(ref.set({c}));return cd}
async function comDel(code){const env=await comEnv();if(env.gh){await nube.del('casos',code);return}
  const ref=env.db.doc('casos/'+env.uid),cur=await withTimeout(ref.get()),c={...((cur.exists&&cur.data().c)||{})};delete c[code];await withTimeout(ref.set({c}))}
async function comVoteSave(code,e){const env=await comEnv();if(env.gh){await nube.put('valoraciones',{e},{doc:code+'.'+rkIds().id,public:true});return}
  const ref=env.db.doc('valoraciones/'+env.uid),cur=await withTimeout(ref.get()),v={...((cur.exists&&cur.data().v)||{})};v[code]=e;await withTimeout(ref.set({v}))}
async function comPlayed(code,t,h){const env=await comEnv();if(env.gh){await nube.put('jugadas',{t,h},{doc:code+'.'+rkIds().id,public:true});return}
  const ref=env.db.doc('jugadas/'+env.uid),cur=await withTimeout(ref.get()),j={...((cur.exists&&cur.data().j)||{})};if(j[code])return;j[code]={t,h};await withTimeout(ref.set({j}))}
async function comRetire(id,on){const env=await comEnv();if(env.gh)throw comFail('error');const ref=env.db.doc('moderacion/lista');
  const cur=await withTimeout(ref.get()).catch(()=>null),r={...((cur&&cur.exists&&cur.data().r)||{})};if(on)r[id]=Date.now();else delete r[id];
  try{await withTimeout(ref.set({r}))}catch(e){throw comFail('noowner')}}

/* ---------- cuaderno y favoritos ---------- */
const comBook=code=>store.get(BOOK_K,[]).filter(x=>x.code===code);
const comSolved=code=>comBook(code).some(x=>(x.st||'closed')==='closed');
function comKeep(code,title,fav){const b=store.get(BOOK_K,[]),has=b.filter(x=>x.code===code);
  if(has.length){if(fav!==undefined)has.forEach(x=>x.fav=fav)}else{const L=COM&&COM.list.find(y=>y.code===code),mec=L?L.mc:G&&G.com===code?G.comMec:undefined;b.push({id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),st:'saved',com:1,code,title,diff:'Comunidad',d:Date.now(),fav:!!fav,...(mec!=null?{mec}:{})})}
  store.set(BOOK_K,b.slice(-300));favSync()}
const comFav=code=>comBook(code).some(x=>x.fav);
/* Favoritos de la comunidad: se guarda una copia completa de cada uno (comSt().fav, sin el límite de la caché) para poder
   jugarlo aunque su autor lo borre. Si el autor lo borra, la copia queda marcada (gone) y se conserva mientras siga en
   favoritos; al quitarlo de favoritos se avisa de que no se podrá volver a jugar. Lo retirado por moderación no se conserva. */
const comFavCodes=()=>new Set(store.get(BOOK_K,[]).filter(x=>x.fav&&COM_RE.test(x.code||'')).map(x=>x.code));
const comGone=code=>{const f=comSt().fav[code];return!!(f&&f.gone)};
const COM_GONE_TXT='Su autor ha quitado este caso de la comunidad. Lo conservas porque está en tus favoritos: si lo quitas de favoritos, no podrás volver a jugarlo.';
let comFavBusy=false,comFavAt=0;const comFavTried=new Set();
async function comFavTidy(){const F=comFavCodes();
  comSet(s=>{Object.keys(s.fav).forEach(k=>{if(!F.has(k))delete s.fav[k]});F.forEach(k=>{if(s.fav[k])return;const e=s.cases[k]||(COM&&COM.full&&COM.full[k]);if(e&&e.c&&!e.ret)s.fav[k]={...e,code:k}})});
  if(!F.size||comFavBusy)return;comFavBusy=true;
  try{const env=await comEnv(),miss=[...F].filter(k=>!comSt().fav[k]&&!comFavTried.has(k));miss.forEach(k=>comFavTried.add(k));
    const put=(k,e)=>{if(e&&e.c&&!e.ret)comSet(s=>{if(comFavCodes().has(k)&&!s.fav[k])s.fav[k]={...e,code:k,...(e.borrado?{gone:1}:{})}})};
    if(env.gh){for(const k of miss)put(k,await comFetch(k))}else if(miss.length){const r=await comLoad(true);miss.forEach(k=>put(k,r.full[k]))}
    // los que ya no salen en la lista de la comunidad (y no están retirados por moderación) los ha borrado su autor
    // (la lista se pide de nuevo como mucho cada 30 s; la marca solo se quita al abrir el caso y encontrarlo publicado)
    if(Date.now()-comFavAt<30000||!Object.keys(comSt().fav).some(k=>!comSt().fav[k].gone))return;comFavAt=Date.now();
    const r=await comLoad(true),L=new Set(r.list.map(x=>x.code)),R=new Set(r.ret);let ch=false;
    comSet(s=>{Object.entries(s.fav).forEach(([k,f])=>{if(R.has(k)){delete s.fav[k];ch=true}else if(!L.has(k)&&!f.gone){f.gone=1;ch=true}})});
    if(ch&&$('#app .nb')&&!$('#modal').classList.contains('open'))notebookScreen()}
  catch(e){}finally{comFavBusy=false}}
// antes de quitar de favoritos un caso que su autor ha borrado, avisar
function comUnfav(code,go){if(!comGone(code)){go();return}
  confirmBox('¿Quitar de favoritos?',esc(COM_GONE_TXT),'Quitar de favoritos','Mantenerlo',go)}

/* ---------- publicar desde el creador (pestaña Probar) ---------- */
// huella de la lógica del caso: si cambia después de resolverlo en «Probar», hay que volver a probarlo
function comSig(c){const s=JSON.stringify([c.N,c.mask,c.room,c.obj,c.pos,c.clues.map(x=>{const o={...x};delete o.tx;delete o.m;delete o._ok;return o})].concat(c.mech?[c.mech]:[]));let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)}
function comEntry(c,au){const r=edChk&&edChk.est?edChk.est.level:2,pz={};pzUsed(c).forEach(id=>{const d=pzGet(id);if(d)pz[id]={...d}});
  const cc={title:c.title.trim(),story:c.story.trim(),place:c.place,...(edStyleOk(c.est)?{est:c.est}:{}),N:c.N,out:c.out,bg:c.bg,dress:c.dress,mask:c.mask,room:c.room,rooms:c.rooms,obj:c.obj,vic:c.vic,ppl:c.ppl,pos:c.pos,...(c.outT&&c.outT.some(Boolean)?{outT:c.outT.map((k,i)=>c.mask[i]?null:k)}:{}),...(c.outO&&c.outO.some(o=>o!=null)?{outO:c.outO.map((o,i)=>c.mask[i]?null:o)}:{}),
    clues:c.clues.map(strip),reserve:c.reserve.map(strip).slice(0,60),amb:(c.amb||[]).filter(a=>a.tx&&a.tx.trim()),seed:c.seed,...(c.mech?{mech:c.mech}:{})};
  const e={v:1,t:cc.title,au,lv:r,N:c.N,out:!!c.out,n:c.clues.length-1,d:Date.now(),m:{...comMini(c),...(comMec(c)?{mc:comMec(c)}:{})},c:cc,pz};
  while(JSON.stringify(e).length>42000&&cc.reserve.length)cc.reserve=cc.reserve.slice(0,Math.floor(cc.reserve.length/2));return e}
function comPubHTML(c){const r=edChk||edCheck(),ok=r.state==='ok',tested=c.tw&&c.tw===comSig(c),P=c.pub;
  const it=(b,t)=>`<li class="${b?'y':'n'}">${b?'✓':'✕'} ${t}</li>`;
  if(P)return`<h3 class="sec">En la comunidad</h3><div class="story compub"><p>Publicado con el código <button class="ccode big" data-cpy="${P.code}">${P.code}</button> el ${new Date(P.d).toLocaleDateString('es-ES',{day:'numeric',month:'long'})}.</p>
    ${P.sig!==comSig(c)||P.tt!==c.title.trim()?`<p class="note">Has cambiado el caso desde que lo publicaste. ${tested&&ok?'Actualiza la publicación para que los demás jueguen la versión nueva.':'Para actualizarlo, pruébalo y resuélvelo otra vez.'}</p>`:''}
    <div class="tools"><button class="btn pri" id="cpUp" ${ok&&tested?'':'disabled'}>Actualizar la publicación</button><button class="btn" id="cpShare">Compartir el código</button><button class="btn" id="cpDel">Despublicar</button></div></div>`;
  return`<h3 class="sec">Publicar en la comunidad</h3><div class="story compub"><ul class="edcheck">${it(ok,'Una única solución, la tuya')}${it(!!c.title.trim(),'Título')}${it(tested,'Lo has resuelto tú en «Probar el caso»')}</ul>
    ${c.unpub?`<p class="note">Lo despublicaste: ahora solo lo ves tú. Si lo vuelves a publicar, recuperará su código, ${c.unpub.code}, y quien lo tenga guardado podrá volver a abrirlo.</p>`:''}
    <div class="tools"><button class="btn pri" id="cpGo" ${ok&&tested&&c.title.trim()?'':'disabled'}>${c.unpub?'Volver a publicar…':'Publicar…'}</button></div>
    <p class="note">Tendrá un código propio, como COM-7F3K, para compartirlo, y saldrá en «Casos de la comunidad» para que cualquiera lo juegue y lo valore.</p></div>`}
function comPubBind(){const c=ED;if(!c)return;
  const cp=$('#edPane [data-cpy]');if(cp)cp.onclick=()=>comCopy(cp.dataset.cpy);
  const go=$('#cpGo');if(go)go.onclick=()=>comPubSheet(c);
  const up=$('#cpUp');if(up)up.onclick=()=>comPublish(c,c.pub.au||comSt().au||detName()||'',up);
  const sh=$('#cpShare');if(sh)sh.onclick=()=>comShare(c.pub.code,c.title);
  const dl=$('#cpDel');if(dl)dl.onclick=()=>confirmBox('¿Despublicar el caso?',`Dejará de salir en la comunidad y nadie podrá abrir ${c.pub.code}, salvo quien ya lo tenga en favoritos. Tu caso sigue en «Tus casos» y, si lo vuelves a publicar, recuperará el mismo código.`,'Despublicar','Cancelar',async()=>{
    try{await comDel(c.pub.code);comApplyRet([]);c.unpub={code:c.pub.code,au:c.pub.au};delete c.pub;edSave();COM=null;edPane();say('Caso despublicado: ahora solo lo ves tú.')}catch(e){say(comMsg(e),true)}})}
function comPubSheet(c){sheetStack=[];const au=comSt().au||detName()||'';
  sheet('Publicar el caso',`<p>«<b>${esc(c.title.trim())}</b>» · ${c.N}×${c.N} · ${c.out?'exterior':'interior'} · dificultad ${ED_LV[(edChk.est||{level:2}).level-1].toLowerCase()}</p>
    <div class="edrow"><span>Autor</span><input id="cpAu" class="edin" maxlength="24" value="${esc(au)}" placeholder="Tu nombre de detective"></div>
    <p class="note">Así aparecerás en la lista. Se revisan las palabras de los títulos, los nombres y los textos.</p>
    <p class="note">Cualquiera podrá jugarlo. El creador del juego puede retirar los casos o las piezas que no respeten a los demás.</p>
    <p class="cerr" id="cpErr" role="alert"></p><div class="tools"><button class="btn pri big" id="cpOk">Publicar ▶</button></div>`);
  $('#cpOk').onclick=()=>comPublish(c,$('#cpAu').value.trim(),$('#cpOk'))}
async function comPublish(c,au,btn){const err=m=>{const e=$('#cpErr');if(e)e.textContent=m;else say(m,true)};
  au=comTxt(au,24).trim()||'Anónimo';const bad=comCheckWords(c,au);if(bad){err(`Revisa ${bad}: hay una palabra que no se admite.`);return}
  if(!edChk||edChk.state!=='ok'){err('El caso tiene que tener una única solución.');return}
  btn.disabled=true;const t0=btn.textContent;btn.textContent='Publicando…';
  try{const e=comEntry(c,au),code=await comPut(e,c.pub?c.pub.code:c.unpub&&c.unpub.code,!c.pub);c.pub={code,d:Date.now(),sig:comSig(c),tt:c.title.trim(),au};delete c.unpub;edSave();
    comSet(s=>{s.au=au;s.cases[code]={...e,code,_at:Date.now()}});COM=null;
    sheetStack=[];sheet('¡Publicado!',`<p class="cbig"><button class="ccode big" data-cpy="${code}">${code}</button></p><p>Este es el código de tu caso. Cualquiera puede abrirlo en «Casos de la comunidad» o en «Nuevo caso › Introducir código».</p><p id="cpMsg" class="note"></p>
      <div class="tools"><button class="btn pri" id="cpSh">Compartir</button><button class="btn" id="cpSee">Ver la comunidad</button><button class="btn" id="cpX">Volver al editor</button></div>`);
    $('#mbox [data-cpy]').onclick=()=>comCopy(code,'#cpMsg');$('#cpSh').onclick=()=>comShare(code,c.title,'#cpMsg');$('#cpSee').onclick=()=>{closeSheet();comHome()};$('#cpX').onclick=()=>{closeSheet();edPane()};edPane()}
  catch(e){err(comMsg(e));btn.disabled=false;btn.textContent=t0}}
function comCopy(code,where){const ok=t=>{const e=where&&$(where);if(e)e.textContent=t;else say(t)};try{navigator.clipboard.writeText(code).then(()=>ok('Código copiado: '+code),()=>ok('Código: '+code))}catch(e){ok('Código: '+code)}}
function comShare(code,title,where){const text=`Murdoku · «${title||'Caso de la comunidad'}». ¿Sabrás quién lo mató? Ábrelo con el código ${code}.`;
  if(navigator.share)navigator.share({title:'Murdoku',text}).catch(()=>{});else{try{navigator.clipboard.writeText(text)}catch(e){}const e=where&&$(where);if(e)e.textContent='Mensaje copiado para compartir.';else say('Mensaje copiado para compartir.')}}

/* ---------- explorar ---------- */
let comF={q:'',lv:0,st:'all',map:'all',sort:'new'};
const COM_LVC=['','fa','me','di','md'];
function comHome(){S=null;G=null;clearInterval(window.__mt);closeSheet();{const own=store.get(THEME_K,'clasico');if(window.MTHEME!==own)applyTheme(own)}
  const seg=(id,k,L)=>`<div class="edseg sm" id="${id}">${L.map(([v,l])=>`<button class="tab${comF[k]===v?' on':''}" data-v="${v}">${l}</button>`).join('')}</div>`;
  $('#app').innerHTML=`<div class="top"><div><h1>Casos de la comunidad</h1><div class="case" id="cmSub">Casos creados por otros detectives</div></div><button class="btn" id="cmBack">Volver</button></div>
  <div class="edrow cmcode"><input id="cmC" class="codein" placeholder="COM-7F3K" maxlength="9" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Código del caso"><button class="btn pri" id="cmCgo">Abrir</button></div><p class="cerr" id="cmCe" role="alert"></p>
  <div class="cmf"><input id="cmQ" class="edin" type="search" placeholder="Buscar por título o autor" value="${esc(comF.q)}" autocomplete="off">
   ${seg('cmLv','lv',[[0,'Todas'],[1,'Fácil'],[2,'Media'],[3,'Difícil'],[4,'Muy difícil']])}
   ${seg('cmSt','st',[['all','Todos'],['new','Sin resolver'],['done','Resueltos'],['fav','★ Favoritos'],['mine','Míos']])}
   <div class="edrow"><select id="cmMap" class="edin" aria-label="Tipo de mapa">${[['all','Interior y exterior'],['in','Solo interior'],['out','Solo exterior']].map(([v,l])=>`<option value="${v}"${comF.map===v?' selected':''}>${l}</option>`).join('')}</select>
   <select id="cmSort" class="edin" aria-label="Orden">${[['new','Más recientes'],['top','Mejor valorados'],['play','Más jugados'],['small','Más pequeños']].map(([v,l])=>`<option value="${v}"${comF.sort===v?' selected':''}>${l}</option>`).join('')}</select></div></div>
  <div id="cmL"><p class="loading">Consultando los casos publicados…</p></div>
  <div class="tools cmfoot"><button class="btn" id="cmNew">Crear y publicar un caso</button>${comGH()?'':'<button class="btn" id="cmMod">Moderación</button>'}</div><div class="status" id="status" role="status"></div>`;
  $('#cmBack').onclick=()=>{start();scrollTo(0,0)};$('#cmNew').onclick=creadorHome;const md=$('#cmMod');if(md)md.onclick=comModSheet;
  const openC=()=>{const v=comNorm($('#cmC').value);if(!COM_RE.test(v)){$('#cmCe').textContent='El código es COM- y cuatro letras o cifras, como COM-7F3K.';return}$('#cmCe').textContent='';comOpen(v)};
  $('#cmCgo').onclick=openC;$('#cmC').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();openC()}};
  $('#cmQ').oninput=e=>{comF.q=e.target.value;comList()};
  [['cmLv','lv'],['cmSt','st']].forEach(([id,k])=>{$('#'+id).onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;comF[k]=k==='lv'?+b.dataset.v:b.dataset.v;$('#'+id).querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b));comList()}});
  $('#cmMap').onchange=e=>{comF.map=e.target.value;comList()};$('#cmSort').onchange=e=>{comF.sort=e.target.value;comList()};
  $('#cmL').onclick=e=>{const pl=e.target.closest('[data-cplay]');if(pl){comOpen(pl.dataset.cplay);return}
    const fv=e.target.closest('[data-cfav]');if(fv){const k=fv.dataset.cfav,x=COM.list.find(y=>y.code===k);comKeep(k,x?x.t:'Caso de la comunidad',!comFav(k));comList();return}
    const cp=e.target.closest('[data-cpy]');if(cp){comCopy(cp.dataset.cpy);return}
    if(e.target.closest('#cmRe')){comHome();return}
    const a=e.target.closest('[data-cc]');if(a)comInfo(a.dataset.cc)};
  scrollTo(0,0);comLoad(true).then(comList,e=>{const l=$('#cmL');if(l)l.innerHTML=`<div class="story"><p>${esc(comMsg(e))}</p>${comGH()?'':'<p class="note">En esta versión hace falta haber iniciado sesión.</p>'}<div class="tools"><button class="btn" id="cmRe">Reintentar</button></div></div>`})}
function comStarsTxt(x){return x.votos?`★ ${x.media.toFixed(1).replace('.',',')} <small>(${x.votos})</small>`:'<small>sin valorar</small>'}
function comList(){const l=$('#cmL');if(!l||!COM)return;const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');const q=fold(comF.q.trim());
  let L=COM.list.filter(x=>(!q||fold(x.t+' '+x.au+' '+x.code).includes(q))&&(!comF.lv||x.lv===comF.lv)&&(comF.map==='all'||(comF.map==='out')===x.out));
  L=L.filter(x=>comF.st==='all'||(comF.st==='new'?!comSolved(x.code)&&!x.mio:comF.st==='done'?comSolved(x.code):comF.st==='fav'?comFav(x.code):x.mio));
  const sc=x=>x.votos?(x.media*x.votos+3*2)/(x.votos+2):0;// media ponderada: pocos votos pesan menos
  L.sort(comF.sort==='top'?(a,b)=>sc(b)-sc(a)||b.d-a.d:comF.sort==='play'?(a,b)=>b.partidas-a.partidas||b.d-a.d:comF.sort==='small'?(a,b)=>a.N-b.N||a.lv-b.lv||b.d-a.d:(a,b)=>b.d-a.d);
  const sub=$('#cmSub');if(sub)sub.textContent=`${COM.list.length} caso${COM.list.length===1?'':'s'} publicado${COM.list.length===1?'':'s'}`;
  if(!L.length){l.innerHTML=`<div class="story"><p>${COM.list.length?'Ningún caso cumple esos filtros.':'Todavía no hay casos publicados. ¡Crea el primero!'}</p></div>`;return}
  l.innerHTML=`<div class="cmlist">${L.slice(0,150).map(x=>{const solved=comSolved(x.code),fav=comFav(x.code);
    return`<article class="cmc" data-cc="${x.code}"><div class="cmap" data-th="${x.code}">${comMapSVG(x.m)}</div><div class="cmt"><h3>${esc(x.t)}</h3><small>por ${esc(x.au)}${x.mio?' (tú)':''} · ${new Date(x.d).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</small>
    <div class="cmeta"><span class="lvb ${COM_LVC[x.lv]}">${ED_LV[x.lv-1]}</span><span>${x.N}×${x.N} · ${x.out?'exterior':'interior'}</span>${comMecTags(x.mc)}<span>${comStarsTxt(x)}</span><span>▶ ${x.partidas} partida${x.partidas===1?'':'s'}</span>${solved?'<span class="ok">✓ resuelto</span>':''}</div>
    <div class="nbtools"><button class="btn pri" data-cplay="${x.code}">${solved?'Jugar de nuevo':'Jugar'}</button><button class="ccode" data-cpy="${x.code}" title="Copiar el código">${x.code}</button><button class="star${fav?' on':''}" data-cfav="${x.code}" aria-label="Favorito" title="Favorito">${fav?'★':'☆'}</button></div></div></article>`}).join('')}</div>`;comThumbs(l)}
/* miniatura de verdad (plano, suelos y muebles, sin peones) con el estilo del caso; si no tenemos el caso completo, se pide al verla */
const COM_THC={},COM_THQ=new Set();let comThObs=null,comThRun=0;
function comThEntry(code){return(COM&&COM.full&&COM.full[code])||comSt().cases[code]||COM_THC[code]||null}
function comThSVG(e){try{if(!e||!e.c)return'';comPieces(e.pz);const raw=e.c,used={obj:(Array.isArray(raw.obj)?raw.obj:[]).filter(k=>typeof k==='string'&&/^u_p[0-9a-z]{4,16}$/.test(k)),rooms:(Array.isArray(raw.rooms)?raw.rooms:[]).filter(r=>r&&typeof r.tile==='string'&&/^p[0-9a-z]{4,16}$/.test(r.tile)).map(r=>({tile:r.tile})),outO:(Array.isArray(raw.outO)?raw.outO:[]).filter(k=>typeof k==='string'&&/^u_p[0-9a-z]{4,16}$/.test(k)),outT:(Array.isArray(raw.outT)?raw.outT:[]).filter(k=>typeof k==='string'&&/^t:p[0-9a-z]{4,16}$/.test(k))};
  try{pzEnsure(used)}catch(x){}const c=comCase(raw,true);if(!c)return'';const g=edGame(c);g.seed='th'+String(e.code).replace(/[^A-Z0-9]/gi,'');return withStyle(edStyleOk(c.est)?c.est:null,()=>boardSVG(g,[],{}))}catch(x){return''}}
function comThumbs(root){if(!root)return;const els=[...root.querySelectorAll('[data-th]')];
  const have=els.filter(el=>comThEntry(el.dataset.th)),miss=els.filter(el=>!comThEntry(el.dataset.th));
  const st=el=>{const e=comThEntry(el.dataset.th);return(e&&e.c&&e.c.est)||''};
  // agrupadas por estilo para cambiar de estilo pocas veces
  have.sort((a,b)=>st(a)<st(b)?-1:st(a)>st(b)?1:0).forEach(el=>{const v=comThSVG(comThEntry(el.dataset.th));if(v)el.innerHTML=v;el.removeAttribute('data-th')});
  if(!miss.length)return;if(comThObs)comThObs.disconnect();
  if(!('IntersectionObserver'in window)){miss.slice(0,12).forEach(comThQueue);return}
  comThObs=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){comThObs.unobserve(x.target);comThQueue(x.target)}}),{rootMargin:'200px'});miss.forEach(el=>comThObs.observe(el))}
function comThQueue(el){if(!el.dataset.th)return;COM_THQ.add(el);comThPump()}
async function comThPump(){if(comThRun>=2)return;const el=[...COM_THQ][0];if(!el)return;COM_THQ.delete(el);comThRun++;
  try{const code=el.dataset.th;let e=comThEntry(code);if(!e){e=await comFetch(code);if(e&&!e.ret)COM_THC[code]=e}if(e&&!e.ret&&el.isConnected){const v=comThSVG(e);if(v)el.innerHTML=v;el.removeAttribute('data-th')}}catch(x){}
  finally{comThRun--;comThPump()}}
function comStars(n,id){return`<div class="cstars" id="${id}" role="group" aria-label="Valoración">${[1,2,3,4,5].map(k=>`<button data-star="${k}" class="${k<=n?'on':''}" aria-label="${k} estrella${k>1?'s':''}">${k<=n?'★':'☆'}</button>`).join('')}</div>`}
function comBindStars(id,code,msg){const w=$('#'+id);if(!w)return;w.onclick=async e=>{const b=e.target.closest('[data-star]');if(!b)return;const n=+b.dataset.star,m=$(msg);
  w.querySelectorAll('[data-star]').forEach(x=>{const on=+x.dataset.star<=n;x.classList.toggle('on',on);x.textContent=on?'★':'☆'});
  comSet(s=>{s.votes[code]=n});if(m)m.textContent='Guardando…';
  try{await comVoteSave(code,n);if(m)m.textContent=`Gracias: le has dado ${n} estrella${n>1?'s':''}.`;if(COM)COM.at=0}catch(err){if(m)m.textContent=comMsg(err)}}}
function comInfo(code){const x=COM&&COM.list.find(y=>y.code===code);if(!x){comOpen(code);return}sheetStack=[];
  const solved=comSolved(code),inBook=comBook(code).length>0,vote=comSt().votes[code]||0;
  const draw=()=>{sheet(esc(x.t),`<p class="note">por <b>${esc(x.au)}</b>${x.mio?' (tú)':''} · publicado el ${new Date(x.d).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})}</p>
    <div class="cmbig" data-th="${x.code}">${comMapSVG(x.m)}</div>
    <div class="cmeta"><span class="lvb ${COM_LVC[x.lv]}">${ED_LV[x.lv-1]}</span><span>${x.N}×${x.N} · ${x.out?'exterior':'interior'} · ${x.N-1} sospechosos · ${x.n} declaraciones</span>${comMecTags(x.mc)}<span>${comStarsTxt(x)}</span><span>▶ ${x.partidas} partida${x.partidas===1?'':'s'}</span>${solved?'<span class="ok">✓ resuelto</span>':''}</div>
    <div class="tools"><button class="btn pri big" id="ciPlay">${solved?'Jugar de nuevo ▶':'Jugar ▶'}</button></div>
    <div class="tools"><button class="btn" id="ciFav">${comFav(code)?'★ Quitar de favoritos':'☆ Añadir a favoritos'}</button><button class="btn" id="ciBook" ${comBook(code).length?'disabled':''}>${comBook(code).length?'En tu cuaderno':'Guardar en el cuaderno'}</button><button class="ccode" data-cpy="${code}">${code}</button><button class="btn" id="ciSh">Compartir</button></div>
    ${x.mio?`<h3 class="sec">Es tu caso</h3><p class="note">No puedes valorarlo tú. Para cambiarlo, ábrelo en el creador y actualiza la publicación.</p><div class="tools"><button class="btn" id="ciDel">Despublicarlo</button></div>`
      :`<h3 class="sec">Tu valoración</h3>${solved||vote?comStars(vote,'ciR')+`<p class="note" id="ciRm">${vote?'Puedes cambiarla cuando quieras.':'Toca las estrellas para valorarlo.'}</p>`:'<p class="note">Resuélvelo para poder valorarlo.</p>'}`}
    <p class="note" id="ciMsg"></p>`);
    $('#ciPlay').onclick=()=>{closeSheet();comOpen(code)};
    comThumbs($('#mbox'));
    $('#ciFav').onclick=()=>{comKeep(code,x.t,!comFav(code));draw();comList()};const bk=$('#ciBook');if(bk)bk.onclick=()=>{comKeep(code,x.t);draw()};
    $('#mbox [data-cpy]').onclick=()=>comCopy(code,'#ciMsg');$('#ciSh').onclick=()=>comShare(code,x.t,'#ciMsg');comBindStars('ciR',code,'#ciRm');
    const dl=$('#ciDel');if(dl)dl.onclick=()=>confirmBox('¿Despublicar el caso?',`Dejará de salir en la comunidad y nadie podrá abrir ${code}, salvo quien ya lo tenga en favoritos. Si lo tienes en «Tus casos» del creador, sigue ahí y, al volver a publicarlo, recuperará el mismo código.`,'Despublicar','Cancelar',async()=>{try{await comDel(code);COM.list=COM.list.filter(y=>y.code!==code);
      const s=edLoad();let ch=false;s.list.forEach(y=>{if(y.pub&&y.pub.code===code){y.unpub={code,au:y.pub.au};delete y.pub;ch=true}});if(ch)store.set(ED_K,s);comList();say('Caso despublicado.')}catch(e){say(comMsg(e),true)}})};draw()}
// moderación en la versión de claude.ai (en GitHub se hace desde la hoja de Google)
function comModSheet(){sheetStack=[];const draw=()=>{const R=(COM&&COM.ret)||[];
  sheet('Moderación',`<p>Solo el creador del juego puede retirar casos y piezas. Lo retirado deja de salir en la lista y en la galería, y no se puede volver a publicar con el mismo código.</p>
    <div class="edrow"><input id="cmMi" class="edin" placeholder="COM-7F3K o id de una pieza (p…)" autocomplete="off" spellcheck="false"><button class="btn pri" id="cmMg">Retirar</button></div><p class="cerr" id="cmMe" role="alert"></p><div class="menu"><button class="hm" id="cmRp"><b>${REP_TXT.listBtn}</b></button></div>
    <h3 class="sec">Retirados</h3>${R.length?`<div class="hm edadd">${R.map(id=>`<div class="edrow"><span class="ccode">${esc(id)}</span><button class="btn sm" data-un="${esc(id)}">Devolver</button></div>`).join('')}</div>`:'<p class="note">Nada.</p>'}`);
  const run=async(id,on)=>{$('#cmMe').textContent='Guardando…';try{await comRetire(id,on);await comLoad(true);draw();comList()}catch(e){$('#cmMe').textContent=comMsg(e)}};
  $('#cmMg').onclick=()=>{let v=$('#cmMi').value.trim();if(/^com/i.test(v))v=comNorm(v);if(!COM_RE.test(v)&&!/^p[0-9a-z]{4,16}$/.test(v)){$('#cmMe').textContent='Escribe un código COM-… o el id de una pieza.';return}run(v,true)};
  $('#mbox').querySelectorAll('[data-un]').forEach(b=>b.onclick=()=>run(b.dataset.un,false));$('#cmRp').onclick=repList};draw()}

/* ---------- jugar ---------- */
function comOpen(code){code=comNorm(code);if(!COM_RE.test(code)){say('Ese código no es de un caso de la comunidad.',true);return}guardNew(()=>comOpen0(code))}
async function comOpen0(code){S=null;G=null;clearInterval(window.__mt);closeSheet();{const own=store.get(THEME_K,'clasico');if(window.MTHEME!==own)applyTheme(own)}
  $('#app').innerHTML=`<p class="loading">Buscando el caso ${code}…</p>`;
  const fail=m=>{$('#app').innerHTML=`<div class="top"><div><h1>${code}</h1><div class="case">Caso de la comunidad</div></div></div><div class="story"><p>${esc(m)}</p></div><div class="tools"><button class="btn pri" id="coCom">Casos de la comunidad</button><button class="btn" id="coHome">Volver al inicio</button></div>`;
    $('#coCom').onclick=comHome;$('#coHome').onclick=start};
  let e=null,gone=false;const cached=comSt().cases[code],fv=comFavCodes().has(code)?comSt().fav[code]:null;
  try{e=await comFetch(code)}catch(err){if(!cached&&!fv){fail(comMsg(err));return}e=cached||fv;gone=!!(fv&&fv.gone)}
  if(e&&e.ret){comSet(s=>{delete s.cases[code];delete s.fav[code]});fail('Este caso se ha retirado de la comunidad.');return}
  // script v4: el caso borrado por su autor sigue en la hoja y solo se devuelve a quien lo tiene en favoritos
  if(e&&e.borrado){if(comFavCodes().has(code)){const x=e;gone=true;comSet(s=>{s.fav[code]={...x,code,gone:1}})}else e=null}
  if(!e&&fv){e=fv;gone=true;comSet(s=>{s.fav[code]={...fv,gone:1}})}
  if(!e){fail(`No hay ningún caso publicado con el código ${code}. Revisa que esté bien escrito.`);return}
  if(gone){const ok=await new Promise(r=>{$('#app').innerHTML=`<div class="top"><div><h1>${esc(comTxt(e.t,60)||code)}</h1><div class="case">${code} · Caso de la comunidad</div></div></div><div class="story"><p class="comgone">⚠ ${esc(COM_GONE_TXT)}</p></div><div class="tools"><button class="btn pri" id="coPlay">Jugarlo</button><button class="btn" id="coBook">Volver al cuaderno</button></div>`;
    $('#coPlay').onclick=()=>r(true);$('#coBook').onclick=()=>r(false)});if(!ok){notebookScreen();return}}
  else if(fv)comSet(s=>{s.fav[code]={...e,code}});
  // piezas: primero las que trae el caso; las que falten, de la galería; si aun así falta alguna, una caja con interrogación
  const raw=e.c&&typeof e.c==='object'?e.c:{},used={obj:(Array.isArray(raw.obj)?raw.obj:[]).filter(k=>typeof k==='string'&&/^u_p[0-9a-z]{4,16}$/.test(k)),rooms:(Array.isArray(raw.rooms)?raw.rooms:[]).filter(r=>r&&typeof r==='object'&&typeof r.tile==='string'&&/^p[0-9a-z]{4,16}$/.test(r.tile)).map(r=>({tile:r.tile})),outO:(Array.isArray(raw.outO)?raw.outO:[]).filter(k=>typeof k==='string'&&/^u_p[0-9a-z]{4,16}$/.test(k)),outT:(Array.isArray(raw.outT)?raw.outT:[]).filter(k=>typeof k==='string'&&/^t:p[0-9a-z]{4,16}$/.test(k))};
  comPieces(e.pz);if(pzUsed(used).some(id=>!pzGet(id)&&!OB[pzKey(id)]&&!TILES[id]))await galLoad(true).catch(()=>{});
  try{pzEnsure(used)}catch(x){}const c=comCase(raw);
  if(!c||comBad(c.title)){fail('Este caso está dañado o no tiene una única solución, así que no se puede jugar.');return}
  comSet(s=>{s.cases[code]={...e,_at:Date.now()}});comPlay(e,c)}
function comPlay(e,c){const M=mods(),au=comTxt(e.au,24).trim()||'Anónimo';const g=edGame(c);
  g.com=e.code;g.code=e.code;g.ctitle=c.title.trim()||'Caso sin título';g.cau=au;g.comc={c,pz:e.pz||{}};g.comMec=comMec(c);g.opts={...g.opts,relax:!!M.relax&&!g.opts.reloj};if(edStyleOk(c.est)){if(window.MTHEME!==c.est)applyTheme(c.est,false);g.forceTheme=c.est}else g.forceTheme=null;g.theme=window.MTHEME;
  g.reserve=g.reserve.filter(x=>!g.clues.some(y=>JSON.stringify(y)===JSON.stringify(x)));SCEN.creador.author='Caso de la comunidad · por '+au;
  G=g;bookOpen();{const st=loadStats();st.started.comunidad=(st.started.comunidad||0)+1;saveStats(st)}
  S={place:Array(G.N+(G.weapon?1:0)).fill(-1),marks:new Set(),notes:new Map(),struck:new Set(),hist:[],cell:-1,hints:0,dd:0,wrong:0,t0:Date.now(),done:false,flag:-1,dead:[],paused:true};
  S.place[0]=G.pos[0];layout();clearInterval(window.__mt);window.__mt=setInterval(tick,1000);scrollTo(0,0)}
// al continuar una partida guardada: vuelve a montar el escenario y las piezas
function comRestore(g){if(!g||!g.comc)return;comPieces(g.comc.pz);edScen(g.comc.c);SCEN.creador.author='Caso de la comunidad · por '+(g.cau||'Anónimo')}
function comWin(p){const s=Math.floor((Date.now()-S.t0)/1000),hh=S.hints+S.dd,code=G.com;
  const st=loadStats();st.solved.push({l:'comunidad',t:s,h:S.hints,dd:S.dd,w:S.wrong,d:Date.now(),...(G.opts.relax?{relax:1}:{})});if(st.solved.length>3000)st.solved=st.solved.slice(-3000);saveStats(st);
  const first=!comSolved(code);addNotebook(s,null);
  try{onSolved({nivel:'comunidad',codigo:code,dificultad:'comunidad',escenario:'',semilla:G.seed,t:s,pistas:S.hints,declaraciones:S.dd,fallos:S.wrong,mecanicas:''})}catch(e){}
  if(first)comPlayed(code,s,hh).catch(()=>{});
  const mine=COM&&COM.list.find(x=>x.code===code&&x.mio),vote=comSt().votes[code]||0;
  $('#mbox').innerHTML=`<h2>Caso cerrado</h2><p class="wcode"><button class="ccode" id="mCode" title="Copiar el código">${code}</button><span id="mCodeOk"></span></p><div style="width:130px;margin:12px auto">${polaroid(G.people[p],1)}</div>
  <p><b>${esc(G.people[p].name)}</b> estaba a solas con ${esc(G.victim)} en ${esc(roomTxt(G.room[G.pos[0]]))}. ${G.opts.relax?'Resuelto sin prisas':'Resuelto en '+fmt(s)}${hh?` con ${hh} pista${hh>1?'s':''}`:' sin pistas'}.${G.opts.reloj?` Contrarreloj: <b>${relojPts()} puntos</b> de 100.`:''}</p>${narrative()}
  ${mine?'':`<div class="comwin"><b>¿Qué te ha parecido «${esc(G.ctitle)}», de ${esc(G.cau)}?</b>${comStars(vote,'cwR')}<p class="note" id="cwRm">${vote?'Ya lo habías valorado; puedes cambiarlo.':'Valóralo de 1 a 5 estrellas.'}</p></div>`}
  <div class="tools"><button class="btn pri" id="mAgain">Más casos de la comunidad</button><button class="btn" id="mFav">${comFav(code)?'★ En favoritos':'☆ Añadir a favoritos'}</button><button class="btn" id="mMenu">Volver al inicio</button></div>`;
  $('#modal').classList.add('open');$('#mbox').scrollTop=0;comBindStars('cwR',code,'#cwRm');
  $('#mCode').onclick=()=>comCopy(code,'#mCodeOk');
  $('#mFav').onclick=()=>{const on=!comFav(code),b=$('#mFav');if(!on&&comGone(code)&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Quitar igualmente';b.insertAdjacentHTML('afterend',`<p class="note comgone" id="mGone">⚠ ${esc(COM_GONE_TXT)}</p>`);return}
    const g=$('#mGone');if(g)g.remove();delete b.dataset.sure;comKeep(code,G.ctitle,on);b.textContent=on?'★ En favoritos':'☆ Añadir a favoritos'};
  $('#mAgain').onclick=()=>{$('#modal').classList.remove('open');comHome()};$('#mMenu').onclick=()=>{$('#modal').classList.remove('open');start()}}
