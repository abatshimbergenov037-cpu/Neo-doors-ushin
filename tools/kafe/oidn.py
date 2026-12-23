"""Open Image Denoise, bpy paketiniń ishindegi kitapxana arqalı (LD_LIBRARY_PATH=…/bpy/lib kerek)."""
import ctypes as C, glob, os, numpy as np

import importlib.util
d=os.path.join(os.path.dirname(importlib.util.find_spec('bpy').origin),'lib','')
L=C.CDLL(d+'libOpenImageDenoise.so.2')
L.oidnNewDevice.restype=L.oidnNewFilter.restype=C.c_void_p
def denoise(a,kind=b'RT'):
    a=np.ascontiguousarray(a[...,:3],'f4');o=np.zeros_like(a);h,w=a.shape[:2]
    dv=C.c_void_p(L.oidnNewDevice(1));L.oidnCommitDevice(dv);f=C.c_void_p(L.oidnNewFilter(dv,kind))
    for n,p in((b'color',a),(b'output',o)):L.oidnSetSharedFilterImage(f,n,p.ctypes.data_as(C.c_void_p),3,C.c_size_t(w),C.c_size_t(h),C.c_size_t(0),C.c_size_t(0),C.c_size_t(0))
    if kind==b'RT':L.oidnSetFilterBool(f,b'hdr',C.c_bool(True))
    L.oidnCommitFilter(f);L.oidnExecuteFilter(f);m=C.c_char_p();e=L.oidnGetDeviceError(dv,C.byref(m));
    if e: raise RuntimeError(m.value)
    return o
