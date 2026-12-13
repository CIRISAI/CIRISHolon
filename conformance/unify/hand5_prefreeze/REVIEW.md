# HAND-5 stake: the one adversarial review before the freeze

2026-12-13. Reviewed: `conformance/unify/HAND5_STAKE.md` at commit `fbe2294c`, sha256
`1359cd519ce2a1bb8a38a9dd453058a60728b9bf49af0104e0423dcac59b1493`, copied byte for byte to
`hand5_prefreeze/STAKE_DRAFT_as_reviewed.md`.

**Verdict: RESTAKE.** The four-band beat as defined does not do what section 5 stakes. At every strength checked
off the staked point it leaves 7 of the 35 slow cones exactly gapless, it moves the origin's cone (the electron)
above one cell a frame, unequally on the axes, and its "mirror" is not the thing's `-v·σ` partner at 12 of the 36
nodes. The gate meant to show the mass opens every cone (G-W8) is blind at exactly the 7 gapless cones and fails on
generic modes, and the gate meant to show light stays massless (G-W2) has a plant that cannot turn it red. These
are faults of the carrier's definition, not of thresholds, so one fix pass does not close them: the carrier has to
be derived again and staked fresh.

## What was computed, and where

Every number below was computed off the staked point: at `λ = 0.3`, `0.5` and `0.05`, never at `λ = 1`. No
integral of any kind was taken; only the 2- and 4-band beat matrices were built and diagonalised, in scratch
(`/tmp/claude-1000/s/251638134553/scratchpad/h5.py`, `t1.py` to `t5.py`, numpy, nothing written to the
repository). Construction, exactly as the stake defines it: the sub-steps of `beat_list()`,
`X_s(k) = exp(-i α_s k_{a_s} σ_{a_s})` (`lorentz3.rs:153`), matrix order as `walk_matrix` (`lorentz3.rs:173`);
the thing's hop `X_s(k)`, the mirror's hop "with its turn reversed" `X_s(-k)` (same order, same link); after every
hop the mixing `cos μ_s - i sin μ_s τ_x` with `sin^2 μ_s = λ (1 - cos (2 α_s k_{a_s})) / 3` (ReadLeak's
`(1 - cos (w k_a)) / 3`, `w = 2 α`). The 36 nodes were found by root-finding on `|v(k)| = 0` (36 found, matching
`NODES.md`). Putting the mixing before the hop instead of after changes none of the findings (checked).

## Blockers

### B1. The mixing angle is non-analytic at the origin: the electron's cone goes faster than light, unequally on the axes

`sin^2 μ_s = λ K_s` makes `μ_s = arcsin (sqrt(2λ/3) |sin (α_s k_a)|)`, linear in `|k_a|` near the origin. To first
order the beat's generator near the origin is `3 [ (k·σ) τ_z + sqrt(2λ/3) (|k_0| + |k_1| + |k_2|) τ_x ]` (each axis
carries hop weight `3` a beat), and the two terms anticommute, so the origin's cone stays gapless but its speed is
`sqrt(1 + (2λ/3) (|n_0| + |n_1| + |n_2|)^2)` cells a frame along the unit direction `n`. Computed from the 4-band
beat's eigenphases at `|k| = 1e-4`:

| `λ` | along an axis | along a face diagonal | along the body diagonal |
|---|---|---|---|
| 0 | `1.0000000` | `1.0000000` | `1.0000000` |
| 0.3 | `1.0954451` | `1.1832160` | `1.2649111` |
| 0.5 | `1.1547005` | `1.2909944` | `1.4142136` |

These are the formula to seven figures. At the staked point the same formula gives `sqrt(5/3)` and `sqrt 3`
(formula only, not computed). So the carrier as staked breaks step 1 (one cell a frame) and step 2 (the axes alike)
for the electron itself, before light's loop is taken. The cause is the square root: `|sin|` is not a polynomial in
the hop `T^{±1}`, so `μ_s` is not "built of hops" in the sense of `LinkRead.turnOp_dress` (which covers
`1 - (T^w + T^-w)/2`, i.e. `K`, not `sqrt K`); it has infinite range in the cells, which is how it outruns the
cone. `WilsonRead.wilson` is `h Σ (1 - cos k_a)`: the mass is the turn, quadratic at the origin. The stake's mass is
the square root of the turn.

