# COUNT-1: the one adversarial review of the draft stake

2026-12-12. Reviewer: a fresh agent. Reviewed `conformance/unify/COUNT1_STAKE.md` as committed at `f314f89f`, against
`CONE_COUNT.md`, `ConeCount.lean`, `AxisCopies.lean`, `HAND1_STAKE.md`, `HAND1_AMEND1.md`, `LORENTZ3C_ROUTE_R.md`,
`lorentz3c_runs/geometry/{REGION,RESIDUE1,NODES}.md`, `engine/kernel/SPEC_HAND1.md`,
`SPEC_HAND1_DRIVE_AMEND4.md`, `lorentz3c_formula.rs` (`sval`, `fold_radius`, `in_f`) and `lorentz3.rs`
(`photon_w_band`, `walk_matrix`, lists). Line numbers are the stake's unless a file is named.

**What was computed:** nothing on any staked line. One geometry script (the radii and volume of `G` from a ray scan
of `s` on `beat_list`) went through the scheduler and was killed at its memory cap after 17 s; per the brief, no
further runs were made. The geometry statements below are checked by hand against the record. No value of `delta_G`,
`Z_E`, `Z_B`, `E2_G` or `I0_G` was computed. No file under `hand1_runs/` was opened.

## Blockers

### B1. `G` is not route R's count: route R holds light, COUNT-1 holds the electron lines, and the regions differ by a factor 8 in volume

Evidence.
- Route R: `X = -[(2 pi)^-3 PV Int_F g d^3 l + ...]` with `l` the internal photon's momentum (`LORENTZ3C_ROUTE_R.md:19`);
  the photon's band is `photon_w_band(l)`, the walk at `l / 2` (`lorentz3.rs:817-821`, `lorentz3c_formula.rs:282`);
  the internal electron line sits at `-l` (`lorentz3c_formula.rs:297`, `walk_matrix(list, -l)`). So in route R the
  *electron line* runs over `-F`: radius `1.047` to `1.066` in its own momentum, volume `4.959683181`, its boundary
  through the six `U = -1` nodes `±(pi/3) e_a` (`ROUTE_R.md:41-42`, `REGION.md` item 6).
- COUNT-1 holds the electron lines of light's loop to `G = F / 2` (radius `0.5236` to about `0.533`, volume `0.62`,
  lines 19-22, 39). That is the region of the *photon's own pair at `l / 2`*, not the region route R's electron line
  occupies. Neither of route R's electron line nor HAND-1 supports identifying light's loop momentum `k` with the
  photon's constituent momentum `l / 2`: in the loop the pair carries total momentum `q` and relative momentum `k`;
  in route R's band picture the photon at `q` has its constituents at `q / 2`, deep inside `F`.
- `HAND1_STAKE.md:66-67` already ruled the opposite reading: "At one loop light's response has no internal photon. The
  first band constrains only the external `q`, which lies inside `F`." COUNT-1 does not answer that line.
- Section 0's account of the electron's `ln 3` (lines 13-16) is not what the F-integral does. The six points
  `±(2 pi/3) e_a` (`l* = (2 pi/3) e_0` in `RESIDUE1.md` section 1) are photon soft points `l = 2n`, `n = (pi/3) e_a`;
  `F` "contains no soft point but `l = 0`" (`REGION.md` item 6) and has radius about `1.05 < 2 pi/3 = 2.094`. So in
  route R the photon never reaches `l*`; the six-point residues are the full-zone ladder's logarithm analysis, and on
  `F` the `ln 3` coefficient `32/9` is a reading of the integral (`ROUTE_R.md:84-96`), whose weight sits "beside the
  six points where the fold meets the axes", i.e. at `l = ±(pi/3) e_a`. "The electron's line reaches them through a
  whole period of the axis walk" is not on the record for route R.
- Consequence: the same "one count" applied like for like gives one of two different reads. (i) Light's electron lines
  held where route R's electron line is held (`F` in `k`): the boundary carries the six `(pi/3) e_a` nodes, weights
  `-25.33` and `-1.338` (`HAND1_AMEND1.md:30`), and `L != 0`. (ii) Light's lines held to the copies of the origin the
  stake credits the electron with (`±(2 pi/3) e_a` included): `6 x (4.0000 - 1.3750) / (12 pi^2) = 0.133`, `L != 0`.
  Only the stake's own choice, `G`, gives `L = 0`, and it is the one that does not match the electron's side.

Fix. Before freezing, a note committed alone that derives from the count which momentum of light's loop is held and to
which region, with the electron's side stated in the same variable (route R's electron line at `-l` in `-F`). If the
derivation gives `G`, it must say why the loop momentum plays the role of the photon's constituent `l / 2`, and
answer `HAND1_STAKE.md:66-67`. Rewrite lines 12-16 to what route R's F-integral holds (no `±(2 pi/3) e_a` inside `F`).
Lines 109-110 ("nothing set") and 111-113 ("the count stands, it is proved") are to say that the log cancellation is
proved and the region is the derivation's, citing the note.

