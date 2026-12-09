# Murdoku · notas para seguir trabajando

Juego web en español de puzles de asesinato tipo sudoku. Una persona por fila y por columna; las declaraciones permiten deducir dónde estaba cada cual, y quien comparte habitación con la víctima es el asesino.

## Dónde vive

- **GitHub Pages (versión principal, instalable):** repositorio `Mr-Santazos/murdoku`, rama `main`. Se sirve `index.html` de la raíz más `manifest.json`, `sw.js` (caché `murdoku-v2`, la página va primero por red) y los iconos.
- **Artefacto de claude.ai:** slug `ce9c1dc3-5fee-44b6-baa0-3056dc06be4b`, título «Murdoku: ¿quién lo mató?», icono `Search`, compartido públicamente. Se publica `dev/murdoku.html` como `index.html` (publish_files, modo patch, `shared_live: public`, `artifact_title` igual al título). Pedir la versión actual con get_artifact antes de publicar.
- **Ranking y nube:** hoja de Google con Apps Script (`dev/gh/Codigo.gs`, versión 3; instrucciones, también para actualizarlo desde el móvil y moderar, en `dev/gh/INSTRUCCIONES.txt`). La URL de la aplicación web está en `dev/build_gh.py` (variable `U`) y acaba en `SHEETS_URL` dentro de `index.html`.

## Cómo se construye

```
sh dev/construir.sh
```

Genera `dev/murdoku.html` (claude.ai) y `index.html` (GitHub). No editar esos dos a mano salvo la cabecera (ver abajo).

- `dev/src/` tiene el código fuente:
  - `ob_old.js`, `ob_new.js`: dibujos SVG de muebles y decorados (`OB`, `DECO`, `WICON`).
  - `engine.js`: generador de casos, solucionador (`solve`, `unique`), simulador de deducción (`deduce`, `murderScore`), `CFG` de dificultades, nombres.
  - `data2.js`: escenarios especiales (`SCEN`), plantillas de mapas, repartos y textos.
  - `diario.js`: todo el caso diario del lado del motor: objetos de exterior (`OB`), zonas (`THEMES`), entornos (`SCEN.bosque`… con `out:true`), generador de mapas exteriores (`layoutOut`), amueblado (`furnishOut`) y selección por duración (`generateDaily`).
  - `px.js`: sprites del estilo Pixel ya codificados (`PXS`) y su paleta (`PXPAL`, Endesga 32).
  - `estilos.js`: los cinco estilos exclusivos del diario (`DAILY_STYLES`): sus entradas en `BT`, conversión de colores (`fx`, `bgfx`, `furn`), capas extra (`defs`, `post`) y rótulos de zona (`PILLS`).
  - `render.js`: dibujo del tablero (`boardSVG`), avatares (`avatarSVG`, `cyberize`, `retroize`, `pixelize`), estilos del tablero (`BT`, `setBoardTheme`), peones y cadáver.
  - `ui.js`: toda la interfaz (inicio, menús, partida, cuaderno, estadísticas, ranking, códigos de expediente, cuaderno y favoritos).
  - `creador.js`, `piezas.js`, `declaraciones.js`, `mecanicas.js`, `comunidad.js`: el creador de casos (editor y comprobación en vivo; pintor de piezas y galería; pestaña Declaraciones con las guiadas y el ambiente; pestaña Mecánicas; casos de la comunidad). `build.py` y `build_gh.py` los meten, en ese orden, **dentro del bloque principal de `ui.js`**, justo antes del `start();` final, para que vean `G`, `S`, `store`, `sheet`, `layout`, etc.
- Orden de los scripts: motor = `ob_old` + `ob_new` + `engine` + `data2` + `diario`; dibujo = `px` + `render` + `estilos`; interfaz = `ui` (con `creador` dentro). Lo que se declara con `const` dentro de `ui.js` vive en un bloque y no se ve desde los otros scripts (por eso `DAILY_STYLES` está en `estilos.js`).
- **La cabecera HTML y TODO el CSS** están al principio de `dev/murdoku.html`, hasta `<script id="eng">`. `build.py` reutiliza esa cabecera; para tocar estilos se edita esa parte de `dev/murdoku.html` y se reconstruye.
- `build_gh.py` toma `ui.js` y le cambia el bloque del ranking de Claude por el de Google Sheets (lo saca de `dev/gh/ui_gh.js`, la versión anterior ya construida), añade el botón de instalar, el service worker y los favoritos en la nube (`cloudFavs`).
- El primer `<script>` (motor) se ejecuta también en un Web Worker para generar casos sin bloquear.

## Forma de trabajar acordada con el usuario

- **Cambios que afecten a la generación** (y por tanto al caso diario o a lo que da cada código): nunca se aplican de inmediato. Se hacen como una versión nueva del generador activada por fecha a las 0:00 del día siguiente (ver «Versiones del generador»), para respetar el caso del día en curso y los códigos ya compartidos.
- **Regla fija:** un código de expediente antiguo tiene que dar siempre exactamente el mismo caso que dio la primera vez. Cada versión nueva marca sus códigos (2, 3…) y las anteriores no se tocan. Antes de publicar, pasar `herramientas/pruebas/version1_igual.js` contra la versión publicada.

- Todo en español. El usuario prueba sobre todo desde el móvil (Android, Brave).
- Cada cambio se entrega primero y **solo se publica y se sube cuando el usuario lo dice** («Publica y sube»). Entonces: publicar el artefacto y hacer commit + push a `main`.
- Commits firmados como `Claude <noreply@anthropic.com>`.
- Cada entrega se prueba en emulación de móvil (puppeteer-core con Chrome, `isMobile`), se enseñan capturas y se termina preguntando «¿Lo publico y lo subo?». Antes de publicar, pedir la versión con get_artifact.
- Las tareas grandes se dividen en entregas, cada una en su propio chat con un prompt preparado. Después, un chat revisa que todo esté bien: reconstruye y comprueba que coincide, pasa las pruebas, compara la generación y prueba de principio a fin.
- Al usuario le gustan las respuestas claras y concretas. Propone ideas y pide opinión («¿cómo ves…?»): se le da una valoración sincera, con el coste, los riesgos y una recomendación.

## Cosas importantes del motor

- **Determinismo:** el mismo código de expediente tiene que dar exactamente el mismo caso en cualquier navegador. Por eso:
  - nada de `Math.random` en el motor (se usa `rnd` sembrado con `mulberry`);
  - nada de `Math.log`, `Math.pow` y similares en decisiones (el JIT puede dar resultados distintos);
  - nada de comparadores aleatorios en `sort`: primero se sortea un valor por elemento y luego se ordena por él.
  Cualquier cambio en el generador cambia los casos que salen de cada código, incluido el caso del día.
- `generate()` envuelve a `generate0()`: prueba hasta 12 semillas derivadas y se queda con el caso en el que el asesino se deduce de los últimos (`murderScore`, que usa `deduce`). También descarta casos en los que las propias declaraciones del asesino lo sitúan en la habitación del crimen.
- No se generan juntas declaraciones evidentes de la misma persona (por ejemplo «sobre una cama» y «en una habitación con cama»): función `obv` del generador.
- Las mecánicas opcionales (`weapon`, `liar`, `reloj`, `wit`, `ev`, `alibi`, `hora`) se garantizan cuando se activan. En niveles normales, las disponibles por dificultad están en `LV_MECH` (ui.js).
- Contrarreloj: el orden de muertes se elige para que el caso siga teniendo solución única cuando los muertos se llevan sus declaraciones (`setupReloj`).

## Código de expediente

Formato `MECÁNICAS-NIVEL-AÑO-SEMILLA`, por ejemplo `TH-ME-1947-04242`.

- Mecánicas: `HOM` si no hay ninguna; si no, letras en este orden: A arma, M mentiroso, R contrarreloj, T testigo, P pistas físicas, C coartadas, H una hora antes.
- Nivel: FA, ME, DI; los entornos del diario BO (bosque), AL (aldea), CI (ciudad), PU (puerto), CE (cementerio), FE (feria); y los especiales (OE, NI, RA, NU, MS, VI, CM, NQ, SB, LP, CA, RM, FO, NR, AC). Tabla `LV_CODE` en ui.js.
- Año → estilo (`CODE_YEARS`): grabado 1750–1799, gótico 1800–1849, western 1850–1886, clásico 1887–1939, cine negro 1940–1959, pastel 1960–1979, retro 80 1980–1989, pixel 1990–1999, acuarela 2000–2039, plano 2040–2076, cyberpunk 2077–2099. Al abrir un código se juega con ese estilo y al salir se vuelve al del jugador.
- Un código con nivel de entorno (BO, AL…) se juega con `diff='diario'`: da exactamente el caso del día que tuvo esa semilla y ese estilo, por ejemplo `HOM-PU-1821-09003`.
- Semilla: 5 cifras, de 00001 a 99999.
- Los casos por capítulos no tienen código.

## Versiones del generador (desde el 6-12-2026)

