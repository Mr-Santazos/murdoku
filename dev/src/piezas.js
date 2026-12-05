/* ===================== PIEZAS PINTADAS Y GALERÍA =====================
   Muebles de 20×20 y baldosas de suelo de 12×12 pintados por los autores con la paleta de px.js (PXPAL).
   Cada pieza: {id,k:'m'|'s',n:nombre,a:artículo (un|una|unos|unas),s1:singular (si es plural),st:se puede pisar,px:cadena comprimida,au:autor,d:fecha}.
   Los muebles se registran en OB con la clave u_<id> (regPiece en engine.js); las baldosas, en TILES (render.js) y una sala las usa con rooms[R].tile=id.
   Copia local: clave murdoku-piezas = {all:{id:pieza}, mine:[ids], pend:[ids sin subir]}.
   Galería compartida: en claude.ai, colección piezas con un documento por autor ({pz:{id:pieza}});
   en GitHub, la colección piezas de la hoja, un documento por pieza (id = huella del contenido, así cada pieza se guarda una sola vez). */
const PZ_K='murdoku-piezas',PZ_R={m:20,s:12};
const pzStore=()=>{const s=store.get(PZ_K,null);return s&&s.all?{all:s.all,mine:s.mine||[],pend:s.pend||[]}:{all:{},mine:[],pend:[]}};
const pzKey=id=>'u_'+id;
const pzPlural=d=>d.a==='unos'||d.a==='unas';
const pzOB=d=>{const pl=pzPlural(d),masc=d.a==='un'||d.a==='unos';return[d.n,d.a+' '+d.n,(masc?'ningún ':'ninguna ')+(pl?(d.s1||d.n):d.n),d.st?1:0,pl?1:0]};
// huella del contenido (FNV-1a de 32 bits, dos vueltas): la misma pieza da siempre el mismo id
function pzHash(d){const s=[d.k,d.n,d.a||'',d.s1||'',d.st?1:0,d.px].join('|');let h1=0x811c9dc5,h2=0x9e3779b9;
  for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,16777619);h2=Math.imul(h2^c,2246822519)^(h2>>>13)}
  return'p'+(h1>>>0).toString(36)+(h2>>>0).toString(36)}
function pzEnc(g){let s='',i=0;while(i<g.length){const v=g[i];let j=i;while(j<g.length&&g[j]===v)j++;const n=j-i;s+=(n>1?n:'')+(v<0?'.':'abcdefghijklmnopqrstuvwxyzABCDEF'[v]);i=j}return s}
// comprueba una pieza que llega de fuera (galería o caso ajeno) antes de usarla
function pzValid(d){if(!d||typeof d!=='object')return null;const k=d.k==='s'?'s':d.k==='m'?'m':null;if(!k)return null;
  const id=String(d.id||'');if(!/^p[0-9a-z]{4,16}$/.test(id))return null;const px=String(d.px||'');if(!/^[0-9.a-zA-F]{1,2000}$/.test(px))return null;
  let g;try{g=pxDecode(px)}catch(e){return null}const R=PZ_R[k];if(g.length!==R*R)return null;if(k==='s'&&g.some(v=>v<0))return null;
  const n=String(d.n||'').replace(/[<>]/g,'').trim().slice(0,28);if(!n)return null;
  const o={id,k,n,px,au:String(d.au||'').replace(/[<>]/g,'').slice(0,24),d:+d.d||0};
  if(k==='m'){o.a=['un','una','unos','unas'].includes(d.a)?d.a:'un';o.st=d.st?1:0;if(pzPlural(o))o.s1=String(d.s1||'').replace(/[<>]/g,'').trim().slice(0,28)||n}
  return o}
let pzThemeT=null;
function pzReg(d,noTheme){if(!d)return;if(d.k==='s'){TILES[d.id]=d.px;return}
  const k=pzKey(d.id),svg=pxSvg(pxDecode(d.px));regPiece(k,pzOB(d));PXS['OB.'+k]=d.px;ORIG.OB[k]=svg;OB[k][4]=svg;
  if(!noTheme){clearTimeout(pzThemeT);pzThemeT=setTimeout(()=>setBoardTheme(window.MTHEME||'clasico'),0)}}
