# Brief 40: law 8's rows and its text

Build mode. Tier S5a. Law 8 is law 7's next edition (`water_runs/notes/LAW8.md`). Its new words wait on tiers that
are in work. Its map's host and its text wait on none of them, so they are built here and gated on law 7's numbers by
bits. The words then change data alone. This file is edited in place as the build learns.

## 1. What it does
- **A pair's row holds six words**: `solve`, `limit`, `step`, `arms`, `inner`, `lag`, in 60 bytes. A triple's row
  stands as it is, 80 bytes.
- **The forming reads one line a pair**, `((((solve + limit) + step) + arms) + inner) + lag`, kJ/mol.
- **A file of words is bound to the rows' bodies** and not to their words, so the arms', the inner and the lag's
  files are laid in any order and laid again.
- **The lag goes with each nucleus's mass.** Its file holds two numbers a pair, and the head names both masses.
- **Ice's places join as draws by name**, and a draw says what its twins' logarithm is read of.
- **Law 8's text** is law 7's text on new numbers: one fragment of data in `src_s5a/`. The calls keep `k = 7`.
- **The demo**: `node gate5a.mjs`, and `node map5a.mjs --check`.
- **Exports**: none new. `kernel_s5a.wasm` has law 7's 245.
- **Not in it**, each another line's and owed by name: the solves of `inner` (S4i) and of `lag` (S4g); the walk
  with the spread kept (S5g); the count with the step right (S5c); the pass and the sheet (S5e); the crowd's level
  (S4m). The register's statement, the CI block and `CAMPAIGNS.md` are owed when law 8's own numbers are laid.

## 2. Basis and justification
| what the build stands on | number | place |
|---|---|---|
| law 7's rows | 7,837 pairs of 52 bytes, 28,085 triples of 80 | `map5s.json`, `map5s.bin` |
| law 7's record | 25,376 bytes, digest `0x7f9d1a3a6df4f7e3` | `src_s5s/9n_numbers5.wat` |
| law 7's module | 1,801,682 bytes, sha256 `bf46a337…` | `kernel_s5s.wasm`, `pins5s.sha256` |
| the forming reads a row's line @216 and no part of it | | `src_s5s/9e_form5.wat`, `map5s.mjs:236-238` |
| a pair draw of 20 twins has two rows more, its push and its energy | 19.6 MPa a kJ/mol | `FINE.md` B10 |
| the forming of all 35,922 rows | 9.4 s of a processor | `S5S_RESULTS.md`, FS7 |
| the ice line's twins scale the oxygens, each water rigid | ln 0.013335112 | machine 9, `rows/README.md` |
| their centres of mass go apart by | 0.013269 to 0.013451 a twin | the same |

The build of `kernel_s5s.wasm` by wasm-tools 1.264.0 on this machine gives the committed bytes.

## 3. Choices made here
1. **The host is a fork.** `map5a.mjs` holds every line it runs, so a planted fault is an edit of one file.
2. **A word by rule joins at 0.0.** `--add` keeps its form of six words a line. `inner` and `lag` are laid after.
3. **The binding is the SHA-256 of the rows without their words**: for each row its places, what a molecule
   meets, and its draw and flag. `node map5a.mjs --bound` prints it for the lines that write words.
4. **The lag's masses are the declared ones**, 1.00782503223 u and 15.9949146196 u, in the head as `mass`. A twin's
   centres are read with the same two numbers typed, as law 7 reads them: a draw is laid as it was drawn.
5. **A draw may say `"of": "oxygens"`.** The check then reads a twin's logarithm of the oxygens' distance. The ice
   line strains a lattice so. The kernel takes the logarithm as a number, so no instruction changes.
6. **`--lay` names the text by its folder.** Into a folder named `src_s5s` it writes law 7's two comment lines, and
   elsewhere law 8's. The data lines are one form.
7. **`kernel_s5a.wasm` is committed with law 7's numbers**, so its bytes are `kernel_s5s.wasm`'s until law 8's
   words are laid. A forming with ice's rows is on trial, in `water_runs/eight/`, and moves no committed module.
8. **The held-out places are chosen by their own bits.** A place is a twin with its place at rest, or a row alone.
   Its key is the first byte of the SHA-256 of the JSON text of its first line's coordinates. It is held out
   where that byte leaves 0 by 5. So a place stays held when the list grows.

## 4. Build, precisely
- **B1, a pair's row**, little-endian 32-bit floats: the second water's oxygen (3) and turning (4) in the first
  one's frame; `solve`, `limit`, `step`, `arms`, `inner`, `lag`; what a molecule meets; one u32, four times the
  draw's number and the flag. 60 bytes. A triple's: 14 of the bodies, `third`, `arms`, `wide`, `deep`, meets, u32.
- **B2, the room** is `FINE.md` B9's, 256 bytes a row. The line @216 is the sum of part 1 in doubles, left to
  right, over 2625.499639479163.
- **B3, `--start map5s.json`** copies each row's bytes: the body, the four words, 8 bytes of 0.0, the rest. The
  draws, the head, the source and `left` are law 7's. The head gains `mass`.
