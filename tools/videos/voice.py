"""Read phrases aloud in Karakalpak in the voice of the person in a video.

    python3 voice.py PHRASES.json SPEAKER.wav OUTDIR [RATE] [FORMANT]

PHRASES.json   ["first phrase", ...] in Karakalpak Cyrillic, lower case, numbers and letters
               written as words (the model reads no digits, Latin letters or punctuation)
SPEAKER.wav    the person's own speech, cleaned of noise; half a minute is enough to start with
OUTDIR         gets vNN.wav (the result), sNN.wav and rNN.wav (earlier stages) and durs.json
RATE           speaking rate of the synthetic voice (default 1.15); FORMANT: voice colour shift (1.12)

Three steps: Meta's MMS Karakalpak voice (facebook/mms-tts-kaa) says the phrase; WORLD moves its
pitch to the speaker's; kNN-VC rebuilds it from the sounds of the speaker's own recording.
Only for a voice whose owner agrees. Needs torch, transformers, coqui-tts[codec], pyworld,
librosa, soundfile; MMS_KAA can point at a local copy of the model.
"""
import json, sys, os, numpy as np, torch, soundfile as sf, librosa, pyworld as pw
from transformers import VitsModel, AutoTokenizer
PH = json.load(open(sys.argv[1], encoding='utf-8')); REF = sys.argv[2]; OUT = sys.argv[3]
RATE = float(sys.argv[4]) if len(sys.argv) > 4 else 1.15
FORMANT = float(sys.argv[5]) if len(sys.argv) > 5 else 1.12
MMS = os.environ.get('MMS_KAA', 'facebook/mms-tts-kaa')
os.makedirs(OUT, exist_ok=True)
model = VitsModel.from_pretrained(MMS); tok = AutoTokenizer.from_pretrained(MMS)
model.speaking_rate = RATE; model.noise_scale = 0.6; model.noise_scale_duration = 0.7
MAP = str.maketrans({'қ':'ќ','ғ':'ѓ','ң':'њ','ә':'є','ө':'ѳ','щ':'ш','ч':'ш','ё':'о','ъ':''})
def med_f0(y, sr):
    f0, t = pw.harvest(y.astype(np.float64), sr, f0_floor=70, f0_ceil=500); v = f0[f0 > 0]; return float(np.median(v))
ref, rsr = librosa.load(REF, sr=16000); target = med_f0(ref, 16000)
raw = []
for i, p in enumerate(PH):
    torch.manual_seed(7)
    with torch.no_grad(): w = model(**tok(p.lower().translate(MAP), return_tensors="pt")).waveform[0].numpy()
    raw.append(w)
src = med_f0(np.concatenate(raw), 16000)
ratio = target / src
print(f'speaker f0 {target:.0f} Hz, tts f0 {src:.0f} Hz, ratio {ratio:.2f}', flush=True)
from TTS.api import TTS
vc = TTS("voice_conversion_models/multilingual/multi-dataset/knnvc")
durs = []
for i, w in enumerate(raw):
    x = w.astype(np.float64); sr = 16000
    f0, t = pw.harvest(x, sr, f0_floor=60, f0_ceil=450); sp = pw.cheaptrick(x, f0, t, sr); ap = pw.d4c(x, f0, t, sr)
    # move the pitch; compress its swings a little around the new median so it stays natural
    nz = f0 > 0; f = f0.copy(); f[nz] = target * (f0[nz] / src) ** 0.85
    n = sp.shape[1]; idx = np.clip(np.arange(n) / FORMANT, 0, n - 1)   # formants up by FORMANT
    lo = np.floor(idx).astype(int); hi = np.minimum(lo + 1, n - 1); fr = idx - lo
    sp2 = np.ascontiguousarray(sp[:, lo] * (1 - fr) + sp[:, hi] * fr)
    y = pw.synthesize(f, sp2, ap, sr).astype(np.float32) if FORMANT > 0 else w
    sf.write(f'{OUT}/s{i:02}.wav', y, sr)
    vc.voice_conversion_to_file(source_wav=f'{OUT}/s{i:02}.wav', target_wav=REF, file_path=f'{OUT}/v{i:02}.wav')
    sf.write(f'{OUT}/r{i:02}.wav', w, sr)
    d = sf.info(f'{OUT}/v{i:02}.wav').duration; durs.append(d)
    print(i, f'{d:.2f}', PH[i], flush=True)
json.dump(durs, open(f'{OUT}/durs.json', 'w'))
print('total', round(sum(durs), 2))
