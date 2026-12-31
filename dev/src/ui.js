{
const $=s=>document.querySelector(s);
let G,S,worker=null;
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
// textos con un lugar dentro («en la cocina»): contracciones en portugués e italiano
const esContr=s=>s.replace(/\b(de|a) el /g,(m,w)=>w==='de'?'del ':'al '),tc=(...a)=>LANG==='es'?esContr(t(...a)):gContr(t(...a),LANG);
const WI=()=>G.weapon?G.N:-1;
const nm=(p,c)=>p===WI()?(c?cap(wpnT(G.weapon.name)):wpnT(G.weapon.name)):pnT(c?G.people[p].name:G.people[p].low);
const roomTxt=R=>rmDef(G.rooms[R]); // «la cocina», en el idioma actual (generador_tr.js)
const isOut=g=>!!(g&&g.scen&&SCEN[g.scen]&&SCEN[g.scen].out);
const HAB=()=>isOut(G)?'zona':'habitación';
const colL=k=>'ABCDEFGHIJKL'[k],cellTxt=i=>colL(i%G.N)+(Math.floor(i/G.N)+1);
const yE=n=>/^(i|hi)(?![aeiouáéó])/i.test(n)?'e':'y';
const PLUR={'mesa de billar':'mesas de billar','caja fuerte':'cajas fuertes','globo terráqueo':'globos terráqueos','mesita de noche':'mesitas de noche','reloj de pie':'relojes de pie','barra de bar':'barras de bar','cuadro de mandos':'cuadros de mandos','banco de trabajo':'bancos de trabajo','rollo de cuerda':'rollos de cuerda','mesa de macetas':'mesas de macetas','mesa de muestras':'mesas de muestras','mesa de juego':'mesas de juego','salvavidas':'salvavidas'};
function plural(w){if(PLUR[w])return PLUR[w];if(/í$/.test(w))return w+'es';if(/[aeiouáéó]$/.test(w))return w+'s';const nb=/[ns]$/.test(w)?w.replace(/[áéíóú](?=[^aeiouáéíóú]*$)/,m=>({á:'a',é:'e',í:'i',ó:'o',ú:'u'})[m]):w;return nb+'es'}
function txt(c){if(c.tx)return c.tx; // redacción propia del autor (creador de casos); la lógica sigue en los demás campos
  if(CL()!=='es')return gContr(txtTr(c,{G,nm,WI,cellTxt,colL,out:isOut(G)})); // otros idiomas: generador_tr.js
  return txt0(c).replace(/\b(de|a) el /g,(m,w)=>w==='de'?'del ':'al ')}
function txt0(c){const n=c.p>=0?nm(c.p,true):'',ng=c.neg,sc=G.scen?SCEN[G.scen]:null;switch(c.t){
  case'room':return`${n} ${ng?'no ':''}estaba en ${roomTxt(c.R)}.`;
  case'row':return`${n} estaba en la fila ${c.v+1}.`;case'col':return`${n} estaba en la columna ${colL(c.v)}.`;
  case'on':return c.p===WI()?`${n} ${ng?'no estaba sobre '+OB[c.o][2]:'estaba sobre '+OB[c.o][1]}.`:`${n} ${(ONP[c.o]||['estaba sobre '+OB[c.o][1],'no estaba sobre '+OB[c.o][2]])[ng?1:0]}.`;
  case'adj':return`${n} ${ng?'no estaba junto a '+OB[c.o][2]:'estaba junto a '+OB[c.o][1]}.`;
  case'edge':{const e=sc?sc.edge:DEF_EDGE;return`${n} ${ng?e[1]:e[0]}.`}
  case'same':if(c.alibi)return`${n} ${yE(nm(c.q))} ${nm(c.q)} se dan coartada: aseguran que estuvieron juntos en la misma ${HAB()}.`;return`${n} ${yE(nm(c.q))} ${nm(c.q)} estaban en ${ng?(isOut(G)?'zonas distintas':'habitaciones distintas'):'la misma '+HAB()}.`;
  case'wit':{const W=cap(G.witness.name),x=nm(c.p),el=G.witness.g==='f'?'ella':'él';
    if(ng)return{room:`${W} asegura que ${x} no estaba en su misma ${HAB()}.`,near:`${W} asegura que ${x} estaba a más de dos casillas de distancia.`,row:`${W} asegura que ${x} no estaba en su misma fila.`,col:`${W} asegura que ${x} no estaba en su misma columna.`}[c.k];
    return{room:`${W} vio a ${x} en su misma ${HAB()}.`,near:`${W} vio a ${x} a dos casillas o menos de ${el} (contando también en diagonal).`,row:`${W} vio a ${x} en su misma fila.`,col:`${W} vio a ${x} en su misma columna.`,
      n:`${W} vio a ${x} más al norte que ${el}.`,s:`${W} vio a ${x} más al sur que ${el}.`,w:`${W} vio a ${x} más al oeste que ${el}.`,e:`${W} vio a ${x} más al este que ${el}.`}[c.k]}
  case'was':return`A las 22:00, ${nm(c.p)} estaba en ${roomTxt(c.R)}.`;
  case'ev':{const x=G.evidence.find(v=>v.n===c.n),fo=x.gen==='f'?'a':x.gen==='mp'?'os':'o';
    return`Indicio ${x.n}: ${x.label}, encontrad${fo} en ${cellTxt(c.e)}. ${ng?'Su dueño no estuvo':'Su dueño estuvo'} ${c.k==='room'?'en esa misma '+HAB():'en una de las casillas que lo rodean (también en diagonal)'}.`}
  case'north':return`${n} estaba más al norte que ${nm(c.q)}.`;case'west':return`${n} estaba más al oeste que ${nm(c.q)}.`;
  case'given':return`El cadáver apareció en la casilla ${cellTxt(c.cell)}.`;
  case'rhas':{const rw=G.scen==='tren'?'un vagón':isOut(G)?'una zona':G.scen&&!SCEN[G.scen].custom?'una sala':'una habitación',one=OB[c.o][1],fem=/^unas? /.test(one);
    if(c.k!=null)return`${n} estaba en ${rw} con ${c.k===1?(fem?'una sola ':'un solo ')+OB[c.o][0]:['','','dos','tres','cuatro','cinco'][c.k]+' '+plural(OB[c.o][0])}.`;
    return`${n} estaba en ${rw} ${ng?'sin '+OB[c.o][2]:'con '+one.replace(/^un /,'algún ').replace(/^una /,'alguna ').replace(/^unos /,'algunos ').replace(/^unas /,'algunas ')}.`}
  case'half':return`${n} estaba en la mitad ${{n:'norte',s:'sur',e:'este',w:'oeste'}[c.d]} del plano.`;
  case'corner':return`${n} ${ng?'no estaba en ninguna esquina de su':'estaba en una esquina de su'} ${G.scen==='tren'?'vagón':HAB()}.`;
  case'rowobj':return`En la fila de ${nm(c.p)} ${ng?'no había '+OB[c.o][2]:'había '+OB[c.o][1]}.`;
  case'colobj':return`En la columna de ${nm(c.p)} ${ng?'no había '+OB[c.o][2]:'había '+OB[c.o][1]}.`;
  case'diag':return`${n} estaba en diagonal junto a ${nm(c.q)}, tocándose por una esquina.`;
  case'count':{const w=['no había nadie','había una sola persona','había exactamente dos personas','había exactamente tres personas','había exactamente cuatro personas','había exactamente cinco personas','había exactamente seis personas'][c.k]||`había exactamente ${c.k} personas`;return`En ${roomTxt(c.R)} ${w}.`}}}
const standList=()=>{const o=[...new Set(G.obj.filter(x=>x&&OB[x][3]))].map(x=>obA(x));return o.length?o.slice(0,-1).join(', ')+(o.length>1?t('rules.or'):'')+o[o.length-1]:t('rules.nothing')};
// reglas del caso en juego (o generales si no hay caso): el texto, por idiomas, está en rules.list (textos.js)
const rulesHTML=()=>t('rules.list',{out:isOut(G),stand:isOut(G)?standList():'',edge:G&&G.scen?edgeT(G.scen)[2]:'',weapon:G&&G.weapon?wpnT(G.weapon.name):'',liar:!!(G&&G.opts.liar)});

/* ---------- estadísticas (en este navegador) ---------- */
let cloudFavs=null; // la versión con servidor guarda los favoritos en la hoja
let onSolved=()=>{}; // la versión con servidor la sustituye para guardar cada partida
let homeExtras=()=>{}; // la versión instalable añade aquí el botón de instalar
const SK='murdoku-stats-v1';
function loadStats(){const s=store.get(SK,null);if(s&&Array.isArray(s.solved)&&s.started){s.daily=s.daily||{};return s}return{started:{},solved:[],daily:{}}}
const saveStats=s=>store.set(SK,s);
const lvKey=g=>g.com?'comunidad':g.chapter?'capitulos':g.daily?'diario':g.diff==='agatha'?'agatha-'+g.scen:g.diff;
const LV=()=>['facil','medio','dificil','diario','capitulos','comunidad'].map(k=>[k,t('lv.'+k)]).concat(AUTHORS.flatMap(([a,ks])=>ks.map(k=>['agatha-'+k,scTitle(k),a])));
const lvName=k=>(LV().find(x=>x[0]===k)||[k,k])[1];
// nombre de una dificultad (CFG[d].label está en el motor, en español)
const cfgLabel=d=>I18N.ui.es['lv.'+d]?t('lv.'+d):(CFG[d]||{}).label||d,caseLv=d=>I18N.ui.es['caseLv.'+d]?t('caseLv.'+d):'Caso '+cfgLabel(d).toLowerCase();
const fmt=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h} h ${m} min`:m?`${m} min ${String(x).padStart(2,'0')} s`:`${x} s`};
const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function summ(list,started){const n=list.length,tl=list.filter(x=>!x.relax),t=tl.reduce((a,b)=>a+b.t,0),h=list.reduce((a,b)=>a+b.h+(b.dd||0),0);
  return{n,started,t,avg:tl.length?t/tl.length:0,best:tl.length?Math.min(...tl.map(x=>x.t)):0,h,hAvg:n?h/n:0,clean:list.filter(x=>!x.h&&!x.dd).length,w:list.reduce((a,b)=>a+(b.w||0),0)}}
const pct=(a,b)=>b?Math.round(a*100/b)+' %':'—';
const dkey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function streaks(daily){const days=Object.keys(daily).sort();let best=0,run=0,prev=null;
  for(const k of days){const d=new Date(k+'T12:00');run=prev&&Math.round((d-prev)/864e5)===1?run+1:1;best=Math.max(best,run);prev=d}
  let cur=0;const t=new Date();if(!daily[dkey(t)])t.setDate(t.getDate()-1);while(daily[dkey(t)]){cur++;t.setDate(t.getDate()-1)}
  return{cur,best,n:days.length}}

/* ---------- caso del día ---------- */
/* ---------- caso del día: entorno + estilo que rotan ----------
   Cada día se combina un entorno (bosque, aldea, ciudad, puerto, cementerio, feria) con un estilo:
   casi siempre uno de los exclusivos del diario y uno de cada seis días, uno de los normales.
   La secuencia se calcula día a día desde DAILY_EPOCH con su propio generador sembrado, así que es la misma
   para todo el mundo; una misma pareja no se repite antes de DAILY_GAP días, y dos días seguidos nunca
   comparten entorno ni estilo. */
const NORMAL_STYLES=['clasico','noir','cozy','cyber','retro','pixel'];
const DAILY_EPOCH=Date.UTC(2026,11,1),DAILY_GAP=28;
// textos de la portada del caso del día: claves env.<entorno>, envA.<entorno> (caso de amor), dstyle.<estilo> y dmech.<mecánica> en textos.js
const DAILY_MECH={5:['wit'],6:['ev'],0:['weapon']};
const dayIndex=d=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-DAILY_EPOCH)/864e5);
const DAILY_SEQ=[];
function dailyPair(t){t=Math.abs(t);
  while(DAILY_SEQ.length<=t){const k=DAILY_SEQ.length,prev=DAILY_SEQ[k-1],prev2=DAILY_SEQ[k-2],r=mulberry(0x6d75726b+Math.imul(k,2654435761));
    const normal=k%6===5,styles=normal?NORMAL_STYLES:DAILY_STYLES,all=[];ENV.forEach(e=>styles.forEach(st=>all.push([e,st])));
    const last=x=>{for(let j=k-1;j>=0;j--)if(DAILY_SEQ[j][0]===x[0]&&DAILY_SEQ[j][1]===x[1])return j;return-1e9};
    const tests=[x=>(!prev||(x[0]!==prev[0]&&x[1]!==prev[1]))&&(!prev2||x[0]!==prev2[0])&&k-last(x)>=DAILY_GAP,x=>(!prev||(x[0]!==prev[0]&&x[1]!==prev[1]))&&k-last(x)>=DAILY_GAP,x=>!prev||x[0]!==prev[0],()=>true];
    let cand=[];for(const f of tests){cand=all.filter(f);if(cand.length)break}
    // entre las parejas válidas se prefieren las que llevan más tiempo sin salir
    cand=cand.map(x=>[x,last(x),r()]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).slice(0,4);
    DAILY_SEQ.push(cand[Math.floor(r()*cand.length)][0])}
  return DAILY_SEQ[t]}
/* versión del generador: desde el 6 de diciembre de 2026 los casos nuevos usan la 2 (zonas y objetos de exterior nuevos) */
/* versión 3, desde el 10 de diciembre de 2026: Daniel, el sospechoso secreto (sin pistas físicas que choquen con su retrato; casos con él a la fuerza) */
const GEN_V3=20261210,genV=(d=new Date())=>{const n=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();return n>=GEN_V3?3:n>=GEN_V2?2:1};
const GEN_V2=20261206;
/* personajes secretos (Daniel y Lucía): salen en el caso del día de sus cumpleaños (Daniel 17-2, Lucía 1-1) y los dos en el del aniversario del juego (3-12, que además es un caso de amor entre ellos: AMOR), desde la versión 3; los códigos DANIEL y LUCÍA abren un caso fijo con cada uno; los códigos con D o L tras el nivel los incluyen (eeCast, en engine.js) */
const EE_DAYS=[217,1203],EE_DAYS_L=[101,1203],AMOR_DAY=1203,EE_CODE='HOM-ME3D-1930-17022',EE_CODE_L='HOM-ME3L-1930-01011';
window.eeTraits=()=>{const L=[];try{(G&&G.evidence||[]).forEach(e=>L.push({t:e.trait,n:(G.people[e.p]||{}).name}));(ED&&ED.mech&&ED.mech.ev||[]).forEach(e=>L.push({t:e.trait,n:(ED.ppl[e.p-1]||{}).name}))}catch(e){}return L};
function dailyInfo(d=new Date()){
  const y=d.getFullYear(),m=d.getMonth()+1,day=d.getDate(),seed=y*10000+m*100+day,dow=d.getDay(),dseed=1+(Math.imul(seed,2246822519)>>>0)%99999;
  const[scen,theme]=dailyPair(dayIndex(d)),mech=DAILY_MECH[dow],opts={...(mech?{[mech[0]]:true}:{}),...(genV(d)>=2?{v:genV(d)}:{}),...(genV(d)>=3&&EE_DAYS.includes(m*100+day)?{dani:true}:{}),...(genV(d)>=3&&EE_DAYS_L.includes(m*100+day)?{lucia:true}:{}),...(genV(d)>=3&&m*100+day===AMOR_DAY?{amor:true}:{})};
  const ml=mech?t('dmech.'+mech[0]):'',teaser=`${t((opts.amor?'envA.':'env.')+scen)}, ${t('dstyle.'+theme)}`,what=cap(teaser)+(mech?` · ${ml}`:'');
  return{seed:dseed,key:dkey(d),diff:'diario',scen,theme,opts,what,teaser,mech:ml,label:dateLong(d)}}

/* ---------- mecánicas elegibles para los especiales ---------- */
const MODS_K='murdoku-mods';
const MODS_N='murdoku-mods-n',modsN=()=>({...store.get(MODS_N,{})});
const LV_MECH={facil:['weapon','wit','ev','alibi','hora'],medio:['weapon','liar','reloj','wit','ev','alibi','hora'],dificil:['weapon','liar','reloj','wit','ev','alibi','hora']};
const mods=()=>({weapon:false,liar:false,narr:true,reloj:false,relax:false,...store.get(MODS_K,{})});


/* ---------- partida guardada (en este navegador) ---------- */
const SAVE_K='murdoku-save-v1';
const strip=c=>{const o={...c};delete o._ok;return o};
function saveGame(){if(!G||!S||S.done||G.test||G.tut)return;const g={...G,clues:G.clues.map(strip),reserve:G.reserve.map(strip)};delete g.free;
  store.set(SAVE_K,{v:1,G:g,at:Date.now(),S:{place:S.place,marks:[...S.marks],notes:[...S.notes],struck:G.clues.map((c,i)=>S.struck.has(c)?i:-1).filter(i=>i>=0),hints:S.hints,dd:S.dd,wrong:S.wrong,el:S.paused?0:playSecs(),flag:S.flag,dead:S.dead||[],paused:!!S.paused}})}
function clearSave(){try{localStorage.removeItem(SAVE_K)}catch(e){}}
const getSave=()=>{const s=store.get(SAVE_K,null);return s&&s.G&&s.S?s:null};
function resume(){const sv=getSave();if(!sv){start();return}G=sv.G;eeTint(G.people);if(G.comc)comRestore(G);if(G.forceTheme&&window.MTHEME!==G.forceTheme)applyTheme(G.forceTheme,false);const s=sv.S;if(G.chapter&&!G.chapter.nights)delete G.chapter;
  S={place:s.place,marks:new Set(s.marks),notes:new Map(s.notes),struck:new Set(s.struck.map(i=>G.clues[i])),hist:[],cell:-1,hints:s.hints,dd:s.dd,wrong:s.wrong,t0:Date.now()-s.el*1000,done:false,flag:s.flag??-1,dead:s.dead||[],paused:!!s.paused};
  layout();tick();clearInterval(window.__mt);window.__mt=setInterval(tick,1000)}
const saveTitle=g=>g.com?t('save.com')+' · '+(g.ctitle||g.code):g.chapter?t('save.chap',g.chapter.k,g.chapter.n):g.daily?t('lv.diario')+' · '+g.daily.label:g.scen?scTitle(g.scen):caseLv(g.diff)+(g.code?' · '+g.code:'');
// tiempo jugado, en segundos. En segundo plano (otra app, otra pestaña, móvil bloqueado) no corre: S.hid = cuándo se ocultó; al volver, t0 se adelanta lo que ha estado oculto
const playSecs=()=>Math.floor(((S.hid||Date.now())-S.t0)/1000);
function clockPause(){if(S&&!S.hid)S.hid=Date.now();saveGame()}
function clockResume(){if(S&&S.hid){S.t0+=Date.now()-S.hid;S.hid=0;tick()}}
addEventListener('pagehide',saveGame);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')clockPause();else clockResume()});
function confirmBox(title,text,yes,no,onYes){
  $('#mbox').innerHTML=`<h2>${title}</h2><p>${text}</p><div class="tools"><button class="btn pri" id="cYes">${yes}</button><button class="btn" id="cNo">${no}</button></div>`;
  $('#modal').classList.add('open');$('#cNo').onclick=()=>$('#modal').classList.remove('open');$('#cYes').onclick=()=>{$('#modal').classList.remove('open');onYes()}}
// antes de empezar otro caso, avisar si hay uno a medias
function guardNew(go){const sv=getSave();if(!sv){go();return}
  confirmBox(t('guard.title'),t('guard.text',esc(saveTitle(sv.G))),t('guard.yes'),t('cancel'),()=>{clearSave();go()})}

/* ---------- ranking del caso del día (datos compartidos del enlace) ---------- */
const ALIAS_K='murdoku-alias';
const withTimeout=(p,ms=10000)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r({code:'timeout'}),ms))]);
let rkLast='';
async function rkEnv(){rkLast='';
  // el entorno del artifact puede tardar un poco en aparecer
  for(let k=0;k<50&&!(window.claude&&window.claude.use);k++)await new Promise(r=>setTimeout(r,100));
  if(!(window.claude&&window.claude.use)){rkLast='sin entorno claude';return{db:null,uid:null}}
  let db=null,us=null,uid=null,name='';
  try{db=await withTimeout(window.claude.use('db'))}catch(e){rkLast='db: '+(e&&e.code||e)}
  try{us=await withTimeout(window.claude.use('user'))}catch(e){rkLast+=' user: '+(e&&e.code||e)}
  if(us){try{uid=await withTimeout(us.id(),5000)}catch(e){rkLast+=' id: '+(e&&e.code||e)}
    try{const me=await withTimeout(us.me(),5000);name=(me&&me.name)||''}catch(e){}}
  if(!db)rkLast+=' db=null';if(!us)rkLast+=' user=null';else if(!uid)rkLast+=' id=null';
  return{db,uid,name,us}}
// nombres de cuenta de quienes no eligieron uno (se resuelven al mostrar, no se guardan)
async function rkNames(env,rows){const ids=rows.filter(r=>!r.alias).map(r=>r.id);if(!ids.length||!env.us)return;try{const ps=await withTimeout(env.us.profiles(ids),5000);rows.forEach(r=>{if(!r.alias&&ps&&ps[r.id]&&ps[r.id].name)r.alias=ps[r.id].name})}catch(e){}}
const score=r=>r.t+60*((r.h||0)+(r.dd||0))+120*(r.w||0);
// desempate del ranking diario: con los mismos puntos, va detrás quien lo resolvió más tarde (ese mismo día o, si era un pendiente, otro día de la semana).
// fin = cuándo lo resolvió (lo manda el juego); at = cuándo llegó al ranking. fin solo vale entre las 0:00 de ese día y la llegada; si no, se usa at
const rkWhen=(d,k)=>{const at=+d.at||Infinity,fin=+d.fin,d0=k?keyDate(k).getTime()-432e5:0;return fin>=d0&&fin<=at?fin:at};
function weekKeys(){const d=new Date(),dow=(d.getDay()+6)%7,out=[];d.setDate(d.getDate()-dow);for(let k=0;k<7;k++){out.push(dkey(d));d.setDate(d.getDate()+1)}return out}
// casos del día de esta semana (de lunes a ayer) sin resolver: se pueden jugar hasta el domingo y puntúan en el ranking (pestaña «Pendientes» del cuaderno)
const keyDate=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
function dailyPend(){const st=loadStats(),today=dkey(new Date());return weekKeys().filter(k=>k<today&&k>='2026-12-01'&&!st.daily[k])}
function playDaily(k){const di=k?dailyInfo(keyDate(k)):dailyInfo(),sv=getSave();if(sv&&sv.G&&sv.G.daily&&sv.G.daily.key===di.key){resume();return}
  guardNew(()=>{applyTheme(di.theme,false);newGame(di.diff,di.scen,di.opts,di)})}
async function rkLoad(db){const snap=await withTimeout(db.collection('ranking').limit(1000).get());return snap.docs.filter(d=>d.exists).map(d=>({id:d.id,...d.data()}))}
async function rkSubmit(entry){
  const env=await rkEnv();if(!env.db)return{ok:false,why:'nodb'};if(!env.uid)return{ok:false,why:'noid'};
  const alias=detName().slice(0,24);
  try{const ref=env.db.doc('ranking/'+env.uid);const cur=await withTimeout(ref.get());const days={...((cur.exists&&cur.data().days)||{})};
    const markSent=()=>{const st=loadStats();if(st.daily[entry.key]){st.daily[entry.key].sent=true;saveStats(st)}};
    if(days[entry.key]){markSent();return{ok:true,already:true}}
    days[entry.key]={t:entry.t,h:entry.h,dd:entry.dd,w:entry.w,at:Date.now(),...(entry.fin?{fin:entry.fin}:{})};
    const keep=Object.keys(days).sort().slice(-21),d2={};keep.forEach(k=>d2[k]=days[k]);
    await withTimeout(ref.set({alias,av:detAv(),avt:store.get(THEME_K,'clasico'),...(detAv()===4?{avc:getCustom()}:{}),days:d2}));markSent();return{ok:true}}
  catch(e){rkLast='escritura: '+(e&&(e.code+' '+(e.message||''))||e);return{ok:false,why:e&&e.code==='invalid_argument'?'nowrite':'error'}}}
async function rkSetProfile(){const env=await rkEnv();if(!env.db||!env.uid)return;const alias=detName(),av=detAv();
  try{const ref=env.db.doc('ranking/'+env.uid);const cur=await withTimeout(ref.get());if(cur.exists)await withTimeout(ref.update({alias,av,avt:store.get(THEME_K,'clasico'),...(av===4?{avc:getCustom()}:{})}))}catch(e){}}
// avisos del ranking. La versión de GitHub sustituye esta llamada entera por la sección «why» de gh/solo_github.js
const WHY=i18nPack('why',{
es:{nodb:'El ranking solo funciona con la sesión de Claude iniciada.',noid:'Con esta cuenta no se puede guardar en el ranking.',nowrite:'Tu cuenta puede ver el ranking pero no aparecer en él: solo pueden guardar resultados las personas de la organización del creador del juego.',error:'No se ha podido conectar con el ranking. Inténtalo más tarde.',
  apareces:' Apareces con el nombre de tu cuenta de Claude; puedes elegir otro en la pantalla de inicio.',claudeName:'Nombre de tu cuenta de Claude. Tócalo para elegir otro.'},
en:{nodb:'The ranking only works while signed in to Claude.',noid:'This account can’t save to the ranking.',nowrite:'Your account can see the ranking but can’t appear in it: only people in the game creator’s organisation can save results.',error:'Couldn’t connect to the ranking. Please try again later.',
  apareces:' You appear with your Claude account name; you can choose another one on the home screen.',claudeName:'Your Claude account name. Tap it to choose another.'},
pt:{nodb:'O ranking só funciona com a sessão do Claude iniciada.',noid:'Com esta conta não é possível salvar no ranking.',nowrite:'Sua conta pode ver o ranking, mas não aparecer nele: só as pessoas da organização do criador do jogo podem salvar resultados.',error:'Não foi possível conectar ao ranking. Tente mais tarde.',
  apareces:' Você aparece com o nome da sua conta do Claude; pode escolher outro na tela inicial.',claudeName:'Nome da sua conta do Claude. Toque para escolher outro.'},
it:{nodb:'La classifica funziona solo con la sessione di Claude avviata.',noid:'Con questo account non si può salvare in classifica.',nowrite:'Il tuo account può vedere la classifica ma non comparirvi: solo le persone dell’organizzazione del creatore del gioco possono salvare i risultati.',error:'Impossibile collegarsi alla classifica. Riprova più tardi.',
  apareces:' Compari con il nome del tuo account Claude; puoi sceglierne un altro nella schermata iniziale.',claudeName:'Nome del tuo account Claude. Toccalo per sceglierne un altro.'}
});
function rkTable(rows,mine,kind){if(!rows.length)return`<p class="rkempty">${t('rk.empty')}</p>`;
  return`<table class="rec rk"><thead><tr><th class="n">#</th><th>${t('rk.det')}</th>${kind==='day'?`<th class="n">${t('rk.time')}</th><th class="n">${t('rk.hints')}</th>`:`<th class="n">${t('rk.days')}</th>`}<th class="n">${t('rk.points')}</th></tr></thead><tbody>${rows.map((r,k)=>`<tr class="${r.id===mine?'me':''}"><td class="n">${k+1}</td><td><span class="rkn"><span class="ra">${detAvatar(r.av===4?4:(r.av|0)%4,r.av===4?sanitizeCustom(r.avc):null,r.avt||'clasico')}</span>${esc(r.alias||t('det.anon'))}</span></td>${kind==='day'?`<td class="n">${clock(r.t)}</td><td class="n">${(r.h||0)+(r.dd||0)}${r.w?` · ${r.w}✕`:''}</td>`:`<td class="n">${r.n}</td>`}<td class="n">${clock(r.sc)}</td></tr>`).join('')}</tbody></table>`}
