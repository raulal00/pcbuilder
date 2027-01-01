# PC Builder 3D · Guia de manteniment

Versió 8.4 · 1/1/2027

Aquesta guia explica com ampliar la base de dades i com tocar el programa sense trencar-lo.

- Si només vols **afegir peces**, llegeix l'apartat 1. No cal tocar codi.
- Si vols **canviar el programa**, llegeix abans els apartats 2, 3 i 9.
- Si el fas servir en una **botiga**, comença per l'apartat 14.
- Per tenir **peces i preus al dia sense tocar codi**, l'apartat 15.

---

## 1. Afegir peces sense tocar codi

Dins del programa: **Ajuda → Base de dades**.

1. Tria el tipus de peça i descarrega la plantilla. És un CSV amb les columnes i una peça real d'exemple.
2. Omple una línia per peça amb Excel o Fulls de càlcul.
3. Enganxa la taula o obre el fitxer, i prem **Comprova-la**. Cada línia dolenta diu què li passa.
4. Prem **Afegeix**. Si una peça ja hi és amb el mateix tipus i nom, s'actualitza.
5. Passa la **Comprovació general**.

Regles de la taula:

- Columnes obligatòries: `tipus` i `nom`. `preu` és opcional, en euros amb IVA.
- Separador: punt i coma, coma o tabulador. Els decimals poden anar amb coma o punt.
- A les columnes amb opcions pots escriure la clau (`g`) o el text (`Gold`).
- També accepta JSON: `{"peces":[{"tipus":"psu","nom":"…","fmt":"ATX","watt":850,"L":150,"eff":"g","hp":1}]}`.
- Límit: 1.500 peces pròpies per navegador. Surten dins del projecte quan el deses.

Les peces pròpies viuen al navegador. Perquè hi siguin per a tothom, desa-les al `cataleg.json` de la web (apartat 15).

---

## 2. Com està organitzat

Un sol fitxer HTML, sense servidor. L'única cosa que descarrega és Three.js r128 (motor 3D) i la lletra Barlow. Sense connexió, tot funciona menys el 3D.

El fitxer es construeix a partir de peces més petites, que són al ZIP del codi font, amb `python3 build.py`. Si només tens l'HTML, hi trobaràs els mateixos blocs en el mateix ordre.

| Fitxer de `src/` | Què hi ha | Depèn de |
|---|---|---|
| `page.html` | Marcatge i estils | – |
| `db.js` | Base ampliada: 5.570 peces en línies de text | – |
| `core.js` | Catàleg propi, posicions de la font, ventilació, geometria i comprovacions | – |
| `mods.js` | Ventiladors i font moguts a mà, xocs reals, espai lliure i llista de peces que es poden tocar | core |
| `looks.js` | Aspecte de cada caixa: davant, sostre, laterals, ports i peus | core |
| `tap.js` | Marques i finestreta del 3D | ui |
| `compact.js` | Caixes compactes, les seves posicions de font, ventilació i llocs de disc | core |
| `drives.js` | On va cada SSD i cada disc dur, i les seves comprovacions | core |
| `expand.js` | Converteix dades en peces (`MK`) i llegeix `db.js` | core |
| `prices.js` | Preus, PVP i estimacions | core |
| `thermal.js` | Aire, calor i soroll | core |
| `scene.js` | Tot el 3D | core |
| `pdf.js` | Escriptor de PDF i seccions de l'informe | – |
| `ui.js` | Interfície, estat i accions | tot |
| `info.js` | Textos de les (i), dreceres i passos d'ajuda | – |
| `docs.js` | Excel, ZIP, imatges, codi per compartir | ui, pdf |
| `tools.js` | Importació, comprovació general, estalvis, cerca i ajuda | ui |
| `needs.js` | Usos reals (`USES`), assistent de propostes i espai disponible | ui |
| `own.js` | Nom, logotip, llista de preus i estoc propis | ui |
| `steps.js` | Pas a pas, recomanacions, adaptació automàtica i comparador | ui, needs |
| `update.js` | Actualitzacions per web, fulls enllaçats i `cataleg.json` | ui, own |
| `cataleg.json` | Peces i preus que es poden canviar sense tocar codi | – |
| `share.js` | Enllaç, QR i aplicació instal·lable | ui, docs, own |
| `links.js` | Connexions (`linkChecks`, `linkRows`) i cerca per referència o EAN (`byRef`) | core |
| `rear.js` | Ports del darrere de cada placa: quins, quants i on es dibuixen (`rearOf`, `rearCols`) | links |
| `search.js` | Cercador: entén mides, preus i paraules (`parseQ`), corregeix errades (`dist`) i ordena (`runQ`) | ui |
| `nav.js` | Navegació: quatre apartats (`NAV`), pàgines amb «enrere», icones (`GLYPH`), llista i fitxa de cada peça | ui |
| `es.json` | Traducció al castellà, text per text | – |
| `MANUAL.md`, `MANUAL.es.md` | Aquesta guia, que també es descarrega des del programa | – |

