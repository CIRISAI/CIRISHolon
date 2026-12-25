#!/usr/bin/env bash
# scorecard.sh: issue 537's table of checks ("How success is judged here: as engineering",
# study/forward/reason.tier/issues/CIRISHolon_537.md), one line a check: GREEN, RED or NOT RUN, with its number and
# the command that gave it. A check whose tool or input is absent is NOT RUN with the reason, never GREEN.
#
# usage: bash engine/kernel/reason/scorecard.sh [--logs DIR]... [--f1-log FILE] [--same LOG1 LOG2]...
#          [--same-weights FILE1 FILE2]... [--valid TinyStories-valid.txt] [--score SCORING_TEXT] [--load-note TEXT]
#          [--quick] [--plants] [--only ID,ID,...] [--scratch DIR]
#   --quick   skip every check over a minute (the gate, the rebuilds, the gradient, the reader's runs) as NOT RUN
#   --plants  run the kernel's planted faults, one slot command a fault (about 50 minutes in all; NOT RUN without it)
#   --only    print and count only the named lines: kernel-gate kernel-rebuild plants gradient v6-shape f1 beat
#             cost reader-digests reader-outputs kernel-alone data same-logs same-weights ships
# environment:
#   SCORECARD_SLOT=<path of the slot wrapper>   node and cargo jobs go through it (SLOTS=2); absent: run directly
#   SCORECARD_WASM_STANDIN=<dir>                a wasm-tools stand-in put first on PATH when the real tool is absent
#   CARGO_TARGET_DIR                            passed to cargo as it is
# The kernel's gate, rebuilds and plants write into engine/kernel/build/: they run in a scratch copy of
# engine/kernel. The reader's runs write in the scratch directory too.
set -uo pipefail

HERE="${SCORECARD_REASON_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)}"
KERNEL="$(dirname "$HERE")"
ENGINE="$(dirname "$KERNEL")"
CRATE="$ENGINE/crates/holon-reason-train"

LOGS=(); F1LOG=""; SAME=(); SAMEW=(); VALID=""; SCORE=""; LOADNOTE=""; QUICK=0; PLANTS=0; ONLY=""; SCR=""
while [ $# -gt 0 ]; do
  case "$1" in
    --logs) LOGS+=("$2"); shift 2 ;;
    --f1-log) F1LOG="$2"; shift 2 ;;
    --same) SAME+=("$2" "$3"); shift 3 ;;
    --same-weights) SAMEW+=("$2" "$3"); shift 3 ;;
    --valid) VALID="$2"; shift 2 ;;
    --score) SCORE="$2"; shift 2 ;;
    --load-note) LOADNOTE="$2"; shift 2 ;;
    --quick) QUICK=1; shift ;;
    --plants) PLANTS=1; shift ;;
    --only) ONLY=",$2,"; shift 2 ;;
    --scratch) SCR="$2"; shift 2 ;;
    *) echo "scorecard: unknown argument $1" >&2; exit 2 ;;
  esac
done
if [ -z "$SCR" ]; then SCR="$(mktemp -d "${TMPDIR:-/tmp}/scorecard.XXXXXX")"; fi
mkdir -p "$SCR"

G=0; R=0; N=0; STANDIN_N=0
selected() { [ -z "$ONLY" ] || [[ "$ONLY" == *",$1,"* ]]; }
# emit STATUS ID TEXT COMMAND
emit() {
  local st="$1" id="$2" text="$3" cmd="${4:-}"
  case "$st" in
    GREEN*) G=$((G + 1)); [[ "$st" == *stand-in* ]] && STANDIN_N=$((STANDIN_N + 1)) ;;
    RED) R=$((R + 1)) ;;
    *) N=$((N + 1)) ;;
  esac
  printf '%s | %s | %s%s\n' "$st" "$id" "$text" "${cmd:+ | command: $cmd}"
}
# run a command through the slot wrapper when one is given
slot() {
  if [ -n "${SCORECARD_SLOT:-}" ] && [ -x "${SCORECARD_SLOT}" ]; then SLOTS=2 "$SCORECARD_SLOT" "$@"; else "$@"; fi
}
have() { command -v "$1" >/dev/null 2>&1; }
# a <= b, a < b, |a - b| <= t on decimals
le() { awk -v a="$1" -v b="$2" 'BEGIN { exit !(a + 0 <= b + 0) }'; }
lt() { awk -v a="$1" -v b="$2" 'BEGIN { exit !(a + 0 < b + 0) }'; }
sha() { sha256sum "$1" | cut -d' ' -f1; }
pin() { awk -v f="$2" '$2 == f { print $1 }' "$1"; }

echo "scorecard of issue 537's table, $(date -u +%Y-%m-%dT%H:%M:%SZ), at $(git -C "$ENGINE" rev-parse HEAD 2>/dev/null || echo 'no git')"
echo "scratch: $SCR"

# ---------------------------------------------------------------- the kernel is right
WT_MODE=none; WT_WHY="wasm-tools is not on PATH and SCORECARD_WASM_STANDIN is not set"
if have wasm-tools && ! wasm-tools --version 2>/dev/null | grep -q shim; then
  WT_MODE=real; WT_PATH="$PATH"
