"""KARDAR saytı ushın esiklerdiń kesilgen súwretleri: hár súwretten tek esiktiń ózi (ramkası menen) kesip alınadı,
«shourum diywalında» qatar turǵan esikler usılardan dúziledi.

  python3 tools/kardar_doors.py     # → kardar/doors/NN.jpg hám kardar/doors.js

Esiktiń súwrettegi ornı tools/videos/boxes.json faylınan alınadı (videolar da sonı qollanadı).
Jańa model qosılsa: js/items.js hám boxes.json ǵa qosıp, usı skriptti qayta iske túsiriń.
"""
import json, os, re
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'kardar', 'doors')
HEIGHT = 640  # the wall shows a door about 300 px tall; twice that for sharp phone screens
# boxes.json is rounded to 1% (enough for the videos); doors measured to the pixel go here: n → [x0, y0, x1, y1]
EXACT = {'2': [163 / 700, 306 / 1243, 514 / 700, 1050 / 1243]}


def main():
    boxes = json.load(open(os.path.join(ROOT, 'tools', 'videos', 'boxes.json'), encoding='utf-8'))
    items = re.findall(r'"n": (\d+),.*?"img": "([^"]+)"', open(os.path.join(ROOT, 'js', 'items.js'), encoding='utf-8').read())
    os.makedirs(OUT, exist_ok=True)
    sizes, total = {}, 0
    for n, img in items:
        if n not in boxes:
            raise SystemExit(f'boxes.json ishinde {n}-esik joq')
        im = Image.open(os.path.join(ROOT, img)).convert('RGB')
        w, h = im.size
        x0, y0, x1, y1 = EXACT.get(n, boxes[n])
        c = im.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))
        c = c.resize((round(c.width * HEIGHT / c.height), HEIGHT), Image.LANCZOS)
        path = os.path.join(OUT, f'{int(n):02d}.jpg')
        c.save(path, quality=80, optimize=True, progressive=True)
        sizes[int(n)] = c.width
        total += os.path.getsize(path)
    with open(os.path.join(ROOT, 'kardar', 'doors.js'), 'w', encoding='utf-8') as f:
        f.write('/* tools/kardar_doors.py jasaydı: kesilgen esik súwretleriniń eni (biyikligi %d px). Qol menen ózgertpeń. */\n' % HEIGHT)
        f.write('window.KARDAR_DOORS = { h: %d, w: %s };\n' % (HEIGHT, json.dumps(sizes, separators=(',', ':'))))
    print(len(sizes), 'esik ·', round(total / 1048576, 2), 'MB')


if __name__ == '__main__':
    main()
