# PC Builder 3D · Guía de mantenimiento

Versión 8.4 · 1/1/2027

Esta guía explica cómo ampliar la base de datos y cómo tocar el programa sin romperlo.

- Si solo quieres **añadir piezas**, lee el apartado 1. No hace falta tocar código.
- Si quieres **cambiar el programa**, lee antes los apartados 2, 3 y 9.
- Si lo usas en una **tienda**, empieza por el apartado 14.
- Para tener **piezas y precios al día sin tocar código**, el apartado 15.

---

## 1. Añadir piezas sin tocar código

Dentro del programa: **Ayuda → Base de datos**.

1. Elige el tipo de pieza y descarga la plantilla. Es un CSV con las columnas y una pieza real de ejemplo.
2. Rellena una línea por pieza con Excel u Hojas de cálculo.
3. Pega la tabla o abre el archivo, y pulsa **Compruébala**. Cada línea incorrecta dice qué le pasa.
4. Pulsa **Añade**. Si ya hay una pieza con el mismo tipo y nombre, se actualiza.
5. Pasa la **Comprobación general**.

Reglas de la tabla:

- Columnas obligatorias: `tipo` y `nombre` (también vale `tipus` y `nom`). `precio` es opcional, en euros con IVA.
- Separador: punto y coma, coma o tabulador. Los decimales pueden ir con coma o punto.
- En las columnas con opciones puedes escribir la clave (`g`) o el texto (`Gold`).
- También acepta JSON: `{"peces":[{"tipus":"psu","nom":"…","fmt":"ATX","watt":850,"L":150,"eff":"g","hp":1}]}`.
- Límite: 1.500 piezas propias por navegador. Salen dentro del proyecto cuando lo guardas.

Las piezas propias viven en el navegador. Para que estén para todo el mundo, guárdalas en el `cataleg.json` de la web (apartado 15).

---

## 2. Cómo está organizado

Un solo archivo HTML, sin servidor. Lo único que descarga es Three.js r128 (motor 3D) y la letra Barlow. Sin conexión, todo funciona menos el 3D.

El archivo se construye a partir de piezas más pequeñas, que están en el ZIP del código fuente, con `python3 build.py`. El código y sus comentarios están en catalán.

| Archivo de `src/` | Qué hay | Depende de |
|---|---|---|
| `page.html` | Marcado y estilos | – |
| `db.js` | Base ampliada: 5.570 piezas en líneas de texto | – |
| `core.js` | Catálogo propio, posiciones de la fuente, ventilación, geometría y comprobaciones | – |
| `mods.js` | Ventiladores y fuente movidos a mano, choques reales, espacio libre y lista de piezas que se pueden tocar | core |
| `looks.js` | Aspecto de cada caja: delante, techo, laterales, puertos y pies | core |
| `tap.js` | Marcas y ventanita del 3D | ui |
| `compact.js` | Cajas compactas, sus posiciones de fuente, ventilación y huecos de disco | core |
| `drives.js` | Dónde va cada SSD y cada disco duro, y sus comprobaciones | core |
| `expand.js` | Convierte datos en piezas (`MK`) y lee `db.js` | core |
| `prices.js` | Precios, PVP y estimaciones | core |
| `thermal.js` | Aire, calor y ruido | core |
| `scene.js` | Todo el 3D | core |
| `pdf.js` | Escritor de PDF y secciones del informe | – |
| `ui.js` | Interfaz, estado y acciones | todo |
| `info.js` | Textos de las (i), atajos y pasos de ayuda | – |
| `docs.js` | Excel, ZIP, imágenes, código para compartir | ui, pdf |
| `tools.js` | Importación, comprobación general, ahorros, búsqueda y ayuda | ui |
| `needs.js` | Usos reales (`USES`), asistente de propuestas y espacio disponible | ui |
| `own.js` | Nombre, logotipo, lista de precios y stock propios | ui |
| `steps.js` | Paso a paso, recomendaciones, adaptación automática y comparador | ui, needs |
| `update.js` | Actualizaciones por web, hojas enlazadas y `cataleg.json` | ui, own |
| `cataleg.json` | Piezas y precios que se pueden cambiar sin tocar código | – |
| `share.js` | Enlace, QR y aplicación instalable | ui, docs, own |
| `links.js` | Conexiones (`linkChecks`, `linkRows`) y búsqueda por referencia o EAN (`byRef`) | core |
| `rear.js` | Puertos traseros de cada placa: cuáles, cuántos y dónde se dibujan (`rearOf`, `rearCols`) | links |
| `search.js` | Buscador: entiende medidas, precios y palabras (`parseQ`), corrige erratas (`dist`) y ordena (`runQ`) | ui |
| `nav.js` | Navegación: cuatro apartados (`NAV`), páginas con «volver», iconos (`GLYPH`), lista y ficha de cada pieza | ui |
| `es.json` | Traducción al castellano, texto por texto | – |
| `MANUAL.md`, `MANUAL.es.md` | Esta guía, que también se descarga desde el programa | – |

