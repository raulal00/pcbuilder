"""Munta out/index.html. Ús: python3 build.py
Treu del codi tots els textos en català que tenen traducció a src/es.json i els posa en dues taules,
L_CA i L_ES. Al codi hi queda $T[n]. Els textos sense traducció queden igual en els dos idiomes, i
«python3 build.py --falten» els llista."""
import os, json, re, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__)); d = A + '/src/'
rd = lambda f: open(d + f, encoding='utf8').read().rstrip()
core = rd('core.js').replace('/*EXPAND*/', rd('expand.js') + '\n' + rd('prices.js')).replace('/*THERMAL*/', rd('thermal.js')).replace('/*MODS*/', rd('mods.js') + '\n' + rd('looks.js')).replace('/*COMPACT*/', rd('compact.js').replace('/*POPULARS*/', rd('populars.js'))).replace('/*DRIVES*/', rd('drives.js')).replace('/*LINKS*/', rd('links.js')+rd('rear.js'))
ui = rd('pdf.js') + '\n' + rd('ui.js')
for k, f in (('INFO', 'info'), ('DOCS', 'docs'), ('TOOLS', 'tools'), ('NEEDS', 'needs'), ('OWN', 'own'), ('STEPS', 'steps'), ('UPDATE', 'update'), ('SHARE', 'share'), ('SEARCH', 'search'), ('NAV', 'nav'), ('TAP', 'tap')):
    assert f'/*{k}*/' in ui; ui = ui.replace(f'/*{k}*/', rd(f + '.js'))
h = rd('page.html') + '\n'
assert '/*MANUAL*/' in ui; ui = ui.replace('/*MANUAL*/', json.dumps(rd('MANUAL.md'), ensure_ascii=False))
db = rd('db.js')
cat = rd('cataleg.json'); json.loads(cat)  # catàleg actualitzable: dins del programa i, a part, al costat
db += '\nconst BASE_CAT = JSON.parse(' + json.dumps(cat, ensure_ascii=False) + ');'
for k, t in (('DB', db), ('CORE', core), ('SCENE', rd('scene.js')), ('UI', ui)):
    assert f'/*{k}*/' in h; h = h.replace(f'/*{k}*/', t)
os.makedirs(A + '/out', exist_ok=True)
open(A + '/out/_ca.html', 'w', encoding='utf8').write(h)
r = subprocess.run(['node', A + '/eines/textos.mjs', *sys.argv[1:]], cwd=A)
os.remove(A + '/out/_ca.html')
if r.returncode: sys.exit(r.returncode)
open(A + '/out/cataleg.json', 'w', encoding='utf8').write(cat + '\n')
print(os.path.getsize(A + '/out/index.html') // 1024, 'KB')
