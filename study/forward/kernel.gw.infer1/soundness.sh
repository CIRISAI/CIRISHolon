#!/usr/bin/env bash
# kernel.gw.infer1 (GW-INFER-1), read step: the code checks behind SOUNDNESS.tsv.
# Run from the CIRISHolon worktree root:
#   bash study/forward/kernel.gw.infer1/soundness.sh <cirisstudy checkout> <ratchet checkout> [<dir of regenerated GW cores>]
# Read-only: it hashes, greps and asks git; it builds nothing, runs no engine and writes nothing.
# Output: one tab-separated line a check: id, check, result (OK / DIFF / MISSING / INFO).
set -u
STUDY="${1:?cirisstudy path}"; RATCHET="${2:?ratchet path}"; CORES="${3:-}"
K=engine/kernel
out() { printf '%s\t%s\t%s\n' "$1" "$2" "$3"; }
sha() { sha256sum "$1" 2>/dev/null | cut -d' ' -f1; }
eq() { if [ "$2" = "$3" ]; then out "$1" "$4" "OK $2"; else out "$1" "$4" "DIFF have=${2:-none} want=$3"; fi; }
anc() { if git merge-base --is-ancestor "$2" "$3" 2>/dev/null; then out "$1" "$2 ancestor of $3" OK; else out "$1" "$2 ancestor of $3" "NOT-ANCESTOR-OR-SHALLOW"; fi; }
thm() { # id file line name
  local l; l=$(sed -n "$3p" "lean/CIRISHolon/$2")
  if printf '%s' "$l" | grep -q -- "$4"; then out "$1" "$2:$3 names $4" OK; else out "$1" "$2:$3 names $4" "DIFF: $l"; fi; }

# --- lane GW: the frozen contract and its runs
out G0 "git shallow" "$(git rev-parse --is-shallow-repository) head=$(git rev-parse --short HEAD)"
out G1 "SPEC_GOLDWORM.md commits on HEAD's history" "$(git log --format=%h -- $K/SPEC_GOLDWORM.md | tr '\n' ' ')"
d=$(git diff --stat 7e69974d HEAD -- $K/SPEC_GOLDWORM.md | wc -l); [ "$d" = 0 ] && out G2 "SPEC_GOLDWORM.md unchanged since freeze 7e69974d" OK || out G2 "SPEC_GOLDWORM.md unchanged since freeze 7e69974d" "DIFF"
for c in fe0e288c 32329c37 2cae9599 0c986002 65953260; do anc G3 7e69974d $c; done
anc G4 32329c37 2cae9599
p=$(git cat-file -p ee8e3fba2 2>/dev/null | sed -n 's/^parent //p'); out G5 "parent of ee8e3fba2 (main's lane-log commit) per commit object" "${p:-none}"
anc G5b ee8e3fba2 HEAD
eq G6 "$(sha $K/gw.wasm)" 319939cf24901a455ad4d87ce4cda6444ae80c9194be1417806e786475e2a9c6 "gw.wasm sha256 vs STEP3_RECORD.md:20 (319939cf...a9c6)"
out G6b "gw.wasm bytes" "$(stat -c %s $K/gw.wasm)"
eq G7 "$(sha $K/kernel.wasm)" ce5ead1d0b121d3c5351a825c99e1a3970541ad2377969e153b81969bdf657d8 "kernel.wasm sha256 vs join record (landing_gates_summary.txt:2)"
out G7b "kernel.wasm bytes" "$(stat -c %s $K/kernel.wasm)"
eq G7c "$(git show 65953260:$K/kernel.wasm 2>/dev/null | sha256sum | cut -d' ' -f1)" 56f255def12449fe90380b6c679fe9935b36ca018ad804cbb9880ca782145c89 "kernel.wasm at step 3 (65953260) vs STEP3_RECORD.md:20 (56f255de...5c89)"
for f in 56f255def12449fe90380b6c679fe9935b36ca018ad804cbb9880ca782145c89 ce5ead1d0b121d3c5351a825c99e1a3970541ad2377969e153b81969bdf657d8 319939cf24901a455ad4d87ce4cda6444ae80c9194be1417806e786475e2a9c6; do
  [ -f $K/certified/$f.wasm ] && out G8 "certified/$f.wasm" present || out G8 "certified/$f.wasm" MISSING; done