Cómo circula la información:

```
estado (state) ──solve()──► P, el montaje resuelto ──► 3D, auditoría, plano
                               │
                               ├──thermal()──► temperaturas, aire, ruido
                               └──budget()───► precios
```

Regla principal: **la geometría solo se calcula en `layout()`**. El 3D, el plano, el PDF y los avisos leen el mismo resultado `P`. No calcules nunca una posición por tu cuenta en otro sitio: acabarían diciendo cosas distintas.

Ejes: **X** de atrás hacia delante, **Y** hacia arriba, **Z** de la placa hacia el cristal. Todo en milímetros. El 3D lo reduce a la décima parte.

---

## 3. Hacer un cambio sin romper nada

1. Haz una copia de la carpeta.
2. Cambia **una sola cosa**.
3. `python3 build.py`
4. `node test.mjs` revisa catálogo, referencias, montajes y calor sin abrir el navegador.
5. Abre `out/index.html`, ve a **Ayuda → Comprobación general** y pásala. Tiene que salir todo «Bien».
6. Míralo en un móvil o con la ventana a 390 píxeles de ancho, y también con el tema oscuro.
7. Si has escrito o cambiado textos, `python3 build.py --falten` lista los que no tienen traducción. Añádelos a `src/es.json` y vuelve a construir.
8. Sube el número de `VERSION` en `ui.js` y la fecha de esta guía.

Si una prueba falla, el texto dice qué pieza o qué referencia es.

---

## 4. Esquema de datos

Las medidas están en mm, la potencia en W y el ruido en dB(A). Los límites son los que aplica el programa en `FORM`, dentro de `ui.js`: es **el único sitio** donde se definen, y de ahí salen el formulario, la plantilla, la tabla de ayuda y la validación.

### Caja (`case`)
| Campo | Qué es | Valores |
|---|---|---|
| `ff` | Placa más grande que entra | ATX, mATX, ITX |
| `kind` | Dónde va la fuente | 1 bajo el carenado y detrás, 2 cámara trasera, 3 bajo el carenado y delante, 4 colgada delante y al lado de la placa, 5 en el techo |
| `L` `W` `H` | Fondo, anchura, altura | 300–660, 150–360, 240–660 |
| `maxGpu` | Gráfica más larga, **sin** radiador delante | 200–560 |
| `maxCool` | Disipador más alto | 50–220 |
| `maxPsu` | Fuente más larga | 130–400 |
| `front` | Frontal | m rejilla, w madera, g cristal, p cerrado |
| `light` | Color | 0 oscuro, 1 claro |
| `b35` `b25` | Huecos de disco: de 3,5" (también va uno de 2,5") y solo de 2,5" | 0–12, opcionales |

### Placa base (`mobo`)
`ff`, `socket` (AM5, LGA1851, AM4, LGA1700), `ddr` (5, 4), `slots` (2, 4), `m2` (1–8), `gen` (5, 4, 3: la M.2 más rápida), `sata` (0–12, opcional). La primera M.2 se considera de la generación `gen` y las otras, Gen4 como máximo.

### Procesador (`cpu`)
`socket`, `cores` (2–64), `ppt` (35–400, consumo máximo sostenido: PPT en AMD, PL2 en Intel). Opcionales: `game` y `work`, de 0 a 100 en la escala propia (9800X3D = 100 en juegos, 285K = 100 en trabajo).

### Refrigeración (`cooler`)
`type` (tower, low, aio), `db`, y `cap` opcional (vatios). Aire: `H`, `W`, `L` con ventiladores, y `towers` (1, 2) en las torres. Líquida: `size` (240, 280, 360) y `T`, el grosor del radiador **más** los ventiladores.