- **Versión 1:** la de siempre. Todos los códigos sin marca y los casos diarios hasta el 5-12-2026 salen con ella y no deben cambiar nunca.
- **Versión 2** (`opts.v===2`): añade los objetos de exterior (coche, tractor, olivo, columpio…) a zonas que ya existían (`TH_V2` en diario.js; `thv(k,v)` devuelve el tema que toca) y seis zonas nuevas: granja, aparcamiento, umbría, paseo marítimo (`paseoM`, porque `paseo` es la cubierta del barco), rosaleda y merendero (`zones2` de cada entorno; se eligen tantas zonas como en la versión 1). La decoración de fuera del mapa también suma objetos nuevos (`V2DECO` en render.js), pero solo en casos de versión 2.
- Se activa por fecha con `genV()` (ui.js, `GEN_V2=20261206`, hora local): el caso diario de ese día en adelante y los casos nuevos con semilla aleatoria salen en versión 2.
- En el código se marca con un **2 detrás del nivel**: `HOM-CI2-1992-08796`. `parseCode` lo entiende; los códigos sin el 2 siguen dando la versión 1.
- **Versión 3** (desde el 10-12-2026): ver «Personajes secretos: Daniel y Lucía».
- **Para una versión 4:** mismo esquema. Nunca tocar lo que use la versión 1 o la 2; comprobar con una copia de la versión anterior que muchas semillas dan exactamente el mismo caso con `herramientas/pruebas/version1_igual.js`.

## Estilos

`clasico`, `noir`, `cozy` (se muestra como «Pastel»), `cyber`, `retro`, `pixel` y, desde el 8-12-2026, `acuarela` (lista `THEMES_UI` en ui.js, los que el jugador puede elegir; acuarela tiene CSS propio para portada y menús, bloque «acuarela como estilo general»). Los exclusivos del diario son `plano`, `grabado`, `gotico`, `western` (`DAILY_STYLES`, en estilos.js, que también incluye `acuarela`; no salen en el selector, solo se aplican con `applyTheme(t,false)` al jugar el diario, abrir su código o jugar un caso de la comunidad que lo use). Cada estilo tiene:
- una entrada en `BT` (render.js) para el tablero;
- un bloque CSS `body.t-<estilo>` en la cabecera;
- opcionalmente, reestilizado de sospechosos (`cyberize`, `retroize`, `pixelize`), detectives propios (`detCyber`, `detRetro`, `detPixel`) y etiquetas en `DET_SETS`.

Estilo Pixel: los muebles se pixelaron automáticamente con `dev/herramientas/pixel/gen.js` (cuadrícula de 20×20, paleta de 32 colores, contorno), luego `shade.py` añade luces y sombras y `encode.py` genera `px.js` desde `grids2.json`; `sheet.py` hace una hoja de contactos para revisarlos. Para objetos nuevos: construir, ejecutar `gen.js` desde /tmp (abre `/tmp/dbg2.html`, la copia de depuración; por defecto solo pixela lo que aún no está en `PXS`, `TODOS=1` rehace todo), `shade.py` en /tmp, mezclar el `grids2.json` resultante con el de la carpeta y `encode.py`.

Estilos del diario: el plano usa `b.fx` para suelos, `b.bgfx` para lo de fuera del mapa y `furn` para objetos; grabado pone `sat:0` (el tablero en gris, los peones en color), acuarela deforma el suelo con un filtro de turbulencia (`gf:'wc'`). El CSS de cada uno está al final de la cabecera de `dev/murdoku.html` (`body.t-acuarela`, …), y el adelanto de la portada usa `.hm .teaser`. Los avatares se pixelan en el navegador al aparecer (`pxAvatar`, MutationObserver sobre `svg.pxa`).

## Cuaderno y favoritos

- Cada caso se apunta al empezar (`bookOpen`), se marca resuelto (`addNotebook`) o «Huyó» en la contrarreloj (`bookMark('lost')`). Clave local `murdoku-cuaderno`.
- Favoritos: estrella por caso; en la versión de GitHub se guardan en la colección privada `favoritos` de la hoja (documento = id del jugador). El «código de recuperación» es id+clave del jugador (72 caracteres hexadecimales) y permite recuperarlos en otro navegador.

## Caso diario (entregas 1, 2 y 3 hechas)

Un caso sorpresa cada día, el mismo para todos, de 5–10 minutos.

- **Rotación** (`dailyPair`, `dailyInfo` en ui.js): cada día = entorno + estilo. Se calcula día a día desde `DAILY_EPOCH` (1-12-2026) con su propio generador sembrado (no toca `rnd`). Cinco de cada seis días el estilo es exclusivo del diario y uno de cada seis (`k%6===5`), uno de los normales. Reglas: dos días seguidos nunca comparten entorno ni estilo, el entorno no se repite en 3 días y una misma pareja no vuelve antes de `DAILY_GAP` = 28 días (entre las válidas se elige entre las 4 que llevan más tiempo sin salir). Comprobado en 400 días: 0 repeticiones antes de 28 días.
- **Mecánicas por día de la semana** (`DAILY_MECH`): lunes a jueves ninguna, viernes testigo, sábado pistas físicas, domingo arma.
- **Semilla**: la misma de siempre, derivada de la fecha. **Portada**: «Hoy: un crimen en la feria, en blanco y negro de periódico» (`ENV_TXT` + `STYLE_TXT`).
- **Mapas exteriores** (`layoutOut`): 7×7 con contorno irregular (`OUT_SHAPES`: L, isla, valle, herradura, cruz, más mordiscos al borde, siempre con 2+ casillas por fila y columna y conectado), zonas que crecen desde semillas (`outZones`, entre 4 y 14 casillas). Bosque y puerto tienen zona de agua (`wet`): un río serpenteante (arroyo) o un tramo de costa (barcas); en el agua solo se puede estar sobre pasaderas o barcas. Zonas cubiertas (`indoor`: cabaña, herrería, iglesia, cafetería, portal, lonja, capilla, carpa) se dibujan con muros; las demás, con sendas discontinuas.
- **Entornos y zonas**: Bosque (claro, cabaña, pinar, campamento + arroyo), Aldea (plaza, pozo, herrería, huerto, iglesia), Ciudad (callejón, parque, cafetería, quiosco, portal), Puerto (muelle, lonja, faro + barcas), Cementerio (panteones, tumbas, capilla, cipreses), Feria (carpa, noria, puestos, caravanas). Cada entorno: víctimas, oficios (sin repetir el de la víctima), introducciones y cierres, testigos y armas propios.
- **Duración** (`generateDaily`): `CFG.diario` (7×7, 6 sospechosos, cadáver a la vista). Prueba hasta 24 semillas derivadas y se queda con la primera que `deduce` resuelve sin tanteo, en 5–9 rondas (`DAILY_ROUNDS`), con el asesino descubierto al final y con la mecánica del día presente. `deduce` devuelve ahora también `[…, tanteos, rondas]`. En 480 casos de prueba: todos resolubles, ~3 % con algún tanteo, 10–12 declaraciones, 20–35 ms por caso.
- **Estilos exclusivos**: acuarela, plano de arquitecto, grabado de periódico (blanco y negro), gótico de terror y western.
- Los casos normales y especiales no cambian: comprobado que 96 casos (todos los niveles, con y sin mecánicas) salen idénticos a la versión anterior. El caso del día sí cambia respecto al antiguo plan por día de la semana.

## Creador de casos y casos de la comunidad (plan acordado; entregas 1, 2 y 3 hechas)

Tres entregas, cada una en un chat nuevo. Todo el texto nuevo en español (los idiomas se harán al final, cuando el juego esté terminado: inglés, portugués e italiano).

1. **Editor de casos** (HECHA, ver abajo)
   - Desde la portada o «Nuevo caso». Cómodo en móvil.
   - Tamaño del tablero; pintar habitaciones o zonas (interior y exterior, con los suelos existentes); colocar muebles y objetos de `OB`/`DECO`; marcar casillas fuera del mapa.
   - Víctima, sospechosos (nombre, oficio, avatar), historia y título.
   - Opción «Generar caso» desde una semilla para partir de algo y retocarlo.
   - Declaraciones automáticas con el generador existente.
   - Comprobación en vivo con `solve`/`unique`: solución única, varias soluciones (mostrar una alternativa) o contradicción. Dificultad estimada con `deduce`.
   - Probar el caso antes de publicarlo.
2. **Pintor de piezas y declaraciones guiadas** (HECHA, ver abajo)
   - Muebles en lienzo de 20×20 y baldosas de suelo de 12×12, con la paleta de 32 colores (`PXPAL`), lápiz, goma, relleno, espejo y deshacer. Se guardan en el formato comprimido de `px.js`.
   - Cada pieza lleva nombre con artículo y género («una tetera») y si se puede estar encima o bloquea.
   - Se ven en pixel en todos los estilos.
   - **Galería compartida:** las piezas creadas quedan disponibles en el editor para cualquier autor. Se guardan una vez en la hoja (colección propia) y los casos las referencian por id.
   - Declaraciones a mano «guiadas»: el autor elige el tipo en menús (persona, relación, objeto, habitación u otra persona). El juego redacta la frase y el autor puede reescribirla con sus palabras sin cambiar la lógica. La comprobación en vivo sigue funcionando.
   - Botón «Completar automáticamente» para las que falten.
   - Frases de ambiente opcionales de texto libre, que no cuentan como pista y se muestran diferenciadas.
