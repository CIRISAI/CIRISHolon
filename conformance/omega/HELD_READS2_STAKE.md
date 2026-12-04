# HELD-READS-2 stake: a held state on the spinor, and the momentum the read exchanges with it

FROZEN 2026-12-03, committed alone with HELD-READS-1 (`HELD_READS1_STAKE.md`), before any code for it exists and before any number below is computed at the staked point. It uses HELD-READS-1's places and its free-mode result. Six adversarial review rounds are banked in `held_reads_prefreeze/`; the sixth is clean, and its two wording notes are applied here.

**Scope.** This is a model of the protocol on the engine's walk. It says nothing about any sample of material, and no state in it is claimed to be makeable on a bench; the size of a real field's effect on the read's placement is not known.

## 1. The question

The owner asks, for each of the eight return periods, what a held state does to momentum relative to light. HELD-READS-1's momentum column is zero by construction (its modes do not couple). This campaign puts the state on the spinor, where a state has a group velocity and a crystal momentum, and finds what exchanges momentum with it.

Three facts shape the design. (1) The walk and the read as the records state it are both diagonal in `k`: the read keeps the Bloch part along `n` and damps the rest, a two-sided, trace-preserving channel that does not change any mode's weight. So neither can exchange crystal momentum with a held state, and a uniform pump's own momentum is bookkeeping. (2) What can exchange momentum is a part of the instrument that breaks translation invariance. The read is the instrument's part, so here the read is non-uniform in space and the pump is uniform. A non-uniform read breaks translation invariance by construction; what the stake asks is how large the exchange is and how it scales, against a formula derived before the run (E8). (3) Real places and harmonics of the beat need a fractional sub-step, which is not a local map on a lattice ring. They are HELD-READS-1's momentum-space tier only. This campaign has integer places `0..14`; the owner's second phrase is not tested here.

In the flavour carrier nothing is free except the origin, the sixteen included (HELD-READS-1, section 1). The sign map `Q = b - F(p)` is an assumption of these stakes.

## 2. The carrier

**Units, stated once.** One cell is two half-cell sites. The ring has `L = 256` sites `= 128` cells. Speeds are in cells per frame (light `= 1` cell per frame `= 2` sites per frame). Every length below is marked `sites` or `cells`; a bare number of lengths is a site count. The ledger's translation `T` is one site.

**State.** A density matrix `rho` of the spinor on a ring of `L = 256` sites (half-cells) along the axis `a` of the structure, the transverse momenta `(k_b, k_c)` fixed as parameters: sub-steps on `b`, `c` are on-site rotations set by `k_b`, `k_c`; sub-steps on `a` are the walk's spin-dependent hops (`holon-closure/src/walk3.rs`, `Walk3`, `frame_matrix`, `cycle = true` for beat P). `rho` is `512 x 512` complex. Anything uniform along `a` conserves `k_b`, `k_c`, so the reduction is exact for a read and a pump that are structured along `a` only.

**The read, two-sided, with a position-dependent strength.** Parameters: read width `h = 0.02` (as RENT-CUT-1), `e = exp(-h)`; read axis `n` one of the four reads of MASS-PERIOD-1 (`e_1, e_2, e_3` and the diagonal `(1,1,1)/sqrt 3`), each a row; the generic axes `(1,2,3)/sqrt 14` and `(1,2,2)/3` are null rows. The structure axis `a` of the ring is the transverse-fixed axis of section 2's state and is independent of `n`. KERNEL-READ-1's read keeps the part of the Bloch vector along `n` and multiplies the rest by `exp(-h)`. In Kraus form, uniform: `K_0 = sqrt((1+e)/2) I`, `K_1 = sqrt((1-e)/2) sigma_n`; on `rho` it is `rho -> ((1+e)/2) rho + ((1-e)/2) sigma_n rho sigma_n`, Hermitian and trace-preserving. The read with strength `e(x)` uses the position-diagonal operators `K_0(x) = sqrt((1+e(x))/2)`, `K_1(x) = sqrt((1-e(x))/2) sigma_n`; `sum K_i^dagger K_i = I` holds at every `x`. Three windows:
- **uniform**, `e(x) = e` everywhere (`w_r = L`): the null;
- **smooth**, `h(x) = h s(x)` with `s` a raised cosine rising from `0` to `1` over `ell` sites and falling over `ell` sites, flat for `w_r` sites between (`w_r = 48`, `ell = 16, 32, 64`): the result row;
- **sharp**, `s(x)` a step (`e(x) = 1` outside, `e` inside, `w_r = 16`): a control whose exchange must equal the edge formula E8. It is not a result row; the sharp window's exchange is the construction of the cut.
Gate: trace preserved to `1e-14` and the smallest eigenvalue of `rho` above `-1e-12`.

