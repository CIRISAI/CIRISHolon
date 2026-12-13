# HAND-5 restake: the one adversarial review before the freeze

2026-12-13. Reviewed: `conformance/unify/HAND5_STAKE.md` at commit `01e1018f`, sha256
`6fb3468e4a23db0f2ce42b424d4f9ac4858f78cbc81fd2477935e26f52b7a7d7`, copied byte for byte to
`hand5_prefreeze/RESTAKE_as_reviewed.md`. Read with `REVIEW.md`, `RESPONSE.md`, `HAND1_STAKE.md`,
`HAND1_STAGE1_RESULTS.md`, `LORENTZ3C_ROUTE_R.md`, `LORENTZ3C_STAKE.md` (readout), `LORENTZ3D_STAKE.md` (the origin's
constant), `MirrorCarrier.lean`, `ReadLeak.lean`, `ReadLaw.lean`, `LinkRead.lean`, `WilsonRead.lean`, `lorentz3.rs`
(`beat_list`, `beat_rev_list`, `walk_matrix`, `band_l`, `pol_integrand_l`) and `geometry/NODES.md`.

**Verdict: FIX-THEN-FREEZE.** The carrier is right: at every strength checked off the staked point it gaps all 35
slow cones with exactly `node_carrier`'s form, keeps the origin at one cell a frame on 26 directions, keeps the axes
alike, and its vacuum is gapped and continuous over the zone. The first review's blockers B1 and B2 are answered in
fact, not only in words. Six blockers stay, all in the definitions, gates and plants built around the carrier: G-W1's
reference map and the vacuum's band convention (B1), a G-W8 that P-W1 cannot turn red (B2), the scalar's charge on
the mirror (B3), a logarithm window that the corners' wrapped mass sits inside (B4), the electron's read undefined on
a 4 by 4 line (B5), and the two blocks' normalisation in light's read (B6). Each has replacement text below; none
needs the carrier changed.

## What was computed, and where