3. **Comunidad** (HECHA, ver abajo)
   - Publicar en la hoja de Google (`nube`, colección de casos). Cada caso con un código propio para compartir, del estilo `COM-7F3K`.
   - Explorar: lista con título, autor, dificultad, valoración y número de partidas; filtros. Jugar, valorar (estrellas) y añadir al cuaderno y a favoritos.
   - Moderación: poder retirar casos o piezas desde la hoja; filtro básico de palabras en títulos y nombres.
   - Almacenamiento: no hace falta comprimir mucho. Guardar el caso completo en JSON compacto, porque el espacio de la hoja sobra.

## Creador de casos: lo que hay (entrega 1)

Entrada: botón «Creador de casos» en la portada y en «Nuevo caso» (`go('creador')` → `creadorHome()`).

- **Casos guardados** en el navegador, clave `murdoku-creador` = `{list:[caso…]}` (máx. 30), se guardan solos en cada cambio (`edSave`). Pantalla inicial con «Caso en blanco» (tamaño 5–9, interior o exterior), «Partir de un caso generado» (Fácil/Medio/Difícil o entorno del diario + semilla; `edFromGame`) y la lista con Abrir / Duplicar / Borrar.
- **Formato del caso** (JSON, pensado para guardarlo tal cual en la hoja en la entrega 3): `{id,v:1,title,story,place,N,out,bg,dress,mask[0/1],room[],rooms[{th,n:[art,nombre,rótulo]}],obj[],vic:{name,g,av},ppl:[{name,g,job,av}],pos[] (la solución; 0 = víctima),clues[],reserve[],target,seed,d,st}`. `th` es una clave de `THEMES` y da el suelo, los colores y si la zona exterior es cubierta (`indoor`); el nombre y el rótulo son libres.
- **Del caso a la partida**: `edGame(c)` monta un `G` con `diff:'creador'` (`CFG.creador`, cadáver a la vista) y `scen:'creador'`; `edScen(c)` rellena `SCEN.creador` en tiempo de ejecución (`custom:true`, título, `short` = lugar del crimen, `bg` de alrededores, `out`, `edge`/`edgeRule`, `story`). En `render.js`, un escenario sin `bg` se dibuja como una casa normal.
- **Pestañas**: Plano (herramientas Habitaciones/Zonas con pintado arrastrando, Muebles con sugerencias de la sala y catálogo completo con buscador, Fuera del mapa, Personas = la solución; ajustes de tamaño, interior/exterior y alrededores), Personas (víctima con artículo, sospechosos con nombre, oficio, sexo y retrato; vestuario de época con `dressFor`), Historia (título, texto, lugar del crimen), Declaraciones, Probar.
- **Comprobación en vivo** (`edCheck`, con retardo de 260 ms): primero los fallos del plano (`edIssues`: falta colocar a alguien, misma fila o columna, encima de algo que bloquea, el asesino no está a solas con la víctima, menos de dos salas; avisos: salas partidas, iniciales repetidas). Después `solve(G,clues,2,90000)`: única y es la del autor (`ok`), varias (`multi`, se muestra otra solución y en qué cambia), única pero distinta (`other`), ninguna (`none`), presupuesto agotado (`big`). Las declaraciones que no se cumplen en la solución del autor salen en rojo. Banda de estado fija arriba.
- **Dificultad estimada**: `estimateDiff` (engine.js) a partir de `deduce`: puntos = rondas + 2·tanteos (+6 si se atasca) + (N−7); ≤6 fácil, ≤11 media, ≤20 difícil, más, muy difícil.
- **Declaraciones automáticas**: `generate('creador',seed,undefined,opts)` → `generateCustom` (se ejecuta en el worker con `genAsync`). Usa `generate0` con `opts.layout`, `opts.obj`, `opts.pos` (solución fija), `opts.people`, `opts.victim` y `opts.cfg` (CFG de la dificultad pedida con el N del caso); prueba 10 semillas y se queda con la de solución única, asesino deducido al final (`customScore`) y nivel estimado igual al pedido. La reserva sirve para «Añadir declaración» (marca con ★ las que descartan la otra solución) y para las pistas al jugar. Se pueden borrar declaraciones una a una (pasan a la reserva).
- **Probar**: `edPlay()` monta la partida con `G.test=true` (no guarda partida, ni estadísticas, ni cuaderno); al acusar bien sale `edWin` con tiempo, pistas y el cierre narrado; «Salir» o «Volver al editor» vuelven a la pestaña Probar (`edBack`). Solo se puede probar con solución única.
- Cambios en el motor que **no alteran** ningún caso existente (comprobado con 70 casos de todos los niveles, mecánicas, especiales y diario): `solve` devuelve también `sols` (hasta `limit` soluciones), `generate0` acepta `opts.cfg` y `opts.pos`, y `generate` despacha `'creador'`.
- Mecánicas en los casos creados: entrega 4 (arma, mentiroso), 5 (testigo, pistas físicas) y 6 (coartadas, una hora antes, contrarreloj); ver «Mecánicas especiales en el creador».

## Creador de casos: lo que hay (entrega 2)

**Pintor de piezas** (`piezas.js`). Entrada: «Pintor de piezas» en la portada del creador (`pzHome`), «🎨 Pintar uno» en la herramienta Muebles y en el catálogo, y «🎨 Pintar una baldosa» en la hoja de cada sala. `pzPaint(base,back)` abre el lienzo; `back(pieza)` vuelve al sitio de origen con la pieza ya elegida.
- Muebles de 20×20 (lo no pintado es transparente) y baldosas de 12×12 (sin transparencia; su goma devuelve el píxel al color que tenía al abrir el editor, `PZ.g0`). Paleta `PXPAL`. Herramientas: lápiz (une los puntos de un trazo rápido), goma, relleno, cuentagotas, espejo (simetría horizontal al pintar y al rellenar), voltear, deshacer/rehacer (60 pasos), «Partir de…» (copia un mueble pixel de `PXS`, un suelo del juego rasterizado desde `patPx` con `pzFromFloor`, o una pieza de la galería) y «Empezar de cero». Vista previa sobre cuatro suelos, o el suelo de 3×3 casillas.
- **Formato de pieza:** `{id,k:'m'|'s',n,a:'un'|'una'|'unos'|'unas',s1 (singular, solo si es plural),st:0|1,px,au,d}`. `px` es la misma cadena comprimida de `px.js` (`pzEnc`/`pxDecode`). `id` = `pzHash` (FNV de k, n, a, s1, st y px): la misma pieza da siempre el mismo id y se guarda una sola vez. `pzValid` revisa todo lo que llega de fuera (tamaño exacto, caracteres, nombres sin `<>`) y la galería descarta lo que no cuadra con su huella.
- **Registro:** `pzReg` mete los muebles en `OB` con la clave `u_<id>` usando `regPiece` (engine.js: nombre, «una tetera», «ninguna tetera», pisable; los plurales van a `NOCOUNT`), y su dibujo en `PXS['OB.u_…']` y `ORIG.OB`, así que se ven en pixel en todos los estilos y cada estilo les aplica su conversión de color como al resto. Las baldosas van a `TILES` (render.js); una sala las usa con `rooms[R].tile=id` (el tipo `th` sigue decidiendo colores, muros y si está cubierta) y `boardSVG` crea su patrón con `tilePat` (con la conversión de color del estilo).
- **Copia local:** clave `murdoku-piezas` = `{all:{id:pieza},mine:[ids],pend:[ids sin subir]}`. Al cargar se registran todas (`pzRegAll`). Si un caso usa una pieza que no está (`pzEnsure`), se dibuja una caja con interrogación y se busca en la galería.
- **Galería compartida:** `galLoad`/`galSave`/`galFlush`. En claude.ai, colección `piezas` con un documento por autor (`piezas/<id de usuario>` = `{pz:{id:pieza}}`); necesita las reglas `{path:"piezas",read:"view",write:"owner"},{path:"piezas/{self}",read:"view",write:"interact"}` (declararlas con declare_capabilities ANTES de publicar la versión que las usa, junto a las del ranking y `user`). En GitHub, colección `piezas` de la hoja, un documento por pieza (doc = id, público); el Apps Script no cambia (si otro autor subió la misma pieza, el servidor responde «ajeno» y se da por buena). Lo que no se puede subir queda en `pend` y se reintenta al abrir el pintor. Una pieza compartida no se edita: «Hacer una copia para retocarla».
- Los casos referencian las piezas por id (`obj[i]='u_<id>'`, `rooms[R].tile`). `pzForWorker(c)` manda al worker la definición de los muebles que usa el caso (`opts.pieces`) y `generateCustom` los registra allí antes de generar. Para la entrega 3: al jugar un caso de la comunidad hay que cargar la galería (o, si se prefiere robustez, guardar en el caso publicado una copia de sus piezas).

