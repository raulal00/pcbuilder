/* ============================================================
   4h · COMPARTIR I INSTAL·LAR
   Un muntatge sencer cap dins de l'adreça (#PCB6.…): no cal servidor ni compte.
   El QR es genera aquí mateix i va també a la fitxa del client en PDF.
   ============================================================ */
// Codi QR en mode byte i correcció L. Torna una matriu de 0 i 1, o null si el text no hi cap
function qrMatrix(text) {
  const D = utf8(text),
    EC = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30],
    NB = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15],
    rawBits = v => {
      let r = (16 * v + 128) * v + 64;
      if (v > 1) {
        const n = Math.floor(v / 7) + 2;
        r -= (25 * n - 10) * n - 55;
        if (v > 6) r -= 36;
      }
      return r;
    };
  let v = 1;
  while (v < 31 && Math.floor(rawBits(v) / 8) - EC[v] * NB[v] < D.length + (v < 10 ? 2 : 3)) v++;
  if (v > 30) return null;
  const raw = Math.floor(rawBits(v) / 8),
    cap = raw - EC[v] * NB[v],
    n = 17 + 4 * v;
  // Dades: mode, llargada, text i farciment
  const bits = [],
    put = (x, k) => {
      for (let i = k - 1; i >= 0; i--) bits.push((x >> i) & 1);
    };
  put(4, 4);
  put(D.length, v < 10 ? 8 : 16);
  D.forEach(b => put(b, 8));
  put(0, Math.min(4, cap * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0xec; data.length < cap; p ^= 0xfd) data.push(p);
  // Reed-Solomon sobre GF(256)
  const mul = (a, b) => {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >> 7) * 0x11d);
      z ^= ((b >> i) & 1) * a;
    }
    return z;
  };
  const gen = Array(EC[v]).fill(0);
  gen[EC[v] - 1] = 1;
  for (let i = 0, root = 1; i < EC[v]; i++, root = mul(root, 2)) for (let j = 0; j < EC[v]; j++) gen[j] = mul(gen[j], root) ^ (gen[j + 1] || 0);
  const nb = NB[v],
    short = Math.floor(raw / nb),
    nShort = nb - (raw % nb),
    blocks = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const d = data.slice(k, (k += short - EC[v] + (i < nShort ? 0 : 1))),
      r = Array(EC[v]).fill(0);
    d.forEach(b => {
      const f = b ^ r.shift();
      r.push(0);
      gen.forEach((g, j) => (r[j] ^= mul(g, f)));
    });
    blocks.push([d, r]);
  }
  const out = [];
  for (let i = 0; i <= short - EC[v]; i++) blocks.forEach(b => i < b[0].length && out.push(b[0][i]));
  for (let i = 0; i < EC[v]; i++) blocks.forEach(b => out.push(b[1][i]));
  // Patrons fixos
  const M = Array.from({ length: n }, () => Array(n).fill(0)),
    F = Array.from({ length: n }, () => Array(n).fill(false)),
    set = (x, y, b) => {
      if (x < 0 || y < 0 || x >= n || y >= n) return;
      M[y][x] = b ? 1 : 0;
      F[y][x] = true;
    };
  for (let i = 0; i < n; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]])
    for (let y = -4; y < 5; y++)
      for (let x = -4; x < 5; x++) {
        const d = Math.max(Math.abs(x), Math.abs(y));
        set(cx + x, cy + y, d !== 2 && d !== 4);
      }
  if (v > 1) {
    const k = Math.floor(v / 7) + 2,
      step = Math.ceil((n - 13) / (2 * k - 2)) * 2,
      A = [6, ...Array.from({ length: k - 1 }, (_, i) => n - 7 - i * step).reverse()];
    A.forEach((x, i) =>
      A.forEach((y, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === k - 1) || (i === k - 1 && j === 0)) return;
        for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) set(x + a, y + b, Math.max(Math.abs(a), Math.abs(b)) !== 1);
      })
    );
  }
  const format = mask => {
    const d = (1 << 3) | mask; // correcció L
    let r = d;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537);
    const b = ((d << 10) | r) ^ 0x5412,
      g = i => (b >> i) & 1;
    for (let i = 0; i < 6; i++) set(8, i, g(i));
    set(8, 7, g(6));
    set(8, 8, g(7));
    set(7, 8, g(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i));
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, g(i));
    set(8, n - 8, 1);
  };
  format(0);
  if (v > 6) {
    let r = v;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >> 11) * 0x1f25);
    const b = (v << 12) | r;
    for (let i = 0; i < 18; i++) {
      const x = n - 11 + (i % 3),
        y = Math.floor(i / 3);
      set(x, y, (b >> i) & 1);
      set(y, x, (b >> i) & 1);
    }
  }
  let i = 0;
  for (let right = n - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    for (let k = 0; k < n; k++)
      for (let j = 0; j < 2; j++) {
        const x = right - j,
          y = ((right + 1) & 2) === 0 ? n - 1 - k : k;
        if (!F[y][x] && i < out.length * 8) {
          M[y][x] = (out[i >> 3] >> (7 - (i & 7))) & 1;
          i++;
        }
      }
  }
  // Es tria la màscara que deixa menys zones llises i un repartiment més igual de blanc i negre
  const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2],
    flip = m => {
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!F[y][x] && MASK[m](x, y) === 0) M[y][x] ^= 1;
    },
    cost = () => {
      let c = 0,
        dark = 0;
      for (let y = 0; y < n; y++) {
        let a = 0,
          b = 0;
        for (let x = 0; x < n; x++) {
          dark += M[y][x];
          a = x && M[y][x] === M[y][x - 1] ? a + 1 : 1;
          b = x && M[x][y] === M[x - 1][y] ? b + 1 : 1;
          c += (a === 5 ? 3 : a > 5 ? 1 : 0) + (b === 5 ? 3 : b > 5 ? 1 : 0);
          if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) c += 3;
        }
      }
      return c + Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10;
    };
  let best = 0,
    low = Infinity;
  for (let m = 0; m < 8; m++) {
    flip(m);
    format(m);
    const c = cost();
    if (c < low) [low, best] = [c, m];
    flip(m);
  }
  flip(best);
  format(best);
  return M;
}
// Franges negres de cada fila: [x, y, llargada]
const qrRuns = M =>
  M.flatMap((r, y) => {
    const o = [];
    for (let x = 0; x < r.length; x++) if (r[x]) (x && r[x - 1] ? o[o.length - 1][2]++ : o.push([x, y, 1]));
    return o;
  });
