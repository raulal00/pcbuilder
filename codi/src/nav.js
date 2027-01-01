/* ============================================================
   4j · NAVEGACIÓ
   Quatre destinacions (Munta, Revisa, Preu, Desa). Dins de Munta, cada peça i cada apartat
   s'obren com una pàgina amb «enrere». La vista 3D i l'ajuda també són pàgines, no pestanyes.
   ============================================================ */
const IC = (d, c = '') => `<svg class="g ${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const GLYPH = {
  case: '<rect x="6" y="2.8" width="12" height="18.4" rx="2"/><circle cx="12" cy="8.2" r="2.7"/><path d="M9.3 14.5h5.4M9.3 17.4h5.4"/>',
  mobo: '<rect x="4" y="3.5" width="16" height="17" rx="1.6"/><rect x="7" y="6.5" width="5.6" height="5.6" rx=".6"/><path d="M15.6 6.5v5.6M17.6 6.5v5.6M7 15.2h9M7 17.7h5.5"/>',
  cpu: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.4"/><rect x="9.8" y="9.8" width="4.4" height="4.4" rx=".5"/><path d="M9.5 6.5V3.6M14.5 6.5V3.6M9.5 20.4v-2.9M14.5 20.4v-2.9M6.5 9.5H3.6M6.5 14.5H3.6M20.4 9.5h-2.9M20.4 14.5h-2.9"/>',
  cooler: '<path d="M4.5 5h15M4.5 8.2h15M4.5 11.4h15M4.5 14.6h15M9 3.2v14.6M15 3.2v14.6M7 20.6h10v-2.8H7z"/>',
  gpu: '<path d="M3 5.2v14.6"/><rect x="3" y="7" width="18" height="9.4" rx="1.5"/><circle cx="8.8" cy="11.7" r="2.5"/><circle cx="15.6" cy="11.7" r="2.5"/><path d="M6.5 16.4v2.2h7v-2.2"/>',
  ram: '<path d="M2.8 7.5h18.4v7.2a1.3 1.3 0 0 0 0 2.6v.2H2.8v-.2a1.3 1.3 0 0 0 0-2.6z"/><path d="M6.4 10.2v3.4M10.1 10.2v3.4M13.9 10.2v3.4M17.6 10.2v3.4"/>',
  psu: '<rect x="3" y="5.5" width="18" height="13" rx="1.6"/><circle cx="9.6" cy="12" r="3.7"/><path d="M9.6 8.3v7.4M5.9 12h7.4M17 9.4v5.2"/>',
  storage: '<rect x="2.8" y="8" width="18.4" height="8" rx="1.4"/><path d="M6 10.6h4.4v2.8H6zM13 10.6h2.6v2.8H13zM18.6 8v8"/>',
  fan: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.7"/><path d="M12 10.3c-1-3 .4-5 2.7-5.2 1.4 2-.2 4.4-1.3 5.9M13.5 12.8c2.9-1 4.9.4 5.1 2.7-2 1.4-4.4-.2-5.9-1.3M10.7 13.3c-2 2.4-4.4 2.3-5.7.4.8-2.3 3.6-2.5 5.4-2.4"/>',
  vent: '<path d="M3 8.5h10.5a2.6 2.6 0 1 0-2.6-2.6M3 12.2h15a2.7 2.7 0 1 1-2.7 2.7M3 15.9h7.4a2.3 2.3 0 1 1-2.3 2.3"/>',
  disks: '<ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  space: '<path d="M4 8.5V4h4.5M20 8.5V4h-4.5M4 15.5V20h4.5M20 15.5V20h-4.5"/><rect x="9" y="8" width="6" height="8" rx="1"/>',
  build: '<path d="M12 3 20 7.4v9.2L12 21l-8-4.4V7.4z"/><path d="M4 7.4 12 12l8-4.6M12 12v9"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.8 2.8L16.2 9.6"/>',
  price: '<circle cx="12" cy="12" r="9"/><path d="M15.4 8.6A4.6 4.6 0 1 0 15.4 15.4M6.8 10.8h6M6.8 13.2h5.2"/>',
  save: '<path d="M4 7.2V19a1.4 1.4 0 0 0 1.4 1.4h13.2A1.4 1.4 0 0 0 20 19V9a1.4 1.4 0 0 0-1.4-1.4h-6.4L10 5H5.4A1.4 1.4 0 0 0 4 6.4z"/><path d="M12 11v5.4M9.5 14l2.5 2.5 2.5-2.5"/>',
  glass: '<rect x="4" y="4" width="16" height="16" rx="1.6"/><path d="m8.5 12.5 4-4M10.5 15.5l5-5"/>',
  explode: '<path d="M12 3v5M9.6 5.4 12 3l2.4 2.4M12 21v-5M9.6 18.6 12 21l2.4-2.4M4 12h16"/>',
  dims: '<path d="M4 7v10M20 7v10M4 12h16M7 9.4 4 12l3 2.6M17 9.4 20 12l-3 2.6"/>',
  heat: '<path d="M10 13.6V5.2a2 2 0 1 1 4 0v8.4a4.2 4.2 0 1 1-4 0zM12 9v7"/>',
  guide: '<path d="M8.5 6H20M8.5 12H20M8.5 18H20"/><path d="m3.4 6 1 1 1.8-2M3.4 12l1 1 1.8-2M3.4 18l1 1 1.8-2"/>',
  view: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
  steps: '<circle cx="5.5" cy="18" r="2"/><circle cx="18.5" cy="6" r="2"/><path d="M7.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7.5"/>',
  three: '<rect x="3" y="6" width="5" height="12" rx="1"/><rect x="9.5" y="4" width="5" height="16" rx="1"/><rect x="16" y="6" width="5" height="12" rx="1"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.3a2.7 2.7 0 1 1 3.9 2.4c-.8.4-1.3.9-1.3 1.800v.3M12 17v.1"/>',
  redo: '<path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>',
  lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  back: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
  go: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>'
};
const G = (k, c) => IC(GLYPH[k], c);
const NAV = [
  ['parts', 'Munta', 'build', ['parts']],
  ['audit', 'Revisa', 'check', ['audit', 'report']],
  ['budget', 'Preu', 'price', ['budget']],
  ['docs', 'Desa', 'save', ['docs']]
];
const PLACES = { vent: 'Ventilació', disks: 'SSD i discos', psu: 'Lloc de la font', space: 'On anirà' };
let openPlace = null,
  mainY = 0,
  pushed = false,
  lastReview = 'audit';
// El botó «enrere» del mòbil torna a la pàgina d'abans, com en una aplicació
const canPush = () => !window.claude && window === window.top;
const pushPage = () => {
  if (pushed || !canPush()) return;
  try {
    history.pushState({ pcb: 1 }, '');
    pushed = true;
  } catch (_) {}
};
const inPage = () => (state.tab === 'parts' && !state.stp.on && !!(openRole || openPlace)) || state.tab === 'view' || state.tab === 'help';
function goBack() {
  if (state.tab === 'view' || state.tab === 'help') {
    state.tab = goBack.from && !['view', 'help'].includes(goBack.from) ? goBack.from : 'parts';
    renderTab();
    save();
    return;
  }
  if (adding && openRole) adding = null;
  else {
    openRole = openPlace = null;
    if (goBack.to) state.tab = goBack.to;
    goBack.to = null;
  }
  if (api && api.selected) api.select(null);
  renderTab();
  $('body').scrollTop = openRole ? 0 : mainY;
}
const openPage = f => {
  if (!inPage()) {
    mainY = $('body').scrollTop;
    goBack.to = state.tab === 'parts' || state.tab === 'view' || state.tab === 'help' ? null : state.tab;
  }
  f();
  pushPage();
  renderTab();
  $('body').scrollTop = 0;
};

/* ---- capçalera de la pàgina ---- */
const seg = (act, cur, o) => `<div class="sw" role="group">${Object.entries(o).map(([v, t]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
function renderHead() {
  const t = state.tab,
    back = (l, h) => `<button type="button" class="bk" data-act="back">${G('back')}<span>${l}</span></button><h2>${h}</h2>`;
  let h = '';
  const from = goBack.to ? (NAV.find(x => x[3].includes(goBack.to)) || NAV[0])[1] : 'El teu PC';
  if (t === 'parts' && state.stp.on) h = '';
  else if (t === 'parts' && openRole) h = back(from, `${ROLES[openRole]}${I(openRole)}`);
  else if (t === 'parts' && openPlace) h = back(from, PLACES[openPlace]);
  else if (t === 'parts') h = `<h2>El teu PC</h2><button type="button" class="btn sm" data-act="nou">Comença de nou</button>`;
  else if (t === 'audit' || t === 'report') h = seg('tab', t, { audit: 'Encaixa tot?', report: 'Temperatura i soroll' });
  else if (t === 'budget') h = '<h2>Quant costa</h2>';
  else if (t === 'docs') h = `<h2>Desa i comparteix</h2><button type="button" class="btn sm" data-act="share">Envia'l</button>`;
  else if (t === 'view') h = back('Torna', 'Vista 3D');
  else if (t === 'help') h = back('Torna', 'Ajuda');
  $('phead').innerHTML = h;
  $('phead').hidden = !h;
}
// Els apartats que no són el principal queden plegats, i cadascú obre el que li cal
const FOLD = {};
const OPEN1 = { docs: 2, view: 3, report: 3 };
function fold(tab) {
  const n = OPEN1[tab];
  if (!n) return;
  [...$('tab-' + tab).children].forEach((d, i) => {
    const h = d.tagName === 'DIV' && !d.classList.contains('hero') && d.firstElementChild;
    if (i < n || !h || h.tagName !== 'H2') return;
    const k = `${tab}:${h.firstChild ? h.firstChild.textContent : i}`,
      e = document.createElement('details'),
      s = document.createElement('summary');
    e.className = 'fold';
    e.open = !!FOLD[k];
    e.addEventListener('toggle', () => (FOLD[k] = e.open));
    if (d.id) e.id = d.id;
    s.append(...h.childNodes);
    h.remove();
    e.append(s, ...d.childNodes);
    d.replaceWith(e);
  });
}
// Obre tot el que tapi un element abans d'anar-hi
function reveal(id, block = 'start') {
  requestAnimationFrame(() => {
    const e = $(id);
    if (!e) return;
    for (let q = e; q; q = q.parentElement) if (q.tagName === 'DETAILS') q.open = true;
    e.scrollIntoView({ block, behavior: 'smooth' });
  });
}

/* ---- Munta ---- */
const badOf = r => P.checks.find(c => ['crit', 'warn'].includes(c.level) && c.roles[0] === r);
const specs = (r, x) => spec(r, x).split(' · ');
const row = (act, v, g, small, big, end, id) =>
  `<button type="button" class="pr"${id ? ` id="${id}"` : ''} data-act="${act}" data-v="${v}">${G(g)}<span class="pm"><small>${small}</small><b>${big}</b></span><span class="pe">${end}</span>${G('go', 'go')}</button>`;
function mainPage() {
  const B = budget(state, P),
    eurOf = r => B.rows.filter(q => q.r === r && !q.stock).reduce((a, q) => a + (q.unit || 0) * q.q, 0),
    t = temps(),
    sp = P.checks.find(c => c.id === 'space'),
    n = P.fans.length + (P.rad ? (P.co.size === 360 ? 3 : 2) : 0);
  return `
    ${state.seen ? '' : `<div class="wel"><button type="button" class="ic" data-act="seen" aria-label="Tanca">${X_IC}</button><h2>Per on vols començar?</h2>
      ${row('steps', '', 'steps', 'Tries una peça a cada pas, només entre les que encaixen', "Guia'm pas a pas", '')}
      ${row('wiz', '0', 'three', 'Dius què hi faràs i quant vols gastar', "Proposa'm tres PC", '')}
      ${row('seen', '', 'build', 'Canvia les peces d\'aquest exemple', 'Ja sé què vull', '')}</div>`}
    ${sumStrip()}
    <div class="grp">${PART_ROLES.map(r => {
      const o = find(r, state[r]),
        bad = badOf(r),
        e = eurOf(r);
      return row('open', r, r, ROLES[r], esc(o.name), `${state.off.includes(r) ? '<span class="tag warn">Treta</span>' : ''}${state.bought[`${r}:${o.id}`] ? '<span class="num hv">Ja la tens</span>' : e ? `<span class="num">${euro(e, 0)}</span>` : ''}${bad ? `<span class="tag num ${bad.level}">${esc(bad.value)}</span>` : ''}`, `part-${r}`);
    }).join('')}</div>
    <div class="grp">
      ${row('place', 'vent', 'vent', 'Ventilació', `${n} ${n === 1 ? 'ventilador' : 'ventiladors'}, ${t.noise} dB`, '')}
      ${row('place', 'disks', 'disks', 'SSD i discos', `${P.drives.length} ${P.drives.length === 1 ? 'unitat' : 'unitats'}, ${tbText(P.dr.tb)}`, P.drives.some(d => !d.ok) ? '<span class="tag crit">No hi cap</span>' : '')}
      ${row('place', 'psu', 'psu', 'Lloc de la font', esc(P.pos.n), P.c.posEst ? '<span class="tag info">Per confirmar</span>' : '')}
      ${row('place', 'space', 'space', 'On anirà', state.space.on ? esc(spaceText()) : 'Comprova si cap al teu espai', sp ? `<span class="tag ${sp.level}">${esc(sp.value)}</span>` : '')}
    </div>
    <p class="note crd">${CREDIT()}</p>`;
}
const curCard = r => {
  const x = find(r, state[r]),
    q = partPrice(r, x),
    bad = P.checks.filter(c => ['crit', 'warn', 'info'].includes(c.level) && c.roles.includes(r) && c.id !== 'est').slice(0, 3),
    ref = x.ref || (r === 'case' && x.psuRef && x.psuRef[1]);
  return `${state.off.includes(r) ? `<div class="cur"><p class="why"><span class="tag warn">Treta</span> Has tret aquesta peça del muntatge.</p><div class="row"><button type="button" class="btn pri" data-act="putback" data-v="${r}">Torna-la a posar</button></div></div>` : ''}<div class="cur"><small>La que tens ara</small><h3>${esc(x.name)}</h3><ul>${specs(r, x).map(t => `<li class="num">${esc(t)}</li>`).join('')}</ul>
    ${bad.map(c => `<p class="why"><span class="tag num ${c.level}">${esc(c.value)}</span> ${esc(c.detail)}</p>`).join('')}
    ${x.est.length ? `<p class="note">Deduït per regla: ${x.est.join(', ')}.</p>` : ''}
    ${x.none ? '' : `<p class="cp1">${q.eur ? `<b class="num">${q.kind === 'est' ? 'uns ' : q.kind === 'chip' ? 'des de ' : ''}${euro(q.eur, q.kind === 'est' ? 0 : 2)}</b>${q.where ? ` <span>${esc(q.where)}</span>` : ''}` : '<span>Sense preu localitzat</span>'}${ref && /^https:/.test(ref) ? `<a href="${esc(ref)}" target="_blank" rel="noopener">Fitxa</a>` : ''}</p><p class="cp1">Busca-la a ${shopLinks(x.name).slice(0, 3).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</p>`}${linkBox(r, x)}${x.none ? '' : `<label class="fit" for="have-${r}"><span>Ja la tinc, no cal comprar-la</span><input type="checkbox" class="chk" id="have-${r}" data-buy="${r}:${esc(x.id)}"${state.bought[`${r}:${x.id}`] ? ' checked' : ''}></label>`}</div>`;
};
const linkBox = (r, x) => {
  const L = x.none ? [] : linkRows(r, x);
  return L.length ? `<details class="hq lnks" id="lk-${r}"${linkBox.on ? ' open' : ''}><summary>Connexions i referència${I('connexions')}</summary><dl>${L.map(([k, v]) => `<dt>${k}</dt><dd class="num">${esc(v)}</dd>`).join('')}</dl>${x.asin ? `<p class="cp1"><a href="https://www.amazon.es/dp/${x.asin}" target="_blank" rel="noopener">Obre-la a Amazon.es</a></p>` : ''}</details>` : '';
};
const placePage = k => (k === 'vent' ? ventBlock() + aioBlock() : k === 'disks' ? disksBlock() : k === 'psu' ? psuBlock() : spaceBlock());
const aioBlock = () =>
  P.co.type === 'aio'
    ? `<div class="fields" style="grid-template-columns:1fr"><label class="f" for="sel-aio"><span>Posició del radiador${I('radiador')}</span><select id="sel-aio" data-cfg="aioPos">${opts({ auto: 'Automàtica', top: 'Sostre', front: 'Davant', side: 'Lateral' }, state.aioPos, k => k !== 'auto' && !P.mount.options.includes(k))}</select></label></div>`
    : '';
function renderParts() {
  if (state.stp.on) return renderSteps();
  $('tab-parts').innerHTML = openRole ? `<div class="pg" id="part-${openRole}">${adding ? addForm() : curCard(openRole) + picker(openRole)}</div>` : openPlace ? placePage(openPlace) : mainPage();
  renderHead();
  if (openRole && !adding) renderOpts(openRole);
  diskOpts();
}

/* ---- selector d'una peça ---- */
function picker(r) {
  const F = fil(r),
    brands = [...new Set(CATALOG[r].map(x => x.b))].sort((a, b) => a.localeCompare(b, 'ca', { sensitivity: 'base' })),
    x = byId(r, state[r]);
  const s = (k, label, o, v) =>
    `<select data-fil="${k}" data-r="${r}" aria-label="${label}"${v ? ' class="on"' : ''}><option value="">${label}</option>${Object.entries(o)
      .map(([a, t]) => `<option value="${esc(a)}"${a === v ? ' selected' : ''}>${esc(Array.isArray(t) ? t[0] : t)}</option>`)
      .join('')}</select>`;
  return `<div class="pick"><div class="find"><label class="sf">${IC('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>')}<input type="search" id="q-${r}" data-fil="q" data-r="${r}" placeholder="Per exemple: ${Q_EX[r]}" aria-label="Cerca ${ROLES[r].toLowerCase()}" autocomplete="off" enterkeyhint="search" value="${esc(F.q)}"></label>
    <div class="fch"><label class="tgc"><input type="checkbox" id="fit-${r}" data-fil="fit" data-r="${r}"${F.fit ? ' checked' : ''}><span>Només les que encaixen</span></label>${s('s', 'Ordena', SORT[r], F.s)}${s('p', 'Preu', r === 'case' ? { '40-100': 'De 40 a 100 €', ...PRICE_F } : PRICE_F, F.p)}${FACET[r].map(([l, o], i) => s('f' + i, l, o, F.f[i])).join('')}${s('b', 'Marca', Object.fromEntries(brands.map(b => [b, b])), F.b)}</div></div>
    <div class="opts" id="opts-${r}"></div>
    <details class="hq own"><summary>No hi és la teva?${I('propia')}</summary><div class="wrapb"><button type="button" class="btn" data-act="add" data-v="${r}">Afegeix-la amb les seves mides</button><button type="button" class="btn" data-act="dup" data-v="${r}">Copia la que tens i canvia-la</button>${x.mine ? `<button type="button" class="btn" data-act="delpart" data-v="${r}">Esborra «${esc(x.name)}»</button>` : ''}</div></details></div>`;
}
const optBtn = (r, x, tag) => {
  const slot = r === 'fan' && x.S === 140 ? 'fan14' : r,
    [l, t] = tag || fitTag(slot, x.id),
    on = CP.r === r && CP.ids.includes(x.id),
    q = partPrice(r, x);
  return `<div class="opw"><button type="button" data-act="set" data-r="${r}" data-v="${x.id}" aria-pressed="${x.id === state[slot]}"><b>${esc(x.name)}</b><span class="oe num">${q.eur ? `${q.kind === 'est' ? '≈ ' : q.kind === 'chip' ? 'des de ' : ''}${euro(q.eur, 0)}` : ''}</span><small class="num">${esc(specs(r, x).join(', '))}${stockTag(r, x)}</small>${l === 'ok' ? '' : `<span class="tag num ${l}">${esc(t)}</span>`}</button><button type="button" class="cp" data-act="cpadd" data-r="${r}" data-v="${x.id}" aria-pressed="${on}" aria-label="Compara ${esc(x.name)}" title="Compara">${CP_IC}</button></div>`;
};
function renderOpts(r) {
  const el = $('opts-' + r);
  if (!el) return;
  const F = fil(r),
    all = matches(r),
    [Q, z] = LASTQ[r],
    slot = x => (r === 'fan' && x.S === 140 ? 'fan14' : r),
    out = [];
  let i = 0,
    hid = 0;
  for (; i < all.length && out.length < F.n; i++) {
    const t = fitTag(slot(all[i]), all[i].id);
    if (F.fit && t[0] === 'crit') hid++;
    else out.push(optBtn(r, all[i], t));
  }
  const more = i < all.length,
    fil1 = F.b || F.p || F.f.some(Boolean) || F.s,
    n = all.length.toLocaleString('ca-ES'),
    head = !all.length
      ? `<p class="none"><b>Cap peça compleix tot això.</b> ${F.q ? 'Prova amb menys paraules' : 'Treu algun filtre'}${fil1 && F.q ? ' o treu els filtres' : ''}.</p>${fil1 || F.q ? `<button type="button" class="btn" data-act="nofil" data-v="${r}">Neteja-ho tot</button>` : ''}`
      : !out.length
        ? `<p class="none"><b>${all.length === 1 ? 'N\'hi ha una, però no encaixa' : `N'hi ha ${n}, però cap no encaixa`} amb la resta del teu PC.</b> Mira-les igualment per veure què falla.</p><button type="button" class="btn" data-act="showall" data-v="${r}">Mostra-les</button>`
        : `<p class="note num cnt">${more || !hid ? `${n} ${all.length === 1 ? 'peça' : 'peces'}` : `${out.length} de ${n}`}${hid ? `. N'amago ${hid}${more ? ' o més' : ''} que no ${hid === 1 ? 'encaixa' : 'encaixen'}` : ''}${fil1 || F.q ? `<button type="button" class="lnk" data-act="nofil" data-v="${r}">Neteja</button>` : ''}</p>`;
  el.innerHTML = `${cpBar(r)}${saidQ(Q, z)}${head}${out.join('')}${more && out.length ? `<button type="button" class="more" data-act="more" data-v="${r}">Mostra'n més</button>` : ''}`;
}

/* ---- el que no surt a la llista de peces i cal tenir el dia del muntatge ---- */
function aPart() {
  const L = [],
    on = id => P.checks.some(c => c.id === id && c.level !== 'ok'),
    sd = P.drives.filter(d => kindOf(d.x) !== 'nvme').length,
    put = (n, why) => state.extras.some(e => e.n === n) || L.push([n, why]);
  if (on('psuAcc')) put(P.pos.acc[0].toUpperCase() + P.pos.acc.slice(1), 'Per posar la font al lloc que has triat.');
  if (on('mount')) put(`Kit de muntatge per a ${P.cpu.socket}`, 'Per fixar el dissipador. Pregunta al fabricant.');
  if (on('cables')) put('Cables extensors', "Els de la font no arriben a tot arreu.");
  if (on('hub')) put('Repartidor de ventiladors', 'La placa té menys endolls que ventiladors.');
  if (hasWifi(P.mb) === false) put('Targeta o adaptador Wi-Fi', 'Només si no hi arriba el cable de xarxa: la placa no en porta.');
  if (sd > 2) put('Cables SATA de dades', `Tens ${sd} discos SATA i les plaques en solen portar dos.`);
  if (!state.extras.some(e => /windows|linux|sistema/i.test(e.n))) put('Sistema operatiu i llapis USB de 8 GB', "Per instal·lar-lo. Si ja en tens llicència, només cal el llapis.");
  return L;
}
const apartBlock = () => {
  const L = aPart();
  return L.length ? `<div id="apart"><h2>Et caldrà a part${I('apart')}</h2>${L.map(([n, w], i) => `<div class="dr"><div><b>${esc(n)}</b><small>${esc(w)}</small></div><div class="db"><button type="button" class="btn" data-act="apadd" data-v="${i}" aria-label="Afegeix al pressupost: ${esc(n)}">Afegeix</button></div></div>`).join('')}</div>` : '';
};

/* ---- diàlegs ---- */
const TPL_D = { basic: 'Jocs i feina de cada dia', matx: 'Potent en una caixa petita', workstation: 'Edició, render i IA', gaming: 'Torre per jugar', cube: 'Quadrada i baixa', showcase: 'Vidre i cables amagats', itx: 'Vint litres', sandwich: "D'escriptori, deu litres", silent: 'Gairebé no se sent', broken: 'Per veure com avisa' };
const nouHtml = () =>
  `<div class="grp">${row('srun', '', 'steps', 'Tries una peça a cada pas, només entre les que encaixen', "Guia'm pas a pas", '').replace('data-act="srun"', 'data-act="srun" data-k="steps"')}${row('srun', '0', 'three', 'Dius què hi faràs i quant vols gastar', "Proposa'm tres PC", '').replace('data-act="srun"', 'data-act="srun" data-k="wiz"')}</div>
  <h3 class="sub">O parteix d'un exemple</h3><div class="tpls">${Object.entries(TEMPLATES)
    .map(([k, t]) => `<button type="button" data-act="srun" data-k="tpl" data-v="${k}"><b>${t.label}</b><small>${TPL_D[k]}</small></button>`)
    .join('')}</div>
  <h3 class="sub">O obre un codi que t'hagin enviat</h3><div class="save"><input type="text" id="nc" autocomplete="off" spellcheck="false" placeholder="Enganxa l'enllaç o el codi" aria-label="Codi del muntatge"><button type="button" class="btn" data-act="opennc">Obre'l</button></div><p id="nc-e" class="err" role="alert" hidden></p>`;
const mi = (k, v, g, t, s) => `<button type="button" class="pr" data-act="srun" data-k="${k}" data-v="${v}">${G(g)}<span class="pm"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span><span class="pe"></span></button>`;
const menuHtml = () =>
  `<div class="grp">${redo.length ? mi('redo', '', 'redo', 'Refés', '') : ''}${mi('share', '', 'link', 'Envia el muntatge', 'Enllaç o codi QR')}${mi('page', 'view', 'view', 'Vista 3D', 'Capes, talls, colors i qualitat')}${mi('guide', '0', 'guide', 'Com es munta', 'Pas a pas, amb el 3D')}${mi('lang', LANG === 'ca' ? 'es' : 'ca', 'lang', LANG === 'ca' ? 'Castellano' : 'Català', '')}${mi('prefs', '', 'view', 'Preferències', 'Tema, mida del text i actualitzacions')}${mi('page', 'help', 'help', 'Ajuda', 'Com es fa i què vol dir cada cosa')}</div>`;
function formOpen() {
  renderParts();
  $('body').scrollTop = 0;
  pushPage();
}
const ACT_NAV = {
  back: () => {
    if (pushed) history.back();
    else goBack();
  },
  open: v => {
    cardOff = true;
    openPage(() => {
      adding = null;
      openPlace = null;
      openRole = v;
      state.seen = true;
    });
    if (api && v !== 'case') api.select(v === 'storage' ? 'disk:0' : v);
  },
  place: v => {
    openPage(() => {
      state.tab = 'parts';
      state.stp = { ...STP0, done: [] };
      openRole = adding = null;
      openPlace = v;
    });
    if (v === 'vent' || v === 'psu') ACT[v === 'vent' ? 'seefan' : 'seepsu']();
  },
  page: v => {
    goBack.from = ['view', 'help'].includes(state.tab) ? goBack.from : state.tab;
    document.body.classList.remove('big');
    openPage(() => (state.tab = v));
  },
  nou: () => openDlg('Comença un PC', nouHtml()),
  menu: () => openDlg('Més opcions', menuHtml()),
  opennc: () => {
    try {
      const lost = openCode($('nc').value);
      closeDlg();
      openRole = openPlace = null;
      state.seen = true;
      ACT.tab('parts');
      toast(lost.length ? `Obert, però no s'ha trobat: ${lost.map(r => ROLES[r].toLowerCase()).join(', ')}.` : 'Muntatge obert.', 'Desfés', ACT.undo);
    } catch (e) {
      $('nc-e').textContent = e.message;
      $('nc-e').hidden = false;
    }
  },
  sall: v => {
    const q = $('gq').value;
    closeDlg();
    Object.assign(fil(v), { q, b: '', p: '', f: [], s: '', n: 24 });
    state.tab = 'parts';
    state.stp = { ...STP0, done: [] };
    ACT.open(v);
  },
  // Passa a «Altres despeses», amb l'import per omplir
  apadd: v => {
    const q = aPart()[+v];
    if (!q || state.extras.length >= 20) return;
    state.extras.push({ n: q[0].slice(0, 60), v: 0 });
    save();
    keep(renderBudget);
    const e = $('x-v' + (state.extras.length - 1));
    if (e) e.focus();
  },
  showall: v => {
    fil(v).fit = false;
    $('fit-' + v).checked = false;
    renderOpts(v);
  },
  nofil: v => {
    const F = fil(v);
    Object.assign(F, { q: '', b: '', p: '', f: [], s: '', n: 24 });
    keep(renderParts);
  },
  // Tria el model de ventilador amb el mateix cercador que la resta de peces
  fanpick: v => {
    Object.assign(fil('fan'), { q: '', b: '', p: '', s: '', f: [v], n: 24 });
    ACT.open('fan');
  }
};
// Nansa per repartir l'espai entre el 3D i el panell, al mòbil
function initGrip() {
  const g = $('grip'),
    top = () => document.querySelector('header').offsetHeight;
  let on = false;
  g.addEventListener('pointerdown', e => {
    on = true;
    g.setPointerCapture(e.pointerId);
  }, { signal: SIG });
  g.addEventListener('pointermove', e => {
    if (!on) return;
    document.body.classList.remove('big');
    document.body.style.setProperty('--st', `${Math.round(clamp(e.clientY - top(), 90, innerHeight - top() - 190))}px`);
  }, { signal: SIG });
  const end = () => (on = false);
  g.addEventListener('pointerup', end, { signal: SIG });
  g.addEventListener('pointercancel', end, { signal: SIG });
  g.addEventListener('dblclick', () => document.body.style.removeProperty('--st'), { signal: SIG });
  addEventListener('popstate', () => {
    if (!pushed) return;
    pushed = false;
    if ($('dlg').open) closeDlg();
    if (inPage()) goBack();
  }, { signal: SIG });
}
