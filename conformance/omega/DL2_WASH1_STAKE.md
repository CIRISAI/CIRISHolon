# DL2-WASH-1: the `Delta L = 2` washout in the two-sector walk, on the direction the heavy state couples to

Campaign 121, with 117. Draft for one adversarial review, committed alone before any code. No instrument for this stake
exists, and no walk value of it has been computed. Records will be `conformance/omega/dl2_wash1_runs/`.

## Seen when this was written

- **The survey** `conformance/kernel_spike/SURVEY_FIRST_FRAME.md` (worktree `wt-spike`, read-only), all of it; its row P4
  scopes this stake: "new module beside the pinned `two_sector.rs`; ... bar written first: the excess with the term on, on
  the protected direction (scaling `1.9e-3`); gate: term off equals the walk in bits; plants: the term doubled, the
  projector dropped". Its section 3 row: "the washout `Delta L = 2` | owed (121) | at `z_B = 4`: `exp(-78)` at `6.43e15`
  GeV, `exp(-227)` at `1.88e16` GeV; the protected direction scales as `m_1^2 / m-bar^2 = 1.9e-3`; no term in
  `two_sector.rs`". Its source for 121, `SPIKE_RIPPLES.md` section 6.
- **The record read**: the same files as `FIRST_FILL1_STAKE.md` lists (committed alone before this file), and in particular
  `ERRATA_2026-12-07.md` row 1, `first_heat_prefreeze/NOTES.md` line 134 (the form `(0.186 / z_B)(M / 1e10)(m-bar^2)` and
  `m-bar^2 = 2.6030e-3 eV^2`), `first_heat2_prefreeze/REVIEW.md` item M4 (the side note: "the `Delta L = 2` washout of the
  `m1`-direction excess scales as `m1^2 / m_bar^2 = 1.9e-3`", Barbieri, Creminelli, Strumia and Tetradis, hep-ph/9911315,
  section 4, case (a)), `FRAME_JOIN1_STAKE.md` lines 29 to 42 (`m~ = m1 = 2.24` meV, `K = 2.864`, the doubled width),
  `STEELMAN.md` lines 63 to 75 (rank one: "one read couples one copy only").
