#!/bin/bash
# TURN-SPREAD-1: every stage in order; the first FAILED stops the run. usage: run_all.sh <bin> <data root> <log dir>
set -u
DR="$(cd "$(dirname "$0")" && pwd)/drive.sh"; B="$1"; R="$2"; G="$3"
st() { echo "== $*"; out=$("$DR" "$1" "$B" "$R" "$G" "${2:-}" 2>&1); echo "$out"; echo "$out" | grep -q "^DONE" || { echo "STOPPED at $*"; exit 1; }; }
st digests; st count
for L in 15 21 27; do st zero $L; done
st replay; st pin
for L in 15 21 27; do st cells $L; st bits $L; st form $L; st place $L; done
st conv; st gcells; st line; st hand; st second
echo "ALL DONE"
