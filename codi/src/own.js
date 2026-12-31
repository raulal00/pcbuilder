/* ============================================================
   4e · DADES PRÒPIES: nom, logotip i llista de preus
   Serveix a una botiga per vendre amb els seus preus i el seu estoc, i a qualsevol
   per posar el seu nom als documents. OWN és a part de «state»: no surt als projectes ni als codis.
   ============================================================ */
const OKEY = 'pcbuilder3d.own',
  OLDKEY = 'pcbuilder3d.biz'; // versió 6.0: hi podia haver clients i pressupostos
const CAT_MODE = { all: 'Tot el catàleg', safe: 'Verificades i pròpies', stock: 'Només amb estoc' };
const txt = (v, n) => String(v ?? '').slice(0, n),
  posN = v => (isFinite(+v) && +v > 0 ? Math.min(+v, 1e6) : 0);
function cleanOwn(raw) {
  const s = raw && typeof raw === 'object' ? raw : {},
    l = s.logo,
    tar = {};
  Object.entries(s.tar && typeof s.tar === 'object' ? s.tar : {})
    .slice(0, 8000)
    .forEach(([k, t]) => {
      if (/^[a-z]+:.{1,90}$/.test(k) && t && typeof t === 'object') tar[k] = { ref: txt(t.ref, 40), pvp: posN(t.pvp), st: t.st === null || t.st === undefined || t.st === '' ? null : posN(t.st) };
    });
  return {
    name: txt(s.name, 80),
    info: txt(s.info, 160),
    logo: l && /^data:image\/jpeg;base64,[\w+/=]+$/.test(l.url) && l.w > 0 && l.h > 0 ? { url: l.url, w: +l.w, h: +l.h } : null,
    v: 1,
    // Fins a la 6.2 hi havia una edició reduïda que ho deixava en «safe»: ara tothom comença amb el catàleg sencer
    cat: CAT_MODE[s.cat] && (s.v === 1 || s.cat !== 'safe') ? s.cat : 'all',
    web: httpsUrl(s.web),
    src: Object.fromEntries(['cat', 'parts', 'price'].map(k => [k, httpsUrl(s.src && s.src[k])])),
    tar
  };
}
// De la versió 6.0 se'n conserven el nom, el logotip i els preus
const fromOld = b => {
  if (!b || !b.shop) return null;
  const s = b.shop,
    k = (1 + (+s.mk || 0) / 100) * (1 + (+s.iva || 21) / 100);
  return { name: s.name, info: [s.addr, s.tel, s.mail].filter(Boolean).join(' · '), logo: s.logo, tar: Object.fromEntries(Object.entries(b.tar || {}).map(([i, t]) => [i, { ...t, pvp: t.pvp || Math.round((+t.cost || 0) * k * 100) / 100 }])) };
};
const oldDocs = () => {
  const b = stored(OLDKEY) || {};
  return ['quotes', 'orders', 'cust'].some(k => Array.isArray(b[k]) && b[k].length) ? b : null;
};
let OWN = null;
function saveOwn() {
  clearTimeout(saveOwn.t);
  saveOwn.t = setTimeout(() => {
    try {
      localStorage.setItem(OKEY, JSON.stringify(OWN));
    } catch (_) {
      toast('El navegador no deixa desar.');
    }
  }, 150);
}
const tarOf = (r, x) => OWN && OWN.tar[`${r}:${x.id}`];
const stockTag = (r, x) => {
  const t = tarOf(r, x);
  return t && t.st !== null ? ` · <span class="stk${t.st > 0 ? '' : ' z'}">${t.st > 0 ? `${t.st} en estoc` : 'sense estoc'}</span>` : '';
};
function applyCatalog() {
  const m = OWN.cat,
    key = m === 'stock' ? `stock${JSON.stringify(Object.entries(OWN.tar).filter(([, t]) => t.st > 0).map(t => t[0])).length}` : m;
  if (applyCatalog.k === key) return;
  applyCatalog.k = key;
  setVisible(m === 'all' ? null : m === 'safe' ? (r, x) => !x.ext : (r, x) => x.none || r === 'fan' || (OWN.tar[`${r}:${x.id}`] || {}).st > 0);
  memo = { k: '' };
}
const HEADS = {
  ref: ['ref', 'referencia', 'sku', 'codi', 'codigo', 'ean', 'ean13', 'codi ean', 'codigo ean', 'codi de barres', 'codigo de barras', 'mpn', 'part number', 'ref fabricant', 'ref fabricante', 'referencia fabricant', 'referencia fabricante'],
  name: ['nom', 'nombre', 'article', 'articulo', 'descripcio', 'descripcion', 'producte', 'producto', 'name'],
  pvp: ['pvp', 'preu', 'precio', 'venda', 'venta', 'preu venda', 'precio venta', 'price'],
  st: ['estoc', 'stock', 'existencies', 'existencias', 'unitats', 'unidades', 'quantitat', 'cantidad', 'disponible']
};
const money = v => {
  let t = String(v ?? '').replace(/[^\d.,-]/g, '');
  t = /,\d{1,2}$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  return Math.max(0, parseFloat(t) || 0);
};
const toks = t => norm(t).replace(/(\d)\s*(tb|gb|w|mm)\b/g, '$1 $2').split(/[^a-z0-9]+/).filter(Boolean);
const WEAK = new Set(['gb', 'tb', 'w', 'mm', 'x', 'de', 'the', 'edition', 'black', 'white', 'negre', 'negro']);
// Casa cada fila amb la peça del catàleg que té totes les paraules a la descripció
function readTariff(text) {
  const rows = splitCsv(String(text).replace(/^\ufeff/, '').trim());
  if (rows.length < 2) return { err: 'Hi falten files: la primera línia són els noms de les columnes.' };
  const H = rows[0].map(h => norm(h).replace(/[.()€%]/g, ' ').replace(/\s+/g, ' ').trim()),
    at = Object.fromEntries(Object.entries(HEADS).map(([k, a]) => [k, H.findIndex(h => a.includes(h))]));
  if (at.name < 0 || at.pvp < 0) return { err: 'Calen una columna «nom» i una de «pvp».' };
  const refCols = H.map((h, i) => (HEADS.ref.includes(h) ? i : -1)).filter(i => i >= 0);
  const idx = new Map();
  PART_ROLES.forEach(r =>
    ((FULL || CATALOG)[r] || []).concat(CATALOG[r].filter(x => x.mine)).forEach(x => {
      if (x.none) return;
      const T = [...new Set(toks(x.name))],
        key = T.filter(q => !WEAK.has(q)).sort((a, b) => b.length - a.length)[0];
      if (key) (idx.get(key) || idx.set(key, []).get(key)).push([T, r, x]);
    })
  );
  const hit = [],
    miss = [];
  rows.slice(1, 8001).forEach(q => {
    const name = txt(q[at.name], 160).trim(),
      ref = at.ref < 0 ? '' : txt(q[at.ref], 40).trim(),
      pvp = money(q[at.pvp]),
      st = at.st < 0 || q[at.st] === undefined || q[at.st] === '' ? null : Math.round(money(q[at.st]));
    if (!name) return;
    const S = new Set(toks(name));
    // L'EAN o la referència del fabricant manen; si no hi són, es mira la descripció
    const byr = refCols.map(i => byRef(q[i])).find(Boolean);
    let best = byr ? [null, ...byr] : null;
    if (!best) S.forEach(w => (idx.get(w) || []).forEach(c => (!best || c[0].length > best[0].length) && c[0].every(z => S.has(z)) && (best = c)));
    best ? hit.push({ k: `${best[1]}:${best[2].id}`, name, to: best[2].name, t: { ref, pvp, st } }) : miss.push([ref, name, pvp || '', st ?? '']);
  });
  return { hit, miss };
}
const tarCsv = L => '\ufeff' + [['ref', 'nom', 'pvp', 'estoc'], ...L].map(r => r.map(v => csvCell(typeof v === 'number' ? dec(v) : v)).join(';')).join('\r\n');
let tarRes = null;
const ownBlock = () => {
  const n = Object.keys(OWN.tar).length,
    o = tarRes;
  return `<details class="hq" id="own"${o || $('own')?.open ? ' open' : ''}><summary>Preus i estoc propis${n ? ` <span class="note num">${n.toLocaleString('ca-ES')}</span>` : ''}</summary><p class="note" style="margin:0 0 10px">Per a una botiga: importa la teva llista i tot el programa farà servir els teus preus. ${INFO.tarifa[1]}</p>
    <textarea id="tar-txt" rows="4" spellcheck="false" aria-label="Llista de preus en CSV" placeholder="ref;nom;pvp;estoc&#10;100-1;AMD Ryzen 7 9700X;289,90;4"></textarea><input type="file" id="tar-file" accept=".csv,.txt,text/csv,text/plain" hidden>
    <div class="wrapb" style="margin-top:8px"><button type="button" class="btn" data-act="tarfile">Obre un CSV</button><button type="button" class="btn pri" data-act="tarchk">Revisa</button><button type="button" class="btn" data-act="updsrc">Enllaça un full</button>${n ? '<button type="button" class="btn" data-act="tarsave">Desa la llista</button><button type="button" class="btn" data-act="tarclr">Esborra-la</button>' : ''}</div>
    ${!o ? '' : o.err ? `<p class="err">${o.err}</p>` : `<p style="margin-top:12px"><b>${o.hit.length} ${o.hit.length === 1 ? 'fila reconeguda' : 'files reconegudes'}</b>, ${o.miss.length} sense parella al catàleg.</p>${o.hit.slice(0, 6).map(h => `<p class="chg"><small>${esc(h.name)}</small>${esc(h.to)}, ${euro(h.t.pvp)}</p>`).join('')}<div class="wrapb" style="margin-top:8px"><button type="button" class="btn pri" data-act="targo"${o.hit.length ? '' : ' disabled'}>Aplica-les</button>${o.miss.length ? '<button type="button" class="btn" data-act="tarmiss">Desa les que falten</button>' : ''}</div>${o.miss.length ? '<p class="note" style="margin-top:8px">Les que falten les pots afegir amb les seves mides des d\'Ajuda, Base de dades.</p>' : ''}`}
    <h3 class="sub">Peces que es poden triar${I('llicencia')}</h3>${chips('cat', CAT_MODE, OWN.cat, 'owncat')}</details>`;
};
const brandBlock = () => {
  const b = oldDocs();
  return `<div style="margin:22px 0 8px"><h2>Nom i logotip${I('marca')}</h2><div class="fields"><label class="f wide">Nom de la botiga o teu<input type="text" id="own-name" data-own="name" maxlength="80" autocomplete="off" value="${esc(OWN.name)}"></label><label class="f wide">Adreça, telèfon o web<input type="text" id="own-info" data-own="info" maxlength="160" autocomplete="off" value="${esc(OWN.info)}"></label></div><div class="lgo">${OWN.logo ? `<img src="${OWN.logo.url}" alt="Logotip">` : ''}<button type="button" class="btn" data-act="logopick">${OWN.logo ? 'Canvia el logotip' : 'Posa el logotip'}</button>${OWN.logo ? '<button type="button" class="btn" data-act="logodel">Treu-lo</button>' : ''}</div><input type="file" id="logo-file" accept="image/*" hidden></div>
    ${b ? '<div class="hero neu" id="old-docs"><p>Aquest navegador encara guarda clients o pressupostos de la versió 6.0, que ja no es fan servir.</p><div class="row"><button type="button" class="btn" data-act="oldsave">Desa-los en un fitxer</button><button type="button" class="btn" data-act="olddel">Esborra\'ls</button></div></div>' : ''}`;
};
// El logotip es desa petit i en JPEG, que és el que admet el PDF
const readLogo = f =>
  new Promise((ok, ko) => {
    const u = URL.createObjectURL(f),
      im = new Image();
    im.onload = () => {
      const k = Math.min(1, 480 / im.width, 200 / im.height),
        c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * k));
      c.height = Math.max(1, Math.round(im.height * k));
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      ok({ url: c.toDataURL('image/jpeg', 0.92), w: c.width, h: c.height });
    };
    im.onerror = ko;
    im.src = u;
  });
