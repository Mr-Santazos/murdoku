/* ===================== CREADOR DE CASOS =====================
   Editor de casos propios: plano (habitaciones o zonas, suelos, muebles, casillas fuera del mapa),
   víctima y sospechosos con su colocación (la solución), historia y título; declaraciones automáticas
   con el generador (generateCustom), comprobación en vivo con solve y dificultad con estimateDiff.
   Los casos se guardan en este navegador (clave murdoku-creador). */
CFG.creador={...CFG.medio,given:true,label:'Creado'};
const ED_K='murdoku-creador',ED_MIN=5,ED_MAX=9;
const ED_INT=[['','Ninguno'],['lawn','Jardín'],['snow','Nieve'],['water','Agua'],['street','Calle'],['island','Playa'],['moor','Páramo'],['forest','Bosque'],['roofs','Tejados'],['sky','Cielo']];
const ED_OUT=[['bosqueBg','Bosque','el bosque'],['aldeaBg','Aldea','la aldea'],['ciudadBg','Ciudad','la manzana'],['puertoBg','Puerto','el puerto'],['cementerioBg','Cementerio','el cementerio'],['feriaBg','Feria','la feria']];
const ED_DRESS=[['','De hoy en día'],['mansion','Campo inglés'],['tren','Años veinte'],['barco','Crucero'],['gala','Noche de gala'],['victorian','Época victoriana']];
const ED_KINDS=[['facil','Fácil · 6×6'],['medio','Medio · 7×7'],['dificil','Difícil · 8×8'],['bosque','Bosque · 7×7'],['aldea','Aldea · 7×7'],['ciudad','Ciudad · 7×7'],['puerto','Puerto · 7×7'],['cementerio','Cementerio · 7×7'],['feria','Feria · 7×7']];
const ED_LV=['Fácil','Media','Difícil','Muy difícil'];
const ED_OUTZ=['claro','cabana','arroyo','pinar','campamento','plaza','pozoZ','herreria','huerto','iglesiaA','callejon','parque','cafeteria','quioscoZ','portal','muelle','lonja','barcas','faroZ','panteones','tumbas','capillaC','cipreses','carpas','noriaZ','puestos','caravanas'];
const ED_HOUSE=HOUSE.concat(['estudioM','billar','vestibulo','despensa','terraza']);
let ED=null,edTab='plano',edTool='rooms',edSel=0,edObj='silla',edErase=false,edWho=0,edChk=null,edBusy=false,edAltOn=false,edT=null,edPaint=null;
const edRand=()=>1+Math.floor(Math.random()*99999);
const edSeedRnd=()=>{rnd=mulberry(edRand()*7+Math.floor(Math.random()*1e4))};
const edLoad=()=>{const s=store.get(ED_K,null);return s&&Array.isArray(s.list)?s:{list:[]}};
function edSave(){if(!ED)return;ED.d=Date.now();ED.st=edChk?edChk.state:ED.st;const s=edLoad(),k=s.list.findIndex(x=>x.id===ED.id),c={...ED,clues:ED.clues.map(strip),reserve:ED.reserve.map(strip)};
  if(k>=0)s.list[k]=c;else s.list.unshift(c);s.list=s.list.slice(0,30);store.set(ED_K,s)}
const edTag=n=>String(n||'').trim().replace(/^(el|la|los|las|don|doña|fray|sor)\s+/i,'');
const edVTag=n=>{const w=edTag(n).split(/\s+/);return w[w.length-1]||'Víctima'};
const edIni=n=>(edTag(n)[0]||'?').toUpperCase();
const edLow=n=>String(n||'').trim().replace(/^(El|La|Los|Las|Don|Doña|Fray|Sor) /,m=>m.toLowerCase());
const edPlace=c=>c.place||(c.out?(ED_OUT.find(x=>x[0]===c.bg)||ED_OUT[0])[2]:'la casa');
function edAv(g,name,dress){const pk=a=>a[Math.floor(Math.random()*a.length)];const a={st:g==='f'?pk(['long','bun','bob']):pk(['short','beard','curly']),skin:pk(SKIN),hair:pk(HAIR),shirt:pk(SHIRT)};
  if(dress){SCEN.creador=SCEN.creador||{};const old=SCEN.creador.dress;SCEN.creador.dress=dress;edSeedRnd();a.o=dressFor('creador',name,g);SCEN.creador.dress=old}return a}
/* ---------- del caso guardado al objeto de partida ---------- */
function edScen(c){const out=!!c.out,place=edPlace(c);
  SCEN.creador={custom:true,title:c.title.trim()||'Caso sin título',author:c.test?'Prueba del creador':'',short:place,en:'en '+place,bg:out?c.bg:(c.bg||null),out,dress:c.dress||'',
    edge:out?OUT_EDGE('del mapa'):DEF_EDGE,edgeRule:out?OUT_RULE('del mapa'):'Una pared exterior es cualquier casilla en el borde del plano o junto a una casilla de fuera.',
    story:(dead,names)=>c.story.trim()||edStory(c,dead,names)};return SCEN.creador}
function edStory(c,dead,names){return`Han encontrado ${dead}. ${cap(c.out?'en '+edPlace(c):'en '+edPlace(c))} estaban ${names}. Sitúa a cada uno en el plano a partir de las declaraciones y descubre quién ${c.vic.g==='f'?'la':'lo'} mató.`}
function edPeople(c){return[{name:'La víctima',low:'la víctima',tag:cap(edVTag(c.vic.name)),g:c.vic.g,color:'#ece6df',bg:'#bdb4ae',av:c.vic.av}]
  .concat(c.ppl.map((x,k)=>({name:cap(x.name.trim()||'Sin nombre'),low:edLow(x.name)||'sin nombre',tag:cap(edTag(x.name)||'?'),g:x.g,ini:edIni(x.name),job:x.job.trim()||undefined,color:COLORS[k],bg:COLORS[k],av:x.av})))}
function edGame(c){const N=c.N,g={N,mask:c.mask.map(Boolean),room:c.room.slice(),rooms:c.rooms.map(r=>({th:r.th,n:r.n.slice()})),ov:{},hulls:[],doors:[],obj:c.obj.slice(),diff:'creador',scen:'creador',seed:c.seed||1,opts:{},custom:true};
  g.cells=range(N*N).filter(i=>g.mask[i]);g.people=edPeople(c);g.victim=c.vic.name.trim()||'la víctima';g.vg=c.vic.g;g.pos=c.pos.slice();
  g.radj=g.rooms.map(()=>[]);for(const i of g.cells)for(const j of nbs(N,i))if(g.mask[j]&&g.room[j]!==g.room[i]&&g.radj[g.room[i]]&&!g.radj[g.room[i]].includes(g.room[j]))g.radj[g.room[i]].push(g.room[j]);
  const vr=g.pos[0]>=0?g.room[g.pos[0]]:-1,inV=range(N).filter(p=>p&&g.pos[p]>=0&&g.room[g.pos[p]]===vr);g.murderer=inV.length===1?inV[0]:-1;
  g.clues=c.clues.map(strip);g.reserve=c.reserve.map(strip);edScen(c);return g}
/* ---------- casos nuevos ---------- */
function edBlank(N,out){edSeedRnd();const th=out?'claro':'salon',ppl=NAME_POOL(N-1).map(([n,g])=>({name:n,g,job:'',av:null})),v=pick(VICTIMS);
  const c={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),v:1,title:'',story:'',place:'',N,out:!!out,bg:out?'bosqueBg':'',dress:'',
    mask:Array(N*N).fill(1),room:Array(N*N).fill(0),rooms:[{th,n:THEMES[th].n.slice()}],obj:Array(N*N).fill(null),
    vic:{name:v[0],g:v[2],av:null},ppl,pos:Array(N).fill(-1),clues:[],reserve:[],target:'medio',seed:edRand(),d:Date.now()};
  c.vic.av=edAv(c.vic.g,c.vic.name,'');c.ppl.forEach(x=>x.av=edAv(x.g,x.name,''));return c}
