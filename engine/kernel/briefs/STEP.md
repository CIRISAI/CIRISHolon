# Brief 43: the count with the walk's step right

Build mode. `COUNT.md` hears a walk and takes each heard frequency for the spring's own. A walk of step `t` swings a
spring of frequency `ω` at `W`, with `ω = (2/t)·sin(Wt/2)`, and it draws the spring's places hotter by `tan(y)/y`,
`y = Wt/2`. `COUNT.md` is written for walks at 2.5 fs, and law 7's pass walks at 5 fs. This brief is S5c: the count
of S5n with the step in its weight. A number "on trial" was computed outside the tree, and the build reads none. It is
built: `kernel_s5c.wasm`, `S5C_RESULTS.md`, 6 of 6 tests with its walks. The brief is number 43, for 33, under which
it was written, is `SUMMED.md`'s.

## 1. What it does
- **It counts each spring at its own frequency.** Where the heard frequency stands in S5n's weight, S5c has
  `ω = (2/t)·sin y`.
- **It cools each share.** A heard share is the heat of the half steps' speeds, which the step raises by `tan(y)/y`.
  Each share is multiplied by `y·cos y/sin y`, and each motion is made whole again: travel 3, a turning 1.
- **It reads the walk's own thermometer.** The factor that makes a motion whole is the heat of that motion's speeds
  over the heat of the soft motions' places. `u_heat` hands up the four and the whole's.
