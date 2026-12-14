# HAND-4 stake, the one adversarial review before freeze

Reviewed: `conformance/unify/HAND4_STAKE.md` as committed at `00735bae` (127 lines, draft of 2026-12-12). Line
numbers below are that file's. Read with it: `LINK_READ.md`, `LinkRead.lean`, `PairLine.lean`, `Contact.lean`,
`Read.lean`, `HAND1_STAKE.md`, `HAND1_AMEND1.md`, `HAND3_STAKE.md`, `HAND3_AMEND1.md`, `HAND2_NOTE.md`,
`LORENTZ3C_ROUTE_R.md`, and in `lorentz3.rs` `pol_integrand_l`, `pol_integrand_read`, `pol_integrand_line`,
`line_kept_sum`, `turn_g`, `beat_matrix`, `band_l`.

**Numerical checks.** Only on the carrier's 3 by 3 beat `M(phi, h) = read_n(e^-h) Rz(phi)` (`beat_matrix`'s
definition), at `h = 0.001, 0.003, 0.03, 0.05` with `delta = 1.5 h`, scanned over the full range of the beat's turn
`G` in `[0, 24]` and on a 64^3 grid of the zone. No integral over the zone, no polarisation value, and nothing at
`h = 0.005, 0.01, 0.02` was computed. Scripts are throwaway, run through `grace-sched` at `--peak 1`, one thread:
`gap.py`, `ep.py`, `sep.py` in the reviewer's scratch directory. The carrier's spectrum scales with `h` at fixed
`delta / h`, so the numbers below are the same at every `h` tried to the figures shown.

---

## Blockers

### B1. The vacuum as defined does not exist over 99.9 % of the zone, and G4-4 is red at every strength (lines 53-55, 82-83)

**What is wrong.** `c(k)` is "the eigenvector of `M(k)` of largest modulus". The carrier's beat has one real
eigenvalue (continuous with `n`, eigenvalue `1` at the origin) and a complex-conjugate pair (the double `e^-h` at the
origin, split at once for `G > 0`). The two moduli cross:

| `G` | `|k|` near origin | `(1 - |mu|) / h`: real one | the pair (each) |
|---|---|---|---|
| 0 | 0 | 0 | 0.9985 |
| 0.30 | 0.27 | 0.1705 | 0.9135 |
| 0.62 | 0.39 | 0.6622 | 0.6679 |
| **0.63** | **0.397** | 0.6666 | **0.6657** (pair now leads) |
| 2 | 0.71 | 0.7438 | 0.6271 |
| 24 | - | 0.7491 | 0.6244 |

So for `G >= 0.63` (`delta G >= 0.945 h`) the largest modulus belongs to a conjugate pair whose two members have
**exactly equal modulus**. On the 64^3 grid that is 99.89 % of the modes; `|mu_c| - |mu_2| < h / 4` on 99.94 %. Hence:

- "the eigenvector of largest modulus" is ambiguous (two candidates, `c` and `c*`) on 99.9 % of the zone; any
  implementation picks by tie-break, which also defeats bit-for-bit referee/kernel agreement;
- the selection jumps from the real branch to a complex branch across the sphere `G = 0.63` (`|k| = 0.397` near the
  origin, and its images): `Lambda(k)` is discontinuous there;
- **G4-4 is red at every strength, at any `h`**: the minimum of `|mu_c| - |mu_2|` over the zone is `0`, against the
  bar `h / 4`. No staked read can be taken as the stake is written.

The pair that leads at large `G` loses `0.6244 h` a beat, twice that is `1.249 h`: NODES-READ-1's `1.25 h` at the
nodes. The stake's "carrier the read keeps longest" is, at every node, the complex pair, not anything continuous
with `n`.

**What the fix must achieve.** A vacuum branch that is single-valued and smooth over the whole zone and periodic,
fixed by a rule stated from the record, with a gate that measures what smoothness needs (separation of the chosen
eigenvalue from the others, not a modulus gap). One branch does satisfy this: the real eigenvalue followed from `n`
stays at least `0.49 h` from both others everywhere (minimum at `G = 0.47`; `0.4991 h` at `h = 0.003`, `0.4907 h` at
`h = 0.03`), but it is not the one "kept longest" beyond `G = 0.63`, so choosing it is a change of definition the
stake must state and ground. P4-4 must then be rebuilt (see B5).

