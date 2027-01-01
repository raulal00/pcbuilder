/* ============================================================
   4k · TOCAR EL 3D
   Marques sobre cada peça i una finestreta per canviar-la, treure-la o, amb els MODS actius,
   moure-la. La selecció és una peça exacta: «gpu», «fan:2» (índex a P.fans), «disk:0» (a P.drives).
   ============================================================ */
const itemOf = id => (api ? api.items.find(q => q.id === id) : null);
const roleOfId = id => (!id ? null : id === 'rad' ? 'cooler' : id.startsWith('disk') ? 'storage' : id.split(':')[0]);
const fanAt = id => P.fans[+id.split(':')[1]];
const sameSpot = f => P.fans.filter(q => q.part === f.part);
const SPOT = { front: 'Al davant', top: 'Al sostre', rear: 'Al darrere', bottom: 'A terra', side: 'Al costat de la placa', left: 'Al panell esquerre' };
function itemName(id) {
  const r = roleOfId(id);
  if (r === 'fan' && id.includes(':')) return fanAt(id) ? fanAt(id).m.name : ROLES.fan;
  if (r === 'storage' && id.includes(':')) return (P.drives[+id.split(':')[1]] || { x: P.storage }).x.name;
  return PART_ROLES.includes(r) && r !== 'fan' ? find(r, state[r]).name : ROLES[r];
}
function itemKind(id) {
  const r = roleOfId(id);
  if (r === 'fan' && fanAt(id)) {
    const f = fanAt(id),
      L = sameSpot(f);
    return `${SPOT[f.part]}${L.length > 1 ? `, ${L.indexOf(f) + 1} de ${L.length}` : ''}`;
  }
  if (r === 'storage' && id.includes(':')) {
    const d = P.drives[+id.split(':')[1]];
    return d ? DRIVE_KIND[d.kind] || ROLES.storage : ROLES.storage;
  }
  return id === 'rad' ? 'Radiador' : ROLES[r];
}

/* ---- marques ---- */
let pinSig = '';
function drawPins() {
  if (!api) return;
  const L = [],
    seen = {};
  api.items.forEach(q => {
    if (q.role === 'fan') (seen[q.k] = seen[q.k] || []).push(q.id);
    else L.push({ id: q.id, role: q.role });
  });
  Object.entries(seen).forEach(([k, l]) => L.push({ id: l[(l.length - 1) >> 1], role: 'fan', k }));
  const sig = LANG + L.map(q => q.id + itemName(q.id)).join('|');
  const el = $('pins');
  if (sig !== pinSig) {
    pinSig = sig;
    el.innerHTML = L.map(q => `<button type="button" class="pin" data-act="pin" data-v="${q.id}" title="${esc(itemName(q.id))}" aria-label="${esc(`${itemKind(q.id)}: ${itemName(q.id)}`)}">${G(q.role)}</button>`).join('');
  }
  api.setPins(el, L.map((q, i) => ({ ...q, el: el.children[i] })));
}

/* ---- alternatives ràpides: les de preu més semblant que encaixen ---- */
function alternatives(id, n = 4) {
  const r = roleOfId(id),
    d = r === 'storage' && id.includes(':') ? P.drives[+id.split(':')[1]] : null,
    f = r === 'fan' && fanAt(id) ? fanAt(id) : null,
    cur = d ? d.x : f ? f.m : find(r, state[r]),
    slot = f && f.S === 140 ? 'fan14' : r,
    extra = d && d.i >= 0,
    c0 = partPrice(r, cur).eur || 0;
  if (f && ![120, 140].includes(f.S)) return [];
  const L = CATALOG[r]
    .filter(x => x.id !== cur.id && !x.none && !isOld(r, x) && (!f || x.S === f.S) && (!d || kindOf(x) === d.kind))
    .map(x => ({ x, q: partPrice(r, x) }))
    .filter(o => o.q.eur)
    .map(o => ({ ...o, k: Math.abs(Math.log(o.q.eur / (c0 || o.q.eur))) + (o.q.kind === 'est' ? 0.25 : 0) + (o.x.top ? 0 : 0.06) + (r === 'mobo' && o.x.ff !== cur.ff ? 0.4 : 0) + (r === 'case' && o.x.ff !== cur.ff ? 0.4 : 0) }))
    .sort((a, b) => a.k - b.k);
  const out = [];
  for (let i = 0; i < L.length && i < 70 && out.length < n; i++) if (extra || fitTag(slot, L[i].x.id)[0] !== 'crit') out.push(L[i]);
  return out.sort((a, b) => a.q.eur - b.q.eur);
}