- **Lane W's G-A**, green: `A_th = +1.1526611e-3` (`a = 1`), `+2.7844839e-3` (`a = 3.53`), kernel = referee bit for bit.
- **The source, opened at its PDF while drafting** (hep-ph/0401240, Buchmüller, Di Bari and Plümacher, "Leptogenesis for
  pedestrians"), page 35, section 4: "At low temperatures the washout term `Delta W` reads"

  ```
  Delta W(z) ~ (omega / z^2) (M1 / 1e10 GeV) (m-bar / eV)^2                       (130)
  omega = 9 sqrt(5) M_p 1e-8 GeV^3 / (4 pi^(9/2) g_l sqrt(g*) v^4) ~ 0.186        (131)
  ```

  with `m-bar^2 = m1^2 + m2^2 + m3^2` (Eq. 139), `g* = g_SM = 106.75` (page 3), `g_l = 2` (page 7), `v = 174` GeV (page 7);
  "For `z_B >~ 3` we can use the low temperature limit (130)"; Eq. (136), the efficiency times `exp(-(omega / z_B)(M1 /
  1e10 GeV)(m-bar / eV)^2)`. Appendix A, Eqs. (202), (203), (215) and the text after them: the `m-bar^2` form holds for
  `s << M1^2`, and for `M1^2 << s << M2,3^2` with `m~1^2 + m-bar^2 - 2 m1^2`; the RIS subtraction is derived for
  non-relativistic heavy states. Page 30: "For values of `M1 << 1e14` GeV ... neglecting the `Delta L = 2` washout term".
  Giudice, Notari, Raidal, Riotto and Strumia, hep-ph/0310123, the same condition (`m_N1 << 1e14` GeV, its section on
  `Delta L = 2`), found by search in its PDF and not read further.
- **The drafter's arithmetic, done in drafting.** Marked (arith); the instrument recomputes each.
  - (arith) Eq. (131) from its symbols with `M_p = 1.22e19` GeV gives `0.1877` at `g* = 106.75` and `0.1860` at
    `g* = 108.75` (`106.75` with the heavy state's 2); the printed `0.186` is used as printed, and only ratios of (131)
    are taken (section 2).
  - (arith) `m1^2 / m-bar^2 = (2.24e-3)^2 / 2.603e-3 = 1.928e-3`.
  - (arith) The errata's exponents: `(0.186 / 4)(M / 1e10)(2.603e-3) = 77.8` at `6.4268e15` GeV and `227.2` at `1.8767e16`
    GeV; at `z_B = 3.916`, `79.5` and `232.0`.
  - (arith, at the staked point) The primary's coefficient (section 2): `omega_f = 0.186 x sqrt(106.75 / 228.75) x
    (2501/2500)^2 = 0.12716`; `c_1 = omega_f (M / 1e10 GeV)(m1 / eV)^2 = 1.1974` at `a = 1`, `0.41005` at `a = 3.53`; its
    integral over the walk from `z = 3` to `60` is `0.379` and `0.130`, and beyond `z = 60` it is `0.0200` and `0.00683`.
    These are integrals of the term along the heavy state's direction only; the excess the walk reads is spread over both
    directions by the reader. No threshold below is placed from them: every edge is `0`, `1`, the record's band `1/1.15`
    and the record's Richardson errors.
- **The forecast, stated.** The term washes only the direction the record's `Delta L = 1` washout already washes, at most
  `0.4` e-folds after `z = 3`; the never-washed direction is untouched. The forecast is W-STANDS or W-BAND at both widths.
  Either outcome is the read.

## 0. The spine and the record, read first

- **The spine.** `CIRISHolon.StraightLine.step5_no_change_no_matter` (`lean/CIRISHolon/StraightLine.lean`, step 5): a read
  that keeps the count and does not change leaves the two sectors with the same count at every frame; with changing reads
  the two sectors are the same walk with the reads one frame apart (`one_frame_apart`).
  - Its hypotheses are about the read: it keeps the count (`htr`), it keeps the start (`h0`), the reads are shifted by one
    frame (`hs`). The travel `E` is any map.
  - This stake constructs none of these hypotheses and changes no read. The `Delta L = 2` term is a washout: it sits in the
    travel (the EVOLVE step of `two_sector.rs`), beside the record's `Delta L = 1` washout. The read is the record's. The
    case the run looks at is the second clause with one more washout in the travel.
- **The record's two directions.** The walk carries each sector as `(A, B, X)` in the `(p, perp)` basis
  (`two_sector.rs` lines 26 to 29): `p` is the lepton direction the heavy state decays into, `perp` the one orthogonal to
  it. The record's washout acts on `p` alone (`-(W/2){P, N}`): `perp` is never washed. The reader damps the coherence in
  the tau basis and so moves the excess between the two.
- **Which direction the `Delta L = 2` term washes.** The off-shell `Delta L = 2` rate on a lepton direction is set by the
  light-neutrino mass matrix on it (BDP Eqs. 190, 202; hep-ph/9911315 section 4). At rank one, the record's keystone, one
  read couples one heavy copy (`STEELMAN.md` line 66, campaign 129), whose light mass is `m~ = m1 = 2.24` meV
  (`FRAME_JOIN1_STAKE.md` line 42). The light mass matrix it gives is `m1 |p><p|`, so the term washes `p` alone, at
  strength `m1^2`. The never-washed direction stays never washed. That is the structure **S-R1**, this stake's primary.
- **The textbook single-flavour form** puts the whole `m-bar^2` on the whole matrix: **S-1F**, `Q = I` with `m-bar^2`. It is
  printed beside, deciding nothing; it is the restatement of the record's exponents. What gives `m2` and `m3`, and the
  directions their `Delta L = 2` terms wash, is campaign 131's (what breaks rank one), owed.

## 1. The question

With the `Delta L = 2` washout of the heavy state's own light mass added to the two-sector walk, does the record's excess
stand?

## 2. The term

**The form.** Each sector's excess gains, in the travel,

```
d n_s / dz  =  ... - (Delta W(z) / 2) {Q, n_s},      n_s = N_s - N^eq,      for z >= z_lo
Delta W(z)  =  c / z^2,      c = omega_f (M / 1e10 GeV) (m_Q / eV)^2
```

- **S-R1 (primary):** `Q = P = |p><p|`, `m_Q = m1 = 2.24` meV.
- **S-1F (beside):** `Q = I`, `m_Q^2 = m-bar^2 = 2.603e-3 eV^2`.

**The coefficient, carried to the record's content.** Eq. (131) is a closed form in `g*` and `v`. The primary takes the
paper's printed `0.186` times the ratio of (131) at the record's content to (131) at the paper's, so that the paper's own
rounding cancels:

```
omega_f = 0.186 x sqrt(106.75 / g*) x (v / v_u)^4,     g* = 228.75 (FRAME-JOIN-1 R1),  v_u = v sin beta,  tan beta = 50
```

(`(v / v_u)^4 = (1 + 1/tan^2 beta)^2 = (2501/2500)^2`.) The MSSM's further `Delta L = 2` channels (sleptons and higgsinos in
the scatterings, the doubled width the record's `K` carries) are not in (131): owed as `F_susy`, one number against this
stake's read. Rows with `omega = 0.186` as printed are beside.

**Where it acts.** `z >= z_lo`, `z_lo = 3` in the primary: the paper's own edge for the low-temperature limit (130), "for
`z_B >~ 3`", and (130) holds for `s << M^2`. Beside: `z_lo = 1` (`T = M`) and `z_lo = z_s` (the form carried over the whole
window, past its regime). Below `z_lo` the `Delta L = 2` rate of a relativistic heavy state, with its RIS subtraction, is
owed (BDP Appendix A: the subtraction is derived for non-relativistic heavy states).

**In the walk, exactly.** With `Q = P` the term adds to the record's `p`-channel washout and nothing else: the exact
solution of each frame is the record's EVOLVE with `W' = W + Delta W` in place of `W` (`A -> A_eq + (A - A_eq) exp(-Om') +
S'`, `X -> X exp(-Om'/2)`, `B` untouched). So S-R1 is the record's walk on new frame tables: `w' = w + Delta W` on the
record's grid, `wc'` the record's trapezoid of `w'`, then the record's `tick_data`. The pinned walk takes those tables
unchanged, and lane W walks them. With `Q = I` the term also damps `B` and adds to `X`'s factor, which the pinned EVOLVE
does not carry: S-1F runs on the module's general path (section 6), referee only.