Com circula la informació:

```
estat (state) ──solve()──► P, el muntatge resolt ──► 3D, auditoria, plànol
                              │
                              ├──thermal()──► temperatures, aire, soroll
                              └──budget()───► preus
```

Regla principal: **la geometria només es calcula a `layout()`**. El 3D, el plànol, el PDF i els avisos llegeixen el mateix resultat `P`. No calculis mai una posició pel teu compte en un altre lloc: acabarien dient coses diferents.

Eixos: **X** del darrere cap al davant, **Y** cap amunt, **Z** de la placa cap al vidre. Tot en mil·límetres. El 3D ho redueix a la desena part.

---

## 3. Fer un canvi sense trencar res

1. Fes una còpia de la carpeta.
2. Canvia **una sola cosa**.
3. `python3 build.py`
4. `node test.mjs` revisa catàleg, referències, muntatges i calor sense obrir el navegador.
5. Obre `out/index.html`, vés a **Ajuda → Comprovació general** i passa-la. Ha de sortir tot «Bé».
6. Mira-ho en un mòbil o amb la finestra a 390 píxels d'ample, i també amb el tema fosc.
7. Si has escrit o canviat textos, `python3 build.py --falten` llista els que no tenen traducció. Afegeix-los a `src/es.json` i torna a construir.
8. Puja el número de `VERSION` a `ui.js` i la data d'aquesta guia.

Si una prova falla, el text diu quina peça o quina referència és.

---

## 4. Esquema de dades

Les mides són en mm, la potència en W i el soroll en dB(A). Els límits són els que aplica el programa a `FORM`, dins de `ui.js`: és **l'únic lloc** on es defineixen, i d'allà surten el formulari, la plantilla, la taula d'ajuda i la validació.

### Caixa (`case`)
| Camp | Què és | Valors |
|---|---|---|
| `ff` | Placa més gran que hi entra | ATX, mATX, ITX |
| `kind` | On va la font | 1 sota el carenat i al darrere, 2 cambra posterior, 3 sota el carenat i al davant, 4 penjada al davant i al costat de la placa, 5 al sostre |
| `L` `W` `H` | Fons, amplada, alçada | 300–660, 150–360, 240–660 |
| `maxGpu` | Gràfica més llarga, **sense** radiador al davant | 200–560 |
| `maxCool` | Dissipador més alt | 50–220 |
| `maxPsu` | Font més llarga | 130–400 |
| `front` | Frontal | m reixa, w fusta, g vidre, p tancat |
| `light` | Color | 0 fosc, 1 clar |
| `b35` `b25` | Llocs de disc: de 3,5" (també hi va un de 2,5") i només de 2,5" | 0–12, opcionals |

### Placa base (`mobo`)
`ff`, `socket` (AM5, LGA1851, AM4, LGA1700), `ddr` (5, 4), `slots` (2, 4), `m2` (1–8), `gen` (5, 4, 3: la M.2 més ràpida), `sata` (0–12, opcional). La primera M.2 es considera de la generació `gen` i les altres, Gen4 com a màxim.

### Processador (`cpu`)
`socket`, `cores` (2–64), `ppt` (35–400, consum màxim sostingut: PPT a AMD, PL2 a Intel). Opcionals: `game` i `work`, de 0 a 100 en l'escala pròpia (9800X3D = 100 en jocs, 285K = 100 en feina).

