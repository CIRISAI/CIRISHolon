#!/bin/bash
# TURN-ONE-1: every stage in order; the first FAILED stops the run.
# usage: run_all.sh <bin> <data root> <log dir> [first stage, e.g. "replay" or "cells 15"]
# Amendment 1: the boxes of 15, 21, 27 (lane R refuses L > 32).
set -u
DR="$(cd "$(dirname "$0")" && pwd)/drive.sh"; B="$1"; R="$2"; G="$3"; FROM="${4:-}"
st() { if [ -n "$FROM" ]; then [ "$*" = "$FROM" ] || { echo "== $* (done before)"; return; }; FROM=""; fi
  echo "== $*"; out=$("$DR" "$1" "$B" "$R" "$G" "${2:-}" 2>&1); echo "$out"; echo "$out" | grep -q "^DONE" || { echo "STOPPED at $*"; exit 1; }; }
st digests; st count
for L in 15 21 27; do st zero $L; done
st replay; st pin
for L in 21 15 27; do st cells $L; st bits $L; st form $L; done
st place; st conv; st gcells; st lines; st beside; st second
echo "ALL DONE"
