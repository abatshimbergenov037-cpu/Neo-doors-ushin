#!/usr/bin/env bash
# Esabat programmasın saytqa shıǵarıw: gh-pages tarmaǵına tek esabat/ papkası salınadı,
# basqa hesh nársege (sklad/, katalog, dúkan…) tiyilmeydi.
# Sayt: https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/esabat/
#   bash tools/esabat-pages.sh            # ózgeris bolsa, commit hám push
#   bash tools/esabat-pages.sh --dry-run  # tek ne ózgeretuǵının kórsetiw
# Diqqat: sklad tarmaǵındaǵı tools/pages.sh gh-pages'ti tolıq almastıradı — onıń FILES diziminde
# esabat bolmasa, Esabat sayttan óshedi. Sonda bul skripti qayta iske túsiriń.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
[ -f "$ROOT/esabat/index.html" ] || { echo "joq: esabat/index.html"; exit 1; }
DRY=${1:-}

W=$(mktemp -d)
cleanup() { git -C "$ROOT" worktree remove --force "$W" >/dev/null 2>&1 || true; rm -rf -- "$W"; }
trap cleanup EXIT

attempt() {
  git -C "$ROOT" worktree remove --force "$W" >/dev/null 2>&1 || true
  rm -rf -- "$W"
  git -C "$ROOT" fetch -q origin gh-pages || return 1
  git -C "$ROOT" worktree add -q --detach "$W" FETCH_HEAD || return 1
  ( cd "$W" &&
    git rm -rq --ignore-unmatch -- esabat >/dev/null &&
    rm -rf -- esabat &&
    cp -r "$ROOT/esabat" . &&
    git add -A -- esabat ) || return 1
  if git -C "$W" diff --cached --quiet; then echo "ózgeris joq — Esabat saytta jańa"; return 0; fi
  git -C "$W" diff --cached --stat | tail -15
  [ "$DRY" = "--dry-run" ] && { echo "dry-run: jiberilmedi"; return 0; }
  git -C "$W" commit -q -m "Deploy esabat ($(git -C "$ROOT" rev-parse --short HEAD))" || return 1
  git -C "$W" push -q origin HEAD:refs/heads/gh-pages || return 1
  echo "jiberildi: https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/esabat/ (1–2 minuttan keyin jańalanadı)"
}

# basqa sessiya usı waqıtta gh-pages'ke jiberse, push qabıllanbaydı — jańasın alıp, qayta kóremiz
for i in 1 2 3 4; do
  attempt && exit 0
  echo "bolmadı, qayta ($i)…"; sleep $((i * 3))
done
exit 1
