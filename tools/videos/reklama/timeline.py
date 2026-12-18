"""timeline.py script.json bounds.json|--fake timeline.json : word, chunk and scene times of the video"""
import json, re, sys
LEAD, TAIL, FPS = 0.6, 2.4, 30
s = json.load(open(sys.argv[1]))
norm = lambda x: re.sub(r'[^0-9a-zа-яёәғқңөүұһіў]', '', x.lower())
if sys.argv[2] == '--fake':  # rough timings, only to try the pipeline
    bounds, t = [], 0.0
    for c in s['chunks']:
        for _, tt in c['words']:
            for w in tt.split():
                d = 0.07 * len(norm(w)) + 0.08
                bounds.append({'t0': t, 't1': t + d, 'text': w}); t += d + (0.35 if w[-1] in ',.;!' else 0.04)
else:
    bounds = json.load(open(sys.argv[2]))
words, chunks, k = [], [], 0
for ci, c in enumerate(s['chunks']):
    idx = []
    for disp, tt in c['words']:
        want, got, t0 = norm(tt), '', None
        while got != want:
            if k >= len(bounds) or not want.startswith(got + norm(bounds[k]['text'])):
                raise SystemExit(f'cannot align {disp!r} ({tt!r}) at {bounds[k]["text"] if k < len(bounds) else "END"!r}, got {got!r}')
            got += norm(bounds[k]['text']); t0 = bounds[k]['t0'] if t0 is None else t0; t1 = bounds[k]['t1']; k += 1
        idx.append(len(words))
        words.append({'text': disp, 't0': round(t0 + LEAD, 3), 't1': round(t1 + LEAD, 3), 'chunk': ci})
    chunks.append({'scene': c['scene'], 'words': idx, 't0': words[idx[0]]['t0'], 't1': words[idx[-1]]['t1']})
if k != len(bounds):
    raise SystemExit(f'{len(bounds) - k} voice words left over')
dur = round(words[-1]['t1'] + TAIL, 2)
scenes = []
for c in chunks:
    if not scenes or scenes[-1]['name'] != c['scene']:
        scenes.append({'name': c['scene'], 't0': 0.0 if not scenes else round(c['t0'] - 0.22, 3)})
for a, b in zip(scenes, scenes[1:] + [{'t0': dur}]):
    a['t1'] = b['t0']
json.dump({'fps': FPS, 'duration': dur, 'lead': LEAD, 'words': words, 'chunks': chunks, 'scenes': scenes},
          open(sys.argv[3], 'w'), ensure_ascii=False, indent=1)
print(f'{dur}s', [(x['name'], round(x['t1'] - x['t0'], 2)) for x in scenes])