Off the staked point only: `λ = 0, 0.3, 0.5, 0.75` on the beat matrices, no integral of any kind, no value of `E2`,
`delta_gamma`, `delta_f` or `L`. Scratch, numpy, nothing in the repository: `/tmp/claude-1000/s/251638134553/scratchpad/r2/`
(`w.py` the carrier, `c1.py` to `c5.py` the checks). Construction exactly as section 2: hops
`X_s(k) = exp(-i α_s k_{a_s} σ_{a_s})` of `beat_list()` in `walk_matrix` order, `G(k) = Σ_s (1 - cos (2 α_s k_{a_s}))`,
`m = λ G / 3`, `E = cos (m/2) - i sin (m/2) τ_x`, `W = E diag(U, U†) E`. The 36 nodes from the closed forms of
`NODES.md` (36 of 36, `|U - s 1| < 1e-12`). The Lean file was not re-checked: in this worktree `lake env lean
CIRISHolon/MirrorCarrier.lean` stops at `unknown module prefix 'Mathlib'` (the worktree's Mathlib has no build);
the seven statements were read and are what the stake cites.

| check | `λ = 0.3` | `λ = 0.5` | `λ = 0.75` |
|---|---|---|---|
| `W` at the 36 nodes against `s · mix (m)` | `1.4e-15` | `1.4e-15` | `1.4e-15` |
| smallest node gap `2 dist (m, π Z)` | `0.700` | `0.283` | `0.566` |
| origin speed per frame, 26 directions (Richardson, `1e-4`, `2e-4`) | `0.9999999998` to `1.0000000009` | `0.9999999995` to `1.0000000006` | |
| spectrum under the cyclic shift of the axes, 200 modes | `8.9e-16` | `8.9e-16` | |
| `‖τ_z W τ_z - τ_x W† τ_x‖`, 1,000 modes | `2.2e-16` | `2.2e-16` | |
| zone grid `48^3` (cell centres): smallest distance of a phase from `π` | `0.370` | `0.110` | `0.301` |
| the same from `0`, `|k| > 0.3` | `0.747` | `0.109` | `0.625` |
| sign changes of `det (W + 1)`, `det (W - 1)` (real by the pairing) | `0, 0` | `0, 0` | `0, 0` |
| grid points with other than two phases in `(-π, 0)` | `0` | `0` | `0` |

At `λ = 0` the same grid gives `0.064` and `0.108` (the cones at `π` and `0`), no sign change, two filled
everywhere. So on question (1) the carrier does what section 2 says, and on (3) the vacuum is well defined and
continuous in `k` at each strength checked (at `λ = 0.5` the corners' gap is `0.283`, nearest to its closing at
`λ = π / 6`).

## Blockers

### B1. G-W1 compares the mirror with the wrong map, and the vacuum's "phase" is the opposite of HAND-1's

(a) The restake's mirror is `U(k)†`. By `NODES.md` item 5, `U_rev(k) = U(-k)^{-1}`, so `U(k)† = U_rev(-k)`, the
**reversed** beat at `-k` (checked: `2.9e-16` at `k = (0.4, -1.3, 2.2)`), not `U(-k)` (`0.82` apart there; the
quasi-energies are `ω(U(k)†) = 1.95667`, `ω(U(-k)) = 1.13837`). G-W1's clause "the mirror block's equals
`pol_integrand_l` at `(-k, -q)`" carries over the first review's S2, which was written for the first draft's mirror
`U(-k)`. With the restaked mirror the clause is red by construction at generic `(k, q)`, so no staked read could be
taken, and P-W4 then convicts nothing that G-W1 is not already convicting.

(b) HAND-1's filled band (`band_l`, `pol_integrand_l`) is `pl`, whose eigenvalue is `ll = e^{+iω}`, `ω ∈ (0, π)`:
the phase of the **eigenvalue** is in `(0, π)`, its quasi-energy `-ω` in `(-π, 0)`. Section 2 fills "the two
eigenvectors of `W(k)` with phase in `(-π, 0)`". Read as the eigenvalue's phase, that is HAND-1's empty band, and
G-W1 compares the wrong band in both blocks.

Replacement, section 2, Vacuum: "**Vacuum.** The two eigenvectors of `W(k)` whose eigenvalues `e^{iφ}` have
`φ ∈ (0, π)` filled (quasi-energy `-φ ∈ (-π, 0)`): at `λ = 0` this is HAND-1's filled band `pl` (eigenvalue
`e^{+iω}`) in each block." Replacement, G-W1's first clause: "At `λ = 0`: the thing block's integrand at `(k, q)`
equals `pol_integrand_l(beat_list(), field, q, k)`, and the mirror block's equals
`pol_integrand_l(beat_rev_list(), field, -q, -k)` (the mirror is `U(k)† = U_rev(-k)`, `NODES.md` item 5; the
link's first-order vertex changes sign under the map and enters in pairs), each within `1e-12 (1 + |value|)` at 20
fixed `(k, q)` (numpy `default_rng(1)`, `k` uniform in the zone, `q = 0.05 e_j`, `j` cycling)." P-W4 stays as written
(the mirror's integrand taken as `pol_integrand_l(beat_list(), field, q, k)`) and now convicts a real wrong map.

### B2. P-W1 cannot turn G-W8 red: the pairing of phases holds for every pair of SU(2) blocks

G-W8 checks that the phases of `W(k)` come in pairs `±φ`. That holds for any `W = E diag(U, V) E` with `U, V` in
SU(2) and `V = U` included: `tr W = cos m (tr U + tr V)` is real, and with the copied mirror
`W = U ⊗ mix (m)` has phases `±ω ± m`, a set closed under negation. Computed, 1,000 modes: the spectrum's pairing
residual is `1.3e-15` (`λ = 0.3`) and `2.2e-15` (`λ = 0.5`) with the mirror copied, and `1.6e-15` with the first
draft's `U(-k)`. P-W1 as written stays green: M-PLANT-OBS. The drafter's check (`RESPONSE.md`, last table row) was
of the discarded bound, not of the pairing.

The identity that does single out `V = U†` is the matrix one the stake already writes,
`τ_z W τ_z = τ_x W† τ_x` (from `τ_x D† τ_x = D` exactly when `V = U†`): residual `2.2e-16` with the staked mirror,
`1.99` with the mirror copied, `1.93` with `U(-k)`.

Replacement, G-W8: "**G-W8, the partner.** At 1,000 fixed `k` (numpy `default_rng(2)`, uniform in the zone) and at
each `λ`, `‖τ_z W τ_z - τ_x W† τ_x‖_max <= 1e-12`; it holds exactly when the mirror is `U†`, and it gives the
pairing of phases `±φ`." P-W1: "G-W8 must fail (the residual above `1e-3`; `1.99` seen off the staked point)."

### B3. The scalar's charge on the mirror is not defined, and the adjoint gives it the opposite charge

Section 2 makes the mirror "the same hops in the reverse order, each inverted, with the same link phases (the same
charge; `dress_conjTranspose`)". For a link that is right: the adjoint of a dressed hop is the hop back along the same
link with the conjugate phase, the same charge. For HAND-1's static scalar it is wrong: the scalar is a per-frame
phase `e^{-i φ}` on the site, and `(e^{-i φ} U)† = U† e^{+i φ}`, the opposite charge. A mixing `τ_x` between blocks
of opposite scalar charge is not gauge invariant: a uniform `φ` no longer just shifts every phase. Computed at
`λ = 0.5`, uniform `φ` (`q = 0`), 400 modes, the zone mean of the second derivative of the filled phases in `φ`:
`1.9e-11` with the same charge, `0.394` with the adjoint's charge. That is `E2[φ, q -> 0] ≠ 0`, so
`Z_E = -E2 / (N_f q^2)` goes as `1 / q^2` and light's read is meaningless. The text "and its static scalar enter
every hop, in both blocks and in `m`" does not fix the sign, and "in `m`" has no meaning (a static scalar is a phase
on the site in time; it does not dress a hop turn `1 - (T^w + T^-w)/2`).

