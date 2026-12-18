"""Compose every frame of a video from a list of scenes; raw RGB24 frames (1080x1920) go to stdout.

    python3 compose.py JOB.json [FIRST LAST] | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - ...

FIRST and LAST (frame numbers, LAST not included) render one part, so a long video can be
drawn by several processes at once.

JOB.json (written by make.js or katalog.js):
  duration, slide           seconds; every scene after the first slides in from the right
  common                    PNG layers: bg_light, bg_dark, ribbon, end_logo, end_text, end_cta
  scenes                    in time order, each with "start" (when its slide begins) and "kind":
    door    a photo in a rounded card on the light background; the camera moves from
            cam.from to cam.to ([centre x, centre y, window width], fractions of the photo)
            over cam.len seconds; "over" = header, title, caption and card shadow; "mask".
            Two more numbers, [.., yaw, pitch] in degrees, turn the wall and the door around
            the window's centre, as if the camera walked around the door: a planar door seen
            from the side is exactly such a perspective transform. cam.f is the focal length
            (photo widths); the window shrinks when the turned view would need pixels the photo lacks
    title   a still layer ("over") on the light background
    end     the dark end card: logo, then the text, then the catalog button fade in
A red ribbon drifts behind every scene; a red bar runs along the seam of each slide.
Photos are resampled with fractional coordinates on every frame, so camera moves have no pixel steps.
Needs Pillow and numpy.
"""
import json
import math
import sys

import numpy as np
from PIL import Image, ImageFilter

W, H = 1080, 1920
job = json.load(open(sys.argv[1]))
FPS = job.get('fps', 30)
SLIDE = job['slide']
SEAM = (217, 58, 43)
C = job['common']
bg_light = Image.open(C['bg_light']).convert('RGBA')
bg_dark = Image.open(C['bg_dark']).convert('RGBA')
ribbon = Image.open(C['ribbon']).convert('RGBA')
end_logo, end_text, end_cta = (Image.open(C[k]).convert('RGBA') for k in ('end_logo', 'end_text', 'end_cta'))
scenes = job['scenes']

_cache = {}


def res(i):
    """Images of scene i, loaded when first needed and dropped once the scene is past."""
    if i not in _cache:
        s = scenes[i]
        r = {}
        if s.get('photo'):
            r['photo'] = Image.open(s['photo']).convert('RGB')
        if s.get('over'):
            r['over'] = Image.open(s['over']).convert('RGBA')
        if s.get('mask'):
            r['mask'] = Image.open(s['mask']).convert('L')
        _cache[i] = r
        for k in [k for k in _cache if k < i - 1]:
            del _cache[k]
    return _cache[i]


def ease(u):
    u = min(max(u, 0.0), 1.0)
    return 0.5 - 0.5 * math.cos(math.pi * u)


def camera(photo, card, cx, cy, ww, sharpen):
    """Resample the photo so that a window ww pixels wide centred at (cx, cy) fills the card."""
    PW, PH = photo.size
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


def turned(photo, card, cx, cy, ww, yaw, pitch, f, sharpen):
    """The photo's plane turned by yaw and pitch (degrees) around the point (cx, cy), seen by a camera
    with focal length f (pixels); a window ww pixels wide around that point fills the card."""
    PW, PH = photo.size
    cw, ch = card[2], card[3]
    ry, rx = math.radians(yaw), math.radians(pitch)
    Ry = np.array([[math.cos(ry), 0, math.sin(ry)], [0, 1, 0], [-math.sin(ry), 0, math.cos(ry)]])
    Rx = np.array([[1, 0, 0], [0, math.cos(rx), -math.sin(rx)], [0, math.sin(rx), math.cos(rx)]])
    R = Ry @ Rx
    # plane point (X, Y) → image: K [r1 r2 t], the plane at distance f so that no turn = the photo itself
    to_img = np.diag([f, f, 1.0]) @ np.column_stack([R[:, 0], R[:, 1], [0, 0, f]])
    back = np.array([[1, 0, cx], [0, 1, cy], [0, 0, 1.0]]) @ np.linalg.inv(to_img)

    def card_to_photo(s):
        a = ww * s / cw
        m = back @ np.array([[a, 0, -cw / 2 * a], [0, a, -ch / 2 * a], [0, 0, 1.0]])
        return m / m[2, 2]

    def fits(m):
        for ox, oy in ((0, 0), (cw, 0), (0, ch), (cw, ch)):
            x, y, w = m @ (ox, oy, 1)
            if w <= 0 or not (0 <= x / w <= PW and 0 <= y / w <= PH):
                return False
        return True  # a straight-edged window maps to a straight-edged area: the corners decide

    m = card_to_photo(1.0)
    if not fits(m):  # zoom in just enough; bisection keeps the zoom smooth from frame to frame
        lo, hi = 0.05, 1.0
        for _ in range(30):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if fits(card_to_photo(mid)) else (lo, mid)
        m = card_to_photo(lo)
    fr = photo.transform((cw, ch), Image.Transform.PERSPECTIVE, tuple(m.flatten()[:8]),
                         resample=Image.Resampling.BICUBIC)
    return fr.filter(ImageFilter.UnsharpMask(1.6, 45, 2)) if sharpen else fr


