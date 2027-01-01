/* ============================================================
   1b · DE DADES A PECES
   Cada constructor rep només les mides conegudes i completa la resta
   per regla. El que s'ha deduït queda apuntat a «est», i el programa ho diu.
   Serveix per a la base ampliada i per a les peces que afegeix l'usuari.
   ============================================================ */
const SOCKETS = ['AM5','LGA1851','AM4','LGA1700','LGA1200'];
const OPENDB = ['BuildCores OpenDB', 'https://github.com/buildcores/buildcores-open-db'];
const PERF = { 'RTX 5090':100, 'RTX 5080':72, 'RTX 5070 Ti':62, 'RTX 5070':48, 'RTX 5060 Ti':36, 'RTX 5060':30, 'RTX 5050':20, 'RTX 4090':84, 'RTX 4080 SUPER':64, 'RTX 4080':62, 'RTX 4070 Ti SUPER':54, 'RTX 4070 Ti':50, 'RTX 4070 SUPER':47, 'RTX 4070':40, 'RTX 4060 Ti':31, 'RTX 4060':25, 'RX 9070 XT':60, 'RX 9070':52, 'RX 9070 GRE':45, 'RX 9060 XT':34, 'RX 7900 XTX':64, 'RX 7900 XT':54, 'RX 7900 GRE':46, 'RX 7800 XT':43, 'RX 7700 XT':36, 'RX 7600 XT':27, 'RX 7600':25, 'Arc B580':28, 'Arc B570':24,
  // Generacions anteriors: serveixen per comprovar i ampliar un PC que ja es té, i surten al final de les llistes
  'RTX 3090 Ti':48, 'RTX 3090':44, 'RTX 3080 Ti':43, 'RTX 3080':39, 'RTX 3070 Ti':33, 'RTX 3070':31, 'RTX 3060 Ti':28, 'RTX 3060':21, 'RTX 3050':15, 'RTX 2080 Ti':31, 'RTX 2080 SUPER':27, 'RTX 2080':25, 'RTX 2070 SUPER':24, 'RTX 2070':21, 'RTX 2060 SUPER':20, 'RTX 2060':17, 'GTX 1660 Ti':14, 'GTX 1660 SUPER':14, 'GTX 1660':12, 'GTX 1650':8, 'GTX 1080 Ti':25, 'GTX 1080':19, 'GTX 1070 Ti':17, 'GTX 1070':15, 'GTX 1060':10, 'RX 6950 XT':48, 'RX 6900 XT':44, 'RX 6800 XT':41, 'RX 6800':35, 'RX 6750 XT':30, 'RX 6700 XT':28, 'RX 6650 XT':22, 'RX 6600 XT':21, 'RX 6600':18, 'RX 6500 XT':9, 'RX 5700 XT':22, 'RX 5700':19, 'RX 5600 XT':17, 'RX 5500 XT':11, 'RX 580':10, 'RX 570':9, 'Arc A770':25, 'Arc A750':23, 'Arc A580':20, 'Arc A380':9 };
