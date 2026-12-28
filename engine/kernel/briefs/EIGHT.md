# Brief 40: law 8's rows and its text

Build mode. Tier S5a. Law 8 is law 7's next edition (`water_runs/notes/LAW8.md`), and `S5A_RESULTS.md` calls it the
final law. Its new words come from tiers of their own. Its map's host and its text wait on none of them, so they are
built here and gated on law 7's numbers by bits. The words then change data alone. This file is edited in place as the
build learns. It is built: `kernel_s5a.wasm`, `S5A_RESULTS.md`, 16 of 17 tests. The red one is W4, the walk's cost.

"On the branch" names `claude/water-runs-31` at commit `93891cdf0c`. There alone stand `water_runs/notes/LAW8.md`,
`water_runs/eight/`, `water_runs/ice/` and `water_runs/own/trial31/`, under `engine/kernel/`.

Parts 1 to 7 are the first edition: the rows, their host, and the text on law 7's numbers. **Part 8 is the second
edition**: the module walks the spread walk (S5g) on this tier's record, the words have their hosts, and the line of
the arms' words is held on whole slabs. Where part 8 says other, part 8 stands.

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
- **Not in it**, each another line's and owed by name: the solves of `inner` (S4i) and of `lag` (S4g); the walk with
  the spread kept (S5g); the count with the step right (S5c); the pass and the sheet (S5e); the crowd's level (S4m).
  The register's statement, the CI block and `CAMPAIGNS.md` come with part 8.

## 2. Basis and justification
| what the build stands on | number | place |
|---|---|---|
| law 7's rows | 7,837 pairs of 52 bytes, 28,085 triples of 80 | `map5s.json`, `map5s.bin` |
| law 7's record | 25,376 bytes, digest `0x7f9d1a3a6df4f7e3` | `src_s5s/9n_numbers5.wat` |
| law 7's module | 1,801,682 bytes, sha256 `bf46a337…` | `kernel_s5s.wasm`, `pins5s.sha256` |
| the forming reads a row's line @216 and no part of it | | `src_s5s/9e_form5.wat`, `map5s.mjs:236-238` |
| a pair draw of 20 twins has two rows more, its push and its energy | 19.6 MPa a kJ/mol | `FINE.md` B10 |
| the forming of all 35,922 rows | 9.4 s of a processor | `S5S_RESULTS.md`, FS7 |
| the ice line's twins scale the oxygens, each water rigid | ln 0.013335112 | `water_runs/ice/rows/README.md`, on the branch |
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
7. **The first edition's `kernel_s5a.wasm` holds law 7's numbers**, so its bytes are `kernel_s5s.wasm`'s. A forming
   with ice's rows is on trial, in `water_runs/eight/` on the branch, and moves no committed module.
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

**Not claimed by parts 1 to 7.** A law 8. The forming with ice's rows is a trial on the rows that stand, and no module
of the tree takes its numbers. No measured value of water enters any of it.

## 7. Tasks
1. This brief. 2. `map5a.mjs`. 3. `src_s5a/`, `build_s5a.sh`, `kernel_s5a.wasm`, `map5a.json`, `map5a.bin`, the pins.
4. `gate5a.mjs` and `plants5a.mjs`; the gate twice; the faults. 5. The first forming with ice's rows, F2 to F4.
6. `water_runs/eight/REPORT.md`, on the branch. 7. The forming again when the ice line's list is whole: left out,
for the final law holds no row of ice.

## 8. The second edition: the final law's tier

### 8.1 What it does
- **`kernel_s5a.wasm` is S5g's walk on S5a's record.** One module walks with the spread kept, holds the four baths,
  counts and forms. No instruction changes from `kernel_s5g.wasm`; 25,376 bytes of data do.
- **`words5a.mjs` lays the words on S5a's binding**: `--inner` by S4i's own host, `--lag` by S4g's committed form, and
  `--hold` the line of the arms' three words on the sums of whole slabs.
- **`past5a.mjs` forms a triple's word past second order**, and `map5a.mjs --past` lays it on every triple.
- **The law's record holds the word past second order**, formed of all 956 solves and of 274 of the map's own rows.
  The gate, the hosts and the text wait on no number, and the numbers are laid last.
- **The demo**: `node words5a.mjs --hold FILE --parts FILE`, which says the line and what the formed law leaves.

