/* ------------------------------------------------------------
   Connexions i referències. Cada línia de db.js acaba amb «connexions|referència|ASIN|EAN»; les peces
   revisades a mà les tenen a DB.x. Només s'hi posa el que la fitxa diu: si falta una dada, no es comprova.
   m memòria màxima (GB) · w Wi-Fi (0 = no en porta) · n xarxa (Gb/s) · f BIOS sense processador · h capçals de ventilador
   b ports del darrere (rear.js) · q ranures PCIe llargues,curtes · e connectors EPS · c USB-C intern o frontal · v sortides HDMI,DisplayPort · p PCIe de 8 pins · s SATA · m tipus de cablejat · x perfils
   ------------------------------------------------------------ */
// Sèries en què tots els models en porten encara que el nom no ho digui
const WIFI_SERIE = /\bTaichi\b|-ITX\/TB\d|X570 Creator|Strix .*[A-Z]\d{3}-I\b|X370 ROG Strix -I|Strix B450-E\b|Z490-E ROG Strix|ROG .*Maximus|(Z[4-9]90|X570|B550) Aorus Master|(X570|Z[45]90I?|Z[78]90I) Aorus Ultra|B650E Aorus Tachyon|[BZ][678][69]0I Aorus Pro|Z590I Vision|MEG (X570|Z\d90)|(X570|Z\d90) MEG/i;
const hasWifi = m => m.io && m.io.w !== undefined ? m.io.w !== '0' : /wi-?fi|wireless|\bax\b|\bac\b|\bbe\b|\bW[67]?E?$/i.test(m.name) || WIFI_SERIE.test(m.name) || WIFI.has(m.id) || null;
// Connectors PCIe de 8 pins que gasta una gràfica: els seus, o els de l'adaptador si la font no té 12V-2x6
const pcieNeed = (g, ps) => g.none || g.noPlug ? 0 : g.plug === '12V-2x6' ? (ps.hp === 1 ? 0 : g.tgp > 450 ? 4 : g.tgp > 300 ? 3 : 2) : +(String(g.plug).match(/^(\d)/) || [0, 1])[1];
const PST = /\bPST\b|UNI FAN|SL-Inf|\bRS1[24]0|iCUE|LINK|Mobius|F1[24]0[PQ]/i; // models que s'encadenen entre ells
function linkChecks(p, add) {
  const { mb:m, ps, g, r, c, co, cpu } = p, M = m.io || NOIO, S = ps.io || NOIO, C = c.io || NOIO;
  const eps = Math.floor(M.e || 0);
  if (eps && S.e && eps > S.e) {
    const hot = cpu.ppt > 250;
    add('eps', hot ? 'warn' : 'info', 'Alimentació del processador', `${S.e} de ${eps}`, `La placa té ${eps} connectors de 8 pins per al processador i la font en porta ${S.e}. ${hot ? `Amb ${cpu.ppt} W convé endollar-los tots: tria una font que en porti ${eps}.` : `Amb ${cpu.ppt} W n'hi ha prou amb un; l'altre pot quedar buit.`}`, ['psu','mobo']);
  }
  const need = pcieNeed(g, ps);
  if (need && S.p) add('pcie', S.p < need ? 'warn' : 'ok', 'Cables per a la gràfica', `${Math.min(S.p, need)} de ${need}`, S.p < need ? `La gràfica necessita ${need} connectors PCIe de 8 pins i la fitxa de la font en dona ${S.p}. No facis servir adaptadors de Molex o SATA: tria una altra font.` : `La font porta ${S.p} connectors PCIe de 8 pins i la gràfica en gasta ${need}.${need > 1 ? ' Fes servir un cable separat per a cada connector.' : ''}`, ['psu','gpu']);
  const sd = p.drives.filter(d => kindOf(d.x) !== 'nvme').length;
  if (S.s && sd > S.s) add('sataP', 'warn', 'Corrent per als discos', `${S.s} de ${sd}`, `Tens ${sd} discos SATA i la font porta ${S.s} connectors de corrent SATA.`, ['psu','storage']);
  if (M.m && r.gb > M.m) add('ramMax', 'warn', 'Memòria màxima', `${M.m} GB`, `El kit és de ${r.gb} GB i la fitxa de la placa en dona ${M.m} de màxim. Algunes plaques n'admeten més amb una BIOS nova: mira-ho a la web del fabricant abans de comprar.`, ['ram','mobo']);
  const nf = p.fans.length + (co.type === 'aio' ? 1 : 0);
  if (M.h && nf > M.h && !p.fans.every(f => PST.test(f.m.name))) add('hub', 'info', 'Capçals de ventilador', `${M.h} de ${nf}`, `La placa té ${M.h} endolls per a ventiladors i bomba, i en necessites ${nf}. Caldrà un repartidor per a dos o tres ventiladors, o un concentrador.`, ['fan','mobo']);
  if (C.c === 1 && m.io && m.io !== NOIO && !M.c) add('frontC', 'info', 'USB-C del davant', 'Per confirmar', 'La caixa porta un USB-C al frontal i la fitxa de la placa no diu que tingui el connector intern ràpid (Type-E). Si no el té, aquest port no funcionarà o caldrà un adaptador.', ['mobo','case']);
}
// Comprovacions que informen però que no han de marcar cada peça de la llista
const QUIET = new Set(['est','eps','hub','frontC','wifi','bios']);
/* ---- cerca per referència, EAN o codi d'Amazon ---- */
let REFS = null;
const refKey = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function refIndex() {
  if (REFS && REFS.of === FULL) return REFS.m;
  const m = new Map(), put = (k, v) => { if (k.length > 5 && /\d/.test(k) && !m.has(k)) m.set(k, v); };
  for (const r in CATALOG) ((FULL || CATALOG)[r]).forEach(x => { if (x.mpn) put(refKey(x.mpn), [r, x]); if (x.ean) put(x.ean, [r, x]); if (x.asin) put(refKey(x.asin), [r, x]); });
  REFS = { of:FULL, m }; return m;
}
function byRef(t) {
  let k = refKey(t); if (k.length < 6) return null;
  if (/^\d{12}$/.test(k)) k = '0' + k; // UPC: un EAN sense el zero del davant
  return refIndex().get(k) || null;
}
// Fitxa de connexions d'una peça, amb paraules de persona. Només les dades que hi ha
function linkRows(r, x) {
  const o = x.io || NOIO, L = [], v = o.v && [o.v[0] && `${o.v[0]} HDMI`, o.v[1] && `${o.v[1]} DisplayPort`].filter(Boolean).join(' i ');
  if (r === 'mobo') {
    if (o.m) L.push(['Memòria màxima', `${o.m} GB`]);
    const w = hasWifi(x); L.push(['Wi-Fi', w === null ? 'La fitxa no en diu res: dibuixada sense antenes' : w ? (o.w ? `Wi-Fi ${o.w}` : 'En porta') : 'No en porta']);
    if (o.n) L.push(['Xarxa per cable', `${String(o.n).replace('.', ',')} Gb/s`]);
    if (v) L.push(['Vídeo dels gràfics integrats', v]);
    L.push(['Ports del darrere', rearText(x)]);
    if (o.q) L.push(['Ranures PCIe', `${o.q[0]} de llargues${o.q[1] ? ` i ${o.q[1]} de curtes` : ''}`]);
    if (o.h) L.push(['Endolls de ventilador', String(o.h)]);
    if (o.e) L.push(['Corrent del processador', o.e % 1 ? `${Math.floor(o.e)} de 8 pins i 1 de 4` : `${o.e} de 8 pins`]);
    if (o.c) L.push(['Connector per al USB-C del davant', 'En porta']);
    if (o.f) L.push(['BIOS sense processador', 'Es pot actualitzar']);
  } else if (r === 'psu') {
    if (o.m) L.push(['Cables', { F:'Modular: tots es desmunten', S:'Semimodular: alguns es desmunten', N:'Fixos: no es desmunten' }[o.m]]);
    if (o.e) L.push(['Per al processador', `${o.e} de 8 pins`]);
    if (o.p) L.push(['Per a la gràfica', `${o.p} PCIe de 8 pins${x.hp === 1 ? ', a més del 12V-2x6' : ''}`]);
    if (o.s) L.push(['Per a discos', `${o.s} de corrent SATA`]);
  } else if (r === 'gpu') {
    if (v) L.push(['Sortides de vídeo', v]);
  } else if (r === 'case' && o.c !== undefined) L.push(['USB-C al davant', o.c ? 'En porta' : 'No en porta']);
  else if (r === 'ram' && o.x) L.push(['Perfils de velocitat', { X:'XMP', E:'EXPO', XE:'XMP i EXPO' }[o.x] || 'XMP']);
  else if (r === 'cpu') L.push(['Gràfics integrats', hasIgpu(x) ? 'En porta' : 'No en porta: cal una gràfica']);
  if (x.mpn) L.push(['Referència', x.mpn]);
  if (x.ean) L.push(['EAN', x.ean]);
  return L;
}
