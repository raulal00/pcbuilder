/* ============================================================
   4b · DOCUMENTS
   Escriptors mínims de ZIP i d'Excel (sense biblioteques) i el contingut
   de cada document. Tot surt de P (muntatge resolt), temps() i budget().
   ============================================================ */
const utf8 = t => new TextEncoder().encode(t),
  bytesOf = async d => (typeof d === 'string' ? utf8(d) : d instanceof Blob ? new Uint8Array(await d.arrayBuffer()) : d instanceof ArrayBuffer ? new Uint8Array(d) : d);
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = u => {
  let c = 0xffffffff;
  for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
// ZIP sense compressió. files: [[nom, contingut], …]
async function zip(files) {
  const now = new Date(),
    dt = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1),
    dd = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(),
    parts = [],
    dir = [];
  let off = 0;
  const hdr = (sig, n, f) => {
    const d = new DataView(new ArrayBuffer(n));
    d.setUint32(0, sig, true);
    f(d);
    return new Uint8Array(d.buffer);
  };
  for (const [name, data] of files) {
    const nm = utf8(name),
      u = await bytesOf(data),
      crc = crc32(u),
      common = (d, o) => {
        d.setUint16(o, 0x800, true);
        d.setUint16(o + 4, dt, true);
        d.setUint16(o + 6, dd, true);
        d.setUint32(o + 8, crc, true);
        d.setUint32(o + 12, u.length, true);
        d.setUint32(o + 16, u.length, true);
        d.setUint16(o + 20, nm.length, true);
      };
    parts.push(
      hdr(0x04034b50, 30, d => {
        d.setUint16(4, 20, true);
        common(d, 6);
      }),
      nm,
      u
    );
    const at = off;
    dir.push(
      hdr(0x02014b50, 46, d => {
        d.setUint16(4, 20, true);
        d.setUint16(6, 20, true);
        common(d, 8);
        d.setUint32(42, at, true);
      }),
      nm
    );
    off += 30 + nm.length + u.length;
  }
  const size = dir.reduce((a, u) => a + u.length, 0);
  return new Blob(
    [
      ...parts,
      ...dir,
      hdr(0x06054b50, 22, d => {
        d.setUint16(8, files.length, true);
        d.setUint16(10, files.length, true);
        d.setUint32(12, size, true);
        d.setUint32(16, off, true);
      })
    ],
    { type: 'application/zip' }
  );
}
// Excel. sheets: [{ n:nom, w:[amplades], r:[[cel·la, …], …] }] · cel·la: text, número, { f:'fórmula', v:valor, s:estil } o { v, s }
const XS = { txt: 0, head: 1, eur: 2, tot: 3, wrap: 4, title: 5, bold: 6 };
const colName = i => (i >= 26 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + (i % 26));
function xlsx(sheets) {
  const x = t =>
      String(t)
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
        .replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
    H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
    RN = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const cell = (c, r, i) => {
    if (c === '' || c == null) return '';
    const o = typeof c === 'object' ? c : { v: c },
      ref = `${colName(i)}${r + 1}`,
      s = o.s ? ` s="${o.s}"` : '';
    return o.f
      ? `<c r="${ref}"${s}><f>${x(o.f)}</f><v>${o.v ?? 0}</v></c>`
      : typeof o.v === 'number'
        ? `<c r="${ref}"${s}><v>${o.v}</v></c>`
        : `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${x(o.v)}</t></is></c>`;
  };
  const f = [
    [
      '[Content_Types].xml',
      `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`
    ],
    [
      '_rels/.rels',
      `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RN}/officeDocument" Target="xl/workbook.xml"/></Relationships>`
    ],
    [
      'xl/workbook.xml',
      `${H}<workbook xmlns="${NS}" xmlns:r="${RN}"><sheets>${sheets.map((s, i) => `<sheet name="${x(s.n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`
    ],
    [
      'xl/_rels/workbook.xml.rels',
      `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${RN}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${RN}/styles" Target="styles.xml"/></Relationships>`
    ],
    [
      'xl/styles.xml',
      `${H}<styleSheet xmlns="${NS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00\\ &quot;€&quot;"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EBF7"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top style="thin"><color auto="1"/></top><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="1" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/></cellXfs></styleSheet>`
    ],
    ...sheets.map((s, i) => [
      `xl/worksheets/sheet${i + 1}.xml`,
      `${H}<worksheet xmlns="${NS}"><sheetViews><sheetView workbookViewId="0"${i ? '' : ' tabSelected="1"'}>${s.fix ? `<pane ySplit="${s.fix}" topLeftCell="A${s.fix + 1}" activePane="bottomLeft" state="frozen"/>` : ''}</sheetView></sheetViews><cols>${s.w.map((w, k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.r.map((r, k) => `<row r="${k + 1}">${r.map((c, q) => cell(c, k, q)).join('')}</row>`).join('')}</sheetData></worksheet>`
    ])
  ];
  return zip(f);
}

