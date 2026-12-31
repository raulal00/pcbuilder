/* ============================================================
   4f · PAS A PAS I COMPARADOR
   Recorregut guiat: ús, peces una per una i resum. Es parteix d'una proposta que ja funciona, i en triar
   una peça les que encara no s'han confirmat s'adapten soles. «done» són les confirmades.
   ============================================================ */
const STEPS = ['need', 'case', 'cpu', 'mobo', 'cooler', 'ram', 'gpu', 'storage', 'psu', 'fan', 'end'];
const STEP_T = { need: 'Què necessites', end: 'El teu PC' };
const STP0 = { on: false, at: 0, done: [] };
const cleanStp = o => {
  const s = o && typeof o === 'object' ? o : {};
  return { on: !!s.on, at: clamp(Math.round(+s.at) || 0, 0, STEPS.length - 1), done: (Array.isArray(s.done) ? s.done : []).filter(r => PART_ROLES.includes(r)) };
};
const stepRole = () => (state.stp.on ? STEPS[state.stp.at] : '');
const needNow = () => ({ ...state.need, uses: state.need.uses.length ? state.need.uses : ['games'] });
// En el pas a pas, una opció només es descarta pel que xoca amb peces ja confirmades
const countsNow = (c, role) => !state.stp.on || c.roles.every(r => r === role || !PART_ROLES.includes(r) || state.stp.done.includes(r));
function adapt(s0, locked) {
  let s = { ...s0, psuPos: 'auto', psuFan: 'auto', aioPos: 'auto' };
  const pr = (r, x) => partPrice(r, x).eur;
  const seen = new Set();
  for (let n = 0; n < 12; n++) {
    const p = solve(s);
    if (!p.crit) return s;
    let done = false;
    // Discos que no hi caben: es treuen dels addicionals
    const lost = p.drives.filter(d => !d.ok && d.i >= 0).map(d => d.i);
    if (lost.length && !locked.includes('storage')) {
      s = { ...s, disks: s.disks.filter((_, i) => !lost.includes(i)) };
      continue;
    }
    for (const c of p.checks.filter(c => c.level === 'crit')) {
      for (const r of [...c.roles, ...(c.id === 'cooler' && p.c.riser && p.c.riser.trade ? ['gpu'] : [])].filter(r => PART_ROLES.includes(r) && !locked.includes(r))) {
        const cur = find(r, s[r]),
          e0 = pr(r, cur) || 100,
          easy = {
            mobo: x => x.socket === p.cpu.socket && FF_RANK[x.ff] <= FF_RANK[p.c.ff] && !x.btf && (!locked.includes('ram') || x.ddr === p.r.ddr),
            ram: x => x.ddr === p.mb.ddr && x.sticks <= p.mb.slots,
            cpu: x => x.socket === p.mb.socket,
            gpu: x => !x.none && x.L <= p.c.maxGpu && (!p.c.maxGpuW || x.W <= p.c.maxGpuW) && (!p.thickMax || x.H <= p.thickMax),
            psu: x => x.watt >= Math.min(p.ps.watt, power(p, 'peak').total / 0.86) && PSU_POS[p.c.id].some(q => x.L <= (q.max[x.fmt] || 0)),
            cooler: x => x.cap >= p.cpu.ppt * 0.9 && (x.type === 'aio' ? Object.entries(p.c.rad).some(([k, a]) => a.includes(x.size) && x.T <= ((p.c.radT || {})[k] || 99) + 2) : x.H <= p.coolMax)
          }[r];
        let L = CATALOG[r].filter(x => x.id !== s[r] && !isOld(r, x) && pr(r, x) > 0 && (!easy || easy(x))).sort((a, b) => Math.abs(pr(r, a) - e0) - Math.abs(pr(r, b) - e0)).slice(0, 160);
        // Cap dissipador prou capaç hi entra: el més capaç dels que hi caben, amb l'avís corresponent
        if (!L.length && r === 'cooler') L = CATALOG.cooler.filter(x => x.type !== 'aio' && x.H <= p.coolMax && pr(r, x) > 0).sort((a, b) => b.cap - a.cap).slice(0, 12);
        let best = null;
        for (const [i, x] of L.entries()) {
          if (i > 40 && best && best.k < p.crit * 10) break;
          const q = solve({ ...s, [r]: x.id }),
            // Primer, que desaparegui aquest problema; després, els mínims en total
            k = q.crit * 10 + q.warn + (q.checks.some(y => y.id === c.id && y.level === 'crit') ? 100 : 0);
          if (!best || k < best.k) best = { k, id: x.id };
          if (!k) break;
        }
        if (best && (best.k < p.crit * 10 + p.warn || (best.k < 100 && !seen.has(r + best.id)))) {
          seen.add(r + best.id);
          s = { ...s, [r]: best.id };
          done = true;
          break;
        }
      }
      if (done) break;
    }
    if (!done) return s;
  }
  return s;
}
/* ---- tres recomanacions per a cada peça ---- */
const uq = (f, T) => Math.min(...T.map(f));
function recs(r) {
  const N = needNow(),
    T = N.uses.map(u => targets(u, N)),
    quiet = N.quiet || N.uses.some(u => USES[u].quiet),
    ramT = Math.max(...T.map(t => t.ram)),
    pc = v => `${Math.min(100, R(v * 100))} %`,
    cov = v => (v >= 1.2 ? 'Ho cobreix tot i en sobra per a més anys' : v >= 0.97 ? 'Cobreix tot el que vols fer' : `Cobreix el ${pc(v)} del que vols fer`),
    pk = P.cpu.ppt + P.g.tgp + 90,
    tb = Math.min(N.tb, 4),
    G = {
      cpu: [x => uq(t => Math.min(x.game / t.cg, x.work / t.cw), T), [0.8, 0.97, 1.35], (x, v) => cov(v), x => !N.grow || x.socket === 'AM5'],
      gpu: [x => (x.none ? (Math.max(...T.map(t => t.g)) <= 5 && hasIgpu(P.cpu) ? 1 : 0) : uq(t => Math.min((x.perf * (t.nv && !/^RTX|^GTX/.test(x.short) ? 0.8 : 1)) / t.g, t.vram ? x.vram / t.vram : 9), T)), [0.8, 0.97, 1.4], (x, v) => cov(v)],
      ram: [x => x.gb / ramT, [0.5, 1, 2], x => (x.gb >= ramT ? `Per al teu ús en recomanem ${ramT} GB o més` : `Va just: en recomanem ${ramT} GB`), x => x.sticks === 2 && x.ddr === P.mb.ddr],
      storage: [x => x.tb / tb, [0.46, 0.92, 1.84], (x, v) => `${euro(partPrice('storage', x).eur / x.tb, 0)} per TB`, x => kindOf(x) === 'nvme' && x.gen >= 4],
      cooler: [x => x.cap / P.cpu.ppt, quiet ? [1.1, 1.4, 1.8] : [1, 1.25, 1.7], x => `Pot amb ${x.cap} W i el processador en fa fins a ${P.cpu.ppt}`],
      psu: [x => x.watt / pk, [1.25, 1.5, 1.8], x => `Al pic anirà al ${R((pk / x.watt) * 100)} %`, x => EFF_RANK[x.eff] >= 3 && (!/12V/.test(P.g.plug) || x.hp === 1)],
      mobo: [x => Math.min(boardTier(x), x.m2 || 1), [1, 2, 3], x => `${x.m2} ranures M.2, ${['', 'gamma bàsica', 'gamma mitjana', 'gamma alta'][boardTier(x)]}`, x => !x.btf && x.ff === P.c.ff && x.socket === P.cpu.socket],
      fan: [null, null, x => `${dec(x.db)} dB al màxim, ${airText(x.cfm * 1.699)}`, x => x.S === 120 && !x.rgb],
      case: [null, null, x => `${dec(((x.L * x.W * x.H) / 1e6).toFixed(0))} L, gràfica fins a ${x.maxGpu} mm`]
    }[r];
  const pr = x => partPrice(r, x),
    good = x => (state.stp.on ? fitTag(r, x.id)[0] !== 'crit' : true),
    pool = CATALOG[r].filter(x => !isOld(r, x) && (x.none || pr(x).eur > 0) && (!G[3] || G[3](x))),
    cheap = pool.slice().sort((a, b) => pr(a).eur - pr(b).eur),
    out = [],
    put = (t, x) => x && !out.some(o => o.x.id === x.id) && out.push({ t, x, why: G[2](x, G[0] ? G[0](x) : 0) });
  const first = (L, f, n = 70) => {
    let alt = null;
    for (const x of L.filter(f).slice(0, n)) {
      const g = fitTag(r, x.id)[0];
      if (g === 'ok' || g === 'info') return x;
      if (g !== 'crit') alt = alt || x;
    }
    return alt;
  };
  if (r === 'case') {
    const style = c => (N.size === 'any' ? true : N.size === 'low' ? caseStyle(c) === 'low' : N.size === 'itx' ? c.ff === 'ITX' : caseStyle(c) === 'tower'),
      L = cheap.filter(c => (c.top || c.mine) && style(c));
    put('Econòmica', first(L, () => true));
    put('Recomanada', first([...L.filter(c => c.id === 'ch260'), ...L.filter(c => c.inc && c.maxCool >= 158)], () => true));
    put('Més espai', first([...L].sort((a, b) => b.maxGpu + b.maxCool * 2 - a.maxGpu - a.maxCool * 2), () => true));
  } else if (r === 'fan') {
    put('Econòmica', first(cheap, () => true));
    put('Silenciosa', first([...pool].sort((a, b) => a.db - b.db), () => true));
    put('Més aire', first([...pool].sort((a, b) => b.cfm - a.cfm), () => true));
  } else
    {
    const [eco, rec] = [0, 1].map(i => first(cheap, x => G[0](x) >= G[1][i] - 0.001)),
      // La de marge no pot costar gaire més que la recomanada: la millor fins a un 60 % més cara
      ref = rec || eco,
      top = ref && Math.max(pr(ref).eur * 1.6, pr(ref).eur + 40),
      more = ref && first(cheap.filter(x => pr(x).eur <= top && G[0](x) >= Math.max(G[0](ref) * 1.08, G[1][1])).sort((a, b) => Math.min(G[0](b), G[1][2]) - Math.min(G[0](a), G[1][2]) || pr(a).eur - pr(b).eur), () => true);
    if (eco && !(rec && rec.id === eco.id)) put('Econòmica', eco);
    put('Recomanada', rec);
    put('Amb marge', more);
  }
  return out.filter(o => good(o.x));
}
const recCards = r => {
  const L = [...cached('recs' + r + state.stp.done.join(), () => recs(r))],
    cur = find(r, state[r]);
  if (L.length && !L.some(o => o.x.id === cur.id)) L.unshift({ t: 'La que hi ha ara', x: cur, why: spec(r, cur) });
  return L.length
    ? `<div class="recs">${L.map(({ t, x, why }) => {
        const q = partPrice(r, x);
        return `<button type="button" data-act="set" data-r="${r}" data-v="${x.id}" aria-pressed="${x.id === state[r]}"><small class="rt">${t}</small><b>${esc(x.name)}</b><span class="num">${x.none ? '0 €' : `${q.kind === 'est' ? 'uns ' : ''}${euro(q.eur, 0)}`}</span><small>${esc(why)}</small></button>`;
      }).join('')}</div>`
    : '<p class="note">Cap recomanació encaixa amb el que has confirmat. Mira totes les opcions o torna enrere.</p>';
};
/* ---- comparador ---- */
let CP = { r: '', ids: [] };
const CP_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h5v14H5zM14 5h5v14h-5z"/></svg>';
const cpBar = r => (CP.r === r && CP.ids.length ? `<div class="cpb"><span>${CP.ids.length === 1 ? "1 triada: tria'n una altra" : `${CP.ids.length} triades`}</span><button type="button" class="btn${CP.ids.length > 1 ? ' pri' : ''}" data-act="cpshow"${CP.ids.length > 1 ? '' : ' disabled'}>Compara</button><button type="button" class="ic" data-act="cpclr" aria-label="Buida la comparació">${X_IC}</button></div>` : '');
function cpTable() {
  const r = CP.r,
    X = CP.ids.map(id => byId(r, id)).filter(Boolean),
    F = X.map(x => TO_FORM[r](x)),
    show = (t, v) => (v === undefined || v === '' || v === null ? '–' : t.o ? (Array.isArray(t.o[v]) ? t.o[v][0] : (t.o[v] ?? v)) : dec(v));
  const rows = [
    ['Preu', X.map(x => (partPrice(r, x).eur ? euro(partPrice(r, x).eur, 0) : '–'))],
    ['Al teu muntatge', X.map(x => fitTag(r, x.id)[1])],
    ...(r === 'gpu' ? [['Potència, de 0 a 100', X.map(x => dec(x.perf))]] : []),
    ...(r === 'cooler' ? [['Capacitat (W)', X.map(x => dec(x.cap))]] : []),
    ...(r === 'case' ? [['Volum (L)', X.map(x => dec(((x.L * x.W * x.H) / 1e6).toFixed(1)))]] : []),
    ...FORM[r].filter(([k]) => !(r === 'cooler' && k === 'cap')).map(([k, l, t]) => [l, F.map(f => show(t, f[k]))])
  ].filter(([, v]) => v.some(q => q !== '–'));
  return `<div class="tblw"><table class="cpt"><thead><tr><th></th>${X.map(x => `<th>${esc(x.name)}</th>`).join('')}</tr></thead><tbody class="num">${rows.map(([l, v]) => `<tr${new Set(v).size > 1 ? ' class="df"' : ''}><th>${l}</th>${v.map(q => `<td>${esc(q)}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th></th>${X.map(x => `<td><button type="button" class="btn" data-act="cpuse" data-v="${x.id}"${x.id === state[r] ? ' disabled' : ''}>${x.id === state[r] ? 'La tens' : 'Tria-la'}</button></td>`).join('')}</tr></tfoot></table></div><p class="note" style="margin-top:8px">En negreta, el que és diferent.</p>`;
}
/* ---- pantalla ---- */
const EXTRA = { 'Windows 11 Home': 145, 'Muntatge i proves': 60, Monitor: 0, 'Teclat i ratolí': 0 };
const extraChips = () => `<div class="wrapb" style="margin-top:10px">${Object.entries(EXTRA).filter(([n]) => !state.extras.some(e => e.n === n)).map(([n, v]) => `<button type="button" class="btn" data-act="exq" data-v="${n}">+ ${n}${v ? ` (${v} €)` : ''}</button>`).join('')}</div>`;
const stepBars = () =>
  `<div class="spb">${STEPS.map((k, i) => `<button type="button" data-act="stgo" data-v="${i}" class="${i < state.stp.at ? 'on' : ''}"${i === state.stp.at ? ' aria-current="step"' : ''} aria-label="Pas ${i + 1}: ${STEP_T[k] || ROLES[k]}"></button>`).join('')}</div>`;
const needForm = () => {
  const N = state.need;
  return `<p class="note">Tria'n un o més.</p><div class="uses">${useBtns()}</div>${screenQ()}<h3 class="sub">Com vols la caixa?</h3>${chips('size', SIZE_Q, N.size)}
    <label class="fit" for="n-quiet"><span>El vull com més silenciós millor</span><input type="checkbox" class="chk" id="n-quiet" data-need="quiet"${N.quiet ? ' checked' : ''}></label>
    <label class="fit" for="sp-on"><span>Ha de cabre en un lloc concret</span><input type="checkbox" class="chk" id="sp-on" data-spon="1"${state.space.on ? ' checked' : ''}></label>${state.space.on ? `${spaceFields('sp')}<p class="note" id="sp-txt" style="margin-top:8px">${esc(spaceText())}</p>` : ''}
    <h3 class="sub">Quant vols gastar, com a màxim?</h3><span class="eu" style="display:block;max-width:170px"><input type="number" id="st-eur" data-steur="1" min="300" max="20000" step="50" inputmode="numeric" aria-label="Pressupost màxim en euros" value="${N.budget}"></span>`;
};
function renderSteps() {
  const at = state.stp.at,
    k = STEPS[at],
    last = k === 'end',
    B = budget(state, P),
    title = STEP_T[k] || ROLES[k];
  let mid;
  if (k === 'need') mid = needForm();
  else if (last)
    mid = `<div class="hero ${P.crit ? 'crit' : P.warn ? 'warn' : 'ok'}"><h2>${P.crit ? 'Hi ha peces que xoquen' : 'Llest: tot encaixa'}</h2><p>${euro(B.total, 0)}${state.need.budget ? `, ${B.total > state.need.budget ? `${euro(B.total - state.need.budget, 0)} per sobre del que volies` : `${euro(state.need.budget - B.total, 0)} per sota del màxim`}` : ''}</p><div class="row">${P.crit ? '<button type="button" class="btn pri" data-act="fix">Resol automàticament</button>' : '<button type="button" class="btn pri" data-act="sheet">Desa la fitxa en PDF</button>'}<button type="button" class="btn" data-act="copycode">Copia el codi</button></div></div>
      <div><h2>Les peces</h2>${B.rows.filter(r => r.r !== 'extra' && !r.stock).map(r => `<button type="button" class="bzr" data-act="stgo" data-v="${Math.max(1, STEPS.indexOf(r.r))}"><b>${esc(r.name)}</b><span class="num">${r.unit ? euro(r.unit * r.q, 0) : '–'}</span><small>${r.role}${r.q > 1 ? ` · ${r.q} unitats` : ''}</small></button>`).join('')}</div>
      <div><h2>Què cobreix</h2>${coverRows(needNow(), P)}</div>
      <div><h2>Vols afegir-hi res més?</h2>${state.extras.map(e => `<div class="mg hd"><span>${esc(e.n)}</span><span class="num">${euro(e.v, 0)}</span></div>`).join('')}${extraChips()}<p class="note" style="margin-top:8px">Els imports es canvien a Preu, Altres despeses.</p></div>
      ${buildsBlock()}`;
  else
    mid = `${recCards(k)}<details class="hq" id="st-all"${renderSteps.all ? ' open' : ''}><summary>Totes les opcions</summary>${openRole === k && adding ? addForm() : picker(k)}</details>${k === 'storage' ? disksBlock() : k === 'psu' ? psuBlock() : k === 'fan' ? ventBlock() : ''}`;
  renderHead();
  $('tab-parts').innerHTML = `<div class="sth"><div><small class="num">Pas ${at + 1} de ${STEPS.length}</small><h2>${title}${INFO[k] ? I(k) : k === 'need' ? I('passos') : ''}</h2></div><button type="button" class="btn" data-act="stend">Surt</button></div>${stepBars()}<div class="stm">${mid}</div>
    <div class="stn">${at ? `<button type="button" class="btn" data-act="stgo" data-v="${at - 1}">Enrere</button><p class="num"><b>${euro(B.total, 0)}</b><small>${temps().noise} dB · ${dec(P.m.volume.toFixed(0))} L</small></p>` : '<span></span>'}${last ? '<button type="button" class="btn pri" data-act="stend">Fet</button>' : `<button type="button" class="btn pri" data-act="stnext"${k === 'need' && !state.need.uses.length ? ' disabled' : ''}>${k === 'need' ? 'Comença' : 'Següent'}</button>`}</div>`;
  if (!last && k !== 'need' && !adding) renderOpts(k);
  diskOpts();
}
const stepShow = () => {
  const k = stepRole();
  if (!api) return;
  cardOff = true;
  if (['mobo', 'cooler', 'ram', 'gpu', 'psu', 'fan', 'storage', 'cpu'].includes(k)) api.select(k === 'cpu' || k === 'storage' ? 'mobo' : k);
  else api.select(null);
  if (k === 'end' || k === 'case') api.view('iso');
};
function stepTo(n) {
  state.stp.at = clamp(n, 0, STEPS.length - 1);
  adding = null;
  renderSteps.all = false;
  const k = stepRole();
  if (PART_ROLES.includes(k)) {
    fil(k).fit = true;
    openRole = k;
  }
  renderParts();
  $('body').scrollTop = 0;
  stepShow();
  save();
}
const stepSet = (r, id) => {
  const done = state.stp.done.includes(r) ? state.stp.done : [...state.stp.done, r],
    s = { ...config(), [r]: id, ...(r === 'case' ? newCase() : null) },
    p = solve({ ...s, space: state.space }),
    n = p.crit ? adapt(s, done) : s;
  state.stp.done = done;
  const moved = PART_ROLES.filter(q => q !== r && n[q] !== state[q]);
  keep(() => change(n));
  stepShow();
  if (moved.length) toast(`També he adaptat: ${moved.map(q => ROLES[q].toLowerCase()).join(', ')}.`);
};
const ACT_STEPS = {
  steps: () => {
    state.seen = true;
    state.stp = { on: true, at: 0, done: [] };
    ACT.tab('parts');
    stepTo(0);
  },
  stgo: v => {
    const k = stepRole();
    if (+v > state.stp.at && PART_ROLES.includes(k) && !state.stp.done.includes(k)) state.stp.done.push(k);
    stepTo(+v);
  },
  stnext: (v, d, el) => {
    if (stepRole() !== 'need' || state.stp.done.length) return ACT.stgo(state.stp.at + 1);
    el.disabled = true;
    el.textContent = 'Un moment…';
    setTimeout(() => {
      // Es parteix de la proposta que ho cobreix tot
      const o = propose({ ...needNow(), win: false, asm: false, keep: false }).res,
        q = o.find(x => x[0] !== 'Essencial') || o[0];
      state.maxEur = state.need.budget;
      if (q) change(q[2].s);
      stepTo(1);
    }, 40);
  },
  stend: () => {
    state.stp = { ...STP0, done: [] };
    openRole = null;
    ACT.tab('parts');
    if (api) {
      api.select(null);
      api.view('iso');
    }
  },
  cpadd: (v, d) => {
    if (CP.r !== d.r) CP = { r: d.r, ids: [] };
    CP.ids = CP.ids.includes(v) ? CP.ids.filter(x => x !== v) : [...CP.ids, v].slice(-3);
    keep(() => renderOpts(d.r));
  },
  cpclr: () => {
    const r = CP.r;
    CP = { r: '', ids: [] };
    keep(() => renderOpts(r));
  },
  cpshow: () => openDlg(ROLES[CP.r], cpTable()),
  cpuse: v => {
    const r = CP.r;
    closeDlg();
    CP = { r: '', ids: [] };
    ACT.set(v, { r });
    keep(() => renderOpts(r));
  },
  exq: v => {
    if (state.extras.length >= 20) return;
    state.extras.push({ n: v, v: EXTRA[v] });
    save();
    keep(renderTab);
  },
  sheet: async (v, d, el) => {
    const was = state.doc.sec;
    state.doc.sec = PDF_PRESETS.sheet[1];
    try {
      await saveDoc('pdf', el);
    } finally {
      state.doc.sec = was;
    }
  }
};
