/* ---------- tutorial guiado ----------
   Un caso de práctica fijo (no usa el generador: no cambia ningún código ni el caso del día) que se juega como un caso del creador
   (edGame) con G.tut=true. Un recuadro va explicando cada paso y espera a que el jugador lo haga.
   TODOS los textos del tutorial están en TUT_TXT, juntos, para traducirlos. Las declaraciones las redacta el juego (txt), así que
   salen en el idioma del juego sin tocar nada aquí. */
const TUT_TXT=i18nPack('tut',{es:{ // de momento solo en español (entrega 2 de los idiomas)
  // el caso
  title:'Caso de práctica',
  place:'la casa de campo',
  story:'Este es un caso de práctica para aprender a jugar. Han encontrado muerto al señor Ferrer en la cocina de su casa de campo. Esa noche estaban en la casa Adela, Bruno, Celia y Duarte. Sitúa a cada uno en el plano a partir de sus declaraciones y descubre quién lo mató.',
  victim:'el señor Ferrer',
  people:[['Adela','ama de llaves'],['Bruno','chófer'],['Celia','sobrina'],['Duarte','notario']],
  rooms:[['el','salón','Salón'],['la','cocina','Cocina'],['la','biblioteca','Biblioteca']],
  badge:'Tutorial',
  // el recuadro de ayuda
  step:(k,n)=>`Tutorial · paso ${k} de ${n}`,
  next:'Siguiente ›',
  quit:'Salir',
  hide:'Ocultar',
  show:'Ver el paso',
  // cada paso: lo que se dice y, si hace falta, el aviso cuando algo no va bien
  steps:{
    hola:'Bienvenido al caso de práctica. Te guiaré paso a paso: aprenderás las reglas y todas las ayudas del plano. Aquí no hay reloj y no cuenta para tus estadísticas. Puedes salir cuando quieras.',
    plano:'Este es el plano de la casa: columnas de la <b>A</b> a la <b>E</b> y filas del <b>1</b> al <b>5</b>. Cada casilla se nombra por su columna y su fila: <b>A4</b> es la columna A, fila 4. Las paredes gruesas separan las habitaciones: el salón, la cocina y la biblioteca.',
    regla:'La regla de oro: <b>en cada fila y en cada columna hay exactamente una persona</b>, contando a la víctima. Y <b>el asesino es la única persona que estaba en la misma habitación que la víctima</b>.',
    muebles:'Algunos muebles se pueden pisar (sillas, sillones, alfombras, camas…) y los demás bloquean la casilla: ahí no pudo estar nadie. Abre «Muebles: cuáles se pueden pisar», debajo del plano, para ver los de este caso.',
    empezar:'Al abrir un caso, el reloj está parado y las declaraciones están ocultas: puedes leer la historia y estudiar el plano con calma. Cuando estés listo, pulsa «Empezar la investigación».',
    decl:'Debajo del plano están las personas y lo que declararon. Lo que dicen es verdad (salvo en los casos con mentiroso). La ficha de la víctima dice dónde apareció el cadáver: en <b>E2</b>, y ya está en el plano. Si alguien no tiene declaraciones, se averigua por descarte.',
    rcV:'En la fila 2 y en la columna E ya está la víctima, así que nadie más pudo estar ahí. Toca el cadáver (E2) y elige <b>«Descartar su fila y columna»</b>.',
    xs:'Cada <b>X</b> marca una casilla donde no hubo nadie. Además, se ha tachado el hecho del cadáver, porque ya lo has usado.',
    adela:'Adela dice que estaba en un sillón, y en la casa solo hay uno: el de <b>A4</b>. Toca la casilla A4, elige <b>«Colocar»</b> y después a Adela.',
    adelaMal:'Adela no está en el sillón. Tócala en el plano y quítala, o ponla en A4.',
    tachar:'Ya has usado lo que dijo Adela. <b>Toca su declaración</b> para tacharla: así llevas la cuenta de lo que te falta. Si la vuelves a tocar, se destacha.',
    rcA:'Ahora toca el peón de Adela y elige <b>«Descartar su fila y columna»</b>: pone las X de su fila y su columna y tacha sus declaraciones de una vez.',
    pista:'Si te atascas, pide ayuda: pulsa <b>«Pista»</b>. «Nueva declaración» hace que alguien recuerde algo más (siempre es verdad) y «Deducción del detective» señala a alguien mal colocado o una casilla vacía. En los casos normales, cada pista suma un minuto en el ranking.',
    asesino:'Mira la cocina, donde está el cadáver: el asesino tuvo que estar allí, a solas con la víctima. Los fogones y la nevera bloquean y E2 es de la víctima, así que solo queda la silla de <b>D1</b>. Adela estaba en el salón, Bruno también y Celia en la biblioteca: <b>solo pudo ser Duarte</b>. Colócalo en D1.',
    asesinoMal:'En D1 solo pudo estar Duarte: Adela y Bruno estaban en el salón y Celia en la biblioteca.',
    notas:'Celia estaba en la biblioteca. La fila 4 es de Adela y las columnas D y E ya están ocupadas, así que solo le quedan <b>C3</b> y <b>C5</b>. Cuando dudes, apunta notas: toca C3, elige <b>«Añadir nota»</b>, marca a Celia y pulsa «Listo». Haz lo mismo en C5.',
    x:'Bruno estaba en el salón y más al norte que Celia. Si Celia hubiera estado en C3 (fila 3), Bruno tendría que estar en la fila 1 o en la 2, y las dos están ocupadas. Así que en C3 no hubo nadie: tócala y elige <b>«Marcar como vacía»</b>.',
    celia:'Entonces Celia estaba en <b>C5</b>. Colócala ahí: la nota desaparece sola.',
    celiaMal:'Celia no puede estar ahí: solo le queda C5.',
    bruno:'Solo falta Bruno: en el salón, más al norte que Celia y en la única fila y la única columna que quedan libres. Colócalo tú.',
    brunoMal:'Ahí no: Bruno estaba en el salón, en una fila y una columna libres, y más al norte que Celia.',
    ocultar:'<b>«Ocultar marcas»</b> (encima del plano) enseña el mapa limpio, solo con los peones. Púlsalo y vuelve a pulsarlo para recuperar las X y las notas.',
    botones:'<b>«Deshacer»</b> revierte el último cambio y <b>«Limpiar»</b> vacía el plano (también se puede deshacer). En los planos grandes, <b>pellizca con dos dedos</b> para ampliar y arrastra para moverte. Las reglas completas están siempre en «Reglas», junto a las declaraciones.',
    comprobar:'Con todos colocados, pulsa <b>«Comprobar»</b>. Te dice cuántas piezas están mal, sin decir cuáles; si todo está bien, pasas a la acusación.',
    acusar:'Señala al asesino: la persona que estaba a solas con la víctima en la cocina. Si cerraste la ventana, pulsa «Comprobar» otra vez.'},
  // al terminar
  winTitle:'¡Caso resuelto!',
  win:(m,v)=>`<b>${m}</b> estaba a solas con ${v} en la cocina. Ya sabes jugar.`,
  more:'Algunas cosas más que conviene saber:',
  tips:['<b>Caso sin terminar:</b> si sales de un caso, se guarda y puedes continuarlo desde la portada.',
    '<b>Modo relajado:</b> en «Nuevo caso» puedes jugar sin cronómetro.',
    '<b>Código de expediente:</b> cada caso tiene uno (por ejemplo HOM-ME-1947-00014). Tócalo para copiarlo y compartirlo; con «Introducir código» se abre el mismo caso.',
    '<b>Cuaderno de detective:</b> guarda todos tus casos con su código. La estrella los marca como favoritos.',
    '<b>Caso del día:</b> el mismo para todos, con ranking.',
    '<b>Mecánicas especiales</b> (arma, mentiroso, testigo, pistas físicas…): se explican al empezar cada caso que las tenga.'],
  playEasy:'Jugar un caso fácil',
  home:'Volver al inicio',
  // portada, «Nuevo caso» y «Reglas»
  homeBtn:'¿Primera vez? Aprende a jugar ›',
  homeSub:'Tutorial guiado con un caso de práctica, en unos minutos',
  menuBtn:'Tutorial guiado ›',
  menuSub:'Aprende a jugar paso a paso con un caso de práctica',
  menuSec:'Aprender',
  rulesBtn:'▶ Jugar el tutorial guiado'}});