Replacement, section 2, The fields: "**The fields.** HAND-1's static link `A_a` of momentum `q e_j` enters every hop
of both blocks and every hop turn of `m` as LinkRead's dressing (`turnOp_dress`; the mirror's hops are the adjoints of
the dressed hops, `dress_conjTranspose`, the same charge). HAND-1's static scalar enters each block as HAND-1's
per-frame phase `e^{-i φ}` with the **same** sign: the thing's frames in `U`'s order, the mirror's frames in `U†`'s
order (`F_3† F_2† F_1†` in time), each frame followed by `e^{-i φ}`; the mirror's scalar coupling is not the adjoint
of the thing's. `m` and `E` carry no scalar vertex." Add a gate: "**G-W9, the scalar's charge.** At each `λ`, at
`q = 0` (uniform `φ`), the zone integral of the second-order shift of the filled phases is below `1e-12`." Add a
plant: "**P-W8:** the mirror's scalar taken as the adjoint (`U† e^{+i φ}`). G-W9 must fail (above `1e-3`;
`0.394` in units of the zone mean seen at `λ = 0.5`)."

### B4. At `λ = 1` the corners' mass has wrapped to `0.283`, and its scale sits inside the fitted window of `q`

`m = λ G / 3` passes a multiple of `π` on three node orbits between the ladder's `λ = 1/4` and the staked `λ = 1`
(arithmetic on section 2's `G`): `(π, π, π)` (`m = 8 λ`) at `λ = π/8 = 0.393` and `π/4 = 0.785`; the 8 corners
`(±π/2)^3` (`m = 6 λ`) at `λ = π/6 = 0.524`; `(π, π, 0)` (`m = 16 λ / 3`) at `λ = 3π/16 = 0.589`. At each
crossing that orbit's gap closes (`node_carrier`: `2 dist (m, π Z) = 0`). At `λ = 1` the phase mass the Floquet beat
sees at the corners is `2π - 6 = 0.283`, at `(π, π, 0)` `2π - 16/3 = 0.950`, at `(π, π, π)` `8 - 2π = 1.717`, not
`6`, `5.33`, `8`. The corner cones move at `1/3` a frame on every axis at `λ = 0` (computed), one cell a beat, so
their scale is `q* = 0.283 / 1 = 0.283` cells^-1, inside HAND-1's window `q = 0.0125 ... 0.4`. Section 5 forecasts
`|L| <= b / ln 80` from "the logarithm cut at the cell's scale", but with `q*` inside the window each corner's term
in `Delta` crosses over from `ln (1/q)` to `q^2` within the six points, with expansion parameter `(q / 2 q*)^2 = 0.50`
at `q = 0.4`; the four-term basis `D0 + D2 q^2 + D2l q^2 ln q + L ln (1/q)` does not hold that crossover. The read at
`λ = 1` is then decided by where the wrapped corner mass sits against the window (G-W5's `N_L <= 1.5e-6` red, NOT
READ; or a fitted `L` from the crossover, RUNS), not by the question of section 1. The first review's S1 is answered
with a bar (`N_L <= b / (3 ln 80)`), not with a window in which that bar can be met. This is a statement about the
fit, derived from section 2's own `G` and the stake's quoted node gap, not a forecast of a read.

Replacement: section 2 gains "**The wrapped masses.** At `λ = 1` the node orbits with `m > π` are seen by the beat at
`dist (m, 2π Z)`: the corners `0.283`, `(π, π, 0)` `0.950`, `(π, π, π)` `1.717`; the ladder from `λ = 1/4` to `1`
passes the closings at `λ = π/8, π/6, 3π/16, π/4`. The smallest node scale at `λ = 1` is `q* = min_n M_n / v_n`,
`M_n` the node's half-gap and `v_n` its slowest cone speed per beat; at the corners `q* = 0.283`." Light's read at
`λ = 1` uses the window `q = 0.035, 0.025, 0.0175, 0.0125, 0.00875, 0.00625` (all below `q* / 8`), the basis
`D0 + D2 q^2 + D4 q^4 + L ln (1/q)` on all 6 and on the smallest 5, outcome 2's edge `b / ln (1 / 0.00625)`, and
G-W5's `N_L <= b / (3 ln (1 / 0.00625))`. Add to G-W0: "and at each `λ`, `q*` computed from the 35 nodes' half-gaps
and cone speeds is at least `8 q_max` of light's window; else NOT READ." The ladder's reads stay reported only, with
the closings named beside the interpolated crossing `λ` (an interpolation in `ln λ` across a closing is not
reported).

### B5. The electron's deficit is not defined on a 4 by 4 line

Section 2 defines `delta_f(λ)` as Route R's read "with the electron's line on `W` (its filled half as above) in place
of the two-band beat". Route R's read (`LORENTZ3C_STAKE.md`, "Electron, vertices, loop, readout") takes
`A = (1/2) tr [Σ(Z, 0) - Σ(1, 0)]` and `B_j = i (c_j(p) - c_j(-p)) (0.5 / v_j)` with `v_j` from
`vs_of(walk_matrix(list, p))`, the decomposition `s - i v·σ` of a 2 by 2 matrix. On `W` there is no `s - i v·σ`, no
`c_j` (the `σ_j` components of a 2 by 2 self-energy) and no single external state named; the electron's line
`(Z - W)^{-1}` carries mirror intermediate states through `E`'s vertices. Route R's region `F` and its constant
`1/(24 π^2)` were derived for the two-band origin; at the origin `m = O(|p|^2)` (`G ≈ 4 |k|^2`), so at the readout
`p = ±0.8 μ e_j`, `μ -> 0`, the mass is `O(μ^2)` and the origin's local form keeps its constant to `O(μ)`. That
argument is the one the stake needs to write, and the external projection it rests on has to be named. Separately,
G-W1's anchor "`delta_f(0) = X_F` within its record's error" names no number: Route R's own error is
`e_R = 4.4e-5` (RG2), larger than `b = 2e-5`, so as written the anchor cannot certify at the bar.

Replacement, section 2, The electron's read: "**The electron's read.** `delta_f(λ)`: Route R's one-loop deficit
(`LORENTZ3C_STAKE.md` and amendment 3), light in its first band, readout `(κ, ξ, p) = (3, 1.8, 0.8) μ`, with the
electron's line the 4 by 4 propagator `(Z - W)^{-1}` and the vertices of `W` (those of `U`, `U†`, `m` and `E`). The
external state at `p = ±0.8 μ e_j` is the eigenprojector `P_ext(p)` of `W(p)` continuous in `λ` with the thing block's
`pu(p)` at `λ = 0`; `A = (1/2) tr [P_ext Σ(Z, 0)] - (1/2) tr [P_ext Σ(1, 0)]`, `c_j(p)` the coefficient of
`P_ext σ_j P_ext` in `P_ext Σ P_ext`, and `v_j` the group velocity of that band. At the origin `m = O(|p|^2)`, so the
origin's constant `1/(24 π^2)` holds as `μ -> 0`." G-W1's electron clause: "and `|delta_f(0) - 0.0205139| <= b / 3`
(the six-resolution value on the GPU kernel)." Add a plant: "**P-W9:** `P_ext` taken as the mirror's band. G-W1's
electron clause must fail."

### B6. The two blocks' normalisation in light's read is not stated, and it decides the cell

`E2` on `W` sums the thing and the mirror: both carry the charge. At `λ = 0` the mirror's zone integral is the
reversed beat's (B1: `U_rev(-k)`, and the zone is symmetric), which G-H6 holds equal to the forward beat's within
`2e-6`, so every one of `Z_E`, `Z_B`, `Delta`, `D0`, `L` on `W` is twice HAND-1's. Section 5 says `|L|` "returns
toward the massless `1.926`" as `λ -> 0`, which is HAND-1's one-block value; on `W` with `N_f = 3` alone it returns
toward `3.853`. `N_f = frame_count = 3` (HAND-1 section 2) counts frames, not blocks. ONE-SPEED compares `delta_gamma`
with `delta_f`; a factor `2` on `delta_gamma` is of order `0.02`, a thousand times `b`, so the unstated normalisation
decides the cell.

Replacement, section 2, Light's read, after "`N_f = 3`": "`Z_E`, `Z_B` on `W` are divided by `2 N_f`: the four-band
light read is per block, so that at `λ = 0` it equals HAND-1's (G-W1 checks each block's integrand; the totals then
agree with HAND-1's stage 1, `L = -1.92640`, within `N_L`)." If the drafter takes the other reading (light's deficit
from the whole thing-and-mirror pair against one electron), the stake states it in the same place with its reason,
and section 5's `1.926` becomes `3.853`. One of the two is written before the freeze.

