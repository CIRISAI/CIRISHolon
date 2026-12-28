# Brief 38: the kept sheet, one pass of the spread walk with the energy whole

Build mode. The page's water is read from a sheet. The sheet on main is law 7's classical pass with the count laid
over it afterwards: two things added (`COUNTED.md`). The spread walk (`SPREAD.md`, tier S5g) keeps the nuclei's width
in the walk itself. This brief forks that tier so that its pass hands the builder a whole energy, a push and a free
energy, walks law 7's pass under it and forms one sheet. A number "on trial" was read outside the tree. Tier S5e,
exports `g_` as S5g's, issues 547 and 553. It is built: `kernel_s5e.wasm`, `S5E_RESULTS.md`, 19 of 19 tests.

"On the branch" names `claude/water-runs-53` at commit `a36fc36f67`. There alone stand the design,
`water_runs/notes/SHEET_DESIGN.md`, and the choices on its open points, `water_runs/notes/KEPTSHEET.md`, under
`engine/kernel/`.

## 1. What it does
- **It keeps the motion's part.** At every step of the spread walk the kernel adds, for each of four kinds of motion,
  the width times the slope of the spread potential in it. Half the sum is `K`, the energy that the width holds over
  the classical `3kT`.
- **It hands a whole energy.** A unit's energy is `m_e_kin + m_e_pot + K`: `E = 3NkT + ⟨V_s⟩ + K`.
- **It reads its own springs.** The same sums give each kind's mean spring and mean square of width, and from them
  the count's own part `Φ` of the free energy and the test that the widths stand still.
- **It walks the pass.** Every unit of law 7's classical pass at 200 K or over is walked under the spread at the
  classical row's own place, with each molecule's own widths at the walk's own temperature and four baths.
- **It makes one sheet.** The readings keep the builder's shape, and `sheet5v` runs on them with no change.
- **It takes another law.** A law is one record of numbers. `begin.sh FOLDER LAW EDITION`, the shares of `walk.sh` and
  `finish.sh FOLDER` make that law's sheet (part 8).
- **The demo.** `node gate5e.mjs`, then part 8's three commands.
- **Not in it.** No change of `sheet5v.rs` or `fluid5v.rs`. No flow number under draws and baths: the three
  conductivities are walks of the law with no spread. No unit colder than 200 K. No ring of copies. No heat of ice
  that is a line in `T`.

## 2. Basis and justification
| what the build stands on | number | where |
|---|---|---|
| the spread walk's module, fourth edition, its baths drawn in the middle of a move, 10 and 40 a ps | `kernel_s5g.wasm`, sha256 `315221ec2f2fcb80…`, 1,819,241 bytes | `pins5e.sha256` |
| a spring's places hold the bath's heat at any step and rate | proved | `Bath.lean`, `mid_keeps`, `mid_place` |
| this machine's build of `src_s5g/` gives those bytes | the same sha256 | `build_s5g.sh`, wasm-tools 1.264.0 |
| law 7's liquid in a bath of 300 K under the spread, on trial | 0.9982 ± 0.0007 g/cm³; `V_s − V` 2.283 ± 0.006 kJ/mol | machine 13 |
| a step of the spread walk, 600 molecules, on trial | 17.2 s of a processor a ps, four walks at once | machine 13 |
| law 7's classical pass | 37 rows of `W1`, 10 of `B`, 6 of `R3`, 4 of `W2`, 4 of `R2`, 5 of `W4` | `s5s_runs/press/readings.json` |
| law 7's classical melting | 284 ± 4 K; fronts 282 ± 5 K; free energies 287 ± 6 K on trial | `S5S_RESULTS.md` |
| law 7's classical heat of melting | 7.08 ± 0.20 kJ/mol | `S5S_RESULTS.md` |
| the unit of action | 0.0635078 kJ/mol·ps | `COUNT.md` |