/* ---- contingut comú ---- */
// Eines i precaucions de cada pas de GUIDE, en el mateix ordre
const STEP_X = [
  ["Tornavís d'estrella (PH2)", 'Deixa el vidre pla sobre una tela. Si toca rajola pel cantell, es pot trencar.'],
  ['PH2 i els quatre cargols de rosca gruixuda', 'Interruptor en 0 i cable de corrent desendollat.'],
  ["PH1 per a l'SSD i PH2 per a la resta", 'El processador hi entra sol pel seu pes. Si cal prémer, està mal orientat.'],
  ["PH2 i pasta tèrmica, la mida d'un pèsol", 'Treu el plàstic protector de la base abans de posar-lo.'],
  ['PH2 i quatre cargols per ventilador', "Estreny just fins que no balli: el plàstic s'esberla."],
  ['PH2 i dos cargols', 'Aguanta la targeta fins que estigui cargolada.'],
  ['Brides o veta adhesiva', "Fes servir només els cables que venen amb la teva font. Els d'una altra poden cremar peces."],
  ['Monitor, teclat i cable de corrent', 'Si no dona imatge, torna a prémer la memòria i revisa els connectors EPS.']
];
const startList = (p, t) => [
  [
    "Abans d'engegar",
    [
      'Els connectors de 24 pins i EPS estan entrats fins al clic.',
      ...(p.g.none || p.g.noPlug ? [] : [`El connector ${p.g.plug} de la gràfica està entrat fins al fons i el cable surt recte.`]),
      'Cap cable toca les pales dels ventiladors.',
      p.g.none ? 'El monitor està connectat a la placa base.' : 'El monitor està connectat a la gràfica, no a la placa.',
      "L'interruptor de la font és a la posició 1."
    ]
  ],
  [
    'La primera vegada',
    [
      p.mb.ddr === 5
        ? "Amb memòria DDR5, la primera arrencada pot trigar uns minuts amb la pantalla negra. No l'aturis."
        : 'La primera arrencada pot reiniciar-se un parell de vegades mentre ajusta la memòria.',
      `A la BIOS surten el processador, els ${p.r.gb} GB de memòria i l'SSD.`,
      'Tots els ventiladors giren, també el del processador o la bomba.'
    ]
  ],
  [
    'A la BIOS',
    [
      `Activa el perfil de memòria ${p.cpu.socket[0] === 'A' ? 'EXPO o DOCP' : 'XMP'}${p.r.mts ? ` (${p.r.mts} MT/s)` : ''}.`,
      'Comprova que Resizable BAR estigui activat.',
      'Posa els ventiladors de caixa en mode PWM, amb una corba suau.',
      'Si la placa és més antiga que el processador, actualitza la BIOS.'
    ]
  ],
  [
    'Al sistema operatiu',
    [
      'Instal·la els controladors de la gràfica, el xipset i la xarxa des del web del fabricant.',
      `Fes un quart d'hora de prova amb càrrega. S'esperen uns ${t.cpu} °C al processador${p.g.none ? '' : ` i ${t.gpu} °C a la gràfica`}, amb ${t.amb} °C a l'habitació.`,
      "Si passes molt d'aquests valors, revisa el sentit dels ventiladors i la pasta tèrmica."
    ]
  ]
];
const marginList = p => {
  const M = p.m,
    l = [
      ...(p.g.none
        ? []
        : [
            ['gpu', 'Llargada de la gràfica', M.gpuLen, 10, 0, 80],
            ['gpu', p.c.riser ? 'Lloc per corbar el cable de la gràfica' : 'Cable de la gràfica fins al vidre', M.bend, 30, 25, 70],
            ['gpu', p.c.riser ? 'Aire davant la gràfica' : 'Aire sota la gràfica', M.gpuBelow, p.c.riser ? 12 : 20, 0, 110]
          ]),
      ['cooler', p.co.type === 'aio' ? (p.c.riser ? 'Alçada de la bomba' : 'Bomba fins al vidre') : p.c.riser ? 'Alçada del dissipador' : 'Dissipador fins al vidre', M.cooler, 3, 0, 60],
      ['psu', 'Llargada de la font', M.psu, 0, 0, 120]
    ];
  if (M.gpuThick !== null) l.splice(1, 0, ['gpu', 'Gruix de la gràfica', M.gpuThick, 0, 0, 60]);
  if (M.psuCable !== null) l.push(['psu', 'Cables entre font i gràfica', M.psuCable, 18, 8, 80]);
  if (M.ram !== null) l.push(['ram', 'Memòria sota el dissipador', M.ram, 0, p.co.raise ? -99 : 0, 40]);
  return l;
};
const pressureText = t =>
  t.pa > 0.5
    ? 'Pressió positiva: entra més aire del que extreuen els ventiladors, la resta surt per les reixes i hi entra menys pols.'
    : t.pa < -0.5
      ? "Pressió negativa: s'extreu més aire del que s'impulsa, i el que falta entra per les reixes sense filtre i porta més pols."
      : 'Entrada i sortida estan equilibrades.';
