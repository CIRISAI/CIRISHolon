# RANK-JOIN-1 amendment 1: the walk's root bound to lane W, the read's procedure, and the prior art opened

FROZEN 2026-12-09, committed alone after its one blind review (`rank_join1_prefreeze/AMEND1_REVIEW.md`, FREEZE AFTER FIXES; every
finding applied in one pass, section 5; the draft as reviewed is `rank_join1_prefreeze/AMEND1_DRAFT_as_reviewed.md`, committed at
`e1ff437d`), and before any gate of this stake is run. The stake's "amendment binding the walk root to the kernel's walk lane,
committed alone before any build" is lane W's contract, `SPEC_S1X_AMEND8.md`, frozen at `cc49ef9e` before lane W's first build
step; this file binds this stake's gates and read to that lane after the build. The
frozen stake (`conformance/unify/RANK_JOIN1_STAKE.md`, `1d7329fc`) stands in every line this file does not settle; this file changes
no bar, no branch, no predicted number and no definition of the stake. It fixes what the stake leaves to "the amendment binding the
walk root to the kernel's walk lane" (its header and order of work, items 2 and 3) and to the run.

misfits: M-OPTIMUM-AS-VALUE, M-FIRST-HIT-TAKEN, M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT, M-IDLE-CALIBRATED-TIMEOUT, M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-COND-PROBE.
- **M-OPTIMUM-AS-VALUE.** `n_max(K)` is printed as the walk's upper bound over `kappa` (the stake's words), never as `n*`.
- **M-FIRST-HIT-TAKEN.** Every crossing of `g` on the grid is bisected and printed, not the first; the branch reads all of them.
- **M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT.** The lane's letter, the kernel's digest and the frozen instrument's commit are named
  in the results beside every read.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, never a sensor.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant is read on its gate's own carrier (the cells or rows that gate prints) and is nonzero in that carrier: it changes the table, the reader or the constant that carrier reads, and nothing else.
- **M-HOMOG, M-COND-PROBE.** Contacted only by the scheduler's path (`~/.local/bin`) and by "inside" in its ordinary sense (a crossing inside the band, a state inside the grid); nothing is placed in space and no probe is conditioned on a region.

witness: `step5_no_change_no_matter` (StraightLine.lean: the excess is set by the read's change across frames; this stake reads the
walk's fixed point at the record's reader, the object step 5 names, and tests nothing the spine proves)

## 0. What was seen before this was written