**Declaraciones** (`declaraciones.js`, pestaña Declaraciones reescrita):
- **Guiadas** (`edClueSheet`): quién lo dice (sospechoso o «Hecho comprobado»), qué dice (menú agrupado: dónde estaba, objetos, otra persona; los 15 tipos del generador más `count`) y sus datos. Al cambiar de persona o de tipo, `edDefaults` rellena los valores que la hacen verdadera en la solución del autor. Muestra la frase del juego, si es verdad en la solución (si no, no deja añadirla), si ya está, si descarta la otra solución (★) y si delata directamente al asesino. «Más al sur/este» se escribe como la declaración de la otra persona.
- **Con tus palabras:** campo `tx` en la declaración; `txt(c)` (ui.js) devuelve `c.tx` si existe, así que sale igual en la partida, las pistas y el cierre. La lógica sigue en los demás campos; en el editor se ve debajo «Lo que comprueba el juego: …».
- Las escritas o retocadas a mano llevan `m:1` (etiqueta «a mano») y **se conservan al volver a generar**. Todas se pueden cambiar (✎) o borrar (✕).
- **Completar automáticamente** (`edAuto(true)`): manda todas las que hay como `opts.fixed`; `generate0` las mete de entrada (marca `_fix`, no las quita al podar, no repite iguales del pool, las saca de la reserva) y añade las que falten. Solo se ofrece con varias soluciones, demasiadas posibilidades o sin declaraciones, y exige que las que hay sean ciertas.
- **Frases de ambiente:** `c.amb=[{p,tx}]` (víctima o sospechosos). No entran en `clues`: el solucionador no las ve. En la partida salen bajo la polaroid, en cursiva con raya discontinua y el rótulo «Ambiente · no es pista» (`quoteOf` en ui.js; lo de los capítulos pasa a `quoteOf0`).
- Formato del caso: igual que en la entrega 1 más `amb`, `rooms[R].tile` y, en `clues`, `m` y `tx`.
- Motor: `regPiece`, `opts.pieces` y `opts.fixed` no alteran ningún caso existente: comprobados 70 casos (todos los niveles, con mecánicas, especiales de Agatha y diario) idénticos a la versión anterior.

## Casos de la comunidad: lo que hay (entrega 3)

Todo en `comunidad.js` (prefijo `com`), con ganchos pequeños en `ui.js`, `creador.js` y `piezas.js`. El motor y el dibujo no cambian (los dos primeros `<script>` salen idénticos).

- **Publicar** (pestaña Probar del creador, `comPubHTML`/`comPubBind`): hace falta solución única, título y haber resuelto el caso en «Probar» (`c.tw` = `comSig(c)`, huella de la lógica; si cambia, hay que volver a probarlo). La hoja pide el nombre de autor (se recuerda en `murdoku-comunidad.au`). Se revisan las palabras (`comCheckWords`) y se sube `comEntry(c)`: `{v:1,code,t,au,lv,N,out,n,d,m,c,pz}`; `m` = miniplano (`comMini`: salas por colores, sin personas), `c` = el caso completo del creador (reserva recortada a 60), `pz` = copia de las piezas pintadas que usa. Menos de 42 000 caracteres. En el caso local queda `c.pub={code,d,sig,tt,au}`: «Actualizar la publicación» reescribe el mismo código; «Retirar» lo borra.
- **Código** `COM-XXXX`: 4 caracteres de `23456789ABCDEFGHJKMNPQRSTUVWXYZ` (`comCode`), al azar; si ya existe se sortea otro. `comNorm` acepta minúsculas, sin guion y O/I/L por 0/1. Se abre desde la comunidad, desde «Nuevo caso › Introducir código» y desde el cuaderno (`playCode`).
- **Explorar** (`comHome`, `go('comunidad')`; botones en la portada, en «Nuevo caso» y en el creador): campo de código, buscador (título, autor, código), filtros de dificultad, estado (sin resolver, resueltos, favoritos, míos), interior/exterior y orden (recientes, mejor valorados con media ponderada, más jugados, más pequeños). Ficha (`comInfo`): miniplano, datos, jugar, favorito, guardar en el cuaderno, copiar y compartir el código (`navigator.share`), valorar si ya lo resolviste (no los propios) y retirar los propios.
- **Jugar** (`comOpen` → `comOpen0` → `comPlay`): todo lo que llega pasa por `comCase` (estructura, rangos, textos sin `<>`, retratos con `comAv`, declaraciones de tipos conocidos, `edIssues` sin errores, todas ciertas y `solve` con una única solución que es la del autor; si no, «dañado»; `comWhy` guarda el motivo para depurar). Las piezas se registran desde la copia del caso (`comPieces`; las retiradas se ven como caja con interrogación), si falta alguna se busca en la galería. La partida es `edGame(c)` con `G.com=G.code=código`, `G.ctitle`, `G.cau` y `G.comc={c,pz}` para poder continuarla tras recargar (`comRestore` en `resume`). Cuenta en estadísticas como nivel `comunidad` y va al cuaderno (`com:1`, «Comunidad»). Se guardan en caché local los 15 últimos casos abiertos (`murdoku-comunidad.cases`) para jugarlos sin conexión.
- **Al resolver** (`comWin`, desde `accuse`): estadísticas, cuaderno, `onSolved`, una «jugada» por jugador y caso (solo la primera vez), estrellas (`comBindStars`), favorito y «Más casos de la comunidad».
- **Favoritos y cuaderno**: `comKeep(code,title,fav)` añade una entrada `st:'saved'` o cambia la estrella; los favoritos se sincronizan con la nube como los demás (`favSync`).
- **Nube, GitHub** (colecciones de la hoja): `casos` (doc = código), `valoraciones` y `jugadas` (doc = `código.idJugador`). La acción `comunidad` del script v3 devuelve el resumen ya calculado (`casos` sin el JSON del caso, `fuera` = lo retirado). Con un script anterior (sin esa acción) se calcula en el navegador con `list` (probado con el script v2).
- **Nube, claude.ai** (un documento por jugador): `casos/<id>={c:{código:caso}}` (máx. 20), `valoraciones/<id>={v:{código:n}}`, `jugadas/<id>={j:{código:{t,h}}}`, `moderacion/lista={r:{id:fecha}}`. Reglas a declarar con declare_capabilities ANTES de publicar esta versión, además de las de `ranking` y `piezas`: `{path:"casos",read:"view",write:"owner"},{path:"casos/{self}",read:"view",write:"interact"}`, ídem `valoraciones` y `jugadas`, y `{path:"moderacion",read:"view",write:"owner"}`. Botón «Moderación» al pie de la comunidad (solo en esta versión): retira por código o id de pieza; a quien no es el dueño le dice que no puede.
- **Moderación, GitHub** (script v3): pestañas `casos publicados` (columna `retirado`) y `piezas publicadas` (columna `retirada`): «si» lo retira; `get` responde `retirado`, `list` y `comunidad` lo omiten y no se puede volver a publicar ese código. Pestaña opcional `palabras` (A1 «palabra», una por fila). Las pestañas se rehacen con `rehacerVistas()` (se ejecuta sola si falta `piezas publicadas`). El cliente aplica lo retirado a su copia local de piezas y a la caché (`comApplyRet`) y la galería lo omite.
- **Filtro de palabras** (`COM_BAD` en el juego y `MALAS` en el script, misma lista): minúsculas, sin tildes, ñ = ny, números típicos por letras (0→o, 4→a…) y letras repetidas juntadas; palabras enteras o raíces con `*`. Se aplica al publicar (títulos, nombres, oficios, salas, historia, declaraciones con texto propio, ambiente, nombres de piezas) y la lista oculta los títulos o autores que no pasen.
- Script v3 (`dev/gh/Codigo.gs`): reglas `casos`, `piezas`, `valoraciones` (1–5, solo con el id propio, no los casos propios: error `propio`) y `jugadas`, acción `comunidad`, `retirados_`, vistas legibles y `malas_`. Probado en node con un simulador de Apps Script (`dev/herramientas/pruebas/gas.js`).

## Mecánicas especiales en el creador (plan acordado el 7-12-2026; entregas 4, 5 y 6, las tres HECHAS)

Objetivo: que el creador permita montar casos con las mecánicas del juego, que se respeten al probar, al publicar en la comunidad y al jugar, y que «Partir del código de un caso» conserve las mecánicas del original (hoy se descartan: `edFromGame` filtra `lie`, `wit`, `ev` y `was`, y se avisa con un `say`).