function pzRegAll(){const s=pzStore();Object.values(s.all).forEach(d=>pzReg(d,true));setBoardTheme(window.MTHEME||'clasico')}
function pzKeep(d,mine){const s=pzStore();s.all[d.id]=d;if(mine&&!s.mine.includes(d.id))s.mine.unshift(d.id);store.set(PZ_K,s);pzReg(d)}
const pzGet=id=>pzStore().all[id]||null;
// piezas que usa un caso (para el worker y para comprobar que están todas)
function pzUsed(c){const ids=new Set();c.obj.forEach(o=>{if(o&&o.startsWith('u_'))ids.add(o.slice(2))});c.rooms.forEach(r=>{if(r.tile)ids.add(r.tile)});(c.outT||[]).forEach(k=>{if(k&&k.startsWith('t:'))ids.add(k.slice(2))});(c.outO||[]).forEach(o=>{if(o&&o.startsWith('u_'))ids.add(o.slice(2))});return[...ids]}
function pzForWorker(c){const o={};c.obj.forEach(k=>{if(k&&k.startsWith('u_')&&OB[k])o[k]=OB[k].slice(0,3).concat([OB[k][3],NOCOUNT.has(k)?1:0])});return o}
// pieza que falta (copia local borrada y sin conexión): se dibuja una caja con interrogación para no romper el caso
const PZ_MISSING='42.16a3.a16ia2.ah14eha2.ah14eha2.ah5e4h5eha2.ah4eh4eh4eha2.ah9eh4eha2.ah8eh5eha2.ah7eh6eha2.ah6eh7eha2.ah14eha2.ah6eh7eha2.ah14eha2.ah14eha3.a14ha5.14a42.';
function pzEnsure(c){const miss=pzUsed(c).filter(id=>!pzGet(id));
  miss.forEach(id=>{if(c.rooms.some(r=>r.tile===id))TILES[id]=TILES[id]||'144e';if(c.obj.includes(pzKey(id))&&!OB[pzKey(id)])pzReg({id,k:'m',n:'pieza perdida',a:'una',st:0,px:PZ_MISSING})});
  if(miss.length)galLoad(true).then(()=>{if(ED===c&&miss.some(id=>pzGet(id))){edRecheck(true);if($('#edBoard'))edDrawBoard()}}).catch(()=>{});return miss}

/* ---------- galería compartida ---------- */
let galCache=null,galAt=0,galBusy=null,galErr='';
const galGH=()=>typeof nube!=='undefined';
async function galEnv(){if(galGH())return/^https:/.test(SHEETS_URL)?{gh:true}:null;const env=await rkEnv();return env.db&&env.uid?env:null}
async function galLoad(force){if(galCache&&!force&&Date.now()-galAt<120000)return galCache;if(galBusy)return galBusy;
  galBusy=(async()=>{galErr='';const env=await galEnv();if(!env){galErr='sin conexión con la galería';return galCache||[]}
    let raw=[];
    if(env.gh)raw=(await nube.list('piezas',{limit:500})).map(d=>({...(d.data||{}),id:d.doc}));
    else{const snap=await withTimeout(env.db.collection('piezas').limit(1000).get());snap.docs.forEach(x=>{if(!x.exists)return;const pz=(x.data()||{}).pz||{};Object.keys(pz).forEach(id=>raw.push({...pz[id],id}))})}
    const out=[],s=pzStore(),ret=comRetired();
    for(const r of raw){const d=pzValid(r);if(!d||pzHash(d)!==d.id||ret.has(d.id))continue;out.push(d);if(!s.all[d.id])s.all[d.id]=d;pzReg(d,true)}
    store.set(PZ_K,s);setBoardTheme(window.MTHEME||'clasico');galCache=out.sort((a,b)=>(b.d||0)-(a.d||0));galAt=Date.now();return galCache})()
    .catch(e=>{galErr=String(e&&(e.code||e.message)||e);return galCache||[]}).finally(()=>{galBusy=null});
  return galBusy}
