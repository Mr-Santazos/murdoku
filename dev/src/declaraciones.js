/* ===================== DECLARACIONES (pestaña del creador) =====================
   Automáticas (generateCustom), escritas a mano de forma guiada (el autor elige el tipo en menús, el juego la redacta
   y el autor puede reescribirla con sus palabras en c.tx sin cambiar la lógica), «Completar automáticamente»
   (fixed = las que ya hay) y frases de ambiente (c.amb=[{p,tx}], no son pistas: el solucionador no las ve).
   Las escritas o retocadas a mano llevan m:1 y se conservan al volver a generar. */
const edAutoTxt=x=>txt({...x,tx:''});
const edKey=x=>[x.t,x.p,x.q,x.R,x.o,x.v,x.d,x.k,!!x.neg].join('|');
const edHab=c=>c.out?'zona':'habitación';
const edObjs=c=>[...new Set(c.obj.filter(o=>o&&o!=='testigo'&&o!=='sangre'&&OB[o]))].sort((a,b)=>OB[a][0].localeCompare(OB[b][0],'es'));
// lo que se puede decir del arma: lo mismo que usa el generador
const ED_WTYPES=['on','adj','edge','north','west'];
function edTypes(c,w){const H=edHab(c);if(w)return[['on','Estaba (o no) sobre un objeto','Dónde estaba'],['adj','Estaba (o no) junto a un objeto','Dónde estaba'],['edge',c.out?'Estaba (o no) en el linde del mapa':'Estaba (o no) junto a una pared exterior','Dónde estaba'],
  ['north','Estaba más al norte que una persona','Otra persona'],['west','Estaba más al oeste que una persona','Otra persona']];return[
  ['room',`Estaba (o no) en una ${H}`,'Dónde estaba'],['row','Estaba en una fila','Dónde estaba'],['col','Estaba en una columna','Dónde estaba'],
  ['half','Estaba en una mitad del plano','Dónde estaba'],['edge',c.out?'Estaba (o no) en el linde del mapa':'Estaba (o no) junto a una pared exterior','Dónde estaba'],['corner',`Estaba (o no) en una esquina de su ${H}`,'Dónde estaba'],
  ['on','Estaba (o no) sobre un objeto','Objetos'],['adj','Estaba (o no) junto a un objeto','Objetos'],['rhas',`Estaba en una ${H} con (o sin) un objeto`,'Objetos'],
  ['rowobj','En su fila había (o no) un objeto','Objetos'],['colobj','En su columna había (o no) un objeto','Objetos'],
  ['same',`Estaba en la misma ${H} que otra persona (o no)`,'Otra persona'],['north','Estaba más al norte que otra persona','Otra persona'],
  ['west','Estaba más al oeste que otra persona','Otra persona'],['diag','Estaba (o no) en diagonal junto a otra persona','Otra persona']]}
// valores iniciales: los que hacen verdadera la declaración en la solución del autor, para que solo tenga que retocar
function edDefaults(c,g,t,p){const N=c.N;if(p<0)return{t:'count',p:-1,R:0,k:range(N).filter(q=>g.room[c.pos[q]]===0).length,neg:false};
  const i=g.pos[p],r=Math.floor(i/N),k=i%N,R=g.room[i],objs=edObjs(c),oth=range(N).filter(q=>q!==p&&(p<N||q));
  const firstObj=(test,list=objs)=>{const a=list.find(test);return a?[a,false]:list.length?[list[0],true]:null};
  switch(t){
  case'room':return{t,p,R,neg:false};case'row':return{t,p,v:r};case'col':return{t,p,v:k};
  case'half':{const h=Math.floor(N/2);return{t,p,d:r<h?'n':r>N-1-h?'s':k<h?'w':k>N-1-h?'e':'n'}}
  case'edge':return{t,p,neg:!edgeCell(g,i)};case'corner':return{t,p,neg:!roomCorner(g,i)};
  case'on':{const f=firstObj(o=>g.obj[i]===o,objs.filter(o=>OB[o][3]));return f&&{t,p,o:f[0],neg:f[1]}}
  case'adj':{const f=firstObj(o=>nbs(N,i).some(j=>g.obj[j]===o));return f&&{t,p,o:f[0],neg:f[1]}}
  case'rhas':{const f=firstObj(o=>roomHas(g,R,o));return f&&{t,p,o:f[0],neg:f[1]}}
  case'rowobj':case'colobj':{const f=firstObj(o=>lineHas(g,i,o,t==='colobj'));return f&&{t,p,o:f[0],neg:f[1]}}
  case'same':{const q=oth.find(q=>q&&g.room[c.pos[q]]===R);return{t,p,q:q!=null?q:oth.find(q=>q)||oth[0],neg:q==null}}
  case'north':{const q=oth.find(q=>Math.floor(g.pos[q]/N)>r);return{t,p,q:q!=null?q:oth[0]}}
  case'west':{const q=oth.find(q=>g.pos[q]%N>k);return{t,p,q:q!=null?q:oth[0]}}
  case'diag':{const q=oth.find(q=>Math.abs(Math.floor(c.pos[q]/N)-r)===1&&Math.abs(c.pos[q]%N-k)===1);return{t,p,q:q!=null?q:oth[0],neg:q==null}}}
  return null}