**The pump, uniform.** `rho <- rho + a (rho_star - rho)`, `a = 0.01`, `Tr rho_star = Tr rho = 1`; `rho_star = |phi><phi|`, `|phi> = sum_k c_k |k, +v_p(k)>`, a packet of the walk's own eigenstates at the place `p` (the Bloch axis of `beat_from`), Gaussian in `k` of width `sigma_k` about `k_0`. The pump is linear in `rho`, contracts the whole state by `(1 - a)`, and so RENT-CUT-1's prediction `a/eps (1-a)^-t sum chi` holds for every row (H1 to H4 gated on all rows, not on the uniform-read rows only).

**The wake.** The target `rho_star` sits at a fixed site `x_0`. The pump refills toward it every beat, so the held state is `a sum_j (1-a)^j M^j rho_star`: a wake that streams from `x_0` at the class's group velocity along the ring axis `a`, `v_a` cells per frame, and falls by `(1-a)` per beat, a decay time `1/a = 100` beats `= 300` frames. Its decay length is `lambda = 300 |v_a| cells = 600 |v_a| sites`. It does not circulate round the ring (`128` cells) unless `|v_a|` is close to light; for `v_a = 0` (the 368 rest modes) it does not move at all. The pairing of the ring axis `a` with the read `n` is a choice. The read lives in spin space and the ring axis is spatial; with `n = e_a` the ring's own hops commute with the read, which is the most favourable case for a held state and the case where the axis waves are free at every place. The rows run the three paired cases (`n = e_a`, ring axis `a`), the diagonal read on each of the three ring axes, and **one unpaired control row** (read `e_1`, ring axis `2`, where the ring's own hops do not commute with the read) so that the dependence on the pairing is reported and not silently zero. In that row the free axis waves run along axis `1` and have no speed along ring axis `2`, so C2 is reported there and not staked, unless the row holds another free class with speed along the ring axis. The pair `(n, a)` is in every table header.

**Held quantity.** `C = Tr(rho_star rho) / Tr(rho_star^2)`, the overlap with the target. The rent is what the pump adds to `C` in a beat. The upkeep is the rent over `C`.

**Crystal-momentum ledger.** `Z_n = Tr(T^n rho)`, `n = 1, 2`, `T` the translation by one site (a half-cell). `Z_n` is linear in `rho`. Per beat, `Delta Z = Delta Z_walk + Delta Z_read + Delta Z_pump` exactly, term by term. `P_1 = arg Z_1` is a label at the end. Steady state: `Delta Z_pump + Delta Z_read = 0`.

**Quantities per row.** The mean group velocity `<v_a>`, cells per frame (light `= 1`), as the packet's flux over density, and the packet-averaged `v` computed from the formula beforehand; `Delta Z_read` per beat, per unit rent, and over the class's own period `N`; the upkeep; the half-life after the cut; the single-mode return `F_N = Re[rho(k_0,k_0)_{t+N} / rho(k_0,k_0)_t]` normalised, for `k_0` the packet's centre mode; `Q_read = |Delta Z_read|` with its sign along the flux. The single-mode return is defined with the block `rho(k_0,k_0)`, a `2 x 2` spin matrix: `F_N = Tr(P_v rho_{t+N}(k_0,k_0)) / Tr(P_v rho_t(k_0,k_0))`, `P_v` the projector on the target's Bloch state at that place; it is `1` for a free mode and for the target before any read.

## 3. Extension to the engine (Rust, engine crates)

`holon-closure/src/held.rs` gains a generic per-mode map: `pub enum Turn { Flavour, Spinor { frames: Frames } }` (`Flavour` reproduces RENT-CUT-1 exactly), and
```rust
pub struct Held1D { /* rho, L, k_perp: [f64;2], axis, n, read_window: (usize, usize), place: usize */ }
impl Held1D {
    pub fn new(axis: usize, k_perp: [f64; 2], place: usize, read_n: ReadAxis, read_window: Window) -> Held1D;
    pub fn beat(&mut self, pump: Pump) -> BeatLedger;     // rent, dZ_walk, dZ_read, dZ_pump (complex, n = 1, 2)
    pub fn flux_over_density(&self) -> f64;
    pub fn return_overlap(&self, earlier: &Held1D, k0: usize) -> f64;
}
pub enum ReadAxis { Fixed([f64; 3]), Staggered { n_even: [f64; 3], n_odd: [f64; 3] } }  // Staggered: positive control
pub fn group_velocity_frame(k: [f64; 3]) -> [f64; 3];     // sin k_a cos k_b cos k_c / sin w
pub fn group_velocity_beat(k: [f64; 3]) -> [f64; 3];      // (1/3) d w_P / d k_a
```
`holon-closure/src/spinor.rs` and `period_speeds1.rs` are HELD-READS-1's and PERIOD-SPEEDS-1's.

## 4. Rows

The eight frame periods `N in {1,2,3,4,6,8,16,32}` (beat P's, in beats, as a second label) at the word places `0, 5, 10` and the 12 integer off-word places. Per class up to `8` representative modes after the census, by a fixed rule: the class's modes in lexicographic order of `m`, every `ceil(count/8)`-th, with the rest modes, the axis sheets and the beat's nodes always added; per row minimum, median and maximum. For a representative `(k_a, k_b, k_c)`: the axis `a` is the structure axis, `k_perp = (k_b, k_c)` and `k_0 = k_a` of that mode. The read axis `n` runs over the four reads in turn. Periods `1` and `2` have `v = 0`, `omega in {0, pi}`; the target is the node mode itself and the velocity is the cone's. The frame has no words; its rows are at place `0` and its four sub-step places, reference only.

## 5. The speeds, from the record

PERIOD-SPEEDS-1 (`conformance/omega/PERIOD_SPEEDS1_RESULTS.md`, run 2026-12-03) answers the velocity table. Speeds in cells per frame, light `= 1`.

| period | frame: `|v|` | along one axis | beat P: `|v|` | along one axis |
|---|---|---|---|---|
| 1, 2 | on a cone, no single velocity | | on a cone | |
| 3 | `0.816497` (48 modes) | `0` to `0.577350` | `0.324082` to `0.511443` (72) | `0.175940` to `0.433013` |
| 4 | `0` to `1` (5,768; 368 at rest) | `0` to `1` | `0.255122` to `1` (720) | `0` to `1` |
| 6 | `0.816497` (48) | `0` to `0.577350` | `0.272666` to `0.623391` (72) | `0.016510` to `0.560841` |
| 8, 16, 32 | `1` (48, 96, 192) | `0` to `1` | `0.333333` to `1` (96, 192, 384) | `0` to `1` |
| never | `0.064657` to `0.990253` | `0` to `0.980048` | `0.027054` to `0.990027` | `0.000025` to `0.971465` |

Beat P has no mode at rest. The largest speed is `1.000000000` on both (P1). Nodes (BEAT-CYCLE-1, cone speeds): origin `1,1,1`; `(pi,0,0)` triple `1, 1/3, 1/3`; the rest `1/3, 1/3, 1/3`. The beat's period-1 modes on the 32-lattice are the eight `U = +1` nodes and its period-2 modes the eight `U = -1` nodes (counts `8` and `8`). P3: `360` (mode, axis) pairs at light, none off the axes. MASS-PERIOD-1's "28 of the 1,052" is a count of modes in a jump family, not of speeds: a different quantity.

## 6. Predictions before the run

**DERIVED.**
- **E1.** The `+v` state's velocity is `sin k_a cos k_b cos k_c / sin omega` per frame; the `-v` state's is its negative (checked by PERIOD-SPEEDS-1 G2 to `4.9e-10`).
- **E2.** The only modes at rest are the `368` of period `4`; their crystal momentum is not zero (two momenta at `pi/2`). Rest is zero velocity, not zero `k`.
- **E3.** Sheets at light: the axis waves with the other two momenta both `0` or both `pi`, speed exactly `1` on their axis (P3).
- **E4.** The walk step is diagonal in `k` and translation-invariant: `Delta Z_walk = 0` to `1e-13`. The uniform read is diagonal in `k` and trace-preserving: `Delta Z_read(w_r = L) = 0` to `1e-13`. These are theorems of the carrier and are gates.
- **E5 (gate G11).** With the uniform read, steady state gives `Delta Z_pump = 0`, so `Z_1(rho_ss) = Z_1(rho_star)`: the held state keeps the target's momentum exactly.
- **E6 (gate G10), uniform read only.** A free mode (the read leaves its Bloch axis alone at the place) has `C = 1` held with no rent; its single-mode return `F_N = 1` to `1e-12` at its period; `Delta Z_read = 0`. Under a smooth or sharp read this is false: see E9. The test mode is an axis wave (HELD-READS-1, D8), free at every place.
- **E7 (gate G6).** Ledger closure: `Z_1(after) - Z_1(before) = Delta Z_walk + Delta Z_read + Delta Z_pump` to `1e-13`.
- **E8 (gate G12), the edge formula.** `Z_n` depends on the state only through the spin-traced bonds `tr rho(x+n, x)`. A read with position-diagonal strengths multiplies the bond `(x, x+n)` by `c(x, x+n) = sqrt((1+e)(1+e')/4) + sqrt((1-e)(1-e')/4)`, `e = e(x)`, `e' = e(x+n)`. So `Delta Z_read = sum_x (c(x,x+n) - 1) tr rho(x+n, x)`, exactly, for any window. For `e = e'` the factor is `1`. For the sharp window (`e' = 1`) it is `sqrt((1+e)/2) = 0.995` on each edge bond, which is why the sharp window's exchange is certain for any state with weight at an edge and carries no information about reading. In terms of `eps = 1 - e`: `c - 1 ~ -(sqrt(eps) - sqrt(eps'))^2/4`, second order in the step of `sqrt(eps)`. For a raised-cosine ramp of `ell` sites `sqrt(s) = sin(pi x/(2 ell))` and `sum (Delta sqrt s)^2 = pi^2/(8 ell)`, so the sum over bonds is `-(pi^2/32) eps/ell` times the mean bond weight, about `-0.31 eps/ell`: the smooth window's exchange falls as `1/ell`, and is nonzero for any state that meets the ramp.

- **E9, a free target under a position-dependent read.** The bond `(x, x+1)` goes to `c(e, e')` times itself for any spin state (`tr[K_1 rho K_1^dagger] = k_1 k_1' tr rho_xy` for `K_1` proportional to `sigma_n`), and `c < 1` whenever `e != e'`. A free target `psi_x psi_y^* (x) |n><n|` therefore loses spatial coherence at the ramp: `C < 1` and `Delta Z_read != 0` there. Two-site check: `(|0> + |1>)/sqrt 2 (x) |n>` with `e_0 = e`, `e_1 = 1` goes to `sqrt((1+e)/2) = 0.995` of itself on that bond. The number for the smooth ramp: with `eps = 1 - e = 0.0198`, the loss per beat, per unit bond weight on each ramp bond (a steady wake), is `(pi^2/32) eps/ell = 0.3084 x 0.0198/ell = 6.1e-3/ell`, that is `3.8e-4` at `ell = 16`, `1.9e-4` at `32`, `9.5e-5` at `64`, (and `5.0e-3` at a sharp edge); a single packet crossing the ramp loses that figure times its weight divided by the sites it crosses per beat, `6 |v_a|`. "Free" is a statement about the uniform read only.

**CONJECTURE (staked).**
- **C1.** The held packet's `<v_a>` equals the packet-averaged velocity from `group_velocity_frame` (frame) or `group_velocity_beat` (beat P), to `1e-6`, for free targets. The centre-mode `v(k_0)` is reported beside it; the difference is `(1/2) v'' sigma_k^2`.
- **C2 (scaling, against the wake model).** The smooth ramp sits `64` sites downstream of `x_0`, that is at `x_0 + 64 sign(v_a)` sites, with `w_r = 48` flat sites after it and a second ramp down. The quantity is the steady-state `Delta Z_read` per beat at that ramp, the mean over the last `1000` held beats. The **wake model**, written before the run: `Delta Z_read(ell) = sum over the bonds of both ramps of (c(x, x+1) - 1) W exp(-d(x)/lambda)`, with `c` from E8 (`h = 0.02`), `d(x)` the distance in sites downstream of `x_0`, `lambda = 600 |v_a|` sites, and `W` the bond weight at the ramp's start, taken from the run. The model is evaluated for each class at its own `|v_a|`. Its prediction for `ell x Delta Z_read(ell) / [16 x Delta Z_read(16)]` is not `1`: the reviewer's evaluation at a decay length `300 v` sites (`v` in sites per frame) gives, at `ell = 32`: `0.885` (`v = 0.3`), `0.918` (`0.5`), `0.944` (`0.8`), `0.954` (`1.0`); at `ell = 64`: `0.720, 0.786, 0.846, 0.870`. So the prediction at `ell = 64` runs from `0.72` to `0.87` over that table's `0.3` to `1.0` sites per frame, rising with speed. The staked classes run from `0.6` sites per frame (`|v_a| = 0.3` cells) to `2` (light), beyond the table, so the model is evaluated per class at its own `|v_a|` before the run and that value is the prediction. Bar: for **free targets** the measured ratio equals the model's to `2.5 %` of the model's value for each of `ell = 16, 32, 64`; the model is exact for them (a single exponential wake, no read-induced reversal), and the error that decides the bar is then only the model's physical approximations, of which the packet spread (about `10` to `20` sites against `lambda >= 180` sites, multiplying the exponential by about `1.006` uniformly and cancelling in the ratios) is the one left. The model sums `c - 1` over the actual discrete bonds, so there is no continuum error between it and the run; the `0.5 %` of the ramp prefactor is not the bar's basis. Staked for free targets with `|v_a| > 0.3` cells per frame, `|v_a|` the velocity component along the ring axis `a` (not `|v|`: a mode moving only along `b` has none along the ring). **Non-free classes are reported, not staked**: each read converts a fraction `(1 - e) sin^2(theta)/2` of the weight into the counter-moving eigenstate, which streams back toward `x_0`, so a single exponential wake is wrong by several percent to tens of percent for them; they are reported beside the two-species model (`+v` and `-v` populations, that conversion at each read, the pump's refill of the `+v` target; a 1D linear transport problem on the ring, solved before the run), with no bar. The rest modes and the nodes (`v_a = 0`, no downstream side) are reported.
- **C3.** For a non-free target the single-mode return `F_N < 1 - 1e-6` while held, and it falls as the upkeep rises.