Principios comunes a las tres entregas:
- El motor ya resuelve casos con todas las mecánicas (`solve`, `holds`, `deduce` en engine.js; `G.weapon`, `G.witness`, `G.evidence`, `clue.lie`, `clue.alibi`, `t:'wit'`, `t:'ev'`, `t:'was'`; contrarreloj en `setupReloj` de ui.js). El trabajo es de editor, comprobación (`edCheck`/`edIssues`), conversión (`edGame`, `edFromGame`), publicación (`comEntry`, saneado en `comCase` de comunidad.js) y partida (`comOpen0`).
- Los datos nuevos del caso van en un campo `c.mech` (por ejemplo `{weapon:{...},liar:p,...}`) para que los casos actuales, que no lo tienen, sigan igual. `comCase` debe sanear todo lo nuevo; lo que no se reconozca se descarta.
- La comprobación de solución única tiene que contar con la mecánica igual que en una partida (por ejemplo, con mentiroso hay que resolver como lo hace el juego).
- En el creador, cada mecánica se activa desde un sitio claro (propuesta: una pestaña o sección «Mecánicas» con interruptores), con una línea de explicación como la de las reglas.
- No toca el generador: el caso del día y los códigos no cambian. Aun así, pasar `herramientas/pruebas/version1_igual.js` contra la versión publicada antes de entregar.
- Pruebas: ampliar `creador_flujo.js` (y `com_claude.js` para publicar y jugar). Probar en emulación de móvil.
- Los casos con mecánicas deben mostrarse en la comunidad con sus etiquetas (como las de los casos generados) y el cuaderno debe filtrarlos por mecánica.
- Forma de trabajar de siempre: enseñar capturas, esperar «Publica y sube» antes de publicar el artifact y hacer push.

Entrega 4 · Mentiroso y arma (HECHA, ver «Mecánicas en el creador: lo que hay»)
- Mentiroso: elegir qué sospechoso miente; sus declaraciones se marcan como falsas (`lie`) y el editor le ayuda a escribirlas (que de verdad no se cumplan). Comprobar solución única con la regla del mentiroso.
- Arma: colocar el arma en una casilla del plano (`G.weapon`) y permitir declaraciones sobre ella, con las mismas frases que usa el generador.
- Abrir desde código un caso con A o M conserva la mecánica.

Entrega 5 · Testigo y pistas físicas (HECHA, ver «Mecánicas en el creador: lo que hay (entrega 5)»)
- Testigo: colocar al testigo (objeto `testigo`) y sus declaraciones `wit`.
- Pistas físicas: colocar pistas (`G.evidence`) y sus declaraciones `ev`.
- Abrir desde código un caso con T o P conserva la mecánica.

Entrega 6 · Coartadas, una hora antes y contrarreloj (HECHA, ver «Mecánicas en el creador: lo que hay (entrega 6)»)
- Coartadas (`alibi`) y una hora antes (`was`): las personas necesitan una segunda posición; el plano tendrá un modo «una hora antes» para colocarlas, y las declaraciones podrán referirse a ella.
- Contrarreloj: ordenar las muertes y comprobar, como `setupReloj`, que el caso sigue teniendo una sola solución a medida que los muertos se llevan sus declaraciones.
- Abrir desde código un caso con C, H o R conserva la mecánica.

## Mecánicas en el creador: lo que hay (entrega 4)

Todo en `mecanicas.js` (pestaña «Mecánicas», entre Historia y Declaraciones), con ganchos en `creador.js`, `declaraciones.js`, `comunidad.js` y `ui.js`.

- **Datos:** `c.mech={weapon:{name,icon,cell},liar:p}`; sin mecánicas no hay `c.mech` (`edMechTidy` lo borra si queda vacío), así que los casos anteriores no cambian. `edGame` pone `g.weapon` y añade su casilla al final de `g.pos` (el arma es la «persona» N, como en una partida) y `g.opts.liar`. `edSol(c)` = solución completa (personas + arma). En el editor, `holds` se llama siempre con `g.pos`.
- **Arma:** interruptor; se elige de `ED_WEAPONS` (todas las de `WEAPONS`, sin repetir, con su icono de `WICON`). Se coloca tocando el plano de la pestaña (marca en verde las casillas válidas: `edWCells`) o con la ficha «Arma» de la herramienta Personas del Plano. `edMechIssues` (dentro de `edIssues`) exige: colocada, libre, pisable, en la sala de la víctima y pegada al asesino (`nbs`, sin diagonal). Al poner a alguien encima, al sacar la casilla del mapa o al poner un mueble que bloquea, se avisa o se quita. «Colocar al azar» también la coloca. Declaraciones sobre el arma: las del generador (`on`, `adj`, `edge`, `north`/`west` con `p:N` o `q:N`; `ED_WTYPES`), escritas a mano eligiendo «Arma» como quien lo dice o generadas. Al quitar el arma se borran sus declaraciones.
- **Mentiroso:** misma regla que el juego: exactamente una declaración (salvo la casilla del cadáver) es falsa. El autor elige quién miente (`mech.liar`) y escribe su mentira: en la hoja guiada, con el mentiroso, «Dice la verdad / Es su mentira» (`lie:1`, tiene que ser falsa en la solución; `edFalse` busca la variante falsa de la declaración elegida); solo una mentira, y si se escribe otra sustituye a la anterior. «Proponer una» (`edLieSuggest`): como el generador (sala, junto a un objeto, más al norte que otro), prueba hasta 8 y prefiere una que deje solución única; si no, completa con la reserva. La mentira se ve en el editor con la etiqueta roja «mentira» y no pasa a la reserva al borrarla. Sin mentira, estado `nolie` («Falta la mentira»).
- **Comprobación:** `edSolveM` (con mentiroso: una `solve` por hipótesis, con la declaración negada (`negate`) y las demás ciertas, y se suman las soluciones; sin mentiroso, `solve` tal cual). `edCheck`: `r.false` = las que no se cumplen o la mentira si es verdad; `multi` si salen 2+ soluciones (aunque alguna hipótesis agote el presupuesto), luego `big`, `none`, `ok`/`other`. Dificultad con `estimateDiff` sin la mentira. Tarda unos pocos ms.
- **Generar / Completar:** `edAuto` manda el arma fija a `generateCustom` (`opts.weapon` con `cell`) y no manda la mentira como fija; después la vuelve a poner y `edLiarFix` añade declaraciones de la reserva hasta que, sea cual sea la falsa, solo quepa la solución del autor (como el bucle del generador). «Completar» con mentiroso y verdaderas ya únicas solo hace `edLiarFix`.
- **Partir del código de un caso:** `edFromGame` conserva el arma (`g.weapon`) y el mentiroso (`liar` = quien dice la declaración `lie`); sus declaraciones y reserva se quedan. (Testigo y pistas, desde la entrega 5.)
- **Probar:** `edPlay` lleva `opts.liar` y el hueco del arma en `S.place`; la pestaña Probar muestra las mecánicas (`edMechTxt`).
- **Motor** (no cambia ningún caso: `version1_igual.js` con 63 casos de v1 y los mismos con `v:2`, 0 distintos): `generate0` acepta `opts.weapon={name,icon,cell}` (arma fija; el antiguo `weapon:true` sigue igual), `generateCustom` lo pasa, y `solve` también rellena `sols` cuando hay arma.
- **Comunidad:** el caso publicado lleva `c.mech`; `comCase` lo sanea (arma solo de `ED_WEAPONS` y casilla en rango; mentiroso 1..N−1; `comClue` admite `p`/`q` = N solo con arma y en los tipos de arma, y `lie` solo con mentiroso; exactamente una mentira; todas ciertas salvo la mentira, que debe ser falsa; `edSolveM` con solución única que es la del autor). `comSig` añade `c.mech` solo si existe (las huellas de los casos ya publicados no cambian). Las letras de las mecánicas (`comMec`: A, M…) viajan en el miniplano, `m.mc`, porque el Apps Script v3 devuelve `m` tal cual en la acción `comunidad`: no hace falta tocar el script. La lista y la ficha muestran las etiquetas (`comMecTags`, clase `.mecb`). `comPlay` pone `opts.liar` y `G.comMec`.
- **Cuaderno:** las entradas de la comunidad guardan `mec` (letras, '' si no hay) al abrir, al cerrar y al guardar desde la ficha (`comKeep`); `nbInfo` las usa y el filtro «Mecánica» las encuentra (también «Sin mecánicas» para las que tienen `mec`; las antiguas, sin el campo, no salen en ese filtro).
- Pruebas: final de `creador_flujo.js` (arma, casillas válidas, mentira a mano, regenerar, completar con mentiroso, Personas con arma, probar y ganar) y de `com_claude.js` (abrir `AM-ME-1947-04242` en el creador, publicar, etiquetas, jugar, filtro del cuaderno, casos manipulados rechazados).

## Mecánicas en el creador: lo que hay (entrega 5)

Testigo y pistas físicas, en `mecanicas.js` (segunda mitad, tras «Entrega 5»), con ganchos en `creador.js`, `declaraciones.js`, `comunidad.js` y `engine.js`. Mismo esquema que la entrega 4.

