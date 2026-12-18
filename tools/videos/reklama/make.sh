#!/usr/bin/env bash
# Telefonda túsirilgen videodan reklama: jańa dawıs, animaciyalı subtitr, AI menen úlkeytilgen anıq súwret.
#   bash tools/videos/reklama/make.sh VIDEO.mp4 [WORK_DIR] [OUT.mp4]
# Kerek: ffmpeg, Node + Playwright, Python 3 + numpy scipy pyloudnorm opencv-python-headless onnx onnxruntime edge-tts.
set -euo pipefail
D=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$D/../../.." && pwd)
IN=${1:?video}; W=${2:-/tmp/neo-reklama}; OUT=${3:-$ROOT/videolar/neo-doors-esik-reklama.mp4}
mkdir -p "$W/src" "$W/up" "$W/models" "$W/voice" "$(dirname "$OUT")"

# 1. kadrlar (352x640 telefon videosı) hám olardıń 4 ese úlkeytilgen núsqası (Real-ESRGAN general x4v3, ONNX, CPU)
[ -f "$W/src/0001.png" ] || ffmpeg -v error -y -i "$IN" -vf "scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=rgb24" "$W/src/%04d.png"
for m in realesr-general-x4v3 realesr-general-wdn-x4v3; do
  [ -f "$W/models/$m.pth" ] || curl -sfL -o "$W/models/$m.pth" "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/$m.pth"
done
[ -f "$W/models/srvgg.onnx" ] || python3 -I "$D/pth2onnx.py" "$W/models/realesr-general-x4v3.pth" "$W/models/realesr-general-wdn-x4v3.pth" 0.5 "$W/models/srvgg.onnx"
python3 -I "$D/upscale.py" "$W/models/srvgg.onnx" "$W/src" "$W/up"

# 2. dawıs (hár sózdiń waqtı menen), sahnalar, muzıka
[ -f "$W/voice/bounds.json" ] || python3 -I "$D/tts.py" "$D/script.json" "$W/voice/voice.mp3" "$W/voice/bounds.json"
python3 -I "$D/timeline.py" "$D/script.json" "$W/voice/bounds.json" "$W/timeline.json"
python3 -I "$D/plan.py" "$W/timeline.json" "$W/plan.json"
python3 -I "$D/musicplan.py" "$W/timeline.json" "$W/music_plan.json"
python3 "$ROOT/tools/videos/music.py" "$W/voice/music.wav" "$W/music_plan.json"
python3 -I "$D/mix.py" "$W/voice/voice.mp3" "$W/voice/music.wav" "$W/timeline.json" "$W/voice/mix.wav"

# 3. animaciyalar (móldir PNG kadrlar), keyin fon + animaciya + dawıs bir videoǵa
rm -rf "$W/ov"
node "$D/overlay.js" "$W/timeline.json" "$W/plan.json" "$ROOT/img/logo.webp" "$W/ov"
DUR=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['duration'])" "$W/timeline.json")
python3 -I "$D/bg.py" "$W/plan.json" "$W/up" "$W/src" | ffmpeg -v error -y \
  -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i pipe:0 -framerate 30 -i "$W/ov/%05d.png" -i "$W/voice/mix.wav" \
  -filter_complex "[0:v]format=rgb24[b];[1:v]format=rgba[o];[b][o]overlay=format=rgb,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]" \
  -map "[v]" -map 2:a -c:v libx264 -preset slow -crf 17 -profile:v high -g 60 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t "$DUR" "$OUT"
echo "$OUT"
