# Naǵıslı panellerden taza aǵash betin alıw: panels/g/<id>.jpg (nagis.js jańa naǵıstı usınnan jıynaydı).
# Talshıqları tuwrı baratuǵın eń taza jer tabıladı, tik etip burıladı hám ayna usılında bir listke (610×1500) jayıladı.
import cv2, numpy as np, os, sys
D = sys.argv[1]; os.makedirs(f'{D}/g', exist_ok=True); PX = 500; W, H = 180, 270
for k in sys.argv[2:] or 'b-340 b-342 b-343 b-263 b-264 b-4 b-258 b-259'.split():
    im = cv2.imread(f'{D}/{k}.jpg'); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32); g -= cv2.GaussianBlur(g, (0, 0), 25); best = None
    def cut(src, cx, cy, a, w=W, h=H):
        M = cv2.getRotationMatrix2D((cx, cy), a, 1); M[:, 2] += (w / 2 - cx, h / 2 - cy)
        return cv2.warpAffine(src, M, (w, h), flags=cv2.INTER_CUBIC)
    for a in range(-70, 71, 5):
        t = np.radians(a); hx = (abs(np.cos(t)) * W + abs(np.sin(t)) * H) / 2 + 3; hy = (abs(np.sin(t)) * W + abs(np.cos(t)) * H) / 2 + 3
        for cx in np.arange(hx, 610 - hx + 1, 12):
            for cy in np.arange(hy, 1500 - hy, 25):
                p = cut(g, cx, cy, a)[::2, ::2]; e = np.abs(np.diff(p, axis=0)); s = e.mean() / (p.mean(0).std() + .5) + .25 * np.percentile(np.abs(p), 99.5) / (p.std() + 1)
                if best is None or s < best[0]: best = (s, cx, cy, a)
    s, cx, cy, a = best
    for d in np.arange(-5, 5.1, 1):   # múyeshin anıqlaw
        p = cut(g, cx, cy, a + d); v = np.abs(np.diff(p, axis=0)).mean() / (p.mean(0).std() + .5)
        if d == -5 or v < bv: bv, ba = v, a + d
    p = cut(im, cx, cy, ba)[30:-30, 14:-14].astype(np.float32); low = cv2.GaussianBlur(p, (0, 0), 60); p = np.clip(p - low + im.reshape(-1, 3).mean(0), 0, 255)
    p = cv2.resize(p.astype(np.uint8), (p.shape[1], int(p.shape[0] * 2.2)), interpolation=cv2.INTER_CUBIC)
    r = np.concatenate([p, p[:, ::-1]], 1); r = np.concatenate([r, r[::-1]], 0); r = np.tile(r, (2, 2, 1))[:1500, :610]
    cv2.imwrite(f'{D}/g/{k}.jpg', r, [cv2.IMWRITE_JPEG_QUALITY, 86]); print(k, [round(float(x), 2) for x in best], ba, os.path.getsize(f'{D}/g/{k}.jpg'))