function edFromGame(g,kind){const N=g.N,sc=g.scen?SCEN[g.scen]:null,out=!!(sc&&sc.out);
  const c={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),v:1,title:sc?sc.title:'Un crimen en la casa',story:'',place:sc?sc.short:'',N,out,bg:out?sc.bg:'',dress:sc&&sc.dress||'',
    mask:g.mask.map(x=>x?1:0),room:g.room.slice(),rooms:g.rooms.map(r=>({th:r.th,n:r.n.slice()})),obj:g.obj.map(o=>o==='testigo'||o==='sangre'?null:o),
    vic:{name:g.victim,g:g.vg,av:g.people[0].av},ppl:g.people.slice(1).map(x=>({name:x.name,g:x.g,job:x.job||'',av:x.av})),pos:g.pos.slice(0,N),
    clues:g.clues.filter(x=>!x.lie&&x.t!=='wit'&&x.t!=='ev'&&x.t!=='was').map(strip),reserve:(g.reserve||[]).map(strip),target:CFG[kind]?kind:'medio',seed:g.seed,from:kind,d:Date.now()};
  if(!c.clues.some(x=>x.t==='given'))c.clues.unshift({t:'given',p:0,cell:c.pos[0]});return c}
/* ---------- comprobaciones ---------- */
function edIssues(c){const N=c.N,L=[],P=edPeople(c),nm2=p=>P[p].low;
  if(c.rooms.length<2)L.push(['err',`Pinta al menos dos ${c.out?'zonas':'habitaciones'}: el asesino tiene que estar a solas con la víctima y los demás, en otra parte.`]);
  const un=range(N).filter(p=>c.pos[p]<0);if(un.length)L.push(['err',un.length===N?'Coloca a la víctima y a los sospechosos en el plano (herramienta «Personas»).':`Falta colocar a ${un.map(nm2).join(', ')}.`]);
  for(let p=0;p<N;p++)for(let q=p+1;q<N;q++){const a=c.pos[p],b=c.pos[q];if(a<0||b<0)continue;
    if(Math.floor(a/N)===Math.floor(b/N))L.push(['err',`${cap(nm2(p))} y ${nm2(q)} están en la misma fila.`]);if(a%N===b%N)L.push(['err',`${cap(nm2(p))} y ${nm2(q)} están en la misma columna.`])}
  range(N).forEach(p=>{const i=c.pos[p];if(i>=0&&c.obj[i]&&!canStand(c.obj[i]))L.push(['err',`${cap(nm2(p))} está sobre ${OB[c.obj[i]][1]}, que no se puede pisar.`])});
  if(c.pos[0]>=0){const vr=c.room[c.pos[0]],k=range(N).filter(p=>p&&c.pos[p]>=0&&c.room[c.pos[p]]===vr).length;
    if(!k&&!un.length)L.push(['err','Nadie acompaña a la víctima: el asesino tiene que estar en su misma '+(c.out?'zona':'habitación')+'.']);
    if(k>1)L.push(['err',`Hay ${k} sospechosos en ${c.out?'la zona':'la habitación'} de la víctima; tiene que haber solo uno, el asesino.`])}
  if(!c.vic.name.trim())L.push(['err','La víctima no tiene nombre.']);if(c.ppl.some(x=>!x.name.trim()))L.push(['err','Hay sospechosos sin nombre.']);
  const ini={};P.slice(1).forEach(x=>{(ini[x.ini]=ini[x.ini]||[]).push(x.name)});Object.values(ini).forEach(v=>{if(v.length>1)L.push(['warn',`${v.join(' y ')} empiezan por la misma letra: sus peones serán iguales.`])});
  c.rooms.forEach((rm,R)=>{const cells=range(N*N).filter(i=>c.mask[i]&&c.room[i]===R);if(!cells.length)return;const seen=new Set([cells[0]]),st=[cells[0]];
    while(st.length){const x=st.pop();for(const j of nbs(N,x))if(c.mask[j]&&c.room[j]===R&&!seen.has(j)){seen.add(j);st.push(j)}}
    if(seen.size<cells.length)L.push(['warn',`${cap(rm.n[0]+' '+rm.n[1])} está partid${rm.n[0]==='la'||rm.n[0]==='las'?'a':'o'} en varios trozos; quien juegue lo verá como una sola ${c.out?'zona':'habitación'}.`])});
  return L}
function edCheck(){const c=ED,iss=edIssues(c),err=iss.filter(x=>x[0]==='err');const r={iss,state:'err',false:[]};
  if(err.length){edChk=r;return r}
  const g=edGame(c),cl=g.clues;r.false=c.clues.map((x,k)=>holds(g,x,c.pos)?-1:k).filter(k=>k>=0);
  if(cl.filter(x=>x.t!=='given').length===0){r.state='nocl';edChk=r;return r}
  const s=solve(g,cl.map(strip),2,90000);
  if(!s.complete){r.state='big'}
  else if(s.count===0)r.state='none';
  else{const same=a=>a.every((v,k)=>v===c.pos[k]);
    if(s.count===1)r.state=same(s.sols[0])?'ok':'other';else r.state='multi';
    r.alt=s.sols.find(a=>!same(a))||null}
  if(r.state==='ok'){r.est=estimateDiff(g,cl.map(strip))}
  edChk=r;return r}
const ED_ST={ok:['ok','✓ Solución única'],multi:['warn','⚠ Hay más de una solución'],none:['err','✕ Las declaraciones se contradicen'],other:['err','✕ La única solución no es la tuya'],
  nocl:['warn','Faltan las declaraciones'],big:['warn','⚠ Demasiadas posibilidades'],err:['err','✕ El plano no está completo']};
function edStatusHTML(){const r=edChk;if(!r)return'';const[k,t]=ED_ST[r.state];
  const sub=r.state==='err'?esc(r.iss.find(x=>x[0]==='err')[1]):r.state==='ok'?`Dificultad estimada: <b>${ED_LV[r.est.level-1]}</b>`:r.state==='nocl'?'Pulsa «Generar declaraciones»':r.state==='multi'?'Añade o cambia declaraciones':r.state==='big'?'Añade declaraciones para poder comprobarlo':'Revisa las declaraciones marcadas';
  return`<button class="edst ${k}" id="edSt"><b>${t}</b><span>${sub}</span></button>`}
