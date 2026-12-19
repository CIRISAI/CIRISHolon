#!/usr/bin/env bash
# RIPPLES-3's host gates (RIPPLES3_STAKE.md, "Gates", as RIPPLES3_AMEND1.md items 1 to 5 bind them; step 5 (i)): G-H, G-TIERS,
# G-A, G-FOURIER, G-FIG, G-TONE and G-SLOPE, each with its plants, through ripples3_host.rs. W-SHARP's values are lane C's
# (C-7's profile fn 11 and Mellin fn 12) on the joined kernel (engine/kernel/kernel.wasm), run by ripples_run.mjs and replayed bit
# for bit by `ripples_ref replay` before the host reads them. A gate that is RED stops there: its plant is not run.
# Every build and run goes through the scheduler, nice -n 19, at most 2 threads, no device.
# usage: ripples3_hostgates.sh <scratch dir> <Planck 2018 X PDF> [RIPPLES-1's j-c7a log, compared in bits, printed]
# Outputs: conformance/omega/ripples3_runs/gates/<gate>.txt
set -euo pipefail
S="${1:?scratch dir}"; PDF="${2:?the source PDF}"; C7A="${3:-}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; K="$HERE/.."
ENGINE="$(cd "$K/.." && pwd)"; REPO="$(cd "$ENGINE/.." && pwd)"; OUT="$REPO/conformance/omega/ripples3_runs/gates"
TGT="${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the target dir of this worktree}"; B="$TGT/release/examples"
PNG="$REPO/conformance/omega/RIPPLES3_FIG28_CROP.png"; TSV="$REPO/conformance/omega/RIPPLES3_FIG28_COLUMNS.tsv"
mkdir -p "$S" "$OUT"
sched() { local kind="$1" peak="$2"; shift 2; ~/.local/bin/grace-sched run --owner holon --kind "ripples3 host $kind" --peak "$peak" --priority low --wait 86400 -- "$@"; }
# <name> <output file> <host args...>: the host's exit code is 0 on GREEN
gate() { local name="$1" f="$2"; shift 2; if sched "$name" 1 nice -n 19 "$B/ripples3_host" "$@" > "$f"; then return 0; else return 1; fi; }

( cd "$ENGINE" && sched build 4 env RUSTC_WRAPPER= CARGO_TARGET_DIR="$TGT" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 nice -n 19 cargo build --release -p holon-kernel-ref --example ripples3_host --example ripples_ref )
echo "kernel sha256 $(sha256sum "$K/kernel.wasm" | cut -c1-64); host sha256 $(sha256sum "$ENGINE/crates/holon-kernel-ref/examples/ripples3_host.rs" | cut -c1-64)" > "$OUT/provenance.txt"

# host-only gates; a plant runs only on a GREEN gate
for g in g-h g-tiers g-a g-fourier; do
  if gate "$g" "$OUT/$g.txt" "$g"; then gate "$g plant" "$OUT/$g-plant.txt" "$g" --plant || true; else echo "$g RED: stopped there, no plant run" >> "$OUT/$g.txt"; fi
done

# G-FIG: page 37 rendered by pdftoppm 24.02.0 at -r 600; the host hashes the PDF, crops the render, decodes the committed PNG
sched "g-fig render" 2 nice -n 19 /usr/bin/pdftoppm -f 37 -l 37 -r 600 "$PDF" "$S/p37"
FIG=(g-fig --pdf "$PDF" --ppm "$S/p37-37.ppm" --png "$PNG" --tsv "$TSV")
if gate g-fig "$OUT/g-fig.txt" "${FIG[@]}"; then
  for p in range a99fill origin; do gate "g-fig plant $p" "$OUT/g-fig-plant-$p.txt" "${FIG[@]}" --plant "$p" || true; done
else echo "g-fig RED: stopped there, no plant run" >> "$OUT/g-fig.txt"; fi

# lane C on the kernel: run, then the replay (2 threads); a VOID replay stops the gate
r3_lane() {
  local ph="$1"
  sched "$ph run" 4 nice -n 19 node --max-old-space-size=4000 "$HERE/ripples_run.mjs" "$S/$ph.jobs" "$S/$ph.log" | tee "$S/$ph.run.txt"
  sched "$ph replay" 4 nice -n 19 "$B/ripples_ref" replay "$S/$ph.log" --threads 2 | tee "$S/$ph.replay.txt"
  grep -q ": EQUAL" "$S/$ph.replay.txt" || { echo "REPLAY VOID ($ph): no value is read"; return 1; }
}
sched "prep tone-a" 1 nice -n 19 "$B/ripples3_host" prep tone-a "$S/tone-a.jobs" | tee "$S/tone-a.prep.txt"
r3_lane tone-a
sched "prep tone-b" 1 nice -n 19 "$B/ripples3_host" prep tone-b "$S/tone-b.jobs" --prev "$S/tone-a.log" | tee "$S/tone-b.prep.txt"
r3_lane tone-b
TONE=(g-tone --log-a "$S/tone-a.log" --log-b "$S/tone-b.log"); [ -n "$C7A" ] && TONE+=(--c7a "$C7A")
r3_hdr() { for ph in "$@"; do cat "$S/$ph.prep.txt" "$S/$ph.run.txt" "$S/$ph.replay.txt"; echo "$ph log sha256 $(sha256sum "$S/$ph.log" | cut -c1-64)"; done; }
if gate g-tone "$S/g-tone.eval.txt" "${TONE[@]}"; then tr=0; else tr=1; fi
{ r3_hdr tone-a tone-b; cat "$S/g-tone.eval.txt"; } > "$OUT/g-tone.txt"
if [ $tr = 0 ]; then
  gate "g-tone plant" "$S/g-tone-plant.eval.txt" "${TONE[@]}" --plant || true
  { echo "the plant reads the same replayed logs; it changes only the tiers' Q_j"; cat "$S/g-tone-plant.eval.txt"; } > "$OUT/g-tone-plant.txt"
else echo "g-tone RED: stopped there, no plant run" >> "$OUT/g-tone.txt"; fi

sched "prep slope" 1 nice -n 19 "$B/ripples3_host" prep slope "$S/slope.jobs" | tee "$S/slope.prep.txt"
r3_lane slope
if gate g-slope "$S/g-slope.eval.txt" g-slope --log "$S/slope.log"; then sr=0; else sr=1; fi
{ r3_hdr slope; cat "$S/g-slope.eval.txt"; } > "$OUT/g-slope.txt"
if [ $sr = 0 ]; then gate "g-slope plant" "$OUT/g-slope-plant.txt" g-slope --plant || true
else echo "g-slope RED: stopped there, no plant run" >> "$OUT/g-slope.txt"; fi

for f in "$OUT"/g-*.txt; do echo "$(basename "$f"): $(grep -E '^G-[A-Z]+(-P)? ' "$f" | tr '\n' ' ')"; done
