"""bg.py plan.json up_dir src_dir : writes the graded 1080x1920 background frames (rgb24) to stdout"""
import json, sys, functools
import cv2, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from grade import grade
P = json.load(open(sys.argv[1])); UP, SRC = sys.argv[2], sys.argv[3]
W, H, S, FPS = 1080, 1920, 1080 / 352, P['fps']
X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)

@functools.lru_cache(maxsize=6)
def up(i): return cv2.imread(f'{UP}/{i:04d}.png')

@functools.lru_cache(maxsize=4)
def flow(i):  # flow from frame i to i+1, in source pixels
    a = cv2.imread(f'{SRC}/{i:04d}.png', 0); b = cv2.imread(f'{SRC}/{i + 1:04d}.png', 0)
    return dis.calc(a, b, None)

def ease(u, kind):
    u = min(max(u, 0.0), 1.0)
    return u if kind == 'lin' else 1 - (1 - u) ** 3 if kind == 'out' else u * u * (3 - 2 * u)

def render(sh, t):
    u = (t - sh['t0']) / max(sh['t1'] - sh['t0'], 1e-6)
    e = ease(u, sh['ease'])
    cx, cy, z = [a + (b - a) * e for a, b in zip(sh['cam0'], sh['cam1'])]
    k = z * S / 4  # upscaled frames are 4x the source
    ux = (X - W / 2) / k + cx * 4; uy = (Y - H / 2) / k + cy * 4
    src = sh['src']
    if 'still' in src:
        f = float(src['still'])
    else:
        a, b = src['lin']; f = a + (b - a) * min(max(u, 0), 1)
    i = int(f); fr = f - i
    if fr < 0.02 or i + 1 > 229:
        img = cv2.remap(up(i), ux, uy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    else:  # in-between frame from optical flow
        fl = flow(i)
        fx = cv2.remap(fl[..., 0], ux / 4, uy / 4, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) * 4
        fy = cv2.remap(fl[..., 1], ux / 4, uy / 4, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) * 4
        A = cv2.remap(up(i), ux - fr * fx, uy - fr * fy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        B = cv2.remap(up(i + 1), ux + (1 - fr) * fx, uy + (1 - fr) * fy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        img = cv2.addWeighted(A, 1 - fr, B, fr, 0)
    img = grade(img, sharpen=min(0.5 + 0.22 * (z - 1), 0.85))
    if sh.get('dark'):
        img = cv2.GaussianBlur(img, (0, 0), 16).astype(np.float32)
        vig = 0.42 - 0.16 * (((Y - H * .42) / H) ** 2 * 3 + ((X - W / 2) / W) ** 2 * 2)
        img = np.clip(img * vig[..., None] + np.array([6, 8, 10], np.float32), 0, 255).astype(np.uint8)
    return img

shots = P['shots']; n = int(round(P['duration'] * FPS))
out = sys.stdout.buffer
for fi in range(n):
    t = fi / FPS
    j = max(k for k, s in enumerate(shots) if s['t0'] <= t + 1e-9)
    img = render(shots[j], t)
    d = shots[j]['fade']
    if j and d and t < shots[j]['t0'] + d:
        w = (t - shots[j]['t0']) / d; w = w * w * (3 - 2 * w)
        img = cv2.addWeighted(render(shots[j - 1], t), 1 - w, img, w, 0)
    out.write(np.ascontiguousarray(img[:, :, ::-1]).tobytes())
    if fi % 150 == 0: print(f'bg {fi}/{n}', file=sys.stderr, flush=True)
