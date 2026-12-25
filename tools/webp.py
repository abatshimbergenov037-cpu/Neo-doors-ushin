#!/usr/bin/env python3
"""Esik súwretleriniń jeńil WebP núsqaların jasaw.

    python3 tools/webp.py

img/doors/NN.jpg  →  img/doors/NN.webp  (sol ólshem; úlken súwret, katalog beti)
                  →  img/m/NN.webp      (eni 480 px; kartochkalar hám bannerler)

JPG fayllar ornında qaladı: PDF, videolar hám eski brauzerler solardı paydalanadı.
Jańa esik qosılǵanda yamasa súwret almastırılǵanda qayta iske túsiriń.
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'img', 'doors')
MID = os.path.join(ROOT, 'img', 'm')
os.makedirs(MID, exist_ok=True)

before = full = mid = 0
names = sorted(f for f in os.listdir(SRC) if f.lower().endswith('.jpg'))
for f in names:
    p = os.path.join(SRC, f)
    stem = os.path.splitext(f)[0]
    im = Image.open(p).convert('RGB')
    before += os.path.getsize(p)
    out = os.path.join(SRC, stem + '.webp')
    im.save(out, 'WEBP', quality=78, method=6)
    full += os.path.getsize(out)
    w = 480
    small = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    out = os.path.join(MID, stem + '.webp')
    small.save(out, 'WEBP', quality=74, method=6)
    mid += os.path.getsize(out)

k = lambda n: f'{n / 1024:.0f} KB'
print(f'{len(names)} súwret: JPG {k(before)} → WebP {k(full)} (úlken), {k(mid)} (480 px)')
