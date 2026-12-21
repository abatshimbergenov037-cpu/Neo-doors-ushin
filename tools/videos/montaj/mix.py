"""mix.py timeline.json CLIP_DIR music.wav out.wav [music_plan.json]

Voice: every clip (phone voice message) cleaned up — low cut, light denoise, a little presence,
gentle compression — and put at its place on the timeline, -15.5 LUFS.
Music (../music.py) sits low under the voice and comes up where nobody speaks; whole mix -14 LUFS.
With music_plan.json as the last argument it only writes that plan (bars and whooshes) for music.py.
Needs numpy, scipy, pyloudnorm, ffmpeg.
"""
import json
import subprocess
import sys
import wave

import numpy as np
import pyloudnorm

SR = 48000
T = json.load(open(sys.argv[1]))

if len(sys.argv) == 3:  # music plan: 120 BPM bars of 2 s
    E, P = T['marks']['end'], T['marks']['price']
    bars = []
    for b in range(int(T['duration'] // 2) + 2):
        kind = 'intro' if b == 0 else 'final' if b * 2 >= E - .6 else 'section' if b * 2 <= P + 1.2 < b * 2 + 2 else 'door'
        bars.append(kind)
        if kind == 'final':
            break
    whoosh = [round(s['t0'], 2) for s in T['shots'] if s['tr'] == 'whip']
    json.dump({'bars': bars, 'whoosh': whoosh, 'duration': T['duration']}, open(sys.argv[2], 'w'))
    print(sys.argv[2], ' '.join(bars))
    sys.exit()

clip_dir, music_f, out = sys.argv[2:5]
VOICE_FX = ('highpass=f=80,afftdn=nr=8:nf=-38,equalizer=f=250:t=q:w=1.2:g=-2,'
            'equalizer=f=3800:t=q:w=1.4:g=2.5,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=1.5')


def load(f, ch, fx=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', f] + (['-af', fx] if fx else []) + ['-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).T.copy()


N = int(T['duration'] * SR)
voice = np.zeros(N, np.float32)
for c in T['clips']:
    v = load(f"{clip_dir}/{c['file']}", 1, VOICE_FX)[0]
    k = int(.012 * SR)
    v[:k] *= np.linspace(0, 1, k)
    v[-k:] *= np.linspace(1, 0, k)
    o = int(c['t0'] * SR)
    voice[o:o + len(v)] += v[:N - o]
meter = pyloudnorm.Meter(SR)
voice *= 10 ** ((-15.5 - meter.integrated_loudness(voice)) / 20)

music = load(music_f, 2)[:, :N]
music = np.pad(music, ((0, 0), (0, N - music.shape[1])))
speak = np.zeros(N, bool)
for w in T['words']:
    speak[max(0, int((w['t0'] - .25) * SR)):int((w['t1'] + .35) * SR)] = True
g_db = np.where(speak, -18.5, -11.0)
k = int(.15 * SR)
g_db = np.convolve(g_db, np.ones(k) / k, mode='same')
music *= 10 ** (g_db / 20)
mix = music + voice[None, :]
mix *= 10 ** ((-14.0 - meter.integrated_loudness(mix.T)) / 20)
lim = 10 ** (-1.2 / 20)
a = np.abs(mix)
mix = np.where(a > lim * .8, np.sign(mix) * (lim * .8 + lim * .2 * np.tanh((a - lim * .8) / (lim * .2))), mix)
fade = int(.8 * SR)
mix[:, -fade:] *= np.linspace(1, 0, fade) ** 2
with wave.open(out, 'wb') as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes((np.clip(mix, -1, 1).T * 32767).astype('<i2').tobytes())
print(out, f'{meter.integrated_loudness(mix.T):.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS')