async function galSave(d){const env=await galEnv();if(!env)throw new Error('sin conexión');
  if(env.gh){try{await nube.put('piezas',d,{doc:d.id,public:true})}catch(e){if(String(e.message)!=='ajeno')throw e}}// «ajeno»: otro autor ya subió exactamente la misma pieza
  else{const ref=env.db.doc('piezas/'+env.uid),cur=await withTimeout(ref.get()),pz={...((cur.exists&&cur.data().pz)||{})};if(pz[d.id])return;pz[d.id]=d;await withTimeout(ref.set({pz}))}
  if(galCache&&!galCache.some(x=>x.id===d.id))galCache.unshift(d)}
// sube las que se quedaron sin subir (sin conexión, sin permiso…)
async function galFlush(){const s=pzStore();if(!s.pend.length)return 0;let n=0;
  for(const id of s.pend.slice()){const d=s.all[id];if(!d)continue;try{await galSave(d);n++;const t=pzStore();t.pend=t.pend.filter(x=>x!==id);store.set(PZ_K,t)}catch(e){galErr=String(e&&(e.code||e.message)||e);break}}return n}

/* ---------- pintor ---------- */
let PZ=null; // estado del pintor: {d,g,R,col,tool,mir,und,red,back}
function pzNew(k){const R=PZ_R[k];return k==='s'?{k,n:'',px:pzEnc(Array(R*R).fill(11))}:{k,n:'',a:'una',st:0,px:pzEnc(Array(R*R).fill(-1))}}
function pzPaint(base,back){const d=base?{...base}:pzNew('m');delete d.id;d.au='';const R=PZ_R[d.k];
  PZ={d,g:pxDecode(d.px),g0:pxDecode(d.px),R,col:d.k==='s'?3:0,tool:'pen',mir:false,und:[],red:[],back:back||creadorHome,dirty:false};pzScreen();scrollTo(0,0)}
const PZ_TOOLS=[['pen','✏️','Lápiz'],['era','⌫','Goma'],['fill','🪣','Relleno'],['pick','💧','Cuentagotas']];
function pzScreen(){const P=PZ,d=P.d,mu=d.k==='m';
  $('#app').innerHTML=`<div class="top"><div><h1>${mu?'Pintar un mueble':'Pintar una baldosa'}</h1><div class="case">${mu?'Lienzo de 20×20: lo que dejes sin pintar es transparente':'Baldosa de 12×12: se repite en cada casilla del suelo'}</div></div><button class="btn" id="pzX">Cancelar</button></div>
  <div class="pzwrap"><div class="pzcv"><canvas id="pzC" width="480" height="480" aria-label="Lienzo"></canvas></div>
   <div class="pztools" role="toolbar">${PZ_TOOLS.map(([k,i,l])=>`<button class="pzt${P.tool===k?' on':''}" data-pt="${k}" aria-pressed="${P.tool===k}"><span>${i}</span><small>${l}</small></button>`).join('')}
    <button class="pzt${P.mir?' on':''}" id="pzMir" aria-pressed="${P.mir}"><span>⇹</span><small>Espejo</small></button>
    <button class="pzt" id="pzFlip"><span>↔</span><small>Voltear</small></button>
    <button class="pzt" id="pzUndo"><span>↶</span><small>Deshacer</small></button>
    <button class="pzt" id="pzRedo"><span>↷</span><small>Rehacer</small></button></div>
   <div class="pzpal" id="pzPal">${PXPAL.map((c,k)=>`<button data-pc="${k}" style="background:${c}" class="${k===P.col?'on':''}" aria-label="Color ${k+1}"></button>`).join('')}</div>
   <div class="tools"><button class="btn sm" id="pzFrom">Partir de…</button><button class="btn sm" id="pzClr">Empezar de cero</button></div>
   <p class="note">${P.mir?'Espejo activado: lo que pintas a un lado se repite al otro.':'Con «Espejo», lo que pintas a un lado se repite al otro, para piezas simétricas.'}</p></div>
  <h3 class="sec">Así se verá</h3><div class="pzprev" id="pzPrev"></div>
  <h3 class="sec">${mu?'Nombre y comportamiento':'Nombre'}</h3><div id="pzF"></div>
  <div class="tools"><button class="btn pri big" id="pzOk">Guardar y compartir en la galería</button></div>
  <p class="note">Al guardarla, la pieza se sube a la galería y cualquier autor podrá usarla en sus casos. Una vez compartida ya no se puede cambiar, pero sí copiar para hacer otra versión.</p><div class="status" id="status" role="status"></div>`;
  pzFields();pzDraw();pzPrev();pzBind()}