elif [ -n "${SCORECARD_WASM_STANDIN:-}" ]; then
  if [ -x "$SCORECARD_WASM_STANDIN/wasm-tools" ]; then WT_MODE=standin; WT_PATH="$SCORECARD_WASM_STANDIN:$PATH"
  else WT_WHY="SCORECARD_WASM_STANDIN=$SCORECARD_WASM_STANDIN holds no executable wasm-tools"; fi
elif have wasm-tools; then
  WT_WHY="the wasm-tools on PATH is a stand-in and SCORECARD_WASM_STANDIN is not set"
fi
STANDIN_WORD="GREEN with the stand-in (parse and print through jco; validate without the feature list)"
greenword() { if [ "$WT_MODE" = standin ]; then echo "$STANDIN_WORD"; else echo GREEN; fi; }
KCOPY=""
kcopy() {
  if [ -z "$KCOPY" ]; then
    KCOPY="$SCR/kernel"
    rm -rf "${KCOPY:?}"
    cp -a "$KERNEL" "$KCOPY"
    rm -rf "${KCOPY:?}/build"
  fi
}

# the gate on the committed module, run once: the kernel-gate line and the planted faults' control read it
GATE_OUT="$SCR/gatersn.out"; GATE_RC=""
gate_run() {
  if [ -z "$GATE_RC" ]; then
    kcopy
    (cd "$KCOPY" && PATH="$WT_PATH" slot node gatersn.mjs) >"$GATE_OUT" 2>&1; GATE_RC=$?
  fi
}
# the control is green: exit 0, the T1 count of pinned calls equal of the count pinned, and the gate's tally whole
gate_green() {
  local calls tally a b p q
  calls="$(grep -oE 'T1 read: [0-9]+ of [0-9]+ calls' "$GATE_OUT" | head -1 | grep -oE '[0-9]+ of [0-9]+')"
  tally="$(grep -oE '^rsn kernel gates: [0-9]+/[0-9]+$' "$GATE_OUT" | tail -1 | grep -oE '[0-9]+/[0-9]+')"
  a="${calls%% of *}"; b="${calls##* of }"; p="${tally%%/*}"; q="${tally##*/}"
  GATE_TXT="the kernel's gate: ${calls:-no T1 count} pinned calls equal; rsn kernel gates ${tally:-not reached} (exit $GATE_RC)"
  [ "$GATE_RC" = 0 ] && [ -n "$calls" ] && [ "$a" = "$b" ] && [ -n "$tally" ] && [ "$p" = "$q" ]
}

if selected kernel-gate; then
  CMD="node gatersn.mjs (in a scratch copy of engine/kernel)"
  if [ "$WT_MODE" = none ]; then emit "NOT RUN" kernel-gate "the kernel's gate: $WT_WHY" "$CMD"
  elif ! have node; then emit "NOT RUN" kernel-gate "the kernel's gate: node is not on PATH" "$CMD"
  elif [ "$QUICK" = 1 ]; then emit "NOT RUN" kernel-gate "the kernel's gate: over a minute, skipped by --quick" "$CMD"
  else
    gate_run
    if gate_green; then emit "$(greenword)" kernel-gate "$GATE_TXT" "$CMD"
    else emit RED kernel-gate "$GATE_TXT; red: $(grep -E '^T[0-9]+a? [^:]*: FAIL' "$GATE_OUT" | cut -c1-200 | tr '\n' ';')" "$CMD"; fi
  fi
fi

if selected kernel-rebuild; then
  CMD="bash build_s5t.sh OUT; bash build_rsn.sh OUT (in the scratch copy), sha256 against pins5t.sha256 and pinsrsn.sha256"
  if [ "$WT_MODE" = none ]; then emit "NOT RUN" kernel-rebuild "the water cube's module and kernel_rsn.wasm rebuilt: $WT_WHY" "$CMD"
  elif [ "$QUICK" = 1 ]; then emit "NOT RUN" kernel-rebuild "the rebuilds: over a minute, skipped by --quick" "$CMD"
  else
    kcopy
    mkdir -p "$SCR/out"
    (cd "$KCOPY" && PATH="$WT_PATH" slot bash build_s5t.sh "$SCR/out/kernel_s5t.wasm") >"$SCR/build_s5t.out" 2>&1; r1=$?
    (cd "$KCOPY" && PATH="$WT_PATH" slot bash build_rsn.sh "$SCR/out/kernel_rsn.wasm") >"$SCR/build_rsn.out" 2>&1; r2=$?
    w1="$(pin "$KERNEL/pins5t.sha256" kernel_s5t.wasm)"; w2="$(pin "$KERNEL/pinsrsn.sha256" kernel_rsn.wasm)"
    g1="$( [ -f "$SCR/out/kernel_s5t.wasm" ] && sha "$SCR/out/kernel_s5t.wasm" || echo none)"
    g2="$( [ -f "$SCR/out/kernel_rsn.wasm" ] && sha "$SCR/out/kernel_rsn.wasm" || echo none)"
    txt="kernel_s5t.wasm (the water cube's module) rebuilt to $g1, committed $w1; kernel_rsn.wasm rebuilt to $g2, committed $w2"
    if [ "$r1" = 0 ] && [ "$r2" = 0 ] && [ -n "$w1" ] && [ "$g1" = "$w1" ] && [ -n "$w2" ] && [ "$g2" = "$w2" ]; then
      emit "$(greenword)" kernel-rebuild "$txt" "$CMD"
    else emit RED kernel-rebuild "$txt (exits $r1, $r2)" "$CMD"; fi
  fi
