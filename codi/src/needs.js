/* ============================================================
   4d · NECESSITATS DE L'USUARI
   Usos reals, objectius de cada ús, assistent de tres propostes i espai disponible.
   Els objectius són índexs orientatius nostres (0 a 100), no fotogrames per segon mesurats.
   Per afegir un ús: una línia a USES. g gràfica, cg processador en jocs, cw processador en feina,
   ram i vram en GB. «scr» vol dir que depèn de la pantalla.
   ============================================================ */
const USES = {
  esport: { n: 'Jocs competitius', d: 'Counter-Strike, Valorant, LoL', scr: 1, g: 12, cg: 45, cw: 15, ram: 32, vram: 8 },
  games: { n: 'Jocs exigents', d: 'Els que surten ara, amb gràfics alts', scr: 1, g: 22, cg: 48, cw: 18, ram: 32, vram: 12 },
  photo: { n: 'Fotografia i disseny', d: 'Lightroom, Photoshop, Illustrator', g: 20, cg: 50, cw: 28, ram: 32, vram: 8, hdd: 1, tip: 'La pantalla calibrada hi compta més que la gràfica: guarda-li una part dels diners.' },
  video: { n: 'Edició de vídeo', d: 'Premiere, DaVinci Resolve', g: 45, cg: 50, cw: 50, ram: 64, vram: 12, hdd: 1, tip: 'Per editar vídeo, posa el projecte en un SSD i arxiva els originals en un disc dur.' },
  d3: { n: '3D i render', d: 'Blender, Cinema 4D', g: 60, cg: 45, cw: 60, ram: 64, vram: 16, nv: 1, tip: 'Mira si el teu motor de render necessita una gràfica NVIDIA.' },
  cad: { n: 'CAD i arquitectura', d: 'AutoCAD, Revit, SolidWorks', g: 32, cg: 55, cw: 35, ram: 32, vram: 8, tip: 'Alguns programes de CAD només donen suport oficial a gràfiques professionals: comprova la llista del fabricant.' },
  dev: { n: 'Programació', d: 'Compilar, contenidors, màquines virtuals', g: 3, cg: 45, cw: 45, ram: 32, vram: 0 },
  ai: { n: 'IA al teu PC', d: 'Models de text i imatge en local', g: 45, cg: 35, cw: 35, ram: 64, vram: 16, nv: 1, tip: 'La memòria de la gràfica decideix quins models hi caben. Moltes eines van millor o només van amb NVIDIA, i les propostes ho tenen en compte.' },
  stream: { n: 'Directes', d: 'Jugar i emetre alhora', scr: 1, g: 26, cg: 55, cw: 38, ram: 32, vram: 12 },
  music: { n: 'Música i so', d: 'Ableton, Cubase, Pro Tools', g: 3, cg: 50, cw: 32, ram: 32, vram: 0, quiet: 1 },
  office: { n: 'Oficina i estudis', d: 'Documents, internet, videotrucades', g: 3, cg: 30, cw: 12, ram: 16, vram: 0 },
  media: { n: 'Cinema a la sala', d: 'Pel·lícules i sèries al televisor', g: 3, cg: 25, cw: 10, ram: 16, vram: 0, quiet: 1, hdd: 1 }
};
const RES = { 1080: '1080p', 1440: '1440p', 4: '4K' },
  HZ = { 60: '60 Hz', 144: '120 a 165 Hz', 240: '240 Hz' };
