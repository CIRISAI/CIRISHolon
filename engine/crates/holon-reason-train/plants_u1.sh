#!/usr/bin/env bash
# Planted faults for U1's code, text, windows and count (src/code3.rs, src/u1.rs; plan row R25).
# Each plant is applied to a scratch copy of this crate, matching its text exactly once, and the tests
# tests/code3.rs and tests/u1.rs are run through the slot wrapper. A plant is caught when any test is red.
# The copy with no plant is run first and must be green.
# usage: plants_u1.sh [scratch dir]   (cargo target: $PLANT_TARGET, default /home/user/targets/u1-plants)
set -uo pipefail
CRATE="$(cd "$(dirname "$0")" && pwd)"
ENGINE="$(cd "$CRATE/../.." && pwd)"
SCRATCH="${1:-$(mktemp -d)}"
TARGET="${PLANT_TARGET:-/home/user/targets/u1-plants}"
SLOT="${SLOT:-/home/user/sched/bin/slot}"

# name | file | text | planted text
PLANTS=(
  "the code's middle unit masked with 63|src/code3.rs|((c >> 7) & 127) as u8|((c >> 7) & 63) as u8"
  "decode accepts a unit of 128|src/code3.rs|if x >= 128 {|if x > 128 {"
  "the layout counts the window's first character|src/u1.rs|let first = k + 1;|let first = k;"
  "the layout steps a whole window, past the cut character|src/u1.rs|k = last_whole;|k = last_whole + 1;"
  "a verse kept when one script lacks it|src/u1.rs|let all_have = maps.iter().all(|let all_have = maps.iter().any("
  "the balance counts bytes in place of characters|src/u1.rs|let n = v.chars().count() + 1;|let n = v.len() + 1;"
  "John left in the training text|src/u1.rs|if !in_john {|if true {"
  "the Chinese rule applied to every script|src/u1.rs|let chinese = *name == \"Chinese\";|let chinese = true;"
  "a digest unchecked|src/u1.rs|if got != want {|if false {"
  "the balance skips a verse over budget and keeps taking later ones|src/u1.rs|if total + n > budget {|if total + n > budget { continue; } if false {"
  "the id form accepts any first part|src/u1.rs|&& p[0] == \"b\"|&& true"
  "a bare <seg> skipped, not refused|src/u1.rs|&& after != '>' && after != '/' {| {"
  "a seg tag in another case skipped|src/u1.rs|while let Some(i) = lower[pos..].find(\"<seg\") {|while let Some(i) = s[pos..].find(\"<seg\") {"
  "an attribute ending in id taken as the id|src/u1.rs|if tag[..k].chars().next_back().is_some_and(char::is_whitespace) {|if true {"
  "the code sampler wraps a short stream|src/u1.rs|assert!(len >= 4 * n,|assert!(true,"
)

# The control: the copy with no plant is green, so a red below is the plant's.
PLANTS=("none (the control)|src/u1.rs|||" "${PLANTS[@]}")
caught=0
idx=0
total=$((${#PLANTS[@]} - 1))
for p in "${PLANTS[@]}"; do
  IFS='|' read -r name file old new <<<"$p"
  copy="$SCRATCH/holon-reason-train"
  rm -rf "${copy:?}"
  mkdir -p "$copy"
  cp -r "$CRATE/Cargo.toml" "$CRATE/ORIGIN.sha256" "$CRATE/src" "$CRATE/tests" "$CRATE/examples" "$copy/"
  cp "$ENGINE/rust-toolchain.toml" "$copy/" 2>/dev/null || true
  printf '\n[workspace]\n' >>"$copy/Cargo.toml"
  body="$(cat "$copy/$file"; printf x)"
  body="${body%x}"
  if [ -z "$old" ]; then
    idx=$((idx + 1)); log="$SCRATCH/plant_$idx.log"
    if (cd "$copy" && SLOTS=2 "$SLOT" env RUSTC_WRAPPER= CARGO_TARGET_DIR="$TARGET" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
      cargo test --release --test code3 --test u1 -- --test-threads=1) >"$log" 2>&1; then
      echo "control green"; continue
    fi
    echo "CONTROL RED: see $log"; exit 2
  fi
  n=$(grep -cF -- "$old" "$copy/$file")
  if [ "$n" -ne 1 ]; then
    echo "PLANT TEXT MATCHES $n TIMES: $name"
    exit 2
  fi
  printf '%s' "${body/"$old"/"$new"}" >"$copy/$file"
  if cmp -s "$CRATE/$file" "$copy/$file"; then
    echo "PLANT NOT APPLIED: $name"
    exit 2
  fi
  idx=$((idx + 1))
  log="$SCRATCH/plant_$idx.log"
  (cd "$copy" && SLOTS=2 "$SLOT" env RUSTC_WRAPPER= CARGO_TARGET_DIR="$TARGET" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
    cargo test --release --test code3 --test u1 -- --test-threads=1) >"$log" 2>&1
  rc=$?
  if [ "$rc" -ne 0 ]; then
    red=$(grep -E '^test .* FAILED$' "$log" | sed 's/^test //; s/ \.\.\. FAILED$//' | tr '\n' ' ')
    [ -z "$red" ] && red="(does not build)"
    echo "caught: $name -- red: $red"
    caught=$((caught + 1))
  else
    echo "MISSED: $name"
  fi
done
echo "$caught of $total plants caught"
[ "$caught" -eq "$total" ]