fi

# ---------------------------------------------------------------- the tests can fail
# One fault at a time, each its own slot command (a build, then the gate on it), as plantsrsn.mjs makes them:
# node plantsrsn.mjs --build-only NAME writes build/plantrsn_NAME/, then gatersn.mjs reads the planted module
# (or, for a one-byte fault, --from that directory). Caught as plantsrsn.mjs reads it: the gate reached its last
# line, exit 1 and a test red. The control is the gate on the committed module, green before any verdict is read.
if selected plants; then
  CMD="for each fault of plantsrsn.mjs: node plantsrsn.mjs --build-only NAME, then node gatersn.mjs on build/plantrsn_NAME, each through the slot (in the scratch copy)"
  if [ "$PLANTS" != 1 ]; then emit "NOT RUN" plants "the kernel's planted faults: about 50 minutes, run with --plants" "$CMD"
  elif [ "$QUICK" = 1 ]; then emit "NOT RUN" plants "the kernel's planted faults: over a minute, skipped by --quick" "$CMD"
  elif [ "$WT_MODE" = none ]; then emit "NOT RUN" plants "the kernel's planted faults: $WT_WHY" "$CMD"
  elif ! have node; then emit "NOT RUN" plants "the kernel's planted faults: node is not on PATH" "$CMD"
  else
    gate_run
    if ! gate_green; then emit RED plants "the kernel's planted faults: the control is not green, no verdict read ($GATE_TXT)" "$CMD"
    else
      kcopy
      PD="$SCR/plants"; mkdir -p "$PD"
      mapfile -t PNAMES < <(sed -nE "s/^  \['([a-z0-9_]+)', '.*/\1/p" "$KCOPY/plantsrsn.mjs")
      caught=0; missed=""; seen=" "
      for nm in "${PNAMES[@]}"; do
        (cd "$KCOPY" && PATH="$WT_PATH" slot node plantsrsn.mjs --build-only "$nm") >"$PD/$nm.build" 2>&1; brc=$?
        if [ "$brc" != 0 ]; then missed="$missed $nm (build exit $brc)"; continue; fi
        if [ -f "$KCOPY/build/plantrsn_$nm/kernel_rsn.wasm" ]; then garg=("build/plantrsn_$nm/kernel_rsn.wasm"); else garg=(--from "build/plantrsn_$nm"); fi
        (cd "$KCOPY" && PATH="$WT_PATH" slot node gatersn.mjs "${garg[@]}") >"$PD/$nm.gate" 2>&1; grc=$?
        reds="$(sed -nE 's/^(T[0-9]+a?) [^:]*: FAIL.*/\1/p' "$PD/$nm.gate" | tr '\n' ' ')"
        if [ "$grc" = 1 ] && grep -qE '^rsn kernel gates: [0-9]+/[0-9]+$' "$PD/$nm.gate" && [ -n "$reds" ]; then
          caught=$((caught + 1)); for t in $reds; do seen="$seen$t "; done
        else missed="$missed $nm (exit $grc, red ${reds:-none})"; fi
      done
      tests="$(sed -nE 's/^(T[0-9]+a?) [^:]*: (PASS|FAIL).*/\1/p' "$GATE_OUT" | tr '\n' ' ')"
      never=""; for t in $tests; do [[ "$seen" == *" $t "* ]] || never="$never $t"; done
      total="${#PNAMES[@]}"
      txt="the kernel's planted faults: $caught/$total caught, each its own slot command (outputs in $PD)${never:+; no fault turns$never red}"
      if [ "$total" -gt 0 ] && [ "$caught" = "$total" ] && [ -z "$never" ]; then emit "$(greenword)" plants "$txt" "$CMD"
      else emit RED plants "$txt; missed:${missed:- none}" "$CMD"; fi
    fi
  fi
fi

