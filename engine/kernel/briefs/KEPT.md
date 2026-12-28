# Brief 38: the kept sheet, one pass of the spread walk with the energy whole

Build mode. The page's water is read from a sheet. The sheet on main is law 7's classical pass with the count laid
over it afterwards: two things added (`COUNTED.md`). The spread walk (`SPREAD.md`, tier S5g) keeps the nuclei's width
in the walk itself. This brief forks that tier so that its pass hands the builder a whole energy, a push and a free
energy, walks law 7's pass under it and forms one sheet. A number "on trial" was read outside the tree. Tier S5e,
exports `g_` as S5g's, issues 547 and 553. The design is `water_runs/notes/SHEET_DESIGN.md`.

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
- **The demo.** `node gate5e.mjs`, then `node row5e.mjs list` and `water_runs/sheet/pass.list`.
- **Not in it.** No change of `sheet5v.rs` or `fluid5v.rs`. No flow number under draws and baths: the three
  conductivities are the classical pass's. No unit colder than 200 K. No ring of copies. No heat of ice that is a
  line in `T`.

## 2. Basis and justification
| what the build stands on | number | where |
|---|---|---|
| the spread walk's module, second edition | `kernel_s5g.wasm`, sha256 `78735eee2dfeab9b…`, 1,817,465 bytes | `SPREADK2.md` |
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
The lead's choices on the design's eight open points stand in `water_runs/notes/KEPTSHEET.md`. Beside them:
1. **The referee keeps one file.** `spread5g.rs` gains a word `sums` that is no word of the page. Where it is clear
   the file is S5g's referee by bits, and `pin5g --print` shows it. `pin5e` sets it.
2. **The sums are taken at every pass that ends a step's first `g_finish`**: every step of mode 1, every look of
   mode 2. The count is of those passes.
3. **The hosts are a law's program.** `row5e.mjs` stands on `row5s.mjs` as that stands on `row5u.mjs`, and
   `press5v.mjs` takes it by `--law`. The files of the classical pass are not edited.
4. **`E()` adds `K` of the steps since it was last asked.** A block's mean of it is the block's `K`.
5. **The walk's own temperature is read in the unit.** The places' own temperature over the bath's is read at every
   look since the bath was set, and `g_own` follows it block by block. Before 25 looks it is law 7's classical one
   (`s5s_runs/row/row.json`, `cool`).
6. **The baths are the trial's**: S5s's over 0.05 ps, the four held over 1 ps, `keep` 200 steps, coins, a step of
   5 fs, every look whole.
7. **The columns of ice are laid at law 7's classical side and rise** (`s5s_runs/row/R1.json`), as every classical
   row is. `R1` handed to the builder is the warm ice's, `R1w` at 240 K under the spread.
8. **`R2` stands at 200, 220, 240 and 260 K**; the builder reads the two warmest. `W4` stands at 200, 220 and 240 K,
   and warm at 250 and 265 K.
9. **The fronts stand at the classical five**: 260, 275, 290, 305 and 320 K.
10. **The free energies are read at 250 and 270 K**: 600 molecules of ice and of the liquid, a spread walk with a
    third look at every 20th step and a classical twin in mode 2 beside each.
11. **The melting.** By the fronts, `row5j.mjs`'s `R7`. By the free energies, the zero of
    `ℓ (T − T_c)/T_c + D(T)`, with `T_c` and `ℓ` the classical 284 K and 7.08 kJ/mol and `D` what the spread adds
    to ice less what it adds to the liquid, a line through 250 and 270 K. The sheet takes the fronts' where their
    bar is met, else the free energies' where theirs is, and says which.
12. **`B`** is drawn pair by pair as `virial5s.mjs` draws it. At each place both molecules' widths are found from the
    two sides' pushes by `g_wide`, three rounds from the free width over eight draws, and the weight is choice 2.7's.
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
is the unit's name's FNV-1a 32. With `--spread zero`: `g_widths(0, 0, 0, 0)`, `g_baths(0, 0)`, the classical bath.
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

**Planted faults**, each an edit of one match. In the kernel's text: the new sums made to forget; the new sums under
`g_own` alone; one side only; the moment not sent back; the push with the spread stretched; the count gained at
every molecule. In `kept5e.mjs` and `row5e.mjs`: `K` left out; `K` whole, its half left out; `Φ` left out; the half
of `k a` left out of `Φ`; the term of `M_q` left out; the host's spring in the place of the walk's own; one width for
all in a slab, which the host refuses; the mode left off in a unit, which the host refuses; the classical `B` handed
with a spread pass, which S5 on the pass catches.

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