function edRecheck(now){clearTimeout(edT);const go=()=>{edCheck();edSave();const s=$('#edStW');if(s)s.innerHTML=edStatusHTML();if(edTab==='decl'||edTab==='probar')edPane()};if(now)go();else edT=setTimeout(go,260)}
/* ---------- tablero del editor ---------- */
function edBoardHTML(c,place,mark){G=edGame(c);const N=c.N,bad=new Set();
  for(let p=0;p<N;p++)for(let q=p+1;q<N;q++){const a=place[p],b=place[q];if(a>=0&&b>=0&&(Math.floor(a/N)===Math.floor(b/N)||a%N===b%N)){bad.add(p);bad.add(q)}}
  place.forEach((i,p)=>{if(i>=0&&c.obj[i]&&!canStand(c.obj[i]))bad.add(p)});
  let s=boardSVG(G,place,{bad});let o=`<g transform="translate(${PAD} ${PAD})"><defs><pattern id="edhat" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="rgba(20,16,20,.18)"/><path d="M0 0v12" stroke="rgba(255,255,255,.35)" stroke-width="2.5"/></pattern></defs>`;
  for(let i=0;i<N*N;i++){const x=(i%N)*CS,y=Math.floor(i/N)*CS;
    if(!c.mask[i])o+=`<rect x="${x+2}" y="${y+2}" width="${CS-4}" height="${CS-4}" fill="url(#edhat)" stroke="rgba(255,255,255,.55)" stroke-dasharray="5 4" stroke-width="1.5"/>`;
    else if(edTab==='plano'&&edTool==='rooms'&&c.room[i]===edSel)o+=`<rect x="${x+2}" y="${y+2}" width="${CS-4}" height="${CS-4}" fill="rgba(255,214,64,.30)" stroke="#e0a800" stroke-width="3" stroke-dasharray="8 5"/>`;
    if(mark&&mark.has(i))o+=`<circle cx="${x+CS/2}" cy="${y+CS/2}" r="27" fill="none" stroke="#e8263c" stroke-width="4" stroke-dasharray="6 4"/>`}
  for(let i=0;i<N*N;i++){const x=(i%N)*CS,y=Math.floor(i/N)*CS;o+=`<rect data-c="${i}" x="${x}" y="${y}" width="${CS}" height="${CS}" fill="transparent"/>`}
  return s.slice(0,s.lastIndexOf('</svg>'))+o+'</g></svg>'}
function edDrawBoard(){const b=$('#edBoard');if(b)b.innerHTML=edBoardHTML(ED,ED.pos)}
/* ---------- cambios sobre el plano ---------- */
function edCleanRooms(){const c=ED;let R=c.rooms.length;
  while(R--){if(R===edSel&&c.rooms.length>1)continue;if(c.rooms.length>1&&!c.room.some((x,i)=>c.mask[i]&&x===R))edDropRoom(R)}
  if(edSel>=c.rooms.length)edSel=c.rooms.length-1}
function edDropRoom(R){const c=ED;c.rooms.splice(R,1);c.room=c.room.map(x=>x===R?-1:x>R?x-1:x);
  c.clues=c.clues.filter(x=>x.R!==R).map(x=>x.R!=null&&x.R>R?{...x,R:x.R-1}:x);c.reserve=c.reserve.filter(x=>x.R!==R).map(x=>x.R!=null&&x.R>R?{...x,R:x.R-1}:x);if(edSel>R)edSel--;
  // casillas huérfanas: a la sala de un vecino
  for(let t=0;t<c.N*c.N&&c.room.some((x,i)=>c.mask[i]&&x<0);t++)c.room.forEach((x,i)=>{if(c.mask[i]&&x<0){const n=nbs(c.N,i).find(j=>c.mask[j]&&c.room[j]>=0);if(n!==undefined)c.room[i]=c.room[n]}});
  c.room=c.room.map((x,i)=>c.mask[i]&&x<0?0:x)}
function edSetPos(p,i){const c=ED,o=c.pos.indexOf(i);if(o>=0&&o!==p)c.pos[o]=-1;c.pos[p]=i;const gc=c.clues.find(x=>x.t==='given');if(p===0&&gc)gc.cell=i}
function edApply(i,first){const c=ED,N=c.N;
  if(edTool==='rooms'){if(!c.mask[i]){if(first)say('Esa casilla está fuera del mapa: actívala con «Fuera del mapa».',true);return false}if(c.room[i]===edSel)return false;c.room[i]=edSel;return true}
  if(edTool==='mask'){if(first)edPaint.to=!c.mask[i];const to=edPaint.to;if(!!c.mask[i]===to)return false;
    if(!to){if(c.mask.filter(Boolean).length<=1)return false;c.mask[i]=0;c.room[i]=-1;c.obj[i]=null;const p=c.pos.indexOf(i);if(p>=0)c.pos[p]=-1}
    else{c.mask[i]=1;const n=nbs(N,i).find(j=>c.mask[j]&&c.room[j]>=0);c.room[i]=n!==undefined?c.room[n]:Math.min(edSel,c.rooms.length-1)}return true}
  if(!first)return false;
  if(!c.mask[i]){say('Esa casilla está fuera del mapa.',true);return false}
  if(edTool==='obj'){const p=c.pos.indexOf(i);
    if(edErase||c.obj[i]===edObj){if(!c.obj[i])return false;c.obj[i]=null;return true}
    if(p>=0&&!canStand(edObj)){say(`Ahí está ${edPeople(c)[p].low}: primero quítal${edPeople(c)[p].g==='f'?'a':'o'} o elige algo que se pueda pisar.`,true);return false}
    c.obj[i]=edObj;return true}
  if(edTool==='ppl'){if(c.obj[i]&&!canStand(c.obj[i])){say(`Ahí hay ${OB[c.obj[i]][1]}: nadie puede estar encima.`,true);return false}
    if(c.pos[edWho]===i){c.pos[edWho]=-1;return true}edSetPos(edWho,i);
    const nx=range(N).map(k=>(edWho+1+k)%N).find(p=>c.pos[p]<0);if(nx!==undefined)edWho=nx;return true}
  return false}
function edBindBoard(){const b=$('#edBoard');if(!b)return;
  const cellAt=e=>{const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest&&el.closest('#edBoard [data-c]');return t?+t.dataset.c:-1};
  b.onpointerdown=e=>{const i=cellAt(e);if(i<0)return;say('');edPaint={last:i,ch:false};const ch=edApply(i,true);edPaint.ch=ch;if(ch)edDrawBoard();
    if(edTool==='rooms'||edTool==='mask'){try{b.setPointerCapture(e.pointerId)}catch(x){}}else{edEnd()}};
  b.onpointermove=e=>{if(!edPaint||(edTool!=='rooms'&&edTool!=='mask'))return;const i=cellAt(e);if(i<0||i===edPaint.last)return;edPaint.last=i;if(edApply(i,false)){edPaint.ch=true;edDrawBoard()}e.preventDefault()};
  const edEnd=()=>{if(!edPaint)return;const ch=edPaint.ch;edPaint=null;if(ch){edCleanRooms();edDrawBoard();edPanel();edRecheck()}};
  b.onpointerup=edEnd;b.onpointercancel=edEnd}
/* ---------- pantallas ---------- */
function creadorHome(){S=null;G=null;clearInterval(window.__mt);ED=null;const L=edLoad().list;
  $('#app').innerHTML=`<div class="top"><div><h1>Creador de casos</h1><div class="case">Diseña un caso, comprueba que tiene una sola solución y juégalo</div></div><button class="btn" id="edHome">Volver</button></div>
  <div class="menu edmenu"><button class="hm" id="edNew"><b>Caso en blanco ›</b><span>Elige el tamaño y dibuja el plano desde cero</span></button>
  <button class="hm" id="edGen"><b>Partir de un caso generado ›</b><span>El juego crea un caso con una semilla y tú lo retocas</span></button></div>
  <h2 class="sec">Tus casos</h2>${L.length?`<div class="edlist">${L.map(x=>`<article class="edcase"><div class="edth">${edThumb(x)}</div><div><h3>${esc(x.title.trim()||'Caso sin título')}</h3><small>${x.N}×${x.N} · ${x.out?'exterior':'interior'} · ${new Date(x.d).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}${x.st?' · '+(x.st==='ok'?'✓ listo':'en obras'):''}</small>
    <div class="nbtools"><button class="btn pri" data-eo="${x.id}">Abrir</button><button class="btn" data-ec="${x.id}">Duplicar</button><button class="btn" data-ex="${x.id}">Borrar</button></div></div></article>`).join('')}</div>`:'<div class="story"><p>Todavía no has creado ningún caso. Se guardan solos en este navegador mientras los editas.</p></div>'}`;
  $('#edHome').onclick=()=>{start();scrollTo(0,0)};
  $('#edNew').onclick=edNewSheet;$('#edGen').onclick=edGenSheet;
  $('#app').querySelectorAll('[data-eo],[data-ec],[data-ex]').forEach(b=>b.onclick=()=>{const s=edLoad(),id=b.dataset.eo||b.dataset.ec||b.dataset.ex,x=s.list.find(y=>y.id===id);if(!x)return;
    if(b.dataset.eo)edOpen(JSON.parse(JSON.stringify(x)));
    else if(b.dataset.ec){const y=JSON.parse(JSON.stringify(x));y.id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);y.title=(y.title.trim()||'Caso sin título')+' (copia)';s.list.unshift(y);store.set(ED_K,s);creadorHome()}
    else confirmBox('¿Borrar el caso?',`«${esc(x.title.trim()||'Caso sin título')}» se borrará de este navegador y no se puede deshacer.`,'Borrar','Cancelar',()=>{const s2=edLoad();s2.list=s2.list.filter(y=>y.id!==id);store.set(ED_K,s2);creadorHome()})});
  scrollTo(0,0)}
