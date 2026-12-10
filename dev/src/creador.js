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
const ED_OUTZ=['claro','cabana','arroyo','pinar','campamento','plaza','pozoZ','herreria','huerto','iglesiaA','callejon','parque','cafeteria','quioscoZ','portal','muelle','lonja','barcas','faroZ','panteones','tumbas','capillaC','cipreses','carpas','noriaZ','puestos','caravanas','granja','aparcamiento','umbria','paseoM','rosaleda','merendero'];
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
function edPeople(c){return eeTint([{name:'La víctima',low:'la víctima',tag:cap(edVTag(c.vic.name)),g:c.vic.g,color:'#ece6df',bg:'#bdb4ae',av:c.vic.av}]
  .concat(c.ppl.map((x,k)=>({name:cap(x.name.trim()||'Sin nombre'),low:edLow(x.name)||'sin nombre',tag:cap(edTag(x.name)||'?'),g:x.g,ini:edIni(x.name),job:x.job.trim()||undefined,color:COLORS[k],bg:COLORS[k],av:x.av}))))}
function edGame(c){const N=c.N,g={N,mask:c.mask.map(Boolean),room:c.room.slice(),rooms:c.rooms.map(r=>({th:r.th,n:r.n.slice(),...(r.tile?{tile:r.tile}:{})})),ov:{},hulls:[],doors:[],outT:c.outT?c.outT.slice():null,outO:c.outO?c.outO.slice():null,obj:c.obj.slice(),diff:'creador',scen:'creador',seed:c.seed||1,opts:{},custom:true};
  g.cells=range(N*N).filter(i=>g.mask[i]);g.people=edPeople(c);g.victim=c.vic.name.trim()||'la víctima';g.vg=c.vic.g;g.pos=c.pos.slice();
  g.radj=g.rooms.map(()=>[]);for(const i of g.cells)for(const j of nbs(N,i))if(g.mask[j]&&g.room[j]!==g.room[i]&&g.radj[g.room[i]]&&!g.radj[g.room[i]].includes(g.room[j]))g.radj[g.room[i]].push(g.room[j]);
  const vr=g.pos[0]>=0?g.room[g.pos[0]]:-1,inV=range(N).filter(p=>p&&g.pos[p]>=0&&g.room[g.pos[p]]===vr);g.murderer=inV.length===1?inV[0]:-1;
  g.clues=c.clues.map(strip);g.reserve=c.reserve.map(strip);g.amb=(c.amb||[]).filter(a=>a.tx&&a.tx.trim()&&a.p<N).map(a=>({p:a.p,tx:a.tx.trim()}));
  const M=c.mech||{};if(M.weapon){g.weapon={name:M.weapon.name,icon:M.weapon.icon,cell:M.weapon.cell};g.pos.push(M.weapon.cell)}if(M.liar!=null)g.opts.liar=true;
  if(M.wit){g.witness={cell:M.wit.cell,name:String(M.wit.name||'').trim()||'el testigo',g:M.wit.g==='f'?'f':'m',av:M.wit.av};if(M.wit.cell>=0&&g.mask[M.wit.cell])g.obj[M.wit.cell]='testigo'}
  if(M.alibi)g.opts.alibi=true;if(M.hora)g.opts.hora=true;
  if(M.reloj){g.opts.reloj=true;g.kill=(M.reloj.kill||[]).slice();g.kd=(M.reloj.kd||[]).slice();g.kiv=M.reloj.kiv||edKivDef(N);g.night=0}
  if(M.ev&&M.ev.length)g.evidence=M.ev.map((e,k)=>{const t=edTrait(e.trait)||TRAITS[0];return{cell:e.cell,trait:t[0],label:t[1],gen:t[2],kind:e.k,p:e.p,n:k+1}});
  edScen(c);return g}
/* ---------- casos nuevos ---------- */
function edBlank(N,out){edSeedRnd();const th=out?'claro':'salon',ppl=NAME_POOL(N-1).map(([n,g])=>({name:n,g,job:'',av:null})),v=pick(VICTIMS);
  const c={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),v:1,est:store.get(THEME_K,'clasico'),title:'',story:'',place:'',N,out:!!out,bg:out?'bosqueBg':'',dress:'',
    mask:Array(N*N).fill(1),room:Array(N*N).fill(0),rooms:[{th,n:THEMES[th].n.slice()}],obj:Array(N*N).fill(null),
    vic:{name:v[0],g:v[2],av:null},ppl,pos:Array(N).fill(-1),clues:[],reserve:[],target:'medio',seed:edRand(),d:Date.now()};
  c.vic.av=edAv(c.vic.g,c.vic.name,'');c.ppl.forEach(x=>x.av=edAv(x.g,x.name,''));return c}
function edFromGame(g,kind){const N=g.N,sc=g.scen?SCEN[g.scen]:null,out=!!(sc&&sc.out);
  const c={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),v:1,est:store.get(THEME_K,'clasico'),title:sc?sc.title:'Un crimen en la casa',story:'',place:sc?sc.short:'',N,out,bg:out?sc.bg:'',dress:sc&&sc.dress||'',
    mask:g.mask.map(x=>x?1:0),room:g.room.slice(),rooms:g.rooms.map(r=>({th:r.th,n:r.n.slice()})),obj:g.obj.map(o=>o==='testigo'||o==='sangre'?null:o),
    vic:{name:g.victim,g:g.vg,av:g.people[0].av},ppl:g.people.slice(1).map(x=>({name:x.name,g:x.g,job:x.job||'',av:x.av})),pos:g.pos.slice(0,N),
    clues:g.clues.filter(x=>x.t!=='was'&&(g.witness||x.t!=='wit')).map(strip),reserve:(g.reserve||[]).filter(x=>x.t!=='was'&&x.t!=='ev'&&(g.witness||x.t!=='wit')).map(strip),target:CFG[kind]?kind:'medio',seed:g.seed,from:kind,d:Date.now()};
  if(!c.clues.some(x=>x.t==='given'))c.clues.unshift({t:'given',p:0,cell:c.pos[0]});
  // mecánicas que ya sabe hacer el creador: arma, mentiroso, testigo y pistas físicas
  const lie=c.clues.find(x=>x.lie),ev=(g.evidence||[]).slice().sort((a,b)=>a.n-b.n);
  if(g.weapon||lie||g.witness||ev.length)c.mech={...(g.weapon?{weapon:{name:g.weapon.name,icon:g.weapon.icon,cell:g.weapon.cell}}:{}),...(lie?{liar:lie.p}:{}),
    ...(g.witness?{wit:{cell:g.witness.cell,name:g.witness.name,g:g.witness.g,av:g.witness.av}}:{}),...(ev.length?{ev:ev.map(e=>({p:e.p,trait:e.trait,cell:e.cell,k:e.kind}))}:{})};
  if(ev.length)edEvSync(c);
  // entrega 6: coartadas (declaraciones same con alibi) y «una hora antes» (cada declaración de las 22:00 pasa a una casilla de esa sala, la más cercana a donde estaba a las 23:00)
  if(c.clues.some(x=>x.alibi)||(g.opts&&g.opts.alibi)){c.mech=c.mech||{};c.mech.alibi=1}else c.reserve=c.reserve.filter(x=>!x.alibi);
  {const was=g.clues.filter(x=>x.t==='was');if(was.length||(g.opts&&g.opts.hora)){c.mech=c.mech||{};const at=Array(N).fill(-1),d=(a,b)=>Math.abs(Math.floor(a/N)-Math.floor(b/N))+Math.abs(a%N-b%N);
    for(const x of was){const i=c.pos[x.p],cs=range(N*N).filter(j=>c.mask[j]&&c.room[j]===x.R&&!(c.obj[j]&&!canStand(c.obj[j]))&&!at.includes(j)).sort((a,b)=>d(a,i)-d(b,i)||a-b);if(cs.length)at[x.p]=cs[0]}
    c.mech.hora={at};edWasSync(c)}}
  if(!g.weapon){c.clues=c.clues.filter(x=>x.p!==N&&x.q!==N);c.reserve=c.reserve.filter(x=>x.p!==N&&x.q!==N)}return c}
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
  edMechIssues(c,L,nm2);
  return L}
