/* ------------------------------------------------------------
   Panell del darrere de cada placa. El codi ve d'eines/darrere.py: lletra i quantitat
   p PS/2 · u USB 2.0 · b USB 5 Gb/s · r USB 10 o 20 Gb/s tipus A · c USB-C · t Thunderbolt o USB4 · h HDMI · d DisplayPort
   g VGA · v DVI · l xarxa · o òptic · j presa d'àudio · k botó · a connectors d'antena
   x preses d'àudio que la fitxa no compta: es dibuixen, però no se'n diu el nombre
   ------------------------------------------------------------ */
// Mirades a la fitxa del fabricant, perquè la base no en dona les quantitats
const REAR_HAND = {
  'o-msi-mag-z890-tomahawk-wifi':'b4r3c1t2h1l1o1j2k2a2', 'o-msi-b760m-gaming-plus-wifi':'p1u2b2r2h1d1l1j3a2', 'o-msi-mpg-b850i-edge-ti-wifi':'b2r3c1h1l1o1j2k2a2',
  'o-msi-pro-h610m-g-ddr4':'p1u4b2h1d1g1l1j3', 'o-gigabyte-b650-eagle':'p1u6r2c1h1d1l1j3'
};
// El mateix, per grups de plaques amb el mateix panell (fitxes de Gigabyte i MSI, 1/1/2027)
Object.entries({
    'p1u2b3c1h1d2l1j3a2':'o-gigabyte-b650m-d3hp-ax o-gigabyte-b760m-ds3h-ax-2 o-gigabyte-b760m-ds3h-wifi6e-gen5',
    'p1u4b2h1l1j3k1':'o-gigabyte-b650-m-d2h',
    'u4b5r2c1h1d1l1o1j2k1a2':'o-gigabyte-b650m-aorus-elite-ax o-gigabyte-b650m-aorus-elite-ax-ice',
    'p1u4b2h1g1l1j3k1a2':'o-gigabyte-b650m-gaming-wifi',
    'p1u4b2r1c1h1d2l1j3k1':'o-gigabyte-b650m-ds3h o-gigabyte-b650m-gaming-x-ax',
    'p1u6r2c1h1d1l1j3a2':'o-gigabyte-b650-ud-ax',
    'p1u2b3c1h1d2g1l1j3':'o-gigabyte-b760m-ds3h o-gigabyte-b760m-ds3h-2 o-gigabyte-b760m-ds3h-gen5 o-gigabyte-b760m-ds3h-gen5-2',
    'p1u2b3h1d1g1l1j3':'o-gigabyte-b760m-d3hp o-gigabyte-b760m-d3hp-2',
    'p1u2b3c1h1d1g1l1j3':'o-gigabyte-b760m-gaming o-gigabyte-b760m-gaming-ac o-gigabyte-b760m-gaming-wifi o-gigabyte-b760m-g-ax',
    'p1u3b2r1h1d2l1j3':'o-gigabyte-b860m-ds3h o-gigabyte-b860m-ds3h-wifi6e o-gigabyte-b860m-eagle-plus-wifi6e',
    'p1u4r1c1h1d1l1j3':'o-gigabyte-b860-ds3h o-gigabyte-b860-ds3h-wifi6e',
    'u5b3t1h1d1l1j3a2':'o-gigabyte-b860m-gaming-x-wifi6e',
    'u5b2r1t1h1d1l1j3a2':'o-gigabyte-b860-gaming-x-wifi6e',
    'p1u5b1h1d1g1l1j3':'o-gigabyte-h810m-s2h',
    'p1u5b1h1g1l1j3':'o-gigabyte-h810m-h',
    'p2u4b2h1d1g1v1l1j3':'o-gigabyte-h610m-s2h o-gigabyte-h610m-s2h-2',
    'p1u4b2h1d2g1l1j3':'o-gigabyte-h610m-s2h-v2 o-gigabyte-h610m-s2h-v2-2',
    'p2u4b2h1g1l1j3':'o-gigabyte-h610m-h o-gigabyte-h610m-h-2',
    'u4b2h1l1j3':'o-gigabyte-h610m-k o-gigabyte-h610m-k-2',
    'u2b3c1h1d1l1x3k1a2':'o-msi-b650m-bomber-wifi o-msi-b650m-gaming-wifi',
    'u2b4h1g1l1x3':'o-msi-pro-b650m-b',
    'u2b4h1d1g1l1x3a2':'o-msi-b760m-gaming-wifi',
    'p1u2b2r2h2d2l1x3':'o-msi-pro-b760m-a o-msi-pro-b760m-a-ii',
    'u2b4r3c1h1d1l1o1x5k1a2':'o-msi-mag-b650-tomahawk-wifi',
    'b4r3c1h1d1l1x3':'o-msi-pro-b650-p-wifi o-msi-b650-gaming-plus o-msi-b650-gaming-plus-wifi',
    'b4r3c1h1d1l1x3k1a2':'o-msi-b650m-gaming-plus-wifi',
    'u4r4c1h1d1l1x5a2':'o-msi-mag-b760-tomahawk-wifi o-msi-mag-b760-tomahawk-wifi-2',
    'p1u4b2h1g1l1x3':'o-msi-pro-h610m-e o-msi-pro-h610m-e-2',
    'u2b2c1r1t1h1d1l1x3k1a2':'o-msi-b860m-gaming-plus-wifi',
    'u4b2c1h1d1l1x3k1':'o-msi-pro-b860m-b o-msi-pro-b860m-b-wifi',
    'u4b2r2t1h1d1l1x3a2':'o-msi-b860-gaming-plus-wifi'
  }).forEach(([c, ids]) => ids.split(' ').forEach(i => { REAR_HAND[i] = c; }));
