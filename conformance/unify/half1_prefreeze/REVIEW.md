# HALF-1 pre-freeze review

Reviewed: `conformance/unify/HALF1_STAKE.md` (draft 2026-12-13, branch `unify/half1`). A review by reading only. Nothing
was run or built. No number was computed at the staked point. Every number below is either read from the record (file
and line given) or labelled **arithmetic**. Arithmetic uses the record's printed rows, or one-loop coefficients away
from `1/alpha_U` in `[25.0, 25.2]`.

**Verdict: FIX-THEN-FREEZE.**

The stake can be built, and its question is fair. As drafted, four things make the read weaker than the stake says:

- the three lines are read at three different partner scales;
- the window carries measured gauge couplings;
- the bar is not the record's rule for this engine, and its choice decides line E;
- H2 does not name its scheme.

Each has a one-pass fix, given below.

---

## Blockers

**B1. The three lines are read at three different partner scales, so the stake predicts nothing jointly.**
Section 6 gives each of E, W and S its own branch from its own `lo_X` and `hi_X` across the window. M-COND-PROBE
(line 153) affirms this. So E, W and S can all come out MET at three different `m_S`. That is one free scale for each
coupling.

The drafter's own forecast (section 5, lines 103 to 106) puts the three matches at three places:

- `alpha_em` meets near `m_S = 790`, outside the window (`m_E`, line 106).
- `alpha_s` meets near `833`.
- `sin^2 theta_W` meets somewhere between `833` and `1000`. At `833` it is `0.2318`, which is `+0.0006`, or 15 sigma,
  off the measured `0.23122`.

With M fixed by the horizon and the coupling fixed by H2, the one quantity left is `m_S`. "No gauge coupling measured"
(section 1, line 51; section 7, line 128) is only true if one `m_S` carries all three.

**Fix.** Add a line J, decided by a single scale. Two ways to write it:

- **(a)** J-MET when there is one `m_S` on the grid where all three couplings sit inside their bars at once.
- **(b)** Preferred. Make `m_E` the read. `alpha_em` fixes `m_S`; then W and S are read at `m_E` against their bars, and
  `m_E` is read against the window. This counts one measured coupling: two predictions plus a scale placed in the
  frame's window.

Keep E, W and S as printed lines beside J.

Then fix section 7 so that "no gauge coupling measured" is stated only for J. Under (b), it becomes "one measured
coupling, `alpha_em`, and the scale it fixes".

**B2. The window carries measured gauge couplings, and it was derived with a meeting scale that moved; here the meeting
scale is fixed.**

The window `833` to `2764` GeV is the pre-image of the supersymmetric-dilution epoch `(1.07180e16, 1.58627e16)` under
the engine's own bottom-up `M_U(m_S)` (`ONE_CONTENT1_RUN.txt` line 15; `ONE_CONTENT1_STAKE.md` line 41). That
`M_U(m_S)` is `running::unification_scale` on `Config::stake`, and `Config::stake` uses the PDG 2024 `alpha_em` and
`sin^2 theta_W`:

- `running.rs` lines 104 to 105 and 138 set those inputs.
- `ONE_CONTENT1_STAKE.md` line 76 says "the remaining inputs are the PDG 2024 couplings".
- `ONE_CONTENT1_RUN.txt` line 43 lists prediction 4's inputs as `["EPOCH1", "PDG24", "READER"]`.

So the bar uses two measured gauge couplings. The stake's claim that "neither takes a term from this run" (line 142) is
true. The claim that no gauge coupling is measured is not true for the bar.

The window's meaning also does not carry over. It is the set of `m_S` for which the meeting lands in the epoch. In
HALF-1 the meeting scale is held at `1.353e16` for every `m_S`. Every grid point is therefore trivially "in the epoch",
and the window no longer selects anything that this run can see.

