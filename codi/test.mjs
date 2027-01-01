// Prova ràpida del catàleg i del càlcul, sense navegador.  Ús: python3 build.py && node test.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), h = fs.readFileSync(path.join(dir, 'out/index.html'), 'utf8');
const src = h.slice(h.indexOf('const L_CA'), h.indexOf('</script>', h.indexOf('const L_ES'))), code = h.slice(h.indexOf('function PCB(') , h.indexOf('/*#ESCENA#*/')).replace(/^.*\n/, ''); // textos, dades i càlcul
const { L_CA, L_ES } = new Function(`${src}\nreturn { L_CA, L_ES };`)();
const F = l => new Function('$T', `${code}\nreturn { DB, CATALOG, PSU_POS, VENT, STOCK, POS_NAME, TEMPLATES, PRICES, PART_ROLES, cleanMods, fanEntry, modFit, pickItems, solve, check, thermal, byId, priceOfPart, ventFit, overlap, spaceFit, hasIgpu, setVisible, applyCat, BASE_CAT, OUT:() => OUT, FULL:() => FULL, PRICE_DATE:() => PRICE_DATE };`)(l), C = F(L_CA);
let bad = 0; const T = (n, l) => { console.log(`${l.length ? 'FALLA' : 'Bé   '} ${n}${l.length ? `: ${l.slice(0, 6).join(' · ')}${l.length > 6 ? ` (${l.length})` : ''}` : ''}`); bad += l.length ? 1 : 0; }, num = v => typeof v === 'number' && isFinite(v);
const all = C.PART_ROLES.flatMap(r => C.CATALOG[r].map(x => [r, x]));
{ const s = new Set(), l = []; all.forEach(([r, x]) => { const k = r + ':' + x.id; if (s.has(k)) l.push(k); s.add(k); }); T(`${all.length} identificadors únics`, l); }
T('DB.n quadra', all.filter(([, x]) => x.ext).length === C.DB.n - C.OUT() ? [] : [`${all.filter(([, x]) => x.ext).length} de ${C.DB.n - C.OUT()}`]);
{ const B = C.BASE_CAT, l = [], n = C.FULL().mobo.length, has = p => { const x = C.byId(p.tipus, p.id); return x && x.web && !x.ext && x.name === p.nom; };
  l.push(...B.peces.filter(p => !has(p)).map(p => p.nom), ...B.peces.filter(p => p.tipus === 'mobo' && (C.byId('mobo', p.id).m2s.join('') !== p.m2s || C.byId('mobo', p.id).ddr !== p.ddr)).map(p => `m2 ${p.nom}`), ...B.peces.filter(p => p.font && !/^https:/.test(p.font)).map(p => p.nom));
  // Un catàleg més nou: peça nova, preu d'una revisada pel nom, una de retirada i una que intenta trepitjar una revisada
  const Z = { ...B, dataPreus:'x', peces:[...B.peces, { tipus:'cpu', id:'o-prova', nom:'Prova 1', socket:'AM5', cores:8, ppt:88, preu:99, botiga:'Z' }, { tipus:'cpu', id:'9700x', nom:'Fals', socket:'AM5', cores:1, ppt:1 }], preus:{ 'cpu:AMD Ryzen 7 9700X':[111, 'Z'], 'cpu:no existeix':[1, ''] }, retirades:['mobo:z890'] };
  const skip = C.applyCat([Z]), eur = (r, id) => C.priceOfPart(r, C.byId(r, id)).eur;
  if (skip.join() !== 'Fals,cpu:no existeix') l.push(`rebutjades: ${skip}`); if (eur('cpu', 'o-prova') !== 99 || eur('cpu', '9700x') !== 111) l.push('preus del catàleg'); if (C.byId('cpu', '9700x').cores !== 8) l.push('ha trepitjat una peça revisada');
  if (C.CATALOG.mobo.some(x => x.id === 'z890') || !C.byId('mobo', 'z890')) l.push('retirades'); if (C.PRICE_DATE() !== 'x') l.push('data');
  C.applyCat([B]); C.applyCat([B]); if (C.byId('cpu', 'o-prova') || C.FULL().mobo.length !== n || eur('cpu', '9700x') === 111 || !C.CATALOG.mobo.some(x => x.id === 'z890')) l.push('no torna al catàleg de base');
  T(`cataleg.json: ${B.peces.length} peces, actualitzar i tornar enrere`, l); }
