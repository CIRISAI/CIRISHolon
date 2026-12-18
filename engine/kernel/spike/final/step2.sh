#!/usr/bin/env bash
set -uo pipefail
S="$(cd "$(dirname "$0")" && pwd)"
echo "== build R"; bash "$S/build.sh" "$S/frags/R" "$S/out/R.wasm" | tr '\n' ' '; sha256sum "$S/out/R.wasm" | cut -c1-16
echo "#### J"; bash "$S/gates_run.sh" J s2 s3 s3n s4 l1 h1 h1r h5 l2
echo "#### R"; bash "$S/gates_run.sh" R h1 h1r h5
echo "#### MEM"; bash "$S/mem_all.sh"