### Refrigeració (`cooler`)
`type` (tower, low, aio), `db`, i `cap` opcional (watts). Aire: `H`, `W`, `L` amb ventiladors, i `towers` (1, 2) a les torres. Líquida: `size` (240, 280, 360) i `T`, el gruix del radiador **més** els ventiladors.

### Gràfica (`gpu`)
`chip` (un nom de la taula `PERF` o buit), `L`, `W` (alçada sobre la placa), `H` (gruix), `tgp`, `vram`, `fans` (1–3), `plug` (h = 12V-2x6; 1, 2, 3 = connectors de 8 pins).

### Memòria (`ram`)
`ddr`, `sticks` (1, 2, 4), `gb` (**total** del kit), `H`, `mts`.

### Font (`psu`)
`fmt` (ATX, SFX, SFX-L), `watt`, `L`, `eff` (b, s, g, p, t), `hp` (1 si porta cable 12V-2x6 propi, 0 si no).

### SSD i discos durs (`storage`)
`k` (nvme, sata, hdd), `tb`. Els nvme porten `gen` (5, 4, 3) i els hdd, `rpm` (5400, 7200).

### Ventilador (`fan`)
`S` (120, 140), `th` gruix, `cfm` cabal màxim, `mm` pressió màxima en mmH₂O, `db` soroll màxim, `rgb`.

---

## 5. Ampliar la base de dades des del codi

### 5.1 Moltes peces: `db.js`
Una peça per línia, amb els camps separats per `|`. El primer camp és la posició de la marca dins de la llista `t` del mateix bloc, començant per 0.

```
case     marca|model|ff (ATX+ si admet E-ATX)|L|W|H|maxGpu|maxCool|maxPsu (0 = no publicat)|kind|front|light|btf|b35|b25 (buits = no consta)
mobo     marca|model|ff|sòcol (0 AM5, 1 LGA1851, 2 AM4, 3 LGA1700)|ddr|slots|btf|ranures M.2|ports SATA (buit = no consta)|reservat|light|1 si les ranures s'han retallat
cpu      nom complet|sòcol|nuclis|ppt|rth|game|work
gpu      marca|model|xip (posició a t[1])|L|ranures|tgp|ventiladors|plug|vram|light
psu      marca|model|format (0 ATX, 1 SFX, 2 SFX-L)|watt|L|eff|hp (2 = no consta)
ram      marca|model|ddr|mòduls|GB per mòdul|mts|cl|H|rgb|light
storage  marca|model|gen, s (SATA) o h i les rpm (h7200)|tb
cooler   aire:    marca|model|0 torre o 1 baix|H|torres|dB (0 = no consta)|sòcols (1 AMD, 2 Intel, 3 tots dos)
         líquida: marca|model|2|mida|T (0 = no consta)|dB|sòcols
```

Les ranures M.2 són una xifra per ranura, amb la generació PCIe: `5443` vol dir quatre ranures, Gen5, Gen4, Gen4 i Gen3.

Després d'afegir línies, **suma-les a `DB.n`**. Si no quadra, la comprovació general avisa.

L'identificador surt del nom. Per això, **si canvies el nom d'una peça publicada, els muntatges desats que la feien servir deixaran de trobar-la** i passaran a la peça per defecte.

Per refer tota la base des d'una versió nova de BuildCores OpenDB: clona'n el repositori i executa `python3 eines/importa.py ruta/open-db`. Torna a escriure `src/db.js` amb la versió i el recompte ja posats. Després, passa `node test.mjs`.

**On va la font a les caixes importades.** OpenDB no ho diu: es dedueix de la mida i la caixa surt amb «Per confirmar». Si en confirmes una, afegeix-la a `CASE_REF` (`src/expand.js`) amb l'adreça d'on ho has tret. Si no segueix la regla, afegeix-la també a `esp` (`eines/importa.py`) amb el seu `kind`; si cap `kind` no hi encaixa, exclou-la a la línia «disposició» o fes-la a mà a `compact.js`.

**Corregir una caixa importada.** Si tens la fitxa del fabricant, afegeix una línia a `CASE_FIX` (`src/expand.js`) amb els camps que canvien: límits, `vent`, `inc`, `rad` i `bays`. Les caixes populars fetes a mà són a `src/populars.js`.

