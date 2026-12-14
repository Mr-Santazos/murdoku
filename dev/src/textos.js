/* ---------- textos de la interfaz (paquete 'ui' de t()) ----------
   Un bloque por idioma con las MISMAS claves. Lo que falte en un idioma sale en español.
   Entrega 1 de los idiomas (14-12-2026): solo lo común de las ventanas, Opciones e Idioma. La entrega 2 irá
   pasando aquí el resto de la interfaz (portada, menús, partida, cuaderno, estadísticas, ranking, creador…).
   «lang.self» y «lang.wip» se leen siempre en el idioma del propio botón (Opciones › Idioma), no en el actual. */
i18nPack('ui',{
es:{
  back:'‹ Volver',backAria:'Volver',closeAria:'Cerrar',
  'opts.title':'Opciones',
  'opts.style':'Estilo',
  'opts.rules':'Reglas',
  'opts.rulesSub':'Cómo se juega, controles y códigos',
  'opts.stats':'Estadísticas',
  'opts.statsN':n=>`${n} caso${n>1?'s':''} resuelto${n>1?'s':''} · tiempos y progreso`,
  'opts.stats0':'Tus tiempos y progreso',
  'opts.lang':'Idioma',
  'lang.title':'Idioma',
  'lang.self':'Jugar en español',
  'lang.wip':'Traducción en curso: parte del juego sigue en español',
  'lang.note':'Los nombres de las personas y los códigos de expediente no se traducen: un código da el mismo caso en cualquier idioma. Los casos de la comunidad se ven en el idioma en que se crearon.'
},
en:{
  back:'‹ Back',backAria:'Back',closeAria:'Close',
  'opts.title':'Options',
  'opts.style':'Style',
  'opts.rules':'Rules',
  'opts.rulesSub':'How to play, controls and codes',
  'opts.stats':'Statistics',
  'opts.statsN':n=>`${n} case${n>1?'s':''} solved · times and progress`,
  'opts.stats0':'Your times and progress',
  'opts.lang':'Language',
  'lang.title':'Language',
  'lang.self':'Play in English',
  'lang.wip':'Translation in progress: part of the game is still in Spanish',
  'lang.note':'People’s names and case codes are not translated: a code gives the same case in every language. Community cases are shown in the language they were created in.'
},
pt:{
  back:'‹ Voltar',backAria:'Voltar',closeAria:'Fechar',
  'opts.title':'Opções',
  'opts.style':'Estilo',
  'opts.rules':'Regras',
  'opts.rulesSub':'Como jogar, controles e códigos',
  'opts.stats':'Estatísticas',
  'opts.statsN':n=>`${n} caso${n>1?'s':''} resolvido${n>1?'s':''} · tempos e progresso`,
  'opts.stats0':'Seus tempos e progresso',
  'opts.lang':'Idioma',
  'lang.title':'Idioma',
  'lang.self':'Jogar em português',
  'lang.wip':'Tradução em andamento: parte do jogo continua em espanhol',
  'lang.note':'Os nomes das pessoas e os códigos dos processos não são traduzidos: um código dá o mesmo caso em qualquer idioma. Os casos da comunidade aparecem no idioma em que foram criados.'
},
it:{
  back:'‹ Indietro',backAria:'Indietro',closeAria:'Chiudi',
  'opts.title':'Opzioni',
  'opts.style':'Stile',
  'opts.rules':'Regole',
  'opts.rulesSub':'Come si gioca, comandi e codici',
  'opts.stats':'Statistiche',
  'opts.statsN':n=>`${n} cas${n>1?'i':'o'} risolt${n>1?'i':'o'} · tempi e progressi`,
  'opts.stats0':'I tuoi tempi e progressi',
  'opts.lang':'Lingua',
  'lang.title':'Lingua',
  'lang.self':'Gioca in italiano',
  'lang.wip':'Traduzione in corso: parte del gioco è ancora in spagnolo',
  'lang.note':'I nomi delle persone e i codici dei fascicoli non si traducono: un codice dà lo stesso caso in ogni lingua. I casi della comunità si vedono nella lingua in cui sono stati creati.'
}});
