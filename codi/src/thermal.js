/* ============================================================
   2b · AIRE I CALOR
   Circuit d'aire: cada ventilador treballa a la seva corba de pressió i
   cabal contra la resistència de la reixa, el filtre o el radiador. La
   pressió interior surt d'igualar tot el que entra amb tot el que surt.
   Calor: balanç d'energia de dues zones d'aire (gràfica a baix, processador
   a dalt), els dissipadors, l'aigua i la xapa, resolt pas a pas en el temps.
   Unitats: W, °C, m³/h, Pa.
   ============================================================ */
const AIR_K = (1.16 * 1007) / 3600; // W per grau i per m³/h d'aire
const FAN_MODES = { quiet: 'Silenciós', auto: 'Equilibrat', max: 'Al màxim' };
const POS_NAME = { front: 'Frontal', side: 'Lateral, al costat de la placa', left: 'Panell esquerre', bottom: 'Terra', top: 'Sostre', rear: 'Darrere' };
const POS_R = {
  front: { wood: 0.0013, mesh: 0.001, grille: 0.0007, ribs: 0.0016, glass: 0.003, plain: 0.0032, strip: 0.0032 },
  side: 0.0016,
  left: 0.0009,
  bottom: 0.0018,
  top: 0.0009,
  rear: 0.0007
};
const ramp = (t, a, b, lo, hi) => lo + (hi - lo) * clamp((t - a) / (b - a), 0, 1);

function airGroups(p) {
  const g = new Map(),
    add = (k, flow, S, m, extra, rad) => {
      const id = [k, flow, S, m.id, !!rad].join();
      if (!g.has(id)) {
        const r = POS_R[k] || 0.001;
        g.set(id, {
          k,
          flow,
          S,
          n: 0,
          rad: !!rad,
          m,
          Q: m.cfm * 1.699,
          P: m.mm * 9.81,
          R: ((typeof r === 'object' ? r[p.c.front] || 0.0015 : r) + extra) * (120 / S) ** 4
        });
      }
      g.get(id).n++;
    };
  p.fans.forEach(f => add(f.part, f.flow, f.S, f.m, 0));
  if (p.rad) {
    const S = p.co.size === 280 ? 140 : 120,
      n = p.co.size === 360 ? 3 : 2,
      arctic = /arctic/i.test(p.co.name),
      m = { id: 'rad', cfm: S === 140 ? 75 : arctic ? 68 : 62, mm: arctic ? 4.2 : 2.7, db: p.co.db + 4 },
      k = p.rad.mount === 'side' && leftRad(p.c) ? 'left' : p.rad.mount;
    for (let i = 0; i < n; i++) add(k, k === 'top' ? 'out' : 'in', S, m, 0.0022 * (p.co.T >= 60 ? 1.15 : 1), true);
  }
  return [...g.values()];
}
const groupFlow = (g, s, P) => {
  const A = g.P * s * s - (g.flow === 'in' ? P : -P);
  if (A <= 0) return 0;
  const b = (g.P * s) / g.Q;
  return (-b + Math.sqrt(b * b + 4 * g.R * A)) / (2 * g.R);
};
// Superfície oberta sense ventiladors (ranures, reixes, panells de malla), en m³/h per arrel de Pa
function leakage(p) {
  const c = p.c,
    used = new Set(p.fans.map(f => f.part));
  if (p.rad) used.add(p.rad.mount);
  let a = 0.0045;
  if (c.leftMesh) a += 0.02;
  if (c.openSides) a += 0.045; // els dos laterals són de reixa
  if (c.id === 'ap201') a += 0.022;
  if (c.id === 'nr200p') a += 0.018;
  if (!used.has('top') && (c.fans.top || c.rad.top)) a += 0.01;
  if (!used.has('front')) a += { mesh: 0.012, grille: 0.016, wood: 0.009, ribs: 0.006 }[c.front] || 0.001;
  if (!used.has('bottom') && c.fans.bottom) a += 0.005;
  if (!used.has('rear')) a += 0.004;
  return 2788 * a;
}
function solveAir(groups, cv, sCase, sRad, psuOut) {
  const f = P =>
    groups.reduce((t, g) => t + (g.flow === 'in' ? 1 : -1) * g.n * groupFlow(g, g.rad ? sRad : sCase, P), 0) - psuOut - Math.sign(P) * cv * Math.sqrt(Math.abs(P));
  let a = -80,
    b = 80;
  for (let i = 0; i < 34; i++) {
    const m = (a + b) / 2;
    f(m) > 0 ? (a = m) : (b = m);
  }
  const P = (a + b) / 2,
    q = groups.map(g => g.n * groupFlow(g, g.rad ? sRad : sCase, P)),
    leak = Math.sign(P) * cv * Math.sqrt(Math.abs(P));
  return { P, q, leakIn: Math.max(0, -leak), leakOut: Math.max(0, leak) };
}