**Connexions i referències.** Cada línia acaba amb quatre columnes: `connexions|referència|ASIN|EAN en base 36`. Les connexions són lletres amb un valor, separades per `;` (la llista és a `links.js`). Si la fitxa no dona una dada, queda buida i no es comprova. Les referències que surten en més d'una fitxa es descarten. Per a les peces revisades a mà, `src/revisades.json` diu a quina fitxa d'OpenDB corresponen.

### 5.2 Peces revisades a mà: `CATALOG`, a `core.js`
Surten primeres a les llistes. Copia una línia semblant i canvia `id` i mides. L'`id` ha de ser curt, únic i no canviar mai.

### 5.3 Una caixa amb totes les seves posicions reals
Cal tocar **tres llocs**, amb el mateix `id`. Les torres són a `core.js` i les compactes, totes juntes, a `compact.js`:

```js
// 1) a CATALOG.case
{ id:'exemple450', name:'Marca Exemple 450', ff:'ATX', L:450, W:230, H:480,
  maxGpu:380, gpuFrontRad:325, maxCool:170, shroud:103, feet:20, topGap:40, rearIn:20,
  fans:{ front:3, rear:1, top:2, bottom:0, side:0 }, rad:{ top:[240], front:[240,280,360] },
  front:'mesh', air:1, color:0x1b1d20, btf:false, bays:{ big:2, small:2 },
  psuRef:['Manual de l\'Exemple 450', 'https://…'] },

// 2) a PSU_POS: un objecte per cada lloc on pot anar la font
exemple450:[{ id:'floor', n:'Sota el carenat', wall:'floor', fan:['out','in'],
  max:{ ATX:200 }, tip:'Frase curta que ajudi a triar.' }],

// 3) a VENT: ancoratges segons el manual, i ventiladors de sèrie
exemple450:{ vent:{ front:{ 120:3, 140:2 }, top:{ 120:2, 140:2 }, rear:{ 120:1 } },
  inc:{ front:[2,140,'aspect14'] } },
```

Què vol dir cada camp:

- `gpuFrontRad`: gràfica més llarga amb un radiador al davant. Sol ser `maxGpu` menys uns 55 mm.
- `shroud`: alçada del carenat de la font. 0 si no en té. `roof`: el mateix si la font va al sostre.
- `topGap`: distància del sostre a la vora de dalt de la placa. Diu si hi cap un radiador.
- `feet`, `rearIn`: alçada dels peus i gruix de la paret posterior fins on comença l'interior.
- `rad`: radiadors admesos per posició. `front`: `wood`, `mesh`, `glass`, `grille`, `ribs` o `plain`.
- `wall` de la font: `floor`, `roof`, `rear` (darrere la safata), `side` (al costat de la placa) o `front`.
- `y0`, `y1`, `x0`, `x1`: vora de la font que marca el manual. Per a `side` cal `x0` i `y1`; per a `front`, `x1` i `y1`; per a `rear`, `y0` o `y1`.
- `lim`: què canvia quan la font és allà. `gpu` (mm), `top` i `side` (radiadors) i `fans` (ventiladors del sostre).
- `acc`: accessori que s'ha de comprar a part.
- `bays`: llocs de disc. `big` accepta 3,5" o 2,5"; `small`, només 2,5"; `note`, un aclariment. Pot ser una funció si canvien amb la font.
- `gpuOpen`: gràfica més llarga sense ventiladors al davant. `radT`: gruix màxim del radiador amb ventiladors, per posició.
- `est`: llista del que el fabricant no publica i s'ha deduït. El programa ho avisa: no ho amaguis.
- `inc`: `[quants, mida, model]`. El model ha de ser a `STOCK`.

Agafa les mides del **manual del fabricant**, no de la botiga, i posa l'enllaç a `psuRef`.

**Aspecte.** A `looks.js`, afegeix una línia amb l'`id` de la caixa. La capçalera del fitxer explica cada camp i els materials (`sq`, `fine`, `hex`, `ribs`, `glass`…). Posa a `ref` la foto oficial que has mirat. Per a una família sencera de la base ampliada, afegeix un patró a `LOOK_RX`. Sense cap línia, la caixa es dibuixa només amb `front`. L'aspecte no canvia cap mida ni cap comprovació. Si la caixa té una nansa que compta a l'alçada total, posa `hd` a la caixa.