**The tail past `Z1 = 60`.** The record's walk ends at `Z1 = 60`, and the term does not: `integral_60^inf Delta W dz =
c / 60`. The source and the record's `W` are below `exp(-55)` there and are dropped. Each rung's end state of each sector
(lane W's `OUT` records: `A` at `0`, `X` at `16`, `B` at `48`) is carried from `z = 60` to `z = 60 x 2^20` by the term and
the reader, in `u = ln z`, `m_T` steps a doubling, each step Strang-split: half a read (the record's `read0`, `w = z_b -
z_a` halved in `u`), the term's exact washout over the step (`A - eq` by `exp(-c (1/z_a - 1/z_b))`, `X` by its square root),
half a read. Both sectors take the same tail map, so the tail adds no order effect of its own. A ruling, named: the tail
on the walk's own fixed-duration frames is owed (the frames there number `n_M z^2` a doubling). Beyond `60 x 2^20` the term
leaves `c / (60 x 2^20)`, at most `1.9e-8` (arith), printed.

**The read.** `A_on` = the Richardson value (`SOURCE_SHARE x (2 f(128) - f(64))`) of the absolute net with the term on and
the tail applied to each rung; `A_off = A_th`, the record's cell (the term off, which the tail leaves unchanged to rounding,
gate G-TAIL0). `R2 = A_on / A_th`, `tol = e(A_on) + e(A_th) + e_T`, with `e(.)` the measured Richardson errors and `e_T` the
tail's measured error (G-TAIL), each relative.

**The cells.** The record's thermal cell, as lane W's G-A: `K = 2.864`, `p = 0.5`, the start at `Z0 = 0.01` with the heavy
states filled, rungs `32, 64, 128`:

| width | `M` | `kappa` | `A_th` |
|---|---|---|---|
| `a = 1` | `1.8767e16` GeV | `0.03582` | `+1.1526611e-3` |
| `a = 3.53` | `6.4268e15` GeV | `0.10460` | `+2.7844839e-3` |

Beside: the same with the start at the first frame (`z_first = 0.010893`, `0.007008`, FIRST-HEAT-2's A2 builder).

## 3. The bar, written first

Line W, per width, S-R1, `z_lo = 3`. Tested in order; the first that holds fires.

| branch | condition | what it states |
|---|---|---|
| W-NOT-READ | a gate red, or `tol > 0.02` (the sum of the record's two G6 ceilings, `1 %` each) | no read |
| W-STANDS | `|R2 - 1| <= tol` | the excess stands with the term on: the `Delta L = 2` washout of the heavy state's own light mass, on the direction it couples to, leaves the record's excess within the walk's own error; the washout link is run |
| W-RAISED | `R2 > 1 + tol` | the term raises the excess; the end states' `p` and `perp` shares, printed, show where |
| W-BAND | `R2 >= 1/1.15` | the excess is reduced by less than the record's `15 %` band on `d` (`FRAME_JOIN1_STAKE.md`, "The band"); it stands within the record's band, and the loop's `n*` moves by the printed factor |
| W-REDUCED | `R2 > 0` | the excess keeps its sign and is reduced by more than the band; the factor is printed, and the loop's root at the reduced excess is owed |
| W-ERASED | otherwise (`R2 <= 0`) | the term erases the excess or turns its sign |

**Exactly one fires**: the tests are ordered and the last is the complement of the others; `tol <= 0.02 < 1 - 1/1.15 =
0.130`, so W-BAND is not empty.

## 4. Gates (a red gate means no staked read is taken)

`u = 2^-53`, `NZ = 8000`. Every gate prints every red row (M-FIRST-VIOLATION-ONLY).

| gate | what it reads | green when |
|---|---|---|
| G-OFF | the module's tables with `c = 0` at both cells | `w'`, `wc'`, and the frame tables `om`, `sv`, `h` on every rung equal `walk::source(2.864)` and its `tick_data` in every bit, and lane W's `A` equals `A_th` in every bit (G-A's). EXACT |
| G-QUAD | the term's trapezoid `wc_term[end] - wc_term[i_lo]` from the first grid point `z[i_lo] >= z_lo` | equal to `c (1/z[i_lo] - 1/Z1)` within relative `(cosh(rho) - 1)(1 + 2^-20) + 4 NZ u`, `rho` the grid's largest log step. Derivation: on a step of ratio `r` the trapezoid of `c/z^2` over the exact integral is `(r + 1/r)/2 = cosh(ln r)` exactly, and the sum adds at most four roundings a point. The straddling half-cell below `z[i_lo]` is printed |
| G-GEN | the module's general path (section 6) at `Q = P`, both cells, every rung | its end states and nets equal lane W's in every bit (the general path's extra factors are `exp(-0) = 1` exactly at `Q = P`). EXACT |
| G-FORM | the general path at `Q = I`, one frame from `(A, B, X) = (0.8, 0.6, 0.1)` with `eq = 0.5`, source and `W` zero, read off, `c = 1` over `[3, 6]` | `A - eq`, `B - eq` and `X` each equal their start times `exp(-(1/3 - 1/6))` within `4u` relative (one `exp`, one multiply, the subtraction and the reference's own rounding) |
| G-TAIL | the tail at `m_T = 16, 32, 64` on every rung of both cells | the contraction `|t_32 - t_16| / |t_64 - t_32| >= 3` (Strang's ratio is `4`, a first-order split's `2`; the edge `3` lies between them) and `e_T = |t_64 - t_32| / |net|` at most `2^-10`; the read uses `t_64` |
| G-TAIL0 | the tail with `c = 0` on every rung | the net moves by at most `36 m_T 20 u M`, `M = 1` (each step is two reads of eight rounded operations and a washout of two, each within `u M`, in two sectors) |
| G-ERRATA | `(omega / z_B)(M / 1e10)(m-bar^2)` at `omega = 0.186`, `m-bar^2 = 2.603e-3` | `78` and `227` at `z_B = 4` (to the nearest integer) and `79.5` and `232.0` at `z_B = 3.916` (half a unit of the printed last figure), the errata's row 1 |
| G-K | lane W's certified kernel `488faa8a` on every table of the read | its `OUT` records equal the referee's (`holon-kernel-ref` `Ts`, kernel mode) in every bit |
| G-ARITH | the host's closed forms and the tail against the Rust referee | relative `64 x 2^-52` for a closed form, and that times the step count for the tail |
| G-REC | each string this stake uses, read from its file and line | equal: `2.864`, `0.5`, `1.8767e16`, `6.4268e15`, `0.03582`, `0.10460`, `+1.1526611e-3`, `+2.7844839e-3`, `2.24`, `2.603e-3`, `228.75`, `0.010893`, `0.007008`, `78`, `227`, `79.5`, `232.0`; the paper's `0.186`, `106.75`, `1e10`, `3` against the transcription file `dl2_wash1_runs/SOURCE.txt`, written from the PDF before the build |

**Plants.** Each is nonzero in the sector the plant acts on, and its gate fails if the plant passes (M-PLANT-SECTOR,
M-PLANT-OBS).

| plant | fault | gate | failing number |
|---|---|---|---|
| P-OFF-ON | the term left on at `2^-30 c` in G-OFF's run | G-OFF | `w'` differs in bits from `w` at every grid point with `z >= 3` |
| P-DOUBLE | the term doubled, `2 c` | G-QUAD (the tables' path) and G-GEN (the general path, where only its own term is doubled) | the trapezoid is `2` times the closed form, off by relative `1.0`; the general path's `A` differs in bits from lane W's from the first frame with `z >= 3` |
| P-PROJ | the projector dropped on the general path: `Q = I` where S-R1 asks for `Q = P` | G-GEN | `B` is multiplied by `exp(-Delta Om) < 1` from the first frame with `z >= 3`, so its bits differ from lane W's, whose `B` is untouched |
| P-PROJ-INV | `Q = P` where G-FORM asks for `Q = I` | G-FORM | `B - eq` stays `0.1` against `0.1 exp(-1/6) = 0.0846` |
| P-LIE | the tail split read-then-washout once a step, labelled Strang | G-TAIL | the contraction near `2` against the edge `3` |
| P-TAIL0 | the tail's washout left on at `c` in G-TAIL0's run | G-TAIL0 | the net moves by about `c / 60` of the `p` share, far above `36 x 64 x 20 u` |
| P-ZB | `z_B = 3.96` (BDP Eq. 59's, `NOTES.md`) in place of `4` | G-ERRATA | `229` against `227` |
| P-K | the kernel's last `OUT` word replaced by its next `f64` in the comparison | G-K | one word differs |
| P-REC | `2.24` read as `2.25` | G-REC | the strings differ |

If a plant passes its gate, the gate is not admitted, and the amendment that answers it is committed alone before any read.

## 5. Printed beside, deciding no branch

- Line W at `z_lo = 1` and `z_lo = z_s`, at `omega = 0.186` as printed, and from the first frame's start; each with the
  branch it would fire.
- **S-1F**, the textbook single-flavour form on the general path (`Q = I`, `m-bar^2`, `z_lo = 3`), with its `R2` and the
  branch it would fire, and the exponents `(omega_f / z_B)(M / 1e10)(m-bar^2)` at `z_B = 4` for the two cells.
- The two exponents restated from one stated `z_B` (the errata's, G-ERRATA) and the same with `m1^2` in place of
  `m-bar^2`.
- The heavy masses against the published condition for neglecting the term, `M << 1e14` GeV (BDP page 30; Giudice et al.):
  `M / 1e14` and `M / 1e15` at both cells.
- Per cell: `c`, `integral Delta W dz` over `[3, 60]` and `[60, inf)`, the end states' `p` and `perp` shares of the excess
  with the term off and on, and `e_T`.

## 6. Instrument, named here and built only after the freeze

- **The module** is a Rust example beside the pinned walk, `engine/crates/holon-baryo/examples/dl2_wash1.rs`, built from
  public functions (`walk::source`, `geomspace`, `tick_data`, `two_sector::edges_tau`, `TauLadder`, `SOURCE_SHARE`) and the
  record's trapezoid copied verbatim. It carries the tables' path (S-R1), the general path (a copy of `sector_walk` with
  two factors per frame, `B` by `exp(-q_perp Delta Om)` and `X` by `exp(-q_perp Delta Om / 2)`, `q_perp` = `0` for S-R1 and
  `1` for S-1F), and the tail. The pinned files (`walk.rs`, `two_sector.rs`, `lib.rs`, `standard/registry/cosmos.frame.json`,
  `cosmos.frame_join.json`) are not edited.
- **The kernel tier** is lane W, certified `488faa8a` (`kernel/lane-w`, `SPEC_S1X_AMEND8.md`), which walks TS's
  `$ts_walk_y` (`e0_two_sector.wat`). S-R1's term lives in the frame tables, which lane W's section 0 keeps on the host in
  platform mode and writes as the same bits to the referee and the kernel. An amendment to `SPEC_S1X_AMEND8.md`, committed
  alone before the build, adds the module's table builder to frozen crate 4 with a `wframes` mode for its tables. The
  general path and the tail are host arithmetic with the Rust referee (G-ARITH), as Richardson is.
- **The host** is `engine/kernel/dl2_wash1.mjs`: the tail, G-ERRATA, G-ARITH, G-REC, the branches.
- **The run.** Every build and run goes through the scheduler:
  `~/.local/bin/grace-sched run --owner holon --kind "<what>" --peak <GB> --priority low --wait 86400 --timeout <s> -- nice
  -n 19 <cmd>`, its measured peak declared, at most two threads, one job at a time. The scheduler's `--timeout` is a per-job
  limit and never a sensor (M-IDLE-CALIBRATED-TIMEOUT). The read is made twice, in order, on the certified kernel, and the
  bytes are compared. No graphics card.
- **The processor cost, from the record.** A cell is 3 rungs and 2 sectors on `edges_tau(n_M, 0.01, 60)`, `806,400`
  frame-steps (`n_M x 1800` frames a rung). The read is 2 cells, the beside rows 8, the gates about 8: about `1.5e7`
  frame-steps at lane W's `22.78` ns a frame-step (XW7, `LANE_W_LOG.md`); the tail is `20 x (16 + 32 + 64)` steps a rung
  and sector. The tables are the record's `tick_data`, three a cell, single-threaded.

## 7. What each outcome states, and what is owed beside it

- **W-STANDS, W-RAISED, W-BAND.** The excess stands with the `Delta L = 2` washout of the heavy state's own light mass:
  at rank one that washout acts on the direction the record's `Delta L = 1` washout already acts on, and the never-washed
  direction keeps the excess. The record's exponents `exp(-78)` and `exp(-227)` are the single-flavour form, which puts
  all three light masses on that one direction; at rank one the strength on it is `m1^2 / m-bar^2 = 1.928e-3` of theirs.
  The washout link of the row moves from owed to run.
- **W-REDUCED, W-ERASED.** The factor is printed; the loop's root at the reduced excess, and the masses against `1e14` GeV,
  are the next read.
- **Owed beside every outcome (campaigns 121, 131).** The `Delta L = 2` rate below `z = 3`, with the relativistic heavy
  state and its RIS subtraction; `F_susy`; the terms of whatever gives `m2` and `m3`, on the directions they wash, which
  campaign 131 fixes; the tail on the walk's own frames; campaign 119's filling under the term.

## 8. Prior art

- The form and its coefficient: Buchmüller, Di Bari and Plümacher, hep-ph/0401240, Eqs. (130), (131), (136); Giudice,
  Notari, Raidal, Riotto and Strumia, hep-ph/0310123.
- An excess protected from the `Delta L = 2` washout on a direction it does not reach: Barbieri, Creminelli, Strumia and
  Tetradis, hep-ph/9911315, section 4, case (a); Engelhard, Grossman, Nardi and Nir, hep-ph/0612187, Eq. (13)
  (`PRIOR_ART.md` C16). A W-STANDS read is a convergent finding with them, credited by name.
- `PRIOR_ART.md` line 397 owes a targeted search of heavy-neutrino leptogenesis with `Delta L = 2` washout above `1e14`
  GeV; it is made before any page states the read as new.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-REGIME,
M-FIRST-VIOLATION-ONLY, M-IDLE-CALIBRATED-TIMEOUT, M-LOOP-BLIND, M-COND-PROBE, M-HOMOG, M-JOINT-PASS-REGION,
M-HUGE-TIMES-TINY

- **M-SOLVED-THEN-PREDICTED.** The record's `A_th` and its exponents were on the record before this stake; it predicts
  neither. It reads the walk with the term on against `A_th`. The drafter's arithmetic at the staked point and the forecast
  are stated at the top.
- **M-BAR-FROM-THE-READ.** The edges are `0`, `1`, the record's `1/1.15` band, the record's G6 ceilings and the measured
  Richardson and tail errors. None comes from a value of this stake.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.** Every gate has a plant with its failing number (section 4), each in
  the sector its gate reads: P-OFF-ON and P-DOUBLE in the washout table, P-PROJ and P-PROJ-INV in the `perp` channel of the
  general path, P-LIE and P-TAIL0 in the tail, P-ZB in the closed form, P-K in the kernel's records, P-REC in the strings.
  Line W has five read branches and can fire any of them.
- **M-REGIME.** The coefficient is a paper's at the Standard Model's content, carried to the record's by the ratio of its
  own closed form; the form holds at low temperature and is applied from the paper's `z = 3`; the structure is rank one's.
  Each is stated with the read, and its owed remainder named.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` bounds a job and senses nothing.
- **M-LOOP-BLIND.** "Loop" names the record's closed iteration of the join and program loops; no holonomy is read.
- **M-COND-PROBE.** "Inside" names an interval; no read is conditioned on another.
- **M-HOMOG.** Contacted only by the scheduler's path (`~/.local/bin`); nothing is placed in space.
- **M-JOINT-PASS-REGION.** One line; the beside rows decide nothing.
- **M-HUGE-TIMES-TINY.** In the tail the read's factor `exp(-kappa w)` underflows to `0` for large `w`, which is the
  record's read taken to completion (`exp` returns `0.0` at or below `-708`, lane W's (E)); no product of a huge and a tiny
  number is formed, and the washout's exponent `c (1/z_a - 1/z_b)` is formed as a difference of two bounded terms.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