- Lane W (`engine/kernel/SPEC_S1X_AMEND8.md` on `kernel/lane-w`) was built and its kernel gates run green: XW1, XW2 (0), (a), (b),
  XW3, XW4, XW5 and their plants (`engine/kernel/LANE_W_LOG.md`, the lane's record). Its device gate XW6 was running when this file
  was frozen. **No gate of this stake runs before `LANE_W_LOG.md` records lane W's letter (a).** Lane W's scripts are off every
  staked point of this stake (`K` drawn in `[5, 40]`, rungs `2, 4, 8`).
- **XW2 (b) reprinted `FRAME_JOIN1_RUN.txt`'s seven rows in platform mode**, which includes the record's own primary root at
  `K = washout_k(2.24, ...)` (`n* = 1.68561e4`, `kappa = 3.58211e-2`, `T* = 1.8767e16`) and the tan beta 45, 55 and `2c` rows.
  Those are banked lines, reprinted in the instrument's arithmetic.
- XW3 printed the largest relative difference of a root between kernel mode and platform mode over the lane's scripts: `5.0e-10`.
- **The runner** (`engine/kernel/rank_join1.mjs`, `engine/kernel/lanew_run.mjs`, `holon-kernel-ref/examples/lanew_ref.rs`) was
  written before this file and corrected after its review; it had not been run at any `K` of this stake.
- **No walk, root or `T*` at any `K` this stake reads, in kernel mode or on the kernel, was computed before this file.** No value of
  `g`, `K_x`, `r_x` or `n_max` at `K` in `[0.25, 4.04901]` other than FRAME-JOIN-1's banked rows exists from this session.
- **Two values of `m*`.** `k1 = washout_k(2.24, 228.75, 0.9996, 2, 174) = 2.8641866` is FRAME-JOIN-1's primary row's `K`; it
  implies the engine's `m* = 0.782072` meV, while the stake fixes `m* = 0.782187` meV (`m1/m* = 2.8642216`). Both print as
  `2.8642`. This file keeps the stake's `m*` in `G0`, the band edges and `r_x`, and G-PIN uses `k1`'s bits (the record's row).

## 1. The order of work's item 2: the prior art, opened

The four items the stake marks "from memory" were opened at their arXiv abstracts on 2026-12-09.
- **Buchmüller, Di Bari and Plümacher, hep-ph/0401240**: "Leptogenesis for Pedestrians", Annals Phys. 315 (2005) 305. The
  abstract works in `m~_1` and `M_1` and states that in the range `m~_1 ~ 8e-3` to `5e-2` eV "leptogenesis is dominated just by
  decays and inverse decays". The washout `K = m~/m*` is the body's notation, not the abstract's. The credit stands as written.
- **Branco, Gonzalez Felipe, Joaquim and Rebelo, hep-ph/0202030**: "Leptogenesis, CP violation and neutrino data: What can we
  learn?", Nucl. Phys. B 640 (2002) 202. Their finding: with SO(10)'s up-type Dirac masses, the LMA solar solution (the measured
  one) "would require a different hierarchy for the Dirac neutrino masses in order to generate the observed baryon asymmetry".
- **Akhmedov, Frigerio and Smirnov, hep-ph/0305322**: "Probing the seesaw mechanism with neutrino data and leptogenesis", JHEP 0309
  (2003) 021. With hierarchical, up-type-like Dirac masses the lightest heavy state comes out at `M_1 ~ 1e3` to `1e6` GeV and
  `eta_B <~ 1e-14`, short of the observed value, except at a level crossing.
- **The convergent finding, as opened:** both papers find that up-type Dirac couplings leave thermal leptogenesis short of the
  observed excess. Their setting places the lightest heavy state far below `1e16` GeV; this stake's places it at the walk's
  `T*`. If RJ-MISS-HIGH fires, the credit is to that shared finding (up-type couplings too small to make the excess), in this
  stake's setting. No number of the stake moves.
- **The seesaw** (Minkowski 1977; Yanagida 1979; Gell-Mann, Ramond and Slansky 1979): credited by name; no number of this stake
  rests on them. Minkowski's journal reference was not reached on a public page that renders without a browser; it stays as the
  stake cites it.

## 2. The carrier on lane W

**The lane and its letter.** Every walk, grid, root and direct check of this stake is lane W's (`SPEC_S1X_AMEND8.md` sections 2 to
5), read on the certified WebAssembly kernel. Under `SPEC_S1X.md` section 9 (ruling 7) a walk that has a Rust instrument moves to the
kernel only at letter (a); this stake reads only at lane W's letter (a), as `LANE_W_LOG.md` records it. The kernel's sha256, the
letter and the frozen instrument's commit (`9d2bfc20`, crate 2) are printed with every read.

