/* ============================================================
   1c · PREUS
   Preus amb IVA vistos el 29/12/2026 a botigues espanyoles, i el 30/12/2026 els de caixes compactes i discos (a través de
   PCComTracker i TechPriceIndex). [preu, botiga, nota]
   PVP: el recomanat pel fabricant. En dòlars va sense impostos.
   Per actualitzar-los sense tocar codi, posa'ls a «preus» de cataleg.json: passen davant d'aquests.
   ============================================================ */
let PRICE_DATE = '29/12/2026 - 1/1/2027';
const PRICE_SRC = [['PCComTracker', 'https://pccomtracker.com/categorias'], ['TechPriceIndex', 'https://techpriceindex.com/es-es/gpu'], ['Gigacomponentes (PVP)', 'https://gigacomponentes.com/mejores-tarjetas-graficas/']];
const SHOP = { P:'PcComponentes', A:'Amazon.es', N:'Neobyte', C:'Coolmod', L:'Alternate', B:'PCBox', D:'Amazon.de' };
const PRICES = {
  case:{ north:[130.28,'D'], northxl:[171.09,'A'], torrent:[210.90,'N'], c3500x:[79.99,'P','versió RS-R ARGB, amb 3 ventiladors'], ap201:[80.97,'A'], a3:[65.90,'N'], ch260:[67.80,'P'], ch160p:[55.90,'N'], d33:[76.90,'N'], d32pro:[52.90,'N'], d31:[102.98,'A'], z20:[69.90,'N'], xtm3:[59.37,'A','sense ventiladors'], h3flow:[52.89,'N'], q300l2:[76.33,'A'], popmini:[114.84,'A'], terra:[203.90,'N'], tr100:[137.43,'A'], ridge:[154.99,'A','amb cable riser inclòs'],
    umbra:[53.99,'P'], garrison:[45.99,'P'], mirage:[61.99,'P'], rampart:[49.99,'P'], lumina:[50.99,'P'], mithril:[89.99,'P'], forgem100r:[44.90,'P'], forge320r:[65.99,'P'] },
  mobo:{ x870e:[664.34,'P'], b850:[257.98,'P'], b850m:[166.96,'P'], b850i:[345.90,'N'], z890:[314.14,'A'], z890btf:[642.93,'A'], z890i:[525.12,'A'] },
  cpu:{ '9950x3d':[620.95,'A'], '9800x3d':[409.90,'N'], '9700x':[274.90,'A'], '9600x':[186.95,'A'], '285k':[469.18,'A'], '265k':[417.04,'A'], '245k':[209.90,'N'] },
  cooler:{ d15g2:[146.89,'N'], u12a:[117.90,'N'], pa120:[44.95,'A'], l12s:[69.90,'A'], kr240:[150.64,'A','versió RGB'], lf280:[67.99,'P','versió Pro'], lf360:[78.37,'A','versió Pro'] },
  gpu:{ '5070ti':[1599.95,'C'], '5060ti':[898.99,'P'], '9070xt':[1159.99,'P'], '9070':[915,'L'] },
  ram:{ fury32:[662.10,'B'], veng64:[1139,'P'], tz5:[659,'L'], dom64:[2106.99,'A'], veng128:[2955.76,'A','versió RGB'] },
  psu:{ rm750:[99.95,'A'], rm850:[152.99,'P'], rm1000:[174.95,'A'], hx1500:[309.95,'A'], sf750:[159.95,'P'], sf1000:[199.95,'A'] },
  storage:{ '990pro':[464.95,'P'], sn850x:[833.34,'A','amb dissipador'], '9100pro':[473.99,'P'], t705:[869.99,'A'], 'nv3-1':[149.89,'N'], 'nv3-2':[303.90,'N'], '990pro1':[246.89,'P'], 'exg3-2':[249.95,'P'], '870evo1':[287.99,'P'], '870evo2':[625.04,'A'], 'bx500-1':[173.90,'N'], 'bx500-2':[299.37,'P'], 'a400-960':[133.90,'N'], barra2:[138.90,'N'], blue4:[207.90,'N'], iw4:[209.90,'N'], redp4:[217.99,'P'], barra8:[307.90,'N'], iw8:[374.95,'P'], iw12:[548.90,'N'] },
  fan:{ p12pro:[3.60,'P','en pack de 5'], p12:[3.19,'P'], p14pro:[6.09,'P'], p14:[4.14,'P'], a12:[29.90,'N'], a12g2:[32.45,'A','en pack de 2'], f12:[21.89,'N'], p12r:[14.90,'P'], a14:[24.89,'N'], a14g2:[38.45,'P','en pack de 2'], swp12:[28.89,'N'], sw4h14:[27.75,'P'], swp14:[35.99,'P'], pw314:[12.68,'P'], t30:[28.97,'N','en pack de 3'], rs120:[14.95,'A','versió ARGB'], rs140:[17.90,'P'], uni:[26.33,'A','en pack de 3'], uni14:[33.60,'A'], f140p:[13.90,'N'], mom14:[22.91,'N'] }
};
// Peces de la base ampliada amb preu localitzat: [patró, preu, botiga]
const PRICE_DB = {
  cpu:[[/9950X3D2/,812.90,'N'],[/9900X3D/,524.90,'N'],[/9850X3D/,519,'P'],[/9950X$/,489.88,'P'],[/7800X3D/,319.90,'N'],[/7700X3D/,316.99,'A'],[/7500X3D/,270.93,'P'],[/8700G/,329,'P'],[/8500G/,162.90,'N'],[/Ryzen 5 7600$/,212.99,'A'],[/5800X3D/,363.90,'N'],[/5950X/,333.90,'N'],[/5700X$/,196.90,'N'],[/5800X$/,191.91,'N'],[/5600XT/,155.90,'N'],[/5600X$/,147.90,'N'],[/5500$/,98.91,'N'],[/3800X$/,175,'A'],[/14900F/,555.90,'N'],[/14900$/,609.60,'A'],[/14700KF/,331.90,'N'],[/14600KF/,247.90,'N'],[/i5 14400$/,172.95,'A'],[/14100$/,130.90,'N'],[/250KF Plus/,218.99,'P'],[/250K Plus/,227.90,'N'],[/Ultra 7 265$/,396.90,'N'],[/Ultra 5 225$/,179.90,'P'],[/225F/,153.90,'A']],
  case:[[/Vector V100$/,78.26,'P'],[/Lancool 216$/,80.90,'N'],[/Light Base 500$/,89.99,'P'],[/NZXT H9 Flow$/,199,'A'],[/Meshify 3$/,208.95,'A'],[/PA602 Wood Modern/,288.05,'P'],[/Shadow Base 800 FX/,167.51,'A'],[/O11 Dynamic EVO XL/,203.90,'N'],[/View 290/,89.90,'N'],[/FRAME 4000D/i,95.99,'A']],
  cooler:[[/Pure Rock 3$/,19.99,'P'],[/AK620 G2/,63.90,'N'],[/AK620 Digital SE/,47.90,'N'],[/Freezer 36$/,29.95,'P'],[/Hyper 212 (Black)?$/,13.16,'P'],[/Pure Rock Pro 3/,39.99,'P'],[/Dark Rock 6$/,71.23,'P'],[/Dark Rock Pro 6/i,92.90,'N'],[/NH-U12S$/,89.90,'A'],[/NH-U9S/,69.90,'A'],[/AK500 Zero Dark/i,54.85,'P'],[/Liquid Freezer III (Pro )?420/i,89,'P'],[/L12Sx77/i,84.90,'A'],[/Kraken Core 240/,79.13,'P']],
  mobo:[[/TUF Gaming B850-PLUS WIFI/i,229.95,'A'],[/B850 AORUS ELITE WIFI7/i,199.99,'P'],[/PRO B850-S WIFI6E/i,165.99,'P'],[/X870E GAMING PLUS/i,255.89,'P'],[/STRIX B850-E/i,272.98,'P'],[/STRIX B850-F/i,345.99,'P'],[/B650 EAGLE$/i,112.95,'P'],[/A620M DS3H/i,86.95,'A'],[/STRIX Z890-E/i,353.22,'P'],[/STRIX Z890-A/i,301.96,'P'],[/STRIX X870E-E/i,435.99,'P'],[/X870E.*TOMAHAWK WIFI$/i,349.90,'A'],[/B650 TOMAHAWK/i,206.87,'A'],[/B550M DS3H/i,98.95,'P'],[/TUF GAMING B550M-PLUS$/i,109.99,'P'],[/TUF GAMING B550-PLUS$/i,141.95,'A'],[/PRIME B850M-A/i,149.99,'P'],[/B760M GAMING PLUS/i,138.99,'P'],[/Z790 TOMAHAWK/i,225.89,'P'],[/PRIME H810M-A/i,99.99,'P'],[/H610M-G/i,47.70,'A']],
  storage:[[/SkyHawk 6 TB/,273.90,'N'],[/WD Blue 6 TB/,277.90,'N'],[/WD Red Plus 6 TB/,342.90,'N'],[/WD Red Plus 8 TB/,389.44,'A'],[/WD Red Plus 10 TB/,510.90,'N'],[/WD Red Plus 12 TB/,569.95,'A'],[/WD Red Pro 8 TB/,466.76,'A'],[/WD Red Pro 12 TB/,655.90,'N'],[/WD Red Pro 14 TB/,852.58,'P'],[/WD Red Pro 18 TB/,965.81,'P'],[/WD Red Pro 22 TB/,1243.66,'B'],[/WD Gold 4 TB/,293.90,'N'],[/WD Gold 8 TB/,532.90,'N'],[/WD Gold 14 TB/,957.51,'A'],[/WD Gold 16 TB/,911.90,'N'],[/WD Gold 18 TB/,1137.98,'P'],[/IronWolf 2 TB/,194.89,'N'],[/IronWolf 10 TB/,506.66,'B'],[/IronWolf Pro 8 TB/,416.91,'N'],[/IronWolf Pro 16 TB/,745.13,'A'],[/870 EVO 4 TB/i,1180,'A'],[/BX500 4 TB/,925,'A'],[/A400 480 GB/,88.15,'A'],[/BX500 480 GB/,159.02,'A'],[/NV3 4 TB/,654.71,'P'],[/SN850X 2 TB/,549.73,'P']],
  psu:[[/RM750x/,129.95,'A'],[/RM850e/,119.90,'A'],[/CX750/,69.99,'P'],[/A850GL/,120.99,'P'],[/A750GL/,99.90,'P'],[/A650BN/,64.90,'N'],[/A1000GL/,189.95,'P'],[/Pure Power 12.*1000/,111.95,'P'],[/Pure Power 13 M 1000/,137.73,'P'],[/Dark Power 14 1200/,249.95,'P'],[/Core GX.*850/i,122.90,'N'],[/Strix.*1200/i,219,'A']]
};
// Xips gràfics: preu més baix d'avui, i PVP de llançament
const GPU_MIN = { 'RTX 5090':[7999.99,'P'], 'RTX 5080':[1899.99,'P'], 'RTX 5070 Ti':[1543,'L'], 'RTX 5070':[949.95,'C'], 'RTX 5060 Ti 16':[879.99,'P'], 'RTX 5060 Ti 8':[599.99,'P'], 'RTX 5060':[557,'L'], 'RTX 5050':[469.99,'P'], 'RX 9070 XT':[1094.90,'P'], 'RX 9070':[929.99,'P'], 'RX 9070 GRE':[799.95,'C'], 'RX 9060 XT 16':[749.99,'P'], 'RX 7600':[459.99,'P'], 'Arc B580':[449.99,'P'] };
const PVP = { gpu:{ 'RTX 5090':[2369,'€'], 'RTX 5080':[999,'$'], 'RTX 5070 Ti':[749,'$'], 'RTX 5070':[549,'$'], 'RTX 5060 Ti 16':[429,'$'], 'RTX 5060':[299,'$'], 'RTX 5050':[249,'$'], 'RX 9070 XT':[599,'$'], 'RX 9070':[549,'$'], 'RX 9060 XT 16':[349,'$'] }, cpu:{ '9800x3d':[550,'€'] }, case:{ northxl:[229.99,'€'] }, cpuRe:[[/9850X3D/,499,'$']] };
const usdPvp = v => Math.round(v*1.05/5)*5; // dòlars sense impostos → euros amb IVA, canvi aproximat d'1,15
const chipKey = g => g.short + (['RTX 5060 Ti','RX 9060 XT'].includes(g.short) ? ` ${g.vram}` : '');
const lerpT = (t, x) => { const k = Object.keys(t).map(Number).sort((a, b) => a - b); if (x <= k[0]) return t[k[0]]*x/k[0]; for (let i = 1; i < k.length; i++) if (x <= k[i]) return t[k[i-1]] + (t[k[i]] - t[k[i-1]])*(x - k[i-1])/(k[i] - k[i-1]); const z = k[k.length-1]; return t[z]*x/z; };
const MOBO_EST = { A520:75, B550:115, X570:180, A620:87, A620A:85, B650:150, B650E:190, B840:128, B850:195, X870:250, X870E:380, X670E:330, H610:55, B660:110, B760:140, H770:150, Z690:180, Z790:228, H810:90, B860:165, Z890:320, B450:80 };
const PRICE_EST = {
  mobo:x => { const c = (x.name.match(/\b([ABHXZ]\d{3}[AE]?)/i) || [])[1]; const b = MOBO_EST[(c || '').toUpperCase()]; return b ? b*(x.ff === 'ITX' ? 1.45 : 1)*(/ROG (Crosshair|Maximus)|Godlike|Aqua|Xtreme|Taichi|Master/i.test(x.name) ? 1.8 : /ROG|MPG|Pro ?Art|Carbon|Phantom|Nova/i.test(x.name) ? 1.25 : 1) : null; },
  cooler:x => { const noc = /noctua/i.test(x.name) ? 2.3 : /be quiet/i.test(x.name) ? 1.4 : 1, lcd = /LCD|Elite|Vision|Ryujin|Display/i.test(x.name) ? 45 : 0; return x.type === 'aio' ? { 240:80, 280:85, 360:110 }[x.size] + lcd : (x.type === 'low' ? 38 : x.towers === 2 ? 48 : 30)*noc; },
  ram:x => x.gb*(x.ddr === 5 ? (x.gb >= 48 ? 20 : 18.5) : 8.7)*(x.rgb ? 1.06 : 1)*(x.mts > 6400 ? 1.35 : 1),
  psu:x => x.watt*.142*({ b:.72, s:.8, g:1, p:1.15, t:1.9 }[x.eff] || .7) + (x.fmt === 'ATX' ? 0 : 45),
  storage:x => x.k === 'hdd' ? lerpT({ 1:120, 2:145, 4:205, 6:275, 8:350, 10:507, 12:550, 14:850, 16:800, 18:966, 22:1244 }, x.tb)*(/Gold|Exos|Ultrastar|Pro$/.test(x.name.replace(/ [\d,]+ TB$/, '')) ? 1.18 : 1) : x.k === 'sata' ? lerpT({ .24:64, .48:100, .96:150, 1:175, 2:330, 4:950, 8:2400 }, x.tb) : lerpT({ 3:{ .5:88, 1:137, 2:246, 4:560 }, 4:{ .5:115, 1:240, 2:400, 4:800, 8:1700 }, 5:{ 1:272, 2:462, 4:870, 8:1900 } }[x.gen] || { 1:240, 2:400 }, x.tb),
  case:x => ({ o11evo:140, nr200p:105, d34:95, tornano:125, nr200v2:125, a4h2o:140, t1:190, era2:190, q58:140 }[x.id] || (x.kind === 2 ? 115 : /Fractal|HYTE|HAVN|TRYX|InWin/i.test(x.b) ? 145 : /Corsair|Lian|NZXT|be quiet|Phanteks|ASUS|Cooler/i.test(x.b) ? 95 : 65)*(x.L*x.W*x.H > 65e6 ? 1.35 : 1)),
  fan:x => x.rgb ? 20 : 12
};
// Torna { eur, kind:'shop'|'chip'|'est'|'none', where, note, pvp }
function priceOfPart(role, x) {
  if (x._p) return x._p; if (x.none) return x._p = { eur:0, kind:'stock', where:'', note:'' }; let r = null; const rx = (PRICE_DB[role] || []).find(q => q[0].test(x.name));
  let pvp = null; if (role === 'gpu') pvp = PVP.gpu[chipKey(x)]; else if (PVP[role]) pvp = PVP[role][x.id]; if (role === 'cpu' && !pvp) { const q = PVP.cpuRe.find(q => q[0].test(x.name)); if (q) pvp = [q[1], q[2]]; }
  const w = WPRICE[`${role}:${x.id}`];
  if (w) r = { eur:w[0], kind:'shop', where:w[1] || 'catàleg', note:'' };
  else if (PRICES[role] && PRICES[role][x.id]) { const [e, w, n] = PRICES[role][x.id]; r = { eur:e, kind:'shop', where:SHOP[w], note:n || '' }; }
  else if (rx && (x.ext || x.web)) r = { eur:rx[1], kind:'shop', where:SHOP[rx[2]], note:'' };
  else if (role === 'gpu') { const m = GPU_MIN[chipKey(x)]; if (m) { const k = /ROG|Astral|Suprim|Master|Nitro|Red Devil|Taichi|HOF|AMP Extreme/i.test(x.name) ? 1.15 : 1; r = { eur:Math.round(m[0]*k*100)/100, kind:'chip', where:SHOP[m[1]], note:k > 1 ? `a partir de l'altra ${x.short} més barata` : `la ${x.short} més barata que s'hi troba` }; } }
  else if (x.id === 'px1300') r = { eur:380, kind:'est', where:'', note:'avui sense preu a botiga' };
  else if (x.id === 'sf1000l') r = { eur:185, kind:'est', where:'', note:'' };
  else if (PRICE_EST[role]) { const e = PRICE_EST[role](x); if (e) r = { eur:Math.round(e/5)*5 || Math.round(e), kind:'est', where:'', note:'' }; }
  r = r || { eur:0, kind:'none', where:'', note:'sense preu localitzat' };
  if (pvp) { r.pvp = pvp[1] === '€' ? pvp[0] : usdPvp(pvp[0]); r.pvpText = pvp[1] === '€' ? `${pvp[0].toLocaleString('ca-ES')} €` : `${pvp[0]} $ sense impostos (uns ${usdPvp(pvp[0]).toLocaleString('ca-ES')} € amb IVA)`; }
  return x._p = r;
}
const shopLinks = n => { const q = encodeURIComponent(n); return [['PcComponentes', `https://www.pccomponentes.com/search/?query=${q}`], ['Amazon', `https://www.amazon.es/s?k=${q}`], ['Coolmod', `https://www.google.com/search?q=${encodeURIComponent('site:coolmod.com ' + n)}`]]; };
applyCat([BASE_CAT]);
