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
// ejemplo de declaración en el pintor, en el idioma de los textos (los artículos y gA/gNo están en generador_tr.js)
const pzEx=d=>{const ob=pzOB(d);if(CL()==='es')return[ob[1],ob[2]];const x=obPz(ob);return x?[gA(x),gNo(x)]:[ob[1],ob[2]]};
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
  galBusy=(async()=>{galErr='';const env=await galEnv();if(!env){galErr=_t('pz2');return galCache||[]}
    let raw=[];
    if(env.gh)raw=(await nube.list('piezas',{limit:500})).map(d=>({...(d.data||{}),id:d.doc}));
    else{const snap=await withTimeout(env.db.collection('piezas').limit(1000).get());snap.docs.forEach(x=>{if(!x.exists)return;const pz=(x.data()||{}).pz||{};Object.keys(pz).forEach(id=>raw.push({...pz[id],id}))})}
    const out=[],s=pzStore(),ret=comRetired();
    for(const r of raw){const d=pzValid(r);if(!d||pzHash(d)!==d.id||ret.has(d.id))continue;out.push(d);if(!s.all[d.id])s.all[d.id]=d;pzReg(d,true)}
    store.set(PZ_K,s);setBoardTheme(window.MTHEME||'clasico');galCache=out.sort((a,b)=>(b.d||0)-(a.d||0));galAt=Date.now();return galCache})()
    .catch(e=>{galErr=String(e&&(e.code||e.message)||e);return galCache||[]}).finally(()=>{galBusy=null});
  return galBusy}