# ---------------------------------------------------------------- the gradient is right
GRAD_OUT="$SCR/gradient.out"; GRAD_RC=""
gradient_run() {
  if [ -z "$GRAD_RC" ] && [ -n "${SCORECARD_GRADIENT_OUT:-}" ]; then
    # the tests' hook: a made output of the test and its exit code, read without cargo
    cp "${SCORECARD_GRADIENT_OUT%%:*}" "$GRAD_OUT"; GRAD_RC="${SCORECARD_GRADIENT_OUT##*:}"
  fi
  if [ -z "$GRAD_RC" ]; then
    (cd "$ENGINE" && slot env RUSTC_WRAPPER= CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
      cargo test --release -p holon-reason-train --test gradient -- --nocapture --test-threads=1) >"$GRAD_OUT" 2>&1
    GRAD_RC=$?
  fi
}
CMD_GRAD="cargo test --release -p holon-reason-train --test gradient -- --nocapture --test-threads=1"
if selected gradient; then
  if [ -z "${SCORECARD_GRADIENT_OUT:-}" ] && ! have cargo; then emit "NOT RUN" gradient "whole-gradient check: cargo is not on PATH" "$CMD_GRAD"
  elif [ -z "${SCORECARD_GRADIENT_OUT:-}" ] && [ "$QUICK" = 1 ]; then emit "NOT RUN" gradient "whole-gradient check: over a minute with its build, skipped by --quick" "$CMD_GRAD"
  else
    gradient_run
    worst="$(sed -nE 's/^(.*): worst relative error at h = 0\.004 over three directions: (\S+)$/\2 \1/p' "$GRAD_OUT" | sort -g | tail -1)"
    over="$(sed -nE 's/^(.*): worst relative error at h = 0\.004 over three directions: (\S+)$/\2/p' "$GRAD_OUT" | awk '$1 + 0 >= 0.01' | wc -l)"
    k="$(grep -c 'worst relative error at h = 0.004' "$GRAD_OUT")"
    warm="$(sed -nE 's/^(arm [a-z0-9]+): worst relative error at h = 0\.004 over three directions: (\S+)$/\2 \1/p' "$GRAD_OUT" | sort -g | tail -1)"
    txt="whole-gradient directional check, $k checks (every arm, F1's engine, the scales and angles): worst ${worst:-none}; worst of the whole arms ${warm:-none}; bar under 0.01"
    if [ "$GRAD_RC" = 0 ] && [ "$k" -gt 0 ] && [ "$over" = 0 ] && grep -qE '^test result: ok\. [0-9]+ passed; 0 failed' "$GRAD_OUT"; then emit GREEN gradient "$txt" "$CMD_GRAD"
    else emit RED gradient "$txt; $over at or over 0.01 (exit $GRAD_RC)" "$CMD_GRAD"; fi
  fi
fi
if selected v6-shape; then
  if [ -z "${SCORECARD_GRADIENT_OUT:-}" ] && ! have cargo; then emit "NOT RUN" v6-shape "v6's shape against RATCHET's engine: cargo is not on PATH" "$CMD_GRAD"
  elif [ -z "${SCORECARD_GRADIENT_OUT:-}" ] && [ "$QUICK" = 1 ]; then emit "NOT RUN" v6-shape "v6's shape against RATCHET's engine: skipped by --quick" "$CMD_GRAD"
  else
    gradient_run
    loss="$(grep -oE "loss: RATCHET's engine.*" "$GRAD_OUT" | head -1)"
    grad="$(grep -E '^gradient: largest difference' "$GRAD_OUT" | head -1)"
    txt="v6's shape against RATCHET's engine: ${loss:-no loss line}; ${grad:-no gradient line}; bound 2^-12 relative (the test's)"
    rel="$(sed -nE "s/^loss: RATCHET's engine .*relative difference (\S+)$/\1/p" <<<"$loss")"
    if [ "$GRAD_RC" = 0 ] && grep -qE '^test result: ok\. [0-9]+ passed; 0 failed' "$GRAD_OUT" && [ -n "$rel" ] && lt "$rel" 0.000244140625; then emit GREEN v6-shape "$txt" "$CMD_GRAD"
    else emit RED v6-shape "$txt (exit $GRAD_RC)" "$CMD_GRAD"; fi
  fi
fi

# ---------------------------------------------------------------- the script stands here
if selected f1; then
  CMD="read of --f1-log: 'F1 sS step 1500: B bits a character' or 'F2 arm v6 sS step 1500: B ...', |B - 1.6539| <= 0.030"
  if [ -z "$F1LOG" ]; then emit "NOT RUN" f1 "F1, the plain shape by the ported script: no log given with --f1-log" "$CMD"
  elif [ ! -f "$F1LOG" ]; then emit "NOT RUN" f1 "F1: $F1LOG is absent" "$CMD"
  else
    rows="$(sed -nE 's/^(F1|F2 arm v6) s([0-9]+) step ([0-9]+): ([0-9.]+) bits a character.*/\2 \3 \4/p' "$F1LOG")"
    if [ -z "$rows" ]; then emit "NOT RUN" f1 "F1: $F1LOG holds no score line (the run has not ended)" "$CMD"
    else
      ok=1; txt=""
      while read -r s st b; do
        d="$(awk -v b="$b" 'BEGIN { d = b - 1.6539; if (d < 0) d = -d; printf "%.4f", d }')"
        txt="$txt seed $s step $st: $b (|B - 1.6539| = $d);"
        if [ "$st" != 1500 ] || ! le "$d" 0.030; then ok=0; fi
      done <<<"$rows"
      if [ "$ok" = 1 ]; then emit GREEN f1 "F1 within 0.030 of 1.6539:$txt" "$CMD"
      else emit RED f1 "F1 not within 0.030 of 1.6539 at step 1500:$txt" "$CMD"; fi
    fi
  fi
fi