### B2. In this form the read cannot touch the 35 cones' logarithm; forecast GONE contradicts the form, and line B is unreachable (lines 52-60, 100, 105-113)

**What is wrong.** `B(k) = U(k) (x) M(k)` has spectrum `{lambda_i(k) mu_b(k)}`. At a walk node `k0`, where
`lambda_l(k0) = lambda_u(k0)` (`HAND1_AMEND1.md`: the cones are the walk's band touchings), the vacuum sector keeps
the crossing exactly: `lambda_l(k0) mu_c(k0) = lambda_u(k0) mu_c(k0)`. Work the cone on paper:

- intermediate state `u (x) c` at `k0 + q`: denominator
  `Lambda(k) - lambda_u(k+q) mu_c(k+q) = mu_c(k) [lambda_l(k) - lambda_u(k+q)] + lambda_u(k+q) [mu_c(k) - mu_c(k+q)]`;
  the first bracket is the read-off cone's, the second is `O(q delta grad G)`, a relative `O(h)` change of the cone's
  speed, not a gap;
- the walk vertex `dU (x) M` between `l (x) c` at `k` and `u (x) c` at `k+q` is
  `<u|dU|l> <c~(k+q)| M(k) |c(k)> = <u|dU|l> (mu_c(k) + O(q))`; the `mu_c` factors cancel against
  `Lambda^-1` and the denominator's `mu_c`;
- channels `b != c` are gapped by `|mu_c| - |mu_b| ~ h` (or by the phase difference) and reach the vacuum through
  the walk vertex only at `O(q)` (biorthogonality, `<c~_b|M|c> = mu_c <c~_b|c> = 0` at `q = 0`) and through `U (x) dM`
  only with `<u(k+q)|U(k)|l(k)> = O(q)`. No `ln(1/q)` comes from them.

So the cone's `ln(1/q)` survives with coefficient `1 + O(h)` of HAND-1's: `L_on(h) = -1.845477 (1 + O(h))`, line A
RUNS at every strength by the form itself, and line B is NOT READ. HAND-3's cut came from the hole and the particle
**losing relative to each other** (`|z| < 1` through `c_hole(t) c_particle(t)`); here both carry the same
eigen-carrier and the ratio `mu_c(k+q) / mu_c(k)` has modulus `1 + O(q)`: nothing is lost per beat in the cone's
channel. `HAND2_NOTE.md` states the rule this violates: "A vertex that read the count would lose nothing to the read,
at any mode, and the 35 cones would keep their logarithm." An eigenvector of the carrier's own beat is, for this
purpose, a count: the beat keeps it up to a common factor. Forecast A (line 100, "the 35 cones' pairs lose every
beat") is HAND-3's mechanism, which form 2 does not contain. The section-2 statement "light couples to the carrier
because the vacuum carries it" (lines 59-60) is true and is exactly why the read drops out of the logarithm.

**What the fix must achieve.** Either the stake forecasts RUNS from this arithmetic (and drops line B, or restates
it for a running logarithm), or the form is changed so that light's vertex reads the carrier along `n`
(`HAND2_NOTE.md`, `line_kept_sum`) and the hole and particle can lose relative to each other, while keeping
`M_a = 0`. The stake must show on one slow cone, by hand, before freeze, which of these the integrand does.

### B3. The thing's state drops the count; the stake contradicts LINK_READ and the Lean it cites (lines 48-52)

**What is wrong.** `LINK_READ.md` form 2 is "one matrix `B(k)` on eight components": walk 2 times (count + carrier).
The stake writes six: walk 2 times carrier 3. `Read.State` is `R x Vec` and `PairLine.lineBeat` mixes the count with
the carrier's `z` part by `Delta` (half the difference of the turns), which is how HAND-2 makes the line differ from
two things at `q != 0`. `U (x) M` on six components has no count and no `Delta` mixing at all, so the line of
`PairLine` is not in the instrument. With the count put back as LINK_READ says, the count's eigenvalue is `1` at
every `k` (`Read.count_kept`, turn about `z` keeps it), so "largest modulus" selects the count everywhere (tied with
the carrier at the origin): the vacuum then carries no charge and the read drops out exactly.

**What the fix must achieve.** One statement of the state space, the same in the stake and in `LINK_READ.md`, with
the reason the count is in or out; if out, a derivation that light's loop in form 2 does not need the count-carrier
mixing that `PairLine` uses at `q != 0`.

### B4. G4-5 is either a tautology or false; the claim that form 2 reduces to the line at `q = 0` does not hold (lines 31, 84-85; LINK_READ "What it says")

**What is wrong.** For any diagonalisable `M`, `sum_b (n . r_b)(l_b . n) mu_b^t = n . M^t n` is the spectral
decomposition. If G4-5 computes that with `n` as start and end, it tests linear algebra, not the integrand. But form
2's vacuum starts and ends on `c(k)`, not `n`. At `q = 0` the walk vertex `dU (x) M` between `l (x) c` and any
`l' (x) b` carries `<c~_b|M|c> = mu_c delta_bc`: one term, `(mu_c(k +- q) / mu_c(k))^t z^t`, not
`sum_t c(t) z^t`. Equal at the origin only, where `c = n`. Further, the "10 cases of `hand3_checks.rs`" (check C3)
have **unequal** turns (`p1 = 0.3 + 0.2 i`, `p2 = 0.11 i`, `h = 0.05`) and test `pair_kept_sum` (the 9 by 9 two-thing
sum), so "at `q = 0` and equal turns ... at the 10 cases" names cases that do not exist.

**What the fix must achieve.** Either a derivation that form 2's integrand at `q = 0` equals the line's weight (I
find it does not), with the gate computing form 2's actual pair sum from `c(k)`, on cases that are named and have
equal turns; or the gate and the LINK_READ sentence are removed and P4-5 with them.

### B5. Three plants do not act on what their gate reads (lines 91-96)

- **P4-4** (second eigenvector as vacuum, G4-4 must fail): G4-4 as written (line 82) compares `|mu_c|` and `|mu_2|`,
  eigenvalues of `M`; it does not depend on which eigenvector the instrument uses. The plant leaves G4-4's number
  unchanged. "The second eigenvector" is also undefined: at the origin `mu_2 = mu_3 = e^-h` (degenerate), elsewhere a
  conjugate pair of equal modulus (B1).
- **P4-5** (line's weight squared, G4-5 must fail): form 2's integrand has no line weight to square (B4); the plant
  is outside the instrument (M-PLANT-SECTOR).
- **P4-1** (`dM` x 0.99; G4-1 green, G4-2 red): G4-1 is green because `dM` is proportional to `delta` and G4-1 sets
  `delta = 0`, so that half is trivially met. G4-2's red under the plant depends on G4-2 being green without it,
  which B1 and B6 make false as written; and the plant scales only the first-order vertex, not the read's second
  order, so what it convicts is the mismatch between the two orders, not "the read's vertex" (state which).
- P4-3 (carrier `n` everywhere) acts in G4-2's sector; acceptable once G4-2 can be green.

**What the fix must achieve.** Each plant changes the number its gate reads, by an amount stated against the bar,
computed off the staked point.

### B6. `M_a = 0` is not "by the theorem"; with the stake's vacuum it is false, and the second-order vertex is incomplete (lines 26-28, 34-35, 56-60, 80)

**What is wrong.**
1. `LinkRead.spectrum_kept` is a statement about a **longitudinal** link `g x / g y` on a finite set of sites. A
   **uniform** `A` on the periodic zone is not of that form (it is a twist of the boundary condition). LINK_READ's
   step for `M_a` is a different argument: a uniform link is `k -> k + A` on every factor and the zone's integral of
   a smooth periodic eigenvalue does not move. That needs the selected branch `i ln Lambda(k)` to be single-valued,
   smooth and periodic; no Lean theorem states it.
2. With "largest modulus" the branch jumps at `G = 0.63` (B1). The pointwise second-order shift integrates the
   second derivative inside each region; across the jump the fluxes `partial_a ln mu` of the real and the complex
   branch do not match, so `M_a` picks up a surface term and is not zero. G4-2 will be red for a reason that is the
   definition's, not the instrument's.
3. Second order of `Rz(delta G(k + A))` in `A` is `Jz delta (1/2) partial^2 G + (1/2) Jz^2 delta^2 (partial G)^2`.
   Line 59 names only `turn_contact` (the first piece). The `Jz^2` piece, and the cross term `2 dU (x) dM` in the
   second order of `B`, are not stated. Without them `M_a != 0` whatever the vacuum. At finite `q` the second-order
   read vertex's form factor ("with the same rule") is not written.
4. G4-2's bar `3e-4 q_5^2` is HAND-3's tolerance class carried over; it is a tolerance, not a derived bar for a
   quantity the stake says is exactly zero. At `h = 0.005` it is `1.8e-12` absolute on a zone integral with 36 cone
   singularities.

On "testing what the spine proves": the spine does not prove `M_a = 0` for this integrand (point 1), so G4-2 is a
legitimate instrument gate, not a re-test of a theorem; but section 0 and lines 34-35 overstate the theorem.

**What the fix must achieve.** The full second-order vertex written out (all terms of the second derivative of
`B(k + A)` and their finite-`q` form), the vacuum branch made smooth and periodic (B1), and the `M_a = 0` statement
grounded in the periodicity argument with that branch named, or a Lean lemma for it.

### B7. The integrand is not written down (lines 61-64)

**What is wrong.** "The second-order shift of `i ln Lambda` ... from the non-normal perturbation series ... the pair
terms over the five other eigenvectors at `k +- q`, and the within-vacuum and contact terms, on the same footing" is
not a formula. For a diagonalisable non-normal `B` with simple vacuum eigenvalue, the Rayleigh-Schrodinger second
order `<L|V2|R> + sum_b <L|V1|R_b><L_b|V1|R> / (Lambda - Lambda_b)` is definite. But HAND-1's integrand is a Floquet
quasi-energy shift with a within-band term `-i tr(P_l V P_l V) / (lambda_l(k) lambda_l(k+q))` whose form rests on
unitarity; its non-unitary generalisation (moduli of `Lambda(k)` and `Lambda(k+q)` differ) is not given. Also
unaddressed: degeneracies of `B` with the vacuum, `lambda_l(k) mu_c(k) = lambda_u(k') mu_b(k')`. With a complex
`c` (as the stake's rule gives on 99.9 % of the zone), `lambda_l mu_c = lambda_u mu_c*` holds on a 2-dimensional
surface (walk gap equal to `2 arg mu_c`, which ranges to about `72 h`), a resonance surface of the pair term inside
the zone. No referee function exists (line 4); HAND-3 froze with its referee named.

**What the fix must achieve.** The formula, term by term, as a referee function's specification, with the
resonance set of the chosen branch stated and shown to be empty or integrable, before freeze.

---

## Further faults

**F1. Line B's fit and `h*` are chosen, not derived (lines 69-70, 108-113).** `C + S ln(1/h)` presupposes the
read cuts the cone's logarithm at the scale `h`; in this form it does not (B2). HAND-3 derived its slope from that
cut and carried a first-order term `a_1 h`; HAND-4 drops `a_1` without a word. Three points and two parameters leave
one degree of freedom across a factor of 4 in `h`, and `h*` exponentiates `(C - X_F)/S`, so its error is
`|ln h*| / S` times the error of `S`: large for small `S`.

**F2. Line B's branches are not exclusive or exhaustive.** `S <= 0` fires AWAY and also INSIDE/OUTSIDE (or LOOSE),
since `h*` is defined for `S < 0`. `S = 0` leaves `h*` undefined in INSIDE/OUTSIDE/LOOSE. Pair fits whose `S` differ
in sign are not covered. AWAY's gloss "light is not slowed toward the electron at any strength" does not follow
from `S <= 0`: with `S < 0` a crossing still exists.

**F3. `N_h` is undefined (line 108).** "The spread of `h*` over the fit on all three strengths and on each pair":
max minus min of four values, or the largest deviation from the three-point value? The tolerance-class noise
(`N_D`) is not propagated into it, unlike HAND-3's `N_R`. The bar `0.1 h*` has no derivation (M-BAR-FROM-THE-READ
claims every bar is derived; lines 11-12).

**F4. The `q` points are tied to the mechanism form 2 lacks (lines 67-68).** HAND-3 chose `q = h x {...}` so that
`3 q <= 0.75 h` sits under the pair's relative rate `1.25 h`. In form 2 the cone's channel has no relative rate (B2);
the grid's rationale is gone.

**F5. Line C's `N_D` is not defined in this stake (line 115);** by reference to HAND-3 it is the noise of `D0`,
which has a different meaning for `Pi_L`.

**F6. G4-3 sums over `s` without restricting to the sub-steps on axis `a` (line 58, 81).** As written `r_a` includes
other axes' sub-steps; the Ward identity holds only for the restricted sum. Also unstated: where `Jz` sits in
`dM` (`read_n Jz Rz` vs `Jz M`); they differ.

**F7. Cost (section 3, not addressed).** Integrals as staked, with HAND-3 amendment 1's split: per strength 9
field-axis cases x (10 cone integrals + 3 exterior) = 117, plus `M_a` on 3 axes taken whole at `3e-4 q_5^2`
absolute: 120 per strength, **360 in all**, before G4-6's resolution repeats. HAND-3 recorded one integral off its
point not finishing in two hours on one thread. Per integrand point HAND-4 needs left and right eigenvectors of a
2 by 2 and a 3 by 3 non-normal matrix at `k`, `k + q`, `k - q` (the tensor product factorises) and a sum over 5
intermediate states, comparable to HAND-3's 9 by 9 solve. The adaptive cubature (`cubature3`, depth 22) will also
meet the jump of the integrand across the `G = 0.63` surface (B1) and the resonance surface (B7), where its box count
does not converge at the staked tolerances. The stake names no benchmark and no projected count of points.

**F8. Section 7 overreaches (lines 119-122).** It states for INSIDE **and** OUTSIDE that "one read strength, `h*`,
gives the electron and light one one-loop deficit". OUTSIDE is a crossing of a two-parameter fit outside the read
range, which the stake's own M-EXTRAPOLATED-HOLE (lines 17-18) says is kept apart from INSIDE. `X_F` is read with
light held to its first band (`HAND1_AMEND1.md`, "the footing the two sides do not share"); equality of a fitted
`delta_gamma` with it is a crossing at `delta / h = 1.5`, a ratio from the record (`NODES_READ1_STAKE.md`), so `h*`
exists only along that ray, which section 7 does not say. "The same contact sizes the cell (campaign 38) and dark
matter's next order (campaign 139)" is not on the record as a derivation; as written it pre-commits a comparison
without a stake.

---

## Minor

- M1. Line 49: "the count ... carries no charge (`Read.count_kept`)": `count_kept` says the read leaves the count
  alone; it says nothing about charge. The charge reading is `HAND2_NOTE.md`'s.
- M2. Line 51: "the read about the record's axis `n` ... keep `e`": the read is a contraction keeping `n`, not a
  rotation; `R_n(e)` reads as a rotation. Use `read_n(e)` as `Read.read`.
- M3. Line 55: "At the origin `c = n` with eigenvalue `1` (`Contact.kept_iff`)": true, and the other two eigenvalues
  are degenerate there (`e, e`); the non-normal series with degenerate intermediate states needs a word.
- M4. Lines 78-79: G4-1 compares to "HAND-1's referee integrand" at `delta = 0` but does not say at which `h`
  (HAND-3's G-R1 named `h = 0` and `h = 0.02`); at `delta = 0`, `h > 0` the intermediate states with `mu = e` have zero
  weight only if `c = n` exactly, worth a line.
- M5. Line 66: "no `M_a` taken off (gate G4-2 reads it)": then any `M_a` within G4-2's bar enters `Z_B` at `q_5` as up
  to `3e-4 / N_f`; state it as part of the tolerance budget.
- M6. Line 3 names campaign 133 (step 10's local process); nothing in the stake reads it.
- M7. Line 22 witnesses `Forced.origin_no_turn` and `Contact.kept_iff`; the stake never uses either beyond the
  origin's `c = n`.

---

Disk free at the time of the checks: 30 GB (at the floor). Checks were a few seconds of one thread; no GPU.
