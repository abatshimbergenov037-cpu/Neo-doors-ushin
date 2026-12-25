"""Turn a phone video of a door (someone talks about it in the showroom) into a finished Reel.

    python3 reel.py JOB.json SOURCE.MOV OUT.mp4 [WORKDIR]

What it does:
  picture    stabilised (vidstab), lightly denoised, sharpened, brighter whites, a soft vignette
  subtitles  every phrase of the speech, the word being said is yellow; also written to OUT.srt
  cards      title, feature cards, a checklist and an animated price (counts down to the new price)
  intro      fade from black with a slow zoom-out, the logo drops in
  end card   the last frame blurred and darkened; logo, model, price, phone, address, Instagram
  sound      the voice is cleaned and levelled; original music (music.py) plays quietly under it

JOB.json:
  chunks   [[start, end, "text"], ...]  the speech between two pauses (seconds in the source).
           "|" ends a subtitle; a text that ends with "+" continues in the next chunk.
           Words get their times from the chunk's length, shared by syllables.
  syll     {"308-моделдеги": 9, ...} syllables of the words that are not read as written
  cuts     optional [[start, end], ...]: parts of the source in the order they are shown, e.g. the
           strongest phrase first as a hook. Picture and voice are cut together; chunk times stay
           source times. Every cut after the first gets a short zoom "punch".
           [start, end, seconds] stretches the part to that many seconds (slow motion).
  voice    optional narration file (next to the job) that replaces the sound of the source; chunk
           times are then times in the narration. voice.py makes one in the speaker's own voice.
  end_at   optional word or time where the end card starts (default: when the speech ends)
  fade_in  seconds of fade from black at the start (default 0.4; a hook wants about 0.1)
  events   the cards; "at" / "to" are words of the speech (["word", 1] = its second occurrence).
           kinds: card, list, price, and hook (a big question over the first seconds, then a stamp)
  end      texts of the end card
Needs ffmpeg with vidstab, Pillow, numpy, scipy, pyloudnorm and the Inter fonts.
"""
import json
import math
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
W, H, FPS, SR = 1080, 1920, 60, 44100
RED, GOLD, YELLOW, INK = (217, 58, 43), (242, 194, 48), (255, 214, 10), (22, 20, 19)
FONT_DIR = os.environ.get('REEL_FONTS', '/usr/share/fonts/opentype/inter')
ENHANCE = ("hqdn3d=2:2:5:5,cas=0.42,curves=all='0/0 0.25/0.235 0.5/0.52 0.75/0.79 1/1',"
           "eq=saturation=1.14:gamma=1.03")

job = json.load(open(sys.argv[1], encoding='utf-8'))
SRC, OUT = sys.argv[2], sys.argv[3]
WORK = sys.argv[4] if len(sys.argv) > 4 else OUT + '.work'
os.makedirs(WORK, exist_ok=True)
T = lambda name: os.path.join(WORK, name)
_fonts = {}


def font(name, size):
    if (name, size) not in _fonts:
        _fonts[name, size] = ImageFont.truetype(os.path.join(FONT_DIR, name + '.otf'), size)
    return _fonts[name, size]


def sh(*args):
    subprocess.run(list(args), check=True)


# ---------------------------------------------------------------- easing
clamp = lambda u: min(max(u, 0.0), 1.0)
out3 = lambda u: 1 - (1 - clamp(u)) ** 3
in3 = lambda u: clamp(u) ** 3
smooth = lambda u: clamp(u) ** 2 * (3 - 2 * clamp(u))


def back(u, s=1.9):  # overshoots, then settles
    u = clamp(u) - 1
    return 1 + (s + 1) * u ** 3 + s * u ** 2


# ---------------------------------------------------------------- words and subtitles
VOWELS = set('аәеёиоөуүыэюяіaeiouyáóúıAEIOU')


def syllables(word):
    key = word.strip('.,!?«»"')
    if key in job.get('syll', {}):
        return job['syll'][key]
    return max(1, sum(c.lower() in VOWELS for c in word))


CUTS = job.get('cuts')
CUT_AT = []  # when each cut starts in the edited video
CUT_LEN = [c[2] if len(c) > 2 else c[1] - c[0] for c in CUTS or []]  # seconds each cut is shown
for k in range(len(CUT_LEN)):
    CUT_AT.append(sum(CUT_LEN[:k]))
VOICE = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), job['voice']) if job.get('voice') else None


def edited(t0, t1):
    """Source times of a chunk -> times in the edited video."""
    if not CUTS or VOICE:
        return t0, t1
    for (a, b, *_), at in zip(CUTS, CUT_AT):
        if a - 0.05 <= t0 and t1 <= b + 0.05:
            return at + max(t0, a) - a, at + min(t1, b) - a
    raise SystemExit(f'chunk {t0}-{t1} is not inside one cut')


