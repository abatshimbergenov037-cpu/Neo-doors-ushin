"""plan.py script.json words.json PHOTO_DIR timeline.json

Puts the voice clips one after another, gives every on-screen word its time, cuts the words
into subtitle lines and lays out the shots (which photo, how the camera moves, the transition
into it). Points that the overlay marks (a moulding, the handle, the hinges) are projected
through the camera on every frame, so the rings follow the picture.
"""
import json
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cam import cam_at, project  # noqa: E402

FPS = 30
LEAD = 0.6   # music before the first word
GAP = 0.12   # between clips (every clip already ends in ~0.3 s of silence)
TAIL = 3.8   # end card after the last word

sf, wf, photos, out = sys.argv[1:5]
S = json.load(open(sf))
WD = json.load(open(wf))

# ---- words on the timeline
words, clips, t = [], [], LEAD
for ci, (c, w) in enumerate(zip(S['clips'], WD)):
    clips.append({'name': c['name'], 'file': w['file'], 't0': round(t, 3), 'dur': w['duration']})
    for e in c['words']:
        text, a, b = e[:3]
        brk = text.startswith('|')
        text = text.lstrip('|')
        f0, f1 = (e[3], e[4]) if len(e) > 3 else (0, 1)
        wa, wb = w['words'][a], w['words'][b]
        s0 = wa[1] + (wa[2] - wa[1]) * f0
        s1 = wb[1] + (wb[2] - wb[1]) * f1 if len(e) > 3 else wb[2]
        words.append({'text': text, 't0': round(t + s0, 3), 't1': round(t + s1, 3), 'clip': ci, 'brk': brk})
    t += w['duration'] + GAP
voice_end = max(w['t1'] for w in words)
duration = round(voice_end + TAIL, 2)


def m(clip, text, n=0):
    """Index of the n-th word `text` in the clip named `clip`."""
    ci = [c['name'] for c in clips].index(clip)
    hits = [i for i, w in enumerate(words) if w['clip'] == ci and w['text'] == text]
    return hits[n]


def T(clip, text, n=0, end=False):
    w = words[m(clip, text, n)]
    return w['t1'] if end else w['t0']


# ---- subtitle lines: short, broken at punctuation, at long pauses and between clips
chunks, cur = [], []
for i, w in enumerate(words):
    if cur:
        prev = words[cur[-1]]
        length = sum(len(words[j]['text']) + 1 for j in cur) + len(w['text'])
        if (w['brk'] or prev['clip'] != w['clip'] or prev['text'][-1] in '.,?!…' or length > 23
                or w['t0'] - prev['t1'] > 0.45):
            chunks.append(cur)
            cur = []
    cur.append(i)
chunks.append(cur)
chunks = [{'words': c, 't0': words[c[0]]['t0'], 't1': words[c[-1]]['t1']} for c in chunks]

# ---- shots: [cx, cy, zh, yaw, pitch]; tr = transition into the shot
HERO, GREY, CREAM = '52', '53', '46'
c = {x['name']: x for x in clips}
shots = [
    # hook: three doors, a cut on every phrase
    dict(photo=CREAM, t0=0, t1=T('hook', 'premium'), cam=[[.5, .53, .80], [.5, .5, .66]], tr='fade'),
    dict(photo=GREY, t0=T('hook', 'premium'), t1=T('hook', 'esik'), cam=[[.5, .5, .78, -10], [.5, .5, .70, -4]], tr='punch'),
    dict(photo=HERO, t0=T('hook', 'esik'), t1=T('origin', 'sırtına'), cam=[[.5, .52, 1.0], [.49, .5, .80, -16]], tr='punch'),
    # origin: close-up of the mouldings, then a low angle
    dict(photo=HERO, t0=T('origin', 'sırtına'), t1=T('origin', 'esikke'), cam=[[.41, .22, .36], [.41, .34, .32]], tr='whip'),
    dict(photo=HERO, t0=T('origin', 'esikke'), t1=c['specs']['t0'], cam=[[.5, .56, .70, 0, 9], [.5, .52, .96, 0, 3]], tr='punch'),
    # specs: from the side, the surface, the lower panel
    dict(photo=HERO, t0=c['specs']['t0'], t1=T('specs', '0,8'), cam=[[.52, .5, .92, 24], [.52, .5, .84, 30]], tr='whip'),
    dict(photo=HERO, t0=T('specs', '0,8'), t1=T('specs', 'Qaptalları'), cam=[[.5, .36, .34, -4], [.5, .44, .31, 4]], tr='punch'),
    dict(photo=HERO, t0=T('specs', 'Qaptalları'), t1=c['clean']['t0'], cam=[[.47, .76, .36, -6], [.5, .76, .32, 2]], tr='punch'),
    # easy to clean: upper half, then the whole door wiped by a light sweep
    dict(photo=HERO, t0=c['clean']['t0'], t1=T('clean', 'Kir'), cam=[[.5, .38, .62, 8], [.5, .42, .56, 3]], tr='whip'),
    dict(photo=HERO, t0=T('clean', 'Kir'), t1=c['price']['t0'], cam=[[.5, .5, .82], [.5, .5, .74]], tr='punch'),
    # price: dimmed door, then each part of the set as it is named
    dict(photo=HERO, t0=c['price']['t0'], t1=T('price', 'korobka,'), cam=[[.5, .5, 1.0], [.5, .5, .88]], tr='whip',
         blur=[[c['price']['t0'], 0], [T('price', 'Bar-joǵı'), 9], [T('price', 'korobka,'), 9]]),
    dict(photo=HERO, t0=T('price', 'korobka,'), t1=T('price', 'nalichnik,'), cam=[[.33, .19, .40], [.32, .17, .36]], tr='punch'),
    dict(photo=HERO, t0=T('price', 'nalichnik,'), t1=T('price', 'magnit'), cam=[[.66, .17, .40], [.68, .15, .36]], tr='punch'),
    dict(photo=HERO, t0=T('price', 'magnit'), t1=T('price', 'hám'), cam=[[.64, .56, .36], [.65, .57, .30, -8]], tr='punch'),
    dict(photo=HERO, t0=T('price', 'hám'), t1=T('price', 'qosıp'), cam=[[.36, .50, .80], [.36, .50, .72]], tr='punch'),
    dict(photo=HERO, t0=T('price', 'qosıp'), t1=c['cta']['t0'], cam=[[.5, .5, .72], [.5, .5, 1.0]], tr='punch', ease='out'),
    # call to action: three colours side by side, then the door again under the end card
    dict(kind='tri', photos=[CREAM, HERO, GREY], t0=c['cta']['t0'], t1=T('cta', 'bizdiń'), tr='whip'),
    dict(photo=HERO, t0=T('cta', 'bizdiń'), t1=duration, cam=[[.5, .5, .95], [.5, .48, .78]], tr='punch'),
]
for s in shots:
    s['t0'], s['t1'] = round(s['t0'], 3), round(s['t1'], 3)