# ---------------------------------------------------------------- the beat pays; per weight and per second
F2S="$HERE/f2stats.mjs"
LOGARGS=(); for d in "${LOGS[@]+"${LOGS[@]}"}"; do LOGARGS+=(--logs "$d"); done
BEAT_N=0; BEAT_ANS=""
if selected beat || selected cost; then
  if [ "${#LOGS[@]}" -gt 0 ] && have node; then
    PAIRED="$(node "$F2S" paired "${LOGARGS[@]}" --x a --y b --steps 1500 2>&1)"
    BEAT_N="$(sed -nE 's/^  n = ([0-9]+) \(.*/\1/p' <<<"$PAIRED")"; BEAT_N="${BEAT_N:-0}"
    BEAT_ANS="$(sed -nE 's/^answer: //p' <<<"$PAIRED")"
    BEAT_NUM="no seed paired"
    [ "$BEAT_N" -gt 0 ] && BEAT_NUM="mean d $(sed -nE 's/^  mean d = //p' <<<"$PAIRED"), twice the standard error $(sed -nE 's/^  twice the standard error = //p' <<<"$PAIRED"); scores $(sed -nE 's/^  seed ([0-9]+): b_X = (\S+), b_Y = (\S+),.*/s\1 a \2 b \3/p' <<<"$PAIRED" | tr '\n' ';')"
    # the unended runs this read waits on: arms (a) and (b), seeds 1 to 5, the 1,500-step recipe
    UNENDED="$(grep -cE '^not ended: .* \(arm [ab] s[1-5], 1500 steps of 1500,' <<<"$PAIRED")"
    UNWORD="$( [ "$UNENDED" = 1 ] && echo "1 run of (a) or (b) on seeds 1 to 5 not ended" || echo "$UNENDED runs of (a) or (b) on seeds 1 to 5 not ended")"
  fi
fi
if selected beat; then
  CMD="node f2stats.mjs paired ${LOGARGS[*]} --x a --y b --steps 1500"
  if [ "${#LOGS[@]}" = 0 ]; then emit "NOT RUN" beat "the beat pays: no run logs given with --logs" "$CMD"
  elif ! have node; then emit "NOT RUN" beat "the beat pays: node is not on PATH" "$CMD"
  elif [ "$BEAT_N" -lt 5 ]; then
    emit "NOT RUN" beat "the beat pays: n of 5 seeds: $BEAT_N of 5 seeds paired ($UNWORD); so far: ${BEAT_ANS:-none}; $BEAT_NUM" "$CMD"
  elif [[ "$BEAT_ANS" == *") at 1500 is under ("* ]]; then emit GREEN beat "the beat pays: $BEAT_ANS; $BEAT_NUM" "$CMD"
  else emit RED beat "the beat pays: $BEAT_ANS; $BEAT_NUM" "$CMD"; fi
fi
if selected cost; then
  CMD="node f2stats.mjs runs ${LOGARGS[*]} (numbers and seconds a step from the logs)$( [ "$QUICK" = 0 ] && have cargo && echo '; cargo run --release -p holon-reason-train --example f2 -- count')"
  if [ "${#LOGS[@]}" = 0 ] || ! have node; then emit "NOT RUN" cost "per weight and per second: no run logs given with --logs, or no node" "$CMD"
  else
    RUNS="$(node "$F2S" runs "${LOGARGS[@]}" 2>&1)"
    # the seeds 1 to 5 both arms ended at 1,500 steps
    tab="$(sed -nE 's/^ended: arm ([ab]) s([1-5]) recipe 1500: (\S+) bits a character, (\S+) s a step, ([0-9]+) numbers .*/\1 \2 \3 \4 \5/p' <<<"$RUNS")"
    cnt="$(awk '{ k[$2] = k[$2] + ($1 == "a" ? 1 : 2) } END { n = 0; for (s in k) if (k[s] == 3) n++; print n }' <<<"$tab")"
    read -r sa sb na nb <<<"$(awk '{ k[$2] = k[$2] + ($1 == "a" ? 1 : 2); t[$1 " " $2] = $4; c[$1] = $5 }
      END { for (s in k) if (k[s] == 3) { A += t["a " s]; B += t["b " s]; n++ } if (n) printf "%.4f %.4f %s %s\n", A / n, B / n, c["a"], c["b"]; else print "none none " c["a"] " " c["b"] }' <<<"$tab")"
    fc=""
    if [ "$QUICK" = 0 ] && have cargo; then
      fc="$( (cd "$ENGINE" && slot env RUSTC_WRAPPER= CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo run -q --release -p holon-reason-train --example f2 -- count) 2>/dev/null | sed -nE 's/^arm +([ab]): +([0-9]+) numbers.*/\1 \2/p' | tr '\n' ' ')"
      fc="; f2 count: ${fc:-none}"
    fi
    per="$(awk '{ k[$2] = k[$2] + ($1 == "a" ? 1 : 2); t[$1 " " $2] = $4 } END { for (s = 1; s <= 5; s++) if (k[s] == 3) printf " s%d (a) %s (b) %s;", s, t["a " s], t["b " s] }' <<<"$tab")"
    per="${per%;}"
    load="${LOADNOTE:+; seconds taken under: $LOADNOTE}"
    txt="per weight and per second: (a) ${na:-?} numbers, (b) ${nb:-?}$fc; seconds a step, mean over the $cnt seeds both arms ended: (a) $sa, (b) $sb; on each seed:${per:- none}$load; bits: ${BEAT_ANS%%; n of 5 seeds*}"
    if [ "$cnt" -lt 5 ]; then emit "NOT RUN" cost "$txt; n of 5 seeds: $cnt of 5 seeds" "$CMD"
    elif [[ "$BEAT_ANS" == *") at 1500 is under ("* ]] && le "$sa" "$(awk -v b="$sb" 'BEGIN { printf "%.6f", b * 1.05 }')"; then emit GREEN cost "$txt; (a)'s seconds at most (b)'s times 1.05" "$CMD"
    else emit RED cost "$txt; the claim is (a) under (b) on bits with (a)'s seconds at most (b)'s times 1.05" "$CMD"; fi
  fi
