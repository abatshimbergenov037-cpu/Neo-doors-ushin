"""Original background music for the door videos (no samples, no third-party audio).

    python3 music.py OUT.wav               10 s track for one door's video
    python3 music.py OUT.wav PLAN.json     longer track, e.g. for the whole-catalog video

120 BPM, one bar = 2 s. A plan is {"bars": [...], "whoosh": [seconds...], "duration": seconds}
where every bar is one of
    intro    pad and arpeggio only
    door     full groove: four-on-the-floor, claps on 2 and 4, off-beat hats, sub bass
    section  a breath: one kick and a cymbal on the downbeat, a long bass note
    final    the closing Cmaj7, left to ring until the end
Chords cycle Am7-Fmaj7-Cadd9-G6 (A) and Fmaj7-G6-Em7-Am7 (B) as A A B A.
Warm detuned-saw pad (ducked by the kick), electric-piano arpeggio with echo, room reverb,
whooshes into the slide transitions. Mastered to -14 LUFS with peaks under -1 dBFS.
Needs numpy, scipy and pyloudnorm.
"""
import json
import sys
import wave

import numpy as np
import pyloudnorm
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
BAR = 2.0
BEAT = 0.5

SHORT = {"bars": ["intro", "door", "door", "door", "final"], "whoosh": [3.55, 7.05], "duration": 10.0}

CH = {  # pad notes, bass root, arpeggio notes
    'Am7': ([57, 60, 64, 67], 33, [69, 72, 76, 79]),
    'Fmaj7': ([53, 57, 60, 64], 29, [65, 69, 72, 76]),
    'Cadd9': ([55, 60, 62, 64], 36, [67, 72, 74, 76]),
    'G6': ([55, 59, 62, 64], 31, [67, 71, 74, 79]),
    'Em7': ([52, 55, 59, 62], 28, [64, 67, 71, 74]),
    'Cmaj7': ([52, 55, 59, 60, 64], 36, [72, 76, 79, 83]),
}
PROG_A = ['Am7', 'Fmaj7', 'Cadd9', 'G6']
PROG_B = ['Fmaj7', 'G6', 'Em7', 'Am7']
ARP = [[0, 1, 2, 3, 2, 1, 2, 3], [0, 2, 1, 3, 0, 2, 3, 1]]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def sos(kind, f, o=4):
    return butter(o, f, kind, fs=SR, output='sos')


def filt(x, kind, f, o=2):
    return sosfilt(sos(kind, f, o), x)


def tv_filter(x, kind, freqs, block=1024, o=4):
    """Time-varying filter: new coefficients every block, the filter state carried across blocks."""
    y = np.empty_like(x)
    zi = None
    for k, i in enumerate(range(0, len(x), block)):
        s = sos(kind, freqs[min(k, len(freqs) - 1)], o)
        if zi is None:
            zi = np.zeros((s.shape[0], 2))
        y[i:i + block], zi = sosfilt(s, x[i:i + block], zi=zi)
    return y


