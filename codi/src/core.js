/* ============================================================
   1 · CATÀLEG  (totes les mides en mm, potències en W)
   Per afegir una peça, copia una línia i canvia'n l'id i les mides.
   ============================================================ */
const CATALOG = {
  case: [
    // L fons · W amplada · H alçada | maxGpu, maxCool = límits del fabricant | psu = posicions reals de la font (més avall)
    { id:'north', name:'Fractal Design North', ff:'ATX', L:447, W:215, H:469, maxGpu:355, gpuFrontRad:300, maxCool:170, shroud:103, feet:20, topGap:26, rearIn:22,
      fans:{front:3,rear:1,top:2,bottom:0,side:0}, rad:{top:[240],front:[240,280,360]}, front:'wood', air:1, color:0x1b1d20, btf:false,
      trays:{ max:k => k > 1 ? 155 : 255 }, psuRef:['Manual de la Fractal North','https://support.fractal-design.com/support/solutions/articles/4000189451-north-psu-compatibility'] },
    { id:'northxl', name:'Fractal Design North XL', ff:'ATX', eatx:true, L:503, W:240, H:509, maxGpu:413, gpuFrontRad:380, maxCool:185, shroud:103, feet:20, topGap:58, rearIn:22,
      fans:{front:3,rear:1,top:3,bottom:0,side:0}, rad:{top:[240,280,360],front:[240,280,360]}, front:'wood', air:1, color:0xe4e4e0, btf:false,
      trays:{ max:(k, fr) => k > 1 ? (fr ? 140 : 175) : (fr ? 255 : 290) }, psuRef:['Manual de la North XL','https://support.fractal-design.com/support/solutions/articles/4000203865-north-psu-compatibility'] },
    { id:'torrent', name:'Fractal Design Torrent', ff:'ATX', eatx:true, L:544, W:242, H:530, maxGpu:423, maxCool:188, shroud:0, roof:100, feet:35, topGap:8, rearIn:30,
      fans:{front:3,rear:1,top:0,bottom:3,side:0}, std:['front','bottom','rear'], rad:{front:[240,280,360]}, front:'grille', air:1.12, color:0x1a1b1e, btf:false, psuRef:['Fitxa de la Torrent','https://www.fractal-design.com/products/cases/torrent/torrent/black-solid/'] },
    { id:'c3500x', name:'Corsair 3500X', ff:'ATX', eatx:true, L:460, W:240, H:506, maxGpu:410, maxCool:170, shroud:105, feet:20, topGap:58, rearIn:20,
      fans:{front:0,rear:1,top:3,bottom:0,side:3}, rad:{top:[240,280,360],side:[240,280,360]}, front:'glass', air:.86, color:0x17181b, btf:true, psuRef:['Guia de la Corsair 3500X','https://www.corsair.com/eu/en/explorer/diy-builder/cases/3500x-mid-tower-case/'] },
    { id:'o11evo', name:'Lian Li O11 Dynamic EVO', ff:'ATX', eatx:true, L:465, W:285, H:459, maxGpu:426, maxCool:167, shroud:0, feet:15, topGap:60, rearIn:16,
      fans:{front:0,rear:1,top:3,bottom:3,side:3}, rad:{top:[240,280,360],side:[240,280,360]}, front:'glass', air:.92, color:0xe9eaec, btf:false, psuRef:['Manual de l\'O11 Dynamic EVO','https://www.manualslib.com/manual/2525820/Lian-Li-Pc-O11-Dynamic-Evo-Svart.html?page=7'] },
    { id:'ap201', name:'ASUS Prime AP201', ff:'mATX', L:460, W:205, H:350, maxGpu:338, maxCool:170, shroud:0, feet:15, topGap:52, rearIn:8, boardOff:0,
      fans:{front:0,rear:1,top:3,bottom:0,side:0}, rad:{top:[240,280,360]}, front:'mesh', air:.95, color:0xe9e9e7, btf:false, psuRef:['ASUS: com col·locar la font a l\'AP201','https://www.asus.com/support/faq/1048059/'] },
    { id:'a3', name:'Lian Li A3-mATX', ff:'mATX', L:443, W:194, H:321.5, maxGpu:415, maxCool:165, shroud:0, feet:15, topGap:50, rearIn:8, boardOff:0, leftMesh:true,
      fans:{front:0,rear:1,top:3,bottom:3,side:0}, rad:{top:[240,360],side:[240,280,360]}, front:'ribs', air:1, color:0x1b1c1f, btf:false, psuRef:['Lian Li: taules de compatibilitat de l\'A3','https://lian-li.com/product/a3-matx/#Compatibility'] },
    { id:'ch260', name:'DeepCool CH260', ff:'mATX', L:438, W:225, H:312, maxGpu:388, maxCool:174, shroud:0, feet:12, topGap:10, rearIn:6, boardOff:0, fanX:7, gpuOpen:413,
      fans:{front:2,rear:1,top:3,bottom:0,side:0}, rad:{top:[240,280,360]}, front:'mesh', air:1, color:0x1c1d20, btf:true, psuRef:['Anàlisi de la CH260 (Profesional Review)','https://www.profesionalreview.com/2025/07/31/deepcool-ch260-review/'] },
    { id:'nr200p', name:'Cooler Master NR200P', ff:'ITX', L:376, W:185, H:292, maxGpu:330, maxGpuW:156, maxCool:153, shroud:0, feet:12, topGap:22, rearIn:6,
      fans:{front:0,rear:0,top:2,bottom:2,side:0}, rad:{side:[240,280]}, front:'plain', air:.9, color:0xeeeeec, btf:false, psuRef:['Cooler Master: suport ATX per a la NR200','https://m.media-amazon.com/images/I/91rkHq1wp-L.pdf'] }
  ],
  mobo: [
    { id:'x870e', name:'ASUS ROG Crosshair X870E Hero', ff:'ATX', socket:'AM5', slots:4, tint:0x15161a },
    { id:'b850',  name:'MSI MAG B850 Tomahawk WiFi', ff:'ATX', socket:'AM5', slots:4, tint:0x141617 },
    { id:'b850m', name:'ASUS TUF Gaming B850M-Plus', ff:'mATX', socket:'AM5', slots:4, tint:0x17181a },
    { id:'b850i', name:'ASUS ROG Strix B850-I', ff:'ITX', socket:'AM5', slots:2, tint:0x16171b },
    { id:'z890',  name:'Gigabyte Z890 AORUS Elite', ff:'ATX', socket:'LGA1851', slots:4, tint:0x141518 },
    { id:'z890btf', name:'ASUS ROG Maximus Z890 Hero BTF', ff:'ATX', socket:'LGA1851', slots:4, btf:true, tint:0xdfe1e4 },
    { id:'b860m', name:'MSI MAG B860M Mortar', ff:'mATX', socket:'LGA1851', slots:4, tint:0x17181b },
    { id:'z890i', name:'ASUS ROG Strix Z890-I', ff:'ITX', socket:'LGA1851', slots:2, tint:0x16171b }
  ],
  cpu: [
    // ppt = consum sostingut a plena càrrega · rth = resistència tèrmica del xip (°C/W)
    { id:'9950x3d', name:'AMD Ryzen 9 9950X3D', socket:'AM5', cores:16, ppt:230, rth:.10, game:98, work:97 },
    { id:'9800x3d', name:'AMD Ryzen 7 9800X3D', socket:'AM5', cores:8, ppt:150, rth:.17, game:100, work:58 },
    { id:'9700x',   name:'AMD Ryzen 7 9700X', socket:'AM5', cores:8, ppt:88, rth:.25, game:82, work:52 },
    { id:'9600x',   name:'AMD Ryzen 5 9600X', socket:'AM5', cores:6, ppt:88, rth:.27, game:78, work:41 },
    { id:'285k',    name:'Intel Core Ultra 9 285K', socket:'LGA1851', cores:24, ppt:250, rth:.09, game:84, work:100 },
    { id:'265k',    name:'Intel Core Ultra 7 265K', socket:'LGA1851', cores:20, ppt:230, rth:.09, game:81, work:88 },
    { id:'245k',    name:'Intel Core Ultra 5 245K', socket:'LGA1851', cores:14, ppt:159, rth:.12, game:74, work:63 }
  ],
  cooler: [
    // L fons (eix X) · W amplada (eix Y) · H alçada · clr = RAM que hi cap a sota · T = gruix radiador + ventiladors
    { id:'d15g2', name:'Noctua NH-D15 G2', type:'tower', towers:2, L:152, W:150, H:168, off:2, clr:32, raise:true, r:.165, cap:260, db:25, fan:0x7a5a45 },
    { id:'u12a',  name:'Noctua NH-U12A', type:'tower', towers:1, L:112, W:125, H:158, off:0, clr:99, r:.20, cap:200, db:23, fan:0x7a5a45 },
    { id:'pa120', name:'Thermalright Peerless Assassin 120 SE', type:'tower', towers:2, L:135, W:125, H:155, off:-5, clr:44, raise:true, r:.185, cap:230, db:26, fan:0x1b1c1f },
    { id:'l12s',  name:'Noctua NH-L12S', type:'low', L:128, W:146, H:70, off:0, clr:45, r:.34, cap:110, db:24, fan:0x7a5a45 },
    { id:'axp90', name:'Thermalright AXP90-X53', type:'low', L:95, W:95, H:53, off:0, clr:99, r:.42, cap:95, db:28, fan:0x1b1c1f },
    { id:'kr240', name:'NZXT Kraken 240', type:'aio', size:240, L:275, W:123, T:55, H:55, r:.155, cap:240, db:27, fan:0x1b1c1f },
    { id:'lf280', name:'Arctic Liquid Freezer III 280', type:'aio', size:280, L:317, W:138, T:63, H:60, r:.135, cap:290, db:25, fan:0x1b1c1f },
    { id:'lf360', name:'Arctic Liquid Freezer III 360', type:'aio', size:360, L:398, W:120, T:63, H:60, r:.125, cap:320, db:26, fan:0x1b1c1f }
  ],
  gpu: [
    { id:'5090tuf', name:'ASUS TUF RTX 5090', short:'RTX 5090', L:348, W:146, H:72, tgp:575, rth:.066, perf:100, fans:3, plug:'12V-2x6', kg:1.83, vram:32 },
    { id:'5090fe',  name:'NVIDIA RTX 5090 Founders', short:'RTX 5090', L:304, W:137, H:40, tgp:575, rth:.075, perf:99, fans:2, plug:'12V-2x6', angled:12, kg:1.8, vram:32 },
    { id:'5080fe',  name:'NVIDIA RTX 5080 Founders', short:'RTX 5080', L:304, W:137, H:40, tgp:360, rth:.092, perf:72, fans:2, plug:'12V-2x6', angled:12, kg:1.6, vram:16 },
    { id:'5070ti',  name:'ASUS Prime RTX 5070 Ti', short:'RTX 5070 Ti', L:304, W:126, H:50, tgp:300, rth:.115, perf:62, fans:3, plug:'12V-2x6', kg:1.1, vram:16 },
    { id:'5070fe',  name:'NVIDIA RTX 5070 Founders', short:'RTX 5070', L:242, W:112, H:40, tgp:250, rth:.165, perf:48, fans:2, plug:'12V-2x6', kg:1.0, vram:12 },
    { id:'5060ti',  name:'ASUS Dual RTX 5060 Ti', short:'RTX 5060 Ti', L:229, W:120, H:50, tgp:180, rth:.19, perf:36, fans:2, plug:'PCIe 8 pins', kg:.8, vram:16 },
    { id:'9070xt',  name:'Sapphire Pulse RX 9070 XT', short:'RX 9070 XT', L:320, W:121, H:62, tgp:304, rth:.105, perf:60, fans:3, plug:'2 × PCIe 8 pins', kg:1.21, vram:16 },
    { id:'igpu',    name:'Sense gràfica dedicada', short:'Integrada', L:12, W:12, H:12, tgp:0, rth:.3, perf:3, fans:0, plug:'', kg:0, vram:0, none:true },
    { id:'9070',    name:'Sapphire Pulse RX 9070', short:'RX 9070', L:280, W:121, H:52, tgp:220, rth:.13, perf:52, fans:2, plug:'2 × PCIe 8 pins', kg:1.0, vram:16 }
  ],
  ram: [
    { id:'fury32',  name:'Kingston Fury Beast 2 × 16 GB', H:35, sticks:2, gb:32, tint:0x1c1d20 },
    { id:'veng64',  name:'Corsair Vengeance 2 × 32 GB', H:35, sticks:2, gb:64, tint:0x2a2c30 },
    { id:'tz5',     name:'G.Skill Trident Z5 RGB 2 × 16 GB', H:44, sticks:2, gb:32, rgb:true, tint:0x9a9da3 },
    { id:'dom64',   name:'Corsair Dominator Titanium 2 × 32 GB', H:57, sticks:2, gb:64, rgb:true, tint:0x232428 },
    { id:'veng128', name:'Corsair Vengeance 4 × 32 GB', H:35, sticks:4, gb:128, tint:0x2a2c30 }
  ],
  psu: [
    { id:'rm750', name:'Corsair RM750e', fmt:'ATX', watt:750, L:140 },
    { id:'rm850', name:'Corsair RM850x', fmt:'ATX', watt:850, L:160 },
    { id:'rm1000', name:'Corsair RM1000x', fmt:'ATX', watt:1000, L:160 },
    { id:'px1300', name:'Seasonic Prime PX-1300', fmt:'ATX', watt:1300, L:210 },
    { id:'hx1500', name:'Corsair HX1500i', fmt:'ATX', watt:1500, L:200 },
    { id:'sf750', name:'Corsair SF750', fmt:'SFX', watt:750, L:100 },
    { id:'sf1000', name:'Corsair SF1000', fmt:'SFX', watt:1000, L:100 },
    { id:'sf1000l', name:'Corsair SF1000L', fmt:'SFX-L', watt:1000, L:130 }
  ],
  storage: [
    { id:'990pro', name:'Samsung 990 Pro 2 TB', gen:4, tb:2, w:8 },
    { id:'sn850x', name:'WD Black SN850X 4 TB', gen:4, tb:4, w:9 },
    { id:'9100pro', name:'Samsung 9100 Pro 2 TB', gen:5, tb:2, w:10 },
    { id:'t705', name:'Crucial T705 4 TB', gen:5, tb:4, w:12 },
    { id:'nv3-1', name:'Kingston NV3 1 TB', gen:4, tb:1, w:5 },
    { id:'nv3-2', name:'Kingston NV3 2 TB', gen:4, tb:2, w:6 },
    { id:'990pro1', name:'Samsung 990 Pro 1 TB', gen:4, tb:1, w:7 },
    { id:'exg3-2', name:'Kioxia Exceria Plus G3 2 TB', gen:4, tb:2, w:6 },
    // k sata: SSD de 2,5" · k hdd: disc dur de 3,5" (rpm, soroll i consum en marxa)
    { id:'870evo1', name:'Samsung 870 EVO 1 TB', k:'sata', gen:0, tb:1, w:3 },
    { id:'870evo2', name:'Samsung 870 EVO 2 TB', k:'sata', gen:0, tb:2, w:3 },
    { id:'bx500-1', name:'Crucial BX500 1 TB', k:'sata', gen:0, tb:1, w:3 },
    { id:'bx500-2', name:'Crucial BX500 2 TB', k:'sata', gen:0, tb:2, w:3 },
    { id:'a400-960', name:'Kingston A400 960 GB', k:'sata', gen:0, tb:.96, w:3 },
    { id:'barra2', name:'Seagate BarraCuda 2 TB', k:'hdd', gen:0, tb:2, rpm:7200, w:6, db:28 },
    { id:'blue4', name:'WD Blue 4 TB', k:'hdd', gen:0, tb:4, rpm:5400, w:5, db:25 },
    { id:'iw4', name:'Seagate IronWolf 4 TB', k:'hdd', gen:0, tb:4, rpm:5400, w:5, db:25 },
    { id:'redp4', name:'WD Red Plus 4 TB', k:'hdd', gen:0, tb:4, rpm:5400, w:5, db:25 },
    { id:'barra8', name:'Seagate BarraCuda 8 TB', k:'hdd', gen:0, tb:8, rpm:5400, w:6, db:26 },
    { id:'iw8', name:'Seagate IronWolf 8 TB', k:'hdd', gen:0, tb:8, rpm:7200, w:9, db:30 },
    { id:'iw12', name:'Seagate IronWolf 12 TB', k:'hdd', gen:0, tb:12, rpm:7200, w:8, db:30 }
  ],
  fan: [
    // S mida · cfm cabal màxim · mm pressió estàtica (mmH2O) · db soroll al màxim · price per unitat a prices.js
    { id:'p12pro', name:'Arctic P12 Pro PST', S:120, th:25, cfm:77, mm:6.9, db:36, color:0x202226 },
    { id:'p12', name:'Arctic P12 PWM', S:120, th:25, cfm:56.3, mm:2.2, db:25, color:0x202226 },
    { id:'a12', name:'Noctua NF-A12x25 PWM', S:120, th:25, cfm:60.1, mm:2.34, db:22.6, color:0x7a5a45 },
    { id:'a12g2', name:'Noctua NF-A12x25 G2 PWM', S:120, th:25, cfm:63.2, mm:3.14, db:22.5, color:0x7a5a45 },
    { id:'f12', name:'Noctua NF-F12 PWM', S:120, th:25, cfm:55, mm:2.61, db:22.4, color:0x7a5a45 },
    { id:'p12r', name:'Noctua NF-P12 redux-1300 PWM', S:120, th:25, cfm:54.3, mm:1.68, db:19.8, color:0x6d747c },
    { id:'sw4', name:'be quiet! Silent Wings 4 PWM', S:120, th:25, cfm:48.7, mm:1.79, db:18.9, color:0x18191b },
    { id:'swp12', name:'be quiet! Silent Wings Pro 4', S:120, th:25, cfm:83.9, mm:5.31, db:36.9, color:0x18191b },
    { id:'pw312', name:'be quiet! Pure Wings 3 PWM', S:120, th:25, cfm:49.9, mm:1.45, db:25.5, color:0x18191b },
    { id:'t30', name:'Phanteks T30-120', S:120, th:30, cfm:101, mm:7.37, db:39.7, color:0x5e6268 },
    { id:'rs120', name:'Corsair RS120 PWM', S:120, th:25, cfm:72.8, mm:4.15, db:36, color:0x1c1d20 },
    { id:'uni', name:'Lian Li UNI FAN SL-Infinity 120', S:120, th:25, cfm:61.3, mm:2.66, db:29, color:0xe6e7ea, rgb:true },
    { id:'f120p', name:'NZXT F120P', S:120, th:26, cfm:73.5, mm:4.5, db:30, color:0x1c1d20 },
    { id:'mob12', name:'Cooler Master Mobius 120', S:120, th:25, cfm:63.1, mm:2.69, db:22.6, color:0x1c1d20 },
    { id:'mom12', name:'Fractal Design Momentum 12', S:120, th:25, cfm:67.3, mm:2.51, db:31.3, color:0x1c1d20 },
    { id:'tlb12', name:'Thermalright TL-B12', S:120, th:25, cfm:69, mm:2.87, db:28.1, color:0x1c1d20 },
    { id:'p14pro', name:'Arctic P14 Pro PWM', S:140, th:27, cfm:110, mm:5.2, db:37, color:0x202226 },
    { id:'p14', name:'Arctic P14 PWM', S:140, th:27, cfm:72.8, mm:2.4, db:25, color:0x202226 },
    { id:'a14', name:'Noctua NF-A14 PWM', S:140, th:25, cfm:82.5, mm:2.08, db:24.6, color:0x7a5a45 },
    { id:'a14g2', name:'Noctua NF-A14x25 G2 PWM', S:140, th:25, cfm:91.6, mm:2.56, db:24.8, color:0x7a5a45 },
    { id:'sw4h14', name:'be quiet! Silent Wings 4 High-Speed', S:140, th:25, cfm:78.4, mm:2.36, db:29.3, color:0x18191b },
    { id:'swp14', name:'be quiet! Silent Wings Pro 4', S:140, th:25, cfm:97.4, mm:3.64, db:36.8, color:0x18191b },
    { id:'pw314', name:'be quiet! Pure Wings 3 PWM', S:140, th:25, cfm:57.4, mm:.96, db:21.9, color:0x18191b },
    { id:'rs140', name:'Corsair RS140 PWM', S:140, th:25, cfm:95.5, mm:3.46, db:36, color:0x1c1d20 },
    { id:'uni14', name:'Lian Li UNI FAN SL-Infinity 140', S:140, th:25, cfm:77.6, mm:3.45, db:27.7, color:0xe6e7ea, rgb:true },
    { id:'f140p', name:'NZXT F140P', S:140, th:26, cfm:93.2, mm:4.45, db:30, color:0x1c1d20 },
    { id:'mom14', name:'Fractal Design Momentum 14', S:140, th:25, cfm:79.8, mm:2.26, db:31.9, color:0x1c1d20 },
    { id:'mob14', name:'Cooler Master Mobius 140', S:140, th:25, cfm:76.5, mm:2.3, db:30, color:0x1c1d20 }
  ]
};
/* ------------------------------------------------------------
   Posicions reals de la font, caixa per caixa.
   wall  floor  sota el carenat       roof   al sostre, darrere
         rear   cambra posterior    side   al costat de la placa, contra el panell dret
         front  darrere el frontal (dreta, amb els cables cap avall)
   max   llargada màxima per format · y1 altura de la cara superior
   lim   què canvia en aquesta posició: gpu (mm), top/side (radiadors), fans (ventiladors de sostre)
   fan   sentits possibles: «out» agafa aire de fora, «in» de dins la caixa
   ------------------------------------------------------------ */