### 8.2 Basis
| what it stands on | number | place |
|---|---|---|
| the spread walk's module | 1,819,241 bytes, sha256 `315221ec…` | `kernel_s5g.wasm`, `pins5g.sha256` |
| law 7's pins on that module | 333 records and 429 answers of the forming, by bits | read here |
| the forming of law 7's rows on it | digest `0x7f9d1a3a6df4f7e3` | read here |
| S4i's rule and its 600 solved pairs | −0.08300, −0.000832 | `s4i_runs/rule.json`, `S4I_RESULTS.md` |
| S4g's form, squares by masses of 1 and 16 u | 213 pairs | `s4g_runs/form.json`, `S4G_RESULTS.md` |
| the arms' three words and the slabs' sums | 10 of 10 tests, 12 of 12 faults | `S4F_RESULTS.md`, `s4f_runs/` |
| solves past second order | 274 of the map's rows, and draws of 956 places | `past_runs/` |
| this tier's first trial | digest `0xb7e9f229253e99f1`, module `6b7449b9…` | `water_runs/own/trial31/LAW9.md`, on the branch |
| that trial's three words formed here by its own host | the same digest and module, by bits | read here |
| fresh triples of the spread walk's slabs | 1,288 places, 24,472 solves, none refused | `water_runs/own/` |
| the slabs | 32 frames of 600 waters a phase | `s4s_runs/frames_ice240q.json`, `frames_liq300q.json` |

### 8.3 Choices
9. **The pair's wall has no lag.** `lag` is 0.0 where `solve + limit + step` is over 25 kJ/mol, or the oxygens stand
   past 7.5 Å: S4g's form is solved from 2.4 to 7.5 Å, and laid further it bends the law's far pull.
10. **A pair keeps law 7's word of the arms** where S4s's host keeps it. The kept rows are named in the file of the
    parts, and the word is read of `map5s.json`, never of a file that has new words in it.
11. **The three words are laid apart.** A file of parts is `{ rows, by, head, kept, pairs, both, own }`, kJ/mol a row:
    `pairs` of the pairs' rows, `both` and `own` of the triples'. The arms' word of a pair is `a·pairs`, of a triple
    `b·both + c·own`. S4f's file is `s4f_runs/words4f.json`, 705 pairs kept, and its slabs' `wanted` stand
    in `s4f_runs/slabs4f.json`.
12. **A slab is heard whole.** Every water is carried from the origin by its centre at ln(side) −0.005 and +0.005, all
    three lengths by one factor, and the pass is the module's own on 600 waters. The energy is the mean of the two and
    the slope their difference over 0.03, a unit of ln V. S4f's `wanted` is made the same way, so the two are
    read alike; the energy at the frame itself gives another line by 0.005 at the most.
13. **The line is three free numbers**, the least of Σ (energy's miss/0.024)² + (slope's miss/0.15)² over the slabs,
    with no start, no held width and no constant. The first trial's line had a constant of −0.154 kJ/mol a molecule
    that no word of the law carried. A law of waters is nothing where the waters stand apart, so no constant holds
    from steam to ice. Left free on S4f's sums it comes to −0.005 ± 0.079. The words are heard with `inner`, `lag`
    and `past` at zero.
14. **The walk's tests are S5g's own on the new record.** S5g's pins are law 7's numbers' and hold on the module that
    L0 stages with them, which is `kernel_s5g.wasm` by bits.
15. **`k` stays 7.** The calls take the law by its number and the record's seal.
16. **A triple's word past second order has a place of its own**, 32 bits, and so has the far third of the rows that
    are solved past second order; a triple's row is 88 bytes. Its line is `(third + arms) + past`. Added
    into the arms' place it could not be laid again without the arms.
17. **The word is formed of solves**: what CCSD(T) holds of a triple over second order, in three parts formed
    together. The field's own third and the far third have a free strength each; the near third's 748 numbers are held
    by the map's rows (`past5a.mjs`). The field's third and the near numbers are the word. The far third at its
    strength is what the deep rows give C9 by, in the place of their solves, which stay in the file. A first form, on
    trial, has C9 at law 7's and no strength for the field's third. It leaves −0.11 ± 0.04 kJ/mol a molecule on the
    fresh draws, all in triples whose middle side is 4.0 to 5.6 Å.
18. **A strength is told in units of law 7's**, whose module `past5a.mjs` reads. This tier's own C9 is what the call
    makes, so a second call would read it in other units.
19. **The far third is the kernel's own space's.** The kernel solves three waters past second order in aug-cc-pVDZ
    alone. What a wider space adds to C9 is not done, and no number of another program is laid in for it.

### 8.4 Build
- **B11, the text.** `build_s5a.sh [out] [dir]` stages `src_s5g/`'s fragments with `dir`'s over them, `src_s5a/` where
  none is named, and calls `build_s5g.sh`. It takes the place of B9.
- **B12, `--inner OUT`** calls `run4i.mjs rows` on `map5s.json`, holds every row's body of it to `map5a.json`'s, and
  writes the words under S5a's binding.
- **B13, `--lag OUT`**: two numbers a pair, `[H, 16 O]`, H and O the form's sums at the pair, 0 and 0 by choice 9.
- **B14, `--hold SLABS [--parts PARTS] [--out WORDS]`.** Without `--parts` it reads the three words' sums of SLABS.
  With it: the law with no word, and each word laid alone, are formed and heard on the slabs of SLABS; a word's sum is
  the difference. Then the line, the words by it, the law formed with them and heard: what it leaves a phase, energy
  and slope. The three errors stand beside the line, and the constant that a fourth free number would be.
