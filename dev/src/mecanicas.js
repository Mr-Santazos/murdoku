/* ===================== MECÁNICAS ESPECIALES (pestaña del creador) =====================
   Entrega 4: arma del crimen y mentiroso. Todo lo nuevo del caso va en c.mech (los casos sin c.mech siguen igual):
   c.mech={weapon:{name,icon,cell},liar:p}. El arma es la «persona» N (como en el juego: G.weapon y G.pos[N]);
   sus declaraciones llevan p:N (o q:N en «más al norte/oeste que el arma»). La mentira es una declaración del
   mentiroso con lie:1 que es falsa en la solución del autor; la comprobación sigue la regla del juego: exactamente
   una de las declaraciones (salvo la casilla del cadáver) es falsa. */
const ED_WEAPONS=(()=>{const seen=new Set(),L=[];Object.values(WEAPONS).forEach(a=>a.forEach(([n,i])=>{if(!seen.has(n)&&WICON[i]){seen.add(n);L.push([n,i])}}));
  return L.sort((a,b)=>edTag(a[0]).localeCompare(edTag(b[0]),'es'))})();
const edM=c=>c.mech||{};
// la solución completa: personas y, si hay arma, su casilla al final (como G.pos en una partida)
const edSol=c=>{const W=edM(c).weapon;return W?c.pos.concat([W.cell]):c.pos.slice()};
// texto corto de las mecánicas del caso: «arma (el candelabro), mentiroso (Ana)»
const edMechTxt=c=>{const M=edM(c),L=[];if(M.weapon)L.push(`arma (${M.weapon.name})`);if(M.liar!=null&&c.ppl[M.liar-1])L.push(`mentiroso (${edPeople(c)[M.liar].name})`);return L.join(', ')};
function edMechTidy(c){if(c.mech&&!c.mech.weapon&&c.mech.liar==null)delete c.mech}
const edMurd=c=>{if(c.pos[0]<0)return-1;const vr=c.room[c.pos[0]],m=range(c.N).filter(p=>p&&c.pos[p]>=0&&c.room[c.pos[p]]===vr);return m.length===1?m[0]:-1};
// casillas donde puede estar el arma: sala del cadáver, libres y pegadas al asesino (no en diagonal)
function edWCells(c,pos){pos=pos||c.pos;const m=edMurd({...c,pos});if(m<0)return[];const vr=c.room[pos[0]];
  return nbs(c.N,pos[m]).filter(j=>c.mask[j]&&c.room[j]===vr&&!pos.includes(j)&&canStand(c.obj[j]))}
function edMechIssues(c,L,nm2){const M=edM(c),N=c.N,W=M.weapon;
  if(W){const w=W.cell;
    if(!(w>=0))L.push(['err','Coloca el arma en el plano (pestaña «Mecánicas» o herramienta «Personas»).']);
    else{const p=c.pos.indexOf(w),m=edMurd(c);
      if(!c.mask[w])L.push(['err','El arma está fuera del mapa.']);
      else if(p>=0)L.push(['err',`El arma está en la misma casilla que ${nm2(p)}: tiene que ir en una casilla libre.`]);
      else if(c.obj[w]&&!canStand(c.obj[w]))L.push(['err',`El arma está sobre ${OB[c.obj[w]][1]}, que no se puede pisar.`]);
      else if(c.pos[0]>=0&&c.room[w]!==c.room[c.pos[0]])L.push(['err',`El arma tiene que estar en la misma ${c.out?'zona':'habitación'} que la víctima.`]);
      else if(m>0&&!nbs(N,c.pos[m]).includes(w))L.push(['err',`El arma tiene que estar junto al asesino (${nm2(m)}): en una casilla pegada a la suya por un lado, no en diagonal.`])}}
  else if(c.clues.some(x=>x.p===N||x.q===N))L.push(['err','Hay declaraciones sobre el arma, pero el arma está desactivada.']);
  const lies=c.clues.filter(x=>x.lie);
  if(M.liar!=null){if(!(M.liar>=1&&M.liar<N))L.push(['err','Elige quién es el mentiroso (pestaña «Mecánicas»).']);
    else if(lies.length>1)L.push(['err','Solo puede haber una mentira.']);
    else if(lies.length&&lies[0].p!==M.liar)L.push(['err',`La mentira tiene que ser una declaración de ${nm2(M.liar)}, el mentiroso.`])}
  else if(lies.length)L.push(['err','Hay una declaración marcada como mentira, pero el mentiroso está desactivado.'])}
