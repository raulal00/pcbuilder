/* ============================================================
   4i · CERCADOR DE PECES
   Entén paraules, mides i preus barrejats: «grafica nvidia menys de 300 mm i 700 €»,
   «placa am5 matx wifi», «font sfx 850w gold», «ram 32 gb cl30». Val en català, castellà i anglès,
   i corregeix errades d'una o dues lletres mirant les paraules que hi ha al catàleg.
   ============================================================ */
const Q_ROLE = {
  case: 'caixa caixes caja cajas case torre torres chasis xassis',
  mobo: 'placa plaques placas mobo motherboard mainboard base',
  cpu: 'processador processadors procesador procesadores cpu micro',
  cooler: 'dissipador dissipadors disipador disipadores refrigeracio refrigeracion cooler refredament ventirad',
  gpu: 'grafica grafiques graficas gpu targeta tarjeta video vga',
  ram: 'memoria ram memories memorias',
  psu: 'font fonts fuente fuentes psu alimentacio alimentacion',
  storage: 'ssd disc discos disco discs hdd nvme emmagatzematge almacenamiento m2 dur duro',
  fan: 'ventilador ventiladors ventiladores fan fans'
};
const Q_STOP = new Set('de del la les el els los las un una uns unes i y e o a al en per para por amb con que d l mes i or the for with and pc ordinador ordenador peca pieza model modelo marca vull quiero necessito necesito cl'.split(' '));
const RX = {
  max: '(?:menys de|menys que|menos de|menor de|maxim(?:o)?|max|fins a|fins|hasta|under|below|per sota de|por debajo de|<=?|no mes de|no mas de)',
  min: '(?:mes de|mas de|minim(?:o)?|min|a partir de|desde|des de|over|>=?|almenys|al menos)'
};
const bigger = (o, v, n) => (o === '<' ? v <= n + 0.01 : o === '>' ? v >= n - 0.01 : null);
const nameOf = x => (x._n = x._n || norm(x.name));
// Mida que compta quan s'escriuen mil·límetres
const MM_OF = { gpu: x => x.L, cooler: x => (x.type === 'aio' ? x.T : x.H), psu: x => x.L, ram: x => x.H, fan: x => x.th, case: x => x.H };
const MM_T = { gpu: 'de llarg', cooler: "d'alçada", psu: 'de llarg', ram: "d'alçada", fan: 'de gruix', case: "d'alçada" };
const W_OF = { psu: x => x.watt, gpu: x => x.tgp, cpu: x => x.ppt, cooler: x => x.cap };
const isLight = (r, x) => (r === 'case' || r === 'gpu' ? !!x.light : false) || /white|blanc|snow|\bice\b/.test(nameOf(x)) || (r === 'ram' && x.tint === 0xc9ccd1);
// Torna { role, tests: [[text, (r, x) => cert | fals | undefined]], sort, words }. undefined vol dir que aquell tipus no té la dada
function parseQ(q, role) {
  const hit = byRef(q);
  if (hit && (!role || role === hit[0])) return { role: hit[0], tests: [[`referència ${q.trim()}`, (r, x) => x === hit[1]]], sort: null, words: [], raw: q.trim() };
  let s = ` ${norm(q).replace(/[«»"“”'’;:()]/g, ' ').replace(/(\d),(\d)/g, '$1.$2').replace(/€/g, ' eur ').replace(/\s+/g, ' ')} `;
  const Q = { role: role || null, tests: [], sort: null, words: [], raw: q.trim() },
    add = (t, f) => Q.tests.push([t, f]),
    eat = (rx, f) => {
      s = s.replace(new RegExp(rx, 'g'), (...m) => (f(m) === false ? m[0] : ' '));
    },
    op = (a, b) => (a ? '<' : b ? '>' : ''),
    both = `(?:(${RX.max}) ?|(${RX.min}) ?)?`,
    lim = o => (o === '<' ? 'fins a ' : o === '>' ? 'des de ' : '');
  // Tipus de peça: només compta la primera paraula que ho digui
  if (!role) {
    for (const w of s.trim().split(' ')) {
      const r = PART_ROLES.find(k => ` ${Q_ROLE[k]} `.includes(` ${w} `));
      if (r) {
        Q.role = r;
        break;
      }
    }
  }
  const R0 = Q.role;
  if (R0) s = s.split(' ').map(w => (w && ` ${Q_ROLE[R0]} `.includes(` ${w} `) ? '' : w)).join(' ').replace(/^|$/g, ' ');
  eat(` ${both}(\\d+(?:\\.\\d+)?) ?(?:eur|euros?)(?= )`, m => {
    const o = op(m[1], m[2]) || '<',
      n = +m[3];
    add(`${lim(o)}${n} €`, (r, x) => {
      const p = partPrice(r, x).eur;
      return p > 0 && bigger(o, p, n);
    });
  });
  eat(` ${both}(\\d+(?:\\.\\d+)?) ?(mm|cm)(?= )`, m => {
    const o = op(m[1], m[2]),
      n = +m[3] * (m[4] === 'cm' ? 10 : 1);
    if (!o && R0 === 'fan' && (n === 120 || n === 140)) return add(`${n} mm`, (r, x) => x.S === n);
    if (!o && R0 === 'cooler' && [240, 280, 360].includes(n)) return add(`radiador de ${n} mm`, (r, x) => x.size === n);
    add(`${lim(o || '<')}${n} mm${R0 && MM_T[R0] ? ` ${MM_T[R0]}` : ''}`, (r, x) => (MM_OF[r] ? bigger(o || '<', MM_OF[r](x), n) : undefined));
  });
  eat(` ${both}(\\d+(?:\\.\\d+)?) ?(?:l|litres|litros)(?= )`, m => {
    const o = op(m[1], m[2]) || '<',
      n = +m[3];
    add(`${lim(o)}${dec(n)} L`, (r, x) => (r === 'case' ? bigger(o, vol(x) / 1e6, n) : undefined));
  });
  eat(` ${both}(\\d{2,4}) ?w(?:atts?)?(?= )`, m => {
    const o = op(m[1], m[2]),
      n = +m[3];
    add(`${lim(o)}${n} W`, (r, x) => (!W_OF[r] ? undefined : o ? bigger(o, W_OF[r](x) || 0, n) : r === 'psu' ? x.watt === n : r === 'cooler' ? x.cap >= n : W_OF[r](x) <= n));
  });
  eat(` ${both}(\\d+(?:\\.\\d+)?) ?db(?= )`, m => add(`${lim(op(m[1], m[2]) || '<')}${dec(m[3])} dB`, (r, x) => (x.db ? bigger(op(m[1], m[2]) || '<', x.db, +m[3]) : undefined)));
  eat(' (\\d) ?x ?(\\d{1,2}) ?(?:gb|g)?(?= )', m => {
    if (R0 && R0 !== 'ram') return false;
    add(`${m[1]} × ${m[2]} GB`, (r, x) => (r === 'ram' ? x.sticks === +m[1] && x.gb === m[1] * m[2] : undefined));
  });
  eat(` ${both}(\\d+) ?gb?(?= )`, m => {
    const o = op(m[1], m[2]),
      n = +m[3];
    add(`${lim(o)}${n} GB`, (r, x) => {
      const v = r === 'ram' ? x.gb : r === 'gpu' ? x.vram || 0 : r === 'storage' ? x.tb * 1000 : null;
      return v === null ? undefined : o ? bigger(o, v, n) : r === 'storage' ? Math.abs(v - n) <= n * 0.08 : v === n;
    });
  });
  eat(` ${both}(\\d+(?:\\.\\d+)?) ?tb(?= )`, m => {
    const o = op(m[1], m[2]),
      n = +m[3];
    add(`${lim(o)}${dec(n)} TB`, (r, x) => (r !== 'storage' ? undefined : o ? bigger(o, x.tb, n) : Math.abs(x.tb - n) < 0.1 * n));
  });
  eat(` ${both}(\\d{1,2}) ?(?:nuclis|nucleos|cores?|nucli|nucleo)(?= )`, m => add(`${m[3]} nuclis${m[1] ? ' o menys' : ' o més'}`, (r, x) => (r !== 'cpu' ? undefined : m[1] ? x.cores <= +m[3] : x.cores >= +m[3])));
  eat(' cl ?(\\d{2})(?= )', m => add(`CL${m[1]}`, (r, x) => (r === 'ram' ? x.cl > 0 && x.cl <= +m[1] : undefined)));
  eat(' ddr ?([45])(?= )', m => add(`DDR${m[1]}`, (r, x) => (x.ddr ? x.ddr === +m[1] : undefined)));
  eat(' (am5|am4|(?:lga|socket|1?s)? ?(1851|1700|1200))(?= )', m => {
    if (m[2] && !/lga|socket/.test(m[1]) && R0 && !['cpu', 'mobo'].includes(R0)) return false;
    const k = m[2] ? `LGA${m[2]}` : m[1].toUpperCase();
    add(k, (r, x) => (r === 'cpu' || r === 'mobo' ? x.socket === k : r === 'cooler' ? !x.mask || !!(x.mask & (k[0] === 'A' ? 1 : 2)) : undefined));
  });
  eat(' (mini ?-?itx|itx|micro ?-?atx|m ?-?atx|matx)(?= )', m => {
    const k = /itx/.test(m[1]) ? 'ITX' : 'mATX';
    add(k === 'ITX' ? 'Mini-ITX' : 'mATX', (r, x) => (r === 'mobo' || r === 'case' ? x.ff === k : undefined));
  });
  eat(' (sfx ?-?l|sfx|atx)(?= )', m => {
    const k = m[1].startsWith('sfx') ? (/l$/.test(m[1]) ? 'SFX-L' : 'SFX') : 'ATX';
    if (k !== 'ATX') return add(k, (r, x) => (r === 'psu' ? x.fmt === k : undefined));
    add('ATX', (r, x) => (r === 'psu' ? x.fmt === 'ATX' : r === 'mobo' || r === 'case' ? x.ff === 'ATX' : undefined));
  });
  eat(' (?:wi ?-?fi)(?: ?\\d)?e?(?= )', () => add('Wi-Fi', (r, x) => (r === 'mobo' ? /wi-?fi|\bax\b|\bbe\b/.test(nameOf(x)) || WIFI.has(x.id) : undefined)));
  eat(' (?:80 ?plus )?(gold|oro|bronze|bronce|platinum|platino|plati|titanium|titanio|titani)(?= )', m => {
    const k = { g: 'g', o: 'g', b: 'b', p: 'p', t: 't' }[m[1][0]],
      rk = { b: 1, s: 2, g: 3, p: 4, t: 5 };
    add(`${EFF_NAME[k]} o millor`, (r, x) => (r === 'psu' ? (rk[x.eff] || 0) >= rk[k] : undefined));
  });
  eat(' (liquida|liquid|aio|aigua|agua)(?= )', () => add('Líquida', (r, x) => (r === 'cooler' ? x.type === 'aio' : undefined)));
  eat(' (perfil baix|perfil bajo|low profile)(?= )', () => add('Perfil baix', (r, x) => (r === 'cooler' ? x.type === 'low' : undefined)));
  if (R0 === 'cooler') {
    eat(' (aire|air)(?= )', () => add('Aire', (r, x) => x.type !== 'aio'));
    eat(' (240|280|360)(?= )', m => add(`radiador de ${m[1]} mm`, (r, x) => x.size === +m[1]));
  }
  if (R0 === 'fan') eat(' (120|140)(?= )', m => add(`${m[1]} mm`, (r, x) => x.S === +m[1]));
  eat(' (?:sense|sin|no) ?a?rgb(?= )', () => add('sense llum', (r, x) => !x.rgb && !/rgb/.test(nameOf(x))));
  eat(' a?rgb(?= )', () => add('RGB', (r, x) => !!x.rgb || /rgb/.test(nameOf(x))));
  eat(' (blanc|blanca|blanco|white|blanques|blancs)(?= )', () => add('blanca', (r, x) => isLight(r, x)));
  eat(' (negre|negra|negro|black)(?= )', () => add('fosca', (r, x) => !isLight(r, x)));
  if (R0 !== 'cpu') {
    eat(' nvidia(?= )', () => add('NVIDIA', (r, x) => (r === 'gpu' ? /^(RTX|GTX)/.test(x.short) : undefined)));
    if (R0 === 'gpu') eat(' (amd|radeon)(?= )', () => add('AMD', (r, x) => /^RX/.test(x.short)));
  }
  const srt = (rx, k) => eat(` (?:mes |mas )?(?:${rx})(?= )`, () => (Q.sort = Q.sort || k));
  srt('barat|barata|barato|economic|economica|economico|baratos|barates|cheap', 'eur');
  srt('silencios|silenciosa|silencioso|silent|quiet', 'db');
  srt('petit|petita|petites|pequeno|pequena|compacta?e?s?|curta|corta|baixa|baja|small', 'small');
  srt('potent|potente|rapid|rapida|rapido|millor|mejor|best', 'best');
  Q.words = s
    .split(/[^a-z0-9.+-]+/)
    .map(w => w.replace(/^[.+-]+|[.+-]+$/g, ''))
    .filter(w => w && !Q_STOP.has(w));
  return Q;
}
const QSORT = {
  eur: () => (r, x) => partPrice(r, x).eur || 1e7,
  db: () => (r, x) => (x.db && !x.est.includes('el soroll') ? x.db : 99),
  small: () => (r, x) => ({ case: () => vol(x) / 1e6, gpu: () => x.L, cooler: () => (x.type === 'aio' ? 500 + x.size : x.H), psu: () => x.L, ram: () => x.H })[r]?.() ?? 0,
  best: () => (r, x) => -({ gpu: () => x.perf, cpu: () => x.game + x.work, cooler: () => x.cap, ram: () => x.mts || 0, storage: () => x.gen, fan: () => x.cfm })[r]?.() || 0
};
// Paraules d'una peça: les del nom pesen més que les de la fitxa
const nameToks = (r, x) => {
  if (x._t) return x._t;
  const n = nameOf(x).split(/[^a-z0-9.]+/).filter(Boolean);
  return (x._t = { n, j: n.join(''), s: norm(spec(r, x)).split(/[^a-z0-9.]+/).filter(Boolean) });
};
const VOC = {};
const voc = r => {
  if (VOC[r] && VOC[r].n === CATALOG[r].length) return VOC[r].v;
  const m = new Map();
  CATALOG[r].forEach(x => nameToks(r, x).n.forEach(w => m.set(w, (m.get(w) || 0) + 1)));
  VOC[r] = { n: CATALOG[r].length, v: m };
  return m;
};
// Distància d'edició amb transposicions, tallada quan passa de k
function dist(a, b, k) {
  if (Math.abs(a.length - b.length) > k) return 9;
  let p2 = [],
    p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
    }
    if (Math.min(...c) > k) return 9;
    [p2, p] = [p, c];
  }
  return p[b.length];
}
const wordScore = (r, x, w) => {
  const t = nameToks(r, x);
  let v = t.n.includes(w) ? 10 : 0;
  if (!v && t.n.some(q => q.startsWith(w))) v = w.length > 2 ? 7 : 4;
  if (!v && w.length > 2 && t.j.includes(w.replace(/[^a-z0-9]/g, ''))) v = 6;
  if (!v && t.s.includes(w)) v = 4;
  if (!v && w.length > 1 && t.s.some(q => q.startsWith(w))) v = 2;
  return v;
};
// Aplica la cerca a un tipus. Torna { list, fixed: [[mal, bé]], lost: [paraules que no surten enlloc] }
function runQ(Q, r, pool) {
  let l = pool.filter(x => Q.tests.every(([, f]) => f(r, x)));
  const fixed = [],
    lost = [],
    W = [];
  for (let w of Q.words) {
    if (!pool.some(x => wordScore(r, x, w))) {
      const k = w.length > 7 ? 2 : w.length > 3 && !/^\d+$/.test(w) ? 1 : 0;
      let best = null;
      if (k)
        for (const [v, n] of voc(r)) {
          if (v.length < 3 || (/\d/.test(w) && w.replace(/\D/g, '') !== v.replace(/\D/g, ''))) continue;
          const d = dist(w, v, k);
          if (d <= k && (!best || d < best[1] || (d === best[1] && n > best[2]))) best = [v, d, n];
        }
      if (!best) {
        lost.push(w);
        continue;
      }
      fixed.push([w, best[0]]);
      w = best[0];
    }
    W.push(w);
  }
  if (lost.length && !W.length && !Q.tests.length && !Q.sort) return { list: [], fixed, lost };
  if (W.length)
    l = l
      .map(x => {
        let v = 0;
        for (const w of W) {
          const q = wordScore(r, x, w);
          if (!q) return null;
          v += q;
        }
        const j = W.join('').replace(/[^a-z0-9]/g, '');
        return [v + (nameToks(r, x).j.includes(j) ? 8 : 0) + (x.mine ? 4 : x.top ? 3 : 0) + (partPrice(r, x).eur ? 1 : 0) - (isOld(r, x) ? 6 : 0) - x.name.length / 60, x];
      })
      .filter(Boolean)
      .sort((a, b) => b[0] - a[0])
      .map(a => a[1]);
  if (Q.sort) {
    const k = QSORT[Q.sort]();
    l = l
      .map((x, i) => [k(r, x), i, x])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .map(a => a[2]);
  }
  return { list: l, fixed, lost };
}
// Tipus on té sentit la cerca, amb els resultats
function runAll(q) {
  const Q = parseQ(q);
  let R = (Q.role ? [Q.role] : PART_ROLES)
    .filter(r => {
      const some = CATALOG[r].find(x => !x.none);
      return some && Q.tests.every(([, f]) => f(r, some) !== undefined);
    })
    .map(r => ({ r, ...runQ(Q, r, CATALOG[r]) }));
  // Si alguna peça té totes les paraules, no es barregen els tipus on només n'hi ha una part
  if (R.some(x => x.list.length && !x.lost.length)) R = R.filter(x => !x.lost.length);
  if (R.some(x => x.list.length && !x.fixed.length)) R = R.filter(x => !x.fixed.length);
  R = R.filter(x => x.list.length);
  return { Q, R };
}
const SORT_T = { eur: 'primer les més barates', db: 'primer les més silencioses', small: 'primer les més petites', best: 'primer les millors' };
const saidQ = (Q, z) => {
  const t = [...Q.tests.map(a => a[0]), ...(Q.sort ? [SORT_T[Q.sort]] : [])],
    a = t.length ? `<p class="qs">${t.map(x => `<span>${esc(x)}</span>`).join('')}</p>` : '',
    b = z.fixed.length ? `<p class="note">He buscat ${z.fixed.map(([w, v]) => `«${esc(v)}» en lloc de «${esc(w)}»`).join(' i ')}.</p>` : '',
    c = z.lost.length && z.list.length ? `<p class="note">No hi ha res amb ${z.lost.map(w => `«${esc(w)}»`).join(' ni ')}: ho ensenyo sense.</p>` : '';
  return a + b + c;
};
// Exemples de cerca, un per tipus
const Q_EX = {
  case: 'matx blanca fins a 35 l',
  mobo: 'am5 matx wifi',
  cpu: 'ryzen 8 nuclis menys de 300 €',
  cooler: 'noctua menys de 160 mm',
  gpu: '9070 xt menys de 300 mm',
  ram: '2x16 cl30',
  psu: 'sfx 850w gold',
  storage: '2 tb gen4 barat',
  fan: '140 mm silenciós'
};