// Peça que ja no es fabrica: es pot triar, però el programa no la recomana mai
const isOld = (r, x) => r === 'gpu' ? /^(RTX [23]0|GTX|RX [56]|Arc A)/.test(x.short) : r === 'cpu' || r === 'mobo' ? x.socket === 'LGA1200' || (r === 'mobo' && /\b[ABHXZ](320|350|370|470|4[019]0|5[1679]0)\b/i.test(x.name) && x.socket !== 'AM5' && !/X570/i.test(x.name)) : false;
const PSU_EFF = { b:.85, s:.87, g:.9, p:.92, t:.94, '':.86 };
const EFF_NAME = { b:'Bronze', s:'Silver', g:'Gold', p:'Platinum', t:'Titanium', '':'' };
const n1 = v => String(Math.round(v*10)/10).replace('.', ',');
// On s'ha confirmat la posició de la font de caixes importades: [com comença el nom, font, adreça]
const CASE_REF = [
  ['Lian Li Lancool 207', 'Lian Li: fitxa de la Lancool 207', 'https://lian-li.com/product/lancool-207/'],
  ['Montech HS01', 'Gamers Nexus: anàlisi de la HS01', 'https://gamersnexus.net/cases/montech-hs01-pro-hs02-pro-case-review-thermal-benchmarks-build-quality-noise'],
  ['Montech HS02', 'Gamers Nexus: anàlisi de la HS02', 'https://gamersnexus.net/cases/montech-hs01-pro-hs02-pro-case-review-thermal-benchmarks-build-quality-noise'],
  ['HAVN BF 360', 'Caseking: fitxa de la BF 360 Flow', 'https://www.caseking.de/en/havn-bf-360-flow-solid-pc-case-midi-tower-e-atx-black/GEHV-028.html'],
  ['ASUS Prime AP202', 'Caseking: fitxa de la Prime AP202', 'https://www.caseking.de/en/asus-prime-ap202-argb-pc-case-mid-tower-matx-argb-tempered-glass-white/GEAS-060.html'],
  ['Lian Li Vector V100 Mini', 'Caseking: fitxa de la Vector V100 Mini', 'https://www.caseking.de/en/lian-li-vector-v100-mini-pc-case-micro-atx-tempered-glass-black/GELI-989.html'],
  ['darkFlash Floatron F1', 'darkFlash: fitxa de la Floatron F1', 'https://darkflash.com/product/floatron-f1']
];
// Caixes importades amb la fitxa del fabricant llegida a mà: passa davant del que es dedueix. [patró, camps, font]
const LL = s => ['Lian Li: fitxa', `https://lian-li.com/product/${s}/`], MSI_R = s => ['MSI: fitxa', `https://www.msi.com/PC-Case/${s}/Specification`];
const CASE_FIX = (() => {
  const CO_F = ['Corsair: guia de la sèrie FRAME 4000D', 'https://www.corsair.com/eu/et/explorer/diy-builder/cases/frame-4000d-series-everything-you-need-to-know/'], CO_25 = ['Corsair: guia de la sèrie 2500', 'https://www.corsair.com/eu/en/explorer/diy-builder/cases/corsair-2500-series-cases-everything-you-need-to-know/'];
  const frame = () => ({ maxGpu:430, maxCool:170, psuMax:220, botY:'shroud', fans:{ front:3, rear:1, top:3, bottom:2, side:3 }, vent:{ front:{ 120:3, 140:2, 200:2 }, side:{ 120:3, 140:2 }, top:{ 120:3, 140:2, 160:2 }, rear:{ 120:1, 140:1 }, bottom:{ 120:2 } }, rad:{ top:[240,280,360], front:[240,280,360], side:[240,280,360] }, bays:{ big:2, small:4 } });
  const t = { 120:3, 140:2 }, r = [1,120,'argb12'], a3 = [3,120,'argb12'], v100 = (m, inc) => ({ maxGpu:m ? 415 : 420, maxCool:m ? 163 : 178, psuMax:m ? 200 : 220, botY:'shroud', fans:{ front:0, rear:1, top:3, bottom:2, side:3 }, vent:{ side:{ 120:3 }, top:t, rear:m ? { 120:1 } : { 120:1, 140:1 }, bottom:{ 120:2 } }, rad:{ top:m ? [240,360] : [240,280,360] }, bays:{ big:1, small:m ? 2 : 1 }, ...(inc ? { inc:{ side:a3, rear:r } } : null) });
  return [
    [/Vector V100$/, v100(0, 0), LL('vector-v100')], [/Vector V100R$/, v100(0, 1), LL('vector-v100')],
    [/Vector V100 Mini$/, v100(1, 0), LL('vector-v100-mini')], [/Vector V100R Mini$/, v100(1, 1), LL('vector-v100-mini')],
    [/Lancool 216$/, { maxGpu:392, maxCool:180, psuMax:220, botY:'shroud', fans:{ front:3, rear:1, top:3, bottom:2, side:0 }, vent:{ front:{ 120:3, 140:2, 160:2 }, top:t, rear:{ 120:1, 140:1 }, bottom:{ 120:2, 140:2 } }, inc:{ front:[2,160,'ll16'], rear:[1,140,'ll14'] }, rad:{ top:[240,280,360], front:[240,280,360] } }, LL('lancool-216')],
    [/Lancool 217$/, { maxGpu:380, maxCool:180, psuMax:220, botY:'shroud', fans:{ front:3, rear:1, top:3, bottom:3, side:0 }, vent:{ front:{ 120:3, 140:3, 170:2 }, top:t, rear:{ 120:1, 140:1 }, bottom:{ 120:3 } }, inc:{ front:[2,170,'ll17'], bottom:[2,120,'ll12'], rear:[1,140,'ll14'] }, rad:{ top:[240,280,360] } }, LL('lancool-217')],
    [/O11 Vision$/, { maxGpu:430, maxCool:174, psuMax:232, fans:{ front:0, rear:1, top:0, bottom:3, side:3 }, vent:{ side:t, bottom:{ 120:3, 140:3 }, rear:{ 120:1 } }, rad:{ side:[240,280,360] }, bays:{ big:2, small:3 } }, LL('o11-vision')],
    [/O11 Vision Compact$/, { fans:{ front:0, rear:1, top:0, bottom:3, side:3 }, vent:{ side:t, bottom:t, rear:{ 120:1 } }, rad:{ side:[240,280,360] } }, LL('o11-vision')],
    [/O11 Dynamic Mini V2$/, { maxGpu:400, maxCool:160, psuMax:200, fans:{ front:0, rear:1, top:3, bottom:3, side:2 }, vent:{ side:{ 120:2 }, top:t, bottom:{ 120:3 }, rear:{ 120:1 } }, rad:{ top:[240,280,360], side:[240] }, bays:{ big:2, small:2 } }, LL('o11-dynamic-mini-v2')],
    [/O11 Dynamic Mini V2 Flow$/, { maxGpu:400, maxCool:160, psuMax:200, fans:{ front:0, rear:1, top:3, bottom:3, side:2 }, vent:{ side:{ 120:2 }, top:t, bottom:{ 120:3 }, rear:{ 120:1 } }, inc:{ side:[2,120,'ll12'], bottom:[3,120,'ll12'] }, rad:{ top:[240,280,360], side:[240] }, bays:{ big:2, small:2 } }, LL('o11-dynamic-mini-v2')],
    [/DeepCool CG530 4F$/, { maxGpu:410, maxCool:160, psuMax:210, fans:{ front:0, rear:1, top:3, bottom:3, side:3 }, vent:{ side:t, top:t, bottom:{ 120:3 }, rear:{ 120:1 } }, inc:{ side:a3, rear:r }, rad:{ top:[240,280,360], side:[240,280] }, bays:{ big:2, small:3 } }, ['DeepCool: fitxa de la CG530 4F', 'https://www.deepcool.com/products/Cases/2024/19604.shtml']],
    [/NZXT H5 Flow \(2024\)$/, { maxGpu:410, maxCool:170, psuMax:200, botY:'shroud', fans:{ front:3, rear:1, top:2, bottom:2, side:0 }, vent:{ front:t, top:{ 120:2, 140:2 }, rear:{ 120:1 }, bottom:{ 120:2 } }, inc:{ front:[1,120,'f120q'], rear:[1,120,'f120q'] }, rad:{ top:[240], front:[240,280,360] }, bays:{ big:1, small:2 } }, ['NZXT: fitxa de la H5 Flow', 'https://nzxt.com/products/h5-flow']],
    [/Forge 112R$/, { maxGpu:330, maxCool:160, psuMax:200, fans:{ front:3, rear:1, top:2, bottom:0, side:0 }, vent:{ front:t, top:{ 120:2, 140:2 }, rear:{ 120:1 } }, inc:{ front:a3, rear:r }, rad:{ top:[240], front:[240] }, bays:{ big:2, small:3 } }, MSI_R('MAG-FORGE-112R')],
    [/PANO 110R PZ$/, { maxGpu:400, maxCool:160, psuMax:200, botY:'shroud', fans:{ front:0, rear:1, top:3, bottom:3, side:3 }, vent:{ side:t, top:t, rear:{ 120:1 }, bottom:{ 120:3 } }, inc:{ side:a3, rear:r }, rad:{ top:[240,280,360] }, bays:{ big:4, small:2 } }, MSI_R('MAG-PANO-110R-PZ')],
    [/Frame 4000D( Vault Series)?( Modular)?$/, frame(), CO_F], [/Frame 4000D RS Modular$/, { ...frame(), inc:{ front:[3,120,'rs12'] } }, CO_F],
    [/Corsair 2500D Airflow$/, { maxGpu:400, maxCool:180, fans:{ front:2, rear:1, top:3, bottom:3, side:2 }, vent:{ front:{ 120:2, 140:2 }, side:{ 120:2 }, top:{ 120:3, 140:3 }, bottom:{ 120:3, 140:3 }, rear:{ 120:1 } }, rad:{ top:[240,280,360], side:[240] } }, CO_25],
    [/Corsair 2500X$/, { fans:{ front:0, rear:1, top:3, bottom:3, side:2 }, vent:{ side:{ 120:2 }, top:{ 120:3, 140:3 }, bottom:{ 120:3, 140:3 }, rear:{ 120:1 } }, rad:{ top:[240,280,360], side:[240] } }, CO_25],
    [/Velox 300R Airflow PZ$/, { maxGpu:400, maxCool:165, psuMax:200, botY:'shroud', fans:{ front:3, rear:1, top:3, bottom:2, side:3 }, vent:{ front:{ 120:3, 140:3, 160:2 }, side:{ 120:3 }, top:{ 120:3, 140:3 }, rear:{ 120:1 }, bottom:{ 120:2 } }, inc:{ front:[2,160,'ms16'], rear:[1,120,'ms12'] }, rad:{ top:[240,280,360], front:[240,280,360], side:[240,360] } }, MSI_R('MPG-VELOX-300R-AIRFLOW-PZ')],
    [/PANO M100R PZ$/, { maxGpu:390, maxCool:175, psuMax:200, botY:'shroud', fans:{ front:0, rear:1, top:3, bottom:2, side:3 }, vent:{ side:{ 120:3 }, top:t, rear:{ 120:1, 140:1 }, bottom:{ 120:2 } }, inc:{ side:a3, rear:r }, rad:{ top:[240,360] }, bays:{ big:1, small:1 } }, MSI_R('MAG-PANO-M100R-PZ')]
  ];
})();
const fixCase = x => { const f = CASE_FIX.find(f => f[0].test(x.name)); if (!f) return x; const { psuMax, ...d } = f[1]; Object.assign(x, d, { ...(d.maxGpu ? { gpuFrontRad:Math.min(d.maxGpu - 27, x.L - 83), fanX:Math.min(0, x.L - 58 - d.maxGpu), softPsu:false } : null), psuRef:f[2], est:['la posició exacta de la placa i la font', ...(d.inc ? ['el cabal dels ventiladors de sèrie'] : [])] }); PSU_POS[x.id].forEach(q => { if (psuMax && q.max.ATX) q.max.ATX = psuMax; }); return x; };
STOCK.rs12 = { id:'rs12', name:'Corsair RS120 de sèrie', S:120, th:25, cfm:72.8, mm:4.15, db:36, color:0x1c1d20, stock:true };
Object.assign(STOCK, Object.fromEntries([['ms16','MSI de doble aspa de 160 mm de sèrie',160,25,85],['ms12','MSI de doble aspa de 120 mm de sèrie',120,25,55]].map(([id, name, S, th, cfm]) => [id, { id, name, S, th, cfm, mm:1.6, db:28, color:0x1c1d20, stock:true }])));
Object.assign(STOCK, Object.fromEntries([['ll16',160,30,92],['ll17',170,30,104],['ll14',140,25,68],['ll12',120,25,50]].map(([id, S, th, cfm]) => [id, { id, name:`Lian Li de ${S} mm de sèrie`, S, th, cfm, mm:1.4, db:27, color:0x1c1d20, stock:true }])));
const MK = {
  // kind 1: font sota el carenat · kind 2: font a la cambra posterior
  case(o) {
    const k = o.kind || 1, dual = k === 2, hung = k === 4, roof = k === 5 ? 92 : 0, mh = { ATX:305, mATX:244, ITX:170 }[o.ff], feet = dual ? 15 : 20, inner = o.H - 10 - feet - 1.5, glass = o.front === 'g', rearIn = 20;
    const shroud = dual || hung || roof ? 0 : Math.round(Math.max(90, Math.min(105, inner - mh - 14))), topGap = Math.round(roof ? 6 : hung ? Math.min(56, inner - mh - 60) : dual ? Math.max(18, Math.min(62, inner - mh - 55)) : Math.max(8, Math.min(60, inner - shroud - mh - 6)));
    const tl = o.L - rearIn - 28, nT = tl >= 366 ? 3 : 2, nF = k === 3 ? 2 : inner - shroud - 10 >= 368 ? 3 : 2, side = dual || glass && k === 1, bySize = (len, list) => list.filter(s => len >= { 240:282, 280:322, 360:402 }[s]);
    const rad = roof ? {} : { top:bySize(tl, [240,280,360]) }; if (side) rad.side = nF === 3 ? [240,280,360] : [240]; else if (k === 1 || roof) rad.front = nF === 3 ? [240,280,360] : [240,280];
    const max = o.maxPsu || (dual ? 200 : 180), id = o.id, ref = CASE_REF.find(r => o.name.startsWith(r[0])), sure = t => ref || o.custom ? t : `${t} Posició deduïda: confirma-la al manual abans de comprar.`;
    PSU_POS[id] = [dual ? { id:'rear', n:'Cambra posterior', wall:'rear', y0:27, fan:['out'], max:{ ATX:max }, tip:sure('Darrere la safata, a baix.') }
      : k === 3 ? { id:'ffloor', n:'Sota el carenat, al davant', wall:'floor', cross:true, fan:['out','in'], max:{ ATX:max }, tip:'De través i al davant, amb els cables cap al panell dret. Al lloc de sempre hi ha dos ventiladors que refreden la gràfica.' }
      : hung ? { id:'hang', n:'Al davant, al costat de la placa', wall:'side', x0:o.L - 162 - rearIn, y1:o.H - 30, fan:['out','in'], max:{ ATX:max, SFX:100, 'SFX-L':130 }, tip:'Penja del sostre, al davant. Ocupa el lloc dels ventiladors davanters de dalt. L\'orientació del ventilador és aproximada.' }
      : roof ? { id:'roof', n:'Al sostre', wall:'roof', fan:['in'], max:{ ATX:max }, tip:'Com a la Torrent gran: a dalt i mirant avall, amb tot el terra lliure.' }
      : { id:'floor', n:'Sota el carenat', wall:'floor', fan:['out','in'], max:{ ATX:max }, tip:sure('A baix i al darrere.') }];
    const vF = side ? { side:{ 120:nF, 140:2 } } : { front:{ 120:hung ? 2 : nF, 140:inner - 10 >= 430 && k === 1 ? 3 : 2, ...(roof ? { 180:2 } : null) } };
    return { id, name:o.name, b:o.b, ff:o.ff, ...(o.eatx ? { eatx:true } : null), L:o.L, W:o.W, H:o.H, maxGpu:o.maxGpu, gpuFrontRad:Math.min(o.maxGpu - 27, o.L - 28 - 55), maxCool:o.maxCool, shroud, ...(roof ? { roof, std:['front','rear'] } : null), ...(k === 3 ? { botY:'recess', botX:150 } : null), ...(hung ? { frontLow:true } : null), feet, topGap, rearIn, fanX:Math.min(0, o.L - 28 - o.maxGpu - 30),
      fans:{ front:side ? 0 : nF, rear:1, top:roof ? 0 : nT, bottom:dual || hung ? 3 : k === 1 ? 0 : 2, side:side ? nF : 0 }, rad, vent:{ ...vF, ...(roof ? null : { top:{ 120:nT, 140:2 } }), rear:{ 120:1 }, ...(dual || hung ? { bottom:{ 120:3, 140:2 } } : k === 3 ? { bottom:{ 120:2 } } : roof ? { bottom:{ 120:2, 140:2 } } : null) }, front:{ w:'wood', g:'glass', m:'mesh', p:'plain' }[o.front] || 'mesh', air:{ w:1, m:1, g:.88, p:.85 }[o.front] || 1, color:o.light ? 0xe4e4e0 : 0x1a1b1e, btf:!!o.btf, kind:o.kind, bays:{ big:o.b35 ?? (dual ? 2 : 1), small:o.b25 ?? 2 }, softPsu:!o.maxPsu, psuRef:o.custom ? null : OPENDB,
      ...(ref ? { psuRef:ref.slice(1) } : o.custom ? null : { posEst:true }),
      est:['on van els ventiladors i els radiadors', ref ? 'la mida exacta de cada marge' : 'la posició exacta de la placa i la font', ...(o.b35 === undefined ? ['els llocs de disc'] : []), ...(o.maxPsu ? [] : ['la llargada màxima de la font'])] };
  },
  mobo(o) {
    const top = o.gen || 4, m2s = o.m2s || Array.from({ length:o.m2 || 0 }, (_, i) => i ? Math.min(4, top) : top);
    return { id:o.id, name:o.name, b:o.b, ff:o.ff, socket:o.socket, ddr:o.ddr, slots:o.slots, btf:!!o.btf, m2:m2s.length, m2s, gen:m2s.length ? Math.max(...m2s) : 0, sata:o.sata ?? (o.ff === 'ITX' ? 2 : 4), tint:o.light ? 0xd9dbde : 0x16171a, est:[...(o.sata === undefined ? ['els ports SATA'] : []), ...(o.m2s && !o.cut ? [] : ['la velocitat de cada ranura M.2'])] };
  },
  cpu:o => ({ id:o.id, name:o.name, b:o.b, socket:o.socket, cores:o.cores, ppt:o.ppt, rth:o.rth || (o.ppt > 200 ? .1 : .17), game:o.game ?? 75, work:o.work ?? Math.min(100, Math.round(97*(o.cores/16)**.8)), est:[] }),
  gpu(o) {
    const H = Math.round(o.H || o.slots*20), W = o.W || (o.tgp >= 450 ? 146 : o.L >= 320 ? 138 : o.L >= 285 ? 130 : 122), vol = o.L*W*H/1e6;
    return { id:o.id, name:o.name, b:o.b, short:o.chip || 'GPU', L:o.L, W, H, tgp:o.tgp, rth:Math.round((25 + .055*Math.min(360, o.tgp/vol))/o.tgp*1000)/1000, perf:o.perf ?? PERF[o.chip] ?? Math.min(90, Math.round(o.tgp*.2)), fans:o.fans, noPlug:o.plug === '0', plug:{ h:'12V-2x6', 0:'cap connector', s:'PCIe 6 pins', 1:'PCIe 8 pins' }[o.plug] || `${o.plug} × PCIe 8 pins`, kg:Math.round((.2 + .45*vol)*10)/10, vram:o.vram, light:!!o.light, est:o.W ? [] : ['l\'alçada de la targeta sobre la placa'] };
  },
  ram:o => ({ id:o.id, name:o.name, b:o.b, H:o.H || (o.rgb ? 44 : 35), sticks:o.sticks, gb:o.gb, ddr:o.ddr, mts:o.mts, cl:o.cl, rgb:!!o.rgb, tint:o.light ? 0xc9ccd1 : 0x232529, est:o.H ? [] : ['l\'alçada dels mòduls'] }),
  psu:o => ({ id:o.id, name:o.name, b:o.b, fmt:o.fmt, watt:o.watt, L:o.L, eff:o.eff || '', hp:o.hp, est:[] }),
  storage(o) {
    if (o.k === 'sata') return { id:o.id, name:o.name, b:o.b, k:'sata', gen:0, tb:o.tb, w:3, est:[] };
    if (o.k === 'hdd') return { id:o.id, name:o.name, b:o.b, k:'hdd', gen:0, tb:o.tb, rpm:o.rpm, w:o.rpm >= 7000 ? (o.tb >= 6 && o.tb < 12 ? 9 : o.tb >= 12 ? 8 : 7) : o.tb >= 6 ? 6 : 5, db:o.rpm >= 7000 ? (o.tb >= 6 ? 30 : 28) : 25, est:['el consum i el soroll'] };
    return { id:o.id, name:o.name, b:o.b, gen:o.gen, tb:o.tb, w:{ 3:6, 4:8, 5:11 }[o.gen] || 8, est:[] };
  },
  fan:o => ({ id:o.id, name:o.name, b:o.b, S:o.S || 120, th:o.th, cfm:o.cfm, mm:o.mm || (o.S === 140 ? 1.6 : 1.8), db:o.db, rgb:!!o.rgb, color:o.light ? 0xe6e7ea : /noctua/i.test(o.name) && !/chromax/i.test(o.name) ? 0x7a5a45 : 0x1d1f22, est:o.mm ? [] : ['la pressió del ventilador'] }),
  cooler(o) {
    const fan = /noctua/i.test(o.name) && !/chromax/i.test(o.name) ? 0x7a5a45 : 0x1b1c1f, base = { id:o.id, name:o.name, b:o.b, mask:o.mask || 0, db:o.db || 28, fan }, est = [];
    if (o.type === 'aio') { const [L, W] = { 240:[277,120], 280:[317,140], 360:[397,120] }[o.size]; if (!o.db) est.push('el soroll'); if (!o.T) est.push('el gruix del radiador amb ventiladors'); const T = o.T || 52, k = T >= 60 ? .007 : 0; return { ...base, type:'aio', size:o.size, L, W, T, H:55, r:{ 240:.16, 280:.145, 360:.13 }[o.size] - k, cap:{ 240:235, 280:270, 360:310 }[o.size] + k*2000, ...(o.cap ? { cap:o.cap } : null), est }; }
    if (!o.W) est.push('l\'amplada i el fons del dissipador'); if (!o.db) est.push('el soroll');
    if (o.type === 'low') { const small = o.H < 50, s = o.W || (small ? 95 : o.H > 100 ? 140 : 120); return { ...base, type:'low', L:o.L || s, W:s, H:o.H, off:0, clr:small ? 99 : 40, r:o.H < 40 ? .55 : o.H < 50 ? .45 : o.H < 60 ? .4 : o.H < 70 ? .36 : .33, cap:o.H < 40 ? 70 : o.H < 50 ? 90 : o.H < 60 ? 100 : o.H < 70 ? 115 : 130, ...(o.cap ? { cap:o.cap } : null), est }; }
    const two = o.towers === 2, big = o.H >= 163, sm = o.H < 135;
    return { ...base, type:'tower', towers:two ? 2 : 1, L:o.L || (two ? (big ? 145 : 135) : sm ? 72 : big ? 88 : 78), W:o.W || (sm ? 96 : big ? 142 : 125), H:o.H, off:two ? -5 : 0, clr:two ? 42 : 99, raise:two, r:two ? (big ? .17 : .182) : sm ? .3 : big ? .2 : .22, cap:two ? (big ? 255 : 235) : sm ? 110 : big ? 205 : 180, ...(o.cap ? { cap:o.cap } : null), est };
  }
};
const slugId = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\+/g, 'plus').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const BRANDS = ['Jonsbo','NCASE','Thermaltake','Seagate','Kioxia','Fractal Design','Corsair','Lian Li','ASUS','DeepCool','Cooler Master','MSI','Gigabyte','AMD','Intel','Noctua','Thermalright','NZXT','Arctic','NVIDIA','Sapphire','Kingston','G.Skill','Seasonic','Samsung','WD','Crucial','be quiet!','Phanteks'];
// Dades que faltaven a les peces del catàleg propi
{
  const add = (r, o) => Object.entries(o).forEach(([id, x]) => Object.assign(CATALOG[r].find(q => q.id === id), x));
  const M2 = { x870e:'55544', b850:'5544', b850m:'544', b850i:'55', z890:'5444', z890btf:'544444', b860m:'544', z890i:'55' }, SATA = { b850i:2, z890i:2 }; // una xifra per ranura: la generació PCIe
  add('mobo', Object.fromEntries(Object.entries(M2).map(([k, v]) => [k, { m2:v.length, m2s:[...v].map(Number), gen:5, sata:SATA[k] || 4 }])));
  add('mobo', { z890:{ est:['la velocitat de cada ranura M.2'] }, z890btf:{ est:['la velocitat de cada ranura M.2'] } });
  add('psu', { rm750:{ eff:'g' }, rm850:{ eff:'g' }, rm1000:{ eff:'g' }, px1300:{ eff:'p' }, hx1500:{ eff:'p' }, sf750:{ eff:'p' }, sf1000:{ eff:'p' }, sf1000l:{ eff:'g' } });
  for (const r in CATALOG) CATALOG[r].forEach(x => { x.b = BRANDS.find(b => x.name.startsWith(b)) || x.name.split(' ')[0]; x.est = x.est || []; x.top = true; if (r === 'mobo' || r === 'ram') x.ddr = 5; if (r === 'psu') x.hp = 1; if (r === 'cooler') x.mask = 3; });
}
// Connexions i referències d'una peça (el format és a links.js)
const NOIO = {};
function readLink(r, x, a) {
  if (!a) { x.io = NOIO; return; }
  const [io, mpn, asin, ean] = a, o = {};
  io.split(';').forEach(t => { if (!t) return; const k = t[0], v = t.slice(1); o[k] = k === 'v' ? v.split(',').map(Number) : k === 'f' ? 1 : k === 'c' ? +(v || 1) : k === 'q' ? v.split(',').map(Number) : k === 'w' || k === 'x' || k === 'b' || r === 'psu' && k === 'm' ? v : +v; });
  x.io = o; x.mpn = mpn; x.asin = asin ? 'B0' + asin : ''; x.ean = ean ? String(parseInt(ean, 36)).padStart(13, '0') : '';
}
// Llegeix les línies de db.js
{
  const seen = new Set(), uid = t => { let id = 'o-' + slugId(t), k = 2; while (seen.has(id)) id = `o-${slugId(t)}-${k++}`; seen.add(id); return id; };
  const rows = (k, f) => { const { t, r } = DB[k], B = t[0]; CATALOG[k].push(...(r ? r.split('\n') : []).map(l => { const a = l.split('|'); const o = f(a, B && k !== 'cpu' ? B[a[0]] : null, i => +a[i], t); o.id = uid(o.name + (o.key || '')); delete o.key; const x = k === 'case' ? fixCase(MK.case(o)) : MK[k](o); x.ext = true; readLink(k, x, a.slice(-4)); return x; })); };
  rows('case', (a, b, n) => ({ b, name:`${b} ${a[1]}`, ff:a[2].replace('+', ''), eatx:a[2].endsWith('+'), L:n(3), W:n(4), H:n(5), maxGpu:n(6), maxCool:n(7), maxPsu:n(8), kind:n(9), front:a[10], light:n(11), btf:n(12), b35:a[13] ? n(13) : undefined, b25:a[14] ? n(14) : undefined }));
  rows('mobo', (a, b, n) => ({ b, name:`${b} ${a[1]}`, ff:a[2], socket:SOCKETS[a[3]], ddr:n(4), slots:n(5), btf:n(6), m2s:[...a[7]].map(Number), sata:a[8] ? n(8) : undefined, cut:a[11] === '1', light:n(10) }));
  rows('cpu', (a, b, n) => ({ b:a[0].split(' ')[0], name:a[0], socket:SOCKETS[a[1]], cores:n(2), ppt:n(3), rth:n(4), game:n(5), work:n(6) }));
  rows('gpu', (a, b, n, t) => ({ b, chip:t[1][a[2]], name:`${b} ${a[1]} ${t[1][a[2]]}`, key:a[8], L:n(3), slots:n(4), tgp:n(5), fans:n(6), plug:a[7], vram:n(8), light:n(9) }));
  rows('psu', (a, b, n) => { const w = a[3], nm = a[1].includes(w) ? a[1] : `${a[1]} ${w} W`; return { b, name:`${b} ${nm}`, fmt:['ATX','SFX','SFX-L'][a[2]], watt:n(3), L:n(4), eff:a[5], hp:n(6) }; });
  rows('ram', (a, b, n) => ({ b, name:`${b} ${a[1]} ${a[3]} × ${a[4]} GB`, key:`${a[5]}`, ddr:n(2), sticks:n(3), gb:a[3]*a[4], mts:n(5), cl:n(6), H:n(7), rgb:n(8), light:n(9) }));
  rows('fan', (a, b, n) => ({ b, name:`${b} ${a[1]}`, key:a[2], S:n(2), th:n(3), cfm:n(4), db:n(5), rgb:n(6), light:n(7), mm:n(8) }));
  rows('storage', (a, b, n) => { const tb = n(3), cap = tb >= 1 ? `${n1(tb)} TB` : `${Math.round(tb*1000)} GB`; return { b, name:`${b} ${a[1]} ${cap}`, ...(a[2] === 's' ? { k:'sata' } : a[2][0] === 'h' ? { k:'hdd', rpm:+a[2].slice(1) } : { gen:n(2) }), tb }; });
  rows('cooler', (a, b, n) => a[2] === '2' ? { b, name:`${b} ${a[1]}`, type:'aio', size:n(3), T:n(4), db:n(5), mask:n(6) } : { b, name:`${b} ${a[1]}`, type:a[2] === '1' ? 'low' : 'tower', H:n(3), towers:n(4), db:n(5), mask:n(6) });
}
// Peces de l'usuari: es refan des de les dades desades, amb els mateixos constructors
// FULL ho té tot; CATALOG és el que es pot triar (un comerç el pot limitar). byId troba sempre qualsevol peça.
let FULL = null, CUSTOM = [], VIS = null, HIDDEN = new Set();
function setVisible(f) {
  VIS = f;
  FULL = FULL || Object.fromEntries(Object.entries(CATALOG).map(([r, l]) => [r, l.filter(x => !x.mine)]));
  for (const r in CATALOG) { const l = FULL[r].filter(x => !HIDDEN.has(`${r}:${x.id}`) && (!f || f(r, x))); CATALOG[r] = l.length ? l : FULL[r].filter(x => x.top); }
  setCustom(CUSTOM);
}
function setCustom(list) {
  CUSTOM = list || [];
  FULL = FULL || Object.fromEntries(Object.entries(CATALOG).map(([r, l]) => [r, l.filter(x => !x.mine)]));
  for (const r in CATALOG) CATALOG[r] = CATALOG[r].filter(x => !x.mine);
  (list || []).forEach(o => { try { const x = MK[o.role]({ ...o.d, id:o.id, name:o.d.name, b:'Peça pròpia', custom:true }); x.mine = true; CATALOG[o.role].unshift(x); } catch (_) {} });
  INDEX = null;
}
let INDEX = null, BYNAME = null;
/* Catàleg actualitzable: un JSON amb peces i preus, sense codi (cataleg.json). El que porta el programa (BASE_CAT)
   i els que es descarreguen tenen el mateix format, i les peces passen pels mateixos constructors que la resta.
   applyCat torna a partir sempre de BASE, de manera que es pot cridar tantes vegades com calgui. */