// solucionador con la regla del mentiroso: se prueba cada declaración como la falsa (negada) y se suman las soluciones
function edSolveM(g,cl,limit,budget){if(!g.opts||!g.opts.liar){const r=solve(g,cl,limit,budget);r.sols=r.sols||[];return r}
  const out={count:0,complete:true,sols:[],sol:null};
  for(const k of cl){if(k.t==='given')continue;const r=solve(g,cl.filter(x=>x!==k).concat([negate(k)]),limit,Math.min(budget,60000));
    if(!r.complete)out.complete=false;out.count+=r.count;for(const a of r.sols||[])if(out.sols.length<limit)out.sols.push(a);if(out.count>=limit)break}
  out.sol=out.sols[0]||null;return out}
// la misma declaración, cambiada para que sea falsa en la solución (para escribir la mentira)
function edFalse(x,g){const N=g.N,cand=[],add=o=>{const y={...x,...o};if(y.t==='rhas'&&y.neg)delete y.k;cand.push(y)};
  if('neg' in x)add({neg:!x.neg});if(x.R!=null)for(let R=0;R<g.rooms.length;R++)add({R});if(x.v!=null)for(let v=0;v<N;v++)add({v});
  if(x.d)['n','s','w','e'].forEach(d=>add({d}));if(x.q!=null)for(let q=0;q<=N;q++)if(q!==x.p&&(q<N||g.weapon))add({q});
  if(x.o)edObjs({obj:g.obj}).forEach(o=>{if(x.t!=='on'||OB[o][3])add({o})});if(x.t==='rhas'&&x.k!=null)for(let k=1;k<=5;k++)add({k});
  return cand.find(y=>!holds(g,y,g.pos))||null}
// añade declaraciones de la reserva hasta que, sea cual sea la falsa, solo quepa la solución del autor
function edLiarFix(c){const g=edGame(c);if(!g.opts.liar||!c.clues.some(x=>x.lie))return 0;const set=c.clues.map(strip),have=new Set(set.map(edKey)),same=a=>a.every((v,k)=>v===g.pos[k]);
  let res=c.reserve.filter(x=>!x.lie&&!have.has(edKey(x))&&holds(g,x,g.pos)),n=0,ok=false;
  for(let t=0;t<40;t++){const r=edSolveM(g,set,2,60000),alt=r.sols.find(a=>!same(a));if(!alt&&r.complete&&r.count===1){ok=true;break}
    const add=alt?res.find(x=>!holds(g,x,alt)):res[0];if(!add)break;res=res.filter(x=>x!==add);set.push(strip(add));n++}
  const ks=new Set(set.map(edKey));c.clues=set;c.reserve=c.reserve.filter(x=>!ks.has(edKey(x)));return ok?n:-1}
// propone una mentira para el mentiroso: como el generador (sala, objeto al lado, más al norte que otro) y, si puede, que deje el caso con solución única
function edLieSuggest(c){const g=edGame(c),N=c.N,p=edM(c).liar,i=g.pos[p],vr=g.room[g.pos[0]],m=edMurd(c),objs=edObjs(c),fp=[];
  for(let R=0;R<g.rooms.length;R++)if(g.room[i]!==R&&!(R===vr&&p!==m))fp.push({t:'room',p,R,neg:false});
  for(const o of objs)if(!nbs(N,i).some(j=>g.obj[j]===o))fp.push({t:'adj',p,o,neg:false});
  for(let q=1;q<N;q++)if(q!==p&&Math.floor(g.pos[q]/N)<Math.floor(i/N))fp.push({t:'north',p,q});
  if(!fp.length)return null;const L=fp.map(x=>({x,r:Math.random()})).sort((a,b)=>a.r-b.r).map(a=>a.x),base=c.clues.filter(x=>!x.lie).map(strip),same=a=>a.every((v,k)=>v===g.pos[k]);
  if(base.filter(x=>x.t!=='given').length)for(const x of L.slice(0,8)){const r=edSolveM(g,base.concat([{...x,lie:1}]),2,30000);if(r.complete&&r.count===1&&same(r.sols[0]))return{x,ok:true}}
  return{x:L[0],ok:false}}

