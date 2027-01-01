/* ============================================================
   1f · ASPECTE DE CADA CAIXA  (només el dibuix: no canvia cap mida ni cap comprovació)
   front  m  material: sq forats quadrats · fine reixa fina · hex · mesh rodona · solid · ribs / wood lames · grille · glass · facet
          b marc en mm · bar franja llisa a baix · split línia de tall (0-1 des de baix) · fade forats que s'esvaeixen · pitch pas de les lames · col columna llisa a la dreta (0-1) · trim marc de fusta · cut plaques llises sobre la reixa, com a polígons [u, v] (u 0 al costat del vidre, v 0 a baix)
   top    m  igual, i també ribs (lames de costat a costat), wood, solid · handle nansa
   io     també pot ser una llista exacta: { face, ring, list:[[símbol, u, v]] } en mm (els símbols són a portsAt, a scene.js) · foot [de, a] peça baixa del davant on van els ports
   front  bd marc imprès al vidre { t, b, n, g } · bs amplada dels muntants · gap canals llisos · flute plecs verticals · two canvi d'acabat (0-1) · led línia de llum
   top    zone part foradada [de, a] (0 el cantó contrari del vidre) · slat lames al llarg · glass vidre
   left   railM material de la franja de baix · bd marc { t, b, r, f } · cut peça llisa de baix · led · groove solcs [alçada, pendent, final] · hinge · bandC color, bandW fusta
   left   rail franja d'acer a baix · band a dalt · bord marc negre del vidre · screws cargols vistos · mesh reixa en lloc de vidre · pano sense muntant al davant
   right  z  zones perforades [x0, x1, y0, y1] de 0 a 1 · m
   rear   m  reixa del darrere · io on són els ports: top, left, bar, side (vertical al davant), col · feet block, round, rail · r cantells arrodonits
   ref    foto oficial que s'ha mirat per dibuixar-la
   ============================================================ */