const partRows = p =>
  PART_ROLES.flatMap(r => {
    const o = find(r, state[r]),
      n = p.fans.length;
    if (r === 'storage') return p.drives.map(d => [d.i < 0 ? ROLES[r] : DRIVE_KIND[d.kind], d.x.name, `${spec(r, d.x)}. ${d.where}`]);
    return [r === 'fan' ? [ROLES[r], n ? `${n} de caixa` : 'Cap', [...new Set(p.fans.map(f => f.m.name))].join(', ') || '–'] : [ROLES[r], o.name, spec(r, o)]];
  });
function fanRows(p, t) {
  const L = Object.keys(p.plan)
    .map(k => [k, p.fans.filter(f => f.part === k)])
    .filter(q => q[1].length)
    .map(([k, f]) => {
      const q = t.byPos.find(x => x.k === k && !x.rad);
      return [POS_NAME[k].split(',')[0], `${f.length} × ${[...new Set(f.map(z => z.m.name))].join(' / ')}`, f[0].flow === 'in' ? 'entra' : 'surt', airText(q ? q.q : 0)];
    });
  if (p.rad) {
    const q = t.byPos.find(x => x.rad);
    L.push([POS_NAME[q.k].split(',')[0], `Radiador de ${p.co.size} mm`, q.flow === 'in' ? 'entra' : 'surt', airText(q.q)]);
  }
  return L.length ? L : [['Cap', '–', '–', '–']];
}
const connRows = p => {
  const n = p.fans.length;
  return [
    ['24 pins', 'Placa base, costat dret (ATX_PWR)', `${p.len.atx} mm`],
    [p.cpu.ppt > 200 ? 'EPS de 8 pins, dos' : 'EPS de 8 pins', "Placa base, a dalt a l'esquerra (CPU_PWR)", `${p.len.eps} mm`],
    ...(p.g.none || p.g.noPlug ? [] : [[p.g.plug, `Gràfica. Entra'l fins al fons${p.ps.hp === 0 && p.g.plug === '12V-2x6' ? ", amb l'adaptador" : ''}`, `${p.len.gpu} mm`]]),
    p.co.type === 'aio' ? ['Bomba i ventiladors del radiador', 'AIO_PUMP i CPU_FAN', '–'] : ['Ventilador del dissipador', 'CPU_FAN', '–'],
    ...(n ? [[n === 1 ? 'Ventilador de caixa' : `${n} ventiladors de caixa`, n > 4 ? 'CHA_FAN amb un concentrador (hub) PWM' : 'CHA_FAN, de quatre pins', '–']] : []),
    ...(p.fans.some(f => f.m.rgb) || p.r.rgb ? [['Il·luminació ARGB', 'ADD_GEN2 de 3 pins i 5 V, mai al de 12 V', '–']] : []),
    ['Botó, USB i àudio de la caixa', 'F_PANEL, USB_C, USB_3 i AAFP', '–'],
    ...p.drives.filter(d => d.slot).map(d => [`SSD M.2 de ${tbText(d.x.tb)}`, `M2_${d.slot}${d.slot === 1 ? ', la més propera al processador' : ''}, Gen${d.gen}`, '–']),
    ...(p.dr.sata.used ? [[`${p.dr.sata.used} ${p.dr.sata.used === 1 ? 'cable' : 'cables'} SATA de dades`, `De ${p.drives.filter(d => d.port).map(d => d.x.name).join(', ')} als ports SATA de la placa`, '–'], ['Corrent SATA', `Un cable de la font. N'hi ha prou amb un per a quatre discos si estan junts`, '–']] : [])
  ];
};

/* ---- imatges ---- */
const VIEW_NAMES = { iso: 'Vista general', side: 'Costat del vidre', front: 'Davant', rear: 'Darrere', top: 'Des de dalt', right: 'Costat dret' };
const svgCanvas = (svg, W) =>
  new Promise((ok, ko) => {
    const [w, h] = svg
        .match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
        .slice(1)
        .map(Number),
      im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = Math.round((W * h) / w);
      const x = c.getContext('2d');
      x.fillStyle = '#0f4a86';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(im, 0, 0, c.width, c.height);
      ok(c);
    };
    im.onerror = () => ko(new Error("no s'ha pogut dibuixar el plànol"));
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${w}" height="${h}" `));
  });