The same kink makes the mixing's first-order vertex jump across the planes `k_a = 0` (and `k_a = ±π` for the
double hops), and its second-order (contact) vertex carries a delta function on those planes, which no cubature
samples. The origin, where the static response is singular, lies on all three planes.

### B2. Seven of the 35 slow cones stay exactly gapless; section 5's forecast `L = 0` cannot be met by this carrier

At the nodes `π e_a` (3), `(π, π, 0)` and its images (3) and `(π, π, π)` (1), the 4-band eigenphases sit on the
crossing to `0.0e+00` (double precision) at `λ = 0.05`, `0.3` and `0.5`, though `2 Σ_s μ_s` is `3.7` to `11.1` there.
Their speeds move with `λ` instead (per frame, along the three axes): at `π e_0`, `(1, 1/3, 1/3)` at `λ = 0` becomes
`(0.919, 0.558, 0.558)` at `0.3` and `(0.861, 0.667, 0.667)` at `0.5`; at `(π, π, π)`, `1/3` becomes `0.365` and
`0.385`. With the other 28 cones gapped and these 7 open, amendment 1's own table gives the residual logarithm of the
7 at their massless weights: `3 (-3.6667 + 0.7037) + 3 (3 - 0.3333) + (-3 + 0.3333) = -3.5556` units of
`1 / (12 π^2)`, `L ≈ -0.0300`, `|L| / 2 = 0.015`, and their weights move with `λ` besides. Against outcome 2's edge
`4.56e-6` that is RUNS by construction: the read decides a property of the carrier (which cones the per-hop mixing
reaches), not the question of section 1. Gaps at the other nodes at `λ = 0.3`: origin `0`; `(π/3) e_a` `0.565`;
`(2π/3) e_a` `0.847`; off-axis `θ` `1.173`; corners `0.138` to `0.381`; off-axis `π - θ` `1.222`.

### B3. The "mirror" is not the thing's `-v·σ` partner: it is the beat at `-k`, whose nodes differ

Reversing every hop's turn in the same order gives `M(k) = X_1(-k) ... X_15(-k) = U(-k)`. The beat's spectrum is
not even in `k`: at `k = (0.4, -1.3, 2.2)`, `ω(k) = 1.95667`, `ω(-k) = 1.13837`. At the 8 corners `(±π/2)^3`
the mirror's beat has the opposite sign to the thing's (thing at `-1`, mirror at `+1`, and the reverse), so the two
blocks cross at quasi-energies `π` apart and the mixing is not a Dirac mass there; at the 4 off-axis nodes at
`π - θ` the mirror is not at a node at all (`tr M / 2 = 0`). `WilsonRead.dirac` needs the mirror's step to be
exactly `-v·σ` with the same `v`; the Floquet object with that property is `U(k)^† = U_rev(-k)`
(`beat_rev_list()` at `-k`; checked to `2.4e-16`), i.e. the reversed frame order as well as the reversed turns. But
with that partner the hops of the two blocks are on different axes slot by slot, so "mix after each hop" is no
longer defined by the stake, and the obvious choice (mix after slot `s` with the thing's `K_s`) leaves one of the
three `π e_a` nodes gapless and gaps the six axis cones unequally (`0.462` to `0.862` at `λ = 0.3`), breaking the
axes' alikeness. No variant tried gaps all 35 cones with the axes alike. That is why this is a restake and not a
fix.

Separately: the stake's mirror carries the same link phases, i.e. the same charge. That is right for a Dirac mass (a
mixing of opposite charges would break the U(1) and give light a mass), but it means the mirror is **not** the
record's antiparticle frame (`antiparticle_frame`, `beat_rev_list()`), which `HAND5_NOTE.md` and the docstring of
`WilsonRead.lean` cite as "the thing and its mirror (the frame read backward)". The stake has to say which it is.

### B4. G-W8 is blind where the carrier fails, and fails where it does not matter

