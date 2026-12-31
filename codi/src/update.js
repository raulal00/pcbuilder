/* ============================================================
   4g · ACTUALITZACIONS PER WEB
   El programa llegeix peces i preus de fora sense tocar el codi:
   1. cataleg.json, al costat del programa si és en una web, o de l'adreça que es posi a Preferències
   2. un full de càlcul (CSV) amb peces pròpies i un altre amb preus i estoc
   Tot el que arriba és text: passa pels mateixos límits que una peça escrita a mà i mai s'executa.
   Si no hi ha connexió es fa servir l'última còpia bona.
   ============================================================ */
const UKEY = 'pcbuilder3d.upd',
  CAT_FMT = 1,
  UPD = { off: null, own: null, raw: '', rawOwn: '', at: 0, price: '', busy: false, msg: [], bad: [], news: '' };
const plain = (v, n) => String(v ?? '').replace(/[<>"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const httpsUrl = v => {
  try {
    const u = new URL(String(v || '').trim());
    return u.protocol === 'https:' && !u.username && u.href.length < 600 ? u.href : '';
  } catch (_) {
    return '';
  }
};
const verCmp = (a, b) => {
  const A = String(a).split('.').map(Number),
    B = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(A.length, B.length); i++) if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) - (B[i] || 0);
  return 0;
};
const isVer = v => /^\d{1,4}(\.\d{1,6}){0,4}$/.test(String(v));
const verDate = v => {
  const m = String(v).match(/^(\d{4})\.(\d{1,2})\.(\d{1,2})/);
  return m ? `${+m[3]}/${+m[2]}/${m[1]}` : v;
};
// Un full de Google compartit s'obre amb l'adreça normal: aquí es converteix en la que dona el CSV
const sheetUrls = u => {
  const m = u.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]{20,})/),
    g = (u.match(/[#?&]gid=(\d+)/) || [0, '0'])[1];
  if (!m || /\/d\/e\//.test(u)) return [u];
  return [`https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv&gid=${g}`, `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv&gid=${g}`];
};
// Text (JSON o CSV) -> catàleg net, o { err }
function readCat(text) {
  try {
    return parseCat(text);
  } catch (e) {
    return { err: `El catàleg té un error: ${e.message}` };
  }
}
function parseCat(text) {
  text = String(text).replace(/^\ufeff/, '').trim();
  if (!text) return { err: 'El catàleg és buit.' };
  if (/^<(!doctype|html)/i.test(text)) return { err: "L'enllaç porta a una pàgina web, no a les dades. Comprova que el full sigui públic." };
  let j = {};
  if (/^[[{]/.test(text)) {
    try {
      j = JSON.parse(text);
    } catch (e) {
      return { err: `El JSON té un error: ${e.message}` };
    }
    if (Array.isArray(j)) j = { peces: j };
    if (j.format > CAT_FMT) return { err: 'Aquest catàleg és per a una versió més nova del programa.' };
    if (!Array.isArray(j.peces) && !j.preus && !j.retirades) return { err: 'El fitxer no és un catàleg: hi falta «peces».' };
  }
  const isJson = /^[[{]/.test(text),
    rows = isJson && !(j.peces || []).length ? [] : parseParts(isJson ? JSON.stringify(j.peces) : text),
    out = { versio: isVer(j.versio) ? String(j.versio) : '', dataPreus: plain(j.dataPreus, 40), peces: [], preus: {}, retirades: [], bad: [], programa: null, botiga: null };
  const ids = new Set();
  rows.forEach(r => {
    if (r.err) return out.bad.push(r.name ? `${plain(r.name, 60)}: ${r.err}` : r.err);
    const x = r.x || {},
      id = x.id && /^[a-z0-9][a-z0-9-]{0,89}$/.test(x.id) ? x.id : 'o-' + slugId(r.d.name).slice(0, 80);
    if (ids.has(`${r.role}:${id}`)) return out.bad.push(`${plain(r.name, 60)}: id repetit`);
    ids.add(`${r.role}:${id}`);
    const { name, ...d } = r.d,
      cl = +x.cl;
    out.peces.push({
      ...d,
      tipus: r.role,
      id,
      nom: plain(name, 60),
      ...(plain(x.marca, 30) ? { marca: plain(x.marca, 30) } : {}),
      ...(httpsUrl(x.font) ? { font: httpsUrl(x.font) } : {}),
      ...(r.role === 'mobo' && x.m2s ? { m2s: x.m2s } : {}),
      ...(r.role === 'cpu' && x.rth >= 0.03 && x.rth <= 0.8 ? { rth: +x.rth } : {}),
      ...(r.role === 'ram' && cl >= 5 && cl <= 80 ? { cl } : {}),
      ...(r.role === 'ram' && +x.rgb ? { rgb: 1 } : {}),
      ...(+x.light && r.role !== 'case' ? { light: 1 } : {}),
      ...(+x.cut ? { cut: 1 } : {}),
      ...(r.price ? { preu: r.price, botiga: plain(x.botiga, 30) } : {})
    });
  });
  if (!isJson && !out.peces.length) return { err: out.bad[0] || 'El catàleg és buit.' };
  const okKey = k => /^[a-z]+:.{1,100}$/.test(k) && PART_ROLES.includes(k.split(':')[0]);
  Object.entries(j.preus && typeof j.preus === 'object' ? j.preus : {}).slice(0, 8000).forEach(([k, v]) => {
    const [e, s] = Array.isArray(v) ? v : [v];
    if (okKey(k) && posN(e)) out.preus[k] = [posN(e), plain(s, 30)];
    else out.bad.push(`${plain(k, 60)}: preu no vàlid`);
  });
  if (Array.isArray(j.retirades)) out.retirades = j.retirades.map(String).filter(okKey).slice(0, 8000);
  const g = j.programa,
    b = j.botiga;
  if (g && isVer(g.versio)) out.programa = { versio: String(g.versio), url: httpsUrl(g.url) };
  if (b && typeof b === 'object') out.botiga = { nom: plain(b.nom, 80), info: plain(b.info, 160), web: httpsUrl(b.web), preus: httpsUrl(b.preus), peces: httpsUrl(b.peces), mostra: CAT_MODE[b.mostra] ? b.mostra : '' };
  return out;
}
const baseCat = () => (baseCat.c = baseCat.c || readCat(JSON.stringify(BASE_CAT)));
const offCat = () => UPD.off || baseCat();
// Sense versió també val, si porta peces: algú l'ha escrit a mà
const newer = (c, b) => (c.versio ? verCmp(c.versio, b.versio || 0) >= 0 : c.peces.length > 0);
// Aplica el que hi ha carregat. Torna les entrades que no s'han pogut fer servir
function putCats() {
  const skip = applyCat([offCat(), UPD.own].filter(Boolean));
  applyCatalog.k = '';
  applyCatalog();
  return skip;
}
function saveUpd() {
  try {
    localStorage.setItem(UKEY, JSON.stringify({ raw: UPD.raw, rawOwn: UPD.rawOwn, at: UPD.at, price: UPD.price }));
  } catch (_) {
    try {
      localStorage.removeItem(UKEY);
    } catch (_) {}
  }
}
// En obrir: l'última còpia bona, abans de llegir el muntatge desat (pot tenir peces que només hi són allà)
function loadUpd() {
  const s = stored(UKEY);
  if (!s || typeof s !== 'object') return putCats();
  const o = s.raw ? readCat(s.raw) : null,
    w = s.rawOwn ? readCat(s.rawOwn) : null;
  if (o && !o.err && newer(o, baseCat())) Object.assign(UPD, { off: o, raw: s.raw });
  if (w && !w.err) Object.assign(UPD, { own: w, rawOwn: s.rawOwn });
  UPD.at = +s.at || 0;
  UPD.price = String(s.price || '');
  putCats();
}
async function getText(url) {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 9000);
  try {
    const r = await fetch(url, { cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer', signal: c.signal });
    if (!r.ok) throw new Error(String(r.status));
    const x = await r.text();
    if (x.length > 4e6) throw new Error('mida');
    return x;
  } finally {
    clearTimeout(t);
  }
}
async function getSheet(url) {
  let err;
  for (const u of sheetUrls(url)) {
    try {
      const t = await getText(u);
      if (/^\s*<(!doctype|html)/i.test(t)) throw new Error('html');
      return t;
    } catch (e) {
      err = e;
    }
  }
  throw err;
}
const hosted = () => /^https?:$/.test(location.protocol);
const netErr = (n, e) => `${n}: ${e.message === 'html' ? "l'enllaç porta a una pàgina web. Comparteix el full amb «qualsevol persona que tingui l'enllaç»." : /^\d+$/.test(e.message) ? `la web respon amb l'error ${e.message}.` : window.claude ? 'dins de Claude no es poden obrir enllaços de fora. Fes-ho amb el programa baixat o penjat a la teva web.' : "no s'hi ha pogut connectar. Comprova la connexió i que l'enllaç sigui públic."}`;
// Fa visible el que acaba d'arribar sense perdre el muntatge ni la posició
function showCats() {
  const s = JSON.stringify(state);
  putCats();
  const c = config();
  if (PART_ROLES.some(r => !byId(r, c[r])) || (c.disks || []).some(id => !byId('storage', id))) {
    state = sanitize(JSON.parse(s));
    undo = [];
    redo = [];
  }
  memo = { k: '' };
  const f = document.activeElement;
  // Si algú escriu, el resum i les pestanyes es refan quan surti del camp
  if (f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName) && $('body').contains(f)) f.addEventListener('blur', () => keep(refresh), { once: true });
  else keep(refresh);
}
async function checkUpd(manual) {
  if (UPD.busy) return;
  UPD.busy = true;
  UPD.msg = [];
  UPD.bad = [];
  paintUpd();
  const S = OWN.src,
    was = JSON.stringify([UPD.raw, UPD.rawOwn, OWN.tar]),
    n0 = CATALOG_N(),
    first = !UPD.at;
  let ok = 0,
    ko = 0;
  const cat = S.cat || (hosted() ? 'cataleg.json' : '');
  if (cat) {
    try {
      const t = await getText(cat),
        c = readCat(t);
      if (c.err) throw Object.assign(new Error(), { say: c.err });
      ok++;
      if (newer(c, offCat())) {
        UPD.off = c;
        UPD.raw = t;
      }
    } catch (e) {
      ko++;
      // Una còpia sense cataleg.json al costat és normal: només es diu si s'ha demanat
      if (S.cat || manual) UPD.msg.push(e.say ? `Catàleg: ${e.say}` : e.message === '404' && !S.cat ? 'Al costat del programa no hi ha cap cataleg.json.' : netErr('Catàleg', e));
    }
  }
  const B = offCat().botiga || {},
    parts = S.parts || B.peces || '',
    price = S.price || B.preus || '';
  if (parts) {
    try {
      const t = await getSheet(parts),
        c = readCat(t);
      if (c.err) throw Object.assign(new Error(), { say: c.err });
      UPD.own = c;
      UPD.rawOwn = t;
      ok++;
    } catch (e) {
      ko++;
      UPD.msg.push(e.say ? `Peces: ${e.say}` : netErr('Peces', e));
    }
  } else if (UPD.own) {
    UPD.own = null;
    UPD.rawOwn = '';
  }
  UPD.bad = [...offCat().bad, ...(UPD.own ? UPD.own.bad : []), ...putCats().map(k => `${plain(k, 60)}: ja és al catàleg revisat o no existeix`)];
  if (price) {
    try {
      const r = readTariff(await getSheet(price));
      if (r.err) throw Object.assign(new Error(), { say: r.err });
      if (!r.hit.length) throw Object.assign(new Error(), { say: 'cap fila no coincideix amb el catàleg.' });
      OWN.tar = Object.fromEntries(r.hit.map(h => [h.k, h.t]));
      UPD.price = price;
      if (r.miss.length) UPD.bad.push(`${r.miss.length} files de la llista de preus sense parella al catàleg`);
      ok++;
    } catch (e) {
      ko++;
      UPD.msg.push(e.say ? `Preus: ${e.say}` : netErr('Preus', e));
    }
  } else if (UPD.price) {
    // La llista venia d'un enllaç que ja no hi és
    OWN.tar = {};
    UPD.price = '';
  }
  if (!OWN.name && B.nom) Object.assign(OWN, { name: B.nom, info: OWN.info || B.info });
  if (first && B.mostra) OWN.cat = B.mostra;
  UPD.busy = false;
  UPD.ok = manual && !ko && ok ? 'Tot al dia.' : '';
  const diff = JSON.stringify([UPD.raw, UPD.rawOwn, OWN.tar]) !== was;
  if (ok) UPD.at = Date.now();
  if (ok) saveUpd();
  if (diff) saveOwn();
  if (diff || first) showCats();
  retryHash();
  paintUpd();
  const g = offCat().programa;
  if (g && verCmp(g.versio, VERSION) > 0 && UPD.news !== g.versio) {
    UPD.news = g.versio;
    toast(`Hi ha la versió ${g.versio} del programa.`, hosted() ? 'Recarrega' : g.url ? 'Obre-la' : '', newProgram);
  } else if (diff && !(first && !manual)) {
    const n = CATALOG_N() - n0;
    toast(n > 0 ? `Catàleg actualitzat: ${n} ${n === 1 ? 'peça nova' : 'peces noves'}.` : 'Catàleg i preus actualitzats.');
  } else if (manual) toast(ko ? 'Alguna cosa no s\'ha pogut actualitzar: mira-ho a Preferències.' : ok ? 'Ja ho tens tot al dia.' : 'Posa un enllaç per poder actualitzar.');
}
const CATALOG_N = () => Object.values(FULL || CATALOG).reduce((a, l) => a + l.length, 0);
const newProgram = () => (hosted() ? location.reload() : offCat().programa.url && window.open(offCat().programa.url, '_blank', 'noopener'));
const updHtml = () => {
  const o = offCat(),
    S = OWN.src,
    g = o.programa,
    n = o.peces.length + (UPD.own ? UPD.own.peces.length : 0),
    B = o.botiga || {},
    at = UPD.at && new Date(UPD.at),
    link = (k, t, ph) => `<label class="f wide">${t}<input type="url" inputmode="url" data-src="${k}" maxlength="600" autocomplete="off" spellcheck="false" placeholder="${ph}" value="${esc(S[k])}"></label>`;
  return `${installer.e ? '<div class="wrapb" id="inst"><button type="button" class="btn" data-act="install">Instal·la\'l en aquest dispositiu</button></div>' : ''}<p class="note" style="margin:0 0 10px">Catàleg ${o.versio ? `del ${esc(verDate(o.versio))}` : "propi"}, amb ${n} peces afegides. ${at ? `Comprovat el ${at.toLocaleDateString('ca-ES')} a les ${at.toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' })}.` : hosted() ? '' : 'Aquesta còpia és un fitxer: posa-hi un enllaç i s\'actualitzarà sola.'}</p>
    ${g && verCmp(g.versio, VERSION) > 0 ? `<p style="margin:0 0 10px"><b>Hi ha la versió ${esc(g.versio)} del programa.</b> Tens la ${VERSION}.</p>` : ''}${UPD.ok ? `<p style="margin:0 0 10px"><b>${UPD.ok}</b></p>` : ''}${UPD.msg.map(m => `<p class="err" style="margin:0 0 10px">${esc(m)}</p>`).join('')}
    ${UPD.bad.length ? `<details class="hq"><summary>${UPD.bad.length} ${UPD.bad.length === 1 ? 'avís' : 'avisos'}</summary>${UPD.bad.slice(0, 20).map(b => `<p class="imp">${esc(b)}</p>`).join('')}</details>` : ''}
    <div class="wrapb"><button type="button" class="btn pri" data-act="updnow"${UPD.busy ? ' disabled' : ''}>${UPD.busy ? 'Comprovant…' : 'Actualitza ara'}</button><button type="button" class="btn" data-act="updfile">Obre un catàleg</button>${g && verCmp(g.versio, VERSION) > 0 && (hosted() || g.url) ? '<button type="button" class="btn" data-act="updprog">Versió nova</button>' : ''}</div><input type="file" id="upd-file" accept=".json,.csv,application/json,text/csv" hidden>
    <details class="hq" id="upd-src"${UPD.open ? ' open' : ''}><summary>D'on s'actualitza</summary><p class="note" style="margin:0 0 10px">${INFO.actualitza[1]}</p>
      <div class="fields">${link('price', 'Preus i estoc (full de càlcul)', B.preus ? 'El de la botiga' : 'https://docs.google.com/spreadsheets/…')}${link('parts', 'Peces noves (full de càlcul)', B.peces ? 'El de la botiga' : 'https://docs.google.com/spreadsheets/…')}${link('cat', 'Catàleg general (cataleg.json)', hosted() ? 'El que hi ha al costat del programa' : 'https://…/cataleg.json')}</div>
      <div class="wrapb" style="margin-top:10px"><button type="button" class="btn" data-act="updsave">Desa el cataleg.json per a la web</button></div><p class="note" style="margin:8px 0 0">Hi posa les peces que has afegit tu, el nom de la botiga i aquests enllaços. Penja'l al costat del programa i tothom qui l'obri ho veurà.</p></details>`;
};
const paintUpd = () => {
  const e = $('upd');
  if (!e) return;
  const f = document.activeElement;
  if (f && f.dataset && f.dataset.src && e.contains(f)) return;
  UPD.open = !!($('upd-src') && $('upd-src').open);
  e.innerHTML = updHtml();
};
// cataleg.json per penjar: el catàleg actual, les peces de l'usuari i els enllaços de la botiga
function makeCat() {
  const j = JSON.parse(UPD.raw || JSON.stringify(BASE_CAT)),
    d = new Date(),
    two = n => String(n).padStart(2, '0'),
    mine = state.custom.map(c => {
      const { name, ...f } = c.d,
        pr = +state.prices[`${c.role}:${c.id}`];
      return { tipus: c.role, nom: name, ...f, ...(pr > 0 ? { preu: pr } : {}) };
    }),
    key = p => `${p.tipus}|${norm(p.nom)}`,
    M = new Set(mine.map(key)),
    B = offCat().botiga || {};
  return {
    ...j,
    format: CAT_FMT,
    versio: `${d.getFullYear()}.${two(d.getMonth() + 1)}.${two(d.getDate())}.${d.getHours() * 60 + d.getMinutes()}`,
    programa: { url: '', ...(j.programa || {}), versio: verCmp((j.programa || {}).versio || 0, VERSION) > 0 ? j.programa.versio : VERSION },
    peces: [...(j.peces || []).filter(p => !M.has(key(p))), ...mine],
    botiga: { nom: OWN.name || B.nom || '', info: OWN.info || B.info || '', web: webUrl(), preus: OWN.src.price || B.preus || '', peces: OWN.src.parts || B.peces || '', mostra: OWN.cat }
  };
}
const ACT_UPD = {
  updnow: () => checkUpd(true),
  updfile: () => $('upd-file').click(),
  updprog: () => newProgram(),
  updsave: () => {
    const j = makeCat();
    saveFile('cataleg.json', JSON.stringify(j, null, 1));
  }
};
function updEvent(e) {
  const d = e.target.dataset;
  if (d.src) {
    if (e.type !== 'change') return true;
    const v = e.target.value.trim(),
      u = httpsUrl(v);
    if (v && !u) {
      toast('L\'enllaç ha de començar per https://');
      return true;
    }
    OWN.src[d.src] = u;
    saveOwn();
    checkUpd(true);
    return true;
  }
  const f = e.target.id === 'upd-file' && e.type === 'change' && e.target.files[0];
  if (f) {
    f.text().then(t => {
      const c = readCat(t);
      if (c.err) {
        UPD.msg = [c.err];
        return paintUpd();
      }
      if (c.versio) Object.assign(UPD, { off: c, raw: t });
      else Object.assign(UPD, { own: c, rawOwn: t });
      UPD.msg = [];
      UPD.bad = [...c.bad];
      UPD.at = Date.now();
      saveUpd();
      showCats();
      paintUpd();
      toast(`${c.peces.length} peces i ${Object.keys(c.preus).length} preus llegits.`);
    });
    return true;
  }
  return false;
}
// Comprova en obrir i, si la pàgina queda oberta, cada hora
function autoUpd() {
  const go = () => document.visibilityState === 'visible' && Date.now() - UPD.at > 36e5 && checkUpd(false);
  if (!BOOT.snap || Date.now() - UPD.at > 36e5) setTimeout(() => !SIG.aborted && checkUpd(false), 900);
  const t = setInterval(go, 6e5);
  SIG.addEventListener('abort', () => clearInterval(t));
  document.addEventListener('visibilitychange', go, { signal: SIG });
}
