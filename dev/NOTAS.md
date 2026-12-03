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
  - `px.js`: sprites del estilo Pixel ya codificados (`PXS`) y su paleta (`PXPAL`, Endesga 32).
  - `render.js`: dibujo del tablero (`boardSVG`), avatares (`avatarSVG`, `cyberize`, `retroize`, `pixelize`), estilos del tablero (`BT`, `setBoardTheme`), peones y cadáver.
  - `ui.js`: toda la interfaz (inicio, menús, partida, cuaderno, estadísticas, ranking, códigos de expediente, cuaderno y favoritos).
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
- Nivel: FA, ME, DI, y los especiales (OE, NI, RA, NU, MS, VI, CM, NQ, SB, LP, CA, RM, FO, NR, AC). Tabla `LV_CODE` en ui.js.
- Año → estilo (`CODE_YEARS`): clásico 1887–1939, cine negro 1940–1959, acogedor 1960–1979, retro 80 1980–1989, pixel 1990–1999, cyberpunk 2077–2099. Al abrir un código se juega con ese estilo y al salir se vuelve al del jugador.
- Semilla: 5 cifras, de 00001 a 99999.
- Los casos por capítulos no tienen código.

## Estilos

`clasico`, `noir`, `cozy`, `cyber`, `retro`, `pixel` (lista `THEMES_UI` en ui.js). Cada estilo tiene:
- una entrada en `BT` (render.js) para el tablero;
- un bloque CSS `body.t-<estilo>` en la cabecera;
- opcionalmente, reestilizado de sospechosos (`cyberize`, `retroize`, `pixelize`), detectives propios (`detCyber`, `detRetro`, `detPixel`) y etiquetas en `DET_SETS`.

Estilo Pixel: los muebles se pixelaron automáticamente con `dev/herramientas/pixel/gen.js` (cuadrícula de 20×20, paleta de 32 colores, contorno), luego `shade.py` añade luces y sombras. El script final que genera `px.js` está descrito en el historial; `sheet.py` hace una hoja de contactos para revisarlos. Los avatares se pixelan en el navegador al aparecer (`pxAvatar`, MutationObserver sobre `svg.pxa`).

## Cuaderno y favoritos

- Cada caso se apunta al empezar (`bookOpen`), se marca resuelto (`addNotebook`) o «Huyó» en la contrarreloj (`bookMark('lost')`). Clave local `murdoku-cuaderno`.
- Favoritos: estrella por caso; en la versión de GitHub se guardan en la colección privada `favoritos` de la hoja (documento = id del jugador). El «código de recuperación» es id+clave del jugador (72 caracteres hexadecimales) y permite recuperarlos en otro navegador.

## Pendiente: nuevo caso diario (plan aprobado por el usuario)

Objetivo: un caso sorpresa cada día, resoluble en 5–10 minutos, que cambie de estilo, de forma de mapa y de entorno, con narrativa a juego.

1. **Entrega 1:**
   - generador de mapas exteriores con contorno irregular (L, isla, valle) y zonas en lugar de habitaciones;
   - entornos **Bosque** (claro, cabaña, arroyo, pinar, campamento) y **Aldea** (plaza, pozo, herrería, huerto, iglesia);
   - objetos nuevos: árboles, rocas, pozo, cabaña, hoguera, tocón, valla, etc. (dibujarlos en SVG como los de `ob_new.js`; los sprites pixel se generan con las herramientas);
   - suelos nuevos: hierba, tierra, adoquín, arena, agua no pisable;
   - narrativa por entorno: víctima, oficios de los sospechosos, introducción;
   - ajuste de duración: tablero de unos 7×7 y 6 personas; quedarse con casos que se resuelvan sin tanteo y con un número de pasos acotado (usar `deduce`);
   - códigos: nivel **BO** (bosque) y **AL** (aldea).
2. **Entrega 2:** estilos exclusivos del diario, con su franja de años propia: acuarela, plano de arquitecto, grabado de periódico, gótico de terror y western.
3. **Entrega 3:** entornos Ciudad (CI), Puerto (PU), Cementerio (CE) y Feria (FE); rotación diaria de entorno + estilo sin repetir pareja en semanas; adelanto en la portada («Hoy: un crimen en la feria, en blanco y negro de periódico»).

El caso diario actual está en `dailyInfo()` (ui.js): semilla derivada de la fecha y plan por día de la semana.

## Pruebas

`dev/herramientas/pruebas/` tiene ejemplos con puppeteer-core y Chrome (rutas absolutas del entorno original: ajustar `executablePath`, la ruta de `node_modules` y los ficheros de fuentes de @fontsource). Para depurar se inyecta en una copia del HTML un objeto `window.__dbg` sustituyendo `function draw(){` por `window.__dbg={g:()=>G,s:()=>S,draw:()=>draw(),ng:(d,o,sc)=>newGame(d,sc||"",o)};function draw(){`.