const A3 = { SFX:[415,415,415,350,334], 'SFX-L':[415,415,415,350] };
const PSU_POS = {
  north:[{ id:'floor', n:'Sota el carenat', wall:'floor', fan:['out','in'], max:{ ATX:255 }, tip:'La safata de discos del davant marca la llargada màxima.' }],
  northxl:[{ id:'floor', n:'Sota el carenat', wall:'floor', fan:['out','in'], max:{ ATX:290 }, tip:'La safata de discos del davant marca la llargada màxima.' }],
  torrent:[{ id:'roof', n:'Al sostre', wall:'roof', fan:['in'], max:{ ATX:230 }, tip:'Es posa des de dalt. Agafa l\'aire de dins la caixa, i deixa tot el terra lliure per a ventiladors.' }],
  c3500x:[{ id:'floor', n:'Sota el carenat', wall:'floor', fan:['out','in'], max:{ ATX:180 }, tip:'S\'hi entra pel lateral dret i es cargola per darrere.' }],
  o11evo:[
    { id:'lower', n:'Cambra posterior, a baix', wall:'rear', y0:27, fan:['out'], max:{ ATX:220 }, tip:'La posició de sèrie. La gàbia de discos queda a dalt.' },
    { id:'upper', n:'Cambra posterior, a dalt', wall:'rear', y1:443, fan:['out'], max:{ ATX:220 }, tip:'S\'intercanvia amb la gàbia de discos. Escurça el cable del processador.' }],
  ap201:[
    { id:'A', n:'A · baixa', wall:'front', x1:424, y1:271, fan:['out','in'], max:{ ATX:180 }, lim:() => ({ top:[240,280,360] }), tip:'L\'única que deixa posar un radiador de 360 mm al sostre.' },
    { id:'B', n:'B · mitjana', wall:'front', x1:424, y1:295, fan:['out','in'], max:{ ATX:180 }, lim:() => ({ top:[240,280] }), tip:'Més espai per als cables i lloc per a un disc de 2,5".' },
    { id:'C', n:'C · alta', wall:'front', x1:424, y1:318, fan:['out','in'], max:{ ATX:180 }, lim:() => ({ top:[240,280], fans:2 }), tip:'Per a un disc de 3,5" a sota. Es perd un ventilador del sostre.' }],
  a3:[
    { id:'F1', n:'F1 · davant', wall:'front', x1:420, y1:298, fan:['out','in'], max:{ ATX:220, SFX:100, 'SFX-L':130 }, lim:p => ({ gpu:p.fmt === 'ATX' ? (p.L <= 140 ? 415 : 334) : 415, top:[240], side:[240,280], fans:2 }), tip:'La més alta. Amb una ATX de fins a 140 mm hi passa per sota la gràfica més llarga.' },
    { id:'F2', n:'F2 · davant', wall:'front', x1:420, y1:269, fan:['out','in'], max:{ ATX:200, SFX:100, 'SFX-L':130 }, lim:p => ({ gpu:p.fmt === 'ATX' ? 334 : 415, top:[240], side:[240,280] }), tip:'Hi caben tres ventiladors al sostre.' },
    { id:'F25', n:'F2.5 · davant', wall:'front', x1:420, y1:255, fan:['out','in'], max:{ ATX:182, SFX:100, 'SFX-L':130 }, lim:p => ({ gpu:p.fmt === 'ATX' ? 334 : 415, top:[240,360], side:[240,280] }), tip:'La recomanada per a un radiador de 360 mm al sostre.' },
    { id:'F3', n:'F3 · davant', wall:'front', x1:420, y1:240, fan:['out','in'], max:{ ATX:165, SFX:100, 'SFX-L':130 }, lim:p => ({ gpu:p.fmt === 'ATX' ? 334 : 350, top:[240,360], side:[240,280] }), tip:'Més aire per al radiador, menys llargada de font.' },
    { id:'F4', n:'F4 · davant', wall:'front', x1:420, y1:212, fan:['out','in'], max:{ SFX:100 }, lim:() => ({ gpu:334, top:[240,360], side:[240,280] }), tip:'Només per a fonts SFX.' },
    { id:'S05', n:'S0.5 · lateral', wall:'side', x0:258, y1:304, fan:['out','in'], max:{ ATX:220, SFX:100, 'SFX-L':130 }, lim:p => ({ gpu:p.L > 150 ? 258 : 415, top:[], side:[240,280,360], fans:2 }), tip:'Gràfica llarga amb una ATX de fins a 150 mm. Sense radiador gran al sostre.' },
    { id:'S1', n:'S1 · lateral', wall:'side', x0:258, y1:297, fan:['out','in'], max:{ ATX:220, SFX:100, 'SFX-L':130 }, lim:p => ({ gpu:p.L >= 140 ? 258 : 415, top:[], side:[240,280,360], fans:2 }), tip:'Com l\'S0.5, una mica més avall.' },
    { id:'S2', n:'S2 · lateral', wall:'side', x0:258, y1:270, fan:['out','in'], max:{ ATX:220, SFX:100, 'SFX-L':130 }, lim:p => ({ gpu:p.fmt === 'SFX' ? 415 : 258, top:[], side:[240,280,360] }), tip:'Deixa posar tres ventiladors al sostre.' },
    { id:'S3', n:'S3 · lateral', wall:'side', x0:258, y1:241, fan:['out','in'], max:{ ATX:220, SFX:100, 'SFX-L':130 }, lim:p => ({ gpu:p.fmt === 'SFX' ? 271 : 258, top:[240,360], side:[240,280,360] }), tip:'Radiador de 360 mm a dalt, amb gràfica curta.' }],
  ch260:[{ id:'side', n:'Al costat de la placa', wall:'side', x0:244, y1:301, fan:['out','in'], max:{ ATX:150, SFX:100, 'SFX-L':130 }, tip:'Penja del marc inclòs, amb els cables cap avall. El panell dret té una reixa just davant del ventilador.' }],
  nr200p:[
    { id:'sideLow', n:'Lateral, baixa', wall:'side', x0:237, y1:254, fan:['out','in'], max:{ SFX:100, 'SFX-L':130 }, tip:'La posició per a SFX. Conserva els dos ventiladors del sostre.' },
    { id:'sideHigh', n:'Lateral, alta', wall:'side', x0:237, y1:280, fan:['out','in'], max:{ SFX:100, 'SFX-L':130 }, lim:() => ({ fans:1 }), tip:'La posició per a SFX-L. Es perd el ventilador davanter del sostre.' },
    { id:'frontLow', n:'Frontal, baixa', wall:'front', x1:362, y1:254, fan:['out','in'], max:{ SFX:100, 'SFX-L':130 }, lim:() => ({ side:[] }), tip:'Deixa espai al costat de la placa. El radiador lateral ja no hi cap.' },
    { id:'frontHigh', n:'Frontal, alta', wall:'front', x1:362, y1:280, fan:['out','in'], max:{ SFX:100, 'SFX-L':130 }, lim:() => ({ side:[], fans:1 }), tip:'Més espai per als cables per sota de la font.' },
    { id:'atxHigh', n:'Suport ATX, alta', wall:'front', x1:362, y1:280, fan:['out','in'], max:{ ATX:160 }, acc:'Suport ATX de Cooler Master per a NR200 (MCA-NR200C)', lim:p => ({ gpu:p.L > 150 ? 240 : 330, side:[], fans:1 }), tip:'Millor amb fonts de 140 o 150 mm. Sense ventilador davanter al sostre ni radiador lateral.' },
    { id:'atxLow', n:'Suport ATX, baixa', wall:'front', x1:362, y1:254, fan:['out','in'], max:{ ATX:160 }, acc:'Suport ATX de Cooler Master per a NR200 (MCA-NR200C)', lim:() => ({ gpu:240, side:[] }), tip:'Conserva els ventiladors del sostre, però la gràfica queda limitada a 240 mm.' }]
};
const boards = c => [...(c.eatx ? ['E-ATX'] : []), ...['ATX','mATX','Mini-ITX'].slice(['ATX','mATX','ITX'].indexOf(c.ff))].join(', '); // formats de placa que admet una caixa
const fanText = (pos, d) => pos.z === 'glass' ? 'Cap al panell esquerre, aire de fora' : FAN_DIR[pos.wall][d];
const FAN_DIR = { // text segons la paret on va la font
  floor:{ out:'Cap avall, aire de fora', in:'Cap amunt, aire de dins' }, roof:{ in:'Cap avall, aire de dins' }, rear:{ out:'Cap al panell dret' },
  side:{ out:'Cap al panell dret', in:'Cap a dins' }, front:{ out:'Cap al frontal', in:'Cap a dins' }
};
const PSU_DIM = { ATX:[150,86], SFX:[125,63.5], 'SFX-L':[125,63.5] };
const ROLES = {
  case:'Caixa', mobo:'Placa base', cpu:'Processador', cooler:'Refrigeració', gpu:'Gràfica',
  ram:'Memòria', psu:'Font', storage:'Emmagatzematge', fan:'Ventiladors', cables:'Cablatge'
};
const ROLE_COLOR = { mobo:'#5aa9e6', cpu:'#e8e4d8', cooler:'#35c4c8', gpu:'#ff8a3d', ram:'#b58cf2', psu:'#58c27d', fan:'#9fb0c0', cables:'#e6c94c', storage:'#f28cb1', case:'#8c939b' };
const FF_SIZE = { ATX:[244,305], mATX:[244,244], ITX:[170,170] };
const FF_RANK = { ITX:0, mATX:1, ATX:2 };
const FAN_SETUPS = { inc:'De sèrie', min:'Mínima', std:'Equilibrada', max:'Màxima', custom:'A mida' };
const DEF_DIR = { front:'in', side:'in', left:'in', bottom:'in', top:'out', rear:'out' };
/* Ancoratges de cada caixa: quants ventiladors hi van per posició i mida, segons el fabricant.
   inc = els que porta de sèrie [quants, mida, model] */