words, captions, cur = [], [], []  # words: [text, start, end]
for start, end, text in sorted(([*edited(c[0], c[1]), c[2]] for c in job['chunks']), key=lambda c: c[0]):
    glue = text.rstrip().endswith('+')
    parts = text.rstrip().rstrip('+').split('|')
    toks = [(w, pi) for pi, p in enumerate(parts) for w in p.split()]
    weight = [syllables(w) + 0.35 for w, _ in toks]
    t, total = start, sum(weight)
    for k, (w, pi) in enumerate(toks):
        if k and pi != toks[k - 1][1] and cur:
            captions.append(cur)
            cur = []
        d = (end - start) * weight[k] / total
        cur.append(len(words))
        words.append([w, t, t + d])
        t += d
    if not glue and cur:
        captions.append(cur)
        cur = []
if cur:
    captions.append(cur)
SPEECH_END = words[-1][2]


def when(ref, which=1):
    """Start (which=1) or end (2) time of a word: "word", ["word", occurrence] or a number of seconds."""
    if isinstance(ref, (int, float)):
        return float(ref)
    word, occ = (ref, 0) if isinstance(ref, str) else ref
    hits = [w for w in words if w[0].strip('.,!?') == word]
    return hits[occ][which]


# ---------------------------------------------------------------- sprites
class Sprite:
    """An RGBA picture ready to be blended into a frame."""

    def __init__(self, im):
        self.im = im
        self.w, self.h = im.size
        a = np.asarray(im, dtype=np.float32)
        self.alpha = a[..., 3:] / 255
        self.rgb = a[..., :3] * self.alpha


def put(frame, sp, x, y, alpha=1.0, scale=1.0):
    """Blend a sprite at (x, y); scale grows it around its centre."""
    if alpha <= 0.004:
        return
    if abs(scale - 1) > 0.002:
        w, h = max(2, round(sp.w * scale)), max(2, round(sp.h * scale))
        x, y = x + (sp.w - w) / 2, y + (sp.h - h) / 2
        sp = Sprite(sp.im.resize((w, h), Image.Resampling.BICUBIC))
    x, y = round(x), round(y)
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + sp.w, W), min(y + sp.h, H)
    if x0 >= x1 or y0 >= y1:
        return
    a = sp.alpha[y0 - y:y1 - y, x0 - x:x1 - x] * alpha
    reg = frame[y0:y1, x0:x1]
    reg[:] = (reg * (1 - a) + sp.rgb[y0 - y:y1 - y, x0 - x:x1 - x] * alpha + 0.5).astype(np.uint8)


def shadowed(im, blur=14, dy=10, strength=0.5, pad=40):
    """The picture on a larger canvas with a soft shadow under it."""
    out = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
    sil = Image.new('L', out.size, 0)
    sil.paste(im.getchannel('A').point(lambda v: int(v * strength)), (pad, pad + dy))
    out.putalpha(sil.filter(ImageFilter.GaussianBlur(blur)))
    out.alpha_composite(im, (pad, pad))
    return out


def tracked(d, xy, text, fnt, fill, spacing):
    """Text with letter spacing; returns the x after the last letter."""
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=fnt, fill=fill, anchor='ls')
        x += fnt.getlength(ch) + spacing
    return x


def tracked_width(text, fnt, spacing):
    return sum(fnt.getlength(ch) + spacing for ch in text) - spacing