- **It keeps S5n.** A step of zero gives S5n's reading by bits. S5n's module, sources and pins stay byte for byte.
- **The demo.** `node gate5c.mjs --walk MODULE`: one walk's ear beside its pushes, and three steps beside each other.
- **Not in it.** A beat of several steps (`LOOKS.md`, `m` over 1). The far end of the road and the kept spread
  (#547). Ice's own reading (#548). The counted rows on `main` are heard again by the pass's own programs.

## 2. Basis and justification
| what the build stands on | number | where |
|---|---|---|
| the count of S5n, its ear and its five reads | 1.1 ms a count | `S5N_RESULTS.md` |
| a spring under the leapfrog: `x(n+1) − 2x(n) + x(n−1) = −(ωt)²·x(n)` | `ω = (2/t)·sin(Wt/2)`, exact | part 4, B5 |
| the half steps' speeds differ by the push: `v(n+½) − v(n−½) = t·F(n)/M` | exact for any force | the walk's step |
| the energy that such a walk keeps: `½mv² + ½mω²cos²y·x²`, `v` at the step | places hot by `tan(y)/y` | part 4, B5 |
| law 7's pass and its clock | 5 fs, every look at every step | `FINE.md`, `S5S_RESULTS.md` |

**Prior art.** A spring under the leapfrog and the energy that the walk keeps in place of the spring's own are the
textbook's (Leimkuhler and Reich, Simulating Hamiltonian Dynamics, 2004). The count on a spectrum is Berens, Mackay,
White and Wilson's (1983). This brief joins the two and adds nothing to either.

**Why the shares are hot.** A walk that keeps `E' = ½mv² + ½mω²cos²y·x²` moves as the true flow of `(W/(ω·cos y))·E'`
does. Heat shared evenly over such motions gives each `⟨x²⟩ = (kT/mω²)·tan(y)/y`. The half steps' speeds, which a
take reads, hold `⟨v²⟩ = (kT/m)·tan(y)/y`. So a spring of a high frequency holds more of the heard heat than its one
share, and the bath, which reads the same speeds, stands over the heat of the soft motions' places.

**The pushes are hot by the same factor.** The mean squared push over the mass is the half steps' heat times the
sum of the heard shares over `ω²`, for any force. So this walk's own pushes read a first order that is not the
count's: they hold `tan(y)/y` once more at each frequency. The gate holds the ear to the pushes by that sum (read 5).

**On trial**, law 7, nothing free:

| what | as read | with the step right |
|---|---|---|
| free energy added at 5, 2.5, 1.25 fs, 240 waters, 294.7 K, kJ/mol | 2.682, 2.608, 2.542 | 2.557, 2.578, 2.535 |
| the first order's ear over the pushes, by motion, 600 waters, 12 ps | +2.5 to +5.0% | +0.1, +0.6, −0.1, −0.3% |
| the same on a second walk | +2.5 to +5.0% | +0.9, +2.2, 0.0, +1.4% |
| the soft motions' places under a bath of 300 K, by the two walks' spectra | | 293.9 and 295.7 K |

The pushes of the two walks were read at one frame in ten, and their errors are 1.0 to 1.7%. The walk's thermometer
of `COUNTED.md`, rule 1, reads 294.7 K there. By the closed form on law 7's rows the fault is −5.3% of the free energy
at 250 K, −5.1% at 280 K, −4.7% at 320 K and −5.0% in ice at 240 K, each ± 0.5, and −4.4 to −4.9% of the energy.

**The arithmetic that sizes it.** A count passes 1,023 frequencies. Each gains two sums of twelve terms, 50,000
multiplies and divides a count, under 0.1 ms. A take and a step are S5n's.

## 3. Choices made here
1. **The word is the walk's own step.** `u_start` writes `m_DT` into it, so the pass's programs hear S5c with no
   change. `u_step` replaces it. Zero gives S5n's reading.
2. **The sine and the cosine are two sums of twelve terms**, in the kernel's own arithmetic, the same operations in
   the referee. They hold every gap from 1 to 8 and every step up to the time between two readings. The table of
   cosines of B6 holds gaps 1, 2, 4 and 8 alone.
3. **The shares and the frequencies that are handed up stay as heard**: `u_power` and `u_wave` are S5n's.
4. **The width takes the spring's own frequency** and the cooled share, as the energy does.
5. **Two reads more.** `u_heat` is the heat of each motion's speeds over the soft motions' heat. Read 5 is the first
   order that the walk's own pushes show: the heard shares over `ω²`, times the motion's heat. G1 stands on both.
6. **G1 holds read 5 to the pushes, not read 3.** Read 3 is the count's first order, cooled. On trial it stands 0.4
   to 7.6% under the pushes of a walk at 5 fs, as the basis has it. The free turning's part, which holds no push, is
   added to the pushes' side: `(ħ²/24)·(I_b − I_c)²/(I_a·I_b·I_c)` for the turning about `a`.
7. **G2 walks 60 ps at each step.** "Within 1% of each other" is read as every pair. A part of 5 ps scatters by 0.7
   to 1.0% on trial, so twelve parts stand under each count. The baths are 300, 296.03 and 295.03 K, which
   `COUNTED.md`'s thermometer gives for places at 294.7 K. Each count is made at its own walk's heat over `u_heat(4)`.
8. **A beat of several steps is refused nothing and promised nothing.** Under `m` over 1 the parts looked at once a
   beat carry another step, and one word does not hold both. The pass walks `m = 1`.
9. **The rows on `main` are restated, on trial, and not heard again here.** Their spectra were not kept. At least
   twelve rows are heard again by both counts on one walk. The motions' sum, the read with the free turning's part
   in it, is the number whose ratio is formed, for steam's free energy crosses zero. The ratio is laid as a smooth
   function of temperature and density, and all 102 rows are restated by it with its error added.

## 4. Build, precisely
- **B1, the module.** `kernel_s5c.wasm`: S5y's fragments unchanged, `src_s5c/00_memory.wat` and `9v_count5.wat`, a
  fork of `src_s5n/`. `build_s5c.sh [out] [dir] [law] [the law's arguments]` is `build_s5n.sh` on `src_s5c/`. The
  pages are S5n's: 226 of the count, 1,613 on S5y.
- **B2, the state.** S5n's first page, and on it three more: `step` f64 @352; the heats, five f64 @360 to @392,
  travel, three turnings and the whole; the pushes' first order, five f64 @400 to @432, in `kT`.
- **B3, `u_start`** is S5n's, and then `step = m_DT`.
- **B4, `u_step(t) → i32`** writes `|t|` into the word and returns 0. Refused: 5 before a start; 10 a `t` under 0,
  over the time between two readings, or no number. The reads change at the next `u_count`.
- **B5, the weight**, in `u_count` after the shares. With `step = 0` it is S5n's, operation for operation, and the ten
  new words are 0. Else, for `j` from 1 to 1,023, with S5n's `ω_j = π·j/(1024·gap·DT)`, the heard frequency:
  - `y = (step/2)·ω_j`, which is `π·j/(2048·gap)` under the walk's own step;
  - `s = sin y/y` and `c = cos y`, each by twelve steps from `x = 1`, `k` from 12 down to 1: `x = 1 − y²·x/d`, with
    `d = 2k·(2k+1)` for `s` and `(2k−1)·2k` for `c`;
  - the spring's own frequency `w = ω_j·s`, the weight `g = c/s`, and the cooled share `S'_j = S_j·g`;
  - `h = ħ·w/(2kT)`, and S5n's five sums with `S'_j` for `S_j` and `w` for `ω_j`; read 4's sum is over `w²`;
  - the motion's `norm` gains `S'_j` and its `pushed` gains `S_j·h²/6`. At `j = 0` the weight is 1.
  After the pass `heat = 3/norm` for travel and `1/norm` for a turning. Each of the motion's five sums and its
  `pushed` is multiplied by `heat`. The widths, the whole and choice 3's part are then S5n's. The whole's heat is
  `(3·heat_0 + heat_1 + heat_2 + heat_3)/6`, and the whole's `pushed` is the four's sum.
- **B6, the reads.** `u_read(kind, motion)` takes kind 5, the pushes' first order. `u_heat(motion)`, 0 to 4. Out of
  range, at a step of zero and before a count they are 0. Every other read is S5n's.
- **B7, the referee**, `water5/count5c.rs` beside `count5.rs`, which stays as it is, and `water5c.rs`'s scripts:
  `hear`, S5n's walk weighed under four steps; `cosine`, one frequency a motion; `two`, two frequencies a motion of
  unlike heat; `refuse`, `u_step`'s codes. `pin5c` writes `pins5c.json`, and `PINS5C_SHAPE.md` names its fields.
- **B8, the gate**, `gate5c.mjs [module] [--walk MODULE]`. G1 and G2 walk law 7 on `MODULE`, which
  `bash build_s5c.sh MODULE "" s5v --law DIR` builds from `node row5s.mjs fold DIR`. Without `--walk` they are named
  as not walked and the gate ends with 1.
  - G1: 240 waters of `grow5s.mjs`'s melt, 3 ps at 500 K, 2 ps at 300 K, then 5 ps under a bath of 300 K at 5 fs.
    10 ps more are heard at every step, the bath on. At every take the gate forms `F²/M` and `τ_a²/I_a` of each
    water from the module's forces. `T` is the mean of `m_temp` over the takes. After `u_count(T)` the places' heat
    is `T' = T/u_heat(4)`. After `u_count(T')` the ear is `kT'·u_read(5, motion)`, and the pushes are
    `ħ²·ACCEL/(24·(kT')²)` times the mean, the free turning's part added.
  - G2: the same water, melted the same way, then 5 ps and 60 ps heard under its bath at 5, 2.5 and 1.25 fs, with
    readings 5 fs apart, gaps 1, 2 and 4. Each is counted at its own `T'`. The count is `kT'·u_read(0, 4)`.
  - G3: the calls of `pins5n.json` run on S5c's module with `u_step(0)` after every start that names a water.