const NEED0 = { uses: [], res: '1440', hz: '144', size: 'low', quiet: false, tb: 2, budget: 2500, grow: true, win: false, asm: false, keep: false };
const cleanNeed = o => {
  const s = { ...NEED0, ...(o && typeof o === 'object' ? o : {}) };
  s.uses = (Array.isArray(s.uses) ? s.uses : []).filter(u => USES[u]).slice(0, 6);
  if (!RES[s.res]) s.res = '1440';
  if (!HZ[s.hz]) s.hz = '144';
  if (!SIZE_Q[s.size]) s.size = 'low';
  s.tb = [1, 2, 4, 8, 16].includes(+s.tb) ? +s.tb : 2;
  s.budget = clamp(+s.budget || 2500, 300, 20000);
  ['quiet', 'grow', 'win', 'asm', 'keep'].forEach(k => (s[k] = !!s[k]));
  return Object.fromEntries(Object.keys(NEED0).map(k => [k, s[k]]));
};
const SIZE_Q = { low: 'Baixa i compacta', any: "M'és igual", itx: 'Com més petita millor', tower: 'Torre clàssica' };
const SPACE0 = { on: false, w: 0, h: 0, d: 0, kind: 'shelf', show: true };
const cleanSpace = o => {
  const s = { ...SPACE0, ...(o && typeof o === 'object' ? o : {}) },
    n = v => clamp(Math.round(+v) || 0, 0, 3000);
  return { on: !!s.on, w: n(s.w), h: n(s.h), d: n(s.d), kind: s.kind === 'desk' ? 'desk' : 'shelf', show: s.show !== false };
};
// Objectius d'un ús, amb la pantalla de l'usuari
function targets(u, N) {
  const q = USES[u];
  if (!q.scr) return q;
  const r = { 1080: 1, 1440: 1.55, 4: 2.6 }[N.res],
    h = { 60: 1, 144: 1.35, 240: 1.75 }[N.hz],
    hc = { 60: 1, 144: 1.3, 240: 1.75 }[N.hz];
  return { ...q, g: Math.min(100, q.g * r * h), cg: Math.min(97, q.cg * hc), vram: Math.max(q.vram, N.res === '4' ? (u === 'esport' ? 8 : 16) : q.vram) };
}
const DIM = { g: 'la gràfica', cg: 'el processador', cw: 'el processador', ram: 'la memòria', vram: 'la memòria de la gràfica' };
// Fins a quin punt un muntatge cobreix un ús. cap = 1 per al percentatge; més alt per mesurar el marge
function cover(u, N, v, cap = 1) {
  const t = targets(u, N),
    L = Object.keys(DIM)
      .filter(k => t[k])
      .map(k => [k, Math.min(cap, (v[k] / t[k]) * (k === 'g' && t.nv && !v.nv ? 0.8 : 1))]);
  L.sort((a, b) => a[1] - b[1]);
  return { v: 0.75 * L[0][1] + (0.25 * L.reduce((a, q) => a + q[1], 0)) / L.length, k: L[0][0], lo: L[0][1] };
}
const powerOf = (cpu, g, ram) => ({ g: g.perf, cg: cpu.game, cw: cpu.work, ram, vram: g.vram, nv: /^(RTX|GTX)/.test(g.short) });
const coverAll = (N, v, cap) => {
  const a = N.uses.map(u => cover(u, N, v, cap).v);
  return a.length ? 0.6 * Math.min(...a) + (0.4 * a.reduce((x, y) => x + y, 0)) / a.length : 0;
};
const FEES = () => ({ win: 145, asm: 60 }); // orientatius: es canvien a Altres despeses