**UNKNOWN** (reported): `<v_a>` of a held state per class and place; the sign and size of `Delta Z_read` per class and place (E8 gives its form, not its value) and its dependence on `ell` beyond C2 and on `sigma_k` (the first run takes `sigma_k = 0.1` and `0.05`); upkeep and half-life per class and place; the single-mode return per class; which classes are free at which places (read from HELD-READS-1 Result B, not recomputed).

## 7. Gates (any red: branch Q0)

- **G1 RENT-CUT-1 reproduced.** `Held` with `Turn::Flavour`, flavour carrier, place `0`: `rho_ss = 0.113704892949` to `1e-12`; H1 to H4 at their bars; half at beat `41`; `7.873 %`. Same `beat`, `rent_run`, prediction and cut code as HELD-READS-1's G3; only `Turn` differs.
- **G2 the protocol on the spinor.** `Held1D`, uniform read and uniform pump, a non-free target: H1 `< 1e-12`, H2 `< 1e-12`, H3 `< 1e-10` over `t = 1..500`, H4 `< 1e-12`. Repeated with the smooth window (`ell = 32`).
- **G3 the returns by evolution.** `Walk3`'s `frame_matrix` evolved (not the closed formula), place `0`, no read, no pump: frame `4, 4, 48, 5768, 48, 48, 96, 192`, `26560`; beat P `8, 8, 72, 720, 72, 96, 192, 384`, `31216`; `368` at rest.
- **G4 velocity.** `integral (dw/dk_a)^2 d^3k/(2 pi)^3` by quadrature of `group_velocity_frame` equals `v_limit` (`0.157947420952838`) to `1e-9`; beat P's equals `vp_limit`'s. The largest speed over every mode and place is `<= 1 + 1e-9` (PERIOD-SPEEDS-1 P1 on this carrier).
- **G5 the packet moves as the formula says.** One class, uniform read and pump absent, `L = 256`, `40` frames (no wrap): the centre of weight advances the packet-averaged `v_a` to `1e-6`.
- **G6 the ledger and its nulls.** `Delta Z_walk` and `Delta Z_read(uniform)` `< 1e-13` (E4); closure `< 1e-13` (E7); CPTP of every window (trace `1e-14`, smallest eigenvalue `> -1e-12`). Each is measured per beat over the run's full length (`4000` held + `5000` cut + `4000` restore beats), since residuals grow with length. The null set is every uniform-read row (all classes, places and axes).
- **G7 the positive control.** A read whose axis alternates in space (`ReadAxis::Staggered`, period 2 sites) gives `|Delta Z_read|` above the floor `phi` of section 9 on a state with nonzero crystal momentum, and does not satisfy G11.
- **G8 the window moves by one site.** Every column unchanged to `1e-12`.
- **G9 the place rotation.** The rotated product has the same `omega` as place 0 for all `32,768` modes and 15 places to `1e-12`.
- **G10 free axis wave.** The D8 axis wave read at its place, uniform read: `C = 1`, rent `0`, single-mode return `1` to `1e-12`, `Delta Z_read = 0` (the null, known zero).
- **G11 steady-state momentum.** Uniform read, uniform pump: `|Z_1(rho_ss) - Z_1(rho_star)| < 1e-12` (E5).
- **G12 the edge formula.** For the sharp window and for every smooth window of the run, the ledger's `Delta Z_read` equals E8's `sum_x (c - 1) tr rho(x+n, x)` computed from the same `rho` to `1e-12`. The sharp window's exchange is reported beside the smooth one.