- **Datos:** `c.mech.wit={cell,name,g,av}` y `c.mech.ev=[{p,trait,cell,k:'adj'|'room'}]` (máx. `ED_EVMAX`=3; el número del indicio es su posición+1). `edMechTidy` borra `c.mech` si no queda nada. `edGame` pone `g.witness` (siempre que haya testigo, aunque no esté colocado, para poder redactar sus frases) y, si está colocado, el objeto `'testigo'` en `g.obj` (así el solucionador ya no deja a nadie en su casilla y se dibuja como en el juego); y `g.evidence` con `label`/`gen` sacados de `TRAITS`.
- **Testigo:** interruptor en «Mecánicas»; nombre con artículo (chips con `WIT_NAMES` del entorno, el vestuario y los genéricos: `edWitNames`), sexo y retrato (🎲). Se coloca tocando el plano (`edWitCells`: en el mapa, sin muebles, libre de personas, arma e indicios y fuera de la sala de la víctima). Sus declaraciones (`t:'wit'`, `p` = a quién vio, `k` = room/near/row/col con `neg`, o n/s/w/e sin `neg`) se escriben en la hoja guiada eligiendo la ficha «Testigo» como quien lo dice (`wm` en `edClueSheet`; «¿A quién vio?», «¿Qué dice?», «Lo vio / Asegura que no»; valores verdaderos con `edWitDef`), o las genera el generador. En «Declaraciones» salen agrupadas bajo su polaroid (`edWitP`). Al quitarlo se borran sus declaraciones.
- **Pistas físicas:** interruptor; «+ Añadir un indicio» (`edEvAddSheet`) lista solo los rasgos que tiene un único sospechoso en su retrato (`edTraits`, sobre `TRAITS`, como el generador); si no hay, «Dar un rasgo propio a alguien» (`edGiveTrait`) cambia al azar el retrato de un sospechoso sin estropear los indicios que ya hay. Cada indicio: tipo «su dueño, alrededor» (`adj`, distancia de rey ≤1) o «en esa habitación/zona» (`room`), y casilla tocando el plano (`edEvCells`: libre, sin nada que bloquee y que cumpla el tipo). Sus declaraciones `t:'ev'` no se escriben: `edEvSync` las rehace desde `c.mech.ev` en cada `edCheck` (y tras generar) y nunca pasan a la reserva; en «Declaraciones» salen en un grupo sin ✎/✕. Los indicios se dibujan en el plano del editor (`edBoardHTML`).
- **Comprobación** (`edWitIssues`, desde `edMechIssues`): testigo con nombre, colocado, en casilla libre, sin muebles y fuera de la sala de la víctima; declaraciones del testigo sin testigo; pistas activadas sin indicios; cada indicio con rasgo y dueño válidos, rasgo que siga siendo solo de su dueño (si cambia un retrato, error con el motivo), sin repetir rasgo ni casilla, colocado en casilla libre que cumple su tipo; la mentira no puede ser del testigo ni un indicio. Con mentiroso, `edSolveM` prueba también las del testigo y los indicios como la falsa, igual que el generador.
- **Plano:** con la herramienta Personas no se puede poner a nadie (ni el arma) en la casilla del testigo o de un indicio; con Muebles, nada en la del testigo ni algo que bloquee en la de un indicio; al sacar una casilla del mapa se descolocan. «Colocar al azar» evita esas casillas, descarta soluciones con el testigo en la sala de la víctima y recoloca los indicios que dejen de valer. `edResize` traslada sus casillas.
- **Generar / Completar:** `edAuto` manda `opts.wit` (objeto con `cell`) y `opts.ev` (array) a `generateCustom`; no manda las `ev` como fijas. Motor: `generate0` con `opts.wit.cell` o `opts.ev` array usa los del autor; con `wit:true`/`ev:true` sigue exactamente igual (`version1_igual.js`: 63 casos de v1 y los mismos con `v:2`, 0 distintos).
- **Partir del código de un caso:** `edFromGame` conserva testigo (con sus declaraciones y reserva) e indicios. (Coartadas, «una hora antes» y contrarreloj, desde la entrega 6; ya no hay aviso.)
- **Comunidad:** `comCase` sanea `mech.wit` (casilla, nombre ≤34 sin `<>`, sexo, retrato con `comAv`) y `mech.ev` (1–3; dueño 1..N−1, rasgo de `TRAITS`, casilla, tipo); motivo 15/16 si no. `comClue` admite `t:'wit'` solo con testigo (sin `lie`, sin `neg` en n/s/w/e). Las `ev` que lleguen se descartan y se rehacen con `edEvSync`. Después, como siempre, `edIssues` y solución única. `comMec` añade T y P (etiquetas y filtro del cuaderno). El nombre del testigo pasa por el filtro de palabras. No hace falta tocar el Apps Script.
- CSS nuevo al final de la cabecera: `.edev`, `.edevh`, `.edevw` y los retratos de `.edadd`.
- Pruebas: final de `creador_flujo.js` (desde `TP-ME-1947-04242`; testigo a mano con casilla no válida, nombre, declaración falsa que no se deja guardar, pistas sin indicios, rasgo propio, dos indicios, generar, completar, persona sobre el testigo, probar y ganar, retrato que rompe un indicio) y de `com_claude.js` (publicar `TP`, etiquetas, jugar, filtros T y P del cuaderno, 10 manipulaciones).

## Mecánicas en el creador: lo que hay (entrega 6)

Coartadas, «una hora antes» y contrarreloj, en `mecanicas.js` (última parte, tras «Entrega 6»), con ganchos en `creador.js`, `declaraciones.js`, `comunidad.js`, `ui.js` y una línea en `engine.js`. Mismo esquema que las entregas 4 y 5.

- **Coartadas** (`c.mech.alibi=1`): igual que en el juego, son declaraciones `{t:'same',p,q,neg:false,alibi:1}` en `c.clues` (dos inocentes en la misma sala a la hora del crimen; no necesitan segunda posición). Máx. `ED_ALMAX`=3. Al activarlas se añade una pareja al azar; «+ Añadir una coartada» (`edAlibiSheet`) lista solo las parejas de inocentes que comparten sala (`edAlibiPairs`). En «Declaraciones» van en su grupo «Coartadas» (solo ✕). «Colocar al azar» intenta mantener juntas a las parejas con coartada.
- **Una hora antes** (`c.mech.hora={at:[casilla a las 22:00 por persona, -1 = no se dice]}`, `at[0]` siempre -1): el **Plano** tiene un conmutador «23:00 · el crimen / 22:00 · una hora antes» (`edHour`). En el modo 22:00 no hay herramientas: se elige a un sospechoso (`edWho2`) y se toca una casilla marcada en azul (`edHoraCells`: en el mapa, sin nada que bloquee, en su sala de las 23:00 o en una contigua (`edRadj`, la misma adyacencia que `G.radj`) y sin otra persona a esa hora); el tablero sale en penumbra con un círculo «23:00» donde estaba a la hora del crimen (`edHoraBoardHTML`, `edBoardHTML(...,{h22,ghost})`). A las 22:00 no se exige una persona por fila y columna: el juego solo usa la sala. Cada persona colocada da la declaración `{t:'was',p,R}`, que `edWasSync` rehace en cada `edCheck` (nunca pasa a la reserva ni se edita a mano). Al activarla se colocan tres al azar (`edHoraRand`). Si al mover a alguien a las 23:00 su casilla de las 22:00 deja de valer, se le quita y se avisa (`edHoraFix`); «Colocar al azar» la recoloca; al sacar una casilla del mapa se descoloca.
- **Contrarreloj** (`c.mech.reloj={kill,kd,kiv}`): `kill` = orden de las muertes (todos los inocentes; `edRelojTidy` lo mantiene al día si cambia el asesino), `kd` = quienes dejan escritas sus declaraciones al morir (como `G.kd`), `kiv` = segundos entre muertes (por defecto `10N+30`, como el juego). En «Mecánicas»: lista con ↑/↓, «Deja escritas sus declaraciones», intervalo y «Ordenar automáticamente» (`edRelojAuto`: el algoritmo de `setupReloj` partiendo del orden actual). `edRelojSteps` comprueba como `setupReloj` (sin la mentira, con `unique` y los muertos como `given`; quedan las del testigo, indicios, coartadas y 22:00) que tras cada muerte menos la última hay una sola solución; si no, `edCheck` da el estado `reloj` («⚠ La contrarreloj no se sostiene»), que impide probar y publicar. Tras «Generar» con un orden que no se sostiene, se reordena solo.
- **Comprobación** (`edE6Issues`, desde `edMechIssues`): coartadas activadas sin ninguna, de más, mal hechas o como mentira; «una hora antes» sin nadie colocado, fuera del mapa, sobre algo que bloquea, dos en la misma casilla o en una sala que no es la suya ni contigua; orden de muertes incompleto.
- **Partida:** `edGame` pone `g.opts.alibi/hora/reloj` y `g.kill`, `g.kd`, `g.kiv`, `g.night=0`; `edPlay` y `comPlay` conservan `g.opts` (sin modo relajado con contrarreloj). `lostReloj` en una prueba del creador no toca cuaderno ni estadísticas y ofrece «Jugarlo otra vez / Volver al editor»; en la comunidad, «Jugarlo otra vez / Casos de la comunidad». `edWin` y `comWin` muestran los puntos de la contrarreloj.
- **Generar / Completar:** `edAuto` manda siempre como fijas las coartadas y las de las 22:00; si hay coartadas activadas y ninguna escrita, pide `alibi:true` al generador (`generateCustom` ahora lo pasa a `generate0`; solo lo usa el creador).
- **Partir del código de un caso:** `edFromGame` conserva las coartadas y convierte cada `was` en una casilla de esa sala (la más cercana a su sitio de las 23:00); con R, el código del creador llama a `setupReloj` sobre el caso generado, así que el orden de muertes es exactamente el de la partida.
- **Comunidad:** `comCase` sanea `mech.alibi`, `mech.hora.at` (N enteros de -1 a N²−1; motivo 17) y `mech.reloj` (`kill`/`kd` sin repetir, de 1..N−1, `kd` dentro de `kill`, `kiv` 30–900; motivo 18); `comClue` admite `alibi` solo en `same` sin `neg` y con coartadas activadas; las `was` que lleguen se descartan y se rehacen con `edWasSync`. Tras la solución única, el orden tiene que ser de todos los inocentes y sostenerse (motivo 19). `comMec` da las letras en el orden de los códigos (A M R T P C H); etiquetas y filtro del cuaderno ya las conocían. No hace falta tocar el Apps Script.
- CSS nuevo al final de la cabecera: `.edhour`, `.edboard.h22`, `.edalh`, `.edhrp`, `.edkills`, `.edkill`, `.edkt`, `.edkd`, `.edkb`.
- Motor: solo `generateCustom` cambia (pasa `alibi`); `version1_igual.js`: 63 casos de v1 y los mismos con `v:2`, 0 distintos.
- Pruebas: final de `creador_flujo.js` (abrir `RCH-ME-1947-04242` y comprobar que el orden es el de la partida, activar las tres en un caso de semilla 02222, orden que no se sostiene y reordenar, ↑/↓ y `kd`, plano a las 22:00 con casilla no válida, mover a alguien a las 23:00, generar, probar, una muerte, ganar y perder) y de `com_claude.js` (publicar `RCH`, etiquetas, jugar con el mismo orden de muertes, filtros R, C y H del cuaderno, 12 manipulaciones).