### Gráfica (`gpu`)
`chip` (un nombre de la tabla `PERF` o vacío), `L`, `W` (altura sobre la placa), `H` (grosor), `tgp`, `vram`, `fans` (1–3), `plug` (h = 12V-2x6; 1, 2, 3 = conectores de 8 pines).

### Memoria (`ram`)
`ddr`, `sticks` (1, 2, 4), `gb` (**total** del kit), `H`, `mts`.

### Fuente (`psu`)
`fmt` (ATX, SFX, SFX-L), `watt`, `L`, `eff` (b, s, g, p, t), `hp` (1 si lleva cable 12V-2x6 propio, 0 si no).

### SSD y discos duros (`storage`)
`k` (nvme, sata, hdd), `tb`. Los nvme llevan `gen` (5, 4, 3) y los hdd, `rpm` (5400, 7200).

### Ventilador (`fan`)
`S` (120, 140), `th` grosor, `cfm` caudal máximo, `mm` presión máxima en mmH₂O, `db` ruido máximo, `rgb`.

---

## 5. Ampliar la base de datos desde el código

### 5.1 Muchas piezas: `db.js`
Una pieza por línea, con los campos separados por `|`. El primer campo es la posición de la marca dentro de la lista `t` del mismo bloque, empezando por 0.

```
case     marca|modelo|ff (ATX+ si admite E-ATX)|L|W|H|maxGpu|maxCool|maxPsu (0 = no publicado)|kind|front|light|btf|b35|b25 (vacíos = no consta)
mobo     marca|modelo|ff|zócalo (0 AM5, 1 LGA1851, 2 AM4, 3 LGA1700)|ddr|slots|btf|ranuras M.2|puertos SATA (vacío = no consta)|reservado|light|1 si las ranuras se han recortado
cpu      nombre completo|zócalo|núcleos|ppt|rth|game|work
gpu      marca|modelo|chip (posición en t[1])|L|ranuras|tgp|ventiladores|plug|vram|light
psu      marca|modelo|formato (0 ATX, 1 SFX, 2 SFX-L)|watt|L|eff|hp (2 = no consta)
ram      marca|modelo|ddr|módulos|GB por módulo|mts|cl|H|rgb|light
storage  marca|modelo|gen, s (SATA) o h y las rpm (h7200)|tb
cooler   aire:    marca|modelo|0 torre o 1 bajo|H|torres|dB (0 = no consta)|zócalos (1 AMD, 2 Intel, 3 los dos)
         líquida: marca|modelo|2|tamaño|T (0 = no consta)|dB|zócalos
```

Las ranuras M.2 son una cifra por ranura, con la generación PCIe: `5443` significa cuatro ranuras, Gen5, Gen4, Gen4 y Gen3.

Después de añadir líneas, **súmalas a `DB.n`**. Si no cuadra, la comprobación general avisa.

El identificador sale del nombre. Por eso, **si cambias el nombre de una pieza publicada, los montajes guardados que la usaban dejarán de encontrarla** y pasarán a la pieza por defecto.

Para rehacer toda la base desde una versión nueva de BuildCores OpenDB: clona su repositorio y ejecuta `python3 eines/importa.py ruta/open-db`. Vuelve a escribir `src/db.js` con la versión y el recuento ya puestos. Después, pasa `node test.mjs`.

**Dónde va la fuente en las cajas importadas.** OpenDB no lo dice: se deduce del tamaño y la caja sale con «Por confirmar». Si confirmas una, añádela a `CASE_REF` (`src/expand.js`) con la dirección de donde lo has sacado. Si no sigue la regla, añádela también a `esp` (`eines/importa.py`) con su `kind`; si ningún `kind` encaja, exclúyela en la línea «disposició» o hazla a mano en `compact.js`.

**Corregir una caja importada.** Si tienes la ficha del fabricante, añade una línea a `CASE_FIX` (`src/expand.js`) con los campos que cambian: límites, `vent`, `inc`, `rad` y `bays`. Las cajas populares hechas a mano están en `src/populars.js`.

**Conexiones y referencias.** Cada línea acaba con cuatro columnas: `conexiones|referencia|ASIN|EAN en base 36`. Las conexiones son letras con un valor, separadas por `;` (la lista está en `links.js`). Si la ficha no da un dato, queda vacío y no se comprueba. Las referencias que salen en más de una ficha se descartan. Para las piezas revisadas a mano, `src/revisades.json` dice a qué ficha de OpenDB corresponden.