function pzFields(){const d=PZ.d,f=$('#pzF');if(!f)return;
  if(d.k==='s'){f.innerHTML=`<input id="pzN" class="edin" maxlength="28" value="${esc(d.n)}" placeholder="Mármol verde, tarima clara…"><p class="note">Para encontrarla en la galería. Las baldosas no salen en las declaraciones.</p>`;$('#pzN').oninput=e=>{d.n=e.target.value;PZ.dirty=true};return}
  const pl=pzPlural(d),ob=pzOB({...d,n:d.n.trim()||'tetera',s1:(d.s1||'').trim()});
  f.innerHTML=`<div class="edrow"><span>Artículo</span><div class="edseg sm" id="pzA">${['un','una','unos','unas'].map(a=>`<button class="tab${a===d.a?' on':''}" data-a="${a}">${a}</button>`).join('')}</div></div>
   <div class="edrow"><span>Nombre</span><input id="pzN" class="edin" maxlength="28" value="${esc(d.n)}" placeholder="${pl?'cajas de té':'tetera'}"></div>
   ${pl?`<div class="edrow"><span>En singular</span><input id="pzS" class="edin" maxlength="28" value="${esc(d.s1||'')}" placeholder="caja de té"></div>`:''}
   <div class="edrow"><span>Encima</span><div class="edseg sm" id="pzSt"><button class="tab${d.st?' on':''}" data-st="1">Se puede estar encima</button><button class="tab${d.st?'':' on'}" data-st="0">Bloquea la casilla</button></div></div>
   <p class="note" id="pzEj">En las declaraciones: «Ana estaba junto a ${esc(ob[1])}» · «…en una habitación sin ${esc(ob[2])}»${d.st?` · «Ana estaba sobre ${esc(ob[1])}»`:''}.</p>`;
  $('#pzA').onclick=e=>{const b=e.target.closest('[data-a]');if(b){d.a=b.dataset.a;PZ.dirty=true;pzFields()}};
  $('#pzSt').onclick=e=>{const b=e.target.closest('[data-st]');if(b){d.st=+b.dataset.st;PZ.dirty=true;pzFields()}};
  const ej=()=>{const o=pzOB({...d,n:d.n.trim()||'tetera',s1:(d.s1||'').trim()});$('#pzEj').textContent=`En las declaraciones: «Ana estaba junto a ${o[1]}» · «…en una habitación sin ${o[2]}»${d.st?` · «Ana estaba sobre ${o[1]}»`:''}.`};
  $('#pzN').oninput=e=>{d.n=e.target.value;PZ.dirty=true;ej()};const s=$('#pzS');if(s)s.oninput=e=>{d.s1=e.target.value;PZ.dirty=true;ej()}}