function edCheck(){const c=ED;edEvSync(c);edWasSync(c);edRelojTidy(c);const iss=edIssues(c),err=iss.filter(x=>x[0]==='err');const r={iss,state:'err',false:[]};
  if(err.length){edChk=r;return r}
  // r.false: las que no valen en la solución del autor (una normal que no se cumple, o la mentira si resulta ser verdad)
  const g=edGame(c),cl=g.clues;r.false=c.clues.map((x,k)=>holds(g,x,g.pos)===!x.lie?-1:k).filter(k=>k>=0);
  if(cl.filter(x=>x.t!=='given'&&!x.lie).length===0){r.state='nocl';edChk=r;return r}
  if(g.opts.liar&&!cl.some(x=>x.lie)){r.state='nolie';edChk=r;return r}
  const s=edSolveM(g,cl.map(strip),2,90000),same=a=>a.every((v,k)=>v===g.pos[k]);
  if(s.count>=2){r.state='multi';r.alt=s.sols.find(a=>!same(a))||null}
  else if(!s.complete){r.state='big'}
  else if(s.count===0)r.state='none';
  else{r.state=same(s.sols[0])?'ok':'other';r.alt=s.sols.find(a=>!same(a))||null}
  if(r.state==='ok'){r.est=estimateDiff(g,cl.filter(x=>!x.lie).map(strip));
    // contrarreloj: tras cada muerte tiene que seguir habiendo una sola solución
    if(edM(c).reloj){r.steps=edRelojSteps(c,g);if(r.steps.some(x=>x===false))r.state='reloj'}}
  edChk=r;return r}
const ED_ST={ok:['ok','✓ Solución única'],multi:['warn','⚠ Hay más de una solución'],none:['err','✕ Las declaraciones se contradicen'],other:['err','✕ La única solución no es la tuya'],
  nocl:['warn','Faltan las declaraciones'],nolie:['warn','Falta la mentira'],reloj:['warn','⚠ La contrarreloj no se sostiene'],big:['warn','⚠ Demasiadas posibilidades'],err:['err','✕ El caso no está completo']};
function edStatusHTML(){const r=edChk;if(!r)return'';const[k,t]=ED_ST[r.state];
  const sub=r.state==='err'?esc(r.iss.find(x=>x[0]==='err')[1]):r.state==='ok'?`Dificultad estimada: <b>${ED_LV[r.est.level-1]}</b>`:r.state==='nocl'?'Escríbelas o pulsa «Generar declaraciones»':r.state==='nolie'?'Escríbela en la pestaña «Mecánicas»':r.state==='reloj'?'Tras alguna muerte hay varias soluciones: cambia el orden en «Mecánicas»':r.state==='multi'?'Añade o cambia declaraciones':r.state==='big'?'Añade declaraciones para poder comprobarlo':'Revisa las declaraciones marcadas';
  return`<button class="edst ${k}" id="edSt"><b>${t}</b><span>${sub}</span></button>`}
function edRecheck(now){clearTimeout(edT);const go=()=>{edCheck();edSave();const s=$('#edStW');if(s)s.innerHTML=edStatusHTML();if(edTab==='decl'||edTab==='probar')edPane()};if(now)go();else edT=setTimeout(go,260)}
/* ---------- tablero del editor ---------- */
function edBoardHTML(c,place,mark,mcol,opt={}){G=edGame(c);const N=c.N,bad=new Set();
  if(!opt.h22)for(let p=0;p<N;p++)for(let q=p+1;q<N;q++){const a=place[p],b=place[q];if(a>=0&&b>=0&&(Math.floor(a/N)===Math.floor(b/N)||a%N===b%N)){bad.add(p);bad.add(q)}}
  if(!opt.h22)place.forEach((i,p)=>{if(i>=0&&c.obj[i]&&!canStand(c.obj[i]))bad.add(p)});
  let s=boardSVG(G,place,{bad});let o=`<g transform="translate(${PAD} ${PAD})"><defs><pattern id="edhat" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="rgba(20,16,20,.18)"/><path d="M0 0v12" stroke="rgba(255,255,255,.35)" stroke-width="2.5"/></pattern></defs>`;
  for(let i=0;i<N*N;i++){const x=(i%N)*CS,y=Math.floor(i/N)*CS;
    if(!c.mask[i])o+=`<rect x="${x+2}" y="${y+2}" width="${CS-4}" height="${CS-4}" fill="${(c.outT&&c.outT[i])||(c.outO&&c.outO[i])?'none':'url(#edhat)'}" stroke="rgba(255,255,255,.55)" stroke-dasharray="5 4" stroke-width="1.5"/>`;
    else if(edTab==='plano'&&edTool==='rooms'&&c.room[i]===edSel)o+=`<rect x="${x+2}" y="${y+2}" width="${CS-4}" height="${CS-4}" fill="rgba(255,214,64,.30)" stroke="#e0a800" stroke-width="3" stroke-dasharray="8 5"/>`;
    {const E=edM(c).ev||[],k=E.findIndex(e=>e.cell===i);if(k>=0)o+=`<g transform="translate(${x+25} ${y}) scale(.6)">${evMarker(k+1)}</g>`}
    // 22:00: el plano en penumbra (salvo donde hay alguien) y, en un círculo, dónde estaba a las 23:00 la persona elegida
    if(opt.h22&&c.mask[i]&&!place.includes(i))o+=`<rect x="${x}" y="${y}" width="${CS}" height="${CS}" fill="rgba(18,28,84,.30)"/>`;
    if(mark&&mark.has(i))o+=`<circle cx="${x+CS/2}" cy="${y+CS/2}" r="27" fill="none" stroke="${mcol||'#e8263c'}" stroke-width="4" stroke-dasharray="6 4"/>`;
    if(opt.h22&&opt.ghost===i)o+=`<circle cx="${x+CS/2}" cy="${y+CS/2}" r="21" fill="rgba(255,255,255,.55)" stroke="#fff" stroke-width="3" stroke-dasharray="4 3"/><text x="${x+CS/2}" y="${y+CS/2+5}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#18204f">23:00</text>`}
  for(let i=0;i<N*N;i++){const x=(i%N)*CS,y=Math.floor(i/N)*CS;o+=`<rect data-c="${i}" x="${x}" y="${y}" width="${CS}" height="${CS}" fill="transparent"/>`}
  return s.slice(0,s.lastIndexOf('</svg>'))+o+'</g></svg>'}