out G9 "lane files changed since step 3 (65953260)" "$(git diff --stat 65953260 HEAD -- $K/gw.wasm $K/src/g0_goldworm.wat $K/gategw.mjs $K/plantsgw.mjs $K/pinsgw.json $K/pinsgw.sha256 engine/crates/holon-kernel-ref/src/goldworm.rs engine/vendor/trace_engine $K/build_gw.sh | tail -1)"
out G9b "gategw.mjs/plantsgw.mjs diff since step 3" "$(git diff 65953260 HEAD -- $K/gategw.mjs $K/plantsgw.mjs | grep -c '^[-+][^-+]') changed lines (page count 1206 to 1786)"
python3 - "$K" <<'PY'
import json,sys
k=sys.argv[1]
j=json.load(open(k+'/pinsgw.json'))
s={l.split()[1]:l.split()[0] for l in open(k+'/pinsgw.sha256') if l.strip()}
n=bad=0
def walk(o):
    global n,bad
    if isinstance(o,dict):
        if 'file' in o and 'sha256' in o:
            n+=1; bad+= s.get(o['file'])!=o['sha256']
        for v in o.values(): walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
walk(j)
print("G10\tpinsgw.json file digests equal pinsgw.sha256\t%s %d entries, %d differ, %d sha256 lines"%("OK" if bad==0 and n==len(s) else "DIFF",n,bad,len(s)))
print("G10b\tpinsgw.json FIT32\t"+str(j.get("gw-fit")))
PY
miss=0; for f in $(awk '{print $2}' $K/pinsgw.sha256); do [ -f $K/$f ] || miss=$((miss+1)); done
out G11 "pinsgw.sha256's 19 files present in the tree" "$miss missing (generated outputs, not committed)"
for l in gw0_ruling1 gw0_step2 gw4_gw gw4_kernel gategw_hw gategw_hs; do out G12 "gate_gw/logs/$l.log EXACT lines" "$(grep -c EXACT $K/gate_gw/logs/$l.log 2>/dev/null || echo MISSING)"; done
out G13 "gate_gw/logs/plantsgw.log CAUGHT lines" "$(grep -c CAUGHT $K/gate_gw/logs/plantsgw.log) ; last: $(grep -h 'every plant' $K/gate_gw/logs/plantsgw.log | tail -1)"
out G14 "GOLDWORM_RESULTS.md / registry kernel.goldworm_traced.json" "$( [ -f $K/GOLDWORM_RESULTS.md ] && echo present || echo absent ) / $( [ -f standard/registry/kernel.goldworm_traced.json ] && echo present || echo absent )"
eq G15 "$(sha engine/vendor/trace_engine/src/lib.rs)" ce888a5e3c1f2939e1a1ed9d43fc83eceb6009ab89d1fe8c77b140f2731c8eb0 "vendored trace_engine lib.rs vs SPEC_GOLDWORM.md:159"
eq G16 "$(sha engine/vendor/trace_engine/Cargo.toml)" 1bc5d4ae86000ac3d003382c7028ecec62901942cb4e43bcb78ed56f95be71dc "vendored trace_engine Cargo.toml vs SPEC_GOLDWORM.md:160"
if [ -n "$CORES" ]; then
  while read -r name want file; do eq G17 "$(sha "$CORES/$file")" "$want" "regenerated $name vs gate_gw/logs/gwcore.log"; done < <(sed -n 's/^\([A-Z0-9_]*\): .*sha256 \([0-9a-f]\{64\}\)  \(.*\)$/\1 \2 \3/p' $K/gate_gw/logs/gwcore.log)
fi

# --- the repository's audit on the stakes (read-only)
for s in $K/SPEC_GOLDWORM.md $K/KBENCH1_STAKE.md conformance/omega/TRACE_FRAME1_STAKE.md; do
  v=$(python3 -B Audit/prereg_audit.py "$s" 2>&1 | grep -E '^(ADMITTED|REFUSED)' | head -1); out A1 "prereg_audit $s" "${v:-no verdict}"; done

# --- KBENCH-1: stake before runs
for a in 3c0b45f2b 7ac241e43 7a79b388d; do anc K1 $a b18d21ba8; done; anc K1 3c0b45f2b ba44d9de0
d=$(git diff --stat 3c0b45f2b HEAD -- $K/KBENCH1_STAKE.md | wc -l); out K2 "KBENCH1_STAKE.md unchanged since 3c0b45f2b" "$([ "$d" = 0 ] && echo OK || echo DIFF)"
anc K3 fb9b25a2 b18d21ba8
out K4 "kernel.wasm changed since KBENCH1 run 2's kernel fb9b25a2" "$(git diff --stat fb9b25a2 HEAD -- $K/kernel.wasm | tail -1)"
for f in run1_2026-12-04.log run2_2026-12-04.log run2_2026-12-04.json.gz; do [ -f $K/kbench/runs/$f ] && out K5 "kbench/runs/$f" present || out K5 "kbench/runs/$f" MISSING; done