async function galSave(d){const env=await galEnv();if(!env)throw new Error(_t('pz3'));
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
const PZ_TOOLS=i18nLive(()=>([['pen','✏️',_t('pz4')],['era','⌫',_t('pz5')],['fill','🪣',_t('pz6')],['pick','💧',_t('pz7')]]));
function pzScreen(){const P=PZ,d=P.d,mu=d.k==='m';
  $('#app').innerHTML=`<div class="top"><div><h1>${mu?_t('pz8'):_t('pz9')}</h1><div class="case">${mu?_t('pz10'):_t('pz11')}</div></div><button class="btn" id="pzX">${_t('pz12')}</button></div>
  <div class="pzwrap"><div class="pzcv"><canvas id="pzC" width="480" height="480" aria-label="${_t('pz13')}"></canvas></div>
   <div class="pztools" role="toolbar">${PZ_TOOLS.map(([k,i,l])=>`<button class="pzt${P.tool===k?' on':''}" data-pt="${k}" aria-pressed="${P.tool===k}"><span>${i}</span><small>${l}</small></button>`).join('')}
    <button class="pzt${P.mir?' on':''}" id="pzMir" aria-pressed="${P.mir}"><span>⇹</span><small>${_t('pz14')}</small></button>
    <button class="pzt" id="pzFlip"><span>↔</span><small>${_t('pz15')}</small></button>
    <button class="pzt" id="pzUndo"><span>↶</span><small>${_t('pz16')}</small></button>
    <button class="pzt" id="pzRedo"><span>↷</span><small>${_t('pz17')}</small></button></div>
   <div class="pzpal" id="pzPal">${PXPAL.map((c,k)=>`<button data-pc="${k}" style="background:${c}" class="${k===P.col?'on':''}" aria-label="${_t('pz18',k+1)}"></button>`).join('')}</div>
   <div class="tools"><button class="btn sm" id="pzFrom">${_t('pz19')}</button><button class="btn sm" id="pzClr">${_t('pz20')}</button></div>
   <p class="note">${P.mir?_t('pz21'):_t('pz22')}</p></div>
  <h3 class="sec">${_t('pz23')}</h3><div class="pzprev" id="pzPrev"></div>
  <h3 class="sec">${mu?_t('pz24'):_t('pz25')}</h3><div id="pzF"></div>
  <div class="tools"><button class="btn pri big" id="pzOk">${_t('pz26')}</button></div>
  <p class="note">${_t('pz27')}</p><div class="status" id="status" role="status"></div>`;
  pzFields();pzDraw();pzPrev();pzBind()}
function pzFields(){const d=PZ.d,f=$('#pzF');if(!f)return;
  if(d.k==='s'){f.innerHTML=`<input id="pzN" class="edin" maxlength="28" value="${esc(d.n)}" placeholder="${_t('pz28')}"><p class="note">${_t('pz29')}</p>`;$('#pzN').oninput=e=>{d.n=e.target.value;PZ.dirty=true};return}
  const pl=pzPlural(d),ob=pzEx({...d,n:d.n.trim()||(pl?_t('pz32'):_t('pz.tea')),s1:(d.s1||'').trim()||_t('pz34')});
  f.innerHTML=`<div class="edrow"><span>${_t('pz30')}</span><div class="edseg sm" id="pzA">${pzArts().map(([a,l])=>`<button class="tab${a===d.a||(pzArts().length<4&&pzArtSame(a,d.a))?' on':''}" data-a="${a}">${l}</button>`).join('')}</div></div>
   <div class="edrow"><span>${_t('pz25')}</span><input id="pzN" class="edin" maxlength="28" value="${esc(d.n)}" placeholder="${pl?_t('pz32'):_t('pz.tea')}"></div>
   ${pl?`<div class="edrow"><span>${_t('pz33')}</span><input id="pzS" class="edin" maxlength="28" value="${esc(d.s1||'')}" placeholder="${_t('pz34')}"></div>`:''}
   <div class="edrow"><span>${_t('pz35')}</span><div class="edseg sm" id="pzSt"><button class="tab${d.st?' on':''}" data-st="1">${_t('pz36')}</button><button class="tab${d.st?'':' on'}" data-st="0">${_t('pz37')}</button></div></div>
   <p class="note" id="pzEj">${esc(_t('pz38',ob[0],ob[1],!!d.st))}</p>`;
  $('#pzA').onclick=e=>{const b=e.target.closest('[data-a]');if(b){d.a=b.dataset.a;PZ.dirty=true;pzFields()}};
  $('#pzSt').onclick=e=>{const b=e.target.closest('[data-st]');if(b){d.st=+b.dataset.st;PZ.dirty=true;pzFields()}};
  const ej=()=>{const o=pzEx({...d,n:d.n.trim()||(pl?_t('pz32'):_t('pz.tea')),s1:(d.s1||'').trim()||_t('pz34')});$('#pzEj').textContent=_t('pz38',o[0],o[1],!!d.st)};
  $('#pzN').oninput=e=>{d.n=e.target.value;PZ.dirty=true;ej()};const s=$('#pzS');if(s)s.oninput=e=>{d.s1=e.target.value;PZ.dirty=true;ej()}}
function pzDraw(){const P=PZ,cv=$('#pzC');if(!cv)return;const x=cv.getContext('2d'),R=P.R,u=cv.width/R;x.clearRect(0,0,cv.width,cv.height);
  for(let i=0;i<R*R;i++){const cx=(i%R)*u,cy=Math.floor(i/R)*u,v=P.g[i];
    if(v<0){x.fillStyle=((i%R)+Math.floor(i/R))%2?'#d9d4cf':'#f1eeea';x.fillRect(cx,cy,u,u)}else{x.fillStyle=PXPAL[v];x.fillRect(cx,cy,u,u)}}
  x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;x.beginPath();for(let k=1;k<R;k++){x.moveTo(k*u+.5,0);x.lineTo(k*u+.5,cv.height);x.moveTo(0,k*u+.5);x.lineTo(cv.width,k*u+.5)}x.stroke();
  if(P.mir){x.strokeStyle='rgba(228,59,68,.8)';x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.moveTo(cv.width/2,0);x.lineTo(cv.width/2,cv.height);x.stroke();x.setLineDash([])}}
function pzPrev(){const P=PZ,el=$('#pzPrev');if(!el)return;const d=P.d,b=bt();
  if(d.k==='s'){TILES.__pre=pzEnc(P.g);el.innerHTML=`<svg viewBox="0 0 180 180"><defs>${tilePat('pzpre','__pre',b)}</defs><rect width="180" height="180" fill="url(#pzpre)"/><path d="M60 0v180M120 0v180M0 60h180M0 120h180" stroke="${INK}" stroke-opacity=".28" stroke-width="1.2"/></svg><small>${_t('pz40')}</small>`;return}
  const svg=pxSvg(P.g),floors=['salon','cocina','dormitorio','claro'];
  el.innerHTML=`<svg viewBox="0 0 240 60"><defs>${floors.map(th=>b.floor===3?patPx('pzf'+th,THEMES[th].f,pxPair(THEMES[th].c)):patDef('pzf'+th,THEMES[th].f,THEMES[th].c)).join('')}</defs>${floors.map((th,k)=>`<rect x="${k*60}" y="0" width="60" height="60" fill="url(#pzf${th})"/><g transform="translate(${k*60} 0)">${svg}</g>`).join('')}</svg><small>${_t('pz41')}</small>`}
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
  $('#pzX').onclick=()=>{const go=()=>{const b=P.back;PZ=null;b()};if(P.dirty)confirmBox(_t('pz42'),_t('pz43'),_t('pz44'),_t('pz45'),go);else go()};
  $('#pzOk').onclick=pzSave}