function pzDraw(){const P=PZ,cv=$('#pzC');if(!cv)return;const x=cv.getContext('2d'),R=P.R,u=cv.width/R;x.clearRect(0,0,cv.width,cv.height);
  for(let i=0;i<R*R;i++){const cx=(i%R)*u,cy=Math.floor(i/R)*u,v=P.g[i];
    if(v<0){x.fillStyle=((i%R)+Math.floor(i/R))%2?'#d9d4cf':'#f1eeea';x.fillRect(cx,cy,u,u)}else{x.fillStyle=PXPAL[v];x.fillRect(cx,cy,u,u)}}
  x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;x.beginPath();for(let k=1;k<R;k++){x.moveTo(k*u+.5,0);x.lineTo(k*u+.5,cv.height);x.moveTo(0,k*u+.5);x.lineTo(cv.width,k*u+.5)}x.stroke();
  if(P.mir){x.strokeStyle='rgba(228,59,68,.8)';x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.moveTo(cv.width/2,0);x.lineTo(cv.width/2,cv.height);x.stroke();x.setLineDash([])}}
function pzPrev(){const P=PZ,el=$('#pzPrev');if(!el)return;const d=P.d,b=bt();
  if(d.k==='s'){TILES.__pre=pzEnc(P.g);el.innerHTML=`<svg viewBox="0 0 180 180"><defs>${tilePat('pzpre','__pre',b)}</defs><rect width="180" height="180" fill="url(#pzpre)"/><path d="M60 0v180M120 0v180M0 60h180M0 120h180" stroke="${INK}" stroke-opacity=".28" stroke-width="1.2"/></svg><small>Así queda el suelo de una sala de 3×3 casillas</small>`;return}
  const svg=pxSvg(P.g),floors=['salon','cocina','dormitorio','claro'];
  el.innerHTML=`<svg viewBox="0 0 240 60"><defs>${floors.map(th=>b.floor===3?patPx('pzf'+th,THEMES[th].f,pxPair(THEMES[th].c)):patDef('pzf'+th,THEMES[th].f,THEMES[th].c)).join('')}</defs>${floors.map((th,k)=>`<rect x="${k*60}" y="0" width="60" height="60" fill="url(#pzf${th})"/><g transform="translate(${k*60} 0)">${svg}</g>`).join('')}</svg><small>Sobre distintos suelos, al tamaño de una casilla</small>`}
function pzBind(){const P=PZ,cv=$('#pzC');
  const cell=e=>{const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*P.R),y=Math.floor((e.clientY-r.top)/r.height*P.R);return x<0||y<0||x>=P.R||y>=P.R?-1:y*P.R+x};
  const snap=()=>{P.und.push(P.g.slice());if(P.und.length>60)P.und.shift();P.red=[]};
  // en las baldosas no hay transparencia: la goma devuelve el píxel a como estaba al abrir el editor
  const set=(i,v)=>{const R=P.R,x=i%R,y=Math.floor(i/R),m=y*R+(R-1-x),o=j=>v<0&&P.d.k==='s'?(P.g0[j]>=0?P.g0[j]:11):v;P.g[i]=o(i);if(P.mir)P.g[m]=o(m)};
  const flood=(i,v)=>{const R=P.R,from=P.g[i];if(from===v)return;const st=[i];while(st.length){const j=st.pop();if(P.g[j]!==from)continue;P.g[j]=v;const x=j%R,y=Math.floor(j/R);if(x)st.push(j-1);if(x<R-1)st.push(j+1);if(y)st.push(j-R);if(y<R-1)st.push(j+R)}};
  // con espejo, también se rellena la zona simétrica (solo si es del mismo color que la original)
  const fill=(i,v)=>{const R=P.R,from=P.g[i],m=Math.floor(i/R)*R+(R-1-i%R);flood(i,v);if(P.mir&&P.g[m]===from)flood(m,v)};
  let down=false,last=-1;
  cv.onpointerdown=e=>{const i=cell(e);if(i<0)return;e.preventDefault();
    if(P.tool==='pick'){const v=P.g[i];if(v>=0){P.col=v;P.tool='pen';pzScreen()}return}
    snap();P.dirty=true;const v=P.tool==='era'?-1:P.col;if(P.tool==='fill'){fill(i,v);pzDraw();pzPrev();return}
    down=true;last=i;set(i,v);pzDraw();try{cv.setPointerCapture(e.pointerId)}catch(x){}};
  cv.onpointermove=e=>{if(!down)return;const i=cell(e);if(i<0||i===last)return;
    // une los puntos para que un trazo rápido no deje huecos
    const R=P.R,x0=last%R,y0=Math.floor(last/R),x1=i%R,y1=Math.floor(i/R),n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0)),v=P.tool==='era'?-1:P.col;
    for(let k=1;k<=n;k++)set(Math.round(y0+(y1-y0)*k/n)*R+Math.round(x0+(x1-x0)*k/n),v);last=i;pzDraw();e.preventDefault()};
  const up=()=>{if(down){down=false;pzPrev()}};cv.onpointerup=up;cv.onpointercancel=up;
  $('#app').querySelector('.pztools').onclick=e=>{const b=e.target.closest('[data-pt]');if(b){P.tool=b.dataset.pt;pzScreen()}};
  $('#pzMir').onclick=()=>{P.mir=!P.mir;pzScreen()};
  $('#pzFlip').onclick=()=>{snap();P.dirty=true;const R=P.R;P.g=P.g.map((v,i)=>P.g[Math.floor(i/R)*R+(R-1-i%R)]);pzDraw();pzPrev()};
  $('#pzUndo').onclick=()=>{if(!P.und.length)return;P.red.push(P.g.slice());P.g=P.und.pop();pzDraw();pzPrev()};
  $('#pzRedo').onclick=()=>{if(!P.red.length)return;P.und.push(P.g.slice());P.g=P.red.pop();pzDraw();pzPrev()};
  $('#pzPal').onclick=e=>{const b=e.target.closest('[data-pc]');if(!b)return;P.col=+b.dataset.pc;if(P.tool==='era'||P.tool==='pick')P.tool='pen';pzScreen()};
  $('#pzClr').onclick=()=>{snap();P.dirty=true;P.g=pxDecode(pzNew(P.d.k).px);pzDraw();pzPrev()};
  $('#pzFrom').onclick=pzFromSheet;
  $('#pzX').onclick=()=>{const go=()=>{const b=P.back;PZ=null;b()};if(P.dirty)confirmBox('¿Salir sin guardar?','Perderás lo que has pintado.','Salir','Seguir pintando',go);else go()};
  $('#pzOk').onclick=pzSave}
