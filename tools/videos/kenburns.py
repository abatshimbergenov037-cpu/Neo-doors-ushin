"""Ken Burns frames for one door photo, as raw RGB24 on stdout.

    python3 kenburns.py PHOTO WIDTH HEIGHT FRAMES ZOOM

Each frame is an affine resample with fractional coordinates, so the slow zoom
moves by sub-pixel amounts with no stepping (ffmpeg's zoompan rounds to whole pixels).
Needs Pillow.
"""
import math
import sys

from PIL import Image

src, cw, ch, n, zoom = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
im = Image.open(src).convert('RGB')
iw, ih = im.size
sx, sy = iw / cw, ih / ch
ax, ay = iw / 2, ih * 0.46  # zoom towards the middle, slightly above centre (door handle height)
ox, oy = cw / 2, ch * 0.46
out = sys.stdout.buffer
for k in range(n):
    e = 0.5 - 0.5 * math.cos(math.pi * k / (n - 1))  # ease in and out
    z = 1.01 + zoom * e  # start a hair above 1 so the edges never sample outside the photo
    a, d = sx / z, sy / z
    fr = im.transform((cw, ch), Image.Transform.AFFINE, (a, 0, ax - ox * a, 0, d, ay - oy * d), resample=Image.Resampling.BICUBIC)
    out.write(fr.tobytes())