const qrSvg = M => `<svg class="qr" viewBox="-4 -4 ${M.length + 8} ${M.length + 8}" role="img" aria-label="Codi QR del muntatge" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h${M.length + 8}v${M.length + 8}h-${M.length + 8}z"/><path fill="#000" d="${qrRuns(M).map(([x, y, w]) => `M${x} ${y}h${w}v1h-${w}z`).join('')}"/></svg>`;

// Adreça pública del programa: la mateixa pàgina si és en una web, o la que s'hagi escrit
const inWeb = () => location.protocol === 'https:' && !window.claude;
const webUrl = () => (inWeb() ? location.origin + location.pathname : OWN.web || (offCat().botiga || {}).web || '');
const shareUrl = () => (webUrl() ? `${webUrl()}#${shareCode()}` : '');
function shareText() {
  const B = budget(state, P),
    no = state.doc.noPrice,
    u = shareUrl();
  return [state.doc.title || `PC amb ${P.g.none ? P.cpu.name : `${P.g.short} i ${P.cpu.name}`}`, '', ...B.rows.filter(r => !r.stock).map(r => `${r.role}: ${r.name}${r.q > 1 ? ` (${r.q} unitats)` : ''}`), ...(no ? [] : ['', `Total aproximat: ${euro(B.total, 0)}, IVA inclòs`]), ...(OWN.name ? ['', OWN.name] : []), ...(u ? ['', u] : [])].join('\n');
}
const shareHtml = () => {
  const u = shareUrl(),
    M = u && qrMatrix(u);
  return `${u ? `${M ? `<div class="qrw">${qrSvg(M)}</div><p class="note" style="text-align:center;margin:8px 0 14px">Amb la càmera del mòbil s'obre aquest mateix muntatge en 3D.</p>` : ''}
    <div class="wrapb">${navigator.share ? '<button type="button" class="btn pri" data-act="shsend">Envia\'l</button>' : ''}<button type="button" class="btn${navigator.share ? '' : ' pri'}" data-act="shlink">Copia l'enllaç</button><button type="button" class="btn" data-act="shtext">Copia el resum</button>${M ? '<button type="button" class="btn" data-act="shqr">Desa el QR</button>' : ''}</div>` : `<div class="wrapb">${navigator.share ? '<button type="button" class="btn pri" data-act="shsend">Envia el resum</button>' : ''}<button type="button" class="btn${navigator.share ? '' : ' pri'}" data-act="shtext">Copia el resum</button><button type="button" class="btn" data-act="copycode">Copia el codi</button></div><p class="note" style="margin:10px 0 0">Qui rebi el codi l'enganxa a Munta, «Comença de nou», i veu el mateix PC.</p>`}
    ${inWeb() ? '' : `<label class="f" style="margin-top:16px"><span>Adreça web del programa${I('enllac')}</span><input type="url" inputmode="url" id="own-web" maxlength="600" autocomplete="off" spellcheck="false" placeholder="https://…" value="${esc(OWN.web)}"></label><p class="note" style="margin:8px 0 0">${OWN.web ? 'Els enllaços i el QR porten a aquesta adreça.' : 'Si el tens penjat en una web, escriu-ne l\'adreça i podràs enviar un enllaç i un QR.'}</p>`}`;
};
const ACT_SHARE = {
  share: () => openDlg('Comparteix el muntatge', `<div id="shr">${shareHtml()}</div>`),
  shlink: () => copyText(shareUrl(), 'Enllaç copiat.'),
  shtext: () => copyText(shareText(), 'Resum copiat.'),
  shsend: () => navigator.share({ title: 'PC Builder 3D', text: shareText() }).catch(() => {}),
  shqr: () => {
    const M = qrMatrix(shareUrl()),
      k = Math.ceil(1000 / (M.length + 8)),
      c = document.createElement('canvas'),
      g = c.getContext('2d');
    c.width = c.height = (M.length + 8) * k;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#000';
    qrRuns(M).forEach(([x, y, w]) => g.fillRect((x + 4) * k, (y + 4) * k, w * k, k));
    c.toBlob(b => saveFile(`${slug()}-qr.png`, b));
  },
  install: () => {
    const e = installer.e;
    if (!e) return;
    e.prompt();
    e.userChoice.then(() => {
      installer.e = null;
      if ($('inst')) $('inst').remove();
    });
  }
};
function shareEvent(e) {
  if (e.target.id !== 'own-web') return false;
  if (e.type !== 'change') return true;
  const v = e.target.value.trim(),
    u = httpsUrl(v).replace(/#.*$/, '');
  if (v && !u) toast('L\'enllaç ha de començar per https://');
  else {
    OWN.web = u;
    saveOwn();
    $('shr').innerHTML = shareHtml();
  }
  return true;
}
// Muntatge que arriba amb l'enllaç. Si porta una peça que només és al catàleg de la web, es torna a provar quan ha baixat
let pendingCode = '';
function openHash() {
  const m = location.hash.match(/PCB[56]\.[\w.-]+/);
  if (!m) return;
  try {
    history.replaceState(null, '', location.pathname + location.search);
  } catch (_) {}
  try {
    const lost = openCode(m[0]);
    state.seen = true;
    pendingCode = lost.length ? m[0] : '';
    refresh();
    toast(lost.length ? `Obert, però no s'ha trobat: ${lost.map(r => ROLES[r].toLowerCase()).join(', ')}.` : "Aquest és el muntatge que t'han enviat.", 'Torna al meu', ACT.undo);
  } catch (e) {
    toast(e.message);
  }
}
const retryHash = () => {
  if (!pendingCode) return;
  const c = pendingCode;
  pendingCode = '';
  try {
    undo.pop();
    if (!openCode(c).length) toast("Aquest és el muntatge que t'han enviat.");
  } catch (_) {}
};
// Aplicació instal·lable: només en una web pròpia i si els fitxers hi són
const installer = (window.__pcInst = window.__pcInst || { e: null });
function initWeb() {
  openHash();
  window.addEventListener('hashchange', openHash, { signal: SIG });
  if (!inWeb() || window !== window.top || installer.on) return;
  installer.on = true;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installer.e = e;
  });
  fetch('manifest.webmanifest')
    .then(r => (r.ok ? r.json() : Promise.reject()))
    .then(() => {
      for (const [rel, href] of [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'icona-192.png']]) document.head.append(Object.assign(document.createElement('link'), { rel, href }));
      if ('serviceWorker' in navigator) return navigator.serviceWorker.register('sw.js');
    })
    .catch(() => {});
}