function rkRows(all,kind,today=dkey(new Date())){
  if(kind==='day')return all.filter(r=>r.days&&r.days[today]).map(r=>{const d=r.days[today];return{id:r.id,alias:r.alias,av:r.av,avt:r.avt,avc:r.avc,...d,sc:score(d),when:rkWhen(d,today)}}).sort((a,b)=>a.sc-b.sc||a.when-b.when);
  const wk=weekKeys();return all.map(r=>{const ds=wk.filter(k=>r.days&&r.days[k]).map(k=>r.days[k]);return{id:r.id,alias:r.alias,av:r.av,avt:r.avt,avc:r.avc,n:ds.length,sc:ds.reduce((a,d)=>a+score(d),0)}}).filter(r=>r.n).sort((a,b)=>b.n-a.n||a.sc-b.sc)}
async function rankingScreen(tab='day'){
  S=null;G=null;clearInterval(window.__mt);{const own=store.get(THEME_K,'clasico');if(window.MTHEME!==own)applyTheme(own)}
  
  $('#app').innerHTML=`<div class="top"><div><h1>${t('rk.title')}</h1><div class="case">${t('lv.diario')} · ${esc(dailyInfo().label)}</div></div><div class="topr">${detChip(true)}<button class="btn" id="bBack">${t('backAria')}</button></div></div>
  <div class="tabs"><button class="tab${tab==='day'?' on':''}" data-t="day">${t('rk.today')}</button><button class="tab${tab==='week'?' on':''}" data-t="week">${t('rk.week')}</button></div>
  <p class="case">${t('rk.rules')} ${tab==='week'?t('rk.weekRule'):''}</p>
  <div id="rkBody"><p class="loading">${t('rk.loading')}</p></div><div id="rkMe"></div>`;
  $('#bBack').onclick=start;document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>rankingScreen(b.dataset.t));
  const env=await rkEnv();if(!$('#rkBody'))return;if(!env.db){$('#rkBody').innerHTML=`<p class="story">${WHY.nodb}</p><p class="diag">${t('techDetail')} ${esc(rkLast)}</p>`;return}
  let all;try{all=await rkLoad(env.db)}catch(e){if(!$('#rkBody'))return;$('#rkBody').innerHTML=`<p class="story">${WHY.error}</p><p class="diag">${t('techDetail')} lectura ${esc((e&&e.code)+' '+(e&&e.message||''))}</p>`;return}
  const rows0=rkRows(all,tab);await rkNames(env,rows0);if(!$('#rkBody'))return; // se salió del ranking mientras cargaba
  $('#rkBody').innerHTML=rkTable(rows0,env.uid,tab);
  // resultados de esta semana que están en este navegador y no en el ranking (el de hoy o casos pendientes jugados más tarde)
  const st=loadStats(),di=dailyInfo(),mine=all.find(r=>r.id===env.uid),unsent=weekKeys().filter(k=>st.daily[k]&&!(mine&&mine.days&&mine.days[k]));
  const onlyToday=unsent.length===1&&unsent[0]===di.key;
  $('#rkMe').innerHTML=unsent.length?`<div class="story rkform"><p>${onlyToday?t('rk.notIn'):t('rk.notInN',unsent.length)}</p><button class="btn pri" id="bSend">${onlyToday?t('rk.send'):t('rk.sendN',unsent.length)}</button><p id="rkMsg"></p></div>`:'';
  const bs=$('#bSend');if(bs)bs.onclick=async()=>{bs.disabled=true;for(const k of unsent){const loc=st.daily[k],r=await rkSubmit({key:k,...(loc.r||{t:loc.t,h:loc.h,dd:0,w:0})});
    if(!r.ok){$('#rkMsg').textContent=(WHY[r.why]||WHY.error)+' '+t('techDetail')+' '+r.why+' · '+rkLast;bs.disabled=false;return}}rankingScreen(tab)};
}
async function rkAfterWin(entry){
  const box=$('#rkWin');if(!box)return;
  const send=async()=>{box.innerHTML=`<p>${t('rk.sending')}</p>`;const r=await rkSubmit(entry);
    if(!r.ok){box.innerHTML=`<p>${WHY[r.why]||WHY.error}</p><p class="diag">${t('techDetail')} ${esc(r.why+' · '+rkLast)}</p>`;return}
    const env=await rkEnv();let all=[];try{all=await rkLoad(env.db)}catch(e){}
    const late=entry.key!==dkey(new Date()),rows=rkRows(all,'day',entry.key),pos=rows.findIndex(x=>x.id===env.uid);await rkNames(env,rows);
    box.innerHTML=`<p><b>${pos>=0?t(late?'rk.posDay':'rk.pos',pos+1,rows.length):t('rk.saved')}</b>${late?' '+t('rk.lateWeek'):''}${detName()?'':WHY.apareces}</p>${rkTable(rows.slice(0,5),env.uid,'day')}<button class="btn" id="bRk">${t('rk.full')}</button>`;
    $('#bRk').onclick=()=>{$('#modal').classList.remove('open');rankingScreen(late?'week':'day')}};
  send();
}
/* ---------- ficha del detective: nombre y avatar ---------- */
const AV_K='murdoku-avatar';
// descripciones de los cuatro detectives de cada estilo: claves det.<estilo> en textos.js
const DET_SETS=['pixel','retro','cyber','clasico','noir','cozy'];
const detLabels=()=>t('det.'+(DET_SETS.includes(window.MTHEME)?window.MTHEME:'clasico'));
function detAvatar(k,cust,t=window.MTHEME){if(k===4)return customAvatar(cust||getCustom(),1);if(t==='cyber')return detCyber(k);if(t==='retro')return detRetro(k);if(t==='pixel')return detPixel(k);return t==='noir'?detNoir(k):t==='cozy'?detCozy(k):detClassic(k)}
function detClassic(k){
  const o=`stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"`,o2=`stroke="${INK}" stroke-width="1.6"`,skin='#f1c7a5';
  const bg=['#2f4a3a','#6e2a2e','#2f3d5a','#4a2f4a'][k]||'#2f4a3a';
  const check=(id,c1,c2)=>`<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c1}"/><path d="M0 4h8M4 0v8" stroke="${c2}" stroke-width="1.6"/></pattern>`;
  const head=`<rect x="44" y="58" width="12" height="16" fill="${skin}" ${o}/><ellipse cx="50" cy="45" rx="15.5" ry="19.5" fill="${skin}" ${o}/>`;
  const SH='M14 104C16 80 32 72 50 72S84 80 86 104Z';
  let s='';
  if(k===0||k===1){const id='chk'+k;
    s+=`<defs>${check(id,'#9a7650','#6e5233')}</defs>`;
    if(k===1)s+=`<path d="M30 52C27 26 38 17 50 17S73 26 70 52L74 86H26Z" fill="#9a4a2a" ${o}/>`;
    s+=`<path d="${SH}" fill="url(#${id})" ${o}/><path d="M18 94C22 78 34 72 50 72S78 78 82 94C72 100 28 100 18 94Z" fill="url(#${id})" ${o}/><path d="M42 72l8 9 8-9" fill="#fbf8f2" ${o2}/>`+head;
    s+=`<path d="M31 36C29 19 39 12 50 12S71 19 69 36Z" fill="url(#${id})" ${o}/><path d="M29 35q21 9 42 0l3 5q-24 10-48 0z" fill="url(#${id})" ${o}/><path d="M44 12q6-5 12 0" fill="none" ${o2}/><circle cx="50" cy="11" r="2.5" fill="#6e5233" ${o2}/>`;
    if(k===0)s+=`<path d="M55 57q9 1 12 9" fill="none" stroke="#3b2a1e" stroke-width="3" stroke-linecap="round"/><path d="M63 64h9l-1.5 9h-6z" fill="#6b3e26" ${o2}/><path d="M66 60q-2-4 1-7" fill="none" stroke="#d9d4cf" stroke-width="1.5" opacity=".8"/>`;
    else s+=`<path d="M64 90L76 102" stroke="#6b3e26" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="84" r="10" fill="rgba(200,230,255,.55)" stroke="#c9a14a" stroke-width="3.5"/><path d="M55 80q3-3 7-2" stroke="#fff" stroke-width="2" fill="none"/>`}
  else if(k===2){
    s+=`<path d="${SH}" fill="#1f1b24" ${o}/><path d="M42.5 72.5L50 88L57.5 72.5Z" fill="#fbf8f2" ${o2}/><path d="M43 74l7 4-7 4zM57 74l-7 4 7 4z" fill="#7a1f24" ${o2}/><circle cx="50" cy="78" r="2" fill="#7a1f24"/><path d="M42.5 73L46 90L37 102M57.5 73L54 90L63 102" fill="none" stroke="#55505c" stroke-width="2.2"/>`;
    s+=`<rect x="44" y="58" width="12" height="16" fill="${skin}" ${o}/><ellipse cx="50" cy="44" rx="16.5" ry="20.5" fill="${skin}" ${o}/>`;
    s+=`<path d="M36 55c4-4 9-4 14-1 5-3 10-3 14 1-4 1-9 2-14 0-5 2-10 1-14 0z" fill="#2b2028" ${o2}/><path d="M36 55c-5 0-7-5-3-7M64 55c5 0 7-5 3-7" fill="none" stroke="#2b2028" stroke-width="2.2" stroke-linecap="round"/>`;
    s+=`<ellipse cx="50" cy="29" rx="23" ry="4.5" fill="#1f1b24" ${o}/><path d="M35 29C35 14 42 10 50 10S65 14 65 29Z" fill="#1f1b24" ${o}/><path d="M35.5 25h29v3.5h-29z" fill="#55505c"/>`}
  else{
    s+=`<path d="M31 60C27 32 37 22 50 22S73 32 69 60H61V40H39V60Z" fill="#2b2028" ${o}/><path d="${SH}" fill="#8e2f3c" ${o}/><path d="M40 72.5Q50 86 60 72.5Z" fill="${skin}" ${o2}/>`+head;
    s+=range(9).map(j=>{const t=j/8,x=41+18*t,y=74+9*Math.sin(Math.PI*t);return`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9" fill="#fbf8f2" stroke="${INK}" stroke-width=".8"/>`}).join('');
    s+=`<path d="M64 20C74 6 86 4 92 6C84 10 76 16 66 24Z" fill="#fbf8f2" ${o2}/><path d="M31 40C29 18 40 11 50 11S71 18 69 40C63 33 57 31 50 31S37 33 31 40Z" fill="#4a2f4a" ${o}/><path d="M32 34C38 29 44 28 50 28S62 29 68 34" fill="none" stroke="#c9a14a" stroke-width="3"/><circle cx="36" cy="30" r="4" fill="#c9a14a" ${o2}/>`}
  return`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(232,199,102,.35)" stroke-width="1.5"/>${s}</svg>`}
function detRetro(k){const C=[
  {bg:'#2b1a4a',face:'cuadrada',skin:'#f1c7a5',hair:'mullet',hairColor:'#c98f3b',facial:'none',outfit:'varsity',outfitColor:'#ff4fd8',accent:'#ffd23f',hat:'none',hatColor:'#2b2a2a',acc:['aviador']},
  {bg:'#1f6feb',face:'corazon',skin:'#e0a983',hair:'afro',hairColor:'#1a1412',facial:'none',outfit:'chaleco',outfitColor:'#35d0e0',accent:'#ff4fd8',hat:'none',hatColor:'#2b2a2a',acc:['cinta','walkman','earrings']},
  {bg:'#ff2e63',face:'redonda',skin:'#f5d3b8',hair:'flequillo',hairColor:'#3b2418',facial:'none',outfit:'vaquera',outfitColor:'#7b3fbf',accent:'#ffd23f',hat:'cap',hatColor:'#35d0e0',acc:['walkie']},
  {bg:'#7b3fbf',face:'ovalo',skin:'#c68a62',hair:'larga',hairColor:'#c9578a',facial:'none',outfit:'leather',outfitColor:'#1f1b24',accent:'#35d0e0',hat:'none',hatColor:'#2b2a2a',acc:['sunglasses','earrings']}][k];
  return customAvatar(C||CUST_DEF)}
function detPixel(k){const C=[
  {bg:'#3a4466',face:'alargada',skin:'#f1c7a5',hair:'coleta',hairColor:'#efd57e',facial:'none',outfit:'casaca',outfitColor:'#124e89',accent:'#feae34',hat:'none',hatColor:'#2b2a2a',acc:['aro']},
  {bg:'#193c3e',face:'corazon',skin:'#c68a62',hair:'larga',hairColor:'#1a1412',facial:'none',outfit:'casaca',outfitColor:'#a22633',accent:'#feae34',hat:'tricornio',hatColor:'#5a2a35',acc:['parche','loro','aro']},
  {bg:'#e4a672',face:'cuadrada',skin:'#e0a983',hair:'short',hairColor:'#6b3e26',facial:'corta',outfit:'shirt',outfitColor:'#c9a36b',accent:'#be4a2f',hat:'pith',hatColor:'#efe3c4',acc:['mapa']},
  {bg:'#68386c',face:'redonda',skin:'#f5d3b8',hair:'bun',hairColor:'#8a3324',facial:'none',outfit:'peto',outfitColor:'#0099db',accent:'#feae34',hat:'none',hatColor:'#2b2a2a',acc:['gafasprot','earrings']}][k];
  return customAvatar(C||CUST_DEF)}
function detCyber(k){const C=[
  {bg:'#0b1024',face:'ovalo',skin:'#e0a983',hair:'cresta',hairColor:'#00e5ff',facial:'none',outfit:'techjacket',outfitColor:'#1f1b24',accent:'#ff2a6d',hat:'none',hatColor:'#2b2a2a',acc:['visor']},
  {bg:'#1a0b2e',face:'corazon',skin:'#f1c7a5',hair:'bob',hairColor:'#1a1412',facial:'none',outfit:'leather',outfitColor:'#ff2a6d',accent:'#00e5ff',hat:'none',hatColor:'#2b2a2a',acc:['implante','earrings']},
  {bg:'#00343d',face:'cuadrada',skin:'#8d5a3b',hair:'rapado',hairColor:'#1a1412',facial:'poblada',outfit:'hoodie',outfitColor:'#2b2a3a',accent:'#39ff14',hat:'hood',hatColor:'#2b2a3a',acc:['respirador']},
  {bg:'#2a0f3d',face:'alargada',skin:'#f5d3b8',hair:'larga',hairColor:'#d8d4d0',facial:'none',outfit:'techjacket',outfitColor:'#3f6fa8',accent:'#f9f002',hat:'none',hatColor:'#2b2a2a',acc:['auriculares','ojocyber']}][k]||null;
  return C?customAvatar(C):customAvatar(CUST_DEF)}
function detNoir(k){
  const o=`stroke="#111" stroke-width="2.2" stroke-linejoin="round"`,o2=`stroke="#111" stroke-width="1.6"`,skin='#d9c2ad';
  const bg=['#1d2026','#2a1416','#16202a','#20161f'][k]||'#1d2026';
  const SH='M14 104C16 80 32 72 50 72S84 80 86 104Z',head=(rx=15.5,ry=19.5)=>`<rect x="44" y="58" width="12" height="16" fill="${skin}" ${o}/><ellipse cx="50" cy="45" rx="${rx}" ry="${ry}" fill="${skin}" ${o}/>`;
  const shade=`<path d="M0 0H100V100H0Z" fill="url(#nl${k})"/>`,defs=`<defs><linearGradient id="nl${k}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>`;
  const trench=`<path d="${SH}" fill="#a89878" ${o}/><path d="M50 74L36 104M50 74L64 104" stroke="#111" stroke-width="1.8"/><path d="M33 76l17 4 17-4-6 12-11-6-11 6z" fill="#b8a888" ${o2}/>`;
  const fedora=(c)=>`<ellipse cx="50" cy="30" rx="25" ry="5" fill="${c}" ${o}/><path d="M35 30C35 17 41 11 50 11S65 17 65 30Z" fill="${c}" ${o}/><path d="M35.5 25h29v4h-29z" fill="#7a1f1a"/><path d="M45 13q5 3 10 0" fill="none" ${o2}/>`;
  let s=defs;
  if(k===0)s+=trench+head()+`<path d="M38 55q12 8 24 0v4q-12 8-24 0z" fill="#8a7a6a" opacity=".5"/>`+fedora('#2a2a2e');
  else if(k===1)s+=`<path d="M31 58C27 32 38 22 50 22S73 32 69 58H61V40H39V58Z" fill="#1a1a1a" ${o}/>`+trench+head()+`<path d="M46 56q4 2 8 0" stroke="#b3241c" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="44" cy="25" rx="21" ry="8" fill="#7a1f1a" ${o} transform="rotate(-10 44 25)"/>`;
  else if(k===2)s+=`<path d="${SH}" fill="#2d3138" ${o}/><path d="M43 73L50 88L57 73Z" fill="#e8e4dc" ${o2}/><path d="M48.5 77h3l3 14-4.5 5-4.5-5z" fill="#7a1f1a" ${o2} transform="rotate(8 50 85)"/><path d="M43 74L47 90L38 102M57 74L53 90L62 102" fill="none" stroke="#111" stroke-width="2"/><path d="M64 88l6-3 6 3-1 7-5 3-5-3z" fill="#c9a84a" ${o2}/>`+head()+`<path d="M35 46q15 10 30 0q-1 12-15 14q-14-2-15-14z" fill="#3a3530" opacity=".35"/><path d="M34 38C33 26 41 21 50 21S67 26 66 38C63 31 57 29 50 29S37 31 34 38Z" fill="#2a2a2e" ${o}/>`;
  else s+=`<path d="M30 60C26 30 36 19 50 19S74 30 70 60H61V38H39V60Z" fill="#0f0f10" ${o}/><path d="${SH}" fill="#1c1c1e" ${o}/><path d="M38 74l12 8 12-8 4 8-16 8-16-8z" fill="#2c2c2e" ${o2}/><path d="M50 82v22" stroke="#555" stroke-width="2"/>`+head()+`<path d="M34 41h32v6c0 3-2 5-6 5h-5c-3 0-4-2-5-4-1 2-2 4-5 4h-5c-4 0-6-2-6-5z" fill="#0b0b0c" ${o2}/><path d="M37 44h8M55 44h8" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/><path d="M46 57q4 2 8 0" stroke="#b3241c" stroke-width="2.5" stroke-linecap="round"/><path d="M33 40C32 25 41 20 50 20S68 25 67 40C64 31 57 28 50 28S36 31 33 40Z" fill="#0f0f10" ${o}/>`;
  return`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${s}${shade}<circle cx="50" cy="50" r="46" fill="none" stroke="rgba(224,64,47,.45)" stroke-width="1.5"/></svg>`}
function detCozy(k){
  const o=`stroke="#2b2028" stroke-width="2.2" stroke-linejoin="round"`,o2=`stroke="#2b2028" stroke-width="1.6"`;
  const bg=['#f6c9a8','#c9e3d2','#d4dbf2','#f1e5b3'][k]||'#f6c9a8';
  const SH='M14 104C16 80 32 72 50 72S84 80 86 104Z',head=(skin)=>`<rect x="44" y="58" width="12" height="16" fill="${skin}" ${o}/><ellipse cx="50" cy="45" rx="16" ry="19" fill="${skin}" ${o}/>`;
  let s='';
  if(k===0)s+=`<path d="${SH}" fill="#5b8fd6" ${o}/><path d="M42 73l8 6 8-6" fill="none" ${o2}/>`+head('#f1c7a5')+`<path d="M33 38C33 24 41 19 50 19S67 24 67 38Z" fill="#e8813a" ${o}/><path d="M60 36q14 0 16 5-10 2-18-1z" fill="#e8813a" ${o}/><circle cx="50" cy="19" r="3" fill="#f6d98b" ${o2}/><path d="M70 92l9 10" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="86" r="9" fill="rgba(200,230,255,.6)" stroke="#d9b43a" stroke-width="3.5"/>`;
  else if(k===1)s+=`<path d="M29 54C26 26 37 15 50 15S74 26 71 54L76 92H24Z" fill="#3b2418" ${o}/><path d="${SH}" fill="#3f9a5c" ${o}/><path d="M40 73.5Q50 85 60 73.5Z" fill="#e8c4a2" ${o2}/>`+head('#e8c4a2')+`<path d="M34 40C33 25 41 20 50 20S67 25 66 40C62 31 57 29 50 29S38 31 34 40Z" fill="#3b2418" ${o}/><path d="M33 37q7-7 17-6" fill="none" stroke="#3b2418" stroke-width="5" stroke-linecap="round"/><rect x="35.5" y="42" width="12" height="9" rx="3" fill="rgba(255,255,255,.3)" stroke="#c8202a" stroke-width="3"/><rect x="52.5" y="42" width="12" height="9" rx="3" fill="rgba(255,255,255,.3)" stroke="#c8202a" stroke-width="3"/><path d="M47.5 45h5" stroke="#c8202a" stroke-width="2.5"/>`;
  else if(k===2)s+=`<path d="${SH}" fill="#5b6f8f" ${o}/><path d="M42 73l8 8 8-8" fill="#e8e2d6" ${o2}/>`+head('#f1c7a5')+`<path d="M34 44C34 62 42 70 50 70S66 62 66 44C63 52 58 56 50 56S37 52 34 44Z" fill="#3a2a20" ${o}/><path d="M42 56q8-4 16 0q-8 3-16 0z" fill="#3a2a20" ${o2}/><path d="M34 40C33 25 41 20 50 20S67 25 66 40C63 31 58 28 50 28S37 31 34 40Z" fill="#3a2a20" ${o}/>`;
  else s+=`<path d="${SH}" fill="#c9475c" ${o}/><path d="M24 92C30 76 40 72 50 74S70 76 76 92" fill="none" stroke="#f6d98b" stroke-width="7"/>`+head('#f5d3b8')+`<path d="M34 40C33 25 41 20 50 20S67 25 66 40C62 31 57 29 50 29S38 31 34 40Z" fill="#e8e4e0" ${o}/><circle cx="50" cy="17" r="8" fill="#e8e4e0" ${o}/><circle cx="43" cy="47" r="5.5" fill="rgba(255,255,255,.35)" ${o2}/><circle cx="57" cy="47" r="5.5" fill="rgba(255,255,255,.35)" ${o2}/><path d="M48.5 47h3" ${o2}/>`;
  return`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${s}</svg>`}

