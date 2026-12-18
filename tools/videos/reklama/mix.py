"""mix.py voice.mp3 music.wav timeline.json out.wav : voice-over over ducked music, -14 LUFS"""
import json, subprocess, sys
import numpy as np, pyloudnorm
from scipy.signal import butter, sosfilt
SR = 48000
def load(f, ch):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).T.copy()
vf, mf, tf, out = sys.argv[1:5]
T = json.load(open(tf))
N = int(T['duration'] * SR)
voice = np.zeros(N, np.float32)
v = load(vf, 1)[0]
v = sosfilt(butter(2, 90, 'high', fs=SR, output='sos'), v)
off = int(T['lead'] * SR)
voice[off:off + len(v)] = v[:N - off]
meter = pyloudnorm.Meter(SR)
voice *= 10 ** ((-15.5 - meter.integrated_loudness(voice)) / 20)
music = load(mf, 2)[:, :N]
music = np.pad(music, ((0, 0), (0, N - music.shape[1])))
# music sits low under the voice and comes up where nobody speaks
t = np.arange(N) / SR
speak = np.zeros(N, bool)
for w in T['words']:
    speak[int((w['t0'] - .25) * SR):int((w['t1'] + .35) * SR)] = True
g_db = np.where(speak, -19.0, -12.0)
k = int(0.12 * SR)  # smooth the gain changes
g_db = np.convolve(g_db, np.ones(k) / k, mode='same')
music *= 10 ** (g_db / 20)
mix = music + voice[None, :]
mix *= 10 ** ((-14.0 - meter.integrated_loudness(mix.T)) / 20)
peak = np.abs(mix).max()
if peak > 10 ** (-1.2 / 20):  # gentle soft limit for the few peaks
    lim = 10 ** (-1.2 / 20)
    mix = np.where(np.abs(mix) > lim * .8, np.sign(mix) * (lim * .8 + (lim * .2) * np.tanh((np.abs(mix) - lim * .8) / (lim * .2))), mix)
fade = int(.6 * SR); mix[:, -fade:] *= np.linspace(1, 0, fade) ** 2
pcm = (np.clip(mix, -1, 1).T * 32767).astype('<i2')
import wave
with wave.open(out, 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
print(out, f'{meter.integrated_loudness(mix.T):.1f} LUFS, peak {20*np.log10(np.abs(mix).max()):.1f} dBFS')