// pasa a la cuadrícula de 12×12 un suelo de patPx (rectángulos de 5 unidades)
function pzFromFloor(th){const T=THEMES[th],svg=patPx('x',T.f,pxPair(T.c)),g=Array(144).fill(0);
  svg.replace(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-fA-F]{6})"\/>/g,(m,x,y,w,h,c)=>{let v=PXPAL.indexOf(c.toLowerCase());if(v<0)v=PXPAL.indexOf(pxNear(c));
    for(let yy=y/5;yy<(+y+ +h)/5&&yy<12;yy++)for(let xx=x/5;xx<(+x+ +w)/5&&xx<12;xx++)g[yy*12+xx]=v});return g}
function pzFromSheet(){const P=PZ,mu=P.d.k==='m';sheetStack=[];
  const mine=Object.values(pzStore().all).filter(d=>d.k===P.d.k);
  const btn=(key,svg,lbl)=>`<button data-fr="${esc(key)}"><svg viewBox="0 0 60 60">${svg}</svg><small>${esc(lbl)}</small></button>`;
  let body='<p>La pieza elegida se copia en el lienzo para que la retoques.</p>';
  if(mine.length)body+=`<h3 class="sec">De la galería y tus piezas</h3><div class="edfl obj">${mine.map(d=>btn('g:'+d.id,mu?pxSvg(pxDecode(d.px)):`<defs>${tilePat('fr'+d.id,d.id,BT.pixel)}</defs><rect width="60" height="60" fill="url(#fr${d.id})"/>`,d.n)).join('')}</div>`;
  if(mu){const ks=Object.keys(PXS).filter(k=>k.startsWith('OB.')&&!k.startsWith('OB.u_')&&OB[k.slice(3)]&&k!=='OB.testigo'&&k!=='OB.sangre').sort((a,b)=>OB[a.slice(3)][0].localeCompare(OB[b.slice(3)][0],'es'));
    body+=`<h3 class="sec">Muebles del juego</h3><div class="edfl obj">${ks.map(k=>btn('o:'+k,pxSvg(pxDecode(PXS[k])),OB[k.slice(3)][0])).join('')}</div>`}
  else{const ks=[...new Set(Object.keys(THEMES).map(k=>THEMES[k].f+'|'+THEMES[k].c.join()))].map(x=>Object.keys(THEMES).find(k=>THEMES[k].f+'|'+THEMES[k].c.join()===x));
    body+=`<h3 class="sec">Suelos del juego</h3><div class="edfl">${ks.map(th=>btn('t:'+th,patPx('fs'+th,THEMES[th].f,pxPair(THEMES[th].c)).replace('<pattern','<defs><pattern').replace(/<\/pattern>$/,'</pattern></defs>')+`<rect width="60" height="60" fill="url(#fs${th})"/>`,THEMES[th].n[2])).join('')}</div>`}
  sheet('Partir de una pieza',body);
  $('#mbox').querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{const v=b.dataset.fr,t=v.slice(0,1),k=v.slice(2);P.und.push(P.g.slice());P.red=[];P.dirty=true;
    if(t==='g'){const d=pzGet(k);P.g=pxDecode(d.px);if(mu&&!P.d.n){P.d.a=d.a;P.d.st=d.st}}else if(t==='o'){P.g=pxDecode(PXS[k]);const o=OB[k.slice(3)];if(!P.d.n)P.d.st=o[3]?1:0}else P.g=pzFromFloor(k);
    closeSheet();pzScreen()})}
