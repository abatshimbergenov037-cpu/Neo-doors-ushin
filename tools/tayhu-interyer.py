"""TAYHU katalogı ushın súwretler: paneldiń tolıq listinen (1,22 × 3 m, 610×1500) tekstura hám interyer jasaydı.

  python3 tools/tayhu-interyer.py b-5 divan      # tayhu-3d/panels/b-5.jpg → tayhu/tex/b-5.jpg, tayhu/interyer/b-5.jpg
  python3 tools/tayhu-interyer.py b-2 tv --list /jol/b-2.jpg

Bólmeler: divan (B-584 súwreti), jatin (B-281), tv (B-277) — usı súwretlerdiń bir reńli diywalına
panel jabıstırıladı, bólmeniń jarıǵı hám sayası saqlanadı. Kerek: Pillow, numpy, scipy.
"""
import argparse, os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, median_filter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAY = os.path.join(ROOT, 'tayhu')
SHEET, TALL = 1.22, 2.8  # list eni, diywal biyikligi (metr)
# quad: diywaldıń múyeshleri (joq. shep, joq. oń, tóm. oń, tóm. shep), w — diywal eni (metr)
ROOMS = {
    'divan': dict(img='b-584', quad=[(214, 74), (1600, 74), (1600, 712), (214, 712)], w=6.1),
    'jatin': dict(img='b-281', quad=[(199, 62), (1400, 62), (1400, 703), (199, 703)], w=5.27),
    'tv': dict(img='b-277', quad=[(294, 170), (1514, 3), (1514, 818), (294, 708)], w=5.4),
}


def step(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def poly(size, pts):
    m = Image.new('L', (size[0] * 2, size[1] * 2))
    ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in pts], fill=255)
    return np.asarray(m.resize(size, Image.LANCZOS), float) / 255


def persp(quad, w, h):
    """PIL coefficients: picture point → wall point"""
    A, b = [], []
    for (x, y), (u, v) in zip(quad, [(0, 0), (w, 0), (w, h), (0, h)]):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        b += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(b, float))


def room(name):
    r = ROOMS[name]
    im = Image.open(os.path.join(TAY, 'interyer', r['img'] + '.jpg')).convert('RGB')
    a = np.asarray(im, float)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    H, W = R.shape
    yy, xx = np.mgrid[:H, :W]
    alpha = poly(im.size, r['quad'])
    if name == 'divan':
        # only the plant and the sofa stand in front of this wall
        lum = a.mean(2)
        plant = (xx < 404) & (yy > 262) & (yy < 712)
        leaf = np.maximum(step(105 - lum, 0, 18), np.maximum(step(G - (R + B) / 2, 7, 13), step(R - B, 14, 24)))
        key = np.where(plant, 1 - leaf, 1.)
        key = key * (1 - poly(im.size, [
            (290, 740), (290, 618), (296, 611), (366, 590), (375, 587), (361, 553), (411, 552), (413, 537), (420, 535), (478, 534),
            (600, 534), (660, 532), (667, 535), (672, 533), (750, 532), (915, 532), (921, 538), (923, 577), (938, 577), (958, 576),
            (975, 587), (990, 599), (997, 612), (1000, 640), (1012, 700), (1016, 740)]))
        key = np.where((xx > 1443) & (yy < 151), 0, key)     # ceiling step on the right
    else:
        sat = (R - B) / np.maximum(R, 1)
        key = step(sat, .36, .52)
        if name == 'jatin':
            key = np.where((yy < 100) & (yy > 62) & (xx > 204) & (xx < 1390), 1, key)
            cut = [[(334, 584), (524, 584), (524, 712), (334, 712)], [(1078, 584), (1266, 584), (1266, 712), (1078, 712)],
                   [(556, 470), (1044, 470), (1044, 712), (556, 712)],
                   [(434, 403), (452, 403), (452, 427), (469, 428), (469, 455), (418, 455), (418, 428), (434, 427)],
                   [(1147, 403), (1166, 403), (1166, 427), (1181, 428), (1181, 455), (1132, 455), (1132, 428), (1147, 427)]]
        else:
            key = np.where((xx > 400) & (xx < 620) & (yy > 200) & (yy < 590), 1, key)
            cut = [[(614, 333), (999, 314), (999, 568), (614, 554)], [(396, 611), (1222, 647), (1222, 786), (396, 712)]]
        for b in cut:
            key = key * (1 - poly(im.size, b))
        lum = R * .5 + G
        # the orange wall tints what stands around it
        g = a.mean(2)
        neutral = np.stack([g * 1.03, g, g * .94], -1)
        m = step(g, 90, 140) * (1 - step(sat, .26, .40)) * .8 * (yy < 700)
        if name == 'jatin':
            m = np.where((xx > 1392) & (yy < 696), .8, m)
        a = a * (1 - m[..., None]) + neutral * m[..., None]
    alpha = alpha * key
    if name == 'jatin':  # lamp cables
        for x in (443, 1156):
            alpha[66:404, x - 1:x + 2] = 0
            a[66:404, x - 1:x + 2] = (74, 54, 42)
    # the wall's own light and shade, without its seams and texture
    solid = (alpha > .97).astype(float)
    ref = np.median(lum[solid > 0])
    filled = np.where(solid > 0, lum, ref)
    filled = np.where(solid > 0, median_filter(filled, size=(1, 31)), 0)
    s = 7
    shade = gaussian_filter(filled, s) / np.maximum(gaussian_filter(solid, s), 1e-3)
    shade = np.where(gaussian_filter(solid, s) > .02, shade, ref) / ref
    return r, a, alpha, np.clip(shade, .25, 1.75)


