#!/usr/bin/env python3
"""3D zal ushın esik teksturaları: img/doors/*.jpg -> zal/tex/{s,l}/NN.jpg hám zal/doors.js

Esiktiń súwrettegi ornı tools/videos/boxes.json faylınan alınadı. TRIM — qutınıń shetinde
diywal kórinip qalǵan modeller ushın qosımsha kesiw: (shep, joqarı, oń, tómen), qutıǵa úlesi.
Jańa model qosılsa: boxes.json-ǵa ornın jazıń hám usı skriptti iske túsiriń.
"""
import json, os
from PIL import Image

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TRIM = {
    1: (.03, .01, .03, .012), 2: (.005, .025, .035, .012), 3: (.02, .02, 0, 0), 4: (.022, .015, 0, .015),
    5: (.07, .015, .035, .015), 6: (.014, .02, 0, 0), 7: (.035, .025, .02, .035), 8: (.02, .035, .02, .015),
    9: (.03, .03, .015, .01), 10: (0, .03, 0, .005), 11: (.02, .03, 0, .02), 12: (.08, .01, .06, .015),
    13: (.015, .015, .055, 0), 14: (.015, .02, .015, 0), 15: (.01, .02, 0, 0), 16: (.03, .02, .025, .025),
    17: (.015, .03, .015, 0), 18: (.14, .015, .035, .092), 19: (.025, .02, .04, .03), 20: (.02, .015, .055, .057),
    21: (.03, .01, 0, 0), 22: (.01, .01, 0, 0), 23: (.015, .01, .005, 0), 24: (.015, .02, .015, .025),
    25: (.01, .01, .01, .015), 26: (0, .02, 0, .01), 27: (.03, .02, 0, 0), 28: (.03, .015, 0, 0),
    29: (.03, .015, .02, .01), 30: (.02, .01, .02, .045), 31: (.04, .015, 0, .008), 32: (.015, .01, .015, 0),
    34: (0, .02, 0, 0), 35: (.02, 0, 0, 0), 37: (0, 0, 0, .01), 41: (.01, 0, .005, .008), 42: (0, .02, 0, 0),
    43: (0, .01, 0, .005), 44: (0, .02, 0, 0), 45: (0, .01, 0, .01), 46: (0, 0, 0, .015), 47: (0, 0, 0, .012),
    48: (.015, .015, .01, .012), 49: (0, 0, 0, .02), 50: (.03, .015, .02, .015), 52: (0, 0, 0, .015),
    53: (.015, .01, .015, .012), 54: (.025, 0, .02, 0), 55: (0, 0, .075, .015), 56: (.015, 0, 0, .025),
    57: (.02, 0, 0, .012), 58: (.04, 0, 0, .012), 59: (.025, .015, .01, .02), 60: (0, 0, 0, .027),
    61: (0, 0, 0, .008), 62: (.035, .01, .03, .012), 63: (.02, .015, .01, 0), 64: (.03, .015, 0, 0),
    65: (.02, .015, .02, 0), 66: (.085, .037, .06, .012), 67: (.025, .015, .01, 0), 68: (.02, .01, .02, 0),
    69: (.015, 0, .01, .012), 70: (.01, 0, .01, 0), 71: (.01, 0, .01, 0),
}
FRAMUGA = {12, 13, 14}              # ústinde aynası bar biyik esikler


def main():
    boxes = json.load(open(os.path.join(ROOT, 'tools/videos/boxes.json')))
    out, size = {}, 0
    for key in sorted((k for k in boxes if k != '_'), key=int):
        n = int(key)
        im = Image.open(os.path.join(ROOT, f'img/doors/{n:02d}.jpg')).convert('RGB')
        x0, y0, x1, y1 = boxes[key]
        l, t, r, b = TRIM.get(n, (0, 0, 0, 0))
        w, h = x1 - x0, y1 - y0
        im = im.crop((round((x0 + l * w) * im.width), round((y0 + t * h) * im.height),
                      round((x1 - r * w) * im.width), round((y1 - b * h) * im.height)))
        edge = im.crop((0, im.height // 4, max(2, im.width // 40), im.height * 3 // 4)).resize((1, 1), Image.BOX).getpixel((0, 0))
        for d, px, q in (('s', 384, 80), ('l', 900, 84)):
            hh = min(px, im.height)
            p = os.path.join(ROOT, f'zal/tex/{d}/{n:02d}.jpg')
            im.resize((max(1, round(im.width * hh / im.height)), hh), Image.LANCZOS).save(p, quality=q, optimize=True, progressive=True)
            size += os.path.getsize(p)
        height = 2.5 if n in FRAMUGA else 2.2 if n <= 20 else 2.12
        out[n] = {'w': round(height * im.width / im.height, 3), 'h': height, 'c': '#%02x%02x%02x' % edge}
    with open(os.path.join(ROOT, 'zal/doors.js'), 'w') as f:
        f.write('/* tools/zal/textures.py jasaǵan: esiktiń zaldaǵı eni hám biyikligi (metr, shama menen), qaptal reńi */\n')
        f.write('window.NEO_ZAL = ' + json.dumps(out, separators=(',', ':')).replace('},', '},\n') + ';\n')
    print(len(out), 'esik,', round(size / 1e6, 2), 'MB', 'eni', min(v['w'] for v in out.values()), '-', max(v['w'] for v in out.values()))


if __name__ == '__main__':
    main()