/* ---------- editor de avatar propio ---------- */
const CUSTOM_K='murdoku-custom-av';
const AVO={
  face:[['ovalo','Ovalada'],['redonda','Redonda'],['alargada','Alargada'],['cuadrada','Cuadrada'],['corazon','Corazón']],
  skin:['#f5d3b8','#f1c7a5','#e8c4a2','#e0a983','#c68a62','#a0673f','#8d5a3b','#5e3a22'],
  hair:[['calvo','Calvo'],['rapado','Rapado'],['short','Corto'],['raya','Con raya'],['engominado','Engominado'],['tupe','Tupé'],['curly','Rizado'],['afro','Afro'],['bob','Media melena'],['larga','Melena larga'],['coleta','Coleta'],['bun','Moño'],['trenzas','Trenzas'],['tonsure','Tonsura'],['cresta','Cresta'],['asim','Asimétrico'],['mullet','Mullet'],['flequillo','Flequillo'],
    ['ondas','Melena ondulada'],['rizada','Melena rizada'],['bobfleq','Media melena con flequillo'],['pixie','Pixie'],['coletas','Dos coletas'],['altacola','Coleta alta'],['dosmonos','Dos moños'],['mobajo','Moño bajo'],['trenzalado','Trenza de lado'],['rastas','Rastas'],['hollywood','Ondas de cine'],['punk','Punk'],['tazon','A tazón'],['cortina','Raya al medio'],['samurai','Moño samurái'],['coronilla','Calva con laterales'],['revuelto','Revuelto'],['trencitas','Trencitas pegadas'],['peluca','Peluca de época']],
  hairColor:['#1a1412','#3b2418','#6b3e26','#8a3324','#c98f3b','#efd57e','#d8d4d0','#f5f2ec','#4a6fa5','#c9578a','#00e5ff','#ff2a6d','#39ff14','#9d4dff'],
  facial:[['none','Ninguno'],['fino','Bigote fino'],['poblado','Bigote poblado'],['engominadoB','Bigote engominado'],['perilla','Perilla'],['corta','Barba corta'],['poblada','Barba poblada'],['patillas','Patillas'],
    ['tresdias','Barba de tres días'],['herradura','Bigote de herradura'],['morsa','Bigote de morsa'],['dali','Bigote surrealista'],['mosca','Mosca'],['candado','Candado'],['vandyke','Van Dyke'],['chivo','Barba de chivo'],['chuletas','Patillas con bigote'],['sotabarba','Sotabarba'],['luenga','Barba larga'],['bifurcada','Barba en dos puntas'],['trenzada','Barba trenzada']],
  outfit:[['shirt','Camisa'],['suit','Traje y corbata'],['tux','Esmoquin'],['frock','Levita'],['trench','Gabardina'],['inverness','Capa de cazador'],['overcoat','Abrigo y bufanda'],['leather','Cazadora de cuero'],['turtleneck','Cuello alto'],['cardigan','Rebeca'],['tweed','Tweed y chaleco'],['dress','Vestido'],['gown','Vestido de noche'],['vicdress','Vestido victoriano'],['uniform','Uniforme'],['labcoat','Bata de laboratorio'],['habit','Hábito'],['clergy','Sotana'],['techjacket','Chaqueta tecno'],['hoodie','Sudadera'],['varsity','Chaqueta universitaria'],['chaleco','Chaleco acolchado'],['vaquera','Cazadora vaquera'],['casaca','Casaca de capitán'],['peto','Peto'],
    ['camiseta','Camiseta'],['marinera','Camiseta marinera'],['polo','Polo'],['lenador','Camisa de leñador'],['hawaiana','Camisa hawaiana'],['navideno','Jersey navideño'],['tirantes','Camiseta y tirantes'],['chalecoV','Chaleco de vestir'],['chandal','Chándal'],['futbol','Camiseta de fútbol'],['plumifero','Plumífero'],['chubasquero','Chubasquero'],['poncho','Poncho'],['kimono','Kimono'],['toga','Toga'],['armadura','Armadura'],['cocinero','Cocinero'],['marinero','Marinero'],['policia','Policía'],['sanitario','Ropa de quirófano'],['astronauta','Astronauta'],['superheroe','Superhéroe'],['mago','Túnica de mago'],['blusalazo','Blusa con lazo'],['lunares','Vestido de lunares'],['finostirantes','Vestido de tirantes'],['preso','Traje de preso'],['pijama','Pijama']],
  outfitColor:['#2b2a3a','#1f1b24','#5a2a35','#8e2f3c','#3f5a4a','#3f6fa8','#8a6a44','#c9a36b','#a89878','#e8e2d6','#6b4e8a','#d9b43a','#ff2a6d','#00a8c0','#2a0f3d','#e76f51','#2a9d8f','#e9c46a','#8d5524','#124e89','#a22633','#0099db'],
  accent:['#8e2f3c','#c0392b','#d9b43a','#3f6fa8','#3f9a5c','#2b2028','#e8e2d6','#c9578a','#00e5ff','#ff2a6d','#f9f002','#39ff14','#feae34'],
  innerColor:['#ead4aa','#fbf8f2','#9a9aa2','#1f1b24','#c0392b','#8e2f3c','#e76f51','#d9b43a','#3f9a5c','#2a9d8f','#8fc1e8','#3f6fa8','#6b4e8a','#e7a3ae','#c9578a','#6b3e26'],
  hat:[['none','Ninguno'],['deerstalker','Gorra de cazador'],['bowler','Bombín'],['fedora','Fedora'],['homburg','Homburg'],['tophat','Chistera'],['flatcap','Gorra plana'],['beret','Boina'],['cloche','Cloché'],['feather','Tocado con pluma'],['sunhat','Pamela'],['panama','Panamá'],['pith','Salacot'],['military','Gorra militar'],['cap','Gorra deportiva'],['hood','Capucha'],['tiara','Tiara'],['tricornio','Tricornio'],['bandana','Pañuelo pirata'],
    ['gorronavidad','Gorro navideño'],['elfo','Gorro de elfo'],['reno','Cuernos de reno'],['gorrolana','Gorro con pompón'],['gorropunto','Gorro de punto'],['orejeras','Gorro ruso'],['vaquero','Sombrero vaquero'],['mexicano','Sombrero mexicano'],['canotier','Canotier'],['pescador','Gorro de pescador'],['visera','Visera'],['bruja','Sombrero de bruja'],['hechicero','Sombrero de mago'],['bufon','Gorro de bufón'],['fiesta','Gorro de fiesta'],['birrete','Birrete'],['gorrochef','Gorro de cocinero'],['corona','Corona'],['aureola','Aureola'],['cuernos','Cuernos'],['fez','Fez'],['turbante','Turbante'],['gorramarinero','Gorro de marinero'],['capitan','Gorra de capitán'],['gorrapolicia','Gorra de policía'],['cascoobra','Casco de obra'],['bombero','Casco de bombero'],['vikingo','Casco vikingo'],['romano','Casco romano'],['caballero','Yelmo de caballero'],['motero','Casco de moto'],['escafandra','Casco de astronauta'],['gorroaviador','Gorro de aviador']],
  hatColor:['#2b2a2a','#4a423c','#2b2a3a','#5a2a35','#3f5a4a','#8a6a44','#c9a36b','#efe3c4','#c0392b','#6b4e8a','#c8202a','#1f7a3d','#3f9a5c','#2a9d8f','#3f6fa8','#1f3f8f','#8fc1e8','#9d4dff','#c9578a','#e7a3ae','#e76f51','#e8c25a','#8a8a92','#fbf8f2'],
  acc:[['glasses','Gafas redondas'],['pasta','Gafas de pasta'],['sunglasses','Gafas de sol'],['monocle','Monóculo'],['pipe','Pipa'],['lupa','Lupa'],['earrings','Pendientes'],['pearls','Collar de perlas'],['badge','Placa'],['scarf','Bufanda'],['stethoscope','Estetoscopio'],['sash','Banda'],['visor','Visor'],['implante','Implante'],['ojocyber','Ojo biónico'],['respirador','Respirador'],['auriculares','Auriculares'],['walkman','Walkman'],['walkie','Walkie-talkie'],['aviador','Gafas de aviador'],['cinta','Cinta del pelo'],['parche','Parche en el ojo'],['aro','Aros'],['loro','Loro al hombro'],['gafasprot','Gafas de soldador'],['mapa','Mapa del tesoro'],
    ['rectas','Gafas rectangulares'],['ojogato','Gafas ojo de gato'],['medialuna','Gafas de media luna'],['corazones','Gafas de corazones'],['tresd','Gafas 3D'],['antifaz','Antifaz'],['mascarilla','Mascarilla'],['payaso','Nariz de payaso'],['pecas','Pecas'],['colorete','Colorete'],['cicatriz','Cicatriz'],['tirita','Tirita'],['piercing','Piercings'],['piruleta','Piruleta'],['florpelo','Flor en el pelo'],['coronaflor','Corona de flores'],['lazopelo','Lazo en el pelo'],['orejas','Orejas de gato'],['lapiz','Lápiz en la oreja'],['pajarita','Pajarita'],['panuelo','Pañuelo al cuello'],['gargantilla','Gargantilla'],['colgante','Colgante'],['cadena','Cadena de oro'],['medalla','Medalla'],['camara','Cámara de fotos'],['prismaticos','Prismáticos'],['libreta','Libreta y lápiz'],['linterna','Linterna'],['taza','Taza de café'],['gatonegro','Gato negro'],['cuervo','Cuervo']],
  pastaColor:['#c8202a','#8e1b2c','#1f1b24','#6b3e26','#b5793a','#8a8a92','#fbf8f2','#d9b43a','#e76f51','#3f9a5c','#2a9d8f','#3f6fa8','#1f3f8f','#6b4e8a','#c9578a','#00e5ff'],
  bg:['#2f4a3a','#6e2a2e','#2f3d5a','#4a2f4a','#1d2026','#f6c9a8','#c9e3d2','#d4dbf2','#f1e5b3','#bdb4ae','#0b1024','#1a0b2e','#00343d','#264653','#b5446e','#e9c46a','#6b8e23','#3a4466','#193c3e','#e4a672','#68386c']};
// nombres de las opciones y pestañas del editor: claves av.<id> y avt.<pestaña> en textos.js (si falta, el de aquí)
const avL=(id,lab)=>I18N.ui.es['av.'+id]?t('av.'+id):lab;
const AVTABS=[['face','Cara'],['skin','Piel'],['hair','Peinado'],['hairColor','Color de pelo'],['facial','Vello facial'],['outfit','Ropa'],['outfitColor','Color de ropa'],['innerColor','Color de camiseta'],['accent','Detalles'],['hat','Sombrero'],['hatColor','Color del sombrero'],['acc','Complementos'],['pastaColor','Color de gafas'],['bg','Fondo']];
// pestañas que solo salen cuando sirven: la camiseta con el peto o los tirantes, y el color de las gafas con las que tienen montura de color
const AVTAB_IF={innerColor:c=>['peto','tirantes'].includes(c.outfit),pastaColor:c=>c.acc.some(a=>['pasta','rectas','ojogato','medialuna','corazones'].includes(a))};
const avTabs=c=>AVTABS.filter(([k])=>!AVTAB_IF[k]||AVTAB_IF[k](c));
const CUST_DEF={face:'ovalo',skin:'#f1c7a5',hair:'raya',hairColor:'#3b2418',facial:'none',outfit:'inverness',outfitColor:'#8a6a44',accent:'#8e2f3c',innerColor:'#ead4aa',hat:'deerstalker',hatColor:'#8a6a44',acc:['pipe'],pastaColor:'#c8202a',bg:'#2f4a3a'};
const AV_ACMAX=15;// complementos a la vez (hasta el 31-12-2026 eran 5)
function sanitizeCustom(c){c=c&&typeof c==='object'?c:{};const out={};
  for(const[k]of AVTABS){const opts=AVO[k],ids=typeof opts[0]==='string'?opts:opts.map(x=>x[0]);
    if(k==='acc')out.acc=Array.isArray(c.acc)?c.acc.filter(x=>ids.includes(x)).slice(0,AV_ACMAX):[];else out[k]=ids.includes(c[k])?c[k]:CUST_DEF[k]}
  return out}
const getCustom=()=>sanitizeCustom(store.get(CUSTOM_K,CUST_DEF));
// ord=1: los complementos se dibujan en el orden en que se eligieron (solo el avatar propio; los detectives de cada estilo siguen igual)
function customAvatar(c,ord){c=sanitizeCustom(c);return avatarSVG({bg:c.bg,av:{cy:1,st:c.hair,skin:c.skin,hair:c.hairColor,shirt:c.outfitColor,face:c.face,o:{body:c.outfit,col:c.outfitColor,hat:c.hat==='none'?null:c.hat,hatCol:c.hatColor,hcAll:true,tie:'tie',tieCol:c.accent,inCol:c.innerColor,glCol:c.pastaColor,acc:c.acc,facial:c.facial,...(ord?{ord:1}:{})}}})}
function avatarEditor(){
  let cur=getCustom(),tab='hair';
  // keep=true: al elegir una opción se conservan los desplazamientos (lista de opciones, ventana, pestañas y página); antes se reconstruía todo y en el móvil la lista volvía arriba
  const draw=keep=>{if(!avTabs(cur).some(x=>x[0]===tab))tab=tab==='innerColor'?'outfit':'acc';const opts=AVO[tab],isCol=typeof opts[0]==='string',mb=$('#mbox'),o0=$('#mbox .avopts'),t0=$('#mbox .avtabs'),sv=keep&&o0?{o:o0.scrollTop,m:mb.scrollTop,t:t0?t0.scrollLeft:0,y:scrollY}:null;
    const body=isCol?opts.map(col=>`<button data-v="${col}" class="sw2${cur[tab]===col?' on':''}" aria-label="${t('av.colorAria',col)}" style="background:${col}"></button>`).join('')
      :opts.map(([id,lab])=>{const on=tab==='acc'?cur.acc.includes(id):cur[tab]===id;const prev=tab==='acc'?{...cur,acc:on?cur.acc:[...cur.acc,id].slice(-AV_ACMAX)}:{...cur,[tab]:id};if(tab==='hair'||tab==='face')prev.hat='none';
        return`<button data-v="${id}" class="${on?'on':''}">${customAvatar(prev,1)}<small>${avL(id,lab)}</small></button>`}).join('');
    $('#mbox').innerHTML=`<h2>${t('av.title')}</h2><div class="aved"><div class="prev">${customAvatar(cur,1)}</div>
      <div class="avtabs" role="tablist">${avTabs(cur).map(([k,l])=>`<button data-t="${k}" class="${tab===k?'on':''}" role="tab" aria-selected="${tab===k}">${I18N.ui.es['avt.'+k]?t('avt.'+k):l}</button>`).join('')}</div>
      <div class="avopts${isCol?' cols':''}">${body}</div>${tab==='acc'?`<p class="note">${t('av.accNote',AV_ACMAX)}</p>`:''}</div>
      <div class="tools"><button class="btn pri" id="aeOk">${t('save')}</button><button class="btn" id="aeRnd">${t('av.random')}</button><button class="btn" id="aeC">${t('cancel')}</button></div>`;
    if(sv){$('#mbox .avopts').scrollTop=sv.o;mb.scrollTop=sv.m;$('#mbox .avtabs').scrollLeft=sv.t;if(scrollY!==sv.y)scrollTo(scrollX,sv.y)}
    else{const tr=$('#mbox .avtabs'),tb=$('#mbox .avtabs .on');if(tr&&tb){const a=tr.getBoundingClientRect(),b=tb.getBoundingClientRect();tr.scrollLeft+=b.left-a.left-(a.width-b.width)/2}}
    $('#mbox .avtabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;draw()}};
    $('#mbox .avopts').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;
      if(tab==='acc'){cur.acc=cur.acc.includes(v)?cur.acc.filter(x=>x!==v):cur.acc.concat(v).slice(-AV_ACMAX)}else cur[tab]=v;draw(true)};
    $('#aeRnd').onclick=()=>{const r=a=>a[Math.floor(Math.random()*a.length)],id=a=>typeof a[0]==='string'?r(a):r(a)[0];
      cur={face:id(AVO.face),skin:id(AVO.skin),hair:id(AVO.hair),hairColor:id(AVO.hairColor),facial:Math.random()<.5?'none':id(AVO.facial),outfit:id(AVO.outfit),outfitColor:id(AVO.outfitColor),accent:id(AVO.accent),innerColor:id(AVO.innerColor),hat:Math.random()<.35?'none':id(AVO.hat),hatColor:id(AVO.hatColor),acc:AVO.acc.map(x=>[Math.random(),x[0]]).sort((a,b)=>a[0]-b[0]).slice(0,Math.floor(Math.random()*4)).map(x=>x[1]),pastaColor:id(AVO.pastaColor),bg:id(AVO.bg)};draw(true)};
    $('#aeC').onclick=()=>$('#modal').classList.remove('open');
    $('#aeOk').onclick=()=>{store.set(CUSTOM_K,sanitizeCustom(cur));store.set(AV_K,4);$('#modal').classList.remove('open');rkSetProfile();refreshChip()}};
  draw();$('#modal').classList.add('open');
}
const detName=()=>store.get(ALIAS_K,'');
const detAv=()=>{const v=store.get(AV_K,0);return v>=0&&v<=4?v:0};
function detChip(ro){const n=detName();if(ro)return`<div class="det ro"><span class="dav">${detAvatar(detAv())}</span><div class="dn"><small>${t('det.label')}</small><span class="dname">${n?esc(n):t('det.noName')}</span></div></div>`;return`<div class="det"><button class="dav" id="bAv" aria-label="${t('det.changeAv')}">${detAvatar(detAv())}</button><div class="dn"><small>${t('det.label')}</small><button class="dname" id="bName" aria-label="${t('det.changeName')}">${n?esc(n):t('det.pickName')}</button></div></div>`}
function bindDetChip(){
  $('#bAv').onclick=()=>{
    const hasC=!!store.get(CUSTOM_K,null);
    $('#mbox').innerHTML=`<h2>${t('det.pick')}</h2><div class="avpick">${[0,1,2,3].concat(hasC?[4]:[]).map(k=>`<button data-av="${k}" class="${detAv()===k?'on':''}">${detAvatar(k)}<span>${k===4?t('det.custom'):detLabels()[k]}</span></button>`).join('')}</div><div class="tools"><button class="btn pri" id="avEd">${hasC?t('det.edit'):t('det.customize')}</button><button class="btn" id="avC">${t('cancel')}</button></div>`;
    $('#avEd').onclick=avatarEditor;
    $('#modal').classList.add('open');$('#avC').onclick=()=>$('#modal').classList.remove('open');
    $('#mbox .avpick').onclick=e=>{const b=e.target.closest('[data-av]');if(!b)return;store.set(AV_K,+b.dataset.av);$('#modal').classList.remove('open');rkSetProfile();refreshChip()}};
  $('#bName').onclick=()=>{const box=$('.det .dn');box.innerHTML=`<small>${t('det.yourName')}</small><form class="dedit"><input id="dIn" maxlength="24" value="${esc(detName())}" placeholder="${t('det.anon')}" aria-label="${t('det.nameAria')}"><button class="btn pri" type="submit">${t('save')}</button></form>`;
    const inp=$('#dIn');inp.focus();inp.select();
    box.querySelector('form').onsubmit=ev=>{ev.preventDefault();const v=inp.value.trim().slice(0,24);if(v){store.set(ALIAS_K,v);rkSetProfile()}refreshChip()}};
}
function refreshChip(){const c=document.querySelector('.det');if(!c)return;c.outerHTML=detChip();bindDetChip()}