const pngOf = c => new Promise((ok, ko) => c.toBlob(b => (b ? ok(b) : ko(new Error('imatge massa gran per a aquest dispositiu'))), 'image/png'));
// Fa imatges amb la pell clara i ho torna a deixar tot com estava
function withStudio(f) {
  const sk = skinName(),
    sel = api.selected,
    iso = isolate;
  isolate = false;
  if (sel) api.select(null, true);
  if (sk !== 'studio') api.skin('studio');
  if (sk !== 'studio' || state.thermalMode || iso) api.build(P, { ...state, isolate: false, skin: 'studio', thermalMode: false, explode: 0 }, null);
  try {
    return f();
  } finally {
    if (sk !== 'studio') api.skin(sk);
    draw3D();
    renderCard();
  }
}

/* ---- documents ---- */
const DOC_DEFAULT = { sec: Object.keys(PDF_SECTIONS), title: '', author: '', notes: '', paper: 'a4', noPrice: false, hq: false, img: '1920', bg: 'studio' };
function cleanDoc(d) {
  const o = { ...DOC_DEFAULT, ...(d && typeof d === 'object' ? d : {}) };
  o.sec = Array.isArray(o.sec) ? Object.keys(PDF_SECTIONS).filter(k => o.sec.includes(k)) : DOC_DEFAULT.sec;
  ['title', 'author', 'notes'].forEach(k => {
    o[k] = String(o[k] || '').slice(0, k === 'notes' ? 1200 : 80);
  });
  if (o.paper !== 'letter') o.paper = 'a4';
  o.noPrice = !!o.noPrice;
  o.hq = !!o.hq;
  if (!['screen', '1920', '3840'].includes(o.img)) o.img = '1920';
  if (!['studio', 'white', 'none'].includes(o.bg)) o.bg = 'studio';
  return Object.fromEntries(Object.keys(DOC_DEFAULT).map(k => [k, o[k]]));
}
async function makePdf(sec = state.doc.sec) {
  const p = P,
    t = temps(),
    D = state.doc,
    has = k => sec.includes(k),
    k = D.hq ? 1.6 : 1,
    q = D.hq ? 0.92 : 0.86,
    list = [],
    S = { views: [], steps: [] };
  const add = (o, f) => list.push([{ ...o, w: Math.round(o.w * k), h: Math.round(o.h * k), q }, f]);
  if (has('cover') || !sec.length)
    add({ view: 'iso', w: 1200, h: 780, zoom: 0.98 }, x => {
      S.hero = x;
    });
  if (has('views'))
    [
      ['iso', 'Vista general'],
      ['side', 'Costat del vidre'],
      ['front', 'Davant'],
      ['rear', 'Darrere'],
      ['right', 'Costat dret, amb els cables', { guide: 6 }],
      ['iso', 'Peces separades', { explode: 62 }]
    ].forEach(([v, n, o]) => add({ view: v, w: 760, h: 560, zoom: 1, ...o }, x => S.views.push(Object.assign(x, { t: n }))));
  if (has('steps'))
    GUIDE.forEach((g, i) =>
      add({ view: 'iso', guide: i, w: 420, h: 420, zoom: 1.02 }, x => S.steps.push(Object.assign(x, { t: g.t, d: g.d(p), e: STEP_X[i][0], c: STEP_X[i][1] })))
    );
  if (list.length) {
    // Sense motor 3D, l'informe surt igualment, amb els textos i sense imatges
    if (!api) list.forEach(([, f]) => f({}));
    else withStudio(() => api.shots(list.map(x => x[0])).forEach((im, i) => list[i][1](im)));
  }
  let plan = null;
  if (has('plan')) {
    const c = await svgCanvas(planSVG(p, false), D.hq ? 2400 : 1600);
    plan = { url: c.toDataURL('image/jpeg', q + 0.04), w: c.width, h: c.height };
  }
  return buildPdf({
    ...D,
    own: OWN,
    url: shareUrl(),
    qr: (() => {
      const M = shareUrl() && qrMatrix(shareUrl());
      return M ? { n: M.length, runs: qrRuns(M) } : null;
    })(),
    size: `${dec(p.c.W)} × ${dec(p.c.H)} × ${dec(p.c.L)} mm (amplada, alçada, fons), ${dec(p.m.volume.toFixed(1))} L`,
    cover: state.need.uses.map(u => [USES[u].n, R(cover(u, state.need, powerOf(p.cpu, p.g, p.r.gb)).v * 100)]),
    sec,
    P: p,
    t,
    budget: budget(state, p),
    shots: S,
    plan,
    parts: partRows(p),
    fans: fanRows(p, t),
    apart: aPart(),
    psuText: `${p.pos.n}. Ventilador ${fanText(p.pos, p.psuDir).toLowerCase()}. ${p.pos.tip}${p.pos.acc ? ` Cal: ${p.pos.acc}.` : ''}`,
    heat: heatRows(t),
    margins: marginList(p).map(m => m.slice(1, 5)),
    start: startList(p, t),
    flows: t.byPos.map(x => [`${POS_NAME[x.k].split(',')[0]}${x.rad ? ', radiador' : ''}`, x.flow === 'in' ? 'entren' : 'surten', airText(x.q)]),
    pressure: pressureText(t),
    conn: connRows(p),
    load: WORKLOADS[state.workload].label,
    date: new Date().toLocaleDateString('ca-ES')
  });
}
function makeXlsx() {
  const p = P,
    t = temps(),
    B = budget(state, p),
    no = state.doc.noPrice,
    D = state.doc,
    H = a => a.map(v => ({ v, s: XS.head })),
    n0 = 4,
    L = B.rows.length;
  const money = [
    [{ v: D.title || `Pressupost · ${p.c.name}`, s: XS.title }],
    [`Preus amb IVA vistos el ${PRICE_DATE}. Canvien cada dia.`],
    [],
    H(['Tipus', 'Peça', 'Unitats', 'Preu per unitat', 'Subtotal', 'Origen del preu', 'PVP oficial', 'Ja el tinc', 'Referència', 'EAN']),
    ...B.rows.map((r, i) => [
      r.role,
      r.name,
      r.q,
      r.stock ? { v: 0, s: XS.eur } : r.unit ? { v: r.unit, s: XS.eur } : '',
      { f: `C${n0 + i + 1}*D${n0 + i + 1}`, v: r.unit * r.q, s: XS.eur },
      r.src,
      r.pvp || '',
      r.have ? 'Sí' : '',
      (!r.stock && r.x && r.x.mpn) || '',
      (!r.stock && r.x && r.x.ean) || ''
    ]),
    ['', { v: 'Total', s: XS.bold }, { v: '', s: XS.bold }, { v: '', s: XS.bold }, { f: `SUM(E${n0 + 1}:E${n0 + L})`, v: B.total, s: XS.tot }],
    ['', 'Et queda per comprar', '', '', { f: `E${n0 + L + 1}-SUMIF(H${n0 + 1}:H${n0 + L},"Sí",E${n0 + 1}:E${n0 + L})`, v: B.left, s: XS.eur }]
  ];
  const sheets = [
    ...(no ? [] : [{ n: 'Pressupost', w: [16, 44, 9, 16, 14, 46, 40, 11, 24, 17], r: money, fix: 4 }]),
    {
      n: 'Peces',
      w: [16, 44, 80],
      r: [
        H(['Tipus', 'Peça', 'Característiques']),
        ...partRows(p),
        [],
        H(['Posició', 'Ventiladors', 'Sentit i cabal']),
        ...fanRows(p, t).map(f => [f[0], f[1], `${f[2]} ${f[3]}`]),
        [],
        ['Font', p.pos.n, fanText(p.pos, p.psuDir)]
      ],
      fix: 1
    },
    {
      n: 'Compatibilitat',
      w: [12, 34, 16, 100],
      r: [
        H(['Resultat', 'Comprovació', 'Valor', 'Detall']),
        ...p.checks.map(c => [{ crit: 'Error', warn: 'Avís', info: 'Nota', ok: 'Correcte' }[c.level], c.title, c.value, { v: c.detail, s: XS.wrap }]),
        [],
        H(['', 'Marge', 'mm', '']),
        ...marginList(p).map(m => ['', m[1], m[2]])
      ],
      fix: 1
    },
    {
      n: 'Temperatures',
      w: [34, 14, 14, 14],
      r: [
        H(['Ús', 'Processador °C', 'Gràfica °C', 'Soroll dB']),
        ...Object.entries(WORKLOADS).map(([k, w]) => {
          const q = thermal(p, k, state.ambient);
          return [w.label, q.cpu, q.gpu, q.noise];
        }),
        [],
        [`Habitació a ${state.ambient} °C. Valors estimats.`],
        [],
        H([`Minuts (${WORKLOADS[state.workload].label.toLowerCase()})`, 'Processador °C', 'Gràfica °C', 'Aire °C']),
        ...t.series.map(q => q.map(v => Math.round(v * 10) / 10)),
        [],
        H(['Balanç de calor', 'Valor']),
        ...heatRows(t).map(q => [q[0], q[1]])
      ]
    }
  ];
  return xlsx(sheets);
}
function makeText() {
  const p = P,
    t = temps(),
    B = budget(state, p),
    D = state.doc,
    no = D.noPrice;
  return [
    `# ${D.title || `PC amb ${p.g.short} i ${p.cpu.name}`}`,
    '',
    ...(D.notes ? [D.notes, ''] : []),
    no ? '| Tipus | Peça | Unitats |' : '| Tipus | Peça | Unitats | Preu |',
    no ? '|---|---|---|' : '|---|---|---|---|',
    ...B.rows.map(r => `| ${r.role} | ${r.name} | ${r.q} |${no ? '' : ` ${r.stock ? 'inclòs' : r.unit ? euro(r.unit * r.q) : 'sense preu'} |`}`),
    ...(no ? [] : ['', `**Total aproximat: ${euro(B.total)}** (preus vistos el ${PRICE_DATE}, amb IVA${B.missing ? `; falten ${B.missing} preus` : ''})`]),
    ...(aPart().length ? ['', `Et caldrà a part: ${aPart().map(a => a[0]).join('; ')}.`] : []),
    '',
    `- Compatibilitat: ${p.crit ? `${p.crit} ${p.crit === 1 ? 'error' : 'errors'}` : p.warn ? `${p.warn} ${p.warn === 1 ? 'avís' : 'avisos'}` : 'tot encaixa'}`,
    `- Consum en ${WORKLOADS[state.workload].label.toLowerCase()}: ${t.pw.total} W`,
    `- Temperatures estimades: processador ${t.cpu} °C, gràfica ${t.gpu} °C, amb ${t.amb} °C a l'habitació`,
    `- Font: ${p.pos.n}`,
    `- Volum: ${dec(p.m.volume.toFixed(1))} L`,
    ''
  ].join('\n');
}
const makeCsv = () => {
  const no = state.doc.noPrice,
    q = v => `"${String(v).replace(/"/g, '""')}"`;
  return (
    '\ufeff' +
    [
      no ? ['Tipus', 'Peça', 'Unitats', 'Referència', 'EAN'] : ['Tipus', 'Peça', 'Unitats', 'Preu per unitat (€)', 'Origen del preu', 'Referència', 'EAN'],
      ...budget(state, P).rows.map(r => [...(no ? [r.role, r.name, r.q] : [r.role, r.name, r.q, r.stock ? '0' : dec(r.unit || ''), r.src]), (!r.stock && r.x && r.x.mpn) || '', (!r.stock && r.x && r.x.ean) || ''])
    ]
      .map(r => r.map(q).join(';'))
      .join('\r\n')
  );
};
const makeProject = () => JSON.stringify({ app: 'PC Builder 3D', versio: VERSION, data: new Date().toISOString().slice(0, 10), estat: state }, null, 2);
async function makeImage() {
  const D = state.doc,
    cv = $('scene'),
    a = cv.clientWidth / cv.clientHeight,
    w = D.img === 'screen' ? cv.width : +D.img,
    h = Math.round(w / a),
    sk = skinName();
  const go = () =>
    api.shots([
      {
        view: 'now',
        w,
        h,
        png: true,
        zoom: 1,
        bg: D.bg === 'none' ? 'none' : D.bg === 'white' ? '#ffffff' : sk === 'dark' ? '#232528' : sk === 'blueprint' ? '#114c8c' : '#dcdcd8',
        explode: state.explode,
        st: Object.fromEntries(Object.keys(VIEW_DEFAULTS).map(k => [k, state[k]]))
      }
    ])[0];
  return pngOf(go().cv);
}
async function makeViews() {
  const V = Object.entries(VIEW_NAMES),
    im = withStudio(() => api.shots(V.map(([v]) => ({ view: v, w: 1600, h: 1200, zoom: 1, q: 0.92 }))));
  return V.map(([v, n], i) => [`${i + 1} ${n}.jpg`, Uint8Array.from(atob(im[i].url.split(',')[1]), c => c.charCodeAt(0))]);
}
const planPng = async () => pngOf(await svgCanvas(planSVG(P, false), 2600));
async function makeObj() {
  const r = api.exportOBJ();
  return {
    z: await zip([
      ['model.obj', r.data],
      ['model.mtl', r.mtl]
    ]),
    tris: r.tris
  };
}
async function makeAll() {
  const s = slug();
  return zip([
    [`${s}/informe.pdf`, await makePdf()],
    [`${s}/pressupost.xlsx`, await makeXlsx()],
    [`${s}/peces.csv`, makeCsv()],
    [`${s}/resum.md`, makeText()],
    [`${s}/planol.svg`, planSVG(P, false)],
    [`${s}/planol.png`, await planPng()],
    ...(await makeViews()).map(([n, d]) => [`${s}/vistes/${n}`, d]),
    [`${s}/projecte.json`, makeProject()]
  ]);
}