### 5.4 Una caixa amb la gràfica dreta (riser)
Afegeix-hi `openSides:true` si els laterals són de reixa, i un objecte `riser`:

- `face`: `back` si la gràfica va darrere la placa (Terra, A4-H2O) o `glass` si va al costat del panell esquerre (NR200P V2, Ridge).
- `y1` (back) o `y0` (glass): cantell de dalt o de baix de la targeta. `z0`: on comença, si és fix.
- `T`: gruix màxim, o una funció de l'alçada de la targeta.
- `trade`: si la paret del mig es mou, funció que dona l'alçada de dissipador segons el gruix de la gràfica.
- `over:true` si la gràfica passa per davant de la placa.

A la font, `z:'glass'` la posa a la cambra de la placa i `flush:true` fa que `x0` sigui la vora exacta.

### 5.5 Un xip gràfic nou
1. Afegeix-lo a `PERF` (`expand.js`) amb la potència relativa: RTX 5090 = 100.
2. Afegeix el preu més baix a `GPU_MIN` i el PVP a `PVP.gpu` (`prices.js`).

### 5.6 Un sòcol nou
1. `SOCKETS`, a `expand.js`. Afegeix-lo **al final**: `db.js` hi fa referència per posició.
2. Els sòcols que comencen per `A` es tracten com a AMD i la resta com a Intel, tant en els suports de dissipador com en EXPO o XMP.

---

## 6. Actualitzar els preus

La manera normal és `cataleg.json` (apartat 15): el que hi posis passa davant. Els de dins del programa són a `prices.js`:

- `PRICE_DATE`: canvia-la sempre que actualitzis. Surt a la pantalla i als documents.
- `PRICES`: peces pròpies. `id:[preu, botiga, nota]`. Les botigues són a `SHOP`.
- `PRICE_DB`: peces de la base ampliada, per patró de nom. Acaba el patró amb `$` si hi ha models amb noms semblants.
- `GPU_MIN`: la gràfica més barata de cada xip.
- `PVP`: `[xifra, '€']` amb IVA, o `[xifra, '$']` sense impostos. Els dòlars es converteixen amb `usdPvp`.
- `PRICE_EST`: regla per estimar quan no hi ha preu.

No posis un preu que no hagis vist: deixa que surti com a estimació, que és el que el programa ensenya.

---

## 7. Afegir coses al programa

| Vull… | On |
|---|---|
| Una (i) nova | Entrada a `INFO` (`info.js`) i `${I('clau')}` al costat del títol |
| Una comprovació nova | `add(id, nivell, títol, valor, detall, rols)` dins de `check()`, i `ck-id` a `INFO` |
| Un camp nou en una peça | `FORM` (`ui.js`), `TO_FORM` (`tools.js`) i `MK` (`expand.js`) |
| Una secció del PDF | Una línia a `PDF_SECTIONS` i una funció amb la mateixa clau a `draw` (`pdf.js`) |
| Un document nou | Entrada a `SAVE` i un botó a `renderDocs()` (`docs.js`) |
| Una opció de vista | `VIEW_DEFAULTS` i control a `renderView()` (`ui.js`); efecte a `applyView()` (`scene.js`) |
| Una acció o drecera | `ACT`, i si cal `KEYS`, `SHORTCUTS` i `COMMANDS` |
| Un ús de l'assistent | Una línia a `USES` (`needs.js`) amb els seus objectius |
| Una recomanació del pas a pas | `recs()` (`steps.js`): criteri, llindars i explicació de cada peça |
| Un pas de muntatge | `GUIDE` (`ui.js`) **i** `STEP_X` (`docs.js`), en el mateix ordre |

Nivells de les comprovacions: `crit` (no es pot muntar), `warn` (es pot, amb inconvenient), `info` (convé saber-ho) i `ok`.

---

## 8. El model tèrmic

A `thermal.js`. És una estimació, no una simulació de fluids.

- **Aire.** Cada ventilador treballa on la seva corba de pressió es troba amb la resistència de la reixa (`POS_R`), i la pressió de dins és la que iguala el que entra amb el que surt.
- **Calor.** Dues zones d'aire, el dissipador, l'aigua, la gràfica i la xapa. Es resol pas a pas durant 40 minuts simulats.
- **Control.** `closure` ha de valer 1: tota la calor que entra ha de sortir. Si toques una fórmula i deixa de ser 1, hi ha una errada.

