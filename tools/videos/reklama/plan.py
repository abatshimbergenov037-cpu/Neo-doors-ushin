"""plan.py timeline.json plan.json : camera shots (source frames + camera move) for every part of the video"""
import json, sys
T = json.load(open(sys.argv[1]))
SW, SH, S = 352, 640, 1080 / 352
sc = {s['name']: (s['t0'], s['t1']) for s in T['scenes']}

def word(text, after=0.0):
    for w in T['words']:
        if w['text'] == text and w['t0'] >= after:
            return w
    raise SystemExit('no word ' + text)

def cam(cx, cy, z):  # keep the view inside the frame
    hw, hh = SW / 2 / z, 960 / S / z
    return [round(min(max(cx, hw), SW - hw), 2), round(min(max(cy, hh), SH - hh), 2), z]

def shot(t0, t1, src, c0, c1, ease='io', fade=0.3, **kw):
    return dict(t0=round(t0, 3), t1=round(t1, 3), src=src, cam0=cam(*c0), cam1=cam(*c1), ease=ease, fade=fade, **kw)

D = 229  # door frame used for the still shots
shots = []
a, b = sc['intro']
shots.append(shot(a, b, {'lin': [1, 110]}, (176, 320, 1.04), (196, 330, 1.12), fade=0))
a, b = sc['sizes']
shots.append(shot(a, b, {'still': D}, (180, 400, 1.2), (180, 322, 1.02), name='sizes'))
a, b = sc['parts']
k1 = word('коробка,', a)['t0'] - 0.15
k2 = word('қымбат', a)['t0'] - 0.15
k3 = word('топсаларын', a)['t0'] - 0.3
k4 = word('қосып', k3)['t0'] - 0.05
shots += [shot(a, k1, {'still': D}, (190, 330, 1.04), (184, 310, 1.15)),
          shot(k1, k2, {'still': D}, (160, 150, 1.95), (240, 150, 2.05), fade=0),
          shot(k2, k3, {'still': D}, (142, 372, 2.25), (140, 370, 2.6), fade=0),
          shot(k3, k4, {'still': 1}, (200, 225, 2.1), (206, 220, 2.3), fade=0),  # both hinges of the open door
          shot(k4, b, {'still': D}, (182, 320, 1.4), (180, 320, 1.02), ease='out', fade=0)]
a, b = sc['beauty']
shots.append(shot(a, b, {'lin': [110, 160]}, (190, 330, 1.08), (176, 322, 1.04)))
a, b = sc['delivery']
shots.append(shot(a, b, {'lin': [160, 229]}, (176, 330, 1.05), (180, 330, 1.18)))
a, b = sc['end']
shots.append(shot(a, b, {'still': D}, (180, 320, 1.15), (180, 320, 1.3), ease='lin', fade=0.4, dark=True))
json.dump({'duration': T['duration'], 'fps': T['fps'], 'shots': shots}, open(sys.argv[2], 'w'), indent=1)
print(len(shots), 'shots')