// pasa a la cuadrícula de 12×12 un suelo de patPx (rectángulos de 5 unidades)
function pzFromFloor(th){const T=THEMES[th],svg=patPx('x',T.f,pxPair(T.c)),g=Array(144).fill(0);
  svg.replace(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-fA-F]{6})"\/>/g,(m,x,y,w,h,c)=>{let v=PXPAL.indexOf(c.toLowerCase());if(v<0)v=PXPAL.indexOf(pxNear(c));
    for(let yy=y/5;yy<(+y+ +h)/5&&yy<12;yy++)for(let xx=x/5;xx<(+x+ +w)/5&&xx<12;xx++)g[yy*12+xx]=v});return g}
function pzFromSheet(){const P=PZ,mu=P.d.k==='m';sheetStack=[];
  const mine=Object.values(pzStore().all).filter(d=>d.k===P.d.k);
  const btn=(key,svg,lbl)=>`<button data-fr="${esc(key)}"><svg viewBox="0 0 60 60">${svg}</svg><small>${esc(lbl)}</small></button>`;
  let body='<p>'+_t('pz46')+'</p>';
  if(mine.length)body+=`<h3 class="sec">${_t('pz47')}</h3><div class="edfl obj">${mine.map(d=>btn('g:'+d.id,mu?pxSvg(pxDecode(d.px)):`<defs>${tilePat('fr'+d.id,d.id,BT.pixel)}</defs><rect width="60" height="60" fill="url(#fr${d.id})"/>`,d.n)).join('')}</div>`;
  if(mu){const ks=Object.keys(PXS).filter(k=>k.startsWith('OB.')&&!k.startsWith('OB.u_')&&OB[k.slice(3)]&&k!=='OB.testigo'&&k!=='OB.sangre').sort((a,b)=>obNm(a.slice(3)).localeCompare(obNm(b.slice(3)),'es'));
    body+=`<h3 class="sec">${_t('pz48')}</h3><div class="edfl obj">${ks.map(k=>btn('o:'+k,pxSvg(pxDecode(PXS[k])),obNm(k.slice(3)))).join('')}</div>`}
  else{const ks=[...new Set(Object.keys(THEMES).map(k=>THEMES[k].f+'|'+THEMES[k].c.join()))].map(x=>Object.keys(THEMES).find(k=>THEMES[k].f+'|'+THEMES[k].c.join()===x));
    body+=`<h3 class="sec">${_t('pz49')}</h3><div class="edfl">${ks.map(th=>btn('t:'+th,patPx('fs'+th,THEMES[th].f,pxPair(THEMES[th].c)).replace('<pattern','<defs><pattern').replace(/<\/pattern>$/,'</pattern></defs>')+`<rect width="60" height="60" fill="url(#fs${th})"/>`,THEMES[th].n[2])).join('')}</div>`}
  sheet(_t('pz50'),body);
  $('#mbox').querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{const v=b.dataset.fr,t=v.slice(0,1),k=v.slice(2);P.und.push(P.g.slice());P.red=[];P.dirty=true;
    if(t==='g'){const d=pzGet(k);P.g=pxDecode(d.px);if(mu&&!P.d.n){P.d.a=d.a;P.d.st=d.st}}else if(t==='o'){P.g=pxDecode(PXS[k]);const o=OB[k.slice(3)];if(!P.d.n)P.d.st=o[3]?1:0}else P.g=pzFromFloor(k);
    closeSheet();pzScreen()})}
async function pzSave(){const P=PZ,d=P.d,mu=d.k==='m';d.n=d.n.trim().replace(/[<>]/g,'');if(d.s1)d.s1=d.s1.trim().replace(/[<>]/g,'');
  if(!d.n){say(_t('pz51'),true);$('#pzN').focus();return}
  if(mu&&!P.g.some(v=>v>=0)){say(_t('pz52'),true);return}
  if(mu&&OB[Object.keys(OB).find(k=>!k.startsWith('u_')&&OB[k][0].toLowerCase()===d.n.toLowerCase())])say(_t('pz53'),true);
  d.px=pzEnc(P.g);d.au=(typeof detName==='function'&&detName()||'').slice(0,24);d.d=Date.now();if(!mu){delete d.a;delete d.st;delete d.s1}else if(!pzPlural(d))delete d.s1;else d.s1=d.s1||d.n;
  d.id=pzHash(d);const v=pzValid(d);if(!v){say(_t('pz54'),true);return}
  pzKeep(v,true);const b=$('#pzOk');b.disabled=true;b.textContent=_t('pz55');let ok=true;
  try{await galSave(v)}catch(e){ok=false;const s=pzStore();if(!s.pend.includes(v.id))s.pend.push(v.id);store.set(PZ_K,s);galErr=String(e&&(e.code||e.message)||e)}
  const back=P.back;PZ=null;back(v);say(ok?`${_t('pz56',v.n)}`:`${_t('pz57',v.n)}`,!ok)}