## 8. Plants (each must turn its named gate red, by the way it changes the compared quantity)

| plant | gate | why it is caught |
|---|---|---|
| (i) a pump `a (1 - C)(rho_star - rho)` | G2 (H3) | the response no longer predicts the decay |
| (ii) the `-v` state read with the `+v` sign | G5 | the packet advances the wrong way against the staked direction |
| (iii) the read as one-sided `P rho + e P_perp rho` | G6 | trace is not preserved |
| (iv) a walk step with a site-dependent phase | G6 | `Delta Z_walk` must read nonzero: the null reads red by design |
| (v) the ledger normalised by `Tr rho` before differencing | G6 (closure) | closure fails by more than `1e-6` |
| (vi) the read applied to the amplitude (one spin component damped) | G10 | the axis wave's `C` falls below `1` |
| (vii) spinor product cut to the first `p` sub-steps, not rotated | G9 | the cut product has a different `omega` |
| (viii) `60` half-cells per axis | G3 | the record's plant: periods `5` and `15` |
| (ix) the window moved by one site on one side only | G8 | the columns change |
| (x) the pump weighted `1 + 0.1 sin k` in `k` | G11 | `Z_1(rho_ss)` differs from `Z_1(rho_star)` by more than `1e-6` |
| (xi) the edge factor written `1 - eps/2` instead of `sqrt((1+e)/2)` | G12 | the formula disagrees with the ledger |