async function pzSave(){const P=PZ,d=P.d,mu=d.k==='m';d.n=d.n.trim().replace(/[<>]/g,'');if(d.s1)d.s1=d.s1.trim().replace(/[<>]/g,'');
  if(!d.n){say('Ponle un nombre a la pieza.',true);$('#pzN').focus();return}
  if(mu&&!P.g.some(v=>v>=0)){say('El lienzo está vacío: pinta algo antes de guardar.',true);return}
  if(mu&&OB[Object.keys(OB).find(k=>!k.startsWith('u_')&&OB[k][0].toLowerCase()===d.n.toLowerCase())])say('Ya hay un mueble del juego con ese nombre: en las declaraciones se confundirían. Mejor elige otro.',true);
  d.px=pzEnc(P.g);d.au=(typeof detName==='function'&&detName()||'').slice(0,24);d.d=Date.now();if(!mu){delete d.a;delete d.st;delete d.s1}else if(!pzPlural(d))delete d.s1;else d.s1=d.s1||d.n;
  d.id=pzHash(d);const v=pzValid(d);if(!v){say('No he podido guardar la pieza.',true);return}
  pzKeep(v,true);const b=$('#pzOk');b.disabled=true;b.textContent='Subiendo a la galería…';let ok=true;
  try{await galSave(v)}catch(e){ok=false;const s=pzStore();if(!s.pend.includes(v.id))s.pend.push(v.id);store.set(PZ_K,s);galErr=String(e&&(e.code||e.message)||e)}
  const back=P.back;PZ=null;back(v);say(ok?`«${v.n}» está en la galería.`:`«${v.n}» se ha guardado en este navegador; se subirá a la galería cuando haya conexión.`,!ok)}