## Añadidos del 5 al 8 de diciembre de 2026 (chat original)

- **Ventanas en móvil:** el observador que ancla los modales largos (ui.js) deja `margin-top` en `#mbox`; `unAnch()` lo limpia al cerrar. Era el fallo de «el creador no se abre o sale fuera de la pantalla».
- **Fuera del mapa en el creador** (herramienta «Fuera del mapa»):
  - `c.outT` (N×N): suelo de cada casilla exterior. Admite una clave de `OUT_CAT` (render.js: césped, prado, bosque, arboleda, musgo, páramo, arena, agua, mar, nieve, adoquín, asfalto, tejados, cielo) o `'t:'+id` de una baldosa propia.
  - `c.outO` (N×N): objeto de cada casilla exterior. Admite cualquier objeto no pisable, propios incluidos. `null` es decoración automática, `''` es vacía. Lista de sugeridos en `ED_OUTOB` (creador.js).
  - Una casilla con suelo u objeto propio pierde la decoración automática.
  - Se pasa a `G.outT`/`G.outO` en `edGame` y `comCase` lo sanea.
- **23 objetos de exterior no pisables** (diario.js, después del primer bloque de `OB`):
  - Vehículos: `cocheX`, `furgoneta`, `moto`, `bicicleta`, `tractor`, `carruaje`.
  - Árboles y plantas: `abeto`, `olivo`, `sauce`, `cactus`, `rosal`, `girasoles`, `setas`, `helechos`, `calabazas`.
  - Mobiliario de exterior: `poste`, `hidrante`, `cabina`, `columpio`, `colmenas`, `abrevadero`, `carretilla`, `buzon`.
  - Su versión pixel se generó desde el dibujo vectorial (al final de px.js).
  - **Regla del usuario:** ningún objeto puede llamarse como una zona; por ejemplo, «banco de parque» chocaba con la zona «parque» y ahora es «banco de madera». También: «mesa de billar» y «mesa de muestras».
- **Estilo de cada caso del creador** (`c.est`):
  - Se elige en la pestaña Historia, entre todos los estilos o «El de cada jugador».
  - El editor y «Probar» se ven con ese estilo (`edStyle`).
  - El caso publicado se juega siempre con él (`forceTheme` en `comOpen0`).
  - Al salir se vuelve al estilo propio.
- **Partir del código de un caso** (hoja «Partir de un caso generado»): abre en el creador cualquier código, también el del día, con su versión, sus mecánicas y su estilo.
- **Miniaturas:**
  - «Tus casos» se dibuja con el estilo del caso (`withStyle` en creador.js).
  - La comunidad muestra el plano real sin peones, cadáver ni arma (`comThumbs`, `comThSVG`, `comCase(raw,true)` sanea sin resolver).
  - En GitHub la lista no trae el caso completo, así que cada miniatura se pide al verse, de dos en dos (`comFetch`).

## Portada: Opciones y cuaderno (9-12-2026)

- La portada tiene ahora: Caso del día, Nuevo caso, Comunidad | Creador de casos, Cuaderno | Opciones. Estilo, Reglas y Estadísticas ya no están en la portada: van dentro de **Opciones** (`go('opts')` en ui.js, por este orden: Estilo, Reglas, Estadísticas, Idioma).
- **Idioma** (`go('lang')`): marcador de posición para la traducción. `LANGS` (junto a `THEMES_UI` en ui.js) = `[código, nombre, descripción, disponible]`; solo `es` está disponible, inglés, portugués e italiano salen desactivados con «Próximamente». La elección se guarda en `murdoku-idioma` (`LANG_K`, `langNow()`), aunque todavía no cambia nada. Al traducir, poner su cuarto campo a 1.
- **Posición de las ventanas en móvil (9-12-2026):** el observador que ancla los modales (`tallF` en ui.js) solo las coloca junto al toque cuando el marco es más alto que la pantalla (escritorio dentro de claude.ai). En móvil se centran en lo que se ve, también al cambiar de subventana; antes se centraban en el punto tocado y, como Opciones está abajo, salían cortadas.
- Al cambiar de estilo dentro de Opciones se conserva la pila de ventanas (el «‹ Volver» sigue llevando a Opciones).
- **Botón del cuaderno** (`.hm.nbk`, con `.nbk-sp` lomo o espiral, `.nbk-lb` etiqueta y `.nbk-el` goma): tiene forma de cuaderno y cambia con el estilo. CSS al final de la cabecera de `dev/murdoku.html` (bloque «botón Cuaderno de detective»): clásico = piel granate con filete dorado y cinta; cine negro = libreta negra con goma, etiqueta mecanografiada y sello «CONFIDENCIAL»; pastel = espiral a lunares con cinta adhesiva; cyberpunk = tableta de datos con pantalla de neón; retro 80 = carpesano de neón con rejilla y cierre; pixel = cuaderno de 16 bits; acuarela = cuaderno de bocetos con manchas. Los estilos del diario usan el genérico de piel marrón (la portada siempre se ve con el estilo propio).
- **Hojas del cuaderno** (pantalla Cuaderno): cada ficha (`.nb .nbc`) parece una hoja de cuaderno del estilo activo, solo con CSS al final de la cabecera (bloque «fichas del cuaderno como hojas»): renglones y margen con variables (`--pp` papel, `--rl` renglón, `--mg` margen, `--ml` posición del margen, `--hl` agujeros), agujeros o espiral con `::before`, y cinta o clip sobre la foto con `.nbp::before`. Clásico = papel envejecido con doble margen y esquina de álbum; cine negro = bloc amarillo con cabecera encolada y clip; pastel = espiral con renglones azules y cinta; cyberpunk = cuadrícula de neón; retro 80 = renglones de neón y agujeros; pixel = papel de 16 bits (recolorea los textos); acuarela = cuaderno de bocetos con manchas y espiral. Por debajo de 400 px se estrecha el margen y se encoge el código.
- **Ojo con Pastel en modo oscuro:** `cozy` usa `light-dark()` en `:root`, así que con el móvil en modo oscuro `--ink` es casi blanco. Todo lo que se pinte sobre papel claro en Pastel necesita color de letra fijo (las hojas del cuaderno lo fijan a `#2b2028`, también en sus botones). Probar siempre con `emulateMediaFeatures([{name:'prefers-color-scheme',value:'dark'}])`.
- No toca el motor ni el dibujo: los dos primeros `<script>` salen idénticos.

## Personajes secretos: Daniel y Lucía (easter egg, 9-12-2026) · versión 3 del generador

