#!/usr/bin/env bash
# FIRST-HEAT-3 amendments 2 and 3: every plant of arm B3, run before any gate is read. Each fragment plant is a one-line change to
# a copy of src/ built into its own module; each host plant is fh3t.mjs's --plant switch. Records to $1 (one file per plant) and
# one summary line per plant: CAUGHT when the gate it must turn red is red.
# usage: fh3t_plants.sh <records_dir> <scratch_dir>
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
K="$(cd "$HERE/.." && pwd)"
REC="$(realpath -m "$1")"; SCR="$(realpath -m "$2")"
mkdir -p "$REC" "$SCR"
git -C "$K" show 95270a45:engine/kernel/kernel.wasm > "$SCR/old_certified.wasm"   # XT0 (c)'s old module, fetched here (it was a manual step)
F=f0_tensorx.wat

mk() { # name: copy src/ into $SCR/<name>/src
  local d="$SCR/$1"; rm -rf "${d:?}"; mkdir -p "$d/src"; cp "$K"/src/*.wat "$d/src/"
}
build() { # name -> $SCR/<name>/kernel.wasm
  (cd "$K" && ./build.sh "$SCR/$1/src" "$SCR/$1/kernel.wasm" > "$SCR/$1/build.txt" 2>&1)
}
edit() { # name, file, old, new: one literal replacement, which must occur exactly once
  node -e '
    const fs = require("fs"); const [f, o, n] = process.argv.slice(1);
    const t = fs.readFileSync(f, "utf8"); const c = t.split(o).length - 1;
    if (c !== 1) { console.error("plant edit: " + c + " matches in " + f); process.exit(3); }
    fs.writeFileSync(f, t.replace(o, n));' "$SCR/$1/src/$2" "$3" "$4"
}
verdict() { # name, gate pattern, file
  if grep -q "$2.*RED" "$3"; then echo "$1 CAUGHT ($2 red): $(grep -m1 "$2.*RED" "$3" | cut -c1-200)"; else echo "$1 MISSED ($2 not red)"; fi
}

# TP-T1a: the matter-era momentum p_n = p1 n^(-2/3), n^(1/3) by 64 Newton steps from y = n
mk TP-T1a
edit TP-T1a $F '(local $j i32)' '(local $j i32) (local $y f64) (local $k i32)'
edit TP-T1a $F '(local.set $p (f64.div (local.get $p1) (f64.sqrt (local.get $nf))))' \
'(local.set $y (local.get $nf)) (local.set $k (i32.const 0))
    (block $nd (loop $nl (br_if $nd (i32.ge_s (local.get $k) (i32.const 64)))
      (local.set $y (f64.div (f64.add (f64.mul (f64.const 2.0) (local.get $y)) (f64.div (local.get $nf) (f64.mul (local.get $y) (local.get $y)))) (f64.const 3.0)))
      (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $nl)))
    (local.set $p (f64.div (local.get $p1) (f64.mul (local.get $y) (local.get $y))))'
build TP-T1a
node "$HERE/fh3t.mjs" gates "$SCR/TP-T1a/kernel.wasm" > "$REC/TP-T1a.txt" || true
echo "TP-T1a $(grep -c '^G-T1.*RED' "$REC/TP-T1a.txt") of 3 G-T1 rungs red"; verdict TP-T1a "G-T1" "$REC/TP-T1a.txt"

# TP-T1b: friction (1 - p) on both amplitudes after each step
mk TP-T1b
edit TP-T1b $F '    (local.set $bi (local.get $bi2))' \
'    (local.set $bi (local.get $bi2))
    (local.set $ar (f64.mul (local.get $ar) (f64.sub (f64.const 1.0) (local.get $p))))
    (local.set $ai (f64.mul (local.get $ai) (f64.sub (f64.const 1.0) (local.get $p))))
    (local.set $br (f64.mul (local.get $br) (f64.sub (f64.const 1.0) (local.get $p))))
    (local.set $bi (f64.mul (local.get $bi) (f64.sub (f64.const 1.0) (local.get $p))))'
build TP-T1b
node "$HERE/fh3t.mjs" gates "$SCR/TP-T1b/kernel.wasm" > "$REC/TP-T1b.txt" || true
echo "TP-T1b $(grep -c '^G-T1.*RED' "$REC/TP-T1b.txt") of 3 G-T1 rungs red"; verdict TP-T1b "G-T1" "$REC/TP-T1b.txt"

# XT-P1: p_(n+1) applied on the step from n
mk XT-P1
edit XT-P1 $F '(f64.sqrt (local.get $nf))' '(f64.sqrt (f64.add (local.get $nf) (f64.const 1.0)))'
build XT-P1
node "$HERE/fh3t.mjs" xt "$SCR/XT-P1/kernel.wasm" "$K/pinst.json" > "$REC/XT-P1.txt" || true
node "$HERE/fh3t.mjs" gates "$SCR/XT-P1/kernel.wasm" >> "$REC/XT-P1.txt" || true
verdict XT-P1 "XT1" "$REC/XT-P1.txt"; verdict XT-P1 "G-T1" "$REC/XT-P1.txt"

# XT-P2 (amendment 3): the n_end <= 2^24 test removed
mk XT-P2
edit XT-P2 $F '(f64.le (local.get $ne) (f64.const 16777216.0))' '(i32.const 1)'
build XT-P2
node "$HERE/fh3t.mjs" xt "$SCR/XT-P2/kernel.wasm" "$K/pinst.json" > "$REC/XT-P2.txt" || true
verdict XT-P2 "XT2" "$REC/XT-P2.txt"

# XT-P3a: an import added (a fragment that sorts before 00_memory.wat)
mk XT-P3a
printf '(import "env" "plant" (func $fh3_plant_import))\n' > "$SCR/XT-P3a/src/000_import.wat"
build XT-P3a
node "$HERE/fh3t.mjs" xt "$SCR/XT-P3a/kernel.wasm" "$K/pinst.json" > "$REC/XT-P3a.txt" || true
verdict XT-P3a "XT3" "$REC/XT-P3a.txt"

# XT-P3b: a memory.grow in a dead function
mk XT-P3b
printf '\n(func $fh3_plant_dead (drop (memory.grow (i32.const 1))))\n' >> "$SCR/XT-P3b/src/$F"
build XT-P3b
node "$HERE/fh3t.mjs" xt "$SCR/XT-P3b/kernel.wasm" "$K/pinst.json" > "$REC/XT-P3b.txt" || true
verdict XT-P3b "XT3" "$REC/XT-P3b.txt"

# XT-P4: one constant of an earlier fragment changed (L1_C1's last hex digit)
mk XT-P4
edit XT-P4 b1_table_l1.wat '(f64.const 0x1.555555555554cp-5)' '(f64.const 0x1.555555555554dp-5)'
build XT-P4
mkdir -p "$SCR/XT-P4/old"; cp "$SCR/XT-P4/src/"*.wat "$SCR/XT-P4/old/"; rm "$SCR/XT-P4/old/$F"
(cd "$K" && ./build.sh "$SCR/XT-P4/old" "$SCR/XT-P4/old.wasm" > /dev/null)
{ echo "XT0 (b) plant: module without f0 $(sha256sum "$SCR/XT-P4/old.wasm" | cut -c1-16)... against 488faa8aaea2e4f7...: $( [ "$(sha256sum "$SCR/XT-P4/old.wasm" | cut -c1-64)" = 488faa8aaea2e4f77d7a1d5f323349764bf65ac4e775610dcfe15e13c33ebf35 ] && echo GREEN || echo RED)";
  node "$HERE/fh3t.mjs" xt0c "$SCR/old_certified.wasm" "$SCR/XT-P4/kernel.wasm" || true; } > "$REC/XT-P4.txt"
verdict XT-P4 "XT0 (b)" "$REC/XT-P4.txt"; verdict XT-P4 "XT0 (c)" "$REC/XT-P4.txt"

# XT-P5 (amendment 4): a second file changed under engine/kernel/src, committed in a scratch detached worktree of HEAD
WT="$SCR/XT-P5-tree"
git -C "$K" worktree remove --force "$WT" 2>/dev/null || true
git -C "$K" worktree add -q --detach "$WT" HEAD
printf ";; XT-P5 plant line\n" >> "$WT/engine/kernel/src/00_memory.wat"
git -C "$WT" -c user.name=plant -c user.email=plant@localhost commit -q -am "XT-P5 plant (scratch, detached)"
bash "$WT/engine/kernel/gate_s1x/fh3t_gates.sh" "$SCR/XT-P5-rec" "$SCR/XT-P5-scr" "${FH3_REF:?}" > /dev/null 2>&1 || true
cp "$SCR/XT-P5-rec/XT0.txt" "$REC/XT-P5.txt"
git -C "$K" worktree remove --force "$WT"
verdict XT-P5 "XT0 (a)" "$REC/XT-P5.txt"

# host plants
for P in TP-H1 TP-H2 TP-T2 TP-T3; do
  node "$HERE/fh3t.mjs" gates "$K/kernel.wasm" --plant "$P" > "$REC/$P.txt" || true
done
verdict TP-H1 "G-H1" "$REC/TP-H1.txt"; verdict TP-H2 "G-H2" "$REC/TP-H2.txt"
verdict TP-T2 "G-T2" "$REC/TP-T2.txt"; verdict TP-T3 "G-T3" "$REC/TP-T3.txt"
echo "PLANTS DONE"