`μ_min(k)` is the smallest `μ_s` over all fifteen hops. At every axis cone and every `π`-type cone some axis has
`k_b = 0`, so `μ_min = 0` and the gate reads `0 >= 0`: the 7 gapless cones of B2 pass it. At generic modes the
bound is wrong in the other direction: a Floquet product's gap is not bounded below by `2 μ_min` (`WilsonRead.gap_iff`
is about one static matrix, not a product of 15 non-commuting steps). With my own seed (numpy `default_rng(12345)`,
1,000 modes, `|k| >= 0.05`, gap the smaller of the gaps at `0` and at `π`), G-W8 fails at 15 of 1,000 modes at
`λ = 0.3` (e.g. gap `0.250` against `0.9 × 0.538`). So with the stake's seed G-W8 is red or green by chance, and its
green does not certify "the mass opens every cone". Also undefined: which gap (at `0`, at `π`, or the smaller), and
"seed 2" of which generator.

### B5. G-W2 cannot be turned red by its plant, and the mixing's second-order vertex is not defined

P-W3, a constant `sin^2 μ = 1/3`, is a gauge-invariant Dirac mass between two blocks of the same charge. It gaps
the origin too (a massive electron), but a gauge-invariant mass does not give light a mass: `q^2 Z_B -> 0` still.
The plant cannot turn G-W2 red. What can give light a mass here is a broken diamagnetic term: the mixing's
second-order vertex missing, or (B1) its delta functions on the kink planes missed by the cubature. The stake
defines only the first-order vertex of `μ_s` ("the divided difference of `arcsin sqrt (λ K)`"); `E2` needs the
second order, and HAND-1's P-H2 shows those terms decide G-H3. Also unspecified: the fit G-W2 extracts its
constant from (which basis on `q^2 Z_B`).

## Further faults

**S1. Outcome 2's edge is below the logarithm's resolution, and no gate holds the logarithm's noise.** Outcome 2
fires at `|L| / 2 > 4.56e-6`; stage 1 measured `N_L = 0.028` (`HAND1_STAGE1_RESULTS.md`), four orders of magnitude
larger. G-W5 bounds `N_gamma` (the noise on `D0`), not on `L`. Section 5 speaks of "`L` zero within `N_L`", outcome 2
of `b / ln 80`: two different bars for one line. A read with masses has to show `N_L <= (b / ln 80) / 3` before
outcome 2 can be decided by anything but noise, or the edge has to be derived from the fit's resolution.

**S2. G-W1 compares the wrong integrands pointwise.** At `λ = 0` the mirror block at `(k, q)` is the thing at
`-k` with the link's sign reversed in its own variable, not the thing at `(k, q)`; since `ω(-k) ≠ ω(k)` (B3) the
pointwise ratio is not `2`. Replacement: at `λ = 0` the mirror block's integrand at `(k, q)` equals the two-band
integrand at `(-k, -q)` within `1e-12` relative at 20 points, and the zone integrals of the two blocks agree within
the cubature tolerance at two `q`.

**S3. P-W1's failing number is wrong.** With the thing copied, `τ_x` commutes with `diag(X, X)`, so the beat is
`U(k) ⊗ exp(-i Σ μ_s τ_x)`: at a cone the levels sit at `±Σ μ_s`, not on the crossing. Computed at `λ = 0.3`: the
axis cone `(2π/3) e_0` has `min |ε| = 1.988`; the cone at `θ` sits `2.096` from `π`. The crossing moves to the
surface `ω(k) = Σ μ_s`, which 1,000 random modes do not hit. The plant as written does not turn G-W8 red.

**S4. The electron's `X_F` is not the comparison once the electron line carries the mass.** Light's loop and the
electron's self-energy have the same fermion line. With the four-band electron, the electron's own one-loop
deficit changes (at first order in `λ` for this carrier, B1; at order `k^2` for an analytic one). One speed is a
statement about the two deficits on one footing: `X_F` has to be read again on the four-band electron at the same
`λ`, with light in its first band as Route R, and ONE-SPEED stated as `|delta_gamma(λ) - delta_f(λ)| <= b`. Without
that the cells compare a massive-line light with a massless-line electron.