def sheet_tex(sheet):
    """800×800 swatch; its middle 492 px are one sheet, which is how the drawn rooms cut it"""
    s = sheet.resize((492, 1210), Image.LANCZOS)
    f = s.transpose(Image.FLIP_LEFT_RIGHT)
    t = Image.new('RGB', (1476, 1210))
    t.paste(f, (0, 0)); t.paste(s, (492, 0)); t.paste(f, (984, 0))
    return t.crop((338, 150, 1138, 950))


def interior(sheet, name):
    r, a, alpha, shade = room(name)
    k = 400  # wall pixels per metre
    w, h = int(r['w'] * k), int(TALL * k)
    sw = int(SHEET * k)
    s = sheet.resize((sw, 3 * k), Image.LANCZOS).crop((0, 0, sw, h))
    wall = Image.new('RGB', (w, h))
    n = -(-w // sw)
    x0 = (w - n * sw) // 2
    d = ImageDraw.Draw(wall)
    for i in range(n):
        wall.paste(s, (x0 + i * sw, 0))
    for i in range(1, n):
        x = x0 + i * sw
        d.line([(x, 0), (x, h)], fill=tuple(int(v * .45) for v in np.asarray(s).mean((0, 1))), width=3)
    H, W = shade.shape
    big = wall.transform((W * 2, H * 2), Image.PERSPECTIVE,
                         persp([(x * 2, y * 2) for x, y in r['quad']], w, h), Image.BICUBIC)
    t = np.asarray(big.resize((W, H), Image.LANCZOS), float)
    warm = np.clip(shade - 1, 0, .6)[..., None] * np.array([.10, 0, -.22])
    lit = t * (shade[..., None] ** .85 + warm)
    lit = np.where(lit > 215, 215 + 40 * (1 - np.exp(-(lit - 215) / 40)), lit)  # soft highlights
    out = lit * alpha[..., None] + a * (1 - alpha[..., None])
    return Image.fromarray(np.clip(out, 0, 255).astype('uint8'))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('id'); p.add_argument('room', choices=list(ROOMS))
    p.add_argument('--list', help='paneldiń tolıq list súwreti (default: tayhu-3d/panels/<id>.jpg)')
    a = p.parse_args()
    sheet = Image.open(a.list or os.path.join(ROOT, 'tayhu-3d', 'panels', a.id + '.jpg')).convert('RGB')
    sheet_tex(sheet).save(os.path.join(TAY, 'tex', a.id + '.jpg'), quality=84)
    interior(sheet, a.room).save(os.path.join(TAY, 'interyer', a.id + '.jpg'), quality=86, optimize=True)


if __name__ == '__main__':
    main()