def caption_sprites(idx):
    """One subtitle: the phrase in white with a black outline, and each word again in yellow."""
    texts = [words[i][0].upper() for i in idx]
    size, maxw = 84, 940
    while True:
        f = font('Inter-Black', size)
        ws, space = [f.getlength(t) for t in texts], f.getlength(' ') * 0.9
        line_w = lambda a, b: sum(ws[a:b]) + space * (b - a - 1)
        if line_w(0, len(ws)) <= maxw:
            lines = [(0, len(ws))]
        else:
            k = min(range(1, len(ws)), key=lambda k: max(line_w(0, k), line_w(k, len(ws)))) if len(ws) > 1 else 1
            lines = [(0, k), (k, len(ws))] if len(ws) > 1 else [(0, 1)]
        widest = max(line_w(a, b) for a, b in lines)
        if widest <= maxw or size <= 54:
            break
        size -= 4
    pad, lh, stroke = 36, round(size * 1.14), max(7, size // 9)
    cw, chh = round(widest) + 2 * pad, lh * len(lines) + 2 * pad
    pos = []
    for li, (a, b) in enumerate(lines):
        x = (cw - line_w(a, b)) / 2
        for k in range(a, b):
            pos.append((x, pad + li * lh + round(size * 0.86)))
            x += ws[k] + space

    def draw(only=None, fill=(255, 255, 255)):
        im = Image.new('RGBA', (cw, chh), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        for k, t in enumerate(texts):
            if only is None or k == only:
                d.text(pos[k], t, font=f, fill=fill, anchor='ls', stroke_width=stroke, stroke_fill=(12, 10, 9))
        return im

    base = shadowed(draw(), blur=10, dy=8, strength=0.6, pad=0)
    return Sprite(base), [Sprite(draw(k, YELLOW)) for k in range(len(texts))]


def card(title, sub=None, title_size=56, strike=False):
    """A dark card with a red bar on its left: a big title and a gold line under it."""
    ft, fs = font('InterDisplay-ExtraBold', title_size), font('Inter-SemiBold', 31)
    tw = ft.getlength(title)
    w = round(max(tw, fs.getlength(sub) if sub else 0)) + 92
    h = 62 + title_size + (48 if sub else 0)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 26, fill=INK + (218,), outline=(255, 255, 255, 40), width=2)
    d.rounded_rectangle((16, 22, 26, h - 22), 5, fill=RED)
    d.text((52, 30 + round(title_size * 0.8)), title, font=ft, fill=(214, 206, 196) if strike else (255, 255, 255), anchor='ls')
    if sub:
        d.text((52, h - 34), sub, font=fs, fill=GOLD, anchor='ls')
    return Sprite(shadowed(im)), (52, 30 + round(title_size * 0.52), tw)  # where a strike-through goes


def check_icon(size):
    s = size * 4
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((0, 0, s - 1, s - 1), fill=RED)
    d.line([(s * .27, s * .53), (s * .44, s * .69), (s * .74, s * .34)], fill=(255, 255, 255), width=round(s * .1), joint='curve')
    return im.resize((size, size), Image.Resampling.LANCZOS)


def phone_icon(size):
    s = size * 4
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(im).ellipse((0, 0, s - 1, s - 1), fill=RED)
    hs = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(hs)
    d.arc((s * .24, s * .30, s * .76, s * .82), 200, 340, fill=(255, 255, 255), width=round(s * .075))
    for cx in (.27, .73):
        d.rounded_rectangle((s * (cx - .085), s * .43, s * (cx + .085), s * .60), round(s * .04), fill=(255, 255, 255))
    im.alpha_composite(hs.rotate(-135, resample=Image.Resampling.BICUBIC))
    return im.resize((size, size), Image.Resampling.LANCZOS)


def insta_icon(size, color):
    s = size * 4
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    wd = round(s * .085)
    d.rounded_rectangle((s * .1, s * .1, s * .9, s * .9), round(s * .22), outline=color, width=wd)
    d.ellipse((s * .32, s * .32, s * .68, s * .68), outline=color, width=wd)
    d.ellipse((s * .68, s * .22, s * .78, s * .32), fill=color)
    return im.resize((size, size), Image.Resampling.LANCZOS)


def money(v):
    return f'{v:,}'.replace(',', ' ')


def logo(width):
    im = Image.open(os.path.join(ROOT, 'img/logo.webp')).convert('RGBA')
    return im.resize((width, round(im.height * width / im.width)), Image.Resampling.LANCZOS)


# ---------------------------------------------------------------- the cards of this job
LEFT, CARD_Y = 44, 330
cards = []  # each: dict(t0, t1, draw(frame, t))


def slide(t, t0, t1, w):
    """x and opacity of a card that slides in from the left edge and leaves the same way."""
    a = back((t - t0) / 0.5, 1.4)
    b = in3((t - (t1 - 0.3)) / 0.3)
    return LEFT - 40 - (w + LEFT) * (1 - a) - (w + LEFT) * b, clamp((t - t0) / 0.15) * (1 - b)


def add_text_card(ev):
    sp, (sx, sy, sw) = card(ev['title'], ev.get('sub'), strike='strike' in ev)
    t0, t1 = when(ev['at']) - 0.12, when(ev['to']) - 0.1 + ev.get('hold', 0)
    ts = when(ev['strike']) if 'strike' in ev else None

    def draw(frame, t):
        x, a = slide(t, t0, t1, sp.w)
        put(frame, sp, x, CARD_Y - 40, a)
        if ts is not None and t >= ts:  # the old price is crossed out
            u = out3((t - ts) / 0.35)
            x0, y0 = round(x) + 40 + sx - 10, CARD_Y + sy
            x1 = min(W, round(x0 + (sw + 20) * u))
            if 0 <= x0 < x1:
                frame[y0 - 4:y0 + 4, x0:x1] = (np.array(RED) * a + frame[y0 - 4:y0 + 4, x0:x1] * (1 - a)).astype(np.uint8)
    cards.append(dict(t0=t0, t1=t1, draw=draw, whoosh=t0 + 0.3))


def add_list_card(ev):
    fh, fr = font('Inter-Bold', 27), font('InterDisplay-Bold', 42)
    rows = [(when(r[0]), r[1]) for r in ev['rows']]
    w = round(max(max(fr.getlength(r[1]) for r in rows) + 152, tracked_width(ev['title'].upper(), fh, 3) + 92))
    bgs = []  # the card grows by one row at a time
    for k in range(len(rows) + 1):
        h = 86 + 74 * k + (10 if k else 0)
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((0, 0, w - 1, h - 1), 26, fill=INK + (218,), outline=(255, 255, 255, 40), width=2)
        d.rounded_rectangle((16, 22, 26, h - 22), 5, fill=RED)
        tracked(d, (52, 58), ev['title'].upper(), fh, GOLD, 3)
        bgs.append(Sprite(shadowed(im)))
    bg = bgs[0]
    icon = check_icon(46)
    row_sp = []
    for _, text in rows:
        r = Image.new('RGBA', (w - 60, 64), (0, 0, 0, 0))
        r.alpha_composite(icon, (0, 9))
        ImageDraw.Draw(r).text((64, 47), text, font=fr, fill=(255, 255, 255), anchor='ls')
        row_sp.append(Sprite(r))
    t0, t1 = when(ev['at']) - 0.12, when(ev['to']) - 0.1

    def draw(frame, t):
        x, a = slide(t, t0, t1, bg.w)
        put(frame, bgs[sum(t >= tr - 0.1 for tr, _ in rows)], x, CARD_Y - 40, a)
        for k, (tr, _) in enumerate(rows):
            u = (t - tr + 0.1) / 0.3
            if u > 0:
                put(frame, row_sp[k], x + 40 + 52 - 36 * (1 - out3(u)), CARD_Y + 84 + 74 * k, a * clamp(u * 1.5))
    cards.append(dict(t0=t0, t1=t1, draw=draw, whoosh=t0 + 0.3))


price_land = None
FADE_IN = job.get('fade_in', 0.4)


def add_price_card(ev):
    """The new price: the number counts down from the old price, lands with a pulse, a badge shows the saving."""
    global price_land
    old, new, cur_name = ev['from'], ev['price'], ev['currency']
    t0 = when(ev['at']) - 0.25
    land = price_land = t0 + 1.25
    t_note = when(ev['note_at']) if ev.get('note') else None
    fl, fn, fc, fnote = font('Inter-Bold', 28), font('InterDisplay-Black', 116), font('InterDisplay-ExtraBold', 58), font('Inter-SemiBold', 34)
    nw = max(fn.getlength(money(v)) for v in (old, new))
    cw_ = fc.getlength(' ' + cur_name)
    w, h = round(nw + cw_) + 120, 300 if ev.get('note') else 236
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 34, fill=INK + (228,), outline=GOLD + (200,), width=3)
    tracked(d, (60, 62), ev['label'].upper(), fl, GOLD, 4)
    bg = shadowed(im, blur=20, dy=14, strength=0.6)
    badge_text = '−' + money(old - new) + ' ' + cur_name
    fb = font('InterDisplay-Black', 44)
    bw = round(fb.getlength(badge_text)) + 56
    b = Image.new('RGBA', (bw, 84), (0, 0, 0, 0))
    bd = ImageDraw.Draw(b)
    bd.rounded_rectangle((0, 0, bw - 1, 83), 42, fill=RED, outline=(255, 255, 255), width=4)
    bd.text((bw / 2, 58), badge_text, font=fb, fill=(255, 255, 255), anchor='ms')
    badge = Sprite(shadowed(b.rotate(7, resample=Image.Resampling.BICUBIC, expand=True), pad=24))
    note_sp = None
    if ev.get('note'):
        n = Image.new('RGBA', (w, 60), (0, 0, 0, 0))
        n.alpha_composite(check_icon(40), (60, 8))
        ImageDraw.Draw(n).text((114, 42), ev['note'], font=fnote, fill=(240, 233, 224), anchor='ls')
        note_sp = n
    cache = {}

    def sprite(value, note_a):
        key = (value, round(note_a * 20))
        if key not in cache:
            c = bg.copy()
            cd = ImageDraw.Draw(c)
            x = 40 + (w - nw - cw_) / 2
            cd.text((x + nw, 40 + 186), money(value), font=fn, fill=YELLOW, anchor='rs', features=['tnum'])
            cd.text((x + nw, 40 + 186), ' ' + cur_name, font=fc, fill=(255, 255, 255), anchor='ls')
            if note_sp and note_a > 0:
                ns = note_sp.copy()
                ns.putalpha(ns.getchannel('A').point(lambda v: int(v * key[1] / 20)))
                c.alpha_composite(ns, (40, 40 + 218))
            if len(cache) > 80:
                cache.clear()
            cache[key] = Sprite(c)
        return cache[key]

    x0, y0 = (W - w) // 2 - 40, CARD_Y - 30

    def draw(frame, t):
        if t < t0:
            return
        u = smooth((t - (t0 + 0.35)) / (land - t0 - 0.35))
        value = round((old + (new - old) * u) / 1000) * 1000
        s = 0.55 + 0.45 * back((t - t0) / 0.45)
        if t >= land:  # a pulse when the number lands
            s *= 1 + 0.07 * math.sin(math.pi * clamp((t - land) / 0.32))
        note_a = clamp((t - t_note) / 0.3) if t_note is not None else 0
        put(frame, sprite(value, note_a), x0, y0, clamp((t - t0) / 0.12), s)
        ub = (t - land - 0.12) / 0.4
        if ub > 0:
            put(frame, badge, x0 + w + 40 - badge.w + 6, y0 - 26, clamp(ub * 3), 0.4 + 0.6 * back(ub, 2.6))
    cards.append(dict(t0=t0, t1=1e9, draw=draw, whoosh=t0 + 0.3))