- **B15, the fresh rows**: `s5a_runs/fresh.json`, the 1,288 thirds at rest, and `seconds.json`, 9,586 more by second
  order, kJ/mol, with their 27 coordinates, bohr. No row of the map is among them.
- **B16, the pins**: `pins5a.sha256` holds the module, the rows, the fragment, the fresh rows, the files of words and
  the solves.
- **B17, `--past FILE`**: `{ rows, by, thirds, deep }`, kJ/mol a triple, `deep` a row's number and its far
  third for every row with a solve past second order, bound as the others are. With no `deep` those rows give C9 by
  their solves. The head names who read each word and the SHA-256 of each file's numbers.
- **B18, `past5a.mjs OUT [--runs past_runs]`** forms that file of the map's own rows and the draws of a folder.
- **B19, `lay5a.sh [FOLDER]`**: the law from its words in one call, from the solves of a folder to the pins.

### 8.5 Done when
L1, L2, L5, L6, L7 and L8 stand as in part 5. L0 is read against `kernel_s5g.wasm`. These join:

| test | green iff | planted fault |
|---|---|---|
| L0 the text | staged with law 7's numbers the build writes `kernel_s5g.wasm` byte for byte; law 7's pins hold on that module; the committed module is `src_s5a/`'s, and parts from `kernel_s5g.wasm` in the record's bytes alone | one number's last digit |
| L3 the words' hosts | each row's `inner` and `lag` in `map5a.json` is the gate's own number by bits; the rows with no lag are choice 9's; the kept rows have law 7's word | the lag past 7.5 Å; the oxygens' mass left at 1 |
| L2 a word alone, L5 the words' rows | as in part 5, with the fourth word and its file in every order | the word laid on the rows of another map |
| L4 the line | the host's line is the gate's own solve within 1e-9, and on S4f's own sums it is S4F_RESULTS.md's 0.9092, 1.2445, 1.4023 within 1e-4; the arms' words are the line's by bits | the slope's weight for the energy's |
| L9 the slabs | the law's energy and slope on the 16 slabs of each phase stand within twice their error of what the slabs ask for | a slab strained along two lengths alone |
| L10 the wall | FINE.md's S4: the least of a descent at 0.7, 0.9, 1.1, 1.25 Å is over 40, 40, 30, 10 kJ/mol | the wall's rows left out of the forming |
| L11 fresh triples | the thirds of law 8's rows alone miss the 1,288 fresh ones, and 9,586 more, by under 1.5 of what the folds leave, a shell | the triples past 3.6 Å left out of the forming |
| L12 past second order | the word formed again of the committed solves is the committed one within 1e-9 kJ/mol; its columns under the law's own C are the law's near third of 40 triples within 1e-9; C9 is the gate's own line through the deep rows' far thirds within 1e-6 of itself; every row holds the word and has it in its line, and zeros give the line without it by bits | the word left out of the line; a column's two halves counted once; C9 left as it was; the field's own third left out |
| W1 the slope | the push and the moment on three molecules are the slope of the spread potential within 1e-5 of the largest, both kinds of draw | the moment not sent back |
| W2 the way back | 120 waters turn back within 1e-6 Å over 40 beats, three clocks, the spread off | a velocity turned back a thousandth short |
| W3 the heats | 120 waters at 300 K, their own widths, 20 ps past 2, under the noise at 10 and 40 a ps with the steer, and at rates of zero: each of the four mean heats within 1 K | one bath for all; the turnings steered as travel is |
| W4 the cost | a step is at most 1.05 of `kernel_s5g.wasm`'s, 600 molecules, the median of five processes | none: a cost |

**The error of L9** is the scatter of the 16 slabs over the root of 16.

### 8.6 First measurements
What was seen before these bars were written: the trial's own table of L9 in `LAW9.md`, its shells of L11, the same
shells read here (0.93, 0.95, 0.83, 0.96, 0.84, 1.23, 0.98 of the folds'), and the trial's words heard here on the
slabs, within 5% of the trial's sums. W1 to W4, L10 and the kept rows were not read on the new record.

| number | before its run | its bar | if it is missed |
|---|---|---|---|
| F5 the line heard and solved by this host, against the line solved on trial | on the first trial's parts 0.71, 1.28, 1.50; on S4f's 0.8643, 1.3304, 1.4986 | on the first, 0.05 each; on S4f's, twice the line's own three errors | the two hearings are held side by side |
| F6 the seconds of one `--hold` | 60 s of a processor | 180 | reported as read |
| F7 law 8's record on S4f's words | | L9, L10, L11 | reported as read |

**Not claimed.** A walk's density or energy under law 8: the gate's own walks are read for their heats, their way back
and their cost alone. No measured value of water enters any of it.

### 8.7 Tasks
8. This part. 9. `build_s5a.sh` on S5g. 10. `words5a.mjs`. 11. The trial's words laid; the module and the pins.
12. The gate and the faults, twice green. 13. S4f's words and sums; the last laying. 14. `S5A_RESULTS.md`, the
register's statement, the CI block, `DELTAS.md`, `CAMPAIGNS.md`.