**The tables, per `K`.** `wframes ladder <dir> <name> <K> 32,64,128`: the frozen instrument's `Ticks::new(&source(K),
&edges_tau(n, Z0, Z1))` for `n = 32, 64, 128`, written as bits; loaded into lane W's tables 0, 1, 2 with labels `32.0`, `64.0`,
`128.0` (FRAME-JOIN-1's `LADDER`). Every table's sha256 and FNV-1a 64 is printed.

**The record's reader at tan beta 50** (FRAME-JOIN-1 R1 to R3, as its record was printed): `p = 0.5`; `sxw_grid(0.5, 150, 1e-8,
2.0)`, the grid of `frame_join.rs` line 83 that printed the record (FRAME-JOIN-1 R3's text names 41 points on `[1e-3, 1]`; the
record was made with 150 on `[1e-8, 2]`, and the record is what G-PIN reproduces); `sxw_solve(c = 4.83e-3, y = 0.535, h = 1.66
sqrt(228.75), d = 8.92e-3, eta = 6.1e-10, scale = 1, 1.0, 1.0e9, 1200)`; `sxw_direct(0.5)`. `h` is formed by the host as `1.66 *
sqrt(228.75)` (FRAME-JOIN-1's `hh`), IEEE `sqrt`.

**The quantities read at one `K`.**
- **A refusal** of any lane export prints REFUSED, and nothing is read at that `K`.
- `n*(K)`: the largest root, `ROOTS[nroots - 1].n` (the scan rises, so the last root is the largest; FRAME-JOIN-1's "primary:
  largest"). Every root is printed, with `nroots`.
- **The direct check** (FRAME-JOIN-1 R3: "the direct value must agree with the interpolated one within 1 %, else the run is not
  read"; `frame_join.rs` marks NOT READ above `0.01`): `abs(n_direct / n* - 1) <= 0.01`. A largest root that fails it is printed
  NOT READ, and `T*(K)` is not read at that `K`.
- **No root**: `solve_ok = 1` and `nroots = 0`. Printed NO ROOT; `n*(K)` does not exist at that `K`.
- `T*(K) = epoch_temperature_gev(n*(K), 228.75)` (`frame.rs`, frozen crate 1), host arithmetic.
- `n_max(K)`: the header's `nmax` (`(d / eta) |A|max` over the grid), with `kappa*` and `|A|max`; printed as the upper bound.
- **The identity** at every `K` where `T*` is read (gates, grid and bisection points): `r_join = sin^4(beta) (m1 / m~)^2`, with
  `m~ = K m*`, `m_D(K) = (K T*(K) m* / sin^2 beta)^(1/2)` and `r_join = final_horizon_from_epoch(n*, 228.75, m_D(K)) / N_meas`,
  to `1e-9` relative (Y5's bar). A failure at any point gives RJ-NOT-READ.

**The closed forms** (host arithmetic: the host is `engine/kernel/rank_join1.mjs`, the referee `holon-kernel-ref/examples/
lanew_ref.rs` mode `arith` on the frozen `frame.rs`; the two print every figure G-ARITH lists and must agree to every printed
figure): `m* = 0.782187e-12` GeV (the stake's one `m*`), `sin^2 beta = 0.9996`, `m_D = 104.574` GeV (S-K, as printed),
`G0 = m_D^2 sin^2(beta) / m*` (`1.39754e16`), `g(K) = K T*(K) - G0`, `m1 = lightest_mass_mev(N_meas)` with
`N_meas = Universe::new(67.4, 0.685).n_final()`, `r_x = sin^4(beta) (2.86423 / K_x)^2`, the MISS-HIGH factor
`(2.02450 m* T*(2.02450) / sin^2 beta)^(1/2) / 104.574`.

## 3. The gates, bound (in this order: G-ARITH, G-PIN, G-READER, G-MONO, G-IDENT)

- **G-ARITH.** Host and referee print every figure the stake lists (`104.574`, `0.74466`, `205.050`, `172.426`, `243.847`, `14.78`,
  `1.35139e16`, `1.87674e16`, `1.92861`, `2.02450`, `1.39754e16`, `1.24587e5`), each to the figures shown, and agree. *Plant:* the
  Standard Model `g* = 106.75` (`h = 17.1511`) in place of `228.75` (`25.1067`) in both the host's and the referee's `T*`
  (`epoch_temperature_gev(n, 106.75)`) must move `T(n* = 4.76e4)` to `1.3512e16` and `T(1.68561e4)` off `1.8767e16`.
- **G-PIN.** `K = k1` (section 0). The kernel's `n*`, `kappa` and `T*`, printed with FRAME-JOIN-1's format, reproduce
  `1.68561e4`, `3.58211e-2`, `1.8767e16` (the record) and `1.87674e16` (the stake, six figures); and **bit for bit against the
  referee**: `walkw` in kernel mode on the same tables and calls gives the same bits for every `ROOTS` entry, `nmax`, `kstar`,
  `amax`, `imax` and the `A` and `FSCAN` digests. **The other half of G-PIN is FIRST-HEAT-3's G-A cell** (FIRST-HEAT-3 amendment 1,
  row 1); no read of this stake is taken before that row is recorded green. *Plant* (the stake's): `K = 64.2` tables where `k1` is
  asked must miss the figures.
- **G-READER.** At `K = k1`: `y = 0.421` (tan beta 45), `y = 0.732` (tan beta 55), and `c = 9.66e-3` (the `2c` row) reproduce
  `T* = 2.8506e16`, `1.2099e16` and `1.17e16` to the figures shown (the record's `1.1667e16` printed beside). *Plant:* `c = 2.415e-3`
  (halved) must give `T*` above the primary's.
- **G-MONO.** `T*(K)` printed at `K = 2.02450, 2.4, 2.8642, 3.4, 4.04901` (the literals). A point with no root is printed NO ROOT and
  does not turn G-MONO red (RJ-NO-ROOT reads it); a NOT READ point or a refusal does. Green when every read point is non-decreasing
  in `K`. `n_max(2.02450)` printed. Adjacent read pairs where `K T*` decreases are printed, deciding nothing.
- **G-IDENT.** `m_D = 205.050 / 0.9998` gives `G0' = m_D^2 sin^2(beta) / m*`; its crossing is bisected (section 4's rule) from
  `[2.4, 3.4]` with G-MONO's `T*` there. Green when `K_x` prints as `2.8642` (five figures: the stake's "within the bisection error")
  and `r_x` prints as `0.9992` (four figures; this alone needs `K_x` in `(2.864159, 2.864302]`), `|K_x / 2.8642 - 1|` printed. The
  offset is derived: `k1` is `4.7e-6` below `2.8642`; `G0'` sits `9.1e-6` above `k1 T*(k1)` (`1.22e-5` from `m1/m*` against `k1`,
  less `3.1e-6` from the rounding of `205.050`), which moves `K_x` by `9.1e-6 / (1 + s)`, `s = dln T*/dln K`; the bisection's
  half-width is `5e-6`. *Plant:* `m_D = 174` must give no sign change on `[2.4, 3.4]` (convicts), or `K_x` not printing as `2.8642`
  and `r_x` not printing as `1.92861` (six figures).