function edDrawBoard(){const b=$('#edBoard');if(b)b.innerHTML=edHour&&edM(ED).hora?edHoraBoardHTML(ED):edBoardHTML(ED,edSol(ED))}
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
let edOutK=null;
const ED_OUTOB=['arbol','pino','abeto','olivo','sauce','palmera','cipres','matorral','rosal','girasoles','helechos','setas','calabazas','cactus','roca','cocheX','furgoneta','moto','bicicleta','tractor','carruaje','carro','farola','poste','hidrante','cabina','buzon','columpio','fuente','pozo','abrevadero','carretilla','colmenas','valla','contenedor','espantapajaros','tienda','hoguera','lena','juncos','boya','tumba','cruz','angel','sombrilla'];
function edApply(i,first){const c=ED,N=c.N;if(edHour&&edM(c).hora)return edHoraApply(i,first);
  if(edTool==='rooms'){if(!c.mask[i]){if(first)say('Esa casilla está fuera del mapa: actívala con «Fuera del mapa».',true);return false}if(c.room[i]===edSel)return false;c.room[i]=edSel;return true}
  if(edTool==='mask'&&edOutK){if(c.mask[i]){if(first)say('Esa casilla es del mapa: para pintarla de exterior, sácala primero con «Forma del mapa».',true);return false}
    if(edOutK.startsWith('o:')){if(!c.outO)c.outO=Array(N*N).fill(null);const o=edOutK.slice(2),k=o==='-'?'':o;if(first&&c.outO[i]===k&&k)edPaint.del=true;const v=edPaint.del?'':k;if(c.outO[i]===v)return false;c.outO[i]=v;return true}
    if(!c.outT)c.outT=Array(N*N).fill(null);if(edOutK==='-'){if(!c.outT[i]&&!(c.outO&&c.outO[i]!=null))return false;c.outT[i]=null;if(c.outO)c.outO[i]=null;return true}const k=edOutK;if(c.outT[i]===k)return false;c.outT[i]=k;return true}
  if(edTool==='mask'){if(first)edPaint.to=!c.mask[i];const to=edPaint.to;if(!!c.mask[i]===to)return false;
    if(!to){if(c.mask.filter(Boolean).length<=1)return false;c.mask[i]=0;c.room[i]=-1;c.obj[i]=null;const p=c.pos.indexOf(i);if(p>=0)c.pos[p]=-1;const M=edM(c),W=M.weapon;if(W&&W.cell===i)W.cell=-1;if(M.wit&&M.wit.cell===i)M.wit.cell=-1;(M.ev||[]).forEach(e=>{if(e.cell===i)e.cell=-1});if(M.hora)M.hora.at=M.hora.at.map(x=>x===i?-1:x)}
    else{c.mask[i]=1;if(c.outT)c.outT[i]=null;if(c.outO)c.outO[i]=null;const n=nbs(N,i).find(j=>c.mask[j]&&c.room[j]>=0);c.room[i]=n!==undefined?c.room[n]:Math.min(edSel,c.rooms.length-1)}return true}
  if(!first)return false;
  if(!c.mask[i]){say('Esa casilla está fuera del mapa.',true);return false}
  if(edTool==='obj'){const p=c.pos.indexOf(i);
    if(edErase||c.obj[i]===edObj){if(!c.obj[i])return false;c.obj[i]=null;return true}
    if(p>=0&&!canStand(edObj)){say(`Ahí está ${edPeople(c)[p].low}: primero quítal${edPeople(c)[p].g==='f'?'a':'o'} o elige algo que se pueda pisar.`,true);return false}
    {const W=edM(c).weapon;if(W&&W.cell===i&&!canStand(edObj)){say(`Ahí está ${W.name}: primero quítala o elige algo que se pueda pisar.`,true);return false}}
    {const M=edM(c),k=(M.ev||[]).findIndex(e=>e.cell===i);if(M.wit&&M.wit.cell===i){say(`Ahí está ${M.wit.name||'el testigo'}: el testigo tiene que estar en una casilla sin muebles.`,true);return false}
      if(k>=0&&!canStand(edObj)){say(`Ahí está el indicio ${k+1}: elige algo que se pueda pisar o mueve el indicio.`,true);return false}}
    c.obj[i]=edObj;return true}
  if(edTool==='ppl'){const W=edM(c).weapon;{const M=edM(c),k=(M.ev||[]).findIndex(e=>e.cell===i);
      if(M.wit&&M.wit.cell===i){say(`Ahí está ${M.wit.name||'el testigo'}, el testigo: nadie más pudo estar en su casilla.`,true);return false}
      if(k>=0){say(`Ahí está el indicio ${k+1}: su casilla tiene que quedar libre.`,true);return false}}
    if(c.obj[i]&&!canStand(c.obj[i])){say(`Ahí hay ${OB[c.obj[i]][1]}: ${edWho===N?'el arma tiene que ir en una casilla que se pueda pisar':'nadie puede estar encima'}.`,true);return false}
    if(edWho===N&&W){if(W.cell===i){W.cell=-1;return true}const p=c.pos.indexOf(i);if(p>=0){say(`Ahí está ${edPeople(c)[p].low}: el arma tiene que ir en una casilla libre.`,true);return false}W.cell=i;return true}
    if(c.pos[edWho]===i){c.pos[edWho]=-1;return true}edSetPos(edWho,i);if(W&&W.cell===i){W.cell=-1;say(`Has puesto a ${edPeople(c)[edWho].low} donde estaba el arma: vuelve a colocarla.`)}
    {const P=edPeople(c),L=edM(c).hora?range(N).filter(q=>q>0&&edHoraFix(c,q,false)):[];if(L.length)say(`${cap(L.map(q=>P[q].low).join(' y '))} ya no ${L.length>1?'podían':'podía'} estar donde ${L.length>1?'estaban':'estaba'} a las 22:00 (en una hora solo se pasa a una ${edHab(c)} contigua): ${L.length>1?'los':'l'+(P[L[0]].g==='f'?'a':'o')} he quitado de esa hora. Vuelve a colocar${L.length>1?'los':'l'+(P[L[0]].g==='f'?'a':'o')} en el modo «22:00».`)}
    const nx=range(N).map(k=>(edWho+1+k)%N).find(p=>c.pos[p]<0);if(nx!==undefined)edWho=nx;else if(W&&W.cell<0)edWho=N;return true}
  return false}
function edBindBoard(){const b=$('#edBoard');if(!b)return;
  const cellAt=e=>{const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest&&el.closest('#edBoard [data-c]');return t?+t.dataset.c:-1};
  b.onpointerdown=e=>{const i=cellAt(e);if(i<0)return;say('');edPaint={last:i,ch:false};const ch=edApply(i,true);edPaint.ch=ch;if(ch)edDrawBoard();
    if(!edHour&&(edTool==='rooms'||edTool==='mask')){try{b.setPointerCapture(e.pointerId)}catch(x){}}else{edEnd()}};
  b.onpointermove=e=>{if(!edPaint||edHour||(edTool!=='rooms'&&edTool!=='mask'))return;const i=cellAt(e);if(i<0||i===edPaint.last)return;edPaint.last=i;if(edApply(i,false)){edPaint.ch=true;edDrawBoard()}e.preventDefault()};
  const edEnd=()=>{if(!edPaint)return;const ch=edPaint.ch;edPaint=null;if(ch){edCleanRooms();edDrawBoard();edPanel();edRecheck()}};
  b.onpointerup=edEnd;b.onpointercancel=edEnd}
/* ---------- pantallas ---------- */
/* estilo del caso: el creador lo elige y el caso se juega siempre con él ('' = el de cada jugador) */
const ED_STYLES=()=>[...THEMES_UI.map(t=>t[0]),...DAILY_STYLES.filter(k=>!THEMES_UI.some(t=>t[0]===k))];
const edStyleOk=k=>typeof k==='string'&&ED_STYLES().includes(k);
function edStyle(){const own=store.get(THEME_K,'clasico'),t=ED&&edStyleOk(ED.est)?ED.est:own;if(window.MTHEME!==t)applyTheme(t,t===own)}
function creadorHome(){S=null;G=null;clearInterval(window.__mt);ED=null;closeSheet();{const own=store.get(THEME_K,'clasico');if(window.MTHEME!==own)applyTheme(own)}const L=edLoad().list;
  $('#app').innerHTML=`<div class="top"><div><h1>Creador de casos</h1><div class="case">Diseña un caso, comprueba que tiene una sola solución y juégalo</div></div><button class="btn" id="edHome">Volver</button></div>
  <div class="menu edmenu"><button class="hm" id="edNew"><b>Caso en blanco ›</b><span>Elige el tamaño y dibuja el plano desde cero</span></button>
  <button class="hm" id="edGen"><b>Partir de un caso generado ›</b><span>El juego crea un caso con una semilla y tú lo retocas</span></button>
  <button class="hm" id="edPz"><b>Pintor de piezas ›</b><span>Muebles y suelos en píxeles, y la galería que comparten todos los autores</span></button>
  <button class="hm" id="edCom"><b>Casos de la comunidad ›</b><span>Juega y valora los casos que han publicado otros autores</span></button></div>
  <h2 class="sec">Tus casos</h2>${L.length?`<div class="edlist">${L.map(x=>`<article class="edcase"><div class="edth">${edThumb(x)}</div><div><h3>${esc(x.title.trim()||'Caso sin título')}</h3><small>${x.N}×${x.N} · ${x.out?'exterior':'interior'} · ${new Date(x.d).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}${x.st?' · '+(x.st==='ok'?'✓ listo':'en obras'):''}${x.pub?` · <b class="cpubb">publicado ${x.pub.code}</b>`:x.unpub?` · despublicado (${x.unpub.code})`:''}</small>
    <div class="nbtools"><button class="btn pri" data-eo="${x.id}">Abrir</button><button class="btn" data-ec="${x.id}">Duplicar</button><button class="btn" data-ex="${x.id}">Borrar</button></div></div></article>`).join('')}</div>`:'<div class="story"><p>Todavía no has creado ningún caso. Se guardan solos en este navegador mientras los editas.</p></div>'}`;
  $('#edHome').onclick=()=>{start();scrollTo(0,0)};
  $('#edNew').onclick=edNewSheet;$('#edGen').onclick=edGenSheet;$('#edPz').onclick=pzHome;$('#edCom').onclick=comHome;
  $('#app').querySelectorAll('[data-eo],[data-ec],[data-ex]').forEach(b=>b.onclick=()=>{const s=edLoad(),id=b.dataset.eo||b.dataset.ec||b.dataset.ex,x=s.list.find(y=>y.id===id);if(!x)return;
    if(b.dataset.eo)edOpen(JSON.parse(JSON.stringify(x)));
    else if(b.dataset.ec){const y=JSON.parse(JSON.stringify(x));y.id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);y.title=(y.title.trim()||'Caso sin título')+' (copia)';delete y.pub;delete y.unpub;s.list.unshift(y);store.set(ED_K,s);creadorHome()}
    else confirmBox('¿Borrar el caso?',`«${esc(x.title.trim()||'Caso sin título')}» se borrará de este navegador y no se puede deshacer.${x.pub?` Seguirá publicado como ${x.pub.code}; puedes retirarlo desde «Casos de la comunidad», filtro «Míos».`:''}`,'Borrar','Cancelar',()=>{const s2=edLoad();s2.list=s2.list.filter(y=>y.id!==id);store.set(ED_K,s2);creadorHome()})});
  scrollTo(0,0)}