- **B9, the restated rows, on trial.** A unit of the pass is walked again on law 7's module with S5c's count. At the
  end of each part the count is read at a step of zero and at the walk's step, at the part's own temperature. The
  step of zero gives the row on `main` by bits. The ratio and its function are choice 9's.

## 5. Done when
| test | green iff |
|---|---|
| G0 the referee's own | `kernel5c_ref`: the two sums against the host's; the closed forms; a step of zero; the pins |
| G1 the pushes | read 5 stands within 1.5% of the pushes for travel and for each turning |
| G2 three steps | the counts at 5, 2.5 and 1.25 fs stand within 1% of each other, every pair |
| G3 a step of zero | every record of `pins5n.json` is S5c's by bits, its digests with it |
| G4 bits | the module equals `pins5c.json` at every record |
| G5 two frequencies | a ring's sums of two cosines a motion read the gate's own closed forms within 0.5% |
| G6 the rest | `u_step`'s refusals move nothing; no imports; memory; S5n's files by their digests; part 6's cost |

G5 stands at 250 K under steps of 5, 2.5 and 1.25 fs and readings 5 fs apart, with every read, the heats and read 5.
G1 and G2 are walked by hand on law 7 and their readings stand in `S5C_RESULTS.md`; the gate of every push runs the
others.