/* ---------- gráfica de progresión semanal ---------- */
const PG_SER=[['facil','Fácil','#3f6fa8'],['medio','Medio','#c9a14a'],['dificil','Difícil','#a8323a'],['diario','Caso del día','#3f7a52'],['esp','Especiales','#7a5a9a']];
const pgName=k=>t(k==='esp'?'lv.esp':'lv.'+k);
const pgSer=l=>l==='facil'||l==='medio'||l==='dificil'||l==='diario'?l:'esp';
function monday(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
function progressData(solved,maxW=16){
  if(!solved.length)return null;
  const now=monday(Date.now()),first=monday(Math.min(...solved.map(x=>x.d)));
  let n=Math.round((now-first)/6048e5)+1;n=Math.max(2,Math.min(maxW,n));
  const weeks=[...Array(n)].map((_,k)=>{const d=new Date(now);d.setDate(d.getDate()-7*(n-1-k));return d});
  const idx=t=>{const m=monday(t);return weeks.findIndex(w=>+w===+m)};
  const B=weeks.map(()=>Object.fromEntries(PG_SER.map(s=>[s[0],[]])));
  solved.forEach(x=>{const i=idx(x.d);if(i>=0)B[i][pgSer(x.l)].push(x)});
  return{weeks,B}}
function progressSVG(P,metric){
  const W=400,Hh=230,L=30,R=8,T=14,Bm=30,iw=W-L-R,ih=Hh-T-Bm,n=P.weeks.length,x=i=>L+(n===1?iw/2:i*iw/(n-1));
  const val=(arr0)=>{const arr=metric==='t'?arr0.filter(x=>!x.relax):arr0;return!arr.length?null:metric==='t'?arr.reduce((a,b)=>a+b.t,0)/arr.length/60:metric==='h'?arr.reduce((a,b)=>a+b.h+(b.dd||0),0)/arr.length:arr.length};
  let max=0;const bars=metric==='n';
  if(bars)P.B.forEach(b=>{max=Math.max(max,PG_SER.reduce((a,s)=>a+b[s[0]].length,0))});
  else P.B.forEach(b=>PG_SER.forEach(s=>{const v=val(b[s[0]]);if(v!=null)max=Math.max(max,v)}));
  if(!max)max=1;const step=max<=4?1:max<=10?2:max<=25?5:max<=60?10:Math.ceil(max/50)*10;max=Math.ceil(max/step)*step;
  const y=v=>T+ih-v/max*ih;let s=`<svg viewBox="0 0 ${W} ${Hh}" class="pgsvg" role="img" aria-label="${t('pg.aria')}">`;
  for(let v=0;v<=max;v+=step)s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="pgg"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" class="pgt">${metric==='h'?v.toLocaleString(langLoc()):v}</text>`;
  const lab=d=>d.toLocaleDateString(langLoc(),{day:'numeric',month:'short'}).replace('.','');
  const every=Math.ceil(n/4);P.weeks.forEach((d,i)=>{if((i%every===0&&n-1-i>=every/2)||i===n-1)s+=`<text x="${x(i)}" y="${Hh-10}" text-anchor="${i===n-1?'end':i===0?'start':'middle'}" class="pgt">${lab(d)}</text>`});
  if(bars){const bw=Math.min(28,iw/n*.6);P.B.forEach((b,i)=>{let acc=0;PG_SER.forEach(([k,,c])=>{const c2=b[k].length;if(!c2)return;s+=`<rect data-tip="${pgName(k)} · ${t('pg.week',lab(P.weeks[i]))}: ${t('nCases',c2)}" x="${x(i)-bw/2}" y="${y(acc+c2)}" width="${bw}" height="${y(acc)-y(acc+c2)}" fill="${c}" rx="2"><title>${c2}</title></rect>`;acc+=c2});
      if(acc)s+=`<text x="${x(i)}" y="${y(acc)-5}" text-anchor="middle" class="pgt b">${acc}</text>`})}
  else PG_SER.forEach(([k,,c])=>{const name=pgName(k);const pts=P.B.map((b,i)=>[i,val(b[k])]).filter(p=>p[1]!=null);if(!pts.length)return;
    s+=`<polyline fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(([i,v])=>x(i)+','+y(v)).join(' ')}"/>`;
    pts.forEach(([i,v])=>{s+=`<circle data-tip="${name} · ${t('pg.week',lab(P.weeks[i]))}: ${metric==='t'?fmt(v*60):num1(v)}${metric==='h'?t('pg.hintsPer'):''} (${t('nCases',P.B[i][k].length)})" cx="${x(i)}" cy="${y(v)}" r="3.6" fill="${c}" stroke="#fff" stroke-width="1.2"><title>${name}: ${metric==='t'?fmt(v*60):num1(v)}</title></circle>`})});
  return s+'</svg>'}
function progressBlock(st){const P=progressData(st.solved);if(!P)return'';
  const used=new Set(st.solved.map(x=>pgSer(x.l)));
  return`<h2 class="sec">${t('pg.title')}</h2><div class="pg"><div class="tabs pgtabs"><button class="tab on" data-m="t">${t('pg.t')}</button><button class="tab" data-m="n">${t('pg.n')}</button><button class="tab" data-m="h">${t('pg.h')}</button></div>
  <div class="pgc">${progressSVG(P,'t')}</div><div class="pgl">${PG_SER.filter(s=>used.has(s[0])).map(([k,,c])=>`<span><i style="background:${c}"></i>${pgName(k)}</span>`).join('')}</div>
  <p class="case pgv" id="pgv">${t('pg.note')}</p></div>`}
function bindProgress(st){const P=progressData(st.solved);if(!P)return;$('.pgc').onclick=e=>{const t=e.target.closest('[data-tip]');if(t)$('#pgv').textContent=t.dataset.tip};document.querySelectorAll('.pgtabs .tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.pgtabs .tab').forEach(x=>x.classList.toggle('on',x===b));$('.pgc').innerHTML=progressSVG(P,b.dataset.m)})}
function statsScreen(){
  S=null;G=null;clearInterval(window.__mt);
  const st=loadStats(),startedAll=Object.values(st.started).reduce((a,b)=>a+b,0),T=summ(st.solved,startedAll),D=streaks(st.daily);
  const kpi=(v,l,sub)=>`<div class="kpi"><b>${v}</b><span>${l}</span>${sub?`<small>${sub}</small>`:''}</div>`;
  const row=(l,v)=>`<div class="sr"><span>${l}</span><b>${v}</b></div>`;
  const card=([k,name])=>{const s=summ(st.solved.filter(x=>x.l===k),st.started[k]||0);
    if(!s.started)return`<div class="sdl empty"><span>${name}</span><small>${t('st.unplayed')}</small></div>`;
    return`<details class="sdl"><summary><span>${name}</span><small>${t('st.nOf',s.n,s.started)}${s.n?` · ${t('st.avg',fmt(s.avg))}`:''}</small></summary><div class="lvst">${row(t('st.solved'),t('st.nOf',s.n,s.started))+row(t('st.avgTime'),s.n?fmt(s.avg):'—')+row(t('st.best'),s.n?fmt(s.best):'—')+row(t('st.total'),fmt(s.t))+row(t('st.hints'),s.n?`${s.h} (${t('st.perCase',num1(s.hAvg))})`:'0')+row(t('st.clean'),pct(s.clean,s.n))+row(t('st.wrong'),s.w)}</div></details>`};
  const sec=(title,sub,body,open)=>`<details class="sd"${open?' open':''}><summary><b>${title}</b>${sub?`<small>${sub}</small>`:''}</summary><div class="sdb">${body}</div></details>`;
  const espN=AUTHORS.reduce((a,[,ks])=>a+ks.filter(k=>st.started['agatha-'+k]).length,0),espT=AUTHORS.reduce((a,x)=>a+x[1].length,0);
  const recent=st.solved.slice(-10).reverse();
  $('#app').innerHTML=`<div class="top"><div><h1>${t('st.title')}</h1><div class="case">${t('st.local')}</div></div><button class="btn" id="bBack">${t('backAria')}</button></div>
  ${T.n||startedAll?`<div class="kpis cmp">${kpi(T.n,t('st.kSolved'),t('st.kStarted',startedAll,pct(T.n,startedAll)))}${kpi(T.n?fmt(T.avg):'—',t('st.kAvg'))}${kpi(fmt(T.t),t('st.kTotal'))}${kpi(T.h,t('st.kHints'),T.n?t('st.perCase',num1(T.hAvg)):'')}${kpi(pct(T.clean,T.n),t('st.kClean'),t('st.nOf',T.clean,T.n))}${kpi(T.w,t('st.kWrong'))}</div>
  ${st.solved.length?sec(t('pg.title'),t('st.pgSub'),progressBlock(st).replace(/<h2 class="sec">[^<]*<\/h2>/,'')):''}
  ${sec(t('lv.diario'),t('st.streakSub',D.cur,D.best),`<div class="kpis">${kpi(D.n,t('st.daysSolved'))}${kpi(D.cur,t('st.streak'),t('st.days',D.cur))}${kpi(D.best,t('st.bestStreak'),t('st.days',D.best))}</div>`)}
  ${sec(t('st.levels'),t('st.levelsSub'),`<div class="sdls">${LV().slice(0,6).map(card).join('')}</div>`)}
  ${sec(t('st.special'),t('st.specialSub',espN,espT),AUTHORS.map(([a,ks])=>`<h3 class="sda">${a}</h3><div class="sdls">${ks.map(k=>card(['agatha-'+k,scTitle(k)])).join('')}</div>`).join(''))}
  ${recent.length?sec(t('st.recent'),t('st.recentSub'),`<table class="rec"><thead><tr><th>${t('st.date')}</th><th>${t('st.level')}</th><th class="n">${t('rk.time')}</th><th class="n">${t('st.hints')}</th></tr></thead><tbody>${recent.map(r=>`<tr><td>${new Date(r.d).toLocaleDateString(langLoc(),{day:'numeric',month:'short'})} ${new Date(r.d).toLocaleTimeString(langLoc(),{hour:'2-digit',minute:'2-digit'})}</td><td>${esc(lvName(r.l))}</td><td class="n">${fmt(r.t)}</td><td class="n">${r.h+(r.dd||0)}</td></tr>`).join('')}</tbody></table>`):''}
  <div class="tools" style="margin-top:26px"><button class="btn" id="bReset">${t('st.reset')}</button></div><div id="rst"></div>`
  :`<div class="story"><p>${t('st.empty')}</p></div>`}`;
  $('#bBack').onclick=start;bindProgress(st);
  const r=$('#bReset');if(r)r.onclick=()=>{$('#rst').innerHTML=`<div class="story" style="margin-top:12px"><p>${t('st.sure')}</p><div class="tools"><button class="btn pri" id="rYes">${t('st.yes')}</button><button class="btn" id="rNo">${t('cancel')}</button></div></div>`;
    $('#rYes').onclick=()=>{saveStats({started:{},solved:[],daily:{}});statsScreen()};$('#rNo').onclick=()=>{$('#rst').innerHTML=''}};
}

/* ---------- inicio ---------- */
function start(){GLANG=null;{const own=store.get(THEME_K,'clasico');if(window.MTHEME&&window.MTHEME!==own)applyTheme(own)}
  S=null;G=null;clearInterval(window.__mt);closeSheet();tutEnd();
  const demo=generate('facil',20261129),st=loadStats(),di=dailyInfo(),done=st.daily[di.key],n=st.solved.length,sv=getSave(),nb=store.get(BOOK_K,[]).length;
  const contHTML=(()=>{if(!sv)return'';const tot=sv.S.place.length,put=sv.S.place.filter(i=>i>=0).length;
    return`<div class="lv cont"><small>${t('home.unfinished')}</small><b>${esc(saveTitle(sv.G))}</b><span>${t('home.placed',put,tot)} · ${clock(sv.S.el)}${sv.S.hints+sv.S.dd?` · ${t('nHints',sv.S.hints+sv.S.dd)}`:''}</span><div class="tools" id="contT"><button class="btn pri" id="bCont">${t('home.continue')}</button><button class="btn" id="bDisc">${t('home.discard')}</button></div></div>`})();
  $('#app').innerHTML=`<header class="hh"><div class="brand"><svg viewBox="0 0 64 64" aria-hidden="true"${window.MTHEME==='pixel'?' class="pxa"':''}><circle cx="26" cy="26" r="17" fill="rgba(200,230,255,.18)" stroke="#e8c766" stroke-width="5"/><circle cx="26" cy="26" r="11" fill="none" stroke="rgba(232,199,102,.4)" stroke-width="1.5"/><path d="M39 39l17 17" stroke="#e8c766" stroke-width="7" stroke-linecap="round"/><path d="M39 39l17 17" stroke="#6b4e16" stroke-width="2.5" stroke-linecap="round"/><path d="M18 20q4-5 10-5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/></svg><div><h1 class="logo">Murdoku<span class="lcur" aria-hidden="true">_</span><svg viewBox="${window.MTHEME==='pixel'?'4 6 62 54':'4 12 52 42'}" aria-hidden="true" class="lcorpse">${corpse(window.MTHEME==='clasico'?'#e8c766':window.MTHEME==='pixel'?'#c0cbdc':'#ece6df')}</svg></h1><p class="tag">${t('home.tag')}</p></div></div>${detChip()}</header><div class="tape" aria-hidden="true">${Array(4).fill(t('home.tape')).join(' · ')}</div>
  <div class="hero"><div><p class="intro">${t('home.intro')}</p>
  ${contHTML}
  ${!n&&!store.get(TUT_K,0)&&!sv?`<button class="hm tuthm" data-tut><b>${TUT_TXT.homeBtn}</b><span>${TUT_TXT.homeSub}</span></button>`:''}
  <nav class="hmenu" aria-label="${t('home.menu')}">
    <button class="hm big daily-hm" data-go="daily"><b>${t('lv.diario')}${done?` <i class="ok">${t('home.solved')}</i>`:''}</b><span class="teaser">${t('home.today',esc(di.teaser)+(di.mech?' · '+esc(di.mech):''))}</span><span>${esc(t('home.dailySub',di.label))}</span></button>
    <button class="hm" data-go="new"><b>${t('home.new')}</b><span>${t('home.newSub')}</span></button>
    <div class="hm2"><button class="hm" data-go="comunidad"><b>${t('home.com')}</b><span>${t('home.comSub')}</span></button><button class="hm" data-go="creador"><b>${t('home.cre')}</b><span>${t('home.creSub')}</span></button></div>
    <div class="hm2"><button class="hm nbk" data-go="book" aria-label="${t('home.book')}"><i class="nbk-sp" aria-hidden="true"></i><span class="nbk-lb"><small>${t('home.bookOf')}</small><b>${t('home.bookDet')}</b><span>${nb?t('nCases',nb):t('home.empty')}</span></span><i class="nbk-el" aria-hidden="true"></i></button><button class="hm hopt" data-go="opts"><b><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10.3 2h3.4l.5 2.6 1.6.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.6 2.6.5v3.4l-2.6.5-.7 1.6 1.5 2.2-2.4 2.4-2.2-1.5-1.6.7-.5 2.6h-3.4l-.5-2.6-1.6-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.6L2 13.7v-3.4l2.6-.5.7-1.6-1.5-2.2 2.4-2.4 2.2 1.5 1.6-.7zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/></svg>${t('home.opts')}</b><span>${t('home.optsSub')}</span></button></div>
  </nav></div>
  <div><div class="board frame">${boardSVG(demo,demo.pos,{big:true})}</div><p class="democap">${t('home.democap')}</p></div></div>`;
  bindDetChip();
  if(!detName())rkEnv().then(env=>{const b=$('#bName');if(env.name&&b&&!detName()&&b.isConnected){b.textContent=env.name;b.title=WHY.claudeName}});
  homeExtras();
  const bc=$('#bCont');if(bc){bc.onclick=resume;$('#bDisc').onclick=()=>confirmBox(t('home.discardQ'),t('home.discardT'),t('home.discard'),t('cancel'),()=>{clearSave();start()})}
}
/* ---------- ventanas del menú de inicio ---------- */
// mecánicas opcionales: [clave, nombre, descripción] en el idioma actual (mech.<k> y mechD.<k> en textos.js)
const MECHS=()=>['weapon','liar','reloj','wit','ev','alibi','hora'].map(k=>[k,t('mech.'+k),t('mechD.'+k)]);
const tgH=(k,l,d,lock,set)=>{const M=set?modsN():mods(),on=lock||M[k];return`<button class="tg${on?' on':''}${lock?' lock':''}" data-mod="${k}"${set?' data-set="n"':''} aria-pressed="${!!on}"${lock?' disabled':''}><b>${l}</b><span>${d}</span></button>`};
let sheetStack=[];
function sheet(title,body,back){$('#mbox').innerHTML=`<div class="shh">${back?`<button class="btn sm" data-back aria-label="${t('backAria')}">${t('back')}</button>`:''}<h2>${title}</h2><button class="btn sm x" data-close aria-label="${t('closeAria')}">✕</button></div>${body}`;$('#modal').classList.add('open','sheet');$('#mbox').scrollTop=0}
function closeSheet(){if(sheetStack.length)atSheet=sheetStack.slice();const m=$('#modal');if(m&&m.classList.contains('sheet')){m.classList.remove('open','sheet')}sheetStack=[]}
function go(view,arg,push=true){if(push)sheetStack.push([view,arg]);const back=sheetStack.length>1;
  if(view==='new')sheet(t('home.new'),`<h3 class="sec">${TUT_TXT.menuSec}</h3><div class="menu"><button class="hm" data-tut><b>${TUT_TXT.menuBtn}</b><span>${TUT_TXT.menuSub}</span></button></div><h3 class="sec">${t('new.normal')}</h3><div class="menu">${['facil','medio','dificil'].map(k=>{const c=CFG[k];return`<button class="hm" data-go="lv" data-arg="${k}"><b>${cfgLabel(k)} ›</b><span>${t('lv.info',c.N,c.K,c.given)}</span></button>`}).join('')}
    ${tgH('relax',t('relax'),t('relaxD'))}</div>
    <h3 class="sec">${t('new.stories')}</h3><div class="menu"><button class="hm" data-chap><b>${t('lv.capitulos')}</b><span>${t('new.chapSub')}</span></button>
    <button class="hm" data-go="code"><b>${t('new.code')} ›</b><span>${t('new.codeSub')}</span></button>
    <button class="hm" data-go="comunidad"><b>${t('lv.comunidad')} ›</b><span>${t('new.comSub')}</span></button>
    <button class="hm" data-go="creador"><b>${t('home.cre')} ›</b><span>${t('new.creSub')}</span></button>
    <button class="hm" data-go="special"><b>${t('new.special')} ›</b><span>${t('new.specialSub')}</span></button></div>`,back);
  else if(view==='special')sheet(t('new.special'),`<p>${t('sp.pick')}</p><div class="menu">${AUTHORS.map(([a,ks])=>`<button class="hm" data-go="author" data-arg="${esc(a)}"><b>${esc(a)} ›</b><span>${ks.map(k=>esc(scTitle(k))).join(' · ')}</span></button>`).join('')}
    <button class="hm az" data-go="scen" data-arg="azar"><b>${t('sp.rand')} ›</b><span>${t('sp.randSub',AUTHORS.reduce((a,x)=>a+x[1].length,0))}</span></button></div>`,back);
  else if(view==='author'){const ks=(AUTHORS.find(x=>x[0]===arg)||[,[]])[1];sheet(esc(arg),`<div class="menu">${ks.map(k=>`<button class="hm${SCEN[k].reloj?' rl':''}" data-go="scen" data-arg="${k}"><b>${esc(scTitle(k))} ›</b><span>${SCEN[k].reloj?t('sp.relojMust'):''}${esc(cap(scShort(k)))}</span></button>`).join('')}</div>`,back)}
  else if(view==='scen'){const sc=arg==='azar'?null:SCEN[arg];
    sheet(sc?esc(scTitle(arg)):t('sp.rand'),`${sc?`<p class="note">${esc(sc.author||'')}</p>`:`<p class="note">${t('sp.randNote')}</p>`}<h3 class="sec">${t('mechs')}</h3><div class="menu">${MECHS().map(([k,l,d])=>tgH(k,l,d,k==='reloj'&&sc&&sc.reloj)).join('')}${tgH('relax',t('relax'),t('relaxD3'))}</div>
    <div class="tools"><button class="btn pri big" data-start="${arg}">${t('startBtn')}</button></div>`,back)}
  else if(view==='code')sheet(t('code.title'),`<p>${t('code.help')}</p>
    <input id="codeIn" class="codein" placeholder="HOM-ME-1947-00014" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="24"><p class="cerr" id="codeErr" role="alert"></p>
    <div class="tools"><button class="btn pri big" data-code>${t('code.open')}</button></div>`,back);
  else if(view==='lv'){const c=CFG[arg],M=modsN();
    sheet(cfgLabel(arg),`<p class="note">${t('lv.info',c.N,c.K,c.given)}</p><h3 class="sec">${t('mechs')} <small>${t('mechsOpt')}</small></h3><div class="menu">${MECHS().filter(([k])=>LV_MECH[arg].includes(k)).map(([k,l,d])=>tgH(k,l,d,false,'n')).join('')}${tgH('relax',t('relax'),t('relaxD2'))}</div>
    <div class="tools"><button class="btn pri big" data-lv="${arg}">${t('startBtn')}</button></div>`,back)}
  else if(view==='daily'){const st=loadStats(),di=dailyInfo(),done=st.daily[di.key];
    sheet(t('lv.diario'),`<div class="lv daily"><small>${t('daily.same')}</small><b>${di.label}</b><span>${esc(di.what)}</span>${done?`<p class="done">${t('daily.done',clock(done.t),done.h)}</p>`:''}<div class="tools"><button class="btn pri" data-daily>${done?t('daily.again'):t('daily.play')}</button><button class="btn" data-rank>${t('rk.title')}</button></div>${(n=>n?`<button class="btn dpend" data-dpend>${t('daily.pend',n)}</button>`:'')(dailyPend().length)}<p class="note">${t('daily.note')}</p></div>`,back)}
  else if(view==='opts'){const st=loadStats(),n=st.solved.length,lg=LANGS.find(x=>x[0]===langNow())||LANGS[0];
    sheet(t('opts.title'),`<div class="menu">
    <button class="hm" data-go="style"><b>${t('opts.style')} ›</b><span>${esc(themeName((THEMES_UI.find(x=>x[0]===store.get(THEME_K,'clasico'))||THEMES_UI[0])[0]))}</span></button>
    <button class="hm" data-go="rules"><b>${t('opts.rules')} ›</b><span>${t('opts.rulesSub')}</span></button>
    <button class="hm" data-go="stats"><b>${t('opts.stats')} ›</b><span>${n?t('opts.statsN',n):t('opts.stats0')}</span></button>
    <button class="hm" data-go="lang"><b>${t('opts.lang')} ›</b><span>${lg[1]}</span></button>
    <button class="hm rpb" data-go="report"><b>${REP_TXT.optBtn} ›</b><span>${REP_TXT.optSub}</span></button></div>`,back)}
  else if(view==='report')repSheet(back);
  else if(view==='lang')sheet(t('lang.title'),`<div class="menu">${LANGS.map(([k,n,ok])=>{const on=langNow()===k,P=I18N.ui[k]||{};return`<button class="hm lg${on?' on':''}" data-lang="${k}" lang="${k}" aria-pressed="${on}"><b>${n}${on?' ✓':''}</b><span>${P['lang.self']}${ok?'':`<small class="lgwip">${P['lang.wip']}</small>`}</span></button>`}).join('')}</div><p class="note">${t('lang.note')}</p>`,back);
  else if(view==='style')sheet(t('style.title'),`<div class="stg">${THEMES_UI.map(([k,,,c])=>`<button data-theme="${k}" class="${window.MTHEME===k?'on':''}" aria-pressed="${window.MTHEME===k}"><span class="sw">${c.map(x=>`<i style="background:${x}"></i>`).join('')}</span><b>${themeName(k)}</b><span>${t('themeD.'+k)}</span></button>`).join('')}</div>`,back);
  else if(view==='rules')sheet(t('rules.title'),`<div class="tools"><button class="btn pri" data-tut>${TUT_TXT.rulesBtn}</button></div><div class="story">${rulesHTML()}<p>${t('rules.mechNote')}</p></div>
    <h3 class="sec">${t('rules.controls')}</h3><div class="story"><ul>
    ${t('rules.controlsList')}</ul></div>
    <h3 class="sec">${t('rules.cases')}</h3><div class="story"><ul>
    ${t('rules.casesList',!!cloudFavs)}</ul></div>`,back);
  else if(view==='stats'){closeSheet();statsScreen()}
  else if(view==='creador'){closeSheet();creadorHome()}
  else if(view==='comunidad'){closeSheet();comHome()}
  else if(view==='book'){closeSheet();notebookScreen()}}
$('#app').addEventListener('click',e=>{if(e.target.closest('[data-tut]')){tutStart();return}const g=e.target.closest('[data-go]');if(g&&g.closest('.hmenu')){sheetStack=[];go(g.dataset.go,g.dataset.arg)}});
$('#mbox').addEventListener('click',e=>{
  if(!$('#modal').classList.contains('sheet'))return;
  if(e.target.closest('[data-close]')){closeSheet();return}
  if(e.target.closest('[data-back]')){sheetStack.pop();const[v,a]=sheetStack[sheetStack.length-1];go(v,a,false);return}
  const g=e.target.closest('[data-go]');if(g){go(g.dataset.go,g.dataset.arg);return}
  const tg=e.target.closest('[data-mod]');if(tg&&!tg.disabled){const ns=tg.dataset.set==='n',M=ns?modsN():mods();M[tg.dataset.mod]=!M[tg.dataset.mod];store.set(ns?MODS_N:MODS_K,M);tg.classList.toggle('on',M[tg.dataset.mod]);tg.setAttribute('aria-pressed',M[tg.dataset.mod]);return}
  const th=e.target.closest('[data-theme]');if(th){const stk=sheetStack.slice();applyTheme(th.dataset.theme);start();sheetStack=stk.length?stk:[['style']];go('style',undefined,false);return}
  const lg=e.target.closest('[data-lang]');if(lg&&!lg.disabled){const stk=sheetStack.slice(0,-1);langSet(lg.dataset.lang);start();sheetStack=stk.length?stk:[['opts']];const[v,a]=sheetStack[sheetStack.length-1];go(v,a,false);return}
  const M=mods(),lv=e.target.closest('[data-lv]');if(lv){const k=lv.dataset.lv,MN=modsN(),o={relax:M.relax};LV_MECH[k].forEach(m=>{if(MN[m])o[m]=true});closeSheet();guardNew(()=>newGame(k,undefined,o));return}
  if(e.target.closest('[data-code]')){if(/^\s*com/i.test($('#codeIn').value)){const v=comNorm($('#codeIn').value);if(!COM_RE.test(v)){$('#codeErr').textContent=t('code.comErr');return}closeSheet();comOpen(v);return}const r=parseCode($('#codeIn').value);if(r.err){$('#codeErr').textContent=r.err;return}
    closeSheet();guardNew(()=>{applyTheme(r.theme,false);newGame(r.diff,r.sc,{...r.opts,seed:r.seed,code:r.code,relax:M.relax})});return}
  if(e.target.closest('[data-tut]')){closeSheet();tutStart();return}
  if(e.target.closest('[data-chap]')){closeSheet();guardNew(()=>newGame('medio','blackwood',{chap:true,relax:M.relax}));return}
  const s=e.target.closest('[data-start]');if(s){closeSheet();guardNew(()=>newGame('agatha',s.dataset.start,{weapon:M.weapon,liar:M.liar,reloj:M.reloj,relax:M.relax,wit:M.wit,ev:M.ev,alibi:M.alibi,hora:M.hora}));return}
  if(e.target.closest('[data-daily]')){closeSheet();playDaily();return}
  if(e.target.closest('[data-dpend]')){closeSheet();nbF='pend';notebookScreen();return}
  if(e.target.closest('[data-rank]')){closeSheet();rankingScreen('day');return}});
$('#mbox').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='codeIn'){e.preventDefault();const b=$('#mbox [data-code]');if(b)b.click()}});
$('#modal').addEventListener('click',e=>{if(e.target.id!=='modal')return;const m=$('#modal');if(m.classList.contains('sheet')){closeSheet();return}
  if(S&&S.done&&$('#mbox #mAgain, #mbox #mNext')){m.classList.remove('open');let b=$('#bWin');if(!b){b=document.createElement('button');b.id='bWin';b.className='btn pri bwin';b.textContent=t('seeEnding');const st=$('#status');if(st)st.before(b);else $('#app').append(b);b.onclick=()=>{$('#modal').classList.add('open');b.remove()}}}});

/* ---------- generación en segundo plano ---------- */
let wState=0;
function getWorker(){
  if(wState<0)return Promise.resolve(null);if(wState>0)return Promise.resolve(worker);
  return new Promise(res=>{try{const src=document.getElementById('eng').textContent+`;onmessage=e=>{if(e.data==='ping'){postMessage('pong');return}const G=generate(...e.data);G.clues.concat(G.reserve).forEach(c=>delete c._ok);delete G.free;postMessage(G)}`;
      worker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
      const t=setTimeout(()=>{wState=-1;res(null)},1500);
      worker.onmessage=e=>{if(e.data==='pong'){clearTimeout(t);wState=1;res(worker)}};worker.onerror=()=>{clearTimeout(t);wState=-1;res(null)};worker.postMessage('ping')}
    catch(err){wState=-1;res(null)}});
}
async function genAsync(args){
  const w=await getWorker();
  if(!w)return new Promise(res=>setTimeout(()=>res(generate(...args)),40));
  return new Promise(res=>{w.onmessage=e=>res(e.data);w.onerror=()=>{wState=-1;res(generate(...args))};w.postMessage(args)});
}
/* ---------- código de expediente: MECÁNICAS-NIVEL-AÑO-SEMILLA ---------- */
const MECH_CODE=[['weapon','A'],['liar','M'],['reloj','R'],['wit','T'],['ev','P'],['alibi','C'],['hora','H']];
const LV_CODE={bosque:'BO',aldea:'AL',ciudad:'CI',puerto:'PU',cementerio:'CE',feria:'FE',facil:'FA',medio:'ME',dificil:'DI',tren:'OE',barco:'NI',mansion:'RA',avion:'NU',isla:'MS',vicaria:'VI',bridge:'CM',ninguno:'NQ',baskerville:'SB',pelirrojos:'LP',cuarto:'CA',morgue:'RM',opera:'FO',rosa:'NR',abadia:'AC'};
const CODE_YEARS={grabado:[1750,1799],gotico:[1800,1849],western:[1850,1886],acuarela:[2000,2039],plano:[2040,2076],clasico:[1887,1939],noir:[1940,1959],cozy:[1960,1979],retro:[1980,1989],pixel:[1990,1999],cyber:[2077,2099]};
function caseCode(g,th){if(!g||g.chapter)return'';const lv=g.scen?LV_CODE[g.scen]:LV_CODE[g.diff];if(!lv)return'';
  const m=MECH_CODE.filter(([k])=>g.opts&&g.opts[k]).map(x=>x[1]).join('')||'HOM',[a,b]=CODE_YEARS[th]||CODE_YEARS.clasico;
  return`${m}-${lv}${g.opts&&g.opts.v>=2?g.opts.v:''}${g.opts&&g.opts.dani?'D':''}${g.opts&&g.opts.lucia?'L':''}${g.opts&&g.opts.amor?'A':''}-${a+(g.seed*7)%(b-a+1)}-${String(g.seed).padStart(5,'0')}`}