Per ajustar-lo amb un PC real, canvia **només** `r` (dissipador) o `rth` (xip o gràfica) de la peça, no les constants generals.

---

## 9. Paranys coneguts

- **`db` són decibels, `ext` és «ve de la base ampliada».** Fins a la versió 4 compartien nom, i els dissipadors importats sortien gairebé sense soroll.
- `SOCKETS` i les llistes `t` de `db.js` es llegeixen **per posició**: no n'ordenis ni n'esborris cap element.
- Tot text que vingui d'una peça, un projecte o un codi compartit ha de passar per `esc()` abans d'anar a `innerHTML`.
- Tot estat que es llegeixi del navegador, d'un fitxer o d'un codi ha de passar per `sanitize()`. Si afegeixes una opció, valida-la allà.
- Els textos no són al codi final: `build.py` els canvia per `$T[n]`. Edita sempre els fitxers de `src/`, mai `out/index.html`.
- Un mateix text en català sempre té una sola traducció. Si en calen dues, escriu-lo diferent.
- El nom, el logotip i la llista de preus (`OWN`) no poden entrar mai a `state`: els projectes i els codis es comparteixen.
- Els controls es tornen a dibuixar a cada canvi. Fes servir `keep()` perquè la pantalla no salti.
- Els noms dels fitxers `.obj` no es poden desar dins de Claude: per això van dins d'un ZIP.
- Three.js és la versió r128. Les versions noves canvien els colors i les llums; no l'actualitzis sense refer els materials.
- L'emmagatzematge del navegador pot fallar o estar ple. Ja hi ha un `try` al voltant: no el treguis.

---

## 10. Compatibilitat entre versions

El programa obre projectes de totes les versions anteriors: `sanitize()` omple el que falta i descarta el que no entén. Per mantenir-ho:

- No canviïs mai l'`id` d'una peça ni el nom d'una clau de l'estat. Afegeix-ne de noves.
- Les claus del navegador són `pcbuilder3d.v2` (muntatge), `pcbuilder3d.own` (preus i nom propis) i `pcbuilder3d.lang` (idioma). Si les canvies, tothom perd el que tenia desat.
- Els codis per compartir comencen per `PCB6.` (curt) o `PCB5.` (amb peces pròpies o ventiladors col·locats a mà). Si en canvies el format, puja el número i segueix llegint els vells.

---

## 11. Què es pot millorar

- Preus en directe de les botigues grans: caldria un accés obert. Ara surten del `cataleg.json` i del full enllaçat.
- Més caixes amb posicions confirmades al manual. La resta es dedueixen de les mides.
- Mides del connector i del radi de gir del cable per a cada gràfica.
- Contrastar el model tèrmic amb mesures reals de tres o quatre muntatges.

---

## 12. Dades i llicències