**Arithmetic** on the `RUNNING1_RESULTS.md` scan rows 30 and 31 (`1000`: `1.494e16`, `25.179`; `1500`: `1.308e16`,
`25.492`), interpolated log-linearly: the measured couplings meet at `1.353e16` for `m_S` near `1.35` TeV, with
`1/alpha_U` near `25.41`. That is the one partner scale at which the engine's own unification and the horizon's scale
agree.

**Fix.** Either:

- state in sections 2 and 7 that the window is ONE-CONTENT-1's and carries PDG24's `alpha_em` and `sin^2 theta_W`
  through `M_U(m_S)`, and drop "with no gauge coupling measured" from the outcomes; or
- take the partner scale from J (B1, option (b)). The window then becomes a printed comparison, not part of the bar.

**B3. The bar is not the record's rule for this engine, and choosing it decides line E.**

Line 72 says the bar is "RUNNING-1's band, by its own two sources". RUNNING-1's band (`RUNNING1_STAKE.md` lines 52 to
58) is a band on one quantity, `D = 1/alpha_3 - 1/alpha_U` at `M_U`. It is three sigma of `alpha_s` plus the threshold
spread. Line 55 there drops the errors on `sin^2 theta_W` and `alpha_em` as "below `0.01`". RUNNING-1 has no bar on
`1/alpha_em(M_Z)` or on `sin^2 theta_W(M_Z)` at three sigma. Per-coupling three-sigma bars at `M_Z` are a new rule.

The record's rule for this engine's top-down predictions is MASSES-1's (`MASSES1_STAKE.md` line 39):

- the band is the minimum and maximum over the grid, widened by `3 %` on each side;
- HIT when the PDG interval overlaps it.

The theory budget listed there includes "the top-active Standard Model stage inherited from RUNNING1 under `1 %`".
`alpha_s` was scored under that rule (`MASSES1_RESULTS.md` line 14, band `[0.1136, 0.1256]`).

The record also gives instrument terms that the drafted bar leaves out:

- **Top-down against bottom-up closure.** `table_rows2/one_coupling.txt` line 2 gives `1/alpha_em = 127.9583` against
  `127.951`, a gap of `0.0073` (0.8 sigma), and `sin^2 theta_W` `0.23124` against `0.23122`.
- **DR-bar conversion.** It moves `1/alpha_U` by `0.069` (`RUNNING1_RESULTS.md` line 46).
- **No top threshold.** `flow` runs the Standard Model stage with six-flavour gauge coefficients down to `M_Z`
  (`masses.rs` lines 334 to 348; only `nf` in the mass anomalous dimension switches at `MT_RUN`, line 335). The PDG
  inputs are five-flavour MS-bar. **Arithmetic** at one loop: the top's share of `1/alpha_em` between `m_t` and `M_Z`
  is `(2/3 pi) x 3 x (4/9) x ln(173/91.19) = 0.18`, which is 20 sigma of `0.009`. RUNNING-1 does the same, so like is
  compared with like against the record. Against nature, it is a budget term.

The drafter's forecast places `hi_E` `0.04` under the edge (line 106). Every term above is equal to or larger than
`0.04`. So the branch of line E is decided by which bar is chosen, not by the read. Three sigma of `sin^2 theta_W`
(`0.00012`) is below the instrument's own budget. For W and S, the bar matters little, because the window's spread
dominates them (see N1).

**Fix.** Freeze one bar from the record and state why it was chosen. Two candidates:

- **(i)** MASSES-1's rule: the grid's minimum and maximum widened by `3 %` (or the `1 %` top-stage budget alone, cited),
  with HIT when the PDG interval at one sigma overlaps.
- **(ii)** Three sigma combined in quadrature with a derived instrument budget, stated term by term: the closure
  residual from `one_coupling.txt` line 2, the top-stage `1 %` from `MASSES1_STAKE.md` line 39, and the DR-bar step.

Under either one, print the forecast for E again before the freeze, and say in the stake that the bar was chosen with
the forecast in view.

**B4. H2 names no scheme, and the scheme shift is larger than the margin.**