const REAR_TXT = { u:'USB 2.0', b:'USB de 5 Gb/s', r:'USB ràpids (10 Gb/s o més)', c:'USB-C', t:'Thunderbolt o USB4', p:'PS/2', h:'HDMI', d:'DisplayPort', g:'VGA', v:'DVI', l:'de xarxa', o:'òptic', j:'d\'àudio' };
const rearCode = t => Object.fromEntries([...String(t || '').matchAll(/([a-z])(\d)/g)].map(a => [a[1], +a[2]]));
// Ports del darrere: { n, real }. Si la fitxa no els compta, els habituals d'una placa de la seva gamma, amb el que sí que se'n sap
function rearOf(m) {
  const o = m.io || {}, code = REAR_HAND[m.id] || o.b, wifi = hasWifi(m) === true;
  let n, real = !!code;
  if (code) n = rearCode(code);
  else {
    const t = `${m.chipset || ''} ${m.name}`, hi = /\b[XZ]\d{3}/i.test(t), low = /\b(A|H)\d{3}|B[345][567]0\b(?!I)/i.test(t) && !hi;
    n = low ? { p:1, u:4, b:2, l:1, j:3 } : hi ? { u:4, b:4, r:2, c:2, l:1, o:1, j:3, k:1 } : { u:4, b:4, r:1, c:1, l:1, j:3 };
    if (/X870/i.test(t)) n.t = 2;
    const v = o.v || [1, 1]; n.h = v[0]; n.d = v[1]; if (o.f) n.k = Math.max(1, n.k || 0);
  }
  if (n.x) n.j = n.x;
  // Antenes, només si la placa porta Wi-Fi
  n.a = wifi ? Math.max(2, n.a || 0) : 0;
  return { n, real };
}
function rearText(m) {
  const { n, real } = rearOf(m); if (!real) return 'La fitxa no els compta: el dibuix és orientatiu';
  const L = ['u','b','r','c','t','p','h','d','g','v'].filter(k => n[k]).map(k => `${n[k]} ${REAR_TXT[k]}`);
  L.push(`${n.l || 0} ${REAR_TXT.l}`); if (n.j && !n.x) L.push(`${n.j} ${REAR_TXT.j}`); if (n.o) L.push(`${n.o} ${REAR_TXT.o}`);
  return L.join(', ');
}
/* Reparteix els ports en columnes, com a la xapa real: cada columna és [amplada, [[símbol, distància a la placa], …]]
   De dalt a baix: botons, PS/2, vídeo, USB, xarxa sobre USB, USB-C, antenes i àudio */
function rearCols(n) {
  n = { ...n }; const C = [], take = k => n[k] > 0 && (n[k]--, k);
  const usb = () => take('u') || take('b') || take('r'), fast = () => take('r') || take('b') || take('u');
  if (n.k) C.push([9, Array.from({ length:Math.min(3, n.k) }, (_, i) => ['k', 7 + i*12])]);
  if (n.p) { const q = n.p > 1 ? [['p', 11], ['p', 29]] : [['p', 30]]; if (n.p < 2 && n.u + (n.b || 0) >= 2) q.unshift([usb(), 6], [usb(), 14]); C.push([15, q]); }
  if (n.g || n.v) { const q = []; if (n.v) q.push(['v', 8]); if (n.g) q.push(['g', n.v ? 27 : 10]); C.push([n.v ? 38 : 32, q]); n.g = n.v = 0; }
  while (n.h + (n.d || 0) > 0 || n.d > 0) { const q = []; if (take('h')) q.push(['h', 7]); else if (take('d')) q.push(['d', 7]); if (take('d')) q.push(['d', 20]); else if (take('h')) q.push(['h', 20]); C.push([18, q]); }
  const lan = []; for (let i = 0; i < (n.l || 0); i++) { const q = []; const a = fast(); if (a) q.push([a, 6]); const b = fast(); if (b) q.push([b, 14]); q.push(['l', 28]); lan.push([17, q]); }
  const left = k => (n.u || 0) + (n.b || 0) + (n.r || 0), cc = (n.c || 0) + (n.t || 0), col = left(), tight = C.reduce((a, c) => a + c[0], 0) + lan.length*17 + Math.ceil(col / 2)*15 + Math.ceil(cc / 2)*12 + (n.a ? 14 : 0) + Math.ceil(((n.j || 0) + (n.o || 0)) / 3)*13 > 138;
  // Si no hi caben de dos en dos, es munten en piles de quatre, com fan les plaques plenes
  while (left() > 0) { const q = []; for (let i = 0; i < (tight ? 4 : 2); i++) { const k = usb(); if (k) q.push([k, 6 + i*(tight ? 9 : 10)]); } C.push([15, q]); }
  C.push(...lan);
  while ((n.c || 0) + (n.t || 0) > 0) { const q = []; for (let i = 0; i < (tight ? 3 : 2); i++) { const k = take('t') || take('c'); if (k) q.push([k, 7 + i*12]); } C.push([12, q]); }
  if (n.a) C.push([14, Array.from({ length:2 }, (_, i) => ['a', 10 + i*19])]);
  const au = [...(n.o ? ['o'] : []), ...Array.from({ length:n.j || 0 }, (_, i) => 'j' + i)];
  for (let i = 0; i < au.length; i += 3) C.push([13, au.slice(i, i + 3).map((k, j) => [k, 7 + j*13])]);
  return C;
}