- **Retratos fijos** (render.js, `EE_PJR`, antes de `avatarSVG`). **Daniel:** pelo `entradas`, cara `ancha`, barba `barbalarga` (pocas canas, boca a la vista), nunca gafas. **Lucía:** pelo `lucia` (largo, liso, castaño oscuro, raya al medio), cara `redonda` y gafas de pasta rectangulares `gafasL`, siempre rojo granate (`#8e1b2c`). Cada uno tiene ropa propia en cada estilo (`ropa`): Daniel con ropa masculina (tweed, abrigo y bufanda, camisa, cuadros rojos en retro 80, camisa vaquera, capa, chaleco…) y Lucía con ropa femenina (vestido `vestidoL`, sin las líneas del pecho de `dress`, que también sustituye a `dress` en pixel y cyberpunk; cuerpos propios más detallados: `blusaL` en clásico (chaqueta con blusa de chorreras, cuello de encaje y camafeo), `trenchL` en cine negro (gabardina cruzada con cinturón y pañuelo rojo) y `floresL` en acuarela (vestido de flores con escote de encaje y lazo), `peterL` en pastel (rebeca con cuello bebé y colgante de corazón), `ochentaL` en retro 80, `magaL` en pixel (túnica de maga con ribetes dorados y gema), `cyberL` en cyberpunk (chaqueta con circuitos de neón), `arquiL` en plano (camisa con lápices y plano en la mano), `victoriaL` en grabado (cuello alto de encaje), `goticaL` en gótico (gargantilla y corsé) y `oesteL` en western (chaqueta con flecos, camisa de cuadros y pañuelo). En pixel y cyberpunk usa su ropa propia, no la de `pixelize`/`cyberize`; rebeca, chaqueta universitaria en retro 80, vestido victoriano en grabado y gótico, camisa vaquera en western…). En pixel los viste `pixelize` y en cyberpunk `cyberize` (Daniel con ojo biónico `ojocyber`; Lucía con sus gafas y pendientes). Conservan los accesorios de rasgo que no chocan con el retrato (pipa, monóculo, perlas, estetoscopio, banda) y quitan las demás gafas (`EE_GAFAS`).
- **Peones:** si no son la víctima, Lucía lleva siempre el peón morado (`#9a4fb0`) y Daniel el verde (`#3f9a5c`). `eeTint(P)` (render.js) cambia el color con quien lo tuviera; se aplica en `newGame`, `resume` y `edPeople` (creador y comunidad). Es solo dibujo: no toca la generación.
- **Cuándo salen:** cualquier persona cuyo nombre o rótulo sea la palabra «Daniel» o «Lucía/Lucia» (`eeFind`) se dibuja con su retrato: casos normales, el del día, la comunidad, el creador… Lo decide `avatarSVG` por el nombre; los datos del caso no cambian. Excepción (`eeClash`): en casos de las versiones 1 y 2, si hay un indicio de un rasgo visible (`EE_VIS`: barba, bigote, gafas, pelo largo, rizado, moño) que choca con el retrato, sale con su retrato normal. `window.eeTraits()` (ui.js) da los indicios del caso en juego (`G.evidence`) o del creador (`ED.mech.ev`).
- **Versión 3 del generador** (`GEN_V3=20261210`, `genV()` devuelve 3, código con **3** detrás del nivel: `TP-ME3-1947-04242`). Todo lo que antes miraba `v===2` ahora mira `v>=2`. Novedad (`eeOk`, engine.js, y `edTraits` del creador): si en el reparto está Daniel o Lucía, un indicio de un rasgo que se ve en su retrato (Daniel: barba o bigote; Lucía: gafas o pelo largo) solo puede ser suyo, y nadie más puede mostrar ese rasgo; y nunca suyo si su retrato no lo tiene. En 1050 casos de prueba con pistas físicas, 0 choques.
- **Casos con ellos a la fuerza** (`opts.dani` / `opts.lucia`, `eeCast(G,S)` en engine.js con `EE_PJ`, justo después de crear el reparto y sin gastar sorteos). Convierte en el personaje a un sospechoso del mismo sexo; prefiere a quien ya tiene su inicial. Si la inicial la tiene otra persona, le cambia el nombre por otro del mismo sexo con una inicial libre. Si no hay nadie de ese sexo, cambia el sexo de alguien (y su oficio). El código lleva **D** y/o **L** detrás del nivel y la versión: `HOM-ME3D-…`, `HOM-ME3L-…`. `parseCode` lee `^([A-Z]{2})([23]?)(D?)(L?)(A?)$`.
- **Códigos secretos:** `DANIEL` abre `EE_CODE` = `HOM-ME3D-1930-17022` y `LUCÍA` (o `LUCIA`) abre `EE_CODE_L` = `HOM-ME3L-1930-01011`.
- **Caso del día** (solo con la versión 3): Daniel el 17 de febrero (`EE_DAYS`), Lucía el 1 de enero (`EE_DAYS_L`) y los dos el 3 de diciembre, aniversario del juego.
- **Caso de amor** (`opts.amor`, el 3 de diciembre, `AMOR_DAY`): solo cambia el texto, no la generación. Es una historia de amor entre Lucía y Daniel: introducción, cierre, lo que hacía la víctima y el móvil salen de `AMOR` (ui.js, junto a `MOTIVES`; `amorOn(G)` exige que estén los dos). El móvil depende de quién es el asesino (`amorMot`: Daniel, Lucía u otra persona). La portada lo anuncia como «un crimen pasional en…». El código lleva una **A** al final del nivel: `T-CE3DLA-1773-86139`.
- Pruebas: `version1_igual.js` contra la versión anterior da 0 distintos (v1 y v2), y creador_flujo, com_claude y calidad_generador pasan sin errores. Ojo: `engine.js` y `render.js` comparten el ámbito global, así que no se pueden declarar dos `const` con el mismo nombre (por eso `EE_PJ` y `EE_PJR`).

## Ideas y decisiones pendientes

- **Semana de prueba:** desde el 8-12-2026 el usuario prueba el juego una semana para ver si le falta algo. Hasta entonces, solo arreglos y mejoras que pida.
- **Idiomas:** inglés, portugués e italiano, al final del proyecto y después de la semana de prueba. Ya existe el selector en Opciones (ver «Portada: Opciones y cuaderno»). Es una tarea grande: textos de la interfaz, plantillas de declaraciones con género y artículos, nombres, historias y frases del generador. Se hará en varios chats con un plan previo. Las frases del generador forman parte del caso, así que habrá que decidir cómo se traducen sin cambiar los códigos.
- **Nombre:** «Murdoku» existe como marca (hay libros y una solicitud de marca en EE. UU. de marzo de 2026). Al usuario le gusta **Kuadricidio**, pero no ha decidido nada y no hay que renombrar sin que lo pida. Si se renombra: título del artefacto, `<title>`, logo, manifest, textos y avisos de la portada. Las claves de `localStorage` se quedan como están para no perder datos.

## Pruebas

`dev/herramientas/pruebas/` tiene ejemplos con puppeteer-core y Chrome (rutas absolutas del entorno original: ajustar `executablePath`, la ruta de `node_modules` y los ficheros de fuentes de @fontsource). Para el caso diario, en una copia de depuración: `await __dbg.ng('diario',{seed:4242},'bosque')` con el estilo puesto antes con `applyTheme('grabado',false)`. Para depurar se inyecta en una copia del HTML un objeto `window.__dbg` sustituyendo `function draw(){` por `window.__dbg={g:()=>G,s:()=>S,draw:()=>draw(),ng:(d,o,sc)=>newGame(d,sc||"",o)};function draw(){`.

Las pruebas usan `/tmp/pp/node_modules/puppeteer-core` y `/usr/bin/google-chrome`; `com_gh.js` necesita una copia de `gas.js` en `/tmp/pp/gas.js`.

Copias de depuración: `dev/herramientas/pruebas/copia_depuracion.sh` (crea `/tmp/dbg.html` y `/tmp/dbg_gh.html` con `__dbg`, incluido `__dbg.ev(código)` para evaluar dentro del bloque de `ui.js`). Comunidad: `com_gh.js` (dos jugadores contra el Apps Script real ejecutado en node con `gas.js`; publicar, palabra prohibida, explorar, filtros, ficha, jugar, continuar tras recargar, valorar, abrir por código, cuaderno, favoritos, retirar desde la hoja; con `node com_gh.js /ruta/al/script_viejo.gs` prueba el modo sin acción `comunidad`) y `com_claude.js` (base de datos falsa con dos usuarios y el dueño; moderación).

Creador de casos: `dev/herramientas/pruebas/piezas_flujo.js` (entrega 2: pinta un mueble y una baldosa con una galería falsa en memoria, los coloca, escribe declaraciones guiadas con frase propia, completa, añade ambiente, juega y cambia de estilo) y `dev/herramientas/pruebas/creador_flujo.js` recorre el editor entero (generar, varias soluciones, añadir, solución distinta, regenerar, probar y ganar). Para comprobar que el motor no cambia los casos existentes, comparar `generate(...)` de la versión anterior y la nueva en node (`vm`) con el primer `<script>` de `dev/murdoku.html`.