const TUT_K='murdoku-tutorial';
// el caso: 5×5, salón (0), cocina (1) y biblioteca (2). Solución: víctima E2, Adela A4, Bruno B3, Celia C5 y Duarte (el asesino) D1
function tutCase(){const T=TUT_TXT,o=Array(25).fill(null);
  Object.assign(o,{0:'piano',2:'estanteria',3:'silla',4:'fogon',6:'radio',8:'nevera',11:'alfombra',15:'sillon',17:'globo',19:'estanteria',20:'planta',23:'mesa'});
  const av=[{st:'short',skin:'#f5d3b8',hair:'#d8d4d0',shirt:'#2b2028'},{st:'bun',skin:'#e0a983',hair:'#55505c',shirt:'#e7a3ae'},{st:'beard',skin:'#c68a62',hair:'#2b2028',shirt:'#6a8fc7'},{st:'long',skin:'#f1c7a5',hair:'#c98f3b',shirt:'#9fc58a'},{st:'curly',skin:'#8d5a3b',hair:'#2b2028',shirt:'#f6d98b'}];
  return{id:'tutorial',v:1,title:T.title,story:T.story,place:T.place,N:5,out:false,bg:null,dress:'',mask:Array(25).fill(1),
    room:[0,0,0,1,1, 0,0,0,1,1, 0,0,2,2,2, 0,0,2,2,2, 0,0,2,2,2],
    rooms:[{th:'salon',n:T.rooms[0].slice()},{th:'cocina',n:T.rooms[1].slice()},{th:'biblioteca',n:T.rooms[2].slice()}],
    obj:o,vic:{name:T.victim,g:'m',av:av[0]},ppl:T.people.map(([n,j],k)=>({name:n,g:k%2?'m':'f',job:j,av:av[k+1]})),
    pos:[9,15,11,22,3],
    clues:[{t:'given',p:0,cell:9},{t:'on',p:1,o:'sillon',neg:false},{t:'room',p:2,R:0,neg:false},{t:'north',p:2,q:3,neg:false},{t:'room',p:3,R:2,neg:false}],
    reserve:[{t:'room',p:4,R:2,neg:true}],seed:1}}