function parseCode(str){if(/^\s*daniel\s*$/i.test(String(str||'')))str=EE_CODE;else if(/^\s*luc[ií]a\s*$/i.test(String(str||'')))str=EE_CODE_L;const p=String(str||'').toUpperCase().replace(/\s+/g,'').replace(/[–—_.\/]/g,'-').split('-').filter(Boolean);
  if(p.length!==4)return{err:t('code.e4')};
  const[m,lv0,ys,ss]=p,vm=lv0.match(/^([A-Z]{2})([23]?)(D?)(L?)(A?)$/),vv=vm&&vm[2]?+vm[2]:1,dani=!!(vm&&vm[3]),lucia=!!(vm&&vm[4]),amor=!!(vm&&vm[5]),lv=vm?vm[1]:lv0,key=Object.keys(LV_CODE).find(k=>LV_CODE[k]===lv);if(!key)return{err:t('code.eLv',lv)};
  const opts={};if(m!=='HOM'){for(const ch of m){const x=MECH_CODE.find(y=>y[1]===ch);if(!x||opts[x[0]])return{err:t('code.eMech',m)};opts[x[0]]=true}}
  const normal=!!CFG[key];if(normal){const bad=Object.keys(opts).find(k=>!LV_MECH[key].includes(k));if(bad)return{err:t('code.eNoMech',MECH_CODE.find(y=>y[0]===bad)[1])}}
  else if(SCEN[key].reloj)opts.reloj=true;
  const out=!normal&&SCEN[key].out;
  const y=+ys,th=Object.keys(CODE_YEARS).find(t=>y>=CODE_YEARS[t][0]&&y<=CODE_YEARS[t][1]);if(!/^\d{4}$/.test(ys)||!th)return{err:t('code.eYear',ys)};
  const seed=+ss;if(!/^\d{1,5}$/.test(ss)||seed<1)return{err:t('code.eSeed')};
  return{diff:normal?key:out?'diario':'agatha',sc:normal?undefined:key,opts:{...opts,...(vv>=2?{v:vv}:{}),...(dani?{dani:true}:{}),...(lucia?{lucia:true}:{}),...(amor?{amor:true}:{})},seed,theme:th,code:`${m}-${lv0}-${ys}-${String(seed).padStart(5,'0')}`}}
async function newGame(diff,sc,opts={},daily=null){
  if(sc==='azar'){const ks=Object.keys(SCEN).filter(k=>!SCEN[k].out);sc=ks[Math.floor(Math.random()*ks.length)]}
  
  $('#app').innerHTML=`<p class="loading">${t('loading',sc?scTitle(sc):'')}</p>`;
  const seed=daily?daily.seed:opts.seed||1+Math.floor(Math.random()*99999);if(!daily&&!opts.seed&&!opts.layout&&!opts.chap&&!opts.chapter)opts={...opts,v:genV()};
  G=await genAsync([diff,seed,sc||undefined,{weapon:!!opts.weapon,liar:!!opts.liar,wit:!!opts.wit,ev:!!opts.ev,alibi:!!opts.alibi,hora:!!opts.hora,...(opts.v>=2?{v:opts.v}:{}),...(opts.dani?{dani:true}:{}),...(opts.lucia?{lucia:true}:{}),...(opts.layout?{layout:opts.layout,people:opts.people,victim:opts.victim,doors:opts.doors,obj:opts.obj}:{}),...(opts.chap?{extras:4}:{})}]);G.daily=daily;eeTint(G.people);
  {const rel=!!(opts.reloj||(sc&&SCEN[sc]&&SCEN[sc].reloj));G.opts={...G.opts,reloj:rel,relax:!rel&&!daily&&!!opts.relax,...(opts.amor?{amor:true}:{})};delete G.opts.layout;delete G.opts.people;if(rel)setupReloj()}
  if(opts.chap||opts.chapter){G.chapter={...(opts.chapter||{k:1,n:3,ts:[],hs:[],nights:[],culprits:[],reserve:G.extras||[],newcomers:[]}),layout:{mask:G.mask,room:G.room,rooms:G.rooms,ov:G.ov},doors:G.doors};
    delete G.opts.obj;delete G.opts.extras;delete G.extras;const ex=[2,1,0][G.chapter.k-1]||0;if(ex&&G.reserve)G.clues.push(...G.reserve.splice(0,ex))}
  {const own=store.get(THEME_K,'clasico');G.theme=window.MTHEME;G.forceTheme=window.MTHEME!==own?window.MTHEME:null;G.code=opts.code||caseCode(G,G.theme)}
  bookOpen();
  const n=G.N+(G.weapon?1:0);
  S={place:Array(n).fill(-1),marks:new Set(),notes:new Map(),struck:new Set(),hist:[],cell:-1,hints:0,dd:0,wrong:0,t0:Date.now(),done:false,flag:-1,dead:[],paused:true};
  if(CFG[diff].given)S.place[0]=G.pos[0];
  if(!G.chapter||G.chapter.k===1){const st=loadStats(),k=lvKey(G);st.started[k]=(st.started[k]||0)+1;saveStats(st)}
  layout();clearInterval(window.__mt);window.__mt=setInterval(tick,1000);
}

/* ---------- contrarreloj: el asesino vuelve a matar ---------- */
const KILL_PEN=k=>10+5*k; // la 1.ª muerte resta 10, la 2.ª 15, la 3.ª 20…
const relojPts=()=>Math.max(0,100-(S.dead||[]).reduce((a,_,k)=>a+KILL_PEN(k),0));
function setupReloj(){
  let inn=range(G.N).filter(p=>p>0&&p!==G.murderer);let a=G.seed>>>0;const r=()=>{a=(a*1103515245+12345)>>>0;return a/4294967296};
  for(let i=inn.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[inn[i],inn[j]]=[inn[j],inn[i]]}
  const sp=c=>c.t==='wit'||c.t==='ev'||c.t==='was'||c.alibi||c.t==='given';
  const base=G.clues.filter(c=>!c.lie),setFor=D=>base.filter(c=>sp(c)||!D.includes(c.p)).concat(D.map(p=>({t:'given',p,cell:G.pos[p]})));
  const ord=[],kd=[];let pool=inn.slice();
  while(pool.length){if(pool.length===1){ord.push(pool[0]);break}
    const D=ord.filter(p=>!kd.includes(p));let ok=-1;
    for(let j=0;j<pool.length;j++){try{if(unique(G,setFor(D.concat([pool[j]])),30000)){ok=j;break}}catch(e){}}
    if(ok<0){ok=0;kd.push(pool[0])}ord.push(pool[ok]);pool.splice(ok,1)}
  inn=ord;G.kd=kd;
  const SCx=G.scen&&SCEN[G.scen];G.kill=inn;G.kiv=SCx&&SCx.kiv||Math.round(10*G.N+30);G.night=SCx&&SCx.night||0}
function applyDead(){(S.dead||[]).forEach(p=>{const c=G.pos[p];S.place.forEach((x,q)=>{if(x===c&&q!==p)S.place[q]=-1});S.place[p]=c;S.marks.delete(c);S.notes.delete(c)})}
function killNext(){
  const p=G.kill[S.dead.length],k=S.dead.length;S.dead.push(p);
  if(S.cell===G.pos[p])closePop();applyDead();
  const pp=G.people[p],R=G.room[G.pos[p]];
  draw();
  if(S.dead.length>=G.kill.length){lostReloj();return}
  say(tc('rj.dead',pnT(pp.name),pp.g,roomTxt(R),KILL_PEN(k)),true);
  const c=$('#crono');if(c){c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')}}
function cronoHTML(s){const kiv=G.kiv,left=kiv-(s%kiv),alive=G.kill.length-S.dead.length+1,nt=G.night&&left<=G.night;
  return`<div class="cr1"><span class="crt">${nt?t('rj.night'):G.night?t('rj.dusk'):t('rj.next')} <b>${clock(nt||!G.night?left:left-G.night)}</b></span><span class="crp">${t('rj.pts',relojPts())}</span></div>
  <div class="crbar"><i style="width:${Math.round((1-left/kiv)*100)}%"></i></div>
  <div class="cr2">${t('rj.alive',alive,G.kill.length+1,S.dead.length)}</div>`}
function relojTick(s){if(!G.opts.reloj||S.done)return;
  const due=Math.min(G.kill.length,Math.floor(s/G.kiv)),before=S.dead.length;while(!S.done&&S.dead.length<due)killNext();
  if(G.night){const bz=$('.bz'),nt=(G.kiv-(s%G.kiv))<=G.night;if(bz){bz.classList.toggle('night',nt&&!S.done);if(S.dead.length>before){bz.classList.remove('dawn');void bz.offsetWidth;bz.classList.add('dawn')}}const c=$('#crono');if(c)c.classList.toggle('nt',nt)}
  const c=$('#crono');if(c&&!S.done)c.innerHTML=cronoHTML(s)}
function lostReloj(){
  S.done=true;clearSave();clearInterval(window.__mt);
  // la prueba del creador no cuenta en el cuaderno ni en las estadísticas
  if(!G.test){bookMark('lost');const st=loadStats(),k=lvKey(G);st.lost=st.lost||{};st.lost[k]=(st.lost[k]||0)+1;saveStats(st);
  try{onSolved({nivel:k,codigo:G.code||'',dificultad:G.diff,escenario:G.scen||'',semilla:G.seed,t:playSecs(),resultado:'perdido',muertes:S.dead.length,mecanicas:Object.keys(G.opts||{}).filter(x=>G.opts[x]).join(',')})}catch(e){}}
  const m=G.murderer;
  $('#mbox').innerHTML=`<h2>${t('rj.fled')}</h2><div style="width:130px;margin:12px auto">${polaroid(G.people[m],1)}</div><p>${tc('rj.fledT',esc(pnT(G.people[m].name)),esc(vicT(G.victim)),esc(roomTxt(G.room[G.pos[0]])))}</p>
  <div class="tools"><button class="btn pri" id="mAgain">${G.test||G.com?t('rj.again'):t('rj.other')}</button><button class="btn" id="mMenu">${G.test?t('rj.editor'):G.com?t('rj.com'):t('win.home')}</button></div>`;
  $('#modal').classList.add('open');
  $('#mAgain').onclick=()=>{$('#modal').classList.remove('open');if(G.test)edPlay();else if(G.com)comOpen0(G.com);else newGame(G.diff,G.scen,G.opts)};
  $('#mMenu').onclick=()=>{$('#modal').classList.remove('open');if(G.test)edBack();else if(G.com)comHome();else start()}}
function startPlay(){if(!S||!S.paused)return;S.paused=false;S.t0=Date.now();const pb=$('#playbox');if(pb)pb.remove();say('');draw();tick();clearInterval(window.__mt);window.__mt=setInterval(tick,1000)}
function tick(){if(!S||S.done||S.paused||S.hid)return;const s=playSecs(),e=$('#time');if(e&&!G.opts.relax)e.textContent=clock(s);relojTick(s);if(!S.done&&s%5===0)saveGame()}
const isFixed=p=>(p===0&&CFG[G.diff].given)||!!(S&&S.dead&&S.dead.includes(p));
function outStory(dead){if(nrP())return outStoryTr(dead);const sc=SCEN[G.scen],h=k=>(Math.imul(G.seed+k*7919,2654435761)>>>0)%1e6,ppl=G.people.slice(1).map(p=>p.job?`${p.low}, ${p.job}`:p.low);
  const list=ppl.slice(0,-1).join('; ')+' '+yE(ppl[ppl.length-1])+' '+ppl[ppl.length-1];
  const I=amorOn(G)?AMOR.intro:sc.intro,C=amorOn(G)?AMOR.close:sc.close;
  return`${I[h(1)%I.length]} encontraron ${dead}. ${C[h(2)%C.length]}. ${cap(sc.en)} estaban ${list}. Sitúa a cada cual en el mapa y descubre quién ${G.vg==='f'?'la':'lo'} mató.`}
function outStoryTr(dead){const P=nrP(),h=k=>(Math.imul(G.seed+k*7919,2654435761)>>>0)%1e6,ppl=G.people.slice(1).map(p=>p.job?P.job(pnT(p.low),jobT(p.job)):pnT(p.low));
  const list=ppl.slice(0,-1).join('; ')+P.and(ppl[ppl.length-1])+ppl[ppl.length-1];
  const I=amorOn(G)?P.AMOR.intro:P.intro[G.scen],C=amorOn(G)?P.AMOR.close:P.close[G.scen];
  return P.outStory(I[h(1)%I.length],dead,C[h(2)%C.length],P.en[G.scen],list,G.vg)}
function listNames(){const P=nrP();if(P){const n=G.people.slice(1).map(p=>pnT(p.low));return n.slice(0,-1).join(', ')+P.and(n[n.length-1])+n[n.length-1]}const n=G.people.slice(1).map(p=>p.low);return n.slice(0,-1).join(', ')+' '+yE(n[n.length-1])+' '+n[n.length-1]}
function layout(){GLANG=G&&G.lang||null;
  
  const cfg=CFG[G.diff],present=[...new Set(G.obj.filter(o=>o&&o!=='testigo'))],sc=G.scen?SCEN[G.scen]:null;
  const leg=f=>present.filter(f).map(o=>`<span><svg viewBox="0 0 60 60">${OB[o][4]}</svg>${esc(obNm(o))}</span>`).join('');
  const NP=nrP(),dead=NP?NP.dead(vicT(G.victim),G.vg):(G.vg==='f'?'muerta ':'muerto ')+(/^(el|la) /.test(G.victim)?G.victim.replace(/^el /,'al ').replace(/^la /,'a la '):'a '+G.victim);
  const CH=G.chapter,ord=['Primera','Segunda','Tercera','Cuarta'];
  const story=NP?(CH&&CH.k>1?NP.chapN(CH.k,pnT(CH.prev),CH.prevG,pnT(CH.newcomer),CH.newG,dead,listNames()):CH?NP.chap1(dead,listNames()):sc&&sc.custom?sc.story(dead,listNames()):sc&&sc.out?outStory(dead):sc?(NP.story[G.scen]||sc.story)(dead,listNames()):NP.genStory(dead,listNames(),G.vg))
    :CH&&CH.k>1?`${ord[CH.k-1]} noche. ${CH.k===2?'La tormenta no amaina y el puente sigue cortado.':'Es la última noche antes de que baje el río; mañana llegará la policía.'} Al amanecer, la puerta del cuarto donde habían encerrado ${esContr('a '+CH.prev+' ').trim()} estaba entornada. Han encontrado ${dead}. Alguien temía lo que ${CH.prevG==='f'?'ella':'él'} pudiera contar. Por la tarde había llegado ${CH.newcomer}, empapad${CH.newG==='f'?'a':'o'} y sin saber nada. En la casa estaban ${listNames()}.`
    :CH?`Una tormenta ha cortado el único puente de Blackwood Hall y nadie podrá entrar ni salir en tres días. Esta noche, en plena cena, han encontrado ${dead}. En la casa estaban ${listNames()}. Algo te dice que no será el último crimen.`
    :sc&&sc.custom?sc.story(dead,listNames()):sc&&sc.out?outStory(dead):sc?sc.story(dead,listNames()):`Han encontrado ${dead}. En la casa estaban ${listNames()}. Sitúa a cada uno en el plano a partir de las declaraciones y descubre quién ${G.vg==='f'?'la':'lo'} mató.`;
  const badges=[G.daily?t('lv.diario'):'',G.weapon?t('badge.weapon',wpnT(G.weapon.name)):'',G.opts.liar?t('badge.liar'):'',G.opts.reloj?t('mech.reloj'):'',G.witness?t('mech.wit'):'',G.evidence?t('mech.ev'):'',G.opts.alibi?t('mech.alibi'):'',G.opts.hora?t('mech.hora'):'',G.chapter?t('badge.chap',G.chapter.k,G.chapter.n):'',G.opts.relax&&!G.tut?t('relax'):'',G.tut?TUT_TXT.badge:''].filter(Boolean);
  const num=G.code?`<button class="ccode" id="bCode" title="${t('g.copyCode')}">${t('g.exp')} ${G.code}</button>`:'';
  $('#app').innerHTML=`<div class="top"><div><h1>${G.chapter?t('g.night',G.chapter.k,G.chapter.n):G.daily&&sc?t('lv.diario')+': '+scShort(G.scen):sc?scTitle(G.scen):G.daily?t('lv.diario'):caseLv(G.diff)}</h1><div class="case">${G.chapter?scTitle(G.scen):sc&&sc.author?sc.author+(num?' · ':''):''}${G.chapter?'':G.daily?G.daily.label+' · '+num:num}${G.opts.relax?' · '+t('g.noClock'):' · <span id="time">0:00</span>'}</div></div><button class="btn" id="bNew">${t('g.exit')}</button></div>
  <div class="story">${CH&&CH.k>1?recapHTML():''}<p>${esc(story)}</p>${CH&&CH.k>1?`<p>${t('g.blood')}</p>`:''}${G.weapon?`<p>${t('g.weaponMissing',esc(wpnT(G.weapon.name)))}</p>`:''}${G.opts.liar?`<p>${t('g.liarNote')}</p>`:''}${G.witness?`<p>${t('g.witNote',esc(cap(witT(G.witness.name))),cellTxt(G.witness.cell))}</p>`:''}${G.opts.hora?`<p>${t('g.horaNote')}</p>`:''}${G.evidence?`<p>${t('g.evNote')}</p>`:''}${G.opts.reloj&&G.night?`<p>${t('g.nightNote')}</p>`:''}${G.opts.reloj&&!G.night?`<p>${t('g.relojNote',fmt(G.kiv))}</p>`:''}${badges.length?`<div class="badges">${badges.map(b=>`<span>${esc(b)}</span>`).join('')}</div>`:''}</div>
  ${S.paused?`<div class="playbox" id="playbox"><button class="btn pri play" id="bPlay">${t('g.play')}</button><p>${t('g.playNote')}</p></div>`:''}
  ${G.opts.reloj?'<div class="crono" id="crono" role="status" aria-live="polite"></div>':''}
  <div class="game"><div><button class="vclean" id="bClean" aria-pressed="false" title="${t('g.cleanT')}">${t('g.hide')}</button><div class="bz"><div class="board" id="board"></div><button class="zr" id="zr" hidden>${t('g.whole')}</button></div>
  <p class="tipb">${t('g.tip')}${G.N>8?`<span class="pinch">${t('g.pinch')}</span>`:''}</p>
  <div class="tools"><button class="btn" id="bReset" title="${t('g.resetT')}">${t('g.reset')}</button><button class="btn" id="bUndo">${t('g.undo')}</button><button class="btn" id="bHint">${t('g.hint')}</button><button class="btn pri" id="bCheck">${t('g.check')}</button></div>
  <div class="status" id="status" role="status"></div>
  <details class="rules leg"><summary>${t('g.legend')}</summary><div class="legend"><b>${t('g.walk')}</b>${leg(o=>OB[o][3])}</div><div class="legend"><b>${t('g.block')}</b>${leg(o=>!OB[o][3])}</div></details></div>
  <div><details class="rules"><summary>${t('g.rules')}</summary>${rulesHTML()}</details><h2>${t('g.people')}</h2><div class="people" id="people"></div></div></div>`;
  {const bc=$('#bCode');if(bc)bc.onclick=()=>{const cd=G.code;const ok=()=>say(t('g.copied',cd));try{navigator.clipboard.writeText(cd).then(ok,()=>say(t('g.codeIs',cd)))}catch(e){say(t('g.codeIs',cd))}}}
  $('#bNew').onclick=()=>{if(G.tut){tutQuit();return}if(G.test){clearInterval(window.__mt);S=null;edBack();return}const com=!!G.com;saveGame();clearInterval(window.__mt);S=null;if(com)comHome();else start();scrollTo(0,0)};
  $('#bClean').onclick=()=>{S.clean=!S.clean;const b=$('#bClean');b.textContent=S.clean?t('g.show'):t('g.hide');b.setAttribute('aria-pressed',S.clean);b.classList.toggle('on',S.clean);draw()};$('#bReset').onclick=resetBoard;$('#bUndo').onclick=undo;$('#bHint').onclick=()=>{if(S.paused){say(t('g.pressPlay'),true);return}hintMenu()};$('#bCheck').onclick=()=>{if(S.paused){say(t('g.pressPlay'),true);return}check()};
  const bp=$('#bPlay');if(bp)bp.onclick=startPlay;
  setupZoom();
  $('#board').onclick=e=>{const b=e.target.closest('[data-i]');if(b)tap(+b.dataset.i)};
  $('#people').onclick=e=>{if(e.target.closest('[data-play]')){startPlay();return}const li=e.target.closest('li[data-ci]');if(li){const c=G.clues[+li.dataset.ci];S.struck.has(c)?S.struck.delete(c):S.struck.add(c);li.classList.toggle('st');return}
};
  draw();
}

/* ---------- zoom con dos dedos y arrastre del plano ---------- */
let zoomBound=null;
function zoomApply(){const b=$('#board');if(!b||!S)return;const z=S.zoom||(S.zoom={s:1,x:0,y:0}),w=b.querySelector('.zw');
  const W=w?w.offsetWidth:0,H=w?w.offsetHeight:0;z.s=Math.min(4,Math.max(1,z.s));z.x=Math.min(0,Math.max(W-W*z.s,z.x));z.y=Math.min(0,Math.max(H-H*z.s,z.y));
  if(w)w.style.transform=z.s>1?`translate(${z.x}px,${z.y}px) scale(${z.s})`:'';b.style.touchAction=z.s>1?'none':'pan-y';const r=$('#zr');if(r)r.hidden=z.s<=1}
function setupZoom(){
  const b=$('#board');if(!b||zoomBound===b)return;zoomBound=b;const pts=new Map();let st=null,moved=false;
  const loc=e=>{const w=b.querySelector('.zw').getBoundingClientRect(),z=S.zoom;return{x:e.clientX-(w.left-z.x),y:e.clientY-(w.top-z.y)}};
  const begin=()=>{const z=S.zoom,a=[...pts.values()];
    if(a.length>=2){const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,mx=(a[0].x+a[1].x)/2,my=(a[0].y+a[1].y)/2;st={pinch:true,d,s:z.s,cx:(mx-z.x)/z.s,cy:(my-z.y)/z.s}}
    else if(a.length===1)st={pinch:false,px:a[0].x,py:a[0].y,x:z.x,y:z.y};else st=null};
  b.addEventListener('pointerdown',e=>{if(!S||S.done)return;pts.set(e.pointerId,loc(e));moved=false;begin()});
  b.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!st)return;pts.set(e.pointerId,loc(e));const z=S.zoom,a=[...pts.values()];
    if(st.pinch&&a.length>=2){const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),mx=(a[0].x+a[1].x)/2,my=(a[0].y+a[1].y)/2;
      z.s=Math.min(4,Math.max(1,st.s*d/st.d));z.x=mx-st.cx*z.s;z.y=my-st.cy*z.s;moved=true;zoomApply();e.preventDefault()}
    else if(!st.pinch&&z.s>1){const dx=a[0].x-st.px,dy=a[0].y-st.py;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;if(moved){z.x=st.x+dx;z.y=st.y+dy;zoomApply();e.preventDefault()}}});
  const end=e=>{pts.delete(e.pointerId);begin()};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')end(e)});
  b.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
  // ordenador: Ctrl + rueda
  b.addEventListener('wheel',e=>{if(!e.ctrlKey||!S)return;e.preventDefault();const z=S.zoom,p=loc(e),cx=(p.x-z.x)/z.s,cy=(p.y-z.y)/z.s;z.s=Math.min(4,Math.max(1,z.s*(e.deltaY<0?1.15:1/1.15)));z.x=p.x-cx*z.s;z.y=p.y-cy*z.s;zoomApply()},{passive:false});
  $('#zr').onclick=()=>{S.zoom={s:1,x:0,y:0};zoomApply()};
}
function draw(){
  const N=G.N,bad=new Set(),sl=$('#board').scrollLeft;
  for(let p=0;p<N;p++)for(let q=p+1;q<N;q++){const i=S.place[p],j=S.place[q];if(i>=0&&j>=0&&(Math.floor(i/N)===Math.floor(j/N)||i%N===j%N)){bad.add(p);bad.add(q)}}
  if(S.flag>=0)bad.add(S.flag);
  $('#board').innerHTML='<div class="zc"><div class="zw">'+boardSVG(G,S.place,{hit:true,marks:S.clean?new Set():S.marks,notes:S.clean?new Map():S.notes,bad,sel:S.cell>=0?-2:-1,cell:S.cell,minw:0,dead:S.dead})+'</div></div>';zoomApply();
  const who=p=>{const st=S.place[p]>=0?t('g.at',cellTxt(S.place[p])):t('g.unplaced');return st};
  const items=G.clues.map((c,ci)=>({c,ci}));
  const special=c=>c.t==='wit'||c.t==='ev'||c.t==='was'||c.alibi;
  const li=(cl)=>cl.map(({c,ci})=>`<li data-ci="${ci}" class="${S.struck.has(c)?'st':''}${c.fresh?' fr':''}">${esc(txt(c))}${c.fresh?` <i>${t('g.new')}</i>`:''}</li>`).join('');
  const list=p=>{if(S.paused)return`<li class="none hid">${t('g.hidden')}</li>`;if(p>0&&S.dead&&S.dead.includes(p)&&p<G.people.length&&!(G.kd||[]).includes(p))return`<li class="none hid">${t('g.grave')}</li>`;const cl=items.filter(x=>x.c.p===p&&!special(x.c));return cl.length?cl.map(({c,ci})=>`<li data-ci="${ci}" class="${S.struck.has(c)?'st':''}${c.fresh?' fr':''}">${esc(txt(c))}${c.fresh?` <i>${t('g.new')}</i>`:''}</li>`).join(''):`<li class="none">${t('g.noDirect')}</li>`};
  const facts=items.filter(x=>x.c.p===-1);
  let html=facts.length?`<div class="pc facts"><div class="fx">?</div><div><small>${t('g.facts')}</small><ul>${list(-1)}</ul></div></div>`:'';
  if(S.paused)html=`<button class="btn pri play" data-play>${t('g.playSee')}</button>`+html.replace(/<ul>[\s\S]*?<\/ul>/g,`<ul><li class="none hid">${t('g.hidden2')}</li></ul>`);
  const wl=S.paused?[]:items.filter(x=>x.c.t==='wit'),el=S.paused?[]:items.filter(x=>x.c.t==='ev').sort((a,b)=>a.c.n-b.c.n),al=S.paused?[]:items.filter(x=>x.c.alibi);
  if(G.witness&&wl.length)html+=`<div class="pc wit">${polaroid({name:witT(G.witness.name),tag:t('g.witTag'),color:'#6c7a89',bg:'#c9ccd5',av:G.witness.av},3)}<div><small>${t('g.witFrom',cap(witT(G.witness.name)),cellTxt(G.witness.cell))}</small><ul>${li(wl)}</ul></div></div>`;
  if(el.length)html+=`<div class="pc evc"><div class="fx evx"><svg viewBox="0 0 60 60">${evMarker('?')}</svg></div><div><small>${t('g.evHead')}</small><ul>${li(el)}</ul></div></div>`;
  const hl=S.paused?[]:items.filter(x=>x.c.t==='was');if(hl.length)html+=`<div class="pc hrc"><div class="fx hr">22:00</div><div><small>${t('g.horaHead')}</small><ul>${li(hl)}</ul></div></div>`;
  if(al.length)html+=`<div class="pc alc"><div class="fx">⇄</div><div><small>${t('mech.alibi')}</small><ul>${li(al)}</ul></div></div>`;
  html+=G.people.map((pp,p)=>{const dd=S.dead&&S.dead.includes(p),role=p===0?t('role.victim'):dd?t('role.dead',pp.g):t('role.sus',pp.g);
    return`<div class="pc${dd?' dead':''}" data-p="${p}">${polaroid(pp,p)}<div><small>${role}${pp.job?' · '+esc(jobBare(pp.job)):''} · ${who(p)}</small>${quoteOf(p)}<ul>${list(p)}</ul></div></div>`}).join('');
  if(G.weapon)html+=`<div class="pc" data-p="${N}">${weaponCard(G)}<div><small>${esc(cap(wpnT(G.weapon.name)))} · ${who(N)}</small><ul>${list(N)}</ul></div></div>`;
  $('#people').innerHTML=html;
  saveGame();
}
function say(m,err){const s=$('#status');if(!s)return;s.textContent=m;s.className='status'+(err?' err':'')}
function snap(){S.hist.push({place:S.place.slice(),marks:[...S.marks],notes:[...S.notes].map(([k,v])=>[k,v.slice()]),struck:[...S.struck]});if(S.hist.length>300)S.hist.shift()}
function resetBoard(){if(S.done||S.paused)return;const any=S.place.some((c,p)=>c>=0&&!isFixed(p))||S.marks.size||S.notes.size||S.struck.size;if(!any){say(t('g.clean'));return}
  snap();S.place=S.place.map((c,p)=>isFixed(p)?c:-1);S.marks=new Set();S.notes=new Map();S.struck=new Set();S.flag=-1;applyDead();closePop();say(t('g.cleaned'))}
