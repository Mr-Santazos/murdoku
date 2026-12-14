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
const edMechTxt=c=>{const M=edM(c),L=[];if(M.weapon)L.push(_t('ed.mWeapon',wpnT(M.weapon.name)));if(M.liar!=null&&c.ppl[M.liar-1])L.push(_t('ed.mLiar',edPeople(c)[M.liar].name));if(M.wit)L.push(_t('ed.mWit',witT(String(M.wit.name||'').trim())||_t('ed.noName')));if(M.ev)L.push(M.ev.length===1?_t('mc2'):`${_t('mc3',M.ev.length)}`);
  if(M.alibi){const n=c.clues.filter(x=>x.alibi).length;L.push(_t('ed.mAlibi',n))}if(M.hora){const n=M.hora.at.filter((x,q)=>q>0&&x>=0).length;L.push(`${_t('mc4',n,n===1?'':'s')}`)}if(M.reloj)L.push(`${_t('mc5',clock(M.reloj.kiv||edKivDef(c.N)))}`);return L.join(', ')};
function edMechTidy(c){if(c.mech&&!c.mech.weapon&&c.mech.liar==null&&!c.mech.wit&&!c.mech.ev&&!c.mech.alibi&&!c.mech.hora&&!c.mech.reloj)delete c.mech}
const edMurd=c=>{if(c.pos[0]<0)return-1;const vr=c.room[c.pos[0]],m=range(c.N).filter(p=>p&&c.pos[p]>=0&&c.room[c.pos[p]]===vr);return m.length===1?m[0]:-1};
// casillas donde puede estar el arma: sala del cadáver, libres y pegadas al asesino (no en diagonal)
function edWCells(c,pos){pos=pos||c.pos;const m=edMurd({...c,pos});if(m<0)return[];const vr=c.room[pos[0]];
  return nbs(c.N,pos[m]).filter(j=>c.mask[j]&&c.room[j]===vr&&!pos.includes(j)&&canStand(c.obj[j]))}