function edThumb(c){try{const g=edGame(c);return boardSVG(g,c.pos,{})}catch(e){return''}}
function edNewSheet(){sheetStack=[];let N=7,out=false;
  const body=()=>`<p>Después podrás cambiarlo todo.</p><h3 class="sec">Tamaño del tablero</h3><div class="edseg" id="esN">${range(ED_MAX-ED_MIN+1).map(k=>k+ED_MIN).map(n=>`<button class="tab${n===N?' on':''}" data-n="${n}">${n}×${n}</button>`).join('')}</div>
    <p class="note">${N} filas y ${N} columnas: la víctima y ${N-1} sospechosos, uno por fila y columna.</p>
    <h3 class="sec">Tipo de mapa</h3><div class="edseg" id="esO"><button class="tab${out?'':' on'}" data-o="0">Interior</button><button class="tab${out?' on':''}" data-o="1">Exterior</button></div>
    <p class="note">${out?'Zonas al aire libre separadas por sendas; las cubiertas (cabaña, iglesia…) llevan muros.':'Habitaciones separadas por muros, como una casa.'}</p>
    <div class="tools"><button class="btn pri big" id="esGo">Crear el caso ▶</button></div>`;
  const draw=()=>{sheet('Caso en blanco',body());$('#esN').onclick=e=>{const b=e.target.closest('[data-n]');if(b){N=+b.dataset.n;draw()}};$('#esO').onclick=e=>{const b=e.target.closest('[data-o]');if(b){out=b.dataset.o==='1';draw()}};
    $('#esGo').onclick=()=>{closeSheet();edOpen(edBlank(N,out))}};draw()}
function edGenSheet(){sheetStack=[];let kind='medio',seed=edRand();
  const draw=()=>{sheet('Partir de un caso generado',`<p>Elige el tipo de caso y una semilla. Con la misma semilla sale siempre el mismo caso.</p>
    <h3 class="sec">Tipo</h3><div class="edseg wrap" id="egK">${ED_KINDS.map(([k,l])=>`<button class="tab${k===kind?' on':''}" data-k="${k}">${l}</button>`).join('')}</div>
    <h3 class="sec">Semilla</h3><div class="edrow"><input id="egS" class="codein" inputmode="numeric" maxlength="5" value="${String(seed).padStart(5,'0')}" aria-label="Semilla"><button class="btn" id="egR" aria-label="Otra semilla al azar">🎲</button></div><p class="cerr" id="egE" role="alert"></p>
    <div class="tools"><button class="btn pri big" id="egGo">Generar y editar ▶</button></div>`);
    $('#egK').onclick=e=>{const b=e.target.closest('[data-k]');if(b){seed=+$('#egS').value||seed;kind=b.dataset.k;draw()}};
    $('#egR').onclick=()=>{seed=edRand();$('#egS').value=String(seed).padStart(5,'0')};
    $('#egGo').onclick=async()=>{const v=$('#egS').value.trim();if(!/^\d{1,5}$/.test(v)||+v<1){$('#egE').textContent='La semilla son cinco cifras, de 00001 a 99999.';return}
      seed=+v;$('#egGo').disabled=true;$('#egGo').textContent='Generando…';
      const g=CFG[kind]?await genAsync([kind,seed,undefined,{}]):await genAsync(['diario',seed,kind,{}]);closeSheet();
      const c=edFromGame(g,kind);c.title=c.title+' · '+String(seed).padStart(5,'0');edOpen(c)}};draw()}
function edOpen(c){ED=c;edTab='plano';edTool='rooms';edSel=0;edWho=0;edAltOn=false;edChk=null;
  if(!c.ppl.every(x=>x.av))c.ppl.forEach(x=>{if(!x.av)x.av=edAv(x.g,x.name,c.dress)});
  edCheck();edSave();edScreen();scrollTo(0,0)}