const STOCK = {
  aspect14:{ id:'aspect14', name:'Fractal Aspect 14 PWM', S:140, th:25, cfm:78, mm:2.05, db:35.5, color:0x1a1b1e, stock:true },
  gp18:{ id:'gp18', name:'Fractal Dynamic X2 GP-18', S:180, th:38, cfm:154, mm:1.7, db:33, color:0x1a1b1e, stock:true },
  gp14:{ id:'gp14', name:'Fractal Dynamic X2 GP-14', S:140, th:25, cfm:90, mm:1.9, db:32, color:0x1a1b1e, stock:true },
  rs120r:{ id:'rs120r', name:'Corsair RS120-R ARGB', S:120, th:25, cfm:68, mm:3.6, db:35, color:0x1c1d20, rgb:true, stock:true },
  asus12:{ id:'asus12', name:'ASUS 120 mm de sèrie', S:120, th:25, cfm:52, mm:1.5, db:26, color:0xe6e6e4, stock:true },
  sickle12:{ id:'sickle12', name:'Cooler Master SickleFlow 120', S:120, th:25, cfm:62, mm:2.5, db:27, color:0x1c1d20, stock:true },
  sickle92:{ id:'sickle92', name:'Cooler Master 92 mm de sèrie', S:92, th:25, cfm:38, mm:1.6, db:26, color:0x1c1d20, stock:true }
};
const VENT = {
  north:{ vent:{ front:{ 120:3, 140:2 }, top:{ 120:2, 140:2 }, rear:{ 120:1 }, left:{ 120:2, 140:2 } }, inc:{ front:[2,140,'aspect14'] }, leftY:'gpu', leftCool:145, leftNote:'Només a la versió Mesh, amb el suport lateral inclòs. Limita el dissipador a 145 mm.' },
  northxl:{ vent:{ front:{ 120:3, 140:3 }, top:{ 120:3, 140:2 }, rear:{ 120:1, 140:1 }, left:{ 120:2, 140:2 } }, inc:{ front:[3,140,'aspect14'] }, leftY:'gpu', leftCool:155, leftNote:'Només a la versió Mesh, amb el suport lateral inclòs. Limita el dissipador a 155 mm.' },
  torrent:{ vent:{ front:{ 120:3, 140:3, 180:2 }, bottom:{ 120:3, 140:3 }, rear:{ 120:1, 140:1 } }, inc:{ front:[2,180,'gp18'], bottom:[3,140,'gp14'] } },
  c3500x:{ vent:{ top:{ 120:3, 140:2 }, side:{ 120:3 }, rear:{ 120:1 } }, inc:{ side:[3,120,'rs120r'] } },
  o11evo:{ vent:{ top:{ 120:3, 140:2 }, side:{ 120:3, 140:2 }, bottom:{ 120:3, 140:2 }, rear:{ 120:1 } } },
  ap201:{ vent:{ top:{ 120:3, 140:2 }, bottom:{ 120:2 }, rear:{ 120:1 } }, inc:{ rear:[1,120,'asus12'] } },
  a3:{ vent:{ top:{ 120:3, 140:2 }, left:{ 120:3, 140:2 }, bottom:{ 120:3, 140:2 }, rear:{ 120:1 } }, leftY:'cpu', leftNote:'Al panell de malla, sobre la gràfica. No hi cap amb un dissipador de torre alt.' },
  ch260:{ vent:{ front:{ 120:2 }, top:{ 120:3, 140:2 }, rear:{ 120:1 } } },
  nr200p:{ vent:{ top:{ 120:2 }, bottom:{ 120:2 }, left:{ 120:2, 140:2 }, rear:{ 92:1 } }, inc:{ top:[1,120,'sickle12'], rear:[1,92,'sickle92'] }, leftY:'cpu', leftNote:'Amb el panell ventilat i el suport lateral inclosos. No hi cap amb un dissipador de torre alt.' }
};
/*COMPACT*/
const WORKLOADS = {
  idle:  { label:'Escriptori', cpu:.14, gpu:.06, base:32 },
  game:  { label:'Jocs',       cpu:.55, gpu:.94, base:50 },
  render:{ label:'Renderitzat',cpu:1,   gpu:.82, base:55 },
  peak:  { label:'Pic màxim',  cpu:1,   gpu:1,   base:60 }
};
const TEMPLATES = {
  basic:      { label:'Compacte bàsic', case:'ch260', mobo:'o-msi-pro-b850m-a-wifi', cpu:'9600x', cooler:'o-thermalright-phantom-spirit-120-se', gpu:'o-sapphire-pulse-oc-rx-9060-xt16', ram:'fury32', psu:'o-msi-mag-a650gl', storage:'nv3-1', fan:'p12', fanSetup:'std', aioPos:'auto' },
  matx:       { label:'Compacte mATX', case:'ch260', mobo:'b850m', cpu:'9700x', cooler:'u12a', gpu:'5070ti', ram:'fury32', psu:'rm750', storage:'sn850x', fan:'p12', fanSetup:'std', aioPos:'auto' },
  workstation:{ label:'Estació de treball', case:'northxl', mobo:'x870e', cpu:'9950x3d', cooler:'lf360', gpu:'5090tuf', ram:'veng64', psu:'px1300', storage:'9100pro', fan:'a12', fanSetup:'std', aioPos:'auto' },
  gaming:     { label:'Jocs 1440p', case:'north', mobo:'b850', cpu:'9800x3d', cooler:'pa120', gpu:'9070xt', ram:'fury32', psu:'rm850', storage:'990pro', fan:'p12', fanSetup:'std', aioPos:'auto' },
  cube:       { label:'Cub mATX', case:'d33', mobo:'b850m', cpu:'9800x3d', cooler:'pa120', gpu:'9070xt', ram:'fury32', psu:'rm750', storage:'990pro', fan:'p12', fanSetup:'std', aioPos:'auto', disks:['nv3-2','iw4'] },
  showcase:   { label:'Aparador BTF', case:'c3500x', mobo:'z890btf', cpu:'265k', cooler:'lf360', gpu:'5080fe', ram:'tz5', psu:'rm1000', storage:'990pro', fan:'uni', fanSetup:'max', aioPos:'auto' },
  itx:        { label:'Mini ITX', case:'nr200p', mobo:'b850i', cpu:'9700x', cooler:'l12s', gpu:'5070fe', ram:'fury32', psu:'sf750', storage:'990pro', fan:'a12', fanSetup:'std', aioPos:'auto' },
  sandwich:   { label:'Sandvitx de 10 L', case:'terra', mobo:'b850i', cpu:'9700x', cooler:'axp90', gpu:'5070fe', ram:'fury32', psu:'sf750', storage:'990pro', fan:'a12', fanSetup:'std', aioPos:'auto', disks:['nv3-2'] },
  silent:     { label:'Silenciós', case:'northxl', mobo:'b850', cpu:'9700x', cooler:'d15g2', gpu:'9070', ram:'veng64', psu:'rm850', storage:'990pro', fan:'sw4', fanSetup:'std', aioPos:'auto' },
  broken:     { label:'Exemple amb errors', case:'nr200p', mobo:'b850m', cpu:'285k', cooler:'d15g2', gpu:'5090tuf', ram:'dom64', psu:'rm850', storage:'t705', fan:'t30', fanSetup:'max', aioPos:'auto' }
};
Object.values(TEMPLATES).forEach(t => Object.assign(t, { psuPos:'auto', psuFan:'auto', trays:1, disks:[], fan14:'a14g2', vent:null, stock:true, fanMode:'auto', ...t }));
TEMPLATES.workstation.disks = ['990pro','iw8']; TEMPLATES.silent.fanMode = 'quiet'; TEMPLATES.silent.fan14 = 'sw4h14'; TEMPLATES.gaming.fan = 'p12pro'; TEMPLATES.gaming.fan14 = 'p14pro'; for (const k of ['basic','matx','cube']) { TEMPLATES[k].fan = 'p12pro'; TEMPLATES[k].fan14 = 'p14pro'; } TEMPLATES.showcase.fan14 = 'uni14';
CATALOG.case.forEach(c => Object.assign(c, VENT[c.id]));
const WIFI = new Set(['x870e','b850i','z890btf','z890i']); // en porten encara que el nom no ho digui
const PART_ROLES = ['case','mobo','cpu','cooler','gpu','ram','psu','storage','fan'];
/*EXPAND*/
const find = (role, id) => byId(role, id) || CATALOG[role].find(x => x.top) || CATALOG[role][0];
const pick = s => Object.fromEntries(PART_ROLES.map(r => [r, find(r, s[r])]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const R = Math.round;

/* ============================================================
   2 · GEOMETRIA I VALIDACIÓ
   solve(estat) és pur: no toca ni el DOM ni Three.js. El 3D, el
   plànol 2D i l'auditoria llegeixen les MATEIXES caixes, de manera
   que el que es veu i el que es valida no es poden contradir.
   Eixos: X del darrere al davant · Y amunt · Z cap al vidre
   ============================================================ */
const mkBox = (role, part, x, y, z, dx, dy, dz, extra) => ({ role, part, x0:x, x1:x+dx, y0:y, y1:y+dy, z0:z, z1:z+dz, ...extra });
const overlap = (a, b) => {
  const d = [Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0), Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0), Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0)];
  return Math.min(...d) > 2 ? d : null; // 2 mm de tolerància de muntatge
};
// Longitud d'una corba Catmull-Rom que passa pels punts donats
function curveLength(pts) {
  const n = pts.length; let len = 0, prev = pts[0];
  const at = i => pts[clamp(i, 0, n-1)];
  for (let i = 0; i < n-1; i++) for (let k = 1; k <= 12; k++) {
    const t = k/12, a = at(i-1), b = at(i), c = at(i+1), d = at(i+2);
    const q = [0,1,2].map(j => .5*((2*b[j]) + (c[j]-a[j])*t + (2*a[j]-5*b[j]+4*c[j]-d[j])*t*t + (3*b[j]-a[j]-3*c[j]+d[j])*t*t*t));
    len += Math.hypot(q[0]-prev[0], q[1]-prev[1], q[2]-prev[2]); prev = q;
  }
  return len;
}

