# THIRD-JOIN-1: the one adversarial review of the draft stake

Reviewed: `conformance/unify/THIRD_JOIN1_STAKE.md` at `4aa8f589` (branch `unify/third-join1`). Nothing was run. Every number
below is read from the record's printed files or is arithmetic on them; no engine was evaluated at `y = 1/sqrt 3`, at tan beta
49.0 to 49.6, or at `y` in `[0.57, 0.585]`. Sealed and blind records were not opened.

**Verdict: FIX-THEN-FREEZE.** The two reads (top at a fixed unified coupling; the closed loop's cell root at the same coupling)
are sound in design. Seven blockers: the hypothesis contradicts the record it cites on where the tau sits, its Lean basis is
misquoted, line T's bar decides the branch and is not derived, line J's branches overlap and have unassigned cases, one pin sits
on a rounding edge and the pins' kernel-against-libm tolerance is not derived, G-ARITH cannot be built as written, and section 7
states what neither line reads.

## Blockers

**B1. H puts the tau at the whole, and both lines read the tau at `y_H`.** Section 1: "The heavy neutral state sits at the
corner that does not turn and holds the whole." The record puts the charged lepton on that corner too: `Forced.lean` lines 46 to
49, "the proton, the electron and the neutrino holding at zero rent on the corner that does not turn ... `origin_no_turn` is why
the upkeep reads zero there". By H's own rule the tau then holds the whole, `y_tau = 1`, and only the quarks (corners that turn)
hold `y_H`. But line T fixes tan beta from the tau with `y_t = y_b = y_tau = y_U` at `M_U` (`masses.rs` 396 to 406, `solve_yu`
flows `[y; 3]`; 455), and line J's reader coupling is the tau's (`two_sector.rs` 357 to 359, `kappa_of_n(c, y_tau, h, n_m)`).
Neither line reads H as worded. **Change:** restate H to what the engines read, for example "H: the unified third-family
coupling `y_U` (top, bottom and tau alike at `M_U`) is `1/sqrt 3`; the heavy neutral's Dirac coupling is 1", and move the corner
assignment (which word holds a third, which the whole) wholly into the owed derivation of section 7, with the tension against
`Forced.lean` 46 to 49 named there once. Or restake with a masses-engine read that unties `y_tau` from `y_t = y_b`.

**B2. The Lean citations do not say what section 0 and M-THIRDS say.**
- `step3_thirds` (`StraightLine.lean` 620 to 628) proves the *closed group's* shares `0, 1/3, 2/3, 1` and that the three single
  shares sum to one. "With the score 1 each single wave holds a third" is docstring prose paraphrasing paper 3 (lines 604 to
  606), not a theorem; the same docstring ends "The object is the closed group, never the lone word" (614), and
  `Forced.corner_alone` (102 to 104) proves single members hold `1/2, 1/2, 0`. M-THIRDS ("the third here is `step3_thirds`'s
  single share with the score 1") cites a statement the spine does not prove and the spine's own rule (CLAUDE.md, "How a
  campaign runs" step 0) forbids reading.
- "Holds the whole" at the origin is in no theorem: `share k p = cum k p / Phi k` (`StraightLine.lean` 485) with `Phi = 0` at the
  origin (`origin_no_turn`) is Lean's `x / 0 = 0`, not one.
- KEYSTONE-1 reads class rates `(Gamma, 0, 0)` (`KEYSTONE1_READ.md` line 23): the heavy class carries the *whole* rate; `Gamma/3`
  is the copy-basis entry. `1/sqrt 3` is the component of the heavy eigenvector `(1,1,1)/sqrt 3` on one copy, not the heavy
  family's eigenvalue. H as worded assigns the copy's share to the mass eigenstate.
- `ForcedThree.lean` does not exist on this branch (it is on `origin/main`); the witness line cites it.
**Change:** section 0 lists each theorem with only what it proves; H is stated as a hypothesis with no "the read's squared
coupling is one whole" premise attributed to the spine; M-THIRDS is rewritten to say the stake reads no third of the spine;
the witness line names files present on the branch (rebase on main or cite main's commit). Disclose in the header that
`sqrt 3` was in view as RANK-JOIN-1's `1.731` (square `2.996`) (`RANK_JOIN1_RESULTS.md` 25 to 26) when H was formed; it is
listed there among the numbers in view but section 1 presents H as coming from the count of three.

**B3. Line T's bar decides the branch, and its form is chosen, not taken from the record.** From `table_rows2/yu_scan.txt`
(`m_S = 1000`): `y_H` lies between tan beta 49.0 (`y_U = 0.569553`, `m_t = 172.726`) and 49.5 (`0.584769`, `173.765`), so
`m_t(1000)` is near `173.26`, `0.69` GeV above `172.57` (the drafter's own section 5 says `173.2`). With `sigma_T = 0.29`
alone, `pull_T` is near `+2.4` (T-HIGH); with the window term the drafter forecasts (`s_W` near `0.35`) it is near `+1.5`
(T-MET). The half-range of three window points as a one-sigma term has no derivation on the record, and it was chosen with
these tables in view (header). That is M-BAR-FROM-THE-READ in substance, whatever the fixed points. The record has two rules of
its own for this engine's top: MASSES-1's verdict, HIT when the band of `m_t` over the configuration grid overlaps
`172.57 +- 0.29` (`masses.rs` 576 to 578, `overlaps`; `MASSES1_RESULTS.md` line 9), and MASSES-1's stated theory budget, `3 %`
(`MASSES1_RESULTS.md` line 55: tree-level matching, no electroweak terms in the pole relation, quartic dropped). **Change:**
take one of the record's rules, cited, and stake it: for example T-MET iff `[min, max]` of `m_t(m_S)` over the window overlaps
`[172.28, 172.86]`; T-HIGH iff the band's minimum is above `172.86`; T-LOW iff its maximum is below `172.28`; `pull_T` at the
staked point printed beside, deciding nothing. If a sigma is kept, its theory term comes from the engine's documented budget,
not from the run.

**B4. Line J: overlapping branches and unassigned cases.** (a) G-BRACKET is a gate ("a red gate means no staked read is taken",
section 3 heading) yet its no-sign-change case is assigned to J-NARROW/J-WIDE (row 90; lines 131 to 132), while J-NOT-READ
fires on "a gate red" (129): two branches fire. (b) `sxw_solve` can return `nroots = 0` with `solve_ok = 1`
(`SPEC_S1X_AMEND8.md` line 240); a pass with no root inside the loop or inside the bisection has no branch (join52 prints
"NO-ROOT", `join52.rs` 54 to 56). (c) A loop that fails G-CONV at one bisection point: which branch? (d) Nothing makes
`r_c(y_H, a) - 1` single-signed-crossing on `[1, 2]`; with two crossings `a_x` depends on the bisection's path. **Change:**
decide line J at the bar's two edges, which the stake already prints: closed loops at `a = 1.08333` and `a = 1.23667`.
J-NARROW iff `r_c(1.08333) < 1`; J-WIDE iff `r_c(1.23667) > 1`; J-IN otherwise; under a new gate G-MONO-J, `r_c` strictly
decreasing on the printed grid `a = 1, 1.08333, 1.23667, 2` (red: J-NOT-READ), so the three are exclusive. Any NO-ROOT pass or
G-CONV red at a read point: J-NOT-READ. `a_x` by bisection printed beside, deciding nothing. G-EDGE then applies to
`|r_c - 1|` at each edge with the margin of F9.

**B5. The pins.** (a) G-PIN-J's `r = 0.985` is on a rounding edge: `table_rows2/join52.txt` prints `r = 0.9845` (format `{:.4}`,
`join52.rs` 61), so the value is in `[0.98445, 0.98455)` and rounds to `0.984` or `0.985` by an unprinted digit. (b) The pins
are the 3- or 4-figure table (`TABLE_ROWS2_RESULTS.md` 14, 17) where the run file has more: `K = 2.3752`, `n* = 2.23475e4`,
`r = 1.4547`; `K = 2.8870`, `n* = 3.30191e4`, `r = 0.9845`; `predict(1000, 50)`: `y_u = 0.600649`, `m_t = 174.787`
(`yu_scan.txt`); G-PIN-A's `r = 0.5708` is printed `0.57081` in `conformance/omega/FRAME_JOIN1_RUN.txt` line 37 (and `1e-4`
relative is barely above the 4-figure print's half-unit, `8.8e-5`). (c) These records were made in platform mode with the host's
libm; lane W is certified bit for bit only against the referee in kernel mode (XW1), and kernel against platform (XW3) bounds the
excess but "a root's sensitivity ... is not bounded by this contract" (`SPEC_S1X_AMEND8.md` 65 to 70, 349). "To the printed
figures" on the kernel is therefore not a derived tolerance. **Change:** follow RANK-JOIN-1's pattern (SPEC line 70): each pin
is read (i) by `lanew_ref --platform` against the banked figure at the run file's own precision, exact, and (ii) by the kernel
against `lanew_ref` in kernel mode, bit for bit, with the kernel-against-platform differences printed beside. Pin the run
files' figures.

**B6. G-ARITH cannot be built as written.** `lanew_ref arith` prints a fixed list of RANK-JOIN-1's constants
(`lanew_ref.rs` 7, 71 to 78; `rank_join1.mjs` 97 to 108); it takes no arguments and has no per-point output, so "at every read
point" has no referee. **Change:** name the new referee subcommand (for example `lanew_ref arith_at <n'> <m> <g*> <s2> <v>`
printing `washout_k`, `final_horizon_from_epoch / N_meas`, `lightest_mass_mev`, `epoch_temperature_gev` at 17 figures from
`ts_closure::frame`), freeze its form in the stake, and derive the 12-figure bar (JS `Math.pow`, `Math.log` against Rust's libm:
a few ulps on `(M_Pl / v)^4` is about `1e-15` relative, so 12 figures holds with margin; say so).

**B7. Section 7 states what neither line reads.** Line J holds the unit Dirac coupling in both arms regardless of H:
`final_horizon_from_epoch(n', g*, 174)` and `washout_k(m, g*, 0.9996, 2, 174)` (`join52.rs` 7, 47, 53; `frame.rs` 425 to 438,
480 to 483). So the "`3 y_H^2 = 1`" half of H is an assumption of the loop, not a read; and RANK-JOIN-1's factor `1.731` was
read at `y = 0.601`, tan beta 50, reader `0.535` (`RANK_JOIN1_RESULTS.md` 3 to 5, 13, 25), not at `y_H`. "Campaign 136's one tan
beta and campaign 130's factor are then one statement" and "one coupling, fixed by the count of three" do not follow from T-MET
with J-IN. **Change:** each outcome states only its read: T-MET, "at `y_U = 1/sqrt 3` the engine's top lies inside the bar over
the window"; J-IN, "with the reader at `y_U = 1/sqrt 3` and the unit Dirac coupling the closed loop lands on the measured
horizon at a cell inside campaign 38's interval". Drop the 130 sentence, or add a line R that reads RANK-JOIN-1's `g` at H's
point. T-HIGH/T-LOW: "the printed `m_t(m_S)`" covers three points only; say "inside the window" or print a wider scan beside.

## Faults

**F1. Plants on the masses side.** P-M's failing number is wrong: at tan beta 50.5 `y_u = 0.617246` against `0.600649`
(`yu_scan.txt`), the second figure, and `m_t = 175.791` against `174.787`. G-PIN-M's second row (the top-fit root `48.926`,
`0.56735`, `top_closure.txt`) has no plant. Change: state the numbers; add a plant on the second row (for example `Delta_b`
left at 0.2 does not move it, `top_closure.txt`, so use the measured top at `172.87`).

**F2. P-R and P-C.** P-R's residual at `1.01 n'` is `0.01 |1 - d ln rhs / d ln n|` at the root, not `1e-2`; state the computed
value from a plant run or say "above `1e-4`, printed". P-C turns no gate red: G-CONV is green when the loop "stopped by its rule",
and the planted rule is a rule. Change: G-CONV reads one further pass after the stop and is green iff `|r_next / r - 1| < 1e-6`,
computed independently of the loop's constant; P-C then convicts G-CONV.

**F3. Line T's root.** Uniqueness on `[40, 57]` rests on `y_u` increasing in tan beta; the record shows it on 48 to 58 at
`m_S = 1000` only (`yu_scan.txt`); `top_closure` shows `predict` succeeds at 40 and 57 for `m_S` 500 to 5000 (no "no bracket"
in `top_closure.txt`; `top_closure.rs` 22 to 24), which is admissibility, not monotonicity. Change: gate G-MONO-T, `y_u` on a
0.5 grid of `[40, 57]` strictly increasing at each of 833, 1000, 2764, red: T-NOT-READ; an `Err` anywhere in the bisection:
T-NOT-READ (do not copy `top_closure.rs`'s `None => hi = mid`). 60 halvings of a width-17 bracket go below the ulp at 49
(`17 / 2^60 = 1.5e-17` against `7.1e-15`); use 45, or stop when the midpoint equals an end.

**F4. The window's regime.** ONE-CONTENT-1's `833` to `2764` is "at tan beta 50" on FRAME-JOIN-1's reader
(`ONE_CONTENT1_RESULTS.md` 16, 20); line T reads it near tan beta 49.3. State it with its regime.

**F5. The masses engine's regime, stated with the read.** Tree-level matching at `m_S`, no supersymmetric threshold on the top
or on the tau, `Delta_b = 0` (`Point::new`, `masses.rs` 293), quartic dropped, pole mass from the two-loop QCD relation
(`masses.rs` 412 to 427; `MASSES1_RESULTS.md` 55). The tau's threshold at large tan beta moves `tan_beta_H` directly since H fixes
`y_U`; name it as the regime.

**F6. `sin^2 beta`.** Held at `0.9996` (`join52.rs` 8), its value at tan beta 50; at `tan_beta_H` near 49.3 it is `0.99959`, a
`1e-5` shift in `K`. Say held, or use `sin^2` of `tan_beta_H(1000)`; either, fixed now.

**F7. The reader's coupling and the lane's certified domain.** FRAME-JOIN-1, CELL-WIDTH-1, RANK-JOIN-1 and lane W's own
certification read `y = 0.535` (`y_tau` at tan beta 50; `SPEC_S1X_AMEND8.md` 270; `RANK_JOIN1_RESULTS.md` 4); `join52.rs` reads
`y_U` at `M_U`. Line J takes join52's convention; say so in section 2, and print beside the masses engine's `y_tau` run to `T*`.
Lane W's draws took `scale` in `{1, 2}` and scans `(1, 1e9, 1200)`, `(1, 1e9, 50)`, `(10, 1e6, 2)` (`SPEC_S1X_AMEND8.md` 295 to
297); `scale` in `(1, 2)` and `(1, 1e10, 1400)` are inside the refusal domain (240) but were not drawn. `scale` is `a` exactly as
`cell_width.rs` places it (`rhs = (scale d / eta) |a_at(kappa_of_n(c, y, h, n))|`, SPEC 51; `cell_width.rs` 42), and
`walkRoot` passes a scan (`lanew_run.mjs` 55, 59). Change: kernel against the kernel-mode referee bit for bit at every read point
(as B5), which covers the undrawn points.

**F8. Citations off the branch.** The cell interval `1.08` to `1.24` is on `origin/main`'s `STEELMAN.md` (line 574, and 682,
"the step is three cells ... so the cell is `1.08` to `1.24`") and in CLAUDE.md; the worktree's `STEELMAN.md` and `CAMPAIGNS.md`
do not contain it, and campaign 38 is main's `CAMPAIGNS.md` line 840. The interval is on the record as campaign 38's; cite main's
commit, or rebase.

**F9. G-RES's margin.** "A shift of `1e-4` in `n'` moves `r` by at most `2e-4`" holds for one pass (`r = J / n'`); in the closed
loop, `m` goes as `r^(-1/2)`, `K` as `m`, and `n'` with `K`, so an error is carried through the fixed point by
`1 / (1 - loop gain)`. Derive the bound from the record's passes (join52 converges in 4 to 7 passes, so the gain is well under
one) or print it, and set G-EDGE's margin from it.