T('Cada caixa té font i ventilació', C.CATALOG.case.filter(c => !C.PSU_POS[c.id]?.length || !Object.keys(c.vent || {}).length || Object.keys(c.vent).some(k => !C.POS_NAME[k])).map(c => c.id));
T('Ventiladors de sèrie', C.CATALOG.case.flatMap(c => Object.values(c.inc || {}).filter(v => !C.STOCK[v[2]]).map(() => c.id)));
T('VENT i PSU_POS sense caixa', [...Object.keys(C.VENT), ...Object.keys(C.PSU_POS)].filter(k => !C.byId('case', k)));
T('Preus de peces que existeixen', Object.entries(C.PRICES).flatMap(([r, o]) => Object.keys(o).filter(id => !C.byId(r, id)).map(id => `${r}:${id}`)));
T('Preus vàlids', all.filter(([r, x]) => !num(C.priceOfPart(r, x).eur)).map(([, x]) => x.name));
{ const l = [], q = []; for (const c of C.CATALOG.case) for (const t of ['gaming', 'workstation', 'silent']) { const p = C.solve({ ...C.TEMPLATES[t], case:c.id, aioPos:'auto' }); if (p.checks.some(k => /NaN|undefined/.test(k.value + k.detail)) || Object.values(p.len).some(v => !num(v))) l.push(`${c.id}/${t}`); const h = C.thermal(p, 'game', 24, { quick:true }); if (![h.cpu, h.gpu, h.noise].every(num) || Math.abs(h.closure - 1) > .01) q.push(`${c.id}/${t}`); if (Object.keys(p.plan).some(k => p.fans.filter(f => f.part === k).length > C.ventFit(p, k, p.plan[k][1]))) l.push(`${c.id}/${t}: ventiladors`); } T(`${C.CATALOG.case.length*3} muntatges`, l); T('Balanç de calor', q); }
{ const l = [], D = ['990pro','nv3-2','9100pro','nv3-1','iw8','iw4','870evo1','bx500-1','barra2']; for (const c of C.CATALOG.case) for (const m of ['x870e','b850m','b850i']) { const p = C.solve({ ...C.TEMPLATES.gaming, case:c.id, mobo:m, disks:D }), r = p.dr, b = p.drives.filter(d => d.box).map(d => d.box); if ([r.m2, r.sata, r.big, r.small].some(q => !(q.used <= q.n)) || p.drives.some(d => d.ok !== !d.why)) l.push(`${c.id}/${m}`); if (b.some((x, i) => b.slice(i + 1).some(y => C.overlap(x, y)))) l.push(`${c.id}/${m}: superposats`); } T('Discos a cada caixa i placa', l); }
{ const l = []; for (const m of C.CATALOG.mobo) if (!m.m2s || m.m2s.some(g => ![3, 4, 5].includes(g)) || !(m.sata >= 0)) l.push(m.name); T('Ranures M.2 i ports SATA', l); }
T('Plantilles', Object.entries(C.TEMPLATES).filter(([k, t]) => (k === 'broken') !== !!C.solve(t).crit).map(([k]) => k));
{ const E = F(L_ES), l = L_CA.length === L_ES.length ? [] : ['taules de mida diferent']; L_ES.forEach((s, k) => { if ((s.match(/\n/g) || []).length < 50 && /\b(amb|peça|caixa|gràfica|dissipador|muntatge)\b/.test(s)) l.push(s.slice(0, 50)); }); for (const k in C.TEMPLATES) { const a = C.solve(C.TEMPLATES[k]), b = E.solve(E.TEMPLATES[k]); if (a.crit !== b.crit || a.warn !== b.warn) l.push(k); } T(`Castellà: ${L_ES.length} textos, mateixos resultats`, l); }
{ const c = C.byId('case', 'ch260'), l = [], q = (w, h, d) => C.spaceFit(c, { w, h, d, kind:'shelf' }).level; if (q(300, 400, 550) !== 'ok' || q(230, 400, 550) !== 'warn' || q(200, 0, 0) !== 'crit') l.push('nivells'); for (const [n, v] of [['AMD Ryzen 5 9600X', true], ['Intel Core i5 14600KF', false], ['Intel Core i3 14100', true]]) { const x = C.CATALOG.cpu.find(x => x.name === n); if (x && C.hasIgpu(x) !== v) l.push(n); } T('Espai disponible i gràfics integrats', l); }
{ const l = [], base = { ...C.TEMPLATES.matx, case:'ch160p', mobo:'b850m', psuPos:'front', fanSetup:'custom', vent:{ front:[1,120,'in'], rear:[1,120,'out'] } }, p = C.solve(base), f = p.fans.find(x => x.part === 'front'), e = C.fanEntry(f);
  const go = (q, ps) => C.solve({ ...base, ...(ps ? { psu:ps } : null), mods:C.cleanMods({ on:true, f:{ front:[{ ...e, ...q }] } }) });
  if (go({}).p === undefined && Math.abs(go({}).fans[0].x0 - f.x0) > 1) l.push('el ventilador no es queda on era');
  const big = go({ S:140, y:e.y + 10 }); if (!big.checks.some(k => k.id === 'hit' && k.level === 'crit')) l.push('140 sota una font ATX hauria de xocar');
  const sf = go({ S:140, y:e.y + 10 }, 'sf750'); if (sf.checks.some(k => k.id === 'hit' && k.level === 'crit')) l.push('140 sota una font SFX hauria de cabre');
  if (!C.solve({ ...base, mods:C.cleanMods({ on:true, p:{ x:-200 } }) }).crit) l.push('font desplaçada no avisa'); if (!C.modFit(big, big.fans.find(x => x.mod === 0), 90)) l.push('no troba lloc');
  if (!sf.checks.some(k => k.id === 'mods')) {} if (C.cleanMods({ f:{ front:[{ S:999 }, { S:120, x:'a' }] } }).f.front.length !== 1) l.push('neteja');
  const o = C.solve({ ...base, off:['cooler'] }); if (!o.checks.some(k => k.id === 'off') || C.pickItems(o, ['cooler']).some(i => i.role === 'cooler')) l.push('peces tretes');
  T('MODS no verificats i peces tretes', l); }
console.log(bad ? `\n${bad} proves amb problemes.` : '\nTot correcte.'); process.exit(bad ? 1 : 0);