def add_hook(ev):
    """A big question over the first seconds; a red stamp answers it when the voice does."""
    f = font('Inter-Black', ev.get('size', 96))
    lh, stroke = round(f.size * 1.12), f.size // 9
    lines = []
    for k, text in enumerate(ev['lines']):
        text = text.upper()
        w = round(f.getlength(text)) + 80
        im = Image.new('RGBA', (w, lh + 60), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((w / 2, 30 + round(f.size * 0.86)), text, font=f, anchor='ms',
                                fill=YELLOW if k == len(ev['lines']) - 1 else (255, 255, 255),
                                stroke_width=stroke, stroke_fill=(12, 10, 9))
        lines.append(Sprite(shadowed(im, blur=10, dy=8, strength=0.6, pad=0)))
    fs_ = font('InterDisplay-Black', 78)
    text = ev['stamp'].upper()
    w = round(fs_.getlength(text)) + 90
    st = Image.new('RGBA', (w, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(st)
    d.rounded_rectangle((0, 0, w - 1, 127), 26, fill=RED, outline=(255, 255, 255), width=6)
    d.text((w / 2, 92), text, font=fs_, fill=(255, 255, 255), anchor='ms')
    stamp = Sprite(shadowed(st.rotate(6, resample=Image.Resampling.BICUBIC, expand=True), blur=16, dy=12, strength=0.6))
    t0, t1, ts = when(ev.get('at', 0.1)), when(ev['to']) - 0.12, when(ev['stamp_at'])
    y0 = ev.get('y', 350)

    def draw(frame, t):
        gone = 1 - in3((t - (t1 - 0.22)) / 0.22)
        for k, sp in enumerate(lines):
            u = (t - t0 - 0.14 * k) / 0.3
            if u > 0:
                put(frame, sp, (W - sp.w) / 2, y0 - 30 + k * lh, clamp(u * 3) * gone, (0.7 + 0.3 * back(u, 2.4)) * (0.9 + 0.1 * gone))
        u = (t - ts) / 0.32
        if u > 0:  # the stamp lands a little too big, then settles
            put(frame, stamp, (W - stamp.w) / 2, y0 + len(lines) * lh - 16, clamp(u * 4) * gone, 1 + 0.9 * (1 - out3(u)) + 0.06 * math.sin(math.pi * clamp(u)))
    cards.append(dict(t0=t0, t1=t1, draw=draw, whoosh=ts + 0.05))


for ev in job['events']:
    {'card': add_text_card, 'list': add_list_card, 'price': add_price_card, 'hook': add_hook}[ev['kind']](ev)

# ---------------------------------------------------------------- timeline
SRC_DUR = sum(CUT_LEN) if CUTS else float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC],
                               capture_output=True, text=True).stdout)
