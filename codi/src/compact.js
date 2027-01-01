/* ============================================================
   1a · CAIXES COMPACTES  (mides del fabricant, en mm)
   Mateixos camps que CATALOG.case, i a més:
     gpuOpen   llargada de gràfica sense ventiladors al davant
     radT      gruix màxim del radiador amb ventiladors, per posició
     btfCool   dissipador màxim amb una placa de connectors posteriors
     openSides panells laterals de reixa · topT gruix del sostre · topX inici dels ventiladors de sostre
     botY      alçada on es cargolen els ventiladors de terra · frontLow ventiladors del davant des de baix
     riser     gràfica dreta amb cable riser: face (back darrere la placa, glass al costat del vidre),
               y1/y0 cantell, z0 cara, T gruix màxim, trade dissipador que hi cap segons el gruix de la gràfica
     bays      discos: big accepta 3,5" o 2,5", small només 2,5"
   est  dades que el fabricant no publica amb xifres i s'han deduït de les mides
   ============================================================ */
// Cerca dins del web del fabricant, per a les fitxes que canvien d'adreça
const webOf = (site, q) => `https://www.google.com/search?q=${encodeURIComponent(`site:${site} ${q}`)}`;
CATALOG.case.push(
  // --- mATX baixes, amb la font al costat de la placa o al davant ---
  { id:'ch160p', name:'DeepCool CH160 PLUS', ff:'mATX', L:375, W:195, H:323.5, maxGpu:328, gpuOpen:342, maxCool:164, shroud:0, feet:16, topGap:28, rearIn:4, boardOff:0, topX:2, frontLow:true, radT:{ top:60 },
    fans:{front:1,rear:1,top:2,bottom:0,side:0}, rad:{top:[240]}, front:'mesh', air:1, color:0x1c1d20, btf:false, bays:{ big:1, small:1 }, psuRef:['DeepCool: manual de la CH160 PLUS','https://www.deepcool.com/download/pdf/CH160_PLUS_Series.pdf'] },
  { id:'d33', name:'Jonsbo D33', ff:'mATX', L:455, W:238.2, H:368.4, maxGpu:408, gpuOpen:435, maxCool:172, shroud:0, feet:18, topGap:40, rearIn:8, boardOff:0,
    fans:{front:2,rear:1,top:3,bottom:3,side:0}, rad:{top:[240,360]}, front:'ribs', air:1, color:0x1b1c1f, btf:true, bays:{ big:2, small:0, note:'Un suport darrere la placa, per a dos discos de 3,5" o de 2,5".' }, psuRef:['Jonsbo: fitxa de la D33','https://www.jonsbo.com/en/products/D33Black.html'] },
  { id:'d32pro', name:'Jonsbo D32 PRO', ff:'mATX', L:396, W:207, H:314, maxGpu:365, maxCool:170, btfCool:164, shroud:0, feet:12, topGap:12, rearIn:8,
    fans:{front:0,rear:1,top:2,bottom:3,side:0}, rad:{top:[240]}, front:'mesh', air:1, color:0x1a1b1e, btf:true, bays:{ big:2, small:2, note:'Els dos de 3,5" comparteixen lloc amb dos dels quatre de 2,5".' }, psuRef:['Manual de la Jonsbo D32 PRO','https://www.manualslib.de/manual/1358719/Jonsbo-D32-Pro.html?page=2'] },
  { id:'d31', name:'Jonsbo D31 MESH', ff:'mATX', L:440, W:205, H:363, maxGpu:400, maxCool:168, shroud:0, feet:15, topGap:56, rearIn:12, boardOff:0, frontLow:true, frontX:406,
    fans:{front:1,rear:1,top:3,bottom:3,side:0}, rad:{top:[240,280,360]}, front:'mesh', air:1, color:0x1b1c1f, btf:false, bays:{ big:1, small:2 }, psuRef:['Jonsbo: fitxa de la D31 MESH','https://www.jonsbo.com/en/products/D31meshblack.html'], est:['les alçades de la font i la seva llargada màxima'] },
  { id:'z20', name:'Jonsbo Z20', ff:'mATX', L:382, W:198, H:335, hd:26, maxGpu:363, maxCool:163, shroud:0, feet:14, topGap:24, rearIn:8, boardOff:0, topX:2, radT:{ top:60 },
    fans:{front:0,rear:1,top:2,bottom:2,side:0}, rad:{top:[240]}, front:'mesh', air:1, color:0x1c1d20, btf:false, bays:{ big:1, small:2 }, psuRef:['Jonsplus: fitxa de la Z20','https://www.jonsbo.com/en/products/Z20Black.html'], est:['l\'alçada exacta de la font'] },
  { id:'xtm3', name:'Phanteks XT M3', ff:'mATX', L:460, W:235, H:370, maxGpu:405, gpuOpen:430, maxGpuW:175, maxCool:175, shroud:0, feet:15, topGap:62, rearIn:8, boardOff:0, radT:{ top:60 },
    fans:{front:2,rear:1,top:3,bottom:3,side:0}, rad:{top:[240,360]}, front:'mesh', air:1, color:0x1a1b1e, btf:true, bays:{ big:1, small:2, note:'Els tres suports són darrere la placa.' }, psuRef:['Phanteks: fitxa de l\'XT M3','https://phanteks.com/product/xt-m3-m25-black/'], est:['l\'orientació exacta de la font'] },
  { id:'d34', name:'Jonsbo D34', ff:'mATX', L:338.5, W:288.9, H:366, maxGpu:333, maxCool:165, shroud:0, feet:15, topGap:52, rearIn:2, boardOff:0, topX:2,
    fans:{front:0,rear:1,top:2,bottom:2,side:0}, rad:{top:[240,280]}, front:'glass', air:.95, color:0x18191c, btf:false, bays:{ big:2, small:0 }, psuRef:['Jonsbo: fitxa de la D34','https://www.jonsbo.com/en/products/D34.html'], est:['la llargada màxima de la font i la seva alçada'] },
  { id:'h3flow', name:'NZXT H3 Flow', ff:'mATX', L:389, W:225, H:400, maxGpu:352, gpuOpen:377, gpuFrontRad:317, maxCool:170, shroud:92, feet:20, topGap:28, rearIn:10, botY:'shroud', radT:{ top:70, front:63 },
    fans:{front:2,rear:1,top:2,bottom:2,side:0}, rad:{top:[240],front:[240,280]}, front:'mesh', air:1.04, color:0x1b1c1f, btf:true, bays:{ big:1, small:2 }, psuRef:['NZXT: fitxa de l\'H3 Flow (2025)',webOf('nzxt.com','H3 Flow specifications')] },
  { id:'q300l2', name:'Cooler Master Q300L V2', ff:'mATX', L:387, W:210, H:383, maxGpu:360, gpuFrontRad:305, maxCool:159, shroud:0, feet:12, topGap:20, rearIn:2, boardOff:0,
    fans:{front:2,rear:1,top:2,bottom:1,side:0}, rad:{front:[240]}, front:'mesh', air:.95, color:0x1b1c1f, btf:false, bays:{ big:1, small:2 }, psuRef:['Cooler Master: fitxa de la Q300L V2','https://www.coolermaster.com/en-global/products/q300l-v2/'] },
  { id:'popmini', name:'Fractal Design Pop Mini Air', ff:'mATX', L:432, W:215, H:393, maxGpu:365, gpuFrontRad:330, maxCool:170, shroud:95, feet:22, topGap:16, rearIn:20,
    fans:{front:2,rear:1,top:2,bottom:0,side:0}, rad:{top:[240],front:[240]}, front:'mesh', air:1.02, color:0x1a1b1e, btf:false, bays:{ big:2, small:2, note:'Hi caben dos suports més de 2,5", que es venen a part.' }, psuRef:['Fractal: fitxa de la Pop Mini Air',webOf('fractal-design.com','Pop Mini Air specifications')] },
  // --- Mini-ITX de forma clàssica ---
  { id:'tornano', name:'Fractal Design Torrent Nano', ff:'ITX', L:417, W:222, H:374, maxGpu:335, gpuFrontRad:313, maxCool:165, shroud:0, roof:92, feet:22, topGap:4, rearIn:22,
    fans:{front:2,rear:1,top:0,bottom:2,side:0}, std:['front','rear'], rad:{front:[240]}, front:'grille', air:1.1, color:0x1a1b1e, btf:false, bays:{ big:1, small:2 }, psuRef:['Fractal: fitxa de la Torrent Nano',webOf('fractal-design.com','Torrent Nano specifications')] },
  // --- Mini-ITX amb la gràfica dreta i cable riser ---
  { id:'nr200v2', name:'Cooler Master NR200P V2', ff:'ITX', L:372, W:185, H:292, maxGpu:356, maxGpuW:160, maxCool:67, shroud:0, feet:12, topGap:56, rearIn:6, openSides:true, topX:4,
    fans:{front:0,rear:0,top:2,bottom:2,side:0}, rad:{top:[240,280]}, front:'plain', air:.95, color:0x1b1c1f, btf:false, bays:{ big:1, small:1, note:'El de 3,5" va a baix i treu un ventilador.' }, riser:{ face:'glass', over:true, y0:44, T:80 }, psuRef:['Cooler Master: fitxa de la NR200P V2',webOf('coolermaster.com','NR200P V2')], est:['el lloc exacte de la font'] },
  { id:'terra', name:'Fractal Design Terra', ff:'ITX', L:343, W:153, H:218, maxGpu:322, maxGpuW:145, maxCool:77, shroud:0, feet:8, topGap:10, rearIn:6, openSides:true,
    fans:{front:0,rear:0,top:0,bottom:1,side:0}, rad:{}, front:'strip', air:1, color:0x6f7f6d, btf:false, bays:{ big:0, small:2, note:'Amb el ventilador de terra només en queda un.' },
    riser:{ face:'back', y1:203, T:w => w > 131 ? 62 : 72, trade:(t, w) => clamp((w > 131 ? 110 : 120) - t, 48, 77) }, psuRef:['Manual de la Fractal Terra',webOf('fractal-design.com','Terra manual')] },
  { id:'a4h2o', name:'Lian Li A4-H2O', ff:'ITX', L:326, W:140, H:244, maxGpu:322, maxGpuW:140, maxCool:55, shroud:0, feet:8, topGap:54, rearIn:4, boardOff:2, topX:2, openSides:true, radT:{ top:55 },
    fans:{front:0,rear:0,top:2,bottom:0,side:0}, rad:{top:[240]}, front:'plain', air:1, color:0x1b1c1f, btf:false, bays:{ big:0, small:1 }, riser:{ face:'back', y1:178, T:62 }, psuRef:['Lian Li: fitxa de l\'A4-H2O',webOf('lian-li.com','A4-H2O')], est:['l\'alçada màxima de la gràfica'] },
  { id:'t1', name:'NCASE T1 (FormD)', ff:'ITX', L:335, W:135, H:225, maxGpu:325, maxGpuW:140, maxCool:78, shroud:0, feet:5, topT:3, topGap:44, rearIn:4, topX:2, openSides:true, radT:{ top:46 },
    fans:{front:0,rear:0,top:2,bottom:0,side:0}, rad:{top:[240]}, front:'plain', air:1, color:0x2a2c30, btf:false, bays:{ big:0, small:1 }, riser:{ face:'back', y1:176, T:65, trade:t => clamp(113 - t, 48, 78) }, psuRef:['NCASE: T1 Sandwich Kit',webOf('ncased.com','T1 sandwich kit')], est:['el nombre de discos de 2,5"'] },
  { id:'era2', name:'Fractal Design Era 2', ff:'ITX', L:366, W:165, H:314, maxGpu:326, maxGpuW:137, maxCool:70, shroud:0, feet:10, topGap:58, rearIn:6, openSides:true, radT:{ top:58 },
    fans:{front:0,rear:0,top:2,bottom:2,side:0}, std:['bottom'], rad:{top:[240,280]}, front:'plain', air:1, color:0x2f3a46, btf:false, bays:{ big:0, small:4 }, riser:{ face:'back', y1:244, T:63, trade:t => clamp(118 - t, 55, 70) }, psuRef:['Fractal: fitxa de l\'Era 2',webOf('fractal-design.com','Era 2 specifications')] },
  { id:'tr100', name:'Thermaltake TR100', ff:'ITX', L:391, W:179, H:294, maxGpu:360, maxGpuW:155, maxCool:68, shroud:0, feet:10, topGap:53, rearIn:8, openSides:true, radT:{ top:53 },
    fans:{front:0,rear:0,top:2,bottom:0,side:0}, rad:{top:[240,280]}, front:'plain', air:1, color:0x1c1d20, btf:false, bays:{ big:0, small:2 }, riser:{ face:'back', y1:229, z0:6, T:70 }, psuRef:['Thermaltake: fitxa de la TR100',webOf('thermaltake.com','TR100')], est:['l\'alçada màxima de la gràfica'] },
  { id:'q58', name:'Lian Li Q58', ff:'ITX', L:342, W:170, H:250, maxGpu:320, maxGpuW:150, maxCool:67, shroud:0, feet:8, topGap:55, rearIn:4, topX:2, openSides:true,
    fans:{front:0,rear:0,top:2,bottom:1,side:0}, std:['top'], rad:{top:[240,280]}, front:'plain', air:1, color:0xe9eaec, btf:false, bays:p => p.ps.fmt === 'ATX' ? { big:0, small:2, note:'Amb font ATX es perden dos dels quatre llocs.' } : { big:1, small:3 }, riser:{ face:'back', y1:183, z0:6, T:62 }, psuRef:['Lian Li: fitxa de la Q58','https://lian-li.com/product/q58/'], est:['l\'alçada màxima de la gràfica'] },
  { id:'ridge', name:'Fractal Design Ridge', ff:'ITX', L:374, W:110, H:395, maxGpu:325, maxGpuW:137, maxCool:70, shroud:0, feet:12, topGap:20, rearIn:6, openSides:true,
    fans:{front:0,rear:0,top:0,bottom:0,side:0}, rad:{}, front:'plain', air:1, color:0x1a1b1e, btf:false, bays:{ big:0, small:4 }, riser:{ face:'glass', y0:48, z0:22, top:195, T:82, fanT:57 }, psuRef:['Manual de la Fractal Ridge',webOf('fractal-design.com','Ridge manual')] }
);
Object.assign(PSU_POS, {
  ch160p:[{ id:'front', n:'A dalt, al davant', wall:'front', x1:360, y1:297, fan:['out','in'], max:{ ATX:140, SFX:100, 'SFX-L':130 }, tip:'Penja del sostre, enganxada al frontal i amb els cables cap avall. El ventilador del davant va a sota: de 120 mm amb una ATX, de fins a 140 amb una SFX.' }],
  d33:[{ id:'side', n:'Al costat de la placa', wall:'side', x0:250, y1:350, fan:['out','in'], max:{ ATX:160, SFX:100, 'SFX-L':130 }, tip:'Penja al costat de la placa, amb el ventilador mirant al panell dret, igual que a la CH260.' }],
  d32pro:[{ id:'front', n:'Davant de la placa', wall:'front', x1:375, y1:302, fan:['out','in'], max:{ ATX:200, SFX:100, 'SFX-L':130 }, lim:p => ({ gpu:p.L <= 150 ? 365 : 288 }), tip:'Fins a 150 mm si la gràfica va a la primera ranura, i Jonsbo en recomana 140 o menys. Amb una gràfica de fins a 288 mm hi caben fonts de 200 mm.' }],
  d31:[
    { id:'high', n:'Davant, alta', wall:'front', x1:418, y1:325, fan:['out','in'], max:{ ATX:220 }, lim:p => ({ gpu:p.L <= 160 ? 400 : 330, top:[240,280] }), tip:'Deixa passar la gràfica llarga per sota. El radiador del sostre queda en 280 mm.' },
    { id:'low', n:'Davant, baixa', wall:'front', x1:418, y1:296, fan:['out','in'], max:{ ATX:220 }, lim:() => ({ gpu:330 }), tip:'Deixa lloc per al radiador de 360 mm, però la gràfica queda limitada a 330 mm.' }],
  z20:[
    { id:'front', n:'Davant de la placa', wall:'front', x1:368, y1:297, fan:['out','in'], max:{ ATX:180, SFX:100, 'SFX-L':130 }, lim:p => ({ gpu:p.L <= 160 ? 363 : 282 }), tip:'Per a fonts ATX. El fabricant recomana 150 mm o menys amb aire, i 140 amb líquida.' },
    { id:'side', n:'Al costat de la placa', wall:'side', x0:246, y1:297, flush:true, fan:['out','in'], max:{ SFX:100, 'SFX-L':130 }, tip:'Només SFX o SFX-L, contra el panell dret.' }],
  xtm3:[{ id:'side', n:'Al costat de la placa', wall:'side', x0:250, y1:356, fan:['out','in'], max:{ ATX:150, SFX:100, 'SFX-L':130 }, tip:'Penja del sostre, al davant. Deixa tot el terra per a ventiladors.' }],
  d34:[{ id:'rear', n:'Cambra posterior', wall:'rear', x0:4, y0:22, fan:['out'], max:{ ATX:180 }, tip:'Darrere la placa, amagada.' }],
  h3flow:[{ id:'floor', n:'Sota el carenat', wall:'floor', fan:['out','in'], max:{ ATX:185 }, tip:'S\'hi entra pel lateral dret.' }],
  q300l2:[{ id:'floor', n:'A baix, darrere', wall:'floor', fan:['out','in'], max:{ ATX:160 }, tip:'A terra, sota la gràfica.' }],
  popmini:[{ id:'floor', n:'Sota el carenat', wall:'floor', fan:['out','in'], max:{ ATX:150 }, tip:'Els discos de 3,5" són al davant, sota el mateix carenat.' }],
  tornano:[{ id:'roof', n:'Al sostre', wall:'roof', fan:['in'], max:{ ATX:200 }, tip:'Com a la Torrent gran: a dalt i mirant avall, amb tot el terra lliure.' }],
  nr200v2:[{ id:'side', n:'Davant de la placa', wall:'side', x0:174, y1:222, flush:true, fan:['out','in'], max:{ SFX:100, 'SFX-L':130 }, tip:'Darrere el frontal. La gràfica passa dreta entre la font i el panell esquerre.' }],
  terra:[{ id:'side', n:'Davant de la placa', wall:'side', z:'glass', x0:180, y1:200, flush:true, fan:['out'], max:{ SFX:100, 'SFX-L':130 }, tip:'A la cambra de la placa. La gràfica queda sola a l\'altra banda de la columna.' }],
  a4h2o:[{ id:'side', n:'Davant de la placa', wall:'side', z:'glass', x0:172, y1:176, flush:true, fan:['out'], max:{ SFX:100, 'SFX-L':130 }, tip:'A la cambra de la placa, sota el radiador.' }],
  t1:[{ id:'side', n:'Davant de la placa', wall:'side', z:'glass', x0:174, y1:174, flush:true, fan:['out'], max:{ SFX:100 }, tip:'A la cambra de la placa. Només SFX.' }],
  era2:[{ id:'side', n:'Davant de la placa', wall:'side', z:'glass', x0:178, y1:240, flush:true, fan:['out'], max:{ SFX:100, 'SFX-L':130 }, tip:'A la cambra de la placa.' }],
  tr100:[{ id:'side', n:'Davant de la placa', wall:'side', z:'glass', x0:178, y1:228, flush:true, fan:['out'], max:{ SFX:100, 'SFX-L':130 }, tip:'A la cambra dreta, amb la placa.' }],
  q58:[
    { id:'sfx', n:'Suport SFX, a baix', wall:'side', z:'glass', x0:174, y1:182, flush:true, fan:['out'], max:{ SFX:100, 'SFX-L':130 }, tip:'Deixa el sostre lliure per a un radiador de fins a 280 mm.' },
    { id:'atx', n:'Suport ATX, a dalt', wall:'side', z:'glass', x0:174, y1:236, flush:true, fan:['out'], max:{ ATX:160 }, lim:() => ({ top:[], fans:1 }), tip:'El suport ve amb la caixa. Es perden el radiador, un ventilador del sostre i dos llocs de disc.' }],
  ridge:[{ id:'side', n:'Davant de la placa', wall:'side', z:'glass', x0:178, y1:372, flush:true, fan:['out'], max:{ SFX:100, 'SFX-L':130 }, tip:'A dalt, al costat de la placa. La gràfica va a baix.' }]
});
Object.assign(STOCK, {
  aspect12:{ id:'aspect12', name:'Fractal Aspect 12 PWM', S:120, th:25, cfm:56, mm:1.7, db:31, color:0x1a1b1e, stock:true },
  f120q:{ id:'f120q', name:'NZXT F120Q', S:120, th:26, cfm:64, mm:2.2, db:28, color:0x1c1d20, stock:true },
  cm12:{ id:'cm12', name:'Cooler Master 120 mm de sèrie', S:120, th:25, cfm:50, mm:1.6, db:27, color:0x1c1d20, stock:true }
});
Object.assign(VENT, {
  ch160p:{ vent:{ front:{ 120:1, 140:1 }, top:{ 120:2 }, rear:{ 120:1 } } },
  d33:{ vent:{ front:{ 120:2 }, top:{ 120:3 }, bottom:{ 120:3 }, rear:{ 120:1 } } },
  d32pro:{ vent:{ top:{ 120:2, 140:2 }, bottom:{ 120:3, 140:2 }, rear:{ 120:1 } } },
  d31:{ vent:{ front:{ 120:1 }, top:{ 120:3, 140:2 }, bottom:{ 120:3, 140:2 }, rear:{ 120:1 } } },
  z20:{ vent:{ top:{ 120:2, 140:2 }, bottom:{ 120:2, 140:2 }, rear:{ 120:1, 92:1 } } },
  xtm3:{ vent:{ front:{ 120:2 }, top:{ 120:3 }, bottom:{ 120:3 }, rear:{ 120:1 } } },
  d34:{ vent:{ top:{ 120:2, 140:2 }, bottom:{ 120:2, 140:2 }, rear:{ 120:1 } } },
  h3flow:{ vent:{ front:{ 120:2, 140:2 }, top:{ 120:2, 140:2 }, bottom:{ 120:2 }, rear:{ 120:1 } }, inc:{ rear:[1,120,'f120q'] } },
  q300l2:{ vent:{ front:{ 120:2, 140:2 }, top:{ 120:2 }, bottom:{ 120:1 }, rear:{ 120:1 } }, inc:{ rear:[1,120,'cm12'] } },
  popmini:{ vent:{ front:{ 120:2, 140:1 }, top:{ 120:2, 140:1 }, rear:{ 120:1 } }, inc:{ front:[2,120,'aspect12'], rear:[1,120,'aspect12'] } },
  tornano:{ vent:{ front:{ 120:2, 140:2, 180:1 }, bottom:{ 120:2, 140:2 }, rear:{ 120:1 } }, inc:{ front:[1,180,'gp18'] } },
  nr200v2:{ vent:{ top:{ 120:2, 140:2 }, bottom:{ 120:2 } } },
  terra:{ vent:{ bottom:{ 120:1 } } },
  a4h2o:{ vent:{ top:{ 120:2 } } },
  t1:{ vent:{ top:{ 120:2 } } },
  era2:{ vent:{ top:{ 120:2, 140:2 }, bottom:{ 120:2 } }, inc:{ bottom:[2,120,'aspect12'] } },
  tr100:{ vent:{ top:{ 120:2, 140:2 } } },
  q58:{ vent:{ top:{ 120:2, 140:2 }, bottom:{ 120:1 } } },
  ridge:{ vent:{ left:{ 120:2, 140:2 } }, inc:{ left:[2,140,'aspect14'] }, leftY:'gpu', leftNote:'Van sobre la gràfica, al panell lateral. Amb ells, el gruix màxim de la gràfica baixa de 82 a 57 mm. El sostre admet tres ventiladors de 80 mm, que aquí no es calculen.' }
});
/*POPULARS*/
// Discos que admeten les caixes que ja hi eren. A la North, els de 3,5" van a les safates de sota el carenat
{
  const B = { north:p => ({ big:p.trays, small:2, trays:true }), northxl:p => ({ big:p.trays, small:2, trays:true }), torrent:{ big:2, small:4 }, c3500x:{ big:2, small:2 }, o11evo:{ big:2, small:4 }, ap201:{ big:1, small:3 }, a3:{ big:1, small:3 }, ch260:{ big:1, small:0, note:'Un sol suport, darrere la placa: un disc de 3,5" o un de 2,5".' }, nr200p:{ big:2, small:2, note:'Els de 3,5" van al terra i al davant, i treuen lloc a ventiladors.' } };
  for (const id in B) CATALOG.case.find(c => c.id === id).bays = B[id];
}
// Ordre del catàleg: primer les baixes d'estil CH260, després la resta de compactes i les torres
{
  const first = ['ch260','ch160p','d33','xtm3','d32pro','z20','a3','ap201','d31','d34','h3flow','q300l2','popmini','rampart','lumina','forgem100r'], pop = ['umbra','garrison','mirage','mithril','forge320r','forge100r','c3500x'], at = c => { const i = first.indexOf(c.id), j = pop.indexOf(c.id); return i >= 0 ? i : j >= 0 ? 30 + j : c.ff === 'ITX' ? 50 : 99; };
  CATALOG.case.sort((a, b) => at(a) - at(b));
}
const caseStyle = c => c.riser ? 'sff' : c.ff === 'ITX' ? 'itx' : c.ff === 'mATX' && c.H <= 402 && c.L*c.W*c.H < 43e6 ? 'low' : 'tower';