`g_U^2 = 1/2` at `M_U` is scheme-dependent. The engine runs DR-bar above `m_S` (`masses.rs` lines 377 to 384;
`RUNNING1_STAKE.md` "DR-bar at m_S"). The engine's `inv_u` is therefore a DR-bar coupling.

**Arithmetic, standard one-loop conversion:** `1/alpha^DR = 1/alpha^MS - C_A / (12 pi)`. For SU(5), with `C_A = 5`,
the shift is `0.133`. For SO(10), with `C_A = 8`, it is `0.212`. Both are larger than the distance between the record's
`25.2511` and `8 pi` (`0.118`), and far larger than the `0.04` margin.

**Fix.** State in section 1 that H2 is `g_U^2 = 1/2` in DR-bar at `M_h`, with no threshold at `M_h`. Print beside the
lines the MS-bar reading of H2 for SU(5) and SO(10), deciding nothing. Add to section 7's owed derivation which scheme
the half is a statement in.

---

## Faults

**F1. G-PIN cannot be built as written.**
`one_coupling.txt` has six lines, not five (line 86 of the stake). Lines 1 and 2 come from `gut(&p)`, the bottom-up
unification (`one_coupling.rs` lines 15 to 17). A `half1.rs` that "only calls `solve_yu` and `flow`" (line 82) cannot
reproduce them. Lines 3 to 6 need the 60-halving bisection on `[20, 30]`, which lives in `main` (lines 19 to 25), not in
`at`.

Fix: pin all six lines, with `half1.rs` calling `gut` as well; or pin lines 3 to 6 and state that the bisection is
copied.

**F2. P-PIN names the wrong line.**
"the meeting scale `1.08e16` in the pin's second line" (line 95): the second line is the check line. The `1.353e16`
line is line 4. The failing numbers quoted are line 5 (`25.4216`, `0.23261`, `0.11423`) set against line 4.

Fix: "`1.08e16` in place of `1.353e16` in the fourth line".

**F3. G-ERR does not catch a silent failure of `solve_yu`.**
`solve_yu` (`masses.rs` lines 396 to 411) never checks that `f(hi) > 0`. It maps every `Err` of `flow` to `+1.0`
(line 401). It can therefore return `Ok` with `y` near `1.5`, or at a pole boundary, without having found a root.

Fix: add G-TAU. Green when, at every grid point, the returned `y` lies strictly inside `(0.05, 1.5)` and
`|s[5] V_EW / sqrt 2 - lepton_mz(M_TAU_POLE)|` at that `y` is below a tolerance derived from the 70 halvings. Add a
plant that turns it red, for example the bracket set to `(0.05, 0.1)`.

**F4. NaN is not covered.**
G-ERR says "no `Err`". A NaN value makes every comparison in section 6 false, so no branch fires. P-ERR already mentions
"a value that is not a number".

Fix: G-ERR is green when there is no `Err` and every printed value is finite.

**F5. G-MONO turns physics into a red gate.**
If a coupling is not monotone, `lo` and `hi` over the grid are still well defined. Refusing the read is wrong. Also,
under monotonicity the 25-point grid adds nothing beyond its two endpoints.

Fix: make G-MONO a printed check. The branches read `lo` and `hi` over all 25 points. Keep P-MONO as the check's own
plant.

**F6. The window's edges are rounded literals.**
The grid uses `833` and `2764`. The record has `832.7867929490566` and `2764.3937694694214` (`ONE_CONTENT1_RUN.txt`
line 15).

Fix: state which values are used, and the bits of each.

**F7. Section 0 says more than `class_half` proves.**
`SixCopies.class_half` (`SixCopies.lean` lines 150 to 152) proves `1 / card(classSectors r) = 1/2`, nothing more. No
vector appears in it and no weight. "A vector spread evenly over a class has exactly half its weight on each" is the
theorem's docstring, not its statement. Section 7 (line 132) repeats it.