def render(plan):
    rng = np.random.default_rng(7)
    dur = float(plan['duration'])
    N = int(SR * dur)
    bars = plan['bars']
    L, R = np.zeros(N), np.zeros(N)

    def add(buf, start, sig, gain=1.0):
        i = int(round(start * SR))
        if i >= N or i < 0:
            return
        sig = sig[:N - i]
        buf[i:i + len(sig)] += gain * sig

    saw_cache = {}

    def saw(m, n, detune):
        key = (m, n, detune)
        if key not in saw_cache:
            t = np.arange(n) / SR
            f = hz(m) * 2 ** (detune / 1200)
            out = np.zeros(n)
            k = 1
            while k * f < 9000:
                out += np.sin(2 * np.pi * k * f * t + rng.uniform(0, 6.28)) / k
                k += 1
            saw_cache[key] = out * 0.5
        return saw_cache[key]

    def env(n, a, r):
        e = np.ones(n)
        na, nr = int(a * SR), int(r * SR)
        e[:na] = np.linspace(0, 1, na)
        if nr:
            e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
        return e

    # chord of every bar
    chords, j = [], 0
    for kind in bars:
        if kind == 'final':
            chords.append('Cmaj7')
            continue
        block = (j // 4) % 4  # A A B A
        chords.append((PROG_B if block == 2 else PROG_A)[j % 4])
        j += 1

    # ---- pad ----
    padL, padR = np.zeros(N), np.zeros(N)
    for b, (kind, c) in enumerate(zip(bars, chords)):
        st = b * BAR
        final = kind == 'final'
        n = int(((dur - st) if final else BAR + 0.25) * SR)
        e = env(n, 0.35 if b == 0 else 0.08, 1.6 if final else 0.35)
        for m in CH[c][0]:
            add(padL, st, saw(m, n, -7) * e, 0.10)
            add(padR, st, saw(m, n, +7) * e, 0.10)
    blk = 1024
    cuts = []
    for i in range(0, N, blk):
        t = i / SR
        b = min(int(t // BAR), len(bars) - 1)
        kind = bars[b]
        if kind == 'intro':
            n_intro = sum(1 for k in bars if k == 'intro')
            cuts.append(700 + 900 * min(1, t / (n_intro * BAR)))
        elif kind == 'section':
            cuts.append(1400)
        elif kind == 'final':
            cuts.append(1200)
        else:
            cuts.append(1900 + 300 * np.sin(2 * np.pi * t / 32))
    padL = tv_filter(padL, 'low', cuts, blk)
    padR = tv_filter(padR, 'low', cuts, blk)

    # ---- drums ----
    kicks, claps, hats, crashes = [], [], [], []
    for b, kind in enumerate(bars):
        st = b * BAR
        if kind == 'door':
            kicks += [st + k * BEAT for k in range(4)]
            claps += [st + BEAT, st + 3 * BEAT]
        if kind in ('section', 'final'):
            kicks.append(st)
            crashes.append(st)
        if kind in ('intro', 'door'):
            hats += [(st + k * BEAT + BEAT / 2, 0.05 if kind == 'intro' else (0.09 if k % 2 else 0.072)) for k in range(4)]
    duck = np.ones(N)
    for k in kicks:
        i, n = int(k * SR), int(0.32 * SR)
        seg = duck[i:i + n]
        seg[:] = np.minimum(seg, 0.45 + 0.55 * np.linspace(0, 1, n)[:len(seg)] ** 0.7)
    padL *= duck
    padR *= duck
    L += padL
    R += padR

    dr, clap_bus = np.zeros(N), np.zeros(N)
    for k in kicks:
        n = int(0.45 * SR)
        t = np.arange(n) / SR
        ph = 2 * np.pi * np.cumsum(48 + 110 * np.exp(-t / 0.035)) / SR
        kick = np.sin(ph) * np.exp(-t / 0.16) + 0.25 * rng.standard_normal(n) * np.exp(-t / 0.004)
        add(dr, k, np.tanh(1.6 * kick), 0.55)
    for c in claps:
        n = int(0.25 * SR)
        t = np.arange(n) / SR
        burst = sum(np.where(t >= d, np.exp(-(t - d) / (0.012 if d < 0.02 else 0.09)), 0) for d in (0, 0.009, 0.018))
        add(clap_bus, c, filt(rng.standard_normal(n), 'band', [900, 3200]) * burst, 0.22)
    for h, g in hats:
        n = int(0.06 * SR)
        t = np.arange(n) / SR
        add(dr, h, filt(rng.standard_normal(n), 'high', 7500, 4) * np.exp(-t / 0.018), g)
    for c in crashes:
        n = int(1.8 * SR)
        t = np.arange(n) / SR
        add(dr, c, filt(rng.standard_normal(n), 'high', 5000) * np.exp(-t / 0.5), 0.07)
    L += dr + clap_bus
    R += dr + clap_bus

    # ---- sub bass ----
    bass = np.zeros(N)
    for b, (kind, c) in enumerate(zip(bars, chords)):
        if kind == 'intro':
            continue
        f = hz(CH[c][1] + 12)
        long_note = kind in ('section', 'final')
        for h in ([0] if long_note else [0, 0.75, 1.0, 1.5]):
            n = int((1.8 if long_note else 0.42) * SR)
            t = np.arange(n) / SR
            tone = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)
            e = np.minimum(1, t / 0.006) * np.exp(-t / (0.9 if long_note else 0.35))
            add(bass, b * BAR + h, np.tanh(1.3 * tone) * e, 0.30)
    bass *= np.minimum(1, duck + 0.25)
    L += bass
    R += bass

    # ---- electric-piano arpeggio with ping-pong echo ----
    arp = np.zeros(N)
    for b, (kind, c) in enumerate(zip(bars, chords)):
        notes = CH[c][2]
        pat = ARP[(b // 8) % 2]
        steps = 1 if kind == 'final' else 8
        for s in range(steps):
            m = notes[0] if kind == 'final' else notes[pat[s]]
            n = int((2.0 if kind == 'final' else 0.6) * SR)
            t = np.arange(n) / SR
            f = hz(m)
            mod = 1.1 * np.exp(-t / 0.08) * np.sin(2 * np.pi * 2 * f * t)
            tone = np.sin(2 * np.pi * f * t + mod) * np.exp(-t / (0.8 if kind == 'final' else 0.22))
            vel = (0.13 if s % 2 == 0 else 0.10) * (0.7 if kind in ('intro', 'section') else 1.0)
            add(arp, b * BAR + s * 0.25, tone * np.minimum(1, t / 0.003), vel)
    d = int(0.375 * SR)
    echoL, echoR = np.zeros(N), np.zeros(N)
    echoL[d:] += arp[:-d] * 0.35
    echoR[2 * d:] += arp[:-2 * d] * 0.22
    L += arp + filt(echoL, 'low', 3500)
    R += arp + filt(echoR, 'low', 3500)

    # ---- whooshes into the slide transitions ----
    for peak in plan.get('whoosh', []):
        n = int(0.9 * SR)
        t = np.arange(n) / SR
        e = np.where(t < 0.6, (t / 0.6) ** 2.5, np.exp(-(t - 0.6) / 0.09))
        nb = 1024
        lo = [400 + 5000 * (i / n) for i in range(0, n, nb)]
        nz = rng.standard_normal(n)
        sweep = np.empty(n)
        zi = None
        for k, i in enumerate(range(0, n, nb)):
            s = sos('band', [lo[k], lo[k] + 500 + 2000 * (i / n)], 2)
            if zi is None:
                zi = np.zeros((s.shape[0], 2))
            sweep[i:i + nb], zi = sosfilt(s, nz[i:i + nb], zi=zi)
        add(L, peak - 0.6, sweep * e, 0.16)
        add(R, peak - 0.6, sweep * e, 0.12)

    # ---- room reverb (stereo decaying-noise impulse) ----
    ir_n = int(1.6 * SR)
    ti = np.arange(ir_n) / SR
    irL = filt(rng.standard_normal(ir_n), 'low', 5000, 4) * np.exp(-ti / 0.38)
    irR = filt(rng.standard_normal(ir_n), 'low', 5000, 4) * np.exp(-ti / 0.38)
    send = padL * 0.5 + arp + clap_bus
    L += fftconvolve(send, irL)[:N] * 0.035
    R += fftconvolve(send, irR)[:N] * 0.035

    # ---- master: soft clip, fades, -14 LUFS, peaks under -1 dBFS ----
    mix = np.stack([filt(L, 'high', 28), filt(R, 'high', 28)])
    mix = np.tanh(mix * 1.15) / np.tanh(1.15)
    mix *= np.minimum(1, np.arange(N) / (0.02 * SR))
    k = int((dur - 0.8) * SR)
    mix[:, k:] *= np.linspace(1, 0, N - k) ** 2
    loud = pyloudnorm.Meter(SR).integrated_loudness(mix.T)
    mix *= 10 ** ((-14.0 - loud) / 20)
    peak = np.max(np.abs(mix))
    if peak > 10 ** (-1 / 20):
        mix *= 10 ** (-1 / 20) / peak
    return mix


if __name__ == '__main__':
    out = sys.argv[1]
    plan = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else SHORT
    mix = render(plan)
    pcm = (mix.T * 32767).astype('<i2')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f'{out}: {plan["duration"]} s, {len(plan["bars"])} bars')