function thermal(p, wl, amb, opt = {}) {
  const pw = power(p, wl),
    co = p.co,
    g = p.g,
    aio = co.type === 'aio',
    mode = p.fanMode || 'auto',
    G = airGroups(p),
    cv = leakage(p),
    eff = PSU_EFF[p.ps.eff || ''];
  const zoneL = { front: 0.5, bottom: 1, side: 0.45, left: p.c.leftY === 'gpu' ? 0.95 : 0.35, top: 0, rear: 0 };
  // Calor de cada peça (tot el consum elèctric acaba en calor)
  const vrm = 6 + pw.cpu * 0.09,
    ramW = p.r.sticks * 3 * (wl === 'idle' ? 0.5 : 1),
    driveW = d => d.x.w * (d.kind === 'hdd' ? (wl === 'idle' ? 0.6 : 0.85) : wl === 'idle' ? 0.2 : wl === 'game' ? 0.5 : 1),
    ssdW = p.storage.w * (wl === 'idle' ? 0.2 : wl === 'game' ? 0.5 : 1),
    diskW = p.drives.filter(d => d.i >= 0).reduce((a, d) => a + driveW(d), 0), // la resta de discos
    boardW = 16,
    fansW = p.fans.length * 1.4 + (aio ? 9 : 2);
  const psuLoss = pw.total * (1 / eff - 1),
    psuIn = p.psuDir === 'in',
    psuAir = 18 + 40 * clamp(pw.load / 100, 0, 1);
  const area = (2 * (p.c.L * p.c.H + p.c.L * p.c.W + p.c.W * p.c.H)) / 1e6,
    UA = area * (p.c.front === 'glass' ? 3.4 : 4.3);
  const limC = p.cpu.socket[0] === 'A' ? (/7\d00X3D|5[678]00X3D|79\d0X3D/.test(p.cpu.name) ? 89 : 95) : p.cpu.socket === 'LGA1851' ? 105 : 100,
    limG = 87;
  const Ch = aio ? { 240: 2500, 280: 2900, 360: 3300 }[co.size] : co.type === 'low' ? 380 : co.towers === 2 ? 1150 : 720,
    Cg = Math.max(300, g.kg * 560),
    Cz = 1400;
  const choke = Math.max(0, 28 - p.m.gpuBelow) * 0.3,
    gpuAir = Math.max(1, g.fans * 55),
    open = p.c.openSides, // amb laterals de reixa, gràfica i dissipador respiren directament de fora
    mount = aio && p.rad ? (p.rad.mount === 'side' && leftRad(p.c) ? 'left' : p.rad.mount) : null,
    radOut = mount === 'top';
  let TL = amb,
    TU = amb,
    Th = amb,
    Tg = amb,
    die = amb,
    fc = 1,
    fg = 1,
    sC = 0.4,
    sG = 0.3,
    sK = 0.4,
    air = null,
    series = [],
    bal = null,
    inTot = 0,
    outTot = 0;
  const step = dt => {
    const Pc = pw.cpu * fc,
      Pg = pw.gpu * fg;
    // Regulació: cada ventilador segueix la temperatura del seu component
    sC = ramp(die, 45, 88, mode === 'quiet' ? 0.3 : 0.35, mode === 'quiet' ? 0.72 : 1);
    sG = ramp(Tg, 45, 82, wl === 'idle' ? 0.25 : 0.32, mode === 'quiet' ? 0.72 : 0.92);
    if (mode === 'max') sC = 1;
    const hot = Math.max(die - 6, Tg);
    sK = mode === 'max' ? 1 : mode === 'quiet' ? ramp(hot, 50, 85, 0.3, 0.58) : ramp(hot, 48, 82, 0.4, 0.95);
    if (!air || step.n++ % 8 === 0) {
      air = solveAir(G, cv, sK, sC, psuIn ? psuAir : 0);
    }
    let inL = 0,
      inU = 0,
      outL = 0,
      outU = 0,
      gpuFresh = 0,
      radQ = 0,
      radL = 0.5;
    G.forEach((x, i) => {
      const q = air.q[i],
        l = zoneL[x.k] ?? 0.5;
      if (x.flow === 'in') {
        inL += q * l;
        inU += q * (1 - l);
        if (x.k === 'bottom' || (x.k === 'left' && l > 0.5)) gpuFresh += q;
      } else {
        outL += q * l;
        outU += q * (1 - l);
      }
      if (x.rad) {
        radQ = q;
        radL = l;
      }
    });
    inL += air.leakIn * 0.5;
    inU += air.leakIn * 0.5;
    outL += air.leakOut * 0.5;
    outU += air.leakOut * 0.5;
    if (psuIn) {
      p.pos.wall === 'floor' ? (outL += psuAir) : (outU += psuAir);
    }
    if (open) {
      // Aire que mouen els ventiladors de la gràfica i del dissipador a través dels laterals
      const a = gpuAir * (0.25 + 0.75 * sG) * 0.6,
        b = (aio ? 12 : 55) * (0.25 + 0.75 * sC);
      inL += a;
      outL += a;
      inU += b;
      outU += b;
    }
    const up = inL - outL,
      mix = 14 + gpuAir * 0.14;
    // Processador
    const Rh = co.r * (0.4 + 0.6 * Math.pow(sC / 0.7, -0.75)),
      Tin = aio ? (mount && !radOut ? amb + 0.5 : TU) : (open && p.m.cooler < 40 && !(p.c.riser && p.c.riser.over) ? TU * 0.45 + amb * 0.55 : TU) + (co.type === 'low' ? 1.5 : 0),
      qc = (Th - Tin) / Rh;
    Th += ((Pc - qc) * dt) / Ch;
    die = Th + Pc * p.cpu.rth;
    // Gràfica: agafa aire de la zona de baix, més fresc com més ventiladors li apunten
    const fresh = Math.max(open ? 0.6 : 0, Math.min(0.55, (0.6 * gpuFresh) / gpuAir)),
      Rg = g.rth * (0.45 + 0.55 * Math.pow(sG / 0.62, -0.8)),
      TinG = TL * (1 - fresh) + amb * fresh + choke,
      qg = (Tg - TinG) / Rg;
    Tg += ((Pg - qg) * dt) / Cg;
    // Límit tèrmic: si el supera, el xip baixa de freqüència
    fc = clamp(fc + (die > limC ? -0.0015 * (die - limC) : 0.001 * (fc < 1 ? Math.min(3, limC - die) : 0)) * dt, 0.35, 1);
    fg = clamp(fg + (Tg > limG ? -0.0015 * (Tg - limG) : 0.001 * (fg < 1 ? Math.min(3, limG - Tg) : 0)) * dt, 0.4, 1);
    // Zones d'aire
    const cpuIn = radOut ? 0 : qc,
      cl = aio && !radOut ? radL : 0,
      gL = qg * 0.72 + cpuIn * cl + ssdW + diskW + boardW * 0.5 + (psuIn ? 0 : 0),
      gU = qg * 0.28 + cpuIn * (1 - cl) + vrm + ramW + boardW * 0.5 + fansW;
    const walL = UA * 0.5 * (TL - amb),
      walU = UA * 0.5 * (TU - amb);
    TL += ((AIR_K * (inL * amb + Math.max(-up, 0) * TU + mix * TU - (outL + Math.max(up, 0) + mix) * TL) + gL - walL) * dt) / Cz;
    TU += ((AIR_K * (inU * amb + Math.max(up, 0) * TL + mix * TL - (outU + Math.max(-up, 0) + mix) * TU) + gU - walU) * dt) / Cz;
    inTot = inL + inU;
    outTot = outL + outU;
    bal = {
      cpu: Pc,
      gpu: Pg,
      rest: vrm + ramW + ssdW + diskW + boardW + fansW,
      psu: psuLoss,
      air: AIR_K * (outL * (TL - amb) + outU * (TU - amb)),
      rad: radOut ? qc : 0,
      wall: walL + walU,
      psuOut: psuLoss
    };
  };
  step.n = 0;
  if (!opt.quick)
    for (let i = 0; i <= 900; i++) {
      if (i % 15 === 0) series.push([(i * 2) / 60, die, Tg, (TL + TU) / 2]);
      step(2);
    }
  for (let i = 0; i < (opt.quick ? 500 : 900); i++) step(opt.quick ? 6 : 5);
  // Soroll a la velocitat real de cada ventilador
  const at = (db, s) => db + 50 * Math.log10(Math.max(0.2, s)),
    src = [...p.fans.map(f => at(f.m.db, sK)), at(co.db + 3, sC), ...(g.none ? [] : [at(24 + Math.min(18, g.tgp * 0.032), sG)]), ...p.drives.filter(d => d.kind === 'hdd').map(d => d.x.db - (wl === 'idle' ? 4 : 0))],
    noise = 10 * Math.log10(src.reduce((a, d) => a + 10 ** (d / 10), 0)) - (p.c.front === 'glass' ? 1.5 : 0);
  const Ta = (TL + TU) / 2,
    byPos = {};
  G.forEach((x, i) => {
    const k = x.k + (x.rad ? '*' : '');
    byPos[k] = byPos[k] || { k: x.k, rad: x.rad, flow: x.flow, q: 0 };
    byPos[k].q += air.q[i];
  });
  const total = bal.cpu + bal.gpu + bal.rest;
  return {
    amb,
    dCase: Ta - amb,
    TL: R(TL),
    TU: R(TU),
    inn: R(inTot),
    out: R(outTot),
    pa: air.P,
    byPos: Object.values(byPos),
    noise: R(Math.max(16, noise)),
    pw,
    bal,
    closure: total ? (bal.air + bal.rad + bal.wall) / total : 1,
    series,
    sK,
    sC,
    sG,
    fc,
    fg,
    limC,
    limG,
    cpu: R(Math.min(die, limC + 1)),
    gpu: R(Math.min(Tg, limG + 1)),
    ram: R(TU + 8 + p.r.sticks),
    mobo: R(TU + 8 + pw.cpu * fc * 0.09),
    psu: R((psuIn ? TL : amb) + 6 + psuLoss * 0.35),
    storage: R(kindOf(p.storage) === 'nvme' ? TL + ssdW * (p.storage.gen === 5 ? 3.1 : 3.6) + 6 : TU + ssdW * 2 + 4),
    fan: R(Ta),
    cables: R(Ta + 3)
  };
}

