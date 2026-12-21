#!/usr/bin/env bash
# Dawıs xabarlarınan reklama montajı: esik súwretleri, kinetik tekst, subtitr, muzıka.
#   bash tools/videos/montaj/make.sh 01.ogg 02.ogg ... [-- WORK_DIR OUT.mp4]
# Dawıs fayllarınıń tártibi — aytılıw tártibi (Telegram'daǵı waqıtı boyınsha).
# Jańa dawıs bolsa aldın words.py (Whisper) jańa words.json jazadı, script.json-da tekst dúzetiledi.
# Kerek: ffmpeg, Node + Playwright, npm, Python 3 + numpy scipy pyloudnorm opencv-python-headless onnx onnxruntime pillow.
set -euo pipefail
D=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$D/../../.." && pwd)
CLIPS=(); while [ $# -gt 0 ] && [ "$1" != "--" ]; do CLIPS+=("$1"); shift; done; [ "${1:-}" = "--" ] && shift
W=${1:-/tmp/neo-montaj}; OUT=${2:-$ROOT/videolar/neo-doors-montaj.mp4}
[ ${#CLIPS[@]} -gt 0 ] || { echo "dawıs faylları kerek"; exit 1; }
mkdir -p "$W/voice" "$W/src" "$W/up" "$W/models" "$(dirname "$OUT")"
for i in "${!CLIPS[@]}"; do cp "${CLIPS[$i]}" "$W/voice/$(printf %02d $((i + 1))).ogg"; done

# 1. esik súwretleri 4 ese úlkeytiledi (Real-ESRGAN general x4v3, ONNX, CPU)
for n in 46 52 53; do [ -f "$W/src/$n.png" ] || python3 -c "from PIL import Image; import sys; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2])" "$ROOT/img/doors/$n.jpg" "$W/src/$n.png"; done
for m in realesr-general-x4v3 realesr-general-wdn-x4v3; do
  [ -f "$W/models/$m.pth" ] || curl -sfL -o "$W/models/$m.pth" "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/$m.pth"
done
[ -f "$W/models/srvgg.onnx" ] || python3 -I "$D/pth2onnx.py" "$W/models/realesr-general-x4v3.pth" "$W/models/realesr-general-wdn-x4v3.pth" 0.3 "$W/models/srvgg.onnx"
python3 -I "$D/upscale.py" "$W/models/srvgg.onnx" "$W/src" "$W/up"

# 2. shriftler (Unbounded, Montserrat, Playfair Display — qaraqalpaq háripleri bar)
[ -d "$W/fonts/node_modules/@fontsource/unbounded" ] || { mkdir -p "$W/fonts" && npm i -s --prefix "$W/fonts" @fontsource/unbounded @fontsource/montserrat @fontsource/playfair-display; }

# 3. waqıt jobası, muzıka, dawıs
python3 -I "$D/plan.py" "$D/script.json" "$D/words.json" "$W/up" "$W/timeline.json"
python3 -I "$D/mix.py" "$W/timeline.json" "$W/music_plan.json"
python3 "$ROOT/tools/videos/music.py" "$W/music.wav" "$W/music_plan.json"
python3 -I "$D/mix.py" "$W/timeline.json" "$W/voice" "$W/music.wav" "$W/mix.wav"

# 4. tekst animaciyası (móldir PNG kadrlar), keyin fon + tekst 4 bólimde parallel, sońında bir videoǵa
rm -rf "$W/ov" "$W/seg"; mkdir -p "$W/seg"
node "$D/overlay.js" "$W/timeline.json" "$ROOT/img/logo.webp" "$W/fonts/node_modules/@fontsource" "$W/ov"
N=$(python3 -c "import json,sys; t=json.load(open(sys.argv[1])); print(round(t['duration']*t['fps']))" "$W/timeline.json")
P=4; STEP=$(( (N + P - 1) / P ))
for k in $(seq 0 $((P - 1))); do
  A=$((k * STEP)); B=$(( (k + 1) * STEP < N ? (k + 1) * STEP : N ))
  ( python3 -I "$D/bg.py" "$W/timeline.json" "$W/up" "$W/ov" $A $B | ffmpeg -v error -y \
      -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i pipe:0 \
      -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
      -c:v libx264 -preset slow -crf 17 -profile:v high -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
      "$W/seg/$k.mp4" ) &
done
wait
for k in $(seq 0 $((P - 1))); do echo "file '$W/seg/$k.mp4'"; done > "$W/seg/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$W/seg/list.txt" -i "$W/mix.wav" -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest "$OUT"
echo "$OUT"