function edBack(){if(!ED){creadorHome();return}G=null;S=null;edTab='probar';edScreen();scrollTo(0,0)}
const ED_TABS=[['plano','Plano'],['gente','Personas'],['historia','Historia'],['decl','Declaraciones'],['probar','Probar']];
function edScreen(){const c=ED;
  $('#app').innerHTML=`<div class="top"><div><h1 class="edh1">${esc(c.title.trim()||'Caso sin título')}</h1><div class="case">Creador de casos · ${c.N}×${c.N} · ${c.out?'exterior':'interior'}</div></div><button class="btn" id="edExit">Salir</button></div>
  <nav class="edtabs" role="tablist">${ED_TABS.map(([k,l])=>`<button class="tab${k===edTab?' on':''}" data-et="${k}" role="tab" aria-selected="${k===edTab}">${l}</button>`).join('')}</nav><div class="edsticky" id="edStW">${edStatusHTML()}</div>
  <div id="edPane"></div><div class="status" id="status" role="status"></div>`;
  $('#edExit').onclick=()=>{edSave();creadorHome()};
  $('#app').querySelector('.edtabs').onclick=e=>{const b=e.target.closest('[data-et]');if(!b)return;edTab=b.dataset.et;$('#app').querySelectorAll('[data-et]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});say('');edPane()};
  $('#edStW').onclick=e=>{if(e.target.closest('#edSt')&&edTab!=='decl'){edTab='decl';edScreen()}};
  edPane()}
function edPane(){const p=$('#edPane');if(!p)return;p.onclick=p.oninput=null;edScen(ED);
  if(edTab==='plano')edPlano(p);else if(edTab==='gente')edGente(p);else if(edTab==='historia')edHistoria(p);else if(edTab==='decl')edDecl(p);else edProbar(p)}
/* ---- pestaña Plano ---- */
function edPlano(p){const c=ED;
  p.innerHTML=`<div class="edtools" role="toolbar">${[['rooms',c.out?'Zonas':'Habitaciones'],['obj','Muebles'],['mask','Fuera del mapa'],['ppl','Personas']].map(([k,l])=>`<button class="tab${k===edTool?' on':''}" data-tool="${k}">${l}</button>`).join('')}</div>
  <div class="board edboard${edTool==='rooms'||edTool==='mask'?' paint':''}" id="edBoard"></div><div id="edPanel" class="edpanel"></div>
  <details class="rules edset"${c.clues.length?'':' open'}><summary>Tablero: tamaño, tipo y alrededores</summary>
   <div class="edrow"><span>Tamaño</span><button class="btn sm" id="edNm" ${c.N<=ED_MIN?'disabled':''} aria-label="Más pequeño">−</button><b>${c.N}×${c.N}</b><button class="btn sm" id="edNp" ${c.N>=ED_MAX?'disabled':''} aria-label="Más grande">+</button></div>
   <div class="edrow"><span>Tipo</span><div class="edseg" id="edOut"><button class="tab${c.out?'':' on'}" data-o="0">Interior</button><button class="tab${c.out?' on':''}" data-o="1">Exterior</button></div></div>
   <div class="edrow"><span>Alrededores</span><select id="edBg" class="edin">${(c.out?ED_OUT:ED_INT).map(([k,l])=>`<option value="${k}"${k===c.bg?' selected':''}>${l}</option>`).join('')}</select></div>
   <p class="note">Las casillas de fuera del mapa ${c.out?'se rellenan con el paisaje elegido.':'muestran los alrededores; con «Ninguno» quedan vacías.'} En interior, el borde del plano son paredes exteriores; en exterior, es el linde del mapa.</p></details>`;
  edDrawBoard();edBindBoard();edPanel();
  p.querySelector('.edtools').onclick=e=>{const b=e.target.closest('[data-tool]');if(!b)return;edTool=b.dataset.tool;say('');edPlano(p)};
  const rs=d=>{const n=c.N+d;if(n<ED_MIN||n>ED_MAX)return;const go=()=>{edResize(n);edScreen()};if(c.clues.length>1)confirmBox('¿Cambiar el tamaño?','Se borrarán las declaraciones y habrá que volver a generarlas.','Cambiar','Cancelar',go);else go()};
  $('#edNm').onclick=()=>rs(-1);$('#edNp').onclick=()=>rs(1);
  $('#edOut').onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;const o=b.dataset.o==='1';if(o===c.out)return;c.out=o;c.bg=o?'bosqueBg':'';if(c.place&&/^(la casa|el bosque|la aldea|la manzana|el puerto|el cementerio|la feria)$/.test(c.place))c.place='';edRecheck(true);edScreen()};
  $('#edBg').onchange=e=>{c.bg=e.target.value;edSave();edDrawBoard()}}
function edPanel(){const c=ED,p=$('#edPanel');if(!p)return;
  if(edTool==='rooms'){p.innerHTML=`<p class="tipb">Elige ${c.out?'una zona':'una habitación'} y pinta las casillas arrastrando el dedo por el plano. Vuelve a tocarla para cambiarle el nombre o el suelo.</p>
    <div class="edchips">${c.rooms.map((rm,R)=>{const n=c.room.filter((x,i)=>c.mask[i]&&x===R).length;return`<button class="edchip${R===edSel?' on':''}" data-r="${R}"><i style="background:linear-gradient(135deg,${THEMES[rm.th].c[0]} 50%,${THEMES[rm.th].c[1]} 50%)"></i><b>${esc(rm.n[2])}</b><small>${n}</small></button>`}).join('')}<button class="edchip add" id="edRadd">+ Nueva</button></div>
    <div class="tools"><button class="btn" id="edRed">Editar ${esc(c.rooms[edSel].n[2])}</button>${c.rooms.length>1?`<button class="btn" id="edRdel">Borrar</button>`:''}</div>`;
    p.querySelector('.edchips').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const R=+b.dataset.r;if(R===edSel){edRoomSheet(R);return}edSel=R;edCleanRooms();edDrawBoard();edPanel()};
    $('#edRadd').onclick=()=>{const used=new Set(c.rooms.map(r=>r.th)),list=c.out?ED_OUTZ.filter(k=>!THEMES[k].wet):ED_HOUSE,th=list.find(k=>!used.has(k))||list[0];
      c.rooms.push({th,n:THEMES[th].n.slice()});edSel=c.rooms.length-1;edDrawBoard();edPanel();say(`Pinta ahora las casillas de ${THEMES[th].n[0]} ${THEMES[th].n[1]}.`)};
    $('#edRed').onclick=()=>edRoomSheet(edSel);
    const d=$('#edRdel');if(d)d.onclick=()=>confirmBox('¿Borrar '+esc(c.rooms[edSel].n[0]+' '+c.rooms[edSel].n[1])+'?','Sus casillas pasan a la sala vecina y se quitan las declaraciones que hablaban de ella.','Borrar','Cancelar',()=>{edDropRoom(edSel);edCleanRooms();edPlano($('#edPane'));edRecheck(true)})}
  else if(edTool==='obj'){const th=THEMES[c.rooms[edSel]?c.rooms[edSel].th:'salon'],sug=[...new Set((th.must||[]).concat(Object.keys(th.b||{}),Object.keys(th.s||{}),Object.keys(c.obj.reduce((a,o)=>(o&&(a[o]=1),a),{}))))].filter(o=>OB[o]&&o!=='testigo'&&o!=='sangre');
    if(!sug.includes(edObj))sug.unshift(edObj);
    p.innerHTML=`<p class="tipb">${edErase?'Toca un mueble del plano para quitarlo.':`Toca una casilla para poner <b>${esc(OB[edObj][1])}</b> (${OB[edObj][3]?'se puede pisar':'bloquea la casilla'}); tócala otra vez para quitarlo.`}</p>
    <div class="edobjs"><button class="edo${edErase?' on':''}" data-oe="1"><span class="ic">⌫</span><small>Goma</small></button>${sug.slice(0,14).map(o=>`<button class="edo${!edErase&&o===edObj?' on':''}" data-o="${o}" title="${esc(OB[o][0])}"><svg viewBox="0 0 60 60">${OB[o][4]}</svg><small>${esc(OB[o][0])}</small>${OB[o][3]?'<i class="st">pisable</i>':''}</button>`).join('')}<button class="edo more" id="edOall"><span class="ic">…</span><small>Todos</small></button></div>`;
    p.querySelector('.edobjs').onclick=e=>{const b=e.target.closest('[data-o],[data-oe]');if(!b)return;if(b.dataset.oe){edErase=!edErase}else{edObj=b.dataset.o;edErase=false}edPanel()};
    $('#edOall').onclick=edObjSheet}
  else if(edTool==='mask'){p.innerHTML=`<p class="tipb">Toca o arrastra para sacar casillas del mapa (rayadas) o volver a meterlas. Sirven para dar forma al plano: una L, un patio, un río…</p>`}
  else{const P=edPeople(c);p.innerHTML=`<p class="tipb">Esta es la <b>solución</b> del caso. Elige a alguien y toca su casilla: una persona por fila y por columna, y el asesino a solas con la víctima en su ${c.out?'zona':'habitación'}.</p>
    <div class="edchips ppl">${P.map((x,k)=>`<button class="edchip${k===edWho?' on':''}" data-w="${k}"><span class="mi">${avatarSVG(x)}</span><b>${esc(k?x.tag:'Víctima')}</b><small>${c.pos[k]>=0?cellTxt(c.pos[k]):'—'}</small></button>`).join('')}</div>
    <div class="tools"><button class="btn" id="edRandP">Colocar al azar</button><button class="btn" id="edClrP">Quitar a todos</button></div>`;
    p.querySelector('.edchips').onclick=e=>{const b=e.target.closest('[data-w]');if(b){edWho=+b.dataset.w;edPanel()}};
    $('#edRandP').onclick=()=>{if(!edRandPos())say(c.rooms.length<2?`Primero pinta al menos dos ${c.out?'zonas':'habitaciones'}.`:'No he encontrado ninguna colocación válida: deja más casillas libres o cambia las '+(c.out?'zonas.':'habitaciones.'),true);else{edDrawBoard();edPanel();edRecheck(true)}};
    $('#edClrP').onclick=()=>{c.pos=c.pos.map(()=>-1);edWho=0;edDrawBoard();edPanel();edRecheck(true)}}}