const FULL_Z = [[.04, .96, .06, .95]];
const LOOKS = {
  ch260:{ hole:'sq', floor:'sq', front:{ m:'sq', b:16 }, top:{ m:'sq', b:16 }, left:{ rail:48, bord:16 }, right:{ z:[[.57, .95, .05, .95]], h:'sqs' }, rear:'sq', io:{ face:'left', ring:0x1fc2b0, list:[['P',62,24],['A',81,24],['A',95,24],['C',109,24],['J',123,24],['R',137,24]] }, ref:'https://deepcool.com/public/ProductFile/DEEPCOOL/Cases/CH260/Gallery/1440X850/01.jpg' },
  ch160p:{ hole:'sq', floor:'sq', front:{ m:'sq', b:18 }, top:{ m:'sq', b:16, handle:true }, left:{ rail:41, bord:14 }, right:{ z:[] }, rear:'sq', io:{ face:'left', ring:0x1fc2b0, list:[['P',49,20],['A',66,20],['A',80,20],['C',94,20],['J',108,20]] }, ref:'https://deepcool.com/public/ProductFile/DEEPCOOL/Cases/CH160_PLUS/Gallery/1440X850/01.jpg' },
  d33:{ front:{ m:'ribs', bar:36, pitch:17 }, top:{ m:'fine', b:30 }, left:{ rail:30, band:34, bord:10 }, io:'bar', feet:'round', r:24, ref:'https://www.jonsbo.com/en/products/D33Black.html' },
  d31:{ hole:'fine', front:{ m:'fine', b:3, split:.62 }, top:{ m:'fine', b:4 }, left:{ bord:16 }, io:'side', feet:'rail', ref:'https://www.jonsbo.com/en/products/D31meshblack.html' },
  z20:{ hole:'sqb', front:{ m:'sqb', b:10, fade:true }, top:{ m:'sqb', b:12, handle:'tall' }, left:{ bord:13, screws:true }, io:'side', ref:'https://www.jonsbo.com/en/products/Z20Black.html' },
  d34:{ front:{ m:'glass', col:.27 }, top:{ m:'ribs' }, left:{ bord:12, pano:true }, right:{ m:'ribs' }, io:'col', ref:'https://www.jonsbo.com/en/products/D34.html' },
  a3:{ hole:'fine', front:{ m:'ribs', bar:24, pitch:11, same:true }, top:{ m:'fine', b:8 }, left:{ mesh:true, rail:28, band:14 }, right:{ z:[[.02, .97, .09, .93]] }, rear:'brick', io:{ face:'front', list:[['a',43,14],['a',72,14],['p',97,14],['J',117,14],['J',132,14],['c',152,14]] }, feet:'rail', r:12, ref:'https://lian-li.com/wp-content/uploads/2024/05/a3-001-optimized.jpg' },
  era2:{ hole:'dot', front:{ m:'facet' }, top:{ m:'wood' }, left:{ solid:true, zone:[.06, .6, .16, .58], slant:true }, right:{ z:[[.06, .6, .16, .58]] }, io:'bar', feet:'skirt', ref:'https://www.fractal-design.com/products/cases/era-series/era-2/era-2-midnight-blue/' },
  // Caixes de 40 a 100 €
  umbra:{ hole:'fine', front:{ m:'fine', b:5, col:.24 }, top:{ m:'mesh', b:16 }, left:{ bord:15 }, io:'col', feet:'round', ref:'https://www.pccomponentes.com/torre-pc-tempest-airflow-umbra-rgb-atx-negra' },
  garrison:{ hole:'fine', front:{ m:'fine', b:13 }, top:{ m:'mesh', b:16 }, left:{ bord:8, screws:true }, ref:'https://www.pccomponentes.com/marcas/tempest/cajas-pc' },
  mirage:{ hole:'hex', front:{ m:'hex', b:8, cut:[[[0,0],[.3,0],[.16,.5],[.3,1],[0,1]], [[1,0],[.7,0],[.84,.5],[.7,1],[1,1]]] }, top:{ m:'mesh', b:16 }, left:{ bord:10 }, ref:'https://www.pccomponentes.com/marcas/tempest/cajas-pc' },
  rampart:{ hole:'hex', front:{ m:'hex', b:20 }, top:{ m:'mesh', b:16 }, left:{ bord:8, screws:true }, ref:'https://www.pccomponentes.com/marcas/tempest/cajas-pc' },
  lumina:{ front:{ m:'glass', bar:100 }, top:{ m:'mesh', b:14 }, left:{ pano:true, rail:100 }, ref:'https://www.pccomponentes.com/marcas/tempest/cajas-pc' },
  forgem100r:{ hole:'fine', front:{ m:'fine', b:14, bar:8 }, top:{ m:'mesh', b:16 }, left:{ bord:9, screws:true }, ref:'https://www.msi.com/PC-Case/MAG-FORGE-M100R/Specification' },
  forge100r:{ hole:'fine', front:{ m:'fine', b:10, cut:[[[0,.33],[1,.5],[1,.63],[0,.4]], [[0,0],[1,0],[1,.05],[0,.12]], [[0,1],[1,1],[1,.95],[0,.9]]] }, top:{ m:'mesh', b:16 }, left:{ bord:9, screws:true }, ref:'https://www.msi.com/PC-Case/MAG-FORGE-100R/Specification' },
  forge320r:{ hole:'fine', front:{ m:'fine', b:11, cut:[[[0,0],[1,0],[1,.34],[.25,.06],[0,.06]]] }, top:{ m:'mesh', b:16 }, left:{ bord:9 }, ref:'https://www.msi.com/PC-Case/MAG-FORGE-320R-AIRFLOW/Specification' },
  'o-msi-mag-forge-112r':{ hole:'fine', front:{ m:'fine', b:12, bar:84 }, top:{ m:'mesh', b:16 }, left:{ rail:86, bord:8, screws:true }, ref:'https://www.msi.com/PC-Case/MAG-FORGE-112R/Specification' },
  'o-msi-mag-pano-110r-pz':{ hole:'fine', front:{ m:'glass', bar:92 }, top:{ m:'mesh', b:14 }, left:{ pano:true, rail:92 }, io:'left', ref:'https://www.msi.com/PC-Case/MAG-PANO-110R-PZ/Specification' },
  'o-msi-mag-pano-m100r-pz':{ hole:'fine', front:{ m:'glass', bar:22 }, top:{ m:'mesh', b:14 }, left:{ pano:true, rail:30 }, right:{ z:[[.05, .22, .1, .9], [.68, .92, .1, .9]] }, io:'left', ref:'https://www.msi.com/PC-Case/MAG-PANO-M100R-PZ/Gallery' },
  'o-lian-li-lancool-216':{ hole:'fine', front:{ m:'fine', b:6, bs:30, bar:13, gap:5 }, top:{ m:'fine', zone:[.1, .9], b:8 }, left:{ rail:107, railM:'fine', railX:[.02, .97], bord:14 }, right:{ z:[[.02, .97, .03, .21]] }, rear:'hex', ref:'https://lian-li.com/wp-content/uploads/2022/11/1007_136-b-optimized.jpg' },
  'o-lian-li-lancool-217':{ hole:'fine', front:{ m:'fine', b:8, bar:5, trim:'wood', gap:26, flute:17 }, top:{ m:'fine', zone:[.05, .95], b:10, trim:true }, left:{ rail:108, railM:'fine', railX:[.02, .93], band:12, bandW:true, bord:16 }, right:{ z:[[.02, .97, .03, .2]] }, rear:'hex', io:{ face:'left', list:[['P',44,91],['J',44,69],['A',44,50],['A',44,30],['c',44,12]] }, ref:'https://lian-li.com/wp-content/uploads/2025/04/217_g001-optimized.jpg' },
  ...Object.fromEntries(['o-lian-li-lancool-207', 'o-lian-li-lancool-207-digital'].map(k => [k, { hole:'fine', front:{ m:'fine', b:12, bar:82 }, top:{ m:'fine', b:12 }, left:{ rail:92, railM:'fine', railX:[.01, .98], bord:13 }, right:{ z:[[.02, .97, .03, .2]] }, rear:'hex', ref:'https://lian-li.com/wp-content/uploads/2024/09/L207-0b-1-optimized.jpg' }])),
  // Peça de baix trencada amb línia de llum, solcs en diagonal i ports inclinats
  ...Object.fromEntries(['o-lian-li-vector-v100', 'o-lian-li-vector-v100r', 'o-lian-li-vector-v100-mini', 'o-lian-li-vector-v100r-mini'].map(k => [k, { hole:'fine', front:{ m:'glass', bar:22, bd:{ t:30, b:14, n:35 } }, top:{ m:'fine', b:16 }, left:{ pano:true, bd:{ t:28, r:17 }, cut:[[0,0],[1,0],[1,.07],[.96,.07],[.63,.19],[0,.19]], led:[[0,.192],[.63,.192],[.96,.072],[1,.072]], groove:[80, .45, 140] }, rear:'hex', io:{ face:'left', list:[['P',62,22],['S',80,26],['J',96,38],['C',109,43],['A',127,50],['A',146,57]] }, ref:'https://lian-li.com/wp-content/uploads/2025/06/V100_013-optimized.jpg' }])),
  o11evo:{ hole:'fine', front:{ m:'glass', col:.235, plain:true, led:true, bd:{ t:26, b:26, n:36, g:24 } }, top:{ m:'fine', zone:[.34, .95], b:18 }, left:{ pano:true, bd:{ t:26, b:26, r:18 } }, right:{ z:[[.1, .4, .38, .88], [.6, .93, .06, .94]] }, rear:'hex', foot:[114, 283], io:{ face:'front', list:[['c',140,-7],['a',158,-7],['a',179,-7],['J',197,-7]] }, ref:'https://lian-li.com/wp-content/uploads/2021/12/evo-600-000-optimized.jpg' },
  ...Object.fromEntries(['o-lian-li-o11-vision', 'o-lian-li-o11-vision-compact'].map(k => [k, { hole:'fine', front:{ m:'glass', col:.21, plain:true, bd:{ b:12, n:10 } }, top:{ m:'glass', zone:[.21, .995] }, left:{ pano:true, bd:{ b:12 } }, right:{ z:[[.6, .93, .06, .94]] }, rear:'hex', foot:[205, k.endsWith('t') ? 286 : 302], io:{ face:'front', list:[['J',215,-7],['c',230,-7],['a',248,-7],['a',268,-7]] }, ref:'https://lian-li.com/wp-content/uploads/2023/11/O11_V_012-optimized.jpg' }])),
  ...Object.fromEntries(['o-lian-li-o11-dynamic-mini-v2', 'o-lian-li-o11-dynamic-mini-v2-flow'].map(k => [k, { hole:'fine', front:{ m:'glass', bd:{ t:24, b:14, n:42 }, cut:[[[0,0],[1,0],[1,.12],[.62,.12],[0,.055]]] }, top:{ m:'slat', zone:[.38, .97], b:12 }, left:{ pano:true, bd:{ t:26, b:16, r:12 } }, right:{ z:[[.6, .92, .1, .9]], h:'brick' }, rear:'brick', io:{ face:'front', list:[['J',183,18],['a',201,18],['a',219,18],['c',236,18],['p',254,18]] }, ref:'https://lian-li.com/wp-content/uploads/2025/07/o11dmini_005-1-optimized.jpg' }])),
  q58:{ front:{ m:'solid', two:.49 }, top:{ m:'mesh', b:14 }, left:{ rail:116, railM:'mesh', railX:[.02, .98], bd:{ t:6, r:6, f:10 } }, right:{ z:[[.03, .96, .03, .46]] }, io:{ face:'front', list:[['O',22,78],['J',22,64],['C',22,49],['A',22,31]] }, ref:'https://lian-li.com/wp-content/uploads/2021/09/DSC_2159_c-optimized.jpg' },
  a4h2o:{ front:{ m:'solid' }, top:{ m:'mesh', zone:[.16, .84], b:34 }, left:{ solid:true, zone:[.07, .84, .14, .79] }, right:{ z:[[.09, .94, .14, .79]] }, io:{ face:'left', list:[['O',11,178],['C',11,98],['J',11,81],['J',11,69],['A',11,52]] }, ref:'https://lian-li.com/wp-content/uploads/2022/01/1202_42-Edit-optimized.jpg' },
  ...Object.fromEntries(['o-deepcool-cg530', 'o-deepcool-cg530-4f'].map(k => [k, { hole:'hex', floor:'hex', front:{ m:'glass', bd:{ t:21, b:21, n:52 } }, top:{ m:'fine', zone:[.34, .94], b:14, tab:0x1fc2b0 }, left:{ pano:true, bd:{ t:24, b:25, r:20 } }, right:{ z:[[.13, .41, .36, .84], [.6, .9, .08, .87]], h:'sqs' }, rear:'hex', io:{ face:'top', ring:0x1fc2b0, list:[['P',26,244],['S',45,244],['J',62,244],['C',77,244],['A',94,244],['A',111,244]] }, ref:'https://deepcool.com/public/ProductFile/DEEPCOOL/Cases/CG530/Gallery/1440X850/02.jpg' }])),
  ...Object.fromEntries(['o-deepcool-cl500', 'o-deepcool-cl500-4f'].map(k => [k, { hole:'fine', front:{ m:'ribs', pitch:11.5, edge:0x8f9298 }, top:{ m:'slat', zone:[.03, .97], b:8 }, left:{ band:36, bandC:0x8f9298, hinge:true, bord:9 }, feet:'skirt', rear:'hex', io:{ face:'top', list:[['R',62,52],['a',62,80],['J',62,98],['a',62,118],['R',62,146],['R',62,156]] }, ref:'https://deepcool.com/public/ProductFile/DEEPCOOL/Cases/CL500/Gallery/1440X850/03.jpg' }])),
  // Sense foto al davant: dibuixades amb el que se'n sap
  ap201:{ hole:'fine', front:{ m:'fine', b:7 }, top:{ m:'fine', b:7 }, right:{ z:FULL_Z } },
  h3flow:{ hole:'fine', front:{ m:'fine', b:6 }, top:{ m:'fine', b:14 } },
  popmini:{ front:{ m:'hex', b:8, bar:70 } },
  mithril:{ hole:'fine', front:{ m:'fine', b:8 }, top:{ m:'fine', b:16 }, left:{ bord:9 } },
  xtm3:{ hole:'fine', front:{ m:'fine', b:7 }, top:{ m:'fine', b:12 } },
  c3500x:{ front:{ m:'glass' }, left:{ pano:true } },
  terra:{ hole:'dot' }, ridge:{ hole:'dot' }
};
// Famílies de la base ampliada, pel nom: el davant que tenen tots els models de la sèrie
const LOOK_RX = [
  [/^Lian Li .*(O11 Dynamic|O11D|PC-O11)/i, { hole:'fine', front:{ m:'glass', col:.235, plain:true, bd:{ t:24, b:24, n:30, g:22 } }, top:{ m:'fine', zone:[.34, .95], b:18 }, left:{ pano:true, bd:{ t:24, b:24, r:18 } }, right:{ z:[[.6, .93, .06, .94]] }, rear:'hex' }],
  [/^NZXT H[69]|^HYTE Y\d|O11 Vision|Light Base|^Montech King|^Antec C[578]\b|View 380|^Jonsbo TK|Crystal|Panoram/i, { front:{ m:'glass' }, left:{ pano:true } }],
  [/PANO \d|\bView\b|Vista (AB|M)\b|Vector V1|^DeepCool CG5/i, { hole:'fine', front:{ m:'glass' }, left:{ pano:true } }],
  [/^Corsair 4000X/, { front:{ m:'glass' } }], [/^Corsair 4000D$/, { front:{ m:'solid' } }],
  [/^NZXT H[57] Elite/i, { front:{ m:'glass' } }],
  [/^NZXT H\d+ Flow|^NZXT H[57]\b|Lancool (205M|206|207|215|216|3)|Pure Base 501|Shadow Base|Pure Base 500 ?(DX|FX)|Air(flow)?\b|Mesh\b|\bFlow\b/i, { hole:'fine', front:{ m:'fine', b:9 } }],
  [/Meshify|Pop (XL )?(Mini )?(XL )?Air|4000D|5000D|FRAME 4000/i, { front:{ m:'hex', b:9 } }],
  [/^Fractal Design Define|Pure Base 600|Silent Base|Dark Base|^Fractal Design Pop (Silent|XL|Mini)?\b(?!.*Air)/i, { front:{ m:'solid' } }]
];
const lookOf = c => LOOKS[c.id] || (c.ext && (LOOK_RX.find(([r]) => r.test(c.name)) || [])[1]) || {};