# --- proofs: theorem at file:line, import, no sorry
thm L1 Read.lean 67 'def read'; thm L1 Read.lean 73 read_axis; thm L1 Read.lean 79 read_across; thm L1 Read.lean 94 read_read
thm L1 Read.lean 118 read_order_adj; thm L1 Read.lean 126 read_order
thm L1 ReadAny.lean 345 readMat; thm L1 ReadAny.lean 349 readMat_mulVec; thm L1 ReadAny.lean 369 readMat_three; thm L1 ReadAny.lean 375 read_three
thm L1 ReadAny.lean 397 dot_unit_axis; thm L1 ReadAny.lean 406 readMat_unnormalised; thm L1 ReadAny.lean 419 read_unnormalised_three; thm L1 ReadAny.lean 432 read_unnormalised
thm L1 Paid2.lean 61 read_kernel_order; thm L1 Paid2.lean 143 read_tier_error; thm L1 Paid2.lean 178 tier_diagram_exact; thm L1 Paid2.lean 215 ordered_sum_error; thm L1 Paid2.lean 254 light_read_error
thm L1 Object.lean 59 Closed; thm L1 Object.lean 71 closed_iff_fiber_invariant; thm L1 Object.lean 91 nonfactoring_iff_not_closed; thm L1 Object.lean 112 sum_perturb_le
thm L1 Tier.lean 41 stack; thm L1 Tier.lean 65 rate_agree
for m in Read ReadAny Paid2 Object Tier StraightLine ReadStack; do
  i=$(grep -n "^import CIRISHolon.$m\$" lean/CIRISHolon.lean | head -1 | cut -d: -f1); s=$(grep -c -w sorry lean/CIRISHolon/$m.lean); a=$(grep -c '^axiom ' lean/CIRISHolon/$m.lean)
  out L2 "lean/CIRISHolon/$m.lean imported, sorry, axiom" "import line ${i:-NONE}; sorry $s; axiom $a"; done

# --- Study records
for f in study/forward/land.all_2026_12_18.join; do out S1 "study.py check $f" "$(python3 "$STUDY/format/study.py" check "$f" 2>&1 | tail -1)"; done
out S1b "study.py kernel_gates record" "$(python3 "$STUDY/format/study.py" check study/forward/land.all_2026_12_18.join 2>&1 | grep -E '[[:space:]]land.all_2026_12_18.join.kernel_gates$')"
eq S2 "$(sha study/forward/land.all_2026_12_18.join/evidence/landing_gates_summary.txt)" ba1ec0ffcbfbd96a13853de88b93e78ad9afc8860ae481adb206298593228575 "landing_gates_summary.txt vs kernel_gates record's ground"
out S3 "study.py check ratchet store" "$(python3 "$STUDY/format/study.py" check "$STUDY/fields/models/ratchet/store" 2>&1 | tail -1)"
out S3b "ratchet store CAL1/CALQ1/PATH1 records" "$(python3 "$STUDY/format/study.py" check "$STUDY/fields/models/ratchet/store" 2>&1 | grep -E '(kindscope\.(cal1|path1)|phone_engine\.calq1)' | awk '{print $1}' | sort | uniq -c | tr '\n' ' ')"
out S4 "study.py check holon store" "$(python3 "$STUDY/format/study.py" check "$STUDY/fields/nature/holon/store" 2>&1 | tail -1)"
out S4b "holon store records naming goldworm" "$(grep -l -i goldworm "$STUDY"/fields/nature/holon/store/records/* 2>/dev/null | wc -l)"
out S5 "cirisstudy head" "$(git -C "$STUDY" rev-parse HEAD)"