/* ---- pestaña ---- */
function edDecl(p){const c=ED,r=edChk||edCheck();G=edGame(c);c.amb=c.amb||[];
  const P=G.people,fal=new Set(r.false),groups=[[-1,'Hechos comprobados']].concat(P.map((x,k)=>[k,k?x.name:'La víctima']),G.weapon?[[c.N,cap(G.weapon.name)+' · el arma']]:[]),busy=edBusy,liar=edM(c).liar;
  let head='';
  if(r.state==='err')head=`<div class="edcard err"><b>Antes de las declaraciones, termina el plano:</b><ul>${r.iss.filter(x=>x[0]==='err').map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul></div>`;
  else if(r.state==='ok'){const e=r.est;head=`<div class="edcard ok"><b>✓ El caso tiene una única solución, y es la tuya.</b><p>Dificultad estimada: <b>${ED_LV[e.level-1]}</b>. Un detective que deduce paso a paso lo resuelve en ${e.rounds} ronda${e.rounds===1?'':'s'} de deducción${e.trials?` y necesita probar ${e.trials} hipótesis`:' sin tantear'}${e.stuck?', pero alguna casilla solo sale probando a fondo':''}.</p></div>`}
  else if(r.state==='multi'||r.state==='other'){const alt=r.alt,diff=range(c.N).filter(k=>alt[k]!==c.pos[k]);
    head=`<div class="edcard ${r.state==='multi'?'warn':'err'}"><b>${r.state==='multi'?'⚠ Las declaraciones admiten más de una solución.':'✕ Las declaraciones solo admiten una solución, pero no es la tuya.'}</b><p>${r.state==='multi'?'Además de la tuya, esta otra colocación también las cumple todas':'Esta es la única colocación que las cumple'}:</p>
      <ul>${diff.map(k=>`<li>${esc(cap(P[k].low))}: ${cellTxt(alt[k])}${r.state==='multi'?` en vez de ${cellTxt(c.pos[k])}`:` (en tu solución, ${cellTxt(c.pos[k])})`}</li>`).join('')}</ul>
      <button class="btn sm" id="edAltB">${edAltOn?'Ocultar el plano':'Ver en el plano'}</button>${edAltOn?`<div class="board edalt">${edBoardHTML(c,alt,new Set(diff.map(k=>alt[k])))}</div>`:''}
      <p class="note">${r.state==='multi'?'Escribe una declaración que descarte la otra solución, pulsa «Completar automáticamente» o añade una de la reserva.':'Revisa las declaraciones marcadas en rojo: no se cumplen en tu solución.'}</p></div>`;G=edGame(c)}
  else if(r.state==='none')head=`<div class="edcard err"><b>✕ Ninguna colocación cumple todas las declaraciones a la vez.</b><p>${fal.size?'Las marcadas en rojo no se cumplen en tu solución: corrígelas, bórralas o vuelve a generarlas.':'Revisa las declaraciones.'}</p></div>`;
  else if(r.state==='nolie')head=`<div class="edcard warn"><b>Falta la mentira.</b><p>${esc(P[liar].name)} es el mentiroso: escribe la declaración falsa que dice, o deja que el juego te proponga una.</p><div class="tools"><button class="btn pri sm" id="edLieW">✎ Escribir la mentira</button><button class="btn sm" id="edLieM">Ir a «Mecánicas»</button></div></div>`;
  else if(r.state==='reloj'){const R=edM(c).reloj,k=(r.steps||[]).findIndex(x=>x===false),q=R.kill[k];head=`<div class="edcard warn"><b>⚠ El caso tiene una única solución, pero la contrarreloj no se sostiene.</b><p>Cuando muere ${esc(P[q]?P[q].low:'alguien')}${k?` (la muerte ${k+1})`:''} y se lleva sus declaraciones, las que quedan admiten más de una solución.</p><div class="tools"><button class="btn pri sm" id="edRlM">Cambiar el orden en «Mecánicas»</button></div></div>`}
  else if(r.state==='big')head=`<div class="edcard warn"><b>⚠ Hay demasiadas posibilidades para comprobarlo.</b><p>Escribe más declaraciones o pulsa «Completar automáticamente».</p></div>`;
  else head=`<div class="edcard warn"><b>Todavía no hay declaraciones.</b><p>Escríbelas tú, eligiendo en los menús qué dice cada sospechoso, o deja que el juego las genere a partir de tu plano y tu solución.</p></div>`;
  const warns=r.iss.filter(x=>x[0]==='warn'),nm0=c.clues.filter(x=>x.m).length,canComplete=r.state==='multi'||r.state==='big'||r.state==='nocl';
  const item=({x,ci})=>`<li class="${fal.has(ci)?'bad':''}"><span>${esc(txt(x))}</span>${fal.has(ci)?(x.lie?' <i>es verdad en tu solución: una mentira tiene que ser falsa</i>':' <i>no se cumple en tu solución</i>'):''}${x.lie?' <i class="edtag lie">mentira</i>':''}${x.m&&!x.lie?' <i class="edtag">a mano</i>':''}${x.tx?`<small class="edlog">Lo que comprueba el juego: ${esc(edAutoTxt(x))}</small>`:''}${x.t==='given'||x.t==='ev'||x.t==='was'?'':`<span class="edbt">${x.alibi?'':`<button class="edx" data-ed="${ci}" aria-label="Cambiar la declaración">✎</button>`}<button class="edx" data-del="${ci}" aria-label="Borrar la declaración">✕</button></span>`}</li>`;
  const ambOf=k=>c.amb.map((a,ai)=>({a,ai})).filter(({a})=>a.p===k).map(({a,ai})=>`<li class="amb"><span>«${esc(a.tx)}»</span> <i class="edtag amb">ambiente</i><span class="edbt"><button class="edx" data-am="${ai}" aria-label="Cambiar la frase">✎</button><button class="edx" data-amx="${ai}" aria-label="Borrar la frase">✕</button></span></li>`).join('');
  const sp=x=>x.t==='wit'||x.t==='ev'||x.t==='was'||x.alibi;
  let list=groups.map(([k,t])=>{const cl=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.p===k&&!sp(x)),am=k>=0?ambOf(k):'';if(!cl.length&&!am)return'';
    return`<div class="pc edpc">${k===c.N?weaponCard(G):k>=0?polaroid(P[k],k):'<div class="fx">?</div>'}<div><small>${esc(t)}</small><ul>${cl.map(item).join('')}${am}</ul></div></div>`}).join('');
  {const wl=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.t==='wit'),el=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.t==='ev').sort((a,b)=>a.x.n-b.x.n);
    if(wl.length&&G.witness)list+=`<div class="pc edpc wit">${polaroid(edWitP(G.witness),3)}<div><small>Testigo · ${esc(cap(G.witness.name))}${G.witness.cell>=0?', desde '+cellTxt(G.witness.cell):''}</small><ul>${wl.map(item).join('')}</ul></div></div>`;
    const hl=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.t==='was'),al=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.alibi);
    if(hl.length)list+=`<div class="pc edpc hrc"><div class="fx hr">22:00</div><div><small>Una hora antes · se cambian en el plano, modo 22:00</small><ul>${hl.map(item).join('')}</ul></div></div>`;
    if(al.length)list+=`<div class="pc edpc alc"><div class="fx">⇄</div><div><small>Coartadas · se añaden en «Mecánicas»</small><ul>${al.map(item).join('')}</ul></div></div>`;
    if(el.length&&G.evidence)list+=`<div class="pc edpc evc"><div class="fx evx"><svg viewBox="0 0 60 60">${evMarker('?')}</svg></div><div><small>Pistas físicas · se cambian en «Mecánicas»</small><ul>${el.map(item).join('')}</ul></div></div>`}
  p.innerHTML=`${head}${warns.length?`<div class="edcard note"><ul>${warns.map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul></div>`:''}
  <div class="tools"><button class="btn pri" id="edWrite" ${r.state==='err'?'disabled':''}>✎ Escribir una declaración</button>${canComplete&&c.clues.length>1?`<button class="btn pri" id="edFill" ${busy?'disabled':''}>${busy?'Completando…':'Completar automáticamente'}</button>`:''}</div>
  ${canComplete&&c.clues.length>1?'<p class="note">«Completar» añade las declaraciones que falten hasta que solo quepa tu solución, sin tocar las que ya hay.</p>':''}
  <h3 class="sec">Declaraciones · ${c.clues.filter(x=>x.t!=='given').length}</h3>${list||'<p class="note">Ninguna todavía.</p>'}
  ${r.state!=='err'&&c.clues.length>1?'<div class="tools"><button class="btn" id="edAdd">Añadir de la reserva ›</button></div>':''}
  <h3 class="sec">Declaraciones automáticas</h3><p class="note">El generador elige declaraciones que llevan a tu solución, y solo a ella.${nm0?` Se conservan las ${nm0} que has escrito o retocado a mano.`:''}</p>
  <div class="edseg" id="edTg">${[['facil','Fácil'],['medio','Media'],['dificil','Difícil']].map(([k,l])=>`<button class="tab${k===c.target?' on':''}" data-tg="${k}">${l}</button>`).join('')}</div>
  <div class="tools"><button class="btn" id="edAuto" ${r.state==='err'||busy?'disabled':''}>${busy?'Generando…':c.clues.length>1?'Volver a generar':'Generar declaraciones'}</button>${c.clues.length>1?'<button class="btn" id="edClr">Borrar todas</button>':''}</div>
  <h3 class="sec">Frases de ambiente</h3><p class="note">Texto libre que da color al caso («Odio las tormentas», «Nadie me cae bien en esta casa»). No son pistas: el juego no las usa para resolver y se muestran aparte, en cursiva. Procura que no contradigan las declaraciones.</p>
  <div class="tools"><button class="btn" id="edAmb">+ Frase de ambiente</button></div>`;
  $('#edTg').onclick=e=>{const b=e.target.closest('[data-tg]');if(!b)return;c.target=b.dataset.tg;edSave();$('#edTg').querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b))};
  $('#edAuto').onclick=()=>edAuto(false);$('#edWrite').onclick=()=>edClueSheet(null);$('#edAmb').onclick=()=>edAmbSheet(null);
  const fb=$('#edFill');if(fb)fb.onclick=()=>edAuto(true);
  const cl=$('#edClr');if(cl)cl.onclick=()=>confirmBox('¿Borrar todas las declaraciones?','Se quedará solo la casilla del cadáver, también sin las escritas a mano. Las frases de ambiente se conservan.','Borrar','Cancelar',()=>{c.clues=c.clues.filter(x=>x.t==='given');edRecheck(true)});
  const ab=$('#edAltB');if(ab)ab.onclick=()=>{edAltOn=!edAltOn;edDecl(p)};
  const ad=$('#edAdd');if(ad)ad.onclick=edAddSheet;
  const lw=$('#edLieW');if(lw)lw.onclick=()=>edClueSheet(null,{lie:true});const lm=$('#edLieM');if(lm)lm.onclick=()=>{edTab='mec';edScreen()};const rl=$('#edRlM');if(rl)rl.onclick=()=>{edTab='mec';edScreen()};
  p.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const k=+b.dataset.del,x=c.clues[k];c.clues.splice(k,1);const s=strip(x);delete s.m;delete s.tx;if(!x.lie&&!c.reserve.some(y=>edKey(y)===edKey(s)))c.reserve.unshift(s);edRecheck(true)});
  p.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>edClueSheet(+b.dataset.ed));
  p.querySelectorAll('[data-am]').forEach(b=>b.onclick=()=>edAmbSheet(+b.dataset.am));
  p.querySelectorAll('[data-amx]').forEach(b=>b.onclick=()=>{c.amb.splice(+b.dataset.amx,1);edSave();edDecl(p)})}