// los pasos: hl = qué se resalta, cells = casillas que se resaltan, done = ya está hecho (pasa solo), bad = aviso si algo no cuadra
const TUT_STEPS=[
  {k:'hola'},
  {k:'plano',hl:['#board']},
  {k:'regla',hl:['#board']},
  {k:'muebles',hl:['.rules.leg>summary'],done:()=>{const d=$('.rules.leg');return!!(d&&d.open)}},
  {k:'empezar',hl:['#bPlay'],done:()=>!S.paused},
  {k:'decl',hl:['#people .pc[data-p="0"]']},
  {k:'rcV',cells:[9],done:()=>[5,7,14,24].every(i=>S.marks.has(i))},
  {k:'xs',cells:[5,7,14,24]},
  {k:'adela',hl:['#people .pc[data-p="1"]'],cells:[15],done:()=>S.place[1]===15,bad:()=>S.place[1]>=0&&S.place[1]!==15?'adelaMal':''},
  {k:'tachar',hl:['#people li[data-ci="1"]'],done:()=>S.struck.has(G.clues[1])},
  {k:'rcA',cells:[15],done:()=>[10,16,18].every(i=>S.marks.has(i)||S.place.includes(i))},
  {k:'pista',hl:['#bHint'],done:()=>S.hints+S.dd>0},
  {k:'asesino',cells:[3],done:()=>S.place[4]===3,bad:()=>{const w=S.place.indexOf(3);return w>0&&w!==4?'asesinoMal':''}},
  {k:'notas',cells:[12,22],done:()=>S.place[3]===22||[12,22].every(i=>(S.notes.get(i)||[]).includes(3))},
  {k:'x',cells:[12],done:()=>S.place[3]===22||S.marks.has(12)},
  {k:'celia',cells:[22],done:()=>S.place[3]===22,bad:()=>S.place[3]>=0&&S.place[3]!==22?'celiaMal':''},
  {k:'bruno',done:()=>S.place[2]===11,bad:()=>S.place[2]>=0&&S.place[2]!==11?'brunoMal':''},
  {k:'ocultar',hl:['#bClean'],done:()=>TUT.saw&&!S.clean},
  {k:'botones',hl:['#bUndo','#bReset']},
  {k:'comprobar',hl:['#bCheck'],done:()=>!!$('#modal.open #mbox .acc')||S.done},
  {k:'acusar',hl:['#bCheck']}];
let TUT=null; // {i: paso actual, saw: ha visto el plano sin marcas, min: recuadro plegado}

function tutStart(){closeSheet();tutEnd();
  const c=tutCase(),g=edGame(c);g.tut=true;g.test=false;g.opts={relax:true};g.theme=window.MTHEME;g.forceTheme=null;g.code='';
  G=g;S={place:Array(G.N).fill(-1),marks:new Set(),notes:new Map(),struck:new Set(),hist:[],cell:-1,hints:0,dd:0,wrong:0,t0:Date.now(),done:false,flag:-1,dead:[],paused:true};
  S.place[0]=G.pos[0];layout();clearInterval(window.__mt);window.__mt=setInterval(tick,1000);scrollTo(0,0);
  const d=document.createElement('div');d.id='tut';d.className='tut';d.setAttribute('role','status');d.setAttribute('aria-live','polite');document.body.append(d);
  d.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const a=b.dataset.t;
    if(a==='next')tutGo(TUT.i+1);else if(a==='quit')tutQuit();else if(a==='min'){TUT.min=!TUT.min;tutShow()}};
  TUT={i:-1,saw:false,min:false,timer:setInterval(tutTick,250)};tutGo(0)}
