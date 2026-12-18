#!/usr/bin/env bash
set -euo pipefail
S="$(cd "$(dirname "$0")" && pwd)"
for v in A B C J; do
  echo "== $v"; bash "$S/build.sh" "$S/frags/$v" "$S/out/$v.wasm" | tr '\n' ' '; sha256sum "$S/out/$v.wasm" | cut -c1-16
done
