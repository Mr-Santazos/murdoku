/* ===================== DECLARACIONES (pestaña del creador) =====================
   Automáticas (generateCustom), escritas a mano de forma guiada (el autor elige el tipo en menús, el juego la redacta
   y el autor puede reescribirla con sus palabras en c.tx sin cambiar la lógica), «Completar automáticamente»
   (fixed = las que ya hay) y frases de ambiente (c.amb=[{p,tx}], no son pistas: el solucionador no las ve).
   Las escritas o retocadas a mano llevan m:1 y se conservan al volver a generar. */
const edAutoTxt=x=>txt({...x,tx:''});
const edKey=x=>[x.t,x.p,x.q,x.R,x.o,x.v,x.d,x.k,!!x.neg].join('|');
const edHab=c=>c.out?'zona':'habitación'; // en español: se compara y se pasa a los textos (que lo traducen)
const edObjs=c=>[...new Set(c.obj.filter(o=>o&&o!=='testigo'&&o!=='sangre'&&OB[o]))].sort((a,b)=>obNm(a).localeCompare(obNm(b),'es'));
// lo que se puede decir del arma: lo mismo que usa el generador
const ED_WTYPES=['on','adj','edge','north','west'];
function edTypes(c,w){const H=edHab(c);if(w)return[['on',_t('dc2'),_t('dc3')],['adj',_t('dc4'),_t('dc3')],['edge',c.out?_t('dc6'):_t('dc7'),_t('dc3')],
  ['north',_t('dc9'),_t('dc10')],['west',_t('dc11'),_t('dc10')]];return[
  ['room',`${_t('dc13',H)}`,_t('dc3')],['row',_t('dc15'),_t('dc3')],['col',_t('dc17'),_t('dc3')],
  ['half',_t('dc19'),_t('dc3')],['edge',c.out?_t('dc6'):_t('dc7'),_t('dc3')],['corner',`${_t('dc24',H)}`,_t('dc3')],
  ['on',_t('dc2'),_t('dc27')],['adj',_t('dc4'),_t('dc27')],['rhas',`${_t('dc30',H)}`,_t('dc27')],
  ['rowobj',_t('dc32'),_t('dc27')],['colobj',_t('dc34'),_t('dc27')],
  ['same',`${_t('dc36',H)}`,_t('dc10')],['north',_t('dc38'),_t('dc10')],
  ['west',_t('dc40'),_t('dc10')],['diag',_t('dc42'),_t('dc10')]]}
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
  const P=G.people,fal=new Set(r.false),groups=[[-1,_t('dc44')]].concat(P.map((x,k)=>[k,k?x.name:_t('dc45')]),G.weapon?[[c.N,cap(wpnT(G.weapon.name))+' '+_t('dc46')+'']]:[]),busy=edBusy,liar=edM(c).liar;
  let head='';
  if(r.state==='err')head=`<div class="edcard err"><b>${_t('dc47')}</b><ul>${r.iss.filter(x=>x[0]==='err').map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul></div>`;
  else if(r.state==='ok'){const e=r.est;head=`<div class="edcard ok"><b>${_t('dc48')}</b><p>${_t('dc49')} <b>${ED_LV[e.level-1]}</b>${_t('dc50',e.rounds,e.rounds===1?'':'s',e.trials?` ${_t('dc51',e.trials)}`:' '+_t('dc52')+'',e.stuck?_t('ed.stuck'):'')}</p></div>`}
  else if(r.state==='multi'||r.state==='other'){const alt=r.alt,diff=range(c.N).filter(k=>alt[k]!==c.pos[k]);
    head=`<div class="edcard ${r.state==='multi'?'warn':'err'}"><b>${r.state==='multi'?_t('dc53'):_t('dc54')}</b><p>${r.state==='multi'?_t('dc55'):_t('dc56')}:</p>
      <ul>${diff.map(k=>`<li>${esc(cap(P[k].low))}: ${cellTxt(alt[k])}${r.state==='multi'?` ${_t('dc57',cellTxt(c.pos[k]))}`:` ${_t('dc58',cellTxt(c.pos[k]))}`}</li>`).join('')}</ul>
      <button class="btn sm" id="edAltB">${edAltOn?_t('dc59'):_t('dc60')}</button>${edAltOn?`<div class="board edalt">${edBoardHTML(c,alt,new Set(diff.map(k=>alt[k])))}</div>`:''}
      <p class="note">${r.state==='multi'?_t('dc61'):_t('dc62')}</p></div>`;G=edGame(c)}
  else if(r.state==='none')head=`<div class="edcard err"><b>${_t('dc63')}</b><p>${fal.size?_t('dc64'):_t('dc65')}</p></div>`;
  else if(r.state==='nolie')head=`<div class="edcard warn"><b>${_t('dc66')}</b><p>${_t('dc67',esc(P[liar].name))}</p><div class="tools"><button class="btn pri sm" id="edLieW">${_t('dc68')}</button><button class="btn sm" id="edLieM">${_t('dc69')}</button></div></div>`;
  else if(r.state==='reloj'){const R=edM(c).reloj,k=(r.steps||[]).findIndex(x=>x===false),q=R.kill[k];head=`<div class="edcard warn"><b>${_t('dc70')}</b><p>${_t('dc71',esc(P[q]?P[q].low:'alguien'),k?` ${_t('dc72',k+1)}`:'')}</p><div class="tools"><button class="btn pri sm" id="edRlM">${_t('dc73')}</button></div></div>`}
  else if(r.state==='big')head=`<div class="edcard warn"><b>${_t('dc74')}</b><p>${_t('dc75')}</p></div>`;
  else head=`<div class="edcard warn"><b>${_t('dc76')}</b><p>${_t('dc77')}</p></div>`;
  const warns=r.iss.filter(x=>x[0]==='warn'),nm0=c.clues.filter(x=>x.m).length,canComplete=r.state==='multi'||r.state==='big'||r.state==='nocl';
  const item=({x,ci})=>`<li class="${fal.has(ci)?'bad':''}"><span>${esc(txt(x))}</span>${fal.has(ci)?(x.lie?' <i>'+_t('dc78')+'</i>':' <i>'+_t('dc79')+'</i>'):''}${x.lie?' <i class="edtag lie">'+_t('ed.lie')+'</i>':''}${x.m&&!x.lie?' <i class="edtag">'+_t('ed.hand')+'</i>':''}${x.tx?`<small class="edlog">${_t('dc80',esc(edAutoTxt(x)))}</small>`:''}${x.t==='given'||x.t==='ev'||x.t==='was'?'':`<span class="edbt">${x.alibi?'':`<button class="edx" data-ed="${ci}" aria-label="${_t('dc81')}">✎</button>`}<button class="edx" data-del="${ci}" aria-label="${_t('dc82')}">✕</button></span>`}</li>`;
  const ambOf=k=>c.amb.map((a,ai)=>({a,ai})).filter(({a})=>a.p===k).map(({a,ai})=>`<li class="amb"><span>«${esc(a.tx)}»</span> <i class="edtag amb">${_t('ed.amb')}</i><span class="edbt"><button class="edx" data-am="${ai}" aria-label="${_t('dc83')}">✎</button><button class="edx" data-amx="${ai}" aria-label="${_t('dc84')}">✕</button></span></li>`).join('');
  const sp=x=>x.t==='wit'||x.t==='ev'||x.t==='was'||x.alibi;
  let list=groups.map(([k,t])=>{const cl=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.p===k&&!sp(x)),am=k>=0?ambOf(k):'';if(!cl.length&&!am)return'';
    return`<div class="pc edpc">${k===c.N?weaponCard(G):k>=0?polaroid(P[k],k):'<div class="fx">?</div>'}<div><small>${esc(t)}</small><ul>${cl.map(item).join('')}${am}</ul></div></div>`}).join('');
  {const wl=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.t==='wit'),el=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.t==='ev').sort((a,b)=>a.x.n-b.x.n);
    if(wl.length&&G.witness)list+=`<div class="pc edpc wit">${polaroid(edWitP(G.witness),3)}<div><small>${_t('dc85',esc(cap(witT(G.witness.name))),G.witness.cell>=0?_t('ed.from',cellTxt(G.witness.cell)):'')}</small><ul>${wl.map(item).join('')}</ul></div></div>`;
    const hl=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.t==='was'),al=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.alibi);
    if(hl.length)list+=`<div class="pc edpc hrc"><div class="fx hr">22:00</div><div><small>${_t('dc86')}</small><ul>${hl.map(item).join('')}</ul></div></div>`;
    if(al.length)list+=`<div class="pc edpc alc"><div class="fx">⇄</div><div><small>${_t('dc87')}</small><ul>${al.map(item).join('')}</ul></div></div>`;
    if(el.length&&G.evidence)list+=`<div class="pc edpc evc"><div class="fx evx"><svg viewBox="0 0 60 60">${evMarker('?')}</svg></div><div><small>${_t('dc88')}</small><ul>${el.map(item).join('')}</ul></div></div>`}
  p.innerHTML=`${head}${warns.length?`<div class="edcard note"><ul>${warns.map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul></div>`:''}
  <div class="tools"><button class="btn pri" id="edWrite" ${r.state==='err'?'disabled':''}>${_t('dc89')}</button>${canComplete&&c.clues.length>1?`<button class="btn pri" id="edFill" ${busy?'disabled':''}>${busy?_t('dc90'):_t('dc91')}</button>`:''}</div>
  ${canComplete&&c.clues.length>1?'<p class="note">'+_t('dc92')+'</p>':''}
  <h3 class="sec">${_t('dc93',c.clues.filter(x=>x.t!=='given').length)}</h3>${list||'<p class="note">'+_t('dc94')+'</p>'}
  ${r.state!=='err'&&c.clues.length>1?'<div class="tools"><button class="btn" id="edAdd">'+_t('dc95')+'</button></div>':''}
  <h3 class="sec">${_t('dc96')}</h3><p class="note">${_t('dc97',nm0?` ${_t('dc98',nm0)}`:'')}</p>
  <div class="edseg" id="edTg">${[['facil',_t('dc99')],['medio',_t('dc100')],['dificil',_t('dc101')]].map(([k,l])=>`<button class="tab${k===c.target?' on':''}" data-tg="${k}">${l}</button>`).join('')}</div>
  <div class="tools"><button class="btn" id="edAuto" ${r.state==='err'||busy?'disabled':''}>${busy?_t('dc102'):c.clues.length>1?_t('dc103'):_t('dc104')}</button>${c.clues.length>1?'<button class="btn" id="edClr">'+_t('dc105')+'</button>':''}</div>
  <h3 class="sec">${_t('dc106')}</h3><p class="note">${_t('dc107')}</p>
  <div class="tools"><button class="btn" id="edAmb">${_t('dc108')}</button></div>`;
  $('#edTg').onclick=e=>{const b=e.target.closest('[data-tg]');if(!b)return;c.target=b.dataset.tg;edSave();$('#edTg').querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b))};
  $('#edAuto').onclick=()=>edAuto(false);$('#edWrite').onclick=()=>edClueSheet(null);$('#edAmb').onclick=()=>edAmbSheet(null);
  const fb=$('#edFill');if(fb)fb.onclick=()=>edAuto(true);
  const cl=$('#edClr');if(cl)cl.onclick=()=>confirmBox(_t('dc109'),_t('dc110'),_t('dc111'),_t('dc112'),()=>{c.clues=c.clues.filter(x=>x.t==='given');edRecheck(true)});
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
  const roomsO=c.rooms.map((rm,R)=>[R,cap(rmDef(rm))]),objO=l=>l.map(o=>[o,cap(obNm(o))]);
  const whoO=()=>range(N).filter(q=>q!==x.p&&(x.p<N||q)).map(q=>[q,q?P[q].name:_t('dc45')]).concat(hasW&&x.p<N&&(x.t==='north'||x.t==='west')?[[N,nmW+' '+_t('dc114')+'']]:[]);
  const params=()=>{switch(x.t){
    case'room':return`<div class="edrow"><span>${_t('ed.habCap',H)}</span>${sel('R',roomsO,x.R)}</div>${yn(_t('dc115'),_t('dc116'))}`;
    case'row':return`<div class="edrow"><span>${_t('dc117')}</span>${sel('v',range(N).map(k=>[k,''+_t('dc117')+' '+(k+1)]),x.v)}</div>`;
    case'col':return`<div class="edrow"><span>${_t('dc119')}</span>${sel('v',range(N).map(k=>[k,''+_t('dc119')+' '+colL(k)]),x.v)}</div>`;
    case'half':return`<div class="edrow"><span>${_t('dc121')}</span>${sel('d',[['n',_t('dc122')],['s',_t('dc123')],['w',_t('dc124')],['e',_t('dc125')]],x.d)}</div>`;
    case'edge':return yn(c.out?_t('dc126'):_t('dc127'),c.out?_t('dc128'):_t('dc129'));
    case'corner':return yn(_t('dc130'),_t('dc131'));
    case'on':{const st=objs.filter(o=>OB[o][3]);return st.length?`<div class="edrow"><span>${_t('dc132')}</span>${sel('o',objO(st),x.o)}</div>${yn(_t('dc133'),_t('dc134'))}`:'<p class="note">'+_t('dc135')+'</p>'}
    case'adj':case'rowobj':case'colobj':return`<div class="edrow"><span>${_t('dc132')}</span>${sel('o',objO(objs),x.o)}</div>${yn(x.t==='adj'?_t('dc137'):_t('dc138'),x.t==='adj'?_t('ed.notNext'):_t('ed.notThere'))}`;
    case'rhas':{const cnt=!x.neg&&!NOCOUNT.has(x.o);return`<div class="edrow"><span>${_t('dc132')}</span>${sel('o',objO(objs),x.o)}</div>${yn(_t('dc141'),_t('dc142'))}${cnt?`<div class="edrow"><span>${_t('dc143')}</span>${sel('k',[['',_t('dc144')]].concat([1,2,3,4,5].map(k=>[k,''+_t('dc145')+' '+k])),x.k==null?'':x.k)}</div>`:''}`}
    case'same':case'diag':return`<div class="edrow"><span>${_t('dc141')}</span>${sel('q',whoO(),x.q)}</div>${x.t==='same'?yn(_t('ed.same',H),H==='zona'?_t('dc148'):_t('dc149')):yn(_t('dc150'),_t('dc151'))}`;
    case'north':case'west':return`<div class="edrow"><span>${_t('dc152')}</span>${sel('q',whoO(),x.q)}</div><p class="note">${_t('dc153',x.t==='north'?'sur':'este',hasW&&x.p<N?' '+_t('dc154')+'':'')}</p>`;
    case'count':return`<div class="edrow"><span>${_t('ed.habCap',H)}</span>${sel('R',roomsO,x.R)}</div><div class="edrow"><span>${_t('dc155')}</span>${sel('k',range(N+1).map(k=>[k,k?k===1?_t('dc156'):''+_t('dc145')+' '+k:_t('dc158')]),x.k)}</div>`}return''};
  const draw=()=>{const tr=holds(g,x,g.pos),ok=lie?!tr:tr,isLiar=!wm&&M.liar!=null&&x.p===M.liar,dup=c.clues.some((y,k)=>k!==ci&&edKey(y)===edKey(x)),alt=edChk&&edChk.alt,kills=!lie&&alt&&!holds(g,x,alt);
    const tells=!lie&&!wm&&x.p===g.murderer&&((x.t==='room'&&!x.neg&&x.R===vr)||(x.t==='same'&&x.q===0&&!x.neg));
    const T=edTypes(c,x.p===N),auto=edAutoTxt(x),oldLie=lie&&c.clues.find((y,k)=>y.lie&&k!==ci);
    sheet(lie?(edit?_t('dc159'):_t('dc160')):edit?_t('dc81'):_t('dc162'),`<h3 class="sec">${_t('dc163')}</h3><div class="edchips ppl" id="ecP">${range(N).slice(1).map(q=>`<button class="edchip${q===x.p&&!wm?' on':''}" data-p="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b>${q===M.liar?'<small>'+_t('ed.liar')+'</small>':''}</button>`).join('')}${hasW?`<button class="edchip${x.p===N?' on':''}" data-p="${N}"><span class="mi wp"><svg viewBox="0 0 60 60">${WICON[g.weapon.icon]||WICON.hoja}</svg></span><b>${_t('dc164')}</b></button>`:''}${hasWit?`<button class="edchip${wm?' on':''}" data-p="W"><span class="mi">${avatarSVG(edWitP(g.witness))}</span><b>${_t('dc165')}</b></button>`:''}<button class="edchip${x.p<0?' on':''}" data-p="-1"><b>${_t('dc166')}</b></button></div>
      ${x.p<0?'<p class="note">'+_t('dc167',H)+'</p>':x.p===N?`<p class="note">${_t('dc168',esc(g.weapon.name))}</p>`:''}
      ${isLiar?`<div class="edseg" id="ecL"><button class="tab${lie?'':' on'}" data-l="0">${_t('dc169')}</button><button class="tab${lie?' on':''}" data-l="1">${_t('dc170')}</button></div><p class="note">${_t('dc171',esc(P[x.p].name))}</p>`:''}
      ${wm?`<p class="note">${_t('dc172',esc(cap(witT(g.witness.name))),g.witness.g==='f'?'a':'o',cellTxt(g.witness.cell))}</p>
      <h3 class="sec">${_t('dc173')}</h3><div class="edchips ppl" id="ecWq">${range(N).slice(1).map(q=>`<button class="edchip${q===x.p?' on':''}" data-q="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b></button>`).join('')}</div>
      <h3 class="sec">${_t('dc174')}</h3><select class="edin" id="ecWk">${ED_WITK.map(([k,f])=>`<option value="${k}"${k===x.k?' selected':''}>${esc(f(H))}</option>`).join('')}</select>
      ${'nswe'.includes(x.k)?'':`<div class="edseg sm" id="ecWn"><button class="tab${x.neg?'':' on'}" data-v="0">${_t('dc175')}</button><button class="tab${x.neg?' on':''}" data-v="1">${_t('dc176')}</button></div>`}`:x.p<0?'':`<h3 class="sec">${_t('dc174')}</h3><select class="edin" id="ecT">${[...new Set(T.map(t=>t[2]))].map(gr=>`<optgroup label="${gr}">${T.filter(t=>t[2]===gr).map(([k,l])=>`<option value="${k}"${k===x.t?' selected':''}>${esc(l)}</option>`).join('')}</optgroup>`).join('')}</select>`}
      <div id="ecQ">${wm?'':params()}</div>
      <div class="edcard ${ok?dup?'warn':'ok':'err'}"><small>${_t('dc178')}</small><p><b>${esc(auto)}</b></p>
        <p>${lie?(ok?_t('dc179'):_t('dc180')):ok?_t('dc181'):_t('dc182')}${dup?' '+_t('dc183')+'':''}${ok&&kills?' '+_t('dc184')+'':''}</p>${ok&&tells?'<p class="note">'+_t('dc185')+'</p>':''}${oldLie?`<p class="note">${_t('dc186',esc(txt(oldLie)))}</p>`:''}</div>
      <h3 class="sec">${_t('dc187')}</h3><textarea id="ecTx" class="edin ta short" rows="3" maxlength="200" placeholder="${esc(auto)}">${esc(tx)}</textarea>
      <p class="note">${_t('dc188')}</p>
      <div class="tools"><button class="btn pri" id="ecOk" ${ok&&!dup?'':'disabled'}>${edit?_t('dc189'):_t('dc190')}</button>${edit?'<button class="btn" id="ecDel">'+_t('dc111')+'</button>':''}<button class="btn" data-close>${_t('dc112')}</button></div>`);
    const mb=$('#mbox');
    $('#ecP').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;if(b.dataset.p==='W'){if(wm)return;wm=true;lie=false;x=edWitDef(g,x.p>=1&&x.p<N?x.p:1,'room');draw();return}
      const q=+b.dataset.p;if(q===x.p&&!wm)return;wm=false;
      const t=q<0?'count':q===N?(ED_WTYPES.includes(x.t)?x.t:'adj'):x.t==='count'?'room':x.t;x=edDefaults(c,g,t,q)||edDefaults(c,g,q===N?'edge':'room',q);
      if(lie&&q===M.liar)x=edFalse(x,g)||x;else lie=false;draw()};
    const lt=$('#ecL');if(lt)lt.onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const l=b.dataset.l==='1';if(l===lie)return;lie=l;x=(l?edFalse(x,g):edDefaults(c,g,x.t,x.p))||x;draw()};
    const ts=$('#ecT');if(ts)ts.onchange=e=>{let nx=edDefaults(c,g,e.target.value,x.p);if(!nx){say(_t('dc193'),true);draw();return}if(lie)nx=edFalse(nx,g)||nx;x=nx;draw()};
    mb.querySelectorAll('#ecQ select').forEach(s=>s.onchange=()=>{const k=s.dataset.k,v=s.value;if(k==='o')x.o=v;else if(k==='d')x.d=v;else if(k==='k'&&x.t==='rhas'){if(v==='')delete x.k;else x.k=+v}else x[k]=+v;
      if(x.t==='rhas'&&(x.neg||NOCOUNT.has(x.o)))delete x.k;draw()});
    const ng=mb.querySelector('#ecQ [data-k="neg"]');if(ng)ng.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;x.neg=b.dataset.v==='1';if(x.t==='rhas'&&x.neg)delete x.k;draw()};
    $('#ecTx').oninput=e=>{tx=e.target.value};
    const wq=$('#ecWq');if(wq)wq.onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const q=+b.dataset.q;if(q===x.p)return;x=edWitDef(g,q,x.k);draw()};
    const wk=$('#ecWk');if(wk)wk.onchange=()=>{const k=wk.value;x='nswe'.includes(k)?{t:'wit',p:x.p,k,neg:false}:edWitDef(g,x.p,k);draw()};
    const wn=$('#ecWn');if(wn)wn.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;x.neg=b.dataset.v==='1';draw()};
    $('#ecOk').onclick=()=>{const t2=tx.trim().replace(/\s+/g,' '),y={...x,m:1};if(t2&&t2!==auto)y.tx=t2;if(lie)y.lie=1;if(edit)c.clues[ci]=y;else c.clues.push(y);
      if(lie)c.clues=c.clues.filter(z=>z===y||!z.lie);closeSheet();edRecheck(true);if(edTab==='mec')edPane();say((lie?''+_t('dc194')+' ':edit?''+_t('dc195')+' ':''+_t('dc196')+' ')+txt(y))};
    const dl=$('#ecDel');if(dl)dl.onclick=()=>{c.clues.splice(ci,1);closeSheet();edRecheck(true);if(edTab==='mec')edPane()}};
  draw()}