def with_ribbon(bg, t, phase, dy):
    fr = bg.copy()
    x = -int(round(phase + 60 * t)) % 1200  # the ribbon repeats every 1200 px
    fr.alpha_composite(ribbon, (-x, dy))
    return fr


def fade(layer, a):
    if a >= 1:
        return layer
    out = layer.copy()
    al = np.asarray(out.getchannel('A'), dtype=np.float32) * max(a, 0.0)
    out.putalpha(Image.fromarray(al.astype(np.uint8)))
    return out


def draw(i, t):
    """Scene i at local time t (seconds since its slide began)."""
    s = scenes[i]
    if s['kind'] == 'end':
        fr = with_ribbon(bg_dark, t, 900, 560)
        fr.alpha_composite(end_logo)
        a1 = ease((t - 0.45) / 0.45)
        if a1 > 0:
            fr.alpha_composite(fade(end_text, a1), (0, int(round(24 * (1 - a1)))))
        a2 = ease((t - 0.85) / 0.45)
        if a2 > 0:
            fr.alpha_composite(fade(end_cta, a2), (0, int(round(30 * (1 - a2)))))
        return fr
    r = res(i)
    fr = with_ribbon(bg_light, t, s.get('ribbon', 0), 0)
    fr.alpha_composite(r['over'])
    if s['kind'] == 'door':
        cam = s['cam']
        u = ease(t / cam['len'])
        a, b = cam['from'] + [0, 0], cam['to'] + [0, 0]
        cx, cy, ww, yaw, pitch = (a[k] + (b[k] - a[k]) * u for k in range(5))
        PW, PH = r['photo'].size
        if a[3] or a[4] or b[3] or b[4]:
            card = turned(r['photo'], s['card'], cx * PW, cy * PH, ww * PW, yaw, pitch,
                          cam['f'] * PW, s.get('sharpen', False))
        else:
            card = camera(r['photo'], s['card'], cx * PW, cy * PH, ww * PW, s.get('sharpen', False))
        fr.paste(card, (s['card'][0], s['card'][1]), r['mask'])
    return fr


out = sys.stdout.buffer
starts = [s['start'] for s in scenes]
cur = 0
total = int(round(job['duration'] * FPS))
first, last = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, total)
for f in range(first, min(last, total)):
    t = f / FPS
    while cur + 1 < len(scenes) and t >= starts[cur + 1]:
        cur += 1
    s0 = starts[cur]
    if cur > 0 and t < s0 + SLIDE:
        p = ease((t - s0) / SLIDE)
        a = draw(cur - 1, t - starts[cur - 1])
        b = draw(cur, t - s0)
        off = int(round(W * p))
        fr = Image.new('RGBA', (W, H))
        fr.paste(a, (-off, 0))
        fr.paste(b, (W - off, 0))
        fr.paste(Image.new('RGBA', (14, H), SEAM + (255,)), (W - off - 7, 0))
    else:
        fr = draw(cur, t - s0)
    out.write(fr.convert('RGB').tobytes())