# ---- points the overlay marks, projected through the camera on every frame of their shot
size = {}
def psize(p):
    if p not in size:
        size[p] = Image.open(os.path.join(photos, p + '.png')).size
    return size[p]

def track(shot_i, fx, fy, a=None, b=None):
    s = shots[shot_i]
    pw, ph = psize(s['photo'])
    a = s['t0'] if a is None else a
    b = s['t1'] if b is None else b
    f0, f1 = int(a * FPS), int(b * FPS) + 1
    return {'f0': f0, 'pts': [project(cam_at(s, f / FPS), pw, ph, fx, fy) for f in range(f0, f1)]}

tracks = {
    'moulding': track(3, .384, .30),
    'frame': track(11, .303, .16),
    'casing': track(12, .70, .115),
    'handle': track(13, .655, .565),
    'hinge1': track(14, .304, .225),
    'hinge2': track(14, .304, .37),
    'hinge3': track(14, .304, .81),
}

marks = {
    'premium': T('hook', 'premium'), 'korinis': T('hook', 'kórinis'), 'esik_q': T('hook', 'esik'),
    'rossiya': T('origin', 'Rossiyanıń'), 'sirtina': T('origin', 'sırtına'), 'shtapik': T('origin', 'shtapikleri'),
    'esikke': T('origin', 'esikke'), 'premium2': T('origin', 'premium'),
    'qalin': T('specs', 'qalıńlıǵı'), 'n38': T('specs', '38'), 'mdf': T('specs', '0,8'), 'ekoshpon': T('specs', 'ekoshpon'),
    'trapeciya': T('specs', 'trapeciya'),
    'kir': T('clean', 'Kir'), 'surtip': T('clean', 'súrtip'),
    'endi': T('price', 'Endi'), 'barjogi': T('price', 'Bar-joǵı'), 'n2': T('price', '2'), 'million_end': T('price', 'million', end=True),
    'korobka': T('price', 'korobka,'), 'nalichnik': T('price', 'nalichnik,'), 'magnit': T('price', 'magnit'),
    'ruchka': T('price', 'ruchka'), 'ham': T('price', 'hám'), 'topsa': T('price', 'topsasın'), 'qosip': T('price', 'qosıp'),
    'dukan': T('cta', 'dúkanımızǵa'), 'marhabat': T('cta', 'marhabat!'), 'tomendegi': T('cta', 'tómendegi'),
    'end': round(voice_end + 0.25, 3),
}
for k in ('origin', 'specs', 'clean', 'price', 'cta'):
    marks[k] = c[k]['t0']
marks['bizdin'] = T('cta', 'bizdiń')

json.dump({'fps': FPS, 'duration': duration, 'lead': LEAD, 'clips': clips, 'words': words, 'chunks': chunks,
           'shots': shots, 'tracks': tracks, 'marks': marks}, open(out, 'w'), ensure_ascii=False)
print(f'{out}: {duration} s, {len(words)} words, {len(chunks)} lines, {len(shots)} shots')
