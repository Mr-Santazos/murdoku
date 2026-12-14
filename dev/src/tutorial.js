/* ---------- tutorial guiado ----------
   Un caso de práctica fijo (no usa el generador: no cambia ningún código ni el caso del día) que se juega como un caso del creador
   (edGame) con G.tut=true. Un recuadro va explicando cada paso y espera a que el jugador lo haga.
   TODOS los textos del tutorial están en TUT_TXT, juntos, para traducirlos. Las declaraciones las redacta el juego (txt), así que
   salen en el idioma del juego sin tocar nada aquí. */
const TUT_TXT=i18nPack('tut',{es:{ // las declaraciones del caso las redacta el generador (entrega 3 de los idiomas)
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
  rulesBtn:'▶ Jugar el tutorial guiado'},
en:{
  title:'Practice case',
  place:'the country house',
  story:'This is a practice case to learn how to play. Mr Ferrer has been found dead in the kitchen of his country house. That night Adela, Bruno, Celia and Duarte were in the house. Place each of them on the plan from their statements and find out who killed him.',
  victim:'Mr Ferrer',
  people:[['Adela','housekeeper'],['Bruno','chauffeur'],['Celia','niece'],['Duarte','notary']],
  rooms:[['the','living room','Living room'],['the','kitchen','Kitchen'],['the','library','Library']],
  badge:'Tutorial',
  step:(k,n)=>`Tutorial · step ${k} of ${n}`,
  next:'Next ›',
  quit:'Exit',
  hide:'Hide',
  show:'Show the step',
  steps:{
    hola:'Welcome to the practice case. I’ll guide you step by step: you’ll learn the rules and all the tools on the plan. There’s no clock here and it doesn’t count towards your statistics. You can leave whenever you like.',
    plano:'This is the plan of the house: columns <b>A</b> to <b>E</b> and rows <b>1</b> to <b>5</b>. Each square is named by its column and row: <b>A4</b> is column A, row 4. The thick walls separate the rooms: the living room, the kitchen and the library.',
    regla:'The golden rule: <b>each row and each column holds exactly one person</b>, counting the victim. And <b>the murderer is the only person who was in the same room as the victim</b>.',
    muebles:'You can stand on some furniture (chairs, armchairs, rugs, beds…) and the rest blocks the square: nobody could have been there. Open “Furniture: which you can stand on”, below the plan, to see the ones in this case.',
    empezar:'When you open a case, the clock is stopped and the statements are hidden: you can read the story and study the plan calmly. When you’re ready, press “Start the investigation”.',
    decl:'Below the plan are the people and what they said. What they say is true (except in cases with a liar). The victim’s card says where the body was found: on <b>E2</b>, and it’s already on the plan. If someone has no statements, you work them out by elimination.',
    rcV:'The victim is already in row 2 and column E, so nobody else could be there. Tap the body (E2) and choose <b>“Rule out their row and column”</b>.',
    xs:'Each <b>X</b> marks a square where nobody was. The fact about the body has also been crossed out, because you’ve already used it.',
    adela:'Adela says she was in an armchair, and there’s only one in the house: the one on <b>A4</b>. Tap square A4, choose <b>“Place”</b> and then Adela.',
    adelaMal:'Adela isn’t in the armchair. Tap her on the plan and remove her, or put her on A4.',
    tachar:'You’ve used what Adela said. <b>Tap her statement</b> to cross it out: that way you keep track of what’s left. Tap it again to uncross it.',
    rcA:'Now tap Adela’s piece and choose <b>“Rule out their row and column”</b>: it puts X’s on her row and column and crosses out her statements in one go.',
    pista:'If you get stuck, ask for help: press <b>“Hint”</b>. “New statement” makes someone remember something else (always true) and “Detective’s deduction” points out someone misplaced or an empty square. In normal cases, each hint adds a minute in the ranking.',
    asesino:'Look at the kitchen, where the body is: the murderer had to be there, alone with the victim. The stove and the fridge block, and E2 is the victim’s, so only the chair on <b>D1</b> is left. Adela was in the living room, so was Bruno, and Celia in the library: <b>it could only be Duarte</b>. Place him on D1.',
    asesinoMal:'Only Duarte could be on D1: Adela and Bruno were in the living room and Celia in the library.',
    notas:'Celia was in the library. Row 4 is Adela’s and columns D and E are already taken, so she only has <b>C3</b> and <b>C5</b> left. When in doubt, take notes: tap C3, choose <b>“Add note”</b>, tick Celia and press “Done”. Do the same on C5.',
    x:'Bruno was in the living room and further north than Celia. If Celia had been on C3 (row 3), Bruno would have to be in row 1 or 2, and both are taken. So nobody was on C3: tap it and choose <b>“Mark as empty”</b>.',
    celia:'So Celia was on <b>C5</b>. Place her there: the note disappears by itself.',
    celiaMal:'Celia can’t be there: only C5 is left for her.',
    bruno:'Only Bruno is left: in the living room, further north than Celia and in the only free row and column. Place him yourself.',
    brunoMal:'Not there: Bruno was in the living room, in a free row and column, and further north than Celia.',
    ocultar:'<b>“Hide marks”</b> (above the plan) shows the clean map, with just the pieces. Press it, then press it again to get the X’s and notes back.',
    botones:'<b>“Undo”</b> reverts the last change and <b>“Clear”</b> empties the plan (that can be undone too). On big plans, <b>pinch with two fingers</b> to zoom and drag to move around. The full rules are always in “Rules”, next to the statements.',
    comprobar:'With everyone placed, press <b>“Check”</b>. It tells you how many pieces are wrong, without saying which; if everything is right, you move on to the accusation.',
    acusar:'Point out the murderer: the person who was alone with the victim in the kitchen. If you closed the window, press “Check” again.'},
  winTitle:'Case solved!',
  win:(m,v)=>`<b>${m}</b> was alone with ${v} in the kitchen. Now you know how to play.`,
  more:'A few more things worth knowing:',
  tips:['<b>Unfinished case:</b> if you leave a case, it’s saved and you can continue it from the home screen.',
    '<b>Relaxed mode:</b> in “New case” you can play without a clock.',
    '<b>Case code:</b> every case has one (for example HOM-ME-1947-00014). Tap it to copy and share it; “Enter a code” opens the same case.',
    '<b>Detective’s notebook:</b> keeps all your cases with their code. The star marks them as favourites.',
    '<b>Daily case:</b> the same for everyone, with a ranking.',
    '<b>Special mechanics</b> (weapon, liar, witness, evidence…): explained when you start each case that has them.'],
  playEasy:'Play an easy case',
  home:'Back to home',
  homeBtn:'First time? Learn to play ›',
  homeSub:'Guided tutorial with a practice case, in a few minutes',
  menuBtn:'Guided tutorial ›',
  menuSub:'Learn to play step by step with a practice case',
  menuSec:'Learn',
  rulesBtn:'▶ Play the guided tutorial'},
pt:{
  title:'Caso de treino',
  place:'a casa de campo',
  story:'Este é um caso de treino para aprender a jogar. O senhor Ferrer foi encontrado morto na cozinha da sua casa de campo. Naquela noite estavam na casa Adela, Bruno, Celia e Duarte. Posicione cada um na planta a partir dos depoimentos e descubra quem o matou.',
  victim:'o senhor Ferrer',
  people:[['Adela','governanta'],['Bruno','motorista'],['Celia','sobrinha'],['Duarte','tabelião']],
  rooms:[['a','sala de estar','Sala de estar'],['a','cozinha','Cozinha'],['a','biblioteca','Biblioteca']],
  badge:'Tutorial',
  step:(k,n)=>`Tutorial · passo ${k} de ${n}`,
  next:'Próximo ›',
  quit:'Sair',
  hide:'Ocultar',
  show:'Ver o passo',
  steps:{
    hola:'Bem-vindo ao caso de treino. Vou te guiar passo a passo: você vai aprender as regras e todas as ajudas da planta. Aqui não há relógio e não conta para as suas estatísticas. Você pode sair quando quiser.',
    plano:'Esta é a planta da casa: colunas de <b>A</b> a <b>E</b> e linhas de <b>1</b> a <b>5</b>. Cada casa tem o nome da sua coluna e da sua linha: <b>A4</b> é a coluna A, linha 4. As paredes grossas separam os cômodos: a sala de estar, a cozinha e a biblioteca.',
    regla:'A regra de ouro: <b>em cada linha e em cada coluna há exatamente uma pessoa</b>, contando a vítima. E <b>o assassino é a única pessoa que estava no mesmo cômodo que a vítima</b>.',
    muebles:'Em alguns móveis dá para pisar (cadeiras, poltronas, tapetes, camas…) e os outros bloqueiam a casa: ali ninguém pôde estar. Abra “Móveis: em quais dá para pisar”, embaixo da planta, para ver os deste caso.',
    empezar:'Ao abrir um caso, o relógio está parado e os depoimentos estão ocultos: você pode ler a história e estudar a planta com calma. Quando estiver pronto, toque em “Começar a investigação”.',
    decl:'Embaixo da planta estão as pessoas e o que disseram. O que dizem é verdade (exceto nos casos com mentiroso). A ficha da vítima diz onde o corpo apareceu: em <b>E2</b>, e já está na planta. Se alguém não tem depoimentos, descobre-se por eliminação.',
    rcV:'Na linha 2 e na coluna E já está a vítima, então ninguém mais pôde estar ali. Toque no corpo (E2) e escolha <b>“Descartar sua linha e coluna”</b>.',
    xs:'Cada <b>X</b> marca uma casa onde não havia ninguém. Além disso, o fato do corpo foi riscado, porque você já o usou.',
    adela:'Adela diz que estava numa poltrona, e na casa só há uma: a de <b>A4</b>. Toque na casa A4, escolha <b>“Posicionar”</b> e depois Adela.',
    adelaMal:'Adela não está na poltrona. Toque nela na planta e tire-a, ou coloque-a em A4.',
    tachar:'Você já usou o que Adela disse. <b>Toque no depoimento dela</b> para riscá-lo: assim você controla o que falta. Se tocar de novo, ele volta.',
    rcA:'Agora toque na peça de Adela e escolha <b>“Descartar sua linha e coluna”</b>: põe os X da linha e da coluna dela e risca os depoimentos dela de uma vez.',
    pista:'Se travar, peça ajuda: toque em <b>“Dica”</b>. “Novo depoimento” faz alguém se lembrar de algo mais (sempre é verdade) e “Dedução do detetive” aponta alguém mal posicionado ou uma casa vazia. Nos casos normais, cada dica soma um minuto no ranking.',
    asesino:'Olhe a cozinha, onde está o corpo: o assassino tinha que estar ali, a sós com a vítima. O fogão e a geladeira bloqueiam e E2 é da vítima, então só sobra a cadeira de <b>D1</b>. Adela estava na sala de estar, Bruno também e Celia na biblioteca: <b>só pode ter sido Duarte</b>. Posicione-o em D1.',
    asesinoMal:'Em D1 só pode ter estado Duarte: Adela e Bruno estavam na sala de estar e Celia na biblioteca.',
    notas:'Celia estava na biblioteca. A linha 4 é de Adela e as colunas D e E já estão ocupadas, então só sobram <b>C3</b> e <b>C5</b>. Na dúvida, faça anotações: toque em C3, escolha <b>“Adicionar anotação”</b>, marque Celia e toque em “Pronto”. Faça o mesmo em C5.',
    x:'Bruno estava na sala de estar e mais ao norte que Celia. Se Celia estivesse em C3 (linha 3), Bruno teria que estar na linha 1 ou na 2, e as duas estão ocupadas. Então em C3 não havia ninguém: toque nela e escolha <b>“Marcar como vazia”</b>.',
    celia:'Então Celia estava em <b>C5</b>. Posicione-a ali: a anotação some sozinha.',
    celiaMal:'Celia não pode estar aí: só sobra C5 para ela.',
    bruno:'Só falta Bruno: na sala de estar, mais ao norte que Celia e na única linha e na única coluna que sobram livres. Posicione-o você.',
    brunoMal:'Aí não: Bruno estava na sala de estar, numa linha e numa coluna livres, e mais ao norte que Celia.',
    ocultar:'<b>“Ocultar marcas”</b> (acima da planta) mostra o mapa limpo, só com as peças. Toque nele e toque de novo para recuperar os X e as anotações.',
    botones:'<b>“Desfazer”</b> reverte a última mudança e <b>“Limpar”</b> esvazia a planta (também dá para desfazer). Nas plantas grandes, <b>faça pinça com dois dedos</b> para ampliar e arraste para se mover. As regras completas estão sempre em “Regras”, junto aos depoimentos.',
    comprobar:'Com todos posicionados, toque em <b>“Conferir”</b>. Ele diz quantas peças estão erradas, sem dizer quais; se tudo estiver certo, você passa para a acusação.',
    acusar:'Aponte o assassino: a pessoa que estava a sós com a vítima na cozinha. Se você fechou a janela, toque em “Conferir” de novo.'},
  winTitle:'Caso resolvido!',
  win:(m,v)=>`<b>${m}</b> estava a sós com ${v} na cozinha. Agora você já sabe jogar.`,
  more:'Mais algumas coisas que vale a pena saber:',
  tips:['<b>Caso não terminado:</b> se você sair de um caso, ele fica salvo e você pode continuá-lo pela tela inicial.',
    '<b>Modo relaxado:</b> em “Novo caso” você pode jogar sem cronômetro.',
    '<b>Código do dossiê:</b> cada caso tem um (por exemplo HOM-ME-1947-00014). Toque nele para copiá-lo e compartilhá-lo; com “Digitar código” abre-se o mesmo caso.',
    '<b>Caderno de detetive:</b> guarda todos os seus casos com o código. A estrela os marca como favoritos.',
    '<b>Caso do dia:</b> o mesmo para todos, com ranking.',
    '<b>Mecânicas especiais</b> (arma, mentiroso, testemunha, pistas físicas…): são explicadas ao começar cada caso que as tenha.'],
  playEasy:'Jogar um caso fácil',
  home:'Voltar ao início',
  homeBtn:'Primeira vez? Aprenda a jogar ›',
  homeSub:'Tutorial guiado com um caso de treino, em poucos minutos',
  menuBtn:'Tutorial guiado ›',
  menuSub:'Aprenda a jogar passo a passo com um caso de treino',
  menuSec:'Aprender',
  rulesBtn:'▶ Jogar o tutorial guiado'},
it:{
  title:'Caso di prova',
  place:'la casa di campagna',
  story:'Questo è un caso di prova per imparare a giocare. Il signor Ferrer è stato trovato morto nella cucina della sua casa di campagna. Quella notte in casa c’erano Adela, Bruno, Celia e Duarte. Colloca ciascuno sulla pianta in base alle dichiarazioni e scopri chi l’ha ucciso.',
  victim:'il signor Ferrer',
  people:[['Adela','governante'],['Bruno','autista'],['Celia','nipote'],['Duarte','notaio']],
  rooms:[['il','salotto','Salotto'],['la','cucina','Cucina'],['la','biblioteca','Biblioteca']],
  badge:'Tutorial',
  step:(k,n)=>`Tutorial · passo ${k} di ${n}`,
  next:'Avanti ›',
  quit:'Esci',
  hide:'Nascondi',
  show:'Vedi il passo',
  steps:{
    hola:'Benvenuto nel caso di prova. Ti guiderò passo dopo passo: imparerai le regole e tutti gli aiuti della pianta. Qui non c’è orologio e non conta per le tue statistiche. Puoi uscire quando vuoi.',
    plano:'Questa è la pianta della casa: colonne dalla <b>A</b> alla <b>E</b> e righe dalla <b>1</b> alla <b>5</b>. Ogni casella prende il nome dalla colonna e dalla riga: <b>A4</b> è la colonna A, riga 4. I muri spessi separano le stanze: il salotto, la cucina e la biblioteca.',
    regla:'La regola d’oro: <b>in ogni riga e in ogni colonna c’è esattamente una persona</b>, contando la vittima. E <b>l’assassino è l’unica persona che si trovava nella stessa stanza della vittima</b>.',
    muebles:'Su alcuni mobili si può stare (sedie, poltrone, tappeti, letti…) e gli altri bloccano la casella: lì non poteva esserci nessuno. Apri «Mobili: su quali si può stare», sotto la pianta, per vedere quelli di questo caso.',
    empezar:'Quando apri un caso, l’orologio è fermo e le dichiarazioni sono nascoste: puoi leggere la storia e studiare la pianta con calma. Quando sei pronto, premi «Inizia l’indagine».',
    decl:'Sotto la pianta ci sono le persone e ciò che hanno dichiarato. Ciò che dicono è vero (tranne nei casi con il bugiardo). La scheda della vittima dice dove è stato trovato il cadavere: in <b>E2</b>, ed è già sulla pianta. Se qualcuno non ha dichiarazioni, lo si trova per esclusione.',
    rcV:'Nella riga 2 e nella colonna E c’è già la vittima, quindi nessun altro poteva starci. Tocca il cadavere (E2) e scegli <b>«Scarta la sua riga e colonna»</b>.',
    xs:'Ogni <b>X</b> segna una casella dove non c’era nessuno. Inoltre il fatto del cadavere è stato barrato, perché l’hai già usato.',
    adela:'Adela dice che era in una poltrona, e in casa ce n’è solo una: quella in <b>A4</b>. Tocca la casella A4, scegli <b>«Colloca»</b> e poi Adela.',
    adelaMal:'Adela non è sulla poltrona. Toccala sulla pianta e toglila, oppure mettila in A4.',
    tachar:'Hai già usato ciò che ha detto Adela. <b>Tocca la sua dichiarazione</b> per barrarla: così tieni il conto di ciò che ti manca. Se la tocchi di nuovo, torna com’era.',
    rcA:'Ora tocca la pedina di Adela e scegli <b>«Scarta la sua riga e colonna»</b>: mette le X sulla sua riga e colonna e barra le sue dichiarazioni in un colpo solo.',
    pista:'Se ti blocchi, chiedi aiuto: premi <b>«Aiuto»</b>. «Nuova dichiarazione» fa ricordare a qualcuno qualcos’altro (sempre vero) e «Deduzione del detective» indica qualcuno messo male o una casella vuota. Nei casi normali, ogni aiuto aggiunge un minuto in classifica.',
    asesino:'Guarda la cucina, dove c’è il cadavere: l’assassino doveva essere lì, da solo con la vittima. I fornelli e il frigorifero bloccano ed E2 è della vittima, quindi resta solo la sedia in <b>D1</b>. Adela era in salotto, anche Bruno, e Celia in biblioteca: <b>poteva essere solo Duarte</b>. Collocalo in D1.',
    asesinoMal:'In D1 poteva esserci solo Duarte: Adela e Bruno erano in salotto e Celia in biblioteca.',
    notas:'Celia era in biblioteca. La riga 4 è di Adela e le colonne D ed E sono già occupate, quindi le restano solo <b>C3</b> e <b>C5</b>. Nel dubbio, prendi appunti: tocca C3, scegli <b>«Aggiungi nota»</b>, segna Celia e premi «Fatto». Fai lo stesso in C5.',
    x:'Bruno era in salotto e più a nord di Celia. Se Celia fosse stata in C3 (riga 3), Bruno avrebbe dovuto essere nella riga 1 o nella 2, ed entrambe sono occupate. Quindi in C3 non c’era nessuno: toccala e scegli <b>«Segna come vuota»</b>.',
    celia:'Allora Celia era in <b>C5</b>. Collocala lì: la nota sparisce da sola.',
    celiaMal:'Celia non può essere lì: le resta solo C5.',
    bruno:'Manca solo Bruno: in salotto, più a nord di Celia e nell’unica riga e nell’unica colonna rimaste libere. Collocalo tu.',
    brunoMal:'Lì no: Bruno era in salotto, in una riga e una colonna libere, e più a nord di Celia.',
    ocultar:'<b>«Nascondi segni»</b> (sopra la pianta) mostra la mappa pulita, solo con le pedine. Premilo e premilo di nuovo per riavere le X e le note.',
    botones:'<b>«Annulla»</b> annulla l’ultima modifica e <b>«Pulisci»</b> svuota la pianta (si può annullare anche questo). Nelle piante grandi, <b>pizzica con due dita</b> per ingrandire e trascina per muoverti. Le regole complete sono sempre in «Regole», accanto alle dichiarazioni.',
    comprobar:'Con tutti collocati, premi <b>«Verifica»</b>. Ti dice quante pedine sono sbagliate, senza dire quali; se è tutto giusto, passi all’accusa.',
    acusar:'Indica l’assassino: la persona che era da sola con la vittima in cucina. Se hai chiuso la finestra, premi di nuovo «Verifica».'},
  winTitle:'Caso risolto!',
  win:(m,v)=>`<b>${m}</b> era da solo con ${v} in cucina. Ora sai giocare.`,
  more:'Altre cose utili da sapere:',
  tips:['<b>Caso non finito:</b> se esci da un caso, viene salvato e puoi continuarlo dalla schermata iniziale.',
    '<b>Modalità rilassata:</b> in «Nuovo caso» puoi giocare senza cronometro.',
    '<b>Codice del fascicolo:</b> ogni caso ne ha uno (per esempio HOM-ME-1947-00014). Toccalo per copiarlo e condividerlo; con «Inserisci un codice» si apre lo stesso caso.',
    '<b>Taccuino del detective:</b> conserva tutti i tuoi casi con il loro codice. La stella li segna come preferiti.',
    '<b>Caso del giorno:</b> lo stesso per tutti, con classifica.',
    '<b>Meccaniche speciali</b> (arma, bugiardo, testimone, indizi…): vengono spiegate all’inizio di ogni caso che le ha.'],
  playEasy:'Gioca un caso facile',
  home:'Torna all’inizio',
  homeBtn:'Prima volta? Impara a giocare ›',
  homeSub:'Tutorial guidato con un caso di prova, in pochi minuti',
  menuBtn:'Tutorial guidato ›',
  menuSub:'Impara a giocare passo dopo passo con un caso di prova',
  menuSec:'Imparare',
  rulesBtn:'▶ Gioca il tutorial guidato'}});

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
