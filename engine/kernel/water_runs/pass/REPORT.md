# Line pass (machine 7): the pass heard again with its spectra kept

Issue #546. Branch `claude/water-runs-7`. The note is `water_runs/notes/PASS.md`. Build mode, no stake.

## What is built

| file | what it is |
|---|---|
| `keep.mjs` | loaded before a program of the pass (`node --import`). After the ear closes a part it reads the count's page: the 256 rows of sums, the kernel's own bins by `u_power`, the words. No file of the tree changes and no told call is added |
| `spectrum.mjs` | `bins`: the 1,024 bins of each motion from the kept sums, by the rule of `$u_shares`. `count`: the weight as main has it, and with the step right. `righted`: the shares times `y cos y / sin y`, each motion made whole again |
| `walk7.mjs` | the list: every heard unit of the pass, four processes at a time under `nice -n 19`. It holds each unit's file against the tree's by bytes, copies the spectra here and commits and pushes every ten minutes |
| `count7.mjs` | `test`, `faults`, `print`, `rows`: the count from the kept spectra two ways, the planted faults, every row, and the tree's units with the step right for `count5v.mjs readings` |
| `places7.json` | the six boxes of task 4, in the form of `places5s.json` |
| `spectra/<unit>.bin`, `.jsonl` | the kept spectra, 10,240 bytes a part, and a line a part |
| `units.tsv` | a line a unit that has ended: its steps, its three digests, its file against the tree's by bytes |

**The compact form of a spectrum is the count's 256 rows of sums.** The kernel forms its 4,096 bins from them, 32,768
bytes a part, by a window and a table of cosines. The sums are 10,240 bytes a part and hold every bin: `bins` gives
the kernel's own bins back within 7e-16 of the largest bin on the first part read. A line of the `.jsonl` holds the
gap, the step, the time between two takes, the molecules named and their bounds, the takes, the walk's temperature,
the box's side, floor and ceiling, the unit of action, the mass and the moments, and the kernel's own results.

## Task 1: the pass's module and one unit again

- `node row5s.mjs fold DIR`, then `bash build_s5n.sh kernel_row5s.wasm "" s5v --law DIR`: 1,809,553 bytes, 5,285
  pages, sha256 `05f5b9df2ec3a76895aaea8d19488632dfd328473070be0ac6c9bbcc5b3d4f5b`. It is the digest that every unit
  of `s5s_runs/` names. wasm-tools 1.240.0.
- `row/clock.json` and `row/R1.json` are copied from `s5s_runs/row/` so that every unit starts at once. R1's five
  sides are walked again in the list, and `units.tsv` says whether each is the tree's by bytes.
- The first part of `R1:21.3` (ice at 60 K, 600 molecules, 1,000 takes, 360 molecules named): the walk's temperature
  59.89760327389027 K and the kernel's four results are the tree's to the last digit.

`units.tsv` holds the verdict of each whole unit as it ends.

## Task 3: the host's first reading (one part, `R1:21.3`)

| | as main | from the kept sums | with the step right |
|---|---|---|---|
| free energy, kJ/mol | 12.411494394428507 | 12.411494394428514 | 11.9007 (−4.12%) |
| energy, kJ/mol | 16.309967970142903 | 16.309967970142917 | 15.7423 |

## What is not done

Tasks 2, 3, 4 and 5 are in work: the list is walking. Task 6 waits for the spread walk's module.