### 5.2 Piezas revisadas a mano: `CATALOG`, en `core.js`
Salen las primeras en las listas. Copia una línea parecida y cambia `id` y medidas. El `id` debe ser corto, único y no cambiar nunca.

### 5.3 Una caja con todas sus posiciones reales
Hay que tocar **tres sitios**, con el mismo `id`. Las torres están en `core.js` y las compactas, todas juntas, en `compact.js`:

```js
// 1) en CATALOG.case
{ id:'ejemplo450', name:'Marca Ejemplo 450', ff:'ATX', L:450, W:230, H:480,
  maxGpu:380, gpuFrontRad:325, maxCool:170, shroud:103, feet:20, topGap:40, rearIn:20,
  fans:{ front:3, rear:1, top:2, bottom:0, side:0 }, rad:{ top:[240], front:[240,280,360] },
  front:'mesh', air:1, color:0x1b1d20, btf:false, bays:{ big:2, small:2 },
  psuRef:['Manual de la Ejemplo 450', 'https://…'] },

// 2) en PSU_POS: un objeto por cada sitio donde puede ir la fuente
ejemplo450:[{ id:'floor', n:'Bajo el carenado', wall:'floor', fan:['out','in'],
  max:{ ATX:200 }, tip:'Frase corta que ayude a elegir.' }],

// 3) en VENT: anclajes según el manual, y ventiladores de serie
ejemplo450:{ vent:{ front:{ 120:3, 140:2 }, top:{ 120:2, 140:2 }, rear:{ 120:1 } },
  inc:{ front:[2,140,'aspect14'] } },
```

Qué significa cada campo:

- `gpuFrontRad`: gráfica más larga con un radiador delante. Suele ser `maxGpu` menos unos 55 mm.
- `shroud`: altura del carenado de la fuente. 0 si no tiene. `roof`: lo mismo si la fuente va en el techo.
- `topGap`: distancia del techo al borde superior de la placa. Dice si cabe un radiador.
- `feet`, `rearIn`: altura de las patas y grosor de la pared trasera hasta donde empieza el interior.
- `rad`: radiadores admitidos por posición. `front`: `wood`, `mesh`, `glass`, `grille`, `ribs` o `plain`.
- `wall` de la fuente: `floor`, `roof`, `rear` (detrás de la bandeja), `side` (al lado de la placa) o `front`.
- `y0`, `y1`, `x0`, `x1`: borde de la fuente que marca el manual. Para `side` hacen falta `x0` e `y1`; para `front`, `x1` e `y1`; para `rear`, `y0` o `y1`.
- `lim`: qué cambia cuando la fuente está ahí. `gpu` (mm), `top` y `side` (radiadores) y `fans` (ventiladores del techo).
- `acc`: accesorio que hay que comprar aparte.
- `bays`: huecos de disco. `big` acepta 3,5" o 2,5"; `small`, solo 2,5"; `note`, una aclaración. Puede ser una función si cambian con la fuente.
- `gpuOpen`: gráfica más larga sin ventiladores delante. `radT`: grosor máximo del radiador con ventiladores, por posición.
- `est`: lista de lo que el fabricante no publica y se ha deducido. El programa lo avisa: no lo escondas.
- `inc`: `[cuántos, tamaño, modelo]`. El modelo debe estar en `STOCK`.

Toma las medidas del **manual del fabricante**, no de la tienda, y pon el enlace en `psuRef`.

**Aspecto.** En `looks.js`, añade una línea con el `id` de la caja. La cabecera del archivo explica cada campo y los materiales (`sq`, `fine`, `hex`, `ribs`, `glass`…). Pon en `ref` la foto oficial que has mirado. Para una familia entera de la base ampliada, añade un patrón a `LOOK_RX`. Sin ninguna línea, la caja se dibuja solo con `front`. El aspecto no cambia ninguna medida ni ninguna comprobación. Si la caja tiene un asa que cuenta en la altura total, pon `hd` en la caja.

### 5.4 Una caja con la gráfica vertical (riser)
Añade `openSides:true` si los laterales son de rejilla, y un objeto `riser`:

- `face`: `back` si la gráfica va detrás de la placa (Terra, A4-H2O) o `glass` si va al lado del panel izquierdo (NR200P V2, Ridge).
- `y1` (back) o `y0` (glass): canto superior o inferior de la tarjeta. `z0`: dónde empieza, si es fijo.
- `T`: grosor máximo, o una función de la altura de la tarjeta.
- `trade`: si la pared del medio se mueve, función que da la altura de disipador según el grosor de la gráfica.
- `over:true` si la gráfica pasa por delante de la placa.

En la fuente, `z:'glass'` la pone en la cámara de la placa y `flush:true` hace que `x0` sea el borde exacto.

### 5.5 Un chip gráfico nuevo
1. Añádelo a `PERF` (`expand.js`) con la potencia relativa: RTX 5090 = 100.
2. Añade el precio más bajo a `GPU_MIN` y el PVP a `PVP.gpu` (`prices.js`).

### 5.6 Un zócalo nuevo
1. `SOCKETS`, en `expand.js`. Añádelo **al final**: `db.js` hace referencia a él por posición.
2. Los zócalos que empiezan por `A` se tratan como AMD y el resto como Intel, tanto en los soportes de disipador como en EXPO o XMP.

---

## 6. Actualizar los precios

Lo normal es `cataleg.json` (apartado 15): lo que pongas ahí tiene prioridad. Los de dentro del programa están en `prices.js`:

- `PRICE_DATE`: cámbiala siempre que actualices. Sale en la pantalla y en los documentos.
- `PRICES`: piezas propias. `id:[precio, tienda, nota]`. Las tiendas están en `SHOP`.
- `PRICE_DB`: piezas de la base ampliada, por patrón de nombre. Acaba el patrón con `$` si hay modelos con nombres parecidos.
- `GPU_MIN`: la gráfica más barata de cada chip.
- `PVP`: `[cifra, '€']` con IVA, o `[cifra, '$']` sin impuestos. Los dólares se convierten con `usdPvp`.
- `PRICE_EST`: regla para estimar cuando no hay precio.

No pongas un precio que no hayas visto: deja que salga como estimación, que es lo que el programa enseña.

---

## 7. Añadir cosas al programa

| Quiero… | Dónde |
|---|---|
| Una (i) nueva | Entrada en `INFO` (`info.js`) y `${I('clave')}` al lado del título |
| Una comprobación nueva | `add(id, nivel, título, valor, detalle, roles)` dentro de `check()`, y `ck-id` en `INFO` |
| Un campo nuevo en una pieza | `FORM` (`ui.js`), `TO_FORM` (`tools.js`) y `MK` (`expand.js`) |
| Una sección del PDF | Una línea en `PDF_SECTIONS` y una función con la misma clave en `draw` (`pdf.js`) |
| Un documento nuevo | Entrada en `SAVE` y un botón en `renderDocs()` (`docs.js`) |
| Una opción de vista | `VIEW_DEFAULTS` y control en `renderView()` (`ui.js`); efecto en `applyView()` (`scene.js`) |
| Una acción o atajo | `ACT`, y si hace falta `KEYS`, `SHORTCUTS` y `COMMANDS` |
| Un uso del asistente | Una línea en `USES` (`needs.js`) con sus objetivos |
| Una recomendación del paso a paso | `recs()` (`steps.js`): criterio, umbrales y explicación de cada pieza |
| Un paso de montaje | `GUIDE` (`ui.js`) **y** `STEP_X` (`docs.js`), en el mismo orden |

Niveles de las comprobaciones: `crit` (no se puede montar), `warn` (se puede, con inconveniente), `info` (conviene saberlo) y `ok`.

---

## 8. El modelo térmico

En `thermal.js`. Es una estimación, no una simulación de fluidos.

- **Aire.** Cada ventilador trabaja donde su curva de presión se cruza con la resistencia de la rejilla (`POS_R`), y la presión interior es la que iguala lo que entra con lo que sale.
- **Calor.** Dos zonas de aire, el disipador, el agua, la gráfica y la chapa. Se resuelve paso a paso durante 40 minutos simulados.
- **Control.** `closure` debe valer 1: todo el calor que entra debe salir. Si tocas una fórmula y deja de ser 1, hay un error.

Para ajustarlo con un PC real, cambia **solo** `r` (disipador) o `rth` (chip o gráfica) de la pieza, no las constantes generales.