**Planted faults**, one edit each: the step left out; the weight `y·cos y/sin y` left out; the wrong gap, `y` as
though a reading stood at every step; a motion not made whole; the width over the heard frequency; the sine's sum
one term short; a step of zero cooled; `u_step` that takes a step over its bound; the heats written at a step of
zero. Each test has one that it alone or with others turns red, and the table of `plants5c.mjs` names which.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FS1 read 5 over the pushes, each motion, 5 fs | −1.0 to +1.0% | 1.5% (G1) | 20 ps; then the lead's word |
| FS2 the places' heat under a bath of 300 K, 5 fs | 293.5 to 296.0 K | 1.5 K from rule 1's 294.7 | reported as read |
| FS3 the count at 5, 2.5 and 1.25 fs, kJ/mol | 2.53 to 2.59 each | every pair within 1% (G2) | 120 ps a step |
| FS4 right over read, the liquid's free energy, 250 to 320 K | −4.7 to −5.3% | its error under 0.5% | more rows |
| FS5 the same in ice at 220 K | −4.5 to −5.5% | its error under 0.5% | more rows |
| FS6 a count on 1,200 waters | 1.1 to 1.3 ms | 2 ms, the median of five | the sums by a table |
| FS7 the counted sheet restated: density at 300 K under the classical | 1.82 ± 0.13% | beside 2.00 | as read |
| FS8 the same: the heat of boiling at 300 K under the classical, kJ/mol | 7.75 ± 0.08 | beside 8.12 | as read |
| FS9 the same: the melting under the classical, K | 30 ± 4 | beside 31.4 | as read |

FS7 to FS9 are the numbers that #546 foretells for the step alone. No number of real water enters a bar.

**What is not claimed.** The weight is a spring's. A motion that is no spring, the free travel of steam and a free
turning, has a step's fault of its own, small where its frequencies are low. The restated rows are on trial until
the pass is heard again. The count remains the count of the classical walk's motions (#547).

## 7. Tasks
1. The referee, `kernel5c_ref`, `pin5c` and the pins. 2. `src_s5c/9v_count5.wat` by hand, `build_s5c.sh`, the gate
and its faults. 3. G1 and G2 on law 7. 4. Twelve rows and more heard again, the function, the 102 rows restated, the
counted sheet laid on trial. 5. `S5C_RESULTS.md`, `COUNTED_RESULTS.md`'s corrections. 6. The lead's: the register,
the statements, the pass heard again by S5c, the sheet laid once with #547 and #548 in.

## Amendments, each written when its cause was read

**Before G1 and G2 were walked, after G3 to G6 were green.**
1. **The gate's words.** `gate5c.mjs [module] [--walk MODULE [--heard FILE]] [--no-walk] [--no-cost]`. With neither
   `--walk` nor `--no-walk`, G1 and G2 are red and the gate ends with 1. `--no-walk` names them as not walked and is
   the gate of every push. `--heard FILE` keeps each walk's sums and each take's pushes, 22 kB a part. A walk that
   stands in the file is weighed and not made again, so a planted fault of the weight reads the same walks.
2. **One walk serves G1 and G2.** G1's water and its preparation are G2's at 5 fs, so G1 is read on the first 10 ps
   of that walk. The gate reads the pushes at every take of its 60 ps and tells that span beside G1's. The bar stands
   on the 10 ps, as B8 has it.
3. **The sums' fault is three steps short, not one.** With eleven steps and with ten no bit of `pins5c.json` moves:
   at a quarter turn the first term that ten steps leave out is 8e-19, under an f64's rounding. Twelve steps hold two
   to spare. The fault is planted at nine steps, whose first term left out is 1.6e-16 there, and G4 reads it.
4. **The plants.** `node plants5c.mjs [name ...] [--walks DIR FILE]`. With `--walks` each fault is built once more on
   law 7 from the fold `DIR` and weighs the walks kept in `FILE`, so G1 and G2 are asked too. Without it they are not.