function edRandPos(){const c=ED,g=edGame(c);g.blk=c.obj.map(o=>!!o&&!canStand(o));edSeedRnd();
  for(let t=0;t<400;t++){const s=placeSolution(g);if(!s)return false;const vr=c.room[s[0]];if(s.filter(i=>c.room[i]===vr).length!==2)continue;c.pos=s;const gc=c.clues.find(x=>x.t==='given');if(gc)gc.cell=s[0];return true}return false}
function edResize(N){const c=ED,N0=c.N,m=[],r=[],o=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(y<N0&&x<N0){const j=y*N0+x;m[i]=c.mask[j];r[i]=c.room[j];o[i]=c.obj[j]}else{const j=Math.min(y,N0-1)*N0+Math.min(x,N0-1);m[i]=1;r[i]=c.mask[j]?c.room[j]:0;o[i]=null}}
  c.pos=c.pos.slice(0,N).map(i=>{if(i<0)return-1;const y=Math.floor(i/N0),x=i%N0;return y<N&&x<N?y*N+x:-1});while(c.pos.length<N)c.pos.push(-1);
  if(N>N0){edSeedRnd();const used=new Set(c.ppl.map(x=>edIni(x.name)));const pool=shuffle(NAMES.filter(([n])=>!used.has(edIni(n))));for(let k=N0;k<N;k++){const x=pool.find(([n])=>!used.has(edIni(n)))||pick(NAMES);used.add(edIni(x[0]));c.ppl.push({name:x[0],g:x[1],job:'',av:edAv(x[1],x[0],c.dress)})}}
  else c.ppl=c.ppl.slice(0,N-1);
  Object.assign(c,{N,mask:m,room:r,obj:o,clues:[],reserve:[]});edWho=Math.min(edWho,N-1);edCleanRooms();edRecheck(true)}
function edRoomSheet(R){const c=ED,rm=c.rooms[R];sheetStack=[];
  const grp=(t,ks)=>`<h3 class="sec">${t}</h3><div class="edfl">${ks.map(k=>{const T=THEMES[k];return`<button class="${k===rm.th?'on':''}" data-th="${k}"><svg viewBox="0 0 60 60"><defs>${patDef('edsw'+k,T.f,T.c)}</defs><rect width="60" height="60" fill="url(#edsw${k})"/></svg><small>${esc(T.n[2])}</small></button>`}).join('')}</div>`;
  const others=Object.keys(THEMES).filter(k=>!ED_HOUSE.includes(k)&&!ED_OUTZ.includes(k));
  sheet(c.out?'Zona':'Habitación',`<div class="edrow"><span>Nombre</span><select id="erA" class="edin sm">${['el','la','los','las'].map(a=>`<option${a===rm.n[0]?' selected':''}>${a}</option>`).join('')}</select><input id="erN" class="edin" value="${esc(rm.n[1])}" maxlength="28" placeholder="biblioteca"></div>
    <div class="edrow"><span>Rótulo</span><input id="erL" class="edin" value="${esc(rm.n[2])}" maxlength="18" placeholder="Biblioteca"></div>
    <p class="note">El nombre sale en las declaraciones («estaba en ${esc(rm.n[0]+' '+rm.n[1])}»); el rótulo, en el plano.</p>
    <p>Tipo y suelo: al elegir uno cambian el suelo y, si no los has tocado, el nombre y el rótulo.${c.out?' Las zonas cubiertas (cabaña, iglesia…) se dibujan con muros.':''}</p>
    ${c.out?grp('Al aire libre',ED_OUTZ)+grp('Casa',ED_HOUSE):grp('Casa',ED_HOUSE)+grp('Al aire libre',ED_OUTZ)}${grp('Otros lugares',others)}
    <div class="tools"><button class="btn pri" id="erOk">Hecho</button></div>`);
  const upd=()=>{rm.n=[$('#erA').value,$('#erN').value.trim()||THEMES[rm.th].n[1],$('#erL').value.trim()||cap($('#erN').value.trim())||THEMES[rm.th].n[2]]};
  $('#mbox').querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const old=THEMES[rm.th].n,k=b.dataset.th,touched=$('#erN').value.trim()!==old[1];rm.th=k;
    if(!touched){$('#erA').value=THEMES[k].n[0];$('#erN').value=THEMES[k].n[1];$('#erL').value=THEMES[k].n[2]}else if($('#erL').value.trim()===old[2])$('#erL').value=THEMES[k].n[2];
    $('#mbox').querySelectorAll('[data-th]').forEach(x=>x.classList.toggle('on',x===b));upd();edDrawBoard()});
  $('#erOk').onclick=()=>{upd();closeSheet();edPlano($('#edPane'));edRecheck(true)}}
function edObjSheet(){sheetStack=[];const all=Object.keys(OB).filter(o=>o!=='testigo'&&o!=='sangre').sort((a,b)=>OB[a][0].localeCompare(OB[b][0],'es'));
  const card=o=>`<button data-ob="${o}" class="${o===edObj?'on':''}"><svg viewBox="0 0 60 60">${OB[o][4]}</svg><small>${esc(OB[o][0])}</small></button>`;
  sheet('Muebles y objetos',`<input id="eoQ" class="edin" placeholder="Buscar: mesa, pozo, barca…" autocomplete="off"><div id="eoL">${''}</div>`);
  const draw=q=>{q=(q||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');const f=all.filter(o=>!q||OB[o][0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').includes(q));
    $('#eoL').innerHTML=`<h3 class="sec">Se puede estar encima</h3><div class="edfl obj">${f.filter(o=>OB[o][3]).map(card).join('')||'<p class="note">Nada.</p>'}</div><h3 class="sec">Bloquean la casilla</h3><div class="edfl obj">${f.filter(o=>!OB[o][3]).map(card).join('')||'<p class="note">Nada.</p>'}</div>`};
  draw('');$('#eoQ').oninput=e=>draw(e.target.value);
  $('#eoL').onclick=e=>{const b=e.target.closest('[data-ob]');if(!b)return;edObj=b.dataset.ob;edErase=false;closeSheet();edPanel()}}
/* ---- pestaña Personas ---- */
function edGente(p){const c=ED,P=edPeople(c);
  const row=(x,k)=>`<div class="edp" data-k="${k}"><button class="edav" data-av="${k}" title="Otro aspecto" aria-label="Otro aspecto">${avatarSVG(P[k])}<i>🎲</i></button><div class="edpf">
    <input class="edin" data-f="name" value="${esc(x.name)}" maxlength="34" placeholder="${k?'Nombre':'el señor Ortega'}" aria-label="Nombre">
    ${k?`<input class="edin" data-f="job" value="${esc(x.job||'')}" maxlength="30" placeholder="Oficio (opcional): la cocinera" aria-label="Oficio">`:''}
    <div class="edseg sm" data-g="${k}"><button class="tab${x.g==='m'?' on':''}" data-gv="m">${k?'Sospechoso':'Víctima (él)'}</button><button class="tab${x.g==='f'?' on':''}" data-gv="f">${k?'Sospechosa':'Víctima (ella)'}</button></div></div></div>`;
  p.innerHTML=`<h3 class="sec">Víctima</h3><p class="note">Escribe el nombre como saldrá en el texto, con artículo si lo lleva: «el señor Ortega», «la condesa Valdés».</p>${row(c.vic,0)}
  <h3 class="sec">Sospechosos · ${c.N-1}</h3><p class="note">El número depende del tamaño del tablero. El peón de cada uno lleva la inicial de su nombre.</p>${c.ppl.map((x,k)=>row(x,k+1)).join('')}
  <div class="tools"><button class="btn" id="edNames">Nombres al azar</button></div>
  <div class="edrow"><span>Vestuario</span><select id="edDress" class="edin">${ED_DRESS.map(([k,l])=>`<option value="${k}"${k===c.dress?' selected':''}>${l}</option>`).join('')}</select></div><p class="note">Cambia la ropa de todos los retratos.</p>`;
  const who=k=>k?c.ppl[k-1]:c.vic;
  p.oninput=e=>{const f=e.target.dataset.f;if(!f)return;const k=+e.target.closest('[data-k]').dataset.k;who(k)[f]=e.target.value;edRecheck()};
  p.onclick=e=>{const a=e.target.closest('[data-av]');if(a){const k=+a.dataset.av,x=who(k);x.av=edAv(x.g,x.name,c.dress);a.innerHTML=avatarSVG(edPeople(c)[k])+'<i>🎲</i>';edSave();return}
    const g=e.target.closest('[data-gv]');if(g){const k=+g.closest('[data-g]').dataset.g,x=who(k);if(x.g!==g.dataset.gv){x.g=g.dataset.gv;x.av=edAv(x.g,x.name,c.dress);edRecheck();edGente(p)}}};
  $('#edNames').onclick=()=>{edSeedRnd();NAME_POOL(c.N-1).forEach(([n,g],k)=>{c.ppl[k].name=n;c.ppl[k].g=g;c.ppl[k].av=edAv(g,n,c.dress)});edRecheck();edGente(p)};
  $('#edDress').onchange=e=>{c.dress=e.target.value;c.vic.av=edAv(c.vic.g,c.vic.name,c.dress);c.ppl.forEach(x=>x.av=edAv(x.g,x.name,c.dress));edSave();edGente(p)}}
