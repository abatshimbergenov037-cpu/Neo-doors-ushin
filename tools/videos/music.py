"""Original 10-second background track for the door videos (no samples, no third-party audio).

    python3 music.py OUT.wav

120 BPM, Am7 - Fmaj7 - Cadd9 - G6 -> Cmaj7. Warm pad, electric-piano arpeggio with echo,
sub bass, soft four-on-the-floor from bar 2, whooshes on the two slide transitions
(3.5 s and 7.0 s), a final chord at 8.0 s that rings out to 10 s.
Needs numpy and scipy.
"""
import sys
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
DUR = 10.0
N = int(SR * DUR)
BEAT = 0.5
rng = np.random.default_rng(7)
L = np.zeros(N)
R = np.zeros(N)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f, o=4):
    return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)


def add(buf, start, sig, gain=1.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[:N - i]
    buf[i:i + len(sig)] += gain * sig


def saw(f, n, detune=0.0):
    t = np.arange(n) / SR
    f = f * 2 ** (detune / 1200)
    out = np.zeros(n)
    k = 1
    while k * f < 9000:
        out += np.sin(2 * np.pi * k * f * t + rng.uniform(0, 6.28)) / k
        k += 1
    return out * 0.5


def env(n, a, r, hold=None):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


CHORDS = [  # (start, length, pad notes, bass root, arpeggio notes)
    (0.0, 2.0, [57, 60, 64, 67], 33, [69, 72, 76, 79]),   # Am7
    (2.0, 2.0, [53, 57, 60, 64], 29, [65, 69, 72, 76]),   # Fmaj7
    (4.0, 2.0, [55, 60, 62, 64], 36, [67, 72, 74, 76]),   # Cadd9
    (6.0, 2.0, [55, 59, 62, 64], 31, [67, 71, 74, 79]),   # G6
    (8.0, 2.0, [52, 55, 59, 60, 64], 36, [72, 76, 79, 83]),  # Cmaj7 (ending)
]

# ---- pad (stereo detuned saws, low-passed, ducked by the kick) ----
padL, padR = np.zeros(N), np.zeros(N)
for st, ln, notes, _, _ in CHORDS:
    n = int((ln + (0.25 if st < 8 else 0)) * SR)
    e = env(n, 0.35 if st == 0 else 0.08, 0.35 if st < 8 else 1.6)
    for m in notes:
        add(padL, st, saw(hz(m), n, -7) * e, 0.10)
        add(padR, st, saw(hz(m), n, +7) * e, 0.10)
cut = np.interp(np.arange(N) / SR, [0, 2, 4, 8, 10], [700, 1600, 2000, 2200, 1200])
padL = np.concatenate([lp(padL[i:i + 4410], float(cut[i])) for i in range(0, N, 4410)])
padR = np.concatenate([lp(padR[i:i + 4410], float(cut[i])) for i in range(0, N, 4410)])

# ---- drums ----
kick_t = [b * BEAT for b in range(4, 16)] + [8.0]
duck = np.ones(N)
for k in kick_t:
    i = int(k * SR)
    n = int(0.32 * SR)
    duck[i:i + n] = np.minimum(duck[i:i + n], 0.45 + 0.55 * np.linspace(0, 1, n) ** 0.7)
padL *= duck
padR *= duck
L += padL
R += padR

dr = np.zeros(N)
for k in kick_t:
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 48 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    kick = np.sin(ph) * np.exp(-t / 0.16) + 0.25 * rng.standard_normal(n) * np.exp(-t / 0.004)
    add(dr, k, np.tanh(1.6 * kick), 0.55 if k < 8 else 0.7)
claps = [b * BEAT for b in range(4, 16) if b % 2 == 1]
clap_bus = np.zeros(N)
for c in claps:
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    burst = sum(np.where(t >= d, np.exp(-(t - d) / (0.012 if d < 0.02 else 0.09)), 0) for d in (0, 0.009, 0.018))
    add(clap_bus, c, bp(rng.standard_normal(n), 900, 3200) * burst, 0.22)
hats = [b * BEAT + BEAT / 2 for b in range(0, 16)]
for i, hh in enumerate(hats):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    g = (0.05 if hh < 2 else 0.09) * (1.0 if i % 2 else 0.8)
    add(dr, hh, hp(rng.standard_normal(n), 7500, 4) * np.exp(-t / 0.018), g)
L += dr + clap_bus
R += dr + clap_bus

# ---- sub bass ----
bass = np.zeros(N)
for st, ln, _, root, _ in CHORDS:
    if st == 0:
        continue
    hits = [0, 0.75, 1.0, 1.5] if st < 8 else [0]
    for h in hits:
        n = int((0.42 if st < 8 else 1.8) * SR)
        t = np.arange(n) / SR
        f = hz(root + 12)
        b = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)
        e = np.minimum(1, t / 0.006) * np.exp(-t / (0.35 if st < 8 else 0.9))
        add(bass, st + h, np.tanh(1.3 * b) * e, 0.30)