## Further faults

**S1. The second-order vertex of `E` names the wrong points.** Section 2: "the first and second divided differences
of `exp (-i m τ_x / 2)` in `m` between `k`, `k + q` and `k - q`". With the link on, `m` is an operator
`m̂ = m_0 + A m_1 + A^2 m_2` (`m_1` carries `±q`, `m_2` carries `0`, `±2q`); the diagonal second-order term of
`f(m̂)`, `f(x) = exp (-i x τ_x / 2)`, at `k` is
`Σ_± f[m(k), m(k ± q), m(k)] m_1(k, k ± q) m_1(k ± q, k) + f[m(k), m(k)] m_2(k, k)` (Duhamel), with the second divided
difference at the repeated point `k`, not at `k - q, k, k + q` (that one is the `2q` transfer, which does not enter
`E2`'s diagonal). Replacement: "The first-order vertex of `E` from `k` to `k + q` is `f[m(k), m(k + q)] m_1(k + q, k)`;
its second-order (contact) vertex at `k` is `Σ_± f[m(k), m(k ± q), m(k)] m_1(k, k ± q) m_1(k ± q, k) + f'(m(k))
m_2(k, k)`, with `m_1`, `m_2` the first and second vertices of the hop turns (`LinkRead.turn_vertex`,
`turn_contact`); a divided difference at coincident arguments is the derivative." P-W3 then names which term is left
out: the first sum.

**S2. G-W6 is an exact identity of the four-band carrier and cannot fail.** The reversed carrier is
`E diag(U_rev(k), U_rev(k)†) E = E diag(U(-k)†, U(-k)) E = τ_x W(-k) τ_x` (`τ_x E τ_x = E`, `G(-k) = G(k)`); computed:
`6.7e-16` at 500 modes, `λ = 0.5`. With both blocks of one charge and a zone symmetric under `k -> -k`, `delta_gamma`
on the reversed carrier equals the forward one's identically; G-W6 tests the code, not the carrier, and it has no
plant (M-CONTROL-CANNOT-FAIL). Replacement: keep it as an instrument check, named so ("G-W6, the reversed carrier, an
identity: `τ_x W(-k) τ_x`; the instrument's `delta_gamma` on it agrees with the forward beat's within `1e-10`"), and
give it a plant ("**P-W10:** the reversed carrier built with `beat_rev_list()`'s matrix in both blocks. G-W6 must
fail.").

**S3. Section 5 and outcome 2 use two different bars on one line.** Section 5 stakes `|L| <= b / ln 80`; outcome 2
fires at `|L| / 2 > b / ln 80`. HAND-1's outcome 2 is on `|L| / 2` (the `/ 2` of `delta = D0 / 2`). Replacement for
section 5: "`|L| / 2 <= b / ln (1 / q_min)` at `λ = 1`", with B4's `q_min`.

**S4. P-W5's failing number has the wrong sign.** With `m(0) = λ / 3 ≠ 0`, the smallest phase at `|k| = 1e-4` is
the mass, and G-W0's Richardson speed is `m(0) / |k|`-like, far **above** one: computed `833.3` (`λ = 0.5`) and
`500.0` (`λ = 0.3`) per frame along `e_0`. Replacement: "G-W0 must fail (the origin's speed off `1` by more than
`1e-3`)."

**S5. G-W3 does not say how `m`'s turns enter the Ward sum.** A hop turn of `m` has reach `w = 2 α_s` (two cells
for a double hop), and its Ward factor is that reach's,
`m_s(k + q) - m_s(k) = (2 / w) sin (w q_a / 2) · m_{1,s}` with `m_{1,s}` at `k + q/2`, not the hop's
`(2 / α_s) sin (α_s q_a / 2)`. Replacement for G-W3: "`ward_residual` of the four-band vertices, each hop with its
`qhat_s`, each turn of `m` with `(2 / (2 α_s)) sin (α_s q_a)`, `E`'s vertices through S1's divided differences, below
`1e-12` at 20 fixed `(k, q)` (`default_rng(3)`) on `beat_list()` and `beat_rev_list()`, at `λ = 1`." P-W2 at `λ = 1`
(at `λ = 1/64` and `q = 0.05` the residual it leaves is of order `1e-3`, on the edge of its `1e-3`).

**S6. Seeds and generators.** "Seed 1", "seed 2" name no generator. Replacement: numpy `default_rng(1)`,
`default_rng(2)`, `k` uniform on `[-π, π)^3`, as written into B1 and B2.

**S7. `m = 6` at the corners is not the mass the beat carries, and a leak above one is not a probability.**
`ReadLeak.beat_leak` sums fifteen per-hop leaks, each at most `2/3`; at `λ = 1` the sum `G / 3` reaches `8` at
`(π, π, π)`. As a once-a-beat probability that is meaningless; as a phase mass it wraps (B4). Section 7's owed R-ONE
item should carry it: "with `m = G / 3` among the forms that map a leak to a mass (`sin^2 μ = K`, `μ = K`,
`Γ = -ln (1 - K)`); at `λ = 1`, `G / 3 > π` on 12 of the 35 nodes and the beat carries `dist (m, 2π Z)`."

