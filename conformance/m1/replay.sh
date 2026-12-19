#!/usr/bin/env bash
# M1 replay: run each line of conformance/m1/MANIFEST.tsv, one at a time under nice -n 19, and compare its output
# with the committed record byte for byte (compare = bytes), byte for byte after the elapsed-time fields are removed
# (notime), byte for byte with the record's body once its leading # header is removed (body), and in every case look for the digits the paper quotes (the quoted column).
#
# Usage:
#   M1_PY=<python with numpy, sympy, scipy> M1_TARGET=<cargo target dir> M1_OUT=<log dir> conformance/m1/replay.sh [--build] [--pass N] [--only ID[,ID...]]
#
#   --build   builds the Rust drivers first (release; CLAUDE.md's build line) into M1_TARGET
#   --pass N  the pass number (logs go to M1_OUT/passN); run it twice, --pass 1 and --pass 2, and compare
#   --only    a comma-separated list of manifest ids
#   M1_SKIP   lines recorded as not run, with the reason: "id=reason;id=reason" (for a line over the hour, per CLAUDE.md)
#
# Each line appends one row to M1_OUT/results.tsv:
#   id pass ran exit seconds log_sha256 record_cmp quoted_found quoted_total missing
# ran: yes, n/a (a module with no output) or "no: <reason>". Lines run in the manifest's order (shortest first).
set -u
here="$(cd "$(dirname "$0")" && pwd)"
R="$(cd "$here/../.." && pwd)"
MAN="$here/MANIFEST.tsv"
PASS=1; ONLY=""; BUILD=0
while [ $# -gt 0 ]; do
  case "$1" in
    --pass) PASS="$2"; shift 2;;
    --only) ONLY=",$2,"; shift 2;;
    --build) BUILD=1; shift;;
    *) echo "unknown argument $1" >&2; exit 2;;
  esac
done
: "${M1_OUT:?set M1_OUT to a log directory outside the repository}"
: "${M1_TARGET:?set M1_TARGET to the cargo target directory}"
PY="${M1_PY:-}"
MR1="$M1_TARGET/release/moving_read1"
EX="$M1_TARGET/release/examples"
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MKL_NUM_THREADS=1 PYTHONHASHSEED=0 PYTHONDONTWRITEBYTECODE=1

if [ "$BUILD" = 1 ]; then
  ( cd "$R/engine" && RUSTC_WRAPPER= CARGO_TARGET_DIR="$M1_TARGET" CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 \
      cargo build --release -p holon-closure --bin moving_read1 --example offset1 --example mass_period1 \
      --example period_speeds1 --example held_reads1 --example held_reads1b --example beat_cycle1 --example held_charge1 --example periods32_census \
    && RUSTC_WRAPPER= CARGO_TARGET_DIR="$M1_TARGET" CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 \
      cargo build --release -p holon-unify --example three_families1 --example sixteen_forced ) || { echo "build failed" >&2; exit 1; }
fi

D="$M1_OUT/pass$PASS"
mkdir -p "$D"
RES="$M1_OUT/results.tsv"
[ -f "$RES" ] || printf 'id\tpass\tran\texit\tseconds\tlog_sha256\trecord_cmp\tquoted_found\tquoted_total\tmissing\n' > "$RES"
notime() { sed -E 's/ *\([0-9]+(\.[0-9]+)? ?s\)//g; s/ *\[[0-9]+(\.[0-9]+)?s\]//g; s/time [0-9]+(\.[0-9]+)?s//g; s/[0-9]+(\.[0-9]+)? s(,|\)| elapsed)/<t>\2/g; s/^seconds:? [0-9]+(\.[0-9]+)?$/seconds <t>/' "$1"; }
digest() { shasum -a 256 "$1" | cut -c1-64; }

grep -v '^#' "$MAN" | tail -n +2 | while IFS=$'\t' read -r id paper tier cites computes cmd srcs srcsha reads record recsha compare quoted est; do
  [ -n "$ONLY" ] && case "$ONLY" in *",$id,"*) ;; *) continue;; esac
  row() { printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$id" "$PASS" "$1" "$2" "$3" "$4" "$5" "$6" "$7" "$8" >> "$RES"; }
  if [ "$cmd" = "-" ]; then row "n/a" "-" "-" "-" "-" "-" "-" "module, no output"; continue; fi
  reason=""
  case ";${M1_SKIP:-};" in *";$id="*) r="${M1_SKIP#*$id=}"; reason="no: ${r%%;*}";; esac
  case "$cmd" in *'$PY'*) [ -z "$PY" ] && reason="no: M1_PY not set (needs numpy, sympy, scipy)";; esac
  case "$cmd" in *'$MR1'*) [ -x "$MR1" ] || reason="no: $MR1 not built (--build)";; esac
  case "$cmd" in *'$EX/'*) b=$(printf '%s' "$cmd" | sed -E 's/.*\$EX\/([a-z0-9_]+).*/\1/'); [ -x "$EX/$b" ] || reason="no: $EX/$b not built (--build)";; esac
  [ "$record" != "-" ] && [ ! -f "$R/$record" ] && reason="no: record $record missing"
  if [ -n "$reason" ]; then row "$reason" "-" "-" "-" "-" "-" "-" "-"; echo "$id: $reason"; continue; fi
  W="$D/$id.work"; rm -rf "${W:?}"; mkdir -p "$W"
  log="$D/$id.log"
  t0=$(date +%s)
  ( cd "$W" && export R PY MR1 EX && eval "nice -n 19 bash -c '$cmd'" ) < /dev/null > "$log" 2> "$D/$id.err"
  ex=$?
  secs=$(( $(date +%s) - t0 ))
  sha=$(digest "$log")
  if [ "$record" = "-" ]; then cmpres="no record"
  elif [ "$compare" = "bytes" ]; then cmp -s "$log" "$R/$record" && cmpres="equal" || cmpres="differs"
  elif [ "$compare" = "body" ]; then cmp -s "$log" <(sed '/^#/d' "$R/$record" | sed '1{/^$/d;}') && cmpres="equal to the record's body (its # header removed)" || cmpres="differs"
  else
    if cmp -s <(notime "$log") <(notime "$R/$record"); then
      cmp -s "$log" "$R/$record" && cmpres="equal" || cmpres="equal apart from elapsed times"
    else cmpres="differs"; fi
  fi
  found=0; total=0; missing=""
  if [ "$quoted" != "-" ]; then
    rest="$quoted"
    while [ -n "$rest" ]; do
      q="${rest%% ;; *}"; [ "$q" = "$rest" ] && rest="" || rest="${rest#* ;; }"
      total=$((total + 1))
      if grep -qF -- "$q" "$log"; then found=$((found + 1)); else missing="${missing:+$missing | }$q"; fi
    done
  fi
  row "yes" "$ex" "$secs" "$sha" "$cmpres" "$found" "$total" "${missing:--}"
  echo "$id: exit $ex, ${secs}s, record: $cmpres, quoted $found/$total"
done
