# FIRST-FILL-RATE: the walk's own write fills the heaviest state at the rate FIRST-FILL-1 asks, and keeps `0.99838` of the filled excess

Campaigns 117 and 119. A derivation, 2026-12-14, on `omega/first-fill-rate`: `lean/CIRISHolon/FirstFillRate.lean` (the
algebra) and `conformance/omega/first_fill_rate/fill_rate.mjs` (the arithmetic, committed before it was run; output
`RUN2.txt`).

## The finding

**The walk's first frame writes the heaviest state a third at each of tier one's frames and whole at frame 9. In the measure
FIRST-FILL-1's bar reads, the inverse decays' weight on the state's deficit, that write equals line G at `G = 1.012`, against the
`G* = 1` the read asks: `0.976` of the deficit the asked rate leaves, `428` times the published leading-order rate. The filling
ratio is `R_fill = 0.99838`, inside the read's bar (`|R - 1| + tol_R = 2.1e-3 <= 0.01`): the excess comes out with the filled
start's sign and `0.99838` of its size. On the loop's filled value at the cell, `6.0998e-10`, that is `eta = 6.090e-10`, inside the
measured band `6.086` to `6.168e-10`. The loop's filled value is itself fixed from the measured excess (the ledger, (b)): what this
note pays is the fill and the factor `R_fill`; the size's own value is the loop's, with one tan beta owed.**

The smallest piece. The universe at the walk's first frame expands by half of itself per frame: that is what a radiation bath
does one frame after the start (`expansion_first_frame`). The walk writes a record a third at a time and makes it whole in a beat;
the first frame's record is whole at frame 9 (`RipplesWrite`, ruled 2026-12-14). A state written whole by frame 9 is full long
before it decays (its decays start near frame 9,000). How much the slow start costs is what FIRST-FILL-1 measured on its line G:
the rate equal to the expansion at frame 1 leaves the excess within `0.17 %` of the filled start. The walk's write leaves a little
less deficit than that rate does, so the excess comes out right-signed and at its filled size.

## The steps

1. **The expansion per frame** (`expansion_per_frame`, algebra). H0's frames: frame `n` is `a` Planck times long and ends at
   `T(n) = M_Pl / sqrt (2 h a n)`; in the radiation era `H = h T^2 / M_Pl`. So `H` times a frame is `1 / (2 n)`: `1/2` at frame 1.
   The record's `T_1 = 1.6353e18` GeV is reprinted from it (`RUN2.txt` line 3).
2. **The walk's write** (`write_whole_at_nine`). One frame writes a third, the beat makes it whole; a tier-`j` beat is `3^(j+1)`
   frames; the first frame's holder spans the cell and the three-cell step, so its record is whole at frame `9` at every tier
   (`RipplesWrite.frame_nine`, `EndToEnd.tilt_write_frame`). The heaviest state is massive, so it writes in thirds
   (`EndToEnd.massive_writes_thirds`); its occupation is its record, written whole into its cell (holonomics, ruled 2026-12-13).
   Tier one writes its thirds at frames `3, 6, 9`: the state's deficit is `1, 2/3, 1/3` on `[1, 3], [3, 6], [6, 9]` and zero after.
   Its mean rate is `1/9` a frame, `2/9` of the expansion at frame 1 (`write_rate_over_expansion`).
3. **The bar's measure.** The record's equation is linear in the heavy state (`walk.rs` `source`; `FIRST_FILL1_STAKE.md` section
   2): the sectors' source is `D x`, so a deficit moves the excess by its weight `integral D Delta S dz`. At `z << 1`,
   `D dz = K z_first^3 sqrt n dn / 4`. Line G's deficit is `exp (-G (sqrt n - 1))`; at `G = 1` its weight is `10` in units of
   `K z_first^3 / 4` (`lineG_antideriv`, `lineG_one_value`, `lineG_partial_le`). The walk's write carries
   `16/3 + (2 sqrt 3 + 4 sqrt 6) / 3 = 9.754` (`walk_deficit_closed`, `walk_deficit_window`): `0.975` of line G's at `G* = 1`
   (`walk_below_lineG_one`). With the exact `D = K z K1/K2` and `N_eq` the ratio is `0.976` (`RUN2.txt`).
