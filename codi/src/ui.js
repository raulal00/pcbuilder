/* ============================================================
   4 · INTERFÍCIE
   ============================================================ */
{
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const KEY = 'pcbuilder3d.v2',
    VERSION = '8.1';
  const MANUAL = /*MANUAL*/; // guia de manteniment, també dins del ZIP del projecte
  // Botó (i): obre l'explicació INFO[k]
  const I = k => `<button type="button" class="i" data-act="info" data-v="${k}" aria-label="Què és: ${INFO[k] ? INFO[k][0] : k}">i</button>`;
  const airText = v => (state.air === 'cfm' ? `${R(v / 1.699)} CFM` : `${R(v)} m³/h`);
  /*INFO*/
  /*DOCS*/
  /*TOOLS*/
  /*NEEDS*/
  /*OWN*/
  /*STEPS*/
  /*UPDATE*/
  /*SHARE*/
  /*SEARCH*/
  /*NAV*/
  const VIEW_DEFAULTS = {
    theme: 'auto',
    caseFinish: 'default',
    cablePalette: 'default',
    argbMode: 'off',
    scaleRef: 'none',
    showCase: true,
    showGlass: true,
    showRight: true,
    showFront: true,
    showTop: true,
    showShroud: true,
    showCables: true,
    showAntiSag: false,
    enableShadows: true,
    spin: true,
    showDims: false,
    showFlow: false,
    showAABB: false,
    xray: false,
    thermalMode: false,
    explode: 0,
    clipAxis: 'none',
    clipPos: 60,
    ground: 'grid',
    lens: 'persp',
    quality: 'auto',
    showPins: true
  };
  const CONFIG_KEYS = [...PART_ROLES, 'fan14', 'fanSetup', 'vent', 'stock', 'fanMode', 'aioPos', 'psuPos', 'psuFan', 'trays', 'disks', 'mods', 'off'];
  const DEFAULTS = {
    ...TEMPLATES.basic, // primera obertura: un equip compacte i assequible
    ...VIEW_DEFAULTS,
    workload: 'game',
    ambient: 24,
    energyHours: 4,
    energyRate: 0.16,
    prices: {},
    priceMode: 'shop',
    bought: {},
    custom: [],
    builds: [],
    tab: 'parts',
    doc: DOC_DEFAULT,
    extras: [],
    mods: null,
    off: [],
    maxEur: 0,
    help: true,
    txt: 'm',
    air: 'm3',
    seen: false,
    stp: STP0,
    need: NEED0,
    space: SPACE0
  };
  delete DEFAULTS.label;
  let state = { ...DEFAULTS },
    P = null,
    api = null,
    openRole = null,
    testRad = 360,
    guide = -1,
    isolate = false,
    undo = [],
    redo = [],
    downloads = null,
    cardOff = false,
    adding = null,
    cmp = -1;

  function cleanVent(cid, v) {
    if (!v || typeof v !== 'object') return null;
    const c = byId('case', cid),
      o = {};
    for (const k in c.vent)
      if (Array.isArray(v[k])) {
        const [n, S, d, u] = v[k],
          max = c.vent[k][S],
          q = Array.isArray(u) ? [...new Set(u.map(Number))].filter(i => i >= 0 && i < max) : null;
        if (max && +n > 0) o[k] = [q && q.length ? q.length : Math.min(+n || 0, max), +S, d === 'out' ? 'out' : 'in', ...(q && q.length ? [q] : [])];
      }
    return o;
  }
  const MAX_DISKS = 12;
  const cleanDisks = l =>
    (Array.isArray(l) ? l : [])
      .map(id => byId('storage', id))
      .filter(Boolean)
      .map(x => x.id)
      .slice(0, MAX_DISKS);
  // Accepta qualsevol dada desada i en descarta el que no sigui vàlid
  function sanitize(raw) {
    const s = { ...DEFAULTS, ...(raw && typeof raw === 'object' ? raw : {}) };
    s.custom = (Array.isArray(s.custom) ? s.custom : []).slice(0, MAX_CUSTOM).map(cleanCustom).filter(Boolean);
    setCustom(s.custom);
    PART_ROLES.forEach(r => {
      const x = byId(r, s[r]);
      s[r] = x ? x.id : DEFAULTS[r];
    });
    s.disks = cleanDisks(raw && raw.disks);
    if (byId('fan', s.fan).S !== 120) s.fan = DEFAULTS.fan;
    if (!(byId('fan', s.fan14) || {}).S || byId('fan', s.fan14).S !== 140) s.fan14 = DEFAULTS.fan14;
    const rawVent = s.vent;
    s.vent = cleanVent(s.case, rawVent);
    if (s.vent && !Object.keys(s.vent).length && Object.keys(rawVent).length) s.vent = null;
    s.stock = s.stock !== false;
    s.mods = cleanMods(s.mods);
    s.off = (Array.isArray(s.off) ? s.off : []).filter((r, i, a) => OFF_ROLES.includes(r) && a.indexOf(r) === i);
    if (s.fanSetup === 'custom' && !s.vent) s.fanSetup = 'std';
    s.builds = (Array.isArray(s.builds) ? s.builds : [])
      .filter(b => b && b.c && typeof b.c === 'object')
      .slice(0, 12)
      .map(b => ({
        n: String(b.n || 'Muntatge').slice(0, 40),
        c: Object.fromEntries(CONFIG_KEYS.map(k => [k, PART_ROLES.includes(k) ? (byId(k, b.c[k]) || { id: DEFAULTS[k] }).id : k === 'disks' ? cleanDisks(b.c.disks) : k === 'mods' ? cleanMods(b.c.mods) : k === 'off' ? (Array.isArray(b.c.off) ? b.c.off : []).filter(r => OFF_ROLES.includes(r)) : (b.c[k] ?? DEFAULTS[k])]))
      }));
    const oneOf = (k, o) => {
      if (!Object.prototype.hasOwnProperty.call(o, s[k])) s[k] = DEFAULTS[k];
    };
    oneOf('fanSetup', FAN_SETUPS);
    oneOf('fanMode', FAN_MODES);
    oneOf('priceMode', { shop: 1, pvp: 1 });
    oneOf('aioPos', { auto: 1, top: 1, front: 1, side: 1 });
    oneOf('psuFan', { auto: 1, out: 1, in: 1 });
    s.psuPos = PSU_POS[s.case].some(x => x.id === s.psuPos) ? s.psuPos : 'auto';
    s.trays = [0, 1, 2].includes(+s.trays) ? +s.trays : 1;
    oneOf('theme', { auto: 1, studio: 1, dark: 1, blueprint: 1 });
    oneOf('caseFinish', CASE_FINISHES);
    oneOf('cablePalette', CABLE_PALETTES);
    oneOf('argbMode', ARGB_PRESETS);
    oneOf('scaleRef', SCALE_REFS);
    oneOf('ground', GROUNDS);
    oneOf('lens', LENSES);
    oneOf('quality', QUALITIES);
    oneOf('clipAxis', { none: 1, x: 1, y: 1, z: 1 });
    oneOf('workload', WORKLOADS);
    if (s.tab === 'plan') s.tab = 'docs';
    oneOf('tab', { parts: 1, view: 1, audit: 1, report: 1, budget: 1, docs: 1, help: 1 });
    s.stp = cleanStp(s.stp);
    s.need = cleanNeed(s.need);
    s.space = cleanSpace(s.space);
    oneOf('txt', { m: 1, l: 1 });
    oneOf('air', { m3: 1, cfm: 1 });
    s.help = s.help !== false;
    s.seen = !!s.seen;
    s.doc = cleanDoc(s.doc);
    s.extras = (Array.isArray(s.extras) ? s.extras : [])
      .filter(x => x && typeof x === 'object')
      .slice(0, 20)
      .map(x => ({ n: String(x.n || '').slice(0, 60), v: Math.max(0, +x.v || 0) }));
    Object.keys(VIEW_DEFAULTS).forEach(k => {
      if (typeof VIEW_DEFAULTS[k] === 'boolean') s[k] = !!s[k];
    });
    const num = (k, a, b) => {
      s[k] = Number.isFinite(+s[k]) ? clamp(+s[k], a, b) : DEFAULTS[k];
    };
    num('explode', 0, 100);
    num('clipPos', 0, 100);
    num('ambient', 14, 38);
    num('energyHours', 1, 24);
    num('energyRate', 0.01, 2);
    num('maxEur', 0, 100000);
    s.prices = s.prices && typeof s.prices === 'object' ? { ...s.prices } : {};
    s.bought = s.bought && typeof s.bought === 'object' ? { ...s.bought } : {};
    return Object.fromEntries(Object.keys(DEFAULTS).map(k => [k, s[k]]));
  }
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (_) {}
  };
  const config = () => Object.fromEntries(CONFIG_KEYS.map(k => [k, state[k]]));

  /* ---- tema ---- */
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const skinName = () =>
    state.theme !== 'auto' ? state.theme : (document.documentElement.dataset.theme || (mq.matches ? 'dark' : 'light')) === 'dark' ? 'dark' : 'studio';
  function applySkin() {
    const s = skinName(),
      was = document.body.dataset.skin;
    document.body.dataset.skin = s;
    if (api) {
      api.skin(s);
      if ((s === 'blueprint') !== (was === 'blueprint') || api.lastSkin !== s) {
        api.lastSkin = s;
        draw3D();
      }
    }
  }
  mq.addEventListener('change', applySkin, { signal: SIG });
  const themeWatch = new MutationObserver(applySkin);
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---- cicle principal ---- */
  const temps = () => thermal(P, state.workload, state.ambient);
  function draw3D() {
    if (!api || !P) return;
    api.build(P, { ...state, isolate, skin: skinName() }, state.thermalMode ? temps() : null);
  }
  const viewState = () => ({ ...state, isolate, skin: skinName() });
  function verdict() {
    const v = $('verdict');
    v.dataset.l = P.crit ? 'crit' : P.warn ? 'warn' : 'ok';
    v.textContent = P.crit ? `${P.crit} ${P.crit === 1 ? 'error' : 'errors'}` : P.warn ? `${P.warn} ${P.warn === 1 ? 'avís' : 'avisos'}` : 'Tot encaixa';
  }
  // Idioma i aparença
  const prefsHtml = () => {
    const row = (t, h) => `<h3 class="sub">${t}</h3>${h}`,
      seg = (act, cur, o) => `<div class="wrapb">${Object.entries(o).map(([v, n]) => `<button type="button" class="btn" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${n}</button>`).join('')}</div>`;
    return `${row('Idioma', seg('lang', LANG, { ca: 'Català', es: 'Castellano' }))}
      ${row('Mida del text', seg('ptxt', state.txt, { m: 'Normal', l: 'Gran' }))}
      ${row('Tema', seg('ptheme', state.theme, { auto: 'Automàtic', studio: 'Clar', dark: 'Fosc', blueprint: 'Plànol' }))}
      ${row(`Actualitzacions${I('actualitza')}`, `<div id="upd">${updHtml()}</div>`)}`;
  };
  function refresh(rebuild = true) {
    P = solve(state);
    verdict();
    $('btn-undo').disabled = !undo.length;
    $('btn-redo').disabled = !redo.length;
    if (rebuild) draw3D();
    renderTab();
    renderCard();
    if (guide >= 0) renderGuide();
    save();
  }
  function change(patch, quiet) {
    undo.push(config());
    const put = state.off.filter(r => !(r in patch)); // triar una peça la torna a posar
    if (put.length !== state.off.length && !('off' in patch)) patch = { ...patch, off: put };
    if ('case' in patch && patch.case !== state.case && state.mods && !('mods' in patch)) patch = { ...patch, mods: { on: state.mods.on, f: {}, p: null } };
    if (undo.length > 60) undo.shift();
    redo = [];
    Object.assign(state, patch);
    refresh();
    if (!quiet) return;
  }
  function toast(msg, action, fn) {
    const t = $('toast');
    t.textContent = '';
    const s = document.createElement('span');
    s.textContent = msg;
    t.append(s);
    if (action) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = action;
      b.onclick = () => {
        t.hidden = true;
        fn();
      };
      t.append(b);
    }
    t.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(
      () => {
        t.hidden = true;
      },
      action ? 7000 : 3600
    );
  }

  /* ---- pestanyes ---- */
  let no3D = false; // sense WebGL o sense motor: es queda el plànol
  const TAB_ALL = ['parts', 'budget', 'report', 'audit', 'view', 'docs', 'help'];
  function renderTab() {
    if (state.tab === 'audit' || state.tab === 'report') lastReview = state.tab;
    const cn = P.crit || P.warn;
    $('tabs').innerHTML = NAV.map(([k, l, g, T]) => `<button type="button" role="tab" id="t-${k}" data-act="tab" data-v="${k === 'audit' ? lastReview : k}" aria-selected="${T.includes(state.tab)}">${G(g)}<span>${l}</span>${k === 'audit' && cn ? `<i class="bdg ${P.crit ? 'crit' : 'warn'}">${cn}</i>` : ''}</button>`).join('');
    document.body.dataset.txt = state.txt;
    document.body.toggleAttribute('data-step', state.stp.on && state.tab === 'parts');
    document.body.classList.toggle('nohelp', !state.help);
    $('btn-help').setAttribute('aria-pressed', state.tab === 'help');
    TAB_ALL.forEach(k => {
      $('tab-' + k).hidden = k !== state.tab;
      if (k !== state.tab) $('tab-' + k).innerHTML = '';
    });
    ({ parts: renderParts, view: renderView, audit: renderAudit, report: renderReport, budget: renderBudget, docs: renderDocs, help: renderHelp })[state.tab]();
    document.body.toggleAttribute('data-page', inPage());
    renderHead();
    renderQuick();
  }
  const dec = v => String(v).replace('.', ',');
  const spec = (r, o) =>
    ({
      case: () => `Plaques ${boards(o)} · ${dec(o.L)} × ${dec(o.W)} × ${dec(o.H)} mm · ${dec(((o.L * o.W * o.H) / 1e6).toFixed(1))} L · gràfica fins a ${o.maxGpu} mm${o.gpuOpen ? `, ${o.gpuOpen} sense ventiladors al davant` : ''}`,
      mobo: () => `${o.ff} · ${o.socket} · DDR${o.ddr} · ${o.m2 ? `${o.m2} M.2` : `${o.slots} ranures`} · ${o.sata} SATA${o.btf ? ' · connectors posteriors' : ''}`,
      cpu: () => `${o.socket} · ${o.cores} nuclis · ${o.ppt} W`,
      cooler: () =>
        o.type === 'aio'
          ? `Líquida · radiador de ${o.size} mm`
          : `${o.type === 'low' ? 'Aire, perfil baix' : o.towers === 2 ? 'Aire, dues torres' : 'Aire'} · ${o.H} mm d'alçada`,
      gpu: () => o.none ? 'Fa servir els gràfics del processador' : `${o.vram} GB · ${o.L} × ${o.W} × ${o.H} mm · ${o.tgp} W · ${o.plug}`,
      ram: () => `${o.gb} GB DDR${o.ddr}${o.mts ? `-${o.mts}` : ''}${o.cl ? ` CL${o.cl}` : ''} · ${dec(o.H)} mm d'alçada`,
      psu: () => `${o.fmt} · ${o.watt} W · ${o.L} mm${EFF_NAME[o.eff] ? ` · ${EFF_NAME[o.eff]}` : ''}${o.hp === 1 ? ' · 12V-2x6' : ''}`,
      storage: () => (o.k === 'hdd' ? `Disc dur de 3,5" · ${tbText(o.tb)} · ${o.rpm} rpm` : o.k === 'sata' ? `SSD SATA de 2,5" · ${tbText(o.tb)}` : `SSD M.2 NVMe Gen${o.gen} · ${tbText(o.tb)}`),
      fan: () => `${o.S} mm · ${airText(o.cfm * 1.699)} · ${dec(o.mm)} mmH₂O · ${dec(o.db)} dB${o.rgb ? ' · RGB' : ''}`
    })[r]();
  // Prova cada opció dins del muntatge actual i en diu el resultat
  function fitTag(role, id) {
    const p = solve({ ...state, [role]: id, ...(role === 'case' ? { psuPos: 'auto', psuFan: 'auto' } : null) }),
      c = p.checks.find(c => c.roles.includes(role) && c.level !== 'ok' && !(c.level === 'info' && QUIET.has(c.id)) && countsNow(c, role));
    if (!c) return ['ok', 'Encaixa'];
    const mmv = /mm$/.test(c.value) ? c.value.replace('-', '−') : null;
    return [
      c.level,
      mmv ||
        {
          socket: 'Sòcol',
          ff: 'Format',
          psuFmt: 'Format',
          psuAcc: 'Cal accessori',
          psuAir: 'Aire calent',
          load: 'Potència',
          slots: 'Ranures',
          cables: 'Cables curts',
          cap: 'Just',
          btf: 'Sense obertures',
          rad: 'Radiador',
          fans: 'Ventiladors',
          ddr: 'DDR diferent',
          mount: 'Revisa el suport',
          hp: 'Amb adaptador',
          m2: 'Més lent',
          m2n: 'Falten ranures M.2',
          sataN: 'Falten ports SATA',
          bays: 'Falten llocs de disc',
          bays2: 'Falten llocs de disc',
          boot: 'Lent per al sistema',
          m2share: 'Mira el manual',
          pcie: 'Falten cables',
          eps: 'Falta un EPS',
          sataP: 'Falten cables',
          ramMax: 'Passa del màxim'
        }[c.id] ||
        (['hit', 'wall'].includes(c.id) ? 'Xoca' : 'Revisa-ho')
    ];
  }

  /* ---- cercador de peces ---- */
  const norm = t =>
    String(t)
      .toLowerCase()
      .replace(/×/g, 'x')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  const vol = x => x.L * x.W * x.H,
    eq = k => (x, v) => String(x[k]) === v,
    same = (...a) => Object.fromEntries(a.map(v => [v, v]));
  const FACET = {
    case: [
      ['Estil', { low: 'mATX baixa, com la CH260', itx: 'Mini-ITX', sff: 'Mini-ITX amb riser', tower: 'Torre' }, (x, v) => caseStyle(x) === v],
      ['Placa més gran', { ATX: 'ATX', mATX: 'mATX', ITX: 'Mini-ITX' }, eq('ff')],
      [
        'Font',
        { floor: 'Sota el carenat', rear: 'Cambra posterior', side: 'Al costat de la placa', front: 'Davant', roof: 'Al sostre' },
        (x, v) => PSU_POS[x.id].some(q => q.wall === v)
      ]
    ],
    mobo: [
      ['Sòcol', same(...SOCKETS), eq('socket')],
      ['Format', { ATX: 'ATX', mATX: 'mATX', ITX: 'Mini-ITX' }, eq('ff')],
      ['Memòria', { 5: 'DDR5', 4: 'DDR4' }, eq('ddr')]
    ],
    cpu: [['Sòcol', same(...SOCKETS), eq('socket')]],
    cooler: [
      [
        'Tipus',
        { tower: 'Aire, torre', low: 'Perfil baix', 240: 'Líquida 240', 280: 'Líquida 280', 360: 'Líquida 360' },
        (x, v) => (x.type === 'aio' ? String(x.size) === v : x.type === v)
      ]
    ],
    gpu: [
      ['Xip', Object.fromEntries(Object.keys(PERF).map((k, i) => ['c' + i, k])), (x, v) => x.short === Object.keys(PERF)[+v.slice(1)]],
      ['Memòria', { 8: '8 GB', 12: '12 GB', 16: '16 GB', 24: '24 GB', 32: '32 GB' }, eq('vram')]
    ],
    ram: [
      ['Tipus', { 5: 'DDR5', 4: 'DDR4' }, eq('ddr')],
      ['Capacitat', { 16: '16 GB', 32: '32 GB', 48: '48 GB', 64: '64 GB', 96: '96 GB', 128: '128 GB' }, eq('gb')]
    ],
    psu: [
      ['Format', same('ATX', 'SFX', 'SFX-L'), eq('fmt')],
      [
        'Potència',
        { 550: 'Fins a 650 W', 750: 'De 700 a 850 W', 1000: 'De 900 a 1100 W', 1200: '1200 W o més' },
        (x, v) => ({ 550: x.watt <= 650, 750: x.watt > 650 && x.watt <= 850, 1000: x.watt > 850 && x.watt <= 1100, 1200: x.watt > 1100 })[v]
      ]
    ],
    storage: [
      ['Tipus', { nvme: 'SSD M.2', sata: 'SSD de 2,5"', hdd: 'Disc dur' }, (x, v) => kindOf(x) === v],
      ['PCIe', { 5: 'Gen5', 4: 'Gen4', 3: 'Gen3' }, eq('gen')],
      ['Capacitat', { 1: 'Fins a 1 TB', 2: '2 TB', 4: '4 TB o més' }, (x, v) => (v === '1' ? x.tb <= 1.1 : v === '2' ? x.tb > 1.1 && x.tb < 3 : x.tb >= 3)]
    ],
    fan: [['Mida', { 120: '120 mm', 140: '140 mm' }, eq('S')], ['Llum', { 1: 'Amb RGB', 0: 'Sense llum' }, (x, v) => !!x.rgb === (v === '1')]]
  };
  const byPrice = r => ['Més barata', x => partPrice(r, x).eur || 1e6];
  const SORT = {
    case: { vol: ['Més petita', vol], gpu: ['Gràfica més llarga', x => -x.maxGpu], cool: ['Dissipador més alt', x => -x.maxCool] },
    mobo: { m2: ['Més ranures M.2', x => -(x.m2 || 0)] },
    cpu: { game: ['Millor en jocs', x => -x.game], work: ['Millor en feina', x => -x.work], w: ['Menys consum', x => x.ppt] },
    cooler: {
      cap: ['Més capacitat', x => -x.cap],
      h: ['Més baix', x => (x.type === 'aio' ? 999 : x.H)],
      db: ['Més silenciós', x => (x.est.includes('el soroll') ? 99 : x.db)]
    },
    gpu: { perf: ['Més potent', x => -x.perf * 1000 + x.L], L: ['Més curta', x => x.L], w: ['Menys consum', x => x.tgp], H: ['Més prima', x => x.H] },
    ram: { gb: ['Més capacitat', x => -x.gb], mts: ['Més ràpida', x => -(x.mts || 0)], H: ['Més baixa', x => x.H] },
    psu: { w: ['Més potència', x => -x.watt], L: ['Més curta', x => x.L], e: ['Més eficient', x => -PSU_EFF[x.eff]] },
    storage: { tb: ['Més capacitat', x => -x.tb], gen: ['Més ràpid', x => -x.gen] },
    fan: { db: ['Més silenciós', x => x.db], cfm: ['Més aire', x => -x.cfm] }
  };
  Object.keys(SORT).forEach(r => {
    SORT[r].eur = byPrice(r);
  });
  const FIL = {},
    fil = r => FIL[r] || (FIL[r] = { q: '', b: '', p: '', f: [], s: '', fit: true, n: 24 });
  // Última cerca de cada tipus, per dir què s'ha entès
  const LASTQ = {};
  const PRICE_F = { 50: 'Fins a 50 €', 100: 'Fins a 100 €', 200: 'Fins a 200 €', 400: 'Fins a 400 €', 800: 'Fins a 800 €', 1500: 'Fins a 1.500 €' };
  // «40-100» és un interval; un número sol, el màxim
  const inPrice = (p, e) => {
    if (!p) return true;
    const [a, b] = p.includes('-') ? p.split('-').map(Number) : [0.01, +p];
    return e >= a && e <= b;
  };
  function matches(r) {
    const F = fil(r),
      pool = CATALOG[r].filter(
        x => (!F.b || x.b === F.b) && FACET[r].every(([, , t], i) => !F.f[i] || t(x, F.f[i])) && inPrice(F.p, partPrice(r, x).eur)
      ),
      Q = parseQ(F.q, r),
      z = runQ(Q, r, pool);
    LASTQ[r] = [Q, z];
    let l = z.list;
    if (F.s) {
      const k = SORT[r][F.s][1];
      l = l
        .map(x => [k(x), x])
        .sort((a, b) => a[0] - b[0])
        .map(a => a[1]);
    } else if (!Q.words.length && !Q.sort) {
      const pr = x => (x.mine ? 0 : isOld(r, x) ? 4 : x.top ? 1 : partPrice(r, x).eur && partPrice(r, x).kind !== 'est' ? 2 : 3);
      l = l
        .map((x, i) => [pr(x), i, x])
        .sort((a, b) => a[0] - b[0] || a[1] - b[1])
        .map(a => a[2]);
    }
    return l;
  }
  const euro = (v, d = 2) => `${v.toLocaleString('ca-ES', { useGrouping: 'always', minimumFractionDigits: d, maximumFractionDigits: d })} €`;
  const partPrice = (r, x) => {
    const own = +state.prices[`${r}:${x.id}`],
      q = priceOfPart(r, x);
    const t = (tarOf(r, x) || {}).pvp;
    return own > 0 ? { ...q, eur: own, kind: 'own', where: '', note: '' } : t > 0 ? { ...q, eur: t, kind: 'tar', where: '', note: '' } : state.priceMode === 'pvp' && q.pvp ? { ...q, eur: q.pvp, kind: 'pvp' } : q;
  };
  const priceTag = (r, x) => {
    const q = partPrice(r, x);
    return q.eur ? `<br><b class="eurs">${q.kind === 'est' ? 'uns ' : q.kind === 'chip' ? 'des de ' : ''}${euro(q.eur, q.kind === 'est' ? 0 : 2)}</b>${stockTag(r, x)}` : '';
  };
  /* ---- peces pròpies ---- */
  const S = (o, d) => ({ o, d: String(d ?? Object.keys(o)[0]) }),
    N = (a, b, d, opt) => ({ a, b, d, opt });
  const FORM = {
    case: [
      ['ff', 'Placa més gran que hi entra', S({ ATX: 'ATX', mATX: 'mATX', ITX: 'Mini-ITX' })],
      ['kind', 'On va la font', S({ 1: 'Sota el carenat, al darrere', 2: 'Cambra posterior', 3: 'Sota el carenat, al davant', 4: 'Penjada al davant, al costat de la placa', 5: 'Al sostre' })],
      ['L', 'Fons (mm)', N(300, 660, 460)],
      ['W', 'Amplada (mm)', N(150, 360, 230)],
      ['H', 'Alçada (mm)', N(240, 660, 480)],
      ['maxGpu', 'Gràfica, màxim (mm)', N(200, 700, 400)],
      ['maxCool', 'Dissipador, màxim (mm)', N(50, 220, 165)],
      ['maxPsu', 'Font, màxim (mm)', N(130, 400, 200)],
      ['b35', 'Llocs per a discos de 3,5"', N(0, 12, 1, 1)],
      ['b25', 'Llocs només per a 2,5"', N(0, 12, 2, 1)],
      ['front', 'Frontal', S({ m: 'Reixa', w: 'Fusta', g: 'Vidre', p: 'Tancat' })],
      ['light', 'Color', S({ 0: 'Fosc', 1: 'Clar' })]
    ],
    mobo: [
      ['ff', 'Format', S({ ATX: 'ATX', mATX: 'mATX', ITX: 'Mini-ITX' })],
      ['socket', 'Sòcol', S(same(...SOCKETS))],
      ['ddr', 'Memòria', S({ 5: 'DDR5', 4: 'DDR4' }, 5)],
      ['slots', 'Ranures de memòria', S({ 2: '2', 4: '4' }, 4)],
      ['m2', 'Ranures M.2', N(1, 8, 3)],
      ['gen', 'M.2 més ràpida', S({ 5: 'Gen5', 4: 'Gen4', 3: 'Gen3' }, 5)],
      ['sata', 'Ports SATA', N(0, 12, 4, 1)]
    ],
    cpu: [
      ['socket', 'Sòcol', S(same(...SOCKETS))],
      ['cores', 'Nuclis', N(2, 64, 8)],
      ['ppt', 'Consum màxim (W)', N(35, 400, 120)],
      ['game', 'Jocs, de 0 a 100', N(1, 100, '', 1)],
      ['work', 'Feina, de 0 a 100', N(1, 100, '', 1)]
    ],
    cooler: [
      ['type', 'Tipus', S({ tower: 'Aire, torre', low: 'Aire, perfil baix', aio: 'Líquida' })],
      ['H', 'Alçada (mm)', N(25, 180, 155), 'air'],
      ['W', 'Amplada (mm)', N(60, 170, 125), 'air'],
      ['L', 'Fons amb ventiladors (mm)', N(50, 170, 78), 'air'],
      ['towers', 'Torres', S({ 1: 'Una', 2: 'Dues' }), 'tower'],
      ['size', 'Radiador', S({ 240: '240 mm', 280: '280 mm', 360: '360 mm' }), 'aio'],
      ['T', 'Radiador i ventiladors, gruix (mm)', N(40, 95, 52), 'aio'],
      ['db', 'Soroll (dB)', N(12, 50, 28, 1)],
      ['cap', 'Capacitat (W)', N(40, 500, '', 1)]
    ],
    gpu: [
      ['chip', 'Xip', S(Object.fromEntries([...Object.keys(PERF).map(k => [k, k]), ['', 'Un altre']]), 'RTX 5070 Ti')],
      ['L', 'Llargada (mm)', N(140, 420, 300)],
      ['W', 'Alçada sobre la placa (mm)', N(60, 180, 130)],
      ['H', 'Gruix (mm)', N(18, 100, 50)],
      ['tgp', 'Consum (W)', N(50, 700, 300)],
      ['vram', 'Memòria (GB)', N(2, 96, 16)],
      ['fans', 'Ventiladors', S({ 1: '1', 2: '2', 3: '3' }, 3)],
      ['plug', 'Connector', S({ h: '12V-2x6', 0: 'Cap', 1: '1 × 8 pins', 2: '2 × 8 pins', 3: '3 × 8 pins' }, 'h')]
    ],
    ram: [
      ['ddr', 'Tipus', S({ 5: 'DDR5', 4: 'DDR4' }, 5)],
      ['sticks', 'Mòduls', S({ 1: '1', 2: '2', 4: '4' }, 2)],
      ['gb', 'Capacitat total (GB)', N(8, 512, 32)],
      ['H', 'Alçada del mòdul (mm)', N(25, 75, 40)],
      ['mts', 'Velocitat (MT/s)', N(2133, 10000, 6000)]
    ],
    psu: [
      ['fmt', 'Format', S(same('ATX', 'SFX', 'SFX-L'))],
      ['watt', 'Potència (W)', N(300, 3000, 850)],
      ['L', 'Llargada (mm)', N(90, 250, 150)],
      ['eff', 'Eficiència', S({ g: 'Gold', b: 'Bronze', s: 'Silver', p: 'Platinum', t: 'Titanium' })],
      ['hp', 'Cable 12V-2x6', S({ 1: 'Sí', 0: 'No' }, 1)]
    ],
    storage: [
      ['k', 'Tipus', S({ nvme: 'SSD M.2', sata: 'SSD de 2,5"', hdd: 'Disc dur' })],
      ['gen', 'PCIe', S({ 5: 'Gen5', 4: 'Gen4', 3: 'Gen3' }, 4), 'nvme'],
      ['rpm', 'Voltes per minut', S({ 5400: '5400', 7200: '7200' }), 'hdd'],
      ['tb', 'Capacitat (TB)', N(0.2, 40, 2)]
    ],
    fan: [
      ['S', 'Mida', S({ 120: '120 mm', 140: '140 mm' })],
      ['th', 'Gruix (mm)', N(12, 40, 25)],
      ['cfm', 'Cabal (CFM)', N(20, 180, 60)],
      ['mm', 'Pressió (mmH₂O)', N(0.3, 15, 2.2)],
      ['db', 'Soroll (dB)', N(8, 50, 25)],
      ['rgb', 'Llum RGB', S({ 0: 'No', 1: 'Sí' })]
    ]
  };
  const shownFor = (f, d) => !f[3] || (f[3] === 'air' ? d.type !== 'aio' : f[3] === d.type || f[3] === (d.k || 'nvme'));
  const KEEP_TEXT = new Set(['ff', 'socket', 'type', 'chip', 'plug', 'fmt', 'eff', 'front', 'k']);
  // Valida una peça pròpia; torna { d } o { err, k }
  function readPart(role, raw) {
    const d = {
      name: String(raw.name || '')
        .trim()
        .slice(0, 60)
    };
    if (!d.name) return { err: 'Posa-li un nom.', k: 'name' };
    for (const f of FORM[role]) {
      const [k, label, t] = f;
      if (!shownFor(f, { ...raw, ...d })) continue;
      if (t.o) {
        const v = String(raw[k] ?? t.d);
        if (!Object.prototype.hasOwnProperty.call(t.o, v)) return { err: `Tria una opció a «${label}».`, k };
        d[k] = KEEP_TEXT.has(k) ? v : +v;
      } else {
        if (t.opt && (raw[k] === undefined || String(raw[k]).trim() === '')) continue;
        const v = parseFloat(String(raw[k]).replace(',', '.'));
        if (!(v >= t.a && v <= t.b)) return { err: `${label}: de ${dec(t.a)} a ${dec(t.b)}.`, k };
        d[k] = v;
      }
    }
    if (role === 'case') {
      if (d.maxGpu > d.L - 10) return { err: `Amb ${d.L} mm de fons, la gràfica no pot passar de ${d.L - 10} mm.`, k: 'maxGpu' };
      if (d.maxCool > d.W - (d.kind === 2 ? 106 : 30))
        return { err: `Amb ${d.W} mm d'amplada i la font en aquest lloc, el dissipador no pot passar de ${d.W - (d.kind === 2 ? 106 : 30)} mm.`, k: 'maxCool' };
      const need = { ATX: 305, mATX: 244, ITX: 170 }[d.ff] + (d.kind === 2 ? 50 : 137);
      if (d.H < need) return { err: `Amb aquesta placa i la font en aquest lloc, calen almenys ${need} mm d'alçada.`, k: 'H' };
    }
    return { d };
  }
  function cleanCustom(o) {
    if (!o || !Object.prototype.hasOwnProperty.call(FORM, o.role) || !o.d) return null;
    const r = readPart(o.role, o.d);
    return r.d ? { id: /^u-[a-z0-9-]{1,24}$/.test(o.id) ? o.id : 'u-' + Math.random().toString(36).slice(2, 10), role: o.role, d: r.d } : null;
  }
  function addForm() {
    const r = adding.role,
      v = adding.v;
    return `<div class="addf"><p class="note">Copia les mides de la fitxa del fabricant. La peça es queda en aquest navegador i dins dels projectes que desis.</p><label class="f">Nom<input type="text" id="c-name" maxlength="60" autocomplete="off" value="${esc(v.name || '')}"></label>
    <div class="fields" style="margin-top:12px">${FORM[r]
      .filter(f => shownFor(f, v))
      .map(
        ([k, l, t]) =>
          `<label class="f">${l}${t.opt ? ' (opcional)' : ''}${
            t.o
              ? `<select id="c-${k}">${Object.entries(t.o)
                  .map(([a, b]) => `<option value="${esc(a)}"${String(v[k]) === a ? ' selected' : ''}>${esc(b)}</option>`)
                  .join('')}</select>`
              : `<input type="number" id="c-${k}" inputmode="decimal" min="${t.a}" max="${t.b}" step="any" value="${esc(v[k] ?? '')}">`
          }</label>`
      )
      .join('')}</div>
    <p id="c-err" class="err" role="alert"${adding.err ? '' : ' hidden'}>${esc(adding.err || '')}</p><div class="row"><button type="button" class="btn pri" data-act="savepart">${adding.id ? 'Desa els canvis' : 'Afegeix-la'}</button><button type="button" class="btn" data-act="cancelpart">Cancel·la</button></div></div>`;
  }
  const readForm = () => {
    const v = { ...adding.v };
    ['name', ...FORM[adding.role].map(f => f[0])].forEach(k => {
      const e = $('c-' + k);
      if (e) v[k] = e.value;
    });
    return v;
  };

  /* ---- muntatges desats i comparació ---- */
  const perfOf = p => {
    const g = p.g.perf,
      cg = p.cpu.game,
      cw = p.cpu.work;
    return [
      ['Jocs a 1440p', Math.min(100, R(g * 0.72 + cg * 0.28))],
      ['Jocs a 4K', R(g * 0.94 + cg * 0.06)],
      ['Render i compilació', Math.min(100, R(cw * 0.72 + Math.min(100, p.r.gb * 0.55) * 0.1 + g * 0.18))]
    ];
  };
  const priceOf = (c, p) => {
    const B = budget(c, p);
    return { t: B.total, miss: B.missing };
  };
  function buildsBlock() {
    const L = state.builds,
      cur = JSON.stringify(config());
    const rows = L.map((b, i) => {
      const p = solve(b.c),
        on = JSON.stringify(b.c) === cur;
      return `<div class="bld"><div><b>${esc(b.n)}</b><small class="num">${esc(p.c.name)} · ${esc(p.g.short)} · <span class="tag ${p.crit ? 'crit' : p.warn ? 'warn' : 'ok'}">${p.crit ? `${p.crit} ${p.crit === 1 ? 'error' : 'errors'}` : p.warn ? `${p.warn} ${p.warn === 1 ? 'avís' : 'avisos'}` : 'Encaixa'}</span></small></div><div class="row"><button type="button" class="btn" data-act="bopen" data-v="${i}"${on ? ' disabled' : ''}>${on ? 'Obert' : 'Obre'}</button><button type="button" class="btn" data-act="bcmp" data-v="${i}" aria-pressed="${cmp === i}">Compara</button><button type="button" class="btn" data-act="bdel" data-v="${i}">Esborra</button></div></div>`;
    }).join('');
    return `<div id="builds"><h2>Muntatges desats${I('desats')}</h2>${rows || '<p class="note">Desa el muntatge per tornar-hi o per comparar-lo amb un altre.</p>'}<div class="save"><input type="text" id="b-name" maxlength="40" autocomplete="off" aria-label="Nom del muntatge" placeholder="${esc(`${P.g.short} en ${P.c.name.replace(P.c.b, '').trim()}`)}"><button type="button" class="btn" data-act="bsave">Desa'l</button></div>${cmp >= 0 && L[cmp] ? compareTable(L[cmp]) : ''}</div>`;
  }
  function compareTable(b) {
    const A = P,
      B = solve(b.c),
      ta = thermal(A, state.workload, state.ambient),
      tb = thermal(B, state.workload, state.ambient),
      pa = perfOf(A),
      pb = perfOf(B),
      qa = priceOf(state, A),
      qb = priceOf(b.c, B),
      eur = q => (q.t ? `${q.t.toLocaleString('ca-ES', { maximumFractionDigits: 0 })} €${q.miss ? ' *' : ''}` : '–');
    // dir: 1 = millor com més alt, -1 = millor com més baix, 0 = sense guanyador
    const rows = [
      ['Errors', A.crit, B.crit, -1],
      ['Avisos', A.warn, B.warn, -1],
      ...pa.map(([l, v], i) => [l, v, pb[i][1], 1]),
      ['Consum', ta.pw.total, tb.pw.total, -1, ' W'],
      ['Processador', ta.cpu, tb.cpu, -1, ' °C'],
      ['Gràfica', ta.gpu, tb.gpu, -1, ' °C'],
      ['Soroll', ta.noise, tb.noise, -1, ' dB'],
      ['Disc', Math.round(A.dr.tb * 100) / 100, Math.round(B.dr.tb * 100) / 100, 1, ' TB'],
      ['Volum', Math.round(A.m.volume * 10) / 10, Math.round(B.m.volume * 10) / 10, -1, ' L']
    ];
    const diff = PART_ROLES.filter(r => state[r] !== b.c[r]),
      dkT = l => (l || []).map(id => find('storage', id).name).join(', ') || 'cap disc',
      dkD = JSON.stringify(state.disks) !== JSON.stringify(b.c.disks || []);
    return `<div class="cmp"><h3 class="sub">Comparació${I('compara')}</h3><table><thead><tr><th></th><th>Ara</th><th>${esc(b.n)}</th></tr></thead><tbody class="num">${rows.map(([l, x, y, d, u = '']) => `<tr><th>${l}</th><td${x !== y && (x - y) * d > 0 ? ' class="win"' : ''}>${dec(x)}${u}</td><td${x !== y && (y - x) * d > 0 ? ' class="win"' : ''}>${dec(y)}${u}</td></tr>`).join('')}<tr><th>Preu</th><td>${eur(qa)}</td><td>${eur(qb)}</td></tr></tbody></table>
    ${diff.length || dkD ? `<h3 class="sub">Què canvia</h3>${diff.map(r => `<p class="chg"><small>${ROLES[r]}</small>${esc(find(r, state[r]).name)} <span aria-hidden="true">→</span> ${esc(find(r, b.c[r]).name)}</p>`).join('')}${dkD ? `<p class="chg"><small>Discos addicionals</small>${esc(dkT(state.disks))} <span aria-hidden="true">→</span> ${esc(dkT(b.c.disks))}</p>` : ''}` : '<p class="note" style="margin-top:8px">Les peces són les mateixes.</p>'}${(qa.miss && qa.t) || (qb.miss && qb.t) ? '<p class="note" style="margin-top:8px">* Hi falten preus. Els pots posar al pressupost.</p>' : ''}</div>`;
  }
  const CREDIT = () =>
    `El catàleg inclou ${DB.n.toLocaleString('ca-ES')} peces de <a href="${OPENDB[1]}" target="_blank" rel="noopener">BuildCores OpenDB</a> (versió ${DB.rev}), filtrades i adaptades, amb llicència <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>: aquestes dades no es poden fer servir amb finalitat comercial.`;

  /* ---- discos addicionals ---- */
  const DK = { kind: null, q: '', n: 8 };
  const DK_ADD = { nvme: 'SSD M.2', sata: 'SSD de 2,5"', hdd: 'Disc dur' };
  // Què passaria si s'afegís aquest disc
  function diskTry(id) {
    const p = solve({ ...state, disks: [...state.disks, id] }),
      d = p.drives.find(x => x.i === state.disks.length);
    return !d || !d.ok ? ['crit', d ? d.where : 'No hi cap'] : d.slow ? ['info', `Anirà a Gen${d.gen}`] : ['ok', d.kind === 'nvme' ? `Ranura ${d.slot}, Gen${d.gen}` : 'Hi cap'];
  }
  function diskOpts() {
    const el = $('dk-list');
    if (!el) return;
    const words = norm(DK.q).split(/\s+/).filter(Boolean),
      all = CATALOG.storage
        .filter(x => kindOf(x) === DK.kind && words.every(w => norm(`${x.name} ${spec('storage', x)}`).includes(w)))
        .map(x => [x, partPrice('storage', x)])
        .sort((a, b) => !!b[0].mine - !!a[0].mine || (b[1].kind === 'shop') - (a[1].kind === 'shop') || a[1].eur - b[1].eur);
    // Tots els discos del mateix tipus i generació encaixen igual: només cal provar-ne un de cada
    const memoT = {},
      tag = x => (memoT[`${kindOf(x)}${x.gen}`] ??= diskTry(x.id));
    el.innerHTML = `<p class="note num">${all.length ? `${all.length} models. Primer, els que tenen preu a botiga` : 'Cap resultat.'}</p>${all
      .slice(0, DK.n)
      .map(([x, q]) => {
        const [l, t] = tag(x);
        return `<button type="button" data-act="dkadd" data-v="${x.id}"><b>${esc(x.name)}</b><small class="num">${esc(spec('storage', x))}${q.eur ? `<br><b class="eurs">${q.kind === 'est' ? 'uns ' : ''}${euro(q.eur, q.kind === 'est' ? 0 : 2)}</b> · ${euro(q.eur / x.tb, 0)} per TB` : ''}</small><span class="tag num ${l}">${esc(t)}</span></button>`;
      })
      .join('')}${all.length > DK.n ? '<button type="button" class="more" data-act="dkmore">Mostra\'n més</button>' : ''}`;
  }
  function disksBlock() {
    const r = P.dr,
      cell = (t, o, i) => `<div${o.used >= o.n ? ' class="full"' : ''}><b class="num">${o.used} de ${o.n}</b><small>${t}${i ? I(i) : ''}</small></div>`;
    const rows = P.drives
      .map(
        d =>
          `<div class="dr"><div><b>${esc(d.x.name)}</b><small>${d.i < 0 ? 'Principal · ' : ''}${esc(d.where)}${d.slow ? '. Més lenta que el disc' : ''}</small>${d.ok ? '' : '<span class="tag crit">No hi cap</span>'}</div><div class="db">${d.i < 0 ? '<button type="button" class="btn" data-act="swap" data-v="storage">Canvia</button>' : `<button type="button" class="btn" data-act="dkdel" data-v="${d.i}" aria-label="Treu ${esc(d.x.name)}">Treu</button>`}</div></div>`
      )
      .join('');
    return `<div id="disk-place"><h2>SSD i discos durs${I('discos')}</h2>
    <div class="slots">${cell('Ranures M.2', r.m2, 'ranuresM2')}${cell('Ports SATA', r.sata, 'sata')}${cell('Llocs de 3,5"', r.big, 'badies')}${cell('Llocs de 2,5"', r.small)}</div>
    ${rows}<p class="note num" style="margin:8px 0 0">En total, ${tbText(r.tb)}.${P.bays.note ? ` ${esc(P.bays.note)}` : ''}${P.bays.trays && P.trays < 2 ? ` Cada safata de sota el carenat dona un lloc de 3,5": ara n'hi ha ${P.trays}.` : ''}</p>
    ${P.bays.trays && r.big.used >= r.big.n && P.trays < 2 ? `<div class="row"><button type="button" class="btn" data-act="trays" data-v="${P.trays + 1}">Posa una safata més</button></div>` : ''}
    <h3 class="sub">Afegeix-ne un altre</h3><div class="scr">${Object.entries(DK_ADD)
      .map(([k, t]) => `<button type="button" class="btn" data-act="dkkind" data-v="${k}" aria-pressed="${DK.kind === k}">${t}</button>`)
      .join('')}</div>
    ${DK.kind ? `<div class="find" style="margin-top:10px"><input type="search" id="dk-q" data-dq="1" placeholder="Cerca: 2 tb, ironwolf, samsung…" aria-label="Cerca un disc" autocomplete="off" value="${esc(DK.q)}"></div><div class="opts" id="dk-list"></div>` : ''}
    ${P.mb.est.length || P.c.est.includes('els llocs de disc') ? `<p class="note" style="margin-top:8px">Deduït per regla, confirma-ho al manual: ${[...P.mb.est, ...P.c.est.filter(x => x === 'els llocs de disc')].join(', ')}.</p>` : ''}</div>`;
  }
  // Alçat esquemàtic d'una posició de la font, dibuixat amb els volums reals
  function psuMini(o) {
    const p = o.p,
      c = p.c,
      r = (b, cls) =>
        `<rect class="${cls}" x="${b.x0.toFixed(0)}" y="${(c.H - b.y1).toFixed(0)}" width="${(b.x1 - b.x0).toFixed(0)}" height="${(b.y1 - b.y0).toFixed(0)}" rx="3"/>`;
    const u = p.unit,
      cx = (u.x0 + u.x1) / 2,
      cy = c.H - (u.y0 + u.y1) / 2,
      f = u.face,
      k = 30;
    const arrow = f[2]
      ? `<circle class="a" cx="${cx}" cy="${cy}" r="21"/>${f[2] > 0 ? `<circle class="d" cx="${cx}" cy="${cy}" r="6"/>` : `<path class="a" d="M${cx - 14} ${cy - 14}l28 28M${cx + 14} ${cy - 14}l-28 28"/>`}`
      : (() => {
          const dx = f[0],
            dy = -f[1],
            x0 = cx + dx * k,
            y0 = cy + dy * k,
            x1 = cx - dx * k * 0.7,
            y1 = cy - dy * k * 0.7;
          return `<path class="a" d="M${x0} ${y0}L${x1} ${y1}M${x1 + dx * 17 - dy * 14} ${y1 + dy * 17 - dx * 14}L${x1} ${y1}L${x1 + dx * 17 + dy * 14} ${y1 + dy * 17 + dx * 14}"/>`;
        })();
    return `<svg viewBox="-4 -4 ${c.L + 8} ${c.H + 8}" aria-hidden="true"><rect class="c" x="0" y="0" width="${c.L}" height="${c.H - c.feet}" rx="8"/>${c.shroud ? `<path class="l" d="M4 ${c.H - p.floorY}H${p.xGmax}"/>` : ''}${c.roof ? `<path class="l" d="M4 ${c.H - p.yT + c.roof}H${p.xGmax}"/>` : ''}${r(p.board, 'b')}${p.rad ? r(p.rad, 'r') : ''}${p.trayBoxes.map(t => r(t, 't')).join('')}${p.g.none ? '' : r(p.card, 'g')}${r(u, 'p')}${arrow}</svg>`;
  }
  function psuBlock() {
    const list = psuOptions(state),
      ps = P.ps,
      c = P.c,
      dirs = Object.fromEntries(['out', 'in'].map(d => [d, fanText(P.pos, d)])),
      seg = (act, cur, o) =>
        `<div class="scr">${o.map(([v, t]) => `<button type="button" class="btn" data-act="${act}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${esc(t)}</button>`).join('')}</div>`;
    const shown = list.filter(o => o.usable),
      hidden = list.length - shown.length,
      rows = shown.length ? shown : list;
    const tag = o =>
      !o.usable
        ? ['no', `No per a ${ps.fmt}`]
        : !o.bad
          ? ['ok', 'Hi cap']
          : [
              o.bad.level,
              {
                gpuLen: 'Gràfica llarga',
                rad: 'Sense radiador',
                psuLen: 'Font llarga',
                psuCable: 'Cables justos',
                psuFmt: 'Amb adaptador',
                psuAcc: 'Cal accessori',
                psuAir: 'Aire calent',
                hit: 'Xoca',
                cables: 'Cables curts',
                fans: 'Un ventilador menys',
                load: 'Poca potència'
              }[o.bad.id] || 'Revisa'
            ];
    return `<div id="psu-place"><h2>Col·locació de la font${I('psuPlace')}</h2><p class="note" style="margin-bottom:12px">${rows.length > 1 ? `${esc(c.name)} admet ${rows.length} posicions per a una font ${ps.fmt}.${P.psuAuto ? " N'he triat la que encaixa millor." : ''}` : c.ext || c.mine ? `Lloc més probable de la font a ${esc(c.name)}, calculat a partir de les mides.` : `${esc(c.name)} només té aquesta posició${hidden ? ` per a una font ${ps.fmt}` : ''}.`}</p>
    <div class="poses">${rows
      .map(o => {
        const [l, t] = tag(o);
        return `<button type="button" data-act="pos" data-v="${o.pos.id}" aria-pressed="${o.pos.id === P.pos.id}">${psuMini(o)}<b>${esc(o.pos.n)}</b><small class="num">Gràfica fins a ${o.p.gpuMax} mm<br>Font fins a ${o.p.psuMax || '–'} mm</small><span class="tag ${l}">${t}</span></button>`;
      })
      .join('')}</div>
    <p style="margin-top:12px">${esc(P.pos.tip)}</p>
    ${rows.length > 1 && !P.psuAuto ? '<div class="row"><button type="button" class="btn" data-act="pos" data-v="auto">Tria-la automàticament</button></div>' : ''}
    <h3 class="sub">Ventilador de la font${I('psuFan')}</h3>${
      P.pos.fan.length > 1
        ? seg(
            'psufan',
            P.psuDir,
            P.pos.fan.map(f => [f, dirs[f]])
          )
        : `<p class="note">${dirs[P.pos.fan[0]]}. En aquesta caixa no es pot girar.</p>`
    }
    ${
      c.trays
        ? `<h3 class="sub">Safates de disc de 3,5" al costat de la font${I('trays')}</h3>${seg('trays', P.trays, [
            [0, 'Cap'],
            [1, 'Una'],
            [2, 'Dues']
          ])}<p class="note" style="margin-top:8px">Amb ${P.trays === 2 ? 'dues safates' : P.trays ? 'una safata' : 'cap safata'}, la font pot fer fins a ${P.psuMax} mm. La teva en fa ${ps.L}.</p>`
        : ''
    }
    <div class="row"><button type="button" class="btn" data-act="seepsu">Mostra-la en 3D</button></div>${modsBlock('psu')}
    ${c.psuRef ? `<p class="note" style="margin-top:12px">Dades: <a href="${esc(c.psuRef[1])}" target="_blank" rel="noopener">${esc(c.psuRef[0])}</a>${c.ext ? '. Les mides dels marges són aproximades' : ''}</p>` : ''}</div>`;
  }
  // Ventilació: una targeta per a cada ancoratge que la caixa té de veritat
  function ventBlock() {
    const c = P.c,
      bl = blockedPos(P),
      t = temps(),
      seg = (act, cur, o) =>
        `<div class="scr">${o.map(([v, n]) => `<button type="button" class="btn" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${esc(n)}</button>`).join('')}</div>`;
    const setups = Object.entries(FAN_SETUPS).filter(([k]) => (k !== 'inc' || c.inc) && (k !== 'custom' || state.fanSetup === 'custom'));
    const cards = Object.keys(c.vent)
      .map(k => {
        const m = c.vent[k],
          sizes = Object.keys(m).map(Number),
          cur = P.plan[k],
          S = cur ? cur[1] : sizes.includes(120) ? 120 : sizes[0],
          n = P.fans.filter(f => f.part === k).length,
          dir = cur ? cur[2] : DEF_DIR[k],
          fit = ventFit(P, k, S),
          q = t.byPos.find(x => x.k === k && !x.rad),
          max = `Fins a ${sizes.map(z => `${m[z]} de ${z} mm`).join(' o ')}`;
        if (bl === k) return `<div class="vc"><b>${POS_NAME[k]}</b><p class="note">Hi va el radiador, amb els seus ventiladors.</p></div>`;
        const lack =
            fit < m[S] ? `<p class="note">${fit ? `Amb les peces actuals n'hi caben ${fit} de ${S} mm.` : `Amb les peces actuals no n'hi cap cap de ${S} mm.`}</p>` : '',
          models = [...new Set(P.fans.filter(f => f.part === k).map(f => f.m.name))];
        return `<div class="vc"><div class="vh"><b>${POS_NAME[k]}</b><span class="num">${n && q ? `${dir === 'in' ? 'entren' : 'surten'} ${airText(q.q)}` : ''}</span></div><p class="note">${max}${models.length ? `. ${esc(models.join(' i '))}` : ''}</p>${k === 'left' && c.leftNote ? `<p class="note">${c.leftNote}</p>` : ''}${lack}
      <div class="vr"><div class="stp"><button type="button" data-act="vn" data-k="${k}" data-v="-1" aria-label="Un menys, ${POS_NAME[k]}"${n ? '' : ' disabled'}>−</button><output class="num">${n}</output><button type="button" data-act="vn" data-k="${k}" data-v="1" aria-label="Un més, ${POS_NAME[k]}"${n < fit ? '' : ' disabled'}>+</button></div>
      ${sizes.length > 1 ? `<div class="mini">${sizes.map(z => `<button type="button" data-act="vs" data-k="${k}" data-v="${z}" aria-pressed="${z === S}">${z}</button>`).join('')}</div>` : ''}
      <div class="mini">${[
        ['in', 'Entra'],
        ['out', 'Surt']
      ]
        .map(([v, l]) => `<button type="button" data-act="vd" data-k="${k}" data-v="${v}" aria-pressed="${dir === v}"${n ? '' : ' disabled'}>${l}</button>`)
        .join('')}</div></div></div>`;
      })
      .join('');
    return `<div id="vent-place"><h2>Ventilació i extracció${I('vent')}</h2>${seg('fset', state.fanSetup, setups)}
    <p style="margin:10px 0 12px" class="num">${P.fans.length + (P.rad ? (P.co.size === 360 ? 3 : 2) : 0)} ventiladors · entren ${airText(t.inn)} · ${t.pa > 0.5 ? 'pressió positiva' : t.pa < -0.5 ? 'pressió negativa' : 'pressió equilibrada'} · ${t.noise} dB${I('pressio')}</p>
    ${cards}<div class="row"><button type="button" class="btn pri" data-act="best">Busca la millor combinació</button><button type="button" class="btn" data-act="seefan">Mostra'ls en 3D</button>${I('millor')}</div>
    <h3 class="sub">Models${I('models')}</h3><div class="grp">${row('fanpick', '120', 'fan', 'De 120 mm', esc(byId('fan', state.fan).name), '')}${row('fanpick', '140', 'fan', 'De 140 mm', esc(byId('fan', state.fan14).name), '')}</div>
    <h3 class="sub">Velocitat${I('velocitat')}</h3>${seg('fmode', state.fanMode, Object.entries(FAN_MODES))}
    ${
      c.inc
        ? `<label class="fit" for="chk-stock" style="margin-top:8px"><span>Aprofita els ventiladors de sèrie${I('serie')}</span><input type="checkbox" class="chk" id="chk-stock" data-stock="1"${state.stock ? ' checked' : ''}></label><p class="note">${esc(c.name)} porta ${Object.entries(
            c.inc
          )
            .map(([k, v]) => `${v[0]} de ${v[1]} mm (${POS_NAME[k].toLowerCase()})`)
            .join(' i ')}.</p>`
        : ''
    }
    ${modsBlock('vent')}${c.ext ? '<p class="note" style="margin-top:8px">Els ancoratges d\'aquesta caixa s\'han calculat a partir de les mides. Confirma\'ls al manual.</p>' : ''}</div>`;
  }
  const opts = (o, v, dis) =>
    Object.entries(o)
      .map(([k, t]) => `<option value="${k}"${k === String(v) ? ' selected' : ''}${dis && dis(k) ? ' disabled' : ''}>${esc(t.label || t)}</option>`)
      .join('');
  const sel = (id, k, label, o, i) => `<label class="f" for="${id}"><span>${label}${i ? I(i) : ''}</span><select id="${id}" data-view="${k}">${opts(o, state[k])}</select></label>`;
  const slide = (id, k, label, a, b, step, fmt, dis, i) =>
    `<label class="sl" for="${id}"><span><span>${label}${i ? I(i) : ''}</span><b class="num" id="${id}-v">${fmt(state[k])}</b></span><input type="range" id="${id}" data-slide="${k}" min="${a}" max="${b}" step="${step}" value="${state[k]}"${dis ? ' disabled' : ''}></label>`;
  const FMT = { explode: v => `${R(v)} %`, clipPos: v => `${R(v)} %`, ambient: v => `${R(v)} °C`, energyHours: v => `${R(v)} h` };

  function renderView() {
    const t = (id, k, l, i) =>
        `<label for="${id}"><span>${l}${i ? I(i) : ''}</span><input type="checkbox" id="${id}" data-tog="${k}"${state[k] ? ' checked' : ''}></label>`,
      seg = (act, cur, o) =>
        `<div class="scr">${Object.entries(o)
          .map(([v, n]) => `<button type="button" class="btn" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${n}</button>`)
          .join('')}</div>`;
    $('tab-view').innerHTML = `
    <div><h2>Punt de vista${I('navega')}</h2><div class="wrapb">${Object.entries({ iso: '3D', side: 'Costat', front: 'Davant', top: 'Dalt', right: 'Dreta', back: 'Darrere' }).map(([k, l]) => docBtn('cam', l, k)).join('')}</div><h3 class="sub">Eines</h3><div class="wrapb">${docBtn('fit', 'Vista sencera')}${docBtn('turn', 'Gira sola')}${docBtn('measure', 'Mesura')}${docBtn('pan', 'Desplaça')}${docBtn('guide', 'Com es munta', '0')}</div>
      <div class="fields" style="margin-top:12px">${sel('sel-lens', 'lens', 'Perspectiva', LENSES, 'lent')}${sel('sel-ground', 'ground', 'On està posat', GROUNDS, 'terra')}</div></div>
    <div>${slide('rng-explode', 'explode', 'Separa les peces', 0, 100, 1, FMT.explode, false, 'separa')}
      <div class="fields" style="margin-top:12px;align-items:end">${sel('sel-clip', 'clipAxis', 'Tall de secció', { none: 'Sense tall', z: 'Des del vidre', x: 'Des del davant', y: 'Des de dalt' }, 'tall')}${slide('rng-clip', 'clipPos', 'Profunditat', 0, 100, 1, FMT.clipPos, state.clipAxis === 'none')}</div></div>
    <div><h2>Capes${I('capes')}</h2><div class="tg">${t('chk-case', 'showCase', 'Caixa')}${t('chk-glass', 'showGlass', 'Vidre')}${t('chk-front', 'showFront', 'Frontal')}${t('chk-top', 'showTop', 'Sostre')}${t('chk-right', 'showRight', 'Panell dret')}${P.c.shroud ? t('chk-shroud', 'showShroud', 'Carenat de la font') : ''}${t('chk-cables', 'showCables', 'Cables')}${t('chk-sag', 'showAntiSag', 'Suport de gràfica')}</div></div>
    <div><h2>Simulació</h2><div class="tg">${t('chk-thermal', 'thermalMode', 'Mapa tèrmic', 'calorMapa')}${t('chk-flow', 'showFlow', "Flux d'aire", 'flux')}${t('chk-aabb', 'showAABB', 'Volums', 'volums')}${t('chk-xray', 'xray', 'Raigs X')}${t('chk-dims', 'showDims', 'Cotes', 'cotes')}${t('chk-spin', 'spin', 'Ventiladors girant')}${t('chk-shadows', 'enableShadows', 'Ombres')}</div></div>
    <div><h2>Aspecte</h2><div class="fields">${sel('sel-theme', 'theme', 'Tema', { auto: 'Automàtic', studio: 'Estudi clar', dark: 'Estudi fosc', blueprint: 'Plànol tècnic' }, 'tema')}${sel('sel-case-finish', 'caseFinish', 'Acabat de la caixa', CASE_FINISHES, 'acabat')}
      ${sel('sel-cable-color', 'cablePalette', 'Funda dels cables', CABLE_PALETTES)}${sel('sel-argb', 'argbMode', 'Llum ARGB', ARGB_PRESETS, 'argb')}${sel('sel-quality', 'quality', 'Qualitat del 3D', QUALITIES, 'qualitat')}${sel('sel-scale-ref', 'scaleRef', 'Compara la mida', SCALE_REFS, 'escala')}</div><p class="note" id="scale-ref-info" style="margin-top:8px">${refInfo()}</p></div>
    <div><h2>Preferències</h2><h3 class="sub" style="margin-top:0">Mida del text</h3>${seg('ptxt', state.txt, { m: 'Normal', l: 'Gran' })}<h3 class="sub">Cabal d'aire</h3>${seg('pair', state.air, { m3: 'm³/h', cfm: 'CFM' })}<div class="tg one" style="margin-top:8px"><label for="chk-help">Mostra els botons d'ajuda (i)<input type="checkbox" id="chk-help" data-help="1"${state.help ? ' checked' : ''}></label></div><div class="row"><button type="button" class="btn" id="btn-reset-all" data-act="reset">Restableix el muntatge i la vista</button></div></div>`;
    fold('view');
  }
  function refInfo() {
    const r = SCALE_REFS[state.scaleRef],
      c = P.c;
    if (state.scaleRef === 'desk_27') return `Monitor de 613 × 366 mm, 485 mm amb el peu. El PC fa ${R((c.H / 485) * 100)} % d'aquesta alçada.`;
    if (state.scaleRef === 'desk_kb') return 'Teclat del 65 % (315 mm) i llauna de 330 ml (115 mm).';
    if (!r.L) return 'Tria una referència per veure com de gran és el PC.';
    const v = (r.L * r.W * r.H) / 1e6,
      d = P.m.volume - v,
      s = n => `${n >= 0 ? '+' : '−'}${Math.abs(R(n))}`;
    return `La teva caixa fa ${P.m.volume.toFixed(1).replace('.', ',')} L, ${s((d / v) * 100)} % respecte del contorn. Diferència: fons ${s(c.L - r.L)}, amplada ${s(c.W - r.W)}, alçada ${s(c.H - r.H)} mm.`;
  }

  const caseRow = ({ c, p: q }) =>
    `<button type="button" class="chkrow" data-act="case" data-v="${c.id}"${c.id === P.c.id ? ' aria-current="true"' : ''}><b>${esc(c.name)}${c.id === P.c.id ? ' (la teva)' : ''}</b><span class="tag num ${q.crit ? 'crit' : q.warn ? 'warn' : 'ok'}">${q.crit ? `${q.crit} ${q.crit === 1 ? 'error' : 'errors'}` : q.warn ? `${q.warn} ${q.warn === 1 ? 'avís' : 'avisos'}` : 'Encaixa'}</span><small>${dec(q.m.volume.toFixed(1))} L · font: ${esc(q.pos.n)}${q.crit || q.warn ? ` · ${esc(q.checks[0].title.toLowerCase())}` : ''}</small></button>`;
  // Resultats cars de calcular: es guarden mentre no canviï el muntatge
  let memo = { k: '' };
  const cached = (n, f) => {
    const k = JSON.stringify([config(), state.custom.length, state.prices, state.priceMode, state.bought, state.space, state.need, state.stp.on]);
    if (memo.k !== k) memo = { k };
    return memo[n] || (memo[n] = f());
  };
  // La peça més potent que entra sense tocar res més
  function upgrades() {
    const try1 = (r, key, ok) => {
      for (const x of CATALOG[r].filter(x => !isOld(r, x) && key(x) > key(P.q[r]) && ok(x)).sort((a, b) => key(b) - key(a) || a.L - b.L)) {
        const p = solve({ ...state, [r]: x.id });
        if (p.crit <= P.crit && p.warn <= P.warn) return { r, x, from: key(P.q[r]), to: key(x) };
      }
      return { r, x: null };
    };
    return [
      try1(
        'gpu',
        x => x.perf,
        () => true
      ),
      try1(
        'cpu',
        x => x.game,
        x => x.socket === P.mb.socket
      ),
      try1(
        'cooler',
        x => x.cap,
        () => true
      )
    ];
  }
  function renderAudit() {
    const p = P,
      lvl = p.crit ? 'crit' : p.warn ? 'warn' : 'ok',
      bad = p.checks.filter(c => ['crit', 'warn'].includes(c.level)),
      info = p.checks.filter(c => c.level === 'info'),
      good = p.checks.filter(c => c.level === 'ok');
    const row = c =>
      `<div class="ckw"><button type="button" class="chkrow" data-act="focus" data-v="${c.roles[0] || ''}"><b>${esc(c.title)}</b><span class="tag num ${c.level}">${esc(c.value.replace('-', '−'))}</span><small>${esc(c.detail)}</small></button>${INFO['ck-' + c.id] ? I('ck-' + c.id) : ''}</div>`;
    const mg = marginList(p);
    const reach = CABLE_REACH[p.ps.fmt],
      cab = [
        ['24 pins', 'atx'],
        ['EPS del processador', 'eps'],
        ...(p.len.gpu ? [['Gràfica', 'gpu']] : [])
      ],
      names = { top: 'Sostre', front: 'Davant', side: 'Lateral' };
    $('tab-audit').innerHTML = `
    <div class="hero ${lvl}"><h2>${p.crit ? `No es pot muntar: ${p.crit} ${p.crit === 1 ? 'error' : 'errors'}` : p.warn ? `Es pot muntar, amb ${p.warn} ${p.warn === 1 ? 'avís' : 'avisos'}` : info.some(c => c.id === 'est') ? 'Encaixa, amb dades per confirmar' : 'Es pot muntar sense canvis'}</h2><p>${p.crit ? "Toca un error per veure'l en 3D, o deixa que el programa busqui el mínim de canvis." : `Puntuació ${p.score} de 100. ${p.checks.length} comprovacions fetes.`}${I('verdicte')}</p>
      <div class="row">${p.crit || p.warn ? '<button type="button" class="btn pri" id="btn-audit-autofix" data-act="fix">Resol automàticament</button>' : ''}<button type="button" class="btn" data-act="save" data-v="txt">Desa en text</button>${p.crit || p.warn ? I('resol') : ''}</div></div>
    ${bad.length ? `<div><h2>Per resoldre</h2>${bad.map(row).join('')}</div>` : ''}
    ${info.length ? `<div><h2>Convé saber-ho</h2>${info.map(row).join('')}</div>` : ''}
    <div id="audit-clearances"><h2>Marges${I('marges')}</h2>${mg
      .map(([r, l, v, w, c, max]) => {
        const k = v < c ? 'crit' : v < w ? 'warn' : '';
        return `<button type="button" class="mg" data-act="focus" data-v="${r}"><span>${l}</span><span class="num">${v < 0 ? '−' : ''}${Math.abs(v)} mm</span><span class="track"><i class="${k}" style="width:${k === 'crit' ? 100 : clamp((v / max) * 100, 4, 100)}%"></i></span></button>`;
      })
      .join('')}</div>
    <div id="audit-cables-box"><h2>Cables, contra l'abast d'una font ${p.ps.fmt}${I('abast')}</h2>${cab.map(([l, k]) => `<div class="mg"><span>${l}</span><span class="num">${p.len[k]} de ${reach[k]} mm</span><span class="track"><i class="${p.len[k] > reach[k] ? 'warn' : 'ac'}" style="width:${clamp((p.len[k] / reach[k]) * 100, 4, 100)}%"></i></span></div>`).join('')}</div>
    <div><h2>Hi cabria un radiador més gran?${I('radTest')}</h2><div class="scr" style="margin-bottom:10px">${[240, 280, 360].map(n => `<button type="button" class="btn" data-act="rad" data-v="${n}" aria-pressed="${n === testRad}">${n} mm</button>`).join('')}</div><div class="rad">${testRadiator(
      p,
      testRad
    )
      .map(t => `<div><span>${names[t.pos]}</span><span class="tag ${t.level}">${esc(t.text)}</span></div>`)
      .join('')}</div><p class="note" style="margin-top:8px">Amb un gruix habitual de 52 mm, ventiladors inclosos.</p></div>
    <div><h2>El mateix equip en altres caixes${I('altres')}</h2>${rankCases(state).map(caseRow).join('')}</div>
    <div><h2>Les més petites on també encaixa</h2>${
      cached('small', () => smallCases(state, 8))
        .map(caseRow)
        .join('') || '<p class="note">Cap caixa de la base ampliada no l\'accepta sense errors.</p>'
    }<p class="note" style="margin-top:8px">De la base ampliada, amb la distribució interior deduïda de les mides.</p></div>
    <details class="hq okl"><summary>${good.length} comprovacions correctes</summary>${good.map(row).join('')}</details>`;
  }

  const heatRows = t => {
    const b = t.bal,
      tot = b.cpu + b.gpu + b.rest;
    return [
      ['Calor generada', `${R(tot)} W`],
      ['Processador', `${R(b.cpu)} W`, b.cpu / tot],
      ['Gràfica', `${R(b.gpu)} W`, b.gpu / tot],
      ['Placa, memòria, SSD i ventiladors', `${R(b.rest)} W`, b.rest / tot],
      ['Calor evacuada', `${R(b.air + b.rad + b.wall)} W`],
      ["Surt amb l'aire de la caixa", `${R(b.air)} W`, b.air / tot],
      ...(b.rad > 1 ? [['Surt directament pel radiador', `${R(b.rad)} W`, b.rad / tot]] : []),
      ['Es perd a través dels panells', `${R(b.wall)} W`, b.wall / tot],
      ['Pèrdues de la font, a part', `${R(b.psu)} W`, b.psu / tot]
    ];
  };
  // Evolució des de l'arrencada fins que tot s'estabilitza
  function heatChart(t) {
    const W = 360,
      H = 170,
      L = 30,
      B = 24,
      s = t.series,
      end = s[s.length - 1][0],
      top = Math.max(90, ...s.map(q => Math.max(q[1], q[2]))) + 4,
      x = v => L + (v / end) * (W - L - 6),
      y = v => H - B - ((v - 15) / (top - 15)) * (H - B - 8),
      at = i => {
        const f = s[s.length - 1][i],
          a = s[0][i],
          k = s.find(q => q[i] - a >= 0.95 * (f - a));
        return k ? Math.max(1, R(k[0])) : R(end);
      };
    const ln = (i, c) =>
      `<path d="M${s.map(q => `${x(q[0]).toFixed(1)} ${y(q[i]).toFixed(1)}`).join('L')}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/>`;
    return `<figure class="hc"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Temperatures durant els primers ${R(end)} minuts">${[20, 40, 60, 80].map(v => `<path d="M${L} ${y(v)}H${W - 6}" stroke="var(--line)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${[0, 10, 20, 30].map(v => `<text x="${x(v)}" y="${H - 6}" text-anchor="${v === 30 ? 'end' : 'middle'}">${v}${v === 30 ? ' min' : ''}</text>`).join('')}${ln(1, 'var(--h1)')}${ln(2, 'var(--h2)')}${ln(3, 'var(--h3)')}</svg><figcaption><span style="--c:var(--h1)">Processador</span><span style="--c:var(--h2)">Gràfica</span><span style="--c:var(--h3)">Aire interior</span></figcaption><p class="note">La gràfica s'estabilitza en uns ${at(2)} min i l'aire interior en uns ${at(3)}.</p></figure>`;
  }

  /* ---- pressupost ---- */
  const KIND = {
    shop: q => `${q.where}${q.note ? `, ${q.note}` : ''}`,
    chip: q => `${q.where}: ${q.note}`,
    est: q => `Estimació nostra${q.note ? `: ${q.note}` : ' segons peces semblants'}`,
    pvp: () => 'PVP oficial',
    own: () => 'Preu posat per tu',
    tar: () => (OWN.name ? `Preu de ${OWN.name}` : 'De la teva llista'),
    none: () => "No s'ha trobat nova a cap botiga"
  };
  function budget(c, p) {
    const row = (r, x, q, stock) => {
      const z = stock ? { kind: 'stock' } : partPrice(r, x);
      return {
        r,
        have: !stock && !!state.bought[`${r}:${x.id}`],
        role: ROLES[r],
        name: x.name,
        q,
        unit: stock ? 0 : z.eur,
        kind: z.kind,
        stock,
        src: stock ? 'Ve amb la caixa' : KIND[z.kind](z),
        pvp: z.pvpText && z.kind !== 'pvp' ? z.pvpText : '',
        over: z.pvp && z.kind !== 'pvp' && z.eur > z.pvp * 1.5 ? z.eur / z.pvp : 0,
        id: `${r}:${x.id}`,
        x
      };
    };
    const rows = PART_ROLES.filter(r => r !== 'fan' && !(c.off || []).includes(r) && !(r === 'gpu' && find('gpu', c.gpu).none)).map(r => row(r, find(r, c[r]), 1)),
      g = new Map();
    // Discos addicionals: els repetits se sumen a la mateixa línia
    p.disks.forEach(({ x }) => {
      const same = rows.find(q => q.id === `storage:${x.id}`);
      same ? same.q++ : rows.push({ ...row('storage', x, 1), role: DRIVE_KIND[kindOf(x)] });
    });
    p.fans.forEach(f => {
      const k = f.m.id;
      g.has(k) ? g.get(k).q++ : g.set(k, { m: f.m, q: 1 });
    });
    g.forEach(({ m, q }) => rows.push(row('fan', m, q, m.stock)));
    if (p.pos.acc)
      rows.push({
        r: 'psu',
        role: 'Accessori',
        name: p.pos.acc,
        have: !!state.bought['acc:psu'],
        q: 1,
        unit: +state.prices['acc:psu'] || 25,
        kind: 'est',
        src: 'Estimació nostra',
        id: 'acc:psu',
        pvp: ''
      });
    state.extras.forEach((e, i) =>
      rows.push({
        r: 'extra',
        role: 'Altres',
        name: e.n || 'Despesa',
        q: 1,
        unit: e.v,
        kind: 'own',
        src: 'Afegit per tu',
        id: `extra:${i}`,
        pvp: '',
        have: !!state.bought[`extra:${i}`]
      })
    );
    const pay = rows.filter(r => !r.stock),
      left = pay.filter(r => !r.have).reduce((a, r) => a + r.unit * r.q, 0),
      total = pay.reduce((a, r) => a + r.unit * r.q, 0),
      missing = pay.filter(r => !r.unit).length,
      estN = pay.filter(r => r.kind === 'est').length,
      chipN = pay.filter(r => r.kind === 'chip').length,
      sure = pay.filter(r => ['shop', 'own', 'tar'].includes(r.kind)).length;
    return {
      rows,
      total,
      left,
      extras: state.extras.length,
      missing,
      text: `${sure} de ${pay.length} preus són del model exacte o d'una variant seva${chipN ? `, ${chipN} és el de la gràfica més barata amb el mateix xip` : ''}${estN ? ` i ${estN} ${estN === 1 ? 'és una estimació nostra' : 'són estimacions nostres'}` : ''}.`.replace(
        /^1 de 1 preus són/,
        'El preu és'
      )
    };
  }
  function renderBudget(soft) {
    const B = budget(state, P),
      tot = B.total || 1,
      max = state.maxEur,
      share = B.rows
        .filter(r => r.unit)
        .map(r => ({ r: r.r, v: r.unit * r.q }))
        .reduce((a, x) => {
          const q = a.find(z => z.r === x.r);
          q ? (q.v += x.v) : a.push({ ...x });
          return a;
        }, [])
        .sort((a, b) => b.v - a.v),
      col = r => ROLE_COLOR[r] || 'var(--mute)',
      nm = r => ROLES[r] || 'Altres';
    const sv = cached('sav', savings),
      cutAll = sv.reduce((a, x) => a + x.cut, 0),
      parts = B.rows.filter(r => r.r !== 'extra');
    const html = `
    <div class="hero neu"><p>Total aproximat, IVA inclòs${I('total')}</p><h2 class="num" id="bom-tot">${euro(B.total)}</h2>${B.left < B.total ? `<p id="bom-left"><b>Et queda per comprar: ${euro(B.left)}</b></p>` : ''}<p id="bom-miss">${B.missing ? `${B.missing === 1 ? 'Hi falta 1 preu' : `Hi falten ${B.missing} preus`}. ` : ''}${B.text}</p>
      ${max ? `<div class="mg"><span>${B.total > max ? `Et passes de ${euro(B.total - max, 0)}` : `Encara tens ${euro(max - B.total, 0)}`}</span><span class="num">${R((B.total / max) * 100)} %</span><span class="track"><i class="${B.total > max ? 'crit' : ''}" style="width:${clamp((B.total / max) * 100, 2, 100)}%"></i></span></div>` : ''}
      <div class="row"><button type="button" class="btn pri" data-act="save" data-v="xlsx">Desa en Excel</button><button type="button" class="btn" data-act="buypdf">PDF per comprar</button><button type="button" class="btn" data-act="sheet">Fitxa per al client</button></div></div>
    <div class="fields"><label class="f" for="max-eur"><span>Màxim a gastar${I('objectiu')}</span><span class="eu"><input type="number" id="max-eur" min="0" step="50" inputmode="numeric" placeholder="Sense límit" value="${max || ''}"></span></label><label class="f" for="sel-pmode"><span>Preu que es fa servir${I('origen')}</span><select id="sel-pmode">${opts({ shop: 'El de botiga', pvp: "El PVP oficial, si n'hi ha" }, state.priceMode)}</select></label></div>
    ${state.priceMode === 'pvp' ? `<p class="note">Ara mateix gairebé cap gràfica es ven a PVP: el total real serà més alt.${I('pvp')}</p>` : ''}
    <div><h2>En què se'n va</h2><div class="stack" role="img" aria-label="Repartiment del pressupost">${share.map(x => `<i style="width:${(x.v / tot) * 100}%;background:${col(x.r)}"></i>`).join('')}</div><div class="lgd">${share
      .slice(0, 5)
      .map(x => `<span style="--c:${col(x.r)}">${nm(x.r)} <b class="num">${R((x.v / tot) * 100)} %</b></span>`)
      .join('')}</div></div>
    ${sv.length ? `<div><h2>On pots estalviar${I('estalvi')}</h2>${sv.map(x => `<div class="dr"><div><b>${esc(x.x.name)}</b><small>${ROLES[x.r]} · ${x.q.kind === 'shop' ? esc(x.q.where) : 'preu estimat'}, ${euro(x.q.eur, 0)}</small></div><div class="db"><button type="button" class="btn" data-act="set" data-r="${x.r}" data-v="${x.x.id}" aria-label="Canvia per ${esc(x.x.name)} i estalvia ${R(x.cut)} euros">−${euro(x.cut, 0)}</button></div></div>`).join('')}<p class="note" style="margin-top:8px">Sumat, fins a uns ${euro(cutAll, 0)}. Mira que el model tingui tot el que necessites.</p></div>` : ''}
    <div><h2>Peça per peça${I('comprat')}</h2>${parts
      .map(
        (i, k) =>
          `<div class="bom${i.have ? ' done' : ''}">${i.stock ? '<span></span>' : `<input type="checkbox" id="b-${k}" data-buy="${esc(i.id)}" aria-label="Ja el tinc: ${esc(i.name)}"${i.have ? ' checked' : ''}>`}<div><small>${i.role}${i.q > 1 ? ` · ${i.q} unitats` : ''}</small><b>${esc(i.name)}</b><small>${esc(i.src)}</small>${i.x && i.x.mpn && !i.stock ? `<small class="num">Ref. ${esc(i.x.mpn)}</small>` : ''}${i.pvp ? `<small>PVP oficial: ${esc(i.pvp)}</small>` : ''}${i.over ? `<small class="ovr">Costa ${dec(i.over.toFixed(1))} vegades el PVP. Mira si et surt a compte un altre model.</small>` : ''}</div>${
            i.stock
              ? '<span class="num inc">Inclòs</span>'
              : `<span class="eu"><input type="number" id="p-${k}" data-price="${esc(i.id)}" min="0" step="any" inputmode="decimal" placeholder="${i.unit ? '' : '–'}" aria-label="Preu per unitat de ${esc(i.name)}" value="${i.unit || ''}"></span><div class="lk">${shopLinks(
                  i.name
                )
                  .map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`)
                  .join('')}</div>`
          }</div>`
      )
      .join('')}
      <p class="note" style="margin:10px 0 0">Preus vistos el ${PRICE_DATE}, per unitat. Obre els enllaços i, si han canviat, escriu el nou al requadre. Buida'l per recuperar el nostre.</p></div>
    ${apartBlock()}
    <div><h2>Altres despeses${I('extres')}</h2>${state.extras.map((e, i) => `<div class="ex"><input type="text" id="x-n${i}" data-ex="n" data-k="${i}" maxlength="60" aria-label="Concepte" placeholder="Windows, monitor, enviament…" value="${esc(e.n)}"><span class="eu"><input type="number" id="x-v${i}" data-ex="v" data-k="${i}" min="0" step="any" inputmode="decimal" aria-label="Import" value="${e.v || ''}"></span><button type="button" class="ic" data-act="exdel" data-v="${i}" aria-label="Treu aquesta despesa">${X_IC}</button></div>`).join('')}<div class="row"${state.extras.length ? '' : ' style="margin-top:0"'}><button type="button" class="btn" data-act="exadd"${state.extras.length >= 20 ? ' disabled' : ''}>Afegeix una despesa</button></div>${extraChips()}</div>
    ${ownBlock()}
    <p class="note">Fonts dels preus: ${PRICE_SRC.map(([a, u]) => `<a href="${u}" target="_blank" rel="noopener">${a}</a>`).join(', ')}.</p>`;
    if (soft) patch($('tab-budget'), html);
    else $('tab-budget').innerHTML = html;
  }
  // Actualitza el contingut sense tocar el camp on s'està escrivint: si es refés, es perdria el focus
  function patch(el, html) {
    const t = document.createElement('div');
    t.innerHTML = html;
    const sync = (a, b) => {
      const f = document.activeElement;
      if (!a.contains(f)) return a.replaceWith(b);
      if (a === f || a.children.length !== b.children.length) return;
      const B = [...b.children];
      [...a.children].forEach((c, i) => sync(c, B[i]));
    };
    const B = [...t.children];
    if (el.children.length !== B.length && !el.contains(document.activeElement)) {
      el.innerHTML = html;
      return;
    }
    const A = [...el.children];
    if (A.length === B.length) A.forEach((c, i) => sync(c, B[i]));
    else {
      const k = document.activeElement.id;
      el.innerHTML = html;
      if (k && $(k)) $(k).focus({ preventScroll: true });
    }
  }
  const softBudget = () =>
    setTimeout(() => {
      if (state.tab === 'budget') keep(() => renderBudget(true));
    });

  function renderReport() {
    const p = P,
      t = temps(),
      pw = t.pw,
      g = p.g.perf,
      cg = p.cpu.game,
      cw = p.cpu.work,
      perf = perfOf(p),
      eff = PSU_EFF[p.ps.eff || ''];
    const tips = [];
    if (p.g.none) tips.push('Sense gràfica dedicada: va bé per a oficina, internet i vídeo, no per a jocs exigents.');
    else if (g - cg >= 12) tips.push(`La ${p.g.short} pot quedar limitada pel processador a 1080p i 1440p. A 4K es nota menys.`);
    else if (cw - g >= 40) tips.push("El muntatge s'inclina cap al processador: bo per compilar i renderitzar, i en jocs mana la gràfica.");
    else tips.push('Processador i gràfica estan equilibrats per a 1440p i 4K.');
    if (p.storage.gen === 5) tips.push("L'SSD Gen5 s'escalfa: posa'l sota el blindatge M.2 de la placa.");
    const pk = power(p, 'peak');
    if (pk.load < 45 && p.ps.watt >= 1000) tips.push(`La font va folgada (${pk.load} % en el pic). Una de més petita també serviria.`);
    if (p.g.kg > 1.5 && !state.showAntiSag) tips.push(`La gràfica pesa uns ${String(p.g.kg).replace('.', ',')} kg: posa-hi un suport.`);
    if (t.cpu >= t.limC - 1) tips.push('El processador arribaria al límit tèrmic amb aquesta càrrega.');
    const wall = R(pw.total / eff),
      kwh = (wall * state.energyHours * 30) / 1000,
      eur = kwh * state.energyRate,
      peakW = Math.ceil(pk.total / (eff - 0.01)),
      va = Math.max(650, Math.ceil((peakW * 1.15) / 0.65 / 100) * 100),
      n2 = v => v.toFixed(2).replace('.', ',');
    const bar = (l, v, max, txt, k) =>
      `<div class="mg"><span>${l}</span><span class="num">${txt}</span><span class="track"><i class="${k}" style="width:${clamp((v / max) * 100, 2, 100)}%"></i></span></div>`;
    const tb = (l, v, w, c) => bar(l, v - 15, 90, `${v} °C`, v >= c ? 'crit' : v >= w ? 'warn' : 'ac');
    $('tab-report').innerHTML = `
    ${needBlock()}
    <div><h2>Càrrega que simules${I('us')}</h2><div class="scr" style="margin-bottom:14px">${Object.entries(WORKLOADS)
      .map(([k, w]) => `<button type="button" class="btn" data-act="load" data-v="${k}" aria-pressed="${k === state.workload}">${w.label}</button>`)
      .join('')}</div>
      <div class="big3"><div><b class="num">${pw.total} W</b><small>${pw.load} % de la font${I('consum')}</small></div><div><b class="num">${t.noise} dB</b><small>de soroll${I('soroll')}</small></div><div><b class="num">${P.m.volume.toFixed(1).replace('.', ',')} L</b><small>volum de la caixa</small></div></div></div>
    <div><h2>Temperatures${I('temps')}</h2>${tb('Processador', t.cpu, 85, t.limC)}${P.g.none ? '' : tb('Gràfica', t.gpu, 80, t.limG)}${tb('SSD', t.storage, 70, 82)}${tb('Aire a la zona de la gràfica', t.TL, 42, 52)}${tb('Aire a la zona del processador', t.TU, 42, 52)}
      ${t.fc < 0.985 || t.fg < 0.985 ? `<p class="err">${[t.fc < 0.985 ? `El processador arriba al límit i baixa un ${R((1 - t.fc) * 100)} % la potència` : '', t.fg < 0.985 ? `la gràfica arriba al límit i baixa un ${R((1 - t.fg) * 100)} %` : ''].filter(Boolean).join('; ')}. Li cal més refrigeració.</p>` : ''}
      ${heatChart(t)}${slide('rng-amb', 'ambient', "Temperatura de l'habitació", 14, 38, 1, FMT.ambient, false, 'ambient')}</div>
    <div id="heat"><h2>On va la calor${I('calor')}</h2>${heatRows(t)
      .map(
        ([l, v, x]) =>
          `<div class="mg${x === undefined ? ' hd' : ''}"><span>${l}</span><span class="num">${v}</span>${x === undefined ? '' : `<span class="track"><i class="ac" style="width:${clamp(x * 100, 1, 100)}%"></i></span>`}</div>`
      )
      .join('')}
      <h3 class="sub">Aire per posició${I('cabal')}</h3>${t.byPos.map(x => `<div class="mg"><span>${POS_NAME[x.k]}${x.rad ? ', radiador' : ''}</span><span class="num">${x.flow === 'in' ? 'entren' : 'surten'} ${airText(x.q)}</span></div>`).join('')}
      <p class="note" style="margin-top:8px">${pressureText(t)} El model iguala la calor que entra amb la que surt; és una estimació, no una mesura, i el PC real pot variar uns quants graus.</p></div>
    <div id="rep-perf-list"><h2>Rendiment orientatiu${I('rendiment')}</h2>${perf.map(([l, v]) => bar(l, v, 100, `${v}/100`, 'ac')).join('')}<div id="rep-balance-box" class="note" style="margin-top:8px;display:grid;gap:5px">${tips.map(x => `<p>${esc(x)}</p>`).join('')}</div></div>
    <div><h2>Fins on el pots ampliar${I('ampliar')}</h2>${cached('up', upgrades)
      .map(u =>
        u.x
          ? `<button type="button" class="chkrow" data-act="set" data-r="${u.r}" data-v="${u.x.id}"><b>${esc(u.x.name)}</b><span class="tag num ok">${u.r === 'cooler' ? `${u.x.cap} W` : `+${R((u.to / u.from - 1) * 100)} %`}</span><small>${ROLES[u.r]} · ${esc(spec(u.r, u.x))}</small></button>`
          : `<div class="chkrow"><b>${ROLES[u.r]}</b><span class="tag no">Al límit</span><small>No n'hi ha cap de més potent que encaixi sense canviar res més.</small></div>`
      )
      .join('')}<p class="note" style="margin-top:8px">El millor que entra a la caixa, amb la mateixa font i la mateixa placa.</p></div>
    <div><h2>Electricitat i SAI${I('llum')}${I('sai')}</h2><div class="big3" id="rep-energy-grid" style="margin-bottom:12px"><div><b class="num">${n2(eur)} €</b><small>al mes</small></div><div><b class="num">${R(eur * 12)} €</b><small>a l'any</small></div><div><b class="num">${va}</b><small>VA de SAI, mínim</small></div></div>
      <div class="fields" style="align-items:end">${slide('inp-energy-hours', 'energyHours', 'Ús diari', 1, 24, 1, FMT.energyHours)}<label class="f">Tarifa (€/kWh)<input type="number" id="inp-energy-rate" min="0.01" max="2" step="0.01" inputmode="decimal" value="${state.energyRate}"></label></div><p class="note" style="margin-top:8px">${kwh.toFixed(1).replace('.', ',')} kWh al mes amb la càrrega triada a dalt. El SAI es calcula per al pic a l'endoll (${peakW} W); millor d'ona sinusoïdal pura.</p></div>
    <p class="note">Mides segons els fabricants. Temperatures, soroll, rendiment i recorregut dels cables són estimacions: confirma els marges justos al manual abans de comprar.</p><p class="note">${CREDIT()}</p>`;
    fold('report');
  }

  /* ---- plànol acotat, dibuixat amb les mateixes caixes que el 3D ---- */
  function planSVG(p, tall) {
    const c = p.c,
      fs = tall ? 20 : 13.5,
      pad = tall ? 46 : 54,
      gap = tall ? 92 : 84,
      top = tall ? 62 : 52;
    const bad = new Set(p.checks.filter(x => x.level === 'crit').flatMap(x => x.roles));
    const A = { x: pad + 12, y: top },
      B = tall ? { x: pad + 12, y: top + c.H + gap + fs } : { x: pad + 12 + c.L + gap, y: top },
      C = tall ? { x: pad + 12, y: B.y + c.H + gap + fs } : { x: pad + 12, y: top + c.H + gap };
    const W = tall ? c.L + pad * 2 : c.L + c.W + gap + pad * 2 + 16,
      foot = tall ? { x: A.x + c.W + 26, y: B.y + 6 } : { x: B.x, y: C.y + 6 },
      H = C.y + c.W + pad;
    const order = ['mobo', 'storage', 'psu', 'cooler', 'ram', 'gpu', 'fan'],
      bs = [...p.boxes, ...p.drives.filter(d => d.box && d.kind !== 'nvme').map(d => d.box)].sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role));
    const rect = (b, x, y, w, h, mute) => {
      const crit = bad.has(b.role),
        col = crit ? '#ff9a9a' : ROLE_COLOR[b.role],
        nm = { mobo: p.mb.ff, psu: `${p.ps.watt} W`, cooler: b.part === 'rad' ? `${p.co.size}` : '', gpu: p.g.short, fan: '', ram: '', storage: b.part === 'hdd' ? '3,5"' : '2,5"' }[b.role],
        fit = nm && !mute && w > nm.length * fs * 0.58 + 8 && h > fs * 1.35;
      return `<g data-role="${b.role}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${col}" fill-opacity="${b.role === 'mobo' ? 0.1 : b.role === 'fan' ? 0.12 : 0.3}" stroke="${col}" stroke-width="${crit ? 2.6 : 1.5}"${b.role === 'fan' ? ' stroke-dasharray="5 3"' : ''}/>${fit ? `<text x="${(x + (b.role === 'mobo' ? 6 : w / 2)).toFixed(1)}" y="${(b.role === 'mobo' ? y + h - 7 : y + h / 2 + fs * 0.35).toFixed(1)}" text-anchor="${b.role === 'mobo' ? 'start' : 'middle'}">${esc(nm)}</text>` : ''}</g>`;
    };
    const side = bs.map(b => rect(b, A.x + b.x0, A.y + c.H - b.y1, b.x1 - b.x0, b.y1 - b.y0)).join('');
    const front = bs
      .filter(b => b.role !== 'fan' || !['rear', 'front'].includes(b.part))
      .map(b => rect(b, B.x + c.W - b.z1, B.y + c.H - b.y1, b.z1 - b.z0, b.y1 - b.y0))
      .join('');
    const plan = bs
      .slice()
      .sort((a, b) => a.y1 - b.y1)
      .map(b => rect(b, C.x + b.x0, C.y + b.z0, b.x1 - b.x0, b.z1 - b.z0, ['psu', 'cooler'].includes(b.role)))
      .join('');
    const hd = (o, w, h, t, d) =>
      `<text x="${o.x}" y="${o.y - 14}" class="t">${t}</text><rect x="${o.x}" y="${o.y}" width="${w}" height="${h}" fill="#0b3a6b" fill-opacity=".55" stroke="#fff" stroke-width="2.4"/><path d="M${o.x} ${o.y + h + 15}h${w}M${o.x} ${o.y + h + 9}v12M${o.x + w} ${o.y + h + 9}v12" stroke="#fff" fill="none"/><text x="${o.x + w / 2}" y="${o.y + h + 19 + fs}" text-anchor="middle">${d}</text>`;
    const vdim = (o, h, t) =>
      `<path d="M${o.x - 15} ${o.y}v${h}M${o.x - 21} ${o.y}h12M${o.x - 21} ${o.y + h}h12" stroke="#fff" fill="none"/><text transform="translate(${o.x - 22} ${o.y + h / 2}) rotate(-90)" text-anchor="middle">${t}</text>`;
    const info = [
        p.c.name,
        p.mb.name,
        p.cpu.name,
        p.co.name,
        p.g.name,
        p.ps.name,
        `${p.m.volume.toFixed(1).replace('.', ',')} L`,
        p.c.riser ? 'Gràfica dreta, amb cable riser' : `Gràfica a ${p.m.gpuGlass} mm del vidre`
      ],
      st = p.crit ? `${p.crit} ${p.crit === 1 ? 'error' : 'errors'}` : 'Tot encaixa';
    const fw = tall ? W - foot.x - 12 : Math.max(c.W, 200),
      cut = t => {
        const n = Math.floor(fw / (fs * 0.56));
        return t.length > n ? t.slice(0, n - 1) + '…' : t;
      };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H + 10}" role="img" aria-label="Plànol acotat de ${esc(p.c.name)}" font-family="Barlow Semi Condensed, Barlow, Arial, sans-serif" font-size="${fs}" font-weight="500" fill="#fff"><style>.t{font-weight:700;font-size:${fs * 1.15}px}</style><defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#fff" stroke-opacity=".09"/></pattern></defs><rect width="100%" height="100%" fill="#0f4a86"/><rect width="100%" height="100%" fill="url(#g)"/>
  ${hd(A, c.L, c.H, 'Lateral, des del vidre', `${c.L} mm`)}${vdim(A, c.H, `${c.H} mm`)}${side}${hd(B, c.W, c.H, 'Frontal', `${c.W} mm`)}${front}${hd(C, c.L, c.W, 'Planta', `${c.L} mm`)}${plan}
  <g>${info.map((t, i) => `<text x="${foot.x}" y="${foot.y + fs + i * fs * 1.5}"${i ? '' : ' class="t"'}>${esc(cut(t))}</text>`).join('')}<text x="${foot.x}" y="${foot.y + fs + info.length * fs * 1.5}" class="t" fill="${p.crit ? '#ffb0b0' : '#ffd84d'}">${st}</text></g></svg>`;
  }
  /* ---- controls sobre el 3D ---- */
  const X_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  let measured = null;
  function renderQuick() {
    const m = api ? api.mode : {},
      b = (act, v, t, g, on, key) =>
        `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${!!on}"${key ? ` title="Tecla ${key}"` : ''}>${G(g)}<span>${t}</span></button>`,
      x = $('quick').scrollLeft;
    $('quick').innerHTML = `<div class="dock">${
      b('tog', 'showGlass', 'Vidre', 'glass', state.showGlass, 'V') +
      b('explode', '', 'Separa', 'explode', state.explode > 0, 'E') +
      b('tog', 'showDims', 'Cotes', 'dims', state.showDims, 'C') +
      b('tog', 'showFlow', 'Aire', 'vent', state.showFlow, 'A') +
      b('tog', 'thermalMode', 'Calor', 'heat', state.thermalMode, 'T') +
      b('page', 'view', 'Més', 'view', state.tab === 'view')
    }</div>`;
    $('quick').scrollLeft = x;
    $('quick').hidden = guide >= 0 || no3D;
    $('btn-pins').setAttribute('aria-pressed', state.showPins);
    $('big').title = document.body.classList.contains('big') ? 'Mostra el panell' : 'Amplia la vista';
    // Llegenda del que hi ha activat, i control de separació
    const L = [];
    if (state.thermalMode) {
      const t = temps();
      L.push(`<div class="heatbar"><span>30°</span><i></i><span>90 °C</span></div><p class="num">Processador ${t.cpu}°, gràfica ${t.gpu}°, SSD ${t.storage}°</p>`);
    }
    if (state.showFlow && state.explode < 4) L.push('<p><i class="dotc" style="--c:#2a9bff"></i>Aire fresc <i class="dotc" style="--c:#ff6a3c"></i>Aire escalfat</p>');
    if (m.measure)
      L.push(
        measured
          ? `<p class="num"><b>${R(measured.d)} mm</b> · fons ${R(measured.x)}, alçada ${R(measured.y)}, amplada ${R(measured.z)}</p>`
          : '<p>Toca dos punts del model per mesurar-los.</p>'
      );
    $('legend').innerHTML = L.join('');
    $('legend').hidden = !L.length || guide >= 0;
    $('xpl').hidden = !state.explode || guide >= 0;
    if (document.activeElement !== $('rng-xpl')) $('rng-xpl').value = state.explode;
    $('rng-xpl-v').textContent = FMT.explode(state.explode);
    setPadding();
  }
  // Al mòbil, el model es desplaça amunt perquè cap targeta no el tapi
  const setPadding = () => {
    if (!api) return;
    const on = guide >= 0;
    document.body.classList.toggle('guiding', on);
    requestAnimationFrame(() =>
      api.setPad(innerWidth >= 860 ? 0 : on ? $('guide').offsetHeight + 20 : ($('quick').offsetHeight ? 46 : 10) + ['legend', 'xpl'].reduce((a, k) => a + ($(k).hidden ? 0 : $(k).offsetHeight + 8), 0))
    );
  };
  const setMode = m => {
    if (!api) return;
    if (m.measure) m.pan = false;
    if (m.pan) m.measure = false;
    if (m.measure === false || m.measure) measured = null;
    api.setMode(m);
    if (m.measure) {
      cardOff = true;
      api.select(null);
    }
    renderQuick();
  };
  const closeIc = a => `<button type="button" class="ic" data-act="${a}" aria-label="Tanca">${X_IC}</button>`;
  /*TAP*/

  /* ---- guia de muntatge ---- */
  const GUIDE = [
    { t: 'Prepara la caixa', show: ['base'], d: p => `Treu el vidre, el sostre i el frontal. Ajusta els separadors al format ${p.mb.ff}.${p.dr.sata.used ? ` Munta ara ${p.dr.sata.used === 1 ? 'el disc' : `els ${p.dr.sata.used} discos`} al seu lloc: després costa més d'arribar-hi.` : ''}` },
    {
      t: 'Col·loca la font',
      show: ['psu'],
      d: p =>
        `Posició: ${p.pos.n}. Ventilador ${fanText(p.pos, p.psuDir).toLowerCase()}. ${p.pos.acc ? 'Munta primer el suport ATX. ' : ''}${p.iec ? "Endolla-hi l'allargador intern abans de fixar-la." : 'Connecta els cables modulars abans de cargolar-la.'}`
    },
    {
      t: 'Placa amb processador, memòria i SSD',
      show: ['mobo', 'ram', 'storage'],
      d: p =>
        `Munta-ho tot fora de la caixa. ${p.r.sticks === 2 && p.mb.slots === 4 ? 'Els dos mòduls van a les ranures 2 i 4 comptant des del processador.' : 'Omple totes les ranures de memòria.'}${p.dr.m2.used > 1 ? ` Hi van ${p.dr.m2.used} SSD M.2: ${p.drives.filter(d => d.slot).map(d => `${d.x.name} a la ranura ${d.slot}`).join(', ')}.` : ''}`
    },
    {
      t: 'Refrigeració',
      show: ['cooler'],
      d: p =>
        p.co.type === 'aio'
          ? `Radiador de ${p.co.size} mm ${{ top: 'al sostre', front: 'al davant', side: 'al lateral' }[p.mount.pos]}. Pasta tèrmica i bomba amb pressió repartida en creu.`
          : `Pasta tèrmica i cargols en creu.${p.raise ? ` Apuja el ventilador davanter ${R(p.raise)} mm per la memòria.` : ''} Quedaran ${p.m.cooler} mm ${p.c.riser ? 'de marge' : 'fins al vidre'}.`
    },
    {
      t: 'Ventiladors',
      show: ['fan'],
      d: p => {
        const i = p.fans.filter(f => f.flow === 'in').length;
        return `${i} d'entrada i ${p.fans.length - i} de sortida. La cara amb els suports és per on surt l'aire.`;
      }
    },
    {
      t: 'Gràfica',
      show: ['gpu', 'sag'],
      d: p => p.g.none ? 'Aquest muntatge no porta gràfica dedicada: deixa posades les tapes posteriors i connecta la pantalla a la placa.' : p.c.riser ? `Connecta primer el cable riser a la placa. La targeta va dreta, amb els ventiladors cap al panell. Queden ${p.m.gpuLen} mm al davant.` : `Treu les tapes posteriors i prem fins al clic. Queden ${p.m.gpuLen} mm al davant.${p.g.kg > 1.5 ? ' Pesa: posa-hi un suport.' : ''}`
    },
    { t: 'Cables', show: ['cables'], d: p => `${p.g.none || p.g.noPlug ? '24 pins i EPS' : `24 pins, EPS i ${p.g.plug}`}.${p.dr.sata.used ? ` Cada disc de 2,5" o 3,5" vol un cable SATA de dades i un de corrent: ${p.dr.sata.used} de cada.` : ''}${p.g.none || p.g.noPlug ? '' : ' Entra el connector de la gràfica fins al fons i no el dobleguis fins a 30 mm de la sortida.'}` },
    {
      t: 'Tanca i arrenca',
      show: ['shroud', 'right', 'front', 'top', 'glass'],
      d: () => 'Connecta el monitor a la gràfica, no a la placa. A la BIOS, activa EXPO o XMP per a la memòria.'
    }
  ];
  let playing = 0;
  function renderGuide() {
    const el = $('guide');
    el.hidden = guide < 0;
    $('quick').hidden = guide >= 0 || no3D;
    if (guide < 0) return;
    const s = GUIDE[guide],
      last = guide === GUIDE.length - 1;
    el.innerHTML = `${closeIc('gend')}<h3>${guide + 1}. ${s.t}</h3><p>${esc(s.d(P))}</p><p class="gx"><b>Eines</b> ${STEP_X[guide][0]}</p><p class="gx"><b>Compte</b> ${STEP_X[guide][1]}</p><div id="prog">${GUIDE.map((g, i) => `<button type="button" data-act="guide" data-v="${i}" class="${i <= guide ? 'on' : ''}" aria-label="Pas ${i + 1}: ${g.t}"></button>`).join('')}</div><div class="row"><button type="button" class="btn" data-act="guide" data-v="${guide - 1}"${guide ? '' : ' disabled'}>Enrere</button><button type="button" class="btn pri" data-act="${last ? 'gend' : 'guide'}" data-v="${guide + 1}">${last ? 'Fet' : 'Següent'}</button><button type="button" class="btn" data-act="play" aria-pressed="${!!playing}">${playing ? 'Atura' : 'Reprodueix'}</button></div>`;
    setPadding();
  }

  /* ---- fitxers ---- */
  const slug = () =>
    'pc-' +
    P.c.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  async function saveFile(filename, data, type = 'application/octet-stream') {
    if (downloads) {
      try {
        await downloads.save({ filename, data });
        toast(`Desat: ${filename}`);
        return true;
      } catch (e) {
        toast(e && e.code === 'declined' ? "No s'ha desat." : `No s'ha pogut desar aquí (${(e && e.code) || 'error'}).`);
        return false;
      }
    }
    try {
      const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })),
        a = document.createElement('a');
      a.href = u;
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 4000);
      toast(`Desat: ${filename}`);
      return true;
    } catch (_) {
      toast('Aquest navegador no deixa desar el fitxer.');
      return false;
    }
  }
  function auditText() {
    const t = temps();
    return [
      `PC BUILDER 3D · ${P.c.name}`,
      '',
      ...PART_ROLES.map(r => `${ROLES[r]}: ${find(r, state[r]).name}`),
      ...P.drives.filter(d => d.i >= 0).map(d => `${DRIVE_KIND[d.kind]}: ${d.x.name} (${d.where})`),
      '',
      `Resultat: ${P.crit} ${P.crit === 1 ? 'error' : 'errors'}, ${P.warn} ${P.warn === 1 ? 'avís' : 'avisos'}. Puntuació: ${P.score}/100`,
      '',
      ...P.checks.map(c => `[${{ crit: 'ERROR', warn: 'AVÍS', info: 'NOTA', ok: 'OK' }[c.level]}] ${c.title}: ${c.value}. ${c.detail}`),
      '',
      `Font: posició «${P.pos.n}», ventilador ${fanText(P.pos, P.psuDir).toLowerCase()}${P.c.trays ? `, safates de disc: ${P.trays}` : ''}${P.pos.acc ? `. Accessori: ${P.pos.acc}` : ''}`,
      `Consum (${WORKLOADS[state.workload].label}): ${t.pw.total} W, ${t.pw.load} % de la font`,
      `Temperatures estimades: processador ${t.cpu} °C, gràfica ${t.gpu} °C`
    ].join('\n');
  }

  /* ---- accions ---- */
  const ventNow = () => {
    const o = {};
    for (const k in P.plan) {
      const u = P.fans.filter(f => f.part === k && f.mod === undefined);
      if (u.length) o[k] = [u.length, P.plan[k][1], P.plan[k][2], ...(P.plan[k][3] ? [u.map(f => f.slot)] : [])];
    }
    return o;
  };
  function ventEdit(k, f) {
    const v = ventNow(),
      m = P.c.vent[k],
      q = v[k] ? [...v[k]] : [0, P.plan[k] ? P.plan[k][1] : m[120] ? 120 : +Object.keys(m)[0], DEF_DIR[k]];
    f(q);
    if (q[3] && q[3].length !== q[0]) q.length = 3; // amb un altre recompte, els llocs es tornen a repartir
    if (q[0] > 0) v[k] = q;
    else delete v[k];
    keep(() => change({ fanSetup: 'custom', vent: v }));
  }
  const newCase = () => (state.fanSetup === 'custom' ? { fanSetup: 'std', vent: null } : {});
  const keep = f => {
    const y = $('body').scrollTop;
    f();
    $('body').scrollTop = y;
  };
  function delCustom(x) {
    const { id, role: r } = x,
      slot = r === 'fan' && x.d.S === 140 ? 'fan14' : r,
      was = state.custom,
      blds = state.builds,
      old = config(),
      h = c => c[slot] !== id && !(c.disks || []).includes(id);
    undo = undo.filter(h);
    redo = redo.filter(h);
    state.custom = was.filter(q => q.id !== id);
    setCustom(state.custom);
    const noD = l => (l || []).filter(q => q !== id);
    state.builds = blds.map(b => ({ ...b, c: { ...b.c, ...(b.c[slot] === id ? { [slot]: DEFAULTS[slot] } : null), disks: noD(b.c.disks) } }));
    state.disks = noD(state.disks);
    if (state[slot] === id) Object.assign(state, { [slot]: DEFAULTS[slot], ...(r === 'case' ? { psuPos: 'auto', psuFan: 'auto', ...newCase() } : null) });
    memo = { k: '' };
    keep(refresh);
    toast(`Esborrada: ${x.d.name}`, 'Desfés', () => {
      state.custom = was;
      setCustom(was);
      state.builds = blds;
      Object.assign(state, old);
      memo = { k: '' };
      keep(refresh);
    });
  }
  async function copyText(t, ok) {
    try {
      await navigator.clipboard.writeText(t);
      toast(ok);
    } catch (_) {
      const a = document.createElement('textarea');
      a.value = t;
      a.style.cssText = 'position:fixed;opacity:0';
      document.body.append(a);
      a.select();
      let done = false;
      try {
        done = document.execCommand('copy');
      } catch (_) {}
      a.remove();
      if (done) toast(ok);
      else
        openDlg(
          'Copia el text',
          `<p class="note">El navegador no ha deixat copiar. Selecciona el text i copia'l tu.</p><textarea rows="8" readonly>${esc(t)}</textarea>`
        );
    }
  }

  /* ---- finestres: explicació de les (i) i diàleg ---- */
  let popFrom = null;
  function openPop(el, html) {
    const p = $('pop');
    if (popFrom === el && !p.hidden) return closePop();
    popFrom = el;
    p.innerHTML = html;
    p.hidden = false;
    const r = el.getBoundingClientRect(),
      w = p.offsetWidth,
      h = p.offsetHeight,
      W = innerWidth,
      H = innerHeight;
    p.style.left = `${clamp(r.left + r.width / 2 - w / 2, 10, W - w - 10)}px`;
    p.style.top = `${r.bottom + 10 + h < H - 8 ? r.bottom + 10 : r.top - h - 10 > 8 ? r.top - h - 10 : clamp(r.bottom + 10, 8, Math.max(8, H - h - 8))}px`;
    el.setAttribute('aria-expanded', 'true');
  }
  function closePop() {
    if ($('pop').hidden) return false;
    $('pop').hidden = true;
    if (popFrom) popFrom.removeAttribute('aria-expanded');
    popFrom = null;
    return true;
  }
  function openDlg(t, html) {
    closePop();
    const d = $('dlg');
    d.innerHTML = `<div class="dh"><h2>${t}</h2><button type="button" class="ic" data-act="cdlg" aria-label="Tanca">${X_IC}</button></div><div class="dbd">${html}</div>`;
    if (!d.open) d.showModal();
  }
  function closeDlg() {
    if ($('dlg').open) $('dlg').close();
  }

  const ACT = {
    cdlg: closeDlg,
    tab: v => {
      openRole = openPlace = adding = goBack.to = null;
      if (api && api.selected) api.select(null);
      state.tab = v;
      document.body.classList.remove('big');
      renderTab();
      $('body').scrollTop = 0;
      save();
    },
    undo: () => {
      if (undo.length) {
        redo.push(config());
        Object.assign(state, undo.pop());
        refresh();
      }
    },
    redo: () => {
      if (redo.length) {
        undo.push(config());
        Object.assign(state, redo.pop());
        refresh();
      }
    },
    tpl: v => {
      const { label, ...c } = TEMPLATES[v];
      state.stp = { ...STP0, done: [] };
      if (api) api.select(null);
      isolate = false;
      change(c);
      if (api) api.view('iso');
    },
    info: (v, d, el) => {
      const i = INFO[v];
      if (i) openPop(el, `<h3>${i[0]}</h3><p>${i[1]}</p>${i[2] ? `<p class="live">${esc(i[2](P))}</p>` : ''}`);
    },
    help: v => {
      closeDlg();
      ACT.page('help');
      save();
      const id = v === 'bd' ? 'help-bd' : v === 'test' ? 'help-test' : INFO[v] ? 'h-' + v : '';
      if (id)
        requestAnimationFrame(() => {
          const e = $(id);
          if (e) reveal(id);
        });
    },
    seen: () => {
      state.seen = true;
      save();
      keep(renderParts);
    },
    search: () => {
      openDlg(
        'Cerca',
        `<div class="find"><input type="search" id="gq" placeholder="Peça, mida, preu, referència o dubte" aria-label="Cerca a tot el programa" autocomplete="off"></div><div id="gr"><p class="note">Pots barrejar mides i preus: «gràfica nvidia menys de 300 mm i 700 €», «placa am5 matx wifi», «font sfx 850 w». També hi ha accions, com «mapa tèrmic», i dubtes, com «pressió».</p></div>`
      );
      $('gq').focus();
    },
    spick: (v, d) => {
      closeDlg();
      const x = byId(d.k, v),
        slot = d.k === 'fan' && x.S === 140 ? 'fan14' : d.k;
      if (d.k === 'storage' && kindOf(x) !== 'nvme') {
        ACT.dkadd(v); // els SSD de 2,5" i els discos durs entren com a addicionals
        return ACT.place('disks');
      }
      state.stp = { ...STP0, done: [] };
      if (state[slot] !== v) change({ [slot]: v, ...(d.k === 'case' ? { psuPos: 'auto', psuFan: 'auto', ...newCase() } : null) });
      state.seen = true;
      Object.assign(fil(d.k), { q: '', b: '', p: '', f: [], s: '', n: 24 });
      state.tab = 'parts';
      ACT.open(d.k);
      toast(x.name, 'Desfés', ACT.undo);
      if (api) {
        cardOff = true;
        if (d.k === 'case') api.view('iso');
        else api.select(d.k === 'storage' ? 'disk:0' : d.k);
      }
    },
    srun: (v, d) => {
      closeDlg();
      ACT[d.k](v, d);
    },
    ...ACT_NEEDS,
    ...ACT_OWN,
    ...ACT_UPD,
    ...ACT_SHARE,
    ...ACT_NAV,
    ...ACT_TAP,
    updsrc: () => {
      UPD.open = true;
      ACT.prefs();
      $('upd-src').open = true;
      $('upd-src').scrollIntoView({ block: 'center' });
    },
    ...ACT_STEPS,
    gospace: () => {
      if (!state.space.on) {
        state.space = cleanSpace({ ...state.space, on: true });
        refresh();
      }
      ACT.place('space');
    },
    goown: () => {
      ACT.tab('budget');
      $('own').open = true;
      $('own').scrollIntoView({ block: 'start' });
    },
    prefs: () => openDlg('Preferències', `<div id="pf">${prefsHtml()}</div>`),
    lang: v => setLang(v),
    fit: () => api && api.fit(),
    zin: () => api && api.zoom(0.8),
    zout: () => api && api.zoom(1.25),
    turn: () => setMode({ turn: !api.mode.turn }),
    pan: () => setMode({ pan: !api.mode.pan }),
    measure: () => setMode({ measure: !api.mode.measure }),
    play: () => {
      if (playing) {
        clearInterval(playing);
        playing = 0;
        renderGuide();
        return;
      }
      if (guide >= GUIDE.length - 1) ACT.guide(0);
      playing = setInterval(() => {
        if (guide < 0 || guide >= GUIDE.length - 1) {
          clearInterval(playing);
          playing = 0;
          if (guide >= 0) renderGuide();
          return;
        }
        ACT.guide(guide + 1);
      }, 2600);
      renderGuide();
    },
    ptheme: v => {
      setView({ theme: v });
      if ($('pf')) $('pf').innerHTML = prefsHtml();
    },
    ptxt: v => {
      state.txt = v;
      save();
      keep(renderTab);
      if ($('pf')) $('pf').innerHTML = prefsHtml();
    },
    pair: v => {
      state.air = v;
      CATALOG.fan.forEach(x => {
        x._s = 0;
      });
      save();
      keep(renderTab);
    },
    save: (v, d, el) => saveDoc(v, el),
    buypdf: async (v, d, el) => {
      const was = state.doc.sec;
      state.doc.sec = PDF_PRESETS.buy[1];
      try {
        await saveDoc('pdf', el);
      } finally {
        state.doc.sec = was;
      }
    },
    preset: v => {
      state.doc.sec = [...PDF_PRESETS[v][1]];
      save();
      keep(renderDocs);
    },
    copycode: () => copyText(shareCode(), "Codi copiat. Qui el rebi, que l'enganxi a «Comença de nou»."),
    opencode: () => {
      try {
        const lost = openCode($('code-in').value);
        toast(lost.length ? `Obert, però no s'ha trobat: ${lost.map(r => ROLES[r].toLowerCase()).join(', ')}.` : 'Muntatge obert.', 'Desfés', ACT.undo);
      } catch (e) {
        $('code-err').textContent = e.message;
        $('code-err').hidden = false;
      }
    },
    exadd: () => {
      state.extras.push({ n: '', v: 0 });
      save();
      keep(renderBudget);
      $('x-n' + (state.extras.length - 1)).focus();
    },
    exdel: v => {
      state.extras.splice(+v, 1);
      Object.keys(state.bought).forEach(k => {
        if (k.startsWith('extra:')) delete state.bought[k];
      });
      save();
      keep(renderBudget);
    },
    tplsave: () => saveFile(`plantilla-${norm(ROLES[tplRole]).replace(/[^a-z]+/g, '-')}.csv`, templateCsv(tplRole)),
    tplcopy: () => copyText(templateCsv(tplRole).slice(1), 'Plantilla copiada.'),
    impchk: () => {
      imp = parseParts($('imp-txt').value);
      $('imp-out').innerHTML = imp.length ? impHtml() : '<p class="err">Enganxa-hi una taula primer.</p>';
    },
    impfile: () => $('imp-file').click(),
    impgo: () => {
      const r = importParts(imp);
      imp = null;
      toast(
        [
          r.add ? `${r.add} ${r.add === 1 ? 'peça afegida' : 'peces afegides'}` : '',
          r.upd ? `${r.upd} ${r.upd === 1 ? 'actualitzada' : 'actualitzades'}` : '',
          r.full ? `${r.full} no hi caben (màxim ${MAX_CUSTOM})` : ''
        ]
          .filter(Boolean)
          .join(', ') + '.'
      );
      reveal('help-bd');
    },
    minesave: async (v, d, el) => {
      const L = myPartsCsv();
      if (L.length === 1) return saveFile('les-meves-peces.csv', '\ufeff' + L[0].map(r => r.map(csvCell).join(';')).join('\r\n'));
      return saveFile(
        'les-meves-peces.json',
        JSON.stringify(
          {
            peces: state.custom.map(x => ({
              tipus: x.role,
              nom: x.d.name,
              preu: state.prices[`${x.role}:${x.id}`] || '',
              ...Object.fromEntries(Object.entries(x.d).filter(([k]) => k !== 'name'))
            }))
          },
          null,
          2
        )
      );
    },
    editpart: v => {
      const x = state.custom.find(q => q.id === v);
      if (!x) return;
      openPage(() => {
        state.tab = 'parts';
        state.stp = { ...STP0, done: [] };
        openPlace = null;
        openRole = x.role;
        adding = { role: x.role, id: v, v: { ...x.d } };
      });
    },
    delmine: v => {
      const x = state.custom.find(q => q.id === v);
      if (x) delCustom(x);
    },
    dup: r => {
      const x = find(r, state[r]);
      adding = { role: r, v: { ...Object.fromEntries(FORM[r].map(([k, , t]) => [k, t.d])), ...TO_FORM[r](x), name: `${x.name} (còpia)`.slice(0, 60) } };
      formOpen();
      $('c-name').focus({ preventScroll: true });
    },
    test: async (v, d, el) => {
      el.disabled = true;
      testRes = await selfTest(m => {
        el.textContent = `${m}…`;
      });
      keep(renderTab);
    },
    'guide-md': () => saveFile('guia-pc-builder-3d.md', MANUAL),
    more: v => {
      fil(v).n += 24;
      renderOpts(v);
    },
    add: v => {
      adding = { role: v, v: Object.fromEntries(FORM[v].map(([k, , t]) => [k, t.d])) };
      adding.v.name = '';
      formOpen();
      $('c-name').focus({ preventScroll: true });
    },
    cancelpart: () => {
      adding = null;
      renderParts();
      $('body').scrollTop = 0;
    },
    savepart: () => {
      const v = readForm(),
        r = readPart(adding.role, v),
        role = adding.role,
        eid = adding.id;
      if (r.err) {
        adding.v = v;
        $('c-err').textContent = r.err;
        $('c-err').hidden = false;
        $('c-' + r.k) && $('c-' + r.k).focus();
        return;
      }
      if (!eid && state.custom.length >= MAX_CUSTOM) return toast(`Ja n'hi ha ${MAX_CUSTOM}. Esborra'n alguna a Ajuda, Base de dades.`);
      const id = eid || 'u-' + Date.now().toString(36),
        slot = role === 'fan' && r.d.S === 140 ? 'fan14' : role;
      state.custom = eid ? state.custom.map(x => (x.id === eid ? { id, role, d: r.d } : x)) : [...state.custom, { id, role, d: r.d }];
      setCustom(state.custom);
      memo = { k: '' };
      adding = null;
      if (role === 'fan') {
        if (state.fan === id && slot !== 'fan') state.fan = DEFAULTS.fan;
        if (state.fan14 === id && slot !== 'fan14') state.fan14 = DEFAULTS.fan14;
      }
      change({ [slot]: id, ...(role === 'case' ? { psuPos: 'auto', psuFan: 'auto', ...newCase() } : null) });
      $('body').scrollTop = 0;
      toast(`${eid ? 'Actualitzada' : 'Afegida'}: ${r.d.name}`);
    },
    delpart: r => delCustom(state.custom.find(x => x.id === state[r])),
    bsave: () => {
      if (state.builds.length >= 12) return toast("Ja n'hi ha dotze. Esborra'n un per fer lloc.");
      const n = $('b-name'),
        name = (n.value.trim() || n.placeholder).slice(0, 40);
      state.builds = [...state.builds, { n: name, c: config() }];
      save();
      keep(renderTab);
      toast(`Desat: ${name}`);
    },
    bopen: v => {
      const b = state.builds[v];
      if (api) api.select(null);
      isolate = false;
      change({ ...b.c });
      if (api) api.view('iso');
      toast(b.n, 'Desfés', ACT.undo);
    },
    bcmp: v => {
      cmp = cmp === +v ? -1 : +v;
      keep(renderTab);
      if (cmp >= 0) document.querySelector('.cmp').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    bdel: v => {
      const was = state.builds,
        b = was[v];
      cmp = -1;
      state.builds = was.filter((_, i) => i !== +v);
      save();
      keep(renderTab);
      toast(`Esborrat: ${b.n}`, 'Desfés', () => {
        state.builds = was;
        save();
        if (state.tab === 'parts') renderParts();
      });
    },
    fset: v => {
      keep(() => change(v === 'custom' ? { fanSetup: v } : { fanSetup: v, vent: null }));
    },
    fmode: v => {
      keep(() => change({ fanMode: v }));
    },
    vn: (v, d) =>
      ventEdit(d.k, q => {
        q[0] += +v;
      }),
    vs: (v, d) =>
      ventEdit(d.k, q => {
        q[1] = +v;
        q[0] = Math.min(Math.max(1, q[0]), ventFit(P, d.k, +v));
      }),
    vd: (v, d) =>
      ventEdit(d.k, q => {
        q[2] = v;
      }),
    godisk: () => ACT.place('disks'),
    dkkind: v => {
      DK.kind = DK.kind === v ? null : v;
      DK.q = '';
      DK.n = 8;
      keep(renderParts);
    },
    dkmore: () => {
      DK.n += 16;
      diskOpts();
    },
    dkadd: v => {
      if (state.disks.length >= MAX_DISKS) return toast(`El màxim són ${MAX_DISKS} discos addicionals.`);
      keep(() => change({ disks: [...state.disks, v] }));
      const d = P.drives.find(x => x.i === state.disks.length - 1);
      toast(d && d.ok ? `Afegit: ${d.where}` : `Afegit, però no hi cap: ${d ? d.where.toLowerCase() : ''}`, 'Desfés', ACT.undo);
    },
    dkdel: v => {
      const x = byId('storage', state.disks[+v]);
      keep(() => change({ disks: state.disks.filter((_, i) => i !== +v) }));
      toast(`Tret: ${x ? x.name : 'disc'}`, 'Desfés', ACT.undo);
    },
    seefan: () => {
      if (!api) return;
      cardOff = true;
      api.select('fan');
      api.view('iso');
    },
    best: () => {
      const was = temps(),
        b = bestVent(config(), state.workload, state.ambient);
      if (!b) return;
      if (b.keep) return toast('Amb aquests models no hi ha cap combinació clarament millor que la que tens.');
      keep(() => change({ fanSetup: 'custom', vent: b.v }));
      const t = temps(),
        n = v => (v > 0 ? `+${v}` : `${v}`.replace('-', '−'));
      toast(`Processador ${n(t.cpu - was.cpu)} °C, gràfica ${n(t.gpu - was.gpu)} °C, soroll ${n(t.noise - was.noise)} dB`, 'Desfés', ACT.undo);
      if (api) {
        cardOff = true;
        api.select('fan');
        api.view('iso');
      }
    },
    pos: v => {
      const y = $('body').scrollTop;
      change({ psuPos: v, ...(v === 'auto' ? { psuFan: 'auto' } : null) });
      $('body').scrollTop = y;
      ACT.seepsu();
    },
    psufan: v => {
      const y = $('body').scrollTop;
      change({ psuFan: v });
      $('body').scrollTop = y;
      ACT.seepsu();
    },
    trays: v => {
      const y = $('body').scrollTop;
      change({ trays: +v });
      $('body').scrollTop = y;
      ACT.seepsu();
    },
    seepsu: () => {
      if (!api) return;
      cardOff = true;
      api.select('psu');
      api.view(['rear', 'side'].includes(P.pos.wall) && P.pos.z !== 'glass' && P.psuDir === 'out' ? 'right' : 'iso');
    },
    goplace: () => ACT.place('psu'),
    case: v => {
      if (state.case === v) return;
      change({ case: v, psuPos: 'auto', psuFan: 'auto', aioPos: 'auto', ...newCase() });
      if (api) api.view('iso');
      $('body').scrollTop = 0;
      toast(find('case', v).name, 'Desfés', ACT.undo);
    },
    set: (v, d) => {
      if (state.stp.on && stepRole() === d.r) return stepSet(d.r, v);
      const slot = d.r === 'fan' && byId('fan', v).S === 140 ? 'fan14' : d.r,
        was = find(d.r, state[slot]),
        B = $('body'),
        at = () => {
          const e = document.querySelector(`#opts-${d.r} [data-act="set"][data-v="${CSS.escape(v)}"]`);
          return e ? e.getBoundingClientRect().top : null;
        },
        y0 = at(),
        s0 = B.scrollTop;
      if (state[slot] === v) return;
      change({ [slot]: v, ...(d.r === 'case' ? { psuPos: 'auto', psuFan: 'auto', ...newCase() } : null) });
      B.scrollTop = s0;
      const y1 = at();
      if (y0 !== null && y1 !== null) B.scrollTop += y1 - y0; // la peça tocada no es mou de lloc
      toast(`Has canviat ${was.name} per ${byId('fan' === d.r ? 'fan' : d.r, v).name}`, 'Desfés', ACT.undo);
      if (d.r === 'case' && api) api.view('iso');
    },
    cam: v => api && api.view(v),
    tog: v => setView({ [v]: !state[v] }),
    explode: () => {
      setView({ explode: state.explode > 0 ? 0 : 62 });
      api && api.view('iso');
    },
    focus: v => {
      if (!v || !api) return;
      cardOff = false;
      const r = v === 'case' ? null : v;
      if (!r) return api.view('iso');
      isolate = false;
      api.applyView(false);
      api.select(r);
      api.focus(r);
    },
    zoom: v => api.focus(v),
    iso: () => {
      isolate = !isolate;
      draw3D();
      renderCard();
      if (isolate) api.focus(api.selected);
      else api.view('iso');
    },
    unsel: () => {
      api.select(null);
    },
    swap: v => {
      if (state.stp.on) {
        ACT.tab('parts');
        return stepTo(STEPS.indexOf(v));
      }
      document.body.classList.remove('big');
      openPage(() => (state.tab = 'parts'));
      ACT.open(v);
    },
    fix: () => {
      const r = autoFix(config());
      if (!r.changes.length && !r.disks.length && r.state.fanSetup === state.fanSetup && !r.moved) return toast('No hi ha cap canvi que ho millori.');
      const msg = [...r.changes.map(c => `${ROLES[c.role]}: ${c.to.name}`), ...r.disks.map(x => `Sense: ${x.name}`), ...(r.moved ? [`Font a: ${r.solved.pos.n}`] : [])].join(' · ') || 'Menys ventiladors';
      change(r.state);
      $('body').scrollTop = 0;
      if (api) api.view('iso');
      toast(msg, 'Desfés', ACT.undo);
    },
    rad: v => {
      testRad = +v;
      const y = $('body').scrollTop;
      renderAudit();
      $('body').scrollTop = y;
    },
    load: v => {
      state.workload = v;
      const y = $('body').scrollTop;
      renderReport();
      $('body').scrollTop = y;
      if (state.thermalMode) draw3D();
      save();
    },
    guide: v => {
      if (!api) return toast('La guia necessita el motor 3D.');
      const n = +v,
        first = guide < 0;
      guide = n;
      if (first) {
        api.select(null);
        isolate = false;
        api.view('iso');
      }
      api.setGuide(n);
      renderGuide();
      renderCard();
    },
    gend: () => {
      clearInterval(playing);
      playing = 0;
      guide = -1;
      $('guide').hidden = true;
      api.setGuide(-1);
      renderQuick();
      setTimeout(() => api.fit(), 80);
    },
    big: () => {
      document.body.classList.toggle('big');
      renderQuick();
    },
    import: () => $('file').click(),
    copy: () => copyText(makeText(), 'Text copiat.'),
    reset: () => {
      const old = JSON.stringify(state);
      undo = [];
      redo = [];
      state = sanitize(
        Object.fromEntries(
          ['prices', 'priceMode', 'bought', 'tab', 'custom', 'builds', 'doc', 'extras', 'maxEur', 'help', 'txt', 'air', 'seen', 'need', 'space', 'energyRate', 'energyHours'].map(k => [
            k,
            state[k]
          ])
        )
      );
      isolate = false;
      if (api) api.select(null);
      applySkin();
      refresh();
      if (api) api.view('iso');
      toast('Tot restablert.', 'Desfés', () => {
        state = sanitize(JSON.parse(old));
        applySkin();
        refresh();
      });
    }
  };
  const HEAVY = new Set(['caseFinish', 'cablePalette', 'argbMode', 'scaleRef', 'thermalMode', 'showAntiSag']);
  function setView(patch) {
    Object.assign(state, patch);
    const k = Object.keys(patch);
    if (k.includes('theme')) applySkin();
    if (k.some(x => HEAVY.has(x))) draw3D();
    else if (api) api.sync(viewState());
    renderQuick();
    if (state.tab === 'view') {
      const y = $('body').scrollTop,
        a = document.activeElement && document.activeElement.id;
      renderView();
      $('body').scrollTop = y;
      if (a && $(a)) $(a).focus({ preventScroll: true });
    }
    save();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!e.target.closest('#pop') && !(b && b.dataset.act === 'info')) closePop();
    if (b && !b.disabled) {
      if (b.closest('label')) e.preventDefault();
      ACT[b.dataset.act](b.dataset.v, b.dataset, b);
      return;
    }
    const g = e.target.closest('#plan [data-role]');
    if (g && api) {
      api.select(g.dataset.role);
      toast(PART_ROLES.includes(g.dataset.role) ? find(g.dataset.role, state[g.dataset.role]).name : ROLES[g.dataset.role]);
    }
  }, { signal: SIG });
  document.addEventListener('change', e => {
    const d = e.target.dataset;
    if (tapEvent(e) || needsChange(e) || ownEvent(e) || updEvent(e) || shareEvent(e)) return;
    if (d.fil && d.fil !== 'q') {
      const F = fil(d.r),
        v = e.target.value;
      if (d.fil === 'fit') F.fit = e.target.checked;
      else if (/^f\d$/.test(d.fil)) F.f[+d.fil[1]] = v;
      else F[d.fil] = v;
      if (e.target.tagName === 'SELECT') e.target.classList.toggle('on', !!v);
      F.n = 24;
      renderOpts(d.r);
      return;
    }
    if (e.target.id === 'c-type') {
      adding.v = readForm();
      adding.err = '';
      keep(renderParts);
      $('c-type').focus({ preventScroll: true });
      return;
    }
    if (d.stock) {
      keep(() => change({ stock: e.target.checked }));
      return;
    }
    if (d.price !== undefined || d.ex) {
      softBudget();
      return;
    }
    if (d.sec) {
      const on = new Set(state.doc.sec);
      e.target.checked ? on.add(d.sec) : on.delete(d.sec);
      state.doc.sec = Object.keys(PDF_SECTIONS).filter(k => on.has(k));
      save();
      const id = e.target.id;
      keep(renderDocs);
      $(id).focus({ preventScroll: true });
      return;
    }
    if (d.doc) {
      state.doc[d.doc] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      save();
      return;
    }
    if (d.help) {
      state.help = e.target.checked;
      save();
      document.body.classList.toggle('nohelp', !state.help);
      return;
    }
    if (e.target.id === 'max-eur') {
      state.maxEur = clamp(+e.target.value || 0, 0, 100000);
      save();
      softBudget();
      return;
    }
    if (e.target.id === 'sel-pmode') {
      state.priceMode = e.target.value;
      save();
      keep(renderBudget);
      return;
    }
    if (e.target.id === 'tpl-role') {
      tplRole = e.target.value;
      keep(renderHelp);
      $('tpl-role').focus({ preventScroll: true });
      return;
    }
    if (e.target.id === 'imp-file' && e.target.files[0]) {
      e.target.files[0]
        .text()
        .then(t => {
          $('imp-txt').value = t.length < 200000 ? t : '';
          imp = parseParts(t);
          $('imp-out').innerHTML = impHtml();
        })
        .catch(() => toast("No s'ha pogut llegir el fitxer."));
      return;
    }
    if (d.cfg) keep(() => change({ [d.cfg]: e.target.value }));
    else if (d.view) setView({ [d.view]: e.target.value });
    else if (d.tog) setView({ [d.tog]: e.target.checked });
    else if (d.buy) {
      state.bought[d.buy] = e.target.checked;
      const line = e.target.closest('.bom');
      if (line) line.classList.toggle('done', e.target.checked);
      save();
      if (state.tab === 'budget') softBudget();
    } else if (d.slide === 'ambient' || d.slide === 'energyHours') {
      const y = $('body').scrollTop,
        id = e.target.id;
      renderReport();
      $('body').scrollTop = y;
      $(id).focus({ preventScroll: true });
      if (state.thermalMode) draw3D();
    } else if (e.target.id === 'inp-energy-rate') {
      state.energyRate = clamp(parseFloat(e.target.value) || 0.16, 0.01, 2);
      save();
      const y = $('body').scrollTop;
      renderReport();
      $('body').scrollTop = y;
    } else if (e.target.id === 'file' && e.target.files[0]) {
      e.target.files[0]
        .text()
        .then(t => {
          const j = JSON.parse(t);
          if (!j || j.app !== 'PC Builder 3D') throw 0;
          const n = sanitize(j.estat);
          undo.push(config());
          state = { ...n, tab: 'docs', seen: true };
          applySkin();
          refresh();
          if (api) api.view('iso');
          toast('Projecte obert.');
        })
        .catch(() => toast('Aquest fitxer no és un projecte de PC Builder 3D.'));
    }
  }, { signal: SIG });
  document.addEventListener('input', e => {
    const d = e.target.dataset;
    if (needsInput(e) || ownEvent(e) || updEvent(e) || shareEvent(e)) return;
    if (d.doc && e.target.type !== 'checkbox') {
      state.doc[d.doc] = e.target.value;
      save();
      return;
    }
    if (d.ex) {
      const x = state.extras[+d.k];
      if (d.ex === 'n') x.n = e.target.value.slice(0, 60);
      else x.v = Math.max(0, parseFloat(e.target.value) || 0);
      $('bom-tot').textContent = euro(budget(state, P).total);
      save();
      return;
    }
    if (d.dq) {
      DK.q = e.target.value;
      DK.n = 8;
      diskOpts();
      return;
    }
    if (e.target.id === 'gq') {
      clearTimeout(searchAll.t);
      searchAll.t = setTimeout(() => {
        if ($('gq')) $('gr').innerHTML = searchAll($('gq').value) || '<p class="note">Escriu el nom d\'una peça, una acció o un dubte.</p>';
      }, 110);
      return;
    }
    if (e.target.id === 'help-q') {
      helpQ = e.target.value;
      $('help-list').innerHTML = helpList();
      return;
    }
    if (d.fil === 'q') {
      const F = fil(d.r);
      F.q = e.target.value;
      F.n = 24;
      clearTimeout(renderOpts.t);
      renderOpts.t = setTimeout(() => renderOpts(d.r), 120);
      return;
    }
    if (d.slide) {
      state[d.slide] = +e.target.value;
      $(e.target.id + '-v').textContent = FMT[d.slide](state[d.slide]);
      if (d.slide === 'explode' && $('rng-explode') && e.target.id !== 'rng-explode') {
        $('rng-explode').value = state.explode;
        $('rng-explode-v').textContent = FMT.explode(state.explode);
      }
      if (api && (d.slide === 'explode' || d.slide === 'clipPos')) {
        api.sync(viewState());
        if (d.slide === 'explode') {
          renderQuick();
          api.view('iso');
        }
      }
      save();
    } else if (d.price) {
      const v = parseFloat(e.target.value);
      if (v > 0) state.prices[d.price] = v;
      else delete state.prices[d.price];
      $('bom-tot').textContent = euro(budget(state, P).total);
      save();
    }
  }, { signal: SIG });
  // Dreceres: no actuen mentre s'escriu ni amb un diàleg obert
  const KEYS = {
    f: () => ACT.fit(),
    e: () => ACT.explode(),
    x: () => ACT.tog('xray'),
    c: () => ACT.tog('showDims'),
    m: () => ACT.measure(),
    p: () => ACT.pins(),
    a: () => ACT.tog('showFlow'),
    t: () => ACT.tog('thermalMode'),
    v: () => ACT.tog('showGlass'),
    r: () => ACT.turn(),
    g: () => (guide < 0 ? ACT.guide('0') : ACT.gend()),
    '/': () => ACT.search(),
    '?': () => ACT.help()
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (closePop() || $('dlg').open) return;
      if (guide >= 0) return ACT.gend();
      if (api && api.mode.measure) return setMode({ measure: false });
      if (api && api.selected) api.select(null);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      return ACT.search();
    }
    if (e.ctrlKey || e.metaKey || e.altKey || $('dlg').open || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (/^[1-6]$/.test(e.key) && api) {
      api.view(['iso', 'side', 'front', 'top', 'right', 'back'][e.key - 1]);
      return;
    }
    const f = KEYS[e.key.toLowerCase()];
    if (f && (api || '/?'.includes(e.key))) {
      e.preventDefault();
      f();
    }
  }, { signal: SIG });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) {
      e.preventDefault();
      e.shiftKey ? ACT.redo() : ACT.undo();
    }
  }, { signal: SIG });

  $('body').addEventListener('scroll', closePop, { passive: true, signal: SIG });
  addEventListener('resize', closePop, { signal: SIG });
  $('dlg').addEventListener('click', e => {
    if (e.target === $('dlg')) closeDlg();
  }, { signal: SIG });

  /* ---- arrencada: la interfície funciona encara que el 3D no carregui ---- */
  const loadScript = src =>
    new Promise((ok, ko) => {
      const s = document.createElement('script'),
        t = setTimeout(() => {
          s.remove();
          ko();
        }, 15000);
      s.src = src;
      s.onload = () => {
        clearTimeout(t);
        window.THREE ? ok() : ko();
      };
      s.onerror = () => {
        clearTimeout(t);
        ko();
      };
      document.head.append(s);
    });

  async function start3D() {
    if (!window.THREE)
      for (const u of [
        'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
        'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
        'https://unpkg.com/three@0.128.0/build/three.min.js'
      ]) {
        try {
          await loadScript(u);
          break;
        } catch (_) {}
      }
    const fail = why => {
      api = null;
      $('scene').hidden = true;
      no3D = true;
      ['quick', 'big', 'nav', 'over'].forEach(k => {
        $(k).hidden = true;
      });
      $('load').hidden = false;
      $('load').innerHTML = `<div>${why}</div>${planSVG(P, false)}`;
    };
    if (!window.THREE) return fail("No s'ha pogut descarregar el motor 3D. Revisa la connexió. Mentrestant, aquí tens el plànol.");
    try {
      if (document.fonts) await Promise.race([Promise.all([document.fonts.load('600 40px "Barlow Semi Condensed"')]), new Promise(r => setTimeout(r, 1200))]);
    } catch (_) {}
    try {
      api = createScene($('scene'), $('labels'), {
        onSelect: r => {
          if (!r && isolate) {
            isolate = false;
            draw3D();
          }
          renderCard();
        },
        temp: () => temps().cpu,
        guideOrder: GUIDE,
        onMeasure: m => {
          measured = m;
          renderQuick();
        },
        onCam: (th, ph) => {
          $('cb').style.transform = `rotateX(${(ph * 57.2958 - 90).toFixed(1)}deg) rotateY(${(-th * 57.2958).toFixed(1)}deg)`;
        },
        canDrag: canDragItem,
        onDragMove: (id, d) => {
          const k = $('tip'),
            a = ['endavant', 'amunt', 'cap al vidre'];
          k.hidden = false;
          k.textContent = d.map((v, i) => (v ? `${a[i]} ${v > 0 ? '+' : '−'}${Math.abs(v)} mm` : '')).filter(Boolean).join(', ') || '0 mm';
          k.style.transform = 'translate(12px,12px)';
        },
        onDrag: (id, d) => {
          $('tip').hidden = true;
          cardOff = false;
          moveBy(id, d);
        },
        onHover: (r, x, y) => {
          const t = $('tip');
          if (!r) {
            t.hidden = true;
            return;
          }
          const o = r === 'case' ? find('case', state.case).name : `${itemKind(r)}: ${itemName(r)}`;
          if (t.textContent !== o) t.textContent = o;
          t.hidden = false;
          const b = $('stage').getBoundingClientRect();
          t.style.transform = `translate(${Math.min(x - b.left + 14, b.width - t.offsetWidth - 8)}px,${y - b.top + 16}px)`;
        },
        onLost: () => toast("La targeta gràfica s'ha reiniciat. Recarrega la pàgina si no torna.")
      });
    } catch (e) {
      console.error(e);
      return fail('Aquest navegador no té WebGL actiu, i el 3D el necessita. Aquí tens el plànol.');
    }
    $('scene').addEventListener(
      'pointerdown',
      () => {
        cardOff = false;
      },
      { capture: true, signal: SIG }
    );
    applySkin();
    $('load').hidden = true;
    initTap();
    renderQuick();
    window.__pc = {
      api,
      get state() {
        return state;
      },
      get P() {
        return P;
      },
      ACT,
      change,
      temps,
      budget,
      selfTest,
      CATALOG,
      PART_ROLES,
      TEMPLATES,
      solve,
      propose,
      cover,
      qr: qrMatrix,
      shareUrl,
      shareCode,
      get own() {
        return OWN;
      },
      readTariff,
      cleanOwn,
      recs,
      adapt,
      steps: STEPS,
      setLang,
      savings,
      parseParts,
      importParts,
      SAVE,
      sanitize,
      get cfg() {
        return config();
      },
      toForm: (r, x) => TO_FORM[r](x),
      readPart,
      tpl: templateCsv,
      code: shareCode,
      openCode
    };
  }
  function stored(k) {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch (_) {
      return null;
    }
  }
  function start(snap) {
    OWN = cleanOwn((snap && snap.own) || stored(OKEY) || fromOld(stored(OLDKEY)));
    loadUpd();
    state = sanitize((snap && snap.state) || stored(KEY));
    applyCatalog();
    document.body.dataset.skin = skinName();
    refresh(false);
    initGrip();
    start3D();
    initWeb();
    autoUpd();
    if (snap && snap.pf) ACT.prefs();
  }
  // Canvia d'idioma sense recarregar la pàgina: desmunta el programa i el torna a obrir amb l'altra taula de textos
  function setLang(l) {
    if (l === LANG) return;
    save();
    saveOwn();
    clearInterval(playing);
    themeWatch.disconnect();
    const snap = JSON.parse(JSON.stringify({ state, own: OWN })),
      pf = $('dlg').open;
    if ($('dlg').open) $('dlg').close();
    if (api) api.destroy();
    BOOT.go(l, { ...snap, pf });
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot && !BOOT.snap) hot.snapshot(() => window.__pcSnap());
  window.__pcSnap = () => ({ state, own: OWN, lang: LANG });
  if (BOOT.snap) start(BOOT.snap);
  else if (hot && hot.ready) hot.ready(start);
  else start(hot && hot.data);
  if (window.claude && window.claude.use)
    window.claude
      .use('downloads')
      .then(d => {
        downloads = d;
      })
      .catch(() => {});
}