fi

# ---------------------------------------------------------------- the reader is right
if selected reader-digests; then
  CMD="sha256sum -c SCRIPTS.sha256 (in reader_a and in reader_b)"
  txt=""; ok=1
  for au in reader_a reader_b; do
    o="$(cd "$HERE/$au" && sha256sum -c SCRIPTS.sha256 2>&1)"; rc=$?
    k="$(grep -c ': OK$' <<<"$o")"; t="$(grep -c ': ' <<<"$o")"
    txt="$txt $au $k of $t OK;"
    [ "$rc" = 0 ] && [ "$k" -gt 0 ] || ok=0
  done
  if [ "$ok" = 1 ]; then emit GREEN reader-digests "the reader's scripts by digest:$txt" "$CMD"; else emit RED reader-digests "the reader's scripts by digest:$txt" "$CMD"; fi
fi
reader_run() { # author dir, work dir
  local R="$1" W="$2"
  mkdir -p "$W/out" && cd "$W" || return 1
  slot node "$R/fit.mjs" synth --kind planted --seed 52534E504C4E5431 --useed 52534E4259545031 --N 256 --out out/planted &&
  slot node "$R/fit.mjs" synth --kind null --seed 52534E4E554C4C31 --useed 52534E4259544E31 --N 256 --out out/null1 &&
  slot node "$R/fit.mjs" synth --kind null --seed 52534E4E554C4C32 --useed 52534E4259544E32 --N 256 --out out/null2 &&
  slot node "$R/fit.mjs" t6 --planted out/planted --null out/null1 --label T6 --out out/t6 &&
  slot node "$R/fit.mjs" charts --set out/null1 --setname V6D --ctx out/null1/windows.ctx --stage 0 --ks 12 --label T8 --out out/t8_charts_null1 &&
  slot node "$R/fit.mjs" charts --set out/null2 --setname DS --ctx out/null2/windows.ctx --stage 0 --ks 12 --label T8 --out out/t8_charts_null2 &&
  slot node "$R/fit.mjs" m1 --v6d out/null1 --ds out/null2 --ctx out/null1/windows.ctx --stage 0 --charts-v6d out/t8_charts_null1 --charts-ds out/t8_charts_null2 --seed 52534E4348525431 --ks 12 --label T8 --out out/t8_m1 &&
  slot node "$R/fit.mjs" m4a --v6d out/null1 --ds out/null2 --ctx out/null1/windows.ctx --stage 0 --chart-v6d out/t8_charts_null1_S12.chart --chart-ds out/t8_charts_null2_S12.chart --spread-v6d out/t8_charts_null1_spread.f64 --spread-ds out/t8_charts_null2_spread.f64 --shuffle-seed 52534E5348554631 --label T8 --out out/t8_m4a
}
if selected reader-outputs; then
  CMD="fit.mjs synth (planted, null1, null2), t6, charts x2, m1, m4a for each author (reader.md section 2); every jsonl line but kind \"time\" compared by bytes"
  if ! have node; then emit "NOT RUN" reader-outputs "the reader's outputs: node is not on PATH" "$CMD"
  elif [ "$QUICK" = 1 ] && [ -z "${SCORECARD_READER_OUTS:-}" ]; then emit "NOT RUN" reader-outputs "the reader's outputs: about three minutes an author, skipped by --quick" "$CMD"
  else
    if [ -n "${SCORECARD_READER_OUTS:-}" ]; then
      # the tests' hook: two output directories already written, compared without the runs
      OA="${SCORECARD_READER_OUTS%%:*}"; OB="${SCORECARD_READER_OUTS##*:}"; ra=0; rb=0
    else
      OA="$SCR/reader_a/out"; OB="$SCR/reader_b/out"
      rm -rf "${SCR:?}/reader_a" "${SCR:?}/reader_b"
      (reader_run "$HERE/reader_a" "$SCR/reader_a") >"$SCR/reader_a.out" 2>&1 & pa=$!
      (reader_run "$HERE/reader_b" "$SCR/reader_b") >"$SCR/reader_b.out" 2>&1 & pb=$!
      wait $pa; ra=$?; wait $pb; rb=$?
    fi
    if [ "$ra" != 0 ] || [ "$rb" != 0 ]; then
      emit RED reader-outputs "the reader's outputs: a run failed (reader_a exit $ra, reader_b exit $rb; $SCR/reader_[ab].out)" "$CMD"
    else
      rep="$(node - "$OA" "$OB" <<'EOF'