**S5. "Nothing set" overstates the record.** `ReadLeak.colour_leak` gives a probability that a projective read
removes the state. The stake turns that probability into a coherent mixing angle between two blocks
(`sin^2 μ = K`), which is one choice among several (`μ = K` as `WilsonRead.wilson` writes it, `sin μ = K`, a decay
rate `Γ = -ln (1 - K)` as `HAND5_NOTE.md` writes it), and it rests on R-ONE (a read's rate is a Dirac mass), which
`HAND5_NOTE.md` says is used on the record and not derived. And the read is after each hop, where floor 4 takes one
read a beat. Section 7 lists only the last of these as owed. Replacement for section 7's "Owed": "that the record's
read is this one: one read along colour after each hop, where floor 4 takes one a beat; that a read's leak
probability is a coherent mixing angle between a thing and its mirror (R-ONE), with `sin^2 μ = K` among the forms
that map; the partners on light's side beside `0.0103789`."

**S6. G-W4's bar `[3, 6]` is carried over from the massless beat.** HAND-1 amendment 5 already found the longitudinal
law near `q^4 ln (1 / q)` (ratios `2.796`, `3.074`), at the edge of the bar. With 28 cones gapped and 8 open the law
changes; the bar has to be derived for the four-band beat before the read, or the clause read as `|E2_long| /
(N_f q^2) <= 1e-3 |Z_B|` alone.

**S7. G-W6 is undefined on the four-band beat.** "The reversed beat" of a two-block carrier with interleaved
mixings needs its own definition: which block's frames are reversed, and where the mixings sit.

**S8. M-BOUND-HYPOTHESIS-UNMET is answered with the wrong theorem.** `WilsonRead.gap_iff` is a statement about the
static matrix `[[v·σ, m], [m, -v·σ]]`. The carrier is a product of fifteen hops and fifteen mixings; its effective
mass at a node is the sum of the mixings conjugated by the partial products, which can cancel (B2 is that
cancellation at 7 nodes). The run does not construct `gap_iff`'s hypothesis. The section-0 bullet and the witness
line should not cite `gap_iff` as what the carrier satisfies until a theorem on the product carrier is on the
record.

**S9. On (8), what the spine already proves.** The stake does not re-test a spine theorem; its fault runs the other
way. Section 5's forecast is drawn from `WilsonRead` and `ConeCount.origin_cancels`, which hold for a static Dirac
mass that gaps 35 cones, and the carrier built is not that object (B1 to B3). A stake reads the object the spine
names: here the four-band carrier has to be one for which a Lean theorem states the gap at all 35 nodes and the
origin's speed `1`, before light's loop is taken on it.

## What a restake needs, as tasks

1. A carrier with a mirror that is the thing's `-v·σ` partner at all 36 nodes with the same sign, and a per-hop (or
   per-frame, or per-beat) mixing whose effective mass at each of the 35 nodes is nonzero, with the axes alike: a
   Lean theorem on the product, or an exact check at the 36 nodes as a gate (gap at each node at least a stated
   fraction of a derived effective mass, and at the origin speed `1` on 26 directions within `1e-9`).
2. A mixing analytic in the hops (a polynomial in `T^{±1}`, as `turnOp_dress` covers), so the electron's cone keeps
   speed one and the second-order vertex has no delta functions; its first- and second-order vertices written out.
3. G-W2's plant replaced: "the mixing's second-order vertex left out; G-W2 must fail (constant term above
   `10 b q_min^2`)"; G-W2's fit basis named (`q^2 Z_B = m0 + c1 q^2 + c2 q^2 ln q + c3 q^4`, 6 points).
4. A gate on the logarithm's noise (S1), G-W1 as S2, the electron read again on the same carrier (S4), section 7 as
   S5, G-W4's bar derived (S6), G-W6 defined (S7).
5. The strength identification stated as owed in one place (S5), so ONE-SPEED reads as a hit on the carrier and
   the identification stays a run of its own.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BOUND-HYPOTHESIS-UNMET.

- M-PLANT-OBS, M-PLANT-SECTOR: P-W1 (S3) and P-W3 (B5) are shown not to turn their gates red; replacements given.
- M-BOUND-HYPOTHESIS-UNMET: S8.
