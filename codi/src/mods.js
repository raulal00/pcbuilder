/* ============================================================
   1e · MODS NO VERIFICATS I PECES DEL 3D
   mods = { f:{ posició:[{ S, t, x, y, z, d }] }, p:{ x, y, z, L, W, H } }
     f  ventiladors posats a mà: mida, gruix, centre en mm dins de la caixa i sentit
     p  font: mil·límetres moguts a cada eix i, si cal, mides reals
   Aquí no hi ha límits del fabricant: només compta si els volums xoquen de veritat.
   ============================================================ */
const MOD_S = [80, 92, 120, 140, 180, 200], MOD_T = [15, 20, 25, 28, 30, 38];
const MOD_K = ['front', 'top', 'rear', 'bottom', 'side', 'left'];
const MOD_AX = { front:['z','y','x'], rear:['z','y','x'], top:['x','z','y'], bottom:['x','z','y'], side:['x','y','z'], left:['x','y','z'] }; // pla del ventilador i profunditat
const MOD_OUT = { front:1, rear:-1, top:1, bottom:-1, side:-1, left:1 }; // cap on és la paret de la caixa
const modsOn = s => !!(s.mods && s.mods.on);
const cleanMods = m => {
  if (!m || typeof m !== 'object') return null;
  const n = (v, a, b, d = 0) => Number.isFinite(+v) ? clamp(Math.round(+v*2)/2, a, b) : d, f = {};
  for (const k of MOD_K) if (Array.isArray((m.f || {})[k])) f[k] = m.f[k].slice(0, 6).filter(e => e && MOD_S.includes(+e.S)).map(e => ({ S:+e.S, t:n(e.t, 10, 45, 25), x:n(e.x, -60, 760), y:n(e.y, -60, 760), z:n(e.z, -60, 460), d:e.d === 'out' ? 'out' : 'in' }));
  const q = m.p && typeof m.p === 'object' ? { x:n(m.p.x, -300, 300), y:n(m.p.y, -300, 300), z:n(m.p.z, -200, 200), L:n(m.p.L, 0, 300), W:n(m.p.W, 0, 200), H:n(m.p.H, 0, 150) } : null;
  return { on:m.on !== false, f, p:q && Object.values(q).some(Boolean) ? q : null };
};
const fanModel = (p, S, t) => { const m = S === 140 ? p.f14 : S === 120 ? p.f : { ...p.f, id:p.f.id + S, name:`Ventilador de ${S} mm`, S, cfm:p.f.cfm*(S/120)**2, scaled:true }; return t && t !== m.th ? { ...m, th:t } : m; };
const modBox = (p, k, e, i) => {
  const [a, b, c] = MOD_AX[k], h = { [a]:e.S/2, [b]:e.S/2, [c]:e.t/2 }, sg = e.d === 'in' ? 1 : -1, dir = { front:-1, rear:1, top:-1, bottom:1, side:1, left:-1 }[k];
  return mkBox('fan', k, e.x - h.x, e.y - h.y, e.z - h.z, h.x*2, h.y*2, h.z*2, { axis:['x','y','z'].map(q => q === c ? dir*sg : 0), flow:e.d, S:e.S, m:fanModel(p, e.S, e.t), mod:i, slot:i });
};
const fanEntry = f => ({ S:f.S, t:f.m.th, x:(f.x0 + f.x1)/2, y:(f.y0 + f.y1)/2, z:(f.z0 + f.z1)/2, d:f.flow });
// Amb què xoca un volum posat a mà. Torna { o, d } o null; o és «case» si surt del xassís
function modHit(p, b) {
  let best = null;
  for (const o of p.boxes) {
    if (o === b || (o.part === 'pcb' && b.part === 'rear')) continue;
    const d = overlap(o, b); if (d && (!best || Math.min(...d) > Math.min(...best.d))) best = { o, d };
  }
  if (best) return best;
  const c = p.c, e = [c.feet - b.y0, b.y1 - c.H, -b.x0, b.x1 - c.L, -b.z0, b.z1 - c.W], m = Math.max(...e);
  return m > 1 ? { o:'case', d:[m] } : null;
}
// Mil·límetres lliures fins al primer obstacle, a cada costat d'un volum
function modGaps(p, b) {
  const c = p.c, out = { x:[b.x0, c.L - b.x1], y:[b.y0 - c.feet, c.H - b.y1], z:[b.z0, c.W - b.z1] }, A = ['x','y','z'];
  for (const o of p.boxes) { if (o === b || o.part === b.part && o.S && o.slot === b.slot) continue;
    for (const a of A) { const q = A.filter(k => k !== a); if (q.some(k => o[k+'1'] <= b[k+'0'] + .5 || o[k+'0'] >= b[k+'1'] - .5)) continue;
      if (o[a+'1'] <= b[a+'0'] + 1) out[a][0] = Math.min(out[a][0], b[a+'0'] - o[a+'1']); else if (o[a+'0'] >= b[a+'1'] - 1) out[a][1] = Math.min(out[a][1], o[a+'0'] - b[a+'1']); } }
  return Object.fromEntries(A.map(a => [a, out[a].map(v => Math.max(0, R(v)))]));
}
// El desplaçament més curt que deixa el volum sense xocs, o null
function modFit(p, b, max = 90) {
  const mv = (x, y, z) => ({ ...b, x0:b.x0 + x, x1:b.x1 + x, y0:b.y0 + y, y1:b.y1 + y, z0:b.z0 + z, z1:b.z1 + z }), q = { ...p, boxes:p.boxes.filter(o => o !== b) };
  if (!modHit(q, b)) return [0, 0, 0];
  // N'hi ha prou amb les posicions on toca una altra peça o la paret: el mínim sempre és una d'aquestes
  const c = p.c, far = { x:[0, c.L], y:[c.feet, c.H], z:[0, c.W] }, near = a => [...new Set([0, far[a][0] - b[a+'0'], far[a][1] - b[a+'1'], ...q.boxes.flatMap(o => [o[a+'0'] - b[a+'1'], o[a+'1'] - b[a+'0']])].map(v => v < 0 ? Math.floor(v*2)/2 : Math.ceil(v*2)/2))].filter(v => Math.abs(v) <= max).sort((u, v) => Math.abs(u) - Math.abs(v));
  const [X, Y, Z] = ['x','y','z'].map(near); let k = null, D = Infinity;
  for (const x of X) for (const y of Y) for (const z of Z) { const d = x*x + y*y + z*z; if (d < D && !modHit(q, mv(x, y, z))) { D = d; k = [x, y, z]; } }
  return k;
}
// Tot el que es pot tocar al 3D, amb el volum que ocupa
function pickItems(p, off = []) {
  const L = [], add = (id, role, b, x) => b && L.push({ id, role, b, ...x }), no = r => off.includes(r);
  add('mobo', 'mobo', p.board);
  if (!no('cpu')) add('cpu', 'cpu', mkBox('cpu', 'cpu', p.cpuX - 20, p.cpuY - 20, p.pcbZ + 2, 40, 40, 7));
  if (!no('cooler')) { add('cooler', 'cooler', p.co.type === 'aio' ? p.pump : p.fins); if (p.rad) add('rad', 'cooler', p.rad); }
  if (!no('ram') && p.ramBoxes.length) { const a = p.ramBoxes[0], z = p.ramBoxes[p.ramBoxes.length - 1]; add('ram', 'ram', { ...a, x1:z.x1 }); }
  if (!p.g.none) add('gpu', 'gpu', p.card);
  if (!no('psu')) add('psu', 'psu', p.unit);
  p.drives.forEach((d, i) => d.box && !(d.i < 0 && no('storage')) && add(`disk:${i}`, 'storage', d.box, { n:i }));
  p.fans.forEach((f, i) => add(`fan:${i}`, 'fan', f, { n:i, k:f.part }));
  return L;
}
// Peces que es poden treure del muntatge (la placa i la caixa només es canvien)
const OFF_ROLES = ['cpu', 'cooler', 'ram', 'psu', 'storage'];
function modChecks(p, add, wall, checks) {
  const c = p.c, L = [], bad = [], MP = p.mods.p;
  p.fans.filter(f => f.mod !== undefined).forEach(f => {
    const h = modHit(p, f), v = (c.vent[f.part] || {})[f.S] || 0;
    if (h) { bad.push(f); const o = h.o === 'case' ? null : h.o; if (o && o.role === 'fan' && bad.includes(o)) return; // la mateixa parella, ja dita if (o) p.hits.push({ a:f, b:o, d:h.d });
      add('hit', 'crit', o ? o.role === 'fan' ? 'Xoc entre dos ventiladors' : `Xoc: ventilador i ${ROLES[o.role].toLowerCase()}` : 'Ventilador fora de la caixa', `${R(Math.min(...h.d))} mm`, `El de ${f.S} mm de la posició «${POS_NAME[f.part]}» ${o ? 'ocupa el mateix espai que una altra peça' : 'travessa el xassís'}. Mou-lo o tria una mida més petita.`, ['fan', o ? o.role : 'case']); }
    else if (!v) L.push(`${f.S} mm a «${POS_NAME[f.part]}»`);
  });
  const n = k => p.fans.filter(f => f.mod !== undefined && f.part === k).length;
  Object.keys(p.mods.f).forEach(k => { const m = Math.max(0, ...Object.values(c.vent[k] || {})); if (n(k) > m && m) L.push(`${n(k)} ventiladors a «${POS_NAME[k]}» (oficialment, ${m})`); });
  const fanMoved = p.fans.some(f => f.mod !== undefined); if (fanMoved && !L.length && !bad.length) L.push('ventiladors moguts de lloc');
  if (MP) { if (MP.x || MP.y || MP.z) L.push(`font moguda ${['x','y','z'].filter(k => MP[k]).map(k => `${Math.abs(MP[k])} mm`).join(' i ')}`); if (MP.L || MP.W || MP.H) L.push('mides de la font posades a mà'); }
  // Límits del fabricant: amb els mods actius, mana si els volums xoquen o no
  const u = p.unit, free = !wall && !p.hits.length && u.x1 <= c.L + 1 && u.x0 >= -1 && u.y0 >= c.feet - 1 && u.y1 <= c.H + 1 && u.z0 >= -1 && u.z1 <= c.W + 1;
  if (!free && !wall && !p.hits.length) add('hit', 'crit', 'Font fora de la caixa', 'No hi cap', 'La font travessa el xassís. Mou-la cap a dins.', ['psu', 'case']);
  const gpuFree = !p.fans.some(f => overlap(f, p.card)) && p.card.x1 < c.L - 4;
  checks.forEach(k => { if (k.level !== 'crit' || !free) return; if (['psuLen', 'psuFmt'].includes(k.id) || k.id === 'gpuLen' && gpuFree) { k.level = 'warn'; k.detail += ' Passa del que diu el fabricant, però amb aquestes mides no toca res.'; L.push(k.title.toLowerCase()); } });
  if (L.length) add('mods', 'warn', 'MODS no verificats', `${L.length}`, `Fora del que dona el fabricant: ${L.join('; ')}. El programa només comprova que els volums no xoquin: els cargols, els forats i el suport són cosa teva. Mesura-ho abans de tallar o comprar.`, ['fan', 'psu', 'case']);
}
