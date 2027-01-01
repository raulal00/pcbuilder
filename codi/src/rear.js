/* ------------------------------------------------------------
   Panell del darrere de cada placa. El codi ve d'eines/darrere.py: lletra i quantitat
   p PS/2 · u USB 2.0 · b USB 5 Gb/s · r USB 10 o 20 Gb/s tipus A · c USB-C · t Thunderbolt o USB4 · h HDMI · d DisplayPort
   g VGA · v DVI · l xarxa · o òptic · j presa d'àudio · k botó · a connectors d'antena
   ------------------------------------------------------------ */
// Mirades a la fitxa del fabricant, perquè la base no en dona les quantitats
const REAR_HAND = {
  'o-msi-mag-z890-tomahawk-wifi':'b4r3c1t2h1l1o1j2k2a2', 'o-msi-b760m-gaming-plus-wifi':'p1u2b2r2h1d1l1j3a2', 'o-msi-mpg-b850i-edge-ti-wifi':'b2r3c1h1l1o1j2k2a2',
  'o-msi-pro-h610m-g-ddr4':'p1u4b2h1d1g1l1j3', 'o-gigabyte-b650-eagle':'p1u6r2c1h1d1l1j3'
};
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
  // Antenes, només si la placa porta Wi-Fi
  n.a = wifi ? Math.max(2, n.a || 0) : 0;
  return { n, real };
}
function rearText(m) {
  const { n, real } = rearOf(m); if (!real) return 'La fitxa no els compta: el dibuix és orientatiu';
  const L = ['u','b','r','c','t','p','h','d','g','v'].filter(k => n[k]).map(k => `${n[k]} ${REAR_TXT[k]}`);
  L.push(`${n.l || 0} ${REAR_TXT.l}`); if (n.j) L.push(`${n.j} ${REAR_TXT.j}`); if (n.o) L.push(`${n.o} ${REAR_TXT.o}`);
  return L.join(', ');
}
/* Reparteix els ports en columnes, com a la xapa real: cada columna és [amplada, [[símbol, distància a la placa], …]]
   De dalt a baix: botons, PS/2, vídeo, USB, xarxa sobre USB, USB-C, antenes i àudio */
function rearCols(n) {
  n = { ...n }; const C = [], take = k => n[k] > 0 && (n[k]--, k);
  const usb = () => take('u') || take('b') || take('r'), fast = () => take('r') || take('b') || take('u');
  if (n.k) C.push([9, Array.from({ length:Math.min(3, n.k) }, (_, i) => ['k', 7 + i*12])]);
  if (n.p) { const q = [['p', 30]]; if (n.u + (n.b || 0) >= 2) q.unshift([usb(), 6], [usb(), 14]); C.push([15, q]); }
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