bass *= np.minimum(1, duck + 0.25)
L += bass
R += bass

# ---- electric-piano arpeggio with ping-pong echo ----
arp = np.zeros(N)
pattern = [0, 1, 2, 3, 2, 1, 2, 3]
for st, ln, _, _, notes in CHORDS:
    steps = 8 if st < 8 else 1
    for s in range(steps):
        m = notes[pattern[s]] if st < 8 else notes[0]
        n = int((0.6 if st < 8 else 2.0) * SR)
        t = np.arange(n) / SR
        f = hz(m)
        mod = 1.1 * np.exp(-t / 0.08) * np.sin(2 * np.pi * 2 * f * t)
        tone = np.sin(2 * np.pi * f * t + mod) * np.exp(-t / (0.22 if st < 8 else 0.8))
        vel = (0.13 if s % 2 == 0 else 0.10) * (0.7 if st == 0 else 1.0)
        add(arp, st + s * 0.25, tone * np.minimum(1, t / 0.003), vel)
d = int(0.375 * SR)
echoL, echoR = np.zeros(N), np.zeros(N)
echoL[d:] += arp[:-d] * 0.35
echoR[2 * d:] += arp[:-2 * d] * 0.22
L += arp + lp(echoL, 3500)
R += arp + lp(echoR, 3500)

# ---- whooshes into the slide transitions ----
for peak in (3.55, 7.05):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    e = np.where(t < 0.6, (t / 0.6) ** 2.5, np.exp(-(t - 0.6) / 0.09))
    nz = rng.standard_normal(n)
    sweep = np.concatenate([bp(nz[i:i + 2205], 400 + 5000 * (i / n), 900 + 7000 * (i / n)) for i in range(0, n, 2205)])
    add(L, peak - 0.6, sweep * e, 0.16)
    add(R, peak - 0.6, sweep * e, 0.12)

# ---- crash-like shimmer on the final chord ----
n = int(1.8 * SR)
t = np.arange(n) / SR
cr = hp(rng.standard_normal(n), 5000) * np.exp(-t / 0.5)
add(L, 8.0, cr, 0.07)
add(R, 8.0, cr, 0.07)

# ---- reverb (stereo decaying-noise impulse) ----
ir_n = int(1.6 * SR)
ti = np.arange(ir_n) / SR
irL = lp(rng.standard_normal(ir_n), 5000) * np.exp(-ti / 0.38)
irR = lp(rng.standard_normal(ir_n), 5000) * np.exp(-ti / 0.38)
send = padL * 0.5 + arp + clap_bus
L += fftconvolve(send, irL)[:N] * 0.035
R += fftconvolve(send, irR)[:N] * 0.035

# ---- master ----
mix = np.stack([hp(L, 28), hp(R, 28)])
mix = np.tanh(mix * 1.15) / np.tanh(1.15)
fade_in = np.minimum(1, np.arange(N) / (0.02 * SR))
tail = np.ones(N)
k = int(9.2 * SR)
tail[k:] = np.linspace(1, 0, N - k) ** 2
mix *= fade_in * tail
mix *= 10 ** (-1.0 / 20) / np.max(np.abs(mix))
mix *= 10 ** (-5.6 / 20)  # about -14 LUFS, the level Instagram plays at (measured with ffmpeg ebur128)
pcm = (mix.T * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
rms = 20 * np.log10(np.sqrt(np.mean(mix ** 2)))
print(f'{sys.argv[1]}: {DUR}s, rms {rms:.1f} dBFS')