---

## 9. Trampas conocidas

- **`db` son decibelios, `ext` es «viene de la base ampliada».** Hasta la versión 4 compartían nombre, y los disipadores importados salían casi sin ruido.
- `SOCKETS` y las listas `t` de `db.js` se leen **por posición**: no ordenes ni borres ningún elemento.
- Todo texto que venga de una pieza, un proyecto o un código compartido debe pasar por `esc()` antes de ir a `innerHTML`.
- Todo estado que se lea del navegador, de un archivo o de un código debe pasar por `sanitize()`. Si añades una opción, valídala ahí.
- Los textos no están en el código final: `build.py` los cambia por `$T[n]`. Edita siempre los archivos de `src/`, nunca `out/index.html`.
- Un mismo texto en catalán siempre tiene una sola traducción. Si hacen falta dos, escríbelo distinto.
- El nombre, el logotipo y la lista de precios (`OWN`) no pueden entrar nunca en `state`: los proyectos y los códigos se comparten.
- Los controles se vuelven a dibujar en cada cambio. Usa `keep()` para que la pantalla no salte.
- Los archivos `.obj` no se pueden guardar dentro de Claude: por eso van dentro de un ZIP.
- Three.js es la versión r128. Las versiones nuevas cambian los colores y las luces; no lo actualices sin rehacer los materiales.
- El almacenamiento del navegador puede fallar o estar lleno. Ya hay un `try` alrededor: no lo quites.

---

## 10. Compatibilidad entre versiones

El programa abre proyectos de todas las versiones anteriores: `sanitize()` rellena lo que falta y descarta lo que no entiende. Para mantenerlo:

- No cambies nunca el `id` de una pieza ni el nombre de una clave del estado. Añade nuevas.
- Las claves del navegador son `pcbuilder3d.v2` (montaje), `pcbuilder3d.own` (precios y nombre propios) y `pcbuilder3d.lang` (idioma). Si las cambias, todo el mundo pierde lo que tenía guardado.
- Los códigos para compartir empiezan por `PCB6.` (corto) o `PCB5.` (con piezas propias o ventiladores colocados a mano). Si cambias el formato, sube el número y sigue leyendo los viejos.

---

## 11. Qué se puede mejorar

- Precios en directo de las tiendas grandes: haría falta un acceso abierto. Ahora salen del `cataleg.json` y de la hoja enlazada.
- Más cajas con posiciones confirmadas en el manual. El resto se deducen de las medidas.
- Medidas del conector y del radio de giro del cable para cada gráfica.
- Contrastar el modelo térmico con medidas reales de tres o cuatro montajes.

---

## 12. Datos y licencias

