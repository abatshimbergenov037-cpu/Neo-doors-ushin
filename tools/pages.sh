#!/usr/bin/env bash
# Saytı GitHub Pages'ke shıǵarıw: sayt faylları (index.html, css, js, img, dukan, kabinet, videolar, PDF)
# kórsetilgen repozitoriy hám tarmaqqa salınadı. Sayt: https://neodoors-uz.github.io/
# Tarmaqta bul dizimde joq basqa nárse bolsa (mısalı sklad/), ol óshirilmeydi.
#   bash tools/pages.sh            # ózgeris bolsa, commit hám push
#   bash tools/pages.sh --dry-run  # tek ne ózgeretuǵının kórsetiw
# Basqa orınǵa: PAGES_REPO=https://github.com/IYESI/ATI PAGES_BRANCH=main PAGES_URL=https://... bash tools/pages.sh
# Tek bir bólim: PAGES_FILES="kabinet" bash tools/pages.sh   (qalǵanı saytta qanday bolsa, solay qaladı)
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
REPO=${PAGES_REPO:-https://github.com/neodoors-uz/neodoors-uz.github.io}
BRANCH=${PAGES_BRANCH:-main}
URL=${PAGES_URL:-https://neodoors-uz.github.io/}
read -ra FILES <<< "${PAGES_FILES:-index.html css js img dukan kabinet videolar neo-doors-katalog.pdf}"
for f in "${FILES[@]}"; do
  [ -e "$ROOT/$f" ] || { echo "joq: $f (videolar: tools/videos/, PDF: node tools/pdf.js)"; exit 1; }
done

W=$(mktemp -d)
cleanup() { if [ -n "${W:-}" ] && [ -d "$W" ]; then rm -rf -- "$W"; fi; }
trap cleanup EXIT

cd "$W"
git init -q
# reuse the project's own objects (the videos are the same files), so little is downloaded
echo "$ROOT/.git/objects" > .git/objects/info/alternates
if git ls-remote --exit-code --heads "$REPO" "$BRANCH" >/dev/null 2>&1; then
  git fetch -q "$REPO" "$BRANCH"
  git checkout -q -B site FETCH_HEAD
else
  echo "jańa tarmaq: $BRANCH"
  git checkout -q --orphan site
fi
# replace only the site's own paths: whatever else the branch holds stays
for f in "${FILES[@]}"; do git rm -rq --ignore-unmatch -- "$f" >/dev/null; rm -rf -- "./$f"; cp -r "$ROOT/$f" .; done
touch .nojekyll  # serve files as they are, no Jekyll build
git add -A
if git diff --cached --quiet; then echo "ózgeris joq — sayt jańa ($URL)"; exit 0; fi
git diff --cached --stat | tail -15
[ "${1:-}" = "--dry-run" ] && { echo "dry-run: jiberilmedi"; exit 0; }
git commit -q -m "Site update from $(git -C "$ROOT" rev-parse --short HEAD)"
git push -q "$REPO" HEAD:refs/heads/"$BRANCH"
echo "jiberildi: $URL (1–2 minuttan keyin jańalanadı)"