4. **The coefficient, read off FIRST-FILL-1.** Each line-G point of the read gives `c = (A2_X - A_X) / I_G`. At `G = 1, 2, 4, 8,
   16` it is `0.14993` to `0.15007`, the same to `9.6e-4`: the read is linear in the deficit there. The walk's excess moves by
   `c I_w`, against the filled start under the walk's own rates, `A2 = +1.2540075e-3` (the write acts only while it writes; after
   frame 9 the state runs on the record's `D`, as FIRST-HEAT-3's A2 does). Write phase: `1 - R = 9.51e-4`.
5. **The handover.** At frame 9 the written state is at `N_eq(z_9)`, below the filled start's own `N` by `x_ref = 2.18e-4`. That
   is a persisting offset of the start, the kind the record measures with its two filled starts (`Z0 = 0.01` and `z_s`: `A` moves
   by `3.054` relative per unit of `N`, `FIRST_HEAT3_CELL_RESULTS.md`). Its share: `6.65e-4`.
6. **Together.** `R_fill = 1 - 9.51e-4 - 6.65e-4 = 0.99838`. The read's own `tol_R` at `G = 1` is `4.89e-4`, so
   `|R - 1| + tol_R = 2.1e-3`, inside the bar `0.01` (the record's `G6_RICH`) by a factor `4.8`.
7. **The size.** The loop's filled excess at the cell's fixed point is `a d A2 / n' = 6.0998e-10`. That fixed point solves
   `n' = a (d / eta) |A(n')|` at the measured `eta` (CELL-WIDTH-1), so `6.0998e-10` is the measured `6.1e-10` returned to the root's
   residual; in the closed loop (TABLE-ROWS-2) the same statement is the horizon predicted from the measured `eta`, equal to the
   measured horizon at tan beta `51.9`. With the walk's fill, `eta = 0.99838 x 6.0998e-10 =
   6.090e-10`, inside the measured band. In the closed loop the same factor moves the predicted horizon by `0.9984`.

| the fill | equals line G at | `R_fill` | `|R - 1| + tol_R` | `eta` |
|---|---|---|---|---|
| **the walk: tier one's thirds, whole at frame 9** | **`G = 1.012`** | **`0.99838`** | **`2.1e-3`** | **`6.090e-10`** |
| beside: the write starting at frame 1 (FIRST-FILL-1's empty start at `z_first`), whole at frame 10 | `0.913` | `0.99806` | `2.4e-3` | `6.088e-10` |
| beside: tier one written evenly, `n/9` | `1.216` | `0.99869` | `1.8e-3` | `6.092e-10` |
| beside: the heavy copy's own beat, whole at frame 3 | `2.888` | `0.99970` | `7.9e-4` | `6.098e-10` |
| FIRST-FILL-1's line G at `G* = 1` (the asked rate, run on the kernel) | `1` | `0.99827` | `2.2e-3` | |
| FIRST-FILL-1's line Y, the published leading-order rate | `2.34e-3` | `-1.951` | | wrong sign |

Every reading of the write is inside the bar. The one RUN1 printed beside, `R = 0.9907`, carried the handover offset at line G's
small-`z` coefficient all the way to `z = 1`; the offset is a start shift and the record's two filled starts price it (RUN1 is kept
in the directory; the fix is its own commit).

## What the size waits on, and how each enters

- **One tan beta (campaign 136).** The loop closes on the measured horizon at tan beta `51.9`, where the same coupling puts the
  top at `178.5` GeV; at the top's tan beta `48.93` the closed loop's horizon is `1.89` times the measured. Tan beta enters
  through `y_U`, so through `K` and `A2`: `eta = R_fill x a d A2(K) / n'`.
- **The `Delta L = 2` washout (DL2-WASH-1, campaign 121).** The record's loop carries the decays and inverse decays. The
  `Delta L = 2` term adds to the washout in the `m1` direction and multiplies `A2` by its survival `S_2`:
  `eta = R_fill x S_2 x 6.0998e-10`. `R_fill` does not depend on it: the fill is over by frame 9, `z = 0.031`, before the washout
  acts.

## The premises

| premise | kind | where |
|---|---|---|
| H0's frames: frame `n` is `a` Planck times, `T(n) = M_Pl / sqrt (2 h a n)`, radiation era at `g* = 228.75` | definition, the record's | `FIRST_HEAT3_STAKE.md` H0; `FIRST_FILL1_STAKE.md` section 0 and R-BATH |
| the cell, `a = 4 sqrt(ln 2) / 3` | theorem | `ClosedGroup.cell_of_sixteen` |
| one frame writes a third, whole at the beat | theorem | `StraightLine.step3_thirds`, `EndToEnd.write_rule` |
| the first frame's record whole at frame 9 at every tier | ruled principle, 2026-12-14 (the write rule; the holder of four cells) | `RipplesWrite.lean`, `EndToEnd.tilt_write_frame`, `Ruled.holder_span` |
| the heaviest state writes in thirds | theorem (it is massive) | `EndToEnd.massive_writes_thirds`; `Locks.rate_class_vector` |
| a record is written whole into its cell at every scale | ruled principle, 2026-12-13 (holonomics) | `FIRST_RIPPLES_NOTE.md` line 105 |
| a state's occupation is such a record (the heaviest state's occupation, written by the first frame in thirds and whole at frame 9) | ruled principle, holonomics extended by the research lead 2026-12-14: "Yes holonomics covers it" | this note, ledger (a) |
| the record's equation, linear in the heavy state; the source `D x` (R-SRC) | definition, the record's | `walk.rs` `source`; `FIRST_FILL1_STAKE.md` section 2 |
| line G's `A_X`, `A2_X`, `R_fill`, `tol_R` at the cell | read on the kernel | `first_fill1_runs/READ1.txt` lines 26 to 33 |
| the filled starts `A(Z0) = +1.2540024e-3`, `A(z_s) = +1.2539937e-3`; `A2 = +1.2540075e-3` | read on the kernel | `FIRST_HEAT3_CELL_RESULTS.md`; `READ1.txt` line 4 |
| `K = 2.8642`, `n' = 20356.38`, `z_first`, `d = 8.92e-3` | read on the kernel (the cell's fixed point) | `FIRST_HEAT3_CELL_RESULTS.md` |
| `eta = 6.1e-10` (band `6.086` to `6.168e-10`) | measured | `FIRST_HEAT1_STAKE.md` line 114 (Planck 2018) |

The Lean file's hypotheses are positivity of `h`, `a`, `n`, `M`. Two things stated plainly:

- **(a) The state's occupation as a record written in thirds.** Holonomics (ruled 2026-12-13, `FIRST_RIPPLES_NOTE.md` line 105)
  is ruled for "a record ... written whole into its cell at every scale (read's bit, step's word, horizon)"; the write frame 9 is
  ruled for the first frame's record (`RipplesWrite.lean`, 2026-12-14); `massive_writes_thirds` is proved for a carrier of the walk
  with `K_b != 0`. **That the heaviest state's occupation number is such a record, filled by that write, is a ruled principle:**
  holonomics, ruled 2026-12-13, extended by the research lead on 2026-12-14 to a state's occupation, in his words: "Yes holonomics
  covers it".
- **(b) What `6.090e-10` depends on.** `eta = R_fill x a d A2 / n'`. `R_fill = 0.99838` depends on `K` (through `D` in the weight)
  and on line G's read; it is insensitive to tan beta and the horizon at the level printed. `A2`, `n'` and `K = 2.864` are the
  cell's fixed point: `K` is `washout_k` at the lightest neutrino `2.24` meV (the dark-energy scale, measured, `Measured.m1`) and
  tan beta 50; `n'` is solved from the measured `eta = 6.1e-10`. In the closed loop the horizon is predicted from the measured
  `eta` and meets the measured horizon at tan beta `51.9`, so **tan beta is fixed by the measured excess together with the
  measured horizon**. The size `6.090e-10` therefore is not a prediction of `eta`: it is the measured `eta` times the fill's
  factor. A prediction of the size asks one tan beta from the top (136): at the top's `48.93` the closed loop's horizon is
  `1.89` times the measured.

## Run (FILL-WRITE-1)

The write walked on lane W's certified kernel `488faa8a` (`FILL_WRITE1_STAKE.md`, `FILL_WRITE1_RESULTS.md` on branch
`omega/fill-write1`, `58558a36`): **W-INSIDE**, `R_W = 0.9983161`, `|R_W - 1| + tol_R = 2.456e-3 <= 0.01`; **A-AGREES** with the
arithmetic's `0.998384` (`-6.79e-5` against `3.386e-4`). The write phase alone `9.513e-4` (arithmetic `9.509e-4`), the handover
alone `7.33e-4` (arithmetic `6.65e-4`; the record's second calibration gives `7.31e-4`). Read twice, byte-identical. The fill is
derived and run.

## Prior art and convergent findings

PRIOR_ART.md on main was read for each result (rows C63, C64, C66 and the leptogenesis lines 155 to 175, 397); web searches in
generic terms, standard mode, and extended for the thin one. The papers below were opened at their arXiv abstract and HTML pages
(the PDFs did not render as text, so no printed page numbers are cited).

| result of this note | match | relation |
|---|---|---|
| A heavy state that starts empty leaves an early asymmetry of the opposite sign, which a filled (thermal) start does not | Buchmüller, Di Bari and Plümacher, "Leptogenesis for Pedestrians", Annals Phys. 315 (2005) 305, hep-ph/0401240: with `N_i = 0` the efficiency factor is "negative since" `N_N1 < N_N1eq` for `z < z_eq` (eq. 35), and "a residual asymmetry survives ... as remnant of the cancellation between the negative and the positive contributions"; "If N1i=N1eq=3/4, then κf=1" (sec. 2.2). The same authors, "Some Aspects of Thermal Leptogenesis", New J. Phys. 6 (2004) 105, hep-ph/0406014: from "a vanishing initial N1 abundance" the production "lead[s] to a 'wrong sign' asymmetry that partially cancels against the asymmetry produced in the N1 decays" (sec. 3.2), eqs. (23) and (24) | **Convergent finding, credited** (the record already cites hep-ph/0401240 for it; confirmed by opening). In their equations at `K ~ 3` the positive part prevails; in the walk's ladder of fixed frames the empty start ends with the wrong sign (FIRST-HEAT-1, FIRST-FILL-1 line Y). Same mechanism, different final sign: the difference is the walk's frames, not the cancellation |
| The final asymmetry depends on the initial heavy abundance, zero against thermal | Buchmüller, Di Bari and Plümacher, "Cosmic Microwave Background, Matter-Antimatter Asymmetry and Neutrino Masses", Nucl. Phys. B643 (2002) 367, hep-ph/0205349: results "for two different choices of the initial N1 abundance, namely zero and thermal"; "for the most interesting range of m̃1 the dependence on the initial N1 abundance turns out to be very small"; "a theory of the very early universe, like inflation, is needed to calculate the initial conditions" | **Close relative.** They take the initial abundance as a choice; here it is the first frame's write, and the filled start is what the walk supplies |
| The production rate of the heavy state above its mass | Besak and Bödeker, "Thermal production of ultrarelativistic right-handed neutrinos: complete leading-order results", arXiv:1202.1288 (opened at its PDF by the record, FIRST_FILL1_STAKE.md) | **Credited**: line Y's rate; the walk's write is `433` times it in the bar's measure (`1.012 / 2.338e-3`) |
| A start in a bath at the Planck temperature, with no reheating, that supplies the heavy state filled | searched: "leptogenesis initial thermal bath at Planck temperature without inflation heavy Majorana neutrino abundance initial condition" (extended), "leptogenesis initial conditions Planck temperature no inflation reheating heavy neutrino equilibrium at Planck scale" (standard) | **No match found.** The nearest are reheating-temperature starts (hep-ph/0205349 above) and a braneworld start with a vanishing abundance (hep-ph/0508213, listed in the results, not opened) |
| `H t = 1/2`, `H` times a frame is `1/(2n)` | searched: "radiation dominated universe Hubble parameter H = 1/(2t) temperature time relation" (standard) | Textbook radiation-era cosmology; the one source opened for it (arXiv:1103.1916, a thesis) did not render, so no citation is given. Not claimed new |
| The write frame 9 applied to the heavy state | PRIOR_ART.md row C64 | **No match found** (C64: no published write frame from a nested ladder stepping by three) |

**Proposed PRIOR_ART.md row** (for the research lead):

> | C6x | The heaviest state filled by the first frame's write, whole at frame 9; an empty start leaves the excess's early part of the opposite sign (`lean/CIRISHolon/FirstFillRate.lean`; `conformance/omega/FIRST_FILL_RATE_NOTE.md`) | Buchmüller, Di Bari and Plümacher, hep-ph/0401240 (Annals Phys. 315, 305, 2005), eq. 35 and sec. 2.2; the same, hep-ph/0406014 (New J. Phys. 6, 105, 2004), sec. 3.2 and eqs. 23, 24; the same, hep-ph/0205349 (Nucl. Phys. B643, 367, 2002), zero against thermal initial abundance; Besak and Bödeker, arXiv:1202.1288, the rate | **Convergent finding on the early wrong-sign part, credited; close relative on the initial abundance.** Theirs: the initial abundance a choice, the wrong-sign part cancelled by the decays. Ours: the abundance the walk's first frame writes, and on the walk's frames the empty start keeps the wrong sign. A Planck-temperature start that fills the heavy state was not found. | opened at arXiv abstract and HTML pages, 2026-12-14 |

## Proposed text

**The fair table, row "matter over antimatter", its owed clause** (in place of "and the size from the first frame (campaign
117)"):

> the first frame's fill derived: the first frame writes the heaviest state whole at frame 9, equal in the bar's measure to
> line G at `G = 1.012` against the `G* = 1` FIRST-FILL-1 asks, so the excess keeps the filled start's sign and `0.99838` of its
> size (`FirstFillRate.lean`, `FIRST_FILL_RATE_NOTE.md`); owed: the size, which waits on one tan beta for the join and the top
> (campaign 136) and the `Delta L = 2` washout (DL2-WASH-1, campaign 121)

The row's word stays **partly** while 136 and 121 are owed.

**The owed edge "the first frame"** (in place of its first clause):

> what fills the heavy states at the start is the first frame's write, whole at frame 9, equal to the rate FIRST-FILL-1 asks
> (`G = 1.012` against `G* = 1`; FIRST-FILL-RATE); owed: that write on lane W's instrument, the bath's own thermalisation (119),
> the ripples

**CAMPAIGNS.md, 117**, a line after its state:

> The fill and the size, derived 2026-12-14 (`lean/CIRISHolon/FirstFillRate.lean`; `conformance/omega/FIRST_FILL_RATE_NOTE.md`;
> branch `omega/first-fill-rate`): the first frame's write fills the heaviest state at line G's `G = 1.012` against FIRST-FILL-1's
> `G* = 1`, `R_fill = 0.99838` inside the read's bar (`eta = 0.99838` of the loop's filled value, `6.090e-10` on the cell's fixed
> point, which is set from the measured `6.1e-10`); the occupation read as a record of the write is holonomics, extended by the
> research lead 2026-12-14; owed: one tan beta (136), DL2-WASH-1 (121), the write on lane W's instrument.

**CAMPAIGNS.md, 119**, a line after its state:

> FIRST-FILL-1's asked rate is met by the walk's own write (FIRST-FILL-RATE, 2026-12-14): whole at frame 9, `G = 1.012` in the
> bar's measure against `G* = 1`. Owed: the write on lane W's instrument, one run; the bath's own thermalisation at the first
> frame, 119's second read.
