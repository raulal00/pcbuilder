/* ============================================================
   4c · EINES: importació de peces, comprovació general, estalvis,
   assistent, cerca global i pestanya d'ajuda
   ============================================================ */

/* ---- de peça del catàleg a camps de formulari (invers de MK) ---- */
const lightHex = c => {
  const v = c || 0;
  return ((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11 > 128;
};
const TO_FORM = {
  case: x => {
    const w = PSU_POS[x.id][0],
      m = Math.max(0, ...PSU_POS[x.id].map(q => Object.values(q.max)[0]).filter(v => typeof v === 'number'));
    return {
      ff: x.ff,
      kind: w.wall === 'rear' ? 2 : 1,
      L: x.L,
      W: x.W,
      H: x.H,
      maxGpu: x.maxGpu,
      maxCool: x.maxCool,
      maxPsu: clamp(m || 180, 130, 400),
      ...(b => ({ b35: b.big, b25: b.small }))(typeof x.bays === 'function' ? x.bays({ trays: 2, ps: { fmt: 'SFX' } }) : x.bays || { big: 1, small: 2 }),
      front: { wood: 'w', glass: 'g', plain: 'p' }[x.front] || 'm',
      light: lightHex(x.color) ? 1 : 0
    };
  },
  mobo: x => ({ ff: x.ff, socket: x.socket, ddr: x.ddr, slots: x.slots, m2: x.m2 || 1, gen: x.gen || 4, sata: x.sata }),
  cpu: x => ({ socket: x.socket, cores: x.cores, ppt: x.ppt, game: x.game, work: x.work }),
  cooler: x => ({ type: x.type, H: x.H, W: x.W, L: x.L, towers: x.towers || 1, size: x.size || 240, T: x.T || 52, db: x.db, cap: Math.round(x.cap) }),
  gpu: x => ({
    chip: PERF[x.short] ? x.short : '',
    L: x.L,
    W: x.W,
    H: x.H,
    tgp: x.tgp,
    vram: x.vram,
    fans: x.fans,
    plug: x.noPlug ? '0' : /12V/.test(x.plug) ? 'h' : (x.plug.match(/^(\d) ×/) || [0, 1])[1]
  }),
  ram: x => ({ ddr: x.ddr, sticks: x.sticks, gb: x.gb, H: x.H, mts: x.mts || (x.ddr === 5 ? 6000 : 3200) }),
  psu: x => ({ fmt: x.fmt, watt: x.watt, L: x.L, eff: x.eff || 'b', hp: x.hp === 1 ? 1 : 0 }),
  storage: x => ({ k: kindOf(x), ...(kindOf(x) === 'nvme' ? { gen: x.gen } : {}), ...(x.k === 'hdd' ? { rpm: x.rpm >= 7000 ? 7200 : 5400 } : {}), tb: x.tb }),
  fan: x => ({ S: x.S, th: x.th, cfm: x.cfm, mm: x.mm, db: x.db, rgb: x.rgb ? 1 : 0 })
};

/* ---- taula de peces: CSV (; , o tabulador) o JSON ---- */
function splitCsv(t) {
  const first = t.split(/\r?\n/, 1)[0],
    sep = ['\t', ';', ','].map(s => [first.split(s).length, s]).sort((a, b) => b[0] - a[0])[0][1],
    rows = [[]];
  let cur = '',
    q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') {
        if (t[i + 1] === '"') {
          cur += '"';
          i++;
        } else q = false;
      } else cur += c;
    } else if (c === '"') q = true;
    else if (c === sep) {
      rows[rows.length - 1].push(cur);
      cur = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      rows[rows.length - 1].push(cur);
      cur = '';
      rows.push([]);
    } else cur += c;
  }
  rows[rows.length - 1].push(cur);
  return rows.map(r => r.map(v => v.trim())).filter(r => r.some(Boolean));
}
const roleOf = t => {
  const n = norm(t || '').trim();
  return (
    PART_ROLES.find(r => r === n || norm(ROLES[r]) === n) ||
    new Map(Object.entries({ font: 'psu', ssd: 'storage', hdd: 'storage', disc: 'storage', dissipador: 'cooler', ventilador: 'fan', grafica: 'gpu', placa: 'mobo', ram: 'ram', fuente: 'psu', disco: 'storage', disipador: 'cooler' })).get(n) ||
    null
  );
};
// Torna una fila per línia: { n, role, name, d, price } o { n, name, err }
function parseParts(text) {
  text = String(text)
    .replace(/^\ufeff/, '')
    .trim();
  if (!text) return [];
  let list;
  if (/^[[{]/.test(text)) {
    let j;
    try {
      j = JSON.parse(text);
    } catch (e) {
      return [{ n: 1, err: `El JSON té un error: ${e.message}` }];
    }
    list = Array.isArray(j) ? j : Array.isArray(j.peces) ? j.peces : [j];
  } else {
    const R0 = splitCsv(text),
      H = R0[0].map(h => norm(h));
    H.forEach((h, i) => (H[i] = { tipo: 'tipus', nombre: 'nom' }[h] || h));
    if (!H.includes('tipus') || !H.includes('nom')) return [{ n: 1, err: 'La primera línia ha de portar els noms de les columnes, amb «tipus» i «nom».' }];
    list = R0.slice(1).map(r => Object.fromEntries(H.map((h, i) => [h, r[i] ?? ''])));
  }
  const used = new Set();
  return list.slice(0, 2000).map((o, i) => {
    const n = i + 2,
      low = {};
    if (!o || typeof o !== 'object') return { n, err: 'La fila no és una peça.' };
    Object.entries(o).forEach(([k, v]) => {
      low[norm(k).trim()] = v;
    });
    const role = roleOf(low.tipus ?? low.role),
      name = String(low.nom ?? low.name ?? '').trim();
    // Velocitat de cada ranura M.2, p. ex. 544: d'aquí surten el nombre i la més ràpida
    if (role === 'mobo' && /^[345]{1,8}$/.test(low.m2s)) Object.assign(low, { m2: String(low.m2s).length, gen: Math.max(...String(low.m2s)) });
    else delete low.m2s;
    if (!role) return { n, name, err: `Tipus desconegut: «${low.tipus ?? low.role ?? ''}». Val: ${PART_ROLES.map(r => ROLES[r].toLowerCase()).join(', ')}.` };
    const raw = { name };
    FORM[role].forEach(([k, l, t]) => {
      let v = low[norm(k)];
      if (v === undefined) v = low[norm(l)];
      if (v === undefined || v === '') {
        if (t.opt || (t.o && v === undefined)) return;
        raw[k] = '';
        return;
      }
      if (t.o) {
        const s = String(v).trim(),
          hit = Object.keys(t.o).find(a => a === s) ?? Object.keys(t.o).find(a => norm(t.o[a]) === norm(s) || norm(a) === norm(s));
        raw[k] = hit ?? s;
      } else raw[k] = v;
    });
    const q = readPart(role, raw);
    if (q.err) return { n, role, name, err: q.err };
    const key = `${role}|${norm(name)}`;
    if (used.has(key)) return { n, role, name, err: 'Està repetida en aquesta mateixa taula.' };
    used.add(key);
    const price = parseFloat(String(low.preu ?? low.precio ?? '').replace(',', '.'));
    return { n, role, name, d: q.d, x: low, price: price > 0 ? price : 0 };
  });
}
const MAX_CUSTOM = 1500;
function importParts(rows) {
  const L = [...state.custom];
  let add = 0,
    upd = 0,
    full = 0;
  const stamp = Date.now().toString(36);
  rows
    .filter(r => !r.err)
    .forEach((r, i) => {
      const k = L.findIndex(x => x.role === r.role && norm(x.d.name) === norm(r.d.name));
      let id;
      if (k >= 0) {
        id = L[k].id;
        L[k] = { ...L[k], d: r.d };
        upd++;
      } else if (L.length >= MAX_CUSTOM) {
        full++;
        return;
      } else {
        id = `u-${stamp}-${i.toString(36)}`;
        L.push({ id, role: r.role, d: r.d });
        add++;
      }
      if (r.price) state.prices[`${r.role}:${id}`] = r.price;
    });
  state.custom = L;
  setCustom(L);
  memo = { k: '' };
  refresh();
  return { add, upd, full };
}
const csvCell = v => (/[";\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
// Plantilla d'un tipus: capçalera i una peça real d'exemple, sempre generades des de FORM
const templateCsv = r => {
  const x = find(r, state[r]),
    f = TO_FORM[r](x),
    K = FORM[r].map(q => q[0]);
  return (
    '\ufeff' +
    [
      ['tipus', 'nom', 'preu', ...K],
      [r, `Exemple: ${x.name}`, '', ...K.map(k => dec(f[k] ?? ''))]
    ]
      .map(a => a.map(csvCell).join(';'))
      .join('\r\n') +
    '\r\n'
  );
};
const myPartsCsv = () =>
  PART_ROLES.filter(r => state.custom.some(x => x.role === r)).map(r => {
    const K = FORM[r].map(q => q[0]);
    return [
      ['tipus', 'nom', 'preu', ...K],
      ...state.custom.filter(x => x.role === r).map(x => [r, x.d.name, dec(state.prices[`${r}:${x.id}`] || ''), ...K.map(k => dec(x.d[k] ?? ''))])
    ];
  });

/* ---- comprovació general: catàleg, referències, solver, calor i preus ---- */
async function selfTest(step = () => {}) {
  const out = [],
    T = (n, bad, ok) =>
      out.push({
        n,
        ok: !bad.length,
        d: bad.length ? `${bad.length === 1 ? 'Un cas' : `${bad.length} casos`}: ${bad.slice(0, 4).join(' · ')}${bad.length > 4 ? '…' : ''}` : ok
      }),
    wait = () => new Promise(r => setTimeout(r)),
    num = v => typeof v === 'number' && isFinite(v);
  const all = PART_ROLES.flatMap(r => CATALOG[r].map(x => [r, x])),
    tot = all.length.toLocaleString('ca-ES');
  step('Peces');
  {
    const bad = [],
      seen = new Set();
    all.forEach(([r, x]) => {
      const k = `${r}:${x.id}`;
      if (seen.has(k)) bad.push(`id repetit ${k}`);
      seen.add(k);
      if (!x.name || !x.id) bad.push(`sense nom ${k}`);
    });
    T('Identificadors i noms', bad, `${tot} peces, cap de repetida.`);
  }
  {
    const bad = [];
    all.forEach(([r, x]) => {
      const q = readPart(r, { name: x.name, ...TO_FORM[r](x) });
      if (q.err && !x.top) bad.push(`${x.name}: ${q.err}`);
    });
    T('Mides dins del que és possible', bad, `Totes les peces compleixen els límits de l'esquema.`);
  }
  {
    const n = Object.values(FULL || CATALOG).reduce((a, l) => a + l.filter(x => x.ext).length, 0);
    T('Catàleg actualitzable', [...baseCat().bad, ...offCat().bad], `${offCat().peces.length} peces llegides, cap de rebutjada.`);
    T('Base ampliada completa', n === DB.n - OUT ? [] : [`n'hi ha ${n} i n'hi hauria d'haver ${DB.n - OUT}`], `${n.toLocaleString('ca-ES')} peces importades.`);
  }
  await wait();
  step('Referències');
  {
    const bad = [];
    CATALOG.case.forEach(c => {
      if (!PSU_POS[c.id] || !PSU_POS[c.id].length) bad.push(`${c.name}: sense posició de font`);
      if (!c.vent || !Object.keys(c.vent).length) bad.push(`${c.name}: sense ventilació`);
      Object.keys(c.vent || {}).forEach(k => {
        if (!POS_NAME[k]) bad.push(`${c.name}: ancoratge «${k}» desconegut`);
      });
      Object.values(c.inc || {}).forEach(v => {
        if (!STOCK[v[2]]) bad.push(`${c.name}: ventilador de sèrie «${v[2]}»`);
      });
    });
    Object.entries(PRICES).forEach(([r, o]) =>
      Object.keys(o).forEach(id => {
        if (!byId(r, id)) bad.push(`preu de ${r}:${id}, que no existeix`);
      })
    );
    Object.entries(TEMPLATES).forEach(([k, t]) =>
      [...PART_ROLES, 'fan14'].forEach(r => {
        if (!byId(r === 'fan14' ? 'fan' : r, t[r])) bad.push(`plantilla ${k}: ${r}`);
      })
    );
    T('Posicions, ancoratges, preus i plantilles', bad, 'Totes les referències existeixen.');
  }
  {
    const bad = [];
    all.forEach(([r, x]) => {
      const q = priceOfPart(r, x);
      if (!num(q.eur) || q.eur < 0) bad.push(x.name);
    });
    T('Preus', bad, `${all.filter(([r, x]) => priceOfPart(r, x).eur > 0).length.toLocaleString('ca-ES')} peces amb preu o estimació.`);
  }
  {
    const bad = [],
      used = [...document.querySelectorAll('[data-act=info]')].map(b => b.dataset.v);
    [...new Set(used)].forEach(k => {
      if (!INFO[k]) bad.push(k);
    });
    GUIDE.length === STEP_X.length || bad.push('GUIDE i STEP_X no tenen els mateixos passos');
    T("Textos d'ajuda", bad, `${Object.keys(INFO).length} explicacions.`);
  }
  {
    const bad = [];
    if (JSON.stringify(cleanOwn(JSON.parse(JSON.stringify(OWN)))) !== JSON.stringify(OWN)) bad.push('la llista de preus no es torna a llegir igual');
    if (spaceFit({ L: 400, W: 200, H: 300 }, { w: 250, h: 370, d: 480, kind: 'shelf' }).level !== 'ok' || spaceFit({ L: 400, W: 200, H: 300 }, { w: 199, h: 0, d: 0, kind: 'shelf' }).level !== 'crit') bad.push('espai');
    const s = adapt({ ...TEMPLATES.workstation, case: 'ch260' }, ['case']);
    if (solve(s).crit || s.case !== 'ch260') bad.push('adaptar les peces a una caixa petita');
    T('Pas a pas, espai i preus propis', bad, "L'adaptació automàtica i les mides funcionen.");
  }
  await wait();
  step('Muntatges');
  {
    const bad = [],
      heat = [],
      base = { ...TEMPLATES.gaming };
    let n = 0;
    for (const c of CATALOG.case) {
      const p = solve({ ...base, case: c.id, aioPos: 'auto' });
      n++;
      if (
        p.checks.some(q => /NaN|undefined/.test(q.value + q.detail)) ||
        Object.values(p.m).some(v => v !== null && !num(v)) ||
        p.boxes.some(b => ['x0', 'x1', 'y0', 'y1', 'z0', 'z1'].some(k => !num(b[k])))
      )
        bad.push(c.name);
      const t = thermal(p, 'game', 24, { quick: true });
      if (![t.cpu, t.gpu, t.noise, t.inn].every(num) || Math.abs(t.closure - 1) > 0.01) heat.push(c.name);
      if (n % 40 === 0) {
        step(`Muntatges, ${n} de ${CATALOG.case.length}`);
        await wait();
      }
    }
    T('El mateix equip en cada caixa', bad, `${n} caixes resoltes sense cap valor buit.`);
    T('Balanç de calor', heat, 'La calor que entra i la que surt coincideixen en totes.');
  }
  {
    const bad = [];
    CATALOG.case
      .filter(c => c.top || c.mine)
      .forEach(c =>
        PSU_POS[c.id].forEach(pos =>
          ['rm850', 'sf750', 'sf1000l'].forEach(psu =>
            ['out', 'in'].forEach(dir => {
              const p = check({ ...TEMPLATES.gaming, case: c.id, psu, psuPos: pos.id, psuFan: dir });
              if (Object.values(p.len).some(v => !num(v))) bad.push(`${c.name}, ${pos.n}`);
            })
          )
        )
      );
    T('Posicions de la font', bad, 'Totes les posicions donen recorreguts de cable vàlids.');
  }
  {
    const bad = [],
      L = ['990pro', 'nv3-2', '9100pro', 'nv3-1', 'iw8', 'iw4', '870evo1', 'bx500-1', 'barra2'];
    CATALOG.case
      .filter(c => c.top || c.mine)
      .forEach(c =>
        ['x870e', 'b850m', 'b850i'].forEach(m => {
          const p = check({ ...TEMPLATES.gaming, case: c.id, mobo: m, disks: L, psuPos: PSU_POS[c.id][0].id }),
            r = p.dr,
            bx = p.drives.filter(d => d.box).map(d => d.box);
          if ([r.m2, r.sata, r.big, r.small].some(q => !(q.used <= q.n)) || p.drives.length !== L.length + 1 || p.drives.some(d => d.ok !== !d.why)) bad.push(`${c.name}, ${m}`);
          if (bx.some((a, i) => bx.slice(i + 1).some(b => overlap(a, b)))) bad.push(`${c.name}, ${m}: discos superposats`);
        })
      );
    T('Discos', bad, 'Cada disc té una ranura o un port, i un lloc a la caixa.');
  }
  {
    const bad = [];
    Object.entries(TEMPLATES).forEach(([k, t]) => {
      const p = solve(t);
      if (k === 'broken' ? !p.crit : p.crit) bad.push(`${t.label}: ${p.crit} errors`);
    });
    T('Plantilles', bad, "Totes encaixen, i l'exemple amb errors en té.");
  }
  {
    const bad = [];
    try {
      const z = new Uint8Array(await (await xlsx([{ n: 'a', w: [10], r: [[1, 'b', { f: 'A1*2', v: 2 }]] }])).arrayBuffer());
      if (z[0] !== 80 || z[1] !== 75) bad.push('Excel');
      if (crc32(utf8('123456789')) !== 0xcbf43926) bad.push('suma de control');
      if (openable(shareCode()) !== JSON.stringify(config())) bad.push('codi per compartir');
      const u = buildPdf({ ...DOC_DEFAULT, sec: ['wiring'], P, t: temps(), budget: budget(state, P), shots: {}, conn: connRows(P), parts: [], load: '', date: '' });
      if (String.fromCharCode(...u.slice(0, 5)) !== '%PDF-') bad.push('PDF');
    } catch (e) {
      bad.push(e.message);
    }
    T('Documents', bad, 'PDF, Excel, ZIP i codis es generen bé.');
  }
  return out;
}
const openable = code => {
  const { c } = readCode(code);
  return JSON.stringify(Object.fromEntries(CONFIG_KEYS.map(k => [k, c[k]])));
};

/* ---- estalvis: la peça més barata que manté el que importa ---- */
const EFF_RANK = { '': 0, b: 1, s: 2, g: 3, p: 4, t: 5 };
const boardTier = x => {
  const m = (x.name.match(/\b(X\d{3}E?|[ABHZ]\d{3}E?)/i) || [''])[0].toUpperCase();
  return /^X|^Z/.test(m) ? 3 : /^B/.test(m) ? 2 : /^H[67]70|^H770/.test(m) ? 2 : m ? 1 : 2;
}; // gamma del xipset: alta 3, mitjana 2, bàsica 1
const SAVE_RULE = {
  gpu: (x, c) => x.short === c.short && x.vram >= c.vram,
  cpu: (x, c) => x.socket === c.socket && x.game >= c.game - 4 && x.work >= c.work - 6,
  mobo: (x, c, p) =>
    x.socket === c.socket &&
    boardTier(x) >= Math.max(boardTier(c) - 1, p.cpu.ppt > 170 ? 2 : 1) &&
    (x.gen || 4) >= Math.min(4, c.gen || 4) &&
    x.ddr === c.ddr &&
    x.ff === c.ff &&
    !!x.btf === !!c.btf &&
    x.slots >= c.slots &&
    (x.m2 || 0) >= Math.min(3, c.m2 || 0),
  ram: (x, c) => x.ddr === c.ddr && x.gb === c.gb && x.sticks <= c.sticks && (x.mts || 0) >= (c.mts || 0) * 0.93,
  psu: (x, c, p) =>
    x.fmt === c.fmt && EFF_RANK[x.eff] >= Math.min(3, EFF_RANK[c.eff]) && x.hp >= (c.hp === 1 ? 1 : 0) && x.hp !== 2 && power(p, 'peak').total / x.watt <= 0.7,
  storage: (x, c) => kindOf(x) === kindOf(c) && x.tb >= c.tb * 0.95 && x.gen >= Math.min(4, c.gen),
  cooler: (x, c, p) => x.cap >= Math.max(p.cpu.ppt, Math.min(c.cap * 0.85, p.cpu.ppt * 1.25)) && (x.db || 30) <= c.db + 4
};
function savings() {
  const out = [];
  for (const r in SAVE_RULE) {
    const cur = P.q[r],
      a = partPrice(r, cur);
    if (!a.eur || state.bought[`${r}:${cur.id}`]) continue;
    const L = CATALOG[r]
      .filter(x => x.id !== cur.id && !isOld(r, x) && SAVE_RULE[r](x, cur, P))
      .map(x => [x, partPrice(r, x)])
      .filter(([, q]) => q.eur > 0 && q.eur < a.eur - Math.max(8, a.eur * (q.kind === 'shop' ? 0.05 : 0.2)))
      .sort((m, n) => m[1].eur - n[1].eur || (n[1].kind === 'shop') - (m[1].kind === 'shop'));
    for (const [x, q] of L.slice(0, 30)) {
      const p = solve({ ...state, [r]: x.id });
      if (p.crit <= P.crit && p.warn <= P.warn) {
        out.push({ r, x, q, cut: a.eur - q.eur });
        break;
      }
    }
  }
  return out.sort((a, b) => b.cut - a.cut);
}

/* ---- cerca global: peces, ajudes i accions ---- */
const COMMANDS = [
  ['Tres propostes segons el que necessites', 'wiz', '0'],
  ['Comprova si la caixa cap al meu espai', 'gospace', ''],
  ['Idioma i preferències', 'prefs', ''],
  ["Munta'l pas a pas", 'steps', ''],
  ['Fitxa per al client en PDF', 'sheet', ''],
  ['Preus i estoc propis', 'goown', ''],
  ['Informe en PDF', 'save', 'pdf'],
  ['Tot en un ZIP', 'save', 'all'],
  ['Excel del pressupost', 'save', 'xlsx'],
  ['Com es munta, pas a pas', 'guide', '0'],
  ['Busca la millor ventilació', 'best', ''],
  ['Afegeix un SSD o un disc dur', 'godisk', ''],
  ['Resol els errors automàticament', 'fix', ''],
  ['Mapa tèrmic', 'tog', 'thermalMode'],
  ["Flux d'aire", 'tog', 'showFlow'],
  ['Raigs X', 'tog', 'xray'],
  ['Cotes', 'tog', 'showDims'],
  ['Mesura dos punts', 'measure', ''],
  ['Gira sola', 'turn', ''],
  ['Obre un projecte', 'tab', 'docs'],
  ['Afegeix peces a la base de dades', 'help', 'bd'],
  ['Comprovació general', 'help', 'test']
];
function searchAll(q) {
  const w = norm(q).split(/\s+/).filter(Boolean);
  if (!w.length) return '';
  const hit = t => {
      const n = norm(t);
      return w.every(x => n.includes(x));
    },
    { Q, R: L } = runAll(q),
    cmd = COMMANDS.filter(c => hit(c[0])),
    inf = Object.entries(INFO)
      .filter(([, v]) => hit(v[0]))
      .slice(0, 6),
    per = L.length > 3 ? 3 : L.length > 1 ? 5 : 12;
  const h =
    cmd
      .slice(0, 5)
      .map(([t, a, v]) => `<button type="button" class="sr" data-act="srun" data-k="${a}" data-v="${v}"><b>${t}</b><small>Acció</small></button>`)
      .join('') +
    (L.length ? saidQ(Q, L[0]) : '') +
    L.map(
      ({ r, list }) =>
        `<h3 class="sub">${ROLES[r]}</h3>${list
          .slice(0, per)
          .map(x => {
            const t = fitTag(r === 'fan' && x.S === 140 ? 'fan14' : r, x.id),
              e = partPrice(r, x).eur;
            return `<button type="button" class="sr" data-act="spick" data-k="${r}" data-v="${x.id}"><b>${esc(x.name)}</b><small class="num">${e ? `${euro(e, 0)} · ` : ''}${esc(spec(r, x))}</small><span class="tag num ${t[0]}">${esc(t[1])}</span></button>`;
          })
          .join('')}${list.length > per ? `<button type="button" class="more" data-act="sall" data-v="${r}">Mostra-les totes (${list.length.toLocaleString('ca-ES')})</button>` : ''}`
    ).join('') +
    (inf.length
      ? `<h3 class="sub">Ajuda</h3>${inf.map(([k, v]) => `<button type="button" class="sr" data-act="help" data-v="${k}"><b>${v[0]}</b><small>${esc(v[1].slice(0, 90))}…</small></button>`).join('')}`
      : '');
  return h || `<p class="note" style="padding:14px 0">No hi ha res amb «${esc(q)}». Prova amb menys paraules, o afegeix la peça des d'Ajuda, Base de dades.</p>`;
}

/* ---- pestanya d'ajuda ---- */
let helpQ = '',
  imp = null,
  testRes = null,
  tplRole = 'gpu';
const helpItem = ([k, v]) => `<details class="hq" id="h-${k}"><summary>${v[0]}</summary><p>${v[1]}</p>${v[2] ? `<p class="live">${esc(v[2](P))}</p>` : ''}</details>`;
const helpList = () => {
  const w = norm(helpQ).split(/\s+/).filter(Boolean),
    L = Object.entries(INFO).filter(([, v]) => {
      const n = norm(v[0] + ' ' + v[1]);
      return w.every(x => n.includes(x));
    });
  if (!w.length) {
    const K = L.map(x => x[0]);
    return INFO_GROUPS.map(([t, a], i) => {
      const b = INFO_GROUPS[i + 1];
      return `<details class="hq"><summary>${t}</summary>${L.slice(K.indexOf(a), b ? K.indexOf(b[1]) : undefined)
        .map(helpItem)
        .join('')}</details>`;
    }).join('');
  }
  return L.length ? L.map(helpItem).join('') : '<p class="note">No hi ha cap explicació amb aquestes paraules.</p>';
};
const impHtml = () => {
  if (!imp) return '';
  const ok = imp.filter(r => !r.err),
    bad = imp.filter(r => r.err);
  return `<p style="margin-top:10px"><b>${ok.length === 1 ? '1 peça correcta' : `${ok.length} peces correctes`}</b>${bad.length ? `, ${bad.length} amb problemes` : ''}</p>${ok
    .slice(0, 6)
    .map(r => `<p class="note">${ROLES[r.role]}: ${esc(r.d.name)}</p>`)
    .join('')}${ok.length > 6 ? `<p class="note">i ${ok.length - 6} més</p>` : ''}${bad
    .slice(0, 12)
    .map(r => `<p class="imp"><b>Línia ${r.n}${r.name ? `, ${esc(r.name)}` : ''}</b> ${esc(r.err)}</p>`)
    .join(
      ''
    )}${ok.length ? `<div class="row"><button type="button" class="btn pri" data-act="impgo">Afegeix ${ok.length === 1 ? 'la peça' : `les ${ok.length} peces`}</button></div>` : ''}`;
};
function renderHelp() {
  const mine = state.custom,
    f = FORM[tplRole];
  $('tab-help').innerHTML = `
    <div><h2>Com ho faig?</h2>${HOWTO.map(([t, L]) => `<details class="hq"><summary>${t}</summary><ol>${L.map(x => `<li>${x}</li>`).join('')}</ol></details>`).join('')}<details class="hq"><summary>Moure's pel 3D</summary><p>${INFO.navega[1]}</p></details><details class="hq"><summary>Dreceres de teclat</summary><dl class="keys">${SHORTCUTS.map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl></details></div>
    <div><h2>Què vol dir…?</h2><div class="find"><input type="search" id="help-q" placeholder="Cerca entre ${Object.keys(INFO).length} explicacions" aria-label="Cerca a l'ajuda" autocomplete="off" value="${esc(helpQ)}"></div><div id="help-list">${helpList()}</div></div>
    <div id="help-bd"><h2>Base de dades${I('bd')}</h2><p class="note" style="margin-bottom:10px">${PART_ROLES.map(r => `${CATALOG[r].length.toLocaleString('ca-ES')} ${{ case: 'caixes', mobo: 'plaques', cpu: 'processadors', cooler: 'refrigeracions', gpu: 'gràfiques', ram: 'kits de memòria', psu: 'fonts', storage: 'SSD', fan: 'ventiladors' }[r]}`).join(', ')}.</p>
      <label class="f">Tipus de peça<select id="tpl-role">${opts(Object.fromEntries(PART_ROLES.map(r => [r, ROLES[r]])), tplRole)}</select></label>
      <details class="hq"><summary>Columnes d'aquest tipus</summary><div class="tblw"><table class="sch"><thead><tr><th>Columna</th><th>Què és</th><th>Valors</th></tr></thead><tbody><tr><td>tipus</td><td>Tipus de peça</td><td>${tplRole}</td></tr><tr><td>nom</td><td>Marca i model</td><td>fins a 60 lletres</td></tr><tr><td>preu</td><td>Euros amb IVA</td><td>opcional</td></tr>${f
        .map(
          ([k, l, t]) =>
            `<tr><td>${k}</td><td>${l}</td><td>${
              t.o
                ? Object.entries(t.o)
                    .filter(([a]) => a !== '')
                    .slice(0, 8)
                    .map(([a, b]) => (a === String(b) ? esc(a) : `${esc(a)} = ${esc(b)}`))
                    .join(', ') + (Object.keys(t.o).length > 9 ? '…' : '')
                : `de ${dec(t.a)} a ${dec(t.b)}`
            }${t.opt ? ' (opcional)' : ''}</td></tr>`
        )
        .join('')}</tbody></table></div></details>
      <div class="row">${docBtn('tplsave', 'Descarrega la plantilla')}${docBtn('tplcopy', 'Copia-la')}${I('plantilla')}</div>
      <label class="f" style="margin-top:14px">Enganxa aquí la taula (CSV o JSON)<textarea id="imp-txt" rows="4" spellcheck="false" placeholder="tipus;nom;preu;…"></textarea></label><div class="row">${docBtn('impchk', 'Comprova-la')}${docBtn('impfile', 'Obre un fitxer')}</div><input type="file" id="imp-file" accept=".csv,.json,.txt,text/csv,application/json,text/plain" hidden><div id="imp-out">${impHtml()}</div>
      ${
        mine.length
          ? `<h3 class="sub">Afegides per tu (${mine.length})</h3>${mine
              .slice(0, 60)
              .map(
                x =>
                  `<div class="dr"><div><b>${esc(x.d.name)}</b><small>${ROLES[x.role]}</small></div><div class="db">${docBtn('editpart', 'Edita', x.id)}${docBtn('delmine', 'Esborra', x.id)}</div></div>`
              )
              .join('')}<div class="row">${docBtn('minesave', 'Desa-les en un fitxer')}</div>`
          : ''
      }</div>
    <div id="help-test"><h2>Comprovació general${I('autotest')}</h2><div class="row" style="margin:0">${docBtn('test', 'Passa la comprovació')}</div><div id="test-out">${testHtml()}</div></div>
    <div><h2>Per a qui el vulgui continuar</h2><p class="note">El codi està comentat per blocs i el mapa és al començament del fitxer. La guia de manteniment explica com actualitzar preus, afegir caixes amb totes les seves posicions, crear comprovacions noves i publicar una versió sense trencar res.</p><div class="row">${docBtn('guide-md', 'Descarrega la guia')}</div></div>
    <p class="note">PC Builder 3D, versió ${VERSION}. ${CREDIT()}</p>`;
}
const testHtml = () =>
  !testRes
    ? ''
    : `<p style="margin:10px 0 4px"><b>${testRes.every(x => x.ok) ? 'Tot correcte.' : `${testRes.filter(x => !x.ok).length} proves amb problemes.`}</b></p>${testRes.map(x => `<div class="ts"><span class="tag ${x.ok ? 'ok' : 'crit'}">${x.ok ? 'Bé' : 'Falla'}</span><div><b>${x.n}</b><small>${esc(x.d)}</small></div></div>`).join('')}`;