// Amb «ampliar més endavant», primer només AM5, que és el sòcol amb processadors nous anunciats; si no arriba, qualsevol
function propose(N) {
  const a = N.grow ? proposeIn(N, x => x.socket === 'AM5') : null;
  if (a && a.res.length && a.res.some(r => r[2].sc >= 0.8 && r[2].eur <= N.budget)) return a;
  const b = proposeIn(N, () => true);
  return { ...b, old: N.grow && b.res.length > 0 && b.res.some(r => r[2].p.cpu.socket !== 'AM5') };
}
function proposeIn(N, sock) {
  const pr = (r, x) => partPrice(r, x).eur,
    low = (r, f) => CATALOG[r].filter(x => !x.mine && !isOld(r, x) && f(x) && pr(r, x) > 0).sort((a, b) => pr(r, a) - pr(r, b))[0],
    fee = FEES(),
    extra = (N.win ? fee.win : 0) + (N.asm ? fee.asm : 0),
    quiet = N.quiet || N.uses.some(u => USES[u].quiet),
    T = N.uses.map(u => targets(u, N)),
    sp = state.space.on ? state.space : null,
    ok = c => !sp || spaceFit(c, sp).level !== 'crit',
    needG = Math.max(...T.map(t => t.g)),
    ramMax = Math.max(...T.map(t => t.ram));
  const cases = CATALOG.case.filter(
    c => N.keep ? c.id === state.case : (c.top || c.mine) && ok(c) && (N.size === 'any' || (N.size === 'low' ? caseStyle(c) === 'low' : N.size === 'itx' ? c.ff === 'ITX' : caseStyle(c) === 'tower'))
  );
  const archive = N.tb > 2 && T.some(t => t.hdd),
    ssdTb = archive ? 2 : N.tb,
    // Per a molta capacitat, un SSD de 2 TB i la resta en un altre disc
    disk = low('storage', x => kindOf(x) === 'nvme' && x.gen >= 4 && x.tb >= Math.min(ssdTb, 4) * 0.94),
    big = archive ? low('storage', x => kindOf(x) === 'hdd' && x.tb >= N.tb) : N.tb > 4 ? low('storage', x => kindOf(x) !== 'hdd' && x.tb >= N.tb / 2 - 0.2) : null,
    disks = big ? [big.id] : [];
  if (!disk) return { res: [], min: Infinity, cases: cases.length };
  const chips = new Map();
  CATALOG.gpu.filter(g => !isOld('gpu', g)).forEach(g => {
    if (g.none || g.mine || !(pr('gpu', g) > 0) || !PERF[g.short]) return;
    const k = chipKey(g);
    chips.has(k) ? chips.get(k).push(g) : chips.set(k, [g]);
  });
  const cpus = CATALOG.cpu.filter(x => !x.mine && !isOld('cpu', x) && sock(x) && ['shop', 'own', 'tar', 'pvp'].includes(partPrice('cpu', x).kind)),
    none = byId('gpu', 'igpu'),
    found = [],
    memo = {},
    once = (k, f) => (k in memo ? memo[k] : (memo[k] = f()));
  for (const c of cases) {
    const ce = pr('case', c);
    if (!ce) continue;
    const fmts = [...new Set(PSU_POS[c.id].flatMap(q => (q.acc ? [] : Object.keys(q.max))))],
      atx = fmts.includes('ATX');
    const G = [...chips].map(([, L]) => L.filter(g => g.L <= c.maxGpu - 12 && (!c.maxGpuW || g.W <= c.maxGpuW)).sort((a, b) => pr('gpu', a) - pr('gpu', b) || a.L - b.L)[0]).filter(Boolean);
    if (needG <= 5) G.push(none);
    for (const u of cpus) {
      const b = once(`b${u.socket}${c.ff}${u.ppt > 125}`, () =>
        low('mobo', x => x.socket === u.socket && x.ff === c.ff && !x.btf && (x.m2 || 0) >= (N.grow ? 2 : 1) && boardTier(x) >= (u.ppt > 125 ? 2 : 1))
      );
      if (!b) continue;
      const k = low(
        'cooler',
        x =>
          x.cap >= u.ppt * (quiet ? 1.35 : 1.08) &&
          (x.type === 'aio' ? Object.values(c.rad).some(a => a.includes(x.size)) : x.H <= c.maxCool - 4) &&
          (!x.mask || x.mask & (u.socket[0] === 'A' ? 1 : 2))
      );
      if (!k) continue;
      for (const g of G) {
        if (g.none && !hasIgpu(u)) continue;
        const pk = u.ppt + g.tgp + 90,
          hp = /12V/.test(g.plug),
          w = pk / (N.grow ? 0.66 : 0.74),
          s = once(`p${fmts.join()}|${Math.ceil(w / 50)}|${hp}`, () =>
            low('psu', x => (atx ? x.fmt === 'ATX' : fmts.includes(x.fmt)) && x.watt >= w && EFF_RANK[x.eff] >= 3 && (!hp || x.hp === 1) && x.L <= (atx ? 165 : 130))
          );
        if (!s) continue;
        for (const gb of [16, 32, 64, 96].filter(q => q <= ramMax * 2)) {
          const m = once(`m${b.ddr}${gb}`, () => low('ram', x => x.ddr === b.ddr && x.gb === gb && x.sticks === 2 && x.H <= 45));
          if (!m) continue;
          const v = powerOf(u, g, gb),
            eur = ce + pr('mobo', b) + pr('cpu', u) + pr('cooler', k) + (g.none ? 0 : pr('gpu', g)) + pr('ram', m) + pr('psu', s) + pr('storage', disk) + (big ? pr('storage', big) : 0) + (c.inc ? 0 : 24) + extra;
          found.push({ eur, sc: coverAll(N, v), up: coverAll(N, v, 1.7), c: { case: c.id, mobo: b.id, cpu: u.id, cooler: k.id, gpu: g.id, ram: m.id, psu: s.id, storage: disk.id, disks } });
        }
      }
    }
  }
  const base = { fan: quiet ? 'sw4' : 'p12pro', fan14: quiet ? 'sw4h14' : 'p14pro', fanSetup: 'std', vent: null, stock: true, fanMode: quiet ? 'quiet' : 'auto', aioPos: 'auto', psuPos: 'auto', psuFan: 'auto', trays: 1 };
  if (!byId('fan', base.fan)) base.fan = 'p12pro';
  // Dels primers de la llista, el primer que el solucionador dona per bo
  const first = (L, lim) => {
    let alt = null;
    for (const f of L.slice(0, 140)) {
      const s = { ...base, ...f.c },
        p = solve({ ...s, space: state.space }),
        e = partsTotal(s, p) + extra;
      if (p.crit || e > lim * 1.01) continue;
      const r = { s, p, eur: e, sc: f.sc, up: f.up };
      if (!p.warn) return r;
      alt = alt || r;
    }
    return alt;
  };
  const B = N.budget,
    by = (min, lim) => found.filter(f => f.sc >= min && f.eur <= lim).sort((a, b) => a.eur - b.eur || b.up - a.up),
    top = lim => found.filter(f => f.eur <= lim).sort((a, b) => b.sc - a.sc || b.up - a.up || a.eur - b.eur),
    more = lim => found.filter(f => f.eur <= lim).sort((a, b) => b.up - a.up || a.eur - b.eur),
    res = [],
    same = (a, b) => a && b && a.s.gpu === b.s.gpu && a.s.cpu === b.s.cpu && a.s.ram === b.s.ram;
  const full = first(by(0.965, B), B),
    mid = full || first(top(B), B);
  if (mid) {
    const min = first(by(0.8, mid.eur * 0.93), mid.eur * 0.94);
    if (full && min && !same(min, mid)) res.push(['Essencial', 'Fa la feina gastant menys, amb alguna renúncia.', min]);
    res.push([full ? 'Equilibrada' : 'El millor amb aquests diners', full ? 'La més barata que cobreix tot el que has dit.' : 'No ho cobreix tot: a sota veus què queda curt.', mid]);
    const hi = first(more(B), B);
    if (hi && hi.eur > mid.eur * 1.05 && hi.up > mid.up + 0.03 && !same(hi, mid)) res.push(['Amb marge', 'Aprofita el pressupost perquè et duri més anys.', hi]);
    if (!full) {
      const g = first(by(0.965, B * 4), B * 4);
      if (g) res.push(['Per cobrir-ho tot', `Se'n va ${euro(g.eur - B, 0)} per sobre del que has posat.`, g]);
    }
  }
  return { res, min: found.reduce((a, f) => Math.min(a, f.eur), Infinity), cases: cases.length, extra };
}
// Preu d'un muntatge qualsevol, sense les despeses a part del muntatge actual
const partsTotal = (c, p) => {
  const B = budget(c, p);
  return B.total - state.extras.reduce((a, e) => a + (+e.v || 0), 0);
};