const ownChanged = () => {
  memo = { k: '' };
  applyCatalog();
  saveOwn();
  keep(refresh);
};
const ACT_OWN = {
  tarfile: () => $('tar-file').click(),
  tarchk: () => {
    const t = $('tar-txt').value;
    tarRes = readTariff(t);
    keep(renderBudget);
    $('tar-txt').value = t;
  },
  targo: () => {
    const n = tarRes.hit.length;
    tarRes.hit.forEach(h => (OWN.tar[h.k] = h.t));
    tarRes = null;
    ownChanged();
    toast(`${n} ${n === 1 ? 'preu aplicat' : 'preus aplicats'}.`);
  },
  tarmiss: () => saveFile('sense-parella.csv', tarCsv(tarRes.miss)),
  tarsave: () =>
    saveFile('llista-de-preus.csv', tarCsv(Object.entries(OWN.tar).map(([k, t]) => {
      const [r, id] = k.split(/:(.*)/),
        x = byId(r, id);
      return [t.ref, x ? x.name : id, t.pvp || '', t.st ?? ''];
    }))),
  tarclr: () => {
    const was = OWN.tar;
    OWN.tar = {};
    ownChanged();
    toast('Llista esborrada.', 'Desfés', () => {
      OWN.tar = was;
      ownChanged();
    });
  },
  owncat: v => {
    OWN.cat = v;
    ownChanged();
  },
  logopick: () => $('logo-file').click(),
  logodel: () => {
    OWN.logo = null;
    saveOwn();
    keep(renderDocs);
  },
  oldsave: () => saveFile('dades-versio-6.0.json', JSON.stringify(stored(OLDKEY), null, 1)),
  olddel: () => {
    const was = localStorage.getItem(OLDKEY);
    localStorage.removeItem(OLDKEY);
    keep(renderDocs);
    toast('Esborrades.', 'Desfés', () => {
      localStorage.setItem(OLDKEY, was);
      if (state.tab === 'docs') keep(renderDocs);
    });
  }
};
function ownEvent(e) {
  const d = e.target.dataset,
    f = e.type === 'change' && e.target.files && e.target.files[0];
  if (d.own) {
    OWN[d.own] = e.target.value;
    saveOwn();
    return true;
  }
  if (e.target.id === 'tar-file' && f) {
    f.text().then(t => {
      tarRes = readTariff(t);
      keep(renderBudget);
    });
    return true;
  }
  if (e.target.id === 'logo-file' && f) {
    readLogo(f)
      .then(l => {
        OWN.logo = l;
        saveOwn();
        keep(renderDocs);
      })
      .catch(() => toast("No s'ha pogut llegir la imatge."));
    return true;
  }
  return e.target.id === 'tar-txt';
}