/* ---------- pantalla de piezas (desde el creador) ---------- */
let pzTab='m';
function pzHome(){S=null;G=null;const s=pzStore();
  $('#app').innerHTML=`<div class="top"><div><h1>Pintor de piezas</h1><div class="case">Muebles y suelos en píxeles para tus casos</div></div><button class="btn" id="pzBack">Volver</button></div>
  <div class="menu edmenu"><button class="hm" id="pzNm"><b>Pintar un mueble ›</b><span>Lienzo de 20×20 con la paleta de 32 colores</span></button><button class="hm" id="pzNs"><b>Pintar una baldosa ›</b><span>Suelo de 12×12 que se repite por la sala</span></button></div>
  <div class="tabs"><button class="tab${pzTab==='m'?' on':''}" data-pz="m">Muebles</button><button class="tab${pzTab==='s'?' on':''}" data-pz="s">Suelos</button></div>
  <div id="pzL"><p class="loading">Abriendo la galería…</p></div><div class="status" id="status" role="status"></div>`;
  $('#pzBack').onclick=creadorHome;$('#pzNm').onclick=()=>pzPaint(pzNew('m'),pzHome);$('#pzNs').onclick=()=>pzPaint(pzNew('s'),pzHome);
  $('#app').querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-pz]');if(b){pzTab=b.dataset.pz;pzHome()}};
  const list=()=>{const t=pzStore(),gal=galCache||[],ids=new Set(gal.map(d=>d.id)),mine=t.mine.map(id=>t.all[id]).filter(d=>d&&d.k===pzTab),others=gal.filter(d=>d.k===pzTab&&!t.mine.includes(d.id));
    const card=d=>`<button data-pv="${d.id}">${pzIcon(d)}<small>${esc(d.n)}</small>${t.pend.includes(d.id)?'<i class="st pend">sin subir</i>':d.k==='m'&&d.st?'<i class="st">pisable</i>':''}</button>`;
    $('#pzL').innerHTML=`<h3 class="sec">Tus piezas · ${mine.length}</h3>${mine.length?`<div class="edfl obj">${mine.map(card).join('')}</div>`:'<p class="note">Todavía no has pintado ninguna.</p>'}
      ${t.pend.length?`<div class="edcard warn"><p>${t.pend.length===1?'Hay una pieza':'Hay '+t.pend.length+' piezas'} sin subir a la galería.</p><button class="btn sm" id="pzRetry">Subirlas ahora</button></div>`:''}
      <h3 class="sec">Galería de la comunidad · ${others.length}</h3>${others.length?`<div class="edfl obj">${others.map(card).join('')}</div>`:`<p class="note">${galErr?'No se ha podido abrir la galería ('+esc(galErr)+'). Tus piezas siguen en este navegador.':'Aún no hay piezas de otros autores.'}</p>`}`;
    $('#pzL').onclick=e=>{const b=e.target.closest('[data-pv]');if(b)pzInfo(b.dataset.pv,pzHome)};
    const r=$('#pzRetry');if(r)r.onclick=async()=>{r.disabled=true;r.textContent='Subiendo…';const n=await galFlush();say(n?`Subidas: ${n}.`:'No se ha podido conectar con la galería.',!n);list()}};
  list();galLoad(true).then(()=>{if($('#pzL'))list()});galFlush().then(n=>{if(n&&$('#pzL'))list()});scrollTo(0,0)}
function pzIcon(d){return d.k==='m'?`<svg viewBox="0 0 60 60">${OB[pzKey(d.id)]?OB[pzKey(d.id)][4]:pxSvg(pxDecode(d.px))}</svg>`:`<svg viewBox="0 0 60 60"><defs>${tilePat('ic'+d.id,d.id,bt())}</defs><rect width="60" height="60" fill="url(#ic${d.id})"/></svg>`}
function pzInfo(id,back){const d=pzGet(id);if(!d)return;sheetStack=[];const o=d.k==='m'?pzOB(d):null;
  sheet(esc(cap(d.n)),`<div class="pzinfo">${pzIcon(d).replace('<svg ','<svg class="big" ')}<div>${o?`<p><b>${esc(cap(o[1]))}</b> · ${o[3]?'se puede estar encima':'bloquea la casilla'}</p>`:'<p><b>Baldosa de suelo</b></p>'}
    <p class="note">${d.au?'Pintada por '+esc(d.au):'Autor anónimo'}${d.d?' · '+new Date(d.d).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'}):''}</p></div></div>
    <div class="tools"><button class="btn pri" id="pzCopy">Hacer una copia para retocarla</button></div>`);
  $('#pzCopy').onclick=()=>{closeSheet();pzPaint({...d,n:d.n},back)}}
pzRegAll();