### B2. `E2_G` silently drops `I0` and uses an identity that holds only on the periodic zone

Evidence. `SPEC_HAND1_DRIVE_AMEND4.md` section 1: `E2 = I0 + ID`, "exact: the integrals of `f(k; q)` and `f(k; -q)`
over the zone are equal ... a shift of `k` by `q` carries one integral to the other." HAND-1 takes `I0` for each link
field (`SPEC_HAND1_DRIVE_AMEND5.md:42`) and adds it. COUNT-1 defines `E2_G = (2 pi)^-3 Int_G D` (line 41), with no
`I0_G = (2 pi)^-3 Int_G f(k; 0)`. On `G`:
- the shift identity fails (a shift by `q` moves `G`), so `Int_G f(k; q) != Int_G f(k; -q)`; symmetrising keeps `D`
  even but the equality `E2 = I0 + ID` is no longer an identity;
- a link's `f(k; 0)` is of order one pointwise (`AMEND4`, "What has been seen"); its zone integral is the q-independent
  diamagnetic/paramagnetic balance, which cancels only by periodicity (a total derivative of the band). On `G` it
  leaves a surface term. Kept, it puts `I0_G / (N_f q^2)` into `Z_B`, a `1 / q^2` term the fit has no column for;
  dropped, it is a subtraction HAND-1 does not make.
Line 127 (M-LOOP-BLIND: "HAND-1's integrand, unchanged; only the region is new") is therefore not true of the read.

Fix. Define the read honestly: either `E2_G = I0_G + ID_G` and add a `q^-2` column (which the read then reports as a
photon mass under the count), or state the subtraction of `I0_G` as part of the count's definition with its
derivation. Either way add a gate that takes `I0_G` for each link field and reports it, with a plant.

### B3. A sharp cut on `k` makes `D0` depend on where the cut sits; the Ward and longitudinal gates of HAND-1 are gone

Evidence. Masking on `k` (line 37, 39) versus on the midpoint `k + q/2`, or requiring both legs in `G`, changes the
integral at `O(q^2)`: `Int_{G + c} f = Int_G f + c . Int_G grad f + (1/2) c c : Int_G grad grad f`, `c = ±q/2`; with
`f(k; q) - f(k; -q) = O(q)` (AMEND4) the first-order term is `O(q^2) x` a surface integral over `dG`, and the second is
`(q^2/8) x` a surface integral of `grad f(k; 0)`. Divided by `N_f q^2`, each is an order-one shift of `Z`, hence of
`D0`. On the zone these vanish by periodicity; on `G` they are not small and have no physical meaning (the classic
momentum-routing ambiguity of a cut-off vacuum polarisation). HAND-1's G-H2 (Ward) and G-H3 (a longitudinal static
link is pure gauge) are exactly the gates that would see this; COUNT-1 has neither (section 3).

Fix. Add, each with a plant:
- **G-C7, longitudinal.** `|E2_G[A_a, q e_a]| / (N_f q^2) <= 1e-3 |Z_B^(c)|` at `q = 0.05` on both lists (HAND-1's
  G-H3 on `G`). Plant: P-H2 (second-order terms dropped).
- **G-C8, routing.** `delta_G(j; a)` with the mask on `k` and with the mask on `k + q/2` (each symmetrised in `±q`)
  agree within `b / 3` on all 6 pairs. Plant: the mask on `k + q` unsymmetrised.
If G-C7 or G-C8 cannot be met by construction (B2, B3 together make that likely), the count needs a gauge-invariant
form before it has a read: restake.

### B4. The tolerances are copied, not derived, at a `q` four times smaller in `q^2`

Evidence. `T = 1e-10`, `T2 = 1e-9` (line 59) are HAND-1's, set for a smallest `q = 0.0125`. The bound on `E2` from the
box rule is `T` (line 49: shares `T (2 pi)^3 / 512`, summed); at `q = 0.00625` that is `T / (N_f q^2) = 8.5e-7` on each
`Z`, about `1.7e-6` on `Delta`, before the fit. The 4-term fit with a free `L ln(1/q)` (line 43) extrapolates `D0`
with a column nearly collinear with the constant (`ln(1/q)` runs `1.6` to `5.1`), so the fit's row for `D0` amplifies
the smallest-`q` error by a factor the stake does not state. G-C3's bar `6.7e-6` sits within a small factor of the
worst-case input error. "Tolerances are derived, never widened by hand" (CLAUDE.md, campaign step 4).

