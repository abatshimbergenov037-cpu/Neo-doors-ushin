"""Camera over one photo: cam = [cx, cy, zh, yaw, pitch].

(cx, cy)  centre of the view, fractions of the photo
zh        height of the view, fraction of the photo height (the frame is 9:16)
yaw/pitch degrees: the photo plane turns around the view's centre, as if the camera walked
          around the door (a flat door seen from the side is exactly such a perspective view)
If the turned view would need pixels the photo lacks, the view is enlarged until it fits.
"""
import math
import numpy as np

W, H = 1080, 1920
FOCAL = 2300.0  # px; unturned view: photo plane exactly fills the frame


def _rot(yaw, pitch):
    a, b = math.radians(yaw), math.radians(pitch)
    ry = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    rx = np.array([[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]])
    return ry @ rx


def homography(cam, pw, ph):
    """3x3 matrix taking photo pixels (pw x ph) to frame pixels."""
    cx, cy, zh, yaw, pitch = (list(cam) + [0, 0])[:5]
    wh = min(zh * ph, ph)
    ww = wh * W / H
    if ww > pw:
        ww, wh = pw, pw * H / W
    cxp = min(max(cx * pw, ww / 2), pw - ww / 2)
    cyp = min(max(cy * ph, wh / 2), ph - wh / 2)
    # photo px -> plane coords (frame px, origin at the view centre)
    A = np.array([[W / ww, 0, -cxp * W / ww], [0, H / wh, -cyp * H / wh], [0, 0, 1]])
    R = _rot(yaw, pitch)
    K = np.array([[FOCAL, 0, W / 2], [0, FOCAL, H / 2], [0, 0, 1]])
    P = K @ np.column_stack([R[:, 0], R[:, 1], [0, 0, FOCAL]])
    Hm = P @ A
    if not yaw and not pitch:
        return Hm
    # enlarge around the frame centre until every frame pixel comes from inside the photo
    edge = [(x, y) for x in (0, W / 2, W) for y in (0, H / 2, H) if (x, y) != (W / 2, H / 2)]
    def fits(s):
        T = np.array([[s, 0, W / 2 * (1 - s)], [0, s, H / 2 * (1 - s)], [0, 0, 1]])
        inv = np.linalg.inv(T @ Hm)
        for x, y in edge:
            p = inv @ [x, y, 1]
            u, v = p[0] / p[2], p[1] / p[2]
            if not (0 <= u <= pw and 0 <= v <= ph):
                return False
        return True
    lo, hi = 1.0, 3.0
    if not fits(lo):
        for _ in range(18):
            mid = (lo + hi) / 2
            lo, hi = (lo, mid) if fits(mid) else (mid, hi)
        lo = hi
    T = np.array([[lo, 0, W / 2 * (1 - lo)], [0, lo, H / 2 * (1 - lo)], [0, 0, 1]])
    return T @ Hm


def project(cam, pw, ph, fx, fy):
    """Frame position of the photo point (fx, fy) (fractions)."""
    p = homography(cam, pw, ph) @ [fx * pw, fy * ph, 1]
    return [round(p[0] / p[2], 1), round(p[1] / p[2], 1)]


def ease(u, kind='io'):
    u = min(max(u, 0.0), 1.0)
    if kind == 'lin':
        return u
    if kind == 'out':
        return 1 - (1 - u) ** 3
    if kind == 'in':
        return u ** 3
    return 0.5 - 0.5 * math.cos(math.pi * u)


def cam_at(shot, t):
    """Camera of a shot at time t (held before its start and after its end)."""
    a, b = shot['cam']
    u = ease((t - shot['t0']) / max(shot['t1'] - shot['t0'], 1e-6), shot.get('ease', 'io'))
    return [x + (y - x) * u for x, y in zip(a, b)]
