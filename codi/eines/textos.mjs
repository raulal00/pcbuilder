// Posa els textos del programa en dues taules (català i castellà). El crida build.py.
// La clau de src/es.json és el text en català, sense espais als extrems ni etiquetes HTML.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { parse } from './acorn.mjs';
const A = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(A, f), 'utf8');
const es = fs.existsSync(path.join(A, 'src/es.json')) ? JSON.parse(rd('src/es.json')) : {};
let h = rd('out/_ca.html');
const man = rd('src/MANUAL.md').trimEnd(), manEs = fs.existsSync(path.join(A, 'src/MANUAL.es.md')) ? rd('src/MANUAL.es.md').trimEnd() : man;
const from = h.indexOf('function PCB('), to = h.indexOf('</script>', from), src = h.slice(from, to);
const seen = new Map(), miss = new Map();
const human = t => /\p{L}{2}/u.test(t) && !/gl_|vec2|="|rgba|\d+px|xmlns|^var\(/.test(t) && !/^(?:https?:|data:|#[\w-]+$|[\w-]+:[\w-]+;|\.\w)/.test(t) && !/[{};]\s*\w+:|^[MLHVaz\d\s.,-]+$/.test(t);
const one = t => { const m = t.match(/^(\s*)([\s\S]*?)(\s*)$/); if (!m[2]) return t; seen.set(m[2], 1); if (m[2] in es) return m[1] + es[m[2]] + m[3]; if (human(m[2])) miss.set(m[2], (miss.get(m[2]) || 0) + 1); return t; };
const ATTR = /((?:aria-label|placeholder|title|alt)=")([^"]*)("|$)/g;
function trans(v) {
  if (v.length > 3000 && v !== man) return v; // les dades importades
  if (v === man) return manEs === man ? man + '\n' : manEs;
  if (!/[<>]|="|^"/.test(v)) return one(v);
  // Un tros de plantilla pot començar a mig d'una etiqueta: fora es tradueix tot; dins, només els atributs que es llegeixen
  const lt = v.indexOf('<'), gt = v.indexOf('>');
  let tag = gt >= 0 ? lt < 0 || gt < lt : lt < 0, i = 0, out = '';
  while (i < v.length) {
    if (tag) {
      const e = v.indexOf('>', i), z = e < 0 ? v.length : e + 1;
      let s = v.slice(i, z), h = '';
      if (!i && s.includes('"')) { const q = s.indexOf('"'), c = s.slice(0, q); if (!c.includes('=')) { h = one(c); s = s.slice(q); } }
      out += h + s.replace(ATTR, (_, a, b, c) => a + one(b) + c); i = z;
    } else {
      const m = v.slice(i).search(/<[a-z/!]/i), z = m < 0 ? v.length : i + m;
      out += one(v.slice(i, z)); i = z;
    }
    tag = !tag;
  }
  return out;
}
const edits = [], ca = [], cs = [], ix = new Map();
const ref = v => { const t = trans(v); if (t === v) return null; if (!ix.has(v)) { ix.set(v, ca.length); ca.push(v); cs.push(t); } return `$T[${ix.get(v)}]`; };
(function walk(n, key) {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) return n.forEach(x => walk(x));
  if (n.type === 'Literal') { if (typeof n.value === 'string') { const r = ref(n.value); if (r) edits.push([n.start, n.end, key ? `[${r}]` : r]); } return; }
  if (n.type === 'TemplateElement') { const r = ref(n.value.cooked); if (r) edits.push([n.start, n.end, '${' + r + '}']); return; }
  if (n.type === 'Property' && !n.computed) { walk(n.key, true); if (!n.shorthand) walk(n.value); return; }
  if (n.type === 'CallExpression' && n.callee.name === 'I') return; // claus d'ajuda, no textos
  for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k]);
})(parse(src, { ecmaVersion: 2022 }));
// Textos fixos de la pàgina (capçalera i vista)
const body = h.slice(h.indexOf('<body'), h.indexOf('<script>', h.indexOf('<body'))).replace(/<style>[\s\S]*?<\/style>/g, '');
for (const t of [...body.split(/<[^>]*>/), ...[...body.matchAll(ATTR)].map(m => m[2])].map(t => t.trim()).filter(Boolean)) ref(t);
if (process.argv.includes('--falten')) { fs.writeFileSync('/tmp/falten.json', JSON.stringify([...miss.keys()], null, 0)); console.log([...miss.keys()].join('\n')); process.exit(0); }
const old = Object.keys(es).filter(k => !seen.has(k)); if (old.length) console.log(`${old.length} traduccions que ja no es fan servir`); if (process.argv.includes('--velles')) console.log(old.join('\n'));
let out = src; edits.sort((a, b) => b[0] - a[0]).forEach(([a, b, t]) => (out = out.slice(0, a) + t + out.slice(b)));
const js = a => '[\n' + a.map(t => JSON.stringify(t).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--')).join(',\n') + '\n]';
h = h.slice(0, from) + out + h.slice(to);
h = h.replace('/*TEXTS*/', () => `const L_CA = ${js(ca)};\nconst L_ES = ${js(cs)};`);
fs.writeFileSync(path.join(A, 'out/index.html'), h);
console.log(`${ca.length} textos en dos idiomes${miss.size ? `, ${miss.size} per revisar (python3 build.py --falten)` : ''}`);
