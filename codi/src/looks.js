/* ============================================================
   1f · ASPECTE DE CADA CAIXA  (només el dibuix: no canvia cap mida ni cap comprovació)
   front  m  material: sq forats quadrats · fine reixa fina · hex · mesh rodona · solid · ribs / wood lames · grille · glass · facet
          b marc en mm · bar franja llisa a baix · split línia de tall (0-1 des de baix) · fade forats que s'esvaeixen · pitch pas de les lames · col columna llisa a la dreta (0-1) · trim marc de fusta · cut plaques llises sobre la reixa, com a polígons [u, v] (u 0 al costat del vidre, v 0 a baix)
   top    m  igual, i també ribs (lames de costat a costat), wood, solid · handle nansa
   left   rail franja d'acer a baix · band a dalt · bord marc negre del vidre · screws cargols vistos · mesh reixa en lloc de vidre · pano sense muntant al davant
   right  z  zones perforades [x0, x1, y0, y1] de 0 a 1 · m
   rear   m  reixa del darrere · io on són els ports: top, left, bar, side (vertical al davant), col · feet block, round, rail · r cantells arrodonits
   ref    foto oficial que s'ha mirat per dibuixar-la
   ============================================================ */
const FULL_Z = [[.04, .96, .06, .95]];
const LOOKS = {
  ch260:{ hole:'sq', front:{ m:'sq', b:13 }, top:{ m:'sq', b:16 }, left:{ rail:45, bord:15 }, rear:'sq', io:'left', ref:'https://deepcool.com/public/ProductFile/DEEPCOOL/Cases/CH260/Gallery/1440X850/01.jpg' },
  ch160p:{ hole:'sq', front:{ m:'sq', b:16 }, top:{ m:'sq', b:16, handle:true }, left:{ rail:44, bord:14 }, right:{ z:FULL_Z }, rear:'sq', io:'left', ref:'https://deepcool.com/public/ProductFile/DEEPCOOL/Cases/CH160_PLUS/Gallery/1440X850/01.jpg' },
  d33:{ front:{ m:'ribs', bar:36, pitch:17 }, top:{ m:'fine', b:30 }, left:{ rail:30, band:34, bord:10 }, io:'bar', feet:'round', r:24, ref:'https://www.jonsbo.com/en/products/D33Black.html' },
  d31:{ hole:'fine', front:{ m:'fine', b:3, split:.62 }, top:{ m:'fine', b:4 }, left:{ bord:16 }, io:'side', feet:'rail', ref:'https://www.jonsbo.com/en/products/D31meshblack.html' },
  z20:{ hole:'sqb', front:{ m:'sqb', b:10, fade:true }, top:{ m:'sqb', b:12, handle:'tall' }, left:{ bord:13, screws:true }, io:'side', ref:'https://www.jonsbo.com/en/products/Z20Black.html' },
  d34:{ front:{ m:'glass', col:.27 }, top:{ m:'ribs' }, left:{ bord:12, pano:true }, right:{ m:'ribs' }, io:'col', ref:'https://www.jonsbo.com/en/products/D34.html' },
  a3:{ hole:'fine', front:{ m:'ribs', bar:40, pitch:11.5 }, top:{ m:'fine', b:8 }, left:{ mesh:true, rail:40, band:10 }, right:{ z:FULL_Z }, io:'bar', feet:'rail', r:12, ref:'https://lian-li.com/product/a3-matx/' },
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
  'o-lian-li-lancool-216':{ hole:'fine', front:{ m:'fine', b:4 }, top:{ m:'fine', b:8 }, left:{ rail:110 } },
  'o-lian-li-lancool-217':{ hole:'fine', front:{ m:'fine', b:20, trim:'wood' }, top:{ m:'fine', b:12 } },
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
  [/^NZXT H[69]|^HYTE Y\d|O11 Vision|Light Base|^Montech King|^Antec C[578]\b|View 380|^Jonsbo TK|Crystal|Panoram/i, { front:{ m:'glass' }, left:{ pano:true } }],
  [/PANO \d|\bView\b|Vista (AB|M)\b|Vector V1|^DeepCool CG5/i, { hole:'fine', front:{ m:'glass' }, left:{ pano:true } }],
  [/^Corsair 4000X/, { front:{ m:'glass' } }], [/^Corsair 4000D$/, { front:{ m:'solid' } }],
  [/^NZXT H[57] Elite/i, { front:{ m:'glass' } }],
  [/^NZXT H\d+ Flow|^NZXT H[57]\b|Lancool (205M|206|207|215|216|3)|Pure Base 501|Shadow Base|Pure Base 500 ?(DX|FX)|Air(flow)?\b|Mesh\b|\bFlow\b/i, { hole:'fine', front:{ m:'fine', b:9 } }],
  [/Meshify|Pop (XL )?(Mini )?(XL )?Air|4000D|5000D|FRAME 4000/i, { front:{ m:'hex', b:9 } }],
  [/^Fractal Design Define|Pure Base 600|Silent Base|Dark Base|^Fractal Design Pop (Silent|XL|Mini)?\b(?!.*Air)/i, { front:{ m:'solid' } }]
];
const lookOf = c => LOOKS[c.id] || (c.ext && (LOOK_RX.find(([r]) => r.test(c.name)) || [])[1]) || {};