The other citations read correctly:

- `six_is_three_and_two` (line 65) is the integer statement `a ≡ b mod 6 ↔ a ≡ b mod 3 ∧ a ≡ b mod 2`.
- `class_has_two` (line 139) is the card of a finset equal to 2, by `decide`.
- `unread_half_untouched` (lines 163 to 169) says: a map that is the identity off `s0` and sends 0 to 0 leaves fixed
  every `ψ` with `ψ s0 = 0`.
- `ThirdShare.copy_holds_third` (lines 67 to 72) says: the diagonal entry `Locks.rate Γ l a a = Γ / 3`.

`copy_holds_third` has no bearing on H2. The `witness:` line names `class_half`, which is a counting fact. No spine step
contains a gauge coupling (a grep of `StraightLine.lean`, `Locks.lean` and `Forced.lean` for "gauge", "coupling" and
"unif" returns none in this sense).

Fix: quote the theorems' statements as above. Drop `copy_holds_third` or say why it is cited. Say plainly that the
witness is a cardinality.

**F8. Section 0 overstates RUNNING-1.**
"the three gauge couplings meet at two orders of the running inside the frame's epoch" (line 31). RUNNING-1's staked
verdict is MISS-SCALE-LOW at 3 TeV (`RUNNING1_RESULTS.md` line 7). The meeting falls inside the epoch only for `m_S`
between `522` and `1724` GeV (line 11).

Fix: state it that way.

**F9. The meeting scale's provenance is cited to the wrong place.**
`DERIVE_N_NOTE.md` chain 2 (lines 237 to 240) uses `v = 174 GeV` and `M* = T*(n*)`. It calls itself "order of
magnitude", and it does not give `1.353e16`. The number enters as a literal:

- in `table_rows1/next.mjs` line 11, `for (const MU of [1.353e16, ...])` with `m1 = 174.10^2 / MU`;
- in `next.txt` line 4, `m1 2.240 meV`;
- in `one_coupling.rs` line 18.

It is `v_u^2 / m1` with `m1 = 2.2404` meV. `TABLE_ROWS2_RESULTS.md` line 42 says that it moves with the engine's Dirac
coupling (campaign 130). With `y_U` near `0.6` in place of 1, the factor is order one.

Fix: cite `next.mjs` and `next.txt` for the number, and name the regime "unit Dirac coupling, `v_u = 174.10`".
**Arithmetic, one loop:** `d(1/alpha_em(M_Z)) / d ln M = (5/3 x 33/5 + 1) / (2 pi) = 1.91` at fixed `alpha_U`. Print
`1/alpha_em`'s shift for M moved by its measured `rho_Lambda^(1/4)` error, about `0.4 %`, which gives roughly
`0.008`, near 1 sigma. Print it beside the lines.

**F10. The measured `alpha_s` is labelled two ways.**
The stake and `units.rs` line 37 use `0.1179 +- 0.0009`, labelled "PDG 2024". `one_coupling.rs` line 27 prints
"measured 0.1180". From memory, and to be checked at the source: the PDG 2024 world average is `0.1180 +- 0.0009`, and
`0.1179` is the 2022 edition. The same applies to `sin^2 theta_W` (`0.23122` against a possible `0.23121` in 2024).

Fix: open the PDG 2024 tables and state the edition used.

**F11. Section 5 nearly decides the read already.**
The one-loop forecast gives W and S met with margin, and E decided by a `0.04` that sits inside the arithmetic's own
error. The only new information in the run is the sign of a two-loop and Yukawa correction of a few hundredths. The
header's disclosure (line 13) covers this in spirit.

Fix: say in section 7 that X-MET for W and S was forecast by one-loop arithmetic before the read.

---

## Notes

**N1. How wide each line's acceptance is in `1/alpha_U`.**
**Arithmetic, one loop, standard MSSM and SM coefficients, no point value.** Across the window, `ln(2764/833) = 1.20`
e-folds of `m_S`. At fixed `M` and `alpha_U`, each coupling moves as follows.