let WPRICE = {}, BASE = null, OUT = 0;
const HAND = new Map(DB.x.split('\n').map(l => { const a = l.split('|'); return [a[0], a.slice(1)]; }));
function catPart(p) {
  const { tipus, nom, marca, font, m2s, custom, ...d } = p;
  const x = MK[tipus]({ ...d, name:nom, b:marca || BRANDS.find(b => nom.startsWith(b)) || nom.split(' ')[0], custom:tipus === 'case', ...(m2s ? { m2s:[...String(m2s)].map(Number) } : null) });
  x.top = x.web = true; if (font) x.ref = font; return x;
}
function applyCat(cats) {
  FULL = FULL || Object.fromEntries(Object.entries(CATALOG).map(([r, l]) => [r, l.filter(x => !x.mine)]));
  BASE = BASE || Object.fromEntries(Object.entries(FULL).map(([r, l]) => [r, [...l]]));
  const skip = []; WPRICE = {}; HIDDEN = new Set(); OUT = 0;
  for (const r in BASE) {
    const add = new Map(), core = new Set(BASE[r].filter(x => !x.ext).map(x => x.id));
    for (const c of cats) for (const p of c.peces || []) if (p.tipus === r) { if (core.has(p.id)) skip.push(p.nom); else add.set(p.id, catPart(p)); }
    const N = new Set([...add.values()].map(x => wordKey(slugId(x.name))));
    // La peça importada equivalent s'aparta: mana la verificada
    const rest = BASE[r].filter(x => !(x.ext && (add.has(x.id) || N.has(wordKey(slugId(x.name)))))); OUT += BASE[r].length - rest.length;
    FULL[r] = [...rest.filter(x => !x.ext), ...add.values(), ...rest.filter(x => x.ext)];
    FULL[r].forEach(x => { delete x._p; delete x._s; if (!x.ext && !x.io) readLink(r, x, HAND.get(`${r}:${x.id}`)); });
  }
  INDEX = null;
  const key = k => { const [, r, n] = k.match(/^([a-z]+):(.+)$/) || []; if (!FULL[r]) return null; const x = byId(r, n) || renamed(r, slugId(n)); return x ? `${r}:${x.id}` : null; };
  for (const c of cats) {
    for (const p of c.peces || []) if (p.preu > 0) WPRICE[`${p.tipus}:${p.id}`] = [p.preu, p.botiga || ''];
    for (const k in c.preus || {}) { const q = key(k); if (q) WPRICE[q] = c.preus[k]; else skip.push(k); }
    (c.retirades || []).forEach(k => { const q = key(k); if (q) HIDDEN.add(q); });
    if (c.dataPreus) PRICE_DATE = c.dataPreus;
  }
  setVisible(VIS); return skip;
}
const byId = (role, id) => { if (!INDEX) { INDEX = {}; BYNAME = null; for (const r in CATALOG) INDEX[r] = new Map([...((FULL || CATALOG)[r]), ...CATALOG[r].filter(x => x.mine)].map(x => [x.id, x])); } return INDEX[role].get(id) || (/^o-/.test(id) ? renamed(role, id) : undefined); };
// Peça que en una versió anterior tenia un altre identificador: es busca per les mateixes paraules del nom
const wordKey = t => t.replace(/^o-/, '').split('-').sort().join('-');
function renamed(role, id) {
  if (!BYNAME) { BYNAME = {}; for (const r in CATALOG) { const m = BYNAME[r] = new Map(); (FULL || CATALOG)[r].filter(x => !x.mine).forEach(x => { const k = wordKey(slugId(x.name)); if (!m.has(k)) m.set(k, x); }); } }
  return BYNAME[role].get(wordKey(id));
}