/* ---- finestreta ---- */
const TAP = { more: false, step: 5, at: null };
const segOf = (act, cur, o, lab) => `<div class="mini" role="group" aria-label="${lab}">${o.map(([v, t]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
const canOff = r => OFF_ROLES.includes(r);
function cardHtml(id) {
  const r = roleOfId(id),
    it = itemOf(id),
    f = r === 'fan' ? fanAt(id) : null,
    part = PART_ROLES.includes(r),
    d = r === 'storage' && id.includes(':') ? P.drives[+id.split(':')[1]] : null,
    x = f ? f.m : d ? d.x : part ? find(r, state[r]) : null,
    bad = P.checks.find(c => ['crit', 'warn'].includes(c.level) && c.roles[0] === r && c.id !== 'mods' && !(f && c.id === 'hit' && !modHit(P, f))),
    q = x && !x.scaled ? partPrice(r, x) : {},
    on = modsOn(state),
    head = `<button type="button" class="ic" data-act="unsel" aria-label="Tanca">${X_IC}</button><small class="ck">${itemKind(id)}</small><h3>${esc(itemName(id))}</h3>`;
  if (!part) return `${head}<p class="num">24 pins ${P.len.atx} mm, EPS ${P.len.eps} mm${P.len.gpu ? `, gràfica ${P.len.gpu} mm` : ''}</p>`;
  const sub = f ? `${f.S} mm, ${f.flow === 'in' ? 'entra aire' : 'treu aire'}` : r === 'psu' ? `${P.ps.watt} W, ${P.ps.fmt}. ${P.pos.n}` : specs(r, x).slice(0, 2).join(', '),
    acts = [`<button type="button" class="btn pri" data-act="tmore" aria-expanded="${TAP.more}">Canvia</button>`];
  if (f || (d && d.i >= 0) || canOff(r) || (r === 'gpu' && !P.g.none)) acts.push(`<button type="button" class="btn" data-act="tdel">Treu</button>`);
  acts.push(`<button type="button" class="btn" data-act="tpage">Detalls</button>`);
  let h = `${head}<p class="num">${esc(sub)}${q.eur ? `. <b>${q.kind === 'est' ? 'uns ' : q.kind === 'chip' ? 'des de ' : ''}${euro(q.eur, 0)}</b>` : ''}</p>${bad ? `<p class="cw"><span class="tag num ${bad.level}">${esc(bad.value)}</span> ${esc(bad.title)}</p>` : ''}<div class="row">${acts.join('')}</div>`;
  if (TAP.more) {
    const A = TAP.alts && TAP.altsOf === altKey(id) ? TAP.alts : ((TAP.altsOf = altKey(id)), (TAP.alts = alternatives(id)));
    h += `<div class="alts">${A.map(o => `<button type="button" data-act="tset" data-v="${o.x.id}"><b>${esc(o.x.name)}</b><span class="num">${o.q.kind === 'est' ? '≈ ' : ''}${euro(o.q.eur, 0)}</span></button>`).join('')}${A.length ? '' : '<p class="note">No hi ha cap alternativa semblant que encaixi.</p>'}<button type="button" class="all" data-act="tpage">Veure-les totes</button>${f ? `<p class="note">El model canvia a tots els de ${f.S} mm.</p>` : ''}</div>`;
  }
  if (f) h += fanTools(f, on);
  if (r === 'psu') h += psuTools(on);
  if ((f || r === 'psu') && it) h += `<label class="mdt fit" for="tap-mods"><span>MODS no verificats${I('mods')}</span><input type="checkbox" class="chk" id="tap-mods" data-act2="mods"${on ? ' checked' : ''}></label>${on ? modPad(id, it) : ''}`;
  return h;
}
const altKey = id => `${id}|${JSON.stringify(config())}`;
const fanTools = (f, on) => {
  const m = P.c.vent[f.part] || {},
    sz = on ? MOD_S : Object.keys(m).map(Number),
    free = on ? sameSpot(f).length < 6 : sameSpot(f).length < ventFit(P, f.part, f.S);
  return `<div class="vr">${sz.length > 1 ? segOf('tsize', f.S, sz.map(z => [z, z]), 'Mida en mm') : ''}${segOf('tdir', f.flow, [['in', 'Entra'], ['out', 'Surt']], "Sentit de l'aire")}<button type="button" class="btn sm" data-act="tadd"${free ? '' : ' disabled'}>Afegeix-ne un</button></div>`;
};
const psuTools = on => {
  const L = PSU_POS[P.c.id];
  return L.length > 1 && !on ? `<div class="vr"><button type="button" class="btn sm" data-act="tplace">Canvia-la de lloc</button></div>` : '';
};
const AXN = { x: ['Endarrere', 'Endavant'], y: ['Avall', 'Amunt'], z: ['A la placa', 'Al vidre'] };
function modPad(id, it) {
  const g = modGaps(P, it.b),
    f = roleOfId(id) === 'fan' ? fanAt(id) : null,
    mp = (state.mods && state.mods.p) || {},
    hit = modHit(P, it.b),
    row = a => `<div class="mr"><button type="button" data-act="tmv" data-k="${a}" data-v="-1" aria-label="${AXN[a][0]}">${IC(a === 'y' ? '<path d="M12 5v14M6 13l6 6 6-6"/>' : '<path d="M19 12H5M11 6l-6 6 6 6"/>')}<span>${AXN[a][0]}<small class="num">${g[a][0]} mm</small></span></button><button type="button" data-act="tmv" data-k="${a}" data-v="1" aria-label="${AXN[a][1]}"><span>${AXN[a][1]}<small class="num">${g[a][1]} mm</small></span>${IC(a === 'y' ? '<path d="M12 19V5M6 11l6-6 6 6"/>' : '<path d="M5 12h14M13 6l6 6-6 6"/>')}</button></div>`,
    num = (k, l, v, a, b) => `<label class="mn"><span>${l}</span><input type="number" inputmode="numeric" data-mn="${k}" min="${a}" max="${b}" value="${v}"></label>`,
    D = P.ps.dim || PSU_DIM[P.ps.fmt];
  return `<div class="mp"><p class="cw">${hit ? `<span class="tag crit">Xoca ${R(Math.min(...hit.d))} mm</span> ${hit.o === 'case' ? 'Surt de la caixa' : esc(ROLES[hit.o.role])}` : `<span class="tag ok">No toca res</span> ${f ? "Mou-lo aquí o arrossega'l al 3D" : 'Mou-la aquí o arrossega-la al 3D'}`}</p>
    ${row('y')}${row('x')}${row('z')}
    <div class="vr">${segOf('tstep', TAP.step, [[1, '1 mm'], [5, '5'], [10, '10']], 'Quant es mou a cada toc')}<button type="button" class="btn sm" data-act="tfit">Busca-li lloc</button><button type="button" class="btn sm" data-act="tback">Oficial</button></div>
    <div class="mns">${f ? num('t', 'Gruix', f.m.th, 10, 45) : num('L', 'Llargada', P.ps.L, 60, 300) + num('W', 'Amplada', D[0], 60, 200) + num('H', 'Alçada', D[1], 30, 150)}</div></div>`;
}
function renderCard() {
  const id = api && api.selected,
    el = $('card');
  drawPins();
  if (!id || guide >= 0 || cardOff || state.stp.on || (roleOfId(id) === 'fan' && (!id.includes(':') || !fanAt(id)))) {
    el.hidden = true;
    TAP.at = null;
    document.body.classList.remove('tapped');
    return;
  }
  if (TAP.at !== id) {
    TAP.more = false;
    el.style.transform = '';
  }
  el.innerHTML = cardHtml(id);
  const was = TAP.at === id && !el.hidden;
  el.hidden = false;
  TAP.at = id;
  placeCard(id, was);
  document.body.classList.add('tapped');
  if (!TAP.used) {
    TAP.used = true;
    $('hint').hidden = true;
    try {
      localStorage.setItem('pcbuilder3d.tap', '1');
    } catch (_) {}
  }
}
// Al costat de la peça triada, sense tapar-la si hi ha lloc
function placeCard(id, keepIt) {
  const el = $('card'),
    s = $('stage').getBoundingClientRect(),
    small = innerWidth < 860,
    w = el.offsetWidth,
    h = el.offsetHeight,
    A = small ? { x0: 8, y0: s.top + 4, x1: innerWidth - 8, y1: innerHeight - 64 } : { x0: s.left + 10, y0: s.top + 10, x1: s.right - 10, y1: s.bottom - 10 },
    b = api.rectOf(id),
    q = b ? { x0: b.x0 + s.left, x1: b.x1 + s.left, y0: b.y0 + s.top, y1: b.y1 + s.top } : { x0: s.left + 30, x1: s.left + 40, y0: s.top + 30, y1: s.top + 40 },
    fit = (x, y) => [clamp(x, A.x0, Math.max(A.x0, A.x1 - w)), clamp(y, A.y0, Math.max(A.y0, A.y1 - h))],
    cx = (q.x0 + q.x1) / 2 - w / 2,
    cy = (q.y0 + q.y1) / 2 - h / 2,
    over = ([x, y]) => Math.max(0, Math.min(x + w, q.x1) - Math.max(x, q.x0)) * Math.max(0, Math.min(y + h, q.y1) - Math.max(y, q.y0));
  let p,
    top = A.y0;
  // Al mòbil va sota el 3D, sobre el panell: així es veu el que canvies i es poden tocar les altres peces
  if (small) {
    top = document.body.classList.contains('big') ? Math.max(s.top + s.height * 0.45, innerHeight - 8 - h) : s.bottom - 16;
    p = [(innerWidth - w) / 2, top];
  }
  else if (keepIt && TAP.xy) p = fit(...TAP.xy);
  else {
    const c = [fit(q.x1 + 14, cy), fit(q.x0 - w - 14, cy), fit(cx, q.y1 + 14), fit(cx, q.y0 - h - 14)];
    p = c.reduce((a, v) => (over(v) < over(a) - 40 ? v : a));
  }
  TAP.xy = p;
  el.style.left = `${Math.round(p[0])}px`;
  el.style.top = `${Math.round(p[1])}px`;
  el.style.maxHeight = `${Math.round(small ? innerHeight - 8 - top : A.y1 - A.y0)}px`;
}

/* ---- edició dels mods ---- */
const modState = () => cleanMods(state.mods) || { on: true, f: {}, p: null };
const spotList = k => (state.mods && state.mods.on && state.mods.f[k] ? state.mods.f[k].map(e => ({ ...e })) : P.fans.filter(f => f.part === k).map(fanEntry));
// fn rep la llista del lloc i l'índex del ventilador; pot tornar l'índex que ha de quedar triat
function modFan(id, fn) {
  const f = fanAt(id),
    k = f.part,
    i = sameSpot(f).indexOf(f),
    L = spotList(k),
    m = modState(),
    was = P.fans.indexOf(f) - i;
  const j = fn(L, i);
  m.on = true;
  m.f[k] = L;
  keep(() => change({ mods: m }));
  reselect(L.length ? `fan:${was + clamp(j ?? i, 0, L.length - 1)}` : null);
}
function modPsu(fn) {
  const m = modState();
  m.on = true;
  m.p = { x: 0, y: 0, z: 0, L: 0, W: 0, H: 0, ...m.p };
  fn(m.p);
  keep(() => change({ mods: m }));
  reselect('psu');
}
function reselect(id) {
  if (api) api.select(id && (id === 'psu' || itemOf(id)) ? id : null);
}
// Mou un ventilador de mida mantenint la cara que toca la caixa
const resizeFan = (e, k, S, t) => {
  const c = MOD_AX[k][2],
    o = MOD_OUT[k];
  e[c] += (o * (e.t - t)) / 2;
  e.S = S;
  e.t = t;
};
function setSpot(k, v) {
  const o = ventNow();
  if (v && v[0] > 0) o[k] = v;
  else delete o[k];
  keep(() => change({ fanSetup: 'custom', vent: o }));
}
const moveBy = (id, d) => (id === 'psu' ? modPsu(p => ['x', 'y', 'z'].forEach((a, i) => (p[a] += d[i]))) : modFan(id, (L, i) => void ['x', 'y', 'z'].forEach((a, j) => (L[i][a] += d[j]))));
const canDragItem = id => modsOn(state) && (id === 'psu' || id.startsWith('fan:'));
// Un ventilador nou en una posició, amb mods: al costat de l'últim o on hi hagi lloc
function addModFan(k, S = 120) {
  const m = modState(),
    L = spotList(k),
    th = S === 140 ? P.f14.th : P.f.th;
  if (L.length >= 6) return;
  let e;
  if (L.length) {
    e = { ...L[L.length - 1] };
    const [a] = k === 'front' || k === 'side' || k === 'rear' ? ['y'] : ['x'];
    e[a] += (a === 'y' ? -1 : 1) * (e.S + 1);
  } else e = fanEntry({ ...fanBox(P, k, 0, 1, S, th, DEF_DIR[k]), m: { th } });
  const b = modBox(P, k, e, 99),
    d = modFit(P, b, 160);
  if (d) ['x', 'y', 'z'].forEach((a, i) => (e[a] += d[i]));
  L.push(e);
  m.on = true;
  m.f[k] = L;
  keep(() => change({ mods: m }));
  cardOff = false;
  const q = P.fans.filter(f => f.part === k);
  reselect(`fan:${P.fans.indexOf(q[q.length - 1])}`);
  if (!d) toast('No hi cap sense tocar res. El tens en vermell: mou-lo o canvia-li la mida.', 'Desfés', ACT.undo);
}
const ACT_TAP = {
  pin: v => {
    cardOff = false;
    const q = itemOf(v),
      cur = api.selected;
    // Tocar un altre cop la marca d'un lloc passa al ventilador següent
    if (q && q.k && itemOf(cur) && itemOf(cur).k === q.k) {
      const l = api.items.filter(x => x.k === q.k);
      return api.select(l[(l.findIndex(x => x.id === cur) + 1) % l.length].id);
    }
    api.select(v);
  },
  pins: () => setView({ showPins: !state.showPins }),
  tmore: () => {
    TAP.more = !TAP.more;
    renderCard();
  },
  tpage: () => {
    const id = api.selected,
      r = roleOfId(id),
      d = r === 'storage' && id.includes(':') ? P.drives[+id.split(':')[1]] : null;
    document.body.classList.remove('big');
    state.tab = 'parts';
    if (d && (d.i >= 0 || d.kind !== 'nvme')) ACT.place('disks');
    else if (r === 'fan') ACT.fanpick(fanAt(id) && fanAt(id).S === 140 ? '140' : '120');
    else ACT.open(r);
  },
  tplace: () => ACT.place('psu'),
  tset: v => {
    const id = api.selected,
      r = roleOfId(id),
      d = r === 'storage' && id.includes(':') ? P.drives[+id.split(':')[1]] : null,
      f = r === 'fan' ? fanAt(id) : null,
      n = byId(r, v).name;
    if (d && d.i >= 0) keep(() => change({ disks: state.disks.map((q, i) => (i === d.i ? v : q)) }));
    else keep(() => change({ [f && f.S === 140 ? 'fan14' : r]: v, ...(r === 'case' ? { psuPos: 'auto', psuFan: 'auto', ...newCase() } : null) }));
    TAP.more = false;
    renderCard();
    toast(n, 'Desfés', ACT.undo);
  },
  tdel: () => {
    const id = api.selected,
      r = roleOfId(id),
      n = itemName(id),
      d = r === 'storage' && id.includes(':') ? P.drives[+id.split(':')[1]] : null;
    if (r === 'fan') {
      const f = fanAt(id),
        k = f.part;
      if (modsOn(state) && state.mods.f[k]) modFan(id, (L, i) => void L.splice(i, 1));
      else {
        const u = sameSpot(f).filter(q => q !== f);
        setSpot(k, [u.length, f.S, f.flow, u.map(q => q.slot)]);
      }
    } else if (d && d.i >= 0) keep(() => change({ disks: state.disks.filter((_, i) => i !== d.i) }));
    else if (r === 'gpu') keep(() => change({ gpu: 'igpu' }));
    else if (canOff(r)) keep(() => change({ off: [...state.off, r] }));
    if (api) api.select(null);
    toast(`Tret: ${n}`, 'Desfés', ACT.undo);
  },
  tsize: v => {
    const id = api.selected,
      f = fanAt(id),
      S = +v,
      k = f.part;
    if (modsOn(state)) {
      const th = S === 140 ? P.f14.th : S === 120 ? P.f.th : S === 180 || S === 200 ? 38 : 25;
      return modFan(id, (L, i) => {
        resizeFan(L[i], k, S, th);
        // Si només cal moure'l un xic perquè hi càpiga, es mou sol
        const o = { ...P, boxes: P.boxes.filter(b => b !== f) },
          d = modFit(o, modBox(P, k, L[i], 99), 40);
        if (d) ['x', 'y', 'z'].forEach((a, j) => (L[i][a] += d[j]));
      });
    }
    const n = Math.min(sameSpot(f).length, ventFit(P, k, S));
    if (!n) return toast(`Amb les peces actuals no hi cap cap de ${S} mm. Amb els MODS pots provar-ho igualment.`);
    setSpot(k, [n, S, f.flow]);
    const q = P.fans.find(x => x.part === k);
    reselect(q ? `fan:${P.fans.indexOf(q)}` : null);
  },
  tdir: v => {
    const id = api.selected,
      f = fanAt(id),
      k = f.part;
    if (modsOn(state) && state.mods.f[k]) return modFan(id, (L, i) => void (L[i].d = v));
    setSpot(k, [sameSpot(f).length, f.S, v, sameSpot(f).map(q => q.slot)]);
    reselect(id);
  },
  tadd: () => {
    const f = fanAt(api.selected),
      k = f.part,
      L = sameSpot(f);
    if (modsOn(state)) return addModFan(k, f.S);
    setSpot(k, [L.length + 1, f.S, f.flow]);
    const q = P.fans.filter(x => x.part === k);
    reselect(`fan:${P.fans.indexOf(q[q.length - 1])}`);
  },
  tmv: (v, d) => moveBy(api.selected, ['x', 'y', 'z'].map(a => (a === d.k ? +v * TAP.step : 0))),
  tstep: v => {
    TAP.step = +v;
    renderCard();
  },
  tfit: () => {
    const id = api.selected,
      d = modFit(P, itemOf(id).b, 200);
    if (!d) return toast(id === 'psu' ? 'No hi ha cap lloc lliure a prop. Prova una font més curta.' : 'No hi ha cap lloc lliure a prop. Prova una mida més petita.');
    if (!d.some(Boolean)) return toast('Ja està en un lloc lliure.');
    moveBy(id, d);
  },
  tback: () => {
    const id = api.selected,
      m = modState();
    if (id === 'psu') m.p = null;
    else delete m.f[fanAt(id).part];
    keep(() => change({ mods: m }));
    reselect(id === 'psu' ? id : itemOf(id) ? id : null);
  },
  mods: v => {
    const m = modState(),
      on = v === undefined || v === '' ? !modsOn(state) : v === '1',
      id = api && api.selected;
    m.on = on;
    TAP.more = false;
    keep(() => change({ mods: m }));
    if (id) reselect(id);
  },
  madd: v => addModFan(v),
  mreset: () => {
    keep(() => change({ mods: { on: true, f: {}, p: null } }));
    toast('Tot torna al lloc oficial.', 'Desfés', ACT.undo);
  },
  putback: v => {
    keep(() => change({ off: state.off.filter(r => r !== v) }));
    if (api) api.select(v);
  }
};
// Interruptor i resum dels mods a les pàgines de ventilació i de la font
const modsBlock = k => {
  const on = modsOn(state),
    c = P.checks.find(q => q.id === 'mods'),
    n = state.mods ? Object.values(state.mods.f).flat().length + (state.mods.p ? 1 : 0) : 0;
  return `<div class="modsb"><label class="fit" for="chk-mods-${k}"><span>MODS no verificats${I('mods')}</span><input type="checkbox" class="chk" id="chk-mods-${k}" data-act2="mods"${on ? ' checked' : ''}></label><p class="note">${on ? `${k === 'psu' ? 'Toca la font al 3D per moure-la o canviar-li les mides.' : 'Toca un ventilador al 3D per moure\'l o canviar-li la mida.'} ${c ? esc(c.detail) : 'De moment, tot és on diu el fabricant.'}` : `${k === 'psu' ? 'Per posar la font on el fabricant no ho preveu o amb unes altres mides.' : 'Per posar ventiladors d\'una altra mida o en un lloc que el fabricant no preveu.'}${n ? ` Tens ${n} ${n === 1 ? 'canvi desat' : 'canvis desats'}.` : ''}`}</p>${on && k === 'vent' ? `<div class="wrapb">${MOD_K.filter(q => q !== 'left' || !P.c.riser).map(q => `<button type="button" class="btn sm" data-act="madd" data-v="${q}">+ ${SPOT[q]}</button>`).join('')}</div>` : ''}${on && n ? `<div class="row"><button type="button" class="btn" data-act="mreset">Treu tots els MODS</button></div>` : ''}</div>`;
};
function tapEvent(e) {
  const d = e.target.dataset;
  if (d.act2 === 'mods') {
    ACT.mods(e.target.checked ? '1' : '0');
    return true;
  }
  if (d.mn) {
    const v = +e.target.value,
      id = api.selected;
    if (!v) return true;
    if (d.mn === 't') modFan(id, (L, i) => resizeFan(L[i], fanAt(id).part, L[i].S, clamp(v, 10, 45)));
    else modPsu(p => (p[d.mn] = clamp(v, 30, 300)));
    return true;
  }
  return false;
}
function initTap() {
  try {
    TAP.used = !!localStorage.getItem('pcbuilder3d.tap');
  } catch (_) {}
  $('hint').hidden = !!TAP.used || no3D;
}
