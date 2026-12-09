# RIPPLES-1 amendment 3: the one blind review

Reviewer: a fresh agent (model opus), 2026-12-09, given only the draft (`81a43050`), the frozen stake, its amendments 1 and 2,
the lanes' rulings 1 to 4 and `SPEC_S1X_AMEND7.md`. Its numerical checks were off every staked point (closed forms and off-point
momenta `k_lo = 0.02, 0.1, 0.2, 0.3`). Recorded as returned; the fixes are applied in one pass in the next commit.

**Verdict: FREEZE AFTER FIXES.** Nothing moves a bar, carrier or prediction; six items must change.

## MUST-FIX
- **M1.** Item 3 omits line P's map: the stake's `s_P = s_rho - 4`. Use `s_zeta = s_* - 4` on line P, and decide NOT READ on it.
- **M2.** Item 3 omits the RED row ("a gate is red: nothing is read on this line") and does not exclude NOT READ reads from HIT,
  HIT-EXCLUDED and ZERO.
- **M3.** Item 4 binds C6's `e = |s_5|` under T-GEOMETRIC only; the stake's bars replace `e_L + e_W` by `|s_5|` with no
  condition. Read as `0` under T-HARMONIC, `s_5 = -0.399` would give a HIT the stake closes.
- **M4.** "The first row that applies to any read" multiplies the stake's seven decisive reads (16 on line P, 48 C6 series) and
  loosens the predicted ZERO(C6), which the stake states under both P-PRICE forms. Proposed: each of the seven reads is decided
  conservatively over its sub-reads; the count reported stays seven. "The lead may prefer another conservative rule; the trials
  factor must stay the stake's."
- **M5.** Item 2 evaluates the form at the geometric midpoint; `s_d` is the mean of `s(k')` over `ln k'` from `k` to `2k`. The
  `k^2` term only rescales `r` (`3/(4 ln 2)`), but the `1/ln(1/k)` term's midpoint error grows to `5.7 %` at `k_lo = 0.3` (off
  point), about `0.05 p` in the residual. Use the exact means: `x = ln(U / (U - ln 2)) / ln 2`, `U = ln(1/k_lo)`, and
  `y = 3 k_lo^2 / (2 ln 2)`.
- **M6.** Item 9: "nothing is printed from it" lets a voided call drop a read without trace. A voided call makes every gate and
  line that uses it RED (SPEC_S1X section 9: one difference voids the run).

## SHOULD-FIX
- **S1.** T-UNREAD gives NOT READ is a literal reading; print the untransferred `s` (`W_R`, `L = 2048`, minus 4 on line P)
  beside it, deciding nothing.
- **S2.** Item 5: `A_2` sits at `2 omega`; it is printed, not compared with the tops at `omega`.
- **S3.** Item 4: line T's branch is decided once for the line; a series with `eps_j <= 0` or a non-finite `s_j` is printed and
  NOT READ.
- **S4.** Item 4: HIT-EXCLUDED for a C6 series, as staked (line I EXCLUDED, or R-EXCLUDED at factor 3 for every window).
- **S5.** Item 7: amendment 7 section 0's list of constants handed as bits holds no cube; state that the referee's kernel-mode
  smooth-window leaf equals the lane's in bits on XC1's c-r6 pins, and that the gate tests the lane's transform (section 2.5).
- **S6.** The rebuilt PTX's digest is not the certified one: build at the certified path or re-run XC6 on the rebuilt unit
  before G-BIT. Name the timing tool (`engine/crates/holon-kernel-ref/examples/ripples_reftime.rs`, untracked) in the
  disclosure.
- **S7.** Item 9's record covers only `P_O`; extend it to every staked raw output (`eps_j`, C-7's `M(n omega)`, `g_4`'s
  sums, the slab and chain records).

## NOTES
- With M2 and M4, every line is a priority chain ending in NONE: exactly one row fires.
- With 4 equations and 3 unknowns, least squares' largest residual is never below the minimax residual: the binding is the
  stricter reading and cannot help T-READ.
- Each plant stays nonzero in its sector at `L = 512` (G0-P1 at `32 k_1 = pi/4`; G-AN-P at `k = pi/128`; G-AN-SUM-P `7.5e-9`
  relative; G-PAULI-P `-1.5`; G-SUM-P `1.9e-6` at `L = 64`, with `skip0` on the `P_n` side only).
- G-C0's EXACT clause is read at the computed momenta; G-PAULI on the read set runs on the committed read bits.
- Item 2 sits under both `frameCos` and `witness: none`; pick one. Line I's host procedure for C0 is not bound here (C0 is the
  control). The audit's `s0` is predictable; the full replay makes that harmless. No hedge words found.
