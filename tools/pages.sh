#!/usr/bin/env bash
# Saytı GitHub Pages'ke shıǵarıw: gh-pages tarmaǵına tek sayt faylları salınadı
# (index.html, css, js, img, dukan, videolar, PDF). Sayt: https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/
#   bash tools/pages.sh            # ózgeris bolsa, commit hám push
#   bash tools/pages.sh --dry-run  # tek ne ózgeretuǵının kórsetiw
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
FILES=(index.html css js img dukan videolar neo-doors-katalog.pdf)
for f in "${FILES[@]}"; do
  [ -e "$ROOT/$f" ] || { echo "joq: $f (videolar: tools/videos/, PDF: node tools/pdf.js)"; exit 1; }
done

W=$(mktemp -d)
cleanup() { git -C "$ROOT" worktree remove --force "$W" >/dev/null 2>&1 || true; }
trap cleanup EXIT

git -C "$ROOT" fetch -q origin gh-pages
git -C "$ROOT" worktree add -q --detach "$W" FETCH_HEAD
cd "$W"
git rm -rq --ignore-unmatch . >/dev/null
for f in "${FILES[@]}"; do cp -r "$ROOT/$f" .; done
touch .nojekyll  # serve files as they are, no Jekyll build
git add -A
if git diff --cached --quiet; then echo "ózgeris joq — sayt jańa"; exit 0; fi
git diff --cached --stat | tail -15
[ "${1:-}" = "--dry-run" ] && { echo "dry-run: jiberilmedi"; exit 0; }
git commit -q -m "Site update from $(git -C "$ROOT" rev-parse --short HEAD)"
git push -q origin HEAD:refs/heads/gh-pages
echo "jiberildi: https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/ (1–2 minuttan keyin jańalanadı)"
