# RETURN: second.mjs (SO10-FORCED-1, G5)

## Paths written
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs, opened.log, second_forward.tsv, second_reversed.tsv, second_plant.tsv, second_run.log (all in /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs); this RETURN.md.

## sha256
40214f5ffacf41b7cba757f4a04a05065a8f42001528385d729127254c599c04  second.mjs
b917ef27c5e565adbc26330ae16d656c011070fe7ed449235c32bd4347cc4fd9  SECOND_SPEC.md
2c91a97950afc1e4472475a986e9fd114f85805dcfd2da95c1375b7ee0af7f2a  SECOND_SPEC_AMEND2.md
0ebedda3571680e3f7bdab1f6c26c444baa566522fce2586dc5045bfdd8361b2  second_forward.tsv
0ebedda3571680e3f7bdab1f6c26c444baa566522fce2586dc5045bfdd8361b2  second_reversed.tsv
1a73f7aaa36c3651006270e0776f6a8515be2cdf90b5f8de103b12bf3632eb1d  second_plant.tsv

## Node
v26.3.0

## Commands and wall times (nice -n 19, single process; first forward run was an earlier identical run, 4s, overwritten)
nice -n 19 node /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs --order forward  > /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second_forward.tsv  # rc=0 wall=4s
nice -n 19 node /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs --order reversed  > /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second_reversed.tsv  # rc=0 wall=4s
nice -n 19 node /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs --order forward --plant drop-chirality > /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second_plant.tsv  # rc=0 wall=2s

Forward and reversed outputs byte-identical: yes (cmp).

## Ambiguities and readings
- H_k check: literally (i/2)G(2k)G(2k+1) = -Z/2 on qubit k, so with |0> = true the eigenvalue is -1/2 on true: the literal check FAILS (printed). I used |1> = true, where it passes. Group outputs were also computed under the literal mapping and are identical (printed).
- Subspace dimension: real coefficients over the 45 generators; dim = rank(all) - rank(entries between different labels), exact rank via BigInt elimination on 4x-scaled integer entries (real/imag split).
- "Keeps the label": every allowed word the root moves has the same label after; roots moving no word count as keeping. Root = ordered e_i-e_j for SM/SU5; PS and ALL: all 4 sign combos per pair. "Roots that keep K1 not K2" is printed for SM, SU5, PS and ALL (all 40).
- c3: the six SM roots with i,j in {0,1,2}, as 0/1 maps on the sixteen, against K2 projectors.
- AFC reading strings are written by state number 0..15 (so order-independent); the list is sorted.
- Reading with fifth bits; "all-allowed/all-not-allowed" tested per word with its own parity; vacuously true with no AFC.
- Random maps: mulberry32, seed 20261219, Fisher-Yates over prefixes by state number.
- Prefix scans use a hashed Gray-code scan with exact verification of hash hits; checked against the exact scan on the identity map.
- The group part does not involve states, so --order does not affect it.
- "Number of pis" classes: (beat, pis).

## Not computed
WIDE (W1, W2): not run (optional); printed as "not run".

## opened.log (full)
/private/tmp/claude-501/s/948155736116/scratchpad/so10-second-2/BRIEF.md # assignment, not a source
# loaded by harness: no file that I can name (system prompt and tool list only; no instructions file or memory index content was shown to me; the memory directory path was given but no MEMORY.md content)
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/SECOND_SPEC.md
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/SECOND_SPEC_AMEND2.md
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs # read by second.mjs at run
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs # read by second.mjs at run
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs # read by second.mjs at run
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs # read by second.mjs at run