function undo(){if(S.done)return;const h=S.hist.pop();if(!h){say(t('g.noUndo'));return}S.place=h.place;S.marks=new Set(h.marks);S.notes=new Map(h.notes);if(h.struck)S.struck=new Set(h.struck);S.flag=-1;applyDead();say('');draw()}
/* ---------- menú de casilla ---------- */
function tap(i){
  if(S.done)return;if(S.paused){say(t('g.pressPlay2'),true);return}
  if(!canStand(G.obj[i])){say(t('g.blocked',OB[G.obj[i]][1]),true);return}
  S.cell=i;draw();cellMenu(i);
}
function closePop(){$('#pop').className='pop';$('#pop').innerHTML='';S.cell=-1;draw()}
function showPop(i,html){
  const p=$('#pop');p.innerHTML=`<div class="pbg"></div><div class="pbox" role="dialog" aria-label="${t('g.cellAria',cellTxt(i))}">${html}</div>`;p.className='pop open';
  const box=p.querySelector('.pbox'),hit=document.querySelector(`#board [data-i="${i}"]`);
  if(window.innerWidth>=640&&hit){const r=hit.getBoundingClientRect(),bw=300,bh=box.offsetHeight;
    let x=r.right+8,y=r.top;if(x+bw>window.innerWidth-8)x=r.left-bw-8;if(x<8)x=Math.max(8,r.left);y=Math.max(8,Math.min(y,window.innerHeight-bh-8));
    box.style.left=x+'px';box.style.top=y+'px';p.classList.add('anch')}
  p.querySelector('.pbg').onclick=closePop;
}
const mini=p=>p===G.N?`<span class="mi wp"><svg viewBox="0 0 60 60">${WICON[G.weapon.icon]||WICON.hoja}</svg></span>`:`<span class="mi">${avatarSVG(G.people[p])}</span>`;
const rcCells=i=>{const N=G.N,r=Math.floor(i/N),k=i%N;return G.cells.filter(j=>j!==i&&(Math.floor(j/N)===r||j%N===k)&&canStand(G.obj[j])&&S.place.indexOf(j)<0)};
const rcClues=who=>G.clues.filter(c=>c.p===who&&!c.q&&c.q!==0&&c.t!=='ev'&&(who===0||c.t!=='given')&&!isBin(c));
function cellMenu(i){
  if(S.clean){S.clean=false;const b=$('#bClean');if(b){b.textContent=t('g.hide');b.classList.remove('on');b.setAttribute('aria-pressed','false')}draw()}
  const who=S.place.indexOf(i),notes=S.notes.get(i)||[],R=G.room[i];
  const head=`<div class="ph"><b>${cellTxt(i)}</b><span>${esc(rmShort(G.rooms[R]))}${G.obj[i]?' · '+esc(obNm(G.obj[i])):''}</span><button class="px" aria-label="${t('closeAria')}">✕</button></div>`;
  let opts='';
  if(who>=0&&isFixed(who))opts=`<p class="pinfo">${who===0?t('g.bodyHere'):t('g.diedHere',esc(nm(who)),G.people[who].g)}</p>`;
  const rcAll=who>=0&&rcCells(i).every(j=>S.marks.has(j)),rcAny=who>=0&&rcCells(i).some(j=>S.marks.has(j)),URC=`<button data-a="urc"><span class="ic">↺</span><span><b>${t('g.urc')}</b><small>${t('g.urcSub',Math.floor(i/G.N)+1,'ABCDEFGHIJKL'[i%G.N],who)}</small></span></button>`;
  if(who>=0&&isFixed(who)&&rcAny)opts+=URC;
  if(who>=0&&isFixed(who)&&!rcAll)opts+=`<button data-a="rc"><span class="ic x">✕</span><span><b>${t('g.rc')}</b><small>${t('g.rcSub',Math.floor(i/G.N)+1,'ABCDEFGHIJKL'[i%G.N],who)}</small></span></button>`;
  else{
    if(who>=0)opts+=`<button data-a="rm">${mini(who)}<span><b>${t('g.remove',esc(nm(who)))}</b><small>${t('g.removeSub')}</small></span></button>`;
    if(who>=0&&who<G.N&&rcAny)opts+=URC;
    if(who>=0&&who<G.N&&!rcAll)opts+=`<button data-a="rc"><span class="ic x">✕</span><span><b>${t('g.rc')}</b><small>${t('g.rcSub',Math.floor(i/G.N)+1,'ABCDEFGHIJKL'[i%G.N],who)}</small></span></button>`;
    opts+=`<button data-a="place"><span class="ic">●</span><span><b>${who>=0?t('g.other'):t('g.place')}</b><small>${t('g.pickSus',!!G.weapon)}</small></span></button>`;
    if(who<0){opts+=`<button data-a="note"><span class="ic">✎</span><span><b>${t('g.addNote')}</b><small>${notes.length?t('g.now',notes.map(p=>p===G.N?t('g.weaponShort'):(G.people[p].ini||'†')).join(', ')):t('g.couldBe')}</small></span></button>`;
      opts+=`<button data-a="mark"><span class="ic x">✕</span><span><b>${S.marks.has(i)?t('g.unmark'):t('g.mark')}</b><small>${S.marks.has(i)?t('g.doubt'):t('g.nobody')}</small></span></button>`;
      if(notes.length)opts+=`<button data-a="clr"><span class="ic">⌫</span><span><b>${t('g.clrNotes')}</b></span></button>`}}
  showPop(i,head+`<div class="pl">${opts}</div>`);
  const box=$('#pop .pbox');box.querySelector('.px').onclick=closePop;
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
    if(a==='rm'){snap();S.place[who]=-1;if(S.flag===who)S.flag=-1;closePop()}
    else if(a==='urc'){snap();let n=0;rcCells(i).forEach(j=>{if(S.marks.delete(j))n++});let m=0;rcClues(who).forEach(c=>{if(S.struck.delete(c))m++});
      closePop();say(t('g.urcDone',n,m,nm(who)))}
    else if(a==='rc'){snap();const N=G.N,r=Math.floor(i/N),k=i%N;let n=0;
      G.cells.forEach(j=>{if(j!==i&&(Math.floor(j/N)===r||j%N===k)&&canStand(G.obj[j])&&S.place.indexOf(j)<0&&!S.marks.has(j)){S.marks.add(j);n++}});
      let m=0;rcClues(who).forEach(c=>{if(!S.struck.has(c)){S.struck.add(c);m++}});
      closePop();say(t('g.rcDone',n,m,nm(who)))}
    else if(a==='mark'){snap();S.marks.has(i)?S.marks.delete(i):S.marks.add(i);closePop()}
    else if(a==='clr'){snap();S.notes.delete(i);closePop()}
    else pickList(i,a)});
}
function pickList(i,kind){
  const n=S.place.length,notes=S.notes.get(i)||[],ids=range(n).filter(p=>!isFixed(p)).sort((a,b)=>kind==='place'?(S.place[a]>=0)-(S.place[b]>=0):0);
  const st=p=>S.place[p]===i?t('g.here'):S.place[p]>=0?t('g.at',cellTxt(S.place[p])):t('g.unplaced');
  const rows=ids.map(p=>{const on=kind==='note'&&notes.includes(p);return`<button data-p="${p}" class="${on?'on':''}" ${kind==='place'&&S.place[p]===i?'disabled':''}>${mini(p)}<span><b>${esc(nm(p,true))}</b><small>${st(p)}</small></span>${kind==='note'?`<span class="ck">${on?'✓':''}</span>`:''}</button>`}).join('');
  const head=`<div class="ph"><button class="pb" aria-label="${t('backAria')}">‹</button><b>${kind==='place'?t('g.placeIn',cellTxt(i)):t('g.noteIn',cellTxt(i))}</b><button class="px" aria-label="${t('closeAria')}">✕</button></div>`;
  showPop(i,head+`<div class="pl pk">${rows}</div>${kind==='note'?`<div class="pf"><button class="btn pri" id="pOk">${t('g.done')}</button></div>`:''}`);
  const box=$('#pop .pbox');box.querySelector('.px').onclick=closePop;box.querySelector('.pb').onclick=()=>cellMenu(i);
  if(kind==='note'){snap();$('#pOk').onclick=closePop}
  box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=+b.dataset.p;
    if(kind==='place'){snap();const o=S.place.indexOf(i);if(o>=0)S.place[o]=-1;S.place[p]=i;S.marks.delete(i);S.notes.delete(i);if(S.flag===p)S.flag=-1;say('');closePop()}
    else{const a=S.notes.get(i)||[],k=a.indexOf(p);k>=0?a.splice(k,1):a.push(p);if(a.length)S.notes.set(i,a);else S.notes.delete(i);b.classList.toggle('on',k<0);b.querySelector('.ck').textContent=k<0?'✓':'';draw()}});
}
/* ---------- pistas ---------- */
function domains(){const N=G.N,n=N+(G.weapon?1:0),d=[];const shown=G.clues.filter(c=>!c.lie&&!isBin(c));
  for(let p=0;p<n;p++)d[p]=G.cells.filter(i=>canStand(G.obj[i])&&shown.every(c=>c.p!==p||unary(G,c,i)));return d}
function hintMenu(){
  if(S.done)return;const left=G.reserve.length;
  $('#mbox').innerHTML=`<h2>${t('h.title')}</h2><div class="hm"><button id="h1" ${left?'':'disabled'}><b>${t('h.clue')}</b><span>${left?t('h.clueSub'):t('h.none')}</span></button><button id="h2"><b>${t('h.cell')}</b><span>${t('h.cellSub')}</span></button></div><button class="btn" id="hC">${t('cancel')}</button>`;
  $('#modal').classList.add('open');const close=()=>$('#modal').classList.remove('open');
  $('#hC').onclick=close;$('#h1').onclick=()=>{close();hintClue()};$('#h2').onclick=()=>{close();hintCell()};
}
function hintClue(){
  const d=domains(),N=G.N;let best=null,bs=-1;
  for(const c of G.reserve){let sc;if(isBin(c)||c.p<0)sc=.6;else{const k=d[c.p].filter(i=>unary(G,c,i)).length;sc=d[c.p].length-k}
    sc+=Math.random()*.3;if(c.p===0&&CFG[G.diff].given)sc=-1;if(sc>bs){bs=sc;best=c}}
  if(!best){say(t('h.none'),true);return}
  G.reserve=G.reserve.filter(c=>c!==best);best.fresh=true;G.clues.push(best);S.hints++;
  say(t('h.newClue',txt(best)));draw();
  const el=document.querySelector('li.fr:last-of-type');
}
function hintCell(){
  const N=G.N,n=S.place.length,wrong=range(n).filter(p=>S.place[p]>=0&&S.place[p]!==G.pos[p]);S.dd++;
  if(wrong.length){const p=wrong[Math.floor(Math.random()*wrong.length)];S.flag=p;say(t('h.wrongAt',nm(p,true),cellTxt(S.place[p])),true);draw();return}
  const d=domains(),occ=new Set(G.pos);
  const free=G.cells.filter(i=>canStand(G.obj[i])&&!occ.has(i)&&!S.marks.has(i)&&S.place.indexOf(i)<0);
  if(!free.length){S.dd--;say(t('h.allEmpty'));return}
  const easy=free.filter(i=>d.every((dd,p)=>isFixed(p)||!dd.includes(i)));
  const pool=easy.length?easy:free,i=pool[Math.floor(Math.random()*pool.length)];
  snap();S.marks.add(i);say(t('h.empty',cellTxt(i),easy.length>0));draw();
}
function check(){
  if(S.done)return;const miss=S.place.filter(i=>i<0).length;if(miss){say(t('ck.miss',miss,!!(G.weapon&&S.place[G.N]<0)),true);return}
  const wrong=range(S.place.length).filter(p=>S.place[p]!==G.pos[p]).length;
  if(wrong){say(t('ck.wrong',wrong),true);return}
  say(t('ck.ok'));accuse();
}
/* ---------- resolución narrada ---------- */
const ACT_ON={cama:['daba vueltas en la cama sin poder dormir','dormía, o eso aseguraría después'],sillon:['dormitaba en un sillón con un libro abierto sobre las rodillas','descansaba en un sillón, demasiado quieto para estar tranquilo'],
  butaca:['seguía la función desde su butaca','no se había levantado de su butaca en toda la noche'],bancoig:['rezaba en un banco, con la cabeza entre las manos','esperaba en un banco, murmurando'],
  hamaca:['tomaba el aire tumbado en una hamaca','fingía dormir en una hamaca'],asiento:['repasaba unos papeles en su asiento','miraba las nubes desde su asiento'],silla:['escribía una carta que nunca enviaría','tamborileaba con los dedos sobre la mesa']};
const ACT_NEAR={piano:'tocaba distraídamente el piano',estanteria:'rebuscaba entre los libros de la estantería',chimenea:'se calentaba junto a la chimenea',mesajuego:'repasaba una y otra vez la misma mano de cartas',
  barra:'pedía otra copa en la barra',radio:'escuchaba un disco rayado en el tocadiscos',escritorio:'revolvía los cajones del escritorio',cajafuerte:'merodeaba demasiado cerca de la caja fuerte',
  organo:'ensayaba en el órgano una melodía triste',pupitre:'copiaba un manuscrito a la luz de una vela',atril:'leía en voz baja ante el atril',mesalab:'vigilaba un experimento a medio terminar',
  tocador:'se arreglaba frente al espejo del tocador',billar:'practicaba carambolas en la mesa de billar',maletas:'revisaba su equipaje por tercera vez',timon:'charlaba con el capitán junto al timón',
  altar:'rezaba ante el altar',fogon:'calentaba algo en los fogones',nevera:'buscaba algo de comer en la nevera',lingotes:'contemplaba los lingotes sin decir palabra',motor:'escuchaba el rugido de los motores',
  carrito:'se servía algo del carrito',mostrador:'esperaba junto al mostrador',reloj:'comprobaba la hora en el reloj de pie, una y otra vez',armadura:'examinaba una vieja armadura',
  globo:'hacía girar el globo terráqueo',mesa:'jugaba un solitario sobre la mesa',banera:'se lavaba las manos con demasiado cuidado',planta:'fingía interesarse por las plantas',
  caldera:'echaba carbón a la caldera',sacas:'hurgaba entre las sacas de correo',baul:'registraba un viejo baúl',maniqui:'ajustaba un vestido sobre un maniquí',salvavidas:'contemplaba el agua apoyado en la borda'};
Object.assign(ACT_ON,{tocon:['descansaba sentado en un tocón','afilaba una navaja sentado en un tocón'],pasadera:['cruzaba el arroyo saltando de piedra en piedra','se había quedado quieto sobre una pasadera, mirando el agua'],paja:['mordisqueaba una brizna sentado en una bala de paja'],bancop:['esperaba en un banco de piedra'],bancopq:['daba de comer a las palomas desde un banco'],felpudo:['buscaba las llaves en el felpudo'],redes:['remendaba unas redes'],barca:['achicaba agua de una barca','fumaba tumbado en una barca'],losa:['leía en voz baja el nombre de una losa'],grada:['miraba la pista vacía desde la grada'],banqueta:['se ataba los cordones en una banqueta'],caballito:['daba vueltas, solo, en un caballito del tiovivo']});
Object.assign(ACT_NEAR,{hoguera:'avivaba la hoguera',tienda:'recogía algo a toda prisa en su tienda de campaña',pozo:'sacaba agua del pozo',yunque:'golpeaba el hierro en el yunque',fragua:'atizaba la fragua',espantapajaros:'enderezaba el espantapájaros',velador:'removía un café ya frío',quiosco:'hojeaba el periódico de la tarde',contenedor:'rebuscaba en un contenedor',faro:'vigilaba la luz del faro',noray:'amarraba un cabo a un noray',balanza:'pesaba la última caja de pescado',panteon:'rezaba ante un panteón',tumba:'dejaba flores en una tumba',cipres:'se resguardaba bajo un ciprés',noria:'miraba la noria inmóvil',puesto:'cerraba su puesto de feria',caravana:'entraba y salía de su caravana',diana:'recogía los dardos del tiro al blanco'});
const ACT_ANY=['esperaba en silencio, con la mirada perdida','fumaba un cigarrillo tras otro','releía una carta arrugada','hacía como que no oía nada','apuntaba algo en una libreta','caminaba de un lado a otro'];
const ACT_MONK=['desgranaba las cuentas de un rosario','murmuraba una oración','repasaba un pergamino a la luz de una vela','meditaba en silencio','vigilaba la puerta con recelo','recitaba salmos de memoria'];
const LINKS=['Un detalle lo confirmaba:','Su propia declaración lo situaba allí:','Los hechos no dejaban dudas:','El detective lo había anotado:'];
const ENDS2=['Ninguno perdía de vista al otro.','Apenas cruzaron palabra.','Más tarde jurarían no haberse visto.','Se les oía discutir en voz baja.'];
const VICT=['repasaba unas cuentas que no cuadraban','esperaba a alguien','leía una carta que nunca debió recibir','guardaba un secreto que ya no podía callar'];
const CLOSE=['nadie se atrevió a respirar','se oyó caer una copa al suelo','el reloj dio la hora, como si lo supiera','la máscara cayó por fin'];
/* caso de amor (aniversario del juego, 3-12): introducción, cierre, víctima y móvil */
const AMOR={intro:['En plena fiesta de compromiso de Lucía y Daniel, entre brindis por los novios,','La víspera de la boda de Lucía y Daniel, con todo el mundo hablando de ella,','Cuando aún sonaba la serenata que Daniel le cantaba a Lucía bajo su ventana,','Después de que una carta de amor de Daniel a Lucía corriera de mano en mano,'],
  close:['Junto al cuerpo había una rosa roja, como las del ramo de Lucía','Todos sabían que la víctima no veía con buenos ojos el amor de Lucía y Daniel','La boda de Lucía y Daniel estaba a punto de suspenderse'],
  vict:['guardaba una carta que podía separar a Lucía y Daniel','iba a ser testigo en la boda de Lucía y Daniel','escondía en el bolsillo los anillos de Lucía y Daniel','ensayaba el brindis para la boda de Lucía y Daniel'],
  mot:['quería impedir la boda de Lucía y Daniel a cualquier precio','no supo contener los celos que le daba la felicidad de Lucía y Daniel','temía que la boda de Lucía y Daniel sacara a la luz un viejo secreto'],
  motD:['no iba a permitir que nadie se interpusiera entre él y Lucía','descubrió que la víctima quería separarle de Lucía'],motL:['no iba a permitir que nadie se interpusiera entre ella y Daniel','descubrió que la víctima quería separarla de Daniel']};