function edMechIssues(c,L,nm2){const M=edM(c),N=c.N,W=M.weapon;
  if(W){const w=W.cell;
    if(!(w>=0))L.push(['err',_t('mc6')]);
    else{const p=c.pos.indexOf(w),m=edMurd(c);
      if(!c.mask[w])L.push(['err',_t('mc7')]);
      else if(p>=0)L.push(['err',`${_t('mc8',nm2(p))}`]);
      else if(c.obj[w]&&!canStand(c.obj[w]))L.push(['err',`${_t('mc9',OB[c.obj[w]][1])}`]);
      else if(c.pos[0]>=0&&c.room[w]!==c.room[c.pos[0]])L.push(['err',`${_t('mc10',c.out?'zona':_t('mc11'))}`]);
      else if(m>0&&!nbs(N,c.pos[m]).includes(w))L.push(['err',`${_t('mc12',nm2(m))}`])}}
  else if(c.clues.some(x=>x.p===N||x.q===N))L.push(['err',_t('mc13')]);
  const lies=c.clues.filter(x=>x.lie);
  if(M.liar!=null){if(!(M.liar>=1&&M.liar<N))L.push(['err',_t('mc14')]);
    else if(lies.length>1)L.push(['err',_t('mc15')]);
    else if(lies.length&&lies[0].p!==M.liar)L.push(['err',`${_t('mc16',nm2(M.liar))}`])}
  else if(lies.length)L.push(['err',_t('mc17')]);
  edWitIssues(c,L,nm2);edE6Issues(c,L,nm2)}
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
  let res=c.reserve.filter(x=>!x.lie&&x.t!=='was'&&(!x.alibi||edM(c).alibi)&&!have.has(edKey(x))&&holds(g,x,g.pos)),n=0,ok=false;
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
  let h=`<p class="tipb">${_t('mc18')}</p>
  <div class="menu edmec">${tg('weapon',!!W,_t('mc19'),_t('mc20'))}</div>`;
  if(W){h+=`<div class="edwp"><span class="mi wp"><svg viewBox="0 0 60 60">${WICON[W.icon]||WICON.hoja}</svg></span><select id="emWn" class="edin" aria-label="${_t('mc21')}">${ED_WEAPONS.map(([n,i])=>`<option value="${esc(n)}"${n===W.name?' selected':''}>${esc(cap(n))}</option>`).join('')}</select></div>
    <h3 class="sec">${_t('mc22')}</h3><p class="tipb">${W.cell>=0?`${_t('mc23',esc(cap(W.name)))} <b>${cellTxt(W.cell)}</b>. `:''}${cells.length?_t('mc24',c.out):m<0?_t('mc27'):_t('mc28',c.out)}</p>
    <div class="board edboard" id="emB">${edBoardHTML(c,edSol(c),new Set(cells),'#1f8a4c')}</div>
    <p class="note">${_t('mc31',nW?`${_t('mc32',nW,nW>1?'es':'')}`:_t('mc33'),esc(cap(W.name)))}</p>`}
  h+=`<div class="menu edmec">${tg('liar',M.liar!=null,_t('mc34'),_t('mc35'))}</div>`;
  if(M.liar!=null){h+=`<h3 class="sec">${_t('mc36')}</h3><div class="edchips ppl" id="emL">${range(N).slice(1).map(q=>`<button class="edchip${q===M.liar?' on':''}" data-lp="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b>${q===m?'<small>'+_t('ed.killer')+'</small>':''}</button>`).join('')}</div>
    <h3 class="sec">${_t('mc37')}</h3>${lie?`<div class="edcard ${holds(G,lie,G.pos)?'err':'ok'}"><p><b>${esc(txt(lie))}</b></p>${lie.tx?`<small class="edlog">${_t('mc38',esc(edAutoTxt(lie)))}</small>`:''}<p>${holds(G,lie,G.pos)?_t('mc39'):_t('mc40')}</p></div>`:'<p class="note">'+_t('mc41')+'</p>'}
    <div class="tools"><button class="btn pri" id="emLw">${lie?_t('mc42'):_t('mc43')}</button><button class="btn" id="emLs">${lie?_t('mc44'):_t('mc45')}</button></div>
    <p class="note">${_t('mc46',esc(P[M.liar].low))}</p>`}
  h+=edMecWitHTML(c)+edMecEvHTML(c)+edMecE6HTML(c);
  p.innerHTML=h;
  p.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const k=b.dataset.mk;c.mech=c.mech||{};if(edE6Toggle(k,c,p))return;
    if(k==='wit'){const nw=c.clues.filter(x=>x.t==='wit').length;if(c.mech.wit){const go=()=>{delete c.mech.wit;c.clues=c.clues.filter(x=>x.t!=='wit');c.reserve=c.reserve.filter(x=>x.t!=='wit');edMechTidy(c);edRecheck(true);edMec(p)};
        if(nw)confirmBox(_t('mc47'),`${_t('mc48',nw)}`,_t('mc49'),_t('mc50'),go);else go();return}
      const nm=edWitNames(c)[0],cs=edWitCells(c);c.mech.wit={name:nm[0],g:nm[1],av:edAv(nm[1],nm[0],c.dress),cell:cs.length?pick(cs):-1};edRecheck(true);edMec(p);return}
    if(k==='ev'){if(c.mech.ev){const go=()=>{delete c.mech.ev;edMechTidy(c);edRecheck(true);edMec(p)};if(c.mech.ev.length)confirmBox(_t('mc51'),`${_t('mc52',c.mech.ev.length)}`,_t('mc49'),_t('mc50'),go);else go();return}
      c.mech.ev=[];edEvSel=0;edRecheck(true);edMec(p);return}
    if(k==='weapon'){if(c.mech.weapon){const go=()=>{delete c.mech.weapon;c.clues=c.clues.filter(x=>x.p!==N&&x.q!==N);c.reserve=c.reserve.filter(x=>x.p!==N&&x.q!==N);edMechTidy(c);edRecheck(true);edMec(p)};
        if(nW)confirmBox(_t('mc56'),`${_t('mc57',nW)}`,_t('mc49'),_t('mc50'),go);else go();return}
      const ws=WEAPONS[c.out?(c.bg||'').replace(/Bg$/,''):'casa']||WEAPONS.casa,w=ws[0];c.mech.weapon={name:w[0],icon:w[1],cell:edWCells(c)[0]??-1};edRecheck(true);edMec(p);return}
    if(c.mech.liar!=null){const go=()=>{delete c.mech.liar;c.clues=c.clues.filter(x=>!x.lie);edMechTidy(c);edRecheck(true);edMec(p)};if(lie)confirmBox(_t('mc60'),_t('mc61'),_t('mc49'),_t('mc50'),go);else go();return}
    c.mech.liar=range(N).slice(1).find(q=>q!==m)||1;edRecheck(true);edMec(p)});
  const wn=$('#emWn');if(wn)wn.onchange=()=>{const w=ED_WEAPONS.find(x=>x[0]===wn.value);if(w){W.name=w[0];W.icon=w[1];edRecheck(true);edMec(p)}};
  const eb=$('#emB');if(eb)eb.onclick=e=>{const t=e.target.closest('[data-c]');if(!t)return;const i=+t.dataset.c;
    if(!cells.includes(i)){say(i===W.cell?'':c.pos.includes(i)?_t('mc64'):!c.mask[i]?_t('mc65'):c.obj[i]&&!canStand(c.obj[i])?`${_t('mc66',OB[c.obj[i]][1])}`:`${_t('mc67',c.out?'zona':_t('mc11'))}`,i!==W.cell);if(i!==W.cell)return}
    W.cell=i===W.cell?-1:i;edRecheck(true);edMec(p)};
  const el=$('#emL');if(el)el.onclick=e=>{const b=e.target.closest('[data-lp]');if(!b)return;const q=+b.dataset.lp;if(q===M.liar)return;
    const go=()=>{M.liar=q;c.clues=c.clues.filter(x=>!x.lie);edRecheck(true);edMec(p)};if(lie)confirmBox(_t('mc69'),`${_t('mc70',esc(P[M.liar].low))}`,_t('mc71'),_t('mc50'),go);else go()};
  const lw=$('#emLw');if(lw)lw.onclick=()=>edClueSheet(lie?c.clues.indexOf(lie):null,{lie:true});
  edMecWitBind(p,c);edMecEvBind(p,c);edMecE6Bind(p,c);
  const ls=$('#emLs');if(ls)ls.onclick=()=>{if(edChk&&edChk.state==='err'){say(edChk.iss.find(x=>x[0]==='err')[1],true);return}ls.disabled=true;ls.textContent=_t('mc73');
    setTimeout(()=>{const r=edLieSuggest(c);if(!r){say(_t('mc74'),true);edMec(p);return}
      c.clues=c.clues.filter(x=>!x.lie);c.clues.push({...r.x,lie:1});let msg=_t('ed.prop',txt(r.x));
      if(!r.ok&&c.clues.some(x=>x.t!=='given'&&!x.lie)){const n=edLiarFix(c);msg+=n>0?` ${_t('mc75',n,n>1?'es':'')}`:n<0?' '+_t('mc76')+'':''}
      edRecheck(true);edMec(p);say(msg)},30)}}

/* ===================== Entrega 5: testigo y pistas físicas =====================
   c.mech.wit={cell,name,g,av}: el testigo no es sospechoso; ocupa su casilla (en la partida, el objeto 'testigo') pero no
   fila ni columna, y no puede estar en la sala de la víctima. Sus declaraciones son t:'wit' con p = la persona que vio
   y k = room|near|row|col (con neg) o n|s|w|e (sin neg), las mismas frases que usa el generador.
   c.mech.ev=[{p,trait,cell,k:'adj'|'room'}]: indicios numerados (n = posición+1, máx. 3). Cada uno es de un sospechoso
   que se reconoce por un rasgo de su retrato que no tiene nadie más (TRAITS). Su declaración t:'ev' va en c.clues y se
   rehace sola desde c.mech.ev (edEvSync, en cada comprobación). */
const ED_EVMAX=3;
const ED_WITK=[['room',H=>`${_t('mc77',H)}`],['near',()=>_t('mc78')],['row',()=>_t('mc79')],['col',()=>_t('mc80')],
  ['n',()=>_t('mc81')],['s',()=>_t('mc82')],['w',()=>_t('mc83')],['e',()=>_t('mc84')]];
const edTrait=k=>TRAITS.find(t=>t[0]===k);
const edHasT=(t,a)=>{try{return!!(a&&t[3](a))}catch(e){return false}};
// rasgos que solo tiene un sospechoso: los que puede delatar un indicio
function edTraits(c){const P=edPeople(c);return TRAITS.map(t=>[t,range(c.N).filter(p=>p>0&&edHasT(t,P[p].av))]).filter(x=>x[1].length===1&&eeOk({people:P},x[0][0],x[1][0])).map(([t,[p]])=>({t,p}))}
const edWitP=W=>({name:cap(W.name||'el testigo'),tag:_t('mc86'),g:W.g,color:'#6c7a89',bg:'#c9ccd5',av:W.av});
function edWitNames(c){const k=c.out?(c.bg||'').replace(/Bg$/,''):'',seen=new Set();return(WIT_NAMES[k]||[]).concat(WIT_NAMES[c.dress]||[],WIT_NAMES.def).filter(([n])=>!seen.has(n)&&seen.add(n))}
const edCheb=(N,a,b)=>Math.max(Math.abs(Math.floor(a/N)-Math.floor(b/N)),Math.abs(a%N-b%N));
// casillas libres de personas, arma, testigo e indicios (salvo el indicio k)
function edBusyCells(c,skipEv){const M=edM(c),s=new Set(c.pos.filter(i=>i>=0));if(M.weapon&&M.weapon.cell>=0)s.add(M.weapon.cell);if(M.wit&&M.wit.cell>=0)s.add(M.wit.cell);
  (M.ev||[]).forEach((e,k)=>{if(k!==skipEv&&e.cell>=0)s.add(e.cell)});return s}
// dónde puede estar el testigo: en el mapa, sin muebles, libre y fuera de la sala de la víctima
function edWitCells(c){const M=edM(c),b=edBusyCells(c),vr=c.pos[0]>=0?c.room[c.pos[0]]:-1;if(M.wit&&M.wit.cell>=0)b.delete(M.wit.cell);
  return range(c.N*c.N).filter(i=>c.mask[i]&&!c.obj[i]&&!b.has(i)&&c.room[i]!==vr)}
// dónde puede estar el indicio k: libre, sin nada que bloquee y, según el tipo, alrededor de su dueño o en su sala
function edEvCells(c,k){const e=edM(c).ev[k],o=c.pos[e.p];if(!(o>=0))return[];const b=edBusyCells(c,k);
  return range(c.N*c.N).filter(i=>c.mask[i]&&!b.has(i)&&!(c.obj[i]&&!canStand(c.obj[i]))&&(e.k==='adj'?edCheb(c.N,i,o)<=1:c.room[i]===c.room[o]))}
// las declaraciones de los indicios salen de c.mech.ev (una por indicio colocado)
function edEvSync(c){const E=edM(c).ev||[];c.reserve=c.reserve.filter(x=>x.t!=='ev');
  c.clues=c.clues.filter(x=>x.t!=='ev').concat(E.map((e,k)=>e.cell>=0?{t:'ev',p:e.p,e:e.cell,k:e.k,n:k+1}:null).filter(Boolean))}
function edWitIssues(c,L,nm2){const M=edM(c),W=M.wit,N=c.N,H=edHab(c),err=t=>L.push(['err',t]);
  if(W){const w=W.cell;if(!String(W.name||'').trim())err(_t('mc87'));
    if(!(w>=0))err(_t('mc88'));
    else if(!c.mask[w])err(_t('mc89'));
    else{const p=c.pos.indexOf(w);if(p>=0)err(`${_t('mc90',nm2(p))}`);
      else if(M.weapon&&M.weapon.cell===w)err(_t('mc91'));
      else if(c.obj[w])err(`${_t('mc92',OB[c.obj[w]][1])}`);
      else if(c.pos[0]>=0&&c.room[w]===c.room[c.pos[0]])err(`${_t('mc93',H)}`)}}
  else if(c.clues.some(x=>x.t==='wit'))err(_t('mc94'));
  const E=M.ev||[],own=edTraits(c),P=edPeople(c);if(E.length>ED_EVMAX)err(`${_t('mc95',ED_EVMAX)}`);
  if(M.ev&&!M.ev.length)err(_t('mc96'));
  E.forEach((e,k)=>{const n=k+1,t=edTrait(e.trait);if(!t||!(e.p>=1&&e.p<N)||!['adj','room'].includes(e.k)){err(`${_t('mc97',n)}`);return}
    const u=own.find(x=>x.t[0]===e.trait);
    if(!u||u.p!==e.p){err(`${_t('mc98',n,t[1],nm2(e.p),edHasT(t,P[e.p].av)?_t('mc99'):_t('mc100'))}`);return}
    if(E.some((f,j)=>j<k&&f.trait===e.trait))err(`${_t('mc101',E.findIndex(f=>f.trait===e.trait)+1,n)}`);
    const i=e.cell,o=c.pos[e.p];if(!(i>=0)){err(`${_t('mc102',n)}`);return}
    if(!c.mask[i])err(`${_t('mc103',n)}`);
    else if(c.pos.includes(i))err(`${_t('mc104',n,nm2(c.pos.indexOf(i)))}`);
    else if(M.weapon&&M.weapon.cell===i)err(`${_t('mc105',n)}`);
    else if(W&&W.cell===i)err(`${_t('mc106',n)}`);
    else if(c.obj[i]&&!canStand(c.obj[i]))err(`${_t('mc107',n,OB[c.obj[i]][1])}`);
    else if(E.some((f,j)=>j<k&&f.cell===i))err(`${_t('mc108',E.findIndex(f=>f.cell===i)+1,n)}`);
    else if(o>=0&&!(e.k==='adj'?edCheb(N,i,o)<=1:c.room[i]===c.room[o]))err(`${_t('mc109',n,e.k==='adj',nm2(e.p),H)}`)});
  if(c.clues.some(x=>x.lie&&(x.t==='wit'||x.t==='ev')))err(_t('mc112'))}
// valores que hacen verdadera una declaración del testigo
function edWitDef(g,p,k){const N=g.N,w=g.witness.cell,i=g.pos[p],r=Math.floor(i/N),q=i%N,wr=Math.floor(w/N),wc=w%N;
  if('nswe'.includes(k)){const ok={n:r<wr,s:r>wr,w:q<wc,e:q>wc};if(!ok[k])k=['n','s','w','e'].find(d=>ok[d])||'n';return{t:'wit',p,k,neg:false}}
  const x={t:'wit',p,k,neg:false};x.neg=!holds(g,x,g.pos);return x}
// da a un sospechoso un retrato con un rasgo que no tenga nadie más (como hace el generador), sin estropear los indicios que ya hay
function edGiveTrait(c){const E=edM(c).ev||[],okE=()=>{const o=edTraits(c);return E.every(e=>o.some(x=>x.t[0]===e.trait&&x.p===e.p))},
    free=()=>edTraits(c).filter(x=>!E.some(e=>e.trait===x.t[0])),before=new Set(free().map(x=>x.p)),tk=new Set(E.map(e=>e.p)),cand=range(c.N).filter(p=>p>0&&!tk.has(p)&&!before.has(p));
  for(let t=0;t<120&&cand.length;t++){const p=cand[Math.floor(Math.random()*cand.length)],x=c.ppl[p-1],old=x.av;x.av=edAv(x.g,x.name,c.dress);
    if(okE()&&free().some(o=>!before.has(o.p)))return p;x.av=old}return 0}

/* ---- secciones de la pestaña ---- */
let edEvSel=0;
function edMecWitHTML(c){const M=edM(c),W=M.wit,N=c.N,H=edHab(c),tg=(k,on,l,d)=>`<button class="tg${on?' on':''}" data-mk="${k}" aria-pressed="${on}"><b>${l}</b><span>${d}</span></button>`;
  let h=`<div class="menu edmec">${tg('wit',!!W,_t('mc113'),_t('mc114'))}</div>`;
  if(!W)return h;const cells=edWitCells(c),nw=c.clues.filter(x=>x.t==='wit').length;
  h+=`<div class="edp" id="emWp"><button class="edav" id="emWa" title="${_t('mc115')}" aria-label="${_t('mc115')}">${avatarSVG(edWitP(W))}<i>🎲</i></button><div class="edpf">
    <input class="edin" id="emWname" value="${esc(witT(W.name||''))}" maxlength="34" placeholder="${_t('mc117')}" aria-label="${_t('mc118')}">
    <div class="edseg sm" id="emWg"><button class="tab${W.g!=='f'?' on':''}" data-wg="m">${_t('mc119')}</button><button class="tab${W.g==='f'?' on':''}" data-wg="f">${_t('mc120')}</button></div></div></div>
    <div class="edchips" id="emWs">${edWitNames(c).slice(0,8).map(([n,g])=>`<button class="edchip add" data-wn="${esc(n)}" data-wg2="${g}"><b>${esc(witT(n))}</b></button>`).join('')}</div>
    <p class="note">${_t('mc121',esc(cap(witT(W.name||'la doncella'))))}</p>
    <h3 class="sec">${_t('mc22')}</h3><p class="tipb">${W.cell>=0?`${_t('mc23',esc(cap(witT(W.name)||_t('mc.wit0'))))} <b>${cellTxt(W.cell)}</b>. `:''}${cells.length?`${_t('mc126',H)}`:`${_t('mc127',H)}`}</p>
    <div class="board edboard" id="emWB">${edBoardHTML(c,edSol(c),new Set(cells),'#1f8a4c')}</div>
    <p class="note">${_t('mc128',nw?`${_t('mc129',esc(cap(witT(W.name)||_t('mc.wit0'))),nw,nw>1?'es':'')}`:_t('mc131'),H)}</p>
    <div class="tools"><button class="btn pri" id="emWw" ${W.cell>=0?'':'disabled'}>${_t('mc132')}</button></div>`;
  return h}
function edMecWitBind(p,c){const M=edM(c),W=M.wit,re=()=>{edRecheck(true);edMec(p)};if(!W)return;
  const nmI=$('#emWname');nmI.oninput=()=>{W.name=nmI.value;edRecheck()};nmI.onchange=()=>{W.name=nmI.value.trim();re()};
  $('#emWa').onclick=()=>{W.av=edAv(W.g,W.name,c.dress);edSave();$('#emWa').innerHTML=avatarSVG(edWitP(W))+'<i>🎲</i>'};
  $('#emWg').onclick=e=>{const b=e.target.closest('[data-wg]');if(!b||b.dataset.wg===W.g)return;W.g=b.dataset.wg;W.av=edAv(W.g,W.name,c.dress);re()};
  $('#emWs').onclick=e=>{const b=e.target.closest('[data-wn]');if(!b)return;W.name=b.dataset.wn;if(W.g!==b.dataset.wg2){W.g=b.dataset.wg2;W.av=edAv(W.g,W.name,c.dress)}re()};
  $('#emWB').onclick=e=>{const t=e.target.closest('[data-c]');if(!t)return;const i=+t.dataset.c,ok=edWitCells(c).includes(i);
    if(i===W.cell){W.cell=-1;re();return}
    if(!ok){const H=edHab(c),b=edBusyCells(c);say(!c.mask[i]?_t('mc65'):b.has(i)?_t('mc134'):c.obj[i]?`${_t('mc135',OB[c.obj[i]][1])}`:`${_t('mc136',H)}`,true);return}
    W.cell=i;re()};
  $('#emWw').onclick=()=>edClueSheet(null,{wit:true})}
function edMecEvHTML(c){const M=edM(c),E=M.ev,N=c.N,H=edHab(c),P=edPeople(c),tg=(k,on,l,d)=>`<button class="tg${on?' on':''}" data-mk="${k}" aria-pressed="${on}"><b>${l}</b><span>${d}</span></button>`;
  let h=`<div class="menu edmec">${tg('ev',!!E,_t('mc137'),_t('mc138'))}</div>`;
  if(!E)return h;if(edEvSel>=E.length)edEvSel=Math.max(0,E.length-1);
  h+=E.map((e,k)=>{const t=edTrait(e.trait)||TRAITS[0],sel=k===edEvSel;return`<div class="edcard edev${sel?' on':''}" data-ek="${k}"><div class="edevh"><span class="mi"><svg viewBox="0 0 60 60">${evMarker(k+1)}</svg></span><b>Indicio ${k+1}: ${esc(t[1])}</b><button class="edx" data-ex="${k}" aria-label="${_t('mc139')}">✕</button></div>
    <p class="edevw"><span class="mi">${avatarSVG(P[e.p])}</span>${_t('ed.of',esc(P[e.p].low))}${e.cell>=0?` · ${_t('ed.at',cellTxt(e.cell))}`:' · <b>'+_t('mc140')+'</b>'}</p>
    <div class="edseg sm" data-ekk="${k}"><button class="tab${e.k==='adj'?' on':''}" data-v="adj">${_t('mc141')}</button><button class="tab${e.k==='room'?' on':''}" data-v="room">${_t('mc142',H)}</button></div>
    ${sel?'':`<div class="tools"><button class="btn sm" data-es="${k}">${_t('mc143')}</button></div>`}</div>`}).join('');
  if(E.length){const cells=edEvCells(c,edEvSel),e=E[edEvSel];
    h+=`<h3 class="sec">${_t('mc144',edEvSel+1)}</h3><p class="tipb">${cells.length?`${_t('mc145',e.k==='adj',esc(P[e.p].low),H)}`:c.pos[e.p]<0?`${_t('mc148',esc(P[e.p].low))}`:`${_t('mc149',e.k==='adj',esc(P[e.p].low),H)}`}</p>
    <div class="board edboard" id="emEB">${edBoardHTML(c,edSol(c),new Set(cells),'#c9a000')}</div>`}
  h+=E.length<ED_EVMAX?`<div class="tools"><button class="btn pri" id="emEa">${_t('mc151')}</button></div>`:'';
  h+=`<p class="note">${_t('mc152')}</p>`;
  return h}
function edMecEvBind(p,c){const M=edM(c),E=M.ev,re=()=>{edRecheck(true);edMec(p)};if(!E)return;
  p.querySelectorAll('[data-ex]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();E.splice(+b.dataset.ex,1);if(edEvSel>=E.length)edEvSel=Math.max(0,E.length-1);re()});
  p.querySelectorAll('[data-es]').forEach(b=>b.onclick=()=>{edEvSel=+b.dataset.es;edMec(p);const B=$('#emEB');if(B)B.scrollIntoView({block:'center',behavior:'smooth'})});
  p.querySelectorAll('[data-ekk]').forEach(s=>s.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const k=+s.dataset.ekk,x=E[k];if(x.k===b.dataset.v)return;x.k=b.dataset.v;edEvSel=k;
    if(x.cell>=0&&!edEvCells(c,k).includes(x.cell)){const cs=edEvCells(c,k);x.cell=cs.length?pick(cs):-1}re()});
  const eb=$('#emEB');if(eb)eb.onclick=e=>{const t=e.target.closest('[data-c]');if(!t)return;const i=+t.dataset.c,x=E[edEvSel];if(!x)return;
    if(i===x.cell){x.cell=-1;re();return}
    if(!edEvCells(c,edEvSel).includes(i)){const H=edHab(c),P=edPeople(c);say(!c.mask[i]?_t('mc65'):edBusyCells(c,edEvSel).has(i)?_t('mc154'):c.obj[i]&&!canStand(c.obj[i])?`${_t('mc66',OB[c.obj[i]][1])}`:`${_t('mc156',x.k==='adj',P[x.p].low,H)}`,true);return}
    x.cell=i;re()};
  const ea=$('#emEa');if(ea)ea.onclick=()=>edEvAddSheet(p)}
function edEvAddSheet(p){const c=ED,M=edM(c),E=M.ev,P=edPeople(c);sheetStack=[];
  const draw=()=>{const used=new Set(E.map(e=>e.trait)),L=edTraits(c).filter(x=>!used.has(x.t[0])).sort((a,b)=>a.p-b.p);
    sheet(_t('mc158'),`<p>${_t('mc159')} <b>${_t('mc160')}</b> ${_t('mc161')}</p>
      <div class="hm edadd">${L.length?L.map(({t,p:q})=>`<button data-et="${t[0]}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(cap(t[1]))}</b><small>De ${esc(P[q].low)}</small></button>`).join(''):'<p class="note">'+_t('mc162')+'</p>'}</div>
      <div class="tools"><button class="btn" id="eeG">${L.length?_t('mc163'):_t('mc164')}</button><button class="btn" data-close>${_t('mc50')}</button></div>
      <p class="note">${_t('mc166')}</p>`);
    $('#mbox').querySelectorAll('[data-et]').forEach(b=>b.onclick=()=>{const o=edTraits(c).find(x=>x.t[0]===b.dataset.et);if(!o)return;const x={p:o.p,trait:o.t[0],cell:-1,k:'adj'};E.push(x);edEvSel=E.length-1;
      let cs=edEvCells(c,edEvSel);if(!cs.length){x.k='room';cs=edEvCells(c,edEvSel)}if(cs.length)x.cell=pick(cs);closeSheet();edRecheck(true);edMec(p);say(`${_t('mc167',E.length,o.t[1],P[o.p].low,x.cell>=0?' '+_t('mc168',cellTxt(x.cell)):'')}`)});
    $('#eeG').onclick=()=>{const q=edGiveTrait(c);if(q){edSave();draw();say(`${_t('mc170',edPeople(c)[q].low)}`)}else say(_t('mc171'),true)}};
  draw()}

/* ===================== Entrega 6: coartadas, una hora antes y contrarreloj =====================
   c.mech.alibi=1: coartadas, como en el juego: declaraciones {t:'same',p,q,neg:false,alibi:1} en c.clues (dos inocentes que
   estaban en la misma habitación a la hora del crimen y se dan coartada); como mucho ED_ALMAX.
   c.mech.hora={at:[casilla de cada persona a las 22:00, -1 si no se dice]} (at[0], la víctima, siempre -1). Cada persona
   colocada da una declaración {t:'was',p,R} que se rehace sola (edWasSync); su sala de las 22:00 tiene que ser la de las
   23:00 o una contigua (la regla del juego). Se colocan en el plano, en el modo «22:00 · una hora antes» (edHour).
   c.mech.reloj={kill:[orden de las muertes: todos los inocentes],kd:[quienes dejan escritas sus declaraciones],kiv:segundos}.
   Se comprueba como setupReloj: tras cada muerte (menos la última) las declaraciones que quedan dan una sola solución. */
const ED_ALMAX=3;
let edHour=0,edWho2=1;
const edRadj=c=>{const N=c.N,a=c.rooms.map(()=>[]);for(let i=0;i<N*N;i++)if(c.mask[i]&&a[c.room[i]])for(const j of nbs(N,i))if(c.mask[j]&&c.room[j]!==c.room[i]&&!a[c.room[i]].includes(c.room[j]))a[c.room[i]].push(c.room[j]);return a};
const edRmTxt=(c,R)=>c.rooms[R]?rmDef(c.rooms[R]):'?';
const edKivDef=N=>Math.round(10*N+30);
const edInn=c=>{const m=edMurd(c);return range(c.N).filter(p=>p>0&&p!==m)};
const edSp=x=>x.t==='wit'||x.t==='ev'||x.t==='was'||x.alibi||x.t==='given';
// declaraciones de «una hora antes»: una por persona colocada a las 22:00
function edWasSync(c){const H=edM(c).hora;c.reserve=c.reserve.filter(x=>x.t!=='was');
  c.clues=c.clues.filter(x=>x.t!=='was').concat(H?range(c.N).filter(p=>p>0&&H.at[p]>=0&&c.mask[H.at[p]]&&c.room[H.at[p]]>=0).map(p=>({t:'was',p,R:c.room[H.at[p]]})):[])}
// dónde pudo estar p a las 22:00: en el mapa, sin nada que bloquee, en su sala de las 23:00 o en una contigua, y sin nadie más a esa hora
function edHoraCells(c,p){const H=edM(c).hora,i=c.pos[p];if(!H||!(i>=0))return[];const R0=c.room[i],ok=new Set([R0].concat(edRadj(c)[R0]||[]));
  return range(c.N*c.N).filter(j=>c.mask[j]&&ok.has(c.room[j])&&!(c.obj[j]&&!canStand(c.obj[j]))&&!H.at.some((x,q)=>q>0&&q!==p&&x===j))}
// si p ya no puede estar donde estaba a las 22:00, se le quita (o se le busca otra casilla); devuelve true si se ha tocado
function edHoraFix(c,p,moveIt){const H=edM(c).hora;if(!H||!(H.at[p]>=0))return false;const cs=edHoraCells(c,p);if(cs.includes(H.at[p]))return false;
  if(moveIt&&cs.length){const R=c.room[H.at[p]],same=cs.filter(j=>c.room[j]===R);H.at[p]=pick(same.length?same:cs)}else H.at[p]=-1;return true}
// coloca al azar a n personas a las 22:00 (como el generador: dos de cada tres, en una sala contigua)
function edHoraRand(c,n){const H=edM(c).hora;if(!H)return 0;H.at=H.at.map(()=>-1);const L=shuffle(range(c.N).filter(p=>p>0&&c.pos[p]>=0));let k=0;
  for(const p of L){if(k>=n)break;const cs=edHoraCells(c,p);if(!cs.length)continue;const R0=c.room[c.pos[p]],oth=cs.filter(j=>c.room[j]!==R0),own=cs.filter(j=>c.room[j]===R0);
    H.at[p]=pick(oth.length&&(Math.random()>.35||!own.length)?oth:own);k++}return k}
function edRelojTidy(c){const R=edM(c).reloj;if(!R)return;if(!(R.kiv>=30&&R.kiv<=900))R.kiv=edKivDef(c.N);if(edMurd(c)<0)return;const inn=edInn(c);
  R.kill=(Array.isArray(R.kill)?R.kill:[]).filter((p,k,a)=>inn.includes(p)&&a.indexOf(p)===k);inn.forEach(p=>{if(!R.kill.includes(p))R.kill.push(p)});
  R.kd=(Array.isArray(R.kd)?R.kd:[]).filter((p,k,a)=>R.kill.includes(p)&&a.indexOf(p)===k)}
// las declaraciones que quedan cuando han muerto los de D (como setupReloj: los muertos dejan su casilla a la vista)
const edRelojSet=(g,base,D)=>base.filter(x=>edSp(x)||!D.includes(x.p)).concat(D.map(p=>({t:'given',p,cell:g.pos[p]})));
const edRelojBase=g=>g.clues.filter(x=>!x.lie).map(strip);
// tras cada muerte (la última no: con ella el asesino escapa), ¿siguen dando una sola solución?
function edRelojSteps(c,g){const R=edM(c).reloj;if(!R)return[];g=g||edGame(c);const base=edRelojBase(g),kd=R.kd||[];
  return R.kill.map((p,k)=>{if(k===R.kill.length-1)return null;try{return unique(g,edRelojSet(g,base,R.kill.slice(0,k+1).filter(q=>!kd.includes(q))),40000)}catch(e){return false}})}
// orden automático, como setupReloj pero partiendo del orden actual; si nadie puede morir sin romper el caso, el primero deja escritas sus declaraciones
function edRelojAuto(c){const R=edM(c).reloj;if(!R)return 0;edRelojTidy(c);const g=edGame(c),base=edRelojBase(g),ord=[],kd=[];let pool=R.kill.slice();
  while(pool.length){if(pool.length===1){ord.push(pool[0]);break}const D=ord.filter(p=>!kd.includes(p));let ok=-1;
    for(let j=0;j<pool.length;j++){try{if(unique(g,edRelojSet(g,base,D.concat([pool[j]])),40000)){ok=j;break}}catch(e){}}
    if(ok<0){ok=0;kd.push(pool[0])}ord.push(pool[ok]);pool.splice(ok,1)}
  R.kill=ord;R.kd=kd;return kd.length}
// parejas de inocentes que estaban en la misma sala (las coartadas posibles)
function edAlibiPairs(c){const L=[],m=edMurd(c);for(let p=1;p<c.N;p++)for(let q=p+1;q<c.N;q++)if(p!==m&&q!==m&&c.pos[p]>=0&&c.pos[q]>=0&&c.room[c.pos[p]]===c.room[c.pos[q]])L.push([p,q]);return L}
function edE6Issues(c,L,nm2){const M=edM(c),N=c.N,H=edHab(c),err=t=>L.push(['err',t]),al=c.clues.filter(x=>x.alibi);
  if(M.alibi){if(!al.length)err(_t('mc172'));if(al.length>ED_ALMAX)err(`${_t('mc173',ED_ALMAX)}`)}
  else if(al.length)err(_t('mc174'));
  al.forEach(x=>{if(x.t!=='same'||x.neg||!(x.p>=1&&x.p<N)||!(x.q>=1&&x.q<N)||x.p===x.q)err(_t('mc175'));else if(x.lie)err(_t('mc176'))});
  const Hh=M.hora;
  if(Hh){const at=Hh.at||[],rad=edRadj(c);if(!at.some((x,p)=>p>0&&x>=0))err(_t('mc177'));
    at.forEach((j,p)=>{if(!(p>0&&j>=0))return;const who=nm2(p);
      if(!c.mask[j])err(`${_t('mc178',who)}`);
      else if(c.obj[j]&&!canStand(c.obj[j]))err(`${_t('mc179',who,OB[c.obj[j]][1])}`);
      else if(at.some((y,q)=>q>0&&q<p&&y===j))err(`${_t('mc180',nm2(at.findIndex((y,q)=>q>0&&y===j)),who)}`);
      else if(c.pos[p]<0)err(`${_t('mc181',cap(who))}`);
      else{const R0=c.room[c.pos[p]],R1=c.room[j];if(R1!==R0&&!(rad[R0]||[]).includes(R1))err(`${_t('mc182',who,edRmTxt(c,R1),H,H)}`)}})}
  else if(c.clues.some(x=>x.t==='was'))err(_t('mc183'));
  const Rl=M.reloj;if(Rl&&edMurd(c)>0){const inn=edInn(c);if(Rl.kill.length!==inn.length||inn.some(p=>!Rl.kill.includes(p)))err(_t('mc184'))}}

/* ---- el plano a las 22:00 ---- */
function edHoraBoardHTML(c){const H=edM(c).hora,at=range(c.N).map(p=>p&&H?H.at[p]:-1);if(!(edWho2>=1&&edWho2<c.N))edWho2=1;
  return edBoardHTML(c,at,new Set(edHoraCells(c,edWho2)),'#2a7fd4',{h22:true,ghost:c.pos[edWho2]})}
function edHoraApply(i,first){if(!first)return false;const c=ED,H=edM(c).hora,p=edWho2,P=edPeople(c);if(!H||!(p>=1&&p<c.N))return false;
  if(H.at[p]===i){H.at[p]=-1;return true}
  if(!c.mask[i]){say(_t('mc65'),true);return false}
  if(c.pos[p]<0){say(`${_t('mc186',P[p].low)}`,true);return false}
  if(!edHoraCells(c,p).includes(i)){const q=H.at.findIndex((x,k)=>k>0&&x===i);say(q>0?`${_t('mc187',P[q].low)}`:c.obj[i]&&!canStand(c.obj[i])?`${_t('mc188',OB[c.obj[i]][1])}`:`${_t('mc189',P[p].low,edRmTxt(c,c.room[c.pos[p]]),edHab(c))}`,true);return false}
  H.at[p]=i;const nx=range(c.N-2).map(k=>1+(p+k)%(c.N-1)).find(q=>H.at[q]<0&&c.pos[q]>=0);if(nx)edWho2=nx;return true}
function edHoraPanel(p){const c=ED,H=edM(c).hora,P=edPeople(c),N=c.N,hab=edHab(c);G=edGame(c);if(!(edWho2>=1&&edWho2<N))edWho2=1;const n=H.at.filter((x,q)=>q>0&&x>=0).length;
  p.innerHTML=`<p class="tipb">${_t('mc190')} <b>${_t('mc191')}</b>${_t('mc192',hab)}</p>
  <div class="edchips ppl" id="edW2">${range(N).slice(1).map(q=>`<button class="edchip${q===edWho2?' on':''}" data-w2="${q}"><span class="mi">${avatarSVG(P[q])}</span><b>${esc(P[q].tag)}</b><small>${H.at[q]>=0?cellTxt(H.at[q]):'—'}</small></button>`).join('')}</div>
  ${c.pos[edWho2]<0?`<p class="note">${_t('mc193',esc(P[edWho2].low))}</p>`:''}
  <div class="tools"><button class="btn" id="edHrR">${_t('mc194')}</button><button class="btn" id="edHrC" ${n?'':'disabled'}>${_t('mc195')}</button></div>
  <p class="note">${_t('mc196',hab,n?`${_t('mc197',n,n>1?'s':'',n>1?'s':'',esc(P[H.at.findIndex((x,q)=>q>0&&x>=0)].low))}`:_t('mc198'))}</p>`;
  $('#edW2').onclick=e=>{const b=e.target.closest('[data-w2]');if(!b)return;edWho2=+b.dataset.w2;edDrawBoard();edHoraPanel(p)};
  $('#edHrR').onclick=()=>{const k=edHoraRand(c,3);if(!k)say(_t('mc199'),true);edDrawBoard();edHoraPanel(p);edRecheck(true)};
  $('#edHrC').onclick=()=>{H.at=H.at.map(()=>-1);edDrawBoard();edHoraPanel(p);edRecheck(true)}}

/* ---- secciones de la pestaña Mecánicas ---- */
function edMecE6HTML(c){const M=edM(c),N=c.N,H=edHab(c),P=edPeople(c),m=edMurd(c),tg=(k,on,l,d)=>`<button class="tg${on?' on':''}" data-mk="${k}" aria-pressed="${on}"><b>${l}</b><span>${d}</span></button>`;
  const chk=edChk,g=edGame(c);G=g;
  // coartadas
  let h=`<div class="menu edmec">${tg('alibi',!!M.alibi,_t('mc200'),`${_t('mc201',H)}`)}</div>`;
  if(M.alibi){const al=c.clues.map((x,ci)=>({x,ci})).filter(({x})=>x.alibi);
    h+=al.map(({x,ci})=>{const ok=holds(g,x,g.pos);return`<div class="edcard edal ${ok?'ok':'err'}"><div class="edalh"><span class="mi">${avatarSVG(P[x.p])}</span><span class="mi">${avatarSVG(P[x.q])}</span><b>${esc(P[x.p].tag)}${_t('ed.and')}${esc(P[x.q].tag)}</b><button class="edx" data-ax="${ci}" aria-label="${_t('mc202')}">✕</button></div>
      <p>${ok?`${_t('mc203',esc(edRmTxt(c,c.room[c.pos[x.p]])))}`:`${_t('mc204',H)}`}</p></div>`}).join('')||'<p class="note">'+_t('mc205')+'</p>';
    h+=`${al.length<ED_ALMAX?'<div class="tools"><button class="btn pri" id="emAa">'+_t('mc206')+'</button></div>':''}<p class="note">${_t('mc207',H)}</p>`}
  // una hora antes
  h+=`<div class="menu edmec">${tg('hora',!!M.hora,_t('mc208'),`${_t('mc209',H)}`)}</div>`;
  if(M.hora){const at=M.hora.at;
    h+=`<div class="edcard edhr">${range(N).slice(1).map(q=>`<p class="edhrp"><span class="mi">${avatarSVG(P[q])}</span><span><b>${esc(P[q].tag)}</b> · ${at[q]>=0&&c.room[at[q]]>=0?`${_t('mc210',esc(edRmTxt(c,c.room[at[q]])),cellTxt(at[q]))}`:'<i>'+_t('mc211')+'</i>'}</span></p>`).join('')}</div>
      <div class="tools"><button class="btn pri" id="emHp">${_t('mc212')}</button></div>
      <p class="note">${_t('mc213')}</p>`}
  // contrarreloj
  h+=`<div class="menu edmec">${tg('reloj',!!M.reloj,_t('mc214'),_t('mc215'))}</div>`;
  if(M.reloj){const R=M.reloj,ks=[60,90,120,150,180,210,240,300,360];if(!ks.includes(R.kiv))ks.push(R.kiv);ks.sort((a,b)=>a-b);
    h+=`<div class="edrow"><span>${_t('mc216')}</span><select id="emKiv" class="edin sm">${ks.map(s=>`<option value="${s}"${s===R.kiv?' selected':''}>${clock(s)}${s===edKivDef(N)?' '+_t('mc217')+'':''}</option>`).join('')}</select></div>`;
    if(m<0)h+='<p class="note">'+_t('mc218')+'</p>';
    else{const st=chk&&(chk.state==='ok'||chk.state==='reloj')?chk.steps||[]:null;
      h+=`<h3 class="sec">${_t('mc219')}</h3><div class="edkills">${R.kill.map((q,k)=>{const last=k===R.kill.length-1,s=st?st[k]:undefined,kd=(R.kd||[]).includes(q);
        const msg=last?_t('mc220'):s===true?_t('mc221'):s===false?_t('mc222'):_t('mc223');
        return`<div class="edkill${s===false?' bad':s===true?' good':''}"><b class="n">${k+1}</b><span class="mi">${avatarSVG(P[q])}</span><div class="edkt"><b>${esc(P[q].name)}</b><small>${msg}</small>
          ${last?'':`<button class="edkd${kd?' on':''}" data-kd="${q}" aria-pressed="${kd}">${_t('mc224',kd?'☑':'☐')}</button>`}</div>
          <span class="edkb"><button class="edx" data-ku="${k}" aria-label="${_t('mc225')}" ${k?'':'disabled'}>↑</button><button class="edx" data-kn="${k}" aria-label="${_t('mc226')}" ${last?'disabled':''}>↓</button></span></div>`}).join('')}</div>
        <div class="tools"><button class="btn" id="emKa">${_t('mc227')}</button></div>
        <p class="note">${_t('mc228')}</p>`}}
  return h}
// activa o desactiva una mecánica de esta entrega; devuelve true si era suya
function edE6Toggle(k,c,p){const M=c.mech,N=c.N,re=()=>{edMechTidy(c);edRecheck(true);edMec(p)};
  if(k==='alibi'){if(M.alibi){const n=c.clues.filter(x=>x.alibi).length,go=()=>{delete M.alibi;c.clues=c.clues.filter(x=>!x.alibi);c.reserve=c.reserve.filter(x=>!x.alibi);re()};
      if(n)confirmBox(_t('mc229'),`${_t('mc230',n)}`,_t('mc49'),_t('mc50'),go);else go();return true}
    M.alibi=1;const pr=edAlibiPairs(c);if(pr.length){const[a,b]=pick(pr);c.clues.push({t:'same',p:a,q:b,neg:false,alibi:1,m:1})}re();
    if(!pr.length)say(`${_t('mc235',edHab(c))}`,true);return true}
  if(k==='hora'){if(M.hora){const n=M.hora.at.filter((x,q)=>q>0&&x>=0).length,go=()=>{delete M.hora;edHour=0;re()};
      if(n)confirmBox(_t('mc236'),`${_t('mc237',n)}`,_t('mc49'),_t('mc50'),go);else go();return true}
    M.hora={at:Array(N).fill(-1)};const n=edHoraRand(c,3);re();if(n)say(`${_t('mc242',n,n>1?'s':'')}`);return true}
  if(k==='reloj'){if(M.reloj){delete M.reloj;re();return true}
    M.reloj={kill:edInn(c),kd:[],kiv:edKivDef(N)};if(edMurd(c)>0&&edChk&&edChk.state==='ok'){edRelojAuto(c)}re();return true}
  return false}
function edMecE6Bind(p,c){const M=edM(c),re=()=>{edRecheck(true);edMec(p)};
  p.querySelectorAll('[data-ax]').forEach(b=>b.onclick=()=>{c.clues.splice(+b.dataset.ax,1);re()});
  const aa=$('#emAa');if(aa)aa.onclick=()=>edAlibiSheet(p);
  const hp=$('#emHp');if(hp)hp.onclick=()=>{edTab='plano';edHour=1;const f=range(c.N).slice(1).find(q=>c.pos[q]>=0);if(f)edWho2=f;edScreen();scrollTo(0,0)};
  const R=M.reloj;if(!R)return;
  const kv=$('#emKiv');if(kv)kv.onchange=()=>{R.kiv=+kv.value;edSave()};
  p.querySelectorAll('[data-ku],[data-kn]').forEach(b=>b.onclick=()=>{const k=+(b.dataset.ku??b.dataset.kn),j=b.dataset.ku!=null?k-1:k+1;if(j<0||j>=R.kill.length)return;[R.kill[k],R.kill[j]]=[R.kill[j],R.kill[k]];re()});
  p.querySelectorAll('[data-kd]').forEach(b=>b.onclick=()=>{const q=+b.dataset.kd;R.kd=R.kd||[];if(R.kd.includes(q))R.kd=R.kd.filter(x=>x!==q);else R.kd.push(q);re()});
  const ka=$('#emKa');if(ka)ka.onclick=()=>{if(!edChk||(edChk.state!=='ok'&&edChk.state!=='reloj')){say(_t('mc243'),true);return}ka.disabled=true;ka.textContent=_t('mc244');
    setTimeout(()=>{const n=edRelojAuto(c);re();say(n?`${_t('mc245',n)}`:_t('mc247'))},30)}}
function edAlibiSheet(p){const c=ED,P=edPeople(c),have=new Set(c.clues.filter(x=>x.alibi).map(x=>Math.min(x.p,x.q)+'-'+Math.max(x.p,x.q)));sheetStack=[];
  const L=edAlibiPairs(c).filter(([a,b])=>!have.has(a+'-'+b));
  sheet(_t('mc248'),`<p>${_t('mc249',edHab(c))}</p>
    <div class="hm edadd">${L.length?L.map(([a,b])=>`<button data-al="${a}-${b}"><span class="mi">${avatarSVG(P[a])}</span><b>${esc(P[a].tag)}${_t('ed.and')}${esc(P[b].tag)}</b><small>${esc(c.rooms[c.room[c.pos[a]]]?rmIn(c.rooms[c.room[c.pos[a]]]):'?')}</small></button>`).join(''):`<p class="note">${_t('mc250',edHab(c))}</p>`}</div>
    <div class="tools"><button class="btn" data-close>${_t('mc50')}</button></div>`);
  $('#mbox').querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{const[a,q]=b.dataset.al.split('-').map(Number);c.clues.push({t:'same',p:a,q,neg:false,alibi:1,m:1});closeSheet();edRecheck(true);edMec(p);say(`${_t('mc252',P[a].low,P[q].low)}`)})}
