"""bg.py timeline.json PHOTO_DIR OVERLAY_DIR FIRST LAST > raw rgb24 frames (1080x1920)

Every frame: the shot's photo seen through its camera (cam.py), the transition into the shot
(punch = a quick zoom-in with a flash, whip = a fast blurred slide, fade = from black),
a warm grade with a vignette, and on top the overlay frame (overlay.js, transparent PNG).
Photos are PHOTO_DIR/NN.png (4x upscaled door photos); door boxes come from ../boxes.json.
Needs numpy, opencv-python-headless.
"""
import json
import math
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cam import H, W, cam_at, ease, homography  # noqa: E402

tl, photos, ovdir, first, last = sys.argv[1:6]
TL = json.load(open(tl))
FPS = TL['fps']
SH = TL['shots']
BOXES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'boxes.json')))
WHIP = 0.16

_img = {}


def photo(name):
    """Mip levels of a photo: full size and half size (so wide views are not aliased)."""
    if name not in _img:
        a = cv2.cvtColor(cv2.imread(os.path.join(photos, name + '.png'), cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB)
        _img[name] = [a, cv2.resize(a, (a.shape[1] // 2, a.shape[0] // 2), interpolation=cv2.INTER_AREA)]
    return _img[name]


def view(name, cam, extra=1.0):
    full, half = photo(name)
    ph, pw = full.shape[:2]
    Hm = homography(cam, pw, ph)
    if extra != 1.0:
        Hm = np.array([[extra, 0, W / 2 * (1 - extra)], [0, extra, H / 2 * (1 - extra)], [0, 0, 1]]) @ Hm
    if cam[2] * ph / H > 1.35:  # source pixels per frame pixel
        Hm = Hm @ np.diag([2.0, 2.0, 1.0])
        src = half
    else:
        src = full
    return cv2.warpPerspective(src, Hm, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


_cards = {}


def card(name, cw):
    """Door photo cropped to the door (with a margin), rounded corners, white edge; RGBA."""
    if (name, cw) not in _cards:
        full = photo(name)[0]
        ph, pw = full.shape[:2]
        x0, y0, x1, y1 = BOXES[str(int(name))]
        mx, my = .05, .035
        x0, x1 = max(0, x0 - mx) * pw, min(1, x1 + mx) * pw
        y0, y1 = max(0, y0 - my) * ph, min(1, y1 + my) * ph
        crop = full[int(y0):int(y1), int(x0):int(x1)]
        ch = int(round(cw * crop.shape[0] / crop.shape[1]))
        im = cv2.resize(crop, (cw, ch), interpolation=cv2.INTER_AREA)
        b = 7
        out = np.full((ch + 2 * b, cw + 2 * b, 4), 255, np.uint8)
        out[b:b + ch, b:b + cw, :3] = im
        mask = np.zeros(out.shape[:2], np.uint8)
        r = 26
        cv2.rectangle(mask, (r, 0), (out.shape[1] - r, out.shape[0]), 255, -1)
        cv2.rectangle(mask, (0, r), (out.shape[1], out.shape[0] - r), 255, -1)
        for cx, cy in [(r, r), (out.shape[1] - r - 1, r), (r, out.shape[0] - r - 1), (out.shape[1] - r - 1, out.shape[0] - r - 1)]:
            cv2.circle(mask, (cx, cy), r, 255, -1, cv2.LINE_AA)
        out[:, :, 3] = mask
        _cards[(name, cw)] = out
    return _cards[(name, cw)]


def paste(dst, rgba, cx, cy, s, shadow=True):
    """Put an RGBA image centred at (cx, cy), scaled by s, onto dst (float32 RGB)."""
    h, w = rgba.shape[:2]
    M = np.array([[s, 0, cx - w * s / 2], [0, s, cy - h * s / 2]], np.float32)
    layer = cv2.warpAffine(rgba, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    a = layer[:, :, 3:4].astype(np.float32) / 255
    if shadow:
        sh = cv2.GaussianBlur(a, (0, 0), 22)[:, :, None]
        sh = np.roll(sh, 26, axis=0)
        dst *= 1 - .55 * sh
    dst[:] = dst * (1 - a) + layer[:, :, :3].astype(np.float32) * a


def tri(s, t):
    """Three doors side by side over the blurred hero door; they rise in one after another."""
    names = s['photos']
    back = view(names[1], [.5, .5, 1.0]).astype(np.float32)
    back = cv2.GaussianBlur(back, (0, 0), 18) * .55
    u = t - s['t0']
    cw = 318
    for i, n in enumerate(names):
        p = ease((u - .1 - i * .12) / .55, 'out')
        if p <= 0:
            continue
        bounce = 1 + .06 * math.sin(math.pi * min(1, p * 1.2))
        x = W / 2 + (i - 1) * 346
        y = 860 + (1 - p) * 900 - (u * 6)
        zoom = 1 + .035 * u + (.06 * ease((u - 1.4) / .8) if i == 1 else 0)
        paste(back, card(n, cw), x, y, bounce * zoom)
    return back


def blur_at(s, t):
    pts = s.get('blur')
    if not pts:
        return 0
    return float(np.interp(t, [p[0] for p in pts], [p[1] for p in pts]))


def shot_frame(i, t, extra=1.0):
    s = SH[i]
    if s.get('kind') == 'tri':
        f = tri(s, t)
    else:
        f = view(s['photo'], cam_at(s, t), extra).astype(np.float32)
    b = blur_at(s, t)
    if b > .3:
        f = cv2.GaussianBlur(f, (0, 0), b)
    return f


def shot_index(t):
    i = 0
    for k, s in enumerate(SH):
        if t >= s['t0']:
            i = k
    return i


def frame(t):
    i = shot_index(t)
    s = SH[i]
    nxt = SH[i + 1] if i + 1 < len(SH) else None
    # whip into the next shot starts a little before it
    if nxt and nxt['tr'] == 'whip' and t > nxt['t0'] - WHIP:
        i, s = i + 1, nxt
    if s['tr'] == 'whip' and i > 0 and t < s['t0'] + WHIP:
        p = ease((t - s['t0'] + WHIP) / (2 * WHIP))
        a, b = shot_frame(i - 1, t), shot_frame(i, t)
        off = int(round(p * W))
        f = np.empty_like(a)
        f[:, :W - off] = a[:, off:]
        f[:, W - off:] = b[:, :off]
        k = int(220 * math.sin(math.pi * p)) | 1
        return cv2.blur(f, (k, 1)) if k > 1 else f
    u = t - s['t0']
    if s['tr'] == 'punch' and i > 0 and u < .35:
        f = shot_frame(i, t, 1 + .09 * (1 - ease(u / .35, 'out')))
        flash = .3 * max(0.0, 1 - u / .14)
        return f * (1 - flash) + 255 * flash
    f = shot_frame(i, t)
    if s['tr'] == 'fade' and i == 0:
        f *= ease(u / .6)
    return f


# warm grade: gentle S-curve, a little warmth and saturation; vignette
x = np.arange(256, dtype=np.float32) / 255
curve = np.clip(.02 + .97 * (x + .08 * (x - .5) * (1 - abs(2 * x - 1))), 0, 1)
LUT = np.stack([np.clip(curve * 1.025, 0, 1), curve, np.clip(curve * .965, 0, 1)], 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = (1 - .30 * np.clip(((xx - W / 2) / (W * .62)) ** 2 + ((yy - H / 2) / (H * .6)) ** 2, 0, 1.4) ** 1.4)[:, :, None]


def grade(f):
    g = np.clip(f, 0, 255).astype(np.uint8)
    out = np.empty_like(g)
    for c in range(3):
        out[:, :, c] = (LUT[:, c] * 255 + .5).astype(np.uint8)[g[:, :, c]]
    o = out.astype(np.float32)
    lum = o.mean(2, keepdims=True)
    o = lum + (o - lum) * 1.06
    return o * VIG


for n in range(int(first), int(last)):
    t = n / FPS
    f = grade(frame(t))
    ov = cv2.imread(os.path.join(ovdir, f'{n:05d}.png'), cv2.IMREAD_UNCHANGED)
    if ov is not None:
        a = ov[:, :, 3:4].astype(np.float32) / 255
        f = f * (1 - a) + ov[:, :, 2::-1].astype(np.float32) * a
    sys.stdout.buffer.write(np.clip(f + .5, 0, 255).astype(np.uint8).tobytes())