**F10. G-EDGE on `pull_T`.** `pull_T` is deterministic to the engine's bisection precision; "an amendment tightens the stop"
has no stop in line T. Drop G-EDGE from line T (or derive its margin from the masses engine's precision), and with B3 it applies
to the band's edges.

**F11. The measured top.** `172.57 +- 0.29` GeV is, from memory, the PDG 2024 average of direct measurements (`masses.rs` 27
carries it). Direct measurements are of the generator mass; the engine gives the pole mass (`masses.rs` 425 to 427). PDG's
cross-section pole mass is near `172.5 +- 0.7` GeV (from memory; to be opened at its source). State which is compared, as the
regime; under B3's overlap rule the wider error moves no forecast.

## Notes

**N1.** Line J's new content is the closed loop's slope in `a`: `r_c(y_H, 1)` is near `1.76` by interpolation between
FRAME-CHECKS-1's `1.8899` at `0.5673` and `join52.txt`'s `1.4547` at `0.600649`, as the drafter says. The closed loop is steeper
in `a` than the open loop (a smaller `r` raises `m`, so `K`, so `n'`), so the open-loop `a_x` near `1.37` is an upper estimate.

**N2.** H against RANK-JOIN-1: the join needed `181.0` GeV, `1.040 x 174` (`RANK_JOIN1_RESULTS.md` 25), against H's unit
coupling `174` GeV; with the charged family at `y_H` rather than `0.601` the factor would be `1.80`, not `sqrt 3`. Print beside.

**N3.** Cost: every pass builds tables at a new `K` (`wframes`); 40 halvings at up to 60 passes is up to 2,400 table sets. B4
reduces line J to four closed loops plus the printed bisection.

**N4. Prior art, from memory, not opened.** The `1/sqrt 3` of `(1,1,1)/sqrt 3`, the democratic matrix's heavy eigenvector:
Harari, Haut and Weyers (1978); Fritzsch (1978, 1979); Koide (1983, 1989), and Koide's relation read as the 45 degree angle to
`(1,1,1)/sqrt 3` (Foot, hep-ph/9402242). Third-family couplings fixed at unification by a relation: gauge-Yukawa unification and
the reduction of couplings (Kubo, Mondragon, Zoupanos; finite unified theories), and the quasi-fixed point (Pendleton and Ross
1981; Hill 1981), whose `y_t(M_U)` is large, not `0.58`. The large-tan-beta top from the tau is C25 (Ananthanarayan, Lazarides
and Shafi; Hall, Rattazzi and Sarid). I know of no prior statement that `y_t(M_U) = 1/sqrt 3`; search before any page calls it
new. `PRIOR_ART.md` C28b still reads "Staked, not yet read" though KEYSTONE-1 is read (`KEYSTONE1_READ.md` line 1); credit owed
in the stake's header: C25 and C28b by name, plus the Koide/Foot geometry for the `1/sqrt 3`.