const fs = require('fs'), path = require('path');
const [A, B] = process.argv.slice(2);
const files = ['planted', 'null1', 'null2', 't6', 't8_charts_null1', 't8_charts_null2', 't8_m1', 't8_m4a'].map((f) => `${f}.jsonl`);
const keep = (d, f) => fs.readFileSync(path.join(d, f), 'utf8').split('\n').filter((l) => l && JSON.parse(l).kind !== 'time');
// two values side by side; two lists by the items one holds and the other does not
const show = (a, b) => {
  if (Array.isArray(a) && Array.isArray(b)) {
    const sa = a.map((x) => JSON.stringify(x)), sb = b.map((x) => JSON.stringify(x));
    return `reader_a ${a.length} items, reader_b ${b.length}; reader_a alone: ${sa.filter((x) => !sb.includes(x)).join(' ') || 'none'}; reader_b alone: ${sb.filter((x) => !sa.includes(x)).join(' ') || 'none'}`;
  }
  return `reader_a ${JSON.stringify(a).slice(0, 200)}; reader_b ${JSON.stringify(b).slice(0, 200)}`;
};
const eq = [], ne = [];
let lines = 0, lineEq = 0;
for (const f of files) {
  const a = keep(A, f), b = keep(B, f);
  let bad = a.length === b.length ? [] : [`${f}: ${a.length} lines against ${b.length}`];
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    lines++;
    if (a[i] === b[i]) lineEq++;
    else {
      const ja = JSON.parse(a[i]), jb = JSON.parse(b[i]);
      const keys = [...new Set([...Object.keys(ja), ...Object.keys(jb)])].filter((k) => JSON.stringify(ja[k]) !== JSON.stringify(jb[k]));
      bad.push(`${f} line ${i + 1} (kind ${ja.kind}) differs in ${keys.map((k) => `${k} (${show(ja[k], jb[k])})`).join(', ')}`);
    }
  }
  (bad.length ? ne : eq).push(...(bad.length ? bad : [f]));
}
const named = (d) => {
  const t6 = keep(d, 't6.jsonl').map(JSON.parse).find((o) => o.kind === 't6') ?? {};
  const m1 = keep(d, 't8_m1.jsonl').map(JSON.parse).filter((o) => o.kind === 'm1');
  const m4 = keep(d, 't8_m4a.jsonl').map(JSON.parse).filter((o) => o.word);
  const planted = t6.word === 'GREEN' && t6.S12 === 'CLOSED' && t6.m4a === 'BEAT-LAW';
  const refused = m1.length > 0 && m1.every((o) => o.word !== 'CLOSED') && m4.length > 0 && m4.every((o) => o.word === 'NOT-THE-LAW');
  return { planted, refused, say: `planted ${t6.S12 ?? '?'}/${t6.m4a ?? '?'}/${t6.word ?? '?'}, null m1 ${m1.map((o) => `${o.name} ${o.word}`).join(' ')}, m4a ${m4.map((o) => o.word).join(' ')}` };
};
const na = named(A), nb = named(B);
console.log(JSON.stringify({ ok: ne.length === 0 && na.planted && na.refused && nb.planted && nb.refused,
  text: `${lineEq} of ${lines} lines equal by bytes (the time lines left out); equal: ${eq.join(', ')}${ne.length ? `; NOT equal: ${ne.join('; ')}` : ''}; reader_a: ${na.say}; reader_b: ${nb.say}; the planted set named ${na.planted && nb.planted ? 'by both' : 'NOT by both'}, the null refused ${na.refused && nb.refused ? 'by both' : 'NOT by both'}` }));
EOF
)"
      if [ -z "$rep" ]; then emit RED reader-outputs "the reader's outputs: the comparison did not run" "$CMD"
      else
        okr="$(node -e 'console.log(JSON.parse(process.argv[1]).ok)' "$rep")"
        txt="$(node -e 'console.log(JSON.parse(process.argv[1]).text)' "$rep")"
        if [ "$okr" = true ]; then emit GREEN reader-outputs "the reader's outputs: $txt" "$CMD"; else emit RED reader-outputs "the reader's outputs: $txt" "$CMD"; fi
      fi
    fi
  fi
fi

# ---------------------------------------------------------------- the kernel process alone
if selected kernel-alone; then
  emit "NOT RUN" kernel-alone "the kernel process alone under a byte-pair table's bits on text it was not fitted on: M6 is owed (REASON.md part 6, line M6); no run and no instrument for it on this branch" "none"
fi

