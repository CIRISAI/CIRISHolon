#!/usr/bin/env bash
# GW0, provenance (engine/kernel/SPEC_GOLDWORM.md section 11). Prints every row and every red row; exit 1 if any is red.
#   gw0.sh [vendored dir] [scratch archive dir] [referee binary ...]
# RATCHET's objects are read from its git directory only (git -C "$RATCHET_GIT" archive / diff), never its working tree.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
ENGINE="$(cd "$HERE/../.." && pwd)"
RATCHET_GIT="${RATCHET_GIT:-/home/emoore/RATCHET}"
BOUND=d60123e7a470be807dff9fabbf7c593a759352a3
FROZEN=ab9fe18397f7d82e4872ebdf3f762f7b5c572407
VENDOR="${1:-$ENGINE/vendor/trace_engine}"
ARCHIVE="${2:-/home/emoore/CIRISHolon/.claude/gw-scratch/ratchet_d60123e7/experiments/trace_engine}"
shift 2 2>/dev/null || shift $#
BINS=("$@")
LIB=ce888a5e3c1f2939e1a1ed9d43fc83eceb6009ab89d1fe8c77b140f2731c8eb0
TOML=1bc5d4ae86000ac3d003382c7028ecec62901942cb4e43bcb78ed56f95be71dc
TRACE=5f8c86ac2990840a643962ae04e7e4bf416b2c93d644709abc9832d516ade9a4
WVN=7f3ee5632004bf6817ec497c60efcacfeb30293e2c72942630e4d4fe836b99e7
red=0
row() { # name, file, expected
  local got; got="$(sha256sum "$2" 2>/dev/null | cut -c1-64)"
  if [ "$got" = "$3" ]; then echo "GW0 row: $1 sha256 $got equal"; else echo "GW0 RED row: $1 sha256 ${got:-missing}, expected $3"; red=1; fi
}
echo "GW0: RATCHET git directory $RATCHET_GIT/.git, commit $(git -C "$RATCHET_GIT" rev-parse "$BOUND^{commit}" 2>/dev/null)"
row "vendored lib.rs" "$VENDOR/src/lib.rs" "$LIB"
row "vendored Cargo.toml" "$VENDOR/Cargo.toml" "$TOML"
row "archive lib.rs" "$ARCHIVE/src/lib.rs" "$LIB"
row "archive Cargo.toml" "$ARCHIVE/Cargo.toml" "$TOML"
row "archive trace.rs" "$ARCHIVE/src/bin/trace.rs" "$TRACE"
row "archive wasm_vs_native.mjs" "$ARCHIVE/tests/wasm_vs_native.mjs" "$WVN"
row "git object lib.rs at d60123e7" <(git -C "$RATCHET_GIT" show "$BOUND:experiments/trace_engine/src/lib.rs") "$LIB"
# the diff from the frozen commit: exactly six `fn` to `pub fn` lines in lib.rs, nothing else under experiments/trace_engine
files="$(git -C "$RATCHET_GIT" diff --name-only "$FROZEN" "$BOUND" -- experiments/trace_engine)"
if [ "$files" = "experiments/trace_engine/src/lib.rs" ]; then echo "GW0 row: ab9fe183..d60123e7 touches lib.rs only"; else echo "GW0 RED row: ab9fe183..d60123e7 touches: $files"; red=1; fi
minus="$(git -C "$RATCHET_GIT" diff -U0 "$FROZEN" "$BOUND" -- experiments/trace_engine/src/lib.rs | grep '^-' | grep -v '^---' | sed 's/^-//')"
plus="$(git -C "$RATCHET_GIT" diff -U0 "$FROZEN" "$BOUND" -- experiments/trace_engine/src/lib.rs | grep '^+' | grep -v '^+++' | sed 's/^+//')"
nm_=$(printf '%s\n' "$minus" | grep -c .); np_=$(printf '%s\n' "$plus" | grep -c .)
want="$(printf '%s\n' "$minus" | sed -E 's/^( *)fn /\1pub fn /')"
if [ "$nm_" = 6 ] && [ "$np_" = 6 ] && [ "$want" = "$plus" ]; then echo "GW0 row: the lib.rs diff is exactly six fn to pub fn lines"; else echo "GW0 RED row: the lib.rs diff is $nm_ removed, $np_ added lines, not six fn to pub fn"; red=1; fi
# each #[no_mangle] symbol of lib.rs defined at most once in each referee binary (ruling 1,
# conformance/omega/GOLDWORM_RULING1.md: the count found, 0 or 1, is printed per symbol and per binary)
for b in "${BINS[@]}"; do
  if [ ! -f "$b" ]; then echo "GW0 RED row: $(basename "$b") missing"; red=1; continue; fi
  for s in core_buf init reset step; do
    c=$(nm --defined-only "$b" 2>/dev/null | awk -v s="$s" '$3==s' | wc -l)
    if [ "$c" -le 1 ]; then echo "GW0 row: $(basename "$b") defines $s $c times (at most once)"; else echo "GW0 RED row: $(basename "$b") defines $s $c times, more than once"; red=1; fi
  done
done
if [ "$red" = 0 ]; then echo "GW0 EXACT"; else echo "GW0 RED"; exit 1; fi
