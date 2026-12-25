#!/usr/bin/env python3
"""Úy 3D: sayt kóshirmesine versiya belgisin qoyıw (brauzer eski fayllardı esinde saqlap qalmawı ushın).

    python3 tools/uy3d-stamp.py <uy-3d papkası> <versiya>

Kórsetilgen papkada (repozitoriydegi derek emes, gh-pages ke ketetuǵın kóshirme):
  - index.html: style.css hám js/app.js → ?v=<versiya>
  - js/*.js: from './x.js' → from './x.js?v=<versiya>'
vendor/ importları ózgermeydi: three.min.js eki jerden bir URL menen júkleniwi kerek.
Qayta iske qossa, eski belgi jańası menen almasadı.
"""
import pathlib, re, sys

root, ver = pathlib.Path(sys.argv[1]), sys.argv[2]
assert re.fullmatch(r'[\w.-]+', ver), 'versiya: tek hárip, san, noqat, sızıqsha'
n = 0
for f in sorted((root / 'js').glob('*.js')):
    s = f.read_text(encoding='utf8')
    t, k = re.subn(r"(from '\./[\w.-]+\.js)(?:\?v=[\w.-]+)?'", rf"\1?v={ver}'", s)
    if k: f.write_text(t, encoding='utf8'); n += k
p = root / 'index.html'
s = p.read_text(encoding='utf8')
t, k1 = re.subn(r'(href="style\.css)(?:\?v=[\w.-]+)?"', rf'\1?v={ver}"', s)
t, k2 = re.subn(r'(src="js/app\.js)(?:\?v=[\w.-]+)?"', rf'\1?v={ver}"', t)
assert k1 == 1 and k2 == 1, 'index.html: style.css yamasa js/app.js tabılmadı'
p.write_text(t, encoding='utf8')
print(f'{n} import + index.html → v={ver}')