const amorOn=g=>!!(g&&g.opts&&g.opts.amor&&g.people&&['Daniel','Lucía'].every(n=>g.people.some((x,i)=>i&&x.name===n)));
const amorMot=g=>{const n=g.people[g.murderer]&&g.people[g.murderer].name;return n==='Daniel'?AMOR.motD:n==='Lucía'?AMOR.motL:AMOR.mot};
const MOTIVES=['no podía permitirse perder una herencia','llevaba años pagando un chantaje','tenía una deuda de juego imposible de saldar','no supo contener unos celos antiguos','arrastraba una vieja venganza','temía que saliera a la luz un secreto'];
function narrative(){if(nrP())return narrTr();
  const N=G.N,sc=SCEN[G.scen],mur=G.murderer,lie=G.clues.find(c=>c.lie),rnd2=k=>Math.abs(Math.imul(G.seed+k*7919,2654435761))%1e6;
  const used=new Set(),pk=(arr,k)=>{const s=rnd2(k)%arr.length;for(let j=0;j<arr.length;j++){const v=arr[(s+j)%arr.length];if(!used.has(v)){used.add(v);return v}}return arr[s]};
  const act=p=>{const i=G.pos[p],o=G.obj[i];if(o&&ACT_ON[o]&&ACT_ON[o].some(v=>!used.has(v)))return pk(ACT_ON[o],p);
    if(G.scen==='tren'&&edgeCell(G,i)&&rnd2(p)%3===0)return'miraba caer la nieve por la ventanilla';
    const near=nbs(N,i).map(j=>G.obj[j]).filter(o=>o&&ACT_NEAR[o]&&!used.has(ACT_NEAR[o]));if(near.length){const v=ACT_NEAR[near[rnd2(p+3)%near.length]];used.add(v);return v}return pk(SCEN[G.scen].dress==='monk'?ACT_MONK:ACT_ANY,p)};
  const vr=G.room[G.pos[0]],rooms=new Map();
  for(let p=1;p<N;p++){if(p===mur)continue;const R=G.room[G.pos[p]];if(!rooms.has(R))rooms.set(R,[]);rooms.get(R).push(p)}
  const order=[...rooms.entries()].sort((a,b)=>Math.min(...a[1].map(p=>G.pos[p]))-Math.min(...b[1].map(p=>G.pos[p])));
  const clueFor=ps=>G.clues.find(c=>!c.lie&&ps.includes(c.p)&&!c.neg&&c.t!=='given'&&!/north|west/.test(c.t))||G.clues.find(c=>!c.lie&&ps.includes(c.p));
  let k=0;const paras=order.map(([R,ps])=>{k++;const where=cap(roomTxt(R));
    let t=ps.length===1?`En ${roomTxt(R)}, ${nm(ps[0])} ${act(ps[0])}.`:`En ${roomTxt(R)}, ${nm(ps[0])} ${act(ps[0])}, mientras ${ps.slice(1).map(p=>`${nm(p)} ${act(p)}`).join(' y ')}. ${pk(ENDS2,k)}`;
    const c=clueFor(ps);if(c&&rnd2(k+11)%3!==0)t+=` ${pk(LINKS,k+5)} «${txt(c)}»`;return'<p>'+esc(t.replace(/\b(de|a) el /g,(m,w)=>w==='de'?'del ':'al '))+'</p>'});
  const vo=G.vg==='f'?'ella':'él';
  let end=`<p>${esc(`Y en ${roomTxt(vr)}, ${G.victim} ${pk(amorOn(G)?AMOR.vict:VICT,1)}. No estaba sol${G.vg==='f'?'a':'o'}: ${nm(mur)} estaba con ${vo}, y con nadie más.`)}</p>`;
  if(lie)end+=`<p>${esc(`Alguien había mentido. «${txt(lie)}», se dijo. La verdad era otra: ${nm(lie.p)} estaba en ${roomTxt(G.room[G.pos[lie.p]])}.`)}</p>`;
  if(G.weapon)end+=`<p>${esc(`${cap(G.weapon.name)} apareció a un paso, en ${cellTxt(G.pos[N])}, justo al alcance de ${nm(mur)}.`)}</p>`;
  end+=`<p>${esc(`${cap(nm(mur))} ${pk(amorOn(G)?amorMot(G):MOTIVES,2)}. Cuando el detective pronunció su nombre, ${pk(CLOSE,3)}.`)}</p>`;
  return`<div class="narr"><p><i>${esc(`El detective reunió a todos en ${sc.short}. «Cada uno de ustedes estaba en algún lugar», comenzó, «y cada lugar cuenta una historia».`)}</i></p>${paras.join('')}${end}</div>`}
function narrTr(){
  const P=nrP(),N=G.N,mur=G.murderer,lie=G.clues.find(c=>c.lie),rnd2=k=>Math.abs(Math.imul(G.seed+k*7919,2654435761))%1e6,gp=p=>G.people[p].g;
  const used=new Set(),pk=(arr,k)=>{const s=rnd2(k)%arr.length;for(let j=0;j<arr.length;j++){const v=arr[(s+j)%arr.length];if(!used.has(v)){used.add(v);return v}}return arr[s]};
  const act=p=>{const i=G.pos[p],o=G.obj[i];if(o&&P.ACT_ON[o]&&P.ACT_ON[o].some(v=>!used.has(v)))return gx(pk(P.ACT_ON[o],p),gp(p));
    if(G.scen==='tren'&&edgeCell(G,i)&&rnd2(p)%3===0)return P.snow;
    const near=nbs(N,i).map(j=>G.obj[j]).filter(o=>o&&P.ACT_NEAR[o]&&!used.has(P.ACT_NEAR[o]));if(near.length){const v=P.ACT_NEAR[near[rnd2(p+3)%near.length]];used.add(v);return gx(v,gp(p))}return gx(pk(SCEN[G.scen].dress==='monk'?P.ACT_MONK:P.ACT_ANY,p),gp(p))};
  const vr=G.room[G.pos[0]],rooms=new Map();
  for(let p=1;p<N;p++){if(p===mur)continue;const R=G.room[G.pos[p]];if(!rooms.has(R))rooms.set(R,[]);rooms.get(R).push(p)}
  const order=[...rooms.entries()].sort((a,b)=>Math.min(...a[1].map(p=>G.pos[p]))-Math.min(...b[1].map(p=>G.pos[p])));
  const clueFor=ps=>G.clues.find(c=>!c.lie&&ps.includes(c.p)&&!c.neg&&c.t!=='given'&&!/north|west/.test(c.t))||G.clues.find(c=>!c.lie&&ps.includes(c.p));
  let k=0;const paras=order.map(([R,ps])=>{k++;const w=rmIn(G.rooms[R]);
    let t=ps.length===1?P.p1(w,nm(ps[0]),act(ps[0])):P.pN(w,`${nm(ps[0])} ${act(ps[0])}`,ps.slice(1).map(p=>`${nm(p)} ${act(p)}`).join(P.and('')),pk(P.ENDS2,k));
    const c=clueFor(ps);if(c&&rnd2(k+11)%3!==0)t+=` ${pk(P.LINKS,k+5)} ${P.q(txt(c))}`;return'<p>'+esc(gContr(t))+'</p>'});
  const A=P.AMOR,mn=G.people[mur]&&G.people[mur].name,amM=mn==='Daniel'?A.motD:mn==='Lucía'?A.motL:A.mot;
  let end=`<p>${esc(gContr(P.vp(rmIn(G.rooms[vr]),vicT(G.victim),pk(amorOn(G)?A.vict:P.VICT,1),G.vg,nm(mur))))}</p>`;
  if(lie)end+=`<p>${esc(gContr(P.lieP(txt(lie),nm(lie.p),rmIn(G.rooms[G.room[G.pos[lie.p]]]))))}</p>`;
  if(G.weapon)end+=`<p>${esc(gContr(P.wpP(wpnT(G.weapon.name),cellTxt(G.pos[N]),nm(mur))))}</p>`;
  end+=`<p>${esc(gContr(P.motP(nm(mur),pk(amorOn(G)?amM:P.MOTIVES,2),pk(P.CLOSE,3))))}</p>`;
  return`<div class="narr"><p><i>${esc(gContr(P.gather(scShort(G.scen))))}</i></p>${paras.join('')}${end}</div>`}
function accuse(){
  $('#mbox').innerHTML=`<h2>${t('acc.title')}</h2><p>${t('acc.sub',isOut(G))}</p><div class="acc">${G.people.slice(1).map((pp,k)=>S.dead&&S.dead.includes(k+1)?'':`<button data-p="${k+1}" aria-label="${t('acc.aria',esc(pp.name))}">${polaroid(pp,k)}</button>`).join('')}</div><button class="btn" id="mClose">${t('acc.back')}</button>`;
  $('#modal').classList.add('open');$('#mClose').onclick=()=>$('#modal').classList.remove('open');
  $('#mbox .acc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=+b.dataset.p;
    if(p!==G.murderer){b.disabled=true;S.wrong++;return}
    S.done=true;if(!G.test&&!G.tut)clearSave(); // la prueba del creador y el tutorial no borran el caso que haya a medias
    if(G.tut){tutWin(p);return}
    if(G.test){edWin(p);return}
    if(G.chapter){chapterWin(p);return}
    if(G.com){comWin(p);return}
    const s=playSecs()+(G.chapter?G.chapter.t:0),hh=S.hints+S.dd+(G.chapter?G.chapter.h:0);
    const pts=G.opts.reloj?relojPts():null;const st=loadStats();st.solved.push({l:lvKey(G),t:s,h:S.hints,dd:S.dd,w:S.wrong,d:Date.now(),...(G.opts.relax?{relax:1}:{}),...(G.opts.reloj?{pts,dead:S.dead.length}:{})});addNotebook(s,pts);if(st.solved.length>3000)st.solved=st.solved.slice(-3000);try{onSolved({nivel:lvKey(G),dificultad:G.diff,escenario:G.scen||'',semilla:G.seed,diario:G.daily?G.daily.key:'',t:s,pistas:S.hints,declaraciones:S.dd,fallos:S.wrong,mecanicas:Object.keys(G.opts||{}).filter(k=>G.opts[k]).join(','),...(G.opts.reloj?{puntos:pts,muertes:S.dead.length}:{})})}catch(e){}
    let first=false;let rkE={t:s,h:S.hints,dd:S.dd,w:S.wrong,fin:Date.now()};if(G.daily&&!st.daily[G.daily.key]){st.daily[G.daily.key]={t:s,h:hh,r:rkE};first=true}
    let rkPend=false;if(G.daily){const dd=st.daily[G.daily.key];if(!dd.r)dd.r=rkE;rkE=dd.r;rkPend=!dd.sent}saveStats(st);
    const share=G.daily?t('win.share',G.daily.label,G.daily.what,clock(s),hh,S.wrong):'';
    const showNarr=!!G.scen;
    $('#mbox').innerHTML=`<h2>${t('win.title')}</h2>${G.code?`<p class="wcode"><button class="ccode" id="mCode" title="${t('g.copyCode')}">${t('g.exp')} ${G.code}</button><span id="mCodeOk"></span></p>`:''}<div style="width:130px;margin:12px auto">${polaroid(G.people[p],1)}</div><p>${tc('win.alone',esc(pnT(G.people[p].name)),esc(vicT(G.victim)),esc(roomTxt(G.room[G.pos[0]])))} ${G.opts.relax?t('win.relax'):G.chapter?t('win.nights',fmt(s)):t('win.in',fmt(s))}${t('win.withHints',hh)}</p>${G.chapter?`<p>${t('win.three',esc(G.chapter.culprits.concat([G.people[p].name]).join(', ')))}</p>`:''}${G.opts.reloj?`<p class="crres">${t('win.pts',pts,S.dead.length)}</p>`:''}
    ${showNarr?narrative():''}
    ${G.daily?`<div class="share"><b>${first?t('win.shareT'):t('win.already')}</b><pre id="shTxt">${esc(share)}</pre><button class="btn" id="bCopy">${t('copy')}</button><span id="cpOk"></span></div>`:''}
    ${G.daily&&rkPend?'<div class="rkwin" id="rkWin"></div>':''}
    <div class="tools"><button class="btn pri" id="mAgain">${G.daily?t('win.home'):G.chapter?t('win.again3'):t('win.again')}</button>${G.daily?'':`<button class="btn" id="mMenu">${t('win.level')}</button>`}</div>`;
    const cp=$('#bCopy');if(cp)cp.onclick=()=>{try{navigator.clipboard.writeText(share).then(()=>{$('#cpOk').textContent=' '+t('copied')},()=>{$('#cpOk').textContent=' '+t('copyHand')})}catch(e){$('#cpOk').textContent=' '+t('copyHand')}};
    $('#mAgain').onclick=()=>{$('#modal').classList.remove('open');if(G.daily)start();else if(G.chapter)newGame(G.diff,undefined,{chap:true,relax:G.opts.relax});else newGame(G.diff,G.scen,G.opts)};
    const mc=$('#mCode');if(mc)mc.onclick=()=>{const ok=m=>{$('#mCodeOk').textContent=m};try{navigator.clipboard.writeText(G.code).then(()=>ok(' '+t('copied')),()=>ok(''))}catch(e){}};
    const mm=$('#mMenu');if(mm)mm.onclick=()=>{$('#modal').classList.remove('open');start()};
    if(G.daily&&rkPend)rkAfterWin({key:G.daily.key,...rkE})};
}


/* ---------- caso por capítulos: Tres noches en Blackwood Hall ---------- */
const QUOTES=['Desde lo de anoche no he pegado ojo.','Solo quiero que baje el río y llegue la policía.','Anoche oí pasos en el pasillo, pero no me atreví a salir.','No pienso quedarme a solas con nadie de esta casa.','Esto no tiene nada que ver conmigo, se lo aseguro.','Alguien está mintiendo, y no soy yo.','He cerrado mi puerta con llave las dos noches.','Esta casa nunca me gustó.'];
// frases de ambiente de los casos creados: no son pistas y se muestran aparte
function quoteOf(p){const am=(G.amb||[]).filter(a=>a.p===p).map(a=>`<p class="quote amb"><span class="ambt">${t('amb')}</span>«${esc(a.tx)}»</p>`).join('');return am+quoteOf0(p)}
function quoteOf0(p){const CH=G.chapter;if(!CH||CH.k<2||p<1)return'';const pp=G.people[p];
  const NP=nrP(),q=CH.newcomers.includes(pp.tag)&&CH.newcomers[CH.newcomers.length-1]===pp.tag?(NP?NP.newQ(pp.g):'Acabo de llegar: apenas conozco la casa, y a nadie de aquí.'):(NP?NP.QUOTES:QUOTES)[(Math.abs(Math.imul(G.seed+p*31,2654435761))>>>3)%QUOTES.length];
  return`<p class="quote">${esc(NP?NP.q(q):'«'+q+'»')}</p>`}
function recapHTML(){const CH=G.chapter;
  return`<div class="recap"><small>${t('chap.before')}</small><div class="rcp">${CH.nights.map((n,k)=>{const m=n.people[n.murderer];
    return`<div class="rcn"><div class="rcpol">${polaroid({...m,tag:m.tag},k)}<i class="x"></i></div><span>${tc('chap.recap',k+1,esc(pnT(m.name)),esc(vicT(n.victim)),esc(n.place))}</span></div>`}).join('')}</div></div>`}
function snapNight(p){const pl=roomTxt(G.room[G.pos[0]]);
  return{N:G.N,mask:G.mask,room:G.room,rooms:G.rooms,ov:G.ov,hulls:G.hulls,obj:G.obj,people:G.people,doors:G.doors,scen:G.scen,diff:G.diff,pos:G.pos,murderer:p,victim:G.victim,vg:G.vg,place:pl,mplace:roomTxt(G.room[G.pos[p]]),motive:motiveOf(G),seed:G.seed}}
function chapterWin(p){
  const s=playSecs(),CH=G.chapter,pm=G.people[p];addNotebook(s,null);
  CH.ts.push(s);CH.hs.push(S.hints+S.dd);CH.nights.push(snapNight(p));CH.culprits.push(pm.name);
  if(CH.k>=CH.n){chapterFinal();return}
  const usedI=new Set(G.people.map(x=>x.ini).filter(Boolean)),usedC=new Set(G.people.map(x=>x.color));
  let ri=CH.reserve.findIndex(x=>!usedI.has(x.ini));if(ri<0)ri=0;const nc=CH.reserve.splice(ri,1)[0];
  const col=COLORS.find(c=>!usedC.has(c))||COLORS[0];const newc={...nc,color:col,bg:col};
  const vict={...pm,name:'La víctima',low:'la víctima',ini:undefined,color:'#ece6df'};
  const inn=G.people.slice(1).filter((_,k)=>k+1!==p).concat([newc]);for(let i=inn.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[inn[i],inn[j]]=[inn[j],inn[i]]}
  const obj=G.obj.slice();CH.nights.forEach(n=>{obj[n.pos[0]]='sangre'});
  const next={...CH,k:CH.k+1,prev:pm.low,prevG:pm.g,newcomer:newc.low,newG:newc.g,newcomers:CH.newcomers.concat([newc.tag])};
  const NP=nrP(),lines=NP?(CH.k===1?NP.chW1(pnT(pm.name),motiveOf(G),pm.g):NP.chW2(pnT(pm.name),motiveOf(G),inn.length,pm.g)):CH.k===1?[`${pm.name} confesó a medias: ${motiveOf(G)}. Pero cuando le preguntaste si había actuado ${pm.g==='f'?'sola':'solo'}, bajó la mirada y no dijo nada más.`,
      `${pm.g==='f'?'La':'Lo'} encerrasteis en su cuarto hasta que llegue la policía. Antes de irte a dormir, oíste cómo susurraba a través de la puerta: «Si yo caigo, no caeré ${pm.g==='f'?'sola':'solo'}».`]
    :[`${pm.name} lo negó todo hasta el final. Solo admitió que ${motiveOf(G)}, y que alguien le había convencido de que era la única salida.`,
      `Otra puerta cerrada con llave. Otra noche sin dormir. Ya solo quedan ${inn.length} personas libres en Blackwood Hall… y una de ellas sigue sin dar la cara.`];
  $('#mbox').innerHTML=`<h2>${t('chap.end',CH.k)}</h2><div style="width:130px;margin:12px auto">${polaroid(pm,1)}</div><p>${tc('win.alone',esc(pnT(pm.name)),esc(vicT(G.victim)),esc(roomTxt(G.room[G.pos[0]])))}</p>${lines.map(l=>`<p>${esc(l)}</p>`).join('')}
  <div class="tools"><button class="btn pri" id="mNext">${t('chap.next',CH.k+1)}</button><button class="btn" id="mMenu">${t('win.home')}</button></div>`;
  $('#modal').classList.add('open');
  $('#mNext').onclick=()=>{$('#modal').classList.remove('open');newGame(G.diff,G.scen,{relax:G.opts.relax,chapter:next,layout:CH.layout,people:[vict].concat(inn),victim:[pm.low,pm.g],doors:CH.doors,obj})};
  $('#mMenu').onclick=()=>{$('#modal').classList.remove('open');start()}}
// quién movía los hilos: alguien presente las tres noches que nunca fue culpable ni víctima
function mastermind(CH){
  const tagsIn=n=>new Set(n.people.slice(1).map(x=>x.tag)),cul=new Set(CH.nights.map(n=>n.people[n.murderer].tag));
  let c=[...tagsIn(CH.nights[0])].filter(t=>CH.nights.every(n=>tagsIn(n).has(t))&&!cul.has(t));
  if(c.length<2)return null;
  const seed=CH.nights[0].seed>>>0,M=c[seed%c.length];
  const NP=nrP(),rn=(n,R)=>n.rooms[R].n[0]+' '+n.rooms[R].n[1],pos=(n,t)=>n.pos[n.people.findIndex(x=>x.tag===t)];
  const preds=n=>{const N=n.N,L=[],third=Math.ceil(N/3);
    n.rooms.forEach((_,R)=>L.push([`estaba en ${rn(n,R)}`,i=>n.room[i]===R,NP&&NP.mm.room(gContr(rmIn(n.rooms[R])))]));
    L.push([`estaba en las filas 1 a ${third}`,i=>Math.floor(i/N)<third,NP&&NP.mm.rows(1,third)],[`estaba en las filas ${N-third+1} a ${N}`,i=>Math.floor(i/N)>=N-third,NP&&NP.mm.rows(N-third+1,N)]);
    L.push([`estaba en las columnas A a ${'ABCDEFGHIJK'[third-1]}`,i=>i%N<third,NP&&NP.mm.cols('A','ABCDEFGHIJK'[third-1])],[`estaba en las columnas ${'ABCDEFGHIJK'[N-third]} a ${'ABCDEFGHIJK'[N-1]}`,i=>i%N>=N-third,NP&&NP.mm.cols('ABCDEFGHIJK'[N-third],'ABCDEFGHIJK'[N-1])]);
    const occ=n.pos;L.push(['compartía habitación con alguien más',i=>occ.filter(j=>n.room[j]===n.room[i]).length>1,NP&&NP.mm.shared],['estaba sin nadie más en su habitación',i=>occ.filter(j=>n.room[j]===n.room[i]).length===1,NP&&NP.mm.alone]);
    [...new Set(n.obj.filter(o=>o&&o!=='sangre'&&o!=='testigo'))].forEach(o=>L.push([`estaba en una habitación con ${OB[o][1]}`,i=>n.obj.some((x,j)=>x===o&&n.room[j]===n.room[i]),NP&&NP.mm.obj(obA(o))]));
    return L};
  let rem=c.slice();const facts=[];
  for(let round=0;round<2&&(round===0||rem.length>1);round++)CH.nights.forEach((n,k)=>{if(round&&rem.length<=1)return;
    const ok=preds(n).filter(([,f])=>f(pos(n,M)));let best=null,bs=1e9;
    ok.forEach(pr=>{const r=rem.filter(t=>pr[1](pos(n,t))).length;const sc=r+(Math.abs(Math.imul(seed+facts.length*7+pr[0].length,2654435761))%1000)/1e4;if(sc<bs){bs=sc;best=pr}});
    if(best){rem=rem.filter(t=>best[1](pos(n,t)));facts.push({k,txt:best[2]||best[0]})}});
  if(rem.length!==1)return null;
  facts.sort((a,b)=>a.k-b.k);
  return{M,cands:c,facts}}
function chapterFinal(){
  const CH=G.chapter,MM=mastermind(CH),ns=CH.nights,P=t=>{for(const n of ns){const x=n.people.find(y=>y.tag===t);if(x)return x}};
  const stats=()=>{const tot=CH.ts.reduce((a,b)=>a+b,0),h=CH.hs.reduce((a,b)=>a+b,0);
    const st=loadStats();st.solved.push({l:'capitulos',t:tot,h,dd:0,w:S.wrong,d:Date.now(),...(G.opts.relax?{relax:1}:{})});saveStats(st);
    try{onSolved({nivel:'capitulos',dificultad:G.diff,escenario:G.scen||'',semilla:G.seed,t:tot,pistas:h,fallos:S.wrong,noches:CH.ts.join('/')})}catch(e){}
    return{tot,h}};
  const epilogue=(found)=>{const{tot,h}=stats();const[A,B,C]=ns.map(n=>n.people[n.murderer]),M=MM?P(MM.M):null,o=x=>x.g==='f'?'a':'o',lo=x=>x.g==='f'?'la':'lo';
    const b=store.get(BOOK_K,[]);if(b.length&&M){b[b.length-1].brain=M.name;b[b.length-1].found=!!found;store.set(BOOK_K,b)}
    const NP=nrP(),ps=NP?NP.epi({v0:vicT(ns[0].victim),v0g:ns[0].people[0].g,An:pnT(A.name),Al:pnT(A.low),Bl:pnT(B.low),Cl:pnT(C.low),Ml:M&&pnT(M.low),Ag:A.g,Bg:B.g,Cg:C.g,Mg:M&&M.g,pl0:ns[0].place,pl1:ns[1].place,pl2:ns[2].place,mo0:ns[0].motive,mo1:ns[1].motive,M:!!M,found}).map(gContr):[`Todo empezó con ${ns[0].victim}. ${A.name} ${lo(ns[0].people[0])} mató en ${ns[0].place} porque ${ns[0].motive}.`,
      M?`Pero ${A.low} no había actuado ${A.g==='f'?'sola':'solo'}. Desde la sombra, ${M.low} llevaba meses preparándolo todo, y necesitaba manos ajenas para no mancharse las suyas.`:`Pero ${A.low} no había actuado ${A.g==='f'?'sola':'solo'}, y lo sabía demasiada gente.`,
      `Encerrad${o(A)} en su cuarto, ${A.low} amenazó con contarlo todo. La segunda noche, ${B.low} ${lo(A)} silenció en ${ns[1].place}. Tenía sus motivos (${ns[1].motive})${M?`, y además le debía demasiado a ${M.low}`:''}.`,
      `La tercera noche, ${C.low} cerró el círculo en ${ns[2].place}. Con ${B.low} muert${o(B)}, ya nadie podría señalar ${M?`a ${M.low}`:'a nadie más'}. O eso creía.`,
      M?(found?`Pero tú uniste las tres noches. Cuando por fin bajó el río y la policía cruzó el puente, ${M.low} les esperaba en el vestíbulo, con el abrigo puesto y nada más que decir.`
        :`Faltaba una pieza. Cuando la policía cruzó el puente, ${M.low} se marchó con ellos como un testigo más, y Blackwood Hall guardó su último secreto.`):`Cuando por fin bajó el río y la policía cruzó el puente, encontró a tres culpables esperando en sus cuartos.`];
    $('#mbox').innerHTML=`<h2>${t('chap.epi')}</h2>${M?`<div style="width:120px;margin:10px auto">${polaroid(M,2)}</div>`:''}${ps.map(x=>`<p>${esc(x)}</p>`).join('')}
    ${found?`<p class="badge-ok">${t('chap.badge')}</p>`:''}
    <h3 class="sec">${t('chap.yours')}</h3>${G.opts.relax?`<p>${t('chap.noClock')}</p>`:`<table class="tms"><tbody>${CH.ts.map((ts0,k)=>`<tr><td>${t('chap.nightN',k+1)} · ${esc(ns[k].people[ns[k].murderer].name)}</td><td>${fmt(ts0)}</td></tr>`).join('')}<tr class="tot"><td>${t('chap.total')}</td><td>${fmt(tot)}</td></tr></tbody></table>`}
    <p>${t('chap.hints',h,S.wrong)}</p>
    <div class="tools"><button class="btn pri" id="mAgain">${t('win.again3')}</button><button class="btn" id="mMenu">${t('win.home')}</button></div>`;
    $('#modal').classList.add('open');$('#mbox').scrollTop=0;
    $('#mAgain').onclick=()=>{$('#modal').classList.remove('open');newGame('medio','blackwood',{chap:true,relax:G.opts.relax})};
    $('#mMenu').onclick=()=>{$('#modal').classList.remove('open');start()}};
  const pm=ns[2].people[ns[2].murderer];
  if(!MM){epilogue(false);return}
  $('#mbox').innerHTML=`<h2>${t('chap.lastQ')}</h2><p>${tc('chap.lastT',esc(pnT(pm.name)),esc(vicT(ns[2].victim)),esc(ns[2].place),pm.g)}</p>
  <p>${t('chap.review')}</p><ul class="mmf">${MM.facts.map(f=>`<li><b>${t('chap.nightN',f.k+1)}:</b> ${esc(f.txt)}.</li>`).join('')}</ul>
  <div class="mmb">${ns.map((n,k)=>`<figure><figcaption>${t('chap.nightN',k+1)}</figcaption>${boardSVG(n,n.pos,{})}</figure>`).join('')}</div>
  <p><b>${t('chap.who')}</b></p><div class="acc">${MM.cands.map((tg,k)=>`<button data-t="${esc(tg)}" aria-label="${t('chap.point',esc(P(tg).name))}">${polaroid(P(tg),k)}</button>`).join('')}</div>`;
  $('#modal').classList.add('open');$('#mbox').scrollTop=0;
  $('#mbox .acc').onclick=e=>{const b=e.target.closest('[data-t]');if(b)epilogue(b.dataset.t===MM.M)}}
