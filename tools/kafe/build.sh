#!/usr/bin/env bash
# Kafe 3D zalın qayta jasaw: geometriya, jarıq (kúndiz/kesh), taǵam súwretleri -> kafe/
#   bash tools/kafe/build.sh [JUMÍS_PAPKASÍ]      # 4 yadroda shama menen 25 minut
# Kerek: Python 3.13, `pip install bpy numpy pillow` (Blender'dıń ózi kerek emes). PYTHON=... menen basqa python kórsetiledi.
set -euo pipefail
T=$(cd "$(dirname "$0")" && pwd); K=$(cd "$T/../../kafe" && pwd); W=${1:-/tmp/kafe-build}; PY=${PYTHON:-python3}
mkdir -p "$W/tex" "$K/dish"
export LD_LIBRARY_PATH=$("$PY" -c "import importlib.util,os;print(os.path.join(os.path.dirname(importlib.util.find_spec('bpy').origin),'lib'))")
"$PY" "$T/tex.py" "$W/tex"
"$PY" "$T/scene.py" "$W" prep
for m in day eve; do
  "$PY" "$T/scene.py" "$W" bake $m room 2048 32; "$PY" "$T/scene.py" "$W" bake $m furn 2048 28; "$PY" "$T/scene.py" "$W" bake $m prop 0 160
done
"$PY" "$T/scene.py" "$W" export
"$PY" "$T/dishes.py" "$W" all 520 56
cp "$W"/web/*.webp "$W/web/plan.js" "$K/"; gzip -9 -n -c "$W/web/hall.bin" > "$K/hall.bin"
"$PY" - "$W" "$K" <<'P'
import sys, glob, os
from PIL import Image
for p in glob.glob(sys.argv[1] + '/dish/*.png'): Image.open(p).convert('RGB').resize((400, 400), Image.LANCZOS).save(f'{sys.argv[2]}/dish/{os.path.basename(p)[:-4]}.webp', quality=80)
P
echo "tayın: $K"
