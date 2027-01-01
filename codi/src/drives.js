/* ------------------------------------------------------------
   Discos: el principal (s.storage) i els addicionals (s.disks).
   Cada M.2 va a una ranura de la placa (m.m2s, una generació PCIe per ranura),
   i cada SATA gasta un port de la placa (m.sata) i un lloc de la caixa (bays).
   ------------------------------------------------------------ */
const DRIVE_KIND = { nvme:'SSD M.2', sata:'SSD de 2,5"', hdd:'Disc dur de 3,5"' };
const kindOf = x => x.k || 'nvme';
const slotGens = m => m.m2s || Array.from({ length:m.m2 || 0 }, (_, i) => i ? Math.min(4, m.gen || 4) : m.gen || 4);
// On es dibuixa cada ranura M.2 (x des de la placa, y des de la ranura PCIe). Les que no hi caben van al darrere
const M2_AT = { ATX:[[48,7],[48,-46],[48,-93],[152,-28],[48,-124]], mATX:[[48,7],[48,-46],[48,-83]], ITX:[[48,15]] };
function m2Box(p, i) {
  const at = M2_AT[p.mb.ff][i], itx = p.mb.ff === 'ITX';
  return at ? mkBox('storage','m2', p.bx0 + at[0], p.slotY + at[1], p.pcbZ + (itx ? 16.4 : 9.4), 80, itx ? 22 : 20, 2.6) : mkBox('storage','m2', p.bx0 + 60, Math.max(p.by0 + 4, p.slotY - 8 - 30*(i - M2_AT[p.mb.ff].length)), p.pcbZ - 6.2, 80, 22, 2.6, { back:true });
}
// Primer lloc lliure de la caixa per a un disc. És orientatiu: el manual de cada caixa diu el suport exacte
function bayBox(p, kind, done) {
  const big = kind === 'hdd', c = p.c, [l, w, t] = big ? [147, 101.6, 26] : [100, 70, 7], zf = p.trayZ + 8, x1 = Math.min(c.L - 12, p.xGmax + 10), out = [], put = (x, y, z, dx, dy, dz) => out.push(mkBox('storage', kind, x, y, z, dx, dy, dz));
  // Darrere la placa, dret contra la safata
  if (!c.riser && p.trayZ >= t + 4) for (const y of big ? [p.by1 - l - 4, p.by0 + 2, p.yB + 4] : [p.by1 - 78, p.by0 + 78, p.by0 + 4, p.yB + 4]) for (const x of big ? [p.cpuX - 51, p.cpuX + 56, p.rearIn + 150] : [p.bx0 + 6, p.bx0 + 112, p.bx0 + 216]) if (x + (big ? w : l) < x1) put(x, y, p.trayZ - t - 2, big ? w : l, big ? l : w, t);
  // A terra, sota el carenat o al davant
  for (const y of [p.yB + 2, p.yB + 4 + t]) for (const x of [x1 - l - 4, x1 - 2*l - 10, p.rearIn + 8]) put(x, y, Math.max(3, zf), l, t, w);
  // Dret al davant
  for (const y of [p.yB + 4, p.yT - l - 4]) put(x1 - t, y, Math.max(3, (c.W - w)/2), t, l, w);
  if (c.riser) for (const y of [p.yB + 4, p.yB + 110]) { put(x1 - 34, y, 4, t, l, Math.min(w, c.W - 8)); put(c.L - t - 8, y, 6, t, l, Math.min(w, c.W - 12)); }
  const hit = b => b.x1 > c.L - 2 || b.y1 > p.yT + 2 || b.y0 < p.yB - 1 || b.z1 > c.W - 2 || p.boxes.some(o => overlap(o, b)) || done.some(o => overlap(o, b)) || (big && p.pos.wall === 'floor' && b.y1 < p.floorY && b.x0 < p.unit.x1 + 30);
  return out.find(b => !hit(b)) || null;
}
function placeDrives(p) {
  const m = p.mb, slots = slotGens(m).map((g, i) => ({ g, i, d:null })), B = p.bays, all = [{ x:p.storage, i:-1 }, ...p.disks.map(d => ({ ...d }))].map(d => ({ ...d, kind:kindOf(d.x), ok:true, box:null }));
  // M.2: la ranura lliure més justa que no el freni; si no n'hi ha cap, la més ràpida que quedi
  for (const d of all.filter(d => d.kind === 'nvme')) {
    const free = slots.filter(s => !s.d), s = free.filter(s => s.g >= d.x.gen).sort((a, b) => (d.i < 0 ? 0 : a.g - b.g) || a.i - b.i)[0] || free.sort((a, b) => b.g - a.g || a.i - b.i)[0];
    if (!s) { d.ok = false; d.why = 'm2'; d.where = 'Sense ranura M.2 lliure'; continue; }
    s.d = d; d.slot = s.i + 1; d.gen = s.g; d.slow = s.g < d.x.gen; d.where = `Ranura M.2 número ${d.slot}, Gen${s.g}`; d.box = m2Box(p, s.i);
  }
  let port = m.sata ?? 4, big = B.big, small = B.small; const nPort = port, done = all.filter(d => d.box).map(d => d.box), trays = [...p.trayBoxes];
  // Els discos durs trien primer: són els únics que no caben en un lloc de 2,5"
  for (const d of [...all.filter(d => d.kind === 'hdd'), ...all.filter(d => d.kind === 'sata')]) {
    const spot = d.kind === 'hdd' ? big > 0 && 'big' : small > 0 ? 'small' : big > 0 && 'big';
    if (!spot) { d.ok = false; d.why = d.kind === 'hdd' ? 'big' : 'small'; d.where = 'Sense lloc a la caixa'; continue; }
    if (port < 1) { d.ok = false; d.why = 'sata'; d.where = 'Sense port SATA lliure'; continue; }
    port--; spot === 'big' ? big-- : small--; d.spot = spot; d.port = nPort - port;
    const cage = p.c.id === 'o11evo' && spot === 'big' ? trays[0] : null, tr = spot === 'big' && B.trays ? trays.shift() : null;
    d.box = cage ? mkBox('storage', d.kind, cage.x0 + 3, cage.y0 + 10 + 58*(B.big - big - 1), cage.z0 + 3, 142, 26, 74) : tr ? mkBox('storage', d.kind, tr.x0 + 2, tr.y0 + 4, tr.z0 + 1, 98, d.kind === 'hdd' ? 26 : 7, d.kind === 'hdd' ? 146 : 100) : bayBox(p, d.kind, done);
    if (d.box) done.push(d.box); d.where = `${spot === 'big' ? 'Lloc de 3,5"' : 'Lloc de 2,5"'}${tr ? ', safata sota el carenat' : ''}, port SATA ${d.port}`;
  }
  p.drives = all;
  p.dr = { m2:{ n:slots.length, used:all.filter(d => d.slot).length, want:all.filter(d => d.kind === 'nvme').length }, sata:{ n:nPort, used:nPort - port }, big:{ n:B.big, used:B.big - big }, small:{ n:B.small, used:B.small - small }, tb:all.reduce((a, d) => a + d.x.tb, 0) };
}
function driveChecks(p, add) {
  const m = p.mb, D = p.drives, r = p.dr, lost = w => D.filter(d => d.why === w), names = l => l.map(d => d.x.name).join(', '), v = l => l.length === 1 ? 'En sobra 1' : `En sobren ${l.length}`;
  const a = lost('m2'), b = lost('sata'), h = lost('big'), s = lost('small'), slow = D.filter(d => d.slow);
  if (a.length) add('m2n', 'crit', 'Ranures M.2', v(a), `${m.name} té ${r.m2.n} ${r.m2.n === 1 ? 'ranura' : 'ranures'} M.2 i hi vols posar ${r.m2.want} SSD. Queda fora: ${names(a)}.`, ['storage','mobo']);
  if (b.length) add('sataN', 'crit', 'Ports SATA', v(b), `La placa té ${r.sata.n} ports SATA. Queda fora: ${names(b)}.`, ['storage','mobo']);
  if (h.length) add('bays', 'crit', 'Llocs per a disc de 3,5"', v(h), `${p.c.name} ${r.big.n ? `n'admet ${r.big.n}` : 'no n\'admet cap'}${p.bays.trays && p.trays < 2 ? ' amb les safates que hi ha posades. Afegeix-ne una a la col·locació de la font' : ''}. Queda fora: ${names(h)}.`, ['storage','case']);
  if (s.length) add('bays2', 'crit', 'Llocs per a disc de 2,5"', v(s), `Tots els llocs de disc de la caixa ja són plens. Queda fora: ${names(s)}.`, ['storage','case']);
  if (slow.length) add('m2', 'info', 'Velocitat de l\'SSD', `Gen${slow[0].gen}`, `${names(slow)}: ${slow.length === 1 ? 'és' : 'són'} Gen${slow[0].x.gen} i la ranura que ${slow.length === 1 ? 'li' : 'els'} queda és Gen${slow[0].gen}. Funciona, però més lent.`, ['storage','mobo']);
  if (kindOf(p.storage) === 'hdd') add('boot', 'warn', 'Disc del sistema', 'Disc dur', 'Windows en un disc dur va molt lent. Posa un SSD de principal i deixa el disc dur per a dades.', ['storage']);
  if (r.m2.used >= 3 && r.sata.used) add('m2share', 'info', 'M.2 i ports SATA', 'Consulta el manual', 'En moltes plaques, omplir la tercera o la quarta ranura M.2 apaga un parell de ports SATA o una ranura PCIe. El manual diu quins.', ['storage','mobo']);
  if (!a.length && !b.length && !h.length && !s.length) add('drives', 'ok', 'Discos', `${D.length} de ${tbText(r.tb)}`, `M.2: ${r.m2.used} de ${r.m2.n}. Ports SATA: ${r.sata.used} de ${r.sata.n}. Llocs de 3,5": ${r.big.used} de ${r.big.n}. Llocs de 2,5": ${r.small.used} de ${r.small.n}.`, ['storage']);
}
const tbText = v => v >= 1 ? `${String(Math.round(v*100)/100).replace('.', ',')} TB` : `${Math.round(v*1000)} GB`;