/* ---------- cuaderno del detective (en este navegador) ---------- */
const BOOK_K='murdoku-cuaderno';
const motiveOf=g=>{const L=amorOn(g)?amorMot(g):MOTIVES,i=(Math.abs(Math.imul(g.seed+2*7919,2654435761))%1e6)%L.length,P=nrP();if(!P)return L[i];
  const A=P.AMOR;return(L===MOTIVES?P.MOTIVES:L===AMOR.mot?A.mot:L===AMOR.motD?A.motD:A.motL)[i]};
// móvil guardado en el cuaderno (en español en las entradas antiguas) → idioma activo
const motT=s=>{const P=nrP();if(!P||!s)return s;for(const[a,b]of[[MOTIVES,P.MOTIVES],[AMOR.mot,P.AMOR.mot],[AMOR.motD,P.AMOR.motD],[AMOR.motL,P.AMOR.motL]]){const i=a.indexOf(s);if(i>=0)return b[i]}return s};
function addNotebook(t,pts){const b=store.get(BOOK_K,[]),m=G.murderer,pm=G.people[m],ix=G.bookId?b.findIndex(x=>x.id===G.bookId):-1,prev=ix>=0?b.splice(ix,1)[0]:{};
  b.push({...prev,id:G.bookId||prev.id||Date.now().toString(36),st:'closed',code:G.code||'',d:Date.now(),sc:G.com?'':G.scen||'',lv:lvKey(G),title:bookTitle(G),...(G.com?{com:1,mec:G.comMec||''}:{}),
    diff:G.com?'Comunidad':CFG[G.diff].label,who:{name:pm.name,tag:pm.tag,ini:pm.ini,color:pm.color,bg:pm.bg,g:pm.g,av:pm.av},victim:G.victim,place:roomTxt(G.room[G.pos[0]]),
    weapon:G.weapon?G.weapon.name:'',motive:motiveOf(G),t,relax:!!G.opts.relax,pts,h:S.hints+S.dd});
  store.set(BOOK_K,b.slice(-300))}
// el título se guarda en el idioma del momento; el tipo de caso sale de lv (lvKey), no del título
const bookTitle=g=>g.com?(g.ctitle||t('lv.comunidad')):g.chapter?t('lv.capitulos')+' · '+t('chap.nightN',g.chapter.k).toLowerCase():g.daily?t('lv.diario')+' · '+g.daily.label:g.scen?scTitle(g.scen):caseLv(g.diff);
function bookOpen(){const b=store.get(BOOK_K,[]);let e=G.code?b.filter(x=>x.code===G.code).pop():null;
  // si el caso ya está en el cuaderno (abierto, resuelto o perdido) no se vuelve a añadir
  if(e){if(e.st==='saved')e.st='open';if(e.st==='open')e.d=Date.now();G.bookId=e.id;store.set(BOOK_K,b);return}
  if(!e){e={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),st:'open',code:G.code||'',sc:G.com?'':G.scen||'',lv:lvKey(G),title:bookTitle(G),diff:G.com?'Comunidad':CFG[G.diff].label,...(G.com?{com:1,mec:G.comMec||''}:{}),fav:!!b.find(x=>x.code&&x.code===G.code&&x.fav)};b.push(e)}
  e.d=Date.now();G.bookId=e.id;store.set(BOOK_K,b.slice(-300))}
function bookMark(st){const b=store.get(BOOK_K,[]),e=b.find(x=>x.id===G.bookId);if(e&&e.st!=='closed'){e.st=st;e.d=Date.now();store.set(BOOK_K,b)}}
function favList(){const seen=new Set();return store.get(BOOK_K,[]).filter(x=>x.fav&&x.code&&!seen.has(x.code)&&seen.add(x.code)).map(x=>({code:x.code,title:x.title,d:x.d}))}
let favT=null;function favSync(){comFavTidy();if(!cloudFavs)return;clearTimeout(favT);favT=setTimeout(()=>cloudFavs.save(favList()).then(()=>{const e=$('#favSt');if(e)e.firstChild.textContent=t('nb.favOk')},()=>{const e=$('#favSt');if(e)e.firstChild.textContent=t('nb.favErr')}),800)}
async function favPull(){if(!cloudFavs)return 0;let r;try{r=await cloudFavs.load()}catch(e){return-1}if(!Array.isArray(r))return 0;const b=store.get(BOOK_K,[]);let n=0;
  for(const f of r){if(!f||!f.code)continue;const has=b.filter(x=>x.code===f.code);if(has.length){if(!has.some(x=>x.fav)){has[has.length-1].fav=true;n++}}else{b.unshift({id:'f'+f.code,st:'saved',code:f.code,title:f.title||t('nb.savedCase'),d:f.d||Date.now(),fav:true});n++}}
  if(n)store.set(BOOK_K,b);return n}
function playCode(code){if(/^COM-/i.test(code)){comOpen(code);return}const r=parseCode(code);if(r.err){say(r.err);return}const M=mods();guardNew(()=>{applyTheme(r.theme,false);newGame(r.diff,r.sc,{...r.opts,seed:r.seed,code:r.code,relax:M.relax})})}
let nbF='all',nbQ={tipo:'',dif:'',mec:'',est:''};
const DAILY_LVS=['BO','AL','CI','PU','CE','FE'];
function nbInfo(x){const c=(x.code||'').toUpperCase(),p=c.split('-').map((s,k)=>k===1&&/^[A-Z]{2}2$/.test(s)?s.slice(0,2):s),o={tipo:'normal',dif:'',mec:[],est:''};
  if(/^COM-/.test(c)){o.tipo='comunidad';o.known=typeof x.mec==='string';o.mec=o.known?x.mec.split(''):[]}else if(x.lv==='capitulos'||(!x.lv&&/^Caso por cap/i.test(x.title||'')))o.tipo='capitulos';
  else if(x.lv==='diario'||(!x.lv&&/^Caso del d/i.test(x.title||''))||DAILY_LVS.includes(p[1]))o.tipo='diario';else if(x.sc)o.tipo='especial';
  if(p.length===4&&!/^COM/.test(c)){o.mec=p[0]==='HOM'?[]:p[0].split('');const y=+p[2];o.est=Object.keys(CODE_YEARS).find(t=>y>=CODE_YEARS[t][0]&&y<=CODE_YEARS[t][1])||'';
    o.dif={FA:'facil',ME:'medio',DI:'dificil'}[p[1]]||''}
  if(!o.dif&&o.tipo==='normal')o.dif={'Fácil':'facil','Medio':'medio','Difícil':'dificil'}[x.diff]||'';return o}
const nbStyleName=k=>themeName(k);
// dificultad guardada (etiqueta en español de CFG) → nombre en el idioma actual
const NB_DIFF={'Fácil':'facil','Medio':'medio','Difícil':'dificil','Caso del día':'diario','Comunidad':'comunidad','Creado':'creador'};
const nbDiff=x=>x.sc?t('new.special'):NB_DIFF[x.diff]==='comunidad'?t('save.com'):NB_DIFF[x.diff]?t('lv.'+NB_DIFF[x.diff]):x.diff;
function nbMatch(x){const i=nbInfo(x);return(!nbQ.tipo||i.tipo===nbQ.tipo)&&(!nbQ.dif||i.dif===nbQ.dif)&&(!nbQ.mec||(nbQ.mec==='none'?(x.code&&!i.mec.length&&(i.tipo!=='comunidad'||i.known)):i.mec.includes(nbQ.mec)))&&(!nbQ.est||i.est===nbQ.est)}
function nbFilterHTML(b){const sel=(k,l,opts)=>`<label><span>${l}</span><select data-nbq="${k}"><option value="">${k==='mec'?t('nb.any'):t('nb.all')}</option>${opts.map(([v,lb])=>`<option value="${v}"${nbQ[k]===v?' selected':''}>${lb}</option>`).join('')}</select></label>`;
  const ests=[...new Set(b.map(x=>nbInfo(x).est).filter(Boolean))],act=Object.values(nbQ).filter(Boolean).length;
  return`<details class="nbfilt"${act?' open':''}><summary>${t('nb.filter',act)}</summary><div class="nbfg">
  ${sel('tipo',t('nb.type'),[['normal',t('new.normal')],['diario',t('lv.diario')],['especial',t('new.special')],['capitulos',t('nb.tChap')],['comunidad',t('save.com')]])}
  ${sel('dif',t('nb.diff'),[['facil',t('lv.facil')],['medio',t('lv.medio')],['dificil',t('lv.dificil')]])}
  ${sel('mec',t('nb.mech'),[['none',t('nb.noMech')],...MECH_CODE.map(([k,l])=>[l,k==='weapon'||k==='liar'?t('nbm.'+k):k==='wit'?t('g.witTag'):t('mech.'+k)])])}
  ${sel('est',t('nb.style'),ests.map(k=>[k,nbStyleName(k)]))}
  ${act?`<button class="btn" data-nbclr>${t('nb.clear')}</button>`:''}</div></details>`}
function recoveryBox(){if(!cloudFavs)return;const c=cloudFavs.code();$('#mbox').innerHTML=`<h2>${t('rec.title')}</h2><p>${t('rec.text')}</p><pre class="reccode">${c}</pre><div class="tools"><button class="btn" id="rCopy">${t('copy')}</button></div><h3 class="sec">${t('rec.other')}</h3><input id="recIn" class="codein" placeholder="${t('rec.paste')}" autocomplete="off" spellcheck="false"><p class="cerr" id="recErr"></p><div class="tools"><button class="btn pri" id="rGo">${t('rec.go')}</button><button class="btn" id="rX">${t('close')}</button></div>`;
  $('#modal').classList.add('open');$('#rX').onclick=()=>$('#modal').classList.remove('open');$('#rCopy').onclick=()=>{try{navigator.clipboard.writeText(c)}catch(e){}$('#rCopy').textContent=t('copiedW')};
  $('#rGo').onclick=async()=>{const ok=cloudFavs.restore($('#recIn').value);if(!ok){$('#recErr').textContent=t('rec.bad');return}$('#recErr').textContent=t('rec.going');const n=await favPull();$('#modal').classList.remove('open');window.__favPulled=1;say(n<0?t('rec.noCloud'):t('rec.done',n));notebookScreen()}}
// pestaña «Pendientes»: casos del día de esta semana sin resolver
function nbPendHTML(){const ks=dailyPend().reverse(),sv=getSave(),cur=sv&&sv.G&&sv.G.daily&&sv.G.daily.key;
  if(!ks.length)return`<div class="story"><p>${t('nb.noPend')}</p></div>`;
  return`<p class="note nbpendnote">${t('nb.pendNote')}</p>`+ks.map(k=>{const di=dailyInfo(keyDate(k));
    return`<article class="nbc open pend"><div class="nbp"><div class="nbq">?</div><span class="stamp">${t('nb.pendSt')}</span></div><div class="nbt"><small>${esc(di.label)} · ${esc(t('lv.diario'))}</small><h3>${esc(cap(di.teaser))}</h3><p>${di.mech?esc(di.mech)+'. ':''}${t('nb.pendTxt')}</p><div class="nbtools">${cur===k?`<button class="btn pri" data-cont>${t('home.continue')}</button>`:`<button class="btn pri" data-pend="${k}">${t('nb.pendPlay')}</button>`}</div></div></article>`}).join('')}
function notebookScreen(){comFavTidy();
  S=null;G=null;clearInterval(window.__mt);
  if(cloudFavs&&!window.__favPulled){window.__favPulled=1;favPull().then(n=>{if(n>0)notebookScreen()})}
  {const bb=store.get(BOOK_K,[]);let ch=0;bb.forEach((x,i)=>{if(!x.id){x.id='n'+i.toString(36)+(x.d||0).toString(36);ch=1}});const ids=new Set();bb.forEach((x,i)=>{if(ids.has(x.id)){x.id+='d'+i;ch=1}ids.add(x.id)});{const rank=x=>({closed:3,lost:2}[x.st||'closed']||1),best={};bb.forEach(x=>{if(!x.code)return;const k=x.code,o=best[k];if(!o||rank(x)>rank(o)||(rank(x)===rank(o)&&(x.d||0)>(o.d||0)))best[k]=x});
    const fav={};bb.forEach(x=>{if(x.code&&x.fav)fav[x.code]=1});const nb=bb.filter(x=>!x.code||best[x.code]===x);nb.forEach(x=>{if(x.code&&fav[x.code])x.fav=true});if(nb.length!==bb.length){bb.length=0;bb.push(...nb);ch=1}}
    if(ch)store.set(BOOK_K,bb)}
  const b=store.get(BOOK_K,[]).slice().reverse(),done=new Set(b.filter(x=>(x.st||'closed')==='closed').map(x=>x.sc).filter(Boolean)),all=AUTHORS.flatMap(([a,ks])=>ks);
  $('#app').innerHTML=`<div class="top"><div><h1>${t('nb.title')}</h1><div class="case">${t('nb.counts',b.filter(x=>(x.st||'closed')==='closed').length,b.filter(x=>x.st==='open'||x.st==='lost').length,b.filter(x=>x.fav).length)}</div></div><button class="btn" id="bBack">${t('backAria')}</button></div>
  <button class="btn nbcolbtn" id="bCol">${t('nb.col',done.size,all.length)}</button>
  <div id="nbw"><div class="nbtabs">${[['all',t('nb.tAll')],['closed',t('nb.tClosed')],['open',t('nb.tOpen')],['fav',t('nb.tFav')],['pend',t('nb.tPend',dailyPend().length)]].map(([k,l])=>`<button class="tab${k===nbF?' on':''}" data-nbf="${k}">${l}</button>`).join('')}${cloudFavs?`<span class="favnote" id="favSt">${t('nb.cloud')}<button class="lnk" id="bRec">${t('rec.title')}</button></span>`:''}</div>
  ${nbF==='pend'?'':nbFilterHTML(b)}
  <div class="nb">${nbF==='pend'?nbPendHTML():(()=>{const sv=getSave(),cur=sv&&sv.G&&sv.G.bookId,L=b.filter(nbMatch).filter(x=>nbF==='all'||(nbF==='fav'?x.fav:nbF==='open'?(x.st==='open'||x.st==='lost'||x.st==='saved'):(x.st||'closed')==='closed'));
    if(!L.length)return`<div class="story"><p>${Object.values(nbQ).some(Boolean)?t('nb.noMatch'):nbF==='fav'?t('nb.noFav'):nbF==='open'?t('nb.noOpen'):t('nb.none')}</p></div>`;
    return L.map((x,k)=>{const st=x.st||'closed',closed=st==='closed',dt=new Date(x.d).toLocaleDateString(langLoc(),{day:'numeric',month:'long',year:'numeric'});
      const tools=`${x.fav&&x.code&&comGone(x.code)?`<p class="nbm comgone">${t('nb.gone')}</p>`:''}<div class="nbtools">${x.code?`<button class="ccode" data-cp="${esc(x.code)}" title="${t('g.copyCode')}">${t('g.exp')} ${esc(x.code)}</button>`:''}<button class="star${x.fav?' on':''}" data-fav="${esc(x.id)}" ${x.code?'':'disabled'} aria-label="${t('nb.favAria')}" title="${x.code?t('nb.favT'):t('nb.noCode')}">${x.fav?'★':'☆'}</button>${st!=='closed'&&cur===x.id?`<button class="btn" data-cont>${t('home.continue')}</button>`:x.code?`<button class="btn" data-play="${esc(x.code)}">${closed?t('nb.replay'):t('nb.reopen')}</button>`:''}</div>`;
      if(!closed)return`<article class="nbc open"><div class="nbp"><div class="nbq">?</div><span class="stamp">${st==='lost'?t('nb.fled'):st==='saved'?t('nb.saved'):t('nb.open')}</span></div><div class="nbt"><small>${dt}${x.diff?' · '+esc(nbDiff(x)):''}</small><h3>${esc(x.title)}</h3><p>${st==='lost'?t('nb.lost'):st==='saved'?(x.com||/^COM-/.test(x.code)?t('nb.savedCom'):t('nb.savedFav')):t('nb.openCase')}</p>${tools}</div></article>`;
      return`<article class="nbc"><div class="nbp">${polaroid({...x.who,tag:x.who.tag,av:x.who.av},k)}<span class="stamp">${t('nb.guilty')}</span></div><div class="nbt"><small>${dt} · ${esc(nbDiff(x))}</small><h3>${esc(x.title)}</h3>
    <p>${tc('nb.killed',esc(pnT(x.who.name)),esc(vicT(x.victim)),esc(x.place),x.weapon?esc(wpnT(x.weapon)):'')}</p><p class="mot">${t('nb.motive',esc(motT(x.motive)))}</p>${x.brain?`<p class="nbm">${t('nb.brain',esc(x.brain),x.found)}</p>`:''}
    <p class="nbm">${x.relax?t('nb.noClock'):fmt(x.t)}${x.h?` · ${t('nHints',x.h)}`:t('nb.noHints')}${x.pts!=null?t('nb.pts',x.pts):''}</p>${tools}</div></article>`}).join('')})()}</div></div>`;
  $('#bCol').onclick=()=>{$('#mbox').innerHTML=`<h2>${t('nb.colTitle')}</h2><p class="note">${t('nb.colNote',done.size,all.length)}</p>${AUTHORS.map(([a,ks])=>`<h3 class="sec">${esc(a)}</h3><div class="nbcol">${ks.map(k=>`<span class="${done.has(k)?'on':''}">${done.has(k)?'✓ ':''}${esc(scTitle(k))}</span>`).join('')}</div>`).join('')}<div class="tools"><button class="btn" id="colX">${t('close')}</button></div>`;$('#modal').classList.add('open');$('#colX').onclick=()=>$('#modal').classList.remove('open')};
  $('#nbw').onchange=e=>{const q=e.target.closest('[data-nbq]');if(q){nbQ[q.dataset.nbq]=q.value;notebookScreen()}};
  $('#nbw').onclick=e=>{const tg=e.target;if(tg.closest('[data-nbclr]')){nbQ={tipo:'',dif:'',mec:'',est:''};notebookScreen();return}
    const f=tg.closest('[data-nbf]');if(f){nbF=f.dataset.nbf;notebookScreen();return}
    const cp=tg.closest('[data-cp]');if(cp){const c=cp.dataset.cp;try{navigator.clipboard.writeText(c).then(()=>say(t('g.copied',c)),()=>say(t('g.codeIs',c)))}catch(e){say(t('g.codeIs',c))}return}
    const fv=tg.closest('[data-fav]');if(fv&&!fv.disabled){const bb=store.get(BOOK_K,[]),e=bb.find(x=>x.id===fv.dataset.fav);if(e){const on=!e.fav,go=()=>{const b2=store.get(BOOK_K,[]);b2.forEach(x=>{if(x.code===e.code)x.fav=on});store.set(BOOK_K,b2);favSync();notebookScreen()};if(on)go();else comUnfav(e.code,go)}return}
    const pl=tg.closest('[data-play]');if(pl){playCode(pl.dataset.play);return}
    const pd=tg.closest('[data-pend]');if(pd){playDaily(pd.dataset.pend);return}
    if(tg.closest('[data-cont]')){resume();return}
    if(tg.closest('#bRec'))recoveryBox()};
  $('#bBack').onclick=start;scrollTo(0,0)}
/* ---------- estilos visuales ---------- */
/* idiomas: LANGS, langNow, langSet y t() están en src/i18n.js (fuera de este bloque) */
// nombres y descripciones de los estilos: theme.<k> y themeD.<k> en textos.js (los de aquí son la referencia en español)
const themeName=k=>I18N.ui.es['theme.'+k]?t('theme.'+k):k;
const THEME_K='murdoku-theme',THEMES_UI=[['clasico','Clásico','Biblioteca victoriana: pergamino, oro y retratos en sepia',['#17241d','#e8c766','#f3e8cf']],['noir','Cine negro','Gabardinas, pósits, polaroids e hilo rojo',['#121418','#c0392b','#f2e27d']],['cozy','Pastel','Colores pastel, dibujos amables y letra redonda',['#f3e9ee','#e8813a','#5b8fd6']],['cyber','Cyberpunk','Neón, implantes y lluvia ácida en la ciudad',['#070a12','#00e5ff','#ff2a6d']],['retro','Retro 80','Recreativas, cartuchos, cintas VHS y sintetizadores',['#120626','#ff4fd8','#ffd23f']],['pixel','Pixel 16 bits','Aventura gráfica de los 90: sprites, paleta limitada y verbos',['#262b44','#feae34','#63c74d']],['acuarela','Acuarela','Papel de algodón, manchas de color suave y trazo a pincel',['#f6f0e6','#c0504d','#8fb8cf']]];
function applyTheme(t,keep=true){t=THEMES_UI.some(x=>x[0]===t)||(!keep&&DAILY_STYLES.includes(t))?t:'clasico';window.MTHEME=t;document.body.className='t-'+t;setBoardTheme(t);if(keep)store.set(THEME_K,t)}
applyTheme(store.get(THEME_K,'clasico'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S&&S.cell>=0)closePop()});
start();
}

/* coloca los cuadros de diálogo donde está mirando el jugador (en escritorio el marco puede ser más alto que la pantalla) */
{let lastY=null;document.addEventListener('pointerdown',e=>{lastY=e.pageY},true);document.addEventListener('keydown',()=>{lastY=null},true);
 const tallF=vh=>vh>Math.max(screen.availHeight||0,900)+40;const m=document.getElementById('modal');let wasOpen=false;const unAnch=()=>{m.classList.remove('anch');m.style.height='';const bx=m.querySelector('.mbox');if(bx)bx.style.marginTop=''};
 new MutationObserver(()=>{const op=m.classList.contains('open');if(op===wasOpen)return;wasOpen=op;if(!op){unAnch();return}
   const vh=innerHeight,docH=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);
   if(docH<=vh*1.05&&vh<=Math.max(screen.availHeight||0,900)+40){unAnch();return}
   const box=m.querySelector('.mbox');if(!m.classList.contains('anch'))m.classList.add('anch');m.style.height=docH+'px';
   // marco más alto que la pantalla (escritorio): junto al toque; si no (móvil), centrado en lo que se ve
   const bh=box.offsetHeight,anchor=tallF(vh)&&lastY!=null?lastY:scrollY+vh/2;
   const top=Math.max(12,Math.min(docH-bh-12,anchor-bh/2));box.style.marginTop=top+'px';
   requestAnimationFrame(()=>box.scrollIntoView({block:'nearest'}))}).observe(m,{attributes:true,attributeFilter:['class']});
 new MutationObserver(()=>{if(m.classList.contains('anch')){const box=m.querySelector('.mbox');const docH=parseFloat(m.style.height)||0,bh=box.offsetHeight,vh=innerHeight;let t=parseFloat(box.style.marginTop)||0;
   if(!tallF(vh))t=Math.max(12,Math.min(docH-bh-12,scrollY+vh/2-bh/2));else if(t+bh>docH-12)t=Math.max(12,docH-bh-12);box.style.marginTop=t+'px'}}).observe(document.getElementById('mbox'),{childList:true});
}