/* ---- declaración guiada ---- */
// o.lie: abrirla como la mentira del mentiroso (desde «Mecánicas»)
function edClueSheet(ci,o={}){const c=ED,N=c.N,edit=ci!=null&&c.clues[ci];G=edGame(c);const g=G,P=g.people,H=edHab(c),M=edM(c),hasW=!!(g.weapon&&g.weapon.cell>=0);sheetStack=[];
  let x=edit?strip(c.clues[ci]):edDefaults(c,g,'room',o.lie&&M.liar!=null?M.liar:1),tx=edit?(x.tx||''):'',lie=edit?!!x.lie:!!(o.lie&&M.liar!=null);delete x.tx;delete x.m;delete x.lie;
  if(lie&&!edit)x=edFalse(x,g)||x;
  // wm: declaración del testigo (t:'wit'; x.p es la persona a la que vio)
  const hasWit=!!(g.witness&&g.witness.cell>=0);let wm=edit?x.t==='wit':!!(o.wit&&hasWit);if(wm&&!edit){x=edWitDef(g,1,'room');lie=false}
  const objs=edObjs(c),vr=g.room[c.pos[0]],nmW=cap(hasW?g.weapon.name:'');
  const sel=(k,opts,val)=>`<select class="edin" data-k="${k}">${opts.map(([v,l])=>`<option value="${v}"${String(v)===String(val)?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
  const yn=(a,b)=>`<div class="edseg sm" data-k="neg"><button class="tab${x.neg?'':' on'}" data-v="0">${a}</button><button class="tab${x.neg?' on':''}" data-v="1">${b}</button></div>`;
  const roomsO=c.rooms.map((rm,R)=>[R,cap(rm.n[0]+' '+rm.n[1])]),objO=l=>l.map(o=>[o,cap(OB[o][0])]);
  const whoO=()=>range(N).filter(q=>q!==x.p&&(x.p<N||q)).map(q=>[q,q?P[q].name:'La víctima']).concat(hasW&&x.p<N&&(x.t==='north'||x.t==='west')?[[N,nmW+' (el arma)']]:[]);
  const params=()=>{switch(x.t){
    case'room':return`<div class="edrow"><span>${cap(H)}</span>${sel('R',roomsO,x.R)}</div>${yn('Estaba','No estaba')}`;
    case'row':return`<div class="edrow"><span>Fila</span>${sel('v',range(N).map(k=>[k,'Fila '+(k+1)]),x.v)}</div>`;
    case'col':return`<div class="edrow"><span>Columna</span>${sel('v',range(N).map(k=>[k,'Columna '+colL(k)]),x.v)}</div>`;
    case'half':return`<div class="edrow"><span>Mitad</span>${sel('d',[['n','Norte (arriba)'],['s','Sur (abajo)'],['w','Oeste (izquierda)'],['e','Este (derecha)']],x.d)}</div>`;
    case'edge':return yn(c.out?'En el linde':'Junto a la pared',c.out?'Lejos del linde':'Lejos de la pared');
    case'corner':return yn('En una esquina','En ninguna esquina');
    case'on':{const st=objs.filter(o=>OB[o][3]);return st.length?`<div class="edrow"><span>Objeto</span>${sel('o',objO(st),x.o)}</div>${yn('Estaba encima','No estaba encima')}`:'<p class="note">No hay en el plano ningún objeto sobre el que se pueda estar.</p>'}
    case'adj':case'rowobj':case'colobj':return`<div class="edrow"><span>Objeto</span>${sel('o',objO(objs),x.o)}</div>${yn(x.t==='adj'?'Estaba junto':'Había','No '+(x.t==='adj'?'estaba junto':'había'))}`;
    case'rhas':{const cnt=!x.neg&&!NOCOUNT.has(x.o);return`<div class="edrow"><span>Objeto</span>${sel('o',objO(objs),x.o)}</div>${yn('Con','Sin')}${cnt?`<div class="edrow"><span>Cuántos</span>${sel('k',[['','Al menos uno']].concat([1,2,3,4,5].map(k=>[k,'Exactamente '+k])),x.k==null?'':x.k)}</div>`:''}`}
    case'same':case'diag':return`<div class="edrow"><span>Con</span>${sel('q',whoO(),x.q)}</div>${x.t==='same'?yn('Misma '+H,H==='zona'?'Zonas distintas':'Habitaciones distintas'):yn('En diagonal','No en diagonal')}`;
    case'north':case'west':return`<div class="edrow"><span>Que</span>${sel('q',whoO(),x.q)}</div><p class="note">Para decir «más al ${x.t==='north'?'sur':'este'}», escribe la declaración de la otra persona${hasW&&x.p<N?' (o del arma)':''}.</p>`;
    case'count':return`<div class="edrow"><span>${cap(H)}</span>${sel('R',roomsO,x.R)}</div><div class="edrow"><span>Personas</span>${sel('k',range(N+1).map(k=>[k,k?k===1?'Una sola':'Exactamente '+k:'Nadie']),x.k)}</div>`}return''};
  const draw=()=>{const tr=holds(g,x,g.pos),ok=lie?!tr:tr,isLiar=!wm&&M.liar!=null&&x.p===M.liar,dup=c.clues.some((y,k)=>k!==ci&&edKey(y)===edKey(x)),alt=edChk&&edChk.alt,kills=!lie&&alt&&!holds(g,x,alt);
    const tells=!lie&&!wm&&x.p===g.murderer&&((x.t==='room'&&!x.neg&&x.R===vr)||(x.t==='same'&&x.q===0&&!x.neg));
    const T=edTypes(c,x.p===N),auto=edAutoTxt(x),oldLie=lie&&c.clues.find((y,k)=>y.lie&&k!==ci);
    sheet(lie?(edit?'Cambiar la mentira':'Escribir la mentira'):edit?'Cambiar la declaración':'Escribir una declaración',`<h3 class="sec">¿Quién lo dice?</h3><div class="edchips ppl" id="ecP">${range(N).slice(1).map(q=>`<button class="edchip${q===x.p&&!wm?' on':''}" data-p="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b>${q===M.liar?'<small>mentiroso</small>':''}</button>`).join('')}${hasW?`<button class="edchip${x.p===N?' on':''}" data-p="${N}"><span class="mi wp"><svg viewBox="0 0 60 60">${WICON[g.weapon.icon]||WICON.hoja}</svg></span><b>Arma</b></button>`:''}${hasWit?`<button class="edchip${wm?' on':''}" data-p="W"><span class="mi">${avatarSVG(edWitP(g.witness))}</span><b>Testigo</b></button>`:''}<button class="edchip${x.p<0?' on':''}" data-p="-1"><b>Hecho comprobado</b></button></div>
      ${x.p<0?'<p class="note">Un hecho comprobado no es de nadie: dice cuántas personas había en una '+H+'.</p>':x.p===N?`<p class="note">No es de nadie: dice dónde estaba ${esc(g.weapon.name)}, como las pistas sobre el arma de los casos del juego.</p>`:''}
      ${isLiar?`<div class="edseg" id="ecL"><button class="tab${lie?'':' on'}" data-l="0">Dice la verdad</button><button class="tab${lie?' on':''}" data-l="1">Es su mentira</button></div><p class="note">${esc(P[x.p].name)} es el mentiroso: tiene una sola declaración falsa; las demás son verdad.</p>`:''}
      ${wm?`<p class="note">${esc(cap(g.witness.name))} no es sospechos${g.witness.g==='f'?'a':'o'}: dice dónde vio a alguien desde su sitio, ${cellTxt(g.witness.cell)}.</p>
      <h3 class="sec">¿A quién vio?</h3><div class="edchips ppl" id="ecWq">${range(N).slice(1).map(q=>`<button class="edchip${q===x.p?' on':''}" data-q="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b></button>`).join('')}</div>
      <h3 class="sec">¿Qué dice?</h3><select class="edin" id="ecWk">${ED_WITK.map(([k,f])=>`<option value="${k}"${k===x.k?' selected':''}>${esc(f(H))}</option>`).join('')}</select>
      ${'nswe'.includes(x.k)?'':`<div class="edseg sm" id="ecWn"><button class="tab${x.neg?'':' on'}" data-v="0">Lo vio</button><button class="tab${x.neg?' on':''}" data-v="1">Asegura que no</button></div>`}`:x.p<0?'':`<h3 class="sec">¿Qué dice?</h3><select class="edin" id="ecT">${[...new Set(T.map(t=>t[2]))].map(gr=>`<optgroup label="${gr}">${T.filter(t=>t[2]===gr).map(([k,l])=>`<option value="${k}"${k===x.t?' selected':''}>${esc(l)}</option>`).join('')}</optgroup>`).join('')}</select>`}
      <div id="ecQ">${wm?'':params()}</div>
      <div class="edcard ${ok?dup?'warn':'ok':'err'}"><small>El juego lo redacta así:</small><p><b>${esc(auto)}</b></p>
        <p>${lie?(ok?'✓ Es falsa en tu solución: sirve como mentira.':'✕ Es verdad en tu solución: una mentira tiene que ser falsa.'):ok?'✓ Es verdad en tu solución.':'✕ No se cumple en tu solución: con ella el caso no tendría la solución que has puesto.'}${dup?' Ya está en la lista.':''}${ok&&kills?' ★ Descarta la otra solución que ahora admite el caso.':''}</p>${ok&&tells?'<p class="note">Ojo: esta declaración señala directamente al asesino.</p>':''}${oldLie?`<p class="note">Sustituirá a la mentira de ahora: «${esc(txt(oldLie))}».</p>`:''}</div>
      <h3 class="sec">Con tus palabras (opcional)</h3><textarea id="ecTx" class="edin ta short" rows="3" maxlength="200" placeholder="${esc(auto)}">${esc(tx)}</textarea>
      <p class="note">Puedes cambiar la redacción, pero no el sentido: el juego comprueba lo de arriba, no tu frase. Si lo dejas vacío, sale la frase del juego.</p>
      <div class="tools"><button class="btn pri" id="ecOk" ${ok&&!dup?'':'disabled'}>${edit?'Guardar':'Añadir'}</button>${edit?'<button class="btn" id="ecDel">Borrar</button>':''}<button class="btn" data-close>Cancelar</button></div>`);
    const mb=$('#mbox');
    $('#ecP').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;if(b.dataset.p==='W'){if(wm)return;wm=true;lie=false;x=edWitDef(g,x.p>=1&&x.p<N?x.p:1,'room');draw();return}
      const q=+b.dataset.p;if(q===x.p&&!wm)return;wm=false;
      const t=q<0?'count':q===N?(ED_WTYPES.includes(x.t)?x.t:'adj'):x.t==='count'?'room':x.t;x=edDefaults(c,g,t,q)||edDefaults(c,g,q===N?'edge':'room',q);
      if(lie&&q===M.liar)x=edFalse(x,g)||x;else lie=false;draw()};
    const lt=$('#ecL');if(lt)lt.onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const l=b.dataset.l==='1';if(l===lie)return;lie=l;x=(l?edFalse(x,g):edDefaults(c,g,x.t,x.p))||x;draw()};
    const ts=$('#ecT');if(ts)ts.onchange=e=>{let nx=edDefaults(c,g,e.target.value,x.p);if(!nx){say('No hay objetos en el plano para esa declaración.',true);draw();return}if(lie)nx=edFalse(nx,g)||nx;x=nx;draw()};
    mb.querySelectorAll('#ecQ select').forEach(s=>s.onchange=()=>{const k=s.dataset.k,v=s.value;if(k==='o')x.o=v;else if(k==='d')x.d=v;else if(k==='k'&&x.t==='rhas'){if(v==='')delete x.k;else x.k=+v}else x[k]=+v;
      if(x.t==='rhas'&&(x.neg||NOCOUNT.has(x.o)))delete x.k;draw()});
    const ng=mb.querySelector('#ecQ [data-k="neg"]');if(ng)ng.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;x.neg=b.dataset.v==='1';if(x.t==='rhas'&&x.neg)delete x.k;draw()};
    $('#ecTx').oninput=e=>{tx=e.target.value};
    const wq=$('#ecWq');if(wq)wq.onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const q=+b.dataset.q;if(q===x.p)return;x=edWitDef(g,q,x.k);draw()};
    const wk=$('#ecWk');if(wk)wk.onchange=()=>{const k=wk.value;x='nswe'.includes(k)?{t:'wit',p:x.p,k,neg:false}:edWitDef(g,x.p,k);draw()};
    const wn=$('#ecWn');if(wn)wn.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;x.neg=b.dataset.v==='1';draw()};
    $('#ecOk').onclick=()=>{const t2=tx.trim().replace(/\s+/g,' '),y={...x,m:1};if(t2&&t2!==auto)y.tx=t2;if(lie)y.lie=1;if(edit)c.clues[ci]=y;else c.clues.push(y);
      if(lie)c.clues=c.clues.filter(z=>z===y||!z.lie);closeSheet();edRecheck(true);if(edTab==='mec')edPane();say((lie?'Mentira: ':edit?'Cambiada: ':'Añadida: ')+txt(y))};
    const dl=$('#ecDel');if(dl)dl.onclick=()=>{c.clues.splice(ci,1);closeSheet();edRecheck(true);if(edTab==='mec')edPane()}};
  draw()}

