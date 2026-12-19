#!/bin/bash
# evidence.tsv: every version of every line L file on every branch (git log --all), sha256 of the blob, first commit, commit time
cd /Users/macmini/CIRISHolon-wt/gantt-evidence
printf 'kind\tpath\tsha256\tfirst_commit\tcommit_time\tbranches_holding_commit\tnote\n'
row() { kind="$1"; path="$2"; note="$3"
  seen=""
  for c in $(git log --all --reverse --format=%H -- "$path"); do
    blob=$(git rev-parse "$c:$path" 2>/dev/null) || continue
    case " $seen " in *" $blob "*) continue;; esac
    seen="$seen $blob"
    sha=$(git cat-file blob "$blob" | shasum -a 256 | cut -d' ' -f1)
    t=$(git show -s --format=%cI "$c")
    br=$(git branch -a --contains "$c" --format='%(refname:short)' | tr '\n' ',' | sed 's/,$//')
    printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$kind" "$path" "$sha" "$c" "$t" "$br" "$note"
  done
}
row stake conformance/unify/PARTNER_SPEED1_STAKE.md "PARTNER-SPEED-1's frozen stake; line L's gates table and line D"
row stake engine/kernel/SPEC_PARTNER_SPEED_L.md "line L's contract, tier PSL; the gates' rules as run"
row stake engine/kernel/SPEC_PARTNER_SPEED.md "tier PS's contract, section 0 names line L"
for n in 1 2 3 4; do row amendment conformance/unify/PARTNER_SPEED1_AMEND$n.md "amendment $n of the frozen stake (lines E and beside; none on line L)"; done
row amendment engine/kernel/SPEC_PARTNER_SPEED_L_AMEND1.md "amendment 1 of the contract, after G-BIT's first run"
row result conformance/unify/partner_speed1_runs/L_GATES_kernel_1.txt "log, the gates' first run"
row result conformance/unify/partner_speed1_runs/L_GATES_kernel.txt "log, the gates under amendment 1"
row log conformance/unify/partner_speed1_runs/L_FORMS_referee.txt "log, the closed forms beside"
row log conformance/unify/partner_speed1_runs/L_RATE_kernel.txt "log, the processor rate and the count"
row kept engine/crates/holon-kernel-ref/src/psl.rs "the referee"
row kept engine/crates/holon-kernel-ref/examples/psl_pins.rs "the pin writer"
row kept engine/kernel/psl/00_memory.wat "the fork's memory"
row kept engine/kernel/psl/f0_psl.wat "the fork's fragment"
row kept engine/kernel/psl/build_psl.sh "the fork's build"
row kept engine/kernel/psl/psl_sections.mjs "the section check"
row kept engine/kernel/psl/kernel_psl.wasm "the kernel fork"
row kept engine/kernel/psl/pins_psl.json "G-BIT's pins"
row kept engine/kernel/psl/psl_gates.mjs "the gate host"
row kept engine/kernel/psl/psl_rate.mjs "the rate host"
row ruling GANTT.md "GANTT row B3; no ruling of the research lead on line L found"
row kept engine/kernel/kernel_h8.wasm "the base kernel line L forks (91e5f2a6 at 2ecae604)"