Fix. State the fit's `D0` row (the 6 weights) and derive `T` so that `sum_i |w_i| T / (N_f q_i^2) <= b / 9`. Since
the spine proves `L = 0` for the origin's cone (lines 10-11), take the staked `D0` from the 3-term fit
`D0 + D2 q^2 + D2l q^2 ln q` and read G-C2 on the free 4-term fit; the 3-term row is much better conditioned.

## Further faults

- **F1. The single frame as a control of the mask.** On `triple_list()` light's response is zero over the zone by T1
  (`HAND1_STAKE.md:21-22`), a cancellation between `k` and `k + pi e_3`, which any region around the origin breaks.
  Run the instrument on `triple_list()` with its own `G` (the rule applied to its `s`) and report `delta_G` there: it
  is the size of the mask's own effect on a walk whose light has no price. Stake it as a check with its reading
  before the beat's read.
- **F2. The reversed beat's region.** `s` is not invariant under `k -> -k` on the beat (`REGION.md` item 4), and
  `beat_rev_list()` relates to the forward beat through a map that moves `k`. Line 39 does not say whose `s` defines
  `G` on list 1. State that `r_f` is taken from each list's own walk matrix, and extend G-C1 (a) to (c) to list 1;
  otherwise P-C4 / G-C4 can pass or fail on the region rather than the vertices.
- **F3. The cube inside `G` is not gated.** The margin is `0.5236 - 0.5196 = 0.004` at the axes. The shell rule
  assumes `t_max = r_f(n) / (0.3 |(1, u, v)|) > 1` at every node. Add to G-C1: `t_max > 1` at every shell Gauss node
  of both resolutions. G-C1 (b) with `D = 1` tests only the shell rule's accuracy on a smooth function.
- **F4. G-C3 moves two knobs at once.** `|D0(T, res 2) - D0(T2, res 1)|` (line 58) changes the cube's tolerance and the
  shell's resolution together; their errors can cancel. Take the two differences separately and the maximum.
- **F5. The `q` ladder against the region's size.** `q = 0.2` is `38 %` of `G`'s radius. A cut region adds analytic
  terms in `q` whose size is set by `q / r_G`, not `q / pi`; the fit has no `q^4` column. Either drop `q = 0.2` and add
  a point below `0.00625`, or add `D4 q^4` and keep 6 points against 5.
- **F6. Error propagation (lines 60-61).** `b / 3 + 5e-7 = 7.17e-6 = b / 2.79`, not under `b / 2.9`. In quadrature it
  is `6.69e-6 = b / 2.99`. Say which, and fix the number.
- **F7. G-C2's plant is on the output.** P-C2 adds a synthetic log after the integral; it tests the gate's arithmetic,
  not the instrument. Add a physical plant: `r_f` scaled so `G` includes the `(pi/3) e_a` nodes (factor `2.01` on the
  axes), which must give `|L| / 2` far above `3.94e-6`.
- **F8. G-C4 `2e-6` and G-C5 `b / 3` are inherited, not derived** for this instrument. Derive them from `N_G` or state
  that they are HAND-1's by reference with its derivation.
- **F9. G-C6 is one line on one thread count.** HAND-1's drivers checked 1 and 4 threads, driver and twin, several
  fields and plants (`AMEND4` section 6). Line 57 promises thread-count independence; gate it.

## Minor

- Line 55-56: the nearest node to the shell is `(pi/3) e_a` at `pi/3 - pi/6 = 0.524` beyond `G`'s axis edge, `0.324`
  beyond it plus `q = 0.2`; the stake's "`0.51`" matches neither.
- Line 52: six faces need sign reflections as well as permutations; say "axes permuted and signed".
- Line 21: the radius range. `r_f = pi/6` on the axes is exact (`AxisCopies.axis_beat`: `s = cos 3k` on an axis). The
  upper end `0.5328` is not on the record in `k`; `REGION.md`'s `81^3` grid gives `1.0653` to `1.0662` along
  `(1,1,1)` in `l`, i.e. `0.5327` to `0.5331`. Cite the source of `0.5328` or give the range at grid accuracy.
- Line 22: `F / 8` is exact by the scaling `l = 2k` (`sval(l) = s(l/2)`); `4.959683181` carries route R's own rule
  error (test functions to `1e-9`), adequate for G-C1 (b)'s `1e-8`.
- Line 54: the Jacobian `d^3 x = 0.027 t^2 dt du dv` and `t_max = r_f / (0.3 |(1, u, v)|)` are correct.
- Section 5: state which cell owns an edge value (closed on the lower edge, say) so exactly one branch fires.
- Line 36: "`N_f = 3`" is `frame_count`; for list 1 it is also 3, state it.
- Plant bit `0x04` exists (`SPEC_HAND1.md:83`); P-C4 is well defined.

## Verdict

RESTAKE: the region the count holds (B1) and the meaning of `E2_G` under a sharp cut (B2, B3) are the read itself;
they need a derivation and gauge gates before any tolerance or cell is worth freezing.