5. **A trial on a short walk is no reading.** One part of 5 ps after 1 ps of preparation read the turnings 1.3 to
   3.2% over their pushes and travel 0.2% under. Its water had not settled. It is told here because it was seen
   before G1's walk.

**After G1 and G2 were walked on 60 ps a step.**
6. **G2 missed its bar on 60 ps, and the gate walks 120 ps a step.** On 60 ps the counts read 2.5668 ± 0.0058,
   2.5836 ± 0.0056 and 2.5971 ± 0.0125 kJ/mol at 5, 2.5 and 1.25 fs, 1.17% apart at the most, over the bar of 1%.
   Part 6 names 120 ps a step for that (FS3). The gate takes the span as a word, `--ps N`, and 120 ps is its own.
   The first 60 ps of each longer walk are the shorter walk's by bits. On 120 ps the three read 2.5693 ± 0.0064,
   2.5940 ± 0.0044 and 2.5950 ± 0.0071 kJ/mol, 0.99% apart at the most. The bar stands as it was written.
7. **The pushes are read on every walk.** The gate reads them at every take of the three walks and tells each walk's
   ear over its pushes beside G2. G1 stands on the first 10 ps at 5 fs, as B8 has it.
8. **The plants' words.** `node plants5c.mjs [name ...] [--walks DIR FILE [--ps N]] [--one]`. `--one` gates a single
   module at a time. `--ps N` names the span of `FILE`'s walks where it is not 120 ps.
9. **FS3's range is missed by two of three.** The counts at 2.5 and 1.25 fs stand 0.004 and 0.005 kJ/mol over the
   2.59 that was said before any run. FS1's range is missed by travel, +1.03% where 1.0 was said. Both bars hold.
10. **What the walks show past the bars.** One walk's count moves by 5% between its parts of 5 ps, 2.511 to 2.635
    kJ/mol at 5 fs. The errors under G2 are the parts' scatter over the root of their number, and a slow drift is
    not in them. The count at 5 fs stands 0.95 and 0.99% under the two finer steps', and those two stand 0.04%
    apart. The second 60 ps alone read −1.25%, −0.81% and +0.44%. The weight is a spring's, and that is its size in
    the liquid at 5 fs.
11. **The bath reads the sites, and the count hears rigid motions.** The sites' speeds between two looks are chords
    of each water's turning. The four motions' own heats of speeds, row 0 of the count's sums, add to 0.36% less
    than the bath's reading at 5 fs, 0.09% less at 2.5 fs and 0.02% less at 1.25 fs. `u_heat(4)` holds the springs'
    part alone, and G1 and G2 count at the bath's reading over it. Counted at the motions' own heat over it, on
    trial, the three steps stand 2.5775, 2.5960 and 2.5955 kJ/mol, 0.71% apart at the most.

**After the rows were heard again.**
12. **35 of the pass's 102 heard rows are heard again, and 67 are not.** They stand in 15 units, each the pass's by
    its calls, its steps, its digests and every number of its rows. The box laid at 0.96 g/cm³ is not walked again:
    its three rows take 39 minutes of a processor, and the function holds their place. The box laid at 1.07 g/cm³ is
    walked with half of the pass's time a reading. It is not the pass's walk, and its two rows serve the function
    alone.
13. **FS4 and FS5 hold.** The liquid's free energy reads −4.92 to −5.07% on six rows from 250 to 320 K, each ± 0.01
    or 0.02%. Ice at 220 K reads −5.14 ± 0.03%.
14. **FS7 to FS9.** The restated sheet has the liquid 1.73 ± 0.14% under the classical one at 300 K, its heat of
    boiling 7.71 ± 0.04 kJ/mol under and the melting 30.4 ± 4.2 K under. Each stands inside the error that part 6
    says.
15. **A sheet of both kinds of row does not hold.** With the 67 rows left as the pass has them and the 35 at the
    walk's step, the fluid's function misses its rows by 10.6 of their errors, and D4 of `COUNTED.md` is red. So
    every row that is not heard again takes the function, as choice 9 has it.
16. **What is kept.** `s5c_runs/` holds the rows, the function, the sheets side by side, and the sums of G2's walks
    with the gate's words on them. The programs that restate the rows stand outside the tree, and `rows.json` gives
    their arithmetic in words.