## 9. Branches

**Q0.** Any gate red, the floor `phi` above `1e-9`, or a plant not convicted: instrument fault; nothing is read.

**The floor.** `phi` is `100` times the largest `|Delta Z_read|` per beat over every beat of every uniform-read row at the run's full length (G6's null set: all classes, places and read axes). By G6 it is below `1e-13`. The quantity tested against `phi` is a row's mean over its last `1000` held beats of `|Delta Z_read|` per beat. No probability statement is made. The smooth-window value (E8: of order `0.3 eps/ell` times the bond weight, about `5e-5` at `ell = 32`, `eps = 0.02`) is at least six orders above the floor (`phi <= 1e-11` at the bar, `~1e-16` at the typical residual), so the factor does not decide the branch. Q is therefore a table of exchange values and not a test that can come out zero for a state that meets the ramp; Q-zero is kept as a branch for the rows where the wake does not reach the ramp or a fault leaves it empty.

**Result Q (momentum the read exchanges with the held state), smooth-window rows only** (all classes, places and axes with `ell in {16, 32, 64}`; not the uniform nulls, not the staggered control, not the sharp control).
- **Q-zero.** `|Delta Z_read| < phi` at every smooth row. A read whose strength varies smoothly over `ell` sites exchanges no crystal momentum with a held state beyond rounding, at any period. By E8 this is not expected for a state that meets the ramp. If it occurs, the wake's weight on the ramp is reported, and the rows are read as having missed it.
- **Q-exchange.** `|Delta Z_read| >= phi` at some smooth row. The finding is the table of `Delta Z_read` per beat, per unit rent and per class period, by period, place and axis, with its sign along the flux; the scaling with `ell` (C2); and the sharp window's value beside it (the edge formula's `sqrt((1+e)/2)` per bond). Reading: the exchange is the read's non-uniformity at second order in the step of `sqrt(1 - e)`; no more is claimed for a read "at a place".
(Exclusive and exhaustive over the smooth rows.)