/* ---- codi per compartir ---- */
const b64 = t =>
    btoa(String.fromCharCode(...utf8(t)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, ''),
  unb64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
// PCB6: només els identificadors, separats per punts. És curt i dona un QR fàcil de llegir.
// Amb peces pròpies o ventiladors col·locats a mà cal el format llarg, PCB5.
const shortKeys = () => CONFIG_KEYS.filter(k => !['vent', 'mods', 'off'].includes(k));
const shareCode = () => {
  const s = config(),
    v = shortKeys().map(k => (Array.isArray(s[k]) ? s[k].join('_') || '0' : s[k] === true ? '1' : s[k] === false ? '0' : String(s[k])));
  const mod = s.mods && (Object.keys(s.mods.f).length || s.mods.p);
  if (!s.vent && !mod && !s.off.length && v.every(x => /^[\w-]*$/.test(x)) && !(s.disks || []).some(x => x.includes('_')) && !state.custom.some(x => s[x.role] === x.id || s.fan14 === x.id || s.disks.includes(x.id))) return `PCB6.${v.join('.')}`;
  const c = s,
    used = state.custom.filter(x => c[x.role] === x.id || c.fan14 === x.id || c.disks.includes(x.id));
  return 'PCB5.' + b64(JSON.stringify({ c, ...(used.length ? { u: used } : {}) }));
};
function readCode(txt) {
  const m = String(txt).match(/PCB([56])\.([\w.-]+)/);
  if (!m) throw new Error('No hi ha cap codi de muntatge. Ha de començar per «PCB».');
  let j;
  try {
    if (m[1] === '6') {
      const v = m[2].split('.');
      if (v.length < shortKeys().length) throw 0;
      j = { c: { vent: null, mods: null, off: [], ...Object.fromEntries(shortKeys().map((k, i) => [k, k === 'disks' ? v[i].split('_').filter(x => x && x !== '0') : k === 'stock' ? v[i] === '1' : k === 'trays' ? +v[i] : v[i]])) } };
    } else j = JSON.parse(unb64(m[2]));
  } catch (_) {
    throw new Error("El codi està incomplet. Torna'l a copiar sencer.");
  }
  if (!j || !j.c || typeof j.c !== 'object') throw new Error('El codi no és vàlid.');
  return j;
}
function openCode(txt) {
  const j = readCode(txt),
    extra = (Array.isArray(j.u) ? j.u : []).map(cleanCustom).filter(x => x && !state.custom.some(y => y.id === x.id)),
    n = sanitize({ ...state, disks: [], ...Object.fromEntries(CONFIG_KEYS.filter(k => k in j.c).map(k => [k, j.c[k]])), custom: [...state.custom, ...extra] }),
    lost = PART_ROLES.filter(r => n[r] !== j.c[r]);
  undo.push(config());
  redo = [];
  state = n;
  refresh();
  if (api) api.view('iso');
  return lost;
}

/* ---- pestanya ---- */
const docBtn = (a, t, v = '') => `<button type="button" class="btn" data-act="${a}" data-v="${v}">${t}</button>`;
function renderDocs() {
  const D = state.doc,
    on = k => D.sec.includes(k),
    cur = Object.keys(PDF_PRESETS).find(k => PDF_PRESETS[k][1].join() === D.sec.join()),
    row = (t, d, i, b) => `<div class="dr"><div><b>${t}${i ? I(i) : ''}</b><small>${d}</small></div><div class="db">${b}</div></div>`,
    tg = (id, k, l, i) => `<label for="${id}"><span>${l}${i ? I(i) : ''}</span><input type="checkbox" id="${id}" data-doc="${k}"${D[k] ? ' checked' : ''}></label>`;
  $('tab-docs').innerHTML = `
    ${buildsBlock()}
    <div><h2>Informe en PDF${I('seccions')}</h2><div class="scr">${Object.entries(PDF_PRESETS)
      .map(([k, [t]]) => `<button type="button" class="btn" data-act="preset" data-v="${k}" aria-pressed="${k === cur}">${t}</button>`)
      .join('')}</div>
      <div class="tg" style="margin-top:8px">${Object.entries(PDF_SECTIONS)
        .map(([k, t]) => `<label for="d-${k}">${t}<input type="checkbox" id="d-${k}" data-sec="${k}"${on(k) ? ' checked' : ''}></label>`)
        .join('')}</div>
      ${brandBlock()}
      <details class="more2"${D.title || D.author || D.notes ? ' open' : ''}><summary>Portada i format${I('dades')}</summary><div class="fields one"><label class="f">Títol<input type="text" id="doc-title" data-doc="title" maxlength="80" autocomplete="off" placeholder="Projecte de PC" value="${esc(D.title)}"></label><label class="f">Autor o client<input type="text" id="doc-author" data-doc="author" maxlength="80" autocomplete="off" value="${esc(D.author)}"></label><label class="f">Notes<textarea id="doc-notes" data-doc="notes" rows="3" maxlength="1200">${esc(D.notes)}</textarea></label></div>
        <div class="fields" style="margin-top:12px"><label class="f">Paper<select id="doc-paper" data-doc="paper"><option value="a4">A4</option><option value="letter"${D.paper === 'letter' ? ' selected' : ''}>Carta (EUA)</option></select></label></div><div class="tg one" style="margin-top:6px">${tg('doc-hq', 'hq', "Imatges d'alta qualitat")}</div></details>
      <div class="tg one">${tg('doc-np', 'noPrice', 'Sense preus, a tots els documents', 'senseP')}</div>
      <div class="row"><button type="button" class="btn pri" data-act="save" data-v="pdf"${D.sec.length ? '' : ' disabled'}>Desa el PDF</button>${docBtn('save', 'Tot en un ZIP', 'all')}${I('paquet')}</div></div>
    <div><h2>Llistes i text</h2>${row('Excel', 'Pressupost amb fórmules, peces, comprovacions i temperatures', 'excel', docBtn('save', 'Desa', 'xlsx'))}${row('CSV', 'La llista de peces, per a qualsevol full de càlcul', '', docBtn('save', 'Desa', 'csv'))}${row('Text per a fòrums', 'Taula en Markdown amb el resum', '', docBtn('copy', 'Copia') + docBtn('save', 'Desa', 'md'))}${row('Auditoria', 'Totes les comprovacions en text pla', '', docBtn('save', 'Desa', 'txt'))}</div>
    <div><h2>Imatges i 3D</h2><div class="fields" style="margin-bottom:6px"><label class="f">Mida de la imatge<select id="doc-img" data-doc="img">${opts({ screen: 'La de la pantalla', 1920: '1920 px', 3840: '3840 px (4K)' }, D.img)}</select></label><label class="f">Fons<select id="doc-bg" data-doc="bg">${opts({ studio: 'El del tema', white: 'Blanc', none: 'Transparent' }, D.bg)}</select></label></div>
      ${row('Vista actual', 'Tal com la tens ara al 3D', '', docBtn('save', 'PNG', 'png'))}${row('Sis vistes', 'Un ZIP amb les imatges de tots els costats', '', docBtn('save', 'ZIP', 'views'))}${row('Model 3D', 'Surt el que es veu, en mm reals', 'model3d', docBtn('save', 'STL', 'stl') + docBtn('save', 'OBJ', 'obj'))}<p class="note" id="export-3d-status" style="margin-top:8px" hidden></p></div>
    <div><h2>Plànol acotat${I('cotes')}</h2><div id="plan">${planSVG(P, true)}</div><p class="note" style="margin:8px 0 10px">Toca una peça per seleccionar-la al 3D. Les que tenen error surten en vermell clar.</p><div class="two">${docBtn('save', 'Desa en PNG', 'planpng')}${docBtn('save', 'Desa en SVG', 'svg')}</div></div>
    <div><h2>Projecte${I('projecte')}</h2><div class="two">${docBtn('save', 'Desa el projecte', 'json')}${docBtn('import', 'Obre un projecte')}</div><input type="file" id="file" accept=".json,application/json" hidden>
      <h3 class="sub">Codi per compartir${I('codi')}</h3><div class="save"><input type="text" id="code-in" autocomplete="off" spellcheck="false" placeholder="Enganxa un codi PCB…" aria-label="Codi del muntatge">${docBtn('opencode', "Obre'l")}</div><p id="code-err" class="err" role="alert" hidden></p><div class="row">${docBtn('copycode', "Copia el codi d'aquest muntatge")}</div></div>`;
  fold('docs');
}
const SAVE = {
  pdf: async () => [`${slug()}-informe.pdf`, new Blob([await makePdf()], { type: 'application/pdf' })],
  all: async () => [`${slug()}-documents.zip`, await makeAll()],
  xlsx: async () => [`${slug()}.xlsx`, await makeXlsx()],
  csv: () => [`${slug()}-peces.csv`, makeCsv()],
  md: () => [`${slug()}.md`, makeText()],
  txt: () => [`${slug()}-auditoria.txt`, auditText()],
  png: async () => [`${slug()}.png`, await makeImage()],
  views: async () => [`${slug()}-vistes.zip`, await zip(await makeViews())],
  stl: () => {
    const r = api.exportSTL();
    saved3D(r.tris);
    return [`${slug()}.stl`, r.data];
  },
  obj: async () => {
    const r = await makeObj();
    saved3D(r.tris);
    return [`${slug()}-obj.zip`, r.z];
  },
  planpng: async () => [`${slug()}-planol.png`, await planPng()],
  svg: () => [`${slug()}-planol.svg`, planSVG(P, false)],
  json: () => [`${slug()}.json`, makeProject()]
};
const saved3D = n => {
  const e = $('export-3d-status');
  if (e) {
    e.hidden = false;
    e.textContent = `${n.toLocaleString('ca-ES')} triangles. L'STL va amb l'eix Z amunt; l'OBJ, amb l'eix Y.`;
  }
};
const NEED3D = new Set(['png', 'views', 'stl', 'obj', 'all']);
// Tots els documents passen per aquí: avisa mentre treballa i explica què falla
async function saveDoc(v, btn) {
  if (NEED3D.has(v) && !api) return toast('Aquest document necessita el motor 3D.');
  const txt = btn && btn.textContent;
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Un moment…';
  }
  await new Promise(r => setTimeout(r, 40));
  try {
    const [n, d] = await SAVE[v]();
    await saveFile(n, d);
  } catch (e) {
    console.error(e);
    toast(`No s'ha pogut crear: ${e.message}.`);
  } finally {
    if (btn && btn.isConnected) {
      btn.disabled = false;
      btn.textContent = txt;
    }
  }
}