- **B4, the binding**: SHA-256 over the pairs and then the triples, each row's bytes less its words.
- **B5, the words' files**, each `{ "rows": the binding, "by": text, ... }`:
  - `--arms FILE`: `head` with `q` and three `bend`, `pairs` and `thirds`, kJ/mol a row, as `map5s.mjs` has it;
  - `--inner FILE`: `pairs`, kJ/mol a row;
  - `--lag FILE`: `pairs`, two numbers a row, kJ/mol times u: the hydrogens' sum and the oxygens' sum of
    `⟨dΨ/dX│dΨ/dX⟩/2`. The word is `fround((h / mass.H) + (o / mass.O))`. `--mass H,O` sets the head's.
  A file whose `rows` is not the binding, or whose count is not the rows', is refused and nothing is written. The
  JSON names who read `inner` and `lag` under `words`, in one order whatever the order of the calls.
- **B6, `--add FILE`** is `map5s.mjs`'s with the draw's `of`. A draw of its name takes the older one's place.
- **B7, `--check`** is `map5s.mjs`'s, the twin's logarithm by the draw's `of`.
- **B8, `--form` and `--lay`** are `map5s.mjs`'s on `kernel_s5a.wasm` and `src_s5a/`.
- **B9, the text.** `build_s5a.sh [out] [dir]` stages `src_s5s/`'s fragments, lays `dir`'s over them, `src_s5a/`
  where none is named, and calls `build_s5s.sh`. No instruction changes, so the referee is law 7's.
- **B10, the pins**: `pins5a.sha256` holds `kernel_s5a.wasm`, `map5a.json`, `map5a.bin` and the fragment.

## 5. Done when
`node gate5a.mjs` is green twice with equal lines but the cost's, and `node plants5a.mjs` catches every fault.

| test | green iff | planted fault |
|---|---|---|
| L0 the text | staged with law 7's numbers the build writes `kernel_s5s.wasm` byte for byte; `src_s5a/` builds the committed module; law 7's pins hold on it at every record; `pins5s.sha256` holds | one number's last digit |
| L1 the old file | law 7's rows in the new host give law 7's rooms by bits, form digest `0x7f9d1a3a6df4f7e3` on law 7's module, and `--lay` writes `src_s5s/9n_numbers5.wat` byte for byte; `map5a.json` forms the committed module's record | a word summed twice into the line; `--start` with a word in `inner`'s place |
| L2 a word alone | one pair's `inner` at +0.1 kJ/mol moves that row's line by 0.1 within 1e-6 and no other byte of a room; the same for `lag` | the word laid on the next row; `inner` left out of the line |
| L5 the words' rows | the binding is the gate's own digest; a word moves it not, and a place, a flag, a draw or a count of meets moves it; a file of other rows is refused; three files laid in six orders and laid again give one file by bits | the binding by the whole file's digest; meets left out of the binding |
| L6 the mass | hydrogen's mass doubled halves the hydrogens' part and keeps the oxygens': every row's `lag` is the gate's own 32-bit number by bits at both masses | the two parts changed over |
| L7 a draw by name | 40 twins of ice's bonds, the oxygens scaled, join by `--add`; `--check` is whole; laid twice, one file by bits; without `of` the check refuses them; formed, the law says the draw's energy and its push within the draw's own noise | a twin's two rows apart; the logarithm of the centres for every draw |
| L8 the cost | `--form` of every row within 1.2 of law 7's own on this machine, the median of five | none: a cost |

L7's lines are law 7's own readings with a planted miss, 0.3 kJ/mol a pair and 0.2 more at the wider spread. The
bar is the run's own: a held sum counts ten times its noise in the forming (`FINE.md` B10).

## 6. First measurements
Each bar stands before its run.

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| F1 the forming of law 7's rows in the new host | 1.0 of law 7's 9.4 s | 1.2 | reported as read |
| F2 the held-out miss of the law formed with ice's rows, over law 7's on the same rows, rms of both kinds | 0.5 | under 0.7 | reported as read; ice's draws ask for more rows |
| F3 the liquid's fresh twins of `s5s_runs/fresh.json`: the rms miss of the rows that S5 reads, formed law over law 7, pairs and triples each | 1.0 | at most 1.1 | reported as read |
| F4 ice at rest and at 240 K under the formed law: the density and the energy a molecule | none | none: told as read, each with its error | |

F2's rule for the held-out places is choice 8. Each draw's energy and push are told before and after the forming:
the sum over the draw's twins of what a molecule meets times the miss, kJ/mol a molecule, and 19.6 MPa a kJ/mol of
the miss's slope in the logarithm.

**Not claimed.** A law 8. The forming with ice's rows is a trial on the rows that stand, and no module of the tree
takes its numbers. No measured value of water enters any of it.

## 7. Tasks
1. This brief. 2. `map5a.mjs`. 3. `src_s5a/`, `build_s5a.sh`, `kernel_s5a.wasm`, `map5a.json`, `map5a.bin`, the pins.
4. `gate5a.mjs` and `plants5a.mjs`; the gate twice; the faults. 5. The first forming with ice's rows, F2 to F4.
6. `water_runs/eight/REPORT.md`. 7. The forming again when the ice line's list is whole.