- `db.js` viene de **BuildCores OpenDB** (https://github.com/buildcores/buildcores-open-db), versión 2b806629, con licencia **CC BY-NC-SA 4.0**: hay que citar su origen, no se puede usar con finalidad comercial y las modificaciones deben mantener la misma licencia.
- Los precios se vieron entre el 29/12/2026 y el 1/1/2027 en PCComTracker, TechPriceIndex, Gigacomponentes y PcComponentes.
- Three.js y Acorn tienen licencia MIT y la letra Barlow, OFL.

---

## 13. Historial

- **8.4** · Panel trasero real de 56 placas Gigabyte y MSI más (fichas del fabricante, en `rear.js`). Redibujadas con foto la Corsair FRAME 4000D (agujero en Y, franja de rejilla y puertos abajo), MSI Velox 300R y Sekira 500X y Jonsbo D31. Las Corsair 2500D y 6500D vuelven a tener el frontal de rejilla. Ventiladores oficiales de la FRAME 4000D, la serie 2500 y la Velox 300R.
- **8.3** · Placas base: antenas solo si la placa lleva Wi-Fi, puertos traseros con el tipo y el número de la ficha (`eines/darrere.py` los lee de OpenDB; `REAR_HAND`, en `rear.js`, para los mirados a mano), ranuras PCIe y conectores SATA reales. Si la ficha no los cuenta, se dibujan los habituales y lo dice. 28 placas ASRock que salían con Wi-Fi sin llevarlo, corregidas. Gráficas con sus salidas HDMI y DisplayPort. Jonsbo, NZXT, Corsair y MSI redibujadas con fotos oficiales: esquinas en chaflán (`plan`), agujero en Y de Corsair (`tri`), patas de NZXT (`legs`).
- **8.2** · Las DeepCool y las Lian Li, redibujadas con las fotos oficiales: zonas perforadas y lisas, puertos uno por uno en su sitio, marco impreso en el cristal, franjas inferiores de rejilla, suelo perforado y trasera. Corregidos los ventiladores de las O11 Vision (no lleva en el techo), O11 Dynamic Mini V2 y CG530 4F. Las ranuras traseras ya no se cortan mal con placas mATX.
- **8.1** · Nueve cajas nuevas de las más vendidas en España entre 40 y 100 €: Tempest Umbra, Garrison, Mirage, Rampart y Lumina, Forgeon Mithril y MSI MAG Forge M100R, 100R y 320R Airflow, con precio, ventiladores de serie y frontal propios. Corregidas con la ficha del fabricante las Lian Li Vector V100 y Lancool 216 y 217, la NZXT H5 Flow (2024) y las MSI Forge 112R, PANO 110R y PANO M100R. Filtro de precio «De 40 a 100 €».
- **8.0** · Se puede tocar cada pieza en el 3D, también el procesador y cada ventilador, y cambiarla o quitarla desde una ventanita. «MODS no verificados»: ventiladores y fuente movidos o con otras medidas, con los choques calculados. Cajas dibujadas con sus paneles, rejillas, puertos y pies. Textos repasados en los dos idiomas.
- **7.2** · Revisión de la posición de la fuente y de las placas de todas las cajas. Corregidas la CH160 PLUS (según el manual), las Lancool 207, las HS01 y HS02 y la Torrent Compact. Recuperado «Mini» en el nombre de las cajas que lo llevan. Retiradas las que tienen una disposición que no se ha podido confirmar. Las posiciones deducidas salen marcadas «Por confirmar».
- **7.1** · Comprueba los cables de la fuente, la memoria máxima, los conectores de ventilador y el USB-C del frontal. Ficha de conexiones con referencia y EAN, que también se pueden buscar y emparejan la lista de precios. Lista «Necesitarás aparte» y «Ya la tengo».
- **7.0** · Navegación nueva: cuatro apartados (Monta, Revisa, Precio, Guarda) y una página para cada pieza, con «volver». Buscador que entiende medidas, precios y características, y corrige erratas. Base de 9.600 piezas, con generaciones anteriores de gráficas y procesadores, que se pueden elegir pero no se recomiendan. Aspecto nuevo.
- **6.4** · Compartir con enlace y código QR, también en la ficha del cliente. Instalable en el móvil y el PC, y abre sin conexión. Notas de BIOS, Wi-Fi y velocidad de memoria. Aviso cuando un precio supera mucho el PVP. Primer ejemplo compacto y asequible. 20 piezas más con las medidas del fabricante.
- **6.3** · Un solo programa completo para todos. Desaparece la edición reducida para comercios.
- **6.2** · Actualización por web sin tocar código: `cataleg.json`, hojas de cálculo enlazadas y publicación automática. 74 piezas más en el catálogo revisado: placas, procesadores y memorias, también AM4 y LGA1700.
- **6.1** · Paso a paso guiado con tres recomendaciones por pieza y adaptación automática del resto. Comparador de hasta tres piezas. Lista de precios y stock propia. Nombre y logotipo en los PDF, y ficha de una página para el cliente. Se retira la gestión de clientes, presupuestos y reparaciones de la 6.0.
- **6.0** · Propuestas por usos reales, espacio disponible comprobado y dibujado en el 3D, montajes sin gráfica dedicada, versión en castellano y edición sin la base importada para comercios.
- **5.1** · Diecinueve cajas compactas nuevas, con gráfica vertical y cable riser. SSD y discos duros adicionales según las ranuras, los puertos y los huecos reales.
- **5.0** · Informe por secciones, Excel, ZIP y código para compartir. Ayuda, cubo de navegación, medición, búsqueda global, importación masiva y comprobación general.
- **4.0** · Presupuesto, ventilación por anclajes, modelo térmico e informe en PDF.
- **3.0** · Base ampliada, buscador, piezas propias y comparador.
- **2.0** · Posiciones reales de la fuente.

---

## 14. En una tienda

**Un solo programa.** Tiendas y clientes usan el mismo, con el catálogo completo. La base importada de OpenDB no permite el uso comercial sin permiso escrito: pídelo a BuildCores (https://github.com/buildcores/buildcores-open-db/blob/main/docs/licensing/README.md). Mientras no lo tengas, en «Piezas que se pueden elegir» puedes dejar solo las verificadas y las tuyas.

**Puesta en marcha**

1. En Guarda, pon el nombre, el contacto y el logotipo. Salen en la portada de los PDF.
2. En Precio, «Precios y stock propios», importa tu lista. Columnas: `nombre` y `pvp` con IVA; `ref` y `stock` son opcionales.
3. Añade las piezas que falten desde Ayuda, Base de datos, con las medidas del fabricante.
4. Si solo quieres ofrecer lo que tienes, elige «Solo con stock».

**Con el cliente.** Abre «Paso a paso», confirma cada pieza y, al final, guarda la ficha en PDF o copia el código para que lo abra en casa.

La lista de precios se guarda solo en ese navegador. Guárdala en CSV para pasarla a otro ordenador.

---

## 15. Actualizar sin tocar código

Al abrirse, y cada hora si queda abierto, el programa busca novedades. Usa la última copia si no hay conexión. Todo lo que llega se valida como una pieza escrita a mano y nunca se ejecuta.

| Qué | De dónde sale | Quién lo ve |
|---|---|---|
| Piezas y precios generales | `cataleg.json`, al lado del programa | Todo el que abre la web |
| Tus precios y stock | Hoja de cálculo enlazada, columnas `nombre` y `pvp` | Todos, si el enlace está en el `cataleg.json` |
| Tus piezas | Hoja enlazada, columnas de la plantilla | Todos, si el enlace está en el `cataleg.json` |

**Con una web.** Sube juntos `index.html` y `cataleg.json`. En Preferencias, Actualizaciones, pega los enlaces y pulsa «Guardar el cataleg.json para la web». Sustituye el archivo y listo.

**Con una hoja de Google.** Compártela con «Cualquier persona que tenga el enlace», como lector. Todos los que tengan el enlace la pueden ver: no pongas costes. Los enlaces de fuera no funcionan dentro de Claude; sí con el programa descargado o en tu web.

**Enlace y QR.** El botón de compartir de la cabecera crea una dirección con el montaje dentro. Con el programa en una web funciona solo; desde un archivo, hay que escribir la dirección una vez. El enlace no se guarda en ningún sitio.

**Aplicación.** Si subes también `sw.js`, `manifest.webmanifest` y los iconos, el móvil y el PC ofrecen instalarlo y se abre sin conexión después de la primera visita.

**Con GitHub Pages.** Sube el código fuente a un repositorio y, en Settings, Pages, elige «GitHub Actions». Para cambiar una pieza o un precio, edita `src/cataleg.json` con el lápiz de la misma web: se comprueba y se publica solo. Cada lunes se vuelve a montar. También descarga la base de OpenDB al día.

**El archivo.** Los nombres de los campos van en catalán:

```
{ "format": 1,
  "versio": "2027.1.15",
  "dataPreus": "15/1/2027",
  "programa": { "versio": "8.4", "url": "" },
  "peces": [ { "tipus": "mobo", "nom": "MSI PRO B850M-A WIFI", "ff": "mATX", "socket": "AM5",
               "ddr": 5, "slots": 4, "m2s": "54", "sata": 4, "preu": 139.9, "botiga": "PcComponentes",
               "font": "https://…" } ],
  "preus": { "cpu:AMD Ryzen 7 9700X": [274.9, "Amazon.es"] },
  "retirades": [ "ram:tz5" ],
  "botiga": { "nom": "", "info": "", "web": "https://…", "preus": "https://…", "peces": "https://…", "mostra": "stock" } }
```

- `versio` tiene que ser igual o más alta que la que ya hay: se usa la más nueva.
- `m2s` es la velocidad de cada ranura M.2, en orden: `544` significa una Gen5 y dos Gen4.
- `preus` y `retirades` admiten el identificador o el nombre exacto.
- Una pieza con el mismo nombre que una importada la sustituye. Las revisadas del código no se pueden pisar.
- `mostra`: `all`, `safe` (verificadas) o `stock`. Solo se aplica la primera vez que alguien abre la web.
- Si `programa.versio` es más alta que la instalada, el programa avisa y ofrece `url`.
