/* ============================================================
   3b · INFORME EN PDF
   Escriptor mínim de PDF 1.4, sense biblioteques: text (Helvetica),
   línies, rectangles i imatges JPEG. Unitats en punts, origen a dalt.
   ============================================================ */
const PDF_W = {
  r: [
    278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015,
    667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556,
    556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 350, 556, 350, 222,
    556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 350, 611, 350, 350, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 350, 500, 667, 278, 333, 556,
    556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667,
    667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556,
    556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500
  ],
  b: [
    278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975,
    722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556,
    611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 350, 556, 350, 278,
    556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 350, 611, 350, 350, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 350, 500, 667, 278, 333, 556,
    556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722,
    722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556,
    556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556
  ]
};
class Pdf {
  constructor(title, paper) {
    this.title = title;
    this.pages = [];
    this.imgs = [];
    [this.W, this.H] = paper === 'letter' ? [612, 792] : [595, 842];
  }
  page() {
    this.ops = [];
    this.pages.push({ ops: this.ops, links: [] });
    return this;
  }
  static enc(t) {
    const M = { '€': 128, '…': 133, '’': 146, '‘': 145, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '−': 150, '→': 62, '™': 153 };
    return [...String(t)].map(c => {
      const k = c.codePointAt(0);
      return M[c] ?? (k < 32 ? 32 : k < 127 || (k > 159 && k < 256) ? k : 63);
    });
  }
  static str(t) {
    return Pdf.enc(t)
      .map(k => (k > 126 || k === 40 || k === 41 || k === 92 ? '\\' + k.toString(8).padStart(3, '0') : String.fromCharCode(k)))
      .join('');
  }
  static rgb(c) {
    return [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
  }
  width(t, s, b) {
    return (Pdf.enc(t).reduce((a, k) => a + (PDF_W[b ? 'b' : 'r'][k - 32] || 500), 0) * s) / 1000;
  }
  text(x, y, t, o = {}) {
    const s = o.s || 10,
      w = this.width(t, s, o.b),
      X = o.a === 'r' ? x - w : o.a === 'c' ? x - w / 2 : x;
    this.ops.push(`BT /${o.b ? 'F2' : 'F1'} ${s} Tf ${Pdf.rgb(o.c || '#15171a')} rg ${X.toFixed(2)} ${(this.H - y).toFixed(2)} Td (${Pdf.str(t)}) Tj ET`);
    if (o.url) this.pages[this.pages.length - 1].links.push([X, this.H - y - 2, X + w, this.H - y + s, o.url]);
    return w;
  }
  lines(t, w, s, b) {
    const out = [];
    let cur = '';
    for (const q of String(t).split(/\s+/)) {
      const n = cur ? cur + ' ' + q : q;
      if (cur && this.width(n, s, b) > w) {
        out.push(cur);
        cur = q;
      } else cur = n;
    }
    if (cur) out.push(cur);
    return out;
  }
  para(x, y, t, w, o = {}) {
    const s = o.s || 10,
      lh = o.lh || s * 1.35,
      L = this.lines(t, w, s, o.b).slice(0, o.max || 99);
    L.forEach((l, i) => this.text(x, y + i * lh, l, o));
    return y + L.length * lh;
  }
  rect(x, y, w, h, fill, stroke, lw = 1) {
    this.ops.push(
      `${fill ? Pdf.rgb(fill) + ' rg ' : ''}${stroke ? `${Pdf.rgb(stroke)} RG ${lw} w ` : ''}${x.toFixed(2)} ${(this.H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${fill && stroke ? 'B' : fill ? 'f' : 'S'}`
    );
  }
  path(pts, c = '#15171a', lw = 1) {
    this.ops.push(`${Pdf.rgb(c)} RG ${lw} w 1 j 1 J ` + pts.map(([x, y], i) => `${x.toFixed(2)} ${(this.H - y).toFixed(2)} ${i ? 'l' : 'm'}`).join(' ') + ' S');
  }
  image(im, x, y, w, h) {
    let i = this.imgs.indexOf(im);
    if (i < 0) i = this.imgs.push(im) - 1;
    this.ops.push(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${(this.H - y - h).toFixed(2)} cm /I${i} Do Q`);
  }
  bytes() {
    const parts = [],
      off = [];
    let len = 0;
    const put = d => {
        const u = typeof d === 'string' ? Uint8Array.from(d, c => c.charCodeAt(0) & 255) : d;
        parts.push(u);
        len += u.length;
      },
      obj = (n, f) => {
        off[n] = len;
        put(`${n} 0 obj\n`);
        f();
        put('\nendobj\n');
      };
    const nP = this.pages.length,
      P0 = 6 + this.imgs.length,
      N = P0 + nP * 2;
    put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, () => put('<</Type/Catalog/Pages 2 0 R/Lang(' + LANG + ')>>'));
    obj(2, () => put(`<</Type/Pages/Count ${nP}/Kids[${this.pages.map((_, i) => `${P0 + i * 2} 0 R`).join(' ')}]>>`));
    obj(3, () => put('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'));
    obj(4, () => put('<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'));
    obj(5, () => put(`<</Title(${Pdf.str(this.title)})/Creator(PC Builder 3D)>>`));
    this.imgs.forEach((im, i) =>
      obj(6 + i, () => {
        const b = atob(im.url.split(',')[1]),
          u = Uint8Array.from(b, c => c.charCodeAt(0));
        put(`<</Type/XObject/Subtype/Image/Width ${im.w}/Height ${im.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${u.length}>>stream\n`);
        put(u);
        put('\nendstream');
      })
    );
    this.pages.forEach((p, i) => {
      const n = P0 + i * 2,
        s = p.ops.join('\n'),
        esc = u => u.replace(/[()\\]/g, c => '%' + c.charCodeAt(0).toString(16));
      const an = p.links.length
        ? `/Annots[${p.links
            .map(
              l =>
                `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${l
                  .slice(0, 4)
                  .map(v => v.toFixed(1))
                  .join(' ')}]/A<</S/URI/URI(${esc(l[4])})>>>>`
            )
            .join('')}]`
        : '';
      obj(n, () =>
        put(
          `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${this.W} ${this.H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>/XObject<<${this.imgs.map((_, k) => `/I${k} ${6 + k} 0 R`).join('')}>>>>/Contents ${n + 1} 0 R${an}>>`
        )
      );
      obj(n + 1, () => put(`<</Length ${s.length}>>stream\n${s}\nendstream`));
    });
    const x = len;
    put(
      `xref\n0 ${N}\n0000000000 65535 f \n${Array.from({ length: N - 1 }, (_, i) => String(off[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${N}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${x}\n%%EOF`
    );
    const out = new Uint8Array(len);
    let o = 0;
    parts.forEach(u => {
      out.set(u, o);
      o += u.length;
    });
    return out;
  }
}

// Seccions de l'informe. Per afegir-ne una: una línia aquí i una funció amb la mateixa clau dins de «draw», a buildPdf.
const PDF_SECTIONS = {
  cover: 'Portada i resum',
  views: 'Vistes 3D',
  parts: 'Peces i ventiladors',
  budget: 'Pressupost',
  audit: 'Compatibilitat i marges',
  plan: 'Plànol acotat',
  heat: 'Temperatures i aire',
  steps: 'Muntatge pas a pas',
  wiring: 'Connexions',
  start: 'Primera arrencada'
};
const PDF_PRESETS = {
  all: ['Complet', Object.keys(PDF_SECTIONS)],
  sheet: ['Per al client', ['cover']],
  buy: ['Per comprar', ['cover', 'budget']],
  build: ['Per muntar', ['cover', 'steps', 'wiring', 'start']],
  tech: ['Tècnic', ['parts', 'audit', 'plan', 'heat']]
};

// d: { sec, paper, title, author, notes, noPrice, P, t, budget, shots, plan, parts, fans, psuText, heat, margins, start, conn, load, date, air }
function buildPdf(d) {
  const { P, t, budget: B } = d,
    pdf = new Pdf(d.title || `Projecte de PC - ${P.c.name}`, d.paper),
    M = 42,
    CW = pdf.W - M * 2,
    END = pdf.H - 52,
    mute = '#5a5f66',
    line = '#d3d3cf',
    acc = '#1f45e0',
    LV = { crit: ['#fce3e3', '#c4202b', 'Error'], warn: ['#fbeed5', '#8a5000', 'Avís'], info: ['#ececea', '#5a5f66', 'Nota'], ok: ['#e1f1e7', '#1b7a46', 'Correcte'] };
  let y = 0,
    cur = '';
  const eur = v => `${v.toLocaleString('ca-ES', { useGrouping: 'always', minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const head = (title, sub) => {
    cur = title;
    pdf.page();
    pdf.text(M, 56, title, { s: 22, b: true });
    if (sub) pdf.text(M, 74, sub, { s: 10.5, c: mute });
    return (y = 96);
  };
  const need = h => {
    if (y + h > END) {
      const k = cur;
      head(`${k} (continuació)`);
      cur = k;
      return true;
    }
    return false;
  };
  const rule = v =>
      pdf.path(
        [
          [M, v],
          [M + CW, v]
        ],
        line,
        0.7
      ),
    img = (im, x, v, w) => {
      const h = (w * im.h) / im.w;
      pdf.image(im, x, v, w, h);
      return h;
    };
  const cols = (a, xs) => {
    a.forEach((q, i) => pdf.text(xs[i][0], y + 12, q, { s: 9, c: mute, a: xs[i][1] }));
    y += 18;
    rule(y);
  };
  const sub = (t0, k = 14) => {
    pdf.text(M, y, t0, { s: k, b: true });
    y += 6;
  };
  const est = P.checks.some(c => c.id === 'est'),
    st = P.crit
      ? `No es pot muntar: ${P.crit} ${P.crit === 1 ? 'error' : 'errors'}`
      : P.warn
        ? `Es pot muntar, amb ${P.warn} ${P.warn === 1 ? 'avís' : 'avisos'}`
        : est
          ? 'Encaixa, amb dades per confirmar'
          : 'Es pot muntar sense canvis';
  const draw = {
    cover() {
      head(d.title || 'Projecte de PC', [d.author, `${P.c.name} · ${P.g.name}`].filter(Boolean).join(' · '));
      const O = d.own || {};
      let ox = M + CW;
      if (O.logo) {
        const lh = Math.min(34, (110 * O.logo.h) / O.logo.w),
          lw = (lh * O.logo.w) / O.logo.h;
        pdf.image(O.logo, M + CW - lw, 30, lw, lh);
        ox -= lw + 10;
      }
      if (O.name) pdf.text(ox, 48, pdf.lines(O.name, 190, 11.5, true)[0], { s: 11.5, b: true, a: 'r' });
      if (O.info) pdf.text(ox, 61, pdf.lines(O.info, 230, 8.6)[0], { s: 8.6, c: mute, a: 'r' });
      if (d.shots.hero && d.shots.hero.url) {
        const w = CW * (d.parts.length > 10 || (d.cover || []).length > 2 ? 0.82 : 0.9);
        y += img(d.shots.hero, M + (CW - w) / 2, y, w) + 28;
      }
      const k = [
        ...(d.noPrice
          ? []
          : [
              [`${Math.round(B.total).toLocaleString('ca-ES')} €`, B.missing ? (B.missing === 1 ? 'falta 1 preu' : `falten ${B.missing} preus`) : 'aproximat, IVA inclòs']
            ]),
        [`${t.pw.total} W`, `consum en ${d.load.toLowerCase()}`],
        P.g.none ? [`${t.cpu} °C`, 'processador'] : [`${t.cpu} / ${t.gpu} °C`, 'processador / gràfica'],
        [`${t.noise} dB`, 'soroll estimat']
      ];
      k.forEach(([a, b], i) => {
        pdf.text(M + (i * CW) / k.length, y, a, { s: 17, b: true });
        pdf.text(M + (i * CW) / k.length, y + 15, b, { s: 9.5, c: mute });
      });
      y += 40;
      const lv = LV[P.crit ? 'crit' : P.warn ? 'warn' : 'ok'];
      pdf.rect(M, y - 13, CW, 24, lv[0]);
      pdf.text(M + 10, y + 3, st, { s: 11, b: true, c: lv[1] });
      y += 34;
      const Q = d.qr ? 112 : 0;
      if (Q) {
        const m = Q / d.qr.n;
        d.qr.runs.forEach(([a, b, w]) => pdf.rect(M + CW - Q + a * m, y - 8 + b * m, w * m + 0.05, m + 0.05, '#000000'));
        pdf.text(M + CW - Q / 2, y + Q + 5, 'Obre\'l en 3D', { s: 9, c: mute, a: 'c', url: d.url });
      }
      d.parts.forEach(([r, nm]) => {
        pdf.text(M, y, r, { s: 9.5, c: mute });
        pdf.text(M + 105, y, pdf.lines(nm, CW - 105 - (Q && Q + 14), 10.5, true)[0], { s: 10.5, b: true });
        y += 17.5;
      });
      if (d.size) {
        pdf.text(M, y, 'Mides', { s: 9.5, c: mute });
        pdf.text(M + 105, y, d.size, { s: 10 });
        y += 17.5;
      }
      if (d.cover && d.cover.length && y + 14 < END) {
        pdf.text(M, y, 'Cobreix', { s: 9.5, c: mute });
        pdf.text(M + 105, y, pdf.lines(d.cover.map(([n, v]) => `${n} ${v} %`).join(' · '), CW - 105, 10)[0], { s: 10 });
        y += 17.5;
      }
      if (d.notes) {
        y += 12;
        pdf.text(M, y, 'Notes', { s: 9.5, c: mute });
        const L = d.notes.split(/\n/).flatMap(q => (q.trim() ? pdf.lines(q, CW - 105, 10) : ['']));
        let first = true;
        L.forEach(l => {
          if (y + 14 > END && !first) need(99);
          pdf.text(M + 105, y, l, { s: 10 });
          y += 13.5;
          first = false;
        });
      }
    },
    views() {
      head('Vistes', 'A escala, amb cada peça a la posició calculada');
      const vw = (CW - 14) / 2;
      d.shots.views.forEach((v, i) => {
        const x = M + (i % 2) * (vw + 14),
          h = (vw * v.h) / v.w,
          yy = y + Math.floor(i / 2) * (h + 32);
        img(v, x, yy, vw);
        pdf.text(x, yy + h + 14, v.t, { s: 10, b: true });
      });
    },
    parts() {
      head('Peces', 'Mides i característiques que fa servir el muntatge');
      d.parts.forEach(([r, nm, sp]) => {
        need(42);
        rule(y);
        pdf.text(M, y + 15, r, { s: 9.5, c: mute });
        const L = pdf.lines(nm, CW - 105, 11, true).slice(0, 2);
        L.forEach((l, i) => pdf.text(M + 105, y + 15 + i * 13, l, { s: 11, b: true }));
        const e = pdf.para(M + 105, y + 16 + L.length * 13, sp, CW - 105, { s: 9.5, c: mute, max: 2 });
        y = Math.max(y + (d.parts.length > 10 ? 31 : 38), e + (d.parts.length > 10 ? -4 : 1));
      });
      rule(y);
      y += 30;
      need(60 + d.fans.length * 20);
      sub('Ventiladors');
      const X = [
        [M, 'l'],
        [M + 150, 'l'],
        [M + 390, 'l'],
        [M + CW, 'r']
      ];
      cols(['Posició', 'Model', 'Sentit', 'Cabal'], X);
      d.fans.forEach(f => {
        need(22);
        f.forEach((q, i) => pdf.text(X[i][0], y + 14, i === 1 ? pdf.lines(q, 230, 10)[0] : q, { s: 10, b: i === 0, a: X[i][1] }));
        y += 20;
        rule(y);
      });
      y += 30;
      need(70);
      pdf.text(M, y, 'Col·locació de la font', { s: 14, b: true });
      y = pdf.para(M, y + 17, d.psuText, CW, { s: 10 });
    },
    budget() {
      head('Pressupost aproximat', `Preus amb IVA vistos el ${PRICE_DATE}. Canvien cada dia: comprova'ls abans de comprar.`);
      const X = [
        [M, 'l'],
        [M + 330, 'r'],
        [M + 415, 'r'],
        [M + CW, 'r']
      ];
      cols(['Peça', 'Unitats', 'Preu', 'Subtotal'], X);
      B.rows.forEach(r => {
        const L = pdf.lines(r.name, 270, 10.5, true).slice(0, 2),
          f = pdf.lines(r.src, 300, 8.8).slice(0, 2),
          h = 15 + L.length * 12.5 + f.length * 11;
        if (need(h)) cols(['Peça', 'Unitats', 'Preu', 'Subtotal'], X);
        const y2 = y + 15 + L.length * 12.5;
        L.forEach((l, i) => pdf.text(M, y + 15 + i * 12.5, l, { s: 10.5, b: true }));
        f.forEach((l, i) => pdf.text(M, y2 + i * 11, l, { s: 8.8, c: mute }));
        pdf.text(X[1][0], y + 15, String(r.q), { s: 10.5, a: 'r' });
        if (r.stock) pdf.text(X[3][0], y + 15, 'inclòs', { s: 10.5, a: 'r', c: mute });
        else {
          pdf.text(X[2][0], y + 15, r.unit ? eur(r.unit) : 'sense preu', { s: 10.5, a: 'r', c: r.unit ? '#15171a' : mute });
          pdf.text(X[3][0], y + 15, r.unit ? eur(r.unit * r.q) : '–', { s: 10.5, b: true, a: 'r' });
        }
        y = y2 + f.length * 11 - 2;
        rule(y);
      });
      need(110);
      y += 26;
      pdf.text(M, y, B.missing ? `Total, a falta de ${B.missing} ${B.missing === 1 ? 'preu' : 'preus'}` : 'Total aproximat', { s: 13, b: true });
      pdf.text(M + CW, y, eur(B.total), { s: 18, b: true, a: 'r', c: acc });
      y += 20;
      if (B.left < B.total) {
        pdf.text(M, y, 'Et queda per comprar', { s: 10.5, c: mute });
        pdf.text(M + CW, y, eur(B.left), { s: 11, b: true, a: 'r' });
        y += 18;
      }
      y = pdf.para(M, y, `${B.text}${B.extras ? '' : ' No inclou el sistema operatiu, el muntatge ni els perifèrics.'}`, CW, { s: 9.5, c: mute }) + 5;
      if (d.apart.length) {
        need(60);
        y = pdf.para(M, y + 4, `Et caldrà a part: ${d.apart.map(a => a[0]).join('; ')}.`, CW, { s: 10 }) + 8;
      }
      pdf.text(M, y, 'Fonts dels preus:', { s: 9, c: mute });
      let fx = M + 78;
      PRICE_SRC.forEach(([a, u]) => {
        fx += pdf.text(fx, y, a, { s: 9, c: acc, url: u }) + 12;
      });
    },
    audit() {
      head('Compatibilitat i marges', `${st}. ${P.checks.length} comprovacions, puntuació ${P.score} de 100.`);
      P.checks.forEach(c => {
        const L = pdf.lines(c.detail, CW - 170, 9.2).slice(0, 4),
          tt = pdf.lines(c.title, 106, 9.4, true).slice(0, 2),
          h = Math.max(24, 11 + L.length * 11.6, 13 + tt.length * 11);
        need(h + 2);
        rule(y);
        const lv = LV[c.level];
        pdf.rect(M, y + 5, 50, 14, lv[0]);
        pdf.text(M + 25, y + 15, lv[2], { s: 8.6, b: true, c: lv[1], a: 'c' });
        tt.forEach((l, i) => pdf.text(M + 58, y + 15 + i * 11, l, { s: 9.4, b: true }));
        L.forEach((l, i) => pdf.text(M + 170, y + 15 + i * 11.6, l, { s: 9.2, c: '#33373c' }));
        y += h;
      });
      rule(y);
      y += 28;
      need(60 + d.margins.length * 18);
      sub('Marges');
      y += 6;
      const mx = Math.max(60, ...d.margins.map(q => q[1]));
      d.margins.forEach(([l, v, w, c]) => {
        const col = v < c ? '#c4202b' : v < w ? '#b06f00' : '#1b7a46';
        pdf.text(M, y + 11, l, { s: 10 });
        pdf.rect(M + 215, y + 4, 210, 8, '#ececea');
        pdf.rect(M + 215, y + 4, Math.max(2, Math.min(1, Math.max(0, v) / mx) * 210), 8, col);
        pdf.text(M + CW, y + 11, `${v} mm`, { s: 10, b: true, a: 'r', c: col });
        y += 18;
      });
    },
    plan() {
      head('Plànol acotat', 'Cotes en mil·límetres. No el facis servir per mesurar sobre el paper.');
      const h = Math.min(END - y, (CW * d.plan.h) / d.plan.w),
        w = (h * d.plan.w) / d.plan.h;
      pdf.image(d.plan, M + (CW - w) / 2, y, w, h);
      y += h;
    },
    heat() {
      head('Temperatures i aire', `En ${d.load.toLowerCase()}, amb ${t.amb} °C a l'habitació, quan tot s'ha estabilitzat. Són estimacions.`);
      const k = [
        ['Processador', t.cpu, 85, t.limC],
        ...(P.g.none ? [] : [['Gràfica', t.gpu, 80, t.limG]]),
        ['SSD', t.storage, 70, 82],
        ['Aire de dins', Math.max(t.TL, t.TU), 42, 52]
      ];
      k.forEach(([l, v, w, c], i) => {
        pdf.text(M + (i * CW) / 4, y + 16, `${v} °C`, { s: 20, b: true, c: v >= c ? '#c4202b' : v >= w ? '#8a5000' : '#15171a' });
        pdf.text(M + (i * CW) / 4, y + 31, l, { s: 9.5, c: mute });
      });
      y += 58;
      sub("Des que l'engegues");
      y += 8;
      const s = t.series,
        end = s[s.length - 1][0],
        ch = 150,
        cx = M + 24,
        cw = CW - 24,
        mx = Math.max(90, ...s.map(q => Math.max(q[1], q[2]))),
        px = v => cx + (v / end) * cw,
        py = v => y + ch - ((v - 15) / (mx - 15)) * ch;
      [20, 40, 60, 80].forEach(v => {
        pdf.path(
          [
            [cx, py(v)],
            [cx + cw, py(v)]
          ],
          line,
          0.5
        );
        pdf.text(cx - 5, py(v) + 3, `${v}°`, { s: 8.5, c: mute, a: 'r' });
      });
      [0, 10, 20, 30].filter(v => v <= end + 0.5).forEach(v => pdf.text(px(v), y + ch + 13, v ? `${v} min` : '0', { s: 8.5, c: mute, a: v >= 30 ? 'r' : v ? 'c' : 'l' }));
      [
        [1, '#1f45e0', 'Processador'],
        [2, '#c8551b', 'Gràfica'],
        [3, '#1b7a46', 'Aire interior']
      ].forEach(([i, c, l], q) => {
        pdf.path(
          s.map(z => [px(z[0]), py(z[i])]),
          c,
          1.8
        );
        pdf.text(cx + q * 84, y + ch + 30, l, { s: 9.5, b: true, c });
      });
      y += ch + 58;
      const y0 = y;
      sub('Balanç de calor');
      d.heat.forEach(([a, b, x]) => {
        const hd = x === undefined;
        if (hd && y > y0 + 8) y += 5;
        pdf.text(M + (hd ? 0 : 10), y + 14, a, { s: 10, b: hd });
        pdf.text(M + 238, y + 14, b, { s: 10, b: true, a: 'r' });
        y += 16.5;
      });
      const y1 = y;
      y = y0;
      pdf.text(M + 275, y, 'Aire per posició', { s: 14, b: true });
      y += 6;
      d.flows.forEach(([a, b, c]) => {
        pdf.text(M + 275, y + 14, a, { s: 10 });
        pdf.text(M + CW, y + 14, `${b} ${c}`, { s: 10, b: true, a: 'r' });
        y += 16.5;
      });
      y = pdf.para(M + 275, y + 20, d.pressure, CW - 275, { s: 9.5, c: mute });
      y = Math.max(y, y1);
    },
    steps() {
      head('Muntatge pas a pas', "Treballa amb la font desendollada i toca metall abans d'agafar les peces.");
      const iw = 80;
      d.shots.steps.forEach((v, i) => {
        need(iw + 4);
        if (v.url) img(v, M, y, iw);
        const x = M + iw + 14,
          tw = CW - iw - 14;
        pdf.text(x, y + 10, `${i + 1}. ${v.t}`, { s: 11.5, b: true });
        const e = pdf.para(x, y + 24, v.d, tw, { s: 9.6, c: '#33373c', max: 3, lh: 12 });
        pdf.text(x, e + 3, 'Eines', { s: 8.8, b: true, c: acc });
        const e2 = pdf.para(x + 40, e + 3, v.e, tw - 40, { s: 9, c: mute, max: 1 });
        pdf.text(x, e2 + 1, 'Compte', { s: 8.8, b: true, c: '#8a5000' });
        pdf.para(x + 40, e2 + 1, v.c, tw - 40, { s: 9, c: mute, max: 2 });
        y += iw + 4;
      });
    },
    wiring() {
      head('Connexions', "Què s'endolla a on, i quant recorre cada cable");
      const bx = (x, yy, w, h, a, b, c) => {
        pdf.rect(x, yy, w, h, '#ffffff', c, 1.6);
        pdf.para(x + 8, yy + 17, a, w - 16, { s: 10.5, b: true, max: 2, lh: 12 });
        if (b) pdf.text(x + 8, yy + h - 10, b, { s: 8.6, c: mute });
      };
      const wire = (pts, c, l, lx, ly) => {
          pdf.path(pts, c, 2.2);
          pdf.text(lx, ly, l, { s: 8.6, b: true, c });
        },
        mb = M + 205,
        rt = M + CW - 128;
      wire(
        [
          [M + 128, y + 112],
          [mb, y + 112]
        ],
        '#8a6d00',
        '24 pins',
        M + 142,
        y + 107
      );
      wire(
        [
          [M + 60, y + 84],
          [M + 60, y + 52],
          [mb, y + 52]
        ],
        '#8a6d00',
        P.cpu.ppt > 200 ? '2 x EPS 8 pins' : 'EPS 8 pins',
        M + 68,
        y + 47
      );
      wire(
        [
          [M + 60, y + 214],
          [M + 60, y + 316],
          [rt + 64, y + 316],
          [rt + 64, y + 298]
        ],
        '#c8551b',
        P.g.plug,
        M + 68,
        y + 311
      );
      [
        [49, '#2f8f93', 'CPU_FAN'],
        [123, '#5c6a78', 'CHA_FAN'],
        [197, '#6b7178', 'F_PANEL'],
        [270, '#c8551b', 'PCIe x16']
      ].forEach(([v, c, l]) =>
        wire(
          [
            [mb + 118, y + v],
            [rt, y + v]
          ],
          c,
          l,
          mb + 123,
          y + v - 5
        )
      );
      const nS = P.dr.sata.used;
      if (nS) {
        // Discos SATA: dades cap a la placa i corrent des de la font
        wire(
          [
            [M + 100, y + 249],
            [M + 160, y + 249],
            [M + 160, y + 262],
            [mb, y + 262]
          ],
          '#a34a78',
          'SATA',
          M + 165,
          y + 257
        );
        pdf.path(
          [
            [M + 90, y + 214],
            [M + 90, y + 232]
          ],
          '#8a6d00',
          2.2
        );
        bx(M + 72, y + 232, 76, 36, nS === 1 ? '1 disc' : `${nS} discos`, '', '#a34a78');
      }
      bx(M, y + 84, 128, 130, 'Font', `${P.ps.watt} W`, '#3f8a62');
      bx(mb, y + 34, 118, 250, 'Placa base', `${P.mb.ff}, ${P.dr.m2.used} SSD M.2`, '#5a8fc6');
      bx(rt, y + 22, 128, 54, P.co.type === 'aio' ? 'Bomba i radiador' : 'Dissipador', '', '#2f9fa3');
      bx(rt, y + 96, 128, 54, 'Ventiladors de caixa', P.fans.length === 1 ? '1 unitat' : `${P.fans.length} unitats`, '#8593a1');
      bx(rt, y + 170, 128, 54, 'Frontal de la caixa', 'botó, USB i àudio', '#8c939b');
      bx(rt, y + 244, 128, 54, P.g.short, '', '#d9762f');
      y += 344;
      const X = [
        [M, 'l'],
        [M + 190, 'l'],
        [M + CW, 'r']
      ];
      cols(['Cable', 'Va a', 'Recorregut'], X);
      d.conn.forEach(c => {
        need(24);
        pdf.text(M, y + 14, c[0], { s: 10, b: true });
        const e = pdf.para(M + 190, y + 14, c[1], 250, { s: 10, max: 2 });
        pdf.text(M + CW, y + 14, c[2], { s: 10, a: 'r' });
        y = Math.max(y + 20, e - 7);
        rule(y);
      });
    },
    start() {
      head('Primera arrencada', 'Marca cada punt a mesura que el comproves.');
      d.start.forEach(([t0, L]) => {
        need(50);
        y += 8;
        sub(t0, 13);
        y += 4;
        L.forEach(q => {
          const l = pdf.lines(q, CW - 24, 10.2);
          need(l.length * 13.6 + 6);
          pdf.rect(M, y + 3, 10, 10, null, '#8a8f96', 1);
          l.forEach((z, i) => pdf.text(M + 22, y + 12 + i * 13.6, z, { s: 10.2 }));
          y += l.length * 13.6 + 7;
        });
        y += 12;
      });
    }
  };
  Object.keys(PDF_SECTIONS)
    .filter(k => d.sec.includes(k) && !(k === 'budget' && d.noPrice) && !(k === 'views' && !(d.shots.views[0] || {}).url))
    .forEach(k => draw[k]());
  if (!pdf.pages.length) draw.cover();
  pdf.pages.forEach((p, i) => {
    pdf.ops = p.ops;
    pdf.text(M, pdf.H - 24, `PC Builder 3D · ${d.date}`, { s: 8.5, c: mute });
    pdf.text(M + CW, pdf.H - 24, `${i + 1} de ${pdf.pages.length}`, { s: 8.5, c: mute, a: 'r' });
  });
  return pdf.bytes();
}