function aioMount(rads, size, wanted) {
  const ok = ['top','front','side'].filter(k => (rads[k] || []).includes(size));
  if (wanted && wanted !== 'auto' && ok.includes(wanted)) return { pos:wanted, ok:true, options:ok };
  if (ok.length) return { pos:ok[0], ok:true, options:ok };
  return { pos:Object.keys(rads)[0] || 'top', ok:false, options:ok };
}
const leftRad = c => c.id === 'nr200p' || c.leftMesh; // radiador lateral al costat esquerre, sobre la gràfica
function radBox(p, L, W, T, pos) {
  const c = p.c;
  if (pos === 'top') return mkBox('cooler','rad', p.rearIn + (c.ff === 'ATX' ? 14 : Math.min(2, c.topX ?? 2)), p.yT - T, p.glassIn - 5 - W, L, T, W, { mount:'top' });
  if (pos === 'front') return mkBox('cooler','rad', p.rearIn + (c.gpuFrontRad || c.maxGpu - 27), p.yT - 8 - L, (p.trayZ + p.glassIn)/2 - W/2, T, L, W, { mount:'front' });
  if (leftRad(c)) return mkBox('cooler','rad', c.leftMesh ? 20 : 48, p.gpuTop + 6, p.glassIn - T, L, W, T, { mount:'side', flat:true });
  return mkBox('cooler','rad', p.xGmax - 70 - W/2, p.yT - 12 - L, p.trayZ - T + 8, W, L, T, { mount:'side' });
}
/*MODS*/
// Volum de la font en una posició concreta. out = costat dels cables · face = cara del ventilador
function psuBox(p, pos, dir) {
  const c = p.c, L = p.ps.L, [w, h] = p.ps.dim || PSU_DIM[p.ps.fmt], x = Math.max(0, p.rearIn - 8), inn = dir === 'in', zc = (p.trayZ + p.glassIn)/2 - 4;
  // A terra i de través, al davant: els cables surten cap al panell dret i l'endoll mira al vidre
  if (pos.cross) return mkBox('psu','psu', c.L - 12 - w, p.yB + 1, p.glassIn - 26 - L, w, h, L, { out:[0,0,-1], face:[0,inn ? 1 : -1,0] });
  if (pos.wall === 'floor') return mkBox('psu','psu', x, p.yB + 1, zc - w/2, L, h, w, { out:[1,0,0], face:[0,inn ? 1 : -1,0] });
  if (pos.wall === 'roof') return mkBox('psu','psu', x, p.yT - h - 4, zc - w/2, L, h, w, { out:[1,0,0], face:[0,inn ? -1 : 1,0] });
  if (pos.wall === 'rear') return mkBox('psu','psu', pos.x0 ?? x, pos.y0 !== undefined ? pos.y0 : pos.y1 - w, 6, L, w, h, { out:[1,0,0], face:[0,0,-1] });
  if (pos.wall === 'side') return mkBox('psu','psu', p.rearIn + pos.x0 + (c.id === 'nr200p' || pos.flush ? 0 : (150 - w)/2), pos.y1 - L, pos.z === 'glass' ? p.glassIn - h - 1 : 3, w, L, h, { out:[0,-1,0], face:[0,0,(inn ? 1 : -1)*(pos.z === 'glass' ? -1 : 1)] });
  return mkBox('psu','psu', p.rearIn + pos.x1 - h, pos.y1 - L, (c.W - w)/2, h, L, w, { out:[0,-1,0], face:[inn ? -1 : 1,0,0] });
}

// Lloc exacte del ventilador i-èsim d'una posició
function fanBox(p, k, i, n, S, T, dir) {
  const c = p.c, zc = (p.trayZ + p.glassIn)/2 + 4, midX = (p.rearIn + p.xGmax)/2, sg = dir === 'in' ? 1 : -1, ex = (a, flip) => ({ axis:a.map(v => v*sg*flip), flow:dir, S });
  if (k === 'front') return mkBox('fan','front', c.frontX ?? p.xGmax + (c.fanX || 0), c.frontLow ? p.yB + 6 + S*i : (c.roof && n*S > p.yT - c.roof - 10 - p.yB ? (p.yT + p.yB + n*S)/2 : p.yT - (c.roof || 0) - 10) - S*(i+1), Math.min(zc - S/2, p.glassIn - S), T, S, S, ex([1,0,0], -1));
  if (k === 'side') return mkBox('fan','side', p.xGmax - 70 - S/2, (n*S > p.yT - 18 - p.yB ? (p.yT + p.yB + n*S)/2 : p.yT - 16) - S*(i+1), p.trayZ - T + 6, S, S, T, ex([0,0,1], 1));
  if (k === 'bottom') return mkBox('fan','bottom', (c.botX ?? midX) + (i - n/2)*(S+2), c.botY === 'recess' ? p.floorY - T - 2 : (c.botY === 'shroud' ? p.floorY : p.yB) + 1, p.glassIn - 8 - S, S, T, S, ex([0,1,0], 1));
  if (k === 'top') return mkBox('fan','top', p.rearIn + (c.topX ?? (c.ff === 'ATX' ? 12 : 6)) + i*(S+2), p.yT - T, p.glassIn - 1 - S, S, T, S, ex([0,1,0], -1));
  if (k === 'left' && c.riser) return mkBox('fan','left', p.card.x0 + 14 + i*(S+2), (p.card.y0 + p.card.y1 - S)/2, p.glassIn - T, S, S, T, ex([0,0,1], -1));
  if (k === 'left') return mkBox('fan','left', p.rearIn + (c.leftY === 'gpu' ? 60 : c.id === 'a3' ? 14 : 48) + i*(S+2), c.leftY === 'gpu' ? Math.max(p.floorY + 4, p.gpuTop - S*.8) : p.gpuTop + 6, p.glassIn - T, S, S, T, ex([0,0,1], -1));
  return mkBox('fan','rear', p.rearIn, Math.min(p.cpuY - S/2, p.yT - S - 4), Math.max(p.ihsZ + 32, p.glassIn - 6 - S), T, S, S, ex([1,0,0], 1));
}
// Amb què xoca un ventilador, o null si hi cap
function fanHit(p, b) {
  const hit = p.boxes.find(o => o.role !== 'fan' && o.part !== 'pcb' && overlap(o, b)); if (hit) return hit.role;
  if (b.part === 'rear' && b.z1 > p.glassIn + 2) return 'case'; if (b.y0 < p.yB - 2 || b.x1 > p.c.L + 1) return 'case';
  const o = (p.fans || []).find(o => o.part !== b.part && overlap(o, b)); return o ? 'fan' : null;
}
// Quants ventiladors d'una mida caben de veritat en una posició, amb el muntatge actual
function ventFit(p, k, S) {
  const max = (p.c.vent[k] || {})[S] || 0; if (blockedPos(p) === k) return 0; const q = { ...p, fans:p.fans.filter(f => f.part !== k) }, inc = p.stock && p.c.inc && p.c.inc[k] && p.c.inc[k][1] === S ? p.c.inc[k] : null, T = S === 140 ? p.f14.th : S === 120 ? p.f.th : S === 180 ? 38 : S > 140 ? 30 : 25;
  let n = 0; for (let i = 0; i < max; i++) if (!fanHit(q, fanBox(p, k, i, max, S, inc && n < inc[0] ? STOCK[inc[2]].th : T, DEF_DIR[k]))) n++;
  return k === 'top' ? Math.min(n, p.lim.fans ?? 9) : n;
}
const blockedPos = p => p.rad ? (p.rad.mount === 'side' && leftRad(p.c) ? 'left' : p.rad.mount) : null;
// Quins ventiladors demana el muntatge: { posició:[quants, mida, sentit] }
function ventPlan(p, s) {
  const c = p.c, bl = blockedPos(p), out = {}, setup = modsOn(s) && s.vent ? 'custom' : s.fanSetup, inc = c.inc || {}, cap = (k, n) => k === 'top' ? Math.min(n, p.lim.fans ?? 9) : n;
  if (setup === 'custom') { for (const k in s.vent || {}) { const v = s.vent[k]; if (k !== bl && c.vent[k] && Array.isArray(v) && c.vent[k][v[1]] && v[0] > 0) out[k] = [Math.min(v[0], c.vent[k][v[1]]), +v[1], v[2] === 'out' ? 'out' : 'in', Array.isArray(v[3]) ? v[3] : null]; } return out; }
  const intake = ['front','side','bottom','left'].find(k => c.vent[k]);
  for (const k in c.vent) {
    if (k === bl) continue; const def = s.stock !== false && inc[k], sz = def ? def[1] : c.vent[k][120] ? 120 : +Object.keys(c.vent[k])[0], full = c.vent[k][sz]; let n = 0;
    if (setup === 'inc') n = inc[k] ? inc[k][0] : 0;
    else if (setup === 'max') n = k === 'left' && !c.riser ? 0 : full;
    else if (setup === 'min') n = k === intake ? (def ? def[0] : 1) : k === 'rear' || (k === 'top' && !c.vent.rear) ? 1 : 0;
    else n = c.std ? (c.std.includes(k) ? full : 0) : k === intake || k === 'rear' || (k === 'top' && !c.vent.front) ? full : 0;
    if (setup === 'inc' && inc[k]) out[k] = [n, inc[k][1], DEF_DIR[k]]; else if (n) out[k] = [cap(k, n), sz, DEF_DIR[k]];
  }
  return out;
}