A red gate or an unconvicted plant stops the read (RJ-NOT-READ). Every gate prints every row.

## 4. The read

1. **The decisive root.** `K_e = 2.02450` (the literal), read in G-MONO. `n*(K_e)`, `T*(K_e)`, `g(K_e)` and `n_max(K_e)` printed.
   `g(K_e) <= 0` is the stake's "`n* >= 1.24587e5`, `T* <= 6.90311e15`"; both forms are printed.
2. **The grid.** `K_j`, `j = 0 .. 32`: the frozen `walk.rs`'s `geomspace(0.25, 4.04901, 33)` (the referee prints the 33 values as
   bits; the host takes them from there), joined with G-MONO's five literals; `4.04901` is in both, so 37 points, sorted. `T*` and
   `g` at every point; a point with no root, a NOT READ root or a refusal is printed so and is no end of a bracket.
3. **The crossings.** Each pair of consecutive read points with `g` of opposite sign, and each read point with `g = 0` exactly, is
   a candidate. Each pair is bisected in `K`: `Km = sqrt(Ka Kb)`, the half with the sign change kept, stop when
   `abs(Kb / Ka - 1) < 1e-5` (so `K_x` to `5e-6` and `r_x` to `1e-5`; a grid interval needs at most 14 steps, `[2.4, 3.4]` 16) or
   after 40 steps; `K_x = sqrt(Ka Kb)`. A midpoint with no root, NOT READ or refused stops that bisection (printed). At the final
   bracket `nroots` and `n*` are printed at both ends. **A candidate is a crossing** only if both ends have the same `nroots` and
   `|g(Ka)| + |g(Kb)| <= 2 (1 + s_max) 1e-5 G0`, `s_max` the largest `|Delta ln T* / Delta ln K|` between consecutive read grid
   points; otherwise it is printed "jump of the largest root" (or "bisection stopped"). Every candidate is printed with `r_x` and
   `T*(K_x)`.
