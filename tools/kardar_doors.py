"""KARDAR saytı ushın esiklerdiń kesilgen súwretleri: hár súwretten tek esiktiń ózi (ramkası menen) kesip alınadı,
«shourum diywalında» qatar turǵan esikler usılardan dúziledi.

  python3 tools/kardar_doors.py     # → kardar/doors/NN.jpg hám kardar/doors.js

Esiktiń súwrettegi ornı tools/kardar_boxes.json faylında: nomer → [shep, joqarı, oń, tómen], piksel menen, esiktiń
nalichnigi menen birge sırtqı shetleri (qol menen ólshengen). Jańa model qosılsa: js/items.js ke qosıp, usı faylǵa onıń
shetlerin jazıń hám skriptti qayta iske túsiriń. Fayldа joq esik ushın tools/videos/boxes.json alınadı (ol 1% ke shekem dóńgeleklengen).
"""
import json, os, re
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'kardar', 'doors')
HEIGHT = 640  # the wall shows a door about 300 px tall; twice that for sharp phone screens


def main():
    exact = json.load(open(os.path.join(ROOT, 'tools', 'kardar_boxes.json'), encoding='utf-8'))
    rough = json.load(open(os.path.join(ROOT, 'tools', 'videos', 'boxes.json'), encoding='utf-8'))
    items = re.findall(r'"n": (\d+),.*?"img": "([^"]+)"', open(os.path.join(ROOT, 'js', 'items.js'), encoding='utf-8').read())
    os.makedirs(OUT, exist_ok=True)
    sizes, total = {}, 0
    for n, img in items:
        im = Image.open(os.path.join(ROOT, img)).convert('RGB')
        w, h = im.size
        if n in exact:
            box = exact[n]
        elif n in rough:
            x0, y0, x1, y1 = rough[n]
            box = [round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)]
        else:
            raise SystemExit(f'kardar_boxes.json ishinde {n}-esik joq')
        c = im.crop(tuple(box))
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