function edThumb(c){try{const g=edGame(c);return withStyle(edStyleOk(c.est)?c.est:null,()=>boardSVG(g,c.pos,{}))}catch(e){return''}}
/* dibuja con otro estilo sin cambiar el de la pantalla */
function withStyle(t,fn){const cur=window.MTHEME;if(!t||t===cur)return fn();window.MTHEME=t;setBoardTheme(t);try{return fn()}finally{window.MTHEME=cur;setBoardTheme(cur)}}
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
    <div class="tools"><button class="btn pri big" id="egGo">Generar y editar ▶</button></div>
    <h3 class="sec">O parte del código de un caso</h3><p class="note">Pega el código de expediente de cualquier caso, también del caso del día, y lo tendrás en el creador para cambiarle lo que quieras: el estilo, los nombres, las declaraciones…</p><div class="edrow"><input id="egC" class="codein" maxlength="22" placeholder="HOM-AL2-1817-88731" aria-label="Código de expediente" autocapitalize="characters"><button class="btn" id="egCgo">Abrir ▶</button></div><p class="cerr" id="egCE" role="alert"></p>`);
    $('#egK').onclick=e=>{const b=e.target.closest('[data-k]');if(b){seed=+$('#egS').value||seed;kind=b.dataset.k;draw()}};
    $('#egCgo').onclick=async()=>{const v=$('#egC').value.trim(),E=$('#egCE');if(/^COM-/i.test(v)){E.textContent='Ese es el código de un caso de la comunidad: ábrelo desde «Casos de la comunidad».';return}
      const r=parseCode(v);if(r.err){E.textContent=r.err;return}const kind=r.diff==='diario'||r.diff==='agatha'?r.sc:r.diff;if(!kind||!(CFG[kind]||SCEN[kind])){E.textContent='Ese caso no se puede abrir en el creador.';return}
      const b=$('#egCgo');b.disabled=true;b.textContent='Generando…';const o=r.opts||{};
      const g=await genAsync([r.diff,r.seed,r.sc||undefined,{weapon:!!o.weapon,liar:!!o.liar,wit:!!o.wit,ev:!!o.ev,alibi:!!o.alibi,hora:!!o.hora,...(o.v>=2?{v:o.v}:{}),...(o.dani?{dani:true}:{}),...(o.lucia?{lucia:true}:{})}]);closeSheet();
      const c=edFromGame(g,kind);c.title=c.title+' · '+r.code;c.est=r.theme;c.fromCode=r.code;
      // contrarreloj: el mismo orden de muertes que en la partida (setupReloj sobre el caso generado)
      if(o.reloj){const keep=G;G=g;try{setupReloj();c.mech=c.mech||{};c.mech.reloj={kill:g.kill.slice(),kd:(g.kd||[]).slice(),kiv:g.kiv}}catch(x){}G=keep}
      edOpen(c)};
    $('#egR').onclick=()=>{seed=edRand();$('#egS').value=String(seed).padStart(5,'0')};
    $('#egGo').onclick=async()=>{const v=$('#egS').value.trim();if(!/^\d{1,5}$/.test(v)||+v<1){$('#egE').textContent='La semilla son cinco cifras, de 00001 a 99999.';return}
      seed=+v;$('#egGo').disabled=true;$('#egGo').textContent='Generando…';
      const g=CFG[kind]?await genAsync([kind,seed,undefined,genV()===2?{v:2}:{}]):await genAsync(['diario',seed,kind,genV()===2?{v:2}:{}]);closeSheet();
      const c=edFromGame(g,kind);c.title=c.title+' · '+String(seed).padStart(5,'0');edOpen(c)}};draw()}
function edOpen(c){ED=c;c.amb=c.amb||[];pzEnsure(c);edTab='plano';edTool='rooms';edSel=0;edWho=0;edAltOn=false;edChk=null;
  if(!c.ppl.every(x=>x.av))c.ppl.forEach(x=>{if(!x.av)x.av=edAv(x.g,x.name,c.dress)});
  edCheck();edSave();edScreen();scrollTo(0,0)}
function edBack(){if(!ED){creadorHome();return}G=null;S=null;edTab='probar';edScreen();scrollTo(0,0)}
const ED_TABS=[['plano','Plano'],['gente','Personas'],['historia','Historia'],['mec','Mecánicas'],['decl','Declaraciones'],['probar','Probar']];
function edScreen(){const c=ED;edStyle();
  $('#app').innerHTML=`<div class="top"><div><h1 class="edh1">${esc(c.title.trim()||'Caso sin título')}</h1><div class="case">Creador de casos · ${c.N}×${c.N} · ${c.out?'exterior':'interior'}</div></div><button class="btn" id="edExit">Salir</button></div>
  <nav class="edtabs" role="tablist">${ED_TABS.map(([k,l])=>`<button class="tab${k===edTab?' on':''}" data-et="${k}" role="tab" aria-selected="${k===edTab}">${l}</button>`).join('')}</nav><div class="edsticky" id="edStW">${edStatusHTML()}</div>
  <div id="edPane"></div><div class="status" id="status" role="status"></div>`;
  $('#edExit').onclick=()=>{edSave();creadorHome()};
  $('#app').querySelector('.edtabs').onclick=e=>{const b=e.target.closest('[data-et]');if(!b)return;edTab=b.dataset.et;$('#app').querySelectorAll('[data-et]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});say('');edPane()};
  $('#edStW').onclick=e=>{const to=edChk&&(edChk.state==='nolie'||edChk.state==='reloj')?'mec':'decl';if(e.target.closest('#edSt')&&edTab!==to){edTab=to;edScreen()}};
  edPane()}
function edPane(){const p=$('#edPane');if(!p)return;p.onclick=p.oninput=null;edScen(ED);
  if(edTab==='plano')edPlano(p);else if(edTab==='gente')edGente(p);else if(edTab==='historia')edHistoria(p);else if(edTab==='decl')edDecl(p);else if(edTab==='mec')edMec(p);else edProbar(p)}
/* ---- pestaña Plano ---- */
function edPlano(p){const c=ED,hh=!!edM(c).hora;if(!hh)edHour=0;
  // con «una hora antes», el plano tiene dos horas: 23:00 (la solución) y 22:00 (dónde estaban una hora antes)
  const hr=hh?`<div class="edseg edhour" id="edHr" role="tablist"><button class="tab${edHour?'':' on'}" data-h="0">23:00 · el crimen</button><button class="tab${edHour?' on':''}" data-h="1">22:00 · una hora antes</button></div>`:'';
  p.innerHTML=`${hr}${edHour?'':`<div class="edtools" role="toolbar">${[['rooms',c.out?'Zonas':'Habitaciones'],['obj','Muebles'],['mask','Fuera del mapa'],['ppl','Personas']].map(([k,l])=>`<button class="tab${k===edTool?' on':''}" data-tool="${k}">${l}</button>`).join('')}</div>`}
  <div class="board edboard${edHour?' h22':edTool==='rooms'||edTool==='mask'?' paint':''}" id="edBoard"></div><div id="edPanel" class="edpanel"></div>
  ${edHour?'':`<details class="rules edset"${c.clues.length?'':' open'}><summary>Tablero: tamaño, tipo y alrededores</summary>
   <div class="edrow"><span>Tamaño</span><button class="btn sm" id="edNm" ${c.N<=ED_MIN?'disabled':''} aria-label="Más pequeño">−</button><b>${c.N}×${c.N}</b><button class="btn sm" id="edNp" ${c.N>=ED_MAX?'disabled':''} aria-label="Más grande">+</button></div>
   <div class="edrow"><span>Tipo</span><div class="edseg" id="edOut"><button class="tab${c.out?'':' on'}" data-o="0">Interior</button><button class="tab${c.out?' on':''}" data-o="1">Exterior</button></div></div>
   <div class="edrow"><span>Alrededores</span><select id="edBg" class="edin">${(c.out?ED_OUT:ED_INT).map(([k,l])=>`<option value="${k}"${k===c.bg?' selected':''}>${l}</option>`).join('')}</select></div>
   <p class="note">Las casillas de fuera del mapa ${c.out?'se rellenan con el paisaje elegido.':'muestran los alrededores; con «Ninguno» quedan vacías.'} En interior, el borde del plano son paredes exteriores; en exterior, es el linde del mapa.</p></details>`}`;
  edDrawBoard();edBindBoard();edPanel();
  if(hh)$('#edHr').onclick=e=>{const b=e.target.closest('[data-h]');if(!b||+b.dataset.h===edHour)return;edHour=+b.dataset.h;if(edHour){const f=range(c.N).slice(1).find(q=>c.pos[q]>=0&&edM(c).hora.at[q]<0)||range(c.N).slice(1).find(q=>c.pos[q]>=0);if(f&&!(edWho2>=1&&edWho2<c.N&&c.pos[edWho2]>=0))edWho2=f}say('');edPlano(p)};
  if(edHour)return;
  p.querySelector('.edtools').onclick=e=>{const b=e.target.closest('[data-tool]');if(!b)return;edTool=b.dataset.tool;say('');edPlano(p)};
  const rs=d=>{const n=c.N+d;if(n<ED_MIN||n>ED_MAX)return;const go=()=>{edResize(n);edScreen()};if(c.clues.length>1)confirmBox('¿Cambiar el tamaño?','Se borrarán las declaraciones y habrá que volver a generarlas.','Cambiar','Cancelar',go);else go()};
  $('#edNm').onclick=()=>rs(-1);$('#edNp').onclick=()=>rs(1);
  $('#edOut').onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;const o=b.dataset.o==='1';if(o===c.out)return;c.out=o;c.bg=o?'bosqueBg':'';if(c.place&&/^(la casa|el bosque|la aldea|la manzana|el puerto|el cementerio|la feria)$/.test(c.place))c.place='';edRecheck(true);edScreen()};
  $('#edBg').onchange=e=>{c.bg=e.target.value;edSave();edDrawBoard()}}
function edPanel(){const c=ED,p=$('#edPanel');if(!p)return;if(edHour&&edM(c).hora){edHoraPanel(p);return}
  if(edTool==='rooms'){p.innerHTML=`<p class="tipb">Elige ${c.out?'una zona':'una habitación'} y pinta las casillas arrastrando el dedo por el plano. Vuelve a tocarla para cambiarle el nombre o el suelo.</p>
    <div class="edchips">${c.rooms.map((rm,R)=>{const n=c.room.filter((x,i)=>c.mask[i]&&x===R).length;return`<button class="edchip${R===edSel?' on':''}" data-r="${R}">${rm.tile&&TILES[rm.tile]?`<i class="tl">${pzIcon({k:'s',id:rm.tile})}</i>`:`<i style="background:linear-gradient(135deg,${THEMES[rm.th].c[0]} 50%,${THEMES[rm.th].c[1]} 50%)"></i>`}<b>${esc(rm.n[2])}</b><small>${n}</small></button>`}).join('')}<button class="edchip add" id="edRadd">+ Nueva</button></div>
    <div class="tools"><button class="btn" id="edRed">Editar ${esc(c.rooms[edSel].n[2])}</button>${c.rooms.length>1?`<button class="btn" id="edRdel">Borrar</button>`:''}</div>`;
    p.querySelector('.edchips').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const R=+b.dataset.r;if(R===edSel){edRoomSheet(R);return}edSel=R;edCleanRooms();edDrawBoard();edPanel()};
    $('#edRadd').onclick=()=>{const used=new Set(c.rooms.map(r=>r.th)),list=c.out?ED_OUTZ.filter(k=>!THEMES[k].wet):ED_HOUSE,th=list.find(k=>!used.has(k))||list[0];
      c.rooms.push({th,n:THEMES[th].n.slice()});edSel=c.rooms.length-1;edDrawBoard();edPanel();say(`Pinta ahora las casillas de ${THEMES[th].n[0]} ${THEMES[th].n[1]}.`)};
    $('#edRed').onclick=()=>edRoomSheet(edSel);
    const d=$('#edRdel');if(d)d.onclick=()=>confirmBox('¿Borrar '+esc(c.rooms[edSel].n[0]+' '+c.rooms[edSel].n[1])+'?','Sus casillas pasan a la sala vecina y se quitan las declaraciones que hablaban de ella.','Borrar','Cancelar',()=>{edDropRoom(edSel);edCleanRooms();edPlano($('#edPane'));edRecheck(true)})}
  else if(edTool==='obj'){const th=THEMES[c.rooms[edSel]?c.rooms[edSel].th:'salon'],sug=[...new Set((th.must||[]).concat(Object.keys(th.b||{}),Object.keys(th.s||{}),Object.keys(c.obj.reduce((a,o)=>(o&&(a[o]=1),a),{}))))].filter(o=>OB[o]&&o!=='testigo'&&o!=='sangre');
    const own=pzStore().mine.map(pzKey).filter(k=>OB[k]&&!sug.includes(k));const usedU=c.obj.filter((o,i,a)=>o&&o.startsWith('u_')&&a.indexOf(o)===i);for(const o of usedU){const j=sug.indexOf(o);if(j>=0)sug.splice(j,1)}sug.splice(0,0,...usedU);sug.push(...own.slice(0,6));
    if(!sug.includes(edObj))sug.unshift(edObj);
    p.innerHTML=`<p class="tipb">${edErase?'Toca un mueble del plano para quitarlo.':`Toca una casilla para poner <b>${esc(OB[edObj][1])}</b> (${OB[edObj][3]?'se puede pisar':'bloquea la casilla'}); tócala otra vez para quitarlo.`}</p>
    <div class="edobjs"><button class="edo${edErase?' on':''}" data-oe="1"><span class="ic">⌫</span><small>Goma</small></button>${sug.slice(0,20).map(o=>`<button class="edo${!edErase&&o===edObj?' on':''}" data-o="${o}" title="${esc(OB[o][0])}"><svg viewBox="0 0 60 60">${OB[o][4]}</svg><small>${esc(OB[o][0])}</small>${OB[o][3]?'<i class="st">pisable</i>':''}</button>`).join('')}<button class="edo more" id="edOall"><span class="ic">…</span><small>Todos</small></button><button class="edo more" id="edOpaint"><span class="ic">🎨</span><small>Pintar uno</small></button></div>`;
    p.querySelector('.edobjs').onclick=e=>{const b=e.target.closest('[data-o],[data-oe]');if(!b)return;if(b.dataset.oe){edErase=!edErase}else{edObj=b.dataset.o;edErase=false}edPanel()};
    $('#edOall').onclick=()=>edObjSheet();$('#edOpaint').onclick=()=>edPaintObj(null)}
  else if(edTool==='mask'){const own=[...new Set(pzStore().mine.filter(d=>d.k==='s').map(d=>d.id).concat((c.outT||[]).filter(k=>k&&k.startsWith('t:')).map(k=>k.slice(2))))].filter(id=>TILES[id]);
    const sw=k=>`<svg viewBox="0 0 60 60"><defs>${k.startsWith('t:')?tilePat('sw'+k.slice(2),k.slice(2),BT[window.MTHEME]||BT.clasico):bpx(BT[window.MTHEME]||BT.clasico,'sw'+k,k)}</defs><rect width="60" height="60" fill="url(#sw${k.startsWith('t:')?k.slice(2):k})"/></svg>`;
    const blk=o=>OB[o]&&!OB[o][3],usedO=[...new Set((c.outO||[]).filter(o=>o&&blk(o)))],ownO=pzStore().mine.filter(d=>d.k==='m'&&!d.st).map(pzKey).filter(blk);
    const sugO=[...new Set(usedO.concat(edOutK&&edOutK.startsWith('o:')&&blk(edOutK.slice(2))?[edOutK.slice(2)]:[],ED_OUTOB.filter(blk),ownO.slice(0,6)))];
    const curO=edOutK&&edOutK.startsWith('o:')&&edOutK!=='o:-'?edOutK.slice(2):null;
    const tip=!edOutK?'Toca o arrastra para sacar casillas del mapa o volver a meterlas. Sirven para dar forma al plano: una L, un patio, un río…':edOutK==='-'?'Toca las casillas de fuera del mapa para devolverlas al fondo general del caso, con su decoración automática.':edOutK==='o:-'?'Toca los objetos de fuera del mapa para quitarlos.':curO?`Toca casillas de fuera del mapa para poner <b>${esc(OB[curO][0])}</b>; tócalo otra vez para quitarlo.`:`Toca o arrastra sobre las casillas de fuera del mapa para pintarlas de <b>${esc((OUT_CAT.find(x=>x[0]===edOutK)||[0,'tu casilla'])[1])}</b>.`;
    p.innerHTML=`<p class="tipb">${tip}</p><h3 class="sec">Suelo</h3>
    <div class="edobjs"><button class="edo${!edOutK?' on':''}" data-ok=""><span class="ic">✂</span><small>Forma del mapa</small></button><button class="edo${edOutK==='-'?' on':''}" data-ok="-"><span class="ic">↺</span><small>Fondo general</small></button>${OUT_CAT.map(([k,l])=>`<button class="edo${edOutK===k?' on':''}" data-ok="${k}">${sw(k)}<small>${l}</small></button>`).join('')}${own.map(id=>`<button class="edo${edOutK==='t:'+id?' on':''}" data-ok="t:${id}">${sw('t:'+id)}<small>${esc((pzGet(id)||{}).n||'Mía')}</small></button>`).join('')}<button class="edo more" id="edOutPaint"><span class="ic">🎨</span><small>Pintar una</small></button></div>
    <h3 class="sec">Objetos</h3>
    <div class="edobjs"><button class="edo${edOutK==='o:-'?' on':''}" data-ok="o:-"><span class="ic">⌫</span><small>Goma</small></button>${sugO.map(o=>`<button class="edo${curO===o?' on':''}" data-ok="o:${o}" title="${esc(OB[o][0])}"><svg viewBox="0 0 60 60">${OB[o][4]}</svg><small>${esc(OB[o][0])}</small></button>`).join('')}<button class="edo more" id="edOutAll"><span class="ic">…</span><small>Todos</small></button><button class="edo more" id="edOutPaintO"><span class="ic">🎨</span><small>Pintar uno</small></button></div>`;
    p.querySelectorAll('.edobjs').forEach(x=>x.onclick=e=>{const b=e.target.closest('[data-ok]');if(!b)return;edOutK=b.dataset.ok||null;edPanel()});
    const back=k=>{if(k)edOutK=k;edTab='plano';edTool='mask';edScreen()};
    $('#edOutPaint').onclick=()=>pzPaint(pzNew('s'),d=>back(d&&d.k==='s'&&d.id?'t:'+d.id:null));
    $('#edOutPaintO').onclick=()=>pzPaint(pzNew('m'),d=>back(d&&d.k==='m'&&d.id&&!d.st&&OB[pzKey(d.id)]?'o:'+pzKey(d.id):null));
    $('#edOutAll').onclick=()=>edObjSheet(o=>{edOutK='o:'+o;edPanel()})}
  else{const P=edPeople(c);p.innerHTML=`<p class="tipb">Esta es la <b>solución</b> del caso. Elige a alguien y toca su casilla: una persona por fila y por columna, y el asesino a solas con la víctima en su ${c.out?'zona':'habitación'}.</p>
    <div class="edchips ppl">${P.map((x,k)=>`<button class="edchip${k===edWho?' on':''}" data-w="${k}"><span class="mi">${avatarSVG(x)}</span><b>${esc(k?x.tag:'Víctima')}</b><small>${c.pos[k]>=0?cellTxt(c.pos[k]):'—'}</small></button>`).join('')}${(W=>W?`<button class="edchip${edWho===c.N?' on':''}" data-w="${c.N}"><span class="mi wp"><svg viewBox="0 0 60 60">${WICON[W.icon]||WICON.hoja}</svg></span><b>Arma</b><small>${W.cell>=0?cellTxt(W.cell):'—'}</small></button>`:'')(edM(c).weapon)}</div>
    <div class="tools"><button class="btn" id="edRandP">Colocar al azar</button><button class="btn" id="edClrP">Quitar a todos</button></div>`;
    p.querySelector('.edchips').onclick=e=>{const b=e.target.closest('[data-w]');if(b){edWho=+b.dataset.w;edPanel()}};
    $('#edRandP').onclick=()=>{if(!edRandPos())say(c.rooms.length<2?`Primero pinta al menos dos ${c.out?'zonas':'habitaciones'}.`:'No he encontrado ninguna colocación válida: deja más casillas libres o cambia las '+(c.out?'zonas.':'habitaciones.'),true);else{edDrawBoard();edPanel();edRecheck(true)}};
    $('#edClrP').onclick=()=>{c.pos=c.pos.map(()=>-1);if(edM(c).weapon)c.mech.weapon.cell=-1;edWho=0;edDrawBoard();edPanel();edRecheck(true)}}}
function edRandPos(){const c=ED,g=edGame(c),M0=edM(c);g.blk=c.obj.map((o,i)=>(!!o&&!canStand(o))||(M0.wit&&M0.wit.cell===i)||(M0.ev||[]).some(e=>e.cell===i));edSeedRnd();
  for(let t=0;t<400;t++){const s=placeSolution(g);if(!s)return false;const vr=c.room[s[0]];if(s.filter(i=>c.room[i]===vr).length!==2)continue;
    if(t<300&&c.clues.some(x=>x.alibi&&c.room[s[x.p]]!==c.room[s[x.q]]))continue;
    const W=edM(c).weapon;if(W){const ws=edWCells(c,s);if(!ws.length)continue;W.cell=pick(ws)}if(M0.wit&&M0.wit.cell>=0&&c.room[M0.wit.cell]===vr)continue;c.pos=s;const gc=c.clues.find(x=>x.t==='given');if(gc)gc.cell=s[0];
    (M0.ev||[]).forEach((e,k)=>{const cs=edEvCells(c,k);if(!cs.includes(e.cell))e.cell=cs.length?pick(cs):-1});range(c.N).forEach(q=>{if(q)edHoraFix(c,q,true)});return true}return false}
function edResize(N){const c=ED,N0=c.N,m=[],r=[],o=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(y<N0&&x<N0){const j=y*N0+x;m[i]=c.mask[j];r[i]=c.room[j];o[i]=c.obj[j]}else{const j=Math.min(y,N0-1)*N0+Math.min(x,N0-1);m[i]=1;r[i]=c.mask[j]?c.room[j]:0;o[i]=null}}
  const rp=i=>{if(i<0)return-1;const y=Math.floor(i/N0),x=i%N0;return y<N&&x<N?y*N+x:-1};c.pos=c.pos.slice(0,N).map(rp);while(c.pos.length<N)c.pos.push(-1);
  {const M=edM(c);if(M.weapon)M.weapon.cell=rp(M.weapon.cell);if(M.liar!=null&&M.liar>=N)M.liar=1;if(M.wit)M.wit.cell=rp(M.wit.cell);if(M.ev){M.ev=M.ev.filter(e=>e.p<N);M.ev.forEach(e=>e.cell=rp(e.cell))}
    if(M.hora){const a=M.hora.at.slice(0,N).map(rp);while(a.length<N)a.push(-1);M.hora.at=a}if(M.reloj)M.reloj.kd=[]}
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
    <h3 class="sec">Suelo pintado</h3><p class="note">Opcional: una baldosa de la galería en lugar del suelo del tipo (el tipo sigue decidiendo los colores, los muros y si la zona es cubierta).</p><div class="edfl" id="erTl"></div>
    <div class="tools"><button class="btn sm" id="erTp">🎨 Pintar una baldosa</button></div>
    <div class="tools"><button class="btn pri" id="erOk">Hecho</button></div>`);
  const tiles=()=>{const t=pzStore(),ids=new Set(t.mine.concat((galCache||[]).map(d=>d.id)).concat(Object.keys(t.all)));const L=[...ids].map(id=>t.all[id]).filter(d=>d&&d.k==='s');
    $('#erTl').innerHTML=`<button class="${rm.tile?'':'on'}" data-tl=""><svg viewBox="0 0 60 60"><defs>${patDef('edtn',THEMES[rm.th].f,THEMES[rm.th].c)}</defs><rect width="60" height="60" fill="url(#edtn)"/></svg><small>El del tipo</small></button>${L.map(d=>`<button class="${rm.tile===d.id?'on':''}" data-tl="${d.id}">${pzIcon(d)}<small>${esc(d.n)}</small></button>`).join('')}`};
  tiles();galLoad().then(()=>{if($('#erTl'))tiles()});
  $('#erTl').onclick=e=>{const b=e.target.closest('[data-tl]');if(!b)return;if(b.dataset.tl)rm.tile=b.dataset.tl;else delete rm.tile;tiles();edDrawBoard()};
  $('#erTp').onclick=()=>{closeSheet();pzPaint(pzNew('s'),d=>{if(d&&d.k==='s')rm.tile=d.id;edScreen();edRoomSheet(R)})};
  const upd=()=>{rm.n=[$('#erA').value,$('#erN').value.trim()||THEMES[rm.th].n[1],$('#erL').value.trim()||cap($('#erN').value.trim())||THEMES[rm.th].n[2]]};
  $('#mbox').querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const old=THEMES[rm.th].n,k=b.dataset.th,touched=$('#erN').value.trim()!==old[1];rm.th=k;
    if(!touched){$('#erA').value=THEMES[k].n[0];$('#erN').value=THEMES[k].n[1];$('#erL').value=THEMES[k].n[2]}else if($('#erL').value.trim()===old[2])$('#erL').value=THEMES[k].n[2];
    $('#mbox').querySelectorAll('[data-th]').forEach(x=>x.classList.toggle('on',x===b));upd();edDrawBoard()});
  $('#erOk').onclick=()=>{upd();closeSheet();edPlano($('#edPane'));edRecheck(true)}}