function tutGo(i){if(!TUT)return;TUT.i=i;TUT.min=false;const st=TUT_STEPS[i];if(!st)return;
  if(st.done&&st.done()){tutGo(i+1);return}
  tutShow();setTimeout(()=>tutScroll(st),60)}
function tutShow(){const d=$('#tut');if(!d||!TUT)return;const st=TUT_STEPS[TUT.i],T=TUT_TXT,b=st.bad?st.bad():'';
  d.classList.toggle('min',TUT.min);
  d.innerHTML=`<div class="tuth"><small>${T.step(TUT.i+1,TUT_STEPS.length)}</small><button class="btn sm" data-t="min">${TUT.min?T.show:T.hide}</button><button class="btn sm" data-t="quit">${T.quit}</button></div>`+
    (TUT.min?'':`<p>${T.steps[st.k]}</p>${b?`<p class="tutw">${T.steps[b]}</p>`:''}${st.done?'':`<div class="tutb"><button class="btn pri sm" data-t="next">${T.next}</button></div>`}`);
  TUT.bad=b;
  // resaltado: una regla de estilo que sobrevive a los redibujos del plano
  let css=$('#tutcss');if(!css){css=document.createElement('style');css.id='tutcss';document.head.append(css)}
  css.textContent=(st.hl||[]).map(s=>s+'{outline:3px solid #f0a500!important;outline-offset:3px;border-radius:8px;animation:tutp 1.1s ease-in-out infinite alternate}').join('')+
    (st.cells||[]).map(i=>`#board rect[data-i="${i}"]{fill:rgba(255,190,0,.38)!important;stroke:#f0a500;stroke-width:5;animation:tutc 1.1s ease-in-out infinite alternate}`).join('');
  tutPlace()}
// el recuadro va abajo; con el menú de una casilla abierto, arriba; con una ventana abierta, se esconde
function tutPlace(){const d=$('#tut');if(!d)return;const pop=$('#pop.open'),mod=$('#modal.open');
  d.classList.toggle('top',!!pop);d.hidden=!!mod;document.body.style.paddingBottom=!pop&&!mod?d.offsetHeight+16+'px':''}
function tutScroll(st){const el=st.cells?document.querySelector(`#board rect[data-i="${st.cells[0]}"]`):st.hl?document.querySelector(st.hl[0]):null;if(!el)return;
  const r=el.getBoundingClientRect(),d=$('#tut'),av=innerHeight-(d&&!d.hidden?d.offsetHeight+16:0);
  if(r.top>=8&&r.bottom<=av-8)return;scrollTo({top:Math.max(0,scrollY+r.top-Math.max(8,(av-r.height)*.4)),behavior:'smooth'})}
function tutTick(){if(!TUT)return;if(!G||!G.tut||!S){tutEnd();return}
  const st=TUT_STEPS[TUT.i];if(S.clean)TUT.saw=true;
  if(st&&st.done&&st.done()){tutGo(TUT.i+1);return}
  if(st&&st.bad&&st.bad()!==TUT.bad)tutShow();else tutPlace()}
function tutEnd(){if(TUT)clearInterval(TUT.timer);TUT=null;const d=$('#tut');if(d)d.remove();const c=$('#tutcss');if(c)c.remove();document.body.style.paddingBottom=''}
function tutQuit(){tutEnd();clearInterval(window.__mt);S=null;G=null;start();scrollTo(0,0)}
function tutWin(p){tutEnd();store.set(TUT_K,1);const T=TUT_TXT;
  $('#mbox').innerHTML=`<h2>${T.winTitle}</h2><div style="width:130px;margin:12px auto">${polaroid(G.people[p],1)}</div><p>${T.win(esc(G.people[p].name),esc(G.victim))}</p>
  <p>${T.more}</p><ul class="tutl">${T.tips.map(t=>`<li>${t}</li>`).join('')}</ul>
  <div class="tools"><button class="btn pri" id="mAgain">${T.playEasy}</button><button class="btn" id="mMenu">${T.home}</button></div>`;
  $('#modal').classList.add('open');$('#mbox').scrollTop=0;
  $('#mAgain').onclick=()=>{$('#modal').classList.remove('open');clearInterval(window.__mt);guardNew(()=>newGame('facil',undefined,{relax:mods().relax}))};
  $('#mMenu').onclick=()=>{$('#modal').classList.remove('open');clearInterval(window.__mt);S=null;G=null;start();scrollTo(0,0)}}