/* ---- pestaña ---- */
function edMec(p){const c=ED,M=edM(c),N=c.N,P=edPeople(c),W=M.weapon;G=edGame(c);
  const nW=c.clues.filter(x=>x.p===N||x.q===N).length,lie=c.clues.find(x=>x.lie),cells=W?edWCells(c):[],m=edMurd(c);
  const tg=(k,on,l,d)=>`<button class="tg${on?' on':''}" data-mk="${k}" aria-pressed="${on}"><b>${l}</b><span>${d}</span></button>`;
  let h=`<p class="tipb">Las mecánicas especiales del juego, para tu caso. Quien lo juegue verá sus reglas al empezar, igual que en los casos del juego.</p>
  <div class="menu edmec">${tg('weapon',!!W,'Arma del crimen','Hay que situar también el arma: estaba en la sala del cadáver, en una casilla libre y junto al asesino.')}</div>`;
  if(W){h+=`<div class="edwp"><span class="mi wp"><svg viewBox="0 0 60 60">${WICON[W.icon]||WICON.hoja}</svg></span><select id="emWn" class="edin" aria-label="Arma">${ED_WEAPONS.map(([n,i])=>`<option value="${esc(n)}"${n===W.name?' selected':''}>${esc(cap(n))}</option>`).join('')}</select></div>
    <h3 class="sec">¿Dónde estaba?</h3><p class="tipb">${W.cell>=0?`${esc(cap(W.name))} está en <b>${cellTxt(W.cell)}</b>. `:''}${cells.length?'Toca una de las casillas marcadas: son las libres de la '+(c.out?'zona':'habitación')+' de la víctima pegadas al asesino.':m<0?'Primero coloca a la víctima y al asesino (pestaña «Plano», herramienta «Personas»).':'El asesino no tiene ninguna casilla libre a su lado en la '+(c.out?'zona':'habitación')+' de la víctima: mueve a alguien o quita algún mueble.'}</p>
    <div class="board edboard" id="emB">${edBoardHTML(c,edSol(c),new Set(cells),'#1f8a4c')}</div>
    <p class="note">${nW?`Hay ${nW} declaración${nW>1?'es':''} sobre el arma.`:'Todavía no hay declaraciones sobre el arma.'} Escríbelas en «Declaraciones» eligiendo «${esc(cap(W.name))}» como quien lo dice, o deja que el juego las genere.</p>`}
  h+=`<div class="menu edmec">${tg('liar',M.liar!=null,'Un mentiroso','Exactamente una de las declaraciones es falsa. Quien juega no sabe cuál; tú decides quién miente y qué dice.')}</div>`;
  if(M.liar!=null){h+=`<h3 class="sec">¿Quién miente?</h3><div class="edchips ppl" id="emL">${range(N).slice(1).map(q=>`<button class="edchip${q===M.liar?' on':''}" data-lp="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b>${q===m?'<small>asesino</small>':''}</button>`).join('')}</div>
    <h3 class="sec">Su mentira</h3>${lie?`<div class="edcard ${holds(G,lie,G.pos)?'err':'ok'}"><p><b>${esc(txt(lie))}</b></p>${lie.tx?`<small class="edlog">Lo que comprueba el juego: ${esc(edAutoTxt(lie))}</small>`:''}<p>${holds(G,lie,G.pos)?'✕ Es verdad en tu solución: una mentira tiene que ser falsa.':'✓ Es falsa en tu solución.'}</p></div>`:'<p class="note">Todavía no la has escrito.</p>'}
    <div class="tools"><button class="btn pri" id="emLw">${lie?'✎ Cambiar la mentira':'✎ Escribir la mentira'}</button><button class="btn" id="emLs">${lie?'Proponer otra':'Proponer una'}</button></div>
    <p class="note">Todas las demás declaraciones, también las otras de ${esc(P[M.liar].low)}, tienen que ser verdad. La comprobación en vivo resuelve el caso como quien juega: probando cada declaración como la falsa. Si con alguna sale otra solución, añade declaraciones o pulsa «Completar automáticamente» en «Declaraciones».</p>`}
  p.innerHTML=h;
  p.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const k=b.dataset.mk;c.mech=c.mech||{};
    if(k==='weapon'){if(c.mech.weapon){const go=()=>{delete c.mech.weapon;c.clues=c.clues.filter(x=>x.p!==N&&x.q!==N);c.reserve=c.reserve.filter(x=>x.p!==N&&x.q!==N);edMechTidy(c);edRecheck(true);edMec(p)};
        if(nW)confirmBox('¿Quitar el arma?',`Se borrarán las ${nW} declaraciones sobre ella.`,'Quitar','Cancelar',go);else go();return}
      const ws=WEAPONS[c.out?(c.bg||'').replace(/Bg$/,''):'casa']||WEAPONS.casa,w=ws[0];c.mech.weapon={name:w[0],icon:w[1],cell:edWCells(c)[0]??-1};edRecheck(true);edMec(p);return}
    if(c.mech.liar!=null){const go=()=>{delete c.mech.liar;c.clues=c.clues.filter(x=>!x.lie);edMechTidy(c);edRecheck(true);edMec(p)};if(lie)confirmBox('¿Quitar el mentiroso?','Se borrará su mentira.','Quitar','Cancelar',go);else go();return}
    c.mech.liar=range(N).slice(1).find(q=>q!==m)||1;edRecheck(true);edMec(p)});
  const wn=$('#emWn');if(wn)wn.onchange=()=>{const w=ED_WEAPONS.find(x=>x[0]===wn.value);if(w){W.name=w[0];W.icon=w[1];edRecheck(true);edMec(p)}};
  const eb=$('#emB');if(eb)eb.onclick=e=>{const t=e.target.closest('[data-c]');if(!t)return;const i=+t.dataset.c;
    if(!cells.includes(i)){say(i===W.cell?'':c.pos.includes(i)?'Esa casilla está ocupada: el arma tiene que ir en una casilla libre.':!c.mask[i]?'Esa casilla está fuera del mapa.':c.obj[i]&&!canStand(c.obj[i])?`Ahí hay ${OB[c.obj[i]][1]}.`:`El arma tiene que estar en la ${c.out?'zona':'habitación'} de la víctima, pegada al asesino.`,i!==W.cell);if(i!==W.cell)return}
    W.cell=i===W.cell?-1:i;edRecheck(true);edMec(p)};
  const el=$('#emL');if(el)el.onclick=e=>{const b=e.target.closest('[data-lp]');if(!b)return;const q=+b.dataset.lp;if(q===M.liar)return;
    const go=()=>{M.liar=q;c.clues=c.clues.filter(x=>!x.lie);edRecheck(true);edMec(p)};if(lie)confirmBox('¿Cambiar de mentiroso?',`Se borrará la mentira de ${esc(P[M.liar].low)}.`,'Cambiar','Cancelar',go);else go()};
  const lw=$('#emLw');if(lw)lw.onclick=()=>edClueSheet(lie?c.clues.indexOf(lie):null,{lie:true});
  const ls=$('#emLs');if(ls)ls.onclick=()=>{if(edChk&&edChk.state==='err'){say(edChk.iss.find(x=>x[0]==='err')[1],true);return}ls.disabled=true;ls.textContent='Buscando…';
    setTimeout(()=>{const r=edLieSuggest(c);if(!r){say('No se me ocurre ninguna mentira para esta persona.',true);edMec(p);return}
      c.clues=c.clues.filter(x=>!x.lie);c.clues.push({...r.x,lie:1});let msg='Propuesta: «'+txt(r.x)+'».';
      if(!r.ok&&c.clues.some(x=>x.t!=='given'&&!x.lie)){const n=edLiarFix(c);msg+=n>0?` He añadido ${n} declaración${n>1?'es':''} de la reserva para que siga teniendo una sola solución.`:n<0?' Con ella el caso admite más de una solución: añade declaraciones o pulsa «Completar automáticamente».':''}
      edRecheck(true);edMec(p);say(msg)},30)}}
