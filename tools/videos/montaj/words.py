"""words.py MODEL_DIR OUT.json CLIP1 CLIP2 ... : Whisper word timings of every voice clip.

Qaraqalpaq tili Whisper'de joq, eń jaqını qazaq tili (kk): sózlerdiń waqtı durıs shıǵadı,
jazılıwın script.json-da qolda dúzetemiz. Model: Systran/faster-whisper-large-v3 (huggingface.co).
Needs faster-whisper, numpy, scipy, ffmpeg.
"""
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

model_dir, out, *clips = sys.argv[1:]
m = WhisperModel(model_dir, device='cpu', compute_type='int8')
res = []
for f in clips:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(a, language='kk', beam_size=5, word_timestamps=True, condition_on_previous_text=False)
    words = [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in segs for w in s.words]
    res.append({'file': f'{len(res) + 1:02d}.ogg', 'duration': round(len(a) / 16000, 3), 'words': words})
    print(f.split('/')[-1], ' '.join(w[0] for w in words), flush=True)
with open(out, 'w') as f:  # one word per line
    f.write('[\n' + ',\n'.join('{"file": %s, "duration": %s, "words": [\n  %s\n]}' % (
        json.dumps(c['file']), c['duration'], ',\n  '.join(json.dumps(w, ensure_ascii=False) for w in c['words'])) for c in res) + '\n]\n')