/* ---- frases de ambiente ---- */
function edAmbSheet(ai){const c=ED,P=edPeople(c),a=ai!=null?{...c.amb[ai]}:{p:1,tx:''};sheetStack=[];
  sheet(ai!=null?'Cambiar la frase de ambiente':'Frase de ambiente',`<p>Algo que dice o piensa alguien, para dar ambiente. <b>No cuenta como pista</b>: se muestra aparte, en cursiva, y el juego no la usa para comprobar la solución.</p>
    <h3 class="sec">¿Quién?</h3><div class="edchips ppl" id="eaP">${P.map((x,k)=>`<button class="edchip${k===a.p?' on':''}" data-p="${k}"><span class="mi">${avatarSVG(x)}</span><b>${esc(k?x.tag:'Víctima')}</b></button>`).join('')}</div>
    <h3 class="sec">Frase</h3><textarea id="eaT" class="edin ta short" rows="3" maxlength="160" placeholder="Esta casa siempre me ha dado escalofríos.">${esc(a.tx)}</textarea>
    <p class="note">Mejor que no diga dónde estaba nadie: un jugador podría tomarla por una pista.</p>
    <div class="tools"><button class="btn pri" id="eaOk">${ai!=null?'Guardar':'Añadir'}</button><button class="btn" data-close>Cancelar</button></div>`);
  $('#eaP').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;a.p=+b.dataset.p;$('#eaP').querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('on',x===b))};
  $('#eaOk').onclick=()=>{a.tx=$('#eaT').value.trim().replace(/\s+/g,' ');if(!a.tx){say('Escribe la frase.',true);return}c.amb=c.amb||[];if(ai!=null)c.amb[ai]=a;else c.amb.push(a);closeSheet();edSave();edPane()}}
