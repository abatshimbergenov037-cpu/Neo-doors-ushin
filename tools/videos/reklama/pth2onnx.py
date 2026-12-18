"""Real-ESRGAN realesr-general-x4v3 (SRVGGNetCompact) .pth -> ONNX, without torch.
usage: pth2onnx.py A.pth B.pth denoise out.onnx   (weights = denoise*A + (1-denoise)*B)"""
import pickle, sys, zipfile, collections
import numpy as np
import onnx
from onnx import helper, numpy_helper, TensorProto

DT = {'FloatStorage': np.float32, 'HalfStorage': np.float16, 'DoubleStorage': np.float64, 'LongStorage': np.int64}

def load(path):
    z = zipfile.ZipFile(path)
    pkl = [n for n in z.namelist() if n.endswith('data.pkl')][0]
    root = pkl[:-len('data.pkl')]
    class Stor:
        def __init__(s, dt, key): s.dt, s.key = dt, key
    def rebuild(st, off, size, stride, *a):
        buf = np.frombuffer(z.read(root + 'data/' + st.key), dtype=st.dt)
        n = int(np.prod(size)) if size else 1
        item = buf.itemsize
        return np.lib.stride_tricks.as_strided(buf[off:], shape=size, strides=[s * item for s in stride]).copy() if size else buf[off:off+1].reshape(())
    class U(pickle.Unpickler):
        def find_class(s, mod, name):
            if mod == 'torch._utils' and name == '_rebuild_tensor_v2': return rebuild
            if mod == 'torch' and name in DT: return name
            if mod == 'collections' and name == 'OrderedDict': return collections.OrderedDict
            raise pickle.UnpicklingError(f'{mod}.{name}')
        def persistent_load(s, pid):
            _, stype, key, loc, numel = pid
            return Stor(DT[stype], key)
    d = U(z.open(pkl)).load()
    for k in ('params_ema', 'params'):
        if k in d: return d[k]
    return d

a, b = load(sys.argv[1]), load(sys.argv[2])
w = float(sys.argv[3])
sd = {k: (w * a[k].astype(np.float32) + (1 - w) * b[k].astype(np.float32)) for k in a}
idx = sorted({int(k.split('.')[1]) for k in sd})
nodes, inits = [], []
x = 'input'
for i in idx:
    W = sd[f'body.{i}.weight']
    if W.ndim == 4:
        inits += [numpy_helper.from_array(W, f'w{i}'), numpy_helper.from_array(sd[f'body.{i}.bias'], f'b{i}')]
        nodes.append(helper.make_node('Conv', [x, f'w{i}', f'b{i}'], [f'y{i}'], pads=[1, 1, 1, 1], kernel_shape=[3, 3]))
    else:
        inits.append(numpy_helper.from_array(W.reshape(-1, 1, 1), f'w{i}'))
        nodes.append(helper.make_node('PRelu', [x, f'w{i}'], [f'y{i}']))
    x = f'y{i}'
nodes.append(helper.make_node('DepthToSpace', [x], ['ps'], blocksize=4, mode='CRD'))
inits.append(numpy_helper.from_array(np.array([1, 1, 4, 4], np.float32), 'scales'))
nodes.append(helper.make_node('Resize', ['input', '', 'scales'], ['base'], mode='nearest'))
nodes.append(helper.make_node('Add', ['ps', 'base'], ['output']))
g = helper.make_graph(nodes, 'srvgg', [helper.make_tensor_value_info('input', TensorProto.FLOAT, [1, 3, 'h', 'w'])],
                      [helper.make_tensor_value_info('output', TensorProto.FLOAT, [1, 3, 'H', 'W'])], inits)
m = helper.make_model(g, opset_imports=[helper.make_opsetid('', 13)], ir_version=8)
onnx.checker.check_model(m)
onnx.save(m, sys.argv[4])
print('layers', len(idx), 'saved', sys.argv[4])