/* ---- pestaña Historia ---- */
function edHistoria(p){const c=ED;
  p.innerHTML=`<h3 class="sec">Título</h3><input id="ehT" class="edin" value="${esc(c.title)}" maxlength="60" placeholder="El último invitado">
  <h3 class="sec">Historia</h3><p class="note">Se lee antes de empezar. Si la dejas vacía, el juego escribe una corta con la víctima y los sospechosos.</p>
  <textarea id="ehS" class="edin ta" rows="7" maxlength="900" placeholder="${esc(edStory(c,'muert'+(c.vic.g==='f'?'a ':'o ')+edVicTo(c),listNames2(c)))}">${esc(c.story)}</textarea>
  <div class="tools"><button class="btn" id="ehAuto">Empezar con un borrador</button></div>
  <h3 class="sec">Lugar del crimen</h3><input id="ehP" class="edin" value="${esc(c.place)}" maxlength="30" placeholder="${esc(edPlace({...c,place:''}))}"><p class="note">Para el cierre del caso: «El detective reunió a todos en ${esc(edPlace(c))}».</p>`;
  $('#ehT').oninput=e=>{c.title=e.target.value;const h=$('.edh1');if(h)h.textContent=c.title.trim()||'Caso sin título';edRecheck()};
  $('#ehS').oninput=e=>{c.story=e.target.value;edRecheck()};$('#ehP').oninput=e=>{c.place=e.target.value.trim();edRecheck()};
  $('#ehAuto').onclick=()=>{const t=$('#ehS');t.value=edStory(c,'muert'+(c.vic.g==='f'?'a ':'o ')+edVicTo(c),listNames2(c));c.story=t.value;t.focus();edRecheck()}}
const edVicTo=c=>{const v=c.vic.name.trim()||'la víctima';return/^(el|la) /i.test(v)?v.replace(/^el /i,'al ').replace(/^la /i,'a la '):'a '+v};
function listNames2(c){const n=edPeople(c).slice(1).map(p=>p.low);return n.slice(0,-1).join(', ')+' '+yE(n[n.length-1])+' '+n[n.length-1]}
/* ---- pestaña Declaraciones ---- */
function edDecl(p){const c=ED,r=edChk||edCheck();G=edGame(c);
  const P=G.people,fal=new Set(r.false),groups=[[-1,'Hechos comprobados']].concat(P.map((x,k)=>[k,k?x.name:'La víctima']));
  let head='';
  if(r.state==='err')head=`<div class="edcard err"><b>Antes de las declaraciones, termina el plano:</b><ul>${r.iss.filter(x=>x[0]==='err').map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul></div>`;
  else if(r.state==='ok'){const e=r.est;head=`<div class="edcard ok"><b>✓ El caso tiene una única solución, y es la tuya.</b><p>Dificultad estimada: <b>${ED_LV[e.level-1]}</b>. Un detective que deduce paso a paso lo resuelve en ${e.rounds} ronda${e.rounds===1?'':'s'} de deducción${e.trials?` y necesita probar ${e.trials} hipótesis`:' sin tantear'}${e.stuck?', pero alguna casilla solo sale probando a fondo':''}.</p></div>`}
  else if(r.state==='multi'||r.state==='other'){const alt=r.alt,diff=range(c.N).filter(k=>alt[k]!==c.pos[k]);
    head=`<div class="edcard ${r.state==='multi'?'warn':'err'}"><b>${r.state==='multi'?'⚠ Las declaraciones admiten más de una solución.':'✕ Las declaraciones solo admiten una solución, pero no es la tuya.'}</b><p>${r.state==='multi'?'Además de la tuya, esta otra colocación también las cumple todas':'Esta es la única colocación que las cumple'}:</p>
      <ul>${diff.map(k=>`<li>${esc(cap(P[k].low))}: ${cellTxt(alt[k])}${r.state==='multi'?` en vez de ${cellTxt(c.pos[k])}`:` (en tu solución, ${cellTxt(c.pos[k])})`}</li>`).join('')}</ul>
      <button class="btn sm" id="edAltB">${edAltOn?'Ocultar el plano':'Ver en el plano'}</button>${edAltOn?`<div class="board edalt">${edBoardHTML(c,alt,new Set(diff.map(k=>alt[k])))}</div>`:''}
      <p class="note">${r.state==='multi'?'Añade una declaración que descarte la otra solución (abajo, «Añadir declaración»), o vuelve a generarlas.':'Revisa las declaraciones marcadas en rojo: no se cumplen en tu solución.'}</p></div>`}
  else if(r.state==='none')head=`<div class="edcard err"><b>✕ Ninguna colocación cumple todas las declaraciones a la vez.</b><p>${fal.size?'Las marcadas en rojo no se cumplen en tu solución: bórralas o vuelve a generarlas.':'Revisa las declaraciones.'}</p></div>`;
  else if(r.state==='big')head=`<div class="edcard warn"><b>⚠ Hay demasiadas posibilidades para comprobarlo.</b><p>Añade más declaraciones o genéralas automáticamente.</p></div>`;
  else head=`<div class="edcard warn"><b>Todavía no hay declaraciones.</b><p>El juego puede escribirlas a partir de tu plano y tu solución: elige la dificultad y pulsa «Generar declaraciones».</p></div>`;
  const warns=r.iss.filter(x=>x[0]==='warn');
  const list=groups.map(([k,t])=>{const cl=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.p===k);if(!cl.length)return'';
    return`<div class="pc edpc">${k>=0?polaroid(P[k],k):'<div class="fx">?</div>'}<div><small>${esc(t)}</small><ul>${cl.map(({x,ci})=>`<li class="${fal.has(ci)?'bad':''}">${esc(txt(x))}${fal.has(ci)?' <i>no se cumple en tu solución</i>':''}${x.t==='given'?'':` <button class="edx" data-del="${ci}" aria-label="Borrar la declaración">✕</button>`}</li>`).join('')}</ul></div></div>`}).join('');
  p.innerHTML=`${head}${warns.length?`<div class="edcard note"><ul>${warns.map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul></div>`:''}
  <h3 class="sec">Declaraciones automáticas</h3><p class="note">El generador elige declaraciones que llevan a tu solución, y solo a ella.</p>
  <div class="edseg" id="edTg">${[['facil','Fácil'],['medio','Media'],['dificil','Difícil']].map(([k,l])=>`<button class="tab${k===c.target?' on':''}" data-tg="${k}">${l}</button>`).join('')}</div>
  <div class="tools"><button class="btn pri" id="edAuto" ${r.state==='err'||edBusy?'disabled':''}>${edBusy?'Generando…':c.clues.length>1?'Volver a generar':'Generar declaraciones'}</button>${c.clues.length>1?'<button class="btn" id="edClr">Borrar todas</button>':''}</div>
  <h3 class="sec">Declaraciones · ${c.clues.filter(x=>x.t!=='given').length}</h3>${list||'<p class="note">Ninguna todavía.</p>'}
  ${r.state!=='err'&&c.clues.length?'<div class="tools"><button class="btn" id="edAdd">Añadir declaración ›</button></div>':''}`;
  $('#edTg').onclick=e=>{const b=e.target.closest('[data-tg]');if(!b)return;c.target=b.dataset.tg;edSave();$('#edTg').querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b))};
  $('#edAuto').onclick=edAuto;
  const cl=$('#edClr');if(cl)cl.onclick=()=>confirmBox('¿Borrar todas las declaraciones?','Se quedará solo la casilla del cadáver.','Borrar','Cancelar',()=>{c.clues=c.clues.filter(x=>x.t==='given');edRecheck(true)});
  const ab=$('#edAltB');if(ab)ab.onclick=()=>{edAltOn=!edAltOn;edDecl(p)};
  const ad=$('#edAdd');if(ad)ad.onclick=edAddSheet;
  p.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const k=+b.dataset.del,x=c.clues[k];c.clues.splice(k,1);if(!c.reserve.some(y=>JSON.stringify(y)===JSON.stringify(strip(x))))c.reserve.unshift(strip(x));edRecheck(true)})}