/*DRIVES*/
/*LINKS*/
function layout(s) {
  const q = pick(s), c = q.case, m = q.mobo, co = q.cooler, g = q.gpu, r = q.ram, f = q.fan; let ps = q.psu;
  const [mw, mh] = FF_SIZE[m.ff];
  const M = modsOn(s) ? s.mods : null, Mp = M && M.p; if (Mp && (Mp.L || Mp.W || Mp.H)) { const D = PSU_DIM[ps.fmt]; q.psu = ps = { ...ps, L:Mp.L || ps.L, dim:[Mp.W || D[0], Mp.H || D[1]] }; }
  const p = { ...q, q, c, mb:m, co, g, r, ps, f, mw, mh, disks:(s.disks || []).map((id, i) => ({ i, x:byId('storage', id) })).filter(d => d.x) };
  // Referències del xassís, deduïdes dels límits oficials
  p.glassIn = c.W - 4;
  const rz = c.riser; // gràfica dreta amb cable riser: el gruix de la targeta i el dissipador es reparteixen l'amplada
  p.thickMax = rz ? (typeof rz.T === 'function' ? rz.T(g.W) : rz.T) : null;
  p.coolMax = rz && rz.trade ? rz.trade(g.H, g.W) : m.btf && c.btfCool ? c.btfCool : c.maxCool;
  p.coolZ = p.glassIn - (rz && rz.over ? rz.T + 6 : 0);
  p.ihsZ = p.coolZ - p.coolMax;
  p.pcbZ = p.ihsZ - 7;
  p.trayZ = p.pcbZ - 8;
  p.rearIn = c.rearIn;
  p.xGmax = c.rearIn + c.maxGpu;
  // Posició de la font i tot el que en depèn
  const plist = PSU_POS[c.id]; p.pos = plist.find(x => x.id === s.psuPos) || plist[0];
  p.psuDir = p.pos.fan.includes(s.psuFan) ? s.psuFan : p.pos.fan[0];
  p.psuFmtOk = ps.fmt in p.pos.max; p.lim = p.pos.lim ? p.pos.lim(ps) : {};
  p.rads = { ...c.rad }; ['top','side'].forEach(k => { if (p.lim[k] && c.rad[k]) p.rads[k] = p.lim[k]; });
  p.trays = c.trays ? clamp(s.trays ?? 1, 0, 2) : 0;
  p.yB = c.feet + 1.5;
  p.yT = c.H - (c.hd || 0) - (c.topT ?? 10); // hd: nansa, compta a l'alçada total però no a dins
  p.floorY = c.shroud ? p.yB + c.shroud : p.yB;
  p.bx0 = c.rearIn + (c.boardOff ?? 2); p.bx1 = p.bx0 + mw;
  p.by1 = p.yT - (c.roof || 0) - c.topGap; p.by0 = p.by1 - mh;
  p.cpuX = p.bx0 + (m.ff === 'ITX' ? 80 : 98);
  p.cpuY = p.by1 - 77;
  p.slotY = p.by1 - (m.ff === 'ATX' ? 178 : 160);
  p.gpuTop = p.slotY + 6;
  p.ramX = [0,1,2,3].slice(0, m.slots).map(i => p.bx0 + (m.ff === 'ITX' ? 146 : 150) + i*9.5);
  const boxes = p.boxes = [];
  p.board = mkBox('mobo','pcb', p.bx0, p.by0, p.pcbZ - 1.6, mw, mh, 1.6);
  boxes.push(p.board);
  // Memòria: amb 2 mòduls, ranures 2 i 4
  const used = r.sticks === 2 && m.slots === 4 ? [1,3] : p.ramX.map((_, i) => i).slice(0, r.sticks);
  p.ramBoxes = used.map(i => mkBox('ram','dimm', p.ramX[i], p.by1 - 145, p.pcbZ + 3, 7.5, 133, r.H));
  boxes.push(...p.ramBoxes);
  // Gràfica
  p.card = !rz ? mkBox('gpu','card', p.rearIn, p.gpuTop - g.H, p.pcbZ + 4, g.L, g.H, g.W)
    : rz.face === 'back' ? mkBox('gpu','card', p.rearIn, rz.y1 - g.W, rz.z0 ?? Math.max(1, p.trayZ - g.H - 1), g.L, g.W, g.H)
    : mkBox('gpu','card', p.rearIn, rz.y0, rz.z0 ?? p.glassIn - 1 - g.H, g.L, g.W, g.H);
  if (!g.none) boxes.push(p.card);
  // Font
  p.mods = M; p.unit = psuBox(p, p.pos, p.psuDir);
  if (Mp) for (const k of ['x','y','z']) { p.unit[k+'0'] += Mp[k] || 0; p.unit[k+'1'] += Mp[k] || 0; }
  boxes.push(p.unit);
  // Refrigeració
  p.raise = 0;
  if (co.type === 'aio') {
    p.mount = aioMount(p.rads, co.size, s.aioPos);
    p.pump = mkBox('cooler','pump', p.cpuX - 36, p.cpuY - 36, p.ihsZ, 72, 72, co.H);
    p.rad = radBox(p, co.L, co.W, co.T, p.mount.pos);
    boxes.push(p.pump, p.rad);
  } else {
    const cx = p.cpuX + co.off, x0 = cx - co.L/2, x1 = cx + co.L/2;
    p.ramUnder = p.ramBoxes.some(b => b.x0 < x1 - 1 && b.x1 > x0 + 1);
    p.ramGap = p.ramUnder ? co.clr - r.H : null;
    if (p.ramUnder && p.ramGap < 0 && co.raise) p.raise = -p.ramGap;
    const fz = p.pcbZ + (co.type === 'low' ? Math.min(co.clr, co.H*.45) : Math.max(24, p.ramUnder ? Math.min(co.clr, 44) : 34));
    p.fins = mkBox('cooler','fins', x0, p.cpuY - co.W/2, fz, co.L, co.W, p.ihsZ + co.H - fz);
    p.base = mkBox('cooler','base', p.cpuX - 22, p.cpuY - 22, p.ihsZ, 44, 44, fz - p.ihsZ + 1);
    boxes.push(p.fins);
  }
  const frontRad = !!(p.rad && p.rad.mount === 'front');
  p.psuMax = p.pos.max[ps.fmt] ?? p.pos.max.ATX ?? 0; if (c.trays) p.psuMax = c.trays.max(p.trays, frontRad);
  p.gpuMax = Math.min(c.maxGpu, p.lim.gpu ?? 9999, frontRad ? p.rad.x0 - p.rearIn : 9999);
  // Safates de disc de 3,5" sota el carenat, i gàbia de discos a l'O11
  p.trayBoxes = []; for (let i = 0; i < p.trays; i++) p.trayBoxes.push(mkBox('tray','hdd', Math.min(p.xGmax - 108, p.rearIn - 8 + c.trays.max(1, frontRad) + 4) - i*108, p.yB + 1, p.trayZ + 8, 102, 40, 148));
  if (c.id === 'o11evo') p.trayBoxes.push(p.pos.id === 'lower' ? mkBox('tray','hdd', 20, 300, 8, 150, 130, 80) : mkBox('tray','hdd', 20, 30, 8, 150, 130, 80));
  p.coolTop = p.ihsZ + co.H + p.raise;
  p.bays = { big:0, small:0, ...(typeof c.bays === 'function' ? c.bays(p) : c.bays) };
  // Ventiladors: posició i mida reals; els que xoquen amb una altra peça s'ometen
  const f14 = byId('fan', s.fan14) || byId('fan', 'a14g2'), T = f.th; p.f14 = f14; p.fanMode = s.fanMode || 'auto'; p.stock = s.stock !== false;
  p.plan = ventPlan(p, s); p.fans = []; p.dropped = [];
  for (const k in (M ? M.f : {})) { if (M.f[k].length) p.plan[k] = [M.f[k].length, M.f[k][0].S, M.f[k][0].d]; else delete p.plan[k]; }
  for (const [k, [n, S, dir, use]] of Object.entries(p.plan)) {
    if (M && M.f[k]) { M.f[k].forEach((e, i) => p.fans.push(modBox(p, k, e, i))); continue; }
    const inc = s.stock !== false && c.inc && c.inc[k] && c.inc[k][1] === S ? c.inc[k] : null;
    // Es prova cada ancoratge i es queden els lliures
    const max = c.vent[k][S]; let done = 0; const lost = [];
    for (let i = 0; i < max && done < n; i++) { if (use && !use.includes(i)) continue; const m = inc && done < inc[0] ? STOCK[inc[2]] : S === 140 ? f14 : S === 120 ? f : { ...f, id:f.id + S, S, cfm:f.cfm*(S/120)**2 }, fb = fanBox(p, k, i, n === 1 && !use && k === 'bottom' ? 1 : max, S, m.th, dir); fb.m = m; fb.slot = i; const hit = fanHit(p, fb); if (hit) lost.push({ ...fb, by:hit }); else { p.fans.push(fb); done++; } }
    if (['custom','max'].includes(s.fanSetup)) p.dropped.push(...lost.slice(0, n - done));
  }
  boxes.push(...p.fans);
  // Sense cap ventilador del davant a l'alçada de la gràfica, n'hi cap una de més llarga
  if (c.gpuOpen && !frontRad && !p.fans.some(b => b.part === 'front' && b.y0 < p.card.y1 && b.y1 > p.card.y0)) p.gpuMax = Math.max(p.gpuMax, Math.min(c.gpuOpen, p.lim.gpu ?? 9999));
  placeDrives(p);
  // Cables: recorregut real, passant per darrere la safata
  const u = p.unit, o = u.out, mid = k => (u[k+'0'] + u[k+'1'])/2;
  const psuP = ['x','y','z'].map((k, i) => o[i] > 0 ? u[k+'1'] : o[i] < 0 ? u[k+'0'] : mid(k));
  const down = o[1] < 0, psuA = p.pos.cross ? [psuP[0] - 24, psuP[1] + 30, Math.max(9, psuP[2] - 14)] : down ? [psuP[0] - 6, psuP[1] - 20, psuP[2]] : [psuP[0] + 26, psuP[1], psuP[2]];
  const back = p.trayZ - 9, atxY = p.by1 - (m.ff === 'ITX' ? 60 : 78), gx = p.bx1 + 24;
  const gpx = p.card.x0 + g.L*(g.fans === 2 && g.L > 300 ? .52 : .66), gz = p.card.z1, K = p.card, back_ = rz && rz.face === 'back';
  // Dreta, el connector mira avall (darrere la placa) o amunt (al costat del vidre)
  p.gapGlass = !rz ? p.glassIn - K.z1 : back_ ? K.y0 - p.yB : (p.rad && p.rad.mount === 'top' ? p.rad.y0 : rz.top ?? p.yT - 26) - K.y1;
  const bend = Math.min(p.glassIn - 5, gz + 34);
  p.cable = {
    atx: m.btf ? [[p.bx1-10, atxY, p.trayZ-4],[p.bx1-4, atxY-20, back-10],[(p.bx1+psuA[0])/2, (atxY+psuA[1])/2, back-8],psuA,psuP]
               : [[p.bx1-6, atxY, p.pcbZ+14],[p.bx1+12, atxY, p.pcbZ+16],[gx+4, atxY-4, p.trayZ+4],[gx-4, atxY-26, back],[(gx+psuA[0])/2, (atxY+psuA[1])/2, back],psuA,psuP],
    eps: m.btf ? [[p.bx0+36, p.by1-10, p.trayZ-4],[p.bx0+44, p.by1-34, back-8],[(p.bx0+44+psuA[0])/2, (p.by1+psuA[1])/2, back-10],psuA,psuP]
               : [[p.bx0+36, p.by1-6, p.pcbZ+14],[p.bx0+36, p.by1+7, p.pcbZ+12],[p.bx0+40, p.by1+4, back],[(p.bx0+44+psuA[0])/2, (p.by1+psuA[1])/2, back-4],psuA,psuP],
    gpu: down // font penjada per sobre de la targeta: recorregut directe
      ? [[gpx, p.card.y1-10, gz-3],[gpx+1, p.card.y1-8, Math.max(gz+6, bend-6)],[gpx+14, p.gpuTop+22, bend-6],[(gpx+14+psuA[0])/2, (p.gpuTop+22+psuA[1])/2, (bend+psuA[2])/2],psuA,psuP]
      : [[gpx, p.card.y1-10, gz-3],[gpx+1, p.card.y1-12, Math.max(gz+6, bend-6)],[gpx+22, p.card.y1-34, bend-2],
         psuP[1] > p.gpuTop ? [Math.max(gpx+30, p.bx1+22), p.gpuTop+34, p.trayZ+6] : [Math.max(gpx+34, p.bx1+30), (p.card.y0+p.floorY)/2, Math.min(bend-6, (p.pcbZ+gz)/2+10)],psuA,psuP]
  };
  if (rz) {
    const pz = back_ ? K.z0 + g.H - 10 : K.z1 - g.H + 10, py = back_ ? K.y0 : K.y1, d = back_ ? -1 : 1, mx = Math.max(p.bx1 + 16, u.x0 + 12), bz = p.pcbZ + 18;
    p.cable = {
      atx:[[p.bx1-6, atxY, p.pcbZ+14],[p.bx1+8, atxY-4, bz],[(p.bx1+psuA[0])/2, (atxY+psuA[1])/2-10, (bz+psuA[2])/2],psuA,psuP],
      eps:[[p.bx0+36, p.by1-6, p.pcbZ+14],[p.bx0+40, p.by1+6, bz],[p.bx1-10, p.by1+5, bz],[p.bx1+8, p.by1-40, bz],[(p.bx1+psuA[0])/2+6, psuA[1]+20, psuA[2]],psuA,psuP],
      gpu:[[gpx, py, pz],[gpx+2, py + d*14, pz],[(gpx+mx)/2, py + d*22, pz],[mx+20, (py+psuA[1])/2, (pz+psuA[2])/2],psuA,psuP]
    };
  }
  for (const k in p.cable) p.cable[k] = p.cable[k].map(([x, y, z]) => [x, y, Math.max(z, k === 'atx' ? 12 : 8)]); // en caixes estretes, sense travessar el panell dret
  // Allargador intern fins a l'endoll posterior, quan la font no toca la paret del darrere
  p.iecY = p.pos.cross || rz && rz.face === 'back' ? p.yB + 16 : p.yT - 20; // en una cambra doble, a baix: a dalt hi ha les ranures de la gràfica
  p.iec = p.pos.cross ? [[p.rearIn, p.iecY, 20],[p.rearIn + 60, p.yB + 9, 24],[u.x0 - 34, p.yB + 9, mid('z')],[u.x0 - 8, p.yB + 30, u.z1 + 10],[mid('x'), mid('y'), u.z1 + 18],[mid('x'), mid('y'), u.z1]] : down && rz && rz.face === 'back' ? [[p.rearIn, p.iecY, 18],[p.rearIn + 60, p.yB + 9, 16],[mid('x') - 30, p.yB + 8, 24],[mid('x') + 50, p.yB + 30, mid('z') - 24],[u.x1 + 6, (u.y0 + u.y1)/2, mid('z')],[mid('x') + 20, u.y1 + 8, mid('z')],[mid('x') - 14, u.y1, mid('z')]] : down ? [[p.rearIn, p.yT - 20, Math.max(16, p.trayZ + 6)],[p.rearIn + 40, p.yT - 12, Math.max(14, p.trayZ + 4)],[(p.rearIn + mid('x'))/2 + 20, p.yT - 8, Math.max(14, p.trayZ + 4)],[mid('x') - 14, Math.min(p.yT - 2, u.y1 + 18), mid('z')],[mid('x') - 14, u.y1, mid('z')]] : null;
  p.plug = !rz ? [gpx, K.y1-10, gz] : back_ ? [gpx, K.y0, K.z0+g.H-10] : [gpx, K.y1, K.z1-g.H+10];
  p.len = Object.fromEntries(Object.entries(p.cable).map(([k, v]) => [k, R((curveLength(v) + 40)/5)*5]));
  if (g.none) { delete p.cable.gpu; delete p.len.gpu; }
  // Marges principals
  const under = p.fans.filter(b => b.part === 'bottom');
  p.m = {
    gpuLen: R(p.gpuMax - g.L),
    gpuGlass: R(p.gapGlass),
    bend: R(p.gapGlass + (g.angled || 0)), // connector inclinat: guanya espai per a la corba
    // Aire davant dels ventiladors de la gràfica. Dreta, respira pel panell de reixa del seu costat
    gpuBelow: rz ? R((back_ ? K.z0 : c.W - K.z1) + (p.fans.some(b => b.part === 'left') ? 20 : 0) + (c.openSides ? 22 : 0))
      : R(K.y0 - (u.out[0] > 0 && !c.shroud && u.y1 < K.y0 + 2 && u.y0 < p.yB + 30 && u.x1 > K.x0 && u.z1 > K.z0 && u.z0 < K.z1 ? u.y1 : p.floorY) - (under.length ? under[0].m.th + 1 : 0)),
    gpuThick: rz ? R(p.thickMax - g.H) : null,
    cooler: R(p.coolZ - p.coolTop),
    ram: co.type === 'aio' ? null : p.ramGap,
    psu: R(p.psuMax - ps.L),
    // Aire per doblegar els cables entre la font i la gràfica que hi passa per sota
    psuCable: down && !rz && p.card.x1 > u.x0 + 4 && p.card.z1 > u.z0 && p.card.z0 < u.z1 ? R(u.y0 - p.card.y1) : null,
    volume: c.L*c.W*c.H/1e6
  };
  if (g.none) Object.assign(p.m, { gpuLen:999, gpuGlass:999, bend:999, gpuBelow:99, gpuThick:null, psuCable:null });
  return p;
}
// Processador amb gràfics integrats, segons la nomenclatura de cada fabricant
const hasIgpu = x => x.socket === 'AM5' ? !/\d{4}\w*F\b/.test(x.name) : x.socket[0] === 'A' ? /\d{4}GE?\b/.test(x.name) : !/\dK?F\b/.test(x.name);