/* ---------- pantalla de piezas (desde el creador) ---------- */
let pzTab='m';
function pzHome(){S=null;G=null;const s=pzStore();
  $('#app').innerHTML=`<div class="top"><div><h1>${_t('pz58')}</h1><div class="case">${_t('pz59')}</div></div><button class="btn" id="pzBack">${_t('pz60')}</button></div>
  <div class="menu edmenu"><button class="hm" id="pzNm"><b>${_t('pz61')}</b><span>${_t('pz62')}</span></button><button class="hm" id="pzNs"><b>${_t('pz63')}</b><span>${_t('pz64')}</span></button></div>
  <div class="tabs"><button class="tab${pzTab==='m'?' on':''}" data-pz="m">${_t('pz65')}</button><button class="tab${pzTab==='s'?' on':''}" data-pz="s">${_t('pz66')}</button></div>
  <div id="pzL"><p class="loading">${_t('pz67')}</p></div><div class="status" id="status" role="status"></div>`;
  $('#pzBack').onclick=creadorHome;$('#pzNm').onclick=()=>pzPaint(pzNew('m'),pzHome);$('#pzNs').onclick=()=>pzPaint(pzNew('s'),pzHome);
  $('#app').querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-pz]');if(b){pzTab=b.dataset.pz;pzHome()}};
  const list=()=>{const t=pzStore(),gal=galCache||[],ids=new Set(gal.map(d=>d.id)),mine=t.mine.map(id=>t.all[id]).filter(d=>d&&d.k===pzTab),others=gal.filter(d=>d.k===pzTab&&!t.mine.includes(d.id));
    const card=d=>`<button data-pv="${d.id}">${pzIcon(d)}<small>${esc(d.n)}</small>${t.pend.includes(d.id)?'<i class="st pend">'+_t('pz68')+'</i>':d.k==='m'&&d.st?'<i class="st">'+_t('ed.walk')+'</i>':''}</button>`;
    $('#pzL').innerHTML=`<h3 class="sec">${_t('pz69',mine.length)}</h3>${mine.length?`<div class="edfl obj">${mine.map(card).join('')}</div>`:'<p class="note">'+_t('pz70')+'</p>'}
      ${t.pend.length?`<div class="edcard warn"><p>${_t('pz71',t.pend.length===1?_t('pz72'):''+_t('pz73')+' '+t.pend.length+' piezas')}</p><button class="btn sm" id="pzRetry">${_t('pz74')}</button></div>`:''}
      <h3 class="sec">${_t('pz75',others.length)}</h3>${others.length?`<div class="edfl obj">${others.map(card).join('')}</div>`:`<p class="note">${galErr?_t('pz76')+esc(galErr)+_t('pz77'):_t('pz78')}</p>`}`;
    $('#pzL').onclick=e=>{const b=e.target.closest('[data-pv]');if(b)pzInfo(b.dataset.pv,pzHome)};
    const r=$('#pzRetry');if(r)r.onclick=async()=>{r.disabled=true;r.textContent=_t('pz79');const n=await galFlush();say(n?`Subidas: ${n}.`:_t('pz80'),!n);list()}};
  list();galLoad(true).then(()=>{if($('#pzL'))list()});galFlush().then(n=>{if(n&&$('#pzL'))list()});scrollTo(0,0)}
function pzIcon(d){return d.k==='m'?`<svg viewBox="0 0 60 60">${OB[pzKey(d.id)]?OB[pzKey(d.id)][4]:pxSvg(pxDecode(d.px))}</svg>`:`<svg viewBox="0 0 60 60"><defs>${tilePat('ic'+d.id,d.id,bt())}</defs><rect width="60" height="60" fill="url(#ic${d.id})"/></svg>`}
function pzInfo(id,back){const d=pzGet(id);if(!d)return;sheetStack=[];const o=d.k==='m'?pzOB(d):null;
  sheet(esc(cap(d.n)),`<div class="pzinfo">${pzIcon(d).replace('<svg ','<svg class="big" ')}<div>${o?`<p><b>${esc(cap(o[1]))}</b> · ${o[3]?_t('pz81'):_t('pz82')}</p>`:'<p><b>'+_t('pz83')+'</b></p>'}
    <p class="note">${d.au?''+_t('pz84')+' '+esc(d.au):_t('pz85')}${d.d?' · '+new Date(d.d).toLocaleDateString(langLoc(),{day:'numeric',month:'short',year:'numeric'}):''}</p></div></div>
    <div class="tools"><button class="btn pri" id="pzCopy">${_t('pz86')}</button></div>`);
  $('#pzCopy').onclick=()=>{closeSheet();pzPaint({...d,n:d.n},back)}}
pzRegAll();