// Prova les combinacions de ventiladors que hi caben i tria la millor segons temperatura, soroll i cost
function bestVent(s, wl, amb) {
  s = { ...s, mods: null }; // els ventiladors posats a mà no es toquen: aquí només es proven els ancoratges oficials
  const c = byId('case', s.case),
    base = solve({ ...s, fanSetup: 'custom', vent: {} }),
    ks = Object.keys(c.vent).filter(
      k => !(base.rad && (base.rad.mount === k || (base.rad.mount === 'side' && leftRad(c) && k === 'left'))) && !(k === 'left' && c.leftCool)
    ); // el suport lateral només ve a les versions Mesh
  const opt = ks.map(k => {
    const o = [[k, 0, 120]];
    for (const S of Object.keys(c.vent[k]).map(Number)) {
      if (S === 180 && !(c.inc && c.inc[k] && c.inc[k][1] === 180)) continue;
      const n = ventFit(base, k, S);
      if (n) {
        o.push([k, n, S]);
        if (n > 1 && k === 'top') o.push([k, 1, S]);
      }
    }
    return o;
  });
  let list = [{}];
  opt.forEach(o => {
    list = list.flatMap(v => o.map(([k, n, S]) => (n ? { ...v, [k]: [n, S, DEF_DIR[k]] } : v)));
  });
  // Graus i decibels manen; el preu dels ventiladors només desempata
  const score = p => {
    const t = thermal(p, wl, amb, { quick: true }),
      buy = p.fans.filter(f => !f.m.stock).reduce((a, f) => a + priceOfPart('fan', f.m).eur, 0),
      out = p.fans.some(f => f.flow === 'out') || (p.rad && p.rad.mount === 'top'),
      inn = p.fans.some(f => f.flow === 'in') || (p.rad && p.rad.mount !== 'top');
    return {
      t,
      k:
        t.cpu * 0.9 +
        t.gpu * 1.1 +
        t.noise * 1.5 +
        buy * 0.012 +
        p.fans.length * 0.05 +
        (t.pa < -1 ? 2 : 0) +
        (out ? 0 : 7) +
        (inn ? 0 : 7) +
        p.dropped.length * 5 +
        p.crit * 20
    };
  };
  let best = null;
  const step = Math.max(1, Math.ceil(list.length / 320));
  for (let i = 0; i < list.length; i += step) {
    const p = check({ ...s, psuPos: base.pos.id, fanSetup: 'custom', vent: list[i] }),
      q = score(p);
    if (!best || q.k < best.k) best = { k: q.k, v: list[i], t: q.t, p };
  }
  const now = score(check(s));
  best.keep = now.k <= best.k + 0.5 || (now.t.cpu <= best.t.cpu && now.t.gpu <= best.t.gpu && now.t.noise <= best.t.noise && !(now.t.pa < -1)); // el muntatge actual ja és igual de bo
  return best;
}
