"""musicplan.py timeline.json music_plan.json : bars and whooshes for ../music.py, fitted to the video"""
import json, sys
T = json.load(open(sys.argv[1]))
end = [s for s in T['scenes'] if s['name'] == 'end'][0]['t0']
bars = []
for b in range(int(T['duration'] // 2) + 1):
    bars.append('intro' if b == 0 else 'final' if b * 2 >= end + 2.5 else 'door')
    if bars[-1] == 'final':
        break
json.dump({'bars': bars, 'whoosh': [round(s['t0'] + .05, 2) for s in T['scenes'][1:]], 'duration': T['duration']},
          open(sys.argv[2], 'w'))