# ---------------------------------------------------------------- reproducible
if selected data; then
  CMD="sha256sum of --valid and --score against $(basename "$CRATE")/ORIGIN.sha256"
  if [ -z "$VALID" ] || [ -z "$SCORE" ]; then emit "NOT RUN" data "the data's digests: --valid and --score not both given" "$CMD"
  elif [ ! -f "$VALID" ] || [ ! -f "$SCORE" ]; then emit "NOT RUN" data "the data's digests: a file is absent ($VALID, $SCORE)" "$CMD"
  else
    pv="$(awk '$2 == "TinyStories-valid.txt" { print $1 }' "$CRATE/ORIGIN.sha256")"
    ps="$(awk '$2 == "TinyStories-train.txt[80000000..82000000]" { print $1 }' "$CRATE/ORIGIN.sha256")"
    gv="$(sha "$VALID")"; gs="$(sha "$SCORE")"
    txt="the data's digests: TinyStories-valid.txt $gv (pinned $pv); the scoring text $gs (pinned $ps)"
    if [ -n "$pv" ] && [ "$gv" = "$pv" ] && [ -n "$ps" ] && [ "$gs" = "$ps" ]; then emit GREEN data "$txt" "$CMD"; else emit RED data "$txt" "$CMD"; fi
  fi
fi
if selected same-logs; then
  CMD="every step line's bits and the final score of each --same pair compared"
  if [ "${#SAME[@]}" = 0 ]; then emit "NOT RUN" same-logs "the same seed gives the same losses: no pair given with --same" "$CMD"
  else
    ok=1; txt=""; open=0
    for ((i = 0; i < ${#SAME[@]}; i += 2)); do
      l1="${SAME[$i]}"; l2="${SAME[$((i + 1))]}"
      if [ ! -f "$l1" ] || [ ! -f "$l2" ]; then ok=0; txt="$txt $l1 / $l2: a file is absent;"; continue; fi
      s1="$(grep -E '^(arm \S+|full) s[0-9]+ step [0-9]+ ' "$l1" | sed -E 's/ \|g\|.*//')"
      s2="$(grep -E '^(arm \S+|full) s[0-9]+ step [0-9]+ ' "$l2" | sed -E 's/ \|g\|.*//')"
      f1="$(grep -E 'bits a character' "$l1" | tail -1 | sed -E 's/.*: ([0-9.]+) bits a character.*/\1/')"
      f2="$(grep -E 'bits a character' "$l2" | tail -1 | sed -E 's/.*: ([0-9.]+) bits a character.*/\1/')"
      k="$(grep -c . <<<"$s1")"
      if [ -z "$f1" ] || [ -z "$f2" ]; then
        # a run that has not ended: its step lines so far are compared, line for line, up to the shorter
        n1="$(grep -c . <<<"$s1")"; n2="$(grep -c . <<<"$s2")"; m=$(( n1 < n2 ? n1 : n2 ))
        if [ "$(head -n "$m" <<<"$s1")" = "$(head -n "$m" <<<"$s2")" ]; then open=1; txt="$txt $(basename "$l1") / $(basename "$l2"): a run has not ended (score ${f1:-none} against ${f2:-none}), its first $m step lines equal;"
        else ok=0; txt="$txt $(basename "$l1") / $(basename "$l2"): step lines DIFFER in the first $m, a run has not ended;"; fi
      elif [ -n "$s1" ] && [ "$s1" = "$s2" ] && [ -n "$f1" ] && [ "$f1" = "$f2" ]; then txt="$txt $(basename "$l1") = $(basename "$l2"): $k step lines equal, score $f1 = $f2;"
      else ok=0; txt="$txt $(basename "$l1") / $(basename "$l2"): step lines $( [ "$s1" = "$s2" ] && echo equal || echo DIFFER), score ${f1:-none} against ${f2:-none};"; fi
    done
    if [ "$ok" = 1 ] && [ "$open" = 1 ]; then emit "NOT RUN" same-logs "the same seed gives the same losses: a run has not ended:$txt" "$CMD"
    elif [ "$ok" = 1 ]; then emit GREEN same-logs "the same seed gives the same losses:$txt" "$CMD"; else emit RED same-logs "the same seed gives the same losses:$txt" "$CMD"; fi
  fi
fi
if selected same-weights; then
  CMD="sha256sum of each --same-weights pair"
  if [ "${#SAMEW[@]}" = 0 ]; then emit "NOT RUN" same-weights "the same weights: no pair given with --same-weights" "$CMD"
  else
    ok=1; txt=""
    for ((i = 0; i < ${#SAMEW[@]}; i += 2)); do
      w1="${SAMEW[$i]}"; w2="${SAMEW[$((i + 1))]}"
      if [ ! -f "$w1" ] || [ ! -f "$w2" ]; then ok=0; txt="$txt $w1 / $w2: a file is absent;"; continue; fi
      d1="$(sha "$w1")"; d2="$(sha "$w2")"
      txt="$txt $w1 $d1, $w2 $d2;"
      [ "$d1" = "$d2" ] || ok=0
    done
    if [ "$ok" = 1 ]; then emit GREEN same-weights "the same weights, equal digests:$txt" "$CMD"; else emit RED same-weights "the same weights, digests differ:$txt" "$CMD"; fi
  fi
fi

# ---------------------------------------------------------------- ships
if selected ships; then
  if [ "$R" = 0 ] && [ "$N" = 0 ] && [ "$G" -gt 0 ]; then
    emit GREEN ships "every line above is green: $G green${STANDIN_N:+ ($STANDIN_N of them with the stand-in)}"
  else
    emit RED ships "not every line above is green: $G green ($STANDIN_N with the stand-in), $R red, $N not run"
  fi
fi
echo "green $G, red $R, not run $N"