const CABLE_REACH = { ATX:{ atx:610, eps:650, gpu:600 }, 'SFX-L':{ atx:380, eps:480, gpu:450 }, SFX:{ atx:320, eps:420, gpu:400 } };

function power(p, wl) {
  const w = WORKLOADS[wl] || WORKLOADS.game, extra = p.drives.reduce((a, d) => a + d.x.w, 0) + p.fans.length*1.4 + (p.co.type === 'aio' ? 12 : 4) + p.r.sticks*3;
  const cpu = p.cpu.ppt*w.cpu, gpu = p.g.tgp*w.gpu, total = R(cpu + gpu + w.base + extra);
  return { cpu, gpu, total, load:R(total/p.ps.watt*100) };
}
/*THERMAL*/

// Amb «auto», prova totes les posicions de la font i es queda la millor
function solve(s) {
  const list = PSU_POS[find('case', s.case).id];
  if (list.some(x => x.id === s.psuPos)) return check(s);
  const fmt = find('psu', s.psu).fmt, fit = list.filter(x => fmt in x.max), use = fit.length ? fit : list;
  let best = null;
  use.forEach((x, i) => { const p = check({ ...s, psuPos:x.id }), k = p.crit*100 + p.warn*7 + p.dropped.length*2 + (x.lim && x.lim(find('psu', s.psu)).fans ? 1.5 : 0) + i*.1; if (!best || k < best.k) best = { k, p }; });
  best.p.psuAuto = true; return best.p;
}
/* Espai de l'usuari: el forat on ha d'anar la caixa, en mm. El fons va amb X i l'amplada amb Z.
   Els marges per als cables i l'aire són un criteri nostre, no una norma. */