function edObjSheet(pick){sheetStack=[];const all=Object.keys(OB).filter(o=>o!=='testigo'&&o!=='sangre'&&!o.startsWith('u_')).sort((a,b)=>OB[a][0].localeCompare(OB[b][0],'es'));
  const pzs=()=>{const t=pzStore(),ids=new Set(t.mine.concat((galCache||[]).map(d=>d.id)).concat(Object.keys(t.all)));return[...ids].map(id=>t.all[id]).filter(d=>d&&d.k==='m'&&OB[pzKey(d.id)]&&!(pick&&d.st))};
  const card=o=>`<button data-ob="${o}" class="${o===edObj?'on':''}"><svg viewBox="0 0 60 60">${OB[o][4]}</svg><small>${esc(OB[o][0])}</small></button>`;
  sheet(pick?'Objetos para fuera del mapa':'Muebles y objetos',`<input id="eoQ" class="edin" placeholder="Buscar: mesa, pozo, barca…" autocomplete="off"><div class="tools"><button class="btn sm" id="eoPaint">🎨 Pintar un mueble nuevo</button></div><div id="eoL">${''}</div>`);
  const draw=q=>{q=(q||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');const f=all.filter(o=>!q||OB[o][0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').includes(q));
    const nq=x=>x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''),gp=pzs().filter(d=>!q||nq(d.n).includes(q)),gcard=d=>card(pzKey(d.id)).replace('</small>',`</small><i class="st">${d.st?'pisable':'galería'}</i>`);
    $('#eoL').innerHTML=`<h3 class="sec">Pintados por los autores</h3>${gp.length?`<div class="edfl obj">${gp.map(gcard).join('')}</div>`:`<p class="note">${galBusy?'Abriendo la galería…':galErr?'La galería no está disponible ahora mismo.':'Nada.'}</p>`}${pick?'':`<h3 class="sec">Se puede estar encima</h3><div class="edfl obj">${f.filter(o=>OB[o][3]).map(card).join('')||'<p class="note">Nada.</p>'}</div>`}<h3 class="sec">Bloquean la casilla</h3><div class="edfl obj">${f.filter(o=>!OB[o][3]).map(card).join('')||'<p class="note">Nada.</p>'}</div>`};
  draw('');$('#eoQ').oninput=e=>draw(e.target.value);$('#eoPaint').onclick=()=>{closeSheet();if(pick)$('#edOutPaintO').click();else edPaintObj(null)};
  galLoad().then(()=>{if($('#eoQ'))draw($('#eoQ').value)});
  $('#eoL').onclick=e=>{const b=e.target.closest('[data-ob]');if(!b)return;closeSheet();if(pick){pick(b.dataset.ob);return}edObj=b.dataset.ob;edErase=false;edPanel()}}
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
  <h3 class="sec">Estilo</h3><p class="note">Quien juegue tu caso lo verá con este estilo, tenga el que tenga elegido.</p><div class="edseg wrap" id="ehE"><button class="tab${edStyleOk(c.est)?'':' on'}" data-est="">El de cada jugador</button>${ED_STYLES().map(k=>`<button class="tab${c.est===k?' on':''}" data-est="${k}">${esc(nbStyleName(k))}</button>`).join('')}</div>
  <h3 class="sec">Lugar del crimen</h3><input id="ehP" class="edin" value="${esc(c.place)}" maxlength="30" placeholder="${esc(edPlace({...c,place:''}))}"><p class="note">Para el cierre del caso: «El detective reunió a todos en ${esc(edPlace(c))}».</p>`;
  $('#ehT').oninput=e=>{c.title=e.target.value;const h=$('.edh1');if(h)h.textContent=c.title.trim()||'Caso sin título';edRecheck()};
  $('#ehE').onclick=e=>{const b=e.target.closest('[data-est]');if(!b)return;c.est=b.dataset.est;edSave();const y=scrollY;edScreen();scrollTo(0,y)};
  $('#ehS').oninput=e=>{c.story=e.target.value;edRecheck()};$('#ehP').oninput=e=>{c.place=e.target.value.trim();edRecheck()};
  $('#ehAuto').onclick=()=>{const t=$('#ehS');t.value=edStory(c,'muert'+(c.vic.g==='f'?'a ':'o ')+edVicTo(c),listNames2(c));c.story=t.value;t.focus();edRecheck()}}
const edVicTo=c=>{const v=c.vic.name.trim()||'la víctima';return/^(el|la) /i.test(v)?v.replace(/^el /i,'al ').replace(/^la /i,'a la '):'a '+v};
function listNames2(c){const n=edPeople(c).slice(1).map(p=>p.low);return n.slice(0,-1).join(', ')+' '+yE(n[n.length-1])+' '+n[n.length-1]}
/* ---- pestaña Declaraciones ---- */
/* (la pestaña Declaraciones está en declaraciones.js) */
async function edAuto(keepAll){const c=ED;if(edBusy)return;const iss=edIssues(c).filter(x=>x[0]==='err');if(iss.length){say(iss[0][1],true);return}
  const g0=edGame(c),lie=c.clues.find(x=>x.lie),fixed=c.clues.filter(x=>x.t!=='given'&&x.t!=='ev'&&!x.lie&&(keepAll===true||x.m||x.t==='was'||x.alibi)),bad=fixed.filter(x=>!holds(g0,x,g0.pos));
  if(bad.length||(lie&&holds(g0,lie,g0.pos))){say(bad.length?'Antes, corrige o borra las declaraciones marcadas en rojo: no se cumplen en tu solución.':'Antes, corrige la mentira: es verdad en tu solución.',true);return}
  const W=edM(c).weapon,same=a=>a.every((v,k)=>v===g0.pos[k]);
  // con mentiroso, si las verdaderas ya bastan, solo hace falta cubrir la regla del mentiroso con la reserva
  if(keepAll===true&&lie){const s=solve(g0,c.clues.filter(x=>!x.lie).map(strip),2,90000);if(s.complete&&s.count===1&&same(s.sol)){const n=edLiarFix(c);edAltOn=false;edRecheck(true);
    say(edChk.state==='ok'?(n?`Listo: ${n} declaración${n>1?'es':''} más para que, sea cual sea la falsa, solo quepa tu solución.`:'Ya tenía una sola solución.'):'No he encontrado bastantes declaraciones en la reserva: pulsa «Volver a generar» o escribe alguna.',edChk.state!=='ok');return}}
  edBusy=true;edPane();const seed=edRand();
  const opts={layout:{mask:c.mask.map(Boolean),room:c.room.slice(),rooms:c.rooms.map(r=>({th:r.th,n:r.n.slice(),...(r.tile?{tile:r.tile}:{})})),ov:{}},obj:c.obj.slice(),pos:c.pos.slice(),people:edPeople(c),victim:[c.vic.name.trim(),c.vic.g],target:c.target,N:c.N,pieces:pzForWorker(c),fixed:fixed.map(strip),...(W?{weapon:{name:W.name,icon:W.icon,cell:W.cell}}:{}),...(edM(c).wit?{wit:{...edM(c).wit}}:{}),...(edM(c).ev&&edM(c).ev.length?{ev:edM(c).ev.map(e=>({...e}))}:{}),...(edM(c).alibi&&!fixed.some(x=>x.alibi)&&edAlibiPairs(c).length?{alibi:true}:{})};
  let g=null;try{g=await genAsync(['creador',seed,undefined,opts])}catch(e){g=null}edBusy=false;
  if(!g||!g.clues){say('No he podido generar las declaraciones con este plano.',true);edPane();return}
  c.clues=g.clues.map(strip);c.reserve=(g.reserve||[]).map(strip);c.seed=seed;edEvSync(c);edWasSync(c);if(lie){c.clues.push(lie);edLiarFix(c)}edAltOn=false;edRecheck(true);
  if(edChk.state==='reloj'){edRelojAuto(c);edRecheck(true)}
  const nf=c.clues.length-1-fixed.length;say(edChk.state==='ok'?(fixed.length?`Listo: ${nf} declaraciones nuevas junto a las ${fixed.length} que ya había; dificultad ${ED_LV[edChk.est.level-1].toLowerCase()}.`:`Listo: ${c.clues.length-1} declaraciones, dificultad ${ED_LV[edChk.est.level-1].toLowerCase()}.`):'Generadas, pero el caso aún no tiene solución única: añade alguna declaración.',edChk.state!=='ok')}
function edAddSheet(){const c=ED,g=edGame(c);G=g;sheetStack=[];
  const NW=c.N+(g.weapon?1:0),have=new Set(c.clues.map(edKey)),cand=c.reserve.filter(x=>!x.lie&&x.t!=='ev'&&x.t!=='was'&&(!x.alibi||(edM(c).alibi&&c.clues.filter(y=>y.alibi).length<ED_ALMAX))&&(x.t!=='wit'||g.witness)&&!have.has(edKey(x))&&(x.p==null||x.p<NW)&&(x.q==null||x.q<NW)&&(x.R==null||x.R<c.rooms.length)&&holds(g,x,g.pos));
  const alt=edChk&&edChk.alt,kills=x=>alt?!holds(g,x,alt):false;
  const sorted=cand.map((x,k)=>({x,k})).sort((a,b)=>kills(b.x)-kills(a.x));
  sheet('Añadir declaración',`<p>Declaraciones verdaderas en tu solución que el generador dejó en reserva.${alt?' Las marcadas con ★ descartan la otra solución.':''}</p>
    <div class="hm edadd">${sorted.length?sorted.map(({x,k})=>`<button data-ad="${k}"><b>${kills(x)?'★ ':''}${esc(txt(x))}</b></button>`).join(''):'<p class="note">No quedan declaraciones en reserva: vuelve a generarlas.</p>'}</div>`);
  $('#mbox').querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>{const x=cand[+b.dataset.ad];c.clues.push(strip(x));closeSheet();edRecheck(true);say('Añadida: '+txt(x))})}
/* ---- pestaña Probar ---- */
function edProbar(p){const c=ED,r=edChk||edCheck(),ok=r.state==='ok';
  const it=(b,t)=>`<li class="${b?'y':'n'}">${b?'✓':'✕'} ${t}</li>`;
  p.innerHTML=`<div class="story edprobe"><ul class="edcheck">${it(r.state!=='err','Plano completo y solución válida')}${it(c.clues.length>1,'Declaraciones escritas')}${it(ok||r.state==='reloj','Una única solución, la tuya')}${edM(c).reloj?it(ok,'La contrarreloj se sostiene tras cada muerte'):''}${it(!!c.title.trim(),'Título')}${it(true,c.story.trim()?'Historia propia':'Historia automática (puedes escribir la tuya)')}</ul>
   ${ok?`<p>Dificultad estimada: <b>${ED_LV[r.est.level-1]}</b> · ${c.N-1} sospechosos · ${c.clues.length-1} declaraciones.</p>`:''}${edMechTxt(c)?`<p>Mecánicas: ${esc(edMechTxt(c))}.</p>`:''}</div>
  <div class="tools"><button class="btn pri big" id="edPlay" ${ok?'':'disabled'}>Probar el caso ▶</button></div>
  <p class="note">${ok?'Juégalo como lo verá cualquiera: con reloj, pistas y acusación final. La prueba no cuenta en tus estadísticas ni en el cuaderno.':r.state==='reloj'?'Para probarlo, el caso tiene que seguir teniendo una sola solución tras cada muerte de la contrarreloj. Cambia el orden en «Mecánicas».':'Para probarlo, el caso tiene que tener una única solución. Revisa la pestaña «Declaraciones».'}</p>
  <div class="board edprev">${edBoardHTML(c,edSol(c))}</div><p class="democap">Tu solución.</p><div id="edPub">${comPubHTML(c)}</div>`;
  $('#edPlay').onclick=edPlay;comPubBind()}
function edPlay(){const c=ED;edSave();c.test=true;const g=edGame(c);delete c.test;
  g.test=true;g.opts={...g.opts};g.theme=window.MTHEME;g.forceTheme=edStyleOk(c.est)?c.est:null;g.code='';g.reserve=g.reserve.filter(x=>holds(g,x,g.pos)&&!g.clues.some(y=>JSON.stringify(y)===JSON.stringify(x)));
  G=g;const N=G.N;S={place:Array(N+(G.weapon?1:0)).fill(-1),marks:new Set(),notes:new Map(),struck:new Set(),hist:[],cell:-1,hints:0,dd:0,wrong:0,t0:Date.now(),done:false,flag:-1,dead:[],paused:true};
  S.place[0]=G.pos[0];layout();clearInterval(window.__mt);window.__mt=setInterval(tick,1000);scrollTo(0,0)}
function edWin(p){const s=Math.floor((Date.now()-S.t0)/1000),h=S.hints+S.dd;if(ED){ED.tw=comSig(ED);edSave()}
  $('#mbox').innerHTML=`<h2>Caso resuelto</h2><div style="width:130px;margin:12px auto">${polaroid(G.people[p],1)}</div><p><b>${esc(G.people[p].name)}</b> estaba a solas con ${esc(G.victim)} en ${esc(roomTxt(G.room[G.pos[0]]))}.</p>
  <p>Lo has resuelto en <b>${clock(s)}</b>${h?` con ${h} pista${h>1?'s':''}`:' sin pistas'}${S.wrong?` y ${S.wrong} acusación${S.wrong>1?'es':''} fallida${S.wrong>1?'s':''}`:''}.${G.opts.reloj?` Contrarreloj: <b>${relojPts()} puntos</b> de 100${S.dead.length?`, con ${S.dead.length} muert${S.dead.length>1?'es':'e'} más`:', sin más muertes'}.`:''}</p>${narrative()}
  <div class="tools"><button class="btn pri" id="eBack">Volver al editor</button><button class="btn" id="eAgain">Jugarlo otra vez</button></div>`;
  $('#modal').classList.add('open');$('#mbox').scrollTop=0;
  $('#eBack').onclick=()=>{$('#modal').classList.remove('open');clearInterval(window.__mt);edBack()};
  $('#eAgain').onclick=()=>{$('#modal').classList.remove('open');edPlay()}}
// pintar un mueble desde el plano y dejarlo elegido
function edPaintObj(base){pzPaint(base||pzNew('m'),d=>{if(d&&d.k==='m'){edObj=pzKey(d.id);edErase=false}edTab='plano';edTool='obj';edScreen()})}