/* ---- frases de ambiente ---- */
function edAmbSheet(ai){const c=ED,P=edPeople(c),a=ai!=null?{...c.amb[ai]}:{p:1,tx:''};sheetStack=[];
  sheet(ai!=null?_t('dc197'):_t('dc198'),`<p>${_t('dc199')} <b>${_t('dc200')}</b>${_t('dc201')}</p>
    <h3 class="sec">${_t('dc202')}</h3><div class="edchips ppl" id="eaP">${P.map((x,k)=>`<button class="edchip${k===a.p?' on':''}" data-p="${k}"><span class="mi">${avatarSVG(x)}</span><b>${esc(k?x.tag:_t('dc203'))}</b></button>`).join('')}</div>
    <h3 class="sec">${_t('dc204')}</h3><textarea id="eaT" class="edin ta short" rows="3" maxlength="160" placeholder="${_t('dc205')}">${esc(a.tx)}</textarea>
    <p class="note">${_t('dc206')}</p>
    <div class="tools"><button class="btn pri" id="eaOk">${ai!=null?_t('dc189'):_t('dc190')}</button><button class="btn" data-close>${_t('dc112')}</button></div>`);
  $('#eaP').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;a.p=+b.dataset.p;$('#eaP').querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('on',x===b))};
  $('#eaOk').onclick=()=>{a.tx=$('#eaT').value.trim().replace(/\s+/g,' ');if(!a.tx){say(_t('dc210'),true);return}c.amb=c.amb||[];if(ai!=null)c.amb[ai]=a;else c.amb.push(a);closeSheet();edSave();edPane()}}