# --- RATCHET at its head
out R0 "ratchet head, shallow, commits" "$(git -C "$RATCHET" rev-parse HEAD) $(git -C "$RATCHET" rev-parse --is-shallow-repository) $(git -C "$RATCHET" rev-list --count HEAD)"
for c in d60123e7 87d8e38 695dd352 ffe486c5; do out R0b "ratchet object $c" "$(git -C "$RATCHET" cat-file -t $c 2>/dev/null || echo absent-from-clone)"; done
TE=$RATCHET/experiments/trace_engine
eq R1 "$(sha $TE/src/lib.rs)" ce888a5e3c1f2939e1a1ed9d43fc83eceb6009ab89d1fe8c77b140f2731c8eb0 "ratchet trace_engine lib.rs vs SPEC_GOLDWORM.md:159"
eq R1 "$(sha $TE/Cargo.toml)" 1bc5d4ae86000ac3d003382c7028ecec62901942cb4e43bcb78ed56f95be71dc "ratchet trace_engine Cargo.toml vs :160"
eq R1 "$(sha $TE/src/bin/trace.rs)" 5f8c86ac2990840a643962ae04e7e4bf416b2c93d644709abc9832d516ade9a4 "ratchet trace.rs vs :161"
eq R1 "$(sha $TE/tests/wasm_vs_native.mjs)" 7f3ee5632004bf6817ec497c60efcacfeb30293e2c72942630e4d4fe836b99e7 "ratchet wasm_vs_native.mjs vs :162"
eq R1 "$(sha $RATCHET/experiments/kindscope/ABG1_AMENDMENT_1.md)" 2efd492cc0c158ca9c997901488b313c799027f871e92092bd185212c634caf7 "ratchet ABG1_AMENDMENT_1.md vs :163"
eq R1 "$(sha $RATCHET/experiments/phone_engine/src/lib.rs)" 6511b0a6b921d973af068ab0453a18d4b633c3c5c96eaa4ae37c0ed5a3c41959 "ratchet phone_engine lib.rs vs :166"
for f in PATH1_RESULTS.md:77a9300b5cf35ab5813d26cc679958e90463e00776520f995c2cc8e67bfc1b38 OBJECT_DESIGN.md:893edc986203a3d85e1cff33eeda1e4e9403395213b39bed6fe2de843a42457a; do
  eq R1 "$(sha $RATCHET/experiments/kindscope/${f%%:*})" "${f#*:}" "ratchet ${f%%:*} vs SPEC_GOLDWORM section 2"; done
out R2 "PREREG_ABG1.sha256 -c" "$(cd $RATCHET/experiments/kindscope && sha256sum -c PREREG_ABG1.sha256 2>/dev/null | tr '\n' ';')"
out R2b "ABG1_AMENDMENT_1.md names the new lib.rs digest" "$(grep -c 'ce888a5e3c1f2939e1a1ed9d43fc83eceb6009ab89d1fe8c77b140f2731c8eb0' $RATCHET/experiments/kindscope/ABG1_AMENDMENT_1.md) line(s)"
out R3 "PREREG_CALQ1.sha256 -c" "$(cd $RATCHET/experiments/phone_engine && sha256sum -c PREREG_CALQ1.sha256 2>&1 | tr '\n' ';')"
out R4 "PREREG_CAL1.sha256 -c (paths from repo root)" "$(cd $RATCHET && sha256sum -c experiments/kindscope/PREREG_CAL1.sha256 2>&1 | tr '\n' ';')"
W=31729a9deb9160b045d399e2775c18972ab7ed7465eb8411b05eb801b3753521
eq R5 "$(sha $RATCHET/experiments/kindscope/vendor/goldworm-v6/model.safetensors)" $W "vendor model.safetensors vs vendor README.md:21, goldworm.py:24, build_site.py:10"
eq R5 "$(sha $RATCHET/docs/kindscope/workbench/model.safetensors)" $W "workbench model.safetensors vs the same"
out R5b "model.safetensors bytes" "$(stat -c %s $RATCHET/experiments/kindscope/vendor/goldworm-v6/model.safetensors)"
out R5c "digest stated in vendor README / goldworm.py / build_site.py" "$(grep -c $W $RATCHET/experiments/kindscope/vendor/goldworm-v6/README.md) / $(grep -c $W $RATCHET/experiments/kindscope/vendor/goldworm-v6/goldworm.py) / $(grep -c $W $RATCHET/experiments/kindscope/wasm/build_site.py)"
out R5d "upstream/ states the weights digest" "$(grep -c $W $RATCHET/experiments/kindscope/vendor/goldworm-v6/upstream/* | tr '\n' ' ')"
for f in CAL1_RESULTS.md wasm/cal_result.json wasm/parity_result.txt PREREG_ABG1.md HOLD.md abg_export.py; do [ -f $RATCHET/experiments/kindscope/$f ] && out R6 "ratchet kindscope/$f" present || out R6 "ratchet kindscope/$f" MISSING; done
out R6b "ratchet ABG1 results file in tree" "$(git -C "$RATCHET" ls-tree -r --name-only HEAD | grep -c -i 'ABG1_RESULTS')"
