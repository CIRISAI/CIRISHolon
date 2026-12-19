# SO10-FORCED-1, the second instrument: addendum to the sheet (amendment 2; definitions only, no results)

Written 2026-12-19 by the CIRISHolon forward study (A12, the run), under amendment 2 of the stake. Unreviewed. It holds
definitions only: no count, no dimension and no expected value. The author of `second.mjs` works from
`SECOND_SPEC.md` and this addendum, and from nothing else. Where they differ, this addendum rules.

## 1. Your working directory and what your harness loads

Start your session with a working directory OUTSIDE the repository (`/Users/macmini/CIRISHolon-wt/` and everything under
it), so that no file of the repository is loaded into your context at start. Before anything else, write in
`opened.log`, after the brief's line, one line for every file your harness put into your context at start that you can
name (for example an instructions file or a memory index), each marked `# loaded by harness`. If a file on the sheet's
list "What you may not read" was loaded, stop and say so in your return; do not write the instrument.

## 2. Your own files are not forbidden

The sheet forbids "every other file in `conformance/unify/` except this one". That list does not cover the files you
write yourself in `conformance/unify/so10_forced_runs/`: `second.mjs`, `opened.log`, `second_forward.tsv`,
`second_reversed.tsv`, `second_plant.tsv` and `second_run.log`. You and your instrument may read those. Every other file
in `conformance/unify/` stays forbidden, and so does listing the contents of any folder under `conformance/unify/`
(do not run `ls`, `find` or a directory read there; write to the paths above by name). This addendum,
`conformance/unify/so10_forced_runs/SECOND_SPEC_AMEND2.md`, is allowed, like `SECOND_SPEC.md`.

## 3. The plant your instrument must accept

Replace the sheet's plant with this one. `--plant drop-chirality`: the same program with the chirality test dropped,
that is CHIRAL taken as true for every list of words, wherever CHIRAL enters (so AFC means anomaly-free wherever it is
used: the AFC readings, the chiral-zero subsets, the code plants, the reachable plant, the rule classes, the prefix maps).
Nothing else changes; the output names stay the same. Do not implement the sheet's `--plant drop-parity`.

## 4. Output

Run it three ways, each under `nice -n 19`, single process, as the sheet and your brief say: `--order forward`,
`--order reversed`, `--order forward --plant drop-chirality`.
