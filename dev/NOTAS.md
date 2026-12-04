# Murdoku · notas para seguir trabajando

Juego web en español de puzles de asesinato tipo sudoku. Una persona por fila y por columna; las declaraciones permiten deducir dónde estaba cada cual, y quien comparte habitación con la víctima es el asesino.

## Dónde vive

- **GitHub Pages (versión principal, instalable):** repositorio `Mr-Santazos/murdoku`, rama `main`. Se sirve `index.html` de la raíz más `manifest.json`, `sw.js` (caché `murdoku-v2`, la página va primero por red) y los iconos.
- **Artefacto de claude.ai:** slug `ce9c1dc3-5fee-44b6-baa0-3056dc06be4b`, título «Murdoku: ¿quién lo mató?», icono `Search`, compartido públicamente. Se publica `dev/murdoku.html` como `index.html` (publish_files, modo patch, `shared_live: public`, `artifact_title` igual al título). Pedir la versión actual con get_artifact antes de publicar.
- **Ranking y nube:** hoja de Google con Apps Script (`dev/gh/Codigo.gs`, instrucciones en `dev/gh/INSTRUCCIONES.txt`). La URL de la aplicación web está en `dev/build_gh.py` (variable `U`) y acaba en `SHEETS_URL` dentro de `index.html`.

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
  - `creador.js`: el creador de casos (editor, comprobación en vivo, prueba). `build.py` y `build_gh.py` lo meten **dentro del bloque principal de `ui.js`**, justo antes del `start();` final, para que vea `G`, `S`, `store`, `sheet`, `layout`, etc.
- Orden de los scripts: motor = `ob_old` + `ob_new` + `engine` + `data2` + `diario`; dibujo = `px` + `render` + `estilos`; interfaz = `ui` (con `creador` dentro). Lo que se declara con `const` dentro de `ui.js` vive en un bloque y no se ve desde los otros scripts (por eso `DAILY_STYLES` está en `estilos.js`).
- **La cabecera HTML y TODO el CSS** están al principio de `dev/murdoku.html`, hasta `<script id="eng">`. `build.py` reutiliza esa cabecera; para tocar estilos se edita esa parte de `dev/murdoku.html` y se reconstruye.
- `build_gh.py` toma `ui.js` y le cambia el bloque del ranking de Claude por el de Google Sheets (lo saca de `dev/gh/ui_gh.js`, la versión anterior ya construida), añade el botón de instalar, el service worker y los favoritos en la nube (`cloudFavs`).
- El primer `<script>` (motor) se ejecuta también en un Web Worker para generar casos sin bloquear.

## Forma de trabajar acordada con el usuario

- Todo en español. El usuario prueba sobre todo desde el móvil (Android, Brave).
- Cada cambio se entrega primero y **solo se publica y se sube cuando el usuario lo dice** («Publica y sube»). Entonces: publicar el artefacto y hacer commit + push a `main`.
- Commits firmados como `Claude <noreply@anthropic.com>`.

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

## Estilos

`clasico`, `noir`, `cozy`, `cyber`, `retro`, `pixel` (lista `THEMES_UI` en ui.js, los que el jugador puede elegir) y los exclusivos del diario `acuarela`, `plano`, `grabado`, `gotico`, `western` (`DAILY_STYLES`, en estilos.js; no salen en el selector, solo se aplican con `applyTheme(t,false)` al jugar el diario o abrir su código). Cada estilo tiene:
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

## Creador de casos y casos de la comunidad (plan acordado; entrega 1 hecha)

Tres entregas, cada una en un chat nuevo. Todo el texto nuevo en español (los idiomas se harán al final, cuando el juego esté terminado: inglés, portugués e italiano).

1. **Editor de casos** (HECHA, ver abajo)
   - Desde la portada o «Nuevo caso». Cómodo en móvil.
   - Tamaño del tablero; pintar habitaciones o zonas (interior y exterior, con los suelos existentes); colocar muebles y objetos de `OB`/`DECO`; marcar casillas fuera del mapa.
   - Víctima, sospechosos (nombre, oficio, avatar), historia y título.
   - Opción «Generar caso» desde una semilla para partir de algo y retocarlo.
   - Declaraciones automáticas con el generador existente.
   - Comprobación en vivo con `solve`/`unique`: solución única, varias soluciones (mostrar una alternativa) o contradicción. Dificultad estimada con `deduce`.
   - Probar el caso antes de publicarlo.
2. **Pintor de piezas y declaraciones guiadas**
   - Muebles en lienzo de 20×20 y baldosas de suelo de 12×12, con la paleta de 32 colores (`PXPAL`), lápiz, goma, relleno, espejo y deshacer. Se guardan en el formato comprimido de `px.js`.
   - Cada pieza lleva nombre con artículo y género («una tetera») y si se puede estar encima o bloquea.
   - Se ven en pixel en todos los estilos.
   - **Galería compartida:** las piezas creadas quedan disponibles en el editor para cualquier autor. Se guardan una vez en la hoja (colección propia) y los casos las referencian por id.
   - Declaraciones a mano «guiadas»: el autor elige el tipo en menús (persona, relación, objeto, habitación u otra persona). El juego redacta la frase y el autor puede reescribirla con sus palabras sin cambiar la lógica. La comprobación en vivo sigue funcionando.
   - Botón «Completar automáticamente» para las que falten.
   - Frases de ambiente opcionales de texto libre, que no cuentan como pista y se muestran diferenciadas.
3. **Comunidad**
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
- Sin mecánicas (arma, testigo…) en los casos creados, de momento.

## Pruebas

`dev/herramientas/pruebas/` tiene ejemplos con puppeteer-core y Chrome (rutas absolutas del entorno original: ajustar `executablePath`, la ruta de `node_modules` y los ficheros de fuentes de @fontsource). Para el caso diario, en una copia de depuración: `await __dbg.ng('diario',{seed:4242},'bosque')` con el estilo puesto antes con `applyTheme('grabado',false)`. Para depurar se inyecta en una copia del HTML un objeto `window.__dbg` sustituyendo `function draw(){` por `window.__dbg={g:()=>G,s:()=>S,draw:()=>draw(),ng:(d,o,sc)=>newGame(d,sc||"",o)};function draw(){`.

Creador de casos: `dev/herramientas/pruebas/creador_flujo.js` recorre el editor entero (generar, varias soluciones, añadir, solución distinta, regenerar, probar y ganar). Para comprobar que el motor no cambia los casos existentes, comparar `generate(...)` de la versión anterior y la nueva en node (`vm`) con el primer `<script>` de `dev/murdoku.html`.
