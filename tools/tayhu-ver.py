"""TAYHU 3D: index.html dagi fayllarga nusqa belgisin qoyadi (js/app.js?v=…), sonda brauzer eski kodti kesinen almaydi."""
import hashlib, json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent / 'tayhu-3d'
v = lambda p: hashlib.md5((R / p).read_bytes()).hexdigest()[:8]
mods = sorted(str(p.relative_to(R)) for d in ('js', 'vendor') for p in (R / d).rglob('*.js'))
m = '<script type="importmap">' + json.dumps({'imports': {f'./{p}': f'./{p}?v={v(p)}' for p in mods if p != 'js/app.js'}}, separators=(',', ':')) + '</script>'
f = R / 'index.html'; s = f.read_text()
s = re.sub(r'<script type="importmap">.*?</script>\n?', '', s, flags=re.S)
s, a = re.subn(r'<script type="module" src="js/app\.js(\?v=\w+)?"></script>', lambda _: m + f'\n<script type="module" src="js/app.js?v={v("js/app.js")}"></script>', s)
s, b = re.subn(r'href="style\.css(\?v=\w+)?"', f'href="style.css?v={v("style.css")}"', s)
assert a == b == 1, (a, b)
f.write_text(s)
