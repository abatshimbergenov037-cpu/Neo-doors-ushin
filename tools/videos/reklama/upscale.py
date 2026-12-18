import sys, time, glob, os
import numpy as np, onnxruntime as ort, cv2
model, src, dst = sys.argv[1:4]
only = sys.argv[4:]  # optional frame names
os.makedirs(dst, exist_ok=True)
so = ort.SessionOptions(); so.intra_op_num_threads = os.cpu_count()
s = ort.InferenceSession(model, so, providers=['CPUExecutionProvider'])
files = sorted(glob.glob(src + '/*.png'))
if only: files = [f for f in files if os.path.basename(f) in only]
t0 = time.time()
for n, f in enumerate(files):
    out = os.path.join(dst, os.path.basename(f))
    if os.path.exists(out): continue
    im = cv2.imread(f, cv2.IMREAD_COLOR)[:, :, ::-1].astype(np.float32) / 255
    y = s.run(None, {'input': np.ascontiguousarray(im.transpose(2, 0, 1)[None])})[0][0]
    y = (np.clip(y.transpose(1, 2, 0), 0, 1) * 255 + .5).astype(np.uint8)
    cv2.imwrite(out, y[:, :, ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 1])
    if n % 20 == 0: print(n, len(files), f'{time.time()-t0:.1f}s', flush=True)
print('done', len(files), f'{time.time()-t0:.1f}s')