4. **The branch**, exactly one, the first that applies:
   - **RJ-NOT-READ**: a gate red or a plant unconvicted; FIRST-HEAT-3's G-A row 1 not recorded green; the identity failing at a read
     point; or a root exists at `K_e` and the largest fails the 1 % check (or a refusal at `K_e`).
   - **RJ-NO-ROOT**: at `K_e`, `solve_ok = 1` and `nroots = 0`.
   - **The stake's one-root decision**: if G-MONO is green and no crossing lies in `[2.02450, 4.04901]`: `g(K_e) > 0` gives
     **RJ-MISS-HIGH**, `g(K_e) <= 0` gives **RJ-JOIN-HOLDS**.
   - Otherwise the grid's: **RJ-JOIN-HOLDS** (a crossing with `K_x` in `[2.02450, 4.04901]`); else, if an in-band jump or stopped
     bisection exists, **RJ-NO-ROW**; **RJ-MISS-HIGH** (every crossing below `2.02450`, or no crossing with every grid point read and
     `g > 0` at each); **RJ-MISS-LOW** (every crossing above `4.04901`: on this grid, which ends at `4.04901`, it cannot fire, and
     "`g < 0` throughout" falls to RJ-NO-ROW, as the stake's table says); **RJ-NO-ROW** (anything else, an unread grid point
     included).
   Both the one-root decision and the grid's reading are printed, with which one decided.
5. **Printed beside, deciding nothing, and not the stake's line** (the stake's beside line is `K_x` with the reader at tan beta
   `48.93`, owed with R7 because the record holds no `y_tau` there: `MASSES1_RUN.txt` line 83 gives `y_U` only): `m_D = 0.5673 x 174
   = 98.71` GeV with the tan beta 50 reader, the brackets of `g`'s sign changes on the grid, not bisected.

**The run, once.** The lane's raw outputs for every read (`ROOTS`, the header's fields, `nroots`, `solve_ok`, refusals, as
hexadecimal bits, with the kernel and table digests) are written to `conformance/unify/rank_join1_run/reads/raw.jsonl` and
committed alone before the host reads them; the host then prints the read's lines and the branch from that file (the `K` list
taken from it), committed with `RANK_JOIN1_RESULTS.md`. A rerun of the host on the same file reproduces its lines byte for byte.

Every build and run through the scheduler:
`~/.local/bin/grace-sched run --owner holon --kind "RANK-JOIN-1 <step>" --peak <GB> --priority low --timeout <s> --wait 86400 --
<cmd>`; the tables by `wframes ladder` (`holon-kernel-ref`) under the same form.

## 5. What the review changed

One blind review; every finding applied in this pass. Must-fix 1 (section 0: the lane's state and record), 2 (G-PIN six figures),
3 (the two `m*`), 4 (G-IDENT decided by the stake's printed figures, the offset derived), 5 (the identity at every read point), 6
(G-IDENT's plant), 7 (RJ-NO-ROOT reachable; G-MONO's no-root rule), 8 (the one-root decision restored as the stake states it), 9
("throughout" needs every grid point read), 10 (a jump of the largest root is not a crossing), 11 (37 points), 12 (the files'
names), 13 (the gate order). Should-fix 1 to 11 in sections 0, 2, 3 and 4. The code items are applied in the runner before any
gate runs.