**What it derives** (the design's part 3.1, worked on one spring by hand). Write `a_q = w_q²`, `g_q` = 3, 1, 1, 1 for
travel and the three turnings, `W(q)` for the draws' mean of `V_s(q)`, `f_q = ħω_q/2kT`.

1. The free energy is `F = F_cl[W] + N Σ_q g_q φ_q`, `φ_q = kT ln(sinh f_q/f_q) − ½ k_q a_q`. It stands still in
   `k_q` where `a_q` is `g_wide`'s, and in `a_q` where `N g_q k_q = 2⟨∂W/∂a_q⟩`, the spring that `g_own` reads.
2. The push is the classical one under `W` with each molecule carried whole: the spread is not stretched.
3. The energy is `E = 3NkT + ⟨V_s⟩ + K`, `K = ½ Σ_q ⟨w_q ∂V_s/∂w_q⟩`.
4. `∂V_s/∂w` is half the draw times the difference of the two sides' pushes, so `w ∂V_s/∂w = w² · num`, with `num`
   the referee's own reading of a spring, `c·(P⁻ − P⁺)/(2w)` and `c (N⁻ − N⁺)·e/(2w)`.
5. Where the widths are a host's, of a spring `k_q`: `M_q = ⟨∂W/∂a_q⟩ − ½ N g_q k_q` is not zero and
   `E = 3NkT + ⟨V_s⟩ + K − Σ_q M_q d(T a_q)/dT`.
6. The free energy that the spread adds to a phase is half the sum of the mean of `V_s − V` on the classical walk and
   on the spread walk, plus `Φ = Σ_q g_q φ_q` a molecule.
7. A pair's weight in steam is `exp(−(W + Φ)/kT)`, for a molecule alone has `W = 0` and `Φ = 0`.

**Prior art.** The spread potential with a width found on the walk is Feynman and Kleinert's (1986); the effective
classical potential with its local term is theirs, and Giachetti and Tognetti's (1985). The free width is Feynman and
Hibbs's.

## 3. Choices made here
The choices on the design's eight open points stand in `water_runs/notes/KEPTSHEET.md` on the branch. Beside them:
1. **The referee keeps one file.** `spread5g.rs` gains a word `sums` that is no word of the page. Where it is clear
   the file is S5g's referee by bits, and `pin5g --print` shows it. `pin5e` sets it.
2. **The sums are taken at every pass that ends a step's first `g_finish`**: every step of mode 1, every look of
   mode 2. The count is of those passes.
3. **The hosts are a law's program.** `row5e.mjs` stands on `row5s.mjs` as that stands on `row5u.mjs`, and
   `press5v.mjs` takes it by `--law`. The files of the classical pass are not edited.
4. **`E()` adds `K` of the steps since it was last asked.** A block's mean of it is the block's `K`.
5. **The walk's own temperature is its bath's.** The fourth edition draws in the middle of a move, and there the
   places hold the bath's heat (`Bath.lean`). `g_own` takes the bath's temperature, a row stands at it, and an energy
   loses `3k(t − T)` a molecule, what the looks' heat of the travel stands over the bath's. Up to the third edition
   the places stood apart from the bath, and the unit read by how much from law 7's classical numbers on. The
   leapfrog's reading is kept in a block as `leap` and enters nothing.
6. **The baths are the trial's**: S5s's over 0.05 ps, the four held over 1 ps, `keep` 200 steps, coins, a step of
   5 fs, every look whole.
7. **The columns of ice are laid where nothing pushes on them** at 240 K under the spread and the folder's own law,
   the side that `row5e.mjs lay` finds (part 8). They stood at law 7's classical side at 60 K, 21.859 Å, where its ice
   at 240 K pushes with 150 MPa. `R1` handed to the builder is the warm ice's, `R1w` at 240 K under the spread, its
   five sides about that side.
8. **`R2` stands at 200, 220, 240 and 260 K**; the builder reads the two warmest. `W4` stands at 200, 220 and 240 K,
   and warm at 250 and 265 K.
9. **The fronts stand at the classical five**: 260, 275, 290, 305 and 320 K.
10. **The free energies are read at 250 and 270 K**: 600 molecules of ice and of the liquid, a spread walk with a
    third look at every 20th step and a classical twin in mode 2 beside each.
11. **The melting.** By the fronts, `row5j.mjs`'s `R7`. By the free energies, the zero of
    `ℓ (T − T_c)/T_c − w + D(T) + X(T)`, with `T_c` and `ℓ` law 7's classical 284 K and 7.08 kJ/mol, `D` what the
    spread adds under law 7 to ice less what it adds to the liquid, `X` the same of the folder's law over law 7, and
    `w` the ice let go to its own side (part 8); lines through 250 and 270 K. The sheet takes the fronts' where their
    bar is met, else the free energies' where theirs is, and says which.
12. **`B`** is drawn pair by pair as `virial5s.mjs` draws it, a million pairs for the classical coefficient and
    120,000
    for the spread's move on it, under the folder's own law. A molecule's springs are the pair's own curvatures at its
    place, the widths `g_wide`'s of them, and the weight is part 2's 7 over eight draws.
13. **Refusals of the host**: a slab or a front with one width for all; a unit whose count of spread passes is not
    its steps, or whose mode is not the one asked.
14. **A column that has taken no step walks 4 ps as it stood** under its first bath of 200 K or over, and the spread
    begins then. A lattice heated at once to 750 K under the spread falls at its 44th step; after the 4 ps it walks
    15 ps there. While a column is laid, and where `row5s.mjs` lets its walls in at 500 K, no spread begins.

## 4. Build, precisely
**B1. The fork.** `src_s5e/` holds `00_memory.wat` and `99_water5.wat`, `src_s5g/`'s by bytes, and `9z_spread5.wat`
with two functions changed. `build_s5e.sh` is `build_s5g.sh` on it and writes `kernel_s5e.wasm`. The memory is S5g's
5,300 pages.

**B2. The words.** Past the 512 bytes of S5g's words in `$GW5`, whose bytes 368 to 383 hold the rates of the
baths' noise since the tier's third edition:

| bytes | word | each pass of B3 adds, over the molecules ascending | `g_read` |
|---|---|---|---|
| 512 | four f64 | `(w_q · w_q) · num_q` | 30 to 33 |
| 544 | four f64 | `num_q` | 34 to 37 |
| 576 | four f64 | `den_q` | 38 to 41 |
| 608 | four f64 | `w_q · w_q` | 42 to 45 |
| 640 | one i64 | 1, once a pass | 46 |

**B3. `g_finish(read)`.** For each molecule, after `F5`: where `read` is set, `num` and `den` are formed as S5g
forms them under `g_own` (zero where a width is not over zero). Then, `q` from 0 to 3, the four sums of B2 take
theirs in the table's order, each `sum = sum + x`. Then, under `g_own` alone, the molecule's eight own sums forget and
take theirs as in S5g. After the last molecule, where `read` is set, the count gains 1. `g_start` clears the words.
**B4. `g_read(k)`**: 30 to 45 the f64 at `512 + 8 (k − 30)`; 46 the count as an f64; 0.0 past 46. 28 and 29 are
the rates of the noise.
**B5. The digest** reads the page's 63 words past the refusals, as S5g's, and then the 17 kept words.
**B6. The module of the pass.** `row5e.mjs fold DIR` lays `row5s.mjs`'s folder, then `src_s5n/9v_count5.wat` and
`src_s5e/`'s three files. `build_s5v.sh OUT --law DIR` puts the book's page past page 5,300.
**B7. The host's arithmetic**, `kept5e.mjs`, for a read of `n` passes and `N` molecules, `Δ` over the read:
`K = Σ_q ΔS1_q/(2n)` of the scene; `k_q = ΔS2_q/ΔS3_q`; `a_q = ΔS4_q/(N n)`; `f_q = ħ √(100 k_q/m_q)/2kT`;
`Φ = Σ_q g_q [kT ln(sinh f_q/f_q) − ½ k_q a_q]` a molecule, 0 for a kind whose spring is not over 0;
`M_q = ½ (ΔS2_q − k'_q ΔS3_q)/n` for a host's spring `k'_q`; S7's ratio is `k_q` over the spring whose width at the
walk's own temperature is `√a_q`.
**B8. A unit's start**, in its list of calls, after the column is laid and its clock set: `g_start(1, seed)`,
`g_own(1, T', 200)`, `g_baths(1, 1.0)`, `g_every(k)`, `g_mode(1)`; `m_set_bath(on, T, 0.05)` at every bath. The seed
is the unit's name's FNV-1a 32. After `g_baths`, `g_noise(0, 10, 40)`. With `--spread zero`: `g_widths(0, 0, 0, 0)`,
`g_baths(0, 0)`, the classical bath.
**B9. The referee** is `spread5g.rs` with `sums` set; `pin5e` writes `pins5e.json`: S5g's six scripts with the new
readings read, and `sums`.

## 5. Done when
`node gate5e.mjs` is green twice with equal lines but the cost's, and `node plants5e.mjs` catches every fault. The
springs' scene is T2's of `SPREAD.md`: 120 waters free of each other, each in its own spring, 240 K, a step of 1 fs.

| test | the bar |
|---|---|
| E0 bits | every script's records are `pins5e.json`'s; `src_s5g/`, `kernel_s5g.wasm` and `kernel_s5s.wasm` keep their digests (`pins5e.sha256`); the referee's S5g records with the sums clear are `cargo test --test kernel5e_ref`'s |
| S1 the spring's energy | `(m_e_kin + m_e_pot + K)/N` within 1% of `3kT f coth f + (3/2)kT` at `ħω/kT` of 1, 3 and 5, by a given width and by the molecule's own |
| S2 the spring's free energy | half the sum of the gap's two ends a molecule plus `Φ` within 1% of `3kT ln(sinh f/f)` at the three |
| S3 one function | widths of a spring twice as stiff at `ħω/kT` of 3: the energy with the term of `M_q` is the slope of `F/T` in `1/T` by two temperatures 5 K apart, within 1% |
| S4 zero | widths of zero: places, velocities, pushes and both energies are `kernel_s5s.wasm`'s by bits over 40 steps of 120 waters of law 7; a unit under `--spread zero` writes the file of `--spread off` but for its calls. The builder's bytes on the classical readings with this pass's record in them are read with the sheet, task 6, and not in the gate |
| S4g the fork | with widths given and with the molecules' own, 40 steps: the state's digest is `kernel_s5g.wasm`'s |
| S5 the thin end | 240 molecules at 0.03 g/cm³ and 750 K, 4 ps past 2: `K` a molecule under 1% of `kT`. On the pass: `W1:0.03`'s pressure stands on `ρRT(1 + Bρ)` with the `B` handed, within three joint errors |
| S6 the book | the walk of 240 molecules under the book on the pass's module is `kernel_s5e.wasm`'s by bits; in a full box, 600 molecules at 1.00 g/cm³, 4 ps, the two gauges agree within three joint errors |
| H1 a refusal | a slab under one width a kind for all is refused by the host |
| S7 the widths stand still | on every row of the pass, kind by kind, `k_q` over the spring of the mean width is 1 within 0.05; in the gate on the springs' scene, within 0.01 |
| S8 the cost | a step of the pass's module under the spread with no third look, 600 molecules, at most 2.2 of `kernel_s5s.wasm`'s, the median of five processes each |
| N1 the record | another law's record laid by `law5e.mjs`: the module says its digest, and 40 steps of 240 waters under the spread are the law's own module's by bits |
| N2 a refusal | a unit of another law, edition or scale than its folder's is refused, and so is its record |
| N3 the shares | by 1 to 13 machines every unit falls in one share; by 12 the longest share is no longer than the longest unit |
| N4 a law heard | the two sides' places give back the walk's own potential within 1e-9 kJ/mol; law 7 heard of itself adds 0 |
| N5 the melting | from planted ends, the melting by hand within 1e-6 K |
| N6 the settling | five planted boxes are told rightly, a column walks the settling's steps before its spread begins, and the records of the first pass do not stand (part 9) |
| N7 the energies | no box hands an energy to the builder, and the columns do at every temperature (part 9) |
| N8 the errors | the factor of the sheet's errors is the one by hand from planted pushes, and it is never under 1 (part 9) |

**Planted faults**, each an edit of one match. In the kernel's text: the new sums made to forget; the new sums under
`g_own` alone; one side only; the moment not sent back; the push with the spread stretched; the count gained at every
molecule. In `kept5e.mjs` and `row5e.mjs`: `K` left out; `K` whole, its half left out; `Φ` left out; the half of `k a`
left out of `Φ`; the term of `M_q` left out; the host's spring in the place of the walk's own; one width for all in a
slab, which the host refuses; the mode left off in a unit, which the host refuses; a law heard on one side only; the
record's last numbers not laid; another law's record taken; a share that loses units; a law's two ends added with one
sign; the classical `B` handed with a spread pass, which S5 on the pass catches.

## 6. First measurements
| reading | estimate | bar | built if missed |
|---|---|---|---|
| each row's density, pressure and energy | the classical row's, moved | the classical row's own bar (`places5s.json`, `row5j.mjs`) | 30 ps more, once |
| `K` a molecule, liquid at 300 K and ice at 240 K | under 3.8 and 5.4 kJ/mol, the count's upper marks | its error under 0.05 kJ/mol | more blocks |
| S7's ratio on every row | 1 | within 0.05 of 1 | `keep` of 400 steps on that row, both reported |
| each kind's mean heat on every row | the bath's | within 1 K | a hold of 0.2 ps on that row |
| where ice melts, by the fronts | under 284 K | ice grows at one temperature and melts at a higher, each over three errors; error at most 5 K | the free energies' |
| where ice melts, by the free energies | under 284 K | the error of what the spread moves it by at most 3 K | the classical 284 ± 4 K, said so |
| `B` at 300 to 750 K, own widths | between the classical and the first order's | its error at most 2% of it from 400 K on | more pairs |
| the builder's fit on these readings | it fits | `sheetgate5v.mjs` green on the sheet | the classical form's terms, said so |

Real water is not set beside these by this line.

## 7. Tasks
1. `spread5g.rs`'s `sums`, `pin5e.rs`, `kernel5e_ref.rs`, `pins5e.json`.
2. `src_s5e/`, `build_s5e.sh`, the kernel by the pins' bits.
3. `kept5e.mjs`, `row5e.mjs`, `places5e.json`, the module of the pass.
4. `gate5e.mjs`, `plants5e.mjs`, `step_time5e.mjs`.
5. `water_runs/sheet/pass.list`, then the walks.
6. `virial5e.mjs`, `melt5e.mjs`, `readings5e.mjs`, `sheet5v`, `sheetgate5v.mjs`, the cube's files.
7. `water_runs/sheet/REPORT.md`, kept current.

## 8. Another law's numbers
A law of this tier is one record of 25,376 bytes on one page of the module; its last eight are its digest. Everything
else of the pass is the kernel's and the hosts'. So a law's sheet is three commands, from `engine/kernel`:

```
bash water_runs/sheet/begin.sh FOLDER LAW EDITION          one machine, once: the folder, the ice's side, the list
bash water_runs/sheet/walk.sh AT_ONCE SHARE OF FOLDER      every machine its share, from 0
bash water_runs/sheet/finish.sh FOLDER                     one machine, when every record stands: the page's files
```

**The record.** `law5e.mjs lay` reads the record of a module's memory, or a file of it, finds the one place of the
pass's module that holds its own, writes the new one, and asks the new module for its digest and to lay the law by it.
The folder keeps `law.bin`, the record, and `law.json`: the digest, the edition, the module's sha256 and the scale.
The module itself is laid of them on each machine. A unit whose module says another digest is refused before its first
step, and its record by the readings.

**What stood on law 7's own classical pass, and how it stands now.**

| the number | where it was read | under another law |
|---|---|---|
| the walk's own temperature over the bath's | `s5s_runs/row/row.json`, `pass/warm.json` | not needed under the spread: the places stand at the bath's (choice 5). For the walks with no spread the unit `warm` reads it |
| the ice's side and rise, 21.859 and 7.754 Å | `pass/R1.json` | read anew by `lay` before the list: three columns of 600 at 240 K under the spread, the push's zero, within 0.03 Å; more sides where it lies outside |
| the five sides of `R1w` | `row5s.mjs` | about the side that `lay` found, by 0.3 Å |
| the clock, 5 fs and every look whole | `pass/clock.json` | stays, in `water_runs/sheet/clock.json`: it is the spread tier's own step, and S1 to S7 stand on it |
| the melting, 284 ± 4 K, the heat, 7.08 kJ/mol, and the ice's push at five sides (`s5s_runs/row`, for `w`) | `melt5e.mjs` | stay: law 7 is where the path starts. The units `F` under law 7 and `L` lead from there to the law |
| the free energy's units `F` | the pass | law 7's, once for every law: `water_runs/sheet/root7` |
| the classical second virial of a million pairs | `s5s_runs/press/readings.json` | drawn anew under the law, in the unit `B` |
| the three conductivities | the same | walked anew with no spread, the units `R4`, `R5` and `W3` |
| the boxes, the slabs, the temperatures, T0, the bars | `places5e.json` | stay: they are places and no readings. `sheet5e.mjs` tells the ones that the law's own critical point or melting leaves out of place |
| the melting where no bar is met | `readings5e.mjs`, the classical 284 K | gone: no sheet is formed, and it is said |

**The melting under another law.** With `V_n` the law's and `V_7` law 7's potential on the two sides, what the law
adds to a phase's free energy is half the sum of the mean of `V_n − V_7` on law 7's walk and on the law's own, at the
same places, under the spread. The unit `L:<phase>:<T>:7` walks under law 7 and hears the law at every 20th step, and
`:n` walks under the law and hears law 7: ice and the liquid at 250 and 270 K, eight units. The free energy stands
still in the widths and in the ice's side, so each walk keeps its own of both, and the count's part does not enter.
The classical 284 K was read with the ice at 21.859 Å; let go to its own 22.217 Å it is 0.036 kJ/mol lower, 1.5 K of
melting, and `w` holds that. Half the sum of two ends is exact where the move is small to the third order; the fronts
`R6` stand as the other way.

**The list.** `pass.list` holds 59 units, the longest first, each with its minutes: the steps of law 7's classical
pass by 91 ms a step of 600 molecules under the spread, 45 without, 95.5 where a law is heard. 51.4 processor hours.
`walk.sh` deals the lines by their minutes to `OF` machines of four processors; by 12 the shares take 95 to 105
minutes. The tall columns of the liquid, 176 minutes, are walked in two parts of three temperatures, each with its own
melt. Not split, and why: `R4`, 105 minutes at most, which stops by its own bar and is one flow of heat; the fronts
`R6`, 100 minutes, whose reading is the slope of one growth. A unit writes its record at its end. One that is stopped
has no `.done` and begins again; the lock of a dead process is taken over.

**A rehearsal** is a folder at another scale: `begin.sh rehearsal LAW EDITION 0.03`. Its readings and
its sheet say so. A block or two give no error: there a stand-in takes the place and is told, and no error of a trial
stands under 30 MPa, 0.5 kJ/mol or 3% of a density, what one block scatters by.

**Law 7's folder first.** `begin.sh` asks for `water_runs/sheet/root7`: the units `L:<phase>:<T>:7` lie at its ice's
side, and the melting reads its units `F`.

**What the page asks of a sheet.** It begins at 200 K, for the page's cold top stands at 213 K. It holds the liquid's
density at 300 K, which the builder writes where the fluid takes its wider form; `finish.sh` asks for that form where
the builder has not taken it, and ends where it does not stand. The page takes the folder `FOLDER/out`.

## 9. The liquid settles before the spread begins
The final law's first pass read boxes that had not settled. The baths' draws are a drag of 10 a ps on every flow of
the travel, and the waits were the classical pass's, which drags on nothing. At 0.35 g/cm3 and 750 K the walls told
29.6 ± 3.5 MPa and the molecules 60.0 ± 1.5, and the outer half of the box still filled. The tall columns of the
liquid stood 0.03 to 0.07 g/cm3 under the short ones. The rehearsal's errors were too wide to show it.

- **Which units.** The boxes, the slabs and the liquid's columns: `pass5e.mjs`, `FLOWS`. The ice, the fronts and the
  free energies stand as they are.
- **Why the dense boxes too.** They do not have to fill, but the baths' draws push on the walls and on the molecules
  apart. In a classical walk what one block's two gauges differ by, the next gives back (correlation -0.7), and 30
  blocks agree within 1 MPa. Under draws of 10 a ps the difference is a noise of some 27 MPa a block that nothing
  gives back: 5 to 8 MPa on a reading, more than its error says. W1:1.071 at 300 K read 122.3 ± 2.1 by the walls and
  145.3 ± 2.7 by the molecules. The noise goes as the root of the rate.
- **The settling.** The unit first stands on the folder's law with no spread: 40 ps for a box, 20 for one from 0.96
  g/cm3 up, 20 for a column, 60 for a slab at its own temperature after its melting. The spread begins there. A closed
  box that begins even stays even.
- **The bath.** These units' travel is drawn at 1 a ps, and since the second reading below every box's at 0.1; the
  turnings' stay at 40. The places hold the bath's heat at any rate (`Bath.lean`). Ice at 1 a ps keeps its energy: at
  200 K -42.492 ± 0.050 against -42.514 ± 0.011 kJ/mol, and at 220, 240 and 260 K it stands 0.2, 1.2 and 2.0 joint
  errors lower.
- **The thin boxes' rate.** A box's own sound rings and averages out where the rate is under twice its frequency, 4 pi
  c / L; over it the wave creeps for 100 ps and more. By law 7's slope of the pressure that bound is 0.12 to 0.44 a ps
  from 0.03 to 0.35 g/cm3, 0.86 at 0.50 and 1.3 and more from 0.65 up. At 1 a ps W1:0.10 read 21.3 ± 1.8 MPa by the
  walls and 25.8 ± 0.6 by the molecules at 750 K, and W1:0.22's outer share crept from 0.48 to 0.58 through the unit.
  At 0.1 a ps the same row of W1:0.10 reads 26.9 ± 1.5 and 25.8 ± 0.2, and its four heats stay at 750 K. The boxes up
  to 0.50 take 0.1 (`SLOW`); `thin.list` has them but W1:0.10, whose test is its record.
- **The test**, `settled5e.mjs`, written before the walks: at each temperature the walls and the molecules stand
  within 2.5 joint errors, and the outer half's share of the molecules is the same in the reading's two halves within
  2.5 joint errors. Law 7's classical pass meets it in 39 of 41 rows, the first pass in 13 of 19.
- **The dense boxes' rate, a second reading.** At 1 a ps three rows of the dense boxes miss by the push, W1:0.78 at
  535 K and W1:0.98 at both. Over 19 rows of 0.65 g/cm3 and more the push's mean square is some 2.2 where 1 is asked;
  the thin ones at 0.1 a ps have 0.6 and law 7's classical dense ones 0.07. The errors leave out a part of the baths'
  noise. The ten dense boxes are walked at 0.1 a ps too, `dense/dense.list`. THE RULE, written before any of the ten
  is whole: they take the pass's ten boxes' place all together, where fewer of their rows miss the test and their
  push's mean square is the lower; else the pass's ten stay, all of them. A row is never replaced alone. The first
  sheet is formed of the pass as it stands, its misses told.
- **What the rule gave.** Over the same 23 rows the ten at 1 a ps miss in 3 and the push's mean square is 1.91; the
  ten at 0.1 miss in none, 0.39. They took the place, every box is drawn at 0.1 (`SLOW`), and the second sheet is
  formed of them. The first ten are kept in `dense/at1`. The slabs and the columns stay at 1.
- **The columns** have no walls to compare. At each temperature the tall ones' density inside is the short ones'
  within 0.02 g/cm3. `finish.sh` runs the whole test and prints its misses; the drift of the units L is told beside
  them.
- **A box's energy.** It is over all the box's molecules, and those at the two walls lack neighbours: at 300 K it
  stands 0.5 kJ/mol over the columns', whose ends fall out. The first forming handed it to the builder and the sheet's
  gate was red. The energies come from the columns alone, as in law 7's classical sheet. The gate's line is N7, with
  its fault.
- **The sheet's errors.** Over the rows of the boxes from 0.65 g/cm3 up, the mean square of the push in its own joint
  errors is 1 where the errors are whole. Where it is more, its root widens the errors of the sheet's numbers that
  hang on those boxes (`settled5e.mjs --widen`). `out/widen.json` names the factor and the numbers, and `sheet5v.json`
  keeps the function's own errors. The gate's line is N8, with its fault.
- **The refusal.** A record of these units made otherwise does not stand: `walk.sh` walks it again and the readings
  refuse it.
- **The gate's line** is N6, with four planted faults: the test on five planted boxes, the steps a short column walks
  before its spread, and which records stand.
- **The first box walked so**, 0.35 g/cm3 at 750 K: the walls 56.6 ± 2.0 and the molecules 57.9 ± 1.1 MPa.
- **The lists.** A new folder's `pass.list` has every unit in its new way. The folder `final` was half read when this
  was found: `again.list` has its 18 units that flow and `again2.list` its 7 dense boxes
  (`walk.sh AT_ONCE SHARE OF FOLDER LIST`).
- **The length of a pass.** 54 processor hours; the longest unit has 109 minutes. The fronts R6 (100 minutes) and the
  ice's conduction R4 (105) are one walk each and are not cut, so cutting the others would save 4 minutes. Ten
  machines of four end as soon as sixteen.