**Light and free modes.** The speed bound is gate G4. Which modes are free at which places, for which reads, is HELD-READS-1 Result B (the four reads; the diagonal is a result row there); this campaign cites it and does not re-run it; in the rows, under the **uniform** read a free target gives `C = 1`, `F_N = 1`, `Delta Z_read = 0` (E6) as a cross-check against Result B's list; under a smooth window a free target has `Delta Z_read` and `C < 1` as E9 gives, and the table says so.

## 10. What it decides, and what it does not

It decides, on the walk, each period's group velocity and crystal momentum for a held state, and whether a read that acts in a part of space exchanges crystal momentum with it. It does not decide that such a state is matter. The speed relative to light is the walk's own (one cell per frame). The band price (HELD-READS-1's column 7) is later.

## 11. Open decisions

| decision | options | recommendation |
|---|---|---|
| Read on `rho` or `psi` | the two-sided channel; an amplitude projection | `rho`, two-sided: the records' read treats `+n` and `-n` alike. |
| Where the translation symmetry is broken | the read's non-uniformity, the pump's window, both | the read (the owner's question is about reading), smooth, with the sharp window kept as the edge-formula control; a pump window as a separate row only after Q-exchange, with the target wholly inside it. |
| 1D versus 3D | 1D axis; full 3D | 1D now; 3D only if Q-exchange. |
| Ramp and packet widths | `ell = 16, 32, 64`; `sigma_k = 0.1, 0.05` | all in the first run; none is "the" staked point. |
| Scale of `Delta Z` | per beat, per unit rent, per class period | all three. |