- `db.js` ve de **BuildCores OpenDB** (https://github.com/buildcores/buildcores-open-db), versió 2b806629, amb llicència **CC BY-NC-SA 4.0**: cal citar-ne l'origen, no es pot fer servir amb finalitat comercial i les modificacions han de mantenir la mateixa llicència.
- Els preus es van veure entre el 29/12/2026 i l'1/1/2027 a PCComTracker, TechPriceIndex, Gigacomponentes i PcComponentes.
- Three.js i Acorn tenen llicència MIT i la lletra Barlow, OFL.

---

## 13. Historial

- **8.4** · Panell del darrere real de 56 plaques Gigabyte i MSI més (fitxes del fabricant, a `rear.js`). Redibuixades amb foto la Corsair FRAME 4000D (forat en Y, franja de reixa i ports a baix), MSI Velox 300R i Sekira 500X i Jonsbo D31. Les Corsair 2500D i 6500D tornen a tenir el davant de reixa. Ventiladors oficials de la FRAME 4000D, la sèrie 2500 i la Velox 300R.
- **8.3** · Plaques base: antenes només si la placa porta Wi-Fi, ports del darrere amb el tipus i el nombre de la fitxa (`eines/darrere.py` els llegeix d'OpenDB; `REAR_HAND`, a `rear.js`, per als mirats a mà), ranures PCIe i connectors SATA reals. Si la fitxa no els compta, es dibuixen els habituals i ho diu. 28 plaques ASRock que sortien amb Wi-Fi sense portar-ne, corregides. Gràfiques amb les seves sortides HDMI i DisplayPort. Jonsbo, NZXT, Corsair i MSI redibuixades amb fotos oficials: cantells trencats (`plan`), forat en Y de Corsair (`tri`), potes de NZXT (`legs`).
- **8.2** · Les DeepCool i les Lian Li, redibuixades amb les fotos oficials: zones foradades i llises, ports un per un al seu lloc, marc imprès al vidre, franges de baix de reixa, terra foradat i darrere. Corregits els ventiladors de les O11 Vision (no en porta al sostre), O11 Dynamic Mini V2 i CG530 4F. Les ranures del darrere ja no es tallen malament amb plaques mATX.
- **8.1** · Nou caixes noves de les més venudes a Espanya entre 40 i 100 €: Tempest Umbra, Garrison, Mirage, Rampart i Lumina, Forgeon Mithril i MSI MAG Forge M100R, 100R i 320R Airflow, amb preu, ventiladors de sèrie i davant propis. Corregides amb la fitxa del fabricant les Lian Li Vector V100 i Lancool 216 i 217, la NZXT H5 Flow (2024) i les MSI Forge 112R, PANO 110R i PANO M100R. Filtre de preu «De 40 a 100 €».
- **8.0** · Es pot tocar cada peça al 3D, també el processador i cada ventilador, i canviar-la o treure-la des d'una finestreta. «MODS no verificats»: ventiladors i font moguts o amb altres mides, amb els xocs calculats. Caixes dibuixades amb els seus panells, reixes, ports i peus. Textos repassats en els dos idiomes.
- **7.2** · Revisió de la posició de la font i de les plaques de totes les caixes. Corregides la CH160 PLUS (segons el manual), les Lancool 207, les HS01 i HS02 i la Torrent Compact. Recuperat «Mini» al nom de les caixes que el porten. Retirades les que tenen una disposició que no s'ha pogut confirmar. Les posicions deduïdes surten marcades «Per confirmar».
- **7.1** · Comprova els cables de la font, la memòria màxima, els endolls de ventilador i el USB-C del davant. Fitxa de connexions amb referència i EAN, que també es poden buscar i casen la llista de preus. Llista «Et caldrà a part» i «Ja la tinc».
- **7.0** · Navegació nova: quatre apartats (Munta, Revisa, Preu, Desa) i una pàgina per a cada peça, amb «enrere». Cercador que entén mides, preus i característiques, i corregeix errades. Base de 9.600 peces, amb generacions anteriors de gràfiques i processadors, que es poden triar però no es recomanen. Aspecte nou.
- **6.4** · Compartir amb enllaç i codi QR, també a la fitxa del client. Instal·lable al mòbil i al PC, i obre sense connexió. Notes de BIOS, Wi-Fi i velocitat de memòria. Avís quan un preu supera molt el PVP. Primer exemple compacte i assequible. 20 peces més amb les mides del fabricant.
- **6.3** · Un sol programa complet per a tothom. Desapareix l'edició reduïda per a comerços.
- **6.2** · Actualització per web sense tocar codi: `cataleg.json`, fulls de càlcul enllaçats i publicació automàtica. 74 peces més al catàleg revisat: plaques, processadors i memòries, també AM4 i LGA1700.
- **6.1** · Pas a pas guiat amb tres recomanacions per peça i adaptació automàtica de la resta. Comparador de fins a tres peces. Llista de preus i estoc pròpia. Nom i logotip als PDF, i fitxa d'una pàgina per al client. Es retira la gestió de clients, pressupostos i reparacions de la 6.0.
- **6.0** · Propostes per usos reals, espai disponible comprovat i dibuixat al 3D, muntatges sense gràfica dedicada, versió en castellà i edició sense la base importada per a comerços.
- **5.1** · Dinou caixes compactes noves, amb gràfica dreta i cable riser. SSD i discos durs addicionals segons les ranures, els ports i els llocs reals. Peces, pressupost, documents, plànol i 3D els inclouen. Si una peça canvia de nom, els projectes vells la troben igualment.
- **5.0** · Informe per seccions, Excel, ZIP i codi per compartir. Ajuda amb 111 explicacions. Cub de navegació, mesura, taula i ombres de contacte. Assistent, estalvis, despeses extra i cerca global. Importació massiva i comprovació general. Corregit el soroll dels dissipadors importats, els dissipadors repetits a la llista, l'etiqueta DDR4 i el forat del ventilador posterior.
- **4.0** · Pressupost, ventilació per ancoratges, model tèrmic i informe en PDF.
- **3.0** · Base ampliada, cercador, peces pròpies i comparador.
- **2.0** · Posicions reals de la font.

---

## 14. En una botiga

**Un sol programa.** Botigues i clients fan servir el mateix, amb el catàleg sencer. La base importada d'OpenDB no permet l'ús comercial sense permís escrit: demana'l a BuildCores (https://github.com/buildcores/buildcores-open-db/blob/main/docs/licensing/README.md). Mentre no el tinguis, a «Peces que es poden triar» pots deixar només les verificades i les teves.

**Posada en marxa**

1. A Desa, posa el nom, el contacte i el logotip. Surten a la portada dels PDF.
2. A Preu, «Preus i estoc propis», importa la teva llista. Columnes: `nom` i `pvp` amb IVA; `ref` i `estoc` són opcionals.
3. Afegeix les peces que falten des d'Ajuda, Base de dades, amb les mides del fabricant.
4. Si només vols oferir el que tens, tria «Només amb estoc».

**Amb el client.** Obre «Pas a pas», confirma cada peça i, al final, desa la fitxa en PDF o copia el codi perquè l'obri a casa.

La llista de preus es desa només en aquell navegador. Desa-la en CSV per passar-la a un altre ordinador.

---

## 15. Actualitzar sense tocar codi

En obrir-se, i cada hora si queda obert, el programa busca novetats. Fa servir l'última còpia si no hi ha connexió. Tot el que arriba es valida com una peça escrita a mà i mai s'executa.

| Què | D'on surt | Qui ho veu |
|---|---|---|
| Peces i preus generals | `cataleg.json`, al costat del programa | Tothom qui obre la web |
| Els teus preus i estoc | Full de càlcul enllaçat, columnes `nom` i `pvp` | Tothom, si l'enllaç és al `cataleg.json` |
| Les teves peces | Full enllaçat, columnes de la plantilla | Tothom, si l'enllaç és al `cataleg.json` |

**Amb una web.** Puja junts `index.html` i `cataleg.json`. A Preferències, Actualitzacions, enganxa els enllaços i prem «Desa el cataleg.json per a la web». Substitueix el fitxer i ja està.

**Amb un full de Google.** Comparteix-lo amb «Qualsevol persona que tingui l'enllaç», com a lector. Tothom amb l'enllaç el pot veure: no hi posis costos. Els enllaços de fora no funcionen dins de Claude; sí amb el programa baixat o a la teva web.

**Enllaç i QR.** El botó de compartir de la capçalera crea una adreça amb el muntatge a dins. Amb el programa en una web funciona sol; des d'un fitxer, cal escriure l'adreça un cop. L'enllaç no es desa enlloc.

**Aplicació.** Si puges també `sw.js`, `manifest.webmanifest` i les icones, el mòbil i el PC ofereixen instal·lar-lo i s'obre sense connexió després de la primera visita.

**Amb GitHub Pages.** Puja el codi font a un repositori i, a Settings, Pages, tria «GitHub Actions». Per canviar una peça o un preu, edita `src/cataleg.json` amb el llapis de la mateixa web: es comprova i es publica sol. Cada dilluns es torna a muntar. També baixa la base d'OpenDB al dia.

**El fitxer.**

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

- `versio` ha de ser igual o més alta que la que ja hi ha: es fa servir la més nova.
- `m2s` és la velocitat de cada ranura M.2, en ordre: `544` vol dir una Gen5 i dues Gen4.
- `preus` i `retirades` admeten l'identificador o el nom exacte.
- Una peça amb el mateix nom que una d'importada la substitueix. Les revisades del codi no es poden trepitjar.
- `mostra`: `all`, `safe` (verificades) o `stock`. Només s'aplica la primera vegada que algú obre la web.
- Si `programa.versio` és més alta que la instal·lada, el programa avisa i ofereix `url`.