/* ---- diàleg de l'assistent, en tres passos ---- */
const WIZ = { step: 0, out: null };
const coverRow = (u, N, v) => {
  const c = cover(u, N, v),
    n = R(c.v * 100);
  return `<div class="mg"><span>${USES[u].n}</span><span class="num">${n >= 97 ? 'Cobert' : `${n} %, limita ${DIM[c.k]}`}</span><span class="track"><i class="${n >= 97 ? 'okk' : n >= 80 ? 'ac' : 'warn'}" style="width:${n >= 97 ? 100 : clamp(n, 3, 100)}%"></i></span></div>`;
};
const coverRows = (N, p) => N.uses.map(u => coverRow(u, N, powerOf(p.cpu, p.g, p.r.gb))).join('');
const chips = (k, o, cur, act = 'nset') =>
  `<div class="wrapb">${Object.entries(o)
    .map(([v, t]) => `<button type="button" class="btn" data-act="${act}" data-k="${k}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`)
    .join('')}</div>`;
const spaceFields = pre => {
  const s = state.space,
    f = (k, l) => `<label class="f">${l}<input type="number" id="${pre}-${k}" data-sp="${k}" min="0" max="3000" step="5" inputmode="numeric" placeholder="mm" value="${s[k] || ''}"></label>`;
  return `<div class="three">${f('w', 'Amplada')}${f('h', 'Alçada')}${f('d', 'Fons')}</div>${chips('kind', { shelf: "Dins d'un moble", desk: 'Damunt o sota la taula' }, s.kind, 'spset')}`;
};
function spaceText() {
  const s = state.space;
  if (!s.w && !s.h && !s.d) return 'Mesura el forat per dins, en mil·límetres. Pots deixar en blanc el que no et limiti.';
  const f = spaceFit(P.c, s),
    n = CATALOG.case.filter(c => spaceFit(c, s).level !== 'crit').length,
    ck = P.checks.find(c => c.id === 'space');
  return `${P.c.name}: ${ck ? ck.detail : ''} Hi entren ${n.toLocaleString('ca-ES')} de les ${CATALOG.case.length.toLocaleString('ca-ES')} caixes${f.level === 'crit' ? '.' : ', comptant-hi aquesta.'}`;
}
const useBtns = () =>
  Object.entries(USES)
    .map(([k, u]) => `<button type="button" data-act="nuse" data-v="${k}" aria-pressed="${state.need.uses.includes(k)}"><b>${u.n}</b><small>${u.d}</small></button>`)
    .join('');
const screenQ = () => (state.need.uses.some(u => USES[u].scr) ? `<h3 class="sub">Quina pantalla tens, o tindràs?</h3>${chips('res', RES, state.need.res)}${chips('hz', HZ, state.need.hz)}` : '');
function wizardHtml() {
  const N = state.need,
    st = WIZ.step,
    nav = (back, next, act = 'wstep') =>
      `<div class="row wnav">${back === null ? '' : `<button type="button" class="btn" data-act="wstep" data-v="${back}">Enrere</button>`}${next}</div>`,
    dots = `<p class="note num">Pas ${st + 1} de 3</p>`;
  if (st === 0)
    return `${dots}<h3 class="sub">Què hi faràs?</h3><p class="note" style="margin-bottom:8px">Tria'n un o més.</p><div class="uses">${useBtns()}</div>${screenQ()}
      ${nav(null, `<button type="button" class="btn pri" data-act="wstep" data-v="1"${N.uses.length ? '' : ' disabled'}>Següent</button>`)}`;
  if (st === 1)
    return `${dots}<h3 class="sub">Com vols que sigui la caixa?</h3>${N.keep ? '' : chips('size', SIZE_Q, N.size)}
      <label class="fit" for="n-keep"><span>Deixa la que tinc triada: ${esc(P.c.name)}</span><input type="checkbox" class="chk" id="n-keep" data-need="keep"${N.keep ? ' checked' : ''}></label>
      <label class="fit" for="n-sp"><span>Ha de cabre en un lloc concret</span><input type="checkbox" class="chk" id="n-sp" data-spon="1"${state.space.on ? ' checked' : ''}></label>${state.space.on ? `${spaceFields('w')}<p class="note" id="w-sptxt" style="margin-top:8px">${esc(spaceText())}</p>` : ''}
      <label class="fit" for="n-quiet"><span>El vull com més silenciós millor</span><input type="checkbox" class="chk" id="n-quiet" data-need="quiet"${N.quiet ? ' checked' : ''}></label>
      <label class="fit" for="n-grow"><span>El vull poder ampliar més endavant</span><input type="checkbox" class="chk" id="n-grow" data-need="grow"${N.grow ? ' checked' : ''}></label>
      <h3 class="sub">Quant espai vols per a fitxers?</h3>${chips('tb', { 1: '1 TB', 2: '2 TB', 4: '4 TB', 8: '8 TB', 16: '16 TB' }, N.tb)}
      ${nav(0, '<button type="button" class="btn pri" data-act="wstep" data-v="2">Següent</button>')}`;
  const o = WIZ.out,
    fee = FEES();
  return `${dots}<h3 class="sub">Quant vols gastar, com a màxim?</h3><div class="save"><span class="eu"><input type="number" id="w-eur" min="300" max="20000" step="50" inputmode="numeric" value="${N.budget}" aria-label="Pressupost màxim en euros"></span><button type="button" class="btn pri" data-act="wgo">Proposa'n</button></div>
    <label class="fit" for="n-win"><span>Compta-hi el Windows (${euro(fee.win, 0)})</span><input type="checkbox" class="chk" id="n-win" data-need="win"${N.win ? ' checked' : ''}></label>
    <label class="fit" for="n-asm"><span>Compta-hi que te'l muntin (${euro(fee.asm, 0)})</span><input type="checkbox" class="chk" id="n-asm" data-need="asm"${N.asm ? ' checked' : ''}></label>
    <div id="w-out">${!o ? '' : !o.res.length ? `<p class="err">${!o.cases ? "Cap caixa d'aquest estil no entra al teu espai. Prova un altre estil o revisa les mides." : `Amb ${euro(N.budget, 0)} no surt cap muntatge complet.${isFinite(o.min) ? ` Avui en caldrien uns ${euro(Math.ceil(o.min / 50) * 50, 0)}.` : ''}`}</p>` : o.res.map(([t, why, r], i) => `<div class="wz"><div class="vh"><b>${t}</b><span class="num">${euro(r.eur, 0)}</span></div><p class="note">${why}</p><p>${esc(r.p.cpu.name)} · ${esc(r.p.g.none ? 'gràfics integrats' : r.p.g.name)}</p><p class="note">${esc(r.p.r.name)} · ${esc([r.p.storage.name, ...r.p.disks.map(d => d.x.name)].join(' + '))} · ${esc(r.p.c.name)} (${dec(r.p.m.volume.toFixed(0))} L)</p>${coverRows(N, r.p)}<div class="row"><button type="button" class="btn${t === 'Essencial' || t === 'Amb marge' || t === 'Per cobrir-ho tot' ? '' : ' pri'}" data-act="wuse" data-v="${i}">Fes-la servir</button></div></div>`).join('')}
    ${o && o.old ? '<p class="note" style="margin-top:8px">Amb aquests diners surten processadors de sòcols sense recorregut: més endavant caldria canviar també la placa i la memòria.</p>' : ''}${o && o.res.length ? `${N.uses.filter(u => USES[u].tip).map(u => `<p class="note" style="margin-top:8px"><b>${USES[u].n}:</b> ${USES[u].tip}</p>`).join('')}<p class="note" style="margin-top:8px">El percentatge compara cada peça amb un objectiu orientatiu nostre per a aquell ús. No són fotogrames per segon mesurats.</p>` : ''}</div>
    ${nav(1, '')}`;
}
const wizDraw = () => {
  const el = $('wz');
  if (el) el.innerHTML = wizardHtml();
};
// Blocs que surten fora de l'assistent
const needBlock = () => {
  const N = state.need;
  return `<div id="need"><h2>El teu ús${I('cobertura')}</h2>${N.uses.length ? `${coverRows(N, P)}<div class="row"><button type="button" class="btn" data-act="wiz" data-v="0">Canvia què hi faràs</button></div>` : '<p class="note" style="margin-bottom:10px">Digues per a què el vols i et direm si aquest muntatge ho cobreix.</p><button type="button" class="btn" data-act="wiz" data-v="0">Què hi faràs?</button>'}</div>`;
};
const spaceBlock = () => {
  const s = state.space,
    ck = P.checks.find(c => c.id === 'space');
  return `<div id="space"><h2>On anirà?${I('espai')}${ck ? ` <span class="tag ${ck.level}">${ck.value}</span>` : ''}</h2><label class="fit" for="sp-on" style="margin-top:0"><span>Comprova si cap al meu espai</span><input type="checkbox" class="chk" id="sp-on" data-spon="1"${s.on ? ' checked' : ''}></label>${s.on ? `${spaceFields('sp')}<p class="note" id="sp-txt" style="margin-top:8px">${esc(spaceText())}</p><label class="fit" for="sp-show"><span>Dibuixa el forat al 3D</span><input type="checkbox" class="chk" id="sp-show" data-spshow="1"${s.show ? ' checked' : ''}></label><div class="row"><button type="button" class="btn" data-act="spcases">Mostra les caixes que hi caben</button></div>` : ''}</div>`;
};
const sumStrip = () => {
  const t = temps(),
    B = budget(state, P),
    sp = P.checks.find(c => c.id === 'space'),
    b = (tab, v, l, k) => `<button type="button" data-act="tab" data-v="${tab}"${k ? ` class="${k}"` : ''}><b class="num">${v}</b><small>${l}</small></button>`;
  return `<div class="sum">${b('budget', euro(B.total, 0), B.missing ? 'falten preus' : 'aproximat', state.maxEur && B.total > state.maxEur ? 'warn' : '')}${b('report', `${t.noise} dB`, 'de soroll')}${b('report', `${Math.max(t.cpu, P.g.none ? 0 : t.gpu)} °C`, 'màxim')}${b('audit', `${dec(P.m.volume.toFixed(0))} L`, 'volum', sp && sp.level !== 'ok' ? sp.level : '')}</div>`;
};
const ACT_NEEDS = {
  wiz: v => {
    state.seen = true;
    WIZ.step = v ? +v : state.need.uses.length ? 2 : 0;
    save();
    openDlg('Tres propostes', `<div id="wz">${wizardHtml()}</div>`);
  },
  wstep: v => {
    WIZ.step = +v;
    wizDraw();
    document.querySelector('#dlg .dbd').scrollTop = 0;
  },
  nuse: v => {
    const u = state.need.uses;
    state.need = cleanNeed({ ...state.need, uses: u.includes(v) ? u.filter(x => x !== v) : [...u, v] });
    needSaved();
  },
  nset: (v, d) => {
    state.need = cleanNeed({ ...state.need, [d.k]: v });
    needSaved();
  },
  spset: (v, d) => {
    state.space = cleanSpace({ ...state.space, [d.k]: v });
    spaceSaved();
  },
  spcases: () => {
    fil('case').fit = true;
    ACT.swap('case');
  },
  wgo: (v, d, el) => {
    state.need = cleanNeed({ ...state.need, budget: +$('w-eur').value });
    save();
    el.disabled = true;
    el.textContent = 'Buscant…';
    setTimeout(() => {
      WIZ.out = propose(state.need);
      wizDraw();
      $('w-out').scrollIntoView({ block: 'start', behavior: 'smooth' });
    }, 40);
  },
  wuse: v => {
    const r = WIZ.out.res[v][2],
      N = state.need,
      fee = FEES();
    closeDlg();
    state.stp = { ...STP0, done: [] };
    if (api) api.select(null);
    isolate = false;
    openRole = null;
    const put = (on, n, e) => {
      state.extras = state.extras.filter(x => x.n !== n);
      if (on) state.extras.push({ n, v: e });
    };
    put(N.win, 'Windows 11 Home', fee.win);
    put(N.asm, 'Muntatge i proves', fee.asm);
    state.maxEur = N.budget;
    change(r.s);
    if (api) api.view('iso');
    ACT.tab('parts');
    toast('Muntatge carregat.', 'Desfés', ACT.undo);
  }
};
function needSaved() {
  WIZ.out = null;
  save();
  if ($('dlg').open) {
    const y = document.querySelector('#dlg .dbd').scrollTop;
    wizDraw();
    document.querySelector('#dlg .dbd').scrollTop = y;
  }
  if (state.tab === 'report') keep(renderReport);
  if (state.tab === 'parts' && state.stp.on) keep(renderParts);
}
function spaceSaved(typing) {
  WIZ.out = null;
  if (!typing) keep(refresh);
  else {
    P = solve(state);
    verdict();
    draw3D();
    save();
    ['sp-txt', 'w-sptxt'].forEach(k => $(k) && ($(k).textContent = spaceText()));
  }
  if (!typing && $('dlg').open) wizDraw();
}
// Camps d'aquest mòdul: torna true si l'esdeveniment era seu
function needsChange(e) {
  const d = e.target.dataset;
  if (d.need) {
    state.need = cleanNeed({ ...state.need, [d.need]: e.target.checked });
    needSaved();
    return true;
  }
  if (d.spon || d.spshow) {
    state.space = cleanSpace({ ...state.space, [d.spon ? 'on' : 'show']: e.target.checked });
    spaceSaved();
    const el = $(e.target.id);
    if (el) el.focus({ preventScroll: true });
    return true;
  }
  return !!d.sp || !!d.steur;
}
function needsInput(e) {
  const d = e.target.dataset;
  if (d.steur) {
    state.need.budget = clamp(+e.target.value || 2500, 300, 20000);
    WIZ.out = null;
    save();
    return true;
  }
  if (!d.sp) return false;
  state.space = cleanSpace({ ...state.space, [d.sp]: e.target.value });
  spaceSaved(true);
  return true;
}
