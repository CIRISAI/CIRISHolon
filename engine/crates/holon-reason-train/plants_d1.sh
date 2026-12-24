#!/usr/bin/env bash
# D1's planted faults (src/d1.rs). Each is applied to a scratch copy of this crate, its text matched exactly once,
# and tests/d1.rs run on the copy through the slot wrapper; a plant is caught when any test is red.
# usage: plants_d1.sh <cargo target dir> <scratch dir>
# Set D1_SOURCE to the source's path to run the real-file test in each copy as well.
set -uo pipefail
T="${1:?target dir}"; S="${2:?scratch dir}"
HERE="$(cd "$(dirname "$0")" && pwd)"
SLOT=(env SLOTS=2 /home/user/sched/bin/slot)

# replace FILE OLD NEW: exactly one match of OLD, else exit 1.
replace() {
  node -e '
    const fs = require("fs");
    const [f, a, b] = process.argv.slice(1);
    const s = fs.readFileSync(f, "utf8");
    const n = s.split(a).length - 1;
    if (n !== 1) { console.error("plant text matched " + n + " times in " + f); process.exit(1); }
    fs.writeFileSync(f, s.replace(a, () => b));
  ' "$1" "$2" "$3"
}

caught=0; total=0
plant() {
  local name="$1" old="$2" new="$3"
  total=$((total + 1))
  local d="$S/$name"
  rm -rf "${d:?}"; mkdir -p "$d"
  cp -r "$HERE/src" "$HERE/tests" "$HERE/examples" "$HERE/Cargo.toml" "$HERE/ORIGIN.sha256" "$d/"
  cp "$HERE/../../rust-toolchain.toml" "$d/" 2>/dev/null || true
  printf '\n[workspace]\n' >> "$d/Cargo.toml"
  if [ "$name" != control ]; then
    if ! replace "$d/src/d1.rs" "$old" "$new"; then echo "$name NOT APPLIED"; return; fi
    cmp -s "$d/src/d1.rs" "$HERE/src/d1.rs" && { echo "$name NOT APPLIED"; return; }
  fi
  local out
  out=$(cd "$d" && "${SLOT[@]}" env RUSTC_WRAPPER= CARGO_TARGET_DIR="$T" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
        cargo test --release --test d1 -- --test-threads=1 2>&1)
  local red
  red=$(echo "$out" | grep -E '^test .* FAILED$' | sed 's/^test //; s/ \.\.\. FAILED$//' | tr '\n' ' ')
  if echo "$out" | grep -qE '^test result: FAILED|error(\[E[0-9]+\])?:'; then
    echo "$name CAUGHT (red: ${red:-build})"; caught=$((caught + 1))
  else
    echo "$name MISSED"
  fi
}

# The copy with no plant must be green, or no red below means anything.
total=-1; plant control "" "" >/dev/null
if [ "$caught" -ne 0 ]; then echo "the unplanted copy is red: stop"; exit 1; fi
echo "control GREEN"; total=0

plant last_entry_dropped \
  'for k in 0..heads.len() {' \
  'for k in 0..heads.len().saturating_sub(1) {'
plant headword_twice \
  '        c.entries_kept += 1;
' \
  '        c.entries_kept += 1;
        if k == 0 { out.extend_from_slice(line.as_bytes()); out.push(b'"'"'\n'"'"'); }
'
plant next_entry_joined \
  'i == 0 || is_blank(lines[i - 1]) || upper_unmarked(lines[i + 1]).starts_with(first)' \
  'i == 0 || is_blank(lines[i - 1]) || first.is_empty()'
plant header_as_entry \
  '    c.headword_lines = heads.len();' \
  '    if let Some(h) = heads.first_mut() { h.0 = 0; }
    c.headword_lines = heads.len();'
plant crs_left_in \
  "let l = match raw.strip_suffix('\\r') {" \
  'let l = match None::<&str> {'
plant digest_unchecked \
  '    if got != sha_hex {' \
  '    if false && got != sha_hex {'

plant second_defn_dropped \
  '        let mut defs = String::new();
        for (kind, ls) in &blocks {' \
  '        let mut defs = String::new();
        let mut seen_defn = false;
        for (kind, ls) in &blocks {
            if *kind == Kind::Defn { if seen_defn { continue; } seen_defn = true; }'
plant marks_any_neighbour \
  'if i > 0 && ch[i - 1].is_alphabetic() && j < ch.len() && ch[j].is_alphabetic() {' \
  'if true {'
plant sense_three_digits \
  'if i == 0 || i > 2 {' \
  'if i == 0 || i > 3 {'
plant headword_two_spaces_allowed \
  'if !is_caps(l) || l.contains("  ") ||' \
  'if !is_caps(l) ||'
plant syn_colon_comma_dropped \
  'first.starts_with("Syn.") || first.starts_with("Syn:") || first.starts_with("Syn,")' \
  'first.starts_with("Syn.")'

plant other_digest_walked \
  '    if sha_hex != SOURCE_SHA256 {' \
  '    if false {'
plant other_length_walked \
  '    if src.len() != SOURCE_LEN {' \
  '    if false {'

echo "$caught of $total plants caught"
[ "$caught" -eq "$total" ]