**S8. The witness line skips the spine's step.** CLAUDE.md, "How a campaign runs", item 0: the `witness:` line names
the step. Replacement: "witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`,
`CIRISHolon.MirrorCarrier.node_carrier`, `CIRISHolon.ReadLeak.beat_leak`, `CIRISHolon.LinkRead.turnOp_dress`."

## On the eight questions

1. W gaps all 35 nodes and keeps the origin at speed `1` with the axes alike: yes, at `λ = 0.3, 0.5, 0.75` (table).
2. `τ_z W τ_z = τ_x W† τ_x`: true (`2.2e-16`). G-W8 as written does not convict P-W1 (B2); the matrix identity does.
3. The vacuum is well defined and continuous at each `λ` checked; its stated band is the opposite of HAND-1's unless
   "phase" means quasi-energy (B1 b); between `1/4` and `1` it passes four closings (B4).
4. `m` dressed through `turnOp_dress` is gauge consistent for the link; the scalar's charge on the mirror is not (B3).
   The second-order vertex points are wrong (S1). With the vertices as S1 and Ward as S5, G-W2 can stay green, and
   P-W3 (S1's first sum left out) breaks the diamagnetic balance and turns it red.
5. Route R's readout scales with `μ -> 0` and `m = O(μ^2)` at the origin, so the readout keeps its meaning; the read
   itself is undefined on 4 by 4 (B5), and the anchor needs the GPU value and `b / 3`.
6. Bars: `b q_min^2 = 3.1e-9`, `b / (3 ln 80) = 1.5e-6`, `b / ln 80 = 4.56e-6` are right arithmetic; the window that
   `N_L` is read on is not (B4); section 5 against outcome 2 (S3); the cells are exclusive and exhaustive, one outcome
   per read.
7. Plants: P-W1 cannot fail its gate (B2); P-W5's number has the wrong sign (S4); P-W2 on the edge at small `λ` (S5);
   G-W6 has none (S2); P-W3, P-W4 (after B1), P-W6, P-W7 turn their gates red.
8. The stake reads the object `MirrorCarrier` names and does not re-test it beyond G-W0's construction of its
   hypothesis, which is right. It skips the spine's step on the witness line (S8).

misfits: M-PLANT-OBS, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET.

- M-PLANT-OBS: P-W1 against G-W8 (B2), P-W5's number (S4).
- M-CONTROL-CANNOT-FAIL: G-W6 (S2).
- M-BOUND-HYPOTHESIS-UNMET: G-W1's map assumes the first draft's mirror (B1); the readout's constant assumes the
  two-band origin until B5's sentence is written.
