#!/usr/bin/env python3
"""NEO Studio: PDF smeta ushın shrift (DejaVu Sans) — tek kerekli háripler, base64 túrinde.

jsPDF-tiń óz shriftlerinde qaraqalpaq háripleri (á, ó, ú, ı, ń, ǵ) hám kirill joq,
sonlıqtan DejaVu Sans'tıń kishireytilgen núsqası studio/vendor/pdf-font.js faylına jazıladı.

    pip install fonttools
    python3 tools/studio-font.py [DejaVuSans.ttf DejaVuSans-Bold.ttf]
"""
import base64, io, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1:3] or ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
# latın (+ keńeytilgen A/B: ǵ), kirill, tınıs belgileri, ×, №, ², ≈, ₽ emes
UNI = list(range(0x20, 0x7F)) + list(range(0xA0, 0x250)) + list(range(0x400, 0x530)) + \
    list(range(0x2010, 0x2031)) + [0x2116, 0x2122, 0x2212, 0x2248, 0x2264, 0x2265, 0x2022, 0x2026, 0x00D7, 0x2192, 0x2190, 0x2713]


def sub(path):
    f = TTFont(path)
    o = subset.Options()
    o.layout_features = []
    o.hinting = False
    o.desubroutinize = True
    o.notdef_outline = True
    o.name_IDs = ['*']
    s = subset.Subsetter(o)
    s.populate(unicodes=UNI)
    s.subset(f)
    b = io.BytesIO()
    f.save(b)
    return base64.b64encode(b.getvalue()).decode()


reg, bold = sub(SRC[0]), sub(SRC[1])
out = os.path.join(ROOT, 'studio', 'vendor', 'pdf-font.js')
open(out, 'w').write(
    '/* DejaVu Sans (regular, bold) — PDF ushın kishireytilgen núsqa (tools/studio-font.py).\n'
    '   Litsenziya: DejaVu Fonts License (Bitstream Vera derivative), erkin taratıwǵa boladı — vendor/DejaVu.LICENSE */\n'
    'window.NEO_PDF_FONT = { regular: "' + reg + '", bold: "' + bold + '" };\n')
print(out, os.path.getsize(out) // 1024, 'KB')
