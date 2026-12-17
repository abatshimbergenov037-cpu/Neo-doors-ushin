"""Compose every frame of one door video and write raw RGB24 frames (1080x1920) to stdout.

    python3 compose.py JOB.json | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - ...

Timeline (30 fps, 10 s):
  scene 1  0.0-4.0  the whole photo in a rounded card, slow push-in
  scene 2  3.5-7.5  close-up of the handle, slow push-in        (slides in from the right)
  scene 3  7.0-10.0 dark end card: logo, phone, catalog link    (slides in from the right)
Each slide takes 0.5 s and carries a red bar on its seam. A red ribbon drifts behind every scene.
The photo is resampled with fractional coordinates on every frame, so the zoom has no pixel steps.
Layers (text, shadows, masks, ribbon, end card) are PNGs rendered beforehand by make.js.
Needs Pillow and numpy.
"""
import json
import math
import sys

import numpy as np
from PIL import Image, ImageFilter

W, H, FPS = 1080, 1920, 30
job = json.load(open(sys.argv[1]))
Ld = job['layers']


def load(name, mode='RGBA'):
    return Image.open(Ld[name]).convert(mode)


photo = Image.open(job['photo']).convert('RGB')
PW, PH = photo.size
bg_light = load('bg_light', 'RGB')
bg_dark = load('bg_dark', 'RGB')
ribbon = load('ribbon')
over1, over2 = load('over1'), load('over2')
mask1, mask2 = load('mask1', 'L'), load('mask2', 'L')
end_logo, end_text, end_cta = load('end_logo'), load('end_text'), load('end_cta')
C1, C2 = job['card1'], job['card2']  # [x, y, w, h]
hx, hy = job['handle']

SCENES = [(0.0, 4.0), (3.5, 7.5), (7.0, 10.0)]
SLIDE = 0.5
SEAM = (217, 58, 43)


def ease(u):
    u = min(max(u, 0.0), 1.0)
    return 0.5 - 0.5 * math.cos(math.pi * u)


def camera(card, cx, cy, ww, sharpen):
    """Resample the photo so that a window ww pixels wide centred at (cx, cy) fills the card."""
    cw, ch = card[2], card[3]
    wh = ww * ch / cw
    if wh > PH:  # never ask for more than the photo has
        wh, ww = PH, PH * cw / ch
    cx = min(max(cx, ww / 2), PW - ww / 2)
    cy = min(max(cy, wh / 2), PH - wh / 2)
    a, d = ww / cw, wh / ch
    fr = photo.transform((cw, ch), Image.Transform.AFFINE, (a, 0, cx - ww / 2, 0, d, cy - wh / 2),
                         resample=Image.Resampling.BICUBIC)
    return fr.filter(ImageFilter.UnsharpMask(1.6, 45, 2)) if sharpen else fr


def with_ribbon(bg, t, phase, dy):
    fr = bg.copy().convert('RGBA')
    x = -int(round(phase + 60 * t)) % 1200  # the ribbon repeats every 1200 px
    fr.alpha_composite(ribbon, (-x, dy))
    return fr


def scene1(t):
    u = ease(t / 4.0)
    fr = with_ribbon(bg_light, t, 0, 0)
    fr.alpha_composite(over1)
    full = min(PW, PH * C1[2] / C1[3])
    card = camera(C1, PW * 0.5, PH * 0.48, full / (1.01 + 0.07 * u), False)
    fr.paste(card, (C1[0], C1[1]), mask1)
    return fr


def scene2(t):
    u = ease(t / 4.0)
    fr = with_ribbon(bg_light, t, 520, 0)
    fr.alpha_composite(over2)
    ww = PW * (0.50 - 0.14 * u)
    card = camera(C2, hx * PW, hy * PH, ww, True)
    fr.paste(card, (C2[0], C2[1]), mask2)
    return fr


def fade(layer, a):
    if a >= 1:
        return layer
    out = layer.copy()
    al = np.asarray(out.getchannel('A'), dtype=np.float32) * max(a, 0.0)
    out.putalpha(Image.fromarray(al.astype(np.uint8)))
    return out


def scene3(t):
    fr = with_ribbon(bg_dark, t, 900, 560)
    fr.alpha_composite(end_logo)
    a1 = ease((t - 0.45) / 0.45)
    if a1 > 0:
        fr.alpha_composite(fade(end_text, a1), (0, int(round(24 * (1 - a1)))))
    a2 = ease((t - 0.85) / 0.45)
    if a2 > 0:
        fr.alpha_composite(fade(end_cta, a2), (0, int(round(30 * (1 - a2)))))
    return fr


RENDER = [scene1, scene2, scene3]
out = sys.stdout.buffer
total = int(round(SCENES[-1][1] * FPS))
for f in range(total):
    t = f / FPS
    # the scene that is fully on screen, or the two scenes of a slide
    cur = max(i for i, (s, _) in enumerate(SCENES) if t >= s)
    s0 = SCENES[cur][0]
    if cur > 0 and t < s0 + SLIDE:
        p = ease((t - s0) / SLIDE)
        a = RENDER[cur - 1](t - SCENES[cur - 1][0])
        b = RENDER[cur](t - s0)
        off = int(round(W * p))
        fr = Image.new('RGBA', (W, H))
        fr.paste(a, (-off, 0))
        fr.paste(b, (W - off, 0))
        bar = Image.new('RGBA', (14, H), SEAM + (255,))
        fr.paste(bar, (W - off - 7, 0))
    else:
        fr = RENDER[cur](t - s0)
    out.write(fr.convert('RGB').tobytes())