Per unit of `1/alpha_U`:

- `1/alpha_em` moves by `8/3`;
- `sin^2 theta_W` moves by `(1 - (8/3) sin^2 theta_W) / (1/alpha_em) = 0.0030`;
- `1/alpha_3` moves by `1`.

Per e-fold of `m_S`:

- `1/alpha_em` moves by `1.33`;
- `sin^2 theta_W` moves by `0.0028`;
- `1/alpha_3` moves by `0.64`.

So each line accepts an interval of `1/alpha_U` of this width:

| line | accepted width in `1/alpha_U` |
|---|---|
| E | about `0.62` |
| W | about `1.2` |
| S | about `1.15` |

These widths agree with section 5's span for `sin^2 theta_W`, `0.0034`.

**N2. Look-elsewhere, stated plainly.**
Simple closed forms for `1/alpha_U` in `[25.0, 25.4]`:

- rationals with denominator up to 4: `25`, `101/4 = 25.25`, `76/3 = 25.333`;
- a single integer multiple of `pi`: `8 pi = 25.133` only;
- `4 pi / g^2` with `g^2 = p/q`, `q <= 6`: only `g^2 = 1/2`, which is `8 pi` again;
- one contrived form, `pi^3 - 6 = 25.006`.

That is **4 simple values**: `25`, `25.25`, `25.333` and `8 pi`, plus the contrived one. The range is `0.4` wide. By N1,
every line accepts more than `0.4`, and even E alone accepts about `0.6`. So MET on W and S is close to certain for any
of the four. E separates them only by where its interval of about `0.6` falls.

The weight of a met line is therefore small, and a single met line cannot pick `8 pi` out from `25`, `25.25` or
`76/3`. The disclosure in lines 11 and 12 is honest, but it is not enough by itself.

Fix: print the same three lines, unstaked, at `25`, `101/4` and `76/3`. A met line for `8 pi` then carries weight only
where the others miss. Separately, line J of B1 sharpens the read considerably.

**N3. The branch table works as written.**
In section 6 exactly one branch fires once the values are finite: HIGH and LOW together would need `hi < lo`. The
engine is deterministic, so no edge margin is needed for repeatability. Any margin is the theory budget of B3, not a
guard.

**N4. Two citations that need a few words more.**

- tan beta: THIRD-JOIN-1's values are "printed beside if that stake's line T is read". This decides nothing, so it is
  acceptable. Name the file the values will come from.
- `TABLE_ROWS1_NOTE.md` "item 2" (line 34 of the stake) is ambiguous: section 2 of that note is the neutrino masses,
  and item 2 of section 5b (line 101) is the meeting scale. Cite it as "section 5b, item 2". That item says the chain
  "can be spent once" (lines 105 to 106). HALF-1 spends it on `M`, which is consistent. Say so.

**N5. Prior art, from memory, marked as such, to be opened at the sources.**
I know of no published statement that `g_U^2 = 1/2` or `alpha_U = 1/(8 pi)`. Nearby work:

- Montonen and Olive self-duality, whose self-dual point is `g^2 = 4 pi`, that is `alpha = 1`, not this value;
- in heterotic string unification, the string-scale relation between `g_string`, `M_string` and `M_Pl` (Ginsparg 1987;
  Kaplunovsky 1988), which fixes the scale given the coupling and not the coupling itself;
- the reduction of couplings (Kubo, Mondragon and Zoupanos), which relates Yukawa couplings to `g`, not `g` to a
  number.

The cautionary precedent for a simple closed form of a coupling is the numerology of `1/alpha = 137` (Eddington; Wyler
1969). It is worth one line in `PRIOR_ART.md` beside N2's count.

Credits already owed and present: C23 (Langacker and Polonsky; PDG), and Martin and Vaughn for the coefficients
(`RUNNING1_RESULTS.md` line 62).