END0 = min(when(job['end_at']) - 0.1 if 'end_at' in job else SPEECH_END + 0.15, SRC_DUR - 0.45)   # the end card starts to fade in
END1 = END0 + 0.55                                # ... and covers the picture
DUR = round(max(END0 + job['end'].get('length', 4.6), SPEECH_END + 0.8), 2)
N = round(DUR * FPS)


def end_layers():
    e = job['end']
    layers = []  # (delay, kind, sprite, x, y)

    def centred(im, y, delay, kind='rise'):
        layers.append((delay, kind, Sprite(im), (W - im.width) // 2, y))

    def line(text, fnt, fill, pad=20):
        w = round(fnt.getlength(text)) + 2 * pad
        im = Image.new('RGBA', (w, round(fnt.size * 1.5)), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((pad, round(fnt.size * 1.1)), text, font=fnt, fill=fill, anchor='ls')
        return im

    centred(logo(620), 300, 0.2)
    centred(line(e['title'], font('InterDisplay-ExtraBold', 68), (255, 255, 255)), 590, 0.45)
    centred(line(e['sub'], font('Inter-Medium', 35), (203, 195, 185)), 690, 0.55)
    fp = font('InterDisplay-Black', 88)
    pw = round(fp.getlength(e['price'], features=['tnum'])) + 96
    pill = Image.new('RGBA', (pw, 140), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pill)
    pd.rounded_rectangle((0, 0, pw - 1, 139), 70, fill=YELLOW)
    pd.text((pw / 2, 101), e['price'], font=fp, fill=INK, anchor='ms', features=['tnum'])
    centred(shadowed(pill, pad=30), 790 - 30, 0.8, 'pop')
    fo = font('Inter-SemiBold', 36)
    old = line(e['old'], fo, (190, 182, 172))
    x0 = 20 + fo.getlength(e['old']) - fo.getlength(e['old_price'])
    ImageDraw.Draw(old).line([(x0 - 4, 27), (old.width - 16, 27)], fill=RED, width=4)
    centred(old, 950, 0.95)
    bar = Image.new('RGBA', (90, 4), RED + (255,))
    centred(bar, 1048, 1.1)
    fph = font('InterDisplay-ExtraBold', 72)
    ph = Image.new('RGBA', (round(fph.getlength(e['phone'])) + 110, 92), (0, 0, 0, 0))
    ph.alpha_composite(phone_icon(84), (0, 4))
    ImageDraw.Draw(ph).text((108, 72), e['phone'], font=fph, fill=(255, 255, 255), anchor='ls')
    centred(ph, 1090, 1.2)
    centred(line(e['address'], font('Inter-SemiBold', 35), (203, 195, 185)), 1205, 1.35)
    fi = font('Inter-Bold', 38)
    ig = Image.new('RGBA', (round(fi.getlength(e['instagram'])) + 58, 56), (0, 0, 0, 0))
    ig.alpha_composite(insta_icon(42, GOLD), (0, 7))
    ImageDraw.Draw(ig).text((56, 42), e['instagram'], font=fi, fill=GOLD, anchor='ls')
    centred(ig, 1275, 1.5)
    fc = font('InterDisplay-ExtraBold', 38)
    cw_ = round(fc.getlength(e['cta'])) + 76
    cta = Image.new('RGBA', (cw_ + 8, 92), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cta)
    cd.rounded_rectangle((8, 8, cw_ + 7, 91), 42, fill=GOLD)
    cd.rounded_rectangle((0, 0, cw_ - 1, 83), 42, fill=RED)
    cd.text((cw_ / 2, 55), e['cta'], font=fc, fill=(255, 255, 255), anchor='ms')
    centred(cta, 1390, 1.8, 'pop')
    return layers


# ---------------------------------------------------------------- sound
def make_audio():
    voice = T('voice.wav')
    pre, clean = '[0:a]anull[v];', 'highpass=f=90,afftdn=nr=12:nf=-42,'
    if VOICE:  # a narration: nothing to denoise, a little air on top instead
        clean = 'highpass=f=90,treble=g=3:f=4500,'
    elif CUTS:  # the same parts as the picture, each with a tiny fade so the joins do not click
        pre = ''.join(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={b - a - 0.012:.3f}:d=0.012[c{k}];'
                      for k, (a, b, *_) in enumerate(CUTS))
        pre += ''.join(f'[c{k}]' for k in range(len(CUTS))) + f'concat=n={len(CUTS)}:v=0:a=1[v];'
    sh('ffmpeg', '-v', 'error', '-y', '-i', VOICE or SRC, '-filter_complex', pre + '[v]' + clean +
       'acompressor=threshold=-21dB:ratio=3:attack=8:release=140:makeup=2,'
       'equalizer=f=3200:t=q:w=1.2:g=2.5,loudnorm=I=-15:TP=-1.5:LRA=9[o]', '-map', '[o]', '-ar', str(SR), '-ac', '2', voice)
    bars = ['intro'] + ['door'] * int((DUR - 1.7) // 2)  # the last bar needs room to ring out
    k = int(END0 // 2) + (END0 % 2 > 0.6)
    bars[min(k, len(bars) - 2)] = 'section'
    bars[-1] = 'final'
    plan = {'bars': bars, 'duration': DUR, 'whoosh': [round(c['whoosh'], 2) for c in cards] + [round(END0 + 0.35, 2)]}
    json.dump(plan, open(T('music.json'), 'w'))
    sh(sys.executable, os.path.join(HERE, 'music.py'), T('music.wav'), T('music.json'))

    def read(f):
        with wave.open(f) as w:
            return np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').reshape(-1, 2).astype(np.float64) / 32768
    n = round(DUR * SR)
    mix = np.zeros((n, 2))
    v, m = read(voice), read(T('music.wav'))
    fade = int(0.25 * SR)
    v = v[:min(len(v), int((max(END1, SPEECH_END + 0.2) + 0.2) * SR))]
    v[-fade:] *= np.linspace(1, 0, fade)[:, None]
    mix[:len(v)] += v
    t = np.arange(min(n, len(m))) / SR
    gain = 0.15 + 0.5 * np.clip((t - max(END0, SPEECH_END)) / 0.8, 0, 1) ** 2 + 0.1 * np.clip(1 - t / 0.8, 0, 1)  # louder once the voice is done
    mix[:len(t)] += m[:len(t)] * gain[:, None]
    if price_land:  # a small bell when the price lands
        tb = np.arange(int(1.2 * SR)) / SR
        bell = sum(a * np.sin(2 * np.pi * f * tb) * np.exp(-tb / d) for f, a, d in
                   ((1318.5, .5, .32), (1975.5, .3, .22), (2637, .2, .16), (3951, .08, .1)))
        i = int(price_land * SR)
        mix[i:i + len(bell)] += (bell * np.minimum(1, tb / 0.004) * 0.16)[:len(mix) - i, None]
    peak = np.abs(mix).max()
    if peak > 0.89:
        mix *= 0.89 / peak
    with wave.open(T('mix.wav'), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype('<i2').tobytes())
    return T('mix.wav')


# ---------------------------------------------------------------- picture
def make_base():
    """Stabilise and clean the source once; the result is reused by later runs."""
    base = T('base.mp4')
    if not os.path.exists(base):
        trf = T('tr.trf')
        sh('ffmpeg', '-v', 'error', '-y', '-i', SRC, '-vf', f'vidstabdetect=shakiness=6:accuracy=12:stepsize=6:result={trf}',
           '-an', '-f', 'null', '-')
        sh('ffmpeg', '-v', 'error', '-y', '-i', SRC, '-vf',
           f'vidstabtransform=input={trf}:smoothing=30:optzoom=1:interpol=bicubic:crop=black,{ENHANCE}',
           '-an', '-r', str(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-pix_fmt', 'yuv420p', base)
    if not CUTS:
        return base
    edit = T('edit-' + '-'.join('_'.join(f'{v:g}' for v in c) for c in CUTS).replace('.', 'p') + '.mp4')
    if not os.path.exists(edit):
        fc = ''.join(f'[0:v]trim={c[0]}:{c[1]},setpts=(PTS-STARTPTS)*{CUT_LEN[k] / (c[1] - c[0]):.5f},fps={FPS}[c{k}];'
                     for k, c in enumerate(CUTS))
        fc += ''.join(f'[c{k}]' for k in range(len(CUTS))) + f'concat=n={len(CUTS)}:v=1:a=0[o]'
        sh('ffmpeg', '-v', 'error', '-y', '-i', base, '-filter_complex', fc, '-map', '[o]', '-r', str(FPS),
           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-pix_fmt', 'yuv420p', edit)
    return edit


def write_srt():
    def stamp(t):
        ms = round(t * 1000)
        return f'{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}'
    with open(os.path.splitext(OUT)[0] + '.srt', 'w', encoding='utf-8') as f:
        for n, idx in enumerate(captions, 1):
            f.write(f'{n}\n{stamp(words[idx[0]][1])} --> {stamp(words[idx[-1]][2])}\n{" ".join(words[i][0] for i in idx)}\n\n')


def render(first=0, last=None, out=None):
    last = N if last is None else last
    base = make_base()
    cap = [caption_sprites(idx) for idx in captions]
    cap_t = [(words[idx[0]][1] - 0.06, words[idx[-1]][2]) for idx in captions]
    for k in range(len(cap_t) - 1):  # no flicker between phrases that follow each other
        if cap_t[k + 1][0] - cap_t[k][1] < 0.5:
            cap_t[k] = (cap_t[k][0], cap_t[k + 1][0])
    CAP_Y = 1395
    badge_im = Image.new('RGBA', (300, 118), (0, 0, 0, 0))
    ImageDraw.Draw(badge_im).rounded_rectangle((0, 0, 299, 117), 24, fill=INK + (200,))
    badge_im.alpha_composite(logo(264), (18, 11))
    badge = Sprite(shadowed(badge_im, pad=30))
    ends = end_layers()
    end_bg = None

    seek = min(first / FPS, SRC_DUR - 0.1)
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{seek:.4f}', '-i', base, '-vf', 'vignette=PI/5.5',
                            '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    args = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', 'pipe:0']
    if out is None:
        args += ['-i', make_audio(), '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k']
    args += ['-vf', 'scale=out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19',
             '-maxrate', '9M', '-bufsize', '18M', '-profile:v', 'high', '-g', str(FPS * 2),
             '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out or OUT]
    enc = subprocess.Popen(args, stdin=subprocess.PIPE) if out is None else None
    for n in range(first, last):
        t = n / FPS
        raw = dec.stdout.read(W * H * 3)
        if len(raw) == W * H * 3:
            frame = np.frombuffer(raw, dtype=np.uint8).reshape(H, W, 3).copy()
            still = frame
        else:
            frame = still.copy()  # the source is over: hold its last frame

        z = 1 + 0.13 * (1 - out3(t / 1.1))  # intro: zoom out of the picture, fade from black
        for at in CUT_AT[1:]:  # a short zoom "punch" on every cut
            if 0 <= t - at < 0.35:
                z = 1 + 0.075 * (1 - out3((t - at) / 0.35))
        if z > 1.0005:
            cw_, ch_ = W / z, H / z
            frame = np.asarray(Image.fromarray(frame).resize((W, H), Image.Resampling.BICUBIC,
                               box=((W - cw_) / 2, (H - ch_) / 2, (W + cw_) / 2, (H + ch_) / 2))).copy()
        if t < FADE_IN:
            frame = (frame * smooth(t / FADE_IN)).astype(np.uint8)

        if t >= END0:  # the end card grows out of the last frames
            if end_bg is None:
                dark = Image.fromarray(still).filter(ImageFilter.GaussianBlur(30))
                yy, xx = np.mgrid[0:H, 0:W]
                r = np.hypot((xx - W / 2) / W, (yy - H * 0.42) / H)
                end_bg = np.asarray(dark, dtype=np.float32) * (0.42 - 0.3 * np.clip(r / 0.75, 0, 1) ** 1.5)[..., None]
            u = smooth((t - END0) / (END1 - END0))
            frame = (frame * (1 - u) + end_bg * u).astype(np.uint8) if u < 1 else end_bg.astype(np.uint8)
            fade_out = 1 - u
        else:
            fade_out = 1.0

        if fade_out > 0:
            u = (t - 0.35) / 0.55  # the logo drops in from the top
            if u > 0:
                put(frame, badge, 36 - 30, 196 - 30 - 260 * (1 - back(u, 1.3)), clamp(u * 3) * fade_out)
            for c in cards:
                if c['t0'] <= t < c['t1'] + 0.05:
                    if fade_out < 1:
                        tmp = frame.copy()
                        c['draw'](tmp, t)
                        frame = (frame * (1 - fade_out) + tmp * fade_out).astype(np.uint8)
                    else:
                        c['draw'](frame, t)
            for k, (a, b) in enumerate(cap_t):
                if a <= t < b:
                    base_sp, his = cap[k]
                    u = (t - a) / 0.16
                    s = 0.82 + 0.18 * back(u, 2.2)
                    al = clamp(u * 2.5) * clamp((b - t) / 0.06 + (0 if k + 1 == len(cap_t) or cap_t[k + 1][0] > b + 0.01 else 1))
                    x, y = (W - base_sp.w) / 2, CAP_Y - base_sp.h / 2
                    put(frame, base_sp, x, y, al, s)
                    said = [i for i, wi in enumerate(captions[k]) if words[wi][1] <= t + 0.02]
                    if said:
                        put(frame, his[said[-1]], x, y, al, s)
        if t >= END0:
            for delay, kind, sp, x, y in ends:
                u = (t - END0 - 0.3 - delay) / 0.5
                if u > 0:
                    if kind == 'pop':
                        put(frame, sp, x, y, clamp(u * 3), 0.6 + 0.4 * back(u, 2.4))
                    else:
                        put(frame, sp, x, y + 36 * (1 - out3(u)), smooth(u * 1.4))
        bar = round(W * t / DUR)  # progress line along the bottom edge
        frame[H - 8:, :bar] = RED
        if enc is None:  # preview: one PNG
            Image.fromarray(frame).save(out)
            break
        enc.stdin.write(frame.tobytes())
    dec.kill()
    if enc:
        enc.stdin.close()
        if enc.wait():
            raise SystemExit('ffmpeg failed')


if __name__ == '__main__':
    if os.environ.get('REEL_PREVIEW'):  # REEL_PREVIEW="t1,t2,..." writes single frames instead of the video
        for ts in os.environ['REEL_PREVIEW'].split(','):
            n = round(float(ts) * FPS)
            render(n, n + 1, T(f'preview-{float(ts):05.2f}.png'))
    else:
        write_srt()
        render()
        print(f'{OUT}: {DUR} s, {len(captions)} subtitles')