async function edAuto(){const c=ED;if(edBusy)return;const iss=edIssues(c).filter(x=>x[0]==='err');if(iss.length){say(iss[0][1],true);return}
  edBusy=true;edPane();const seed=edRand();
  const opts={layout:{mask:c.mask.map(Boolean),room:c.room.slice(),rooms:c.rooms.map(r=>({th:r.th,n:r.n.slice()})),ov:{}},obj:c.obj.slice(),pos:c.pos.slice(),people:edPeople(c),victim:[c.vic.name.trim(),c.vic.g],target:c.target,N:c.N};
  let g=null;try{g=await genAsync(['creador',seed,undefined,opts])}catch(e){g=null}edBusy=false;
  if(!g||!g.clues){say('No he podido generar las declaraciones con este plano.',true);edPane();return}
  c.clues=g.clues.map(strip);c.reserve=(g.reserve||[]).map(strip);c.seed=seed;edAltOn=false;edRecheck(true);
  say(edChk.state==='ok'?`Listo: ${c.clues.length-1} declaraciones, dificultad ${ED_LV[edChk.est.level-1].toLowerCase()}.`:'Generadas, pero el caso aún no tiene solución única: añade alguna declaración.',edChk.state!=='ok')}
function edAddSheet(){const c=ED,g=edGame(c);G=g;sheetStack=[];
  const have=new Set(c.clues.map(x=>JSON.stringify(strip(x)))),cand=c.reserve.filter(x=>!have.has(JSON.stringify(strip(x)))&&(x.p==null||x.p<c.N)&&(x.q==null||x.q<c.N)&&(x.R==null||x.R<c.rooms.length)&&holds(g,x,c.pos));
  const alt=edChk&&edChk.alt,kills=x=>alt?!holds(g,x,alt):false;
  const sorted=cand.map((x,k)=>({x,k})).sort((a,b)=>kills(b.x)-kills(a.x));
  sheet('Añadir declaración',`<p>Declaraciones verdaderas en tu solución que el generador dejó en reserva.${alt?' Las marcadas con ★ descartan la otra solución.':''}</p>
    <div class="hm edadd">${sorted.length?sorted.map(({x,k})=>`<button data-ad="${k}"><b>${kills(x)?'★ ':''}${esc(txt(x))}</b></button>`).join(''):'<p class="note">No quedan declaraciones en reserva: vuelve a generarlas.</p>'}</div>`);
  $('#mbox').querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>{const x=cand[+b.dataset.ad];c.clues.push(strip(x));closeSheet();edRecheck(true);say('Añadida: '+txt(x))})}
/* ---- pestaña Probar ---- */
function edProbar(p){const c=ED,r=edChk||edCheck(),ok=r.state==='ok';
  const it=(b,t)=>`<li class="${b?'y':'n'}">${b?'✓':'✕'} ${t}</li>`;
  p.innerHTML=`<div class="story edprobe"><ul class="edcheck">${it(r.state!=='err','Plano completo y solución válida')}${it(c.clues.length>1,'Declaraciones escritas')}${it(ok,'Una única solución, la tuya')}${it(!!c.title.trim(),'Título')}${it(true,c.story.trim()?'Historia propia':'Historia automática (puedes escribir la tuya)')}</ul>
   ${ok?`<p>Dificultad estimada: <b>${ED_LV[r.est.level-1]}</b> · ${c.N-1} sospechosos · ${c.clues.length-1} declaraciones.</p>`:''}</div>
  <div class="tools"><button class="btn pri big" id="edPlay" ${ok?'':'disabled'}>Probar el caso ▶</button></div>
  <p class="note">${ok?'Juégalo como lo verá cualquiera: con reloj, pistas y acusación final. La prueba no cuenta en tus estadísticas ni en el cuaderno.':'Para probarlo, el caso tiene que tener una única solución. Revisa la pestaña «Declaraciones».'}</p>
  <div class="board edprev">${edBoardHTML(c,c.pos)}</div><p class="democap">Tu solución.</p>`;
  $('#edPlay').onclick=edPlay}
function edPlay(){const c=ED;edSave();c.test=true;const g=edGame(c);delete c.test;
  g.test=true;g.opts={};g.theme=window.MTHEME;g.code='';g.reserve=g.reserve.filter(x=>holds(g,x,g.pos)&&!g.clues.some(y=>JSON.stringify(y)===JSON.stringify(x)));
  G=g;const N=G.N;S={place:Array(N).fill(-1),marks:new Set(),notes:new Map(),struck:new Set(),hist:[],cell:-1,hints:0,dd:0,wrong:0,t0:Date.now(),done:false,flag:-1,dead:[],paused:true};
  S.place[0]=G.pos[0];layout();clearInterval(window.__mt);window.__mt=setInterval(tick,1000);scrollTo(0,0)}
function edWin(p){const s=Math.floor((Date.now()-S.t0)/1000),h=S.hints+S.dd;
  $('#mbox').innerHTML=`<h2>Caso resuelto</h2><div style="width:130px;margin:12px auto">${polaroid(G.people[p],1)}</div><p><b>${esc(G.people[p].name)}</b> estaba a solas con ${esc(G.victim)} en ${esc(roomTxt(G.room[G.pos[0]]))}.</p>
  <p>Lo has resuelto en <b>${clock(s)}</b>${h?` con ${h} pista${h>1?'s':''}`:' sin pistas'}${S.wrong?` y ${S.wrong} acusación${S.wrong>1?'es':''} fallida${S.wrong>1?'s':''}`:''}.</p>${narrative()}
  <div class="tools"><button class="btn pri" id="eBack">Volver al editor</button><button class="btn" id="eAgain">Jugarlo otra vez</button></div>`;
  $('#modal').classList.add('open');$('#mbox').scrollTop=0;
  $('#eBack').onclick=()=>{$('#modal').classList.remove('open');clearInterval(window.__mt);edBack()};
  $('#eAgain').onclick=()=>{$('#modal').classList.remove('open');edPlay()}}