const SPACE_KIND = { shelf:{ back:70, side:20, top:60 }, desk:{ back:60, side:0, top:0 } };
function spaceFit(c, sp) {
  const m = SPACE_KIND[sp.kind] || SPACE_KIND.shelf, free = { d:R(sp.d - c.L), w:R(sp.w - c.W), h:R(sp.h - c.H) }, need = { d:m.back, w:m.side*2, h:m.top };
  if (sp.kind === 'desk') free.h = Math.max(free.h, sp.h ? free.h : 999);
  const bad = ['w','h','d'].filter(k => sp[k] && free[k] < 0), tight = ['w','h','d'].filter(k => sp[k] && free[k] >= 0 && free[k] < need[k]);
  return { free, need, bad, tight, level:bad.length ? 'crit' : tight.length ? 'warn' : 'ok' };
}
function spaceCheck(p, sp, add) {
  if (!sp.w && !sp.h && !sp.d) return;
  const f = spaceFit(p.c, sp), nm = { w:'amplada', h:'alçada', d:'fons' }, W = { w:p.c.W, h:p.c.H, d:p.c.L }, l = f.bad.length ? f.bad : f.tight, v = ['w','h','d'].filter(k => sp[k]).map(k => f.free[k]);
  add('space', f.level, 'El teu espai', f.bad.length ? 'No hi cap' : f.tight.length ? 'Va justa' : 'Hi cap', f.bad.length ? `La caixa no hi entra: ${l.map(k => `${nm[k]}, fa ${R(W[k])} mm i en tens ${sp[k]}`).join('; ')}.` : f.tight.length ? `Hi entra, però queda poc lloc per als cables i l'aire: ${l.map(k => `${nm[k]}, sobren ${f.free[k]} mm i en recomanem ${f.need[k]}`).join('; ')}.` : `Hi entra i encara sobren ${Math.min(...v)} mm a la mesura més justa.`, ['case']);
}
function check(s) {
  const p = layout(s), { c, mb:m, co, g, r, ps, cpu } = p, M = p.m, checks = [];
  const add = (id, level, title, value, detail, roles) => checks.push({ id, level, title, value, detail, roles });
  const mm = n => `${n > 0 ? '+' : ''}${R(n)} mm`;
  const lv = (v, warn, crit) => v < crit ? 'crit' : v < warn ? 'warn' : 'ok';

  add('socket', cpu.socket === m.socket ? 'ok' : 'crit', 'Sòcol', m.socket, cpu.socket === m.socket ? `El processador i la placa comparteixen ${m.socket}.` : `El processador és ${cpu.socket} i la placa és ${m.socket}: físicament no hi entra.`, ['cpu','mobo']);
  if (m.ddr !== r.ddr) add('ddr', 'crit', 'Tipus de memòria', `DDR${r.ddr}`, `La placa necessita DDR${m.ddr} i el kit és DDR${r.ddr}: les ranures no són compatibles.`, ['ram','mobo']);
  else add('ddr', 'ok', 'Tipus de memòria', `DDR${m.ddr}`, `Placa i memòria són DDR${m.ddr}.`, ['ram','mobo']);
  const amd = cpu.socket[0] === 'A'; if (co.mask && !(co.mask & (amd ? 1 : 2))) add('mount', 'warn', 'Suport del dissipador', cpu.socket, `La fitxa del dissipador no esmenta ${cpu.socket}. Comprova si el fabricant en ven el kit de muntatge.`, ['cooler','cpu']);
  const ffOk = FF_RANK[m.ff] <= FF_RANK[c.ff];
  add('ff', ffOk ? 'ok' : 'crit', 'Format de placa', m.ff, ffOk ? `La caixa admet plaques ${boards(c)}.` : `La caixa només admet fins a ${c.ff}; la placa és ${m.ff}.`, ['mobo','case']);
  const radF = p.rad && p.rad.mount === 'front', gpuWhy = p.gpuMax < c.maxGpu ? (radF ? ' amb el radiador al davant' : ` amb la font a «${p.pos.n}»`) : '';
  if (g.none) add('igpu', hasIgpu(cpu) ? 'ok' : 'crit', 'Sortida de vídeo', hasIgpu(cpu) ? 'Integrada' : 'Sense imatge', hasIgpu(cpu) ? 'El processador porta gràfics integrats: connecta la pantalla a la placa base.' : `${cpu.name} no porta gràfics integrats: sense una gràfica dedicada no hi haurà imatge.`, ['gpu','cpu']);
  else {
  add('gpuLen', lv(M.gpuLen, 10, 0), 'Llargada de la gràfica', mm(M.gpuLen), M.gpuLen < 0 ? `La targeta fa ${g.L} mm i l'espai és de ${g.L + M.gpuLen} mm${gpuWhy}.` : `${g.L} mm de targeta en ${g.L + M.gpuLen} mm disponibles${gpuWhy}.`, ['gpu', p.gpuMax < c.maxGpu && !radF ? 'psu' : 'case']);
  if (g.noPlug) M.bend = Math.max(M.bend, 60);
  else add('gpuGlass', lv(M.bend, 30, 25), 'Corba del cable de la gràfica', mm(M.bend), M.bend < 25 ? `Al connector li queden ${M.bend} mm fins ${c.riser ? 'a la paret' : 'al vidre'}: el connector ${g.plug} quedaria doblegat. Cal un adaptador de 90° o més espai.` : M.bend < 30 ? 'Just. Doblega el cable a poc a poc i sense torçar el connector.' : 'Hi ha prou espai per corbar el cable sense forçar el connector.', ['gpu','cables']);
  if (M.gpuThick !== null) add('gpuThick', lv(M.gpuThick, 0, 0), 'Gruix de la gràfica', mm(M.gpuThick), `${g.H} mm de targeta en ${p.thickMax} mm${c.riser.trade ? `. Com més gruixuda, menys alçada queda per al dissipador: ara, ${p.coolMax} mm` : ''}.`, ['gpu','case']);
  if (c.riser) add('gpuBelow', lv(M.gpuBelow, 12, 0), 'Aire davant la gràfica', mm(M.gpuBelow), M.gpuBelow < 12 ? 'Els ventiladors de la targeta queden molt a prop del panell.' : 'La targeta agafa aire de fora a través del panell de reixa.', ['gpu']);
  else add('gpuBelow', lv(M.gpuBelow, 20, 0), 'Aire sota la gràfica', mm(M.gpuBelow), M.gpuBelow < 0 ? 'La targeta toca el terra de la caixa.' : M.gpuBelow < 20 ? 'Els ventiladors de la targeta tindran poc aire. Vigila la temperatura.' : 'Espai suficient perquè la targeta respiri.', ['gpu']);
  if (c.maxGpuW && g.W > c.maxGpuW) add('gpuW', 'crit', c.riser ? 'Alçada de la gràfica' : 'Amplada de la gràfica', mm(c.maxGpuW - g.W), `La targeta fa ${g.W} mm i la caixa n'admet ${c.maxGpuW}.`, ['gpu','case']);
  }
  if (s.space && s.space.on) spaceCheck(p, s.space, add);
  add('cooler', lv(M.cooler, 3, 0), co.type === 'aio' ? 'Bomba del processador' : 'Alçada del dissipador', mm(M.cooler), M.cooler < 0 ? `${co.type === 'aio' ? 'La bomba' : 'El dissipador'} arriba a ${R(co.H + p.raise)} mm i el límit és ${p.coolMax} mm${c.riser && c.riser.trade ? ` amb una gràfica de ${g.H} mm de gruix` : ''}.${p.raise ? ` S'hi compten ${R(p.raise)} mm d'apujar el ventilador per sobre de la RAM.` : ''}` : `${R(co.H + p.raise)} mm de ${p.coolMax} mm permesos${c.riser && c.riser.trade ? ` amb una gràfica de ${g.H} mm de gruix` : ''}.`, ['cooler','case']);
  if (co.type !== 'aio') {
    const gp = p.ramGap;
    if (gp === null) add('ram', 'ok', 'Memòria i dissipador', 'Lliure', 'El dissipador no passa per sobre dels mòduls.', ['ram','cooler']);
    else if (gp >= 0) add('ram', 'ok', 'Memòria i dissipador', mm(gp), `Hi caben mòduls de fins a ${co.clr} mm a sota.`, ['ram','cooler']);
    else add('ram', co.raise ? 'warn' : 'crit', 'Memòria i dissipador', mm(gp), co.raise ? `Mòduls de ${r.H} mm: cal apujar el ventilador davanter ${-gp} mm.` : `Mòduls de ${r.H} mm sota un dissipador que en deixa ${co.clr}.`, ['ram','cooler']);
  } else {
    const names = { top:'al sostre', front:'al davant', side:'al lateral' };
    add('rad', p.mount.ok ? 'ok' : 'crit', `Radiador de ${co.size} mm`, p.mount.ok ? names[p.mount.pos] : 'No hi cap', p.mount.ok ? `Hi cap un radiador de ${co.size} mm ${p.mount.options.map(k => names[k]).join(' i ')}.` : Object.values(c.rad).some(a => a.includes(co.size)) ? `La caixa l'admetria, però no amb la font a «${p.pos.n}».` : `${c.name} no té cap muntatge per a ${co.size} mm.`, ['cooler','case']);
  }
  { const lim = p.rad && p.mount.ok && (c.radT || {})[p.rad.mount]; if (lim && co.T > lim + 2) add('radT', co.T > lim + 5 ? 'crit' : 'warn', 'Gruix del radiador', mm(lim - co.T), `Radiador i ventiladors fan ${R(co.T)} mm i el fabricant en dona ${lim}. ${co.T > lim + 5 ? 'Cal un radiador més prim o ventiladors de 15 mm.' : 'Va molt just: confirma-ho abans de comprar, o fes servir ventiladors més prims.'}`, ['cooler','case']); }
  if (r.sticks > m.slots) add('slots', 'crit', 'Ranures de memòria', `${r.sticks} de ${m.slots}`, `El kit porta ${r.sticks} mòduls i la placa només té ${m.slots} ranures.`, ['ram','mobo']);
  else if (r.sticks === 4 && r.ddr === 5) add('slots', 'warn', 'Quatre mòduls DDR5', '4 de 4', 'Amb totes les ranures plenes la memòria sol treballar a menys velocitat.', ['ram','mobo']);
  const fmts = [...new Set(PSU_POS[c.id].flatMap(x => Object.keys(x.max)))], fOk = p.psuFmtOk;
  add('psuFmt', fOk ? 'ok' : ps.fmt !== 'ATX' && 'ATX' in p.pos.max && !p.pos.acc ? 'warn' : 'crit', 'Format de la font', ps.fmt, fOk ? `«${p.pos.n}» accepta ${Object.keys(p.pos.max).join(', ')}.` : ps.fmt !== 'ATX' && 'ATX' in p.pos.max && !p.pos.acc ? `Una font ${ps.fmt} hi va amb un suport adaptador a ATX.` : fmts.includes(ps.fmt) ? `En aquesta posició només hi van fonts ${Object.keys(p.pos.max).join(' o ')}.` : `La caixa només admet fonts ${fmts.join(' o ')}.`, ['psu','case']);
  add('psuLen', M.psu < 0 && c.softPsu ? 'warn' : lv(M.psu, 0, 0), 'Llargada de la font', mm(M.psu), `${c.softPsu ? 'Límit estimat, el fabricant no el publica a la fitxa. ' : ''}${ps.L} mm ${M.psu < 0 ? 'i el límit és de' : 'de'} ${p.psuMax} mm a «${p.pos.n}»${c.trays ? ` amb ${p.trays === 0 ? 'cap safata' : p.trays === 1 ? '1 safata' : '2 safates'} de disc` : ''}.`, ['psu','case']);
  if (M.psuCable !== null) add('psuCable', lv(M.psuCable, 18, 8), 'Cables entre la font i la gràfica', mm(M.psuCable), M.psuCable < 8 ? 'Els connectors de la font toquen la gràfica. Puja la font, tria\'n una de més curta o canvia-la de lloc.' : M.psuCable < 18 ? 'Hi passen justos: connecta els cables abans de fixar la font.' : 'Hi ha lloc per doblegar els cables per sobre de la gràfica.', ['psu','gpu']);
  if (p.pos.acc) add('psuAcc', 'warn', 'Accessori per a la font', 'A part', `Cal comprar: ${p.pos.acc}.`, ['psu']);
  if (p.psuDir === 'in' && p.pos.fan.includes('out')) add('psuAir', 'warn', 'Aire de la font', 'Calent', 'Amb el ventilador cap a dins, la font agafa l\'aire ja escalfat de la caixa. Només val la pena si el panell de fora no té reixa.', ['psu']);
  const pk = power(p, 'peak');
  add('load', pk.load > 88 ? 'crit' : pk.load > 75 ? 'warn' : 'ok', 'Càrrega de la font', `${pk.load} %`, pk.load > 88 ? `Pic de ${pk.total} W sobre ${ps.watt} W: no queda marge per als transitoris de la gràfica.` : pk.load > 75 ? `Pic de ${pk.total} W. Funciona, però una font més gran anirà més freda.` : `Pic de ${pk.total} W sobre ${ps.watt} W.`, ['psu','gpu']);
  if (g.plug === '12V-2x6' && ps.hp === 0) add('hp', 'warn', 'Connector de la gràfica', 'Amb adaptador', 'La gràfica va amb 12V-2x6 i la fitxa de la font no en porta cap de natiu. Caldrà l\'adaptador que ve amb la gràfica.', ['psu','gpu','cables']);
  else if (g.plug === '12V-2x6' && ps.hp === 1) add('hp', 'ok', 'Connector de la gràfica', 'Natiu', 'La font porta un cable 12V-2x6 o 12VHPWR.', ['psu','gpu','cables']);
  driveChecks(p, add);
  linkChecks(p, add);
  // Coses que no surten de les mides i que donen feina el dia del muntatge
  const chip = (m.name.match(/\b([XBAHZ][3-9]\d0)(?=[EMIA]?\b|[EMI]?[- ])/i) || [])[1], gen = +(cpu.name.match(/(?:Ryzen \d |i\d[- ])(\d{4,5})/) || [])[1] || 0;
  const old = cpu.socket === m.socket && chip && (
    (m.socket === 'AM5' && /^(A62|B65|X67)0$/i.test(chip) && gen >= 9000) || (m.socket === 'AM5' && /7500X3D|7700X3D|9850X3D|9950X3D2/.test(cpu.name)) ||
    (m.socket === 'AM4' && /^(A32|B35|X37|B45|X47|X57|A52|B55)0$/i.test(chip) && gen >= 5000 && gen < 6000) ||
    (m.socket === 'LGA1700' && /^(H61|B66|H67|Z69)0$/i.test(chip) && gen >= 13000) || (m.socket === 'LGA1851' && /Plus\b/.test(cpu.name)));
  if (old) add('bios', 'info', 'BIOS de la placa', 'Al dia', `${cpu.name} és més nou que la ${chip.toUpperCase()}. Si la placa fa temps que és al magatzem, pot no engegar fins que s'actualitzi la BIOS. ${m.io && m.io.f ? 'Aquesta es pot actualitzar sense processador, amb un llapis USB i el botó del darrere.' : 'Demana-la ja actualitzada o una placa que ho permeti sense processador.'}`, ['mobo','cpu']);
  if (m.socket === 'AM5' && r.ddr === 5 && r.mts > 6400) add('ramSpeed', 'info', 'Velocitat de la memòria', `${r.mts} MT/s`, 'En AM5, 6000 MT/s és el punt més equilibrat. Per sobre de 6400, moltes unitats no són estables o van en un mode més lent.', ['ram','cpu']);
  const wf = hasWifi(m);
  if (!wf) add('wifi', 'info', 'Wi-Fi', wf === false ? 'No en porta' : 'Per confirmar', wf === false ? 'La fitxa de la placa no en dona. Si no hi arriba el cable de xarxa, compta amb una targeta PCIe o un adaptador USB.' : 'El nom de la placa no diu que en porti. Si no hi arriba el cable de xarxa, mira-ho a la fitxa o compta amb una targeta o un adaptador USB.', ['mobo']);
  const est = [[c,'case'],[co,'cooler'],[g,'gpu'],...(p.dr.sata.used || p.dr.m2.used > 1 ? [[m,'mobo']] : [])].filter(([x]) => x.est.length); if (g.plug === '12V-2x6' && ps.hp === 2) est.push([{ est:['si porta connector 12V-2x6'] },'psu']);
  if (est.length) add('est', 'info', 'Dades deduïdes', `${est.reduce((a, [x]) => a + x.est.length, 0)}`, `La fitxa no les dona i s'han calculat per regla. ${est.map(([x, k]) => `${ROLES[k]}: ${x.est.join(', ')}`).join('. ')}. Confirma-ho al manual.`, est.map(([, k]) => k));
  const reach = CABLE_REACH[ps.fmt], short = Object.keys(p.len).filter(k => p.len[k] > reach[k]);
  add('cables', short.length ? 'warn' : 'ok', 'Abast dels cables', short.length ? 'Curts' : 'Arriben', short.length ? `El recorregut de ${short.map(k => ({ atx:'24 pins', eps:'EPS', gpu:'gràfica' })[k]).join(' i ')} supera el que porten les fonts ${ps.fmt}. Afegeix-hi extensors.` : `24 pins ${p.len.atx} mm · EPS ${p.len.eps} mm${p.len.gpu ? ` · gràfica ${p.len.gpu} mm` : ''}.`, ['cables','psu']);
  if (cpu.ppt > co.cap) add('cap', 'warn', 'Capacitat del dissipador', `${cpu.ppt} W`, `El processador pot dissipar ${cpu.ppt} W i el dissipador està pensat per a uns ${co.cap} W.`, ['cooler','cpu']);
  if (m.btf && !c.btf) add('btf', 'crit', 'Placa amb connectors posteriors', 'Sense obertures', `${c.name} no té els forats a la safata que necessita una placa BTF.`, ['mobo','case']);
  else if (m.btf) add('btf', 'ok', 'Placa amb connectors posteriors', 'Compatible', 'La safata té les obertures que calen.', ['mobo','case']);
  if (c.leftCool && p.fans.some(b => b.part === 'left') && co.type !== 'aio' && co.H > c.leftCool) add('leftCool', 'crit', 'Suport lateral de ventiladors', mm(c.leftCool - co.H), `Amb ventiladors al panell esquerre, el fabricant limita el dissipador a ${c.leftCool} mm i el teu en fa ${co.H}.`, ['cooler','fan']);
  if (!p.fans.length && !p.rad) add('noFan', 'warn', 'Ventilació', 'Sense ventiladors', 'No hi ha cap ventilador de caixa: la calor només sortirà per les reixes.', ['fan']);
  if (p.dropped.length) add('fans', 'warn', 'Ventiladors sense lloc', `${p.dropped.length} fora`, `${p.dropped.length === 1 ? 'S\'ha omès 1 ventilador que xocaria' : `S'han omès ${p.dropped.length} ventiladors que xocarien`} amb: ${[...new Set(p.dropped.map(d => ROLES[d.by].toLowerCase()))].join(', ')}.`, ['fan']);
  // Xocs volumètrics reals entre peces (AABB)
  p.hits = [];
  const bx = p.boxes.filter(b => b.role !== 'fan' && !(b.part === 'rad' && !p.mount.ok && !Object.keys(c.rad).length)); // sense cap muntatge de radiador, ja consta
  if (M.gpuLen < 0 && p.lim.gpu) bx.splice(0, bx.length, ...bx.filter(b => b.role !== 'gpu')); // ja consta com a gràfica massa llarga
  for (let i = 0; i < bx.length; i++) for (let j = i+1; j < bx.length; j++) {
    const a = bx[i], b = bx[j];
    if (a.role === b.role) continue;
    if (c.riser && [a, b].some(x => x.role === 'gpu') && M.gpuThick < 0) continue; // ja consta com a gràfica massa gruixuda
    if (a.role === 'ram' && b.part === 'fins' || b.role === 'ram' && a.part === 'fins') continue; // ja es valida amb «ramGap»
    const d = overlap(a, b);
    if (d && !p.hits.some(h => h.a.role === a.role && h.b.role === b.role)) p.hits.push({ a, b, d });
  }
  const wall = bx.filter(b => b.part !== 'pcb' && !(b.role === 'gpu' && M.gpuLen < 0)).find(b => b.y1 > c.H + 1 || b.x1 > c.L + 1 || b.y0 < 0 || b.x0 < -1 || (c.riser && b.y0 < p.yB - 2 && b.role === 'gpu'));
  if (p.hits.length) p.hits.forEach(h => add('hit', 'crit', `Xoc: ${ROLES[h.a.role].toLowerCase()} i ${ROLES[h.b.role].toLowerCase()}`, `${R(Math.min(...h.d))} mm`, `Les dues peces ocupen el mateix espai: ${h.d.map(R).join(' × ')} mm de solapament.`, [h.a.role, h.b.role]));
  else add('hit', 'ok', 'Xocs entre peces', 'Cap', 'Cap parella de volums se superposa.', []);
  if (p.mods) modChecks(p, add, wall, checks);
  const off = (s.off || []).filter(r => OFF_ROLES.includes(r)); if (off.length) add('off', 'warn', off.length === 1 ? 'Peça treta' : 'Peces tretes', `${off.length}`, `No hi són: ${off.map(r => ROLES[r].toLowerCase()).join(', ')}. L'espai queda reservat i les temperatures es calculen com si hi fossin, però sense aquestes peces el PC no funcionarà.`, off);
  if (wall) add('wall', 'crit', `${ROLES[wall.role]} fora de la caixa`, 'No hi cap', 'El volum travessa el xassís.', [wall.role, 'case']);

  const rank = { crit:0, warn:1, info:2, ok:3 };
  checks.sort((a, b) => rank[a.level] - rank[b.level]);
  p.checks = checks;
  p.crit = checks.filter(x => x.level === 'crit').length;
  p.warn = checks.filter(x => x.level === 'warn').length;
  p.score = clamp(100 - p.crit*22 - p.warn*6, 0, 100);
  return p;
}

// Simula qualsevol radiador sense canviar el muntatge
function testRadiator(p, size) {
  const spec = { 240:[277,120,52], 280:[315,140,52], 360:[397,120,52] }[size];
  return ['top','front','side'].map(pos => {
    if (!(p.c.rad[pos] || []).includes(size)) return { pos, level:'no', text:'La caixa no l\'admet' };
    if (!(p.rads[pos] || []).includes(size)) return { pos, level:'crit', text:'La font ho impedeix' };
    const b = radBox(p, ...spec, pos);
    const hit = p.boxes.find(o => !['cooler','fan','mobo'].includes(o.role) && overlap(o, b));
    if (hit) return { pos, level:'crit', text:`Xoca amb: ${ROLES[hit.role].toLowerCase()}`, box:b };
    return { pos, level:'ok', text:'Hi cap', box:b };
  });
}

// Cerca el mínim de canvis que elimina tots els conflictes
function autoFix(s0) {
  const quality = { gpu:x => x.perf, cpu:x => x.work*.5 + x.game*.5, cooler:x => (1 - x.r)*60, ram:x => x.gb*.3, psu:x => x.watt/60, case:x => FF_RANK[x.ff]*4, mobo:() => 0, fan:() => 0, storage:() => 0 };
  const base = pick(s0), start = { ...s0, psuPos:'auto', psuFan:'auto' };
  const cost = s => {
    const p = solve(s); let k = p.crit*100 + p.warn*7;
    for (const r of PART_ROLES) if (s[r] !== s0[r]) k += 5 + Math.max(0, quality[r](base[r]) - quality[r](p.q[r]))*.8;
    if (s.fanSetup !== s0.fanSetup) k += 2;
    return { k, p };
  };
  const roles = PART_ROLES.filter(r => r !== 'storage');
  const pool = Object.fromEntries(roles.map(r => [r, CATALOG[r].filter(x => x.top || x.mine || x.id === s0[r])]));
  const near = (r, f, n) => pool[r].push(...CATALOG[r].filter(x => x.ext && f(x)).sort((a, b) => isOld(r, a) - isOld(r, b)).slice(0, n));
  if (base.cpu.socket !== base.mobo.socket || !['AM5','LGA1851'].includes(base.mobo.socket) || base.ram.ddr !== base.mobo.ddr) for (const ff of ['ATX','mATX','ITX']) near('mobo', x => x.socket === base.cpu.socket && x.ddr === base.ram.ddr && x.ff === ff, 2);
  if (!['AM5','LGA1851'].includes(base.mobo.socket)) near('cpu', x => x.socket === base.mobo.socket, 5);
  if (base.mobo.ddr === 4) near('ram', x => x.ddr === 4 && x.sticks === 2 && x.gb >= 16, 6);
  const moves = s => [...roles.flatMap(r => pool[r].filter(o => o.id !== s[r]).map(o => ({ ...s, [r]:o.id }))), ...['min','std','max'].map(f => ({ ...s, fanSetup:f }))];
  // Cerca en feix: conserva els 6 millors estats a cada pas
  let beam = [{ s:start, ...cost(start) }], best = beam[0];
  const seen = new Set();
  for (let step = 0; step < 5; step++) {
    const next = [];
    for (const n of beam) for (const s of moves(n.s)) {
      const key = PART_ROLES.map(r => s[r]).join() + s.fanSetup;
      if (seen.has(key)) continue; seen.add(key);
      next.push({ s, ...cost(s) });
    }
    next.sort((a, b) => a.k - b.k); beam = next.slice(0, 6);
    if (!beam.length || beam[0].k >= best.k) break;
    best = beam[0];
  }
  if (s0.trays > 1 && best.p.checks.some(x => x.id === 'psuLen' && x.level === 'crit')) { const t = { ...best.s, trays:1 }; best = { s:t, ...cost(t) }; }
  const out = best.p.drives.filter(d => !d.ok && d.i >= 0); // discos addicionals que no tenen lloc
  if (out.length) { const t = { ...best.s, disks:best.s.disks.filter((_, i) => !out.some(d => d.i === i)) }; best = { s:t, ...cost(t) }; }
  return { state:best.s, solved:best.p, disks:out.map(d => d.x), moved:best.p.pos.n !== solve(s0).pos.n, changes:PART_ROLES.filter(r => best.s[r] !== s0[r]).map(r => ({ role:r, from:base[r], to:find(r, best.s[r]) })) };
}

// Totes les posicions de la font a la caixa actual, amb el resultat de cadascuna
function psuOptions(s) {
  const c = find('case', s.case), ps = find('psu', s.psu);
  return PSU_POS[c.id].map(pos => {
    const p = check({ ...s, psuPos:pos.id }), usable = ps.fmt in pos.max || (ps.fmt !== 'ATX' && 'ATX' in pos.max && !pos.acc);
    const bad = p.checks.find(x => x.level === 'crit' && (x.roles.includes('psu') || ['gpuLen','rad','hit'].includes(x.id))) || p.checks.find(x => x.level === 'warn' && (x.roles[0] === 'psu' || x.id === 'fans'));
    return { pos, p, usable, bad };
  });
}
// El mateix equip a totes les caixes
function rankCases(s) {
  return CATALOG.case.filter(x => x.top || x.mine || x.id === s.case).map(c => ({ c, p:solve({ ...s, case:c.id, psuPos:'auto', psuFan:'auto', aioPos:'auto' }) })).sort((a, b) => a.p.crit - b.p.crit || a.p.warn - b.p.warn || a.p.m.volume - b.p.m.volume);
}
// Caixes de la base ampliada on el mateix equip encaixa sense errors, de més petita a més gran
function smallCases(s, n) {
  const out = [];
  for (const c of CATALOG.case.filter(x => x.ext && x.id !== s.case).sort((a, b) => a.L*a.W*a.H - b.L*b.W*b.H)) { const p = solve({ ...s, case:c.id, psuPos:'auto', psuFan:'auto', aioPos:'auto' }); if (!p.crit) out.push({ c, p }); if (out.length === n) break; }
  return out;
}
